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
