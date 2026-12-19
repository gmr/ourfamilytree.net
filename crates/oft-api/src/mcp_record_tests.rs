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
        data_build: Default::default(),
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
        "set_record_listed",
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
        "save_map_entries",
        "remove_map_entries",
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

// ---------- listed-flag corrections (Michelle, 15 Dec 2026) ----------

/// The 13 listed-flag corrections Michelle approved on 13 Dec 2026 (v9.30 maiden-names-and-listed-flags.md,
/// Part 2): stored "No" on the live site, "Yes" by the server's rule.
const APPROVED_13: &[&str] = &[
    "s2e962453ca3ded7b",
    "s202bf0bb48400f67",
    "s3a6ddd643094ae38",
    "sdb1419cfe0b5c43b",
    "s4b3c67bed49627b0",
    "s72f799711a6b8897",
    "sd01611fb5f157633",
    "s6cffcdfa1e880f1a",
    "s45d447785b1eb2c8",
    "s476e10bad8357a46",
    "sbd0229e0c2db27c2",
    "sf6064d1163337a2d",
    "s69cb7a4c255e716c",
];

/// The ten records kept off the Records page on 13 Dec 2026 (records-export/unlisted-10/findings): eight
/// structured records with no county, and MD 0 and MD 1 (held at Place D).
const TEN_UNLISTED: &[&str] = &[
    "sea6e47cf50088cd5",
    "sb3e9a6ea31d181a0",
    "sedae569f06a6f6f3",
    "sc8618e81bd2c80fb",
    "s67807f83eadf5e23",
    "s025731b4d229c0f6",
    "saced5af8c748d16a",
    "sc2925e9aca2a9710",
    "sccd689ee2beac12e",
    "s32cc6ef3f35c7f1b",
];

impl T {
    /// Every record row except `listed` and `updated_at`, by page id, as text.
    async fn rows_but_listed(&self) -> std::collections::BTreeMap<String, String> {
        let rows: Vec<(String, String)> = sqlx::query_as(
            "SELECT legacy_hash, (to_jsonb(r) - 'listed' - 'updated_at')::text FROM record r",
        )
        .fetch_all(&self.pool)
        .await
        .unwrap();
        rows.into_iter().collect()
    }

    async fn listed_of(&self, page_ids: &[&str]) -> Vec<bool> {
        let mut out = vec![];
        for id in page_ids {
            out.push(self.record(id).await.listed);
        }
        out
    }

    /// The written place entries (R list), whole rows with the flag, by page id.
    async fn narratives(&self) -> Vec<(String, String)> {
        sqlx::query_as(
            "SELECT legacy_hash, to_jsonb(r)::text FROM record r WHERE source_list='R' ORDER BY legacy_hash",
        )
        .fetch_all(&self.pool)
        .await
        .unwrap()
    }

    /// Whole record rows (every column but updated_at) of these page ids.
    async fn whole(&self, ids: Vec<String>) -> Vec<(String, String)> {
        sqlx::query_as(
            "SELECT legacy_hash, (to_jsonb(r) - 'updated_at')::text FROM record r WHERE legacy_hash = ANY($1) ORDER BY 1",
        )
        .bind(ids)
        .fetch_all(&self.pool)
        .await
        .unwrap()
    }

    async fn search_count(&self, include_unlisted: bool) -> i64 {
        let f = oft_db::RecordFilter {
            words: vec![],
            year_from: None,
            year_to: None,
            types: vec![],
            place: None,
            assignment: None,
            include_unlisted,
            limit: 1,
            offset: 0,
        };
        oft_db::search_records(&mut self.pool.acquire().await.unwrap(), &f)
            .await
            .unwrap()
            .1
    }

    /// The live site's state for the 13: saved before the 2 Dec 2026 rule change, so stored as unlisted.
    async fn make_13_stale(&self) {
        sqlx::query("UPDATE record SET listed=false WHERE legacy_hash = ANY($1)")
            .bind(
                APPROVED_13
                    .iter()
                    .map(|s| s.to_string())
                    .collect::<Vec<_>>(),
            )
            .execute(&self.pool)
            .await
            .unwrap();
    }
}

fn listed_args(page_id: &str, listed: bool) -> Value {
    json!({"id": page_id, "listed": listed, "batch": "OFT 03: 13 listed flags (approved 13 Dec)",
           "session_label": "test"})
}

#[tokio::test]
async fn the_5_accepted_listed_flags_apply_through_the_queue_and_change_nothing_else() {
    let Some(t) = setup().await else { return };
    t.make_13_stale().await;
    assert_eq!(t.listed_of(CORRECTED_5).await, vec![false; 5]);
    let rows0 = t.rows_but_listed().await;
    let page0 = t.page().await;
    let narr0 = t.narratives().await;
    let ten0 = t.listed_of(TEN_UNLISTED).await;
    let listed0 = t.search_count(false).await;
    let all0 = t.search_count(true).await;
    let backups0 = t
        .count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
        .await;

    // Proposing changes nothing.
    let mut pids = vec![];
    for id in CORRECTED_5 {
        let p = propose(&t, "set_record_listed", listed_args(id, true)).await;
        assert_eq!(p["applied"], false);
        assert!(p["summary"].as_str().unwrap().contains("No -> Yes"), "{p}");
        pids.push(p["proposal_id"].as_i64().unwrap());
    }
    assert_eq!(t.listed_of(CORRECTED_5).await, vec![false; 5]);
    assert_eq!(t.count("SELECT count(*) FROM change_batch").await, 1);

    // Approving all 5 together: one backup first, then all applied.
    let out = gate::run_approval(&t.mcp.st, &t.user, &pids).await.unwrap();
    assert!(out.iter().all(|o| o.status == "applied"), "{out:?}");
    assert_eq!(t.listed_of(CORRECTED_5).await, vec![true; 5]);
    assert_eq!(
        t.count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
            .await,
        backups0 + 1
    );

    // Nothing else changed: every column of every record, the public data file, the narratives.
    assert_eq!(t.rows_but_listed().await, rows0);
    assert_eq!(t.page().await, page0);
    let narr1 = t.narratives().await;
    assert_eq!(narr0.len(), narr1.len());
    for ((id0, a), (id1, b)) in narr0.iter().zip(&narr1) {
        assert_eq!(id0, id1);
        if CORRECTED_5.contains(&id0.as_str()) {
            let (mut a, mut b): (Value, Value) = (
                serde_json::from_str(a).unwrap(),
                serde_json::from_str(b).unwrap(),
            );
            for v in [&mut a, &mut b] {
                v.as_object_mut().unwrap().remove("listed");
                v.as_object_mut().unwrap().remove("updated_at");
            }
            assert_eq!(a, b, "{id0}");
        } else {
            assert_eq!(a, b, "{id0} must be byte-identical");
        }
    }
    // The ten records kept off the Records page are untouched (flag included).
    assert_eq!(t.listed_of(TEN_UNLISTED).await, ten0);
    assert_eq!(ten0, vec![false; 10]);
    // Searches without include_unlisted find exactly 5 more; the total is the same.
    assert_eq!(t.search_count(false).await, listed0 + 5);
    assert_eq!(t.search_count(true).await, all0);

    // One audit row per record, tagged with its proposal, before No and after Yes, fields identical.
    for (id, pid) in CORRECTED_5.iter().zip(&pids) {
        let uuid = t.record(id).await.id.to_string();
        let rows = t.audit(&uuid).await;
        let a: Vec<_> = rows.iter().filter(|r| r.action == "update").collect();
        assert_eq!(a.len(), 1, "{id}");
        let (b, af) = (a[0].before.as_ref().unwrap(), a[0].after.as_ref().unwrap());
        assert_eq!(b["listed"], false);
        assert_eq!(af["listed"], true);
        assert_eq!(b["fields"], af["fields"]);
        assert_eq!(b["shown"], af["shown"]);
        assert_eq!(
            t.count(&format!(
                "SELECT count(*) FROM audit_log WHERE entity_id='{uuid}' AND proposal_id={pid} AND client_name='Claude Code'"
            ))
            .await,
            1
        );
    }
    t.done().await;
}

#[tokio::test]
async fn invalid_listed_flag_changes_are_refused() {
    let Some(t) = setup().await else { return };
    t.make_13_stale().await;
    let audit0 = t.count("SELECT count(*) FROM audit_log").await;
    let refused = |r: Result<CallToolResult, ErrorData>| err_text(r);
    let cp = client_parts(&t.user);

    // Against the server's rule: one of the 13 set to No (already No, rule Yes)...
    let e = refused(
        t.mcp
            .propose(
                "set_record_listed",
                map(listed_args(APPROVED_13[0], false)),
                &cp,
            )
            .await,
    );
    assert!(e.contains("rule gives listed = Yes"), "{e}");
    // ...a record with no county set to Yes (rule No)...
    let e = refused(
        t.mcp
            .propose(
                "set_record_listed",
                map(listed_args(TEN_UNLISTED[0], true)),
                &cp,
            )
            .await,
    );
    assert!(e.contains("rule gives listed = No"), "{e}");
    // ...a listed record set to No.
    let ok_rec = t.seeded("TLR").await;
    let e = refused(
        t.mcp
            .propose(
                "set_record_listed",
                map(listed_args(&ok_rec.legacy_hash, false)),
                &cp,
            )
            .await,
    );
    assert!(e.contains("rule gives listed = Yes"), "{e}");
    // Held records (MD 0, MD 1, MD 12) cannot be set to Yes.
    for held in recs::REC_HOLD {
        let e = refused(
            t.mcp
                .propose("set_record_listed", map(listed_args(held, true)), &cp)
                .await,
        );
        assert!(
            e.contains("rule gives listed = No") || e.contains("no record"),
            "{held}: {e}"
        );
    }
    let e = refused(
        t.mcp
            .propose(
                "set_record_listed",
                map(listed_args("sccd689ee2beac12e", true)),
                &cp,
            )
            .await,
    );
    assert!(e.contains("held out of the Records list"), "{e}");
    // Already correct: nothing to change.
    let e = refused(
        t.mcp
            .propose(
                "set_record_listed",
                map(listed_args(&ok_rec.legacy_hash, true)),
                &cp,
            )
            .await,
    );
    assert!(e.contains("already Yes"), "{e}");
    // The eight map narratives of the 13 Dec list: the rule says Yes and the flag is No, but they are not
    // among the five accepted corrections (Michelle, 16 Dec 2026: keep them unchanged, flags included).
    for id in APPROVED_13.iter().filter(|i| !CORRECTED_5.contains(i)) {
        let e = refused(
            t.mcp
                .propose("set_record_listed", map(listed_args(id, true)), &cp)
                .await,
        );
        assert!(e.contains("not one of the five"), "{id}: {e}");
    }
    // Unknown id; bad arguments.
    let e = refused(
        t.mcp
            .propose(
                "set_record_listed",
                map(listed_args("s0000000000000000", true)),
                &cp,
            )
            .await,
    );
    assert!(e.contains("no record"), "{e}");
    let (bad, _) = res(t
        .mcp
        .propose(
            "set_record_listed",
            map(json!({"id": APPROVED_13[0], "listed": "yes"})),
            &cp,
        )
        .await);
    assert!(bad);
    // A removed record.
    let gone = t.seeded("TLR").await;
    ok_v(
        t.mcp
            .delete_record(delete(&gone.id.to_string(), true), t.p())
            .await,
    );
    let e = refused(
        t.mcp
            .propose(
                "set_record_listed",
                map(listed_args(&gone.legacy_hash, false)),
                &cp,
            )
            .await,
    );
    assert!(e.contains("removed"), "{e}");
    // Nothing was queued; the only audit row is the removal above.
    assert_eq!(t.count("SELECT count(*) FROM change_proposal").await, 0);
    assert_eq!(t.count("SELECT count(*) FROM audit_log").await, audit0 + 1);
    assert_eq!(t.listed_of(APPROVED_13).await, vec![false; 13]);
    // The direct tool (used only by an approval) refuses the same way.
    let e = err_text(
        t.mcp
            .set_record_listed(
                Parameters(SetListedReq {
                    id: TEN_UNLISTED[0].into(),
                    listed: true,
                }),
                t.p(),
            )
            .await,
    );
    assert!(e.contains("Not changed"), "{e}");
    t.done().await;
}

#[tokio::test]
async fn a_listed_flag_proposal_goes_stale_and_a_bad_one_stops_the_whole_batch() {
    let Some(t) = setup().await else { return };
    t.make_13_stale().await;
    let ids = &APPROVED_13[..3];
    let mut pids = vec![];
    for id in ids {
        pids.push(
            propose(&t, "set_record_listed", listed_args(id, true)).await["proposal_id"]
                .as_i64()
                .unwrap(),
        );
    }
    // Stale: the first record is edited after the proposal was prepared.
    let r0 = t.record(ids[0]).await;
    ok_v(
        t.mcp
            .update_record(
                update(&r0.id.to_string(), json!({"details": "Edited meanwhile."})),
                t.p(),
            )
            .await,
    );
    let out = gate::run_approval(&t.mcp.st, &t.user, &pids).await.unwrap();
    assert_eq!(out[0].status, "stale", "{out:?}");
    assert!(
        out[1..].iter().all(|o| o.status == "not_applied"),
        "{out:?}"
    );
    // (The edit itself re-derived the first record's flag; the other two stay No: nothing applied.)
    assert_eq!(t.listed_of(&ids[1..]).await, vec![false, false]);

    // A change that is no longer valid when approved (flag corrected another way meanwhile, no audit
    // event) fails, and nothing else in the approval is applied; the rest stay pending.
    sqlx::query("UPDATE record SET listed=true WHERE legacy_hash=$1")
        .bind(ids[1])
        .execute(&t.pool)
        .await
        .unwrap();
    let out = gate::run_approval(&t.mcp.st, &t.user, &pids[1..])
        .await
        .unwrap();
    assert_eq!(out[0].status, "failed", "{out:?}");
    assert!(out[0].note.contains("already Yes"), "{out:?}");
    assert_eq!(out[1].status, "not_applied", "{out:?}");
    assert!(!t.record(ids[2]).await.listed);
    let p2 = oft_db::queue::proposal(&mut t.pool.acquire().await.unwrap(), pids[2])
        .await
        .unwrap()
        .unwrap();
    assert_eq!(p2.status, "pending");
    // Approved on its own it applies.
    let out = gate::run_approval(&t.mcp.st, &t.user, &pids[2..])
        .await
        .unwrap();
    assert_eq!(out[0].status, "applied", "{out:?}");
    assert!(t.record(ids[2]).await.listed);
    t.done().await;
}

/// All 13 work out as listed by the server's rule from the seed; only the five accepted ones may be set.
#[tokio::test]
async fn the_server_rule_says_yes_for_all_13() {
    let Some(t) = setup().await else { return };
    let mut c = t.pool.acquire().await.unwrap();
    let ctx = oft_db::entry_ctx(&mut c).await.unwrap();
    for id in APPROVED_13 {
        let mut r = t.record(id).await;
        r.listed = false;
        let (list, v) = (r.source_list.clone().unwrap(), r.entry.clone().unwrap());
        assert!(
            ctx.derive(&list, r.source_group.as_deref(), &v).listed && !recs::held(id),
            "{id}"
        );
        // The rule check passes for all 13; the allowlist then admits only the five.
        match listed_check(&ctx, &r, true) {
            Ok(()) => assert!(CORRECTED_5.contains(id), "{id}"),
            Err(e) => {
                assert!(!CORRECTED_5.contains(id), "{id}: {e}");
                assert!(e.contains("not one of the five"), "{id}: {e}");
            }
        }
    }
    assert_eq!(
        crate::mcp::LISTED_FIX_ALLOWED.to_vec(),
        CORRECTED_5.to_vec()
    );
    drop(c);
    t.done().await;
}

/// Michelle's ten map narratives (15 Dec 2026), by the UUID prefixes she gave and the live page ids they
/// belong to (checked read-only with get_record): Pompton Plains 1977d2ea, 93bb45c6, 1c01acaa; Beaver Brook
/// 911d2171 (MD 1), f49698b5 (MD 0), e3b13858, 6c62da1d, 7b69a99e, 07992dd7; Rockaway Neck d265a6ae.
const TEN_NARRATIVES: &[&str] = &[
    "sbd0229e0c2db27c2",
    "sf6064d1163337a2d",
    "s69cb7a4c255e716c",
    "s32cc6ef3f35c7f1b",
    "sccd689ee2beac12e",
    "s72f799711a6b8897",
    "sd01611fb5f157633",
    "s45d447785b1eb2c8",
    "s6cffcdfa1e880f1a",
    "s476e10bad8357a46",
];

/// The 20 Newark tax-list citations approved through the queue on 15 Dec 2026 (proposals 9-28, audit
/// 896-934): page id and citation exactly as applied on the live site.
const NEWARK_20: &str = include_str!("testdata/newark_citations_2026_12_15.tsv");

#[tokio::test]
async fn the_ten_narratives_the_eight_place_not_stated_and_the_20_newark_citations_are_preserved() {
    let Some(t) = setup().await else { return };
    t.make_13_stale().await;
    // The 20 citations as on the live site, applied the same way (update_record, citation only).
    let newark: Vec<(&str, &str)> = NEWARK_20
        .lines()
        .map(|l| l.split_once('\t').unwrap())
        .collect();
    assert_eq!(newark.len(), 20);
    for (id, cite) in &newark {
        let uuid = t.record(id).await.id.to_string();
        ok_v(
            t.mcp
                .update_record(update(&uuid, json!({"citation": cite})), t.p())
                .await,
        );
    }
    let ids = |a: &[&str]| a.iter().map(|s| s.to_string()).collect::<Vec<_>>();
    let narr0 = t.rows_but_listed().await;
    let eight: Vec<&str> = TEN_UNLISTED[..8].to_vec();
    let eight0 = t.whole(ids(&eight)).await;
    let held0 = t.whole(ids(&TEN_NARRATIVES[3..5])).await;
    let newark_ids: Vec<&str> = newark.iter().map(|(i, _)| *i).collect();
    let newark0 = t.whole(ids(&newark_ids)).await;
    assert_eq!(eight0.len(), 8);
    assert_eq!(held0.len(), 2);
    assert_eq!(newark0.len(), 20);

    // Apply the 5 accepted listed-flag corrections through the queue (the other 8 of the 13 are refused).
    let mut pids = vec![];
    for id in CORRECTED_5 {
        pids.push(
            propose(&t, "set_record_listed", listed_args(id, true)).await["proposal_id"]
                .as_i64()
                .unwrap(),
        );
    }
    let out = gate::run_approval(&t.mcp.st, &t.user, &pids).await.unwrap();
    assert!(out.iter().all(|o| o.status == "applied"), "{out:?}");

    // The ten narratives: text, place, marker, id, listed flag and everything else unchanged.
    let narr1 = t.rows_but_listed().await;
    for id in TEN_NARRATIVES {
        assert_eq!(narr0.get(*id), narr1.get(*id), "{id}");
        assert!(narr1.contains_key(*id), "{id} exists");
    }
    assert_eq!(t.listed_of(TEN_NARRATIVES).await, vec![false; 10]);
    assert_eq!(
        t.whole(ids(&TEN_NARRATIVES[3..5])).await,
        held0,
        "MD 0 and MD 1 untouched"
    );
    assert_eq!(
        TEN_NARRATIVES
            .iter()
            .filter(|i| APPROVED_13.contains(i))
            .count(),
        8
    );
    // The eight Place not stated records: untouched, flag included.
    assert_eq!(t.whole(ids(&eight)).await, eight0);
    // The 20 Newark citations: untouched, and still in the public data file.
    assert_eq!(t.whole(ids(&newark_ids)).await, newark0);
    let page = t.page().await;
    let rats = page["RATS"].to_string();
    for (_, cite) in &newark {
        assert!(rats.contains(&json!(cite).to_string()), "{cite}");
    }
    // Setting a Newark record's flag is refused (already listed), so it cannot be touched by this tool.
    let e = err_text(
        t.mcp
            .propose(
                "set_record_listed",
                map(listed_args(newark[0].0, true)),
                &client_parts(&t.user),
            )
            .await,
    );
    assert!(e.contains("already Yes"), "{e}");
    t.done().await;
}

/// The 13 approved flag fixes without the ten map narratives (Michelle, 16 Dec 2026: keep all ten unchanged,
/// listed flags included). The other 8 of the 13 are narratives; the ids are the same records, not a mismatch.
const CORRECTED_5: &[&str] = &[
    "s2e962453ca3ded7b",
    "s202bf0bb48400f67",
    "s3a6ddd643094ae38",
    "sdb1419cfe0b5c43b",
    "s4b3c67bed49627b0",
];

#[tokio::test]
async fn the_corrected_five_leave_all_ten_narratives_unchanged_flags_included() {
    let Some(t) = setup().await else { return };
    t.make_13_stale().await;
    // The 13 are the 5 plus the 8 narratives that the 13 Dec list shared with the ten.
    let mut both: Vec<&str> = CORRECTED_5.to_vec();
    both.extend(TEN_NARRATIVES.iter().filter(|i| APPROVED_13.contains(i)));
    both.sort_unstable();
    let mut a13 = APPROVED_13.to_vec();
    a13.sort_unstable();
    assert_eq!(both, a13);
    let ten0 = t
        .whole(TEN_NARRATIVES.iter().map(|s| s.to_string()).collect())
        .await;
    let mut pids = vec![];
    for id in CORRECTED_5 {
        pids.push(
            propose(&t, "set_record_listed", listed_args(id, true)).await["proposal_id"]
                .as_i64()
                .unwrap(),
        );
    }
    let out = gate::run_approval(&t.mcp.st, &t.user, &pids).await.unwrap();
    assert!(out.iter().all(|o| o.status == "applied"), "{out:?}");
    assert_eq!(t.listed_of(CORRECTED_5).await, vec![true; 5]);
    // Every column of all ten, the listed flag included, is unchanged.
    assert_eq!(
        t.whole(TEN_NARRATIVES.iter().map(|s| s.to_string()).collect())
            .await,
        ten0
    );
    assert_eq!(t.listed_of(TEN_NARRATIVES).await, vec![false; 10]);
    t.done().await;
}

fn search(query: &str) -> Parameters<SearchReq> {
    Parameters(SearchReq {
        query: query.into(),
        year_from: None,
        year_to: None,
        types: vec![],
        place: None,
        assignment: None,
        limit: Some(200),
        offset: None,
        include_unlisted: true,
    })
}

/// Option B (Michelle, 16 Dec 2026): the connector shows a record's complete source citation and searches
/// its words; the site's pages (data.js) are unchanged.
#[tokio::test]
async fn the_connector_shows_and_searches_complete_source_citations() {
    let Some(t) = setup().await else { return };
    let newark: Vec<(&str, &str)> = NEWARK_20
        .lines()
        .map(|l| l.split_once('\t').unwrap())
        .collect();
    // Before the citations exist, their words find nothing.
    assert_eq!(
        ok_v(t.mcp.search_records(search("SAS00001 Newark")).await)["total"],
        0
    );
    for (id, cite) in &newark {
        let uuid = t.record(id).await.id.to_string();
        ok_v(
            t.mcp
                .update_record(update(&uuid, json!({"citation": cite})), t.p())
                .await,
        );
    }
    let rows0 = t.rows_but_listed().await;
    let page0 = t.page().await;
    // Search finds every word of the citation, alone or with the name.
    let all = ok_v(t.mcp.search_records(search("SAS00001 Newark")).await);
    assert_eq!(all["total"], 20, "{all}");
    let b560 = ok_v(t.mcp.search_records(search("Book 560")).await);
    assert_eq!(b560["total"], 2);
    let levi = ok_v(t.mcp.search_records(search("levi book 560 scan")).await);
    assert_eq!(levi["total"], 1);
    // Results carry the complete citation; the page's own text stays as it was.
    let r = &levi["records"][0];
    assert_eq!(r["legacy_id"], "sbdce34a33983415d");
    assert_eq!(r["citation"], "10 ac");
    let want = newark
        .iter()
        .find(|(i, _)| *i == "sbdce34a33983415d")
        .unwrap()
        .1;
    assert_eq!(r["source_citation"], want);
    // get_record shows it too, beside the stored field.
    let g = ok_v(
        t.mcp
            .get_record(Parameters(IdReq {
                id: "sbdce34a33983415d".into(),
            }))
            .await,
    );
    assert_eq!(g["record"]["source_citation"], want);
    assert_eq!(g["record"]["fields"]["citation"], want);
    // Every TLR and D record's citation was already in the text it is shown and searched by.
    let rows: Vec<(String, String, String, String)> = sqlx::query_as(
        "SELECT source_list, entry::text, citation, details FROM record WHERE source_list IN ('TLR','D') AND status='active'",
    )
    .fetch_all(&t.pool)
    .await
    .unwrap();
    let norm = |s: &str| oft_domain::words(s).join(" ");
    let mut with_cite = 0;
    for (list, e, c, d) in &rows {
        let sc = recs::source_citation(list, &serde_json::from_str(e).unwrap());
        if sc.is_empty() {
            continue;
        }
        with_cite += 1;
        assert!(
            norm(&format!("{c} {d}")).contains(&norm(&sc)),
            "{list} {sc:?} not in {c:?} {d:?}"
        );
    }
    assert!(with_cite > 100, "{with_cite}");
    // A record without a citation shows none; nothing stored and nothing on the site changed by reading.
    let plain = ok_v(
        t.mcp
            .get_record(Parameters(IdReq {
                id: CORRECTED_5[1].into(),
            }))
            .await,
    );
    assert_eq!(plain["record"]["source_citation"], "");
    assert_eq!(t.rows_but_listed().await, rows0);
    assert_eq!(t.page().await, page0);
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

// ---------- connection pool: approvals under a small pool and concurrent traffic ----------

/// The same database through a pool of `max` connections that waits `wait_ms` for a free one.
async fn small_state(t: &T, max: u32, wait_ms: u64) -> AppState {
    let mut u = reqwest::Url::parse(&std::env::var("DATABASE_URL").unwrap()).unwrap();
    u.set_path(&t.name);
    let pool = sqlx::postgres::PgPoolOptions::new()
        .max_connections(max)
        .acquire_timeout(std::time::Duration::from_millis(wait_ms))
        .connect(u.as_str())
        .await
        .unwrap();
    let mut st = t.mcp.st.clone();
    st.pool = pool;
    st
}

/// `n` pending update_record proposals (one batch) on different seeded records; (ids, record ids).
async fn pending_batch(t: &T, n: usize, marker: &str) -> (Vec<i64>, Vec<String>) {
    let recs: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM record WHERE source_list='TLR' AND listed AND status='active' ORDER BY position LIMIT $1",
    )
    .bind(n as i64)
    .fetch_all(&t.pool)
    .await
    .unwrap();
    let mut ids = vec![];
    let mut rs = vec![];
    for (i, r) in recs.iter().enumerate() {
        let r = r.to_string();
        let p = propose(
            t,
            "update_record",
            json!({"id": r, "fields": {"details": format!("{marker} {i}.")}, "batch": "B-test"}),
        )
        .await["proposal_id"]
            .as_i64()
            .unwrap();
        ids.push(p);
        rs.push(r);
    }
    (ids, rs)
}

async fn pending_count(t: &T, ids: &[i64]) -> i64 {
    t.count(&format!(
        "SELECT count(*) FROM change_proposal WHERE status='pending' AND id IN ({})",
        ids.iter().map(i64::to_string).collect::<Vec<_>>().join(",")
    ))
    .await
}

async fn fetch_data_js(st: &AppState) -> StatusCode {
    use axum::response::IntoResponse;
    crate::site::data_js(axum::extract::State(st.clone()), http::HeaderMap::new())
        .await
        .into_response()
        .status()
}
use axum::http::StatusCode;

#[tokio::test]
async fn approval_of_17_changes_needs_only_two_connections() {
    let Some(t) = setup().await else { return };
    let (ids, recs) = pending_batch(&t, 17, "TWO-CONN").await;
    let audit0 = t.count("SELECT count(*) FROM audit_log").await;
    let backups0 = t.count("SELECT count(*) FROM research_backup").await;
    // A pool of exactly two: the old approval (lock + backup + transaction = three) could not run in it.
    let st = small_state(&t, 2, 2000).await;
    let out = gate::run_approval(&st, &t.user, &ids).await.unwrap();
    assert!(out.iter().all(|o| o.status == "applied"), "{out:?}");
    assert_eq!(out.len(), 17);
    assert_eq!(
        t.count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
            .await,
        backups0 + 1,
        "one automatic backup for the whole batch"
    );
    assert!(t.count("SELECT count(*) FROM audit_log").await > audit0);
    for (i, r) in recs.iter().enumerate() {
        assert!(
            format!("{:?}", t.record(r).await.entry).contains(&format!("TWO-CONN {i}.")),
            "record {i} changed"
        );
    }
    assert_eq!(pending_count(&t, &ids).await, 0);
    // Every connection is back and the queue lock is free: a second approval can start.
    let again = gate::run_approval(&st, &t.user, &ids).await.unwrap();
    assert!(
        again.iter().all(|o| o.status == "applied"),
        "not pending: {again:?}"
    );
    tokio::time::sleep(std::time::Duration::from_millis(300)).await;
    assert_eq!(st.pool.size() as usize, st.pool.num_idle());
    t.done().await;
}

#[tokio::test]
async fn pool_timeout_applies_nothing_keeps_backup_and_recovers() {
    let Some(t) = setup().await else { return };
    let (ids, recs) = pending_batch(&t, 17, "POOL-FULL").await;
    let before: Vec<String> = {
        let mut v = vec![];
        for r in &recs {
            v.push(format!("{:?}", t.record(r).await.entry));
        }
        v
    };
    let st = small_state(&t, 2, 700).await;
    // Another request holds one of the two connections: the lock and backup succeed, the transaction
    // cannot start. This is the failure Michelle saw.
    let held = st.pool.acquire().await.unwrap();
    let audit0 = t.count("SELECT count(*) FROM audit_log").await;
    let backups0 = t
        .count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
        .await;
    let r = gate::run_approval(&st, &t.user, &ids).await;
    let e = r.expect_err("must time out");
    assert!(e.contains("pool timed out"), "{e}");
    for (i, r) in recs.iter().enumerate() {
        assert_eq!(
            format!("{:?}", t.record(r).await.entry),
            before[i],
            "unchanged"
        );
    }
    assert_eq!(pending_count(&t, &ids).await, 17, "all still pending");
    assert_eq!(
        t.count("SELECT count(*) FROM audit_log").await,
        audit0,
        "no audit rows"
    );
    assert_eq!(
        t.count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
            .await,
        backups0 + 1,
        "the automatic backup is kept"
    );
    // The queue lock was released with the connection: a retry works once the pool is free again.
    drop(held);
    let out = gate::run_approval(&st, &t.user, &ids).await.unwrap();
    assert!(out.iter().all(|o| o.status == "applied"), "{out:?}");
    t.done().await;
}

#[tokio::test]
async fn failed_approval_under_traffic_rolls_back_fully() {
    let Some(t) = setup().await else { return };
    let (ids, recs) = pending_batch(&t, 6, "INJECT-7f3").await;
    let before: Vec<String> = {
        let mut v = vec![];
        for r in &recs {
            v.push(format!("{:?}", t.record(r).await.entry));
        }
        v
    };
    let st = small_state(&t, 4, 5000).await;
    let updates0 = t
        .count("SELECT count(*) FROM audit_log WHERE action='update'")
        .await;
    for step in ["apply", "mark", "commit"] {
        // 40 visitors fetch data.js while the approval fails at this step.
        st.invalidate().await;
        let visitors: Vec<_> = (0..40)
            .map(|_| {
                let st = st.clone();
                tokio::spawn(async move { fetch_data_js(&st).await })
            })
            .collect();
        *gate::FAIL_AT.lock().unwrap() = Some(("INJECT-7f3".into(), step));
        let r = gate::run_approval(&st, &t.user, &ids).await;
        *gate::FAIL_AT.lock().unwrap() = None;
        for v in visitors {
            assert_eq!(v.await.unwrap(), StatusCode::OK, "{step}: visitor served");
        }
        if step == "apply" {
            assert!(r.is_ok(), "{step}");
        } else {
            assert!(r.is_err(), "{step}");
        }
        for (i, r) in recs.iter().enumerate() {
            assert_eq!(
                format!("{:?}", t.record(r).await.entry),
                before[i],
                "{step}: unchanged"
            );
        }
        assert_eq!(
            t.count(&format!(
                "SELECT count(*) FROM change_proposal WHERE status='applied' AND id IN ({})",
                ids.iter().map(i64::to_string).collect::<Vec<_>>().join(",")
            ))
            .await,
            0,
            "{step}: none applied"
        );
        assert_eq!(
            t.count("SELECT count(*) FROM audit_log WHERE action='update'")
                .await,
            updates0,
            "{step}: no record change audited"
        );
        assert_eq!(
            st.pool.size() as usize,
            st.pool.num_idle(),
            "{step}: all connections returned"
        );
        // Put a failed proposal back to pending for the next round.
        sqlx::query("UPDATE change_proposal SET status='pending', note='' WHERE id = ANY($1)")
            .bind(&ids)
            .execute(&t.pool)
            .await
            .unwrap();
    }
    assert!(
        t.count("SELECT count(*) FROM research_backup WHERE kind='pre_approval'")
            .await
            >= 3,
        "a backup per attempt"
    );
    // And after all that a clean approval under traffic succeeds.
    st.invalidate().await;
    let visitors: Vec<_> = (0..40)
        .map(|_| {
            let st = st.clone();
            tokio::spawn(async move { fetch_data_js(&st).await })
        })
        .collect();
    let out = gate::run_approval(&st, &t.user, &ids).await.unwrap();
    for v in visitors {
        assert_eq!(v.await.unwrap(), StatusCode::OK);
    }
    assert!(out.iter().all(|o| o.status == "applied"), "{out:?}");
    assert_eq!(
        t.count("SELECT count(*) FROM audit_log WHERE action='update'")
            .await,
        updates0 + 6
    );
    t.done().await;
}

#[tokio::test]
async fn data_js_is_rebuilt_once_for_many_visitors() {
    let Some(t) = setup().await else { return };
    let st = small_state(&t, 3, 5000).await;
    st.invalidate().await;
    crate::site::BUILDS.store(0, std::sync::atomic::Ordering::SeqCst);
    let visitors: Vec<_> = (0..60)
        .map(|_| {
            let st = st.clone();
            tokio::spawn(async move { fetch_data_js(&st).await })
        })
        .collect();
    for v in visitors {
        assert_eq!(v.await.unwrap(), StatusCode::OK);
    }
    assert_eq!(
        crate::site::BUILDS.load(std::sync::atomic::Ordering::SeqCst),
        1,
        "60 simultaneous visitors, one rebuild"
    );
    t.done().await;
}

/// Map entries (Early Residents, haplogroup rings, places; Michelle, 19 Dec 2026): queued, applied on approval, written to
/// data.js, checked against the records, and covered by backups.
#[tokio::test]
async fn map_entries_go_through_the_queue_and_into_data_js() {
    let Some(t) = setup().await else { return };
    let a = t.seeded("TLR").await.legacy_hash;
    let b = t.seeded("D").await.legacy_hash;
    let res = |no: &str, rids: Value| {
        json!({"kind": "resident", "key": no, "entry": {"no": no, "n": "James Kent", "pl": "Franklin Twp., Bergen Co.",
            "cls": "R", "yr": "1781", "lv": "twp", "tk": "franklin", "rids": rids}})
    };
    // Refused before queuing: a record that does not exist, a ring on a resident that is not there, bad markup.
    let out = t
        .mcp
        .propose(
            "save_map_entries",
            map(json!({"entries": [res("B9", json!(["snot-a-record"]))]})),
            &client_parts(&t.user),
        )
        .await;
    assert!(err_text(out).contains("no active record"));
    let out = t
        .mcp
        .propose(
            "save_map_entries",
            map(json!({"entries": [{"kind": "haplogroup", "key": "r:Z9", "entry": {"c": "EB"}}]})),
            &client_parts(&t.user),
        )
        .await;
    assert!(err_text(out).contains("no resident Z9"));
    let mut bad = res("B9", json!([]));
    bad["entry"]["html"] = json!("<p onclick=\"x()\">a</p>");
    let out = t
        .mcp
        .propose(
            "save_map_entries",
            map(json!({"entries": [bad]})),
            &client_parts(&t.user),
        )
        .await;
    assert!(err_text(out).contains("not allowed"));

    // Queued: nothing on the page until approved.
    let p = propose(
        &t,
        "save_map_entries",
        json!({"entries": [
            res("B9", json!([a, b])),
            {"kind": "haplogroup", "key": "r:B9", "entry": {"c": "EB"}},
            {"kind": "haplogroup", "key": "m:G", "entry": {"c": "R"}},
            {"kind": "place", "key": "ponds", "entry": {"n": "Ponds", "lat": 41.024, "lon": -74.243, "approx": true,
                "html": "<p><b>Ponds</b> (now Oakland)</p>"}}
        ], "batch": "Map data"}),
    )
    .await["proposal_id"]
        .as_i64()
        .unwrap();
    assert!(!t.page().await.contains_key("MAPRES"));
    let out = gate::run_approval(&t.mcp.st, &t.user, &[p]).await.unwrap();
    assert_eq!(out[0].status, "applied", "{:?}", out[0]);
    let page = t.page().await;
    assert_eq!(page["MAPRES"][0]["no"], "B9");
    assert_eq!(page["MAPRES"][0]["rids"], json!([a, b]));
    assert_eq!(page["MAPHG"], json!({"r:B9": "EB", "m:G": "R"}));
    assert_eq!(page["MAPPLACES"][0]["n"], "Ponds");
    assert_eq!(
        t.count(&format!("SELECT count(*) FROM audit_log WHERE entity='map_entry' AND entity_id='resident:B9' AND action='create' AND proposal_id={p}")).await,
        1,
        "the change is audited and tagged with its proposal"
    );
    let backup = crate::ops::backup(
        &mut t.pool.acquire().await.unwrap(),
        "manual",
        Some(t.user.id),
    )
    .await
    .unwrap();

    // A resident with a ring cannot go alone; replacing keeps its place; a removed record drops out of its links.
    let out = t
        .mcp
        .propose(
            "remove_map_entries",
            map(json!({"entries": [{"kind": "resident", "key": "B9"}]})),
            &client_parts(&t.user),
        )
        .await;
    assert!(err_text(out).contains("no resident B9"));
    let mut changed = res("B9", json!([a, b]));
    changed["entry"]["yr"] = json!("1781-1790");
    ok_v(
        t.mcp
            .save_map_entries(
                Parameters(serde_json::from_value(json!({"entries": [changed]})).unwrap()),
                t.p(),
            )
            .await,
    );
    ok_v(t.mcp.delete_record(delete(&b, true), t.p()).await);
    let page = t.page().await;
    assert_eq!(page["MAPRES"].as_array().unwrap().len(), 1);
    assert_eq!(page["MAPRES"][0]["yr"], "1781-1790");
    assert_eq!(page["MAPRES"][0]["rids"], json!([a]));
    ok_v(
        t.mcp
            .remove_map_entries(
                Parameters(
                    serde_json::from_value(json!({"entries": [
                    {"kind": "haplogroup", "key": "r:B9"}, {"kind": "resident", "key": "B9"},
                    {"kind": "haplogroup", "key": "m:G"}, {"kind": "place", "key": "ponds"}]}))
                    .unwrap(),
                ),
                t.p(),
            )
            .await,
    );
    let page = t.page().await;
    assert!(
        !page.contains_key("MAPRES")
            && !page.contains_key("MAPHG")
            && !page.contains_key("MAPPLACES")
    );

    // The backup puts the entries back as they were.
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
    let page = t.page().await;
    assert_eq!(page["MAPRES"][0]["yr"], "1781");
    assert_eq!(page["MAPRES"][0]["rids"], json!([a, b]));
    assert_eq!(page["MAPHG"], json!({"r:B9": "EB", "m:G": "R"}));
    t.done().await;
}

/// An added lettered property marker (marker O, 19 Dec 2026): joins the page's lettered places, records can be filed at
/// it, and it cannot take an original letter or go while a record is filed there.
#[tokio::test]
async fn an_added_lettered_marker_joins_the_places() {
    let Some(t) = setup().await else { return };
    let o = json!({"kind": "letter", "key": "O", "entry": {"k": "O", "g": "Other", "b": "tag", "lat": 41.075, "lon": -74.275,
        "t": "Rodolphus Kent 1800", "src": "Bergen mortgage, 1803", "nb": "Exact location undetermined.",
        "lab": ["Rodolphus Kent 1800", 14, 4]}});
    let mut taken = o.clone();
    taken["key"] = json!("A");
    taken["entry"]["k"] = json!("A");
    let out = t
        .mcp
        .propose(
            "save_map_entries",
            map(json!({"entries": [taken]})),
            &client_parts(&t.user),
        )
        .await;
    assert!(err_text(out).contains("already a lettered place"));
    let out = t
        .mcp
        .propose(
            "save_map_entries",
            map(json!({"entries": [{"kind": "haplogroup", "key": "m:O", "entry": {"c": "R"}}]})),
            &client_parts(&t.user),
        )
        .await;
    assert!(err_text(out).contains("no marker O"));
    // A record cannot name O before the marker exists.
    let rec = t.seeded("TLR").await.legacy_hash;
    let (e, _) = res(t
        .mcp
        .update_record(update(&rec, json!({"lettered_place": "O"})), t.p())
        .await);
    assert!(e);

    let p = propose(&t, "save_map_entries", json!({"entries": [o]})).await["proposal_id"]
        .as_i64()
        .unwrap();
    assert_eq!(
        gate::run_approval(&t.mcp.st, &t.user, &[p]).await.unwrap()[0].status,
        "applied"
    );
    let page = t.page().await;
    let r = page["R"].as_array().unwrap();
    let last = r.last().unwrap();
    assert_eq!(last["k"], "O");
    assert_eq!(last["items"], json!([]));
    assert_eq!(last["nb"], "Exact location undetermined.");
    assert!(last.get("lab").is_none());
    assert_eq!(page["LBL"]["O"], json!(["Rodolphus Kent 1800", 14, 4]));
    assert!(!page.contains_key("MAPPLACES"));

    ok_v(
        t.mcp
            .update_record(update(&rec, json!({"lettered_place": "O"})), t.p())
            .await,
    );
    assert!(
        t.record(&rec)
            .await
            .marker_keys
            .contains(&"m:O".to_string())
    );
    let out = t
        .mcp
        .propose(
            "remove_map_entries",
            map(json!({"entries": [{"kind": "letter", "key": "O"}]})),
            &client_parts(&t.user),
        )
        .await;
    assert!(err_text(out).contains("filed at this marker"));
    t.done().await;
}
