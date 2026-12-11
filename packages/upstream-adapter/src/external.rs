//! Authenticated, local-only Island Plus satellite snapshots. Legacy upstream
//! HTTP routes retain their original semantics. No links or executable actions.
use std::collections::{HashMap, HashSet};
use std::io::Read;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use tiny_http::{Method, Request};
use crate::hub::Hub;
use crate::providers::now_ms;

const MAX_BODY: u64 = 32 * 1024;
const MAX_ACTIVITIES: usize = 8;
const DEFAULT_TTL: u64 = 60_000;
const MAX_TTL: u64 = 3_600_000;
const MAX_PROVIDERS: usize = 32;
const MAX_REQUESTS: u32 = 10;
const PREFIX: &str = "/satellite/v1/";

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Envelope { version: u32, activities: Vec<Input> }
#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Input {
    id: String,
    title: String,
    detail: Option<String>,
    priority: Option<f64>,
    severity: Option<String>,
    progress: Option<f64>,
    expires_at: Option<u64>,
    simulated: Option<bool>,
}
#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct Activity {
    provider: String,
    id: String,
    title: String,
    detail: String,
    priority: f64,
    severity: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    progress: Option<f64>,
    expires_at: u64,
    simulated: bool,
}
fn valid_id(id: &str, max: usize) -> bool {
    !id.is_empty() && id.len() <= max && id.bytes().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == b'-')
}
fn valid_provider(id: &str) -> bool {
    id.len() >= 2 && valid_id(id, 48) && !id.starts_with('-') && !id.ends_with('-')
}
fn equal_token(a: &str, b: &str) -> bool {
    if a.len() != b.len() { return false; }
    a.bytes().zip(b.bytes()).fold(0u8, |acc, (x, y)| acc | (x ^ y)) == 0
}
fn validate(provider: &str, envelope: Envelope, now: u64) -> Result<Vec<Activity>, &'static str> {
    if envelope.version != 1 || envelope.activities.len() > MAX_ACTIVITIES { return Err("unsupported version or too many activities"); }
    let mut ids = HashSet::new();
    let mut out = Vec::new();
    for a in envelope.activities {
        if !valid_id(&a.id, 64) || !ids.insert(a.id.clone()) || a.title.trim().is_empty() || a.title.chars().count() > 100 { return Err("invalid or duplicate activity id or title"); }
        let detail = a.detail.unwrap_or_default();
        if detail.chars().count() > 500 { return Err("detail too long"); }
        let priority = a.priority.unwrap_or(50.0);
        if !priority.is_finite() || !(0.0..=100.0).contains(&priority) { return Err("invalid priority"); }
        if a.progress.is_some_and(|p| !p.is_finite() || !(0.0..=100.0).contains(&p)) { return Err("invalid progress"); }
        let severity = a.severity.unwrap_or_else(|| "info".into());
        if !matches!(severity.as_str(), "info" | "warning" | "critical") { return Err("invalid severity"); }
        let expires_at = a.expires_at.unwrap_or(now.saturating_add(DEFAULT_TTL));
        if expires_at <= now || expires_at > now.saturating_add(MAX_TTL) { return Err("expiration must be within the next hour"); }
        out.push(Activity { provider: provider.into(), id: a.id, title: a.title, detail, priority, severity, progress: a.progress, expires_at, simulated: a.simulated.unwrap_or(false) });
    }
    Ok(out)
}

#[derive(Default)]
struct State {
    items: HashMap<String, Vec<Activity>>,
    rate: HashMap<String, (Instant, u32)>,
}
struct Inner {
    hub: Arc<Hub>,
    tokens: HashMap<String, String>,
    state: Mutex<State>,
}
#[derive(Clone)]
pub struct ExternalSatellites(Arc<Inner>);

impl ExternalSatellites {
    pub fn from_env(hub: Arc<Hub>) -> Self {
        let tokens = std::env::var("ISLAND_PLUS_SATELLITE_TOKENS").ok().and_then(|s| serde_json::from_str::<HashMap<String,String>>(&s).ok()).unwrap_or_default();
        let unique: HashSet<&String> = tokens.values().collect();
        let valid = tokens.len() <= MAX_PROVIDERS && unique.len() == tokens.len() && tokens.iter().all(|(id, t)| valid_provider(id) && t.len() == 64 && t.bytes().all(|c| c.is_ascii_digit() || (b'a'..=b'f').contains(&c)));
        let tokens = if valid { tokens } else { log::warn!("Island Plus external satellite tokens are invalid; external API disabled"); HashMap::new() };
        let this = Self(Arc::new(Inner { hub, tokens, state: Mutex::default() }));
        if !this.0.tokens.is_empty() {
            let expiry = this.clone();
            std::thread::spawn(move || loop {
                std::thread::sleep(Duration::from_millis(250));
                let mut state = expiry.0.state.lock().unwrap();
                if Self::prune(&mut state) { expiry.publish(&state); }
            });
        }
        this
    }

    pub fn is_route(req: &Request) -> bool { req.url().split('?').next().unwrap_or("").starts_with("/satellite/") }

    fn prune(state: &mut State) -> bool {
        let now = now_ms();
        let mut removed = false;
        state.items.retain(|_, items| {
            let before = items.len();
            items.retain(|a| a.expires_at > now);
            removed |= before != items.len();
            !items.is_empty()
        });
        removed
    }
    fn publish(&self, state: &State) {
        let mut all: Vec<_> = state.items.values().flatten().collect();
        all.sort_by(|a,b| b.priority.total_cmp(&a.priority).then(a.provider.cmp(&b.provider)).then(a.id.cmp(&b.id)));
        self.0.hub.publish("island-plus-satellites", json!({"activities": all}));
    }
    fn rate_ok(state: &mut State, provider: &str) -> bool {
        let now = Instant::now();
        let e = state.rate.entry(provider.to_string()).or_insert((now, 0));
        if now.duration_since(e.0) >= Duration::from_secs(1) { *e = (now, 0); }
        if e.1 >= MAX_REQUESTS { return false; }
        e.1 += 1;
        true
    }
    pub fn handle(&self, req: &mut Request, port: u16) -> (u16, Option<Value>) {
        let err = |status, message| (status, Some(json!({"error":message})));
        if self.0.tokens.is_empty() { return err(503, "external satellite API disabled"); }
        let path = req.url().split('?').next().unwrap_or("");
        let Some(provider) = path.strip_prefix(PREFIX).filter(|s| valid_provider(s)).map(str::to_owned) else { return err(404, "unknown satellite route"); };
        let host_ok = req.headers().iter().any(|h| h.field.equiv("Host") && (h.value.as_str() == format!("127.0.0.1:{port}") || h.value.as_str() == format!("localhost:{port}")));
        if !host_ok || req.headers().iter().any(|h| h.field.equiv("Origin")) { return err(403, "native loopback clients only"); }
        let authorized = self.0.tokens.get(&provider).is_some_and(|token| req.headers().iter().filter(|h| h.field.equiv("Authorization")).count() == 1 && req.headers().iter().any(|h| h.field.equiv("Authorization") && h.value.as_str().strip_prefix("Bearer ").is_some_and(|v| equal_token(v, token))));
        if !authorized { return err(401, "invalid provider token"); }
        {
            let mut state = self.0.state.lock().unwrap();
            if !Self::rate_ok(&mut state, &provider) { return err(429, "rate limit exceeded"); }
        }
        let method = req.method().clone();
        match method {
            Method::Put => {
                let mut body = Vec::new();
                if req.as_reader().take(MAX_BODY+1).read_to_end(&mut body).is_err() { return err(400, "invalid request body"); }
                if body.len() as u64 > MAX_BODY { return err(413, "request body too large"); }
                let envelope = match serde_json::from_slice::<Envelope>(&body) { Ok(v) => v, Err(_) => return err(400, "invalid satellite envelope") };
                let items = match validate(&provider, envelope, now_ms()) { Ok(v) => v, Err(e) => return err(400, e) };
                let count = items.len();
                let mut state = self.0.state.lock().unwrap();
                Self::prune(&mut state);
                if items.is_empty() { state.items.remove(&provider); } else { state.items.insert(provider, items); }
                self.publish(&state);
                (200, Some(json!({"version":1,"count":count})))
            }
            Method::Delete => {
                let mut state = self.0.state.lock().unwrap();
                state.items.remove(&provider);
                Self::prune(&mut state);
                self.publish(&state);
                (200, Some(json!({"version":1,"count":0})))
            }
            Method::Get => {
                let mut state = self.0.state.lock().unwrap();
                if Self::prune(&mut state) { self.publish(&state); }
                (200, Some(json!({"version":1,"activities":state.items.get(&provider).cloned().unwrap_or_default()})))
            }
            _ => err(405, "use GET, PUT or DELETE"),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn envelope(v: Value) -> Envelope { serde_json::from_value(v).unwrap() }
    #[test]
    fn external_validation_scope_and_expiry() {
        let v = validate("voxora", envelope(json!({"version":1,"activities":[{"id":"status","title":"Listening","progress":42}]})), 100).unwrap();
        assert_eq!(v[0].provider, "voxora");
        assert_eq!(v[0].expires_at, 60_100);
        assert!(validate("voxora", envelope(json!({"version":2,"activities":[]})), 100).is_err());
        assert!(validate("voxora", envelope(json!({"version":1,"activities":[{"id":"x","title":"x","progress":101}]})), 100).is_err());
        assert!(validate("voxora", envelope(json!({"version":1,"activities":[{"id":"x","title":"x","expiresAt":99}]})), 100).is_err());
        assert!(validate("voxora", envelope(json!({"version":1,"activities":[{"id":"x","title":"x"},{"id":"x","title":"y"}]})), 100).is_err());
        assert!(serde_json::from_value::<Envelope>(json!({"version":1,"activities":[{"id":"x","title":"x","action":"file:///evil"}]})).is_err());
    }
    #[test]
    fn token_and_rate_limit() {
        assert!(equal_token("abc","abc"));
        assert!(!equal_token("abc","abd"));
        assert!(!equal_token("abc","abcd"));
        assert!(!valid_provider("../x"));
        let mut state = State::default();
        for _ in 0..MAX_REQUESTS { assert!(ExternalSatellites::rate_ok(&mut state,"voxora")); }
        assert!(!ExternalSatellites::rate_ok(&mut state,"voxora"));
        assert!(ExternalSatellites::rate_ok(&mut state,"other"));
    }
}
