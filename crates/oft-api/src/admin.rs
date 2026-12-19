//! The approval page (/admin/approvals): where proposed record changes are approved or rejected.
//! Signed in with Google (the same redirect as the connector) into a browser cookie session that is
//! separate from connector tokens. A connector token has no way to reach any of this; there is no
//! approve tool. Every form carries a per-session CSRF token and the cookie is SameSite=Lax (Strict is dropped on the redirect back from Google).

use axum::{
    body::Bytes,
    extract::{Query, State},
    http::{HeaderMap, HeaderValue, StatusCode, header},
    response::{Html, IntoResponse, Redirect, Response},
};
use oft_db::queue::{self, Batch, Proposal};
use reqwest::Url;
use serde::Deserialize;
use serde_json::Value;

use crate::{
    AppState,
    auth::{ADMIN_CLIENT, GOOGLE_AUTH, esc, hash, page, random_token},
    mcp::gate::{self, DESTRUCTIVE},
};

const CSS: &str = include_str!("admin.css");
const COOKIE: &str = "oft_admin";

fn cookie_value(h: &HeaderMap) -> Option<String> {
    h.get(header::COOKIE)?
        .to_str()
        .ok()?
        .split(';')
        .filter_map(|p| p.trim().split_once('='))
        .find(|(k, _)| *k == COOKIE)
        .map(|(_, v)| v.to_string())
}

fn secure(st: &AppState) -> &'static str {
    if st.base_url.starts_with("https://") {
        "; Secure"
    } else {
        ""
    }
}

fn html(body: String) -> Response {
    let mut r = Html(body).into_response();
    let h = r.headers_mut();
    h.insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    h.insert(
        header::CONTENT_SECURITY_POLICY,
        HeaderValue::from_static("default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"),
    );
    r
}

/// Starts sign-in: Google (or the local development login).
pub async fn login(State(st): State<AppState>) -> Response {
    let mut c = match st.pool.acquire().await {
        Ok(c) => c,
        Err(_) => return StatusCode::SERVICE_UNAVAILABLE.into_response(),
    };
    if let Some(email) = &st.dev_login_email {
        return finish_login(&st, &mut c, email).await;
    }
    let Some(g) = &st.google else {
        return page(
            StatusCode::SERVICE_UNAVAILABLE,
            "Sign-in is not configured on this server.",
        );
    };
    let rid = random_token();
    let req = oft_db::OAuthRequest {
        client_id: ADMIN_CLIENT.into(),
        redirect_uri: format!("{}/admin/approvals", st.base_url),
        code_challenge: "-".into(),
        client_state: None,
        user_id: None,
    };
    if oft_db::oauth_save_request(&mut c, &hash(&rid), &req)
        .await
        .is_err()
    {
        return StatusCode::SERVICE_UNAVAILABLE.into_response();
    }
    let url = Url::parse_with_params(
        GOOGLE_AUTH,
        &[
            ("client_id", g.client_id.as_str()),
            (
                "redirect_uri",
                &format!("{}/oauth/google/callback", st.base_url),
            ),
            ("response_type", "code"),
            ("scope", "openid email"),
            ("state", &rid),
            ("prompt", "select_account"),
        ],
    )
    .expect("static url");
    Redirect::to(url.as_str()).into_response()
}

/// After Google (or the development login) names the person: only an approver gets a session.
pub async fn finish_login(
    st: &AppState,
    c: &mut oft_db::sqlx::PgConnection,
    email: &str,
) -> Response {
    let email = email.to_lowercase();
    if !st.approver_emails.contains(&email) || !st.admin_emails.contains(&email) {
        tracing::warn!(
            email,
            "approval page sign-in refused: not in APPROVER_EMAILS"
        );
        return page(
            StatusCode::FORBIDDEN,
            &format!("{email} is not an approver for this site."),
        );
    }
    let Ok(user) = oft_db::upsert_user(c, &email, "", "admin", true).await else {
        return StatusCode::SERVICE_UNAVAILABLE.into_response();
    };
    let token = random_token();
    if queue::save_admin_session(c, &hash(&token), user.id, &random_token())
        .await
        .is_err()
    {
        return StatusCode::SERVICE_UNAVAILABLE.into_response();
    }
    let mut r = Redirect::to("/admin/approvals").into_response();
    r.headers_mut().insert(
        header::SET_COOKIE,
        HeaderValue::from_str(&format!(
            "{COOKIE}={token}; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=28800{}",
            secure(st)
        ))
        .expect("ascii"),
    );
    r
}

/// The signed-in approver and the session's form token. `Err` means the database could not be
/// reached: that is not the same as being signed out, and must not show the sign-in page.
async fn session(st: &AppState, h: &HeaderMap) -> Result<Option<(oft_db::User, String)>, ()> {
    let Some(tok) = cookie_value(h) else {
        tracing::info!("approval page: no session cookie sent, showing sign-in");
        return Ok(None);
    };
    let mut c = st.pool.acquire().await.map_err(|e| {
        tracing::warn!("approval page: session lookup could not get a connection: {e}");
    })?;
    let found = queue::admin_session(&mut c, &hash(&tok))
        .await
        .map_err(|e| tracing::warn!("approval page: session lookup failed: {e}"))?;
    let Some((u, csrf)) = found else {
        tracing::info!("approval page: session cookie unknown or expired, showing sign-in");
        return Ok(None);
    };
    // Removing an address from either list ends its power at the next click.
    Ok(
        (st.approver_emails.contains(&u.email) && st.admin_emails.contains(&u.email))
            .then_some((u, csrf)),
    )
}

fn busy_page() -> Response {
    let mut r = html(format!(
        "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>Busy</title><style>{CSS}</style>\
         <main class=wrap style='padding-top:48px'><h1 style='color:var(--ink)'>The site is busy</h1>\
         <p>You are still signed in. The database did not answer in time. Wait a moment, then reload this page.</p></main>"
    ));
    *r.status_mut() = StatusCode::SERVICE_UNAVAILABLE;
    r
}

fn sign_in_page() -> Response {
    html(format!(
        "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>Sign in</title><style>{CSS}</style>\
         <main class=wrap style='padding-top:48px'><h1 style='color:var(--ink)'>Pending record changes</h1>\
         <p>Sign in with Google to review proposed changes.</p><p><a class=btn href=/admin/login>Sign in</a></p></main>"
    ))
}

#[derive(Deserialize)]
pub struct ViewQ {
    view: Option<String>,
    done: Option<String>,
}

// ---------- time and text ----------

/// US Eastern time (EST/EDT by the current rule), as Michelle reads times.
fn eastern(t: chrono::DateTime<chrono::Utc>) -> String {
    use chrono::{Datelike, Duration, NaiveDate, TimeZone, Weekday};
    let nth_sunday = |y, m, n: i64| {
        let first = NaiveDate::from_ymd_opt(y, m, 1).unwrap();
        let to_sun = (7 + Weekday::Sun.num_days_from_monday() as i64
            - first.weekday().num_days_from_monday() as i64)
            % 7;
        first + Duration::days(to_sun + 7 * (n - 1))
    };
    let y = t.year();
    let start = chrono::Utc.from_utc_datetime(&nth_sunday(y, 3, 2).and_hms_opt(7, 0, 0).unwrap());
    let end = chrono::Utc.from_utc_datetime(&nth_sunday(y, 11, 1).and_hms_opt(6, 0, 0).unwrap());
    let (off, z) = if t >= start && t < end {
        (-4, "EDT")
    } else {
        (-5, "EST")
    };
    format!(
        "{} {z}",
        (t + Duration::hours(off)).format("%-d %b %Y, %-I:%M %p")
    )
}

fn age_days(t: chrono::DateTime<chrono::Utc>) -> i64 {
    (chrono::Utc::now() - t).num_days()
}

fn id8(id: &str) -> String {
    if id.len() > 8 && id.is_char_boundary(8) {
        format!("{}…", &id[..8])
    } else {
        id.to_string()
    }
}

/// A short id that opens to the full id.
fn idc(id: &str) -> String {
    if id.len() <= 9 {
        return format!("<code>{}</code>", esc(id));
    }
    format!(
        "<details class=id><summary><code title='{f}'>{}</code></summary><code>{f}</code></details>",
        esc(&id8(id)),
        f = esc(id)
    )
}

/// A value, with long text cut and the whole text one click away.
fn val(v: &Value, class: &str) -> String {
    let s = match v {
        Value::Null => String::new(),
        Value::String(s) => s.clone(),
        o => serde_json::to_string_pretty(o).unwrap_or_default(),
    };
    if s.is_empty() {
        return "<span class=empty>(empty)</span>".into();
    }
    let n = s.chars().count();
    if n <= 220 {
        return format!("<span class='v {class}'>{}</span>", esc(&s));
    }
    let head: String = s.chars().take(160).collect();
    format!(
        "<details class=more><summary><span class='v {class}'>{}…</span> Show all ({n} characters)</summary><span class='v {class}'>{}</span></details>",
        esc(&head),
        esc(&s)
    )
}

fn tag(s: &str) -> &'static str {
    match s {
        "pending" => "<span class='tag t-pend'>Pending</span>",
        "stale" => "<span class='tag t-stale'>Stale: record changed</span>",
        "applied" => "<span class='tag t-ok'>Applied</span>",
        "rejected" => "<span class='tag t-rej'>Rejected</span>",
        _ => "<span class='tag t-fail'>Failed</span>",
    }
}

fn action(tool: &str) -> &'static str {
    match tool {
        "create_record" | "add_name_rows" | "load_name_rows" => "Add",
        "save_map_entries" => "Add or replace",
        "update_record"
        | "set_record_listed"
        | "update_township_history"
        | "save_profile"
        | "save_family_group"
        | "update_name_row"
        | "set_visibility" => "Update",
        "delete_record"
        | "delete_profile"
        | "delete_family_group"
        | "remove_name_rows"
        | "remove_map_entries" => "Delete",
        "assign_records" | "reassign_records" => "Assign",
        "unassign_records" => "Unassign",
        "import_research" | "restore_backup" => "Replace",
        _ => "Change",
    }
}

/// One name row as a plain line for the approval page: the name as the index will show it, its part, the quoted
/// words, and any source or surname note.
fn name_line(row: &Value) -> String {
    let t = |k: &str| row[k].as_str().unwrap_or("");
    let name = if let Some(sn) = row.get("sn") {
        let s = sn["s"].as_str().unwrap_or("");
        let sur = match sn["st"].as_str() {
            Some("e") => format!("[{s}]"),
            Some("q") => format!("[{s}?]"),
            Some("u") => "[-?-]".to_string(),
            _ => s.to_string(),
        };
        format!("{} {sur}", t("g"))
    } else if !t("h").is_empty() {
        t("h").to_string()
    } else {
        format!("Kent, {}", t("g"))
    };
    let part = match t("p") {
        "neighbour" => "Neighbour",
        "former" => "Former owner",
        "witness" => "Witness",
        "named" => "Named only",
        "allottee" => "Allottee",
        "lotholder" => "Former lot holder",
        "devisee" => "Devisee or legatee",
        "heir" => "Heir",
        "executor" => "Executor",
        "administrator" => "Administrator",
        "chainbearer" => "Chain bearer",
        "remainderman" => "Remainderman",
        _ => "",
    };
    let mut out = name;
    if !part.is_empty() {
        out.push_str(&format!(" · {part}"));
    }
    if !t("t").is_empty() {
        out.push_str(&format!(" · “{}”", t("t")));
    }
    if row["b"] == "o" {
        out.push_str(&format!(
            " · research reference ({})",
            row["c"]["k"].as_str().unwrap_or("")
        ));
    }
    if let Some(sn) = row.get("sn")
        && sn["st"] != "w"
    {
        match sn["b"].as_str() {
            Some(b) => out.push_str(&format!(" · surname evidence: {b}")),
            None => out.push_str(" · surname not established"),
        }
    }
    if let Some(ss) = row.get("ss") {
        out.push_str(&format!(
            " · secondary source ({})",
            ss["k"].as_str().unwrap_or("")
        ));
    }
    out
}

/// One map entry as a plain line for the approval page.
fn map_line(kind: &str, key: &str, e: &Value) -> String {
    let t = |k: &str| e[k].as_str().unwrap_or("");
    match kind {
        "resident" => {
            let lv = match t("lv") {
                "mk" => format!("at lettered place {} (in its township box)", t("mk")),
                "twp" => format!("township only ({})", t("tk")),
                "cty" => format!("county only ({})", t("ck")),
                "pt" => format!("approximate point {}, {}", e["lat"], e["lon"]),
                "out" => "outside the mapped area (layer note only)".into(),
                o => o.to_string(),
            };
            let n = e["rids"].as_array().map_or(0, Vec::len);
            format!(
                "Early Resident {key}: {} {} · {} · {lv} · {n} supporting record(s){}",
                t("n"),
                t("yr"),
                t("pl"),
                if e.get("html").is_some() {
                    " · with pop-up note"
                } else {
                    ""
                }
            )
        }
        "haplogroup" => {
            let c = match t("c") {
                "R" => "Haplogroup R",
                "EA" => "Haplogroup E: Branch A",
                "EB" => "Haplogroup E: Branch B",
                "O" => "Haplogroup: Other",
                o => o,
            };
            let on = match key.split_once(':') {
                Some(("m", l)) => format!("marker {l}"),
                Some(("r", n)) => format!("Early Resident {n}"),
                _ => key.to_string(),
            };
            format!("{c} ring on {on}")
        }
        "letter" => format!(
            "Lettered property marker {key}: {} · {} · at {}, {} · {} · source: {}{}",
            t("t"),
            match t("b") {
                "deed" => "place named in the record",
                "tag" => "approximate locality",
                "twp" => "township only",
                o => o,
            },
            e["lat"],
            e["lon"],
            t("nb"),
            t("src"),
            match e["rids"].as_array().map_or(0, Vec::len) {
                0 => String::new(),
                n => format!(" · also shows {n} existing record(s); the records are not changed"),
            }
        ),
        _ => format!(
            "Place {key}: {} at {}, {}{}",
            t("n"),
            e["lat"],
            e["lon"],
            if e["approx"] == true {
                " (approximate)"
            } else {
                ""
            }
        ),
    }
}

fn yn(v: &Value) -> &'static str {
    match v.as_bool() {
        Some(true) => "Listed: Yes",
        Some(false) => "Listed: No",
        None => "Listed: (unknown)",
    }
}

/// (record, field, before, after) rows of a proposal, as the page shows them.
fn rows(p: &Proposal) -> Vec<(String, String, String, String)> {
    let target = p
        .targets
        .as_array()
        .and_then(|t| t.first())
        .and_then(|t| t[1].as_str())
        .map(idc)
        .unwrap_or_else(|| "<span class=ex>(new or whole site)</span>".into());
    let null = Value::Null;
    let before = p.before.as_ref().unwrap_or(&null);
    let prop = p.proposed.as_ref().unwrap_or(&null);
    match p.tool.as_str() {
        "update_record" => prop["fields"]
            .as_object()
            .into_iter()
            .flatten()
            .map(|(k, v)| (target.clone(), esc(k), val(&before["fields"][k.as_str()], "b4"), val(v, "af")))
            .collect(),
        "add_name_rows" => prop["rows"]
            .as_array()
            .into_iter()
            .flatten()
            .map(|r| (target.clone(), "name row (new)".into(), "<span class=empty>(none)</span>".into(), val(&Value::String(name_line(r)), "af")))
            .collect(),
        "update_name_row" => vec![(
            target,
            "name row".into(),
            val(&Value::String(name_line(&before["row"])), "b4"),
            val(&Value::String(name_line(&prop["row"])), "af"),
        )],
        "remove_name_rows" => before
            .as_array()
            .into_iter()
            .flatten()
            .map(|r| {
                (
                    idc(r["page_id"].as_str().unwrap_or("")),
                    "name row".into(),
                    val(&Value::String(name_line(&r["row"])), "b4"),
                    "<span class=ex>Removed from the index. No record changes.</span>".into(),
                )
            })
            .collect(),
        "load_name_rows" => {
            let all: Vec<String> = prop["rows"]
                .as_array()
                .into_iter()
                .flatten()
                .map(|r| format!("{}  ·  record {}", name_line(r), r["r"].as_str().unwrap_or("")))
                .collect();
            let parts = prop["rows"].as_array().map_or(0, |a| a.iter().filter(|r| r.get("p").is_some()).count());
            let sn = prop["rows"].as_array().map_or(0, |a| a.iter().filter(|r| r.get("sn").is_some()).count());
            let refs = prop["rows"].as_array().map_or(0, |a| a.iter().filter(|r| r["b"] == "o").count());
            vec![(
                "<span class=ex>(whole Name Index)</span>".into(),
                "first load of name rows".into(),
                "<span class=empty>(no name rows yet)</span>".into(),
                format!(
                    "<span class='v af'>{} name rows for {} records ({} with a part such as Neighbour or Devisee, {} with a surname status, {} research reference(s)). No record text changes. The index should look the same as it does now except where a row has a part, status or source.</span>\
                     <details class=id><summary>Show every line</summary><pre style='max-height:420px;overflow:auto;white-space:pre-wrap'>{}</pre></details>",
                    all.len(),
                    p.targets.as_array().map_or(0, Vec::len),
                    parts,
                    sn,
                    refs,
                    esc(&all.join("\n"))
                ),
            )]
        }
        "save_map_entries" => {
            let old = |k: &str, key: &str| {
                before.as_array().into_iter().flatten().find(|b| b["kind"] == k && b["key"] == key).map(|b| b["entry"].clone())
            };
            prop["entries"]
                .as_array()
                .into_iter()
                .flatten()
                .map(|m| {
                    let (k, key) = (m["kind"].as_str().unwrap_or(""), m["key"].as_str().unwrap_or(""));
                    let b4 = match old(k, key) {
                        Some(o) => val(&Value::String(map_line(k, key, &o)), "b4"),
                        None => "<span class=empty>(none)</span>".into(),
                    };
                    (
                        esc(&format!("{k} {key}")),
                        "map entry".into(),
                        b4,
                        format!(
                            "{}<details class=id><summary>Show the entry</summary><pre style='max-height:420px;overflow:auto;white-space:pre-wrap'>{}</pre></details>",
                            val(&Value::String(map_line(k, key, &m["entry"])), "af"),
                            esc(&serde_json::to_string_pretty(&m["entry"]).unwrap_or_default())
                        ),
                    )
                })
                .collect()
        }
        "remove_map_entries" => before
            .as_array()
            .into_iter()
            .flatten()
            .map(|b| {
                let (k, key) = (b["kind"].as_str().unwrap_or(""), b["key"].as_str().unwrap_or(""));
                (
                    esc(&format!("{k} {key}")),
                    "map entry".into(),
                    val(&Value::String(map_line(k, key, &b["entry"])), "b4"),
                    "<span class=ex>Removed from the map layer. No record changes.</span>".into(),
                )
            })
            .collect(),
        "set_record_listed" => vec![(
            target,
            "listed flag".into(),
            val(&Value::String(format!("{}\n{} {}\n{}", yn(&before["listed"]), before["shown"]["year"].as_str().unwrap_or(""), before["shown"]["type"].as_str().unwrap_or(""), before["shown"]["citation"].as_str().unwrap_or(""))), "b4"),
            val(&Value::String(format!("{}\nOnly the flag changes; the record's text, place and id stay as they are.", yn(&prop["listed"]))), "af"),
        )],
        "delete_record" => vec![(
            target,
            "whole record".into(),
            val(&Value::String(format!("{} {}\n{}\n{}", before["shown"]["year"].as_str().unwrap_or(""), before["shown"]["type"].as_str().unwrap_or(""), before["shown"]["citation"].as_str().unwrap_or(""), before["shown"]["details"].as_str().unwrap_or(""))), "b4"),
            "<span class=ex>Removed from the map. The text stays in the database and in backups.</span>".into(),
        )],
        _ => vec![(target, esc(&p.tool), val(before, "b4"), val(prop, "af"))],
    }
}

pub(crate) fn proposal_rows(p: &Proposal, with_check: bool) -> String {
    let rs = rows(p);
    let mut out = String::new();
    for (i, (rec, field, b, a)) in rs.iter().enumerate() {
        let ck = if with_check && p.status == "pending" && i == 0 {
            format!(
                "<input type=checkbox name=ids value={} aria-label='Select change {}'>",
                p.id, p.id
            )
        } else {
            String::new()
        };
        let st = if i == 0 {
            let mut s = tag(&p.status).to_string();
            if !p.note.is_empty() {
                s += &format!("<div class=ex>{}</div>", esc(&p.note));
            }
            s
        } else {
            String::new()
        };
        let lead = if i == 0 {
            format!(
                "<span class=act>{}</span><div class=ex>P-{}</div><div class=ex>{}</div>",
                action(&p.tool),
                p.id,
                esc(&p.summary)
            )
        } else {
            String::new()
        };
        out += &format!(
            "<tr><td class=ck>{ck}</td><td>{lead}</td><td>{rec}</td><td>{field}</td><td>{b}</td><td>{a}</td><td>{st}</td></tr>"
        );
    }
    out
}

const HEAD: &str = "<th>Select</th><th>Change</th><th>Record</th><th>Field</th><th>Before</th><th>After</th><th>Status</th>";

fn layout(user: &oft_db::User, csrf: &str, msg: &str, inner: String) -> Response {
    html(format!(
        "<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>Pending record changes</title>\
         <style>{CSS}</style>\
         <script>new MutationObserver(()=>{{for(const c of document.querySelectorAll('.stack td:not([data-l])')){{let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}}}).observe(document,{{childList:true,subtree:true}})</script>\
         </head><body><header class=top><div class=wrap><h1>Pending record changes</h1>\
         <p class=who>Signed in as {} (approver). Only you can approve or reject. Proposals come from connected Claude sessions; none goes live until you approve it here. \
         <form method=post action=/admin/logout style='display:inline'><input type=hidden name=csrf value='{}'><button style='min-height:32px;margin-left:8px'>Sign out</button></form></p></div></header>\
         <main class=wrap>{}{inner}</main><footer><div class=wrap>ourfamilytree.net approval queue. Approving here changes records only; website code goes live only on the exact publish phrase.</div></footer></body></html>",
        esc(&user.email),
        esc(csrf),
        if msg.is_empty() {
            String::new()
        } else {
            format!("<div class=msg role=status>{}</div>", esc(msg))
        },
    ))
}

pub async fn approvals(
    State(st): State<AppState>,
    headers: HeaderMap,
    Query(q): Query<ViewQ>,
) -> Response {
    let (user, csrf) = match session(&st, &headers).await {
        Ok(Some(v)) => v,
        Ok(None) => return sign_in_page(),
        Err(()) => return busy_page(),
    };
    let mut c = match st.pool.acquire().await {
        Ok(c) => c,
        Err(_) => return StatusCode::SERVICE_UNAVAILABLE.into_response(),
    };
    let (Ok(batches), Ok(props)) = (queue::batches(&mut c).await, queue::proposals(&mut c).await)
    else {
        return StatusCode::SERVICE_UNAVAILABLE.into_response();
    };
    let view = q.view.as_deref().unwrap_or("pending");
    let old_batch = |b: &Batch| age_days(b.created_at) > 30;
    let count = |s: &str| props.iter().filter(|p| p.status == s).count();
    let old = props
        .iter()
        .filter(|p| {
            p.status == "pending" && batches.iter().any(|b| b.id == p.batch_id && old_batch(b))
        })
        .count();
    let open_batches = batches
        .iter()
        .filter(|b| {
            props
                .iter()
                .any(|p| p.batch_id == b.id && p.status == "pending")
        })
        .count();
    let shown = |p: &Proposal, b: &Batch| match view {
        "all" => true,
        "old" => p.status == "pending" && old_batch(b),
        "stale" => p.status == "stale",
        "done" => matches!(p.status.as_str(), "applied" | "rejected" | "failed"),
        _ => matches!(p.status.as_str(), "pending" | "stale"),
    };
    let seg: String = [
        ("pending", "Waiting for you"),
        ("old", "Older than 30 days"),
        ("stale", "Stale"),
        ("done", "Applied or rejected"),
        ("all", "All"),
    ]
    .iter()
    .map(|(k, t)| {
        format!(
            "<a href='/admin/approvals?view={k}'{}>{t}</a>",
            if *k == view { " aria-current=page" } else { "" }
        )
    })
    .collect();
    let mut out = format!(
        "<div class=rules>\
         <div><b>Check before applying</b>Each record is compared with its state when the proposal was prepared. A record that has changed since is skipped and marked stale.</div>\
         <div><b>Backup first</b>An automatic backup of all records is taken before any approved change is applied.</div>\
         <div><b>Full history</b>Every change keeps its complete before and after values, who proposed it, from which connected app, and your approval.</div>\
         <div><b>Not a website publish</b>Approving here changes records only.</div></div>\
         <div class=figs><div><b>{}</b>pending changes</div><div><b>{open_batches}</b>batches</div><div class=old><b>{old}</b>older than 30 days</div><div class=st><b>{}</b>stale (not applied)</div></div>\
         <div class=bar><span class=note style='margin:0'>Show:</span><div class=seg>{seg}</div></div>",
        count("pending"),
        count("stale"),
    );
    let mut any = false;
    for b in &batches {
        let mine: Vec<&Proposal> = props
            .iter()
            .filter(|p| p.batch_id == b.id && shown(p, b))
            .collect();
        if mine.is_empty() {
            continue;
        }
        any = true;
        let pend: Vec<String> = props
            .iter()
            .filter(|p| p.batch_id == b.id && p.status == "pending")
            .map(|p| p.id.to_string())
            .collect();
        let a = age_days(b.created_at);
        let label = if b.session_label.is_empty() {
            "not given".to_string()
        } else {
            b.session_label.clone()
        };
        let app = if b.client_name.is_empty() {
            "unknown app".to_string()
        } else {
            b.client_name.clone()
        };
        out += &format!(
            "<section class=batch><form method=post action=/admin/decide><input type=hidden name=csrf value='{}'><input type=hidden name=all value='{}'>\
             <div class=bh><div><h2>{}</h2><div class=meta>B-{} · prepared {} ({a} {}) · proposed by {} via {} · session: <span class=self>{} (self-reported)</span></div>{}</div>",
            esc(&csrf),
            pend.join(","),
            esc(&b.title),
            b.id,
            eastern(b.created_at),
            if a == 1 { "day ago" } else { "days ago" },
            esc(b.proposer_email.as_deref().unwrap_or("?")),
            esc(&app),
            esc(&label),
            if a > 30 && !pend.is_empty() {
                "<span class='tag t-old'>Older than 30 days</span>"
            } else {
                ""
            },
        );
        if !pend.is_empty() {
            out += &format!(
                "<div class=bact><button class=pri name=action value=approve_all>Approve whole batch ({})</button><button name=action value=reject_all>Reject batch</button></div>",
                pend.len()
            );
        }
        out += &format!(
            "</div><div class=scroll><table class=stack><thead><tr>{HEAD}</tr></thead><tbody>"
        );
        for p in mine {
            out += &proposal_rows(p, true);
        }
        out += "</tbody></table></div>";
        if !pend.is_empty() {
            out += "<div class=bar style='padding:10px 16px'><button class=pri name=action value=approve_sel>Approve selected</button><button name=action value=reject_sel>Reject selected</button></div>";
        }
        out += "</form></section>";
    }
    if !any {
        out += "<p class=note>Nothing to show in this view.</p>";
    }
    let hist: Vec<&Proposal> = props
        .iter()
        .filter(|p| matches!(p.status.as_str(), "applied" | "rejected" | "failed"))
        .collect();
    if view != "done" && view != "all" && !hist.is_empty() {
        out += "<details class=hist><summary>History of applied and rejected changes</summary><div class=scroll><table class=stack><thead><tr>";
        out += &format!("{HEAD}</tr></thead><tbody>");
        for p in hist.iter().rev() {
            out += &proposal_rows(p, false);
        }
        out += "</tbody></table></div></details>";
    }
    // Complete audit values of applied changes.
    if view == "done" || view == "all" {
        for p in props.iter().filter(|p| p.status == "applied") {
            if let Some(a) = p.result.as_ref().and_then(|r| r.get("audit")) {
                out += &format!(
                    "<details class=hist style='margin-bottom:10px'><summary>P-{}: complete before and after (audit)</summary><pre>{}</pre></details>",
                    p.id,
                    esc(&serde_json::to_string_pretty(a).unwrap_or_default())
                );
            }
        }
    }
    layout(&user, &csrf, q.done.as_deref().unwrap_or(""), out)
}

// ---------- deciding ----------

fn form_pairs(body: &[u8]) -> Vec<(String, String)> {
    let b = String::from_utf8_lossy(body);
    Url::parse(&format!("http://x/?{b}"))
        .map(|u| {
            u.query_pairs()
                .map(|(k, v)| (k.into_owned(), v.into_owned()))
                .collect()
        })
        .unwrap_or_default()
}

fn ids_of(pairs: &[(String, String)], key: &str) -> Vec<i64> {
    pairs
        .iter()
        .filter(|(k, _)| k == key)
        .flat_map(|(_, v)| {
            v.split(',')
                .filter_map(|x| x.trim().parse().ok())
                .collect::<Vec<i64>>()
        })
        .collect()
}

pub async fn decide(State(st): State<AppState>, headers: HeaderMap, body: Bytes) -> Response {
    let (user, csrf) = match session(&st, &headers).await {
        Ok(Some(v)) => v,
        Ok(None) => return sign_in_page(),
        Err(()) => return busy_page(),
    };
    let pairs = form_pairs(&body);
    let get = |k: &str| {
        pairs
            .iter()
            .find(|(a, _)| a == k)
            .map(|(_, v)| v.as_str())
            .unwrap_or("")
    };
    if get("csrf") != csrf {
        return page(
            StatusCode::FORBIDDEN,
            "This form has expired. Go back to the approval page and try again.",
        );
    }
    let act = get("action");
    let (approve, ids) = match act {
        "approve_all" => (true, ids_of(&pairs, "all")),
        "reject_all" => (false, ids_of(&pairs, "all")),
        "approve_sel" => (true, ids_of(&pairs, "ids")),
        "reject_sel" => (false, ids_of(&pairs, "ids")),
        "approve" => (true, ids_of(&pairs, "ids")),
        "reject" => (false, ids_of(&pairs, "ids")),
        _ => return Redirect::to("/admin/approvals").into_response(),
    };
    if ids.is_empty() {
        return layout(&user, &csrf, "Nothing was selected.", String::new());
    }
    let mut c = match st.pool.acquire().await {
        Ok(c) => c,
        Err(_) => return StatusCode::SERVICE_UNAVAILABLE.into_response(),
    };
    let mut props = vec![];
    for id in &ids {
        if let Ok(Some(p)) = queue::proposal(&mut c, *id).await
            && p.status == "pending"
        {
            props.push(p);
        }
    }
    drop(c);
    if props.is_empty() {
        return layout(&user, &csrf, "Nothing pending was selected.", String::new());
    }
    // Final confirmation: a batch (more than one change) or any removal or replacement must be reviewed
    // and confirmed on a second page. Decided here, never by the browser.
    let needs_review = approve
        && (props.len() > 1 || props.iter().any(|p| DESTRUCTIVE.contains(&p.tool.as_str())));
    let confirmed = get("confirmed") == "1";
    if !confirmed || (needs_review && get("reviewed") != "on") {
        let mut s = format!(
            "<div class=conf><h2 style='margin-top:0'>{} {} {}?</h2>",
            if approve { "Approve" } else { "Reject" },
            props.len(),
            if props.len() == 1 {
                "change"
            } else {
                "changes"
            }
        );
        if confirmed && needs_review {
            s += "<p class=msg>Tick the box to confirm you have reviewed every change.</p>";
        }
        s += &format!("<div class=scroll><table class=stack><thead><tr>{HEAD}</tr></thead><tbody>");
        for p in &props {
            s += &proposal_rows(p, false);
        }
        s += "</tbody></table></div>";
        s += &format!(
            "<form method=post action=/admin/decide><input type=hidden name=csrf value='{}'><input type=hidden name=action value={}><input type=hidden name=confirmed value=1>{}",
            esc(&csrf),
            if approve { "approve" } else { "reject" },
            props
                .iter()
                .map(|p| format!("<input type=hidden name=ids value={}>", p.id))
                .collect::<String>()
        );
        if approve {
            s += "<p class=note>A backup of all records is taken first. The changes are applied all together or not at all: if any record changed since its proposal was prepared (stale), or any change fails, nothing is applied and the other changes stay pending.</p>";
        } else {
            s += "<p class=note>Rejected proposals are kept in the history and never applied.</p>";
        }
        if needs_review {
            s += "<label><input type=checkbox name=reviewed required><span>I have reviewed every change above, including any removal, and want them applied.</span></label>";
        }
        s += &format!(
            "<button class=pri>{}</button> <a class=btn href=/admin/approvals>Cancel</a></form></div>",
            if approve {
                "Approve and apply"
            } else {
                "Reject"
            }
        );
        return layout(&user, &csrf, "", s);
    }
    let ids: Vec<i64> = props.iter().map(|p| p.id).collect();
    let res = if approve {
        gate::run_approval(&st, &user, &ids).await
    } else {
        gate::run_rejection(&st, &user, &ids).await
    };
    let msg = match res {
        Ok(o) => {
            let n = |s: &str| o.iter().filter(|x| x.status == s).count();
            if approve && n("applied") > 0 {
                format!(
                    "Backup taken. All {} applied together. Details are in the history below.",
                    n("applied")
                )
            } else if approve && n("stale") + n("failed") > 0 {
                format!(
                    "Backup taken. Nothing was applied: {} {}. {} other selected {} still pending. Details are in the history below.",
                    if n("stale") > 0 {
                        "one change was stale (its record changed since it was proposed)"
                    } else {
                        "one change failed"
                    },
                    if n("stale") > 0 {
                        "and is marked stale"
                    } else {
                        "and is marked failed"
                    },
                    n("not_applied"),
                    if n("not_applied") == 1 {
                        "change is"
                    } else {
                        "changes are"
                    }
                )
            } else if approve {
                "Nothing pending was applied.".to_string()
            } else {
                format!("{} rejected and kept in the history.", n("rejected"))
            }
        }
        Err(e) => format!("Nothing was applied: {e}"),
    };
    let to = format!(
        "/admin/approvals?view=done&done={}",
        reqwest::Url::parse_with_params("http://x/", &[("a", &msg)])
            .map(|u| u.query().unwrap_or("")[2..].to_string())
            .unwrap_or_default()
    );
    Redirect::to(&to).into_response()
}

pub async fn logout(State(st): State<AppState>, headers: HeaderMap) -> Response {
    if let Some(tok) = cookie_value(&headers)
        && let Ok(mut c) = st.pool.acquire().await
    {
        let _ = queue::end_admin_session(&mut c, &hash(&tok)).await;
    }
    let mut r = Redirect::to("/admin/approvals").into_response();
    r.headers_mut().insert(
        header::SET_COOKIE,
        HeaderValue::from_str(&format!(
            "{COOKIE}=; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=0{}",
            secure(&st)
        ))
        .expect("ascii"),
    );
    r
}
