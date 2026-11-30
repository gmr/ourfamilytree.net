-- Record entries are rows (crates/oft-domain/src/records.rs). The page's record lists (TLR, D,
-- RATS, UNPLACED, UNPLACED_M and the items of R) are assembled from the active rows, in
-- `position` order, for data.js; their datasets keep only a shell. `legacy_hash` is the entry's
-- page id: stored, never recomputed, so editing an entry keeps its id. The server fills these
-- columns from the datasets the first time it starts after this migration.
ALTER TABLE record
    ADD COLUMN source_list  text CHECK (source_list IN ('TLR', 'D', 'RATS', 'UNPLACED', 'UNPLACED_M', 'R')),
    ADD COLUMN source_group text, -- the place key (k) of an R item
    ADD COLUMN position     int,
    ADD COLUMN entry        json, -- json, not jsonb: kept exactly as the page reads it
    -- Shown in the By-year list (false: on the map or in other views only).
    ADD COLUMN listed       boolean NOT NULL DEFAULT true;

-- Removed entries keep their place, so a restored entry returns to it.
CREATE UNIQUE INDEX record_source_position ON record (source_list, coalesce(source_group, ''), position)
    WHERE status = 'active' AND source_list IS NOT NULL;

-- Backups also hold the record entries and township histories, so restore covers them.
ALTER TABLE research_backup ADD COLUMN records json;
