# Island Plus

Experimental modular extension for [Windows Dynamic Island](https://github.com/HeyyCzer/windows-dynamic-island). Original by [HeyyCzer](https://github.com/HeyyCzer).

Status: development; not an installable Windows extension yet.

Island Plus preserves the upstream primary island and aims to add independent satellite activities, positioning, profiles and optional first-party plugins. See docs/ARCHITECTURE.md and docs/ROADMAP.md on the development branch.

Voxora and YouTube Music Autoplay remain independent external projects. External third-party plugins remain supported.

## Development demo
Requires Node.js 20+. Run `npm test` and `npm run dev`, then open http://127.0.0.1:4173. This is a simulated browser harness, not a Windows overlay.

## Native integration (experimental)
See [docs/NATIVE_INTEGRATION.md](docs/NATIVE_INTEGRATION.md) for the pinned upstream adapter, Windows build and individually loadable simulated plugins.
