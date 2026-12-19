//! The approval gate. Connector sessions can read; every other tool call becomes a stored proposal and
//! changes nothing. Only the website's approval page (signed-in approver, never a connector token) can
//! apply a proposal, through `run_approval`, which calls the tool methods directly.
//!
//! Default deny: a tool is applied at once only if it is listed in `READ_TOOLS` (or is an import dry
//! run). A tool added later is queued until someone deliberately lists it; a test checks the list.

use oft_db::queue;
use rmcp::handler::server::tool::ToolCallContext;
use serde::de::DeserializeOwned;

use super::*;
use crate::auth::AuthClient;

/// Tools that never change live data. `export_research` stores a backup copy only.
/// Rollback switch. `true` only in a prepared rollback build: every connector change and every approval is
/// refused (reads, the approval history and the public site keep working). Never weakens the queue: with the
/// switch on, nothing can change the data through the connector at all.
pub const WRITES_PAUSED: bool = false;

const PAUSED_NOTE: &str = "Not proposed: changes through the connector are paused on this website (rollback in \
    place). Nothing was changed or queued. Reads still work.";

pub(super) const READ_TOOLS: &[&str] = &[
    "search_records",
    "get_record",
    "list_research",
    "get_profile",
    "get_family_group",
    "get_audit_log",
    "list_backups",
    "preview",
    "export_research",
    "list_name_rows",
    "list_map_entries",
];

/// Tools whose arguments the proposal must carry `confirm: true` for when applied (the approver's
/// approval, after the final confirmation step, is that confirmation).
const CONFIRMING: &[&str] = &[
    "delete_record",
    "delete_profile",
    "delete_family_group",
    "restore_backup",
];

/// Approving these needs the extra confirmation step even for one item.
pub const DESTRUCTIVE: &[&str] = &[
    "delete_record",
    "delete_profile",
    "delete_family_group",
    "restore_backup",
    "import_research",
    "remove_name_rows",
    "remove_map_entries",
];

const BATCH_NOTE: &str = " NOT APPLIED AT ONCE: this tool only queues the change as a proposal for the site administrator's \
    approval on the website; nothing changes until then. Tell the user it is waiting for approval, never that it is done. \
    Optional `batch` (a short title grouping related changes) and `session_label` (your session or thread name).";

/// Whether this call is applied at once (true) or queued (false).
pub(super) fn is_read(name: &str, args: &Map<String, Value>) -> bool {
    READ_TOOLS.contains(&name)
        || (name == "import_research"
            && matches!(
                args.get("dry_run"),
                None | Some(Value::Null) | Some(Value::Bool(true))
            ))
}

fn take_str(args: &mut Map<String, Value>, key: &str) -> String {
    match args.remove(key) {
        Some(Value::String(s)) => cut(s.trim(), 200),
        _ => String::new(),
    }
}

fn de<T: DeserializeOwned>(args: &Map<String, Value>) -> Result<T, String> {
    serde_json::from_value(Value::Object(args.clone()))
        .map_err(|e| format!("Not proposed: invalid arguments: {e}"))
}

/// What a proposal changes, worked out when it is prepared.
pub(super) struct Plan {
    summary: String,
    targets: Value,
    before: Option<Value>,
    proposed: Option<Value>,
}

fn plan(
    summary: impl Into<String>,
    targets: Vec<(&str, String)>,
    before: Option<Value>,
    proposed: Option<Value>,
) -> Plan {
    Plan {
        summary: summary.into(),
        targets: Value::Array(targets.into_iter().map(|(e, i)| json!([e, i])).collect()),
        before,
        proposed,
    }
}

type PlanResult = Result<Result<Plan, String>, ErrorData>;

impl Mcp {
    /// The router with the batch fields added to every write tool's schema, and a note that it queues.
    pub(super) fn gated_tools() -> Vec<Tool> {
        Self::tool_router()
            .list_all()
            .into_iter()
            .map(|mut t| {
                if READ_TOOLS.contains(&&*t.name) {
                    return t;
                }
                let mut schema = (*t.input_schema).clone();
                if let Some(Value::Object(props)) = schema.get_mut("properties") {
                    props.insert("batch".into(), json!({"type": "string",
                        "description": "Short title grouping related changes for approval, e.g. \"OFT 03: Newark citation fills\"."}));
                    props.insert("session_label".into(), json!({"type": "string",
                        "description": "Your session or thread name, shown (as self-reported) on the approval page."}));
                }
                t.input_schema = std::sync::Arc::new(schema);
                t.description = Some(format!("{}{}", t.description.as_deref().unwrap_or(""), BATCH_NOTE).into());
                t
            })
            .collect()
    }

    pub(super) async fn gated_call(
        &self,
        request: CallToolRequestParams,
        context: RequestContext<rmcp::RoleServer>,
    ) -> Result<CallToolResponse, ErrorData> {
        let mut request = request;
        let mut args = request.arguments.take().unwrap_or_default();
        if is_read(&request.name, &args) {
            // Read tools never see the batch fields.
            args.remove("batch");
            args.remove("session_label");
            request.arguments = Some(args);
            return Self::tool_router()
                .call(ToolCallContext::new(self, request, context))
                .await;
        }
        if WRITES_PAUSED {
            return fail(PAUSED_NOTE).map(Into::into);
        }
        let parts = context
            .extensions
            .get::<Parts>()
            .cloned()
            .ok_or_else(|| ErrorData::invalid_request("not signed in", None))?;
        Ok(self.propose(&request.name, args, &parts).await?.into())
    }

    /// Stores a write-tool call as a proposal. Nothing live changes.
    pub(super) async fn propose(
        &self,
        name: &str,
        mut args: Map<String, Value>,
        parts: &Parts,
    ) -> R {
        let user = who(parts)?;
        if Self::tool_router().get(name).is_none() {
            return Err(ErrorData::invalid_params(
                format!("unknown tool {name}"),
                None,
            ));
        }
        let title = take_str(&mut args, "batch");
        let label = take_str(&mut args, "session_label");
        let mut c = self.conn().await?;
        let watermark = queue::audit_watermark(&mut c).await.map_err(internal)?;
        let plan = match self.plan(&mut c, name, &args).await? {
            Ok(p) => p,
            Err(e) => return fail(e),
        };
        let client = parts.extensions.get::<AuthClient>();
        let client = client.map(|c| (c.id.as_str(), c.name.as_str()));
        let title = if title.is_empty() {
            "Untitled changes".to_string()
        } else {
            title
        };
        let mut tx = self.st.pool.begin().await.map_err(internal)?;
        let batch = queue::batch_for(&mut tx, &title, &label, client, user.id)
            .await
            .map_err(internal)?;
        let args_v = Value::Object(args);
        let id = queue::insert_proposal(
            &mut tx,
            &queue::NewProposal {
                batch_id: batch,
                tool: name,
                args: &args_v,
                summary: &plan.summary,
                targets: &plan.targets,
                before: plan.before.as_ref(),
                proposed: plan.proposed.as_ref(),
                watermark,
                user: user.id,
            },
        )
        .await
        .map_err(internal)?;
        queue::audit_queue(
            &mut tx,
            user.id,
            "propose",
            id,
            None,
            Some(&json!({"tool": name, "summary": plan.summary})),
            client,
        )
        .await
        .map_err(internal)?;
        tx.commit().await.map_err(internal)?;
        ok(json!({
            "queued": true, "applied": false, "proposal_id": id, "batch_id": batch, "status": "pending",
            "summary": plan.summary,
            "message": "NOT APPLIED. This change is waiting for the administrator's approval on the website. \
                        Nothing was changed. Tell the user it is pending approval."
        }))
    }

    async fn plan(
        &self,
        c: &mut PgConnection,
        name: &str,
        args: &Map<String, Value>,
    ) -> PlanResult {
        macro_rules! q {
            ($t:ty) => {
                match de::<$t>(args) {
                    Ok(q) => q,
                    Err(e) => return Ok(Err(e)),
                }
            };
        }
        macro_rules! bail {
            ($($m:tt)*) => { return Ok(Err(format!($($m)*))) };
        }
        let out = match name {
            "create_record" => {
                let q = q!(CreateRecordReq);
                let ctx = oft_db::entry_ctx(c).await.map_err(internal)?;
                let v = match ctx.new_tlr(q.category.trim(), &q.fields) {
                    Ok(v) => v,
                    Err(e) => bail!("Not proposed: {e}"),
                };
                if living_person_risk(&recs::Ctx::dates_text("TLR", &v)) && !q.confirm_not_living {
                    bail!("{LIVING}");
                }
                let f = |k: &str| {
                    q.fields
                        .get(k)
                        .and_then(Value::as_str)
                        .unwrap_or("")
                        .to_string()
                };
                plan(
                    format!("Add record: {} {} {}", f("date"), f("title"), f("surname"))
                        .replace("  ", " "),
                    vec![],
                    None,
                    Some(json!({"category": q.category, "fields": q.fields})),
                )
            }
            "update_record" => {
                let q = q!(UpdateRecordReq);
                if q.fields.is_empty() {
                    bail!("fields is empty; give the fields to change");
                }
                let Some(r) = oft_db::record(c, q.id.trim()).await.map_err(internal)? else {
                    bail!("no record with that id");
                };
                let (Some(list), Some(old)) = (r.source_list.clone(), r.entry.clone()) else {
                    bail!("this record has no entry to change");
                };
                if r.status != "active" {
                    bail!("this record was removed from the map; nothing was proposed");
                }
                let ctx = oft_db::entry_ctx(c).await.map_err(internal)?;
                let mut v = old.clone();
                if let Err(e) = ctx.apply(&list, &mut v, &q.fields) {
                    bail!("Not proposed: {e}");
                }
                if v == old {
                    bail!("The record already has these values; nothing to propose.");
                }
                plan(
                    format!(
                        "Correct record {}: {}",
                        short(&r.id),
                        q.fields.keys().cloned().collect::<Vec<_>>().join(", ")
                    ),
                    vec![("record", r.id.to_string())],
                    Some(record_json(&r)),
                    Some(json!({"fields": q.fields})),
                )
            }
            "set_record_listed" => {
                let q = q!(SetListedReq);
                let Some(r) = oft_db::record(c, q.id.trim()).await.map_err(internal)? else {
                    bail!("no record with that id");
                };
                let ctx = oft_db::entry_ctx(c).await.map_err(internal)?;
                if let Err(e) = listed_check(&ctx, &r, q.listed) {
                    bail!("Not proposed: {e}");
                }
                let yn = |b: bool| if b { "Yes" } else { "No" };
                plan(
                    format!(
                        "Listed flag of record {} ({}): {} -> {}",
                        short(&r.id),
                        r.legacy_hash,
                        yn(r.listed),
                        yn(q.listed)
                    ),
                    vec![("record", r.id.to_string())],
                    Some(record_json(&r)),
                    Some(json!({"listed": q.listed})),
                )
            }
            "delete_record" => {
                let q = q!(DeleteRecordReq);
                let Some(r) = oft_db::record(c, q.id.trim()).await.map_err(internal)? else {
                    bail!("no record with that id");
                };
                if r.status != "active" || r.source_list.is_none() {
                    bail!("this record is already removed from the map");
                }
                let held = oft_db::record_assignees(c, r.id).await.map_err(internal)?;
                if !held.is_empty() {
                    bail!(
                        "Not proposed: the record is assigned to a profile. Unassign or reassign it first."
                    );
                }
                plan(
                    format!(
                        "Remove record {}: {} {}",
                        short(&r.id),
                        r.year_text,
                        r.type_label
                    ),
                    vec![("record", r.id.to_string())],
                    Some(record_json(&r)),
                    Some(json!({"status": "removed", "reason": q.reason})),
                )
            }
            "update_township_history" => {
                let q = q!(TownshipReq);
                if q.history.is_none() && q.sources.is_none() {
                    bail!("give history, sources or both");
                }
                let all = oft_db::dataset(c, "OLDTW").await.map_err(internal)?;
                let Some(cur) = all.as_ref().and_then(|a| a.get(q.key.trim())).cloned() else {
                    bail!("no township history {:?}", q.key);
                };
                plan(
                    format!("Change the {} township history", q.key.trim()),
                    vec![("township_history", q.key.trim().to_string())],
                    Some(cur),
                    Some(json!({"history": q.history, "sources": args.get("sources")})),
                )
            }
            "save_profile" => {
                let q = q!(ProfileReq);
                match q.id.as_deref() {
                    Some(s) => {
                        let id = match parse_id(s, "id") {
                            Ok(i) => i,
                            Err(e) => bail!("{e}"),
                        };
                        let Some(p) = load_profile(c, id).await? else {
                            bail!("no profile with that id")
                        };
                        plan(
                            format!("Update profile {}", p.full_name),
                            vec![("profile", id.to_string())],
                            Some(profile_json(&p)),
                            Some(Value::Object(args.clone())),
                        )
                    }
                    None => plan(
                        format!(
                            "Create profile {}",
                            q.full_name.as_deref().unwrap_or("(no name)")
                        ),
                        vec![],
                        None,
                        Some(Value::Object(args.clone())),
                    ),
                }
            }
            "delete_profile" | "delete_family_group" => {
                let q = q!(DeleteReq);
                let id = match parse_id(&q.id, "id") {
                    Ok(i) => i,
                    Err(e) => bail!("{e}"),
                };
                if name == "delete_profile" {
                    let Some(p) = load_profile(c, id).await? else {
                        bail!("no profile with that id")
                    };
                    plan(
                        format!("Delete profile {}", p.full_name),
                        vec![("profile", id.to_string())],
                        Some(profile_json(&p)),
                        None,
                    )
                } else {
                    let Some(g) = load_group(c, id).await? else {
                        bail!("no family group with that id")
                    };
                    plan(
                        format!("Delete family group {}", g.title),
                        vec![("family_group", id.to_string())],
                        Some(group_json(&g)),
                        None,
                    )
                }
            }
            "assign_records" => {
                let q = q!(AssignReq);
                let ids: Vec<String> = q.records.iter().map(|r| r.record_id.clone()).collect();
                if let Err(e) = self.record_ids(c, &ids).await? {
                    bail!("{e}");
                }
                match q.profile_id.as_deref() {
                    Some(s) => {
                        let id = match parse_id(s, "profile_id") {
                            Ok(i) => i,
                            Err(e) => bail!("{e}"),
                        };
                        let Some(p) = load_profile(c, id).await? else {
                            bail!("no profile with that id")
                        };
                        plan(
                            format!("Assign {} record(s) to {}", q.records.len(), p.full_name),
                            vec![("assignment", id.to_string())],
                            Some(profile_json(&p)),
                            Some(Value::Object(args.clone())),
                        )
                    }
                    None => plan(
                        format!(
                            "Assign {} record(s) to a new profile {}",
                            q.records.len(),
                            q.new_profile_name.as_deref().unwrap_or("")
                        ),
                        vec![],
                        None,
                        Some(Value::Object(args.clone())),
                    ),
                }
            }
            "unassign_records" | "reassign_records" => {
                let (ids, pids, what): (Vec<String>, Vec<String>, &str) =
                    if name == "unassign_records" {
                        let q = q!(UnassignReq);
                        (q.record_ids, vec![q.profile_id], "Remove assignments")
                    } else {
                        let q = q!(ReassignReq);
                        (
                            q.record_ids,
                            vec![q.from_profile_id, q.to_profile_id],
                            "Move assignments",
                        )
                    };
                if let Err(e) = self.record_ids(c, &ids).await? {
                    bail!("{e}");
                }
                let mut targets = vec![];
                let mut before = vec![];
                for s in &pids {
                    let id = match parse_id(s, "profile id") {
                        Ok(i) => i,
                        Err(e) => bail!("{e}"),
                    };
                    let Some(p) = load_profile(c, id).await? else {
                        bail!("no profile {s}")
                    };
                    targets.push(("assignment", id.to_string()));
                    before.push(profile_json(&p));
                }
                plan(
                    format!("{what}: {} record(s)", ids.len()),
                    targets,
                    Some(Value::Array(before)),
                    Some(Value::Object(args.clone())),
                )
            }
            "save_family_group" => {
                let q = q!(GroupReq);
                match q.id.as_deref() {
                    Some(s) => {
                        let id = match parse_id(s, "id") {
                            Ok(i) => i,
                            Err(e) => bail!("{e}"),
                        };
                        let Some(g) = load_group(c, id).await? else {
                            bail!("no family group with that id")
                        };
                        plan(
                            format!("Update family group {}", g.title),
                            vec![("family_group", id.to_string())],
                            Some(group_json(&g)),
                            Some(Value::Object(args.clone())),
                        )
                    }
                    None => plan(
                        format!("Create family group {}", q.title.as_deref().unwrap_or("")),
                        vec![],
                        None,
                        Some(Value::Object(args.clone())),
                    ),
                }
            }
            "set_visibility" => {
                let q = q!(VisibilityReq);
                let id = match parse_id(&q.id, "id") {
                    Ok(i) => i,
                    Err(e) => bail!("{e}"),
                };
                let cur = match q.kind.as_str() {
                    "profile" => load_profile(c, id).await?.map(|p| p.visibility.to_string()),
                    "family_group" => load_group(c, id).await?.map(|g| g.visibility.to_string()),
                    k => bail!("kind must be profile or family_group (got {k:?})"),
                };
                let Some(cur) = cur else {
                    bail!("no {} with that id", q.kind)
                };
                plan(
                    format!("Set {} {} to {}", q.kind, short(&id), q.visibility),
                    vec![(
                        if q.kind == "profile" {
                            "profile"
                        } else {
                            "family_group"
                        },
                        id.to_string(),
                    )],
                    Some(json!({"visibility": cur})),
                    Some(json!({"visibility": q.visibility})),
                )
            }
            "add_name_rows" => {
                let q = q!(AddNameRowsReq);
                let Some(r) = oft_db::record(c, q.record_id.trim())
                    .await
                    .map_err(internal)?
                else {
                    bail!("no record with that id")
                };
                if r.status != "active" || r.source_list.is_none() {
                    bail!("this record is removed from the map")
                }
                if let Err(e) = crate::mcp::checked_name_rows(&r, &q.rows) {
                    bail!("{e}")
                }
                plan(
                    format!(
                        "Add {} name row(s) to record {}",
                        q.rows.len(),
                        r.legacy_hash
                    ),
                    vec![("record", r.id.to_string())],
                    None,
                    Some(json!({"record": r.id, "page_id": r.legacy_hash, "rows": q.rows})),
                )
            }
            "load_name_rows" => {
                let q = q!(LoadNameRowsReq);
                let checked = match self.checked_load(c, &q.rows).await? {
                    Ok(v) => v,
                    Err(e) => bail!("{e}"),
                };
                let mut seen = std::collections::BTreeSet::new();
                let targets: Vec<(&str, String)> = checked
                    .iter()
                    .filter(|(r, _)| seen.insert(r.id))
                    .map(|(r, _)| ("record", r.id.to_string()))
                    .collect();
                plan(
                    format!(
                        "Load {} name row(s) for {} record(s)",
                        checked.len(),
                        targets.len()
                    ),
                    targets,
                    None,
                    Some(json!({"rows": q.rows})),
                )
            }
            "update_name_row" => {
                let q = q!(UpdateNameRowReq);
                let Some(old) = oft_db::name_rows_info(c, None, Some(&[q.id]))
                    .await
                    .map_err(internal)?
                    .pop()
                else {
                    bail!("no name row with that id")
                };
                let Some(r) = oft_db::record(c, &old.record_id.to_string())
                    .await
                    .map_err(internal)?
                else {
                    bail!("the row's record is missing")
                };
                if let Err(e) = crate::mcp::checked_name_rows(&r, std::slice::from_ref(&q.row)) {
                    bail!("{e}")
                }
                plan(
                    format!("Change name row {} of record {}", q.id, old.page_id),
                    vec![("record", r.id.to_string()), ("name_row", q.id.to_string())],
                    Some(json!({"page_id": old.page_id, "row": old.row})),
                    Some(json!({"page_id": old.page_id, "row": q.row})),
                )
            }
            "remove_name_rows" => {
                let q = q!(RemoveNameRowsReq);
                let old = oft_db::name_rows_info(c, None, Some(&q.ids))
                    .await
                    .map_err(internal)?;
                if let Some(m) = q.ids.iter().find(|i| !old.iter().any(|o| o.id == **i)) {
                    bail!("no name row {m}")
                }
                plan(
                    format!("Remove {} name row(s)", q.ids.len()),
                    old.iter().map(|o| ("name_row", o.id.to_string())).collect(),
                    Some(Value::Array(
                        old.iter()
                            .map(|o| json!({"id": o.id, "page_id": o.page_id, "row": o.row}))
                            .collect(),
                    )),
                    Some(json!({"remove": q.ids})),
                )
            }
            "save_map_entries" => {
                let q = q!(SaveMapEntriesReq);
                let list = match crate::mcp::checked_map(c, &q.entries, &[]).await? {
                    Ok(v) => v,
                    Err(e) => bail!("{e}"),
                };
                let stored = oft_db::map_entries(c, None).await.map_err(internal)?;
                let before: Vec<Value> = stored
                    .iter()
                    .filter(|s| list.iter().any(|(k, key, _)| *k == s.kind && *key == s.key))
                    .map(|s| json!({"kind": s.kind, "key": s.key, "entry": s.entry}))
                    .collect();
                let (rep, add) = (before.len(), list.len() - before.len());
                plan(
                    format!("Map entries: add {add}, replace {rep}"),
                    list.iter()
                        .map(|(k, key, _)| ("map_entry", format!("{k}:{key}")))
                        .collect(),
                    (!before.is_empty()).then_some(Value::Array(before)),
                    Some(json!({"entries": q.entries})),
                )
            }
            "remove_map_entries" => {
                let q = q!(RemoveMapEntriesReq);
                if let Err(e) = crate::mcp::checked_map(c, &[], &q.entries).await? {
                    bail!("{e}")
                }
                let stored = oft_db::map_entries(c, None).await.map_err(internal)?;
                plan(
                    format!(
                        "Remove {} map entr{}",
                        q.entries.len(),
                        if q.entries.len() == 1 { "y" } else { "ies" }
                    ),
                    q.entries
                        .iter()
                        .map(|m| ("map_entry", format!("{}:{}", m.kind, m.key)))
                        .collect(),
                    Some(Value::Array(
                        stored
                            .iter()
                            .filter(|s| {
                                q.entries.iter().any(|m| m.kind == s.kind && m.key == s.key)
                            })
                            .map(|s| json!({"kind": s.kind, "key": s.key, "entry": s.entry}))
                            .collect(),
                    )),
                    Some(json!({"remove": q.entries})),
                )
            }
            "import_research" => {
                let q = q!(ImportReq);
                plan(
                    format!("Import a research file ({})", q.mode.as_deref().unwrap_or("merge")),
                    vec![],
                    None,
                    Some(json!({"mode": q.mode, "profiles_in_file": q.data.get("profiles").and_then(Value::as_array).map(Vec::len)})),
                )
                .everything()
            }
            "restore_backup" => {
                let q = q!(RestoreReq);
                plan(
                    format!("Restore backup {}", q.id),
                    vec![],
                    None,
                    Some(json!({"backup_id": q.id})),
                )
                .everything()
            }
            // A tool added later: queued as it is, applied only if the approver approves it.
            other => plan(
                format!("{other} (no preview for this tool)"),
                vec![],
                None,
                Some(Value::Object(args.clone())),
            )
            .everything(),
        };
        Ok(Ok(out))
    }

    /// Runs one approved proposal's tool as the approver. Only the approval page reaches this.
    async fn apply_tool(&self, name: &str, mut args: Map<String, Value>, parts: &Parts) -> R {
        if CONFIRMING.contains(&name) {
            args.insert("confirm".into(), Value::Bool(true));
        }
        if name == "import_research" {
            args.insert("dry_run".into(), Value::Bool(false));
        }
        macro_rules! go {
            ($m:ident) => {{
                let q = serde_json::from_value(Value::Object(args))
                    .map_err(|e| ErrorData::invalid_params(e.to_string(), None))?;
                self.$m(Parameters(q), Extension(parts.clone())).await
            }};
        }
        match name {
            "create_record" => go!(create_record),
            "update_record" => go!(update_record),
            "set_record_listed" => go!(set_record_listed),
            "delete_record" => go!(delete_record),
            "add_name_rows" => go!(add_name_rows),
            "load_name_rows" => go!(load_name_rows),
            "update_name_row" => go!(update_name_row),
            "remove_name_rows" => go!(remove_name_rows),
            "save_map_entries" => go!(save_map_entries),
            "remove_map_entries" => go!(remove_map_entries),
            "update_township_history" => go!(update_township_history),
            "save_profile" => go!(save_profile),
            "delete_profile" => go!(delete_profile),
            "assign_records" => go!(assign_records),
            "unassign_records" => go!(unassign_records),
            "reassign_records" => go!(reassign_records),
            "save_family_group" => go!(save_family_group),
            "delete_family_group" => go!(delete_family_group),
            "set_visibility" => go!(set_visibility),
            "import_research" => go!(import_research),
            "restore_backup" => go!(restore_backup),
            other => fail(format!("{other} has no apply step; nothing was changed")),
        }
    }
}

impl Plan {
    /// Targets everything: stale if any change was made since (imports and restores).
    fn everything(mut self) -> Self {
        self.targets = json!(["*"]);
        self
    }
}

fn short(id: &Uuid) -> String {
    id.to_string()[..8].to_string()
}

#[derive(Debug, Clone, serde::Serialize)]
pub struct Outcome {
    pub id: i64,
    pub status: String,
    pub note: String,
}

/// Applies the approver's chosen proposals all together or not at all (Michelle, 15 Dec 2026: "If any
/// change fails or is stale, the batch must not be partially applied"). A backup is taken first. Then every
/// change, its audit rows and its "applied" mark go into ONE database transaction, which is committed only
/// when every change has succeeded. If one change is stale or fails, the transaction is rolled back: nothing
/// in the approval is applied, that proposal is marked stale or failed, and the others stay pending.
pub async fn run_approval(
    st: &AppState,
    approver: &oft_db::User,
    ids: &[i64],
) -> Result<Vec<Outcome>, String> {
    if WRITES_PAUSED {
        return Err("approvals are paused on this website (rollback in place)".into());
    }
    // One connection holds the queue lock, takes the backup and records a stop; the shared transaction
    // is the only other one. An approval therefore needs at most two connections at any moment.
    let mut lock = crate::acquire_logged(&st.pool, "approval lock").await?;
    queue::lock_queue(&mut lock)
        .await
        .map_err(|e| e.to_string())?;
    let r = run_locked(st, approver, ids, &mut lock).await;
    let _ = queue::unlock_queue(&mut lock).await;
    r
}

/// Test hook (tests only): fail the approval at the named step of the proposal whose arguments contain
/// this marker text.
#[cfg(test)]
pub(crate) static FAIL_AT: std::sync::Mutex<Option<(String, &'static str)>> =
    std::sync::Mutex::new(None);

#[cfg(test)]
fn injected(args: &Value, step: &'static str) -> Result<(), String> {
    match &*FAIL_AT.lock().unwrap() {
        Some((m, at)) if *at == step && args.to_string().contains(m.as_str()) => {
            Err(format!("injected failure at {step}"))
        }
        _ => Ok(()),
    }
}

#[cfg(not(test))]
fn injected(_: &Value, _: &'static str) -> Result<(), String> {
    Ok(())
}

/// Why an approval stopped: which proposal, and as what.
struct Stop {
    id: i64,
    status: &'static str,
    note: String,
}

async fn run_locked(
    st: &AppState,
    approver: &oft_db::User,
    ids: &[i64],
    c: &mut PgConnection,
) -> Result<Vec<Outcome>, String> {
    let mut ids = ids.to_vec();
    ids.sort_unstable();
    ids.dedup();
    let mut out = vec![];
    let mut todo = vec![];
    for id in &ids {
        match queue::proposal(c, *id).await.map_err(|e| e.to_string())? {
            Some(p) if p.status == "pending" => todo.push(p),
            Some(p) => out.push(Outcome {
                id: *id,
                status: p.status.clone(),
                note: "Not pending; nothing was done.".into(),
            }),
            None => out.push(Outcome {
                id: *id,
                status: "missing".into(),
                note: "No such proposal.".into(),
            }),
        }
    }
    if todo.is_empty() {
        return Ok(out);
    }
    // The backup is its own step and is kept whatever happens next.
    let backup = crate::ops::backup(c, "pre_approval", Some(approver.id))
        .await
        .map_err(|e| e.to_string())?;
    let run: Vec<i64> = todo.iter().map(|p| p.id).collect();
    let tx = crate::begin_logged(&st.pool, "approval transaction").await?;
    let shared: crate::mcp::Shared = std::sync::Arc::new(tokio::sync::Mutex::new(tx));
    let mcp = Mcp::in_shared(st.clone(), shared.clone());
    let mut applied = vec![];
    let mut stop: Option<Stop> = None;
    for p in &todo {
        // Each step below runs in the shared transaction; any database error ends the approval with
        // nothing applied (the transaction is dropped, which rolls it back).
        let stale = {
            let mut g = shared.lock().await;
            queue::changed_since(&mut g, &p.targets, p.watermark, &run)
                .await
                .map_err(|e| e.to_string())?
        };
        if let Some(audit) = stale {
            stop = Some(Stop {
                id: p.id,
                status: "stale",
                note: format!(
                    "A record it changes was changed (audit event {audit}) after this proposal was prepared. Not applied; ask for a fresh proposal."
                ),
            });
            break;
        }
        let (client, from) = {
            let mut g = shared.lock().await;
            let (cid, cname): (Option<String>, String) = oft_db::sqlx::query_as(
                "SELECT client_id, client_name FROM change_batch WHERE id=$1",
            )
            .bind(p.batch_id)
            .fetch_one(&mut **g)
            .await
            .map_err(|e| e.to_string())?;
            let from = queue::audit_watermark(&mut g)
                .await
                .map_err(|e| e.to_string())?;
            (cid.map(|i| (i, cname)), from)
        };
        let mut parts = http::Request::new(()).into_parts().0;
        parts.extensions.insert(AuthUser(approver.clone()));
        let args = p.args.as_object().cloned().unwrap_or_default();
        let res = mcp.apply_tool(&p.tool, args, &parts).await;
        let failure = match res {
            Ok(r) if r.is_error != Some(true) => injected(&p.args, "apply").err(),
            Ok(r) => Some(
                r.content
                    .iter()
                    .filter_map(|b| b.as_text().map(|t| t.text.clone()))
                    .collect::<Vec<_>>()
                    .join(" "),
            ),
            Err(e) => Some(e.message.to_string()),
        };
        if let Some(note) = failure {
            stop = Some(Stop {
                id: p.id,
                status: "failed",
                note,
            });
            break;
        }
        let mut g = shared.lock().await;
        let client = client.as_ref().map(|(i, n)| (i.as_str(), n.as_str()));
        let audit = queue::tag_audit(&mut g, from, p.id, client)
            .await
            .map_err(|e| e.to_string())?;
        injected(&p.args, "mark")?;
        queue::decide(
            &mut g,
            p.id,
            "applied",
            approver.id,
            Some(backup),
            Some(&json!({"audit": audit})),
            "",
        )
        .await
        .map_err(|e| e.to_string())?;
        queue::audit_queue(
            &mut g,
            approver.id,
            "approve",
            p.id,
            None,
            Some(&json!({"status": "applied", "backup_id": backup, "note": ""})),
            None,
        )
        .await
        .map_err(|e| e.to_string())?;
        applied.push(p.id);
    }
    drop(mcp);
    let tx = std::sync::Arc::try_unwrap(shared)
        .map_err(|_| "the approval's transaction is still in use".to_string())?
        .into_inner();
    match stop {
        None => {
            injected(&todo[0].args, "commit")?;
            tx.commit().await.map_err(|e| e.to_string())?;
            st.invalidate().await;
            for id in applied {
                out.push(Outcome {
                    id,
                    status: "applied".into(),
                    note: String::new(),
                });
            }
        }
        Some(stop) => {
            tx.rollback().await.map_err(|e| e.to_string())?;
            st.invalidate().await;
            // Only the proposal that stopped the approval is marked; nothing else was changed.
            queue::decide(
                c,
                stop.id,
                stop.status,
                approver.id,
                Some(backup),
                None,
                &stop.note,
            )
            .await
            .map_err(|e| e.to_string())?;
            if stop.status != "stale" {
                queue::audit_queue(
                    c,
                    approver.id,
                    "approve",
                    stop.id,
                    None,
                    Some(&json!({"status": stop.status, "backup_id": backup, "note": stop.note})),
                    None,
                )
                .await
                .map_err(|e| e.to_string())?;
            }
            for p in &todo {
                out.push(if p.id == stop.id {
                    Outcome {
                        id: p.id,
                        status: stop.status.into(),
                        note: stop.note.clone(),
                    }
                } else {
                    Outcome {
                        id: p.id,
                        status: "not_applied".into(),
                        note: format!(
                            "Not applied because proposal #{} was {}; nothing in this approval was applied. Still pending.",
                            stop.id, stop.status
                        ),
                    }
                });
            }
        }
    }
    out.sort_by_key(|o| o.id);
    Ok(out)
}

pub async fn run_rejection(
    st: &AppState,
    approver: &oft_db::User,
    ids: &[i64],
) -> Result<Vec<Outcome>, String> {
    let mut c = st.pool.acquire().await.map_err(|e| e.to_string())?;
    let mut out = vec![];
    for id in ids {
        let Some(p) = queue::proposal(&mut c, *id)
            .await
            .map_err(|e| e.to_string())?
        else {
            continue;
        };
        if p.status != "pending" {
            out.push(Outcome {
                id: *id,
                status: p.status,
                note: "Not pending; nothing was done.".into(),
            });
            continue;
        }
        queue::decide(&mut c, *id, "rejected", approver.id, None, None, "")
            .await
            .map_err(|e| e.to_string())?;
        queue::audit_queue(
            &mut c,
            approver.id,
            "reject",
            *id,
            None,
            Some(&json!({"status": "rejected"})),
            None,
        )
        .await
        .map_err(|e| e.to_string())?;
        out.push(Outcome {
            id: *id,
            status: "rejected".into(),
            note: String::new(),
        });
    }
    Ok(out)
}
