# Island Plus

Experimental modular extension of [Island for Windows](https://github.com/HeyyCzer/windows-dynamic-island). Original by [HeyyCzer](https://github.com/HeyyCzer). GPL-3.0-or-later; see LICENSE and NOTICE.

## Status

Island Plus adds independent satellite activities beside the existing primary Island. The native host adapter is applied to a pinned upstream checkout; it is not a stock SDK-only plugin. Windows development builds and automated tests exist, but real-device acceptance, production releases and Store compatibility remain pending.

## Try it

1. Open [GitHub Actions](https://github.com/preserenLuka/Island-Plus/actions) and select a successful **Windows development build** for the desired commit.
2. Download the `Island-Plus-Windows-Dev` artifact. Extract the whole ZIP to a new folder. It is unsigned experimental software, not an installer; keep the original Island closed while testing.
3. Launch `Island-Plus-Dev.exe`. Load each desired native plugin folder separately via Settings → Plugins → Installed → Developer mode. Simulations are explicitly labeled.
4. Follow [Windows acceptance](docs/WINDOWS_ACCEPTANCE.md). Do not override security policy to run the test build.

## Development

Requires Node.js 20+. Run `npm test` and `npm run dev` for the simulated browser harness at http://127.0.0.1:4173. The harness is not a Windows overlay.

- [Architecture](docs/ARCHITECTURE.md)
- [Native integration and build](docs/NATIVE_INTEGRATION.md)
- [Satellite Activity API v1](docs/SATELLITE_API.md)
- [External API](docs/EXTERNAL_API.md)
- [Live providers](docs/LIVE_PROVIDERS.md)
- [Position editor](docs/POSITION_EDITOR.md)
- [Gaming profiles](docs/GAMING_PROFILES.md)
- [Roadmap](ROADMAP.md)
- [Complete project specification](PROJECT_SPEC.md)
- [Codex handover and local development](HANDOVER.md)
- [Agent instructions](AGENTS.md)

Voxora and YouTube Music Autoplay remain separate external projects. Existing third-party plugins keep their upstream compatibility path. No marketplace source is published yet.
