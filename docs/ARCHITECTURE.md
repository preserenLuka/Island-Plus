# Architecture

## Upstream host and licensing

Pinned baseline: [Island for Windows 0.6.3, 918a6ca](https://github.com/HeyyCzer/windows-dynamic-island/tree/918a6cafb63d49e316bb3f38fec6ba2cd829bab3). React/TypeScript, Tauri 2/Rust, Bun/Vite. The stock SDK provides priority-based compact/secondary slots and ambient glyphs but not independently positioned satellite activities. The stock host uses a transparent strip, native hit rectangles, existing plugin lifecycle and monitor selection.

Island Plus keeps upstream history in a separate clean checkout and applies a checked, pinned source adapter (`packages/upstream-adapter/apply.mjs`). It does not replace primary media/idle selection or third-party plugin management. Satellite fields are optional, validated and module-scoped. The upstream host controls the actual Windows window; opt-in free positioning changes the strip to a monitor-sized window, requiring hardware/performance validation.

GPL-3.0-or-later with upstream NOTICE section 7(b): retain the license, original notices, copyright headers and visible attribution/link. Experimental Windows artifacts include upstream source reference and adapter patch. No Store entitlement bypass or Store release. No claim of anti-cheat compatibility.

## Monorepo

| Path | Responsibility |
|---|---|
| packages/satellite-api | Shared versioned activity validation |
| packages/core | Portable store and layout |
| packages/upstream-adapter | Native host bridge, row, settings, positioning, profiles, external transport |
| packages/live-runtime | Shared external client, polling lifecycle, token scope |
| plugins/* | Separate manifests, config, code, tests, docs and build entry points |
| apps/demo | Simulated browser harness |
| scripts/ | Independent native package builds and catalog generation |
| docs/ | Architecture, integration, APIs, test instructions |

Native plugins use upstream `plugin.json`, locale and permission rules. Internal manifests are not upstream manifests. Simulation packages remain separate from real collectors. The native Bluetooth battery plugin uses a narrowly scoped provider permission; other live collectors currently use independently started external Node processes. They are not yet fully managed by the native plugin UI.

## Activity paths

1. Native plugin: sandbox SDK `setView` → existing frame/module authorization → Satellite API v1 validation → enabled module entries.
2. External collector: authenticated localhost snapshot route → Rust validation, limits, provider-scoped state, expiry → upstream Hub → host row.
3. Browser harness: portable activity store → layout; no native transport or real Windows data.

The native row merges activity streams, filters by profile/severity, fits available monitor space, and preserves the primary slot. Click targets are distinct from primary hover and cover geometry. Details, snooze and dismiss are display-layer actions only. Appearance and positions use persisted host settings. Neither path permits external HTML, executable actions or arbitrary code injection.

## Compatibility and distribution

External projects (Voxora, YouTube Music Autoplay) stay independent; no permanent branches per plugin. Existing third-party plugins retain the stock path. First-party packages may be built separately, validated and packed using the upstream SDK CLI; generated catalogs and ZIPs are CI artifacts until public distribution is explicitly prepared. Development uses temporary feature branches, review, tests and merges to main. Native CI compiles and tests the Windows code but does not establish real desktop behavior.

See ROADMAP.md for implementation versus acceptance gates.
