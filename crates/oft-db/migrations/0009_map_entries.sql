-- Map entries (Michelle, 19 Dec 2026): Early Residents, haplogroup assignments and added historical places, as the page
-- reads them (window.OFT_RES, OFT_HG, OFT_PLACES). One row per entry, keyed by kind and a stable key: a resident by its
-- register number (A1, PD1), a haplogroup by the marker or resident it rings (m:G, r:PD1), a place by a short name
-- (ponds), an added lettered property marker by its letter (O; joins the page's R list). An entry never changes a record; a resident lists its records by page id. Rows change only through the
-- approval queue.
CREATE TABLE map_entry (
    id          bigserial PRIMARY KEY,
    kind        text NOT NULL CHECK (kind IN ('resident', 'haplogroup', 'place', 'letter')),
    key         text NOT NULL,
    position    int  NOT NULL,                 -- order in the page data (keeps the layer stable)
    entry       json NOT NULL,                 -- json, not jsonb: the page reads the keys as written
    created_by  uuid REFERENCES app_user (id) ON DELETE SET NULL,
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (kind, key)
);
