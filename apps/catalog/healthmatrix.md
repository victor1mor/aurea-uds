# HealthMatrix

What is up, in a grid.

## Usage

```tsx
import {HealthMatrix} from "@aurea-uds/react";
```

```tsx
import {HealthMatrix} from "@aurea-uds/react";

export function Example() {
  return (
    <HealthMatrix entries={[
      {id: "1", name: "API", state: "operational"},
      {id: "2", name: "Workers", state: "degraded"},
    ]} />
  );
}
```

## Examples

### Choose a component

With selectedId the chosen cell is tinted, and the highlight glides to the next one. onSelect makes each cell a toggle button. When the chosen entry has latency, its line shows under the grid and morphs between components.

```tsx
import {HealthMatrix} from "@aurea-uds/react";

export function Example() {
  return (
    <HealthMatrix
      selectedId={selected}
      onSelect={setSelected}
      entries={[
        {id: "api", name: "API", state: "operational", latency: [120, 140, 130, 180]},
        {id: "db", name: "Database", state: "degraded", latency: [40, 300, 260, 60]},
      ]}
    />
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `entries` | `HealthEntry[]` | — | Five states, the standard status-page vocabulary measured from the reference: operational, degraded, down, maintenance, unknown. Each cell carries a Status, so the state is a word and not only a colour. An entry may carry latency, the recent response times, oldest first. |
| `selectedId` | `string` | — | The selected component: its cell is tinted with the brand, and the highlight glides to the next one selected. If the entry has latency, its latency line shows under the grid and morphs between components. |
| `onSelect` | `(id: string) => void` | — | Each cell becomes a toggle button (aria-pressed) that selects the component. |
| `label` | `string` | "Health" | Accessible name of the grid. |
| `className` | `string` | — | On the grid. |
