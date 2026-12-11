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
Verify primary idle/media content and anchor remain unchanged when four simulated activities appear and when toggled; switch directions, max, and drag toward edges; check existing bubbles and plugins; click satellite to open the existing module panel. Test DPI, 1440p/ultrawide, fullscreen hide behavior, click-through and focus. This is a frontend adaptation; actual Tauri Windows build and behavior are not established by frontend CI.
## Limitations
Satellite row only renders in idle/compact top strip, not taskbar, expanded, tucked or hidden modes. Clicking opens the existing primary module panel, not an independently expanded satellite. Default hover can expand the primary when entering a satellite; use click-to-open for demo testing. Native global controls are English-only. Fixed-width compact pills; max eight visible, overflow count below the primary. No new HTTP endpoint, rate limiting, stale/disconnect transport, snooze or independent actions yet. Native provider data is simulated only. No Store build or upstream PR claim.
