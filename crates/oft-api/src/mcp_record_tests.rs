//! Tests of the record tools against PostgreSQL. Each test makes its own database (from
//! DATABASE_URL, e.g. `just db`), loads the seed and calls the tools as a signed-in administrator.
//! Without DATABASE_URL they are skipped.

use std::{collections::HashSet, sync::Arc, time::Instant};

use oft_db::sqlx::{self, PgPool};
use serde_json::{Value, json};
use tokio::sync::Mutex;
use uuid::Uuid;

use super::*;
use crate::{AppState, auth::AuthUser};

struct T {
    mcp: Mcp,
    pool: PgPool,
    admin: PgPool,
    name: String,
    user: oft_db::User,
}

fn parts(user: &oft_db::User) -> Parts {
    let mut p = http::Request::new(()).into_parts().0;
    p.extensions.insert(AuthUser(user.clone()));
    p
}

async fn setup() -> Option<T> {
    dotenvy::dotenv().ok();
    let Ok(url) = std::env::var("DATABASE_URL") else {
        eprintln!("DATABASE_URL is not set; skipping");
        return None;
    };
    let admin = PgPool::connect(&url)
        .await
        .expect("connect to DATABASE_URL");
    let name = format!("oft_test_{}", Uuid::new_v4().simple());
    sqlx::query(&format!("CREATE DATABASE {name}"))
        .execute(&admin)
        .await
        .expect("create test database");
    let mut u = reqwest::Url::parse(&url).unwrap();
    u.set_path(&name);
    let pool = oft_db::connect(u.as_str(), None).await.unwrap();
    let root = concat!(env!("CARGO_MANIFEST_DIR"), "/../../seed/");
    let (sets, rows) = crate::read_seed(
        &format!("{root}datasets.json").into(),
        &format!("{root}records.json").into(),
    )
    .unwrap();
    crate::ops::import_seed(&pool, sets, rows, false)
        .await
        .unwrap();
    let user = oft_db::upsert_user(
        &mut pool.acquire().await.unwrap(),
        "admin@example.com",
        "Test",
        "admin",
        true,
    )
    .await
    .unwrap();
    let st = AppState {
        pool: pool.clone(),
        base_url: "http://localhost:8080".into(),
        google: None,
        dev_login_email: None,
        admin_emails: Arc::new(HashSet::new()),
        approver_emails: Arc::new(HashSet::new()),
        http: reqwest::Client::new(),
        data_js: Default::default(),
        data_gen: Default::default(),
        auth_window: Arc::new(Mutex::new((Instant::now(), 0))),
    };
    Some(T {
        mcp: Mcp::new(st),
        pool,
        admin,
        name,
        user,
    })
}

impl T {
    fn p(&self) -> Extension<Parts> {
        Extension(parts(&self.user))
    }

    async fn done(self) {
        self.pool.close().await;
        sqlx::query(&format!(
            "DROP DATABASE IF EXISTS {} WITH (FORCE)",
            self.name
        ))
        .execute(&self.admin)
        .await
        .unwrap();
    }

    async fn record(&self, id: &str) -> oft_db::Record {
        oft_db::record(&mut self.pool.acquire().await.unwrap(), id)
            .await
            .unwrap()
            .expect("record exists")
    }

    /// (list name -> value) as data.js writes it.
    async fn page(&self) -> std::collections::HashMap<String, Value> {
        oft_db::page_datasets(&mut self.pool.acquire().await.unwrap())
            .await
            .unwrap()
            .into_iter()
            .collect()
    }

    async fn audit(&self, entity_id: &str) -> Vec<oft_db::AuditRow> {
        oft_db::audit_log(&mut self.pool.acquire().await.unwrap(), 50, Some(entity_id))
            .await
            .unwrap()
    }

    /// Citation and details as the page shows them (county-only records show all text as citation).
    async fn shown(&self, id: &str) -> String {
        let r = self.record(id).await;
        format!("{} {}", r.citation, r.details)
    }

    async fn count(&self, sql: &str) -> i64 {
        sqlx::query_scalar(sql).fetch_one(&self.pool).await.unwrap()
    }

    /// A seeded record of a list, with its entry.
    async fn seeded(&self, list: &str) -> oft_db::Record {
        let id: Uuid = sqlx::query_scalar(
            "SELECT id FROM record WHERE source_list=$1 AND listed AND status='active' ORDER BY position LIMIT 1",
        )
        .bind(list)
        .fetch_one(&self.pool)
        .await
        .unwrap();
        self.record(&id.to_string()).await
    }
}

/// (is_error, structured result or error text)
fn res(r: Result<CallToolResult, ErrorData>) -> (bool, Value) {
    let v = serde_json::to_value(r.expect("tool ran")).unwrap();
    let err = v["isError"].as_bool().unwrap_or(false);
    if err {
        (true, v["content"][0]["text"].clone())
    } else {
        (false, v["structuredContent"].clone())
    }
}

fn ok_v(r: Result<CallToolResult, ErrorData>) -> Value {
    let (e, v) = res(r);
    assert!(!e, "tool failed: {v}");
    v
}

fn err_text(r: Result<CallToolResult, ErrorData>) -> String {
    let (e, v) = res(r);
    assert!(e, "tool should have failed: {v}");
    v.as_str().unwrap().to_string()
}

fn map(v: Value) -> Map<String, Value> {
    v.as_object().unwrap().clone()
}

fn create(category: &str, fields: Value, confirm: bool) -> Parameters<CreateRecordReq> {
    Parameters(CreateRecordReq {
        category: category.into(),
        fields: map(fields),
        confirm_not_living: confirm,
    })
}

fn update(id: &str, fields: Value) -> Parameters<UpdateRecordReq> {
    Parameters(UpdateRecordReq {
        id: id.into(),
        fields: map(fields),
        confirm_not_living: false,
    })
}

fn delete(id: &str, confirm: bool) -> Parameters<DeleteRecordReq> {
    Parameters(DeleteRecordReq {
        id: id.into(),
        reason: Some("duplicate of another entry".into()),
        confirm,
    })
}

fn deed() -> Value {
    json!({"title": "Deed", "surname": "Kent", "given_names": "Jacob", "date": "3 May 1801", "year": 1801,
           "county": "Essex", "township": "caldwell", "details": "Jacob Kent to John Doe, 10 ac",
           "citation": "Essex deed book A p. 1", "url": "https://www.familysearch.org/ark:/61903/3:1:TEST"})
}

#[tokio::test]
async fn create_record_adds_a_listed_record_with_a_permanent_id() {
    let Some(t) = setup().await else { return };
    let before = t.count("SELECT count(*) FROM record").await;

    // Category validation: nothing is written for a bad request.
    let e = err_text(
        t.mcp
            .create_record(create("Probate", deed(), false), t.p())
            .await,
    );
    assert!(e.contains("Wills and probate estates"), "{e}");
    let e = err_text(
        t.mcp
            .create_record(create("Land", json!({"title": "Deed"}), false), t.p())
            .await,
    );
    assert!(e.contains("surname"), "{e}");
    let e = err_text(
        t.mcp
            .create_record(
                create(
                    "Land",
                    json!({"title": "Deed", "surname": "Kent", "year": 1801, "colour": "red"}),
                    false,
                ),
                t.p(),
            )
            .await,
    );
    assert!(e.contains("colour"), "{e}");
    assert_eq!(t.count("SELECT count(*) FROM record").await, before);

    // No living people without a confirmation.
    let modern = json!({"title": "Census", "surname": "Kent", "date": "1950", "year": 1950});
    let e = err_text(
        t.mcp
            .create_record(create("Census", modern.clone(), false), t.p())
            .await,
    );
    assert!(e.contains("confirm_not_living"), "{e}");
    ok_v(
        t.mcp
            .create_record(create("Census", modern, true), t.p())
            .await,
    );

    let v = ok_v(
        t.mcp
            .create_record(create("Wills and probate estates", deed(), false), t.p())
            .await,
    );
    let c = &v["created"];
    let id = c["id"].as_str().unwrap();
    assert_eq!(c["page_id"], id, "a new record's page id is its UUID");
    assert_eq!(c["category"], "Wills and probate estates");
    assert_eq!(c["fields"]["subcategory"], "Wills and estates");
    let r = t.record(id).await;
    assert!(r.listed);
    assert_eq!(r.type_label, "Court");
    assert_eq!(r.marker_keys, vec!["t:caldwell"]);
    assert_eq!(r.place, "Caldwell");
    assert_eq!(r.year, Some(1801));
    assert!(r.details.contains("Jacob Kent to John Doe") && r.details.ends_with(" image"));

    // On the page: the entry ends TLR and its id ends RID.T.
    let page = t.page().await;
    let tlr = page["TLR"].as_array().unwrap();
    assert_eq!(tlr.len(), 520);
    assert_eq!(tlr.last().unwrap(), r.entry.as_ref().unwrap());
    assert_eq!(page["RID"]["T"].as_array().unwrap().last().unwrap(), id);

    // Searchable, and in the audit log with who and after.
    let s = ok_v(
        t.mcp
            .search_records(Parameters(
                serde_json::from_value(json!({"query": "john doe"})).unwrap(),
            ))
            .await,
    );
    assert_eq!(s["total"], 1);
    let a = t.audit(id).await;
    assert_eq!(
        (a[0].action.as_str(), a[0].entity.as_str()),
        ("create", "record")
    );
    assert_eq!(a[0].email.as_deref(), Some("admin@example.com"));
    assert!(a[0].before.is_none() && a[0].after.as_ref().unwrap()["fields"]["title"] == "Deed");
    t.done().await;
}

#[tokio::test]
async fn update_record_keeps_ids_and_research() {
    let Some(t) = setup().await else { return };
    let r = t.seeded("TLR").await;
    let (uuid, page_id) = (r.id, r.legacy_hash.clone());
    let index = |page: &std::collections::HashMap<String, Value>| {
        page["RID"]["T"]
            .as_array()
            .unwrap()
            .iter()
            .position(|x| x == &json!(page_id))
    };
    let at = index(&t.page().await).expect("on the page");

    // Research on the record before the edit.
    ok_v(t.mcp.assign_records(Parameters(serde_json::from_value(json!({
        "new_profile_name": "Jacob Kent",
        "records": [{"record_id": page_id, "confidence": "Probable", "explanation": "Same name and place."}]
    })).unwrap()), t.p()).await);

    // Invalid changes are refused as a whole: nothing changes.
    let e = err_text(
        t.mcp
            .update_record(
                update(&page_id, json!({"details": "new text", "year": "1790"})),
                t.p(),
            )
            .await,
    );
    assert!(e.contains("year"), "{e}");
    let e = err_text(
        t.mcp
            .update_record(
                update(&page_id, json!({"url": "javascript:alert(1)"})),
                t.p(),
            )
            .await,
    );
    assert!(e.contains("url"), "{e}");
    assert_eq!(t.record(&page_id).await.entry, r.entry);

    let v = ok_v(
        t.mcp
            .update_record(
                update(
                    &page_id,
                    json!({"details": "Corrected from the original image."}),
                ),
                t.p(),
            )
            .await,
    );
    assert_eq!(
        v["updated"]["fields"]["details"],
        "Corrected from the original image."
    );

    // The ids are the same, by UUID and by page id, and the page puts it in the same place.
    let after = t.record(&uuid.to_string()).await;
    assert_eq!(after.legacy_hash, page_id);
    assert_eq!(t.record(&page_id).await.id, uuid);
    assert!(
        t.shown(&page_id)
            .await
            .contains("Corrected from the original image.")
    );
    assert_ne!(after.entry, r.entry);
    let page = t.page().await;
    assert_eq!(index(&page), Some(at));
    assert_eq!(&page["TLR"][at], after.entry.as_ref().unwrap());
    // The old rule would have given the changed entry a new id; the stored one is kept.
    let mut sets = vec![("TLR".to_string(), json!([after.entry.clone().unwrap()]))];
    for n in ["D", "RATS", "UNPLACED", "UNPLACED_M"] {
        sets.push((n.into(), json!([])));
    }
    sets.push(("R".into(), json!([])));
    assert_ne!(recs::split_seed(&mut sets).unwrap()[0].page_id, page_id);

    // Research still points at it, by UUID and by page id.
    let research = oft_db::research(&mut t.pool.acquire().await.unwrap())
        .await
        .unwrap();
    let a = &research.profiles[0].assignments[0];
    assert_eq!(
        (a.record_id, a.legacy_hash.as_str()),
        (uuid, page_id.as_str())
    );
    assert_eq!(
        research.to_page()["profiles"][0]["assignedRecords"][0]["recordId"],
        json!(page_id)
    );

    // The audit log has before and after.
    let log = t.audit(&uuid.to_string()).await;
    let u = log.iter().find(|l| l.entity == "record").unwrap();
    assert_eq!(u.action, "update");
    assert_eq!(
        u.before.as_ref().unwrap()["fields"],
        recs::entry_fields("TLR", r.entry.as_ref().unwrap())
    );
    assert_eq!(
        u.after.as_ref().unwrap()["fields"]["details"],
        "Corrected from the original image."
    );

    // Every list can be edited, and keeps its ids.
    for (list, change) in [
        (
            "D",
            json!({"citation": "Essex deed X 1 (corrected)", "acres": "12",
                   "url": "https://www.familysearch.org/ark:/61903/3:1:TEST?i=1"}),
        ),
        (
            "RATS",
            json!({"entry": "<b>97 ac</b> (corrected)", "year_to": 1786}),
        ),
        (
            "UNPLACED",
            json!({"text": "1866: corrected entry, Book V12 p. 267."}),
        ),
        (
            "UNPLACED_M",
            json!({"text": "Mortgages without description: corrected."}),
        ),
        ("R", json!({"text": "<b>1721</b>: Thomas Kent, corrected."})),
    ] {
        let r = t.seeded(list).await;
        ok_v(
            t.mcp
                .update_record(update(&r.id.to_string(), change), t.p())
                .await,
        );
        let a = t.record(&r.id.to_string()).await;
        assert_eq!(
            (a.id, &a.legacy_hash, a.position),
            (r.id, &r.legacy_hash, r.position),
            "{list}"
        );
        assert_ne!(a.entry, r.entry, "{list}");
    }
    // Fields of another list are refused.
    let d = t.seeded("D").await;
    let e = err_text(
        t.mcp
            .update_record(update(&d.legacy_hash, json!({"surname": "Kint"})), t.p())
            .await,
    );
    assert!(e.contains("place_key"), "{e}");
    // A deed's link must be http(s), and shows as "image" in the list.
    let e = err_text(
        t.mcp
            .update_record(
                update(&d.legacy_hash, json!({"url": "javascript:x"})),
                t.p(),
            )
            .await,
    );
    assert!(e.contains("url"), "{e}");
    ok_v(
        t.mcp
            .update_record(
                update(&d.legacy_hash, json!({"url": "https://example.org/deed"})),
                t.p(),
            )
            .await,
    );
    let a = t.record(&d.id.to_string()).await;
    assert_eq!(a.entry.as_ref().unwrap()[5], "https://example.org/deed");
    assert!(a.details.ends_with(" image"), "{}", a.details);
    // A tax list's link works the same way (an optional field after the citation); clearing it keeps the entry.
    let rt = t.seeded("RATS").await;
    let e = err_text(
        t.mcp
            .update_record(
                update(&rt.legacy_hash, json!({"url": "javascript:x"})),
                t.p(),
            )
            .await,
    );
    assert!(e.contains("url"), "{e}");
    ok_v(
        t.mcp
            .update_record(
                update(
                    &rt.legacy_hash,
                    json!({"url": "https://example.org/ratable"}),
                ),
                t.p(),
            )
            .await,
    );
    let a = t.record(&rt.id.to_string()).await;
    let ent = a.entry.as_ref().unwrap();
    assert_eq!(
        (ent[6].clone(), ent[7].clone()),
        (json!(""), json!("https://example.org/ratable"))
    );
    assert_eq!(a.id, rt.id);
    ok_v(
        t.mcp
            .update_record(update(&rt.legacy_hash, json!({"url": ""})), t.p())
            .await,
    );
    assert_eq!(t.record(&rt.id.to_string()).await.entry, rt.entry);
    // A category change moves a TLR record to another type; the id stays.
    ok_v(
        t.mcp
            .update_record(update(&page_id, json!({"category": "Military"})), t.p())
            .await,
    );
    let m = t.record(&page_id).await;
    assert_eq!((m.type_label.as_str(), m.id), ("Military", uuid));
    t.done().await;
}

#[tokio::test]
async fn tax_list_citation_is_added_beside_the_entry() {
    let Some(t) = setup().await else { return };
    let r = t.seeded("RATS").await;
    let id = r.id.to_string();
    let six = r.entry.clone().unwrap().as_array().unwrap().clone();
    assert_eq!(six.len(), 6);

    let cite = "Tax Lists Index, Vol. 2, p. 901, index entry \"KENT, X\". Index only.";
    ok_v(
        t.mcp
            .update_record(update(&id, json!({"citation": cite})), t.p())
            .await,
    );
    let m = t.record(&id).await;
    let e = m.entry.clone().unwrap();
    let a = e.as_array().unwrap();
    assert_eq!((a.len(), &a[..6], &a[6]), (7, &six[..], &json!(cite)));
    assert_eq!((m.id, m.legacy_hash.clone()), (r.id, r.legacy_hash.clone()));
    assert!(t.page().await["RATS"].as_array().unwrap().contains(&e));

    ok_v(
        t.mcp
            .update_record(update(&id, json!({"citation": ""})), t.p())
            .await,
    );
    assert_eq!(
        t.record(&id).await.entry,
        r.entry,
        "cleared: six fields again"
    );
    t.done().await;
}

#[tokio::test]
async fn delete_record_is_a_soft_delete() {
    let Some(t) = setup().await else { return };
    let r = t.seeded("RATS").await;
    let id = r.id.to_string();

    let e = err_text(t.mcp.delete_record(delete(&id, false), t.p()).await);
    assert!(e.contains("confirm: true"), "{e}");
    assert_eq!(t.record(&id).await.status, "active");

    // A record with research on it is kept until the research is moved.
    let held = t.seeded("D").await;
    ok_v(t.mcp.assign_records(Parameters(serde_json::from_value(json!({
        "new_profile_name": "Moses Kent",
        "records": [{"record_id": held.id.to_string(), "confidence": "Proven", "explanation": "Named as grantor."}]
    })).unwrap()), t.p()).await);
    let e = err_text(
        t.mcp
            .delete_record(delete(&held.id.to_string(), true), t.p())
            .await,
    );
    assert!(e.contains("Moses Kent"), "{e}");

    let rats = t.page().await["RATS"].as_array().unwrap().len();
    ok_v(t.mcp.delete_record(delete(&id, true), t.p()).await);
    let gone = t.record(&id).await;
    assert_eq!(gone.status, "removed");
    assert_eq!(
        (gone.legacy_hash, gone.entry),
        (r.legacy_hash.clone(), r.entry.clone()),
        "kept, not deleted"
    );
    let page = t.page().await;
    assert_eq!(page["RATS"].as_array().unwrap().len(), rats - 1);
    assert!(
        !page["RID"]["A"]
            .as_array()
            .unwrap()
            .contains(&json!(r.legacy_hash))
    );
    let s = ok_v(
        t.mcp
            .search_records(Parameters(
                serde_json::from_value(json!({"query": r.citation})).unwrap(),
            ))
            .await,
    );
    assert!(
        s["records"]
            .as_array()
            .unwrap()
            .iter()
            .all(|x| x["id"] != json!(r.id))
    );

    // Removed records cannot be removed again, edited, or given research.
    err_text(t.mcp.delete_record(delete(&id, true), t.p()).await);
    err_text(
        t.mcp
            .update_record(update(&id, json!({"note": "x"})), t.p())
            .await,
    );
    let e = err_text(t.mcp.assign_records(Parameters(serde_json::from_value(json!({
        "new_profile_name": "X", "records": [{"record_id": id, "confidence": "Probable", "explanation": "x"}]
    })).unwrap()), t.p()).await);
    assert!(e.contains("removed"), "{e}");

    let a = t.audit(&id).await;
    assert_eq!(a[0].action, "delete");
    assert_eq!(
        a[0].after.as_ref().unwrap()["reason"],
        "duplicate of another entry"
    );
    assert_eq!(
        a[0].before.as_ref().unwrap()["page_id"],
        json!(r.legacy_hash)
    );
    t.done().await;
}

#[tokio::test]
async fn update_township_history_by_key() {
    let Some(t) = setup().await else { return };
    let keys = |v: &Value| v.as_object().unwrap().keys().cloned().collect::<Vec<_>>();
    let before = t.page().await["OLDTW"].clone();
    let tw = |key: &str, history: Option<&str>, sources: Option<Value>| {
        Parameters(TownshipReq {
            key: key.into(),
            history: history.map(str::to_string),
            sources: sources.map(|s| serde_json::from_value(s).unwrap()),
        })
    };

    err_text(
        t.mcp
            .update_township_history(tw("atlantis", Some("x"), None), t.p())
            .await,
    );
    err_text(
        t.mcp
            .update_township_history(tw("saddle", None, None), t.p())
            .await,
    );
    let e = err_text(
        t.mcp
            .update_township_history(tw("saddle", Some("<script>x</script>"), None), t.p())
            .await,
    );
    assert!(e.contains("<b>"), "{e}");
    let e = err_text(
        t.mcp
            .update_township_history(
                tw(
                    "franklin",
                    None,
                    Some(json!([{"label": "X", "url": "javascript:x"}])),
                ),
                t.p(),
            )
            .await,
    );
    assert!(e.contains("http"), "{e}");
    assert_eq!(t.page().await["OLDTW"], before);

    let text = "Saddle River Twp. was created 20 Mar 1716 for Bergen Co. (corrected).";
    ok_v(
        t.mcp
            .update_township_history(tw("saddle", Some(text), None), t.p())
            .await,
    );
    let src =
        json!([{"label": "Newton", "url": "https://en.wikipedia.org/wiki/Newton,_New_Jersey"}]);
    ok_v(
        t.mcp
            .update_township_history(tw("newtown", None, Some(src)), t.p())
            .await,
    );

    let after = t.page().await["OLDTW"].clone();
    assert_eq!(keys(&after), keys(&before), "townships keep their order");
    assert_eq!(after["saddle"]["h"], text);
    assert_eq!(after["saddle"]["s"], before["saddle"]["s"]);
    assert_eq!(
        after["newtown"]["s"],
        json!([["Newton", "https://en.wikipedia.org/wiki/Newton,_New_Jersey"]])
    );
    assert_eq!(after["newtown"]["h"], before["newtown"]["h"]);
    assert_eq!(after["franklin"], before["franklin"]);

    let a = t.audit("saddle").await;
    assert_eq!(
        (a[0].action.as_str(), a[0].entity.as_str()),
        ("update", "township_history")
    );
    assert_eq!(a[0].before.as_ref().unwrap(), &before["saddle"]);
    assert_eq!(a[0].after.as_ref().unwrap()["h"], text);
    t.done().await;
}

#[tokio::test]
async fn backup_and_restore_cover_records_and_histories() {
    let Some(t) = setup().await else { return };
    let mut c = t.pool.acquire().await.unwrap();
    let backup = crate::ops::backup(&mut c, "manual", Some(t.user.id))
        .await
        .unwrap();
    drop(c);
    let page0 = t.page().await;

    let edited = t.seeded("TLR").await;
    ok_v(
        t.mcp
            .update_record(
                update(
                    &edited.legacy_hash,
                    json!({"details": "edited after the backup"}),
                ),
                t.p(),
            )
            .await,
    );
    let removed = t.seeded("D").await;
    ok_v(
        t.mcp
            .delete_record(delete(&removed.legacy_hash, true), t.p())
            .await,
    );
    let made = ok_v(
        t.mcp
            .create_record(create("Census", deed(), false), t.p())
            .await,
    )["created"]["id"]
        .as_str()
        .unwrap()
        .to_string();
    ok_v(
        t.mcp
            .update_township_history(
                Parameters(TownshipReq {
                    key: "saddle".into(),
                    history: Some("edited".into()),
                    sources: None,
                }),
                t.p(),
            )
            .await,
    );

    ok_v(
        t.mcp
            .restore_backup(
                Parameters(RestoreReq {
                    id: backup.to_string(),
                    confirm: true,
                }),
                t.p(),
            )
            .await,
    );

    // Everything is as it was, with the same ids; the record made since is removed, not deleted.
    let page1 = t.page().await;
    for n in [
        "TLR",
        "D",
        "RATS",
        "UNPLACED",
        "UNPLACED_M",
        "R",
        "RID",
        "OLDTW",
    ] {
        assert_eq!(page1[n], page0[n], "{n} restored");
    }
    assert_eq!(t.record(&edited.legacy_hash).await.entry, edited.entry);
    assert_eq!(t.record(&edited.legacy_hash).await.id, edited.id);
    assert_eq!(t.record(&removed.legacy_hash).await.status, "active");
    assert_eq!(t.record(&made).await.status, "removed");

    // Restore is itself undone by the pre_restore backup.
    let pre = oft_db::backups(&mut t.pool.acquire().await.unwrap(), 10)
        .await
        .unwrap()
        .into_iter()
        .find(|b| b.kind == "pre_restore")
        .unwrap();
    assert!(pre.counts["records"].as_i64().unwrap() > 900);
    ok_v(
        t.mcp
            .restore_backup(
                Parameters(RestoreReq {
                    id: pre.id.to_string(),
                    confirm: true,
                }),
                t.p(),
            )
            .await,
    );
    assert!(
        t.shown(&edited.legacy_hash)
            .await
            .contains("edited after the backup")
    );
    assert_eq!(t.record(&made).await.status, "active");
    assert_eq!(t.record(&removed.legacy_hash).await.status, "removed");
    assert_eq!(t.page().await["OLDTW"]["saddle"]["h"], "edited");
    t.done().await;
}

#[tokio::test]
async fn seed_import_is_refused_after_edits_unless_forced() {
    let Some(t) = setup().await else { return };
    let r = t.seeded("TLR").await;
    ok_v(
        t.mcp
            .update_record(update(&r.legacy_hash, json!({"details": "edited"})), t.p())
            .await,
    );
    let root = concat!(env!("CARGO_MANIFEST_DIR"), "/../../seed/");
    let seed = || {
        crate::read_seed(
            &format!("{root}datasets.json").into(),
            &format!("{root}records.json").into(),
        )
        .unwrap()
    };
    let (sets, rows) = seed();
    let e = crate::ops::import_seed(&t.pool, sets, rows, false)
        .await
        .unwrap_err();
    assert!(e.to_string().contains("--force"), "{e}");
    assert!(t.shown(&r.legacy_hash).await.contains("edited"));
    let (sets, rows) = seed();
    crate::ops::import_seed(&t.pool, sets, rows, true)
        .await
        .unwrap();
    assert_eq!(t.record(&r.legacy_hash).await.entry, r.entry);
    t.done().await;
}

/// Plan C (Michelle, 10 Dec 2026): `lettered_place` is set through update_record alone. Only the 15th
/// field changes; the id, position, other fields and the number of records on the page stay the same,
/// and clearing it restores the original entry.
#[tokio::test]
async fn update_record_sets_and_clears_lettered_place() {
    let Some(t) = setup().await else { return };
    let r = t.seeded("TLR").await;
    let page_id = r.legacy_hash.clone();
    let before = t.page().await;
    let n = before["TLR"].as_array().unwrap().len();
    let at = before["RID"]["T"]
        .as_array()
        .unwrap()
        .iter()
        .position(|x| x == &json!(page_id))
        .unwrap();

    let e = err_text(
        t.mcp
            .update_record(update(&page_id, json!({"lettered_place": "Z"})), t.p())
            .await,
    );
    assert!(e.contains("lettered_place"), "{e}");

    ok_v(
        t.mcp
            .update_record(update(&page_id, json!({"lettered_place": "A"})), t.p())
            .await,
    );
    let after = t.record(&page_id).await;
    let a = after.entry.as_ref().unwrap().as_array().unwrap().clone();
    let o = r.entry.as_ref().unwrap().as_array().unwrap().clone();
    assert_eq!(a.len(), 15);
    assert_eq!(&a[..14], &o[..]);
    assert_eq!(a[14], json!("A"));
    let page = t.page().await;
    assert_eq!(page["TLR"].as_array().unwrap().len(), n);
    assert_eq!(page["RID"]["T"][at], json!(page_id));
    assert_eq!(page["TLR"][at][14], json!("A"));

    ok_v(
        t.mcp
            .update_record(update(&page_id, json!({"lettered_place": ""})), t.p())
            .await,
    );
    assert_eq!(t.record(&page_id).await.entry, r.entry);
    t.done().await;
}

// ---------- approval queue ----------

fn client_parts(user: &oft_db::User) -> Parts {
    let mut p = parts(user);
    p.extensions.insert(crate::auth::AuthClient {
        id: "test-client".into(),
        name: "Claude Code".into(),
    });
    p
}

/// Queues a call as a connector session would.
async fn propose(t: &T, tool: &str, args: Value) -> Value {
    ok_v(t.mcp.propose(tool, map(args), &client_parts(&t.user)).await)
}

#[test]
fn every_tool_is_classified_and_reads_are_read_only() {
    let tools = Mcp::tool_router().list_all();
    let writes = [
        "create_record",
        "update_record",
        "delete_record",
        "update_township_history",
        "save_profile",
        "delete_profile",
        "assign_records",
        "unassign_records",
        "reassign_records",
        "save_family_group",
        "delete_family_group",
        "set_visibility",
        "import_research",
        "restore_backup",
        "add_name_rows",
        "load_name_rows",
        "update_name_row",
        "remove_name_rows",
    ];
    for t in &tools {
        let name: &str = &t.name;
        let read = gate::READ_TOOLS.contains(&name);
        // A tool must be a known read tool or a known write tool: adding one forces a decision here.
        assert!(
            read || writes.contains(&name),
            "tool {name} is not classified"
        );
        if read && name != "export_research" {
            let ro = t.annotations.as_ref().and_then(|a| a.read_only_hint);
            assert_eq!(
                ro,
                Some(true),
                "read tool {name} must be annotated read-only"
            );
        }
    }
    for w in writes {
        assert!(tools.iter().any(|t| t.name == w), "{w} missing");
        assert!(!gate::READ_TOOLS.contains(&w));
        assert!(!gate::is_read(w, &Map::new()) || w == "import_research");
    }
    // An import is a read only as a dry run (the default); anything else is queued.
    assert!(gate::is_read("import_research", &Map::new()));
    assert!(gate::is_read(
        "import_research",
        &map(json!({"dry_run": true}))
    ));
    assert!(!gate::is_read(
        "import_research",
        &map(json!({"dry_run": false}))
    ));
    assert!(!gate::is_read(
        "import_research",
        &map(json!({"dry_run": "false"}))
    ));
    assert!(!gate::is_read("some_future_tool", &Map::new()));
    // Write tools advertise the batch fields.
    for t in Mcp::gated_tools() {
        let has = t.input_schema["properties"].get("batch").is_some();
        assert_eq!(has, !gate::READ_TOOLS.contains(&&*t.name), "{}", t.name);
    }
}

#[tokio::test]
async fn write_tools_queue_and_change_nothing() {
    let Some(t) = setup().await else { return };
    let rec = t.seeded("TLR").await;
    let id = rec.id.to_string();
    let before_entry = rec.entry.clone();
    let audit0 = t.count("SELECT count(*) FROM audit_log").await;
    let records0 = t.count("SELECT count(*) FROM record").await;
    let hist: Value = oft_db::dataset(&mut t.pool.acquire().await.unwrap(), "OLDTW")
        .await
        .unwrap()
        .unwrap();
    let key = hist.as_object().unwrap().keys().next().unwrap().clone();

    let calls = [
        (
            "update_record",
            json!({"id": id, "fields": {"details": "Changed by a proposal."}, "batch": "T", "session_label": "s"}),
        ),
        (
            "create_record",
            json!({"category": "Wills and probate estates", "fields": {"title": "Will", "surname": "Kent", "date": "3 May 1801", "year": 1801, "county": "Essex"}}),
        ),
        ("delete_record", json!({"id": id, "confirm": true})),
        (
            "update_township_history",
            json!({"key": key, "history": "Proposed history."}),
        ),
        ("save_profile", json!({"full_name": "Queued Person"})),
        (
            "assign_records",
            json!({"new_profile_name": "Queued Person", "records": [{"record_id": id, "confidence": "Probable", "explanation": "Test."}]}),
        ),
        (
            "import_research",
            json!({"data": {"version": 2, "profiles": [], "family_groups": []}, "dry_run": false}),
        ),
    ];
    for (tool, args) in calls {
        let out = propose(&t, tool, args).await;
        assert_eq!(out["applied"], false, "{tool}");
        assert_eq!(out["status"], "pending", "{tool}");
    }
    // Nothing live changed: same records, same entry, no profile, and only 'propose' rows in the audit log.
    assert_eq!(t.record(&id).await.entry, before_entry);
    assert_eq!(t.count("SELECT count(*) FROM record").await, records0);
    assert_eq!(t.count("SELECT count(*) FROM profile").await, 0);
    assert_eq!(
        t.count("SELECT count(*) FROM audit_log WHERE action <> 'propose'")
            .await,
        audit0
    );
    assert_eq!(
        t.count("SELECT count(*) FROM audit_log WHERE action = 'propose'")
            .await,
        7
    );
    assert_eq!(
        t.count("SELECT count(*) FROM change_proposal WHERE status='pending'")
            .await,
        7
    );
    // The same title, session and client share a batch.
    assert_eq!(
        t.count("SELECT count(*) FROM change_batch WHERE title='T'")
            .await,
        1
    );
    // The proposal records the connected app.
    assert_eq!(
        t.count(
            "SELECT count(*) FROM audit_log WHERE action='propose' AND client_name='Claude Code'"
        )
        .await,
        7
    );
    // A bad proposal is refused at once and stores nothing.
    let (e, _) = res(t
        .mcp
        .propose(
            "update_record",
            map(json!({"id": id, "fields": {"nope": 1}})),
            &client_parts(&t.user),
        )
        .await);
    assert!(e);
    assert_eq!(t.count("SELECT count(*) FROM change_proposal").await, 7);
    t.done().await;
}

#[tokio::test]
async fn approval_applies_after_backup_and_tags_the_audit_log() {
    let Some(t) = setup().await else { return };
    let rec = t.seeded("TLR").await;
    let id = rec.id.to_string();
    let p = propose(
        &t,
        "update_record",
        json!({"id": id, "fields": {"details": "Approved wording."}, "batch": "A"}),
    )
    .await;
    let pid = p["proposal_id"].as_i64().unwrap();
    assert!(!t.shown(&id).await.contains("Approved wording."));
    let backups0 = t
        .count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
        .await;

    let out = gate::run_approval(&t.mcp.st, &t.user, &[pid])
        .await
        .unwrap();
    assert_eq!(out[0].status, "applied", "{:?}", out[0]);
    assert!(t.shown(&id).await.contains("Approved wording."));
    assert_eq!(
        t.count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
            .await,
        backups0 + 1
    );
    // The record's audit row names the proposal and the connected client; the result keeps before and after.
    let tagged = t
        .count(&format!(
            "SELECT count(*) FROM audit_log WHERE entity='record' AND entity_id='{id}' AND proposal_id={pid} AND client_name='Claude Code'"
        ))
        .await;
    assert_eq!(tagged, 1);
    let prop = oft_db::queue::proposal(&mut t.pool.acquire().await.unwrap(), pid)
        .await
        .unwrap()
        .unwrap();
    assert_eq!(prop.status, "applied");
    assert!(prop.backup_id.is_some());
    let a = &prop.result.unwrap()["audit"][0];
    assert!(a["before"]["fields"]["details"] != a["after"]["fields"]["details"]);
    assert_eq!(a["after"]["fields"]["details"], "Approved wording.");
    // Approving again does nothing.
    let again = gate::run_approval(&t.mcp.st, &t.user, &[pid])
        .await
        .unwrap();
    assert_eq!(again[0].status, "applied");
    assert!(again[0].note.contains("Not pending"));
    t.done().await;
}

#[tokio::test]
async fn a_record_changed_since_the_proposal_is_skipped_as_stale() {
    let Some(t) = setup().await else { return };
    let rec = t.seeded("TLR").await;
    let id = rec.id.to_string();
    let p1 = propose(
        &t,
        "update_record",
        json!({"id": id, "fields": {"details": "First proposal."}}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    // Someone changes the record directly after the proposal was prepared.
    ok_v(
        t.mcp
            .update_record(update(&id, json!({"details": "Edited meanwhile."})), t.p())
            .await,
    );
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p1]).await.unwrap();
    assert_eq!(out[0].status, "stale");
    assert!(t.shown(&id).await.contains("Edited meanwhile."));
    assert!(!t.shown(&id).await.contains("First proposal."));
    let prop = oft_db::queue::proposal(&mut t.pool.acquire().await.unwrap(), p1)
        .await
        .unwrap()
        .unwrap();
    assert_eq!(prop.status, "stale");
    t.done().await;
}

#[tokio::test]
async fn a_batch_applies_together_and_rejection_applies_nothing() {
    let Some(t) = setup().await else { return };
    let rec = t.seeded("TLR").await;
    let id = rec.id.to_string();
    // Two proposals on the same record in one batch: both apply in one run; the second is not stale because of the first.
    let a = propose(
        &t,
        "update_record",
        json!({"id": id, "fields": {"details": "One."}, "batch": "B"}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    let b = propose(
        &t,
        "update_record",
        json!({"id": id, "fields": {"citation": "Two citation."}, "batch": "B"}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    let c = propose(
        &t,
        "save_profile",
        json!({"full_name": "Never Applied", "batch": "C"}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    let out = gate::run_approval(&t.mcp.st, &t.user, &[a, b])
        .await
        .unwrap();
    assert!(out.iter().all(|o| o.status == "applied"), "{out:?}");
    let shown = t.shown(&id).await;
    assert!(shown.contains("One.") && shown.contains("Two citation."));
    let out = gate::run_rejection(&t.mcp.st, &t.user, &[c]).await.unwrap();
    assert_eq!(out[0].status, "rejected");
    assert_eq!(t.count("SELECT count(*) FROM profile").await, 0);
    // A rejected proposal cannot be approved later.
    let out = gate::run_approval(&t.mcp.st, &t.user, &[c]).await.unwrap();
    assert_eq!(out[0].status, "rejected");
    assert_eq!(t.count("SELECT count(*) FROM profile").await, 0);
    t.done().await;
}

#[tokio::test]
async fn an_approved_removal_forces_confirm_and_keeps_the_record_text() {
    let Some(t) = setup().await else { return };
    let rec = t.seeded("TLR").await;
    let id = rec.id.to_string();
    // The proposer never passed confirm; the approver's confirmation step is the confirmation.
    let p = propose(&t, "delete_record", json!({"id": id})).await["proposal_id"]
        .as_i64()
        .unwrap();
    assert_eq!(t.record(&id).await.status, "active");
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p]).await.unwrap();
    assert_eq!(out[0].status, "applied", "{:?}", out[0]);
    assert_eq!(t.record(&id).await.status, "removed");
    t.done().await;
}

#[tokio::test]
async fn a_failure_mid_batch_applies_nothing() {
    let Some(t) = setup().await else { return };
    let rows: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM record WHERE source_list='TLR' AND listed AND status='active' ORDER BY position LIMIT 3",
    )
    .fetch_all(&t.pool)
    .await
    .unwrap();
    let ids: Vec<String> = rows.iter().map(|r| r.to_string()).collect();
    let mut before = vec![];
    for id in &ids {
        before.push(t.record(id).await.entry);
    }
    let audit0 = t
        .count("SELECT count(*) FROM audit_log WHERE entity='record'")
        .await;
    // One batch of three: a good change, a change the database refuses half-way (after the record row is
    // written, when its audit row is written), then another good change.
    let mut p = vec![];
    for (id, d) in ids.iter().zip(["Batch one.", "FAILNOW", "Batch three."]) {
        p.push(
            propose(
                &t,
                "update_record",
                json!({"id": id, "fields": {"details": d}, "batch": "F"}),
            )
            .await["proposal_id"]
                .as_i64()
                .unwrap(),
        );
    }
    sqlx::raw_sql(
        "CREATE FUNCTION fail_now() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN \
           IF NEW.after::text LIKE '%FAILNOW%' THEN RAISE EXCEPTION 'simulated failure'; END IF; RETURN NEW; END $$; \
         CREATE TRIGGER fail_now BEFORE INSERT ON audit_log FOR EACH ROW EXECUTE FUNCTION fail_now();",
    )
    .execute(&t.pool)
    .await
    .unwrap();
    let out = gate::run_approval(&t.mcp.st, &t.user, &p).await.unwrap();
    let st: Vec<_> = out.iter().map(|o| (o.id, o.status.as_str())).collect();
    assert_eq!(
        st,
        vec![
            (p[0], "not_applied"),
            (p[1], "failed"),
            (p[2], "not_applied")
        ]
    );
    // Nothing in the batch was applied: every record is exactly as before, no record audit row was added.
    for (id, b) in ids.iter().zip(&before) {
        assert_eq!(&t.record(id).await.entry, b);
    }
    assert_eq!(
        t.count("SELECT count(*) FROM audit_log WHERE entity='record'")
            .await,
        audit0
    );
    // The failed one is marked failed; the others are still pending, untouched.
    let pending = t
        .count(&format!(
            "SELECT count(*) FROM change_proposal WHERE status='pending' AND id IN ({},{})",
            p[0], p[2]
        ))
        .await;
    assert_eq!(pending, 2);
    // The backup taken before the attempt is kept.
    assert!(
        t.count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
            .await
            >= 1
    );
    t.done().await;
}

#[tokio::test]
async fn a_stale_change_mid_batch_applies_nothing() {
    let Some(t) = setup().await else { return };
    let rows: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM record WHERE source_list='TLR' AND listed AND status='active' ORDER BY position LIMIT 2",
    )
    .fetch_all(&t.pool)
    .await
    .unwrap();
    let (a, b) = (rows[0].to_string(), rows[1].to_string());
    let a0 = t.record(&a).await.entry;
    let p1 = propose(
        &t,
        "update_record",
        json!({"id": a, "fields": {"details": "Stale batch one."}, "batch": "S"}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    let p2 = propose(
        &t,
        "update_record",
        json!({"id": b, "fields": {"details": "Stale batch two."}, "batch": "S"}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    // The second record is changed (approved on its own) after the batch was proposed.
    let p3 = propose(
        &t,
        "update_record",
        json!({"id": b, "fields": {"details": "Changed in between."}}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    assert_eq!(
        gate::run_approval(&t.mcp.st, &t.user, &[p3]).await.unwrap()[0].status,
        "applied"
    );
    let b1 = t.record(&b).await.entry;
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p1, p2])
        .await
        .unwrap();
    let st: Vec<_> = out.iter().map(|o| (o.id, o.status.as_str())).collect();
    assert_eq!(st, vec![(p1, "not_applied"), (p2, "stale")]);
    assert_eq!(t.record(&a).await.entry, a0);
    assert_eq!(t.record(&b).await.entry, b1);
    t.done().await;
}

#[tokio::test]
async fn a_failure_at_the_moment_of_applying_leaves_everything_pending() {
    let Some(t) = setup().await else { return };
    let rows: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM record WHERE source_list='TLR' AND listed AND status='active' ORDER BY position LIMIT 2",
    )
    .fetch_all(&t.pool)
    .await
    .unwrap();
    let (a, b) = (rows[0].to_string(), rows[1].to_string());
    let (a0, b0) = (t.record(&a).await.entry, t.record(&b).await.entry);
    let audit0 = t.count("SELECT count(*) FROM audit_log").await;
    let p1 = propose(
        &t,
        "update_record",
        json!({"id": a, "fields": {"details": "INJECT-7f3 one."}, "batch": "M"}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    let p2 = propose(
        &t,
        "update_record",
        json!({"id": b, "fields": {"details": "INJECT-7f3 two."}, "batch": "M"}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    let audit1 = t.count("SELECT count(*) FROM audit_log").await;
    // Each step at which the server could stop: the change is made but the tool reports a failure; the change
    // is made but not yet marked applied; everything is done but not yet committed.
    for step in ["apply", "mark", "commit"] {
        *gate::FAIL_AT.lock().unwrap() = Some(("INJECT-7f3".into(), step));
        let r = gate::run_approval(&t.mcp.st, &t.user, &[p1, p2]).await;
        *gate::FAIL_AT.lock().unwrap() = None;
        eprintln!("{step}: {r:?}");
        assert_eq!(t.record(&a).await.entry, a0, "{step}: record a unchanged");
        assert_eq!(t.record(&b).await.entry, b0, "{step}: record b unchanged");
        let applied = t
            .count(&format!(
                "SELECT count(*) FROM change_proposal WHERE status='applied' AND id IN ({p1},{p2})"
            ))
            .await;
        assert_eq!(applied, 0, "{step}: nothing marked applied");
        if step == "apply" {
            // A tool failure is reported: that proposal is marked failed, the other stays pending.
            let out = r.unwrap();
            assert_eq!(out.iter().find(|o| o.id == p1).unwrap().status, "failed");
            assert_eq!(
                out.iter().find(|o| o.id == p2).unwrap().status,
                "not_applied"
            );
            sqlx::query(&format!(
                "UPDATE change_proposal SET status='pending', note='' WHERE id={p1}"
            ))
            .execute(&t.pool)
            .await
            .unwrap();
        } else {
            // A server or database failure: an error, nothing applied, both still pending.
            assert!(r.is_err(), "{step}");
        }
        let pending = t
            .count(&format!(
                "SELECT count(*) FROM change_proposal WHERE status='pending' AND id IN ({p1},{p2})"
            ))
            .await;
        assert_eq!(pending, 2, "{step}: both pending");
    }
    // No record change was written by any of the failed attempts (only queue history and backups).
    assert_eq!(
        t.count(&format!(
            "SELECT count(*) FROM audit_log WHERE id > {audit1} AND entity='record'"
        ))
        .await,
        0
    );
    assert!(audit1 > audit0);
    // Approved again with nothing in the way: both apply together.
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p1, p2])
        .await
        .unwrap();
    assert!(out.iter().all(|o| o.status == "applied"), "{out:?}");
    assert_ne!(t.record(&a).await.entry, a0);
    assert_ne!(t.record(&b).await.entry, b0);
    t.done().await;
}

#[tokio::test]
async fn name_rows_reach_the_page_only_for_active_records() {
    let Some(t) = setup().await else { return };
    // No rows: the page's data has no NAMEROWS, exactly as before.
    assert!(!t.page().await.contains_key("NAMEROWS"));
    let rec = t.seeded("TLR").await;
    sqlx::query("INSERT INTO name_row (record_id, position, row) VALUES ($1, 0, $2::json)")
        .bind(rec.id)
        .bind(r#"{"g":"Helmer","p":"former","t":"plantation of Helmer Kent deceased"}"#)
        .execute(&t.pool)
        .await
        .unwrap();
    let page = t.page().await;
    let rows = page["NAMEROWS"].as_array().unwrap();
    assert_eq!(rows.len(), 1);
    // the row carries its record's page id and its keys as written
    assert_eq!(rows[0]["r"], json!(rec.legacy_hash));
    assert_eq!(rows[0]["p"], json!("former"));
    // a row cannot outlive its record row, and a removed record's rows are left out of the page
    sqlx::query("UPDATE record SET status='removed' WHERE id=$1")
        .bind(rec.id)
        .execute(&t.pool)
        .await
        .unwrap();
    assert!(!t.page().await.contains_key("NAMEROWS"));
    let del = sqlx::query("DELETE FROM record WHERE id=$1")
        .bind(rec.id)
        .execute(&t.pool)
        .await;
    assert!(
        del.is_err(),
        "a record with name rows cannot be hard-deleted"
    );
    t.done().await;
}

#[tokio::test]
async fn name_rows_change_only_through_the_queue_and_restore_with_backups() {
    let Some(t) = setup().await else { return };
    let rec = t.seeded("TLR").await;
    let rid = rec.id.to_string();
    let words = {
        let e = rec.details.clone() + " " + &rec.citation;
        e.split_whitespace().take(3).collect::<Vec<_>>().join(" ")
    };
    // Queued, not applied: nothing is stored.
    let p = propose(
        &t,
        "add_name_rows",
        json!({"record_id": rid, "rows": [{"g":"Helmer","p":"former","t":words}], "batch": "Names"}),
    )
    .await;
    let pid = p["proposal_id"].as_i64().unwrap();
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 0);
    // Quoted words that are not in the record are refused when proposed.
    let e = err_text(
        t.mcp
            .propose(
                "add_name_rows",
                map(json!({"record_id": rid, "rows": [{"g":"Mary","p":"devisee","t":"words that are not there at all zzq"}]})),
                &client_parts(&t.user),
            )
            .await,
    );
    assert!(e.contains("not in the record"), "{e}");
    // Approved: the row exists, the audit row names the proposal, the page gets NAMEROWS, the record is unchanged.
    let out = gate::run_approval(&t.mcp.st, &t.user, &[pid])
        .await
        .unwrap();
    assert_eq!(out[0].status, "applied", "{:?}", out[0]);
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 1);
    assert_eq!(
        t.count(&format!("SELECT count(*) FROM audit_log WHERE entity='name_row' AND action='create' AND proposal_id={pid}")).await,
        1
    );
    assert_eq!(t.page().await["NAMEROWS"][0]["g"], json!("Helmer"));
    // Backup (taken now, one row), then change and remove through the queue.
    let b1 = {
        let mut c = t.pool.acquire().await.unwrap();
        crate::ops::backup(&mut c, "manual", None).await.unwrap()
    };
    let id: i64 = sqlx::query_scalar("SELECT id FROM name_row")
        .fetch_one(&t.pool)
        .await
        .unwrap();
    let p2 = propose(
        &t,
        "update_name_row",
        json!({"id": id, "row": {"g":"Helmer","p":"neighbour"}}),
    )
    .await;
    let p3 = propose(
        &t,
        "add_name_rows",
        json!({"record_id": rid, "rows": [{"g":"Anna","p":"allottee"}]}),
    )
    .await;
    let out = gate::run_approval(
        &t.mcp.st,
        &t.user,
        &[
            p2["proposal_id"].as_i64().unwrap(),
            p3["proposal_id"].as_i64().unwrap(),
        ],
    )
    .await
    .unwrap();
    assert!(out.iter().all(|o| o.status == "applied"), "{out:?}");
    assert_eq!(t.page().await["NAMEROWS"][0]["p"], json!("neighbour"));
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 2);
    // Stale: a row changed outside the proposal after it was prepared is not overwritten.
    let p4 = propose(&t, "remove_name_rows", json!({"ids": [id]})).await;
    let p5 = propose(
        &t,
        "update_name_row",
        json!({"id": id, "row": {"g":"Helmer","p":"witness"}}),
    )
    .await;
    gate::run_approval(&t.mcp.st, &t.user, &[p5["proposal_id"].as_i64().unwrap()])
        .await
        .unwrap();
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p4["proposal_id"].as_i64().unwrap()])
        .await
        .unwrap();
    assert_eq!(out[0].status, "stale", "{:?}", out[0]);
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 2);
    // Removing really removes (and only the rows named).
    let p6 = propose(&t, "remove_name_rows", json!({"ids": [id]})).await;
    gate::run_approval(&t.mcp.st, &t.user, &[p6["proposal_id"].as_i64().unwrap()])
        .await
        .unwrap();
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 1);
    // Restoring the backup that had one row (the first) puts that row back as it was, and drops the later one.
    crate::ops::restore(&t.pool, b1, None).await.unwrap();
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 1);
    let rows = t.page().await["NAMEROWS"].clone();
    assert_eq!(rows[0]["g"], json!("Helmer"));
    assert_eq!(rows[0]["p"], json!("former"));
    // A row added after a restore does not reuse an old id.
    let mut c = t.pool.acquire().await.unwrap();
    let new = oft_db::add_name_rows(&mut c, rec.id, &[json!({"g":"Jacob"})], None)
        .await
        .unwrap();
    assert!(new[0] > id);
    t.done().await;
}

#[tokio::test]
async fn the_first_load_is_one_proposal_that_applies_whole_or_not_at_all() {
    let Some(t) = setup().await else { return };
    let a = t.seeded("TLR").await;
    let b = t.seeded("D").await;
    let rows = json!([
        {"r": a.legacy_hash, "g": "Helmer"},
        {"r": a.legacy_hash, "g": "Anna", "p": "allottee"},
        {"r": b.id.to_string(), "g": "Isaac", "sn": {"st": "q", "s": "Kent", "k": "Demonstration", "b": "Example evidence"}},
        {"r": b.legacy_hash, "g": "Lemuel", "ss": {"k": "Find a Grave"}},
    ]);
    let p = propose(
        &t,
        "load_name_rows",
        json!({"rows": rows, "batch": "First load"}),
    )
    .await;
    let pid = p["proposal_id"].as_i64().unwrap();
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 0);
    // The approval page shows it as one readable line with the whole list inside.
    let prop = oft_db::queue::proposal(&mut t.pool.acquire().await.unwrap(), pid)
        .await
        .unwrap()
        .unwrap();
    let html = crate::admin::proposal_rows(&prop, false);
    assert!(html.contains("first load of name rows"), "{html}");
    assert!(html.contains("4 name rows for 2 records"), "{html}");
    assert!(html.contains("Isaac [Kent?]"), "{html}");
    assert!(html.contains("secondary source (Find a Grave)"), "{html}");
    // A bad row anywhere refuses the whole proposal; a missing record likewise.
    let e = err_text(
        t.mcp
            .propose(
                "load_name_rows",
                map(
                    json!({"rows": [{"r": a.legacy_hash, "g": "Helmer"}, {"r": "nope", "g": "X"}]}),
                ),
                &client_parts(&t.user),
            )
            .await,
    );
    assert!(e.contains("no record nope"), "{e}");
    let out = gate::run_approval(&t.mcp.st, &t.user, &[pid])
        .await
        .unwrap();
    assert_eq!(out[0].status, "applied", "{:?}", out[0]);
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 4);
    let page = t.page().await;
    assert_eq!(page["NAMEROWS"].as_array().unwrap().len(), 4);
    assert_eq!(page["NAMEROWS"][2]["sn"]["st"], json!("q"));
    // A record edited after the proposal was prepared makes it stale: nothing is loaded.
    let p2 = propose(
        &t,
        "load_name_rows",
        json!({"rows": [{"r": a.legacy_hash, "g": "Jacob"}]}),
    )
    .await;
    sqlx::query("INSERT INTO audit_log (action, entity, entity_id) VALUES ('update','record',$1)")
        .bind(a.id.to_string())
        .execute(&t.pool)
        .await
        .unwrap();
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p2["proposal_id"].as_i64().unwrap()])
        .await
        .unwrap();
    assert_eq!(out[0].status, "stale", "{:?}", out[0]);
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 4);
    t.done().await;
}

#[tokio::test]
async fn name_row_proposals_read_as_plain_lines_on_the_approval_page() {
    let Some(t) = setup().await else { return };
    let a = t.seeded("TLR").await;
    let b = t.seeded("D").await;
    let load = propose(
        &t,
        "load_name_rows",
        json!({"batch": "OFT 02: Name Index first load (example)", "rows": [
            {"r": a.legacy_hash, "g": "Helmer", "p": "former"},
            {"r": a.legacy_hash, "g": "Agnes", "p": "lotholder", "b": "o", "c": {"k": "documented in other records", "c": "Morris Deeds O 187 (12 May 1807)"}},
            {"r": b.legacy_hash, "g": "Isaac", "sn": {"st": "q", "s": "Kent", "k": "Example", "b": "Example evidence"}},
            {"r": b.legacy_hash, "g": "Hannah", "sn": {"st": "w", "s": "Kitchel"}},
            {"r": b.legacy_hash, "g": "Lemuel", "ss": {"k": "Find a Grave"}}]}),
    )
    .await;
    let add = propose(
        &t,
        "add_name_rows",
        json!({"batch": "OFT 02: review rows (example)", "record_id": a.legacy_hash, "rows": [{"g": "David", "p": "neighbour"}]}),
    )
    .await;
    sqlx::query("INSERT INTO name_row (record_id, position, row) VALUES ($1, 0, $2::json)")
        .bind(a.id)
        .bind(r#"{"g":"Elisha","p":"named"}"#)
        .execute(&t.pool)
        .await
        .unwrap();
    let rid: i64 = sqlx::query_scalar("SELECT id FROM name_row")
        .fetch_one(&t.pool)
        .await
        .unwrap();
    let upd = propose(
        &t,
        "update_name_row",
        json!({"batch": "OFT 02: review rows (example)", "id": rid, "row": {"g": "Elisha", "p": "devisee", "sn": {"st": "u"}}}),
    )
    .await;
    let rem = propose(
        &t,
        "remove_name_rows",
        json!({"batch": "OFT 02: review rows (example)", "ids": [rid]}),
    )
    .await;
    let mut all = String::new();
    for p in [&load, &add, &upd, &rem] {
        let prop = oft_db::queue::proposal(
            &mut t.pool.acquire().await.unwrap(),
            p["proposal_id"].as_i64().unwrap(),
        )
        .await
        .unwrap()
        .unwrap();
        let html = crate::admin::proposal_rows(&prop, false);
        all.push_str(&format!(
            "<h3>{} : {}</h3>{}",
            prop.tool, prop.summary, html
        ));
        if prop.tool == "update_name_row" {
            assert!(html.contains("Elisha · Named only"), "{html}");
            assert!(html.contains("Elisha [-?-] · Devisee or legatee"), "{html}");
        }
        if prop.tool == "remove_name_rows" {
            assert!(html.contains("Removed from the index"), "{html}");
        }
    }
    assert!(all.contains("David · Neighbour"), "{all}");
    if let Ok(path) = std::env::var("OFT_DUMP_APPROVAL") {
        std::fs::write(path, &all).unwrap();
    }
    t.done().await;
}

/// The real first load (every row of tools/names/rows-initial.json) as one proposal, on the local test copy of the
/// database. Rows whose record is not in the seed this database was loaded from (records added on the live site
/// since) are left out here and counted.
#[tokio::test]
async fn the_real_first_load_applies_as_one_proposal() {
    let Some(t) = setup().await else { return };
    let all: Vec<Value> =
        serde_json::from_str(include_str!("../../../tools/names/rows-initial.json")).unwrap();
    let have: std::collections::HashSet<String> =
        sqlx::query_scalar("SELECT legacy_hash FROM record WHERE status='active' AND source_list IS NOT NULL UNION SELECT id::text FROM record WHERE status='active' AND source_list IS NOT NULL")
            .fetch_all(&t.pool)
            .await
            .unwrap()
            .into_iter()
            .collect();
    let rows: Vec<Value> = all
        .iter()
        .filter(|r| r["r"].as_str().is_some_and(|x| have.contains(x)))
        .cloned()
        .collect();
    eprintln!(
        "first load: {} of {} rows have their record in this database",
        rows.len(),
        all.len()
    );
    assert!(
        rows.len() > 300,
        "the test database has too few of the records"
    );
    let start = std::time::Instant::now();
    let p = propose(
        &t,
        "load_name_rows",
        json!({"rows": rows, "batch": "First load"}),
    )
    .await;
    eprintln!("proposed in {:?}", start.elapsed());
    let pid = p["proposal_id"].as_i64().unwrap();
    let start = std::time::Instant::now();
    let out = gate::run_approval(&t.mcp.st, &t.user, &[pid])
        .await
        .unwrap();
    eprintln!("applied in {:?}: {:?}", start.elapsed(), out[0].status);
    assert_eq!(out[0].status, "applied", "{:?}", out[0]);
    assert_eq!(
        t.count("SELECT count(*) FROM name_row").await as usize,
        rows.len()
    );
    // the page data carries every row in order, and a backup lists them all
    let page = t.page().await;
    assert_eq!(page["NAMEROWS"].as_array().unwrap().len(), rows.len());
    let mut c = t.pool.acquire().await.unwrap();
    let b = oft_db::records_backup(&mut c).await.unwrap();
    assert_eq!(b["NAME_ROWS"].as_array().unwrap().len(), rows.len());
    t.done().await;
}

/// Tests a rows file against a copy of the LIVE records (every record the live site showed, with its text and page id),
/// loaded into the local test database. Runs only when OFT_LIVE_RECORDS (a JSON list of {page_id, list, group, position,
/// entry}, made from the live data.js) and OFT_ROWS (a rows file) are set. Prints the counts.
async fn load_live_copy(t: &T, live: &[Value]) {
    let mut c = t.pool.acquire().await.unwrap();
    let ctx = oft_db::entry_ctx(&mut c).await.unwrap();
    sqlx::query("UPDATE record SET status='removed', position=NULL, source_list=NULL, source_group=NULL WHERE source_list IS NOT NULL")
        .execute(&mut *c)
        .await
        .unwrap();
    let (mut updated, mut inserted) = (0, 0);
    for r in live {
        let pid = r["page_id"].as_str().unwrap();
        let list = r["list"].as_str().unwrap();
        let group = r["group"].as_str();
        let pos = r["position"].as_i64().unwrap() as i32;
        let entry = r["entry"].clone();
        let d = ctx.derive(list, group, &entry);
        let n = sqlx::query("UPDATE record SET source_list=$2, source_group=$3, position=$4, entry=$5::json, listed=$6, status='active', updated_at=now() WHERE legacy_hash=$1")
            .bind(pid)
            .bind(list)
            .bind(group)
            .bind(pos)
            .bind(entry.to_string())
            .bind(d.listed)
            .execute(&mut *c)
            .await
            .unwrap()
            .rows_affected();
        if n == 1 {
            updated += 1;
        } else {
            let id = Uuid::parse_str(pid).unwrap_or_else(|_| Uuid::new_v4());
            let rec = oft_db::new_entry_record(id, pid, list, group, pos, entry, &d);
            oft_db::insert_entry(&mut c, &rec).await.unwrap();
            inserted += 1;
        }
    }
    eprintln!(
        "live copy: {} records ({updated} were in the seed, {inserted} added from the live data)",
        live.len()
    );
}

#[tokio::test]
async fn rows_load_against_a_copy_of_the_live_records() {
    let (Ok(recs_path), Ok(rows_path)) =
        (std::env::var("OFT_LIVE_RECORDS"), std::env::var("OFT_ROWS"))
    else {
        return;
    };
    let Some(t) = setup().await else { return };
    let live: Vec<Value> =
        serde_json::from_str(&std::fs::read_to_string(recs_path).unwrap()).unwrap();
    let rows: Vec<Value> =
        serde_json::from_str(&std::fs::read_to_string(rows_path).unwrap()).unwrap();
    load_live_copy(&t, &live).await;
    let start = std::time::Instant::now();
    let p = propose(
        &t,
        "load_name_rows",
        json!({"rows": rows, "batch": "First load"}),
    )
    .await;
    eprintln!(
        "{} rows proposed (all validated against their record text) in {:?}",
        rows.len(),
        start.elapsed()
    );
    let pid = p["proposal_id"].as_i64().unwrap();
    let out = gate::run_approval(&t.mcp.st, &t.user, &[pid])
        .await
        .unwrap();
    eprintln!("approval: {:?} {}", out[0].status, out[0].note);
    assert_eq!(out[0].status, "applied");
    assert_eq!(
        t.count("SELECT count(*) FROM name_row").await as usize,
        rows.len()
    );
    let page = t.page().await;
    let served = page["NAMEROWS"].as_array().unwrap();
    assert_eq!(served.len(), rows.len());
    // every served row carries the live page id of its record, in the order given
    for (a, b) in served.iter().zip(&rows) {
        assert_eq!(a["r"], b["r"]);
    }
    // a backup lists them all and a restore round trip puts them back
    let mut c = t.pool.acquire().await.unwrap();
    let bk = crate::ops::backup(&mut c, "manual", None).await.unwrap();
    sqlx::query("DELETE FROM name_row")
        .execute(&mut *c)
        .await
        .unwrap();
    drop(c);
    crate::ops::restore(&t.pool, bk, None).await.unwrap();
    assert_eq!(
        t.count("SELECT count(*) FROM name_row").await as usize,
        rows.len()
    );
    eprintln!("backup and restore round trip: {} rows back", rows.len());
    t.done().await;
}

#[tokio::test]
async fn full_load_safeguards_on_live_copy() {
    let (Ok(recs_path), Ok(rows_path)) =
        (std::env::var("OFT_LIVE_RECORDS"), std::env::var("OFT_ROWS"))
    else {
        return;
    };
    let Some(t) = setup().await else { return };
    let live: Vec<Value> =
        serde_json::from_str(&std::fs::read_to_string(recs_path).unwrap()).unwrap();
    let rows: Vec<Value> =
        serde_json::from_str(&std::fs::read_to_string(rows_path).unwrap()).unwrap();
    load_live_copy(&t, &live).await;
    let n = rows.len() as i64;
    let args = json!({"rows": rows, "batch": "First load"});
    let rec_text = "SELECT entry::text FROM record WHERE status='active' AND source_list IS NOT NULL ORDER BY position LIMIT 1";
    let _ = rec_text;
    // 1. Rejection loads nothing.
    let p = propose(&t, "load_name_rows", args.clone()).await["proposal_id"]
        .as_i64()
        .unwrap();
    gate::run_rejection(&t.mcp.st, &t.user, &[p]).await.unwrap();
    assert_eq!(
        t.count("SELECT count(*) FROM name_row").await,
        0,
        "rejected"
    );
    // 2. A listed record edited after proposing: stale, nothing loaded.
    let p = propose(&t, "load_name_rows", args.clone()).await["proposal_id"]
        .as_i64()
        .unwrap();
    let rid = rows[0]["r"].as_str().unwrap().to_string();
    let uid: Uuid = sqlx::query_scalar("SELECT id FROM record WHERE legacy_hash=$1")
        .bind(&rid)
        .fetch_one(&t.pool)
        .await
        .unwrap();
    sqlx::query("INSERT INTO audit_log (action, entity, entity_id) VALUES ('update','record',$1)")
        .bind(uid.to_string())
        .execute(&t.pool)
        .await
        .unwrap();
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p]).await.unwrap();
    eprintln!("stale: {:?} {}", out[0].status, out[0].note);
    assert_eq!(out[0].status, "stale");
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, 0, "stale");
    // 3. Injected failures at each step: nothing loaded.
    let marked = {
        let mut r = rows.clone();
        r[0]["o"] = json!("INJECT-9c1");
        json!({"rows": r, "batch": "First load (failure test)"})
    };
    let pm = propose(&t, "load_name_rows", marked).await["proposal_id"]
        .as_i64()
        .unwrap();
    for step in ["apply", "mark", "commit"] {
        *gate::FAIL_AT.lock().unwrap() = Some(("INJECT-9c1".into(), step));
        let r = gate::run_approval(&t.mcp.st, &t.user, &[pm]).await;
        *gate::FAIL_AT.lock().unwrap() = None;
        eprintln!(
            "{step}: {:?}",
            r.as_ref().map(|o| (o[0].status.clone(), o[0].note.clone()))
        );
        assert_eq!(t.count("SELECT count(*) FROM name_row").await, 0, "{step}");
        assert_eq!(
            t.count(&format!(
                "SELECT count(*) FROM change_proposal WHERE id={pm} AND status='applied'"
            ))
            .await,
            0,
            "{step}"
        );
        sqlx::query(&format!(
            "UPDATE change_proposal SET status='pending', note='' WHERE id={pm}"
        ))
        .execute(&t.pool)
        .await
        .unwrap();
    }
    gate::run_rejection(&t.mcp.st, &t.user, &[pm])
        .await
        .unwrap();
    let p = propose(&t, "load_name_rows", args.clone()).await["proposal_id"]
        .as_i64()
        .unwrap();
    // 4. Clean approval loads all rows; a pre_approval backup was taken first and holds none.
    let pre0 = t
        .count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
        .await;
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p]).await.unwrap();
    assert_eq!(out[0].status, "applied", "{}", out[0].note);
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, n);
    assert_eq!(
        t.count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
            .await,
        pre0 + 1
    );
    // 5. Approving again changes nothing.
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p]).await.unwrap();
    eprintln!("second approval: {:?} {}", out[0].status, out[0].note);
    assert_eq!(t.count("SELECT count(*) FROM name_row").await, n, "twice");
    // 6. Restore the pre_approval backup: rows gone, records identical in count.
    let recs0 = t
        .count("SELECT count(*) FROM record WHERE status='active'")
        .await;
    let pre: Uuid = sqlx::query_scalar(
        "SELECT id FROM research_backup WHERE kind='pre_approval' ORDER BY taken_at DESC LIMIT 1",
    )
    .fetch_one(&t.pool)
    .await
    .unwrap();
    let post = {
        let mut c = t.pool.acquire().await.unwrap();
        crate::ops::backup(&mut c, "manual", None).await.unwrap()
    };
    crate::ops::restore(&t.pool, pre, None).await.unwrap();
    assert_eq!(
        t.count("SELECT count(*) FROM name_row").await,
        0,
        "pre-load restore"
    );
    assert_eq!(
        t.count("SELECT count(*) FROM record WHERE status='active'")
            .await,
        recs0
    );
    // 7. Restore the post-load backup: all rows return.
    crate::ops::restore(&t.pool, post, None).await.unwrap();
    assert_eq!(
        t.count("SELECT count(*) FROM name_row").await,
        n,
        "post-load restore"
    );
    // 8. A backup without NAME_ROWS (older format) leaves rows alone.
    let mut c = t.pool.acquire().await.unwrap();
    let mut b = oft_db::records_backup(&mut c).await.unwrap();
    b.as_object_mut().unwrap().remove("NAME_ROWS");
    oft_db::restore_records(&mut c, &b).await.unwrap();
    drop(c);
    assert_eq!(
        t.count("SELECT count(*) FROM name_row").await,
        n,
        "old backup"
    );
    eprintln!("safeguards ok with {n} rows");
    t.done().await;
}
