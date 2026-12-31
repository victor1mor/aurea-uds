# Status

Status shows the operational condition of a thing — online, busy, offline. It is not a Badge: a Badge is a short metadata pill, Status says what state something is in, as a colored dot plus a readable label.

## Usage

```tsx
import {Status} from "@aurea-uds/react";
```

```tsx
import {Status} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Status tone="online">Online</Status>
      <Status tone="busy">Busy</Status>
      <Status tone="away">Away</Status>
      <Status tone="offline">Offline</Status>
    </>
  );
}
```

- The color is never the only signal — the label states the condition (WCAG 1.4.1); the dot is decorative.

- offline is a hollow dot, so it never collapses onto neutral in the light theme.

- Operational names (online/busy/away) and semantic names (success/warning/danger) map to the same theme-aware tokens.

## Examples

### Status vs Badge

A Badge is a pill of metadata; a Status is a state on the line.

```tsx
import {Badge, Status} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Status tone="online">Deployed</Status>
      <Badge tone="success">v1.7.0</Badge>
    </>
  );
}
```

### Semantic names

The same dots in the vocabulary of a job or a service: running, success, warning, danger and info. Neutral is the default. The label still says what the color means.

```tsx
import {Status} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Status tone="neutral">Draft</Status>
      <Status tone="running">Running</Status>
      <Status tone="success">Healthy</Status>
      <Status tone="warning">Slow</Status>
      <Status tone="danger">Down</Status>
      <Status tone="info">Scheduled</Status>
    </>
  );
}
```

### Universal states

state is the condition, an axis apart from the color. With no children the label comes from the shared string table, so the same condition reads the same on every screen; with no tone the dot follows the severity — waiting is info, the rest is warning, and offline keeps its hollow dot.

```tsx
import {Status} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Status state="waiting_user" />
      <Status state="waiting_approval" />
      <Status state="waiting_dependency" />
      <Status state="offline" />
      <Status state="stale" />
      <Status state="partial" />
      <Status state="degraded" />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `neutral \| online \| offline \| busy \| away \| running \| success \| warning \| danger \| info` | neutral | Which condition, and therefore which dot. The operational names (online/busy/away) and the semantic ones (success/warning/danger) map to the same theme-aware tokens — pick the vocabulary of your domain. |
| `variant` | `neutral \| online \| offline \| busy \| away \| running \| success \| warning \| danger \| info` | neutral | Deprecated: use `tone`. Still works, as an alias; with both, `tone` wins. |
| `children` | `ReactNode` | — | The label, and it is not optional in practice: it is what carries the meaning when the color cannot. |
| `state` | `waiting_user \| waiting_approval \| waiting_dependency \| offline \| stale \| partial \| degraded` | — | Universal state (Part J) — an axis of its own alongside `variant`: the variant is the color of the dot, the state is the condition. It sets `data-state` and, when no `variant` is given, derives one: `offline` keeps the hollow dot it has always had, the other six fall back to severity. With no children the label comes from the shared string table, so the same condition reads the same on every screen. |
