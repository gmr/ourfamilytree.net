//! Map entries (Michelle, 19 Dec 2026): the Early Residents layer, haplogroup rings and added historical places, stored as
//! data instead of in the preview file. The rules an entry must meet before it is stored.
//!
//! An entry never changes a record. A resident lists the records behind it by their page ids; it never says that two
//! people of the same name are one person, and never states kinship. Haplogroup assignments are the researcher's own and
//! name a marker (`m:<letter>`) or a resident (`r:<register no>`). Entries change only through the approval queue.
//!
//! Each entry is stored as the page reads it (`window.OFT_RES`, `OFT_HG`, `OFT_PLACES` in `frontend/app.js`).

use std::sync::LazyLock;

use regex::Regex;
use serde_json::{Map, Value};

pub const KINDS: [&str; 4] = ["resident", "haplogroup", "place", "letter"];

/// A lettered property marker added as data (19 Dec 2026, marker O): the same shape as the page's lettered places (R),
/// with no records of its own; records join it through their lettered place field. `b` is the location basis the
/// existing markers use: deed (place named in the record), tag (approximate locality), twp (township only). `nb` is an
/// optional plain note shown after the basis, e.g. that the exact location is undetermined. `rids` (optional, 20 Dec
/// 2026) lists page ids of existing records that are also shown at the marker; the records themselves are not changed
/// (a land deed or tax-list row has no lettered place field).
/// `lab` is the map label as the original markers have it (LBL): [text, dx, dy] or [text, dx, dy, "start"|"end"].
const LETTER_KEYS: [&str; 10] = ["k", "g", "b", "lat", "lon", "t", "src", "nb", "lab", "rids"];
pub const LETTER_GROUPS: [&str; 5] = ["Highlands", "Helmer", "Isaac", "Hanover", "Other"];

/// How exactly a resident is placed: a lettered place (listed in its township box), a township, a county, an
/// approximate point, or outside the mapped area (named in the layer note only).
pub const LEVELS: [&str; 5] = ["mk", "twp", "cty", "pt", "out"];

/// Haplogroup codes the map draws: R, E Branch A, E Branch B, Other.
pub const HG_CODES: [&str; 4] = ["R", "EA", "EB", "O"];

const RES_KEYS: [&str; 15] = [
    "no", "n", "pl", "cls", "yr", "lab", "lv", "mk", "tk", "ck", "lat", "lon", "approx", "rids",
    "html",
];
const PLACE_KEYS: [&str; 5] = ["n", "lat", "lon", "approx", "html"];

/// The mapped frame, generously (both regions): a point outside it is a typing mistake.
const LAT: (f64, f64) = (38.0, 44.5);
const LON: (f64, f64) = (-78.5, -71.0);

static NO: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"^[A-Z]{1,3}[0-9]{1,3}$").unwrap());
static SLUG: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"^[a-z0-9][a-z0-9-]{0,39}$").unwrap());
static PLACEKEY: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"^[a-z][a-z0-9_]{0,39}$").unwrap());
/// A county as the map names it, e.g. "ESSEX CO.".
static COUNTYKEY: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"^[A-Za-z][A-Za-z .'-]{0,39}$").unwrap());
static LETTER: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"^[A-Z]{1,2}$").unwrap());
static TAG: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"<[^>]*>?").unwrap());
static ATTR: LazyLock<Regex> = LazyLock::new(|| Regex::new(r#"^\s+([a-z]+)="([^"<>]*)""#).unwrap());

fn plain(v: Option<&Value>, what: &str, max: usize, required: bool) -> Result<(), String> {
    let Some(v) = v else {
        return if required {
            Err(format!("{what} is required"))
        } else {
            Ok(())
        };
    };
    let Some(s) = v.as_str() else {
        return Err(format!("{what} must be text"));
    };
    if required && s.trim().is_empty() {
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

fn num(v: Option<&Value>, what: &str, (lo, hi): (f64, f64)) -> Result<f64, String> {
    let x = v
        .and_then(Value::as_f64)
        .ok_or_else(|| format!("{what} must be a number"))?;
    if !(lo..=hi).contains(&x) {
        return Err(format!("{what} {x} is outside the mapped area"));
    }
    Ok(x)
}

fn only_keys(o: &Map<String, Value>, keys: &[&str], what: &str) -> Result<(), String> {
    if let Some(k) = o.keys().find(|k| !keys.contains(&k.as_str())) {
        return Err(format!("{what}: unknown field {k:?}"));
    }
    Ok(())
}

/// The note shown in a pop-up. Allowed: p, h4, span, b, i, br, and a with an http(s) href; class only on p, h4 and
/// span (letters, digits, dashes); a may carry target="_blank" and rel="noopener". Anything else is refused, so a note
/// cannot carry a script, a style or an event handler.
pub fn check_note(s: &str) -> Result<(), String> {
    if s.chars().count() > 8000 {
        return Err("html is longer than 8,000 characters".into());
    }
    for m in TAG.find_iter(s) {
        let t = m.as_str();
        if !t.ends_with('>') {
            return Err(format!("unclosed tag {t:?}"));
        }
        let inner = &t[1..t.len() - 1];
        if let Some(name) = inner.strip_prefix('/') {
            if !matches!(name, "p" | "h4" | "span" | "b" | "i" | "a") {
                return Err(format!("tag {t:?} is not allowed"));
            }
            continue;
        }
        let name: String = inner
            .chars()
            .take_while(char::is_ascii_alphanumeric)
            .collect();
        let mut rest = &inner[name.len()..];
        if !matches!(name.as_str(), "p" | "h4" | "span" | "b" | "i" | "br" | "a") {
            return Err(format!("tag {t:?} is not allowed"));
        }
        let mut href = false;
        while !rest.trim().is_empty() {
            let Some(c) = ATTR.captures(rest) else {
                return Err(format!("tag {t:?}: attributes must be name=\"value\""));
            };
            let (a, v) = (c.get(1).unwrap().as_str(), c.get(2).unwrap().as_str());
            let ok = match (name.as_str(), a) {
                ("p" | "h4" | "span", "class") => v.split(' ').all(|w| {
                    !w.is_empty() && w.chars().all(|ch| ch.is_ascii_alphanumeric() || ch == '-')
                }),
                ("a", "href") => {
                    href = true;
                    crate::records::check_url(v).is_ok() && !v.is_empty()
                }
                ("a", "target") => v == "_blank",
                ("a", "rel") => v == "noopener" || v == "noopener noreferrer",
                _ => false,
            };
            if !ok {
                return Err(format!("tag {t:?}: attribute {a}=\"{v}\" is not allowed"));
            }
            rest = &rest[c.get(0).unwrap().end()..];
        }
        if name == "a" && !href {
            return Err(format!("tag {t:?}: a link needs an http(s) href"));
        }
    }
    Ok(())
}

/// Checks one entry against its kind and key. `rids` (record page ids) are checked against the records by the caller.
pub fn validate(kind: &str, key: &str, entry: &Value) -> Result<(), String> {
    match kind {
        "resident" => validate_resident(key, entry),
        "haplogroup" => validate_haplogroup(key, entry),
        "place" => validate_place(key, entry),
        "letter" => validate_letter(key, entry),
        k => Err(format!(
            "kind must be resident, haplogroup, place or letter (got {k:?})"
        )),
    }
}

fn validate_resident(key: &str, e: &Value) -> Result<(), String> {
    let o = e.as_object().ok_or("a resident must be an object")?;
    let what = format!("resident {key}");
    only_keys(o, &RES_KEYS, &what)?;
    if !NO.is_match(key) {
        return Err(format!(
            "{what}: the key must be the register number, e.g. A1 or PD1"
        ));
    }
    if o.get("no").and_then(Value::as_str) != Some(key) {
        return Err(format!("{what}: no must equal the key"));
    }
    plain(o.get("n"), &format!("{what}: n (name)"), 120, true)?;
    plain(
        o.get("pl"),
        &format!("{what}: pl (place as written)"),
        300,
        false,
    )?;
    plain(o.get("yr"), &format!("{what}: yr (years)"), 40, false)?;
    plain(o.get("lab"), &format!("{what}: lab (label)"), 60, false)?;
    if o.get("cls").and_then(Value::as_str) != Some("R") {
        return Err(format!("{what}: cls must be \"R\" (one resident class)"));
    }
    let lv = o.get("lv").and_then(Value::as_str).unwrap_or("");
    if !LEVELS.contains(&lv) {
        return Err(format!("{what}: lv must be one of mk, twp, cty, pt, out"));
    }
    for (k, re) in [("tk", &*PLACEKEY), ("ck", &*COUNTYKEY)] {
        if let Some(v) = o.get(k) {
            match v.as_str() {
                Some(s) if re.is_match(s) => {}
                _ => {
                    return Err(format!(
                        "{what}: {k} must be a map key (township: lower case, e.g. franklin; county: as the map names it, e.g. ESSEX CO.)"
                    ));
                }
            }
        }
    }
    if let Some(v) = o.get("mk") {
        match v.as_str() {
            Some(s) if LETTER.is_match(s) => {}
            _ => return Err(format!("{what}: mk must be one or two capital letters")),
        }
    }
    let need = |k: &str| {
        if o.contains_key(k) {
            Ok(())
        } else {
            Err(format!("{what}: lv {lv} needs {k}"))
        }
    };
    match lv {
        "mk" => {
            need("mk")?;
            need("tk")?;
        }
        "twp" => need("tk")?,
        "cty" => need("ck")?,
        "pt" => {
            num(o.get("lat"), &format!("{what}: lat"), LAT)?;
            num(o.get("lon"), &format!("{what}: lon"), LON)?;
        }
        _ => {}
    }
    if lv != "pt" && (o.contains_key("lat") || o.contains_key("lon")) {
        return Err(format!(
            "{what}: only an approximate point (lv pt) has lat and lon"
        ));
    }
    if let Some(v) = o.get("approx")
        && !v.is_boolean()
    {
        return Err(format!("{what}: approx must be true or false"));
    }
    check_rids(o.get("rids"), &what, true)?;
    if let Some(h) = o.get("html") {
        check_note(
            h.as_str()
                .ok_or_else(|| format!("{what}: html must be text"))?,
        )
        .map_err(|e| format!("{what}: html: {e}"))?;
    }
    Ok(())
}

fn validate_haplogroup(key: &str, e: &Value) -> Result<(), String> {
    let ok_key = key
        .strip_prefix("m:")
        .map(|l| LETTER.is_match(l))
        .or_else(|| key.strip_prefix("r:").map(|n| NO.is_match(n)))
        .unwrap_or(false);
    if !ok_key {
        return Err(format!(
            "haplogroup {key}: the key must name a lettered marker (m:G) or a resident (r:PD1)"
        ));
    }
    let o = e
        .as_object()
        .ok_or("a haplogroup assignment must be an object")?;
    only_keys(o, &["c"], &format!("haplogroup {key}"))?;
    match o.get("c").and_then(Value::as_str) {
        Some(c) if HG_CODES.contains(&c) => Ok(()),
        _ => Err(format!("haplogroup {key}: c must be one of R, EA, EB, O")),
    }
}

fn validate_place(key: &str, e: &Value) -> Result<(), String> {
    if !SLUG.is_match(key) {
        return Err(format!(
            "place {key:?}: the key must be lower-case letters, digits or dashes"
        ));
    }
    let o = e.as_object().ok_or("a place must be an object")?;
    let what = format!("place {key}");
    only_keys(o, &PLACE_KEYS, &what)?;
    plain(o.get("n"), &format!("{what}: n (name)"), 80, true)?;
    num(o.get("lat"), &format!("{what}: lat"), LAT)?;
    num(o.get("lon"), &format!("{what}: lon"), LON)?;
    if let Some(v) = o.get("approx")
        && !v.is_boolean()
    {
        return Err(format!("{what}: approx must be true or false"));
    }
    if let Some(h) = o.get("html") {
        check_note(
            h.as_str()
                .ok_or_else(|| format!("{what}: html must be text"))?,
        )
        .map_err(|e| format!("{what}: html: {e}"))?;
    }
    Ok(())
}

/// Record page ids behind an entry: a list of plain ids, none twice. `required` for residents (empty if none).
fn check_rids(v: Option<&Value>, what: &str, required: bool) -> Result<(), String> {
    let Some(v) = v else {
        return if required {
            Err(format!(
                "{what}: rids (record page ids) must be a list, empty if none"
            ))
        } else {
            Ok(())
        };
    };
    let rids = v
        .as_array()
        .ok_or_else(|| format!("{what}: rids (record page ids) must be a list, empty if none"))?;
    let mut seen = std::collections::BTreeSet::new();
    for r in rids {
        let s = r
            .as_str()
            .ok_or_else(|| format!("{what}: each record id must be text"))?;
        if s.is_empty()
            || s.len() > 40
            || s.chars().any(|c| !(c.is_ascii_alphanumeric() || c == '-'))
        {
            return Err(format!("{what}: {s:?} is not a record page id"));
        }
        if !seen.insert(s) {
            return Err(format!("{what}: record {s} is listed twice"));
        }
    }
    Ok(())
}

fn validate_letter(key: &str, e: &Value) -> Result<(), String> {
    if !LETTER.is_match(key) {
        return Err(format!(
            "letter {key:?}: the key must be one or two capital letters (A to Z, then AA, AB ...)"
        ));
    }
    let o = e.as_object().ok_or("a lettered place must be an object")?;
    let what = format!("letter {key}");
    only_keys(o, &LETTER_KEYS, &what)?;
    if o.get("k").and_then(Value::as_str) != Some(key) {
        return Err(format!("{what}: k must equal the key"));
    }
    match o.get("g").and_then(Value::as_str) {
        Some(g) if LETTER_GROUPS.contains(&g) => {}
        _ => {
            return Err(format!(
                "{what}: g must be one of {}",
                LETTER_GROUPS.join(", ")
            ));
        }
    }
    match o.get("b").and_then(Value::as_str) {
        Some("deed" | "tag" | "twp") => {}
        _ => return Err(format!("{what}: b must be deed, tag or twp")),
    }
    num(o.get("lat"), &format!("{what}: lat"), LAT)?;
    num(o.get("lon"), &format!("{what}: lon"), LON)?;
    plain(o.get("t"), &format!("{what}: t (title)"), 160, true)?;
    plain(o.get("src"), &format!("{what}: src (source)"), 400, true)?;
    plain(o.get("nb"), &format!("{what}: nb (note)"), 700, false)?;
    check_rids(o.get("rids"), &what, false)?;
    if let Some(l) = o.get("lab") {
        let bad =
            || format!("{what}: lab must be [label, dx, dy] or [label, dx, dy, \"start\"|\"end\"]");
        let a = l.as_array().ok_or_else(bad)?;
        if !(3..=4).contains(&a.len()) {
            return Err(bad());
        }
        plain(a.first(), &format!("{what}: label"), 60, true)?;
        for v in &a[1..3] {
            let x = v.as_f64().ok_or_else(bad)?;
            if x.abs() > 40.0 {
                return Err(bad());
            }
        }
        if let Some(an) = a.get(3)
            && !matches!(an.as_str(), Some("start" | "end"))
        {
            return Err(bad());
        }
    }
    Ok(())
}

/// Checks the entries a batch leaves: every resident haplogroup names a resident that will exist.
pub fn check_whole(entries: &[(String, String, Value)]) -> Result<(), String> {
    let res: std::collections::BTreeSet<&str> = entries
        .iter()
        .filter(|(k, _, _)| k == "resident")
        .map(|(_, key, _)| key.as_str())
        .collect();
    for (k, key, _) in entries {
        if k == "haplogroup"
            && let Some(n) = key.strip_prefix("r:")
            && !res.contains(n)
        {
            return Err(format!("haplogroup {key}: there is no resident {n}"));
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn pd1() -> Value {
        json!({"no":"PD1","n":"James Kent","pl":"Ponds, Franklin Twp., Bergen Co.","cls":"R","yr":"1781","lv":"pt",
               "tk":"franklin","lat":41.024,"lon":-74.243,"lab":"1781","approx":true,"rids":[],
               "html":"<h4 class=\"resh\">Residence evidence</h4><p>Ponds. <span class=\"resno\">Citation to be completed.</span></p><p><a href=\"https://www.familysearch.org/ark:/61903/3:1:3Q9M-C3WM-NSFL-D\" target=\"_blank\" rel=\"noopener\">image 353</a> &ndash; <b>b</b> <i>i</i><br></p>"})
    }

    #[test]
    fn resident_ok() {
        validate("resident", "PD1", &pd1()).unwrap();
        let m = json!({"no":"M2","n":"Jacob Kent","cls":"R","lv":"mk","mk":"G","tk":"hanover","rids":["s80716cb208d2a8c4","b1c1bd37-14fb-43e3-b12e-7d6c7b6a72b5"]});
        validate("resident", "M2", &m).unwrap();
    }

    #[test]
    fn resident_refusals() {
        let mut e = pd1();
        e["no"] = json!("PD2");
        assert!(validate("resident", "PD1", &e).is_err());
        let mut e = pd1();
        e["cls"] = json!("D");
        assert!(validate("resident", "PD1", &e).is_err());
        let mut e = pd1();
        e["lat"] = json!(51.5);
        assert!(validate("resident", "PD1", &e).is_err());
        let mut e = pd1();
        e["n"] = json!("<script>x</script>");
        assert!(validate("resident", "PD1", &e).is_err());
        let mut e = pd1();
        e["kin"] = json!("son of B1");
        assert!(validate("resident", "PD1", &e).is_err());
        let mut e = pd1();
        e["rids"] = json!(["s1", "s1"]);
        assert!(validate("resident", "PD1", &e).is_err());
        let e = json!({"no":"B1","n":"James Kent","cls":"R","lv":"twp","rids":[]});
        assert!(validate("resident", "B1", &e).is_err(), "twp needs tk");
        let e = json!({"no":"B1","n":"James Kent","cls":"R","lv":"twp","tk":"franklin","lat":41.0,"lon":-74.0,"rids":[]});
        assert!(
            validate("resident", "B1", &e).is_err(),
            "only pt has a point"
        );
    }

    #[test]
    fn notes() {
        for bad in [
            "<script>alert(1)</script>",
            "<p onclick=\"x()\">a</p>",
            "<a href=\"javascript:alert(1)\">a</a>",
            "<a>no link</a>",
            "<img src=\"https://x\">",
            "<p style=\"color:red\">a</p>",
            "<p class=\"a\"b\">",
            "<p",
        ] {
            assert!(check_note(bad).is_err(), "{bad}");
        }
        check_note("<p class=\"resno resh\">a</p>").unwrap();
    }

    #[test]
    fn haplogroups_and_places() {
        validate("haplogroup", "m:G", &json!({"c":"R"})).unwrap();
        validate("haplogroup", "r:PD1", &json!({"c":"EB"})).unwrap();
        assert!(validate("haplogroup", "m:GGG", &json!({"c":"R"})).is_err());
        assert!(validate("haplogroup", "r:PD1", &json!({"c":"X"})).is_err());
        assert!(validate("haplogroup", "x:PD1", &json!({"c":"R"})).is_err());
        let o = json!({"k":"O","g":"Other","b":"tag","lat":41.075,"lon":-74.275,"t":"Rodolphus Kent 1800","src":"Bergen mortgage 1803","nb":"Exact location undetermined.","lab":["Rodolphus Kent 1800",14,4]});
        validate("letter", "O", &o).unwrap();
        let mut x = o.clone();
        x["lab"] = json!(["<b>x</b>", 14, 4]);
        assert!(validate("letter", "O", &x).is_err());
        assert!(validate("letter", "OOO", &o).is_err());
        let mut aa = o.clone();
        aa["k"] = json!("AA");
        validate("letter", "AA", &aa).unwrap();
        validate("haplogroup", "m:AA", &json!({"c":"R"})).unwrap();
        let mut x = o.clone();
        x["b"] = json!("exact");
        assert!(validate("letter", "O", &x).is_err());
        let mut x = o.clone();
        x["items"] = json!([]);
        assert!(validate("letter", "O", &x).is_err());
        let mut x = o.clone();
        x["rids"] = json!(["s03112caae3cc53d8", "7ba83e30-2db8-4767-8f33-30779b4b1245"]);
        validate("letter", "O", &x).unwrap();
        x["rids"] = json!(["s1", "s1"]);
        assert!(validate("letter", "O", &x).is_err());
        x["rids"] = json!(["bad id"]);
        assert!(validate("letter", "O", &x).is_err());
        validate("place", "ponds", &json!({"n":"Ponds","lat":41.024,"lon":-74.243,"approx":true,"html":"<p><b>Ponds</b></p>"})).unwrap();
        assert!(
            validate(
                "place",
                "Ponds",
                &json!({"n":"Ponds","lat":41.0,"lon":-74.2})
            )
            .is_err()
        );
        assert!(validate("place", "ponds", &json!({"n":"Ponds","lat":41.0})).is_err());
        let all = vec![
            ("resident".to_string(), "PD1".to_string(), pd1()),
            (
                "haplogroup".to_string(),
                "r:PD1".to_string(),
                json!({"c":"EB"}),
            ),
        ];
        check_whole(&all).unwrap();
        assert!(check_whole(&all[1..]).is_err());
    }
}
