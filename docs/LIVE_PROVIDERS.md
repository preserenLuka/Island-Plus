# Live provider connectors (experimental)
Four independent opt-in Node 20+ processes are supplied under plugins/<name>/live. The existing native developer-mode packages remain explicitly labeled simulations. These connectors use the authenticated external API; they do not yet have a native installer or native UI for configuration. Do not enable both versions unless testing. Each process only runs if started, and stops on Ctrl+C; on shutdown it clears its snapshot, and otherwise activities expire automatically after a short TTL.
## Setup
1. Follow EXTERNAL_API.md to configure a unique 32-byte random token for each desired provider ID in ISLAND_PLUS_SATELLITE_TOKENS before launching Island Plus.
2. Copy that provider's live/config.example.json to a private local file and edit the actual path, endpoint or thresholds.
3. Set ISLAND_PLUS_PROVIDER_TOKEN in the connector's terminal to its own token. Run `node plugins/server-monitor/live/index.mjs path/to/config.json` (replace the plugin name as needed). Add --once for a single sample that expires normally. Keep tokens out of files and Git.
## What is real, and what is not
- server-monitor: HTTP status and latency of explicitly configured health endpoints. Non-2xx/3xx or unavailable endpoint is a warning of service unavailability, not proof the entire machine is offline. No credentials in URL; redirects not followed.
- download-tracker: actual size of explicitly configured files versus a known expected byte count. Not reliable for preallocated/sparse files, parallel downloads or renames; does not detect Steam/Epic/browser downloads automatically.
- peripheral-battery: actual Windows system battery via Win32_Battery/CIM. This is a laptop/tablet battery reader, NOT a headset, mouse or keyboard battery reader. Desktop with no system battery returns no activity. Peripheral-specific integrations remain pending.
- performance: reads an already-running PresentMon CSV capture (Application and FrameTime or MsBetweenPresents). User must separately obtain and run PresentMon and configure its output; this does not launch it, inject into games or collect telemetry directly. Average FPS = frames / summed frame times; 1% low = reciprocal of mean slowest 1% frame time, using up to 1000 recent matching recorded rows, minimum 100. CSV freshness is checked, but multi-swapchain and multi-process aggregation, per-frame timestamps, log rotation and CSV variants require real capture validation. Not an instantaneous overlay benchmark.
No real-device or live service end-to-end testing is claimed. Unit tests use explicit fixtures. A collector error leaves the previous activity to expire rather than reporting invented values.

## Native Bluetooth Battery plugin
A fifth, independent native plugin reuses the upstream paired classic Bluetooth audio watcher and exposes only bounded, recently verified battery readings through an explicitly granted new provider permission. It does not expose raw Bluetooth device IDs. The plugin uses 30-second on-demand alarms and requires no separate process or external API token. This supports compatible Bluetooth headsets/earbuds, not every wireless peripheral; proprietary USB devices remain unsupported. Windows hardware testing pending.

## Native Codex Tracker
Uses upstream's existing local Codex scanner, publishes aggregate active count, completion time and rate-limit usage through a separate narrow permission. No prompt, response, path, session identity or credentials exposed. Settings and alarms are independent. Local sessions only; actual acceptance pending.
