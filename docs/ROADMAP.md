# Roadmap
0. Initial upstream source review complete; baseline Windows build, local API and permissions audit pending.
1. Portable activity store, independent simulated server/download/battery/performance providers, browser harness, toggles, layout, tests. Next integrate actual upstream Island, preserve primary, verify hit rectangles, geometry, animations, expanded views and monitor bounds.
2. Desktop edit mode, multi-monitor drag, snapping, DPI, persistence, permitted appearance, live preview, import/export, optional OLED dimming.
3. Borderless/windowed overlay, click-through, no focus stealing, foreground profiles with debounce; no injection/hooks or anti-cheat bypass; exclusive fullscreen not guaranteed.
4. Stabilize API, authenticated local transport, native packaging and unified plugin management; real PresentMon, server, download and battery providers; later Medal, Tasks, Codex, Epic account switching, GitHub, Discord. External Voxora and YouTube Music Autoplay.
5. Diagnostics, benchmark versus upstream, Windows tests, releases, upstream PR.
Do not mark Windows milestone complete without Windows acceptance tests.

Native adapter and package generator are implemented on the integration branch; frontend CI and Windows acceptance are separate gates. Independent expanded satellites, native actions and visibility while expanded remain pending.

Independent detail panels, local snooze/dismiss and native hover separation implemented in the interaction adapter; Windows CI and real-device validation are separate gates. Next: desktop position editor, safe gaming/profile integration and API lifecycle hardening.

Phase 2 prototype: optional native free position, normalized position math, direct desktop editor, snapping and guides; selected-monitor support only. Cross-monitor drag, hotkey, appearance extensions, performance and Windows testing remain pending.

Phase 3 initial profile implementation: foreground executable matching, click-through, borderless opt-in with conservative fullscreen guard, opacity and severity/max-bubble rules. Remaining profile fields, game acceptance and performance benchmarks pending.

Phase 4 initial external API: authenticated opt-in localhost satellite snapshots, per-provider tokens and limits, expiration and native rendering. Actual end-to-end Windows client test and published plugin catalog remain pending.

Live connector prototypes added for HTTP health, known-size file downloads, Windows system battery and existing PresentMon CSV. Native packaging/configuration of real connectors and actual peripheral battery remain pending, as do end-to-end real-data tests.

Native live Bluetooth audio battery plugin added using existing watcher and narrow provider permission; supported headset testing pending. Other peripherals still need device-specific integration.

Packaging: individual upstream-compatible ZIPs and generated SHA-256 catalog staged as CI artifacts, not a published marketplace source. Windows artifact includes live connector source and test checklist. End-to-end desktop tests and a production release still pending.

Satellite appearance: bounded size/gap/radius/text/opacity, progress style, motion toggle, live settings preview, optional dimming for unchanged info activities, JSON import/export of satellite preferences only. Primary Island retains upstream appearance. Actual DPI/visibility acceptance pending.
