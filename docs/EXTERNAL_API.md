# External Satellite Activity API v1
Opt-in, using the existing upstream loopback-only HTTP listener (default port 5199; upstream environment overrides apply). This new route is authenticated; legacy upstream routes keep their original authentication behavior. No new network listener and no external network access.
Before launching the patched Island, set ISLAND_PLUS_SATELLITE_TOKENS to a JSON object mapping unique provider IDs to unique 64-character lowercase hex tokens (32 random bytes). Keep tokens private, out of Git and logs; restart Island to rotate/remove them. Missing or invalid configuration disables the external endpoint. Up to 32 providers.
Example PowerShell (same shell launches app; do not paste actual tokens into shared chats):
```powershell
$token = ([Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))).ToLower()
$env:ISLAND_PLUS_SATELLITE_TOKENS = @{voxora=$token} | ConvertTo-Json -Compress
$env:ISLAND_PLUS_PROVIDER_TOKEN = $token
# Launch patched Island from this shell, then in the same environment:
node examples/external-satellite.mjs
node examples/external-satellite.mjs --clear
```
GET /satellite/v1/{provider}: read only your own activities.
PUT /satellite/v1/{provider}: replace your complete snapshot, with JSON `{"version":1,"activities":[...]}` and Authorization: Bearer <provider token>. Empty list clears it.
DELETE /satellite/v1/{provider}: disconnect and remove its activities.
Payload fields: id, title, optional detail, priority 0-100, severity info/warning/critical, progress 0-100, expiresAt (Unix ms within next hour), simulated. Default expiry 60 seconds; periodically refresh live snapshots. Scoped keys prevent provider collisions. No arbitrary links, code, HTML or actions. External details have dismiss/snooze only.
Limits: 8 activities/provider, 32 KiB request body, 10 authenticated requests/provider/second, host header must match localhost/127.0.0.1 and port, browser Origin headers rejected. 400 invalid payload, 401 invalid token, 403 non-native origin/host, 405 unsupported method, 413 oversized, 429 rate limit, 503 disabled. Local malicious processes are outside the trust boundary of the existing legacy API; do not expose this port externally. HTTP read timeouts inherit upstream tiny_http behavior. Actual Windows end-to-end testing pending.
Voxora remains a separate external project; this is only an integration contract, not a Voxora implementation.
