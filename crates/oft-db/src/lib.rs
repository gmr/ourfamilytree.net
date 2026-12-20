//! PostgreSQL access. Functions take `&mut PgConnection`, so callers can pass a pooled
//! connection or a transaction (`&mut *tx`).

use oft_domain::Confidence;
use oft_domain::research::{Assignment, FamilyGroup, Member, Profile, Research, Snapshot};
use oft_domain::research::{SNAPSHOT_C, SNAPSHOT_D, SNAPSHOT_P};
use serde_json::Value;
use sqlx::postgres::{PgConnectOptions, PgPoolOptions};
use sqlx::{FromRow, PgConnection, PgPool};
use std::collections::HashMap;
use std::str::FromStr;
use uuid::Uuid;

pub use sqlx;

pub mod queue;

pub type Result<T> = std::result::Result<T, sqlx::Error>;

/// Connects and runs migrations. With `ca_pem` (App Platform's `${db.CA_CERT}`), TLS is required and
/// the server certificate is verified against it.
pub async fn connect(url: &str, ca_pem: Option<&str>) -> Result<PgPool> {
    let mut opts = PgConnectOptions::from_str(url)?;
    if let Some(pem) = ca_pem.filter(|p| !p.trim().is_empty()) {
        opts = opts
            .ssl_mode(sqlx::postgres::PgSslMode::VerifyFull)
            .ssl_root_cert_from_pem(pem.as_bytes().to_vec());
    }
    let pool = PgPoolOptions::new()
        .max_connections(10)
        .acquire_timeout(std::time::Duration::from_secs(30))
        .connect_with(opts)
        .await?;
    sqlx::migrate!("./migrations").run(&pool).await?;
    Ok(pool)
}

// ---------- datasets ----------

/// Values are stored and read as json text so object key order survives (the page relies on it).
pub async fn datasets(c: &mut PgConnection) -> Result<Vec<(String, Value)>> {
    let rows: Vec<(String, String)> =
        sqlx::query_as("SELECT name, value::text FROM dataset ORDER BY position")
            .fetch_all(c)
            .await?;
    rows.into_iter()
        .map(|(n, v)| {
            Ok((
                n,
                serde_json::from_str(&v).map_err(|e| sqlx::Error::Decode(Box::new(e)))?,
            ))
        })
        .collect()
}

pub async fn replace_datasets(c: &mut PgConnection, sets: &[(String, Value)]) -> Result<()> {
    sqlx::query("DELETE FROM dataset").execute(&mut *c).await?;
    for (i, (name, value)) in sets.iter().enumerate() {
        sqlx::query("INSERT INTO dataset (name, position, value) VALUES ($1, $2, $3::json)")
            .bind(name)
            .bind(i as i32)
            .bind(value.to_string())
            .execute(&mut *c)
            .await?;
    }
    Ok(())
}

// ---------- records ----------

#[derive(Debug, Clone, FromRow, serde::Serialize)]
pub struct Record {
    pub id: Uuid,
    /// The id the page gives the row: a hash of the source entry (`s…`).
    pub legacy_hash: String,
    /// The old id from the row text (`r…`), kept so v1 research exports find their records.
    pub text_hash: Option<String>,
    pub year_text: String,
    pub year: Option<i32>,
    pub type_label: String,
    pub citation: String,
    pub details: String,
    pub place: String,
    pub marker_keys: Vec<String>,
    pub sections: Vec<String>,
    pub status: String,
    /// The list the entry lives in (TLR, D, RATS, UNPLACED, UNPLACED_M, R); None for records
    /// removed before entries became rows.
    pub source_list: Option<String>,
    /// The place key of an R item.
    pub source_group: Option<String>,
    pub position: Option<i32>,
    /// The source entry, exactly as the page reads it.
    pub entry: Option<Value>,
    /// Shown in the By-year list.
    pub listed: bool,
}

impl Record {
    pub fn snapshot(&self) -> Snapshot {
        Snapshot {
            y: self.year_text.clone(),
            t: self.type_label.clone(),
            c: self.citation.clone(),
            d: self.details.clone(),
            p: self.place.clone(),
        }
    }
}

const RECORD_COLS: &str = "id, legacy_hash, text_hash, year_text, year, type_label, citation, details, place, marker_keys, sections, status,
    source_list, source_group, position, entry, listed";

/// The words a record is searched by (PRD §7.5).
pub fn search_text(r: &Record) -> String {
    oft_domain::words(&format!(
        "{} {} {} {} {} {}",
        r.year_text,
        r.type_label,
        r.citation,
        r.details,
        r.place,
        r.sections.join(" ")
    ))
    .join(" ")
}

/// Inserts new records and refreshes existing ones (matched by the page id, so UUIDs never change).
/// A record stored under its old text id takes the page id of the first row with that text id, so
/// its UUID and assignments stay; the other rows with that text id become new records.
/// Records missing from `rows` are marked `removed`, never deleted. Returns (inserted, removed).
pub async fn sync_records(c: &mut PgConnection, rows: &[Record]) -> Result<(u64, u64)> {
    let mut inserted = 0;
    for r in rows {
        let search = search_text(r);
        if let Some(text_hash) = &r.text_hash {
            sqlx::query(
                "UPDATE record SET legacy_hash=$1 WHERE legacy_hash=$2
                   AND NOT EXISTS (SELECT 1 FROM record WHERE legacy_hash=$1)",
            )
            .bind(&r.legacy_hash)
            .bind(text_hash)
            .execute(&mut *c)
            .await?;
        }
        let res = sqlx::query(
            "INSERT INTO record (legacy_hash, year_text, year, type_label, citation, details, place,
                                 marker_keys, sections, search_text, status, text_hash)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'active',$11)
             ON CONFLICT (legacy_hash) DO UPDATE SET year_text=$2, year=$3, type_label=$4, citation=$5,
               details=$6, place=$7, marker_keys=$8, sections=$9, search_text=$10, status='active',
               text_hash=COALESCE(record.text_hash, $11), updated_at=now()
             RETURNING (xmax = 0) AS inserted",
        )
        .bind(&r.legacy_hash)
        .bind(&r.year_text)
        .bind(r.year)
        .bind(&r.type_label)
        .bind(&r.citation)
        .bind(&r.details)
        .bind(&r.place)
        .bind(&r.marker_keys)
        .bind(&r.sections)
        .bind(&search)
        .bind(&r.text_hash)
        .fetch_one(&mut *c)
        .await?;
        if sqlx::Row::get::<bool, _>(&res, "inserted") {
            inserted += 1;
        }
    }
    let hashes: Vec<&str> = rows.iter().map(|r| r.legacy_hash.as_str()).collect();
    // Lock the records to remove before the check. `put_assignment` takes FOR SHARE on its record,
    // so an assignment either commits before this lock (and the check sees it) or waits and then
    // sees the record as removed.
    sqlx::query(
        "SELECT 1 FROM record WHERE status='active' AND NOT legacy_hash = ANY($1) FOR UPDATE",
    )
    .bind(&hashes)
    .execute(&mut *c)
    .await?;
    // A changed source entry gets a new id. Research on the old record would then point at a row
    // the page no longer shows, so refuse until the assignments are moved or removed.
    let orphans: Vec<(String, String, String)> = sqlx::query_as(
        "SELECT legacy_hash, year_text, citation FROM record r WHERE status='active' AND NOT legacy_hash = ANY($1)
           AND EXISTS (SELECT 1 FROM assignment a WHERE a.record_id = r.id) ORDER BY legacy_hash",
    )
    .bind(&hashes)
    .fetch_all(&mut *c)
    .await?;
    if !orphans.is_empty() {
        return Err(sqlx::Error::Protocol(format!(
            "{} assigned record(s) are not in the new records file; unassign them first: {orphans:?}",
            orphans.len()
        )));
    }
    let removed = sqlx::query(
        "UPDATE record SET status='removed', updated_at=now() WHERE status='active' AND NOT legacy_hash = ANY($1)",
    )
    .bind(&hashes)
    .execute(&mut *c)
    .await?
    .rows_affected();
    Ok((inserted, removed))
}

#[derive(Debug, Default)]
pub struct RecordFilter {
    pub words: Vec<String>,
    pub year_from: Option<i32>,
    pub year_to: Option<i32>,
    pub types: Vec<String>,
    pub place: Option<String>,
    /// `assigned`, `unassigned`, or anything else for all.
    pub assignment: Option<String>,
    /// Also records the By-year list does not show (on the map or in other views only).
    pub include_unlisted: bool,
    pub limit: i64,
    pub offset: i64,
}

/// Word search per PRD §7.5: every word must appear. Undated records match any year range. A tax-list
/// entry's source citation (RATS field 6) is searched too, read from the entry at query time, so the stored
/// rows need no change (the other lists' citations are already in their shown text).
pub async fn search_records(c: &mut PgConnection, f: &RecordFilter) -> Result<(Vec<Record>, i64)> {
    let patterns: Vec<String> = f.words.iter().map(|w| format!("%{w}%")).collect();
    let place = f.place.as_ref().map(|p| format!("%{}%", p.to_lowercase()));
    let filter = "status='active'
          AND (search_text || ' ' || lower(coalesce(CASE WHEN source_list = 'RATS' THEN entry->>6 END, ''))) LIKE ALL($1)
          AND ($2::int IS NULL OR year IS NULL OR year >= $2)
          AND ($3::int IS NULL OR year IS NULL OR year <= $3)
          AND (cardinality($4::text[]) = 0 OR type_label = ANY($4))
          AND ($5::text IS NULL OR lower(place) LIKE $5 OR lower(array_to_string(sections, ' ')) LIKE $5)
          AND CASE $6::text
                WHEN 'assigned' THEN EXISTS (SELECT 1 FROM assignment a WHERE a.record_id = record.id)
                WHEN 'unassigned' THEN NOT EXISTS (SELECT 1 FROM assignment a WHERE a.record_id = record.id)
                ELSE true END
          AND (listed OR $7::bool)";
    let total: i64 = sqlx::query_scalar(&format!("SELECT count(*) FROM record WHERE {filter}"))
        .bind(&patterns)
        .bind(f.year_from)
        .bind(f.year_to)
        .bind(&f.types)
        .bind(&place)
        .bind(&f.assignment)
        .bind(f.include_unlisted)
        .fetch_one(&mut *c)
        .await?;
    let rows = sqlx::query_as(&format!(
        "SELECT {RECORD_COLS} FROM record WHERE {filter}
         ORDER BY year NULLS LAST, type_label, citation LIMIT $8 OFFSET $9"
    ))
    .bind(&patterns)
    .bind(f.year_from)
    .bind(f.year_to)
    .bind(&f.types)
    .bind(&place)
    .bind(&f.assignment)
    .bind(f.include_unlisted)
    .bind(f.limit)
    .bind(f.offset)
    .fetch_all(&mut *c)
    .await?;
    Ok((rows, total))
}

/// Finds a record by UUID, by the page id, or by an old text id that names only one record
/// (an active one is preferred to removed ones). Removed records are returned, so research on
/// them can still be found and moved; the assignment inserts refuse them.
pub async fn record(c: &mut PgConnection, id_or_hash: &str) -> Result<Option<Record>> {
    match Uuid::parse_str(id_or_hash) {
        Ok(id) => {
            sqlx::query_as(&format!("SELECT {RECORD_COLS} FROM record WHERE id=$1"))
                .bind(id)
                .fetch_optional(c)
                .await
        }
        Err(_) => {
            let mut rows: Vec<Record> = sqlx::query_as(&format!(
                "SELECT {RECORD_COLS} FROM record WHERE legacy_hash=$1 OR text_hash=$1"
            ))
            .bind(id_or_hash)
            .fetch_all(c)
            .await?;
            if rows.len() > 1 {
                rows.retain(|r| r.status == "active");
            }
            Ok(if rows.len() == 1 { rows.pop() } else { None })
        }
    }
}

/// Fallback for old exports (PRD §11 #9): the one active record with the same year, type,
/// citation, details and place text (compared at the lengths an import keeps).
pub async fn record_by_snapshot(c: &mut PgConnection, s: &Snapshot) -> Result<Option<Record>> {
    let rows: Vec<Record> = sqlx::query_as(&format!(
        "SELECT {RECORD_COLS} FROM record WHERE status='active' AND year_text=$1 AND type_label=$2
           AND left(citation, $6)=$3 AND left(details, $7)=$4 AND left(place, $8)=$5 LIMIT 2"
    ))
    .bind(&s.y)
    .bind(&s.t)
    .bind(&s.c)
    .bind(&s.d)
    .bind(&s.p)
    .bind(SNAPSHOT_C as i32)
    .bind(SNAPSHOT_D as i32)
    .bind(SNAPSHOT_P as i32)
    .fetch_all(c)
    .await?;
    Ok(if rows.len() == 1 {
        rows.into_iter().next()
    } else {
        None
    })
}

// ---------- record entries ----------

use oft_domain::records::{self as recs, Derived, Entry};

fn proto(e: String) -> sqlx::Error {
    sqlx::Error::Protocol(e)
}

/// Serializes record-entry and township-history writes (and position numbers).
pub async fn lock_entries(c: &mut PgConnection) -> Result<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(7040128001)")
        .execute(c)
        .await?;
    Ok(())
}

/// One dataset's value (key order kept).
pub async fn dataset(c: &mut PgConnection, name: &str) -> Result<Option<Value>> {
    let v: Option<String> = sqlx::query_scalar("SELECT value::text FROM dataset WHERE name=$1")
        .bind(name)
        .fetch_optional(c)
        .await?;
    v.map(|v| serde_json::from_str(&v).map_err(|e| sqlx::Error::Decode(Box::new(e))))
        .transpose()
}

pub async fn set_dataset(c: &mut PgConnection, name: &str, value: &Value) -> Result<()> {
    let n = sqlx::query("UPDATE dataset SET value=$2::json, updated_at=now() WHERE name=$1")
        .bind(name)
        .bind(value.to_string())
        .execute(c)
        .await?
        .rows_affected();
    if n == 0 {
        return Err(proto(format!("no dataset {name}")));
    }
    Ok(())
}

/// True once the record lists are shells and their entries are rows.
fn entries_are_rows(sets: &[(String, Value)]) -> bool {
    sets.iter().all(|(n, v)| match n.as_str() {
        "R" => v
            .as_array()
            .into_iter()
            .flatten()
            .all(|p| p["items"].as_array().is_none_or(Vec::is_empty)),
        n if recs::is_list(n) => v.as_array().is_none_or(Vec::is_empty),
        _ => true,
    })
}

/// Active entries, in page order within each list.
pub async fn active_entries(c: &mut PgConnection) -> Result<Vec<Entry>> {
    let rows: Vec<(String, String, Option<String>, i32, String)> = sqlx::query_as(
        "SELECT legacy_hash, source_list, source_group, position, entry::text FROM record
         WHERE status='active' AND source_list IS NOT NULL ORDER BY source_list, source_group, position",
    )
    .fetch_all(c)
    .await?;
    rows.into_iter()
        .map(|(id, list, group, position, v)| {
            Ok(Entry {
                list,
                group,
                position,
                page_id: id,
                value: serde_json::from_str(&v).map_err(|e| sqlx::Error::Decode(Box::new(e)))?,
            })
        })
        .collect()
}

/// The datasets as the page reads them: record lists filled from the active entries, plus RID.
/// Before the entries are rows (a database not yet upgraded), they are taken from the datasets.
pub async fn page_datasets(c: &mut PgConnection) -> Result<Vec<(String, Value)>> {
    let mut sets = datasets(&mut *c).await?;
    if !entries_are_rows(&sets) {
        let entries = recs::split_seed(&mut sets).map_err(proto)?;
        return Ok(recs::assemble(&sets, &entries));
    }
    add_letters(&mut *c, &mut sets).await?;
    let entries = active_entries(c).await?;
    let mut out = recs::assemble(&sets, &entries);
    // Name rows (Name Index, Option B): written only when there are rows, so a database without them reads exactly as before.
    let names = name_rows(c).await?;
    if !names.is_empty() {
        out.push(("NAMEROWS".into(), Value::Array(names)));
    }
    // Map entries (Early Residents, haplogroup rings, added places): also written only when there are any.
    out.extend(map_page_sets(c).await?);
    Ok(out)
}

/// Lettered places added as map entries (kind letter) join the page's R list after the original ones, with no items of
/// their own (records join them through their lettered place field). The stored R dataset itself is never changed.
async fn add_letters(c: &mut PgConnection, sets: &mut [(String, Value)]) -> Result<()> {
    let letters = map_entries(c, Some("letter")).await?;
    if letters.is_empty() {
        return Ok(());
    }
    let mut labels = vec![];
    if let Some((_, Value::Array(r))) = sets.iter_mut().find(|(n, _)| n == "R") {
        for l in letters {
            // A vacant original letter taken again (mcp.rs checks it has no records) replaces that place on the page.
            let at = r.iter().position(|p| p["k"] == l.entry["k"]);
            let mut e = l.entry;
            if let Some(o) = e.as_object_mut() {
                if let Some(lab) = o.remove("lab") {
                    labels.push((l.key.clone(), lab));
                }
                o.insert("items".into(), Value::Array(vec![]));
            }
            match at {
                Some(i) => r[i] = e,
                None => r.push(e),
            }
        }
    }
    if let Some((_, Value::Object(lbl))) = sets.iter_mut().find(|(n, _)| n == "LBL") {
        for (k, lab) in labels {
            lbl.insert(k, lab);
        }
    }
    Ok(())
}

/// One stored map entry as the connector tools show it.
#[derive(Debug, Clone, serde::Serialize)]
pub struct MapEntryInfo {
    pub id: i64,
    pub kind: String,
    pub key: String,
    pub position: i32,
    pub entry: Value,
}

/// Stored map entries in page order; one kind's only when `kind` is given.
pub async fn map_entries(c: &mut PgConnection, kind: Option<&str>) -> Result<Vec<MapEntryInfo>> {
    let rows: Vec<(i64, String, String, i32, String)> = sqlx::query_as(
        "SELECT id, kind, key, position, entry::text FROM map_entry
         WHERE ($1::text IS NULL OR kind = $1) ORDER BY position, id",
    )
    .bind(kind)
    .fetch_all(c)
    .await?;
    rows.into_iter()
        .map(|(id, kind, key, position, body)| {
            Ok(MapEntryInfo {
                id,
                kind,
                key,
                position,
                entry: serde_json::from_str(&body).map_err(|e| sqlx::Error::Decode(Box::new(e)))?,
            })
        })
        .collect()
}

/// The page's map data sets: MAPRES (residents, in order), MAPHG (marker or resident key -> code), MAPPLACES.
/// A resident's record links keep only active records, so a removed record never shows in the layer.
pub async fn map_page_sets(c: &mut PgConnection) -> Result<Vec<(String, Value)>> {
    let all = map_entries(&mut *c, None).await?;
    if all.is_empty() {
        return Ok(vec![]);
    }
    let active: std::collections::HashSet<String> =
        sqlx::query_scalar("SELECT legacy_hash FROM record WHERE status = 'active'")
            .fetch_all(&mut *c)
            .await?
            .into_iter()
            .collect();
    let (mut res, mut hg, mut pl) = (vec![], serde_json::Map::new(), vec![]);
    for m in all {
        match m.kind.as_str() {
            "resident" => {
                let mut e = m.entry;
                if let Some(Value::Array(r)) = e.get_mut("rids") {
                    r.retain(|x| x.as_str().is_some_and(|s| active.contains(s)));
                }
                res.push(e);
            }
            "haplogroup" => {
                if let Some(code) = m.entry.get("c") {
                    hg.insert(m.key, code.clone());
                }
            }
            "place" => pl.push(m.entry),
            _ => {} // letters join R (add_letters)
        }
    }
    let mut out = vec![];
    if !res.is_empty() {
        out.push(("MAPRES".into(), Value::Array(res)));
    }
    if !hg.is_empty() {
        out.push(("MAPHG".into(), Value::Object(hg)));
    }
    if !pl.is_empty() {
        out.push(("MAPPLACES".into(), Value::Array(pl)));
    }
    Ok(out)
}

/// Adds an entry at the end, or replaces an existing one of the same kind and key in its place. Returns the
/// previous entry when one was replaced. Call `lock_entries` first.
pub async fn save_map_entry(
    c: &mut PgConnection,
    kind: &str,
    key: &str,
    entry: &Value,
    user: Option<Uuid>,
) -> Result<Option<Value>> {
    let old: Option<String> =
        sqlx::query_scalar("SELECT entry::text FROM map_entry WHERE kind=$1 AND key=$2")
            .bind(kind)
            .bind(key)
            .fetch_optional(&mut *c)
            .await?;
    if let Some(old) = old {
        sqlx::query(
            "UPDATE map_entry SET entry=$3::json, updated_at=now() WHERE kind=$1 AND key=$2",
        )
        .bind(kind)
        .bind(key)
        .bind(entry.to_string())
        .execute(&mut *c)
        .await?;
        return Ok(Some(
            serde_json::from_str(&old).map_err(|e| sqlx::Error::Decode(Box::new(e)))?,
        ));
    }
    sqlx::query(
        "INSERT INTO map_entry (kind, key, position, entry, created_by)
         VALUES ($1, $2, (SELECT coalesce(max(position) + 1, 0) FROM map_entry), $3::json, $4)",
    )
    .bind(kind)
    .bind(key)
    .bind(entry.to_string())
    .bind(user)
    .execute(c)
    .await?;
    Ok(None)
}

/// Removes one entry; returns it, or None when there was none.
pub async fn delete_map_entry(
    c: &mut PgConnection,
    kind: &str,
    key: &str,
) -> Result<Option<Value>> {
    let old: Option<String> =
        sqlx::query_scalar("DELETE FROM map_entry WHERE kind=$1 AND key=$2 RETURNING entry::text")
            .bind(kind)
            .bind(key)
            .fetch_optional(c)
            .await?;
    old.map(|o| serde_json::from_str(&o).map_err(|e| sqlx::Error::Decode(Box::new(e))))
        .transpose()
}

async fn restore_map_entries(c: &mut PgConnection, rows: &[Value]) -> Result<()> {
    sqlx::query("DELETE FROM map_entry")
        .execute(&mut *c)
        .await?;
    for m in rows {
        sqlx::query(
            "INSERT INTO map_entry (id, kind, key, position, entry) VALUES ($1,$2,$3,$4,$5::json)",
        )
        .bind(
            m["id"]
                .as_i64()
                .ok_or_else(|| proto("map entry id".into()))?,
        )
        .bind(m["kind"].as_str().unwrap_or_default())
        .bind(m["key"].as_str().unwrap_or_default())
        .bind(m["position"].as_i64().unwrap_or(0) as i32)
        .bind(m["entry"].to_string())
        .execute(&mut *c)
        .await?;
    }
    sqlx::query("SELECT setval(pg_get_serial_sequence('map_entry','id'), greatest((SELECT coalesce(max(id),0) FROM map_entry), (SELECT last_value FROM map_entry_id_seq), 1::bigint))")
        .execute(c)
        .await?;
    Ok(())
}

/// The Name Index rows of active records, in index order, each with its record's page id as `r`
/// (a note row that names no record keeps no `r`).
pub async fn name_rows(c: &mut PgConnection) -> Result<Vec<Value>> {
    let rows: Vec<(String, String)> = sqlx::query_as(
        "SELECT r.legacy_hash, n.row::text FROM name_row n JOIN record r ON r.id = n.record_id
         WHERE r.status = 'active' ORDER BY n.position",
    )
    .fetch_all(c)
    .await?;
    rows.into_iter()
        .map(|(page_id, body)| {
            let mut v: Value =
                serde_json::from_str(&body).map_err(|e| sqlx::Error::Decode(Box::new(e)))?;
            if let Some(o) = v.as_object_mut() {
                o.insert("r".into(), Value::String(page_id));
            }
            Ok(v)
        })
        .collect()
}

/// One stored name row as the connector tools show it.
#[derive(Debug, Clone, serde::Serialize)]
pub struct NameRowInfo {
    pub id: i64,
    pub record_id: Uuid,
    pub page_id: String,
    pub position: i32,
    /// The row as stored (no `r`; the record is `record_id`).
    pub row: Value,
}

/// Stored name rows (any record status), oldest position first; one record's only when `record` is given.
pub async fn name_rows_info(
    c: &mut PgConnection,
    record: Option<Uuid>,
    ids: Option<&[i64]>,
) -> Result<Vec<NameRowInfo>> {
    let rows: Vec<(i64, Uuid, String, i32, String)> = sqlx::query_as(
        "SELECT n.id, n.record_id, r.legacy_hash, n.position, n.row::text FROM name_row n
         JOIN record r ON r.id = n.record_id
         WHERE ($1::uuid IS NULL OR n.record_id = $1) AND ($2::bigint[] IS NULL OR n.id = ANY($2))
         ORDER BY n.position",
    )
    .bind(record)
    .bind(ids)
    .fetch_all(c)
    .await?;
    rows.into_iter()
        .map(|(id, record_id, page_id, position, body)| {
            Ok(NameRowInfo {
                id,
                record_id,
                page_id,
                position,
                row: serde_json::from_str(&body).map_err(|e| sqlx::Error::Decode(Box::new(e)))?,
            })
        })
        .collect()
}

/// Adds rows at the end of the index data; returns their ids. Call `lock_entries` first.
pub async fn add_name_rows(
    c: &mut PgConnection,
    record: Uuid,
    rows: &[Value],
    user: Option<Uuid>,
) -> Result<Vec<i64>> {
    let mut next: i32 = sqlx::query_scalar("SELECT coalesce(max(position) + 1, 0) FROM name_row")
        .fetch_one(&mut *c)
        .await?;
    let mut ids = vec![];
    for r in rows {
        ids.push(
            sqlx::query_scalar(
                "INSERT INTO name_row (record_id, position, row, created_by) VALUES ($1,$2,$3::json,$4) RETURNING id",
            )
            .bind(record)
            .bind(next)
            .bind(r.to_string())
            .bind(user)
            .fetch_one(&mut *c)
            .await?,
        );
        next += 1;
    }
    Ok(ids)
}

/// Replaces one row's contents (its record and place in the index stay).
pub async fn update_name_row(c: &mut PgConnection, id: i64, row: &Value) -> Result<bool> {
    Ok(
        sqlx::query("UPDATE name_row SET row=$2::json, updated_at=now() WHERE id=$1")
            .bind(id)
            .bind(row.to_string())
            .execute(c)
            .await?
            .rows_affected()
            == 1,
    )
}

pub async fn delete_name_rows(c: &mut PgConnection, ids: &[i64]) -> Result<u64> {
    Ok(sqlx::query("DELETE FROM name_row WHERE id = ANY($1)")
        .bind(ids)
        .execute(c)
        .await?
        .rows_affected())
}

/// The derivation rules, read from the current datasets.
pub async fn entry_ctx(c: &mut PgConnection) -> Result<recs::Ctx> {
    let mut sets = datasets(&mut *c).await?;
    add_letters(&mut *c, &mut sets).await?;
    recs::Ctx::new(&sets).map_err(proto)
}

fn apply_derived(r: &mut Record, d: &Derived) {
    r.year_text = d.y.clone();
    r.year = d.year;
    r.type_label = d.t.clone();
    r.citation = d.c.clone();
    r.details = d.d.clone();
    r.place = d.p.clone();
    r.marker_keys = d.mk.clone();
    r.listed = d.listed;
}

/// A new record row for an entry, with the fields the page would show for it. Sections are page
/// groupings and stay empty until `import-sections` reads them from the running site.
pub fn new_entry_record(
    id: Uuid,
    page_id: &str,
    list: &str,
    group: Option<&str>,
    position: i32,
    v: Value,
    d: &Derived,
) -> Record {
    let mut r = Record {
        id,
        legacy_hash: page_id.to_string(),
        text_hash: None,
        year_text: String::new(),
        year: None,
        type_label: String::new(),
        citation: String::new(),
        details: String::new(),
        place: String::new(),
        marker_keys: vec![],
        sections: vec![],
        status: "active".into(),
        source_list: Some(list.into()),
        source_group: group.map(str::to_string),
        position: Some(position),
        entry: Some(v),
        listed: false,
    };
    apply_derived(&mut r, d);
    r
}

pub async fn insert_entry(c: &mut PgConnection, r: &Record) -> Result<()> {
    sqlx::query(
        "INSERT INTO record (id, legacy_hash, year_text, year, type_label, citation, details, place, marker_keys,
                             sections, search_text, status, source_list, source_group, position, entry, listed)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::json,$17)",
    )
    .bind(r.id)
    .bind(&r.legacy_hash)
    .bind(&r.year_text)
    .bind(r.year)
    .bind(&r.type_label)
    .bind(&r.citation)
    .bind(&r.details)
    .bind(&r.place)
    .bind(&r.marker_keys)
    .bind(&r.sections)
    .bind(search_text(r))
    .bind(&r.status)
    .bind(&r.source_list)
    .bind(&r.source_group)
    .bind(r.position)
    .bind(r.entry.as_ref().map(Value::to_string))
    .bind(r.listed)
    .execute(c)
    .await?;
    Ok(())
}

/// Stores a changed entry and the fields derived from it. The id and page id never change.
pub async fn update_entry(
    c: &mut PgConnection,
    r: &mut Record,
    v: Value,
    d: &Derived,
) -> Result<()> {
    apply_derived(r, d);
    r.entry = Some(v);
    sqlx::query(
        "UPDATE record SET entry=$2::json, year_text=$3, year=$4, type_label=$5, citation=$6, details=$7,
           place=$8, marker_keys=$9, search_text=$10, listed=$11, updated_at=now() WHERE id=$1",
    )
    .bind(r.id)
    .bind(r.entry.as_ref().map(Value::to_string))
    .bind(&r.year_text)
    .bind(r.year)
    .bind(&r.type_label)
    .bind(&r.citation)
    .bind(&r.details)
    .bind(&r.place)
    .bind(&r.marker_keys)
    .bind(search_text(r))
    .bind(r.listed)
    .execute(c)
    .await?;
    Ok(())
}

/// Stores a record's listed flag only (approved listed-flag corrections). Nothing else changes.
pub async fn set_record_listed(c: &mut PgConnection, id: Uuid, listed: bool) -> Result<()> {
    sqlx::query("UPDATE record SET listed=$2, updated_at=now() WHERE id=$1")
        .bind(id)
        .bind(listed)
        .execute(c)
        .await?;
    Ok(())
}

pub async fn set_record_status(c: &mut PgConnection, id: Uuid, status: &str) -> Result<()> {
    sqlx::query("UPDATE record SET status=$2, updated_at=now() WHERE id=$1")
        .bind(id)
        .bind(status)
        .execute(c)
        .await?;
    Ok(())
}

/// The next free position in a list (removed entries keep theirs).
pub async fn next_position(c: &mut PgConnection, list: &str, group: Option<&str>) -> Result<i32> {
    sqlx::query_scalar(
        "SELECT coalesce(max(position), -1) + 1 FROM record WHERE source_list=$1 AND source_group IS NOT DISTINCT FROM $2",
    )
    .bind(list)
    .bind(group)
    .fetch_one(c)
    .await
}

/// Profiles a record is assigned to (id, name).
pub async fn record_assignees(c: &mut PgConnection, record: Uuid) -> Result<Vec<(Uuid, String)>> {
    sqlx::query_as(
        "SELECT p.id, p.full_name FROM assignment a JOIN profile p ON p.id = a.profile_id WHERE a.record_id=$1 ORDER BY p.full_name",
    )
    .bind(record)
    .fetch_all(c)
    .await
}

/// Moves the entries of the record datasets into record rows (idempotent). Each entry's page id
/// is computed by the page's old rule, so it finds the record research already points to; new
/// rows are made for entries the By-year list does not show. Every active record must be found,
/// or nothing changes. Returns the number of entries moved (0 when already done).
pub async fn upgrade_entries(c: &mut PgConnection) -> Result<usize> {
    lock_entries(&mut *c).await?;
    let mut sets = datasets(&mut *c).await?;
    if entries_are_rows(&sets) {
        return Ok(0);
    }
    let entries = recs::split_seed(&mut sets).map_err(proto)?;
    let ctx = recs::Ctx::new(&sets).map_err(proto)?;
    let ids: std::collections::HashSet<&str> = entries.iter().map(|e| e.page_id.as_str()).collect();
    let active: Vec<String> =
        sqlx::query_scalar("SELECT legacy_hash FROM record WHERE status='active'")
            .fetch_all(&mut *c)
            .await?;
    let lost: Vec<&String> = active
        .iter()
        .filter(|h| !ids.contains(h.as_str()))
        .collect();
    if !lost.is_empty() {
        return Err(proto(format!(
            "{} active record(s) have no entry in the datasets; nothing was changed: {lost:?}",
            lost.len()
        )));
    }
    // Stale places of earlier imports must not collide with the new ones.
    sqlx::query("UPDATE record SET position=NULL, source_list=NULL, source_group=NULL WHERE source_list IS NOT NULL")
        .execute(&mut *c)
        .await?;
    for e in &entries {
        let mut d = ctx.derive(&e.list, e.group.as_deref(), &e.value);
        d.listed &= !recs::held(&e.page_id);
        let n = sqlx::query(
            "UPDATE record SET source_list=$2, source_group=$3, position=$4, entry=$5::json, listed=$6,
               status='active', updated_at=now() WHERE legacy_hash=$1",
        )
        .bind(&e.page_id)
        .bind(&e.list)
        .bind(&e.group)
        .bind(e.position)
        .bind(e.value.to_string())
        .bind(d.listed)
        .execute(&mut *c)
        .await?
        .rows_affected();
        if n == 0 {
            let r = new_entry_record(
                Uuid::new_v4(),
                &e.page_id,
                &e.list,
                e.group.as_deref(),
                e.position,
                e.value.clone(),
                &d,
            );
            insert_entry(&mut *c, &r).await?;
        }
    }
    for (name, v) in &sets {
        if recs::is_list(name) {
            set_dataset(&mut *c, name, v).await?;
        }
    }
    Ok(entries.len())
}

/// Audit rows for record or township-history edits made after the last seed import. A new seed
/// import would undo them.
pub async fn edits_since_seed(c: &mut PgConnection) -> Result<i64> {
    sqlx::query_scalar(
        "SELECT count(*) FROM audit_log WHERE entity IN ('record', 'township_history')
           AND id > coalesce((SELECT max(id) FROM audit_log WHERE entity='datasets' AND action='import'), 0)",
    )
    .fetch_one(c)
    .await
}

/// The date (New York time, YYYY-MM-DD) of the latest change to the historical content: a record
/// or township history created, edited or removed through the MCP tools. Code deploys, research,
/// exports and seed imports do not count. None when no such change has been made.
pub async fn content_updated(c: &mut PgConnection) -> Result<Option<String>> {
    sqlx::query_scalar(
        "SELECT to_char(max(at) AT TIME ZONE 'America/New_York', 'YYYY-MM-DD') FROM audit_log
          WHERE entity IN ('record', 'township_history') AND action IN ('create', 'update', 'delete')",
    )
    .fetch_one(c)
    .await
}

/// Sets the sections the running site shows (from tools/extract/records.mjs). Returns how many changed.
pub async fn set_sections(c: &mut PgConnection, page_id: &str, sections: &[String]) -> Result<u64> {
    let Some(mut r) = record(&mut *c, page_id).await? else {
        return Ok(0);
    };
    // The same sections in another order are the same (a record listed in several places).
    let (mut a, mut b) = (r.sections.clone(), sections.to_vec());
    a.sort();
    b.sort();
    if a == b {
        return Ok(0);
    }
    r.sections = sections.to_vec();
    Ok(
        sqlx::query("UPDATE record SET sections=$2, search_text=$3, updated_at=now() WHERE id=$1")
            .bind(r.id)
            .bind(&r.sections)
            .bind(search_text(&r))
            .execute(c)
            .await?
            .rows_affected(),
    )
}

// ---------- record backups ----------

/// Every record entry (removed ones too) and the township histories, for a backup.
pub async fn records_backup(c: &mut PgConnection) -> Result<Value> {
    #[derive(FromRow)]
    struct Row {
        id: Uuid,
        legacy_hash: String,
        source_list: String,
        source_group: Option<String>,
        position: i32,
        status: String,
        entry: String,
    }
    let rows: Vec<Row> = sqlx::query_as(
        "SELECT id, legacy_hash, source_list, source_group, position, status, entry::text AS entry FROM record
         WHERE source_list IS NOT NULL ORDER BY source_list, source_group, position, legacy_hash",
    )
    .fetch_all(&mut *c)
    .await?;
    let mut entries = vec![];
    for r in rows {
        let v: Value =
            serde_json::from_str(&r.entry).map_err(|e| sqlx::Error::Decode(Box::new(e)))?;
        entries.push(
            serde_json::json!({"id": r.id, "page_id": r.legacy_hash, "list": r.source_list,
            "group": r.source_group, "position": r.position, "status": r.status, "entry": v}),
        );
    }
    // Name rows (Name Index, Option B), always listed (empty when there are none) so that restoring this
    // backup puts the rows back as they were, including removing rows made since. Backups taken before the
    // table existed have no NAME_ROWS key, and restoring one leaves the rows alone.
    let name_rows = name_rows_info(c, None, None).await?;
    let mut out =
        serde_json::json!({"version": 1, "entries": entries, "OLDTW": dataset(c, "OLDTW").await?});
    out["NAME_ROWS"] = Value::Array(
        name_rows
            .into_iter()
            .map(|n| serde_json::json!({"id": n.id, "record_id": n.record_id, "position": n.position, "row": n.row}))
            .collect(),
    );
    // Map entries, likewise always listed; older backups have no MAP_ENTRIES key and leave the entries alone.
    out["MAP_ENTRIES"] =
        serde_json::to_value(map_entries(c, None).await?).map_err(|e| proto(e.to_string()))?;
    Ok(out)
}

async fn restore_name_rows(c: &mut PgConnection, rows: &[Value]) -> Result<()> {
    sqlx::query("DELETE FROM name_row").execute(&mut *c).await?;
    let mut top = 0i64;
    for n in rows {
        let id = n["id"]
            .as_i64()
            .ok_or_else(|| proto("name row id".into()))?;
        let rec: Uuid = serde_json::from_value(n["record_id"].clone())
            .map_err(|e| proto(format!("name row record: {e}")))?;
        let pos = n["position"].as_i64().unwrap_or(0) as i32;
        sqlx::query(
            "INSERT INTO name_row (id, record_id, position, row) VALUES ($1,$2,$3,$4::json)",
        )
        .bind(id)
        .bind(rec)
        .bind(pos)
        .bind(n["row"].to_string())
        .execute(&mut *c)
        .await?;
        top = top.max(id);
    }
    // New rows must not reuse an id (or collide) after a restore.
    sqlx::query("SELECT setval(pg_get_serial_sequence('name_row','id'), greatest($1, (SELECT coalesce(max(id),0) FROM name_row), (SELECT last_value FROM name_row_id_seq), 1::bigint))")
        .bind(top)
        .execute(c)
        .await?;
    Ok(())
}

/// Puts the record entries and township histories of a backup back: entries in the backup take
/// its text, place and status; entries made since are marked removed. Ids never change.
/// Research must already be cleared (restore replaces it), so no assignment is left on a removed record.
pub async fn restore_records(c: &mut PgConnection, b: &Value) -> Result<(usize, u64)> {
    lock_entries(&mut *c).await?;
    // Map entries first: a record may name a lettered place that is a map entry.
    if let Some(m) = b.get("MAP_ENTRIES").and_then(Value::as_array) {
        restore_map_entries(&mut *c, m).await?;
    }
    if !entries_are_rows(&datasets(&mut *c).await?) {
        upgrade_entries(&mut *c).await?;
    }
    let ctx = entry_ctx(&mut *c).await?;
    let items = b["entries"]
        .as_array()
        .ok_or_else(|| proto("the backup has no record entries".into()))?;
    let mut keep = vec![];
    for it in items {
        let id: Uuid = serde_json::from_value(it["id"].clone())
            .map_err(|e| proto(format!("backup entry id: {e}")))?;
        let list = it["list"].as_str().unwrap_or("");
        let group = it["group"].as_str();
        let position = it["position"].as_i64().unwrap_or(0) as i32;
        let status = if it["status"] == "removed" {
            "removed"
        } else {
            "active"
        };
        let v = it["entry"].clone();
        ctx.check_entry(list, &v)
            .map_err(|e| proto(format!("backup entry {id}: {e}")))?;
        let mut d = ctx.derive(list, group, &v);
        d.listed &= !it["page_id"].as_str().is_some_and(recs::held);
        keep.push(id);
        match record(&mut *c, &id.to_string()).await? {
            Some(mut r) => {
                // Out of the way first, so a moved entry cannot collide with itself.
                sqlx::query("UPDATE record SET status='removed', source_list=$2, source_group=$3, position=$4 WHERE id=$1")
                    .bind(id)
                    .bind(list)
                    .bind(group)
                    .bind(position)
                    .execute(&mut *c)
                    .await?;
                update_entry(&mut *c, &mut r, v, &d).await?;
                set_record_status(&mut *c, id, status).await?;
            }
            None => {
                let page_id = it["page_id"].as_str().unwrap_or_default();
                let mut r = new_entry_record(id, page_id, list, group, position, v, &d);
                r.status = status.into();
                insert_entry(&mut *c, &r).await?;
            }
        }
    }
    let removed = sqlx::query(
        "UPDATE record SET status='removed', updated_at=now() WHERE status='active' AND source_list IS NOT NULL AND NOT id = ANY($1)",
    )
    .bind(&keep)
    .execute(&mut *c)
    .await?
    .rows_affected();
    if let Some(o) = b.get("OLDTW").filter(|o| o.is_object()) {
        set_dataset(&mut *c, "OLDTW", o).await?;
    }
    // Name rows: a backup that lists them puts back exactly those rows (same ids, same order).
    if let Some(n) = b.get("NAME_ROWS").and_then(Value::as_array) {
        restore_name_rows(&mut *c, n).await?;
    }
    Ok((items.len(), removed))
}

// ---------- users ----------

#[derive(Debug, Clone, FromRow)]
pub struct User {
    pub id: Uuid,
    pub email: String,
    pub display_name: String,
    pub role: String,
    pub active: bool,
}

pub async fn upsert_user(
    c: &mut PgConnection,
    email: &str,
    name: &str,
    role: &str,
    active: bool,
) -> Result<User> {
    sqlx::query_as(
        "INSERT INTO app_user (email, display_name, role, active) VALUES (lower($1), $2, $3, $4)
         ON CONFLICT (email) DO UPDATE SET display_name = CASE WHEN $2 = '' THEN app_user.display_name ELSE $2 END,
           role = $3, active = $4
         RETURNING id, email, display_name, role, active",
    )
    .bind(email)
    .bind(name)
    .bind(role)
    .bind(active)
    .fetch_one(c)
    .await
}

pub async fn users(c: &mut PgConnection) -> Result<Vec<User>> {
    sqlx::query_as("SELECT id, email, display_name, role, active FROM app_user ORDER BY email")
        .fetch_all(c)
        .await
}

// ---------- research ----------

#[derive(FromRow)]
struct ProfileRow {
    id: Uuid,
    full_name: String,
    spelling_variants: Vec<String>,
    birth_death_dates: String,
    locations: Vec<String>,
    bio_summary: String,
    visibility: String,
    research_scope: String,
}

#[derive(FromRow)]
struct AssignmentRow {
    profile_id: Uuid,
    record_id: Uuid,
    legacy_hash: String,
    confidence: String,
    explanation: String,
    snapshot: Value,
    marker_keys: Vec<String>,
}

#[derive(FromRow)]
struct GroupRow {
    id: Uuid,
    title: String,
    dates: String,
    locations: Vec<String>,
    summary: String,
    visibility: String,
    research_scope: String,
}

#[derive(FromRow)]
struct MemberRow {
    family_group_id: Uuid,
    profile_id: Option<Uuid>,
    name: String,
    relationship: String,
    relationship_confidence: String,
    citation: String,
}

/// All research, in creation order.
pub async fn research(c: &mut PgConnection) -> Result<Research> {
    let profiles: Vec<ProfileRow> = sqlx::query_as(
        "SELECT id, full_name, spelling_variants, birth_death_dates, locations, bio_summary, visibility, research_scope
         FROM profile ORDER BY created_at, full_name",
    )
    .fetch_all(&mut *c)
    .await?;
    let assigns: Vec<AssignmentRow> = sqlx::query_as(
        "SELECT a.profile_id, a.record_id, r.legacy_hash, a.confidence, a.explanation, a.snapshot, r.marker_keys
         FROM assignment a JOIN record r ON r.id = a.record_id ORDER BY a.created_at",
    )
    .fetch_all(&mut *c)
    .await?;
    let groups: Vec<GroupRow> = sqlx::query_as(
        "SELECT id, title, dates, locations, summary, visibility, research_scope FROM family_group ORDER BY created_at, title",
    )
    .fetch_all(&mut *c)
    .await?;
    let members: Vec<MemberRow> = sqlx::query_as(
        "SELECT family_group_id, profile_id, name, relationship, relationship_confidence, citation
         FROM family_group_member ORDER BY sort_order",
    )
    .fetch_all(&mut *c)
    .await?;

    let mut by_profile: HashMap<Uuid, Vec<Assignment>> = HashMap::new();
    for a in assigns {
        by_profile
            .entry(a.profile_id)
            .or_default()
            .push(Assignment {
                record_id: a.record_id,
                legacy_hash: a.legacy_hash,
                confidence: Confidence::lenient(&a.confidence),
                explanation: a.explanation,
                snapshot: serde_json::from_value(a.snapshot).unwrap_or_default(),
                marker_keys: a.marker_keys,
            });
    }
    let mut by_group: HashMap<Uuid, Vec<Member>> = HashMap::new();
    for m in members {
        by_group.entry(m.family_group_id).or_default().push(Member {
            profile_id: m.profile_id,
            name: m.name,
            relationship: m.relationship,
            confidence: Confidence::lenient(&m.relationship_confidence),
            citation: m.citation,
        });
    }
    Ok(Research {
        profiles: profiles
            .into_iter()
            .map(|p| Profile {
                assignments: by_profile.remove(&p.id).unwrap_or_default(),
                id: p.id,
                full_name: p.full_name,
                spelling_variants: p.spelling_variants,
                birth_death_dates: p.birth_death_dates,
                locations: p.locations,
                bio_summary: p.bio_summary,
                visibility: p.visibility,
                research_scope: p.research_scope,
            })
            .collect(),
        family_groups: groups
            .into_iter()
            .map(|g| FamilyGroup {
                members: by_group.remove(&g.id).unwrap_or_default(),
                id: g.id,
                title: g.title,
                dates: g.dates,
                locations: g.locations,
                summary: g.summary,
                visibility: g.visibility,
                research_scope: g.research_scope,
            })
            .collect(),
    })
}

/// Inserts or replaces a profile's fields (not its assignments).
pub async fn save_profile(
    c: &mut PgConnection,
    p: &Profile,
    legacy_id: Option<&str>,
    user: Option<Uuid>,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO profile (id, full_name, spelling_variants, birth_death_dates, locations, bio_summary,
                              visibility, research_scope, legacy_id, created_by, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$10)
         ON CONFLICT (id) DO UPDATE SET full_name=$2, spelling_variants=$3, birth_death_dates=$4, locations=$5,
           bio_summary=$6, visibility=$7, research_scope=$8, updated_by=$10, updated_at=now()",
    )
    .bind(p.id)
    .bind(&p.full_name)
    .bind(&p.spelling_variants)
    .bind(&p.birth_death_dates)
    .bind(&p.locations)
    .bind(&p.bio_summary)
    .bind(&p.visibility)
    .bind(&p.research_scope)
    .bind(legacy_id)
    .bind(user)
    .execute(c)
    .await?;
    Ok(())
}

/// The old (non-UUID) ids of imported profiles or family groups, with the UUID each became.
pub async fn legacy_ids(c: &mut PgConnection, groups: bool) -> Result<HashMap<String, Uuid>> {
    let table = if groups { "family_group" } else { "profile" };
    let rows: Vec<(String, Uuid)> = sqlx::query_as(&format!(
        "SELECT legacy_id, id FROM {table} WHERE legacy_id IS NOT NULL"
    ))
    .fetch_all(c)
    .await?;
    Ok(rows.into_iter().collect())
}

pub async fn delete_profile(c: &mut PgConnection, id: Uuid) -> Result<u64> {
    Ok(sqlx::query("DELETE FROM profile WHERE id=$1")
        .bind(id)
        .execute(c)
        .await?
        .rows_affected())
}

/// Adds or replaces the assignment of one record to one profile (PRD §4.1 A-5).
pub async fn upsert_assignment(
    c: &mut PgConnection,
    profile: Uuid,
    rec: &Record,
    conf: Confidence,
    explanation: &str,
    user: Option<Uuid>,
) -> Result<()> {
    let snapshot = serde_json::to_value(rec.snapshot()).expect("snapshot serializes");
    put_assignment(c, profile, rec.id, conf, explanation, &snapshot, user).await
}

/// Inserts an assignment with a stored snapshot (used by import, which keeps the file's snapshot).
pub async fn insert_assignment(
    c: &mut PgConnection,
    profile: Uuid,
    a: &Assignment,
    user: Option<Uuid>,
) -> Result<()> {
    let snapshot = serde_json::to_value(&a.snapshot).expect("snapshot serializes");
    put_assignment(
        c,
        profile,
        a.record_id,
        a.confidence,
        &a.explanation,
        &snapshot,
        user,
    )
    .await
}

/// Research is never attached to a removed record: the page no longer shows it.
async fn put_assignment(
    c: &mut PgConnection,
    profile: Uuid,
    record: Uuid,
    conf: Confidence,
    explanation: &str,
    snapshot: &Value,
    user: Option<Uuid>,
) -> Result<()> {
    let n = sqlx::query(
        "INSERT INTO assignment (profile_id, record_id, confidence, explanation, snapshot, created_by)
         SELECT $1,$2,$3,$4,$5,$6 WHERE EXISTS (SELECT 1 FROM record WHERE id=$2 AND status='active' FOR SHARE)
         ON CONFLICT (profile_id, record_id) DO UPDATE SET confidence=$3, explanation=$4, snapshot=$5, updated_at=now()",
    )
    .bind(profile)
    .bind(record)
    .bind(conf.as_str())
    .bind(explanation)
    .bind(snapshot)
    .bind(user)
    .execute(c)
    .await?
    .rows_affected();
    if n == 0 {
        return Err(sqlx::Error::Protocol(format!(
            "record {record} was removed from the map"
        )));
    }
    Ok(())
}

pub async fn delete_assignments(
    c: &mut PgConnection,
    profile: Uuid,
    records: &[Uuid],
) -> Result<u64> {
    Ok(
        sqlx::query("DELETE FROM assignment WHERE profile_id=$1 AND record_id = ANY($2)")
            .bind(profile)
            .bind(records)
            .execute(c)
            .await?
            .rows_affected(),
    )
}

/// Moves assignments to another profile; an existing assignment there is replaced.
pub async fn reassign(c: &mut PgConnection, from: Uuid, to: Uuid, records: &[Uuid]) -> Result<u64> {
    sqlx::query("DELETE FROM assignment WHERE profile_id=$1 AND record_id = ANY($2)")
        .bind(to)
        .bind(records)
        .execute(&mut *c)
        .await?;
    Ok(sqlx::query("UPDATE assignment SET profile_id=$2, updated_at=now() WHERE profile_id=$1 AND record_id = ANY($3)")
        .bind(from)
        .bind(to)
        .bind(records)
        .execute(c)
        .await?
        .rows_affected())
}

/// Inserts or replaces a family group and all of its members.
pub async fn save_group(
    c: &mut PgConnection,
    g: &FamilyGroup,
    legacy_id: Option<&str>,
    user: Option<Uuid>,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO family_group (id, title, dates, locations, summary, visibility, research_scope, legacy_id, created_by, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9)
         ON CONFLICT (id) DO UPDATE SET title=$2, dates=$3, locations=$4, summary=$5, visibility=$6,
           research_scope=$7, updated_by=$9, updated_at=now()",
    )
    .bind(g.id)
    .bind(&g.title)
    .bind(&g.dates)
    .bind(&g.locations)
    .bind(&g.summary)
    .bind(&g.visibility)
    .bind(&g.research_scope)
    .bind(legacy_id)
    .bind(user)
    .execute(&mut *c)
    .await?;
    sqlx::query("DELETE FROM family_group_member WHERE family_group_id=$1")
        .bind(g.id)
        .execute(&mut *c)
        .await?;
    for (i, m) in g.members.iter().enumerate() {
        sqlx::query(
            "INSERT INTO family_group_member (family_group_id, profile_id, name, relationship, relationship_confidence, citation, sort_order)
             VALUES ($1,$2,$3,$4,$5,$6,$7)",
        )
        .bind(g.id)
        .bind(m.profile_id)
        .bind(&m.name)
        .bind(&m.relationship)
        .bind(m.confidence.as_str())
        .bind(&m.citation)
        .bind(i as i32)
        .execute(&mut *c)
        .await?;
    }
    Ok(())
}

pub async fn delete_group(c: &mut PgConnection, id: Uuid) -> Result<u64> {
    Ok(sqlx::query("DELETE FROM family_group WHERE id=$1")
        .bind(id)
        .execute(c)
        .await?
        .rows_affected())
}

pub async fn clear_research(c: &mut PgConnection) -> Result<()> {
    sqlx::query("DELETE FROM family_group")
        .execute(&mut *c)
        .await?;
    sqlx::query("DELETE FROM profile").execute(&mut *c).await?;
    Ok(())
}

pub async fn set_visibility(
    c: &mut PgConnection,
    table: &str,
    id: Uuid,
    visibility: &str,
    user: Uuid,
) -> Result<u64> {
    let table = if table == "family_group" {
        "family_group"
    } else {
        "profile"
    };
    Ok(sqlx::query(&format!(
        "UPDATE {table} SET visibility=$2, updated_by=$3, updated_at=now() WHERE id=$1"
    ))
    .bind(id)
    .bind(visibility)
    .bind(user)
    .execute(c)
    .await?
    .rows_affected())
}

// ---------- audit and backups ----------

pub async fn audit(
    c: &mut PgConnection,
    user: Option<Uuid>,
    action: &str,
    entity: &str,
    entity_id: Option<&str>,
    before: Option<&Value>,
    after: Option<&Value>,
) -> Result<()> {
    sqlx::query("INSERT INTO audit_log (user_id, action, entity, entity_id, before, after) VALUES ($1,$2,$3,$4,$5,$6)")
        .bind(user)
        .bind(action)
        .bind(entity)
        .bind(entity_id)
        .bind(before)
        .bind(after)
        .execute(c)
        .await?;
    Ok(())
}

#[derive(Debug, FromRow, serde::Serialize)]
pub struct AuditRow {
    pub id: i64,
    pub at: chrono::DateTime<chrono::Utc>,
    pub email: Option<String>,
    pub action: String,
    pub entity: String,
    pub entity_id: Option<String>,
    pub before: Option<Value>,
    pub after: Option<Value>,
    /// The approved proposal that made this change, and the connected app that proposed it.
    pub proposal_id: Option<i64>,
    pub client_name: Option<String>,
}

pub async fn audit_log(
    c: &mut PgConnection,
    limit: i64,
    entity_id: Option<&str>,
) -> Result<Vec<AuditRow>> {
    sqlx::query_as(
        "SELECT l.id, l.at, u.email, l.action, l.entity, l.entity_id, l.before, l.after, l.proposal_id, l.client_name
         FROM audit_log l LEFT JOIN app_user u ON u.id = l.user_id
         WHERE $2::text IS NULL OR l.entity_id = $2 ORDER BY l.id DESC LIMIT $1",
    )
    .bind(limit)
    .bind(entity_id)
    .fetch_all(c)
    .await
}

#[derive(Debug, FromRow, serde::Serialize)]
pub struct BackupRow {
    pub id: Uuid,
    pub taken_at: chrono::DateTime<chrono::Utc>,
    pub kind: String,
    pub counts: Value,
}

/// `records` (entries and township histories) is stored as json, so key order is kept.
pub async fn insert_backup(
    c: &mut PgConnection,
    kind: &str,
    user: Option<Uuid>,
    payload: &Value,
    counts: &Value,
    records: Option<&Value>,
) -> Result<Uuid> {
    sqlx::query_scalar("INSERT INTO research_backup (kind, taken_by, payload, counts, records) VALUES ($1,$2,$3,$4,$5::json) RETURNING id")
        .bind(kind)
        .bind(user)
        .bind(payload)
        .bind(counts)
        .bind(records.map(Value::to_string))
        .fetch_one(c)
        .await
}

pub async fn backups(c: &mut PgConnection, limit: i64) -> Result<Vec<BackupRow>> {
    sqlx::query_as(
        "SELECT id, taken_at, kind, counts FROM research_backup ORDER BY taken_at DESC LIMIT $1",
    )
    .bind(limit)
    .fetch_all(c)
    .await
}

/// A backup's research and, for backups taken since records became rows, its record entries.
pub async fn backup_payload(
    c: &mut PgConnection,
    id: Uuid,
) -> Result<Option<(Value, Option<Value>)>> {
    let row: Option<(Value, Option<String>)> =
        sqlx::query_as("SELECT payload, records::text FROM research_backup WHERE id=$1")
            .bind(id)
            .fetch_optional(c)
            .await?;
    row.map(|(p, r)| {
        let r = r
            .map(|r| serde_json::from_str(&r).map_err(|e| sqlx::Error::Decode(Box::new(e))))
            .transpose()?;
        Ok((p, r))
    })
    .transpose()
}

pub async fn last_backup_at(
    c: &mut PgConnection,
    kind: &str,
) -> Result<Option<chrono::DateTime<chrono::Utc>>> {
    sqlx::query_scalar("SELECT max(taken_at) FROM research_backup WHERE kind=$1")
        .bind(kind)
        .fetch_one(c)
        .await
}

/// Retention (PRD §9): nightly backups for 30 days, then the first of each month for 12 months.
/// Manual and import backups are kept for a year.
pub async fn prune_backups(c: &mut PgConnection) -> Result<u64> {
    Ok(sqlx::query(
        "DELETE FROM research_backup b WHERE
           (kind = 'nightly' AND taken_at < now() - interval '30 days'
             AND (taken_at < now() - interval '12 months' OR b.id <> (
                  SELECT x.id FROM research_backup x WHERE x.kind = 'nightly'
                    AND date_trunc('month', x.taken_at) = date_trunc('month', b.taken_at)
                  ORDER BY x.taken_at LIMIT 1)))
           OR (kind <> 'nightly' AND taken_at < now() - interval '12 months')",
    )
    .execute(c)
    .await?
    .rows_affected())
}

// ---------- OAuth ----------

pub async fn oauth_register_client(
    c: &mut PgConnection,
    id: &str,
    name: &str,
    redirect_uris: &[String],
) -> Result<()> {
    sqlx::query("INSERT INTO oauth_client (id, name, redirect_uris) VALUES ($1,$2,$3)")
        .bind(id)
        .bind(name)
        .bind(redirect_uris)
        .execute(c)
        .await?;
    Ok(())
}

pub async fn oauth_client_name(c: &mut PgConnection, id: &str) -> Result<Option<String>> {
    sqlx::query_scalar("SELECT name FROM oauth_client WHERE id=$1")
        .bind(id)
        .fetch_optional(c)
        .await
}

pub async fn oauth_client_redirects(c: &mut PgConnection, id: &str) -> Result<Option<Vec<String>>> {
    sqlx::query_scalar("SELECT redirect_uris FROM oauth_client WHERE id=$1")
        .bind(id)
        .fetch_optional(c)
        .await
}

#[derive(Debug, FromRow)]
pub struct OAuthRequest {
    pub client_id: String,
    pub redirect_uri: String,
    pub code_challenge: String,
    pub client_state: Option<String>,
    /// Set once the person has signed in; the request then waits for consent.
    pub user_id: Option<Uuid>,
}

pub async fn oauth_save_request(c: &mut PgConnection, id: &str, r: &OAuthRequest) -> Result<()> {
    sqlx::query(
        "INSERT INTO oauth_request (id, client_id, redirect_uri, code_challenge, client_state, user_id, expires_at)
         VALUES ($1,$2,$3,$4,$5,$6, now() + interval '10 minutes')",
    )
    .bind(id)
    .bind(&r.client_id)
    .bind(&r.redirect_uri)
    .bind(&r.code_challenge)
    .bind(&r.client_state)
    .bind(r.user_id)
    .execute(c)
    .await?;
    Ok(())
}

pub async fn oauth_take_request(c: &mut PgConnection, id: &str) -> Result<Option<OAuthRequest>> {
    sqlx::query_as(
        "DELETE FROM oauth_request WHERE id=$1 AND expires_at > now()
         RETURNING client_id, redirect_uri, code_challenge, client_state, user_id",
    )
    .bind(id)
    .fetch_optional(c)
    .await
}

pub async fn oauth_save_code(
    c: &mut PgConnection,
    code_hash: &str,
    user: Uuid,
    r: &OAuthRequest,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO oauth_code (code_hash, client_id, user_id, redirect_uri, code_challenge, expires_at)
         VALUES ($1,$2,$3,$4,$5, now() + interval '5 minutes')",
    )
    .bind(code_hash)
    .bind(&r.client_id)
    .bind(user)
    .bind(&r.redirect_uri)
    .bind(&r.code_challenge)
    .execute(c)
    .await?;
    Ok(())
}

#[derive(Debug, FromRow)]
pub struct OAuthCode {
    pub client_id: String,
    pub user_id: Uuid,
    pub redirect_uri: String,
    pub code_challenge: String,
}

pub async fn oauth_take_code(c: &mut PgConnection, code_hash: &str) -> Result<Option<OAuthCode>> {
    sqlx::query_as(
        "DELETE FROM oauth_code WHERE code_hash=$1 AND expires_at > now()
         RETURNING client_id, user_id, redirect_uri, code_challenge",
    )
    .bind(code_hash)
    .fetch_optional(c)
    .await
}

pub async fn oauth_save_token(
    c: &mut PgConnection,
    hash: &str,
    kind: &str,
    client: &str,
    user: Uuid,
    ttl_secs: i64,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO oauth_token (token_hash, kind, client_id, user_id, expires_at)
         VALUES ($1,$2,$3,$4, now() + make_interval(secs => $5))",
    )
    .bind(hash)
    .bind(kind)
    .bind(client)
    .bind(user)
    .bind(ttl_secs as f64)
    .execute(c)
    .await?;
    Ok(())
}

/// Removes a refresh token (rotation) and returns its client and user.
pub async fn oauth_take_refresh(
    c: &mut PgConnection,
    hash: &str,
    client: &str,
) -> Result<Option<(String, Uuid)>> {
    sqlx::query_as(
        "DELETE FROM oauth_token WHERE token_hash=$1 AND client_id=$2 AND kind='refresh' AND expires_at > now()
         RETURNING client_id, user_id",
    )
    .bind(hash)
    .bind(client)
    .fetch_optional(c)
    .await
}

/// The active user behind a valid access token.
pub async fn oauth_token_user(c: &mut PgConnection, hash: &str) -> Result<Option<User>> {
    sqlx::query_as(
        "SELECT u.id, u.email, u.display_name, u.role, u.active FROM oauth_token t JOIN app_user u ON u.id = t.user_id
         WHERE t.token_hash=$1 AND t.kind='access' AND t.expires_at > now() AND u.active",
    )
    .bind(hash)
    .fetch_optional(c)
    .await
}

pub async fn oauth_cleanup(c: &mut PgConnection) -> Result<()> {
    sqlx::query("DELETE FROM oauth_token WHERE expires_at < now()")
        .execute(&mut *c)
        .await?;
    sqlx::query("DELETE FROM oauth_code WHERE expires_at < now()")
        .execute(&mut *c)
        .await?;
    sqlx::query("DELETE FROM oauth_request WHERE expires_at < now()")
        .execute(&mut *c)
        .await?;
    Ok(())
}
