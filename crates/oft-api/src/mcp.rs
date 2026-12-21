//! MCP server: the administrators' only way to change research (PRD §4 through MCP) and, with the
//! record tools, the historical records and township histories.
//! Every write runs in a transaction, writes the audit log and refreshes the public data.js.

use http::request::Parts;
use oft_db::sqlx::PgConnection;
use oft_domain::records as recs;
use oft_domain::research::{FamilyGroup, Member, Profile};
use oft_domain::{Confidence, cut, living_person_risk, words};
use rmcp::{
    ErrorData, ServerHandler,
    handler::server::{tool::Extension, wrapper::Parameters},
    model::*,
    schemars::{self, JsonSchema},
    service::RequestContext,
    tool, tool_handler, tool_router,
};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};
use uuid::Uuid;

pub mod gate;

use crate::{AppState, auth::AuthUser};

const LIVING: &str = "The record has a date after 1900. This site must not hold living people (PRD §11 #11). \
    Ask the user to confirm nobody in it is living, then call again with confirm_not_living: true.";

const PREVIEW_URI: &str = "ui://ourfamilytree/preview.html";
const APP_MIME: &str = "text/html;profile=mcp-app";

#[derive(Clone)]
pub struct Mcp {
    st: AppState,
    /// Set only while the approval page applies a group of approved changes: every write tool then runs
    /// inside this one transaction, so the whole group is applied or none of it (Michelle, 15 Dec 2026).
    shared: Option<Shared>,
}

/// One database transaction shared by all the changes of one approval.
pub(crate) type Shared =
    std::sync::Arc<tokio::sync::Mutex<oft_db::sqlx::Transaction<'static, oft_db::sqlx::Postgres>>>;

/// A write tool's transaction: its own (committed when the tool finishes), or the approval's shared one
/// (committed by the approval only when every change in it has succeeded).
pub(crate) enum Tx {
    Own(oft_db::sqlx::Transaction<'static, oft_db::sqlx::Postgres>),
    Shared(
        tokio::sync::OwnedMutexGuard<oft_db::sqlx::Transaction<'static, oft_db::sqlx::Postgres>>,
    ),
}

impl std::ops::Deref for Tx {
    type Target = PgConnection;
    fn deref(&self) -> &PgConnection {
        match self {
            Tx::Own(t) => t,
            Tx::Shared(g) => g,
        }
    }
}

impl std::ops::DerefMut for Tx {
    fn deref_mut(&mut self) -> &mut PgConnection {
        match self {
            Tx::Own(t) => &mut *t,
            Tx::Shared(g) => &mut *g,
        }
    }
}

impl Tx {
    /// Commits a tool's own transaction. Inside an approval this does nothing: the approval commits.
    async fn commit(self) -> Result<(), oft_db::sqlx::Error> {
        match self {
            Tx::Own(t) => t.commit().await,
            Tx::Shared(_) => Ok(()),
        }
    }
}

type R = Result<CallToolResult, ErrorData>;

fn fail(msg: impl Into<String>) -> R {
    Ok(CallToolResult::error(vec![ContentBlock::text(msg.into())]))
}

fn ok(v: Value) -> R {
    Ok(CallToolResult::structured(v))
}

fn internal(e: impl std::fmt::Display) -> ErrorData {
    tracing::error!("mcp: {e}");
    ErrorData::internal_error(e.to_string(), None)
}

fn who(parts: &Parts) -> Result<oft_db::User, ErrorData> {
    parts
        .extensions
        .get::<AuthUser>()
        .map(|u| u.0.clone())
        .ok_or_else(|| ErrorData::invalid_request("not signed in", None))
}

/// All the text of a record (its entry strings and shown fields), for checking a name row's quoted words.
fn record_text(r: &oft_db::Record) -> String {
    fn walk(v: &Value, out: &mut String) {
        match v {
            Value::String(s) => {
                out.push_str(s);
                out.push(' ');
            }
            Value::Array(a) => a.iter().for_each(|x| walk(x, out)),
            Value::Object(o) => o.values().for_each(|x| walk(x, out)),
            _ => {}
        }
    }
    let mut out = String::new();
    if let Some(e) = &r.entry {
        walk(e, &mut out);
    }
    for s in [
        &r.year_text,
        &r.type_label,
        &r.citation,
        &r.details,
        &r.place,
    ] {
        out.push_str(s);
        out.push(' ');
    }
    out
}

/// Validates rows for a record and returns them as they are stored (the record is kept in the table, not in the row).
pub(crate) fn checked_name_rows(r: &oft_db::Record, rows: &[Value]) -> Result<Vec<Value>, String> {
    if rows.is_empty() {
        return Err("no rows given".into());
    }
    if rows.len() > 200 {
        return Err("at most 200 rows at a time".into());
    }
    let text = record_text(r);
    let mut out = vec![];
    for (i, row) in rows.iter().enumerate() {
        let mut row = row.clone();
        if let Some(o) = row.as_object_mut() {
            match o.remove("r") {
                None => {}
                Some(Value::String(s)) if s == r.legacy_hash || s == r.id.to_string() => {}
                Some(_) => return Err(format!("row {}: r must be this record", i + 1)),
            }
        }
        // Validate with the record named, as the page reads it.
        let mut probe = row.clone();
        if let Some(o) = probe.as_object_mut() {
            o.insert("r".into(), Value::String(r.legacy_hash.clone()));
        }
        oft_domain::names::validate_row(&probe, Some(&text))
            .map_err(|e| format!("row {}: {e}; nothing was changed", i + 1))?;
        out.push(row);
    }
    Ok(out)
}

/// One map entry as the map tools take it.
#[derive(Deserialize, Serialize, JsonSchema, Clone)]
pub struct MapEntryIn {
    /// resident, haplogroup or place.
    kind: String,
    /// Resident: its register number (A1, PD1). Haplogroup: the marker or resident it rings (m:G, r:PD1). Place: a
    /// short lower-case name (ponds).
    key: String,
    /// The entry as the map reads it (see the tool description). Not used by remove_map_entries.
    #[serde(default)]
    entry: Value,
}

/// Checks map entries to save (or keys to remove) against the stored ones and the records; returns them in order.
/// The result the batch leaves must hold together: a resident's ring needs that resident.
pub(crate) async fn checked_map(
    c: &mut PgConnection,
    save: &[MapEntryIn],
    remove: &[MapEntryIn],
) -> Result<Result<Vec<(String, String, Value)>, String>, ErrorData> {
    if save.is_empty() && remove.is_empty() {
        return Ok(Err("no entries given".into()));
    }
    if save.len() + remove.len() > 500 {
        return Ok(Err("at most 500 entries in one proposal".into()));
    }
    let mut seen = std::collections::BTreeSet::new();
    let mut out = vec![];
    for (i, m) in save.iter().chain(remove).enumerate() {
        if !seen.insert((m.kind.clone(), m.key.clone())) {
            return Ok(Err(format!(
                "entry {}: {} {} is given twice",
                i + 1,
                m.kind,
                m.key
            )));
        }
    }
    let stored = oft_db::map_entries(&mut *c, None).await.map_err(internal)?;
    for m in remove {
        if !stored.iter().any(|s| s.kind == m.kind && s.key == m.key) {
            return Ok(Err(format!(
                "there is no {} {}; nothing was changed",
                m.kind, m.key
            )));
        }
    }
    let active: std::collections::HashSet<String> = sqlx::query_scalar(
        "SELECT legacy_hash FROM record WHERE status = 'active' AND source_list IS NOT NULL",
    )
    .fetch_all(&mut *c)
    .await
    .map_err(internal)?
    .into_iter()
    .collect();
    for (i, m) in save.iter().enumerate() {
        if let Err(e) = oft_domain::mapdata::validate(&m.kind, &m.key, &m.entry) {
            return Ok(Err(format!("entry {}: {e}; nothing was changed", i + 1)));
        }
        if let Some(r) = m.entry.get("rids").and_then(Value::as_array)
            && let Some(x) = r
                .iter()
                .filter_map(Value::as_str)
                .find(|x| !active.contains(*x))
        {
            return Ok(Err(format!(
                "entry {} ({} {}): no active record {x}; nothing was changed",
                i + 1,
                m.kind,
                m.key
            )));
        }
        out.push((m.kind.clone(), m.key.clone(), m.entry.clone()));
    }
    // Letters: an added marker may not take a letter the original places use; one in use by a record may not go;
    // a marker ring needs its marker.
    let sets = oft_db::datasets(&mut *c).await.map_err(internal)?;
    let original: std::collections::BTreeSet<String> = sets
        .iter()
        .find(|(n, _)| n == "R")
        .and_then(|(_, v)| v.as_array())
        .into_iter()
        .flatten()
        .filter_map(|p| p["k"].as_str().map(str::to_string))
        .collect();
    // An original letter may be taken again only when it is vacant: no active record is filed at it (lettered place
    // field of a TLR entry, or an item of the written list R at that place). The stored R dataset is not changed; the
    // new entry replaces the original place's fields on the page, and the audit log keeps the earlier use.
    for (k, key, _) in &out {
        if k == "letter" && original.contains(key) {
            let used: i64 = sqlx::query_scalar(
                "SELECT count(*) FROM record WHERE status='active' AND ((source_list='TLR' AND entry::jsonb->>14 = $1) \
                 OR (source_list='R' AND source_group = $1))",
            )
            .bind(key)
            .fetch_one(&mut *c)
            .await
            .map_err(internal)?;
            if used > 0 {
                return Ok(Err(format!(
                    "letter {key} is an original lettered place with {used} record(s) still filed at it; move them first. Nothing was changed"
                )));
            }
        }
    }
    for m in remove.iter().filter(|m| m.kind == "letter") {
        let used: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM record WHERE status='active' AND source_list='TLR' AND entry::jsonb->>14 = $1",
        )
        .bind(&m.key)
        .fetch_one(&mut *c)
        .await
        .map_err(internal)?;
        if used > 0 {
            return Ok(Err(format!(
                "letter {}: {used} record(s) are filed at this marker; move them first. Nothing was changed",
                m.key
            )));
        }
    }
    let mut after: Vec<(String, String, Value)> = stored
        .into_iter()
        .filter(|s| !seen.contains(&(s.kind.clone(), s.key.clone())))
        .map(|s| (s.kind, s.key, s.entry))
        .collect();
    after.extend(out.iter().cloned());
    if let Err(e) = oft_domain::mapdata::check_whole(&after) {
        return Ok(Err(format!("{e}; nothing was changed")));
    }
    for (k, key, _) in &after {
        if k == "haplogroup"
            && let Some(l) = key.strip_prefix("m:")
            && !original.contains(l)
            && !after
                .iter()
                .any(|(k2, key2, _)| k2 == "letter" && key2 == l)
        {
            return Ok(Err(format!(
                "haplogroup {key}: there is no marker {l}; nothing was changed"
            )));
        }
    }
    Ok(Ok(out))
}

fn parse_id(s: &str, what: &str) -> Result<Uuid, String> {
    Uuid::parse_str(s.trim()).map_err(|_| format!("{what} must be a UUID (got {s:?})"))
}

// ---------- parameters ----------

#[derive(Deserialize, JsonSchema)]
pub struct SearchReq {
    /// Words that must all appear (any order, punctuation ignored), e.g. "elias caldwell".
    #[serde(default)]
    query: String,
    year_from: Option<i32>,
    year_to: Option<i32>,
    /// Record types: Land, Tax, Census, Military, Court, B/M/D, Misc.
    #[serde(default)]
    types: Vec<String>,
    /// Text in the place or the municipality section, e.g. "Caldwell".
    place: Option<String>,
    /// "assigned", "unassigned" or "all" (default).
    assignment: Option<String>,
    /// Default 50, at most 200.
    limit: Option<i64>,
    offset: Option<i64>,
    /// Also records the By-year list does not show (on the map or in other views only).
    #[serde(default)]
    include_unlisted: bool,
}

#[derive(Deserialize, JsonSchema)]
pub struct IdReq {
    /// UUID (records also accept the page's legacy id such as "rdb3e7b5b7c1972af").
    id: String,
}

#[derive(Deserialize, JsonSchema)]
pub struct ProfileReq {
    /// Omit to create a new profile.
    id: Option<String>,
    full_name: Option<String>,
    spelling_variants: Option<Vec<String>>,
    /// Free text, e.g. "b. c1757; d. c1833".
    birth_death_dates: Option<String>,
    locations: Option<Vec<String>>,
    bio_summary: Option<String>,
    /// "general" (default), "project" or "own_line".
    research_scope: Option<String>,
    /// Set true only after the user confirms the person is not living (dates after 1900).
    #[serde(default)]
    confirm_not_living: bool,
}

#[derive(Deserialize, JsonSchema)]
pub struct DeleteReq {
    id: String,
    /// Must be true. Ask the user first, stating what will be deleted.
    #[serde(default)]
    confirm: bool,
}

#[derive(Deserialize, JsonSchema)]
pub struct AssignItem {
    /// Record UUID or legacy id.
    record_id: String,
    /// "Proven" or "Probable".
    confidence: Confidence,
    /// One sentence saying why this record is this person (required, at most 600 characters).
    explanation: String,
}

#[derive(Deserialize, JsonSchema)]
pub struct AssignReq {
    /// Existing profile. Give this or new_profile_name.
    profile_id: Option<String>,
    /// Creates a draft profile with this full name.
    new_profile_name: Option<String>,
    records: Vec<AssignItem>,
}

#[derive(Deserialize, JsonSchema)]
pub struct UnassignReq {
    profile_id: String,
    record_ids: Vec<String>,
}

#[derive(Deserialize, JsonSchema)]
pub struct ReassignReq {
    from_profile_id: String,
    to_profile_id: String,
    record_ids: Vec<String>,
}

#[derive(Deserialize, JsonSchema)]
pub struct MemberReq {
    /// Profile UUID, if the person has a profile.
    profile_id: Option<String>,
    /// Name as written; required when there is no profile.
    name: Option<String>,
    /// The documented relationship, e.g. "son of Jacob Kent".
    relationship: String,
    confidence: Confidence,
    /// The citation that documents the relationship.
    citation: String,
}

#[derive(Deserialize, JsonSchema)]
pub struct GroupReq {
    /// Omit to create a new family group.
    id: Option<String>,
    title: Option<String>,
    dates: Option<String>,
    locations: Option<Vec<String>>,
    summary: Option<String>,
    research_scope: Option<String>,
    /// When given, replaces all members.
    members: Option<Vec<MemberReq>>,
}

#[derive(Deserialize, JsonSchema)]
pub struct VisibilityReq {
    /// "profile" or "family_group".
    kind: String,
    id: String,
    /// "published" (visitors see it) or "draft" (administrators only).
    visibility: String,
}

#[derive(Deserialize, JsonSchema)]
pub struct ImportReq {
    /// A research export (version 1 from the old page, or version 2 from export_research).
    data: Value,
    /// "merge" (default; keeps existing items with the same id) or "replace" (deletes all research first).
    mode: Option<String>,
    /// Default true: report what would happen without writing. Run again with false to apply.
    dry_run: Option<bool>,
}

#[derive(Deserialize, JsonSchema)]
pub struct RestoreReq {
    id: String,
    /// Must be true. Restoring replaces all current research (a backup is taken first).
    #[serde(default)]
    confirm: bool,
}

#[derive(Deserialize, JsonSchema)]
pub struct AuditReq {
    limit: Option<i64>,
    /// Only events for this profile, group or record UUID, or township key.
    entity_id: Option<String>,
}

#[derive(Deserialize, JsonSchema)]
pub struct CreateRecordReq {
    /// One of: Land; Tax ratables and lists; Census; Military; Court; Births, marriages, deaths;
    /// Wills and probate estates; Miscellaneous.
    category: String,
    /// The record as written. Required: title (what the record is, e.g. "Deed", "1830 Census"),
    /// surname, and a date (as written, e.g. "7 May 1811", or "n.d.") or year. Optional:
    /// given_names, year (number, 0 if undated), place (as written), county (the county the record
    /// names: Essex, Morris, Passaic, Bergen, Union, Sussex, a New York county such as Orange, or
    /// one without townships on the map yet: Hudson, Hunterdon, Mercer, Middlesex, Monmouth,
    /// Somerset, Warren, Dutchess, Sullivan, Ulster, Bucks, Monroe, Northampton, Pike, Wayne,
    /// Fairfield, Litchfield, New Haven; in the Upper Susquehanna & Finger Lakes region: Bradford,
    /// Susquehanna, "Tioga (PA)", Broome, "Tioga (NY)", Tompkins, Chemung, Schuyler, Cortland, Cayuga,
    /// Seneca, Chenango), township (old-township key such as caldwell, newark,
    /// hanover, saddle; puts the record in that township's list), source_county, subcategory,
    /// details, citation, url (link to the image or book).
    fields: Map<String, Value>,
    /// Set true only after the user confirms nobody in the record is living (dates after 1900).
    #[serde(default)]
    confirm_not_living: bool,
}

#[derive(Deserialize, JsonSchema)]
pub struct SetListedReq {
    /// Record UUID or page id (legacy id). The ids never change.
    id: String,
    /// The approved value of the record's listed flag (true = listed). It must agree with what the
    /// server works out for the record; nothing else about the record changes.
    listed: bool,
}

#[derive(Deserialize, JsonSchema)]
pub struct UpdateRecordReq {
    /// Record UUID or page id (legacy id). The ids never change.
    id: String,
    /// Only the fields to change. Names depend on the record's list (get_record shows them):
    /// TLR: category, subcategory, title, source_county, place, date, year, given_names, surname,
    /// details, url, citation, township, county, lettered_place (optional: a lettered map place such
    /// as "A"; the record then also shows at that marker, still one record; "" removes it). D (land deeds): place_key, year, citation,
    /// details, acres, url (optional: the document link; "" removes it). RATS (tax lists): name, year, entry, note, year_to, township, citation (optional;
    /// the source citation, kept apart from the entry wording; "" removes it), url (optional: the document link;
    /// "" removes it).
    /// UNPLACED, UNPLACED_M, R (written entries): text. Only <b> and <i> tags are allowed in
    /// entry and text.
    fields: Map<String, Value>,
    /// Set true only after the user confirms nobody in the record is living (dates after 1900).
    #[serde(default)]
    confirm_not_living: bool,
}

#[derive(Deserialize, JsonSchema)]
pub struct ListNameRowsReq {
    /// Only this record's rows (UUID or page id). Omit for every row.
    record_id: Option<String>,
    /// Default 100, at most 500.
    limit: Option<i64>,
    /// Rows to skip (default 0).
    offset: Option<i64>,
}

#[derive(Deserialize, JsonSchema)]
pub struct AddNameRowsReq {
    /// The record the rows belong to (UUID or page id). The record is never changed.
    record_id: String,
    /// The rows (see the tool description for the fields).
    rows: Vec<Value>,
}

#[derive(Deserialize, JsonSchema)]
pub struct LoadNameRowsReq {
    /// Rows for many records, in index order. Each row names its record in `r` (record UUID or page id).
    rows: Vec<Value>,
}

#[derive(Deserialize, JsonSchema)]
pub struct UpdateNameRowReq {
    /// The row's id (from list_name_rows).
    id: i64,
    /// The whole new row; it replaces the old one. Its record does not change.
    row: Value,
}

#[derive(Deserialize, JsonSchema)]
pub struct RemoveNameRowsReq {
    /// Ids of the rows to remove (from list_name_rows).
    ids: Vec<i64>,
}

#[derive(Deserialize, JsonSchema)]
pub struct ListMapEntriesReq {
    /// Only this kind: resident, haplogroup or place. Omit for all.
    kind: Option<String>,
}

#[derive(Deserialize, JsonSchema)]
pub struct SaveMapEntriesReq {
    /// The entries, in page order. An entry whose kind and key exist replaces that entry in its place; others are
    /// added at the end.
    entries: Vec<MapEntryIn>,
}

#[derive(Deserialize, JsonSchema)]
pub struct RemoveMapEntriesReq {
    /// The entries to remove, by kind and key (entry not needed).
    entries: Vec<MapEntryIn>,
}

#[derive(Deserialize, JsonSchema)]
pub struct DeleteRecordReq {
    /// Record UUID or page id.
    id: String,
    /// Why it is removed (kept in the audit log).
    reason: Option<String>,
    /// Must be true. Ask the user first, stating which record will be removed.
    #[serde(default)]
    confirm: bool,
}

#[derive(Deserialize, JsonSchema)]
pub struct SourceReq {
    /// The link text, e.g. "Saddle Brook".
    label: String,
    /// An http(s) link.
    url: String,
}

#[derive(Deserialize, JsonSchema)]
pub struct TownshipReq {
    /// The old township's key, e.g. saddle, franklin, newtown, caldwell.
    key: String,
    /// The history text (only <b> and <i> tags). Omit to keep it.
    history: Option<String>,
    /// The sources, replacing all of them. Omit to keep them.
    sources: Option<Vec<SourceReq>>,
}

#[derive(Deserialize, JsonSchema)]
pub struct PreviewReq {
    /// Profile UUID. Give this or family_group_id.
    profile_id: Option<String>,
    family_group_id: Option<String>,
}

// ---------- helpers ----------

fn profile_json(p: &Profile) -> Value {
    json!({
        "id": p.id, "full_name": p.full_name, "spelling_variants": p.spelling_variants,
        "birth_death_dates": p.birth_death_dates, "locations": p.locations, "bio_summary": p.bio_summary,
        "visibility": p.visibility, "research_scope": p.research_scope,
        "assignments": p.assignments.iter().map(|a| json!({
            "record_id": a.record_id, "legacy_id": a.legacy_hash, "confidence": a.confidence.as_str(),
            "explanation": a.explanation, "record": a.snapshot, "marker_keys": a.marker_keys,
        })).collect::<Vec<_>>(),
    })
}

fn group_json(g: &FamilyGroup) -> Value {
    json!({
        "id": g.id, "title": g.title, "dates": g.dates, "locations": g.locations, "summary": g.summary,
        "visibility": g.visibility, "research_scope": g.research_scope,
        "members": g.members.iter().map(|m| json!({
            "profile_id": m.profile_id, "name": m.name, "relationship": m.relationship,
            "confidence": m.confidence.as_str(), "citation": m.citation,
        })).collect::<Vec<_>>(),
    })
}

async fn load_profile(c: &mut PgConnection, id: Uuid) -> Result<Option<Profile>, ErrorData> {
    Ok(oft_db::research(c)
        .await
        .map_err(internal)?
        .profiles
        .into_iter()
        .find(|p| p.id == id))
}

async fn load_group(c: &mut PgConnection, id: Uuid) -> Result<Option<FamilyGroup>, ErrorData> {
    Ok(oft_db::research(c)
        .await
        .map_err(internal)?
        .family_groups
        .into_iter()
        .find(|g| g.id == id))
}

fn record_category(r: &oft_db::Record) -> &'static str {
    match (&r.source_list, &r.entry) {
        (Some(l), Some(v)) => recs::category(l, v, &r.type_label),
        _ => recs::category("", &Value::Null, &r.type_label),
    }
}

/// The only records whose stored listed flag this tool may change: the five corrections Michelle accepted on
/// 16 Dec 2026 (13 approved 13 Dec, less the eight map narratives she keeps unchanged, flags included). Any
/// other record is refused, even where the server's rule disagrees with its stored flag. Widening this list
/// needs her approval of each record and a release.
pub(crate) const LISTED_FIX_ALLOWED: [&str; 5] = [
    "s2e962453ca3ded7b",
    "s202bf0bb48400f67",
    "s3a6ddd643094ae38",
    "sdb1419cfe0b5c43b",
    "s4b3c67bed49627b0",
];

/// A record as the record tools show it: its ids, its entry as named fields, and what the page shows.
/// Whether a record's stored listed flag may be set to `want`: an active record with an entry, a
/// value that agrees with the server's own rule (the same rule every save applies), a real change, and
/// one of the five accepted corrections (`LISTED_FIX_ALLOWED`).
pub(crate) fn listed_check(ctx: &recs::Ctx, r: &oft_db::Record, want: bool) -> Result<(), String> {
    let (Some(list), Some(v)) = (r.source_list.as_deref(), r.entry.as_ref()) else {
        return Err("this record has no entry (removed before records could be edited)".into());
    };
    if r.status != "active" {
        return Err("this record was removed from the map".into());
    }
    let held = recs::held(&r.legacy_hash);
    let mut d = ctx.derive(list, r.source_group.as_deref(), v);
    d.listed &= !held;
    let yn = |b: bool| if b { "Yes" } else { "No" };
    if want != d.listed {
        return Err(format!(
            "the server's rule gives listed = {} for this record{}, not {}; the flag cannot be set against it",
            yn(d.listed),
            if held {
                " (held out of the Records list)"
            } else {
                ""
            },
            yn(want)
        ));
    }
    if r.listed == want {
        return Err(format!(
            "the flag is already {}; nothing to change",
            yn(want)
        ));
    }
    if !LISTED_FIX_ALLOWED.contains(&r.legacy_hash.as_str()) {
        return Err(format!(
            "{} is not one of the five listed-flag corrections accepted on 16 Dec 2026; this tool changes only those",
            r.legacy_hash
        ));
    }
    Ok(())
}

fn record_json(r: &oft_db::Record) -> Value {
    let list = r.source_list.as_deref().unwrap_or("");
    json!({
        "id": r.id, "page_id": r.legacy_hash, "list": r.source_list, "group": r.source_group,
        "status": r.status, "listed": r.listed, "category": record_category(r),
        "fields": r.entry.as_ref().map(|v| recs::entry_fields(list, v)),
        "shown": {"year": r.year_text, "type": r.type_label, "citation": r.citation, "details": r.details,
                  "place": r.place, "sections": r.sections, "marker_keys": r.marker_keys},
        "source_citation": source_cite(r),
    })
}

/// The record's complete source citation as stored ("" if none), shown beside the page's own text.
fn source_cite(r: &oft_db::Record) -> String {
    match (r.source_list.as_deref(), r.entry.as_ref()) {
        (Some(list), Some(v)) => recs::source_citation(list, v),
        _ => String::new(),
    }
}

const SECTIONS_NOTE: &str = "The record list on the site updates at once. Section names in search results are \
    read from the site with `oft-api import-sections` after `just parity`.";

fn scope(s: Option<String>, current: &str) -> Result<String, String> {
    match s.as_deref() {
        None => Ok(current.to_string()),
        Some(v @ ("general" | "project" | "own_line")) => Ok(v.to_string()),
        Some(v) => Err(format!(
            "research_scope must be general, project or own_line (got {v:?})"
        )),
    }
}

fn clean_list(v: Vec<String>) -> Vec<String> {
    v.iter()
        .map(|s| cut(s, 200))
        .filter(|s| !s.is_empty())
        .collect()
}

#[tool_router]
impl Mcp {
    pub fn new(st: AppState) -> Self {
        Self { st, shared: None }
    }

    /// For the approval page: write tools run inside `shared` and never commit it themselves.
    pub(crate) fn in_shared(st: AppState, shared: Shared) -> Self {
        Self {
            st,
            shared: Some(shared),
        }
    }

    /// The transaction a write tool works in.
    async fn begin(&self) -> Result<Tx, ErrorData> {
        match &self.shared {
            Some(sh) => Ok(Tx::Shared(sh.clone().lock_owned().await)),
            None => Ok(Tx::Own(self.st.pool.begin().await.map_err(internal)?)),
        }
    }

    async fn conn(
        &self,
    ) -> Result<oft_db::sqlx::pool::PoolConnection<oft_db::sqlx::Postgres>, ErrorData> {
        self.st.pool.acquire().await.map_err(internal)
    }

    #[tool(
        description = "Search the historical records. Every word must appear. Returns records with their id, \
        year, type, citation and details as the site lists them, place, current assignments, and source_citation \
        (the record's complete source citation as stored, when it has one; its words are searched too). Use the ids \
        with assign_records.",
        annotations(read_only_hint = true)
    )]
    async fn search_records(&self, Parameters(q): Parameters<SearchReq>) -> R {
        let mut c = self.conn().await?;
        let f = oft_db::RecordFilter {
            words: words(&q.query),
            year_from: q.year_from,
            year_to: q.year_to,
            types: q.types,
            place: q.place.filter(|p| !p.trim().is_empty()),
            assignment: q.assignment,
            include_unlisted: q.include_unlisted,
            limit: q.limit.unwrap_or(50).clamp(1, 200),
            offset: q.offset.unwrap_or(0).max(0),
        };
        let (rows, total) = oft_db::search_records(&mut c, &f).await.map_err(internal)?;
        let research = oft_db::research(&mut c).await.map_err(internal)?;
        let recs: Vec<Value> = rows
            .iter()
            .map(|r| {
                let assigned: Vec<Value> = research
                    .profiles
                    .iter()
                    .flat_map(|p| p.assignments.iter().filter(|a| a.record_id == r.id).map(move |a| {
                        json!({"profile_id": p.id, "profile": p.full_name, "confidence": a.confidence.as_str()})
                    }))
                    .collect();
                let mut o = json!({"id": r.id, "legacy_id": r.legacy_hash, "year": r.year_text, "type": r.type_label,
                       "category": record_category(r), "citation": r.citation, "details": r.details, "place": r.place,
                       "sections": r.sections, "listed": r.listed, "assigned_to": assigned});
                let sc = source_cite(r);
                if !sc.is_empty() {
                    o["source_citation"] = json!(sc);
                }
                o
            })
            .collect();
        ok(
            json!({"total": total, "returned": recs.len(), "offset": f.offset, "records": recs,
                  "note": "Records are AI-assisted transcriptions; names are as written and one name may be several people."}),
        )
    }

    #[tool(
        description = "Get one record by UUID or legacy id, with every profile it is assigned to, its list, \
        category, named fields (the names update_record takes) and source_citation (the complete source citation \
        as stored; \"\" if none).",
        annotations(read_only_hint = true)
    )]
    async fn get_record(&self, Parameters(q): Parameters<IdReq>) -> R {
        let mut c = self.conn().await?;
        let Some(r) = oft_db::record(&mut c, q.id.trim())
            .await
            .map_err(internal)?
        else {
            return fail("no record with that id");
        };
        let research = oft_db::research(&mut c).await.map_err(internal)?;
        let assigned: Vec<Value> = research
            .profiles
            .iter()
            .flat_map(|p| p.assignments.iter().filter(|a| a.record_id == r.id).map(move |a| {
                json!({"profile_id": p.id, "profile": p.full_name, "confidence": a.confidence.as_str(), "explanation": a.explanation})
            }))
            .collect();
        // The stored columns as before, plus the record tools' view (category, named fields, shown).
        let mut rec = serde_json::to_value(&r).map_err(internal)?;
        if let (Some(o), Value::Object(extra)) = (rec.as_object_mut(), record_json(&r)) {
            for (k, v) in extra {
                o.entry(k).or_insert(v);
            }
        }
        ok(json!({"record": rec, "assigned_to": assigned}))
    }

    #[tool(
        description = "List all profiles and family groups (drafts included) with counts.",
        annotations(read_only_hint = true)
    )]
    async fn list_research(&self) -> R {
        let mut c = self.conn().await?;
        let r = oft_db::research(&mut c).await.map_err(internal)?;
        ok(json!({
            "profiles": r.profiles.iter().map(|p| json!({
                "id": p.id, "full_name": p.full_name, "birth_death_dates": p.birth_death_dates,
                "visibility": p.visibility, "research_scope": p.research_scope,
                "records": p.assignments.len(),
                "proven": p.assignments.iter().filter(|a| a.confidence == Confidence::Proven).count(),
            })).collect::<Vec<_>>(),
            "family_groups": r.family_groups.iter().map(|g| json!({
                "id": g.id, "title": g.title, "dates": g.dates, "visibility": g.visibility,
                "research_scope": g.research_scope, "members": g.members.len(),
            })).collect::<Vec<_>>(),
        }))
    }

    #[tool(
        description = "Get a profile with all of its assigned records and the family groups it is in.",
        annotations(read_only_hint = true)
    )]
    async fn get_profile(&self, Parameters(q): Parameters<IdReq>) -> R {
        let id = match parse_id(&q.id, "id") {
            Ok(i) => i,
            Err(e) => return fail(e),
        };
        let mut c = self.conn().await?;
        let r = oft_db::research(&mut c).await.map_err(internal)?;
        let Some(p) = r.profiles.iter().find(|p| p.id == id) else {
            return fail("no profile with that id");
        };
        let groups: Vec<Value> = r
            .family_groups
            .iter()
            .filter(|g| g.members.iter().any(|m| m.profile_id == Some(id)))
            .map(|g| json!({"id": g.id, "title": g.title}))
            .collect();
        let mut v = profile_json(p);
        v["family_groups"] = json!(groups);
        ok(v)
    }

    #[tool(
        description = "Get a family group with its members.",
        annotations(read_only_hint = true)
    )]
    async fn get_family_group(&self, Parameters(q): Parameters<IdReq>) -> R {
        let id = match parse_id(&q.id, "id") {
            Ok(i) => i,
            Err(e) => return fail(e),
        };
        let mut c = self.conn().await?;
        match load_group(&mut c, id).await? {
            Some(g) => ok(group_json(&g)),
            None => fail("no family group with that id"),
        }
    }

    #[tool(
        description = "Create a profile (omit id) or update one (only the fields given change). \
        New profiles are drafts. Never infer a person from a name alone; profiles are the researcher's conclusions."
    )]
    async fn save_profile(
        &self,
        Parameters(q): Parameters<ProfileReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        let (mut p, before) = match q.id.as_deref() {
            Some(s) => {
                let id = match parse_id(s, "id") {
                    Ok(i) => i,
                    Err(e) => return fail(e),
                };
                match load_profile(&mut tx, id).await? {
                    Some(p) => {
                        let b = profile_json(&p);
                        (p, Some(b))
                    }
                    None => return fail("no profile with that id"),
                }
            }
            None => (
                Profile {
                    id: Uuid::new_v4(),
                    full_name: String::new(),
                    spelling_variants: vec![],
                    birth_death_dates: String::new(),
                    locations: vec![],
                    bio_summary: String::new(),
                    visibility: "draft".into(),
                    research_scope: "general".into(),
                    assignments: vec![],
                },
                None,
            ),
        };
        if let Some(v) = q.full_name {
            p.full_name = cut(&v, 200);
        }
        if let Some(v) = q.spelling_variants {
            p.spelling_variants = clean_list(v);
        }
        if let Some(v) = q.birth_death_dates {
            p.birth_death_dates = cut(&v, 200);
        }
        if let Some(v) = q.locations {
            p.locations = clean_list(v);
        }
        if let Some(v) = q.bio_summary {
            p.bio_summary = cut(&v, 4000);
        }
        p.research_scope = match scope(q.research_scope, &p.research_scope) {
            Ok(s) => s,
            Err(e) => return fail(e),
        };
        if p.full_name.is_empty() {
            return fail("full_name is required");
        }
        if living_person_risk(&p.birth_death_dates) && !q.confirm_not_living {
            return fail(
                "The dates include a year after 1900. This site must not hold living people (PRD §11 #11). \
                Ask the user to confirm the person is not living, then call again with confirm_not_living: true.",
            );
        }
        oft_db::save_profile(&mut tx, &p, None, Some(user.id))
            .await
            .map_err(internal)?;
        let after = profile_json(&p);
        let action = if before.is_some() { "update" } else { "create" };
        oft_db::audit(
            &mut tx,
            Some(user.id),
            action,
            "profile",
            Some(&p.id.to_string()),
            before.as_ref(),
            Some(&after),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"saved": action, "profile": after}))
    }

    #[tool(
        description = "Delete a profile and its record assignments. The records themselves are never changed; \
        family groups keep the member's name. Ask the user first and pass confirm: true.",
        annotations(destructive_hint = true)
    )]
    async fn delete_profile(
        &self,
        Parameters(q): Parameters<DeleteReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let id = match parse_id(&q.id, "id") {
            Ok(i) => i,
            Err(e) => return fail(e),
        };
        let mut tx = self.begin().await?;
        let r = oft_db::research(&mut tx).await.map_err(internal)?;
        let Some(p) = r.profiles.iter().find(|p| p.id == id) else {
            return fail("no profile with that id");
        };
        let groups = r
            .family_groups
            .iter()
            .filter(|g| g.members.iter().any(|m| m.profile_id == Some(id)))
            .count();
        if !q.confirm {
            return fail(format!(
                "Not deleted. Deleting \"{}\" removes {} record assignment(s) and unlinks it from {} family group(s) \
                 (their member names stay). Ask the user, then call again with confirm: true.",
                p.full_name,
                p.assignments.len(),
                groups
            ));
        }
        let before = profile_json(p);
        oft_db::delete_profile(&mut tx, id)
            .await
            .map_err(internal)?;
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "delete",
            "profile",
            Some(&id.to_string()),
            Some(&before),
            None,
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(
            json!({"deleted": p.full_name, "assignments_removed": p.assignments.len(), "groups_unlinked": groups}),
        )
    }

    #[tool(
        description = "Assign records to a profile (or to a new draft profile), each with a confidence \
        (Proven or Probable) and a one-sentence explanation. Assigning a record to the same profile again replaces \
        the earlier assignment. The record itself is never changed."
    )]
    async fn assign_records(
        &self,
        Parameters(q): Parameters<AssignReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        if q.records.is_empty() {
            return fail("records is empty");
        }
        if let Some(bad) = q
            .records
            .iter()
            .position(|r| r.explanation.trim().is_empty())
        {
            return fail(format!(
                "record {} has no explanation; each needs one sentence saying why",
                bad + 1
            ));
        }
        let mut tx = self.begin().await?;
        let profile = match (
            q.profile_id.as_deref(),
            q.new_profile_name.as_deref().map(str::trim),
        ) {
            (Some(id), _) => match parse_id(id, "profile_id") {
                Ok(id) => match load_profile(&mut tx, id).await? {
                    Some(p) => p,
                    None => return fail("no profile with that profile_id"),
                },
                Err(e) => return fail(e),
            },
            (None, Some(name)) if !name.is_empty() => {
                let p = Profile {
                    id: Uuid::new_v4(),
                    full_name: cut(name, 200),
                    spelling_variants: vec![],
                    birth_death_dates: String::new(),
                    locations: vec![],
                    bio_summary: String::new(),
                    visibility: "draft".into(),
                    research_scope: "general".into(),
                    assignments: vec![],
                };
                oft_db::save_profile(&mut tx, &p, None, Some(user.id))
                    .await
                    .map_err(internal)?;
                let after = profile_json(&p);
                oft_db::audit(
                    &mut tx,
                    Some(user.id),
                    "create",
                    "profile",
                    Some(&p.id.to_string()),
                    None,
                    Some(&after),
                )
                .await
                .map_err(internal)?;
                p
            }
            _ => return fail("give profile_id or new_profile_name"),
        };
        let mut done = vec![];
        for item in &q.records {
            let Some(rec) = oft_db::record(&mut tx, item.record_id.trim())
                .await
                .map_err(internal)?
            else {
                return fail(format!(
                    "no record with id {:?}; nothing was saved",
                    item.record_id
                ));
            };
            if rec.status != "active" {
                return fail(format!(
                    "record {:?} was removed from the map; nothing was saved",
                    item.record_id
                ));
            }
            let before = profile
                .assignments
                .iter()
                .find(|a| a.record_id == rec.id)
                .map(
                    |a| json!({"confidence": a.confidence.as_str(), "explanation": a.explanation}),
                );
            let explanation = cut(&item.explanation, 600);
            oft_db::upsert_assignment(
                &mut tx,
                profile.id,
                &rec,
                item.confidence,
                &explanation,
                Some(user.id),
            )
            .await
            .map_err(internal)?;
            let after = json!({"profile_id": profile.id, "record_id": rec.id, "confidence": item.confidence.as_str(), "explanation": explanation});
            let action = if before.is_some() { "update" } else { "create" };
            oft_db::audit(
                &mut tx,
                Some(user.id),
                action,
                "assignment",
                Some(&profile.id.to_string()),
                before.as_ref(),
                Some(&after),
            )
            .await
            .map_err(internal)?;
            done.push(json!({"record_id": rec.id, "year": rec.year_text, "citation": rec.citation, "confidence": item.confidence.as_str(), "replaced": before.is_some()}));
        }
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(
            json!({"profile_id": profile.id, "profile": profile.full_name, "visibility": profile.visibility, "assigned": done}),
        )
    }

    #[tool(description = "Remove record assignments from a profile. The records are not changed.")]
    async fn unassign_records(
        &self,
        Parameters(q): Parameters<UnassignReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let pid = match parse_id(&q.profile_id, "profile_id") {
            Ok(i) => i,
            Err(e) => return fail(e),
        };
        let mut tx = self.begin().await?;
        let ids = match self.record_ids(&mut tx, &q.record_ids).await? {
            Ok(v) => v,
            Err(e) => return fail(e),
        };
        let n = oft_db::delete_assignments(&mut tx, pid, &ids)
            .await
            .map_err(internal)?;
        let b = json!({"profile_id": pid, "record_ids": ids});
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "delete",
            "assignment",
            Some(&pid.to_string()),
            Some(&b),
            None,
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"removed": n}))
    }

    #[tool(
        description = "Move record assignments from one profile to another, keeping confidence and explanation."
    )]
    async fn reassign_records(
        &self,
        Parameters(q): Parameters<ReassignReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let (from, to) = match (
            parse_id(&q.from_profile_id, "from_profile_id"),
            parse_id(&q.to_profile_id, "to_profile_id"),
        ) {
            (Ok(a), Ok(b)) => (a, b),
            (Err(e), _) | (_, Err(e)) => return fail(e),
        };
        let mut tx = self.begin().await?;
        if load_profile(&mut tx, to).await?.is_none() {
            return fail("no profile with to_profile_id");
        }
        let ids = match self.record_ids(&mut tx, &q.record_ids).await? {
            Ok(v) => v,
            Err(e) => return fail(e),
        };
        let n = oft_db::reassign(&mut tx, from, to, &ids)
            .await
            .map_err(internal)?;
        let after = json!({"from": from, "to": to, "record_ids": ids});
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "update",
            "assignment",
            Some(&from.to_string()),
            None,
            Some(&after),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"moved": n}))
    }

    #[tool(
        description = "Create a family group (omit id) or update one. Members, when given, replace all members; \
        each needs the documented relationship, its confidence and a supporting citation. Never infer relationships."
    )]
    async fn save_family_group(
        &self,
        Parameters(q): Parameters<GroupReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        let research = oft_db::research(&mut tx).await.map_err(internal)?;
        let (mut g, before) = match q.id.as_deref() {
            Some(s) => {
                let id = match parse_id(s, "id") {
                    Ok(i) => i,
                    Err(e) => return fail(e),
                };
                match research.family_groups.iter().find(|g| g.id == id) {
                    Some(g) => (g.clone(), Some(group_json(g))),
                    None => return fail("no family group with that id"),
                }
            }
            None => (
                FamilyGroup {
                    id: Uuid::new_v4(),
                    title: String::new(),
                    dates: String::new(),
                    locations: vec![],
                    summary: String::new(),
                    visibility: "draft".into(),
                    research_scope: "general".into(),
                    members: vec![],
                },
                None,
            ),
        };
        if let Some(v) = q.title {
            g.title = cut(&v, 200);
        }
        if let Some(v) = q.dates {
            g.dates = cut(&v, 200);
        }
        if let Some(v) = q.locations {
            g.locations = clean_list(v);
        }
        if let Some(v) = q.summary {
            g.summary = cut(&v, 4000);
        }
        g.research_scope = match scope(q.research_scope, &g.research_scope) {
            Ok(s) => s,
            Err(e) => return fail(e),
        };
        if g.title.is_empty() {
            return fail("title is required");
        }
        if let Some(ms) = q.members {
            let mut members = vec![];
            for (i, m) in ms.into_iter().enumerate() {
                let pid = match m
                    .profile_id
                    .as_deref()
                    .filter(|s| !s.trim().is_empty())
                    .map(|s| parse_id(s, "profile_id"))
                {
                    Some(Ok(id)) => Some(id),
                    Some(Err(e)) => return fail(format!("member {}: {e}", i + 1)),
                    None => None,
                };
                let pname = pid.and_then(|id| {
                    research
                        .profiles
                        .iter()
                        .find(|p| p.id == id)
                        .map(|p| p.full_name.clone())
                });
                if pid.is_some() && pname.is_none() {
                    return fail(format!("member {}: no profile with that profile_id", i + 1));
                }
                let name = m
                    .name
                    .map(|n| cut(&n, 200))
                    .filter(|n| !n.is_empty())
                    .or(pname)
                    .unwrap_or_default();
                let (relationship, citation) = (cut(&m.relationship, 300), cut(&m.citation, 600));
                if name.is_empty() || relationship.is_empty() || citation.is_empty() {
                    return fail(format!(
                        "member {}: give a person (profile_id or name), the documented relationship and a supporting citation",
                        i + 1
                    ));
                }
                members.push(Member {
                    profile_id: pid,
                    name,
                    relationship,
                    confidence: m.confidence,
                    citation,
                });
            }
            g.members = members;
        }
        oft_db::save_group(&mut tx, &g, None, Some(user.id))
            .await
            .map_err(internal)?;
        let after = group_json(&g);
        let action = if before.is_some() { "update" } else { "create" };
        oft_db::audit(
            &mut tx,
            Some(user.id),
            action,
            "family_group",
            Some(&g.id.to_string()),
            before.as_ref(),
            Some(&after),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"saved": action, "family_group": after}))
    }

    #[tool(
        description = "Delete a family group. Profiles and records are not changed. Ask the user first and pass confirm: true.",
        annotations(destructive_hint = true)
    )]
    async fn delete_family_group(
        &self,
        Parameters(q): Parameters<DeleteReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let id = match parse_id(&q.id, "id") {
            Ok(i) => i,
            Err(e) => return fail(e),
        };
        let mut tx = self.begin().await?;
        let Some(g) = load_group(&mut tx, id).await? else {
            return fail("no family group with that id");
        };
        if !q.confirm {
            return fail(format!(
                "Not deleted. Ask the user to confirm deleting \"{}\" ({} members), then call again with confirm: true.",
                g.title,
                g.members.len()
            ));
        }
        let before = group_json(&g);
        oft_db::delete_group(&mut tx, id).await.map_err(internal)?;
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "delete",
            "family_group",
            Some(&id.to_string()),
            Some(&before),
            None,
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"deleted": g.title}))
    }

    #[tool(
        description = "Publish a profile or family group (visitors see it) or move it back to draft."
    )]
    async fn set_visibility(
        &self,
        Parameters(q): Parameters<VisibilityReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let id = match parse_id(&q.id, "id") {
            Ok(i) => i,
            Err(e) => return fail(e),
        };
        if !matches!(q.visibility.as_str(), "published" | "draft")
            || !matches!(q.kind.as_str(), "profile" | "family_group")
        {
            return fail(
                "kind must be profile or family_group; visibility must be published or draft",
            );
        }
        let mut tx = self.begin().await?;
        let n = oft_db::set_visibility(&mut tx, &q.kind, id, &q.visibility, user.id)
            .await
            .map_err(internal)?;
        if n == 0 {
            return fail(format!("no {} with that id", q.kind));
        }
        let after = json!({"visibility": q.visibility});
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "update",
            &q.kind,
            Some(&id.to_string()),
            None,
            Some(&after),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"id": id, "visibility": q.visibility}))
    }

    #[tool(
        description = "Add a historical record to the map (it appears in the record lists at once). Give its \
        category and its fields as written in the source; never infer people or kinship. A new record gets a \
        permanent id (its UUID) that never changes. Records with dates after 1900 need confirm_not_living. \
        Put a document link in url, not in the citation or details."
    )]
    async fn create_record(
        &self,
        Parameters(q): Parameters<CreateRecordReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let ctx = oft_db::entry_ctx(&mut tx).await.map_err(internal)?;
        let v = match ctx.new_tlr(q.category.trim(), &q.fields) {
            Ok(v) => v,
            Err(e) => return fail(format!("Not created: {e}")),
        };
        if living_person_risk(&recs::Ctx::dates_text("TLR", &v)) && !q.confirm_not_living {
            return fail(LIVING);
        }
        let d = ctx.derive("TLR", None, &v);
        let id = Uuid::new_v4();
        let position = oft_db::next_position(&mut tx, "TLR", None)
            .await
            .map_err(internal)?;
        let r = oft_db::new_entry_record(id, &id.to_string(), "TLR", None, position, v, &d);
        oft_db::insert_entry(&mut tx, &r).await.map_err(internal)?;
        let after = record_json(&r);
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "create",
            "record",
            Some(&id.to_string()),
            None,
            Some(&after),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"created": after, "note": SECTIONS_NOTE}))
    }

    #[tool(
        description = "Correct a record's stored listed flag (whether search_records finds it without \
        include_unlisted). Only the flag changes: no wording, citation, link, place, county, township, lettered \
        place, id or section. The flag is worked out by the server from the record; a value that disagrees with \
        that rule, a record held out of the Records list, a removed record, an unchanged flag, or any record other \
        than the five accepted corrections (s2e962453ca3ded7b, s202bf0bb48400f67, s3a6ddd643094ae38, \
        sdb1419cfe0b5c43b, s4b3c67bed49627b0) is refused."
    )]
    async fn set_record_listed(
        &self,
        Parameters(q): Parameters<SetListedReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let Some(mut r) = oft_db::record(&mut tx, q.id.trim())
            .await
            .map_err(internal)?
        else {
            return fail("no record with that id");
        };
        let ctx = oft_db::entry_ctx(&mut tx).await.map_err(internal)?;
        if let Err(e) = listed_check(&ctx, &r, q.listed) {
            return fail(format!("Not changed: {e}"));
        }
        let before = record_json(&r);
        oft_db::set_record_listed(&mut tx, r.id, q.listed)
            .await
            .map_err(internal)?;
        r.listed = q.listed;
        let after = record_json(&r);
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "update",
            "record",
            Some(&r.id.to_string()),
            Some(&before),
            Some(&after),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"updated": after}))
    }

    #[tool(
        description = "Correct a historical record: only the fields given change. The record keeps its id and page \
        id, so research assigned to it stays attached. get_record shows the record's list and field names. \
        A document link goes in url (TLR, D and RATS), not in the citation or details."
    )]
    async fn update_record(
        &self,
        Parameters(q): Parameters<UpdateRecordReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        if q.fields.is_empty() {
            return fail("fields is empty; give the fields to change");
        }
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let Some(mut r) = oft_db::record(&mut tx, q.id.trim())
            .await
            .map_err(internal)?
        else {
            return fail("no record with that id");
        };
        let (Some(list), Some(old)) = (r.source_list.clone(), r.entry.clone()) else {
            return fail(
                "this record was removed before records could be edited; it has no entry to change",
            );
        };
        if r.status != "active" {
            return fail("this record was removed from the map; nothing was changed");
        }
        let ctx = oft_db::entry_ctx(&mut tx).await.map_err(internal)?;
        let mut v = old.clone();
        if let Err(e) = ctx.apply(&list, &mut v, &q.fields) {
            return fail(format!("Not changed: {e}"));
        }
        if v == old {
            return ok(json!({"unchanged": true, "record": record_json(&r)}));
        }
        let dates = recs::Ctx::dates_text(&list, &v);
        if dates != recs::Ctx::dates_text(&list, &old)
            && living_person_risk(&dates)
            && !q.confirm_not_living
        {
            return fail(LIVING);
        }
        let before = record_json(&r);
        let mut d = ctx.derive(&list, r.source_group.as_deref(), &v);
        d.listed &= !recs::held(&r.legacy_hash);
        oft_db::update_entry(&mut tx, &mut r, v, &d)
            .await
            .map_err(internal)?;
        let after = record_json(&r);
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "update",
            "record",
            Some(&r.id.to_string()),
            Some(&before),
            Some(&after),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"updated": after, "note": SECTIONS_NOTE}))
    }

    #[tool(
        description = "Remove a record from the map. It is marked removed, never deleted: its text, id and history \
        stay in the database, the audit log and backups. A record with research assigned to it is refused until \
        those assignments are moved or removed. Ask the user first and pass confirm: true.",
        annotations(destructive_hint = true)
    )]
    async fn delete_record(
        &self,
        Parameters(q): Parameters<DeleteRecordReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let Some(r) = oft_db::record(&mut tx, q.id.trim())
            .await
            .map_err(internal)?
        else {
            return fail("no record with that id");
        };
        if r.status != "active" || r.source_list.is_none() {
            return fail("this record is already removed from the map");
        }
        let held = oft_db::record_assignees(&mut tx, r.id)
            .await
            .map_err(internal)?;
        if !held.is_empty() {
            let names: Vec<String> = held.iter().map(|(id, n)| format!("{n} ({id})")).collect();
            return fail(format!(
                "Not removed: the record is assigned to {}. Unassign or reassign it first.",
                names.join(", ")
            ));
        }
        if !q.confirm {
            return fail(format!(
                "Not removed. This takes \"{} {}: {}\" off the map (it is kept in the database and can be restored \
                 from a backup). Ask the user, then call again with confirm: true.",
                r.year_text,
                r.type_label,
                cut(&r.citation, 120)
            ));
        }
        let before = record_json(&r);
        oft_db::set_record_status(&mut tx, r.id, "removed")
            .await
            .map_err(internal)?;
        let after =
            json!({"status": "removed", "reason": q.reason.as_deref().map(|s| cut(s, 600))});
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "delete",
            "record",
            Some(&r.id.to_string()),
            Some(&before),
            Some(&after),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"removed": r.id, "page_id": r.legacy_hash}))
    }

    #[tool(
        description = "List the Name Index rows (who is named in which record, and in what part). Each row: id, record \
        (UUID and page id), position and the row as stored.",
        annotations(read_only_hint = true)
    )]
    async fn list_name_rows(&self, Parameters(q): Parameters<ListNameRowsReq>) -> R {
        let mut c = self.conn().await?;
        let rec = match q
            .record_id
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
        {
            Some(s) => match oft_db::record(&mut c, s).await.map_err(internal)? {
                Some(r) => Some(r.id),
                None => return fail("no record with that id"),
            },
            None => None,
        };
        let all = oft_db::name_rows_info(&mut c, rec, None)
            .await
            .map_err(internal)?;
        let total = all.len();
        let off = q.offset.unwrap_or(0).max(0) as usize;
        let lim = q.limit.unwrap_or(100).clamp(1, 500) as usize;
        let rows: Vec<_> = all.into_iter().skip(off).take(lim).collect();
        ok(json!({"total": total, "offset": off, "rows": rows}))
    }

    #[tool(
        description = "Add Name Index rows to a record: a name written in, or tied to, that record, with the person's \
        part, without changing the record. A row is an object: g (given name, required), p (part: neighbour, former, \
        witness, named, allottee, lotholder, devisee, heir, executor, administrator, chainbearer, remainderman; omit for a party), t (the record's own words that \
        show the name; must appear in the record's text when the name is written in it), sp (list of spellings: Kent, \
        Kint, Kindt, Kintt, Kenet, Kentt, Kinet, surname not given), f (a former name as written), o (wording taken from \
        another record, not this one), b (\"o\" when the name comes from another source), c (that source: k kind, c \
        citation, u https link, n note; required when b is \"o\"), rq (research reference: s source, k kind, n note), u \
        (uncertain reading), w (1 wife, 2 widow) and h (heading, for wife, widow or uncertain rows). Plain text only. \
        Never state that two same-named men are one person. Rows are added at the end of the index data."
    )]
    async fn add_name_rows(
        &self,
        Parameters(q): Parameters<AddNameRowsReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let Some(r) = oft_db::record(&mut tx, q.record_id.trim())
            .await
            .map_err(internal)?
        else {
            return fail("no record with that id");
        };
        if r.status != "active" || r.source_list.is_none() {
            return fail("this record is removed from the map");
        }
        let rows = match checked_name_rows(&r, &q.rows) {
            Ok(v) => v,
            Err(e) => return fail(e),
        };
        let ids = oft_db::add_name_rows(&mut tx, r.id, &rows, Some(user.id))
            .await
            .map_err(internal)?;
        for (id, row) in ids.iter().zip(&rows) {
            oft_db::audit(
                &mut tx,
                Some(user.id),
                "create",
                "name_row",
                Some(&id.to_string()),
                None,
                Some(&json!({"record": r.id, "page_id": r.legacy_hash, "row": row})),
            )
            .await
            .map_err(internal)?;
        }
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"added": ids, "record": r.id, "page_id": r.legacy_hash}))
    }

    #[tool(
        description = "Add many Name Index rows at once, for any records (one proposal; the first load of the index data). \
        Each row is as in add_name_rows and also carries `r`, its record's UUID or page id. Applied in the order given; \
        rows are added at the end of the index data. A record changed after the proposal is prepared makes it stale."
    )]
    async fn load_name_rows(
        &self,
        Parameters(q): Parameters<LoadNameRowsReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let checked = match self.checked_load(&mut tx, &q.rows).await? {
            Ok(v) => v,
            Err(e) => return fail(e),
        };
        let mut added = 0usize;
        for (r, row) in &checked {
            oft_db::add_name_rows(&mut tx, r.id, std::slice::from_ref(row), Some(user.id))
                .await
                .map_err(internal)?;
            added += 1;
        }
        let records: std::collections::BTreeSet<_> = checked.iter().map(|(r, _)| r.id).collect();
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "create",
            "name_row",
            Some("bulk"),
            None,
            Some(&json!({"rows": added, "records": records.len()})),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"added": added, "records": records.len()}))
    }

    #[tool(
        description = "Replace one Name Index row (its whole contents; same fields as add_name_rows). Its record and its \
        place in the index data stay. Use list_name_rows for ids."
    )]
    async fn update_name_row(
        &self,
        Parameters(q): Parameters<UpdateNameRowReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let Some(old) = oft_db::name_rows_info(&mut tx, None, Some(&[q.id]))
            .await
            .map_err(internal)?
            .pop()
        else {
            return fail("no name row with that id");
        };
        let Some(r) = oft_db::record(&mut tx, &old.record_id.to_string())
            .await
            .map_err(internal)?
        else {
            return fail("the row's record is missing");
        };
        let row = match checked_name_rows(&r, std::slice::from_ref(&q.row)) {
            Ok(mut v) => v.remove(0),
            Err(e) => return fail(e),
        };
        oft_db::update_name_row(&mut tx, q.id, &row)
            .await
            .map_err(internal)?;
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "update",
            "name_row",
            Some(&q.id.to_string()),
            Some(&json!({"record": r.id, "page_id": r.legacy_hash, "row": old.row})),
            Some(&json!({"record": r.id, "page_id": r.legacy_hash, "row": row})),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"updated": q.id}))
    }

    #[tool(
        description = "Remove Name Index rows by id. Only the index rows go; no record changes. Their contents stay in the \
        audit log and in backups.",
        annotations(destructive_hint = true)
    )]
    async fn remove_name_rows(
        &self,
        Parameters(q): Parameters<RemoveNameRowsReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        if q.ids.is_empty() {
            return fail("no ids given");
        }
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let old = oft_db::name_rows_info(&mut tx, None, Some(&q.ids))
            .await
            .map_err(internal)?;
        if let Some(m) = q.ids.iter().find(|i| !old.iter().any(|o| o.id == **i)) {
            return fail(format!("no name row {m}; nothing was removed"));
        }
        oft_db::delete_name_rows(&mut tx, &q.ids)
            .await
            .map_err(internal)?;
        for o in &old {
            oft_db::audit(
                &mut tx,
                Some(user.id),
                "delete",
                "name_row",
                Some(&o.id.to_string()),
                Some(&json!({"record": o.record_id, "page_id": o.page_id, "row": o.row})),
                None,
            )
            .await
            .map_err(internal)?;
        }
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"removed": q.ids}))
    }

    #[tool(
        description = "List the map entries: Early Residents (kind resident), haplogroup rings (kind haplogroup) and added \
        historical places (kind place), in page order. Each: id, kind, key, position and the entry as stored.",
        annotations(read_only_hint = true)
    )]
    async fn list_map_entries(&self, Parameters(q): Parameters<ListMapEntriesReq>) -> R {
        let mut c = self.conn().await?;
        let kind = q.kind.as_deref().map(str::trim).filter(|s| !s.is_empty());
        let all = oft_db::map_entries(&mut c, kind).await.map_err(internal)?;
        ok(json!({"total": all.len(), "entries": all}))
    }

    #[tool(
        description = "Add or replace map entries (one proposal, applied all together). Records are never changed. \
        kind resident, key = register number, entry: no (= key), n (name), pl (place as written), yr (years), lab \
        (label), cls \"R\", lv (how exactly placed: mk lettered place, twp township, cty county, pt approximate point, \
        out outside the map), mk (marker letter, for mk), tk (township key, for mk and twp), ck (county key, for cty), \
        lat and lon (for pt only), approx (true for an approximate point), rids (page ids of the active records behind \
        it; [] if none), html (optional pop-up note: p, h4, span class, b, i, br, a href https). kind haplogroup, key \
        m:<letter> or r:<register no>, entry {c: R, EA, EB or O}; a resident's ring needs that resident. kind place, \
        key a short lower-case name, entry: n, lat, lon, approx, html. kind letter, key one capital letter, or two (AA, AB ...) once A to Z are used, not used by the \
        original lettered places, entry: k (= key), g (Highlands, Helmer, Isaac, Hanover or Other), b (deed: place named \
        in the record; tag: approximate locality; twp: township only), lat, lon, t (title), src (source), nb (optional \
        note shown after the basis), lab (map label: [text, dx, dy] or [text, dx, dy, \"start\"|\"end\"]); records join it through their lettered place field. Plain text in names and places. Never state that \
        two same-named men are one person, and never state kinship."
    )]
    async fn save_map_entries(
        &self,
        Parameters(q): Parameters<SaveMapEntriesReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let list = match checked_map(&mut tx, &q.entries, &[]).await? {
            Ok(v) => v,
            Err(e) => return fail(e),
        };
        let (mut added, mut replaced) = (0usize, 0usize);
        for (kind, key, entry) in &list {
            let old = oft_db::save_map_entry(&mut tx, kind, key, entry, Some(user.id))
                .await
                .map_err(internal)?;
            if old.is_some() {
                replaced += 1
            } else {
                added += 1
            }
            oft_db::audit(
                &mut tx,
                Some(user.id),
                if old.is_some() { "update" } else { "create" },
                "map_entry",
                Some(&format!("{kind}:{key}")),
                old.map(|o| json!({"kind": kind, "key": key, "entry": o}))
                    .as_ref(),
                Some(&json!({"kind": kind, "key": key, "entry": entry})),
            )
            .await
            .map_err(internal)?;
        }
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"added": added, "replaced": replaced}))
    }

    #[tool(
        description = "Remove map entries by kind and key (one proposal). Only the map entries go; no record changes. \
        Their contents stay in the audit log and in backups. A resident that still has a haplogroup ring cannot be \
        removed without its ring.",
        annotations(destructive_hint = true)
    )]
    async fn remove_map_entries(
        &self,
        Parameters(q): Parameters<RemoveMapEntriesReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        if let Err(e) = checked_map(&mut tx, &[], &q.entries).await? {
            return fail(e);
        }
        for m in &q.entries {
            let old = oft_db::delete_map_entry(&mut tx, &m.kind, &m.key)
                .await
                .map_err(internal)?;
            oft_db::audit(
                &mut tx,
                Some(user.id),
                "delete",
                "map_entry",
                Some(&format!("{}:{}", m.kind, m.key)),
                old.map(|o| json!({"kind": m.kind, "key": m.key, "entry": o}))
                    .as_ref(),
                None,
            )
            .await
            .map_err(internal)?;
        }
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"removed": q.entries.len()}))
    }

    #[tool(
        description = "Change an old township's history (the text and sources shown with its township-only records), \
        by key, e.g. saddle, franklin, newtown. Only the parts given change; sources, when given, replace all of them."
    )]
    async fn update_township_history(
        &self,
        Parameters(q): Parameters<TownshipReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        if q.history.is_none() && q.sources.is_none() {
            return fail("give history, sources or both");
        }
        let mut tx = self.begin().await?;
        oft_db::lock_entries(&mut tx).await.map_err(internal)?;
        let Some(mut all) = oft_db::dataset(&mut tx, "OLDTW").await.map_err(internal)? else {
            return fail("the township histories are missing");
        };
        let key = q.key.trim();
        let Some(cur) = all.get(key).cloned() else {
            let keys: Vec<&String> = all
                .as_object()
                .map(|o| o.keys().collect())
                .unwrap_or_default();
            return fail(format!("no township history {key:?}; keys: {keys:?}"));
        };
        let history = q
            .history
            .unwrap_or_else(|| cur["h"].as_str().unwrap_or("").to_string());
        let sources: Vec<(String, String)> = match q.sources {
            Some(s) => s.into_iter().map(|s| (s.label, s.url)).collect(),
            None => cur["s"]
                .as_array()
                .into_iter()
                .flatten()
                .map(|p| {
                    (
                        p[0].as_str().unwrap_or("").into(),
                        p[1].as_str().unwrap_or("").into(),
                    )
                })
                .collect(),
        };
        let new = match recs::township_history(&history, &sources) {
            Ok(v) => v,
            Err(e) => return fail(format!("Not changed: {e}")),
        };
        // Keep any other keys of the entry, and the entry's place among the townships.
        let mut next = cur.clone();
        next["h"] = new["h"].clone();
        next["s"] = new["s"].clone();
        if next == cur {
            return ok(json!({"unchanged": true, "key": key, "history": cur}));
        }
        all[key] = next.clone();
        oft_db::set_dataset(&mut tx, "OLDTW", &all)
            .await
            .map_err(internal)?;
        oft_db::audit(
            &mut tx,
            Some(user.id),
            "update",
            "township_history",
            Some(key),
            Some(&cur),
            Some(&next),
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        self.st.invalidate().await;
        ok(json!({"updated": key, "history": next}))
    }

    #[tool(description = "Export all research as version 2 JSON (also stored as a manual backup).")]
    async fn export_research(&self, Extension(parts): Extension<Parts>) -> R {
        let user = who(&parts)?;
        let (payload, id) = crate::ops::export(&self.st.pool, Some(user.id))
            .await
            .map_err(internal)?;
        ok(json!({"backup_id": id, "export": payload}))
    }

    #[tool(
        description = "Import a research JSON file. Runs as a dry run by default and reports counts and \
        unmatched assignments; call again with dry_run: false to apply. A pre_import backup is taken first."
    )]
    async fn import_research(
        &self,
        Parameters(q): Parameters<ImportReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let replace = match q.mode.as_deref().unwrap_or("merge") {
            "merge" => false,
            "replace" => true,
            m => return fail(format!("mode must be merge or replace (got {m:?})")),
        };
        let dry = q.dry_run.unwrap_or(true);
        let res = if self.shared.is_some() && !dry {
            let mut tx = self.begin().await?;
            crate::ops::import_tx(&mut tx, q.data, replace, false, Some(user.id)).await
        } else {
            crate::ops::import(&self.st.pool, q.data, replace, dry, Some(user.id)).await
        };
        match res {
            Ok(rep) => {
                if !dry {
                    self.st.invalidate().await;
                }
                ok(serde_json::to_value(rep).map_err(internal)?)
            }
            Err(e) => fail(e.to_string()),
        }
    }

    #[tool(
        description = "List backups (nightly, manual, pre_import, pre_restore), newest first. Each holds the research, \
        and backups taken since records became editable also hold the records and township histories.",
        annotations(read_only_hint = true)
    )]
    async fn list_backups(&self) -> R {
        let mut c = self.conn().await?;
        ok(json!({"backups": oft_db::backups(&mut c, 100).await.map_err(internal)?}))
    }

    #[tool(
        description = "Replace all research with a backup, and the records and township histories too when the \
        backup holds them (record ids never change). A pre_restore backup is taken first. Ask the user first and pass confirm: true.",
        annotations(destructive_hint = true)
    )]
    async fn restore_backup(
        &self,
        Parameters(q): Parameters<RestoreReq>,
        Extension(parts): Extension<Parts>,
    ) -> R {
        let user = who(&parts)?;
        let id = match parse_id(&q.id, "id") {
            Ok(i) => i,
            Err(e) => return fail(e),
        };
        if !q.confirm {
            return fail(
                "Not restored. Restoring replaces all current research (and records and township histories, when the backup \
                 holds them). Ask the user, then call again with confirm: true.",
            );
        }
        let res = if self.shared.is_some() {
            let mut tx = self.begin().await?;
            crate::ops::restore_tx(&mut tx, id, Some(user.id)).await
        } else {
            crate::ops::restore(&self.st.pool, id, Some(user.id)).await
        };
        match res {
            Ok(rep) => {
                self.st.invalidate().await;
                ok(serde_json::to_value(rep).map_err(internal)?)
            }
            Err(e) => fail(e.to_string()),
        }
    }

    #[tool(
        description = "Read the audit log of research, record and township-history changes (who, when, before and after), newest first.",
        annotations(read_only_hint = true)
    )]
    async fn get_audit_log(&self, Parameters(q): Parameters<AuditReq>) -> R {
        let mut c = self.conn().await?;
        let rows = oft_db::audit_log(
            &mut c,
            q.limit.unwrap_or(50).clamp(1, 500),
            q.entity_id.as_deref(),
        )
        .await
        .map_err(internal)?;
        ok(json!({"events": rows}))
    }

    #[tool(description = "Show a profile or family group on the interactive map, drafts included: rings on its \
        locations (solid = at least one Proven record, dashed = Probable only), the summary card and its records.",
        meta = MetaObject(rmcp::object!({"ui": {"resourceUri": PREVIEW_URI}})),
        annotations(read_only_hint = true))]
    async fn preview(&self, Parameters(q): Parameters<PreviewReq>) -> R {
        let (key, id) = match (q.profile_id.as_deref(), q.family_group_id.as_deref()) {
            (Some(p), _) => ("p", p),
            (None, Some(g)) => ("g", g),
            _ => return fail("give profile_id or family_group_id"),
        };
        let id = match parse_id(id, "id") {
            Ok(i) => i,
            Err(e) => return fail(e),
        };
        let mut c = self.conn().await?;
        let r = oft_db::research(&mut c).await.map_err(internal)?;
        let name = if key == "p" {
            r.profiles
                .iter()
                .find(|p| p.id == id)
                .map(|p| p.full_name.clone())
        } else {
            r.family_groups
                .iter()
                .find(|g| g.id == id)
                .map(|g| g.title.clone())
        };
        let Some(name) = name else {
            return fail("no profile or family group with that id");
        };
        let mut res = CallToolResult::structured(
            json!({"research": r.to_page(), "select": format!("{key}:{id}")}),
        );
        res.content = vec![ContentBlock::text(format!(
            "Showing \"{name}\" on the map (drafts included). If the map does not appear, this client does not support MCP Apps."
        ))];
        Ok(res)
    }
}

impl Mcp {
    /// Validates rows that each name their record; returns each row with its record, in the order given.
    pub(crate) async fn checked_load(
        &self,
        c: &mut PgConnection,
        rows: &[Value],
    ) -> Result<Result<Vec<(oft_db::Record, Value)>, String>, ErrorData> {
        if rows.is_empty() {
            return Ok(Err("no rows given".into()));
        }
        if rows.len() > 5000 {
            return Ok(Err("at most 5,000 rows in one proposal".into()));
        }
        let mut recs: std::collections::HashMap<String, oft_db::Record> = Default::default();
        let mut out = Vec::with_capacity(rows.len());
        for (i, row) in rows.iter().enumerate() {
            let Some(key) = row.get("r").and_then(Value::as_str).map(str::trim) else {
                return Ok(Err(format!("row {}: r (its record) is missing", i + 1)));
            };
            if !recs.contains_key(key) {
                match oft_db::record(c, key).await.map_err(internal)? {
                    Some(r) if r.status == "active" && r.source_list.is_some() => {
                        recs.insert(key.to_string(), r);
                    }
                    Some(_) => {
                        return Ok(Err(format!(
                            "row {}: record {key} is removed from the map",
                            i + 1
                        )));
                    }
                    None => return Ok(Err(format!("row {}: no record {key}", i + 1))),
                }
            }
            let r = &recs[key];
            match checked_name_rows(r, std::slice::from_ref(row)) {
                Ok(mut v) => out.push((r.clone(), v.remove(0))),
                Err(e) => return Ok(Err(format!("row {}: {e}", i + 1))),
            }
        }
        Ok(Ok(out))
    }

    async fn record_ids(
        &self,
        c: &mut PgConnection,
        ids: &[String],
    ) -> Result<Result<Vec<Uuid>, String>, ErrorData> {
        let mut out = vec![];
        for s in ids {
            match oft_db::record(c, s.trim()).await.map_err(internal)? {
                Some(r) => out.push(r.id),
                None => return Ok(Err(format!("no record with id {s:?}; nothing was changed"))),
            }
        }
        Ok(Ok(out))
    }
}

#[tool_handler]
impl ServerHandler for Mcp {
    /// Reads run at once; every write tool is queued for approval (see `gate`).
    async fn call_tool(
        &self,
        request: CallToolRequestParams,
        context: RequestContext<rmcp::RoleServer>,
    ) -> Result<CallToolResponse, ErrorData> {
        self.gated_call(request, context).await
    }

    async fn list_tools(
        &self,
        _request: Option<PaginatedRequestParams>,
        context: RequestContext<rmcp::RoleServer>,
    ) -> Result<ListToolsResult, ErrorData> {
        let supports_cache_hints = context
            .protocol_version()
            .is_some_and(|version| version >= ProtocolVersion::V_2026_07_28);
        Ok(ListToolsResult {
            result_type: Some(ResultType::COMPLETE),
            tools: Self::gated_tools(),
            meta: None,
            next_cursor: None,
            ttl_ms: supports_cache_hints.then_some(0),
            cache_scope: supports_cache_hints.then_some(CacheScope::Public),
        })
    }

    fn get_info(&self) -> ServerConfig {
        let mut ext = ExtensionCapabilities::new();
        ext.insert(
            "io.modelcontextprotocol/ui".into(),
            rmcp::object!({"mimeTypes": [APP_MIME]}),
        );
        ServerConfig::new(ServerCapabilities::builder().enable_tools().enable_resources().enable_extensions_with(ext).build())
            .with_instructions(
                "Research tools for the Kent and Kint Records Map (ourfamilytree.net). Records are historical \
                 transcriptions: change them (create_record, update_record, delete_record, update_township_history) \
                 only when the user asks, and only to match the source; research tools never change them. Record ids \
                 never change. Profiles, family groups and assignments are the researcher's conclusions. Every \
                 assignment needs Proven or Probable and a one-sentence explanation. Never infer that two records are \
                 one person, or any kinship, without the user saying so. New research items are drafts; publish only \
                 when the user asks; new records are public at once. Ask before any delete, replace import or restore. \
                 A record's document link (an image or book page) goes in its url field, for structured records, \
                 land deeds and tax lists alike, never in the citation or details; the citation keeps the rest of the source \
                 wording (book and page, collection, film number). The site shows the link as \"image\" (\"book\" for \
                 a book) and as \"View the image\" in the record's details.",
            )
    }

    async fn list_resources(
        &self,
        _r: Option<PaginatedRequestParams>,
        _c: RequestContext<rmcp::RoleServer>,
    ) -> Result<ListResourcesResult, ErrorData> {
        let mut res = Resource::new(PREVIEW_URI, "map-preview").with_title("Records map preview");
        res.mime_type = Some(APP_MIME.into());
        Ok(ListResourcesResult::with_all_items(vec![res]))
    }

    async fn read_resource(
        &self,
        r: ReadResourceRequestParams,
        _c: RequestContext<rmcp::RoleServer>,
    ) -> Result<ReadResourceResponse, ErrorData> {
        if r.uri != PREVIEW_URI {
            return Err(ErrorData::resource_not_found("unknown resource", None));
        }
        let html = crate::site::preview_html(&self.st)
            .await
            .map_err(internal)?;
        Ok(ReadResourceResponse::Complete(ReadResourceResult::new(
            vec![ResourceContents::TextResourceContents {
                uri: PREVIEW_URI.into(),
                mime_type: Some(APP_MIME.into()),
                text: html,
                meta: None,
            }],
        )))
    }
}

#[cfg(test)]
#[path = "mcp_record_tests.rs"]
mod record_tests;
