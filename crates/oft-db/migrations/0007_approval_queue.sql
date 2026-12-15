-- Approval queue (Michelle, 14 Dec 2026): connector write tools no longer change live data. Each call is
-- stored as a proposal; only an approver, signed in on the website, can approve it. Approved proposals are
-- applied at once (after a backup and a check that their records have not changed since), with no deploy.

CREATE TABLE change_batch (
    id            bigserial PRIMARY KEY,
    title         text NOT NULL,
    session_label text NOT NULL DEFAULT '',   -- as the session reported it; not verified
    client_id     text,                       -- OAuth client of the token that proposed it
    client_name   text NOT NULL DEFAULT '',
    proposed_by   uuid REFERENCES app_user (id) ON DELETE SET NULL,
    created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE change_proposal (
    id            bigserial PRIMARY KEY,
    batch_id      bigint NOT NULL REFERENCES change_batch (id),
    tool          text NOT NULL,              -- the connector tool that was called
    args          jsonb NOT NULL,             -- its arguments, exactly as sent
    summary       text NOT NULL,              -- one line for the approval page
    targets       jsonb NOT NULL,             -- [[entity, entity_id], ...]; ["*"] = everything (import, restore)
    before        jsonb,                      -- the targets as they were when the proposal was prepared
    proposed      jsonb,                      -- the change as it would apply, worked out when prepared
    watermark     bigint NOT NULL,            -- newest audit_log id when the proposal was prepared
    status        text NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'applied', 'rejected', 'stale', 'failed')),
    proposed_by   uuid REFERENCES app_user (id) ON DELETE SET NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    decided_by    uuid REFERENCES app_user (id) ON DELETE SET NULL,
    decided_at    timestamptz,
    backup_id     uuid,                       -- backup taken before it was applied
    result        jsonb,                      -- tool result, and the audit rows it wrote (before and after)
    note          text NOT NULL DEFAULT ''    -- why stale or failed
);
CREATE INDEX change_proposal_status ON change_proposal (status, created_at);

-- Who and what made each change.
ALTER TABLE audit_log ADD COLUMN proposal_id bigint REFERENCES change_proposal (id);
ALTER TABLE audit_log ADD COLUMN client_id text;
ALTER TABLE audit_log ADD COLUMN client_name text;
ALTER TABLE audit_log DROP CONSTRAINT IF EXISTS audit_log_action_check;
ALTER TABLE audit_log ADD CONSTRAINT audit_log_action_check
    CHECK (action IN ('create', 'update', 'delete', 'import', 'export', 'restore', 'propose', 'approve', 'reject'));

ALTER TABLE research_backup DROP CONSTRAINT IF EXISTS research_backup_kind_check;
ALTER TABLE research_backup ADD CONSTRAINT research_backup_kind_check
    CHECK (kind IN ('nightly', 'manual', 'pre_import', 'pre_restore', 'pre_approval'));

-- Website sign-in for the approval page (separate from connector tokens, which can never approve).
CREATE TABLE admin_session (
    token_hash text PRIMARY KEY,
    user_id    uuid NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    csrf       text NOT NULL,
    expires_at timestamptz NOT NULL
);

-- The approval page signs in through the same Google redirect as the connector, under this internal
-- client. It has no redirect addresses, so /authorize refuses it and it can never receive a token.
INSERT INTO oauth_client (id, name, redirect_uris) VALUES ('oft-approval-page', 'Approval page (this website)', '{}')
ON CONFLICT (id) DO NOTHING;
