# EventStream

What happened, in order, live.

## Usage

```tsx
import {EventStream} from "@aurea-uds/react";
```

```tsx
import {EventStream} from "@aurea-uds/react";

export function Example() {
  return (
    <EventStream events={[
      {id: "1", title: "Run started", time: "10:02", group: "Today"},
      {id: "2", title: "Tool denied", time: "10:04", tone: "danger"},
    ]} />
  );
}
```

## Examples

### New events wait behind a button

pendingCount new events wait behind a button above the list, so nothing slides under the reader. The button opens its own row; pressing it calls onShowPending, and the app puts them on top.

```tsx
import {EventStream} from "@aurea-uds/react";

export function Example() {
  return (
    <EventStream
      events={events}
      pendingCount={waiting.length}
      onShowPending={() => showWaiting()}
    />
  );
}
```

### Unread events

An unread event has a dot in the brand color at the end of its row. When several are marked read at once, a hairline sweeps down the list and each dot lets go as it passes.

```tsx
import {EventStream} from "@aurea-uds/react";

export function Example() {
  return (
    <EventStream events={[
      {id: "1", title: "Run started", time: "10:02", unread: true},
      {id: "2", title: "Index rebuilt", time: "10:03", unread: true},
    ]} />
  );
}
```

### Following what arrives

With follow, the list scrolls to each new event — only the box it lives in, never the page around it. It is off by default on purpose: someone reading the middle of the list is not dragged down. Press the button with the switch off, then on.

```tsx
import {useState} from "react";
import {Button, EventStream, Switch} from "@aurea-uds/react";

export function Example() {
  const [following, setFollowing] = useState(false);

  return (
    <>
      <div role="region" aria-label="Event history" tabIndex={0} style={{blockSize: "14rem", overflow: "auto"}}>
        <EventStream label="Deploy events" events={events} follow={following} />
      </div>
      <Button variant="secondary" onPress={addEvent}>An event arrives</Button>
      <Switch label="Follow new events" checked={following} onCheckedChange={setFollowing} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `events` | `StreamEvent[]` | — | Consecutive events sharing a `group` are rendered under one heading. This is NOT LogStream, and the difference is the ROLE, not the look: `role="log"` is for text output that piles up; an event has structure — title, time, severity — so it is `role="feed"`. An event may be unread: a dot in the brand color at the end of the row, and "Unread" for screen readers. When two or more stop being unread at once (mark all as read), a hairline sweeps down the list and each dot lets go as it passes. |
| `follow` | `boolean` | false | Scrolls to the newest event — only the nearest box that scrolls, never the page around it (the page itself only when there is no such box). Opt-in, and deliberately so: without it whoever is reading the top misses what arrives, but WITH it and no control, whoever is reading the middle gets dragged down. |
| `pendingCount` | `number` | 0 | How many new events wait behind a button above the list (the app holds them). The button opens its own row when it appears, so no event is covered; the count rolls. |
| `onShowPending` | `() => void` | — | The new-events button was pressed: the app puts the waiting events at the top, and they slide in. |
| `label` | `string` | "Events" | Accessible name of the feed. |
| `className` | `string` | — | On the feed. |
| `tone` | `EventSeverity` | — | Each event's color (`events[].tone`): info, success, warning or danger. The same name as the other pieces. |
| `severity` | `EventSeverity` | — | Deprecated: use `tone`. Still works, as an alias; with both, `tone` wins. |
