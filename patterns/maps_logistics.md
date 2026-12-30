---
archetype: maps_logistics
patterns: SpatialWorkbench, CollectionWorkbench, ResourceWorkbench, SchedulePlanner
---

# Maps · logistics

Routes, layers and tracking on the map: every selection mirrors a list and
offline freshness is declared.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## Composition

**SpatialWorkbench** — your map library draws the map (Aurea has no map
component); put it in a `Card` or a `Section`. ALWAYS mirrored by a list
(`DataList`/`DataGrid`): what's on the map is in the list, and selecting in
one syncs the other — it's the accessible parity, not an extra. Layers
toggle on/off via `Checkbox`/`Switch`.

**CollectionWorkbench** — the mirror list: stops, vehicles, deliveries in a
`DataGrid` (sort/filter/select). `SearchField` + faceted `MultiCombobox`
(status, region, driver). `SegmentedControl` map ⟷ list ⟷ split.

**ResourceWorkbench** — the detail of a vehicle/route: `TreeView` of
segments, `Tabs`, `Progress` (load, fuel), `HealthMatrix` of the fleet.

**SchedulePlanner** — delivery windows in `.schedule-grid` or a `Timeline`;
`DatePicker` or a native `Input type="date"` for the day.

## Capabilities

- **maps** — the app's map library; markers and routes reachable by keyboard
  through the list.
- **routes** — the route drawn by the map library + its segments in a
  `TreeView`; ETA per leg.
- **layers** — layer toggles; state visible, without hiding critical data.
- **tracking** — live position on the map + `.status-dot` in the list;
  pausable.
- **ETA** — `Badge` or `Text` with `numeric`; always with a reference time.

## Invariants

> "map selection mirrors a list"

Nothing exists only on the map. Each marker and route has a
corresponding row in the list; selecting in one highlights the other. Those who don't use the map
(keyboard, screen reader) operate everything through the list — same information, same
actions. The map is a view, not the only door.

> "offline freshness is explicit"

Cached data shows WHEN it was updated ("3 min ago", via
`Text` or `Badge`). Offline doesn't pretend to be live: a `Banner` declares the
state and the age of the data. A stale position never presents itself as current.

## States

- `loading` — `Skeleton` in the list; a placeholder where the map goes.
- `empty` — no points: `EmptyState` with "add stop".
- `tracking` — a live `.status-dot`; a pause control present.
- `stale`/`offline` — `Banner` + the age of the data; nothing passes as real-time.
- `error` — `Alert`; the last known position remains, marked as such.
