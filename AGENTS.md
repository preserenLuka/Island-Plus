# Island Plus: agent instructions

## Start here
Read [PROJECT_SPEC.md](PROJECT_SPEC.md), [ROADMAP.md](ROADMAP.md), [HANDOVER.md](HANDOVER.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/WINDOWS_ACCEPTANCE.md](docs/WINDOWS_ACCEPTANCE.md) before substantial changes. The specification defines the target; the roadmap distinguishes implementation, automated verification and physical acceptance. Inspect current git state and CI first; the handover is a dated snapshot, not an instruction to reset the repository.

## Product invariants
- Preserve the original primary Island, idle/media/video/notifications, themes, animations, modules and third-party plugins. Satellite activities must coexist, never replace or shift its anchor merely by appearing.
- One monorepo; shared core and versioned satellite API, independent first-party plugin directories with manifest, config, code, tests, docs and build commands. No permanent branch per plugin. Reuse upstream plugin manager and permission boundaries. Voxora and YouTube Music Autoplay remain external.
- Current host is a pinned upstream 0.6.3 checkout plus source adapter in packages/upstream-adapter/apply.mjs. Do not edit generated upstream changes alone; make reproducible changes in the monorepo, then apply to a clean checkout. Preserve upstream history, GPL-3.0-or-later, NOTICE, copyright headers and visible Original by HeyyCzer attribution/link. Never bypass paid features, Store entitlement checks or existing sandbox.
- Never invent SDK methods, undocumented APIs or telemetry. Inspect exact upstream files and current official docs for any new integration. Simulations must be explicitly labeled SIM and separate from real providers. Unknown readings must be absent or clearly unavailable, not fabricated.
- No injection, memory modification, graphics hooks, input interception or anti-cheat bypass. Gaming profiles must be opt-in, click-through and safe; exclusive fullscreen is not guaranteed. Hide on incompatibility. Do not weaken Windows security or test prohibited overlays.
- External API is loopback-only, scoped bearer tokens, size/rate/TTL bounds, declarative validated data. Do not expose private paths, prompts, device identifiers, credentials or arbitrary actions. Never commit tokens, private config or logs containing sensitive data.

## Development workflow
1. Inspect git status, branches and recent commits. Keep user changes; never force push, reset unrelated work or overwrite existing installations. Use a short-lived branch for a coherent change.
2. Reproduce the issue on Windows where possible. Work from the actual source and current tests, not screenshots alone. Write regression tests for fixes. Use local build/terminal tools within granted access, not unapproved changes to machine-wide configuration.
3. Run npm test at root. Build native providers, validate their manifests and catalog hashes using the patched upstream SDK. Build frontend with Bun; run upstream geometry tests and Rust library tests serially (known shared-state test race). Run Windows development build for native changes. Inspect failures, never remove assertions just to pass.
4. Test actual UI, focus, click-through, multi-monitor/DPI and gaming only where permitted. Do not claim real-device or gaming acceptance from CI alone. Distinguish implemented, unit-tested, build-verified, and manually accepted. Benchmark against stock upstream, not invented performance figures.
5. Update relevant docs, ROADMAP.md, and handover if workflow or state changes. Commit scoped changes; merge after relevant checks. Do not publish production releases or install over original Island prematurely.
6. Prefer continuing with reasonable defaults over asking minor questions. Request user input only for material design choices, missing hardware/source access, credentials, or manual acceptance. Report major milestones briefly, using the form "Feature: started / implemented / needs your help". Mention real blockers and decisions.

## Commands
- Root: npm test; npm run dev (browser simulation only).
- Host: clone upstream separately, checkout 918a6cafb63d49e316bb3f38fec6ba2cd829bab3, run node packages/upstream-adapter/apply.mjs <clean-upstream-path>.
- Plugins: node scripts/build-native-plugins.mjs [plugin-id]; node scripts/package-native-plugins.mjs <patched-upstream-path>.
- In upstream: bun install --frozen-lockfile; bun run build; bun test src/components/island/geometry.test.ts src/components/island/tabWindow.test.ts; cargo test --manifest-path src-tauri/Cargo.toml --locked --lib -- --test-threads=1.
- Windows artifact uses .github/workflows/windows-dev.yml as canonical build recipe. See HANDOVER.md for local commands and acceptance order.
