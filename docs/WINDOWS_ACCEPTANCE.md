# Windows acceptance checklist
Use the latest successful Windows development build for the exact commit you are testing. Extract the complete ZIP into a new folder, close original Island, run Island-Plus-Dev.exe. This is unsigned debug software, not a production or Store installer. Do not change SmartScreen/security policy to run it. Do not install on managed work computers without permission.
## Baseline
- Primary music/idle and normal third-party plugins: same behavior with no satellites, then with four simulated packages. Verify plugin toggle, module toggle, install/uninstall/reload and restarts. Confirm left/right/automatic directions, max count, no edge clipping on 1440p/ultrawide and 100%/150% DPI.
- Hover primary vs satellite, separate detail panel, open plugin, snooze, dismiss, outside click, pointer pass-through in gaps, no focus steal. Verify disappearance on disable/expiry. Confirm no shell shift when new satellites appear.
## Position
- Enable free positioning, drag the actual island, snap to edges/center, cancel/save/reset; restart and verify persistence. Test monitor selector and disconnection fallback. Check detail opens above near bottom and compare taskbar/top behavior after disabling free mode. Cross-monitor dragging not yet supported.
## Gaming
- Set the executable name exactly and enable profile. Verify activation/deactivation switching between game/desktop; no keystroke or mouse interception in click-through mode. Test borderless, windowed, and fullscreen hide; leave hidden if game policy prohibits overlays. Do not use the test as evidence of anti-cheat compatibility. Measure CPU, RAM, GPU and frame pacing against upstream with free-position mode on/off.
## Live providers
- Configure external API using docs/EXTERNAL_API.md; test invalid token, valid scoped PUT/GET/DELETE and TTL expiry. Run each connector separately as documented; compare server and download readings to original source. Test PresentMon CSV against known capture; verify sample window and 1% lows, stopping capture removes bubble. For Bluetooth use a supported connected headset and confirm displayed value matches Windows; disconnect, turn off plugin, and observe stale readings clear.
## Report
Record exact build commit, Windows version, screen setup/DPI, enabled plugins, profile settings, expected vs actual, reproduction steps and screenshot/video. Do not include tokens, private URLs or logs with credentials.
