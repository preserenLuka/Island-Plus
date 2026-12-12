# Island Plus roadmap

Snapshot: 2026-12-12. Full target: PROJECT_SPEC.md. Recheck exact commit and GitHub Actions before claiming a milestone. Code merges are not equivalent to physical acceptance.

Status: **Implemented** = code exists; **CI verified** = relevant automated tests/build passed for recorded commit; **Desktop verified** = user observed working behavior; **Pending** = incomplete or untested.

| Phase / feature | Current status | Remaining acceptance or implementation |
|---|---|---|
| 0. Upstream research | Implemented, native Windows CI | Maintain upstream pin/adapter, upstream PR strategy, Store compatibility remains unverified |
| 1. Activity manager / native satellite row | CI verified; user saw four simultaneous SIM bubbles with media, details and independent disable | Rapid updates, expiry, priority/overflow, edge/DPI tests; keep bubbles visible beside expanded primary if feasible, richer activity schema/actions, content-adaptive dimensions and optional stacking |
| 1. Shared API | CI verified portable and native envelope | Version compatibility contract, native rate limits/stale behavior, complete action/lifecycle semantics |
| 2. Position editor | User could drag; reported jump on enable and top gap; correction CI verified, not retested | P0: preserve original anchor, exact top, visible idle, save/cancel/reset/restart; cross-monitor dragging, per-monitor anchors, global hotkey, manual coordinates, preview footprint, mixed DPI/disconnect |
| 2. Appearance | User confirmed size changes; CI verified additional controls | Primary/idle/expanded dimensions, global/bubble/icon scale, padding, colors/border/shadow/blur where permitted, animation duration/easing/exit, richer presets, visual acceptance |
| 3. Gaming profiles | CI verified matching, debounce, click-through, severity/count/opacity and conservative fullscreen guard | Real focus/input/controller/alt-tab/borderless tests, per-profile monitor/position/scale/animation/provider filters, always-on-top, media visibility, desktop restoration; no exclusive fullscreen guarantee |
| 3. Visibility rules | Basic provider toggles, warning thresholds, severity and count | Per-provider modes, application/game filters, hysteresis, cooldown/recovery/min duration, grouping, priority, configurable snooze |
| 4. External API | CI verified authenticated scoped snapshot routes, TTL, rate/body limits; launcher code verified | Physical end-to-end auth, disconnect, errors, lifecycle, native process management and external integrations |
| 4. Plugin packaging | CI verified six native packages, hash-verified generated catalog and Windows artifacts | Native configuration/control of live collectors, independent public distribution/update process; no marketplace published |
| 5. Settings UX | Existing manager reused; satellite/position/profile settings and preview | Overview, organized pages, provider-specific settings/visibility, diagnostics, test buttons, export logs, translations |
| 5. OLED / optimization | Optional dimming, animation toggle implemented | Per-activity dimming/visibility/saturation, opt-in position shift only, idle CPU/GPU/RAM and frame pacing benchmark against upstream |
| 5. Release | Unsigned portable dev builds | Manual acceptance, fix defects, licensing/attribution review, production installer/update, upstream PR |

## Plugin inventory and real-data gaps

| Plugin | Working code | Remaining |
|---|---|---|
| Performance | Native SIM + external PresentMon CSV reader, average FPS/1% low | Real capture integration, process selection, rolling windows, frametime, hysteresis, real Rocket League verification |
| Server Monitor | Native SIM + external configurable HTTP status/latency | Native user-configurable endpoints/thresholds, affected service summary, recovery and alerts, real host test |
| Download Tracker | Native SIM + external explicit file size / expected bytes estimate | Automatic browser/Steam/Epic discovery, actual progress/speed/ETA, lifecycle; sparse/preallocated file limitations |
| Peripheral Battery | Native SIM + external Windows system battery (not peripherals) | Identify supported USB dongle/mouse/headset data source; per-device thresholds, charge/disconnect and hardware tests |
| Bluetooth Battery | Native real paired classic Bluetooth audio readings where Windows exposes them | Hardware acceptance; not universal BLE/USB support |
| Codex Tracker | Native aggregate local Codex count/completion/limits, CI verified | Test real local Codex sessions, stale/limits and working/done transitions |
| Epic Account Switcher | Pending | Research legitimate account switch flows; never collect passwords or bypass authentication |
| Medal Integration | Pending | Verify documented integration and real capture state |
| Tasks Integration | Pending | Identify user's Tasks app interface and supported secure local/API contract |
| GitHub / Discord | Pending | Research supported authentication and events; least privilege |
| Voxora / YouTube Music Autoplay | Separate external projects | Optional integration through documented supported API; do not merge repos |

## Priority order for local Codex

1. **P0**: Reproduce and retest the positioning fix using newest Windows build. Preserve original position when enabled, exact y=0 for Dynamic style, visible floating idle, cancel/save/restart, no new focus or hit-test regressions. Confirm actual media + satellite behavior on both monitors.
2. **P0**: Make actual Windows development/build loop reproducible, separate config from stock Island, collect safe logs and add regression tests.
3. **P1**: Cross-monitor positioning, DPI, stable saved anchors, optional edit hotkey and clean fallback. Keep UI visible while editing.
4. **P1**: Real provider UX. Start with server health and the user's actual peripheral battery source; then PresentMon and download adapters. Make configuration and independent toggles usable without manual token plumbing. Test actual data, never imply SIM is real.
5. **P1**: Gaming safety and benchmarking before enabling by default; no anti-cheat or exclusive fullscreen promises.
6. **P2**: Remaining appearance controls, visibility rules, diagnostics, remaining plugins and public release preparation. Complete acceptance criteria from PROJECT_SPEC.md and docs/WINDOWS_ACCEPTANCE.md.

Each milestone: document expected behavior, commit, test exact build, report what passed and what is pending. No phase is fully production-complete yet.
