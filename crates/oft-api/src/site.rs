//! The public site: the v114 page split into index.html + app.js, and data.js built from the
//! database. No write routes exist here; all writes go through MCP.

use std::sync::{Arc, LazyLock, atomic::Ordering};

use axum::{
    extract::{Path, State},
    http::{HeaderMap, HeaderValue, StatusCode, Uri, header},
    response::{Html, IntoResponse, Redirect, Response},
};
use serde_json::json;
use sha2::{Digest, Sha256};

use crate::AppState;

pub type Cached = (Arc<str>, Arc<str>);

pub const INDEX_HTML: &str = include_str!("../../../frontend/index.html");
/// The page script: the overview map geometry (frontend/overview.js, `const OVG`), the base map under both regions
/// (frontend/basemap.js, `const BASEG`), the township lines
/// about 1830 for Passaic, Bergen, Union and Sussex (frontend/townships.js, `const TWX`), the terrain
/// from published data (frontend/terrain.js, `const TERG`), the second region's
/// base map (frontend/region2.js, `const R2G`) and its lines about 1830 (frontend/region2-lines.js, `const R2L`), the third region's rivers and county lines 1810/1830 (frontend/region3.js, region3-lines.js), app.js, then the third and second regions' maps (frontend/region3-map.js, region2-map.js).
pub const APP_JS: &str = concat!(
    include_str!("../../../frontend/overview.js"),
    include_str!("../../../frontend/basemap.js"),
    include_str!("../../../frontend/townships.js"),
    include_str!("../../../frontend/terrain.js"),
    include_str!("../../../frontend/region2.js"),
    include_str!("../../../frontend/region2-lines.js"),
    include_str!("../../../frontend/counties1830.js"),
    include_str!("../../../frontend/region3.js"),
    include_str!("../../../frontend/region3-lines.js"),
    include_str!("../../../frontend/region3-terrain.js"),
    include_str!("../../../frontend/app.js"),
    include_str!("../../../frontend/basemap-map.js"),
    include_str!("../../../frontend/region3-map.js"),
    include_str!("../../../frontend/region2-map.js")
);
const SCRIPTS: &str = "<script src=\"data.js\"></script>\n<script src=\"app.js\"></script>";

/// data.js for visitors: all datasets (record lists built from the record rows, with RID) and the
/// published research. Cached until research or records change.
pub async fn data_js(State(st): State<AppState>, headers: HeaderMap) -> Response {
    let cached = st.data_js.read().await.clone();
    let (etag, body) = match cached {
        Some(c) => c,
        None => {
            // One rebuild at a time: visitors who arrive meanwhile wait here (holding no connection) and
            // then use the finished copy, instead of each building their own and draining the pool.
            let _one = st.data_build.lock().await;
            if let Some(c) = st.data_js.read().await.clone() {
                return data_js_response(&headers, c);
            }
            let generation = st.data_gen.load(Ordering::SeqCst);
            match build_public_data_js(&st).await {
                Ok(c) => {
                    // Cache only if research did not change while this was built.
                    let mut w = st.data_js.write().await;
                    if st.data_gen.load(Ordering::SeqCst) == generation {
                        *w = Some(c.clone());
                    }
                    c
                }
                Err(e) => {
                    tracing::error!("data.js: {e}");
                    return StatusCode::SERVICE_UNAVAILABLE.into_response();
                }
            }
        }
    };
    data_js_response(&headers, (etag, body))
}

fn data_js_response(headers: &HeaderMap, (etag, body): Cached) -> Response {
    if headers
        .get(header::IF_NONE_MATCH)
        .is_some_and(|v| v.as_bytes() == etag.as_bytes())
    {
        return StatusCode::NOT_MODIFIED.into_response();
    }
    (
        [
            (
                header::CONTENT_TYPE,
                HeaderValue::from_static("text/javascript; charset=utf-8"),
            ),
            (header::CACHE_CONTROL, HeaderValue::from_static("no-cache")),
            (
                header::ETAG,
                HeaderValue::from_str(&etag).expect("etag is ascii"),
            ),
        ],
        body.to_string(),
    )
        .into_response()
}

/// Rebuilds counted by the tests.
#[cfg(test)]
pub static BUILDS: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);

async fn build_public_data_js(st: &AppState) -> Result<Cached, oft_db::sqlx::Error> {
    #[cfg(test)]
    BUILDS.fetch_add(1, Ordering::SeqCst);
    let mut c = st.pool.acquire().await.inspect_err(|e| {
        tracing::error!(
            "pool: data.js build failed: {e} ({})",
            crate::pool_stats(&st.pool)
        )
    })?;
    let sets = oft_db::page_datasets(&mut c).await?;
    let research = oft_db::research(&mut c).await?.published().to_page();
    let updated = oft_db::content_updated(&mut c).await?;
    let body = oft_domain::render_data_js(&sets, &research, &updated_js(updated.as_deref()));
    let etag = format!("\"{:x}\"", Sha256::digest(body.as_bytes()));
    Ok((etag.into(), body.into()))
}

/// `const UPDATED="YYYY-MM-DD";` (or null): the latest record or township-history change, shown
/// as the page's "Last updated" date.
fn updated_js(date: Option<&str>) -> String {
    format!("const UPDATED={};\n", json!(date))
}

/// A content hash for a file that is built into the program, used as its ETag: the browser keeps its
/// copy and asks only whether it is still current (`no-cache`), so a returning visitor downloads the page
/// and its script again only after a new version is published.
fn etag_of(body: &str) -> String {
    format!("\"{:x}\"", Sha256::digest(body.as_bytes()))
}
static INDEX_ETAG: LazyLock<String> = LazyLock::new(|| etag_of(INDEX_HTML));
static APP_ETAG: LazyLock<String> = LazyLock::new(|| etag_of(APP_JS));

/// The response for a built-in file that the browser revalidates on every visit (ETag + no-cache).
fn revalidated(
    headers: &HeaderMap,
    etag: &str,
    content_type: &'static str,
    body: &'static str,
) -> Response {
    if headers
        .get(header::IF_NONE_MATCH)
        .is_some_and(|v| v.as_bytes() == etag.as_bytes())
    {
        return (
            StatusCode::NOT_MODIFIED,
            [(
                header::ETAG,
                HeaderValue::from_str(etag).expect("etag is ascii"),
            )],
        )
            .into_response();
    }
    (
        [
            (header::CONTENT_TYPE, HeaderValue::from_static(content_type)),
            (header::CACHE_CONTROL, HeaderValue::from_static("no-cache")),
            (
                header::ETAG,
                HeaderValue::from_str(etag).expect("etag is ascii"),
            ),
        ],
        body,
    )
        .into_response()
}

pub async fn index(headers: HeaderMap) -> Response {
    revalidated(
        &headers,
        &INDEX_ETAG,
        "text/html; charset=utf-8",
        INDEX_HTML,
    )
}

pub async fn app_js(headers: HeaderMap) -> Response {
    revalidated(
        &headers,
        &APP_ETAG,
        "text/javascript; charset=utf-8",
        APP_JS,
    )
}

/// The site's own copies of its three typefaces (SIL Open Font License; frontend/fonts/LICENSE.md), so a
/// visit needs no other host. The file names carry a version, so browsers may keep them for a year.
const FONTS: &[(&str, &[u8])] = &[
    (
        "inter-latin-v1.woff2",
        include_bytes!("../../../frontend/fonts/inter-latin-v1.woff2"),
    ),
    (
        "inter-latin-ext-v1.woff2",
        include_bytes!("../../../frontend/fonts/inter-latin-ext-v1.woff2"),
    ),
    (
        "source-serif-4-latin-v1.woff2",
        include_bytes!("../../../frontend/fonts/source-serif-4-latin-v1.woff2"),
    ),
    (
        "source-serif-4-latin-ext-v1.woff2",
        include_bytes!("../../../frontend/fonts/source-serif-4-latin-ext-v1.woff2"),
    ),
    (
        "source-serif-4-italic-latin-v1.woff2",
        include_bytes!("../../../frontend/fonts/source-serif-4-italic-latin-v1.woff2"),
    ),
    (
        "source-serif-4-italic-latin-ext-v1.woff2",
        include_bytes!("../../../frontend/fonts/source-serif-4-italic-latin-ext-v1.woff2"),
    ),
    (
        "space-grotesk-latin-v1.woff2",
        include_bytes!("../../../frontend/fonts/space-grotesk-latin-v1.woff2"),
    ),
    (
        "space-grotesk-latin-ext-v1.woff2",
        include_bytes!("../../../frontend/fonts/space-grotesk-latin-ext-v1.woff2"),
    ),
];

pub async fn font(Path(name): Path<String>) -> Response {
    match FONTS.iter().find(|(n, _)| *n == name) {
        Some((_, bytes)) => (
            [
                (header::CONTENT_TYPE, "font/woff2"),
                (header::CACHE_CONTROL, "public, max-age=31536000, immutable"),
            ],
            *bytes,
        )
            .into_response(),
        None => not_found().await.into_response(),
    }
}

/// The browser-tab icon (frontend/favicon.svg).
pub const FAVICON_SVG: &str = include_str!("../../../frontend/favicon.svg");

pub async fn favicon() -> impl IntoResponse {
    (
        [
            (header::CONTENT_TYPE, "image/svg+xml"),
            (header::CACHE_CONTROL, "public, max-age=86400"),
        ],
        FAVICON_SVG,
    )
}

const NOT_FOUND_HTML: &str = include_str!("../../../frontend/404.html");

async fn not_found() -> (StatusCode, Html<&'static str>) {
    (StatusCode::NOT_FOUND, Html(NOT_FOUND_HTML))
}

/// Any other address: a page address typed with a trailing slash (/records/) goes to the page; everything
/// else gets a short "page not found" page with a link to the map, instead of an empty white page.
pub async fn fallback(uri: Uri) -> Response {
    let path = uri.path();
    let trimmed = path.trim_end_matches('/');
    if path.ends_with('/') && matches!(trimmed, "/records" | "/names" | "/about" | "/index.html") {
        return Redirect::permanent(trimmed).into_response();
    }
    not_found().await.into_response()
}

/// The map engine (MapLibre GL JS 4.7.1, 3-Clause BSD, frontend/vendor/), served from this site so no other host is
/// needed. If it cannot load or the browser has no WebGL, the map is drawn as before, without the base map.
const MAPLIBRE_JS: &str = include_str!("../../../frontend/vendor/maplibre-gl.js");

pub async fn maplibre_js() -> impl IntoResponse {
    (
        [
            (header::CONTENT_TYPE, "text/javascript; charset=utf-8"),
            (header::CACHE_CONTROL, "public, max-age=86400"),
        ],
        MAPLIBRE_JS,
    )
}

pub async fn health(State(st): State<AppState>) -> StatusCode {
    match oft_db::sqlx::query("SELECT 1").execute(&st.pool).await {
        Ok(_) => StatusCode::OK,
        Err(_) => StatusCode::SERVICE_UNAVAILABLE,
    }
}

/// One self-contained page for the MCP App preview: data and code inline (the host's sandbox
/// cannot fetch from this site). Research arrives from the host in the tool result, so this page
/// starts with none, and the bridge hands it to the page's research code.
pub async fn preview_html(st: &AppState) -> Result<String, oft_db::sqlx::Error> {
    let mut c = st.pool.acquire().await?;
    let sets = oft_db::page_datasets(&mut c).await?;
    let updated = oft_db::content_updated(&mut c).await?;
    let data = oft_domain::render_data_js(
        &sets,
        &json!({"version": 1, "profiles": [], "familyGroups": []}),
        &updated_js(updated.as_deref()),
    );
    let inline = format!(
        "<script>{data}</script>\n<script>{APP_JS}</script>\n<script>{PREVIEW_BRIDGE}</script>"
    );
    Ok(INDEX_HTML.replacen(SCRIPTS, &inline, 1))
}

/// MCP Apps host bridge (JSON-RPC over postMessage): initialize, then wait for the tool result,
/// whose structuredContent carries {research, select}.
const PREVIEW_BRIDGE: &str = r#"(function(){
  let id=0;const send=m=>window.parent.postMessage(Object.assign({jsonrpc:'2.0'},m),'*');
  const apply=r=>{const s=r&&(r.structuredContent||r);if(s&&s.research&&window.__oftResearch)window.__oftResearch(s.research,s.select||'')};
  window.addEventListener('message',e=>{const m=e.data;if(!m||m.jsonrpc!=='2.0')return;
    if(m.id===1&&m.result){send({method:'ui/notifications/initialized',params:{}});return}
    if(typeof m.method==='string'&&/tool-result$/.test(m.method))apply(m.params)});
  send({id:++id,method:'ui/initialize',params:{protocolVersion:'2026-01-26',appInfo:{name:'Kent and Kint Records Map preview',version:'1'},appCapabilities:{}}});
  const size=()=>send({method:'ui/notifications/size-changed',params:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight}});
  new ResizeObserver(size).observe(document.documentElement);
})();"#;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn index_loads_data_then_app() {
        assert_eq!(INDEX_HTML.matches(SCRIPTS).count(), 1);
    }

    #[test]
    fn page_needs_no_other_host_for_fonts() {
        assert!(!INDEX_HTML.contains("fonts.googleapis.com"));
        for (name, bytes) in FONTS {
            assert!(
                INDEX_HTML.contains(&format!("fonts/{name}")),
                "{name} not used"
            );
            assert_eq!(&bytes[..4], b"wOF2", "{name} is not woff2");
        }
    }

    #[test]
    fn etags_follow_content() {
        assert_ne!(*INDEX_ETAG, *APP_ETAG);
        assert_eq!(*APP_ETAG, etag_of(APP_JS));
    }
}
