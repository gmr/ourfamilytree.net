//! Approval queue: proposals made by connector write tools, decided on the website by an approver.

use serde_json::Value;
use sqlx::{FromRow, PgConnection};
use uuid::Uuid;

use crate::Result;

#[derive(Debug, Clone, FromRow, serde::Serialize)]
pub struct Batch {
    pub id: i64,
    pub title: String,
    pub session_label: String,
    pub client_id: Option<String>,
    pub client_name: String,
    pub proposed_by: Option<Uuid>,
    pub proposer_email: Option<String>,
    pub created_at: chrono::DateTime<chrono::Utc>,
}

#[derive(Debug, Clone, FromRow, serde::Serialize)]
pub struct Proposal {
    pub id: i64,
    pub batch_id: i64,
    pub tool: String,
    pub args: Value,
    pub summary: String,
    pub targets: Value,
    pub before: Option<Value>,
    pub proposed: Option<Value>,
    pub watermark: i64,
    pub status: String,
    pub created_at: chrono::DateTime<chrono::Utc>,
    pub decided_at: Option<chrono::DateTime<chrono::Utc>>,
    pub decider_email: Option<String>,
    pub backup_id: Option<Uuid>,
    pub result: Option<Value>,
    pub note: String,
}

const PROPOSAL_COLS: &str = "p.id, p.batch_id, p.tool, p.args, p.summary, p.targets, p.before, p.proposed, p.watermark, p.status,
    p.created_at, p.decided_at, d.email AS decider_email, p.backup_id, p.result, p.note";

/// The newest audit_log id (0 when empty): a proposal is stale if a later row touches its targets.
pub async fn audit_watermark(c: &mut PgConnection) -> Result<i64> {
    sqlx::query_scalar("SELECT coalesce(max(id), 0) FROM audit_log")
        .fetch_one(c)
        .await
}

/// The open batch this proposal joins: same title, client and proposer, still holding a pending
/// proposal and started in the last 24 hours; otherwise a new batch.
pub async fn batch_for(
    c: &mut PgConnection,
    title: &str,
    session_label: &str,
    client: Option<(&str, &str)>,
    user: Uuid,
) -> Result<i64> {
    let (cid, cname) = client.map_or((None, ""), |(i, n)| (Some(i), n));
    let open: Option<i64> = sqlx::query_scalar(
        "SELECT b.id FROM change_batch b
         WHERE b.title=$1 AND b.session_label=$2 AND b.client_id IS NOT DISTINCT FROM $3 AND b.proposed_by=$4
           AND b.created_at > now() - interval '24 hours'
           AND EXISTS (SELECT 1 FROM change_proposal p WHERE p.batch_id=b.id AND p.status='pending')
         ORDER BY b.id DESC LIMIT 1",
    )
    .bind(title)
    .bind(session_label)
    .bind(cid)
    .bind(user)
    .fetch_optional(&mut *c)
    .await?;
    if let Some(id) = open {
        return Ok(id);
    }
    sqlx::query_scalar(
        "INSERT INTO change_batch (title, session_label, client_id, client_name, proposed_by)
         VALUES ($1,$2,$3,$4,$5) RETURNING id",
    )
    .bind(title)
    .bind(session_label)
    .bind(cid)
    .bind(cname)
    .bind(user)
    .fetch_one(c)
    .await
}

pub struct NewProposal<'a> {
    pub batch_id: i64,
    pub tool: &'a str,
    pub args: &'a Value,
    pub summary: &'a str,
    pub targets: &'a Value,
    pub before: Option<&'a Value>,
    pub proposed: Option<&'a Value>,
    pub watermark: i64,
    pub user: Uuid,
}

pub async fn insert_proposal(c: &mut PgConnection, p: &NewProposal<'_>) -> Result<i64> {
    sqlx::query_scalar(
        "INSERT INTO change_proposal (batch_id, tool, args, summary, targets, before, proposed, watermark, proposed_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id",
    )
    .bind(p.batch_id)
    .bind(p.tool)
    .bind(p.args)
    .bind(p.summary)
    .bind(p.targets)
    .bind(p.before)
    .bind(p.proposed)
    .bind(p.watermark)
    .bind(p.user)
    .fetch_one(c)
    .await
}

pub async fn batches(c: &mut PgConnection) -> Result<Vec<Batch>> {
    sqlx::query_as(
        "SELECT b.id, b.title, b.session_label, b.client_id, b.client_name, b.proposed_by, u.email AS proposer_email,
                b.created_at
         FROM change_batch b LEFT JOIN app_user u ON u.id=b.proposed_by ORDER BY b.id DESC",
    )
    .fetch_all(c)
    .await
}

pub async fn proposals(c: &mut PgConnection) -> Result<Vec<Proposal>> {
    sqlx::query_as(&format!(
        "SELECT {PROPOSAL_COLS} FROM change_proposal p LEFT JOIN app_user d ON d.id=p.decided_by ORDER BY p.id"
    ))
    .fetch_all(c)
    .await
}

pub async fn proposal(c: &mut PgConnection, id: i64) -> Result<Option<Proposal>> {
    sqlx::query_as(&format!(
        "SELECT {PROPOSAL_COLS} FROM change_proposal p LEFT JOIN app_user d ON d.id=p.decided_by WHERE p.id=$1"
    ))
    .bind(id)
    .fetch_optional(c)
    .await
}

/// Locks the queue on this connection so only one approval run applies changes at a time (each change
/// commits on its own, so the lock spans transactions). Release with `unlock_queue`.
pub async fn lock_queue(c: &mut PgConnection) -> Result<()> {
    sqlx::query("SELECT pg_advisory_lock(7240611)")
        .execute(c)
        .await?;
    Ok(())
}

pub async fn unlock_queue(c: &mut PgConnection) -> Result<()> {
    sqlx::query("SELECT pg_advisory_unlock(7240611)")
        .execute(c)
        .await?;
    Ok(())
}

/// Whether any audit row newer than `watermark` touches the targets, other than rows written by the
/// proposals of this approval run (`run`).
pub async fn changed_since(
    c: &mut PgConnection,
    targets: &Value,
    watermark: i64,
    run: &[i64],
) -> Result<Option<i64>> {
    let all = targets
        .as_array()
        .is_some_and(|a| a.iter().any(|t| t == "*"));
    let pairs: Vec<(String, String)> = targets
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|t| Some((t[0].as_str()?.to_string(), t[1].as_str()?.to_string())))
        .collect();
    let (ents, ids): (Vec<String>, Vec<String>) = pairs.into_iter().unzip();
    sqlx::query_scalar(
        "SELECT min(l.id) FROM audit_log l
         WHERE l.id > $1 AND (l.proposal_id IS NULL OR NOT (l.proposal_id = ANY($2)))
           AND l.action NOT IN ('propose', 'approve', 'reject', 'export')
           AND ($3 OR (l.entity, l.entity_id) IN (SELECT * FROM unnest($4::text[], $5::text[])))",
    )
    .bind(watermark)
    .bind(run)
    .bind(all)
    .bind(&ents)
    .bind(&ids)
    .fetch_one(c)
    .await
}

pub async fn decide(
    c: &mut PgConnection,
    id: i64,
    status: &str,
    by: Uuid,
    backup: Option<Uuid>,
    result: Option<&Value>,
    note: &str,
) -> Result<()> {
    sqlx::query(
        "UPDATE change_proposal SET status=$2, decided_by=$3, decided_at=now(), backup_id=$4, result=$5, note=$6
         WHERE id=$1",
    )
    .bind(id)
    .bind(status)
    .bind(by)
    .bind(backup)
    .bind(result)
    .bind(note)
    .execute(c)
    .await?;
    Ok(())
}

/// Marks the audit rows a proposal's apply wrote (ids after `from`) with the proposal and its client, and
/// returns them (complete before and after values) for the proposal's history.
pub async fn tag_audit(
    c: &mut PgConnection,
    from: i64,
    proposal: i64,
    client: Option<(&str, &str)>,
) -> Result<Vec<Value>> {
    let (cid, cname) = client.map_or((None, None), |(i, n)| (Some(i), Some(n)));
    type Row = (
        i64,
        String,
        String,
        Option<String>,
        Option<Value>,
        Option<Value>,
    );
    let rows: Vec<Row> = sqlx::query_as(
        "UPDATE audit_log SET proposal_id=$2, client_id=$3, client_name=$4
         WHERE id > $1 AND proposal_id IS NULL AND action NOT IN ('propose', 'approve', 'reject', 'export')
         RETURNING id, action, entity, entity_id, before, after",
    )
    .bind(from)
    .bind(proposal)
    .bind(cid)
    .bind(cname)
    .fetch_all(c)
    .await?;
    let mut rows: Vec<Value> = rows
        .into_iter()
        .map(|(id, action, entity, eid, before, after)| {
            serde_json::json!({"audit_id": id, "action": action, "entity": entity, "entity_id": eid,
                               "before": before, "after": after})
        })
        .collect();
    rows.sort_by_key(|v| v["audit_id"].as_i64());
    Ok(rows)
}

/// An audit row about the queue itself (propose, approve, reject), with the client that caused it.
#[allow(clippy::too_many_arguments)]
pub async fn audit_queue(
    c: &mut PgConnection,
    user: Uuid,
    action: &str,
    proposal: i64,
    before: Option<&Value>,
    after: Option<&Value>,
    client: Option<(&str, &str)>,
) -> Result<()> {
    let (cid, cname) = client.map_or((None, None), |(i, n)| (Some(i), Some(n)));
    sqlx::query(
        "INSERT INTO audit_log (user_id, action, entity, entity_id, before, after, proposal_id, client_id, client_name)
         VALUES ($1,$2,'proposal',$3,$4,$5,$6,$7,$8)",
    )
    .bind(user)
    .bind(action)
    .bind(proposal.to_string())
    .bind(before)
    .bind(after)
    .bind(proposal)
    .bind(cid)
    .bind(cname)
    .execute(c)
    .await?;
    Ok(())
}

// ---------- website sign-in for the approval page ----------

pub async fn save_admin_session(
    c: &mut PgConnection,
    token_hash: &str,
    user: Uuid,
    csrf: &str,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO admin_session (token_hash, user_id, csrf, expires_at) VALUES ($1,$2,$3, now() + interval '8 hours')",
    )
    .bind(token_hash)
    .bind(user)
    .bind(csrf)
    .execute(c)
    .await?;
    Ok(())
}

/// The signed-in user and the session's form token.
pub async fn admin_session(
    c: &mut PgConnection,
    token_hash: &str,
) -> Result<Option<(crate::User, String)>> {
    let row: Option<(Uuid, String, String, String, bool, String)> = sqlx::query_as(
        "SELECT u.id, u.email, u.display_name, u.role, u.active, s.csrf FROM admin_session s
         JOIN app_user u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at > now() AND u.active",
    )
    .bind(token_hash)
    .fetch_optional(c)
    .await?;
    Ok(row.map(|(id, email, display_name, role, active, csrf)| {
        (
            crate::User {
                id,
                email,
                display_name,
                role,
                active,
            },
            csrf,
        )
    }))
}

pub async fn end_admin_session(c: &mut PgConnection, token_hash: &str) -> Result<()> {
    sqlx::query("DELETE FROM admin_session WHERE token_hash=$1 OR expires_at < now()")
        .bind(token_hash)
        .execute(c)
        .await?;
    Ok(())
}

/// The OAuth client of an access token: (client id, registered name).
pub async fn token_client(c: &mut PgConnection, hash: &str) -> Result<Option<(String, String)>> {
    sqlx::query_as(
        "SELECT t.client_id, c.name FROM oauth_token t JOIN oauth_client c ON c.id=t.client_id
         WHERE t.token_hash=$1 AND t.kind='access'",
    )
    .bind(hash)
    .fetch_optional(c)
    .await
}
