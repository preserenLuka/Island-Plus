# Agent instructions

Read docs/ARCHITECTURE.md, docs/ROADMAP.md, docs/SATELLITE_API.md and docs/WINDOWS_ACCEPTANCE.md before changes. Preserve upstream primary island, permissions, GPL/NOTICE attribution, third-party compatibility and existing Store behavior. Do not invent SDK methods or bypass security/anti-cheat controls. Keep independent providers under plugins/. Voxora and YouTube Music Autoplay stay external.

Use temporary feature branches; merge only reviewed commits with relevant checks passing. Run npm test, upstream frontend/manifest checks, and Windows CI for native changes. Keep real data distinct from simulations. Do not claim real-device or gaming acceptance from CI alone. Do not commit credentials/tokens or publish a production release prematurely. Keep architecture and roadmap current; record limitations and exact test commit.
