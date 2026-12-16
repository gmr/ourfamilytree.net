-- Name rows (Name Index, Option B; Michelle, 16 Dec 2026): one row per name written in or tied to a record, with the person's
-- part in it (party, neighbour, former owner, allottee, ...), whether the name is written in the record or comes from another
-- source (with its kind, citation and link), and the record's own words. The page builds the Name Index from these rows only.
-- The record text is never changed by a name row. Rows change only through the approval queue.
CREATE TABLE name_row (
    id          bigserial PRIMARY KEY,
    record_id   uuid NOT NULL REFERENCES record (id) ON DELETE RESTRICT,
    position    int  NOT NULL,                 -- order in the index data (keeps the index stable)
    row         json NOT NULL,                 -- json, not jsonb: the page reads the keys as written
    created_by  uuid REFERENCES app_user (id) ON DELETE SET NULL,
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX name_row_record ON name_row (record_id);
CREATE UNIQUE INDEX name_row_position ON name_row (position);
