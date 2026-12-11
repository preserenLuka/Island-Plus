//! Island Plus foreground profiles. Only read the foreground executable name;
//! never inspect or modify game memory, inject, install hooks, or intercept input.
use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, Manager};

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Profile {
    pub id: String,
    pub name: String,
    pub executable: String,
    pub enabled: bool,
    pub click_through: bool,
    pub show_borderless: bool,
    pub opacity: u32,
    pub max_bubbles: u32,
    pub minimum_severity: String,
}
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GamingState {
    pub executable: Option<String>,
    pub profile: Option<Profile>,
    pub hidden: bool,
}
impl GamingState {
    pub fn passthrough(&self) -> bool {
        self.profile.as_ref().is_some_and(|p| p.click_through)
    }
}
const DEFAULT: GamingState = GamingState { executable: None, profile: None, hidden: false };
static CURRENT: Mutex<GamingState> = Mutex::new(DEFAULT);
#[tauri::command]
pub fn island_plus_gaming_state() -> GamingState {
    CURRENT.lock().unwrap().clone()
}
fn valid_exe(s: &str) -> bool {
    !s.is_empty() && s.len() <= 128 && s.to_ascii_lowercase().ends_with(".exe")
        && !s.contains(['\\', '/', ':']) && !s.chars().any(char::is_control)
}
fn select_profile(raw: Option<serde_json::Value>, exe: Option<&str>) -> Option<Profile> {
    let exe = exe?;
    let list = raw?;
    list.as_array()?.iter().take(32).filter_map(|v| serde_json::from_value::<Profile>(v.clone()).ok()).find_map(|mut p| {
        if !p.enabled || !valid_exe(&p.executable) || !p.executable.eq_ignore_ascii_case(exe) || p.id.is_empty() || p.id.len() > 64 || p.name.is_empty() || p.name.len() > 100 { return None; }
        p.opacity = p.opacity.clamp(20, 100);
        p.max_bubbles = p.max_bubbles.min(8);
        if !matches!(p.minimum_severity.as_str(), "info" | "warning" | "critical") { p.minimum_severity = "warning".into(); }
        Some(p)
    })
}
#[cfg(windows)]
fn executable(app: &AppHandle, raw: isize) -> Option<String> {
    use windows::Win32::Foundation::{CloseHandle, HWND};
    use windows::Win32::System::Threading::{OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_NAME_FORMAT, QueryFullProcessImageNameW};
    use windows::Win32::UI::WindowsAndMessaging::GetWindowThreadProcessId;
    use windows::core::PWSTR;
    if raw == 0 { return None; }
    let hwnd = HWND(raw as *mut _);
    if app.webview_windows().values().any(|w| w.hwnd().is_ok_and(|h| h.0 == hwnd.0)) { return None; }
    unsafe {
        let mut pid = 0;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        if pid == 0 { return None; }
        let process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid).ok()?;
        let mut buf = vec![0u16; 32768];
        let mut len = buf.len() as u32;
        let result = QueryFullProcessImageNameW(process, PROCESS_NAME_FORMAT(0), PWSTR(buf.as_mut_ptr()), &mut len);
        let _ = CloseHandle(process);
        result.ok()?;
        let path = String::from_utf16_lossy(&buf[..len as usize]);
        let name = path.rsplit(['\\', '/']).next()?.to_ascii_lowercase();
        valid_exe(&name).then_some(name)
    }
}
#[cfg(not(windows))]
fn executable(_: &AppHandle, _: isize) -> Option<String> { None }

/// Conservative: when Windows signals exclusive D3D, busy or presentation,
/// or cannot classify the state, never override the fullscreen hide rule.
#[cfg(windows)]
fn unsafe_fullscreen() -> bool {
    use windows::Win32::UI::Shell::{SHQueryUserNotificationState, QUNS_BUSY, QUNS_PRESENTATION_MODE, QUNS_RUNNING_D3D_FULL_SCREEN};
    unsafe { SHQueryUserNotificationState() }.map_or(true, |s| s == QUNS_BUSY || s == QUNS_PRESENTATION_MODE || s == QUNS_RUNNING_D3D_FULL_SCREEN)
}
#[cfg(not(windows))]
fn unsafe_fullscreen() -> bool { true }

pub struct Tracker {
    last_check: Option<Instant>,
    pending: isize,
    since: Instant,
    stable: isize,
    exe: Option<String>,
    state: GamingState,
}
impl Default for Tracker {
    fn default() -> Self {
        Self { last_check: None, pending: 0, since: Instant::now(), stable: 0, exe: None, state: DEFAULT }
    }
}
impl Tracker {
    pub fn tick(&mut self, app: &AppHandle, foreground: isize, fullscreen: bool) -> &GamingState {
        let now = Instant::now();
        if self.pending != foreground {
            self.pending = foreground;
            self.since = now;
        }
        // Settings and process metadata are checked at most 5 times per second.
        if self.last_check.is_some_and(|t| now.duration_since(t) < Duration::from_millis(200)) { return &self.state; }
        self.last_check = Some(now);
        let settings = app.state::<crate::settings::Settings>();
        let enabled = settings.get("island-plus.profilesEnabled").and_then(|v| v.as_bool()).unwrap_or(false);
        let state = if !enabled {
            self.stable = 0;
            self.exe = None;
            DEFAULT
        } else {
            if self.pending != self.stable && now.duration_since(self.since) >= Duration::from_millis(250) {
                self.stable = self.pending;
                self.exe = executable(app, self.stable);
            }
            let profile = select_profile(settings.get("island-plus.profiles"), self.exe.as_deref());
            let hidden = profile.as_ref().is_some_and(|p| fullscreen && (!p.show_borderless || unsafe_fullscreen()));
            GamingState { executable: self.exe.clone(), profile, hidden }
        };
        if state != self.state {
            self.state = state;
            *CURRENT.lock().unwrap() = self.state.clone();
            let _ = app.emit("island-plus://gaming", &self.state);
        }
        &self.state
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn exact_enabled_match_and_clamp() {
        let profile = serde_json::json!({"id":"rl","name":"Rocket League","executable":"RocketLeague.exe","enabled":true,"clickThrough":true,"showBorderless":false,"opacity":1,"maxBubbles":99,"minimumSeverity":"invalid"});
        let data = serde_json::json!([profile]);
        assert!(select_profile(Some(data.clone()), Some("other.exe")).is_none());
        let p = select_profile(Some(data), Some("rocketleague.exe")).unwrap();
        assert_eq!(p.opacity, 20);
        assert_eq!(p.max_bubbles, 8);
        assert_eq!(p.minimum_severity, "warning");
        assert!(p.click_through);
        assert!(!valid_exe("C:\\game.exe"));
    }
}
