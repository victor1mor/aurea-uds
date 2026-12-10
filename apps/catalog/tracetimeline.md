# TraceTimeline

How long each step took, as a waterfall.

## Usage

```tsx
import {TraceTimeline} from "@aurea-uds/react";
```

```tsx
import {TraceTimeline} from "@aurea-uds/react";

export function Example() {
  return (
    <TraceTimeline spans={[
      {id: "1", label: "invoke", start: 0, end: 900},
      {id: "2", label: "retrieve", start: 40, end: 380, depth: 1, kind: "tool"},
    ]} />
  );
}
```

## Examples

### A span still running, and connectors

active marks the span still running: its leading edge is square and shines, and when it ends the corner rounds off. connectors links each nested span to the one it came from; a new one draws in from the top.

```tsx
import {TraceTimeline} from "@aurea-uds/react";

export function Example() {
  return (
    <TraceTimeline connectors spans={[
      {id: "1", label: "invoke", start: 0, end: 900},
      {id: "2", label: "retrieve", start: 40, end: 380, depth: 1},
      {id: "3", label: "generate", start: 400, end: 700, depth: 1, active: true},
    ]} />
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `spans` | `TraceSpan[]` | — | Each bar is offset by (start-min)/(max-min) and sized by (end-start)/(max-min) — the maths of the reference. This is NOT the Timeline component: that one is a column of moments, this is a waterfall of DURATIONS, where position and width are the data. `depth` indents to show who called whom. `kind` is TEXT: the reference paints eleven span categories in eleven colours, and colour-per-category on a locked palette is unreadable for anyone who does not separate them. A span may be active (still running): the bar's leading edge is square and shines; when it ends, the corner rounds off on the smooth spring. |
| `connectors` | `boolean` | false | Links each nested span (depth > 0) to the span it came from, by a line from the parent's track down to where its bar starts. The connector of a span that arrives draws in from the top. |
| `label` | `string` | "Trace" | Accessible name of the list. |
| `className` | `string` | — | On the list. |
