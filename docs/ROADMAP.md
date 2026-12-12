# Development roadmap

Status distinguishes code implementation from automated build verification and real-device acceptance. Consult GitHub Actions for the exact commit; no milestone is production-complete without Windows acceptance.

| Phase | Implemented | Remaining |
|---|---|---|
| 0. Upstream | Pinned source/SDK, permissions, native hit-test and GPL/NOTICE review | Upstream review/PR, future-version adapter maintenance |
| 1. Satellites | Shared API/store/layout, native row, independent details, snooze/dismiss, module toggle, browser harness, four simulated packages | Real desktop interaction, focus/DPI/edge/third-party regression testing; visibility alongside expanded primary and richer provider actions |
| 2. Position and appearance | Selected-monitor free-position editor, snapping, guides, persistence, size/gap/radius/text/opacity, progress modes, motion toggle, visual preview, optional dimming, JSON satellite preference transfer | Cross-monitor drag, per-monitor coordinates, hotkey, native resource/visual tests; no guarantee of OLED burn-in protection |
| 3. Gaming | Opt-in foreground executable profiles, click-through, opacity, max bubbles, severity, conservative borderless heuristic | Actual game/focus tests, per-profile position/provider filters, performance comparisons; no exclusive fullscreen or anti-cheat guarantee |
| 4. Ecosystem | Authenticated external snapshot API, token/size/rate/TTL bounds, four live connectors, native Bluetooth audio battery, independent packages/catalog artifacts | Actual endpoint/hardware tests, native manager for real collectors, automatic launcher/browser downloads, direct frame capture integration, USB/BLE peripheral support, published catalog |
| 5. Integrations and polish | Windows development CI and acceptance checklist | Medal, Tasks, Epic account switching, GitHub, Discord integrations; real Codex acceptance; diagnostics, profiling, production releases, upstream maintenance |

Voxora and YouTube Music Autoplay remain independent external projects. Do not copy their implementation into this monorepo. Use the external API or optional native envelope only when the project chooses to integrate.

Priority for the next acceptance cycle:
1. Baseline native interaction, positioning and click-through.
2. Game safety and performance on actual hardware.
3. Live connectors against known real sources and Bluetooth readings.
4. Resolve observed bugs before adding remaining integrations or distributing a production installer.

Codex Tracker native plugin implemented using sanitized aggregate local status; no private rollout contents exposed. Windows CI and local Codex testing required.

Added portable live connector launcher with explicit config, per-launch scoped tokens, port/readiness checks and process lifecycle. Native plugin-manager supervision remains pending.
