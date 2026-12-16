//! Name rows for the Name Index (Option B, 16 Dec 2026): the rules a row must meet before it is stored.
//!
//! A row ties one name to one record. It never says that two people of the same name are the same person, and it never
//! changes the record. A name written in the record quotes the record's own words; a name that comes from another source
//! says what kind of source, with its citation and link.

use serde_json::Value;

/// The parts a person can have in a record. No part means a party to the record (or its subject).
pub const PARTS: [&str; 12] = [
    "neighbour",
    "former",
    "witness",
    "named",
    "allottee",
    "lotholder",
    "devisee",
    "heir",
    "executor",
    "administrator",
    "chainbearer",
    "remainderman",
];

const SPELLINGS: [&str; 8] = [
    "Kent",
    "Kint",
    "Kindt",
    "Kintt",
    "Kenet",
    "Kentt",
    "Kinet",
    "surname not given",
];

const KEYS: [&str; 20] = [
    "r", "g", "h", "s", "w", "u", "sp", "p", "f", "o", "b", "c", "t", "rq", "k", "id", "ov", "uk",
    "sn", "ss",
];

fn text<'a>(row: &'a Value, key: &str) -> Option<&'a str> {
    row.get(key).and_then(Value::as_str)
}

fn plain(s: &str, what: &str, max: usize) -> Result<(), String> {
    if s.trim().is_empty() {
        return Err(format!("{what} is empty"));
    }
    if s.chars().count() > max {
        return Err(format!("{what} is longer than {max} characters"));
    }
    if s.contains('<') || s.contains('>') {
        return Err(format!("{what} must be plain text (no markup)"));
    }
    Ok(())
}

/// No literal asterisks anywhere in a row: names are shown in bold by the page, never with markup characters.
fn no_asterisks(v: &Value) -> bool {
    match v {
        Value::String(s) => !s.contains('*'),
        Value::Array(a) => a.iter().all(no_asterisks),
        Value::Object(o) => o.values().all(no_asterisks),
        _ => true,
    }
}

/// The surname convention of a name row (Michelle, 16 Dec 2026): `st` is w (written in the record: Isaac Kent),
/// e (supplied editorially: Isaac [Kent]), q (probable but uncertain: Isaac [Kent?]) or u (unknown or not
/// established: Isaac [-?-]). An editorial or uncertain surname says on what evidence (kind `k` and basis `b`).
fn validate_surname(sn: &Value) -> Result<(), String> {
    let o = sn.as_object().ok_or("sn must be an object")?;
    if let Some(k) = o
        .keys()
        .find(|k| !["s", "st", "k", "b", "u"].contains(&k.as_str()))
    {
        return Err(format!("unknown surname field {k}"));
    }
    let st = text(sn, "st").ok_or("sn needs its status (st)")?;
    match st {
        "w" | "e" | "q" => {
            let s = text(sn, "s").ok_or("sn needs the surname (s)")?;
            plain(s, "surname", 60)?;
            if s.contains('[') || s.contains(']') || s.contains('?') {
                return Err(
                    "write the surname plainly; the page adds the brackets and question mark"
                        .into(),
                );
            }
        }
        "u" => {
            if o.contains_key("s") {
                return Err("an unknown surname has no surname text".into());
            }
        }
        _ => return Err(format!("surname status {st:?} is not w, e, q or u")),
    }
    if st == "e" || st == "q" {
        plain(text(sn, "k").unwrap_or(""), "surname evidence kind", 300)?;
        plain(text(sn, "b").unwrap_or(""), "surname evidence", 600)?;
    }
    if let Some(u) = text(sn, "u")
        && !http_url(u)
    {
        return Err("a surname source link must start with https:// or http://".into());
    }
    Ok(())
}

fn http_url(s: &str) -> bool {
    s.starts_with("https://") || s.starts_with("http://")
}

/// Whitespace and the page's `&amp;` are not part of the wording when a quotation is checked against its record.
fn squash(s: &str) -> String {
    s.replace("&amp;", "&")
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}

/// Checks the shape of one name row. `record_text` is the record's own text; when it is given, the quoted words of a name
/// written in the record must appear in it.
pub fn validate_row(row: &Value, record_text: Option<&str>) -> Result<(), String> {
    let o = row.as_object().ok_or("a name row must be an object")?;
    if let Some(k) = o.keys().find(|k| !KEYS.contains(&k.as_str())) {
        return Err(format!("unknown field {k}"));
    }
    if !no_asterisks(row) {
        return Err("no asterisks: names are shown in bold by the page, never with * marks".into());
    }
    let is_note = text(row, "k") == Some("note");
    if is_note {
        plain(text(row, "id").unwrap_or(""), "note id", 40)?;
    } else if text(row, "r").is_none_or(|r| r.trim().is_empty()) {
        return Err("a name row must name its record (r)".into());
    }
    let kinds = [row.get("w").is_some(), row.get("u").is_some()];
    if kinds.iter().filter(|b| **b).count() > 1 {
        return Err("a row is a name, a wife or an uncertain reading, not more than one".into());
    }
    let is_name = !kinds[0] && !kinds[1];
    if is_name {
        plain(
            text(row, "g").ok_or("a name row needs its given name (g)")?,
            "given name",
            80,
        )?;
    } else {
        plain(
            text(row, "h").ok_or("this row needs its heading (h)")?,
            "heading",
            200,
        )?;
    }
    if let Some(sn) = row.get("sn") {
        if !is_name {
            return Err(
                "a surname status belongs on a name row, not a wife, widow or uncertain row".into(),
            );
        }
        validate_surname(sn)?;
    }
    if let Some(ss) = row.get("ss") {
        // The record itself is a secondary source (Find a Grave, a published history, an index): shown on the line.
        let o = ss.as_object().ok_or("ss must be an object")?;
        if o.keys().any(|k| !["k", "n"].contains(&k.as_str())) {
            return Err("ss has only k (kind) and n (note)".into());
        }
        plain(text(ss, "k").unwrap_or(""), "secondary source kind", 120)?;
        if let Some(n) = o.get("n") {
            plain(n.as_str().unwrap_or(""), "secondary source note", 300)?;
        }
    }
    if let Some(w) = row.get("w")
        && !matches!(w.as_u64(), Some(1 | 2))
    {
        return Err("w must be 1 (wife) or 2 (widow)".into());
    }
    if let Some(sp) = row.get("sp") {
        for s in sp.as_array().ok_or("sp must be a list")? {
            let s = s.as_str().unwrap_or("");
            if !SPELLINGS.contains(&s) {
                return Err(format!("spelling {s:?} is not one of the Kent spellings"));
            }
        }
    }
    if let Some(p) = text(row, "p")
        && !PARTS.contains(&p)
    {
        return Err(format!("part {p:?} is not one of the approved parts"));
    }
    if let Some(f) = text(row, "f") {
        plain(f, "former name as written", 300)?;
    }
    if let Some(o) = text(row, "o") {
        plain(o, "wording taken from another record", 300)?;
    }
    let quote = text(row, "t");
    if let Some(t) = quote {
        plain(t, "quoted words", 400)?;
    }
    match text(row, "b") {
        None => {
            // written in the record: its quoted words must be the record's own
            if let (Some(t), Some(rt)) = (quote, record_text)
                && !squash(rt).contains(&squash(t))
            {
                return Err(format!(
                    "the quoted words are not in the record's text: {t:?}"
                ));
            }
        }
        Some("o") => {
            let c = row
                .get("c")
                .and_then(Value::as_object)
                .ok_or("a name from another source needs its source (c)")?;
            for key in ["k", "c"] {
                plain(
                    c.get(key).and_then(Value::as_str).unwrap_or(""),
                    &format!("source {key}"),
                    300,
                )?;
            }
            if let Some(n) = c.get("n") {
                plain(n.as_str().unwrap_or(""), "source note", 600)?;
            }
            if let Some(u) = c.get("u") {
                let u = u.as_str().unwrap_or("");
                if !http_url(u) {
                    return Err("a source link must start with https:// or http://".into());
                }
            }
        }
        Some(b) => return Err(format!("basis {b:?} is not recognised")),
    }
    if let Some(rq) = row.get("rq") {
        for key in ["s", "k", "n"] {
            plain(
                rq.get(key).and_then(Value::as_str).unwrap_or(""),
                &format!("research reference {key}"),
                600,
            )?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn a_plain_name_row_is_accepted() {
        assert!(validate_row(&json!({"r":"s1","g":"Helmer"}), None).is_ok());
        assert!(
            validate_row(
                &json!({"r":"s1","g":"Anna","p":"allottee","t":"Lot No 3 allotted to Anna Kent"}),
                Some("&quot; \"Lot No 3  allotted to Anna Kent,\" 7.68 ac")
            )
            .is_ok()
        );
    }

    #[test]
    fn the_four_surname_conventions() {
        let r = |sn: Value| json!({"r":"s1","g":"Isaac","sn":sn});
        assert!(validate_row(&r(json!({"st":"w","s":"Kent"})), None).is_ok());
        assert!(validate_row(&r(json!({"st":"w","s":"Kitchel"})), None).is_ok());
        assert!(validate_row(&r(json!({"st":"e","s":"Kent","k":"deed index","b":"same deed names his father Kent"})), None).is_ok());
        assert!(
            validate_row(
                &r(json!({"st":"q","s":"Kent","k":"census","b":"household of Kents"})),
                None
            )
            .is_ok()
        );
        assert!(validate_row(&r(json!({"st":"u"})), None).is_ok());
        // an editorial or uncertain surname needs its evidence; brackets are added by the page, never stored
        assert!(validate_row(&r(json!({"st":"e","s":"Kent"})), None).is_err());
        assert!(validate_row(&r(json!({"st":"q","s":"Kent?","k":"x","b":"y"})), None).is_err());
        assert!(validate_row(&r(json!({"st":"u","s":"Kent"})), None).is_err());
        assert!(validate_row(&r(json!({"st":"x","s":"Kent"})), None).is_err());
        // not on wife or uncertain rows
        assert!(
            validate_row(
                &json!({"r":"s1","h":"Kent, Wife of Isaac","w":1,"sn":{"st":"w","s":"Kent"}}),
                None
            )
            .is_err()
        );
    }

    #[test]
    fn a_secondary_source_mark_needs_its_kind() {
        assert!(
            validate_row(
                &json!({"r":"s1","g":"Lemuel","ss":{"k":"Find a Grave"}}),
                None
            )
            .is_ok()
        );
        assert!(validate_row(&json!({"r":"s1","g":"Lemuel","ss":{}}), None).is_err());
        assert!(validate_row(&json!({"r":"s1","g":"Lemuel","ss":{"k":"x","z":1}}), None).is_err());
    }

    #[test]
    fn literal_asterisks_are_refused() {
        assert!(validate_row(&json!({"r":"s1","g":"**Isaac**"}), None).is_err());
        assert!(validate_row(&json!({"r":"s1","g":"Isaac","t":"*Isaac Kent*"}), None).is_err());
    }

    #[test]
    fn unknown_parts_and_fields_are_refused() {
        assert!(validate_row(&json!({"r":"s1","g":"Helmer","p":"owner"}), None).is_err());
        assert!(validate_row(&json!({"r":"s1","g":"Helmer","x":1}), None).is_err());
        assert!(validate_row(&json!({"g":"Helmer"}), None).is_err());
    }

    #[test]
    fn quoted_words_must_be_in_the_record_when_written() {
        let row = json!({"r":"s1","g":"Mary","p":"devisee","t":"devised to Mary Kent"});
        assert!(
            validate_row(
                &row,
                Some("the lot John Freeman devised to Mary Kent & David Kent")
            )
            .is_ok()
        );
        assert!(validate_row(&row, Some("a different deed")).is_err());
    }

    #[test]
    fn another_source_needs_a_kind_and_a_citation_and_a_web_link() {
        let ok = json!({"r":"s1","g":"Rhoda","b":"o","c":{"k":"compiler's workbook list","c":"Morris Co. workbook (Timeline)","n":"Underlying record not seen."}});
        assert!(validate_row(&ok, None).is_ok());
        let no_source = json!({"r":"s1","g":"Rhoda","b":"o"});
        assert!(validate_row(&no_source, None).is_err());
        let bad_link =
            json!({"r":"s1","g":"Rhoda","b":"o","c":{"k":"k","c":"c","u":"javascript:alert(1)"}});
        assert!(validate_row(&bad_link, None).is_err());
        // a quotation from another source is not checked against the record
        let other = json!({"r":"s1","g":"Agnes","b":"o","t":"alias Agnes Kent (O 187)","c":{"k":"documented in another record","c":"448e2d0a"}});
        assert!(validate_row(&other, Some("unrelated text")).is_ok());
    }

    #[test]
    fn markup_is_refused() {
        assert!(validate_row(&json!({"r":"s1","g":"<b>Helmer</b>"}), None).is_err());
        assert!(validate_row(&json!({"r":"s1","g":"Helmer","t":"<i>x</i>"}), None).is_err());
    }

    #[test]
    fn notes_wives_and_uncertain_readings_have_their_own_shape() {
        assert!(validate_row(&json!({"k":"note","id":"swine","r":"s1","g":"Simon"}), None).is_ok());
        assert!(validate_row(&json!({"r":"s1","w":1,"h":"Kent, Mary (____), wife of Cornelius Kent","s":"Kent, Mary","g":"Mary"}), None).is_ok());
        assert!(validate_row(&json!({"r":"s1","w":3,"h":"x"}), None).is_err());
        assert!(validate_row(&json!({"r":"s1","u":1,"h":"Kun [?], James"}), None).is_ok());
        assert!(validate_row(&json!({"r":"s1","u":1,"w":1,"h":"x"}), None).is_err());
    }

    /// Every row of the first load (today's index) and of the first review batch meets the rules.
    #[test]
    fn the_generated_rows_meet_the_rules() {
        for (name, body) in [
            (
                "rows-initial",
                include_str!("../../../tools/names/rows-initial.json"),
            ),
            (
                "rows-batch1",
                include_str!("../../../tools/names/rows-batch1.json"),
            ),
            (
                "rows-batch2",
                include_str!("../../../tools/names/rows-batch2.json"),
            ),
        ] {
            let rows: Vec<Value> = serde_json::from_str(body).unwrap();
            assert_eq!(
                rows.len(),
                if name == "rows-batch2" { 1337 } else { 1322 },
                "{name}"
            );
            for r in &rows {
                if let Err(e) = validate_row(r, None) {
                    panic!("{name}: {e}: {r}");
                }
            }
        }
    }
}
