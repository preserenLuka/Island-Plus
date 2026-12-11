# Native satellite integration (experimental)
Pinned host: upstream 0.6.3, commit 918a6cafb63d49e316bb3f38fec6ba2cd829bab3.
The adapter is applied to a separate clean upstream checkout; this retains upstream history and attribution. No Store licensing changes, no game injection, no replacement shell. It extends the existing sandboxed view.set bridge with an optional versioned satellite envelope and reuses upstream ownModule validation, plugin manager and module enable/disable lifecycle. Normal SDK v1 views remain unchanged. The portable validation and layout algorithms are shared with the host.
## Build
Install Git, Node 20+, Bun, Rust, Microsoft C++ Build Tools, WebView2 and upstream Windows prerequisites. From this repo:
```powershell
git clone https://github.com/HeyyCzer/windows-dynamic-island.git ../island-upstream
git -C ../island-upstream checkout 918a6cafb63d49e316bb3f38fec6ba2cd829bab3
node packages/upstream-adapter/apply.mjs ../island-upstream
node scripts/build-native-plugins.mjs
cd ../island-upstream
bun install --frozen-lockfile
bun run app:dev
```
In the patched app Settings → Plugins → Installed → Developer mode, load each Island-Plus/plugins/<name>/dist folder separately. Use the existing plugin toggle and settings; the new Installed settings card sets global direction and maximum. To package a single provider, run `node scripts/build-native-plugins.mjs performance`, then `node ../island-upstream/packages/plugin-sdk/cli.mjs pack plugins/performance/dist out` from Island-Plus. No release catalog published yet.
## Acceptance
Verify primary idle/media content and anchor remain unchanged when four simulated activities appear and when toggled; switch directions, max, and drag toward edges; check existing bubbles and plugins; click a satellite to open its own detail panel without moving or expanding the main Island; optionally open its native plugin panel, snooze or dismiss. Test DPI, 1440p/ultrawide, fullscreen hide behavior, click-through and focus. This is a frontend adaptation; actual Tauri Windows build and behavior are not established by frontend CI.
## Limitations
Satellite row only renders in idle/compact top strip, not taskbar, expanded, tucked or hidden modes. Clicking opens an independent detail panel with optional Open plugin, Snooze 5 min, and Dismiss controls. Native hit tests distinguish satellite clicks from primary hover. Dismissal is in-memory until the activity disappears; snooze is in-memory for five minutes. Neither writes back to the provider. Native global controls are English-only. Fixed-width compact pills; max eight visible, overflow count below the primary. No new HTTP endpoint, rate limiting, stale/disconnect transport, snooze or independent actions yet. Native provider data is simulated only. No Store build or upstream PR claim.

## Unsigned Windows development artifact
The Windows CI workflow compiles a separate debug executable with identifier `com.preserenluka.islandplus.dev` and uses upstream's `.portable` marker (disables self-update and automatic startup). It is not a Store or production installer. Extract the entire artifact, including `.portable`, into a new folder. Close the original Island before launching `Island-Plus-Dev.exe` to avoid conflicts with global shortcuts or local ports. Load each included plugin folder separately in Developer mode. Do not copy over your existing installation. The debug artifact includes the patch, upstream source pin and license/notice. Actual desktop testing is still required.

Optional experimental positioning: [POSITION_EDITOR.md](POSITION_EDITOR.md). Keep it disabled for baseline Windows testing, then test on one monitor.

## Independent package artifacts
Run `node scripts/package-native-plugins.mjs ../island-upstream` after applying the pinned adapter. It uses the upstream SDK CLI to stage packages and generate a hash-verified catalog under `dist/plugin-catalog`. CI exposes the catalog as an artifact; this is not a public marketplace source. The Windows artifact includes plugin directories, packaged catalog and live connectors. Use [WINDOWS_ACCEPTANCE.md](WINDOWS_ACCEPTANCE.md) for real-device verification.

Satellite appearance controls in Installed include size, gap, corner radius, text, opacity, progress display, animation and optional unchanged-info dimming. JSON transfer contains only satellite visual settings, direction, enabled and count, no tokens or gaming profiles. Dimming is not OLED burn-in protection.
