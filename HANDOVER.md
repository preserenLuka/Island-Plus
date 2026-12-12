# Island Plus: Codex handover

**Snapshot date:** 2026-12-12. **Repository:** https://github.com/preserenLuka/Island-Plus. **Target:** Windows 11. **Upstream:** https://github.com/HeyyCzer/windows-dynamic-island at 0.6.3 commit 918a6cafb63d49e316bb3f38fec6ba2cd829bab3. Read AGENTS.md, PROJECT_SPEC.md and ROADMAP.md first. Do not start over.

## 1. Git and build state
The code baseline on main immediately before this documentation commit is 6a894c73ddaf4b29aa0205fb6ad46b50c98bd931. Previously stacked PRs #11 (position fix), #12 (Codex Tracker), #13 (live launcher) were merged in order after the exact branch heads passed Node, upstream frontend/manifest checks, Rust tests and Windows CI. No code change was made during the documentation handoff. Recheck git status and open PRs because this snapshot will age.

| Change | Tested branch head | Windows CI |
|---|---|---|
| User's earlier test build (before position fix) | 65def09be8ea1abaee48dfad59589c121dd36c4a | https://github.com/preserenLuka/Island-Plus/actions/runs/48797682338 |
| Position fix #11 | aa1c0cb88d57b0c26611f3ebb32ceca22b8601f2 | https://github.com/preserenLuka/Island-Plus/actions/runs/48966911204 |
| Codex Tracker #12 | 5b7b282d5f02485fe966ce908ed4a4a570bc9ff4 | https://github.com/preserenLuka/Island-Plus/actions/runs/48967042366 |
| Live launcher #13 (latest tested code, includes previous fixes) | c9b780137412e39eb675d9dfdbbc53e7240b8812 | https://github.com/preserenLuka/Island-Plus/actions/runs/48967195894 |

Latest verified branch runs: Node 48967195885, upstream adapter 48967195900, Windows 48967195894, all success as checked before handoff. CI runs on PR heads; merge commits/doc commits are distinct IDs. Physical acceptance of these latest changes is still pending. No production installer or release.

## 2. Open locally in Codex

If not already cloned, in PowerShell:
```powershell
git clone https://github.com/preserenLuka/Island-Plus.git
cd Island-Plus
git status
git log -5 --oneline
```
If already cloned and clean, switch to main and run git pull --ff-only. Do not overwrite local edits. Select the repository root in Codex as a local workspace. Ask Codex to read AGENTS.md, PROJECT_SPEC.md, ROADMAP.md and HANDOVER.md and begin at P0. It should work on the local files, run terminal/build commands and use the user's permission model. Do not assume it can see this ChatGPT conversation or interact with games directly.

## 3. Local development commands

Prerequisites: Git, Node.js (prefer 22 LTS as CI; scripts require at least Node 20 with current APIs), Bun, Rust toolchain as pinned by upstream, Visual Studio C++ Build Tools with Windows SDK, WebView2 Runtime. Inspect installed versions before changing them. Follow upstream prerequisites.

From Island-Plus root:
```powershell
npm test
npm run dev
# Browser simulation only: http://127.0.0.1:4173
```
Stop the demo with Ctrl+C. For actual native code:
```powershell
git clone https://github.com/HeyyCzer/windows-dynamic-island.git ../island-upstream
git -C ../island-upstream checkout 918a6cafb63d49e316bb3f38fec6ba2cd829bab3
node packages/upstream-adapter/apply.mjs ../island-upstream
node scripts/build-native-plugins.mjs
node scripts/package-native-plugins.mjs ../island-upstream
cd ../island-upstream
bun install --frozen-lockfile
bun run build
bun test src/components/island/geometry.test.ts src/components/island/tabWindow.test.ts
cargo test --manifest-path src-tauri/Cargo.toml --locked --lib -- --test-threads=1
bun run app:dev
```
Only clone if the sibling folder does not exist. The adapter refuses a dirty checkout or mismatched pin. For iterations, use a fresh disposable upstream worktree/checkout at the pin; preserve user changes. Apply monorepo changes there, not only to generated upstream files. A local app:dev can use different configuration than the portable artifact; close original Island, inspect paths and identifiers before launch. The canonical isolated portable build recipe is .github/workflows/windows-dev.yml. It builds unsigned debug/no-bundle with identifier com.preserenluka.islandplus.dev and packages .portable marker, plugin directories, catalog, connectors, docs, patch and source pin. Do not copy over original Island. Do not bypass SmartScreen or managed security policy.

## 4. Quick test without installing build tools
Open Windows CI run 48967195894 above. Download Island-Plus-Windows-Dev artifact; extract all files to a new folder (including .portable). Close original Island in system tray and previous dev build. Start Island-Plus-Dev.exe. Settings > Plugins > Installed > Developer mode: load desired folders separately under plugins/. Enable each plugin and its own display settings if needed. The four demo plugins are SIM; Bluetooth and Codex use real supported local data. Start with baseline and Position tests, not gaming. For actual live external providers, follow docs/LIVE_PROVIDERS.md: bundled live-connectors/scripts/start-live.mjs and live-launcher.example.json provide per-launch tokens and selected connectors. Copy sample configs to private JSON files and use actual endpoints/paths. No tokens in Git. Requires Node.

## 5. User feedback and P0 bug

User's Windows desktop test of earlier build:
- Observed all four SIM satellites simultaneously; media remained visible, independent detail view was shown, plugin disable and size changes worked.
- SIM values were unrelated to actual mouse (77%), headset (51%) and server (online). That's expected for simulation; actual mouse/headset battery source is not identified. Ask only when needed for real device integration; do not assume the tray application or model.
- Free positioning on enable caused Island to jump downward, initially looked like a black idle sliver. User could drag it back up but not completely to top. Wants enable to leave it exactly where it originally was and allow exact top alignment.
- Fix #11 removes the 12% default offset and top padding, captures original horizontal offset/style gap, makes Dynamic idle a visible floating pill off-edge/during edit, allows y=0. Existing Windows style normally has 8px gap; preserve original style gap on enable. Re-enabling currently clears the previous free-position setting to start from original anchor. Retest actual behavior before calling fixed, including reset, restart and rapid toggles. If it still jumps, inspect dock resize ordering, shell geometry and captured offsets.
- User has a 2560x1440 360Hz OLED and 3440x1440 180Hz ultrawide per original spec; test both, mixed DPI, one monitor off/disconnected. Cross-monitor drag not yet implemented. Do not infer the monitor layout/DPI; inspect locally.

## 6. Source map and integration details
- packages/satellite-api/index.mjs: shared v1 validation; packages/core/index.mjs: scoped activity store and layout; apps/demo: simulated browser harness.
- packages/upstream-adapter/apply.mjs: checked replacements in upstream frontend and Rust source, copied adapter files. Verify unique anchors and pinned checkout; future updates need review. src/SatelliteRow.tsx: placement, details, local snooze/dismiss, profile filtering, appearance/dimming. src/PositionEditor.tsx and position.mjs: position editor and geometry. src/GamingProfiles.tsx and gaming.rs: application matching, profile rules and native click-through. src/external.rs and wire.mjs: authenticated snapshots and merge.
- scripts/build-native-plugins.mjs builds four simulated native plugins plus Bluetooth Battery and Codex Tracker. scripts/package-native-plugins.mjs validates and packages independent ZIPs/catalog. Each plugin has manifest/config/tests. Dist folders are generated; do not hand-edit them.
- packages/live-runtime and plugins/*/live: explicit external real-data connectors; scripts/start-live.mjs launches portable host and configured collectors with unique tokens. Current server/download/performance/system-battery connectors aren't natively supervised by the plugin manager. System battery is not a peripheral. PresentMon CSV is not direct capture. Download file size is not reliable for preallocation.
- External API /satellite/v1/{provider}, loopback 5199 default, per-provider bearer token, v1 snapshot PUT, GET own, DELETE clear, TTL/size/rate bounds. Existing legacy upstream routes unchanged. Never expose the local port to the network. Native SDK uses optional satellite field on existing island.setView; no arbitrary action code or HTML.
- docs/ARCHITECTURE.md, docs/SATELLITE_API.md, docs/EXTERNAL_API.md, docs/POSITION_EDITOR.md, docs/GAMING_PROFILES.md and docs/LIVE_PROVIDERS.md document specifics. Some historical paragraphs in native integration docs describe earlier stages; prefer current code/roadmap and reconcile stale text.

## 7. Known limitations and next work
Primary remains upstream, row currently visible in idle/compact non-taskbar mode; independent local details, snooze/dismiss do not call provider. Appearance settings cover satellites, not all original spec customization. Full-monitor free positioning may cost resources; measure before defaults. No cross-monitor drag, hotkey, comprehensive visibility rules, direct capture, auto download detection, general USB peripheral support or native live collector management. No verified exclusive fullscreen/anti-cheat compatibility. Existing CI uses serial Rust tests due to upstream shared drag-state race. Real-device tests are mandatory; see docs/WINDOWS_ACCEPTANCE.md.

Next: validate position fix locally, then cross-monitor positioning and actual provider UX, then safe gaming/benchmark, then remaining integrations and polish. See ROADMAP.md for concrete gaps. Keep reports very short at major milestones, make reasonable implementation decisions independently, and request user testing only when it materially helps.

## 8. Suggested first Codex prompt
Read AGENTS.md, PROJECT_SPEC.md, ROADMAP.md, HANDOVER.md and inspect the actual repo and local environment. Continue existing Island Plus implementation, do not restart. First reproduce the reported positioning problem, verify the latest fix in a native Windows build, add regression tests and correct remaining issues. Keep original Island behavior and independent plugin architecture intact. Then proceed through roadmap priorities as far as the available permissions and evidence allow. Use local terminal/build tools, maintain git branches and docs, report only major milestones and real blockers. Distinguish SIM, actual telemetry, CI verification and physical acceptance. Never claim the whole project is finished until the acceptance gates are met.
