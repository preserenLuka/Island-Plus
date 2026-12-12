# Satellite Activity API v1 (experimental)

Activity fields: id (lowercase letters/digits/hyphens, 1–64 chars), title (nonblank, up to 100), optional detail (up to 500), priority (0–100, default 50), severity (info/warning/critical), progress (0–100), expiresAt (Unix ms), simulated (true for simulated data). Identity is scoped to the provider/module. All content is declarative text/numbers; no executable actions or HTML. Version 1 is experimental until native acceptance and compatibility tests are complete.

## Portable store

In-process JS, not directly network-exposed. Register provider ID for scoped upsert/remove functions. Upsert replaces activity, preserves createdAt and updates updatedAt. Disable removes provider activities and rejects new writes. Snapshot prunes expired records and sorts by priority. The browser harness uses this implementation.

## Native plugin transport

On the Island Plus patched host, use the existing sandboxed SDK call:

```js
await island.setView("main", {
  active: false,
  satellite: {
    version: 1,
    activities: [{ id: "status", title: "Download", progress: 68, simulated: true }]
  }
});
```

The optional envelope replaces the module's satellite list. Empty clears; max eight per module. The host checks frame ownership and module identity, uses strict activity validation, and renders only enabled modules. Stock SDK hosts ignore the extra field; packages needing additional Island Plus provider permissions require the patched host. The primary slot remains governed by upstream active/compact semantics.

## External transport

See EXTERNAL_API.md for authenticated localhost PUT/GET/DELETE snapshot routes, independent tokens, size/rate bounds and TTL. This is separate from unchanged legacy upstream HTTP routes. No external API exposed to the network. The runtime can refresh and clear a snapshot for a provider. No native UI for managing external collector processes yet.

## Presentation

Native activities and external snapshots are merged, sorted and fitted independently of the primary slot. Native UI adds local dismissal and five-minute snooze for a scoped key; these are in-memory display controls, do not call the provider, and reset when the activity disappears or host restarts. Profile filtering and appearance settings do not mutate provider data. No provider-defined action callback, subscription contract for external clients or permanent dismissal is guaranteed.
