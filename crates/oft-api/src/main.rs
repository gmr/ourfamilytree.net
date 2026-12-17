use std::{net::SocketAddr, path::PathBuf, sync::Arc, time::Instant};

use axum::http::{HeaderName, HeaderValue};
use axum::{
    Router, middleware,
    routing::{get, post},
};
use clap::{Parser, Subcommand};
use oft_db::sqlx::PgPool;
use rmcp::transport::streamable_http_server::{
    StreamableHttpServerConfig, StreamableHttpService, session::local::LocalSessionManager,
};
use serde_json::Value;
use tokio::sync::{Mutex, RwLock};
use tower_http::{
    compression::CompressionLayer, set_header::SetResponseHeaderLayer, trace::TraceLayer,
};
use tracing_subscriber::{EnvFilter, layer::SubscriberExt, util::SubscriberInitExt};

mod admin;
mod auth;
mod jobs;
pub mod mcp;
mod ops;
mod site;

#[derive(Parser)]
#[command(
    name = "oft-api",
    about = "Kent and Kint Records Map: site, MCP server and admin commands"
)]
struct Cli {
    /// PostgreSQL URL, for example postgres://user:pass@host:5432/db?sslmode=verify-full&sslrootcert=ca.crt
    #[arg(long, env = "DATABASE_URL", global = true, hide_env_values = true)]
    database_url: Option<String>,
    #[command(subcommand)]
    command: Option<Cmd>,
}

#[derive(Subcommand)]
enum Cmd {
    /// Run the web server and MCP endpoint (default).
    Serve,
    /// Load the map data and records extracted by tools/extract (safe to re-run: record ids are kept).
    ImportSeed {
        #[arg(long, default_value = "seed/datasets.json")]
        datasets: PathBuf,
        #[arg(long, default_value = "seed/records.json")]
        records: PathBuf,
        /// Import even though records or township histories were edited through MCP since the
        /// last seed import (those edits are undone; take a backup first).
        #[arg(long)]
        force: bool,
    },
    /// Store the section names the running site shows, read by tools/extract/records.mjs
    /// (`just parity` writes data/records-site.json). New and moved records get theirs this way.
    ImportSections {
        #[arg(long, default_value = "data/records-site.json")]
        records: PathBuf,
    },
    /// Import a research JSON file (v1 from the old page, or v2).
    ImportResearch {
        #[arg(long)]
        file: PathBuf,
        /// Delete all research first (a backup is taken).
        #[arg(long)]
        replace: bool,
        /// Report only.
        #[arg(long)]
        dry_run: bool,
    },
    /// List people who have signed in to the MCP server (who may sign in is ADMIN_EMAILS).
    UserList,
    /// Take a manual research backup now.
    Backup,
}

#[derive(Clone)]
pub struct Google {
    pub client_id: String,
    pub client_secret: String,
}

#[derive(Clone)]
pub struct AppState {
    pub pool: PgPool,
    /// Public origin, no trailing slash, e.g. https://ourfamilytree.net
    pub base_url: String,
    pub google: Option<Google>,
    /// Development only: sign every MCP login in as this email, without Google.
    pub dev_login_email: Option<String>,
    /// Lower-case emails allowed to sign in to the MCP server (ADMIN_EMAILS, comma-separated).
    pub admin_emails: Arc<std::collections::HashSet<String>>,
    /// Lower-case emails that may approve proposed record changes on the website (APPROVER_EMAILS).
    /// A connector token can never approve, whoever it belongs to.
    pub approver_emails: Arc<std::collections::HashSet<String>>,
    pub http: reqwest::Client,
    /// (etag, body) of the public data.js; None until built or after research changes.
    pub data_js: Arc<RwLock<Option<site::Cached>>>,
    /// Bumped by every invalidate(); a data.js built before a bump is never cached.
    pub data_gen: Arc<std::sync::atomic::AtomicU64>,
    pub auth_window: Arc<Mutex<(Instant, u32)>>,
    /// Held while data.js is rebuilt, so that only one rebuild runs at a time however many visitors ask.
    pub data_build: Arc<Mutex<()>>,
}

/// How long to wait for a database connection before reporting "pool timed out" (sqlx's default, made explicit).
pub const ACQUIRE_WAIT: std::time::Duration = std::time::Duration::from_secs(30);
/// A wait longer than this is logged even when it succeeds.
const SLOW_WAIT: std::time::Duration = std::time::Duration::from_millis(1500);

/// "open/idle/max" of the pool, for diagnostics.
pub fn pool_stats(pool: &sqlx::PgPool) -> String {
    let size = pool.size() as usize;
    let idle = pool.num_idle();
    format!(
        "{} in use, {} idle, {} open, max {}",
        size.saturating_sub(idle),
        idle,
        size,
        pool.options().get_max_connections()
    )
}

/// `pool.acquire()` that logs how busy the pool was when the wait was slow or failed.
pub async fn acquire_logged(
    pool: &sqlx::PgPool,
    what: &str,
) -> Result<sqlx::pool::PoolConnection<sqlx::Postgres>, String> {
    let t = Instant::now();
    match pool.acquire().await {
        Ok(c) => {
            if t.elapsed() > SLOW_WAIT {
                tracing::warn!(
                    "pool: {what} waited {:?} for a connection ({})",
                    t.elapsed(),
                    pool_stats(pool)
                );
            }
            Ok(c)
        }
        Err(e) => {
            tracing::error!(
                "pool: {what} failed after {:?}: {e} ({})",
                t.elapsed(),
                pool_stats(pool)
            );
            Err(e.to_string())
        }
    }
}

/// `pool.begin()` with the same logging.
pub async fn begin_logged(
    pool: &sqlx::PgPool,
    what: &str,
) -> Result<sqlx::Transaction<'static, sqlx::Postgres>, String> {
    let t = Instant::now();
    match pool.begin().await {
        Ok(tx) => {
            if t.elapsed() > SLOW_WAIT {
                tracing::warn!(
                    "pool: {what} waited {:?} for a connection ({})",
                    t.elapsed(),
                    pool_stats(pool)
                );
            }
            Ok(tx)
        }
        Err(e) => {
            tracing::error!(
                "pool: {what} failed after {:?}: {e} ({})",
                t.elapsed(),
                pool_stats(pool)
            );
            Err(e.to_string())
        }
    }
}

impl AppState {
    /// Research changed: rebuild data.js on the next request.
    pub async fn invalidate(&self) {
        let mut w = self.data_js.write().await;
        self.data_gen
            .fetch_add(1, std::sync::atomic::Ordering::SeqCst);
        *w = None;
    }
}

type Error = Box<dyn std::error::Error + Send + Sync>;

#[tokio::main]
async fn main() -> Result<(), Error> {
    dotenvy::dotenv().ok();
    tracing_subscriber::registry()
        .with(
            EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "oft_api=info,tower_http=warn".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();
    let cli = Cli::parse();
    let url = cli.database_url.ok_or("DATABASE_URL is not set")?;
    let ca = std::env::var("DATABASE_CA_CERT").ok();
    let pool = oft_db::connect(&url, ca.as_deref()).await?;
    match cli.command.unwrap_or(Cmd::Serve) {
        Cmd::Serve => serve(pool).await,
        Cmd::ImportSeed {
            datasets,
            records,
            force,
        } => import_seed(&pool, &datasets, &records, force).await,
        Cmd::ImportSections { records } => import_sections(&pool, &records).await,
        Cmd::ImportResearch {
            file,
            replace,
            dry_run,
        } => {
            let v: Value = serde_json::from_slice(&std::fs::read(file)?)?;
            let rep = ops::import(&pool, v, replace, dry_run, None).await?;
            println!("{}", serde_json::to_string_pretty(&rep)?);
            Ok(())
        }
        Cmd::UserList => {
            for u in oft_db::users(&mut *pool.acquire().await?).await? {
                println!(
                    "{}\t{}\t{}\t{}",
                    u.email,
                    u.role,
                    if u.active { "active" } else { "disabled" },
                    u.display_name
                );
            }
            Ok(())
        }
        Cmd::Backup => {
            let id = ops::backup(&mut *pool.acquire().await?, "manual", None).await?;
            println!("backup {id}");
            Ok(())
        }
    }
}

async fn serve(pool: PgPool) -> Result<(), Error> {
    match ops::upgrade_entries(&pool).await {
        Ok(0) => {}
        Ok(n) => tracing::info!("moved {n} record entries from the datasets into record rows"),
        // data.js still works from the datasets; the next start tries again.
        Err(e) => tracing::error!("record entries were not moved into rows: {e}"),
    }
    let base_url = std::env::var("BASE_URL")
        .unwrap_or_else(|_| "http://localhost:8080".into())
        .trim_end_matches('/')
        .to_string();
    let host = reqwest::Url::parse(&base_url)?
        .host_str()
        .ok_or("BASE_URL has no host")?
        .to_string();
    let local = matches!(host.as_str(), "localhost" | "127.0.0.1");
    let dev_login_email = std::env::var("DEV_LOGIN_EMAIL")
        .ok()
        .filter(|s| !s.is_empty());
    if dev_login_email.is_some() && !local {
        return Err(
            "DEV_LOGIN_EMAIL skips sign-in and is allowed only when BASE_URL is localhost".into(),
        );
    }
    let google = match (
        std::env::var("GOOGLE_CLIENT_ID"),
        std::env::var("GOOGLE_CLIENT_SECRET"),
    ) {
        (Ok(client_id), Ok(client_secret)) if !client_id.is_empty() => Some(Google {
            client_id,
            client_secret,
        }),
        _ => None,
    };
    let admin_emails: std::collections::HashSet<String> = std::env::var("ADMIN_EMAILS")
        .unwrap_or_default()
        .split(',')
        .map(|e| e.trim().to_lowercase())
        .filter(|e| e.contains('@'))
        .collect();
    if admin_emails.is_empty() {
        tracing::warn!("ADMIN_EMAILS is empty: nobody can sign in to the MCP server");
    }
    if dev_login_email
        .as_ref()
        .is_some_and(|e| !admin_emails.contains(&e.to_lowercase()))
    {
        return Err("DEV_LOGIN_EMAIL must also be listed in ADMIN_EMAILS".into());
    }
    if google.is_none() && dev_login_email.is_none() {
        tracing::warn!("GOOGLE_CLIENT_ID/SECRET not set: nobody can sign in to the MCP server");
    }
    let approver_emails: std::collections::HashSet<String> = std::env::var("APPROVER_EMAILS")
        .unwrap_or_default()
        .split(',')
        .map(|e| e.trim().to_lowercase())
        .filter(|e| e.contains('@'))
        .collect();
    if approver_emails.is_empty() {
        tracing::warn!(
            "APPROVER_EMAILS is empty: proposed record changes can be made but nobody can approve them"
        );
    }
    let st = AppState {
        pool,
        base_url: base_url.clone(),
        google,
        dev_login_email,
        admin_emails: Arc::new(admin_emails),
        approver_emails: Arc::new(approver_emails),
        http: reqwest::Client::builder()
            .timeout(std::time::Duration::from_secs(15))
            .build()?,
        data_js: Default::default(),
        data_gen: Default::default(),
        auth_window: Arc::new(Mutex::new((Instant::now(), 0))),
        data_build: Default::default(),
    };

    let mcp_state = st.clone();
    let mcp_service: StreamableHttpService<mcp::Mcp, LocalSessionManager> =
        StreamableHttpService::new(
            move || Ok(mcp::Mcp::new(mcp_state.clone())),
            Default::default(),
            StreamableHttpServerConfig::default()
                .with_allowed_hosts([host.clone(), format!("{host}:{}", port())]),
        );

    let oauth = Router::new()
        .route("/register", post(auth::register))
        .route("/authorize", get(auth::authorize))
        .route("/authorize/consent", post(auth::consent_post))
        .route("/token", post(auth::token))
        .route("/oauth/google/callback", get(auth::google_callback))
        .layer(middleware::from_fn_with_state(st.clone(), auth::rate_limit));

    let admin = Router::new()
        .route("/admin/login", get(admin::login))
        .route("/admin/approvals", get(admin::approvals))
        .route("/admin/decide", post(admin::decide))
        .route("/admin/logout", post(admin::logout))
        .layer(middleware::from_fn_with_state(st.clone(), auth::rate_limit));

    let app = Router::new()
        .route("/", get(site::index))
        .route("/index.html", get(site::index))
        // The four public pages are one document; the page script shows the one named by the path.
        .route("/records", get(site::index))
        .route("/names", get(site::index))
        .route("/about", get(site::index))
        .route("/app.js", get(site::app_js))
        .route("/data.js", get(site::data_js))
        .route("/maplibre-gl.js", get(site::maplibre_js))
        .route("/fonts/{name}", get(site::font))
        .route("/favicon.svg", get(site::favicon))
        .route("/favicon.ico", get(site::favicon))
        .fallback(site::fallback)
        // Page, script, data and fonts are sent compressed when the browser accepts it (gzip or Brotli);
        // the MCP stream and sign-in pages, merged below, are not.
        .layer(CompressionLayer::new())
        .route("/health", get(site::health))
        .route(
            "/.well-known/oauth-protected-resource",
            get(auth::protected_resource),
        )
        .route(
            "/.well-known/oauth-protected-resource/mcp",
            get(auth::protected_resource),
        )
        .route(
            "/.well-known/oauth-authorization-server",
            get(auth::authorization_server),
        )
        .merge(oauth)
        .merge(admin)
        .nest_service(
            "/mcp",
            tower::ServiceBuilder::new()
                .layer(middleware::from_fn_with_state(
                    st.clone(),
                    auth::require_bearer,
                ))
                .service(mcp_service),
        )
        // Basic browser safety instructions on every response: do not guess file types, do not let other
        // sites show these pages inside a frame, and send only the site name when a visitor follows a link out.
        .layer(SetResponseHeaderLayer::if_not_present(
            HeaderName::from_static("x-content-type-options"),
            HeaderValue::from_static("nosniff"),
        ))
        .layer(SetResponseHeaderLayer::if_not_present(
            HeaderName::from_static("x-frame-options"),
            HeaderValue::from_static("SAMEORIGIN"),
        ))
        .layer(SetResponseHeaderLayer::if_not_present(
            HeaderName::from_static("content-security-policy"),
            HeaderValue::from_static("frame-ancestors 'self'"),
        ))
        .layer(SetResponseHeaderLayer::if_not_present(
            HeaderName::from_static("referrer-policy"),
            HeaderValue::from_static("strict-origin-when-cross-origin"),
        ))
        .layer(TraceLayer::new_for_http())
        .with_state(st.clone());

    tokio::spawn(jobs::nightly(st.pool.clone()));

    let addr = SocketAddr::from(([0, 0, 0, 0], port()));
    tracing::info!("listening on {addr}, public URL {base_url}");
    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown())
        .await?;
    Ok(())
}

fn port() -> u16 {
    std::env::var("PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(8080)
}

async fn shutdown() {
    let _ = tokio::signal::ctrl_c().await;
}

/// Loads seed/datasets.json and seed/records.json (written by tools/extract).
async fn import_seed(
    pool: &PgPool,
    datasets: &PathBuf,
    records: &PathBuf,
    force: bool,
) -> Result<(), Error> {
    let (pairs, rows) = read_seed(datasets, records)?;
    let n = (pairs.len(), rows.len());
    let (inserted, removed, entries) = ops::import_seed(pool, pairs, rows, force).await?;
    println!(
        "{} datasets; {} records ({} new, {} marked removed); {} entries",
        n.0, n.1, inserted, removed, entries
    );
    Ok(())
}

#[derive(serde::Deserialize)]
struct Rec {
    id: String,
    legacy: Option<String>,
    y: String,
    t: String,
    c: String,
    d: String,
    p: String,
    mk: Vec<String>,
    year: Option<String>,
    sections: Vec<String>,
}

#[derive(serde::Deserialize)]
struct RecFile {
    errors: Vec<String>,
    records: Vec<Rec>,
}

fn read_records(records: &PathBuf) -> Result<Vec<Rec>, Error> {
    let rf: RecFile = serde_json::from_slice(&std::fs::read(records)?)?;
    if !rf.errors.is_empty() {
        return Err(format!("the records file lists page errors: {:?}", rf.errors).into());
    }
    Ok(rf.records)
}

/// The datasets and the record rows of the seed files.
pub type Seed = (Vec<(String, Value)>, Vec<oft_db::Record>);

/// The seed files as datasets and record rows (also used by the tests).
pub fn read_seed(datasets: &PathBuf, records: &PathBuf) -> Result<Seed, Error> {
    #[derive(serde::Deserialize)]
    struct Ds {
        name: String,
        value: Value,
    }
    let sets: Vec<Ds> = serde_json::from_slice(&std::fs::read(datasets)?)?;
    let rows = read_records(records)?
        .into_iter()
        .map(|r| oft_db::Record {
            id: uuid::Uuid::nil(),
            legacy_hash: r.id,
            text_hash: r.legacy,
            year_text: r.y,
            year: r.year.and_then(|y| y.parse().ok()),
            type_label: r.t,
            citation: r.c,
            details: r.d,
            place: r.p,
            marker_keys: r.mk,
            sections: r.sections,
            status: "active".into(),
            source_list: None,
            source_group: None,
            position: None,
            entry: None,
            listed: true,
        })
        .collect();
    Ok((sets.into_iter().map(|d| (d.name, d.value)).collect(), rows))
}

async fn import_sections(pool: &PgPool, records: &PathBuf) -> Result<(), Error> {
    let recs = read_records(records)?;
    let mut tx = pool.begin().await?;
    let mut changed = 0;
    for r in &recs {
        changed += oft_db::set_sections(&mut tx, &r.id, &r.sections).await?;
    }
    tx.commit().await?;
    println!("{} records read; sections changed on {changed}", recs.len());
    Ok(())
}
