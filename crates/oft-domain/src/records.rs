//! Record entries: the page's record lists (TLR, D, RATS, UNPLACED, UNPLACED_M and the items of
//! R), stored one entry per `record` row and assembled back into those lists for data.js.
//!
//! Each entry keeps its page id (`legacy_hash`, the `data-rid` of its row) explicitly, so editing
//! an entry never changes its id. The page reads the ids from `RID`, which has the shape the page's
//! `sids()` used to compute. Ids of the seeded entries are computed once, by the same rule the page
//! used (`page_id`), so they match every id research already refers to.
//!
//! `derive` works out what the By-year list shows for an entry (year, type, citation, details,
//! place, marker keys, and whether it is listed at all), so a changed entry can be searched without
//! a browser. Section names are page-level groupings and are not derived here.

use std::collections::HashMap;
use std::sync::LazyLock;

use regex::Regex;
use serde_json::{Map, Value, json};

/// The datasets that hold records, in the page's declaration order.
pub const LISTS: [&str; 6] = ["TLR", "D", "RATS", "UNPLACED", "UNPLACED_M", "R"];

pub fn is_list(name: &str) -> bool {
    LISTS.contains(&name)
}

/// The key a list's ids have in `RID` (and had in the page's `sids()`).
fn rid_key(list: &str) -> &'static str {
    match list {
        "TLR" => "T",
        "D" => "D",
        "RATS" => "A",
        "UNPLACED" => "U",
        "UNPLACED_M" => "V",
        _ => "M",
    }
}

/// One record entry as stored. `group` is the place key (`k`) of an R item, `None` otherwise.
#[derive(Debug, Clone, PartialEq)]
pub struct Entry {
    pub list: String,
    pub group: Option<String>,
    pub position: i32,
    pub page_id: String,
    pub value: Value,
}

// ---------- page ids of seeded entries ----------

/// The page's FNV-1a / djb2 pair over UTF-16 code units, as hex (app.js `sids()`, before RID).
fn fn_hash(s: &str) -> String {
    let (mut h, mut g): (u32, u32) = (2166136261, 5381);
    for c in s.encode_utf16() {
        h ^= c as u32;
        h = h.wrapping_mul(16777619);
        g = (g << 5).wrapping_add(g).wrapping_add(c as u32);
    }
    format!("{h:08x}{g:08x}")
}

/// The page's id for an entry: `s` + hash of `src|JSON.stringify(entry)`, with `-2`, `-3` for
/// repeats. `seen` counts repeats across all lists, as the page did.
fn page_id(src: &str, v: &Value, seen: &mut HashMap<String, u32>) -> String {
    let b = fn_hash(&format!(
        "{src}|{}",
        serde_json::to_string(v).expect("json")
    ));
    let n = seen.entry(b.clone()).or_insert(0);
    *n += 1;
    if *n > 1 {
        format!("s{b}-{n}")
    } else {
        format!("s{b}")
    }
}

static TIMELINE: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"^Timeline (row|workbook)").unwrap());
static BIRTHISH: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"(?i)bapt|born|birth").unwrap());

/// What app.js did to every TLR entry before reading it, now done once when the seed is loaded:
/// "Timeline …" citations are dropped, wills are court records, marriages and deaths (and church
/// baptisms) are B/M/D. Stored entries are what the page shows.
pub fn normalize_tlr(r: &mut Value) {
    let Some(a) = r.as_array_mut().filter(|a| a.len() == 14 || a.len() == 15) else {
        return;
    };
    if a[11].as_str().is_some_and(|s| TIMELINE.is_match(s)) {
        a[11] = json!("");
    }
    if a[1] == "Wills and estates" {
        a[0] = json!("court");
    }
    if a[0] == "misc" {
        if a[1] == "Marriages" || a[1] == "Deaths and burials" {
            a[0] = json!("bmd");
        } else if a[1] == "Church records" && a[9].as_str().is_some_and(|s| BIRTHISH.is_match(s)) {
            a[0] = json!("bmd");
            a[1] = json!("Births and baptisms");
        }
    }
}

/// Takes the seed's datasets apart: normalizes TLR, gives every entry its page id, and leaves the
/// record lists as shells (`[]`, and R places with empty `items`) for `assemble` to fill.
pub fn split_seed(sets: &mut [(String, Value)]) -> Result<Vec<Entry>, String> {
    let get = |sets: &[(String, Value)], n: &str| sets.iter().position(|(k, _)| k == n);
    for name in LISTS {
        if get(sets, name).is_none() {
            return Err(format!("the datasets file has no {name}"));
        }
    }
    if let Some(i) = get(sets, "TLR") {
        for r in sets[i].1.as_array_mut().into_iter().flatten() {
            normalize_tlr(r);
        }
    }
    let mut seen = HashMap::new();
    let mut out = vec![];
    // The page made ids in this order (D, RATS, TLR, UNPLACED, UNPLACED_M, R); repeats count across lists.
    for name in ["D", "RATS", "TLR", "UNPLACED", "UNPLACED_M"] {
        let i = get(sets, name).expect("checked");
        let items = std::mem::replace(&mut sets[i].1, json!([]));
        let Value::Array(items) = items else {
            return Err(format!("{name} is not a list"));
        };
        for (pos, v) in items.into_iter().enumerate() {
            out.push(Entry {
                list: name.into(),
                group: None,
                position: pos as i32,
                page_id: page_id(rid_key(name), &v, &mut seen),
                value: v,
            });
        }
    }
    let i = get(sets, "R").expect("checked");
    for place in sets[i].1.as_array_mut().ok_or("R is not a list")? {
        let k = place["k"]
            .as_str()
            .ok_or("an R place has no k")?
            .to_string();
        let items = std::mem::replace(&mut place["items"], json!([]));
        for (pos, v) in items
            .as_array()
            .cloned()
            .unwrap_or_default()
            .into_iter()
            .enumerate()
        {
            out.push(Entry {
                list: "R".into(),
                group: Some(k.clone()),
                position: pos as i32,
                page_id: page_id(&format!("M{k}"), &v, &mut seen),
                value: v,
            });
        }
    }
    Ok(out)
}

/// Fills the record-list shells with `entries` (the active ones, in order) and appends `RID`, the
/// page id of every entry in the same shape, which app.js reads instead of computing ids.
pub fn assemble(sets: &[(String, Value)], entries: &[Entry]) -> Vec<(String, Value)> {
    let mut flat: HashMap<&str, Vec<Value>> = HashMap::new();
    let mut ids: HashMap<&str, Vec<Value>> = HashMap::new();
    let mut places: HashMap<&str, (Vec<Value>, Vec<Value>)> = HashMap::new();
    for e in entries {
        if e.list == "R" {
            let p = places.entry(e.group.as_deref().unwrap_or("")).or_default();
            p.0.push(e.value.clone());
            p.1.push(json!(e.page_id));
        } else {
            flat.entry(e.list.as_str())
                .or_default()
                .push(e.value.clone());
            ids.entry(rid_key(&e.list))
                .or_default()
                .push(json!(e.page_id));
        }
    }
    let mut out = Vec::with_capacity(sets.len() + 1);
    let mut m = Map::new();
    for (name, v) in sets {
        let v = match name.as_str() {
            "R" => {
                let mut v = v.clone();
                for place in v.as_array_mut().into_iter().flatten() {
                    let k = place["k"].as_str().unwrap_or("").to_string();
                    let (items, pids) = places.remove(k.as_str()).unwrap_or_default();
                    place["items"] = Value::Array(items);
                    m.insert(k, Value::Array(pids));
                }
                v
            }
            n if is_list(n) => Value::Array(flat.remove(n).unwrap_or_default()),
            _ => v.clone(),
        };
        out.push((name.clone(), v));
    }
    let mut rid = Map::new();
    for k in ["D", "A", "T", "U", "V"] {
        rid.insert(k.into(), Value::Array(ids.remove(k).unwrap_or_default()));
    }
    rid.insert("M".into(), Value::Object(m));
    out.push(("RID".into(), Value::Object(rid)));
    out
}

// ---------- categories ----------

/// The record categories, with the page type each one is shown as. The page has seven types;
/// wills and probate estates are court records with the sub-category "Wills and estates".
pub const CATEGORIES: [(&str, &str); 8] = [
    ("Land", "deeds"),
    ("Tax ratables and lists", "rat"),
    ("Census", "cen"),
    ("Military", "mil"),
    ("Court", "court"),
    ("Births, marriages, deaths", "bmd"),
    ("Wills and probate estates", "court"),
    ("Miscellaneous", "misc"),
];
pub const WILLS: &str = "Wills and probate estates";
pub const WILLS_SUB: &str = "Wills and estates";

pub fn category_names() -> String {
    CATEGORIES
        .iter()
        .map(|c| c.0)
        .collect::<Vec<_>>()
        .join("; ")
}

/// The category of a TLR entry (wills are told apart from other court records by sub-category).
pub fn tlr_category(r: &Value) -> &'static str {
    if r[0] == "court" && r[1] == WILLS_SUB {
        return WILLS;
    }
    CATEGORIES
        .iter()
        .find(|c| c.0 != WILLS && r[0] == c.1)
        .map_or("Miscellaneous", |c| c.0)
}

/// The category of any entry, from its list (D is land, RATS tax) or the type the page shows.
pub fn category(list: &str, v: &Value, type_label: &str) -> &'static str {
    match list {
        "TLR" => tlr_category(v),
        "D" => "Land",
        "RATS" => "Tax ratables and lists",
        _ => CATEGORIES
            .iter()
            .find(|c| {
                c.0 != WILLS
                    && TFLAB_DEFAULT
                        .iter()
                        .any(|(k, l)| *k == c.1 && *l == type_label)
            })
            .map_or("Miscellaneous", |c| c.0),
    }
}

const TFLAB_DEFAULT: [(&str, &str); 7] = [
    ("deeds", "Land"),
    ("rat", "Tax"),
    ("cen", "Census"),
    ("mil", "Military"),
    ("court", "Court"),
    ("bmd", "B/M/D"),
    ("misc", "Misc"),
];

// ---------- the map data the rules read ----------

struct Tf {
    key: String,
    n: String,
    rat: Vec<String>,
    tg: Vec<String>,
    tn: Option<Regex>,
    /// The township's county (TF `c`).
    c: String,
    /// Neither `ny` nor `off`, and in some present-day municipality (TFKEYS_OF in app.js).
    reach: bool,
}

/// The parts of the datasets that decide how an entry is shown.
pub struct Ctx {
    tf: Vec<Tf>,
    /// Every PMAP key, stored or added in code (EXTRA_PMAP).
    pmap_keys: Vec<String>,
    tflab: HashMap<String, String>,
    pl: HashMap<String, String>,
    tg: HashMap<String, Vec<String>>,
    /// R place key -> its title.
    places: HashMap<String, String>,
    /// Counties that have municipalities (cActive).
    counties: Vec<String>,
    /// PMAP keys whose places lie in some municipality.
    pmap_in: Vec<String>,
    /// MUN_ORDER (county keys TLR may name).
    mun_order: Vec<String>,
    oldtw: Vec<String>,
}

/// Counties shown on the site's overview map that are not in MUN_ORDER (the counties the map data was
/// drawn for). A record may name one of them as its county; the site lists such records under that
/// county. Keep in step with EXTRA_COUNTIES in frontend/app.js. All locations start ticked on the site.
pub const EXTRA_COUNTIES: &[(&str, &str)] = &[
    ("Hudson", "NJ"),
    ("Hunterdon", "NJ"),
    ("Mercer", "NJ"),
    ("Middlesex", "NJ"),
    ("Monmouth", "NJ"),
    ("Somerset", "NJ"),
    ("Warren", "NJ"),
    ("Salem", "NJ"),
    ("Cape May", "NJ"),
    ("Cumberland", "NJ"),
    ("Dutchess", "NY"),
    ("Sullivan", "NY"),
    ("Ulster", "NY"),
    ("Steuben", "NY"),
    ("Broome", "NY"),
    ("Tioga (NY)", "NY"),
    ("Tompkins", "NY"),
    ("Chemung", "NY"),
    ("Schuyler", "NY"),
    ("Cortland", "NY"),
    ("Cayuga", "NY"),
    ("Seneca", "NY"),
    ("Chenango", "NY"),
    ("Bucks", "PA"),
    ("Monroe", "PA"),
    ("Northampton", "PA"),
    ("Pike", "PA"),
    ("Wayne", "PA"),
    ("Fairfield", "CT"),
    ("Litchfield", "CT"),
    ("New Haven", "CT"),
    // Upper Susquehanna & Southern Finger Lakes (the map's second region). Tioga is a county in both
    // states, so its two keys carry the state in brackets.
    ("Bradford", "PA"),
    ("Susquehanna", "PA"),
    ("Tioga (PA)", "PA"),
    ("Broome", "NY"),
    ("Tioga (NY)", "NY"),
    ("Tompkins", "NY"),
    ("Chemung", "NY"),
    ("Schuyler", "NY"),
    ("Cortland", "NY"),
    ("Cayuga", "NY"),
    ("Seneca", "NY"),
    ("Chenango", "NY"),
];

/// Map places whose records had no modern municipality to be listed under, added in the website code
/// (the stored PMAP is not changed). Keep in step with EXTRA_PMAP in frontend/app.js.
pub const EXTRA_PMAP: &[(&str, &[&str])] = &[
    ("m:D", &["n", "rockaway-twp"]),
    (
        "m:K",
        &[
            "t",
            "hanover",
            "morristown",
            "denville",
            "rockaway-twp",
            "randolph",
            "chatham-twp",
            "chatham-borough",
        ],
    ),
    ("m:R", &["n", "pequannock"]),
];

/// Entries of a listed place that stay out of the Records list: the 30 Nov 2026 review kept them
/// pending (MD 0, MD 1, MD 12 at Place D). Keep in step with REC_HOLD in frontend/app.js.
pub const REC_HOLD: &[&str] = &[
    "sccd689ee2beac12e",
    "s32cc6ef3f35c7f1b",
    "sa990d8529a862e7c",
];

/// Whether an entry is held out of the Records list (REC_HOLD), by its page id.
pub fn held(page_id: &str) -> bool {
    REC_HOLD.contains(&page_id)
}

/// Deed places outside the drawn municipalities, listed with their county's county-level records.
/// Keep in step with D_CTY in frontend/app.js.
pub const D_CTY: &[(&str, &str)] = &[("otn", "Rockland")];

fn strs(v: &Value) -> Vec<String> {
    v.as_array()
        .into_iter()
        .flatten()
        .filter_map(|s| s.as_str().map(str::to_string))
        .collect()
}

impl Ctx {
    pub fn new(sets: &[(String, Value)]) -> Result<Self, String> {
        let get = |n: &str| {
            sets.iter()
                .find(|(k, _)| k == n)
                .map(|(_, v)| v)
                .ok_or_else(|| format!("dataset {n} is missing"))
        };
        let mun = get("MUN")?.as_object().ok_or("MUN")?;
        let in_mun = |ms: &[String]| ms.iter().any(|m| mun.contains_key(m));
        let mut pmap = get("PMAP")?.as_object().ok_or("PMAP")?.clone();
        for (k, v) in EXTRA_PMAP {
            pmap.entry(*k).or_insert_with(|| {
                Value::from(v.iter().map(|s| s.to_string()).collect::<Vec<_>>())
            });
        }
        // Marker F (the former Isaac Kent place, a named place in Pequannock) is now Simon Kent/Mary [Kent] at Swine Field
        // (20 Dec 2026): its stored municipality entry no longer applies once the entry for F says so. Keep in step with frontend/app.js.
        let f_reused = get("R")?.as_array().is_some_and(|r| {
            r.iter().any(|p| {
                p["k"] == "F" && p["t"].as_str().is_some_and(|t| t.starts_with("Simon Kent"))
            })
        });
        if f_reused {
            pmap.remove("m:F");
        }
        let pmap = &pmap;
        let pmap_in: Vec<String> = pmap
            .iter()
            .filter(|(_, v)| in_mun(&strs(v).into_iter().skip(1).collect::<Vec<_>>()))
            .map(|(k, _)| k.clone())
            .collect();
        let tg: HashMap<String, Vec<String>> = get("TG")?
            .as_object()
            .ok_or("TG")?
            .iter()
            .map(|(k, v)| (k.clone(), strs(&v["ids"])))
            .collect();
        let rtm = get("RTM")?.as_object().ok_or("RTM")?;
        let mut tf = vec![];
        for (k, t) in get("TF")?.as_object().ok_or("TF")? {
            let rat = strs(&t["rat"]);
            let tgs = strs(&t["tg"]);
            let pl = t["pl"].as_str().unwrap_or("");
            let hidden = t.get("ny").is_some_and(|v| !v.is_null())
                || t.get("off").is_some_and(|v| !v.is_null());
            let reach = !hidden
                && (rat
                    .iter()
                    .any(|r| in_mun(&strs(&rtm.get(r).cloned().unwrap_or_default())))
                    || tgs.iter().any(|g| {
                        tg.get(g)
                            .into_iter()
                            .flatten()
                            .any(|id| pmap_in.contains(id))
                    })
                    || pl.chars().any(|p| pmap_in.contains(&format!("m:{p}"))));
            let tn = match t["tn"]["$re"].as_array().map(|a| a.as_slice()) {
                Some([Value::String(src), Value::String(flags)]) => {
                    let ci = if flags.contains('i') { "(?i)" } else { "" };
                    Some(Regex::new(&format!("{ci}{src}")).map_err(|e| format!("TF {k} tn: {e}"))?)
                }
                _ => None,
            };
            tf.push(Tf {
                key: k.clone(),
                n: t["n"].as_str().unwrap_or("").to_string(),
                rat,
                tg: tgs,
                tn,
                c: t["c"].as_str().unwrap_or("").to_string(),
                reach,
            });
        }
        let counties = mun
            .values()
            .filter_map(|m| m["c"].as_str().map(str::to_string))
            .collect();
        Ok(Ctx {
            tf,
            tflab: get("TFLAB")?
                .as_object()
                .ok_or("TFLAB")?
                .iter()
                .map(|(k, v)| (k.clone(), v.as_str().unwrap_or("").to_string()))
                .collect(),
            pl: get("PL")?
                .as_object()
                .ok_or("PL")?
                .iter()
                .map(|(k, v)| (k.clone(), v[0].as_str().unwrap_or("").to_string()))
                .collect(),
            tg,
            places: get("R")?
                .as_array()
                .ok_or("R")?
                .iter()
                .map(|r| {
                    (
                        r["k"].as_str().unwrap_or("").to_string(),
                        r["t"].as_str().unwrap_or("").to_string(),
                    )
                })
                .collect(),
            counties,
            pmap_in,
            pmap_keys: pmap.keys().cloned().collect(),
            mun_order: {
                let mut m = strs(get("MUN_ORDER")?);
                for (c, _) in EXTRA_COUNTIES {
                    if !m.iter().any(|x| x == c) {
                        m.push((*c).to_string());
                    }
                }
                m
            },
            oldtw: get("OLDTW")?
                .as_object()
                .ok_or("OLDTW")?
                .keys()
                .cloned()
                .collect(),
        })
    }

    fn matches(&self, t: &Tf, rk: &str, place: &str) -> bool {
        (!rk.is_empty() && t.rat.iter().any(|r| r == rk))
            || (rk.is_empty() && t.tn.as_ref().is_some_and(|re| re.is_match(place)))
    }

    /// Township keys a TLR or RATS entry may name (the `rat` keys of the old townships).
    pub fn township_keys(&self) -> Vec<String> {
        let mut v: Vec<String> = self.tf.iter().flat_map(|t| t.rat.clone()).collect();
        // Old-township keys without tax lists (e.g. chatham) also appear; New York towns do not.
        v.extend(
            self.tf
                .iter()
                .filter(|t| !t.key.starts_with("ny"))
                .map(|t| t.key.clone()),
        );
        v.push("essexnos".into());
        v.sort();
        v.dedup();
        v
    }

    pub fn is_township_history(&self, key: &str) -> bool {
        self.oldtw.iter().any(|k| k == key)
    }

    pub fn township_history_keys(&self) -> &[String] {
        &self.oldtw
    }
}

// ---------- what the page shows for an entry ----------

/// The fields the By-year list shows for an entry (what tools/extract/records.mjs reads).
#[derive(Debug, Clone, PartialEq, serde::Serialize)]
pub struct Derived {
    pub y: String,
    pub t: String,
    pub c: String,
    pub d: String,
    pub p: String,
    pub mk: Vec<String>,
    pub year: Option<i32>,
    /// Shown in the By-year list with every filter on (false: on the map or elsewhere only).
    pub listed: bool,
}

static TAG: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"<[^>]*>").unwrap());
static WS: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"\s+").unwrap());
static YRS: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"(?-u:\b)(1[78]\d\d)(?-u:\b)").unwrap());
static YEAR: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"(1[6-9]\d\d)").unwrap());
static IS_RAT: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"^(Pequannock ratables:|Ratables:)").unwrap());
static IS_WILL: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"inventory of Helmer|^Will proved|will dated, Chatham").unwrap());
static IS_COURT: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"Common Pleas|Orphans.{1,2}Court|3 Nov 1795: division").unwrap());
static IS_MISC: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"associators list|Rockaway church member|baptiz|marry at|m\. Penelope|pledges|church members|tax lists and census|^Nearby: the Aaron Kerris").unwrap()
});
static IS_BMD: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"baptiz|marry|m\. Penelope|m\. Mary Bastedo|marriage index").unwrap()
});
static U_COURT: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"Common Pleas|against Henry|, Supreme Court").unwrap());
static U_MISC: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"census|militia|m\. Mary Bastedo|marriage index|tax list").unwrap()
});

fn norm(s: &str) -> String {
    WS.replace_all(s, " ").trim().to_string()
}

fn plain(s: &str) -> String {
    TAG.replace_all(s, "").into_owned()
}

/// Text of a markup field (only <b> and <i> are allowed, and no entities appear in the data).
fn text(s: &str) -> String {
    norm(
        &plain(s)
            .replace("&lt;", "<")
            .replace("&gt;", ">")
            .replace("&quot;", "\"")
            .replace("&#39;", "'")
            .replace("&nbsp;", "\u{a0}")
            .replace("&amp;", "&"),
    )
}

fn yrs(s: &str) -> Vec<i32> {
    let t = TAG.replace_all(s, " ");
    YRS.captures_iter(&t)
        .filter_map(|c| c[1].parse().ok())
        .collect()
}

/// The page's year sliders span every dated record (app.js), so every year it accepts as a date
/// (1001-2099) is in range by default; 0 means undated.
fn in_yr(y: i64) -> bool {
    y == 0 || (1001..=2099).contains(&y)
}

fn dash(s: String) -> String {
    if s.is_empty() { "\u{2014}".into() } else { s }
}

fn link(u: &str) -> &'static str {
    match u {
        "" => "",
        u if u.contains("library/books") => " book",
        _ => " image",
    }
}

fn s(v: &Value, i: usize) -> &str {
    v[i].as_str().unwrap_or("")
}

fn int(v: &Value, i: usize) -> i64 {
    v[i].as_i64().unwrap_or(0)
}

fn num_or_nd(n: i64) -> String {
    if n == 0 { "n.d.".into() } else { n.to_string() }
}

impl Ctx {
    fn pmap_has(&self, k: &str) -> bool {
        self.pmap_keys.iter().any(|x| x == k)
    }

    fn label(&self, q: &str) -> String {
        self.tflab.get(q).cloned().unwrap_or_else(|| "Misc".into())
    }

    fn type_key<'a>(&self, q: &'a str) -> &'a str {
        if self.tflab.contains_key(q) {
            q
        } else {
            "misc"
        }
    }

    /// Whether a county's records are listed with the site's default choices: every location starts
    /// ticked, so every county the site knows (MUN_ORDER and EXTRA_COUNTIES).
    fn county_active(&self, c: &str) -> bool {
        self.counties.iter().any(|x| x == c) || self.mun_order.iter().any(|x| x == c)
    }

    /// What the By-year list shows for an entry; mirrors coll(), cmData() and ctyOnlyRows() in app.js.
    pub fn derive(&self, list: &str, group: Option<&str>, v: &Value) -> Derived {
        let mut d = match list {
            "TLR" => {
                let mut d = self.derive_tlr(v);
                // a lettered place: the record also shows at that marker (one record, two places)
                if let Some(k) = v.get(14).and_then(Value::as_str).filter(|k| !k.is_empty()) {
                    d.mk.push(format!("m:{k}"));
                }
                d
            }
            "RATS" => self.derive_rats(v),
            "D" => {
                let pk = s(v, 0);
                let mk = self
                    .tf
                    .iter()
                    .filter(|t| {
                        t.tg.iter().any(|g| {
                            self.tg
                                .get(g)
                                .is_some_and(|ids| ids.iter().any(|i| i == pk))
                        })
                    })
                    .map(|t| format!("t:{}", t.key))
                    .collect();
                let acres = s(v, 4);
                Derived {
                    y: int(v, 1).to_string(),
                    t: self.label("deeds"),
                    c: dash(norm(s(v, 2))),
                    d: dash(norm(&format!(
                        "{}{}{}",
                        s(v, 3),
                        if acres.is_empty() {
                            String::new()
                        } else {
                            format!(" ({acres} ac)")
                        },
                        link(s(v, 5))
                    ))),
                    p: self.pl.get(pk).cloned().unwrap_or_default(),
                    mk,
                    year: None,
                    listed: (self.pmap_in.iter().any(|k| k == pk)
                        || D_CTY
                            .iter()
                            .any(|(k, c)| *k == pk && !self.pmap_has(pk) && self.county_active(c)))
                        && in_yr(int(v, 1)),
                }
            }
            "UNPLACED" | "UNPLACED_M" => {
                let u = v.as_str().unwrap_or("");
                let q = if list == "UNPLACED" {
                    "deeds"
                } else if U_COURT.is_match(u) {
                    "court"
                } else if U_MISC.is_match(u) {
                    if IS_BMD.is_match(&plain(u)) {
                        "bmd"
                    } else {
                        "misc"
                    }
                } else {
                    "deeds"
                };
                let ys = yrs(u);
                Derived {
                    y: num_or_nd(ys.first().copied().unwrap_or(0) as i64),
                    t: self.label(q),
                    c: dash(text(u)),
                    d: String::new(),
                    p: String::new(),
                    mk: vec![],
                    year: None,
                    listed: self.county_active("Morris")
                        && (ys.is_empty() || ys.iter().any(|&y| in_yr(y as i64))),
                }
            }
            _ => {
                let k = group.unwrap_or("");
                let i = v.as_str().unwrap_or("");
                let p = plain(i);
                let q = if IS_RAT.is_match(&p) {
                    "rat"
                } else if IS_COURT.is_match(&p) || IS_WILL.is_match(&p) {
                    "court"
                } else if IS_MISC.is_match(&p) {
                    if IS_BMD.is_match(&p) { "bmd" } else { "misc" }
                } else {
                    "deeds"
                };
                let ys = yrs(i);
                Derived {
                    y: num_or_nd(ys.first().copied().unwrap_or(0) as i64),
                    t: self.label(q),
                    c: format!("Place {k}"),
                    d: dash(text(i)),
                    p: self.places.get(k).cloned().unwrap_or_default(),
                    mk: vec![format!("m:{k}")],
                    year: None,
                    listed: self.pmap_in.contains(&format!("m:{k}"))
                        && (ys.is_empty() || ys.iter().any(|&y| in_yr(y as i64))),
                }
            }
        };
        d.year = YEAR.captures(&d.y).and_then(|c| c[1].parse().ok());
        d
    }

    fn derive_tlr(&self, r: &Value) -> Derived {
        let q = self.type_key(s(r, 0));
        let (rk, place) = (s(r, 12), s(r, 4));
        let names = format!("{} {}", s(r, 7), s(r, 8));
        if let Some(t) = self
            .tf
            .iter()
            .find(|t| t.reach && self.matches(t, rk, place))
        {
            let date = if !s(r, 5).is_empty() {
                s(r, 5).to_string()
            } else {
                num_or_nd(int(r, 6))
            };
            let cite = s(r, 11);
            let det = s(r, 9);
            return Derived {
                y: norm(&date),
                t: self.label(q),
                c: dash(norm(&format!(
                    "{}{}",
                    s(r, 2),
                    if cite.is_empty() {
                        String::new()
                    } else {
                        format!(" {cite}")
                    }
                ))),
                d: dash(norm(&format!(
                    "{}{}{}",
                    names.trim(),
                    if det.is_empty() {
                        String::new()
                    } else {
                        format!(". {det}")
                    },
                    link(s(r, 10))
                ))),
                p: t.n.clone(),
                mk: vec![format!("t:{}", t.key)],
                year: None,
                listed: in_yr(int(r, 6)),
            };
        }
        // A township the page cannot list (New York, switched off, or no modern municipality drawn)
        // does not hide the record: it is listed with its county, the township as its place.
        let det = s(r, 9);
        let c = format!(
            "{} {}{}: {}{} {}{}",
            s(r, 5),
            names,
            if place.is_empty() {
                String::new()
            } else {
                format!(" ({place})")
            },
            s(r, 2),
            if det.is_empty() {
                String::new()
            } else {
                format!(". {det}")
            },
            s(r, 11),
            link(s(r, 10))
        );
        Derived {
            y: num_or_nd(int(r, 6)),
            t: self.label(q),
            c: dash(norm(&c)),
            d: String::new(),
            p: String::new(),
            mk: vec![],
            year: None,
            listed: self.county_active(s(r, 13)) && in_yr(int(r, 6)),
        }
    }

    fn derive_rats(&self, r: &Value) -> Derived {
        let (y0, y1) = (int(r, 1), r[4].as_i64());
        let in_range = y0 == 0 || (y0 <= 2099 && y1.unwrap_or(y0) >= 1001);
        let rk = s(r, 5);
        if let Some(t) = self.tf.iter().find(|t| t.reach && self.matches(t, rk, "")) {
            let note = s(r, 3);
            return Derived {
                y: format!(
                    "{}{}",
                    num_or_nd(y0),
                    y1.map(|y| format!("\u{2013}{y}")).unwrap_or_default()
                ),
                t: self.label("rat"),
                c: dash(text(s(r, 2))),
                // the document link shows as "image" ("book") after the entry, as on the page (yLink)
                d: dash(norm(&format!(
                    "{}{}{}",
                    s(r, 0),
                    if note.is_empty() {
                        String::new()
                    } else {
                        format!(" {note}")
                    },
                    link(s(r, 7))
                ))),
                p: t.n.clone(),
                mk: vec![format!("t:{}", t.key)],
                year: None,
                listed: in_range,
            };
        }
        Derived {
            y: num_or_nd(y0),
            t: self.label("rat"),
            c: dash(norm(&format!(
                "{} {}: {}",
                num_or_nd(y0),
                s(r, 0),
                text(s(r, 2))
            ))),
            d: String::new(),
            p: String::new(),
            mk: vec![],
            year: None,
            listed: in_range
                && if rk == "essexnos" {
                    self.county_active("Essex")
                } else {
                    // A tax-list township the page cannot list: with its county.
                    self.tf
                        .iter()
                        .find(|t| t.rat.iter().any(|x| x == rk))
                        .is_some_and(|t| !t.reach && self.county_active(&t.c))
                },
        }
    }
}

// ---------- named fields and validation ----------

#[derive(Clone, Copy, PartialEq)]
enum Kind {
    /// Plain text; the page escapes it.
    Text,
    /// Text the page inserts as HTML: only <b> and <i> tags are allowed.
    Markup,
    /// A link (https or http), or empty.
    Url,
    /// A year: 0 for undated.
    Year,
    /// A year, or null.
    OptYear,
    /// A township key of the old-township tax lists (TF `rat`), or empty.
    Township,
    /// A county key (MUN_ORDER), or empty.
    County,
    /// A place key of the land deeds (PL).
    PlaceKey,
    /// A lettered place of the map (an R key such as "A"), or empty.
    Letter,
}

struct Field {
    name: &'static str,
    idx: usize,
    kind: Kind,
    max: usize,
}

const fn f(name: &'static str, idx: usize, kind: Kind, max: usize) -> Field {
    Field {
        name,
        idx,
        kind,
        max,
    }
}

/// `lettered_place` (index 14) is optional: entries without one keep their 14 fields unchanged, and the
/// fifteenth is added only when a lettered place is set (removed again when it is cleared). The record
/// then shows at that lettered marker as well as at its township; it is still one record.
const TLR_FIELDS: [Field; 14] = [
    f("subcategory", 1, Kind::Text, 200),
    f("title", 2, Kind::Text, 300),
    f("source_county", 3, Kind::Text, 100),
    f("place", 4, Kind::Text, 200),
    f("date", 5, Kind::Text, 100),
    f("year", 6, Kind::Year, 0),
    f("given_names", 7, Kind::Text, 300),
    f("surname", 8, Kind::Text, 200),
    f("details", 9, Kind::Text, 4000),
    f("url", 10, Kind::Url, 1000),
    f("citation", 11, Kind::Text, 1000),
    f("township", 12, Kind::Township, 0),
    f("county", 13, Kind::County, 0),
    f("lettered_place", 14, Kind::Letter, 0),
];
/// `url` (index 5) is optional: seeded deeds have five fields, and a deed keeps five until it gets a link.
const D_FIELDS: [Field; 6] = [
    f("place_key", 0, Kind::PlaceKey, 0),
    f("year", 1, Kind::Year, 0),
    f("citation", 2, Kind::Text, 1000),
    f("details", 3, Kind::Text, 4000),
    f("acres", 4, Kind::Text, 50),
    f("url", 5, Kind::Url, 1000),
];
/// `citation` (index 6) is optional: entries without one keep their six fields unchanged, and the
/// seventh is added only when a citation is set (removed again when it is cleared). `url` (index 7),
/// the document link, is optional too: an entry keeps six or seven fields until it gets a link.
const RATS_FIELDS: [Field; 8] = [
    f("name", 0, Kind::Text, 200),
    f("year", 1, Kind::Year, 0),
    f("entry", 2, Kind::Markup, 2000),
    f("note", 3, Kind::Text, 1000),
    f("year_to", 4, Kind::OptYear, 0),
    f("township", 5, Kind::Township, 0),
    f("citation", 6, Kind::Text, 1000),
    f("url", 7, Kind::Url, 1000),
];
const TEXT_FIELD: [Field; 1] = [f("text", usize::MAX, Kind::Markup, 4000)];

fn fields_of(list: &str) -> &'static [Field] {
    match list {
        "TLR" => &TLR_FIELDS,
        "D" => &D_FIELDS,
        "RATS" => &RATS_FIELDS,
        _ => &TEXT_FIELD,
    }
}

/// Field names an update may give for a list (and, for TLR, `category`).
pub fn field_names(list: &str) -> Vec<&'static str> {
    let mut v: Vec<&str> = fields_of(list).iter().map(|f| f.name).collect();
    if list == "TLR" {
        v.insert(0, "category");
    }
    v
}

/// An entry as named fields, for tool results and the audit log.
/// A record's complete source citation as stored (its `citation` field), or "" when it has none.
/// Tax-list (RATS) citations are not part of the text the page lists, so the connector shows and searches
/// this beside the shown fields (Michelle, 15 Dec 2026, Option B). The page itself is unchanged.
pub fn source_citation(list: &str, v: &Value) -> String {
    entry_fields(list, v)["citation"]
        .as_str()
        .unwrap_or("")
        .trim()
        .to_string()
}

pub fn entry_fields(list: &str, v: &Value) -> Value {
    let mut m = Map::new();
    if list == "TLR" {
        m.insert("category".into(), json!(tlr_category(v)));
    }
    for fd in fields_of(list) {
        let x = if fd.idx == usize::MAX {
            v.clone()
        } else {
            v[fd.idx].clone()
        };
        // an optional field the entry does not have yet (a tax-list citation, a deed link) reads as empty
        let x = if x.is_null() && matches!(fd.kind, Kind::Text | Kind::Letter | Kind::Url) {
            json!("")
        } else {
            x
        };
        m.insert(fd.name.into(), x);
    }
    Value::Object(m)
}

static TAG_ANY: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"<[^>]*>?").unwrap());

/// Only <b>, </b>, <i> and </i>; any other `<` is refused, so a field cannot carry a script or link.
pub fn check_markup(s: &str) -> Result<(), String> {
    for m in TAG_ANY.find_iter(s) {
        if !matches!(m.as_str(), "<b>" | "</b>" | "<i>" | "</i>") {
            return Err(format!(
                "only <b> and <i> tags are allowed (found {:?})",
                m.as_str()
            ));
        }
    }
    Ok(())
}

/// A link the page puts in an href: http(s), no quotes, angle brackets or spaces.
pub fn check_url(u: &str) -> Result<(), String> {
    if u.is_empty() {
        return Ok(());
    }
    if !(u.starts_with("https://") || u.starts_with("http://"))
        || u.chars()
            .any(|c| c.is_whitespace() || matches!(c, '"' | '\'' | '<' | '>' | '`'))
    {
        return Err(format!("{u:?} is not an http(s) link"));
    }
    Ok(())
}

fn check_year(y: i64) -> Result<(), String> {
    if y == 0 || (1600..=2100).contains(&y) {
        Ok(())
    } else {
        Err(format!(
            "year must be 0 (undated) or a four-digit year (got {y})"
        ))
    }
}

impl Ctx {
    fn set_field(&self, fd: &Field, v: &mut Value, x: &Value) -> Result<(), String> {
        let name = fd.name;
        let bad = |want: &str| format!("{name} must be {want} (got {x})");
        let out = match fd.kind {
            Kind::Year => {
                let y = x.as_i64().ok_or_else(|| bad("a whole number"))?;
                check_year(y).map_err(|e| format!("{name}: {e}"))?;
                json!(y)
            }
            Kind::OptYear => match x {
                Value::Null => Value::Null,
                _ => {
                    let y = x.as_i64().ok_or_else(|| bad("a whole number or null"))?;
                    check_year(y).map_err(|e| format!("{name}: {e}"))?;
                    json!(y)
                }
            },
            _ => {
                let s = x.as_str().ok_or_else(|| bad("text"))?.trim().to_string();
                if fd.max > 0 && s.chars().count() > fd.max {
                    return Err(format!("{name} is longer than {} characters", fd.max));
                }
                match fd.kind {
                    Kind::Markup => check_markup(&s).map_err(|e| format!("{name}: {e}"))?,
                    Kind::Url => check_url(&s).map_err(|e| format!("{name}: {e}"))?,
                    Kind::Township if !s.is_empty() && !self.township_keys().contains(&s) => {
                        return Err(format!(
                            "{name} must be one of {} or empty",
                            self.township_keys().join(", ")
                        ));
                    }
                    Kind::County if !s.is_empty() && !self.mun_order.contains(&s) => {
                        return Err(format!(
                            "{name} must be one of {} or empty",
                            self.mun_order.join(", ")
                        ));
                    }
                    Kind::Letter if !s.is_empty() && !self.places.contains_key(&s) => {
                        let mut keys: Vec<&String> = self.places.keys().collect();
                        keys.sort();
                        return Err(format!("{name} must be a lettered place {keys:?} or empty"));
                    }
                    Kind::PlaceKey if !self.pl.contains_key(&s) => {
                        let mut keys: Vec<&String> = self.pl.keys().collect();
                        keys.sort();
                        return Err(format!("{name} must be a place key: {keys:?}"));
                    }
                    Kind::Text if s.contains('\u{0}') => {
                        return Err(format!("{name} has a NUL character"));
                    }
                    _ => {}
                }
                json!(s)
            }
        };
        if fd.idx == usize::MAX {
            *v = out;
        } else if let Some(a) = v.as_array_mut().filter(|a| fd.idx >= a.len()) {
            // an optional trailing field (RATS citation or link, TLR lettered place, deed link): added only when
            // it has text; a RATS link given before any citation leaves the citation empty ("")
            if out != json!("") {
                a.resize(fd.idx, json!(""));
                a.push(out);
            }
        } else {
            v[fd.idx] = out;
        }
        Ok(())
    }

    /// Applies named changes to an entry. Unknown names, wrong types and invalid values are refused
    /// and nothing is changed. For TLR, `category` sets the page type (and the will sub-category).
    pub fn apply(
        &self,
        list: &str,
        v: &mut Value,
        changes: &Map<String, Value>,
    ) -> Result<(), String> {
        let mut out = v.clone();
        let defs = fields_of(list);
        let mut cat = None;
        for (k, x) in changes {
            if list == "TLR" && k == "category" {
                let c = x.as_str().unwrap_or("");
                cat = Some(CATEGORIES.iter().find(|(n, _)| *n == c).ok_or_else(|| {
                    format!("category must be one of: {} (got {x})", category_names())
                })?);
                continue;
            }
            let fd = defs.iter().find(|f| f.name == k).ok_or_else(|| {
                format!(
                    "{k:?} is not a field of a {list} record; fields: {}",
                    field_names(list).join(", ")
                )
            })?;
            self.set_field(fd, &mut out, x)?;
        }
        if let Some((name, q)) = cat {
            let was_will = out[1] == WILLS_SUB;
            out[0] = json!(q);
            if *name == WILLS {
                out[1] = json!(WILLS_SUB);
            } else if was_will && !changes.contains_key("subcategory") {
                out[1] = json!(name);
            }
        }
        // a cleared tax-list link leaves the entry with seven fields, and then with no citation, six
        if list == "RATS" && out.as_array().map(Vec::len) == Some(8) && out[7] == json!("") {
            out.as_array_mut().unwrap().truncate(7);
        }
        // a cleared tax-list citation leaves the entry with its original six fields
        if list == "RATS" && out.as_array().map(Vec::len) == Some(7) && out[6] == json!("") {
            out.as_array_mut().unwrap().truncate(6);
        }
        // a cleared lettered place leaves the entry with its original 14 fields
        if list == "TLR" && out.as_array().map(Vec::len) == Some(15) && out[14] == json!("") {
            out.as_array_mut().unwrap().truncate(14);
        }
        // a cleared deed link leaves the entry with its original five fields
        if list == "D" && out.as_array().map(Vec::len) == Some(6) && out[5] == json!("") {
            out.as_array_mut().unwrap().truncate(5);
        }
        if list == "TLR" && out[1] == WILLS_SUB && out[0] != "court" {
            return Err(format!(
                "the sub-category {WILLS_SUB:?} is for the category {WILLS:?}"
            ));
        }
        *v = out;
        Ok(())
    }

    /// A new TLR entry (the structured list every category can live in).
    pub fn new_tlr(&self, category: &str, fields: &Map<String, Value>) -> Result<Value, String> {
        let mut v = json!(["misc", "", "", "", "", "", 0, "", "", "", "", "", "", ""]);
        let mut all = fields.clone();
        all.insert("category".into(), json!(category));
        if !fields.contains_key("subcategory") && category != WILLS {
            all.insert("subcategory".into(), json!(category));
        }
        self.apply("TLR", &mut v, &all)?;
        if s(&v, 2).is_empty() {
            return Err(
                "title is required (what the record is, e.g. \"Deed\" or \"1830 Census\")".into(),
            );
        }
        if s(&v, 8).is_empty() {
            return Err("surname is required, as written in the record".into());
        }
        if s(&v, 5).is_empty() && int(&v, 6) == 0 {
            return Err("give a date or a year (date \"n.d.\" for undated)".into());
        }
        Ok(v)
    }

    /// Checks that an entry has its list's shape (used on every write and on restore).
    pub fn check_entry(&self, list: &str, v: &Value) -> Result<(), String> {
        let defs = fields_of(list);
        if defs[0].idx == usize::MAX {
            let s = v.as_str().ok_or("a text record must be a string")?;
            return check_markup(s);
        }
        let n = match list {
            "TLR" => 14,
            "D" => 5,
            _ => 6,
        };
        let len = v.as_array().map(Vec::len);
        // a RATS entry may carry a seventh field, its citation (text)
        let rats_cited = list == "RATS" && len == Some(7) && v[6].is_string();
        // and an eighth, its document link (http(s) only)
        let rats_linked = list == "RATS"
            && len == Some(8)
            && v[6].is_string()
            && v[7].as_str().is_some_and(|u| check_url(u).is_ok());
        // a TLR entry may carry a fifteenth field, its lettered place (an R key)
        let tlr_lettered = list == "TLR"
            && len == Some(15)
            && v[14].as_str().is_some_and(|k| self.places.contains_key(k));
        // a deed may carry a sixth field, its document link (http(s) only)
        let d_linked =
            list == "D" && len == Some(6) && v[5].as_str().is_some_and(|u| check_url(u).is_ok());
        if len != Some(n) && !rats_cited && !rats_linked && !tlr_lettered && !d_linked {
            return Err(format!("a {list} record must have {n} fields"));
        }
        if list == "TLR" && !self.tflab.contains_key(s(v, 0)) {
            return Err(format!("unknown record type {:?}", v[0]));
        }
        Ok(())
    }

    /// Text of a record that could name a living person: a date or year after 1900.
    pub fn dates_text(list: &str, v: &Value) -> String {
        match list {
            "TLR" => format!("{} {}", s(v, 5), int(v, 6)),
            "D" => int(v, 1).to_string(),
            "RATS" => format!("{} {}", int(v, 1), v[4].as_i64().unwrap_or(0)),
            _ => v.as_str().unwrap_or("").to_string(),
        }
    }
}

/// Validates a township history: text (only <b> and <i>), and sources as [label, https link].
pub fn township_history(history: &str, sources: &[(String, String)]) -> Result<Value, String> {
    let h = history.trim();
    if h.is_empty() || h.chars().count() > 4000 {
        return Err("history must be 1 to 4000 characters".into());
    }
    check_markup(h).map_err(|e| format!("history: {e}"))?;
    let mut s = vec![];
    for (label, url) in sources {
        let (l, u) = (label.trim(), url.trim());
        if l.is_empty() || l.chars().count() > 200 || l.contains('<') {
            return Err(format!(
                "source label {label:?} must be 1 to 200 characters, no tags"
            ));
        }
        if u.is_empty() {
            return Err(format!("source {label:?} needs a link"));
        }
        check_url(u).map_err(|e| format!("source {label:?}: {e}"))?;
        s.push(json!([l, u]));
    }
    Ok(json!({"h": h, "s": s}))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn seed() -> (Vec<(String, Value)>, Value) {
        #[derive(serde::Deserialize)]
        struct Ds {
            name: String,
            value: Value,
        }
        let root = concat!(env!("CARGO_MANIFEST_DIR"), "/../../seed/");
        let sets: Vec<Ds> =
            serde_json::from_slice(&std::fs::read(format!("{root}datasets.json")).unwrap())
                .unwrap();
        let recs: Value =
            serde_json::from_slice(&std::fs::read(format!("{root}records.json")).unwrap()).unwrap();
        (sets.into_iter().map(|d| (d.name, d.value)).collect(), recs)
    }

    /// Entries the 30 Nov 2026 review decided to add, listed by the 2 Dec 2026 code change (EXTRA_PMAP,
    /// D_CTY, townships the page cannot list, new counties) or by filling their county field.
    const NOW_LISTED: &[&str] = &[
        // Place D, Beaver Brook (MD 2-11, MD 13)
        "s72f799711a6b8897",
        "sd01611fb5f157633",
        "s6cffcdfa1e880f1a",
        "s45d447785b1eb2c8",
        "s2cb1d29a80086566",
        "sa8332b603336d610",
        "sb23ebc56506be2b8",
        "s88ff9ff53b4ba5ad",
        "s46cfa13fb1a49663",
        "sa548fbf116d0ba41",
        "sce5539d7e19354a3",
        // Place K (MK 0), Place R (MR 0-2)
        "s476e10bad8357a46",
        "sbd0229e0c2db27c2",
        "sf6064d1163337a2d",
        "s69cb7a4c255e716c",
        // D 4 Orangetown; Franklin and Newtown (A 222, A 223, T 150, T 275, T 276, T 289, T 304)
        "sc3c31d4269fac47c",
        "s5b7baa7c6ccbaa30",
        "s4b3c67bed49627b0",
        "s2e962453ca3ded7b",
        "s202bf0bb48400f67",
        "s3a6ddd643094ae38",
        "sdce39a0a6493ad08",
        "sdb1419cfe0b5c43b",
    ];

    /// The ids, and every field the importer stores except sections, match what the page showed
    /// for all 900 records; the other entries are exactly the ones the page did not list.
    #[test]
    fn seed_ids_and_derived_fields_match_the_page() {
        let (mut sets, recs) = seed();
        let entries = split_seed(&mut sets).unwrap();
        let ctx = Ctx::new(&sets).unwrap();
        let page: HashMap<&str, &Value> = recs["records"]
            .as_array()
            .unwrap()
            .iter()
            .map(|r| (r["id"].as_str().unwrap(), r))
            .collect();
        assert_eq!(page.len(), 900);
        let mut found = 0;
        let mut added = 0;
        for e in &entries {
            let mut d = ctx.derive(&e.list, e.group.as_deref(), &e.value);
            d.listed &= !held(&e.page_id);
            if NOW_LISTED.contains(&e.page_id.as_str()) {
                assert!(d.listed, "{} should now be listed", e.page_id);
                added += 1;
                ctx.check_entry(&e.list, &e.value).unwrap();
                continue;
            }
            match page.get(e.page_id.as_str()) {
                Some(r) => {
                    found += 1;
                    assert!(d.listed, "{} should be listed", e.page_id);
                    assert_eq!(d.y, r["y"], "{} y", e.page_id);
                    assert_eq!(d.t, r["t"], "{} t", e.page_id);
                    assert_eq!(d.c, r["c"], "{} c", e.page_id);
                    assert_eq!(d.d, r["d"], "{} d", e.page_id);
                    assert_eq!(d.p, r["p"], "{} p", e.page_id);
                    assert_eq!(json!(d.mk), r["mk"], "{} mk", e.page_id);
                    assert_eq!(
                        d.year.map(|y| y.to_string()),
                        r["year"].as_str().map(str::to_string)
                    );
                }
                None => assert!(
                    !d.listed,
                    "{} {:?} should not be listed",
                    e.page_id, e.value
                ),
            }
            ctx.check_entry(&e.list, &e.value).unwrap();
        }
        assert_eq!(found, 900);
        assert_eq!(added, NOW_LISTED.len());
        assert_eq!(entries.len(), 956);
    }

    /// A lettered place is a separate, optional fifteenth TLR field: setting it leaves the other 14
    /// unchanged and adds the lettered marker to the record's marker keys (one record, shown at two
    /// places); clearing it restores the original entry; an unknown letter is refused.
    #[test]
    fn tlr_lettered_place_is_an_optional_separate_field() {
        let (mut sets, _) = seed();
        let entries = split_seed(&mut sets).unwrap();
        let ctx = Ctx::new(&sets).unwrap();
        let e = entries
            .iter()
            .find(|e| e.list == "TLR" && e.value[12] == "pequannock")
            .unwrap();
        let orig = e.value.clone();
        assert_eq!(entry_fields("TLR", &orig)["lettered_place"], json!(""));
        let before = ctx.derive("TLR", None, &orig);
        let mut v = orig.clone();
        let mut ch = Map::new();
        ch.insert("lettered_place".into(), json!("A"));
        ctx.apply("TLR", &mut v, &ch).unwrap();
        assert_eq!(v.as_array().unwrap().len(), 15);
        assert_eq!(&v.as_array().unwrap()[..14], &orig.as_array().unwrap()[..]);
        ctx.check_entry("TLR", &v).unwrap();
        let after = ctx.derive("TLR", None, &v);
        let mut mk = before.mk.clone();
        mk.push("m:A".into());
        assert_eq!(after.mk, mk);
        assert_eq!(
            (after.y, after.c, after.d, after.p, after.listed),
            (before.y, before.c, before.d, before.p, before.listed)
        );
        ch.insert("lettered_place".into(), json!(""));
        ctx.apply("TLR", &mut v, &ch).unwrap();
        assert_eq!(v, orig);
        ch.insert("lettered_place".into(), json!("Z"));
        assert!(ctx.apply("TLR", &mut v, &ch).is_err());
        let mut bad = orig.clone();
        bad.as_array_mut().unwrap().push(json!("Z"));
        assert!(ctx.check_entry("TLR", &bad).is_err());
    }

    /// A tax-list document link is an optional eighth field: setting it on an entry without a citation
    /// adds an empty citation, clearing it restores the original entry, and only http(s) links are taken.
    #[test]
    fn rats_url_is_an_optional_eighth_field() {
        let (mut sets, _) = seed();
        let entries = split_seed(&mut sets).unwrap();
        let ctx = Ctx::new(&sets).unwrap();
        let e = entries.iter().find(|e| e.list == "RATS").unwrap();
        let orig = e.value.clone();
        assert_eq!(entry_fields("RATS", &orig)["url"], json!(""));
        let mut v = orig.clone();
        let mut ch = Map::new();
        ch.insert(
            "url".into(),
            json!("https://www.familysearch.org/ark:/61903/3:1:X"),
        );
        ctx.apply("RATS", &mut v, &ch).unwrap();
        let a = v.as_array().unwrap();
        assert_eq!(a.len(), 8);
        assert_eq!(a[6], json!(""));
        assert_eq!(&a[..6], &orig.as_array().unwrap()[..]);
        ctx.check_entry("RATS", &v).unwrap();
        assert_eq!(entry_fields("RATS", &v)["citation"], json!(""));
        let (before, after) = (
            ctx.derive("RATS", None, &orig),
            ctx.derive("RATS", None, &v),
        );
        if !before.d.is_empty() && before.d != "\u{2014}" {
            assert_eq!(after.d, format!("{} image", before.d));
        }
        let mut c = Map::new();
        c.insert("citation".into(), json!("Tax Lists Index, p. 1"));
        ctx.apply("RATS", &mut v, &c).unwrap();
        assert_eq!(v[6], json!("Tax Lists Index, p. 1"));
        ch.insert("url".into(), json!(""));
        ctx.apply("RATS", &mut v, &ch).unwrap();
        assert_eq!(v.as_array().unwrap().len(), 7);
        c.insert("citation".into(), json!(""));
        ctx.apply("RATS", &mut v, &c).unwrap();
        assert_eq!(v, orig);
        let mut bad = Map::new();
        bad.insert("url".into(), json!("javascript:alert(1)"));
        assert!(ctx.apply("RATS", &mut orig.clone(), &bad).is_err());
    }

    /// A tax-list citation is a separate, optional seventh field: setting it leaves the other six
    /// unchanged, clearing it restores the original six-field entry, and entries without one are untouched.
    #[test]
    fn rats_citation_is_an_optional_separate_field() {
        let (mut sets, _) = seed();
        let entries = split_seed(&mut sets).unwrap();
        let ctx = Ctx::new(&sets).unwrap();
        let e = entries.iter().find(|e| e.list == "RATS").unwrap();
        let orig = e.value.clone();
        assert_eq!(entry_fields("RATS", &orig)["citation"], json!(""));
        let mut v = orig.clone();
        let mut ch = Map::new();
        ch.insert(
            "citation".into(),
            json!("Tax Lists Index, p. 901, index entry \"X\"."),
        );
        ctx.apply("RATS", &mut v, &ch).unwrap();
        assert_eq!(v.as_array().unwrap().len(), 7);
        assert_eq!(&v.as_array().unwrap()[..6], &orig.as_array().unwrap()[..]);
        ctx.check_entry("RATS", &v).unwrap();
        assert_eq!(
            ctx.derive("RATS", None, &v).c,
            ctx.derive("RATS", None, &orig).c
        );
        ch.insert("citation".into(), json!(""));
        ctx.apply("RATS", &mut v, &ch).unwrap();
        assert_eq!(v, orig);
        let mut none = orig.clone();
        ctx.apply("RATS", &mut none, &Map::new()).unwrap();
        assert_eq!(none, orig);
        assert!(
            ctx.check_entry("RATS", &json!(["a", 1790, "b", "", null, "", 5]))
                .is_err()
        );
    }

    #[test]
    fn assemble_round_trips_the_seed_and_writes_rid() {
        let (orig, _) = seed();
        let mut sets = orig.clone();
        let entries = split_seed(&mut sets).unwrap();
        let out = assemble(&sets, &entries);
        let mut norm_orig = orig.clone();
        for (n, v) in &mut norm_orig {
            if n == "TLR" {
                v.as_array_mut().unwrap().iter_mut().for_each(normalize_tlr);
            }
        }
        assert_eq!(&out[..out.len() - 1], &norm_orig[..]);
        let (name, rid) = out.last().unwrap();
        assert_eq!(name, "RID");
        assert_eq!(rid["T"].as_array().unwrap().len(), 518);
        assert_eq!(rid["M"]["A"].as_array().unwrap().len(), 6);
        // A removed entry is left out of both its list and RID.
        let fewer: Vec<Entry> = entries
            .iter()
            .filter(|e| e.list != "D" || e.position != 0)
            .cloned()
            .collect();
        let out = assemble(&sets, &fewer);
        let d = &out.iter().find(|(n, _)| n == "D").unwrap().1;
        assert_eq!(d.as_array().unwrap().len(), 133);
        assert_eq!(
            out.last().unwrap().1["D"][0],
            json!(
                entries
                    .iter()
                    .find(|e| e.list == "D" && e.position == 1)
                    .unwrap()
                    .page_id
            )
        );
    }

    #[test]
    fn existing_markup_and_links_pass_validation() {
        let (mut sets, _) = seed();
        let entries = split_seed(&mut sets).unwrap();
        let ctx = Ctx::new(&sets).unwrap();
        for e in &entries {
            let fields = entry_fields(&e.list, &e.value);
            let mut v = e.value.clone();
            let mut m = fields.as_object().unwrap().clone();
            // Leave out values the importer kept but a new edit may not set.
            m.retain(|k, x| {
                !(k == "year"
                    && x.as_i64()
                        .is_some_and(|y| y != 0 && !(1600..=2100).contains(&y)))
            });
            ctx.apply(&e.list, &mut v, &m)
                .unwrap_or_else(|err| panic!("{}: {err}", e.page_id));
            assert_eq!(v, e.value, "{} changes on a no-op update", e.page_id);
        }
        let oldtw = &sets.iter().find(|(n, _)| n == "OLDTW").unwrap().1;
        for (k, t) in oldtw.as_object().unwrap() {
            let src: Vec<(String, String)> = t["s"]
                .as_array()
                .unwrap()
                .iter()
                .map(|p| (p[0].as_str().unwrap().into(), p[1].as_str().unwrap().into()))
                .collect();
            assert_eq!(
                township_history(t["h"].as_str().unwrap(), &src).unwrap(),
                *t,
                "{k}"
            );
        }
    }

    #[test]
    fn categories_validate_and_map_to_page_types() {
        let (mut sets, _) = seed();
        split_seed(&mut sets).unwrap();
        let ctx = Ctx::new(&sets).unwrap();
        let fields = json!({"title": "Will", "surname": "Kent", "given_names": "Jacob", "date": "1801", "year": 1801,
                            "county": "Essex", "township": "caldwell"});
        let fields = fields.as_object().unwrap();
        for (name, q) in CATEGORIES {
            let v = ctx.new_tlr(name, fields).unwrap();
            assert_eq!(v[0], q);
            assert_eq!(tlr_category(&v), name);
            let d = ctx.derive("TLR", None, &v);
            assert!(d.listed);
            assert_eq!(d.mk, vec!["t:caldwell"]);
        }
        let err = ctx.new_tlr("Probate", fields).unwrap_err();
        assert!(err.contains("Wills and probate estates"), "{err}");
        // Changing a will to another category drops the will sub-category.
        let mut v = ctx.new_tlr(WILLS, fields).unwrap();
        assert_eq!(v[1], WILLS_SUB);
        ctx.apply(
            "TLR",
            &mut v,
            json!({"category": "Court"}).as_object().unwrap(),
        )
        .unwrap();
        assert_eq!(
            (v[0].as_str(), v[1].as_str()),
            (Some("court"), Some("Court"))
        );
    }

    #[test]
    fn a_deed_takes_an_optional_link() {
        let (mut sets, _) = seed();
        let entries = split_seed(&mut sets).unwrap();
        let ctx = Ctx::new(&sets).unwrap();
        let e = entries.iter().find(|e| e.list == "D").unwrap();
        let mut v = e.value.clone();
        assert_eq!(v.as_array().unwrap().len(), 5);
        assert_eq!(entry_fields("D", &v)["url"], "");
        let before = ctx.derive("D", None, &v);
        let u = "https://www.familysearch.org/ark:/61903/3:1:TEST?i=1&cat=2";
        ctx.apply("D", &mut v, json!({"url": u}).as_object().unwrap())
            .unwrap();
        assert_eq!(v.as_array().unwrap().len(), 6);
        assert_eq!(v[5], u);
        ctx.check_entry("D", &v).unwrap();
        assert_eq!(entry_fields("D", &v)["url"], u);
        let after = ctx.derive("D", None, &v);
        assert_eq!(after.d, format!("{} image", before.d));
        assert_eq!((after.c, after.mk), (before.c, before.mk));
        for bad in ["javascript:alert(1)", "https://x\" onclick=\"y"] {
            let mut w = v.clone();
            assert!(
                ctx.apply("D", &mut w, json!({"url": bad}).as_object().unwrap())
                    .is_err()
            );
            assert_eq!(w, v);
        }
        // clearing the link gives back the five-field entry
        ctx.apply("D", &mut v, json!({"url": ""}).as_object().unwrap())
            .unwrap();
        assert_eq!(v, e.value);
        let mut w = v.clone();
        w.as_array_mut().unwrap().push(json!("javascript:x"));
        assert!(ctx.check_entry("D", &w).is_err());
    }

    #[test]
    fn invalid_fields_are_refused_without_changes() {
        let (mut sets, _) = seed();
        split_seed(&mut sets).unwrap();
        let ctx = Ctx::new(&sets).unwrap();
        let ok = json!({"title": "Deed", "surname": "Kent", "year": 1790});
        let mut v = ctx.new_tlr("Land", ok.as_object().unwrap()).unwrap();
        let before = v.clone();
        for bad in [
            json!({"nope": "x"}),
            json!({"year": "1790"}),
            json!({"year": 99}),
            json!({"url": "javascript:alert(1)"}),
            json!({"url": "https://x\" onclick=\"y"}),
            json!({"township": "atlantis"}),
            json!({"county": "Gotham"}),
            json!({"county": "warren"}),
            // Tioga is a county in both Pennsylvania and New York: the key must say which
            json!({"county": "Tioga"}),
            json!({"title": "ok", "category": "Land records"}),
        ] {
            assert!(
                ctx.apply("TLR", &mut v, bad.as_object().unwrap()).is_err(),
                "{bad}"
            );
            assert_eq!(v, before);
        }
        // counties on the overview map without townships drawn are accepted
        for c in [
            "Warren",
            "Sullivan",
            "Bucks",
            "New Haven",
            "Bradford",
            "Tioga (PA)",
            "Tioga (NY)",
            "Cayuga",
        ] {
            let mut w = v.clone();
            ctx.apply("TLR", &mut w, json!({"county": c}).as_object().unwrap())
                .unwrap();
        }
        let mut r = json!(["Abram Kent", 1812, "tax list", "", null, "newprov"]);
        assert!(
            ctx.apply(
                "RATS",
                &mut r,
                json!({"entry": "<script>x</script>"}).as_object().unwrap()
            )
            .is_err()
        );
        assert!(
            ctx.apply(
                "RATS",
                &mut r,
                json!({"entry": "<b>96 ac</b>", "year_to": 1814})
                    .as_object()
                    .unwrap()
            )
            .is_ok()
        );
        let mut u = json!("1809: text");
        assert!(
            ctx.apply(
                "UNPLACED_M",
                &mut u,
                json!({"text": "<a href=x>y</a>"}).as_object().unwrap()
            )
            .is_err()
        );
        assert!(township_history("ok", &[("W".into(), "ftp://x".into())]).is_err());
        assert!(township_history("<img src=x>", &[]).is_err());
    }

    #[test]
    fn page_id_hash_matches_the_page() {
        // From the page: sids().D[0] for the first seed deed.
        let (mut sets, recs) = seed();
        let entries = split_seed(&mut sets).unwrap();
        let first = recs["records"]
            .as_array()
            .unwrap()
            .iter()
            .find(|r| {
                r["c"]
                    .as_str()
                    .unwrap()
                    .starts_with("Essex deed, ark 3Q9M-CS4X-57QM")
            })
            .unwrap();
        assert_eq!(entries[0].page_id, first["id"].as_str().unwrap());
    }
}
