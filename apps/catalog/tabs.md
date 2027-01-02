# Tabs

Tabs switch between views of the same thing. The arrows move between tabs, and the panel follows. Two looks: the capsule track, and the secondary tabs with a line under them.

## Usage

```tsx
import {Tabs} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Tabs} from "@aurea-uds/react";

export function Example() {
  const [tab, setTab] = useState("overview");
  const tabs = [
    {id: "overview", label: "Overview", content: "One number per row."},
    {id: "detail", label: "Detail", content: "Every row, unaggregated."},
    {id: "history", label: "History", content: "What changed, and when."},
  ];

  return <Tabs label="Report" value={tab} onValueChange={setTab} tabs={tabs} />;
}
```

- The track has 4 of padding; each tab is 32 high, 16 on each side, medium weight.

- The chosen tab is the raised capsule; in the secondary look, the Aurea selected line.

- orientation="vertical" stacks the tabs beside the panel; panel="plain" removes the box.

- activateOnFocus switches as the arrow moves; turn it off when a panel costs a network call.

## Examples

### Secondary

No track: a line under the list, and the chosen tab marked by the selected line.

```tsx
import {Tabs} from "@aurea-uds/react";

export function Example() {
  return <Tabs variant="secondary" label="Report" value={tab} onValueChange={setTab} tabs={tabs} panel="plain" />;
}
```

### A tab you cannot choose

disabled on a tab dims it and it does not open; the arrows still reach it, so it can be found. With the pointer over a tab that is not chosen, its label takes the text color.

```tsx
import {Tabs} from "@aurea-uds/react";

export function Example() {
  return <Tabs label="Report" value={tab} onValueChange={setTab} tabs={[...tabs, {id: "archive", label: "Archive", content: "…", disabled: true}]} />;
}
```

### Where the row sits

justify places the row of tabs when it fits on the line: start (the default), center or end. Only on the capsule row — the secondary row fills the line. The same prop as the native package.

```tsx
import {Tabs} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Tabs justify="start" label="Report" value={tab} onValueChange={setTab} tabs={tabs} />
      <Tabs justify="center" label="Report" value={tab} onValueChange={setTab} tabs={tabs} />
      <Tabs justify="end" label="Report" value={tab} onValueChange={setTab} tabs={tabs} />
    </>
  );
}
```

### Arrows that stop at the ends

loopFocus={false}: on the last tab the right arrow stays there, instead of going back to the first — for steps that have an order. Click a tab and use the arrows; turn the switch on to wrap around.

```tsx
import {useState} from "react";
import {Switch, Tabs} from "@aurea-uds/react";

export function Example() {
  const [tab, setTab] = useState("account");
  const [wrap, setWrap] = useState(false);

  return (
    <>
      <Tabs label="Sign-up steps" value={tab} onValueChange={setTab} tabs={steps} loopFocus={wrap} />
      <Switch label="Wrap around at the ends" checked={wrap} onCheckedChange={setWrap} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `tabs` | `Array<{id: string; label: ReactNode; content: ReactNode}>` | — | Tab and panel together, because they are one thing: a tab with no panel is a button. |
| `value` | `string` | — | The id of the open tab. Controlled. |
| `onValueChange` | `(id: string) => void` | — | Fires on click and on arrow keys. |
| `onChange` | `(id: string) => void` | — | Deprecated: use `onValueChange`. Still works, as an alias; with both, both run. |
| `label` | `string` | "Tabs" | Accessible name of the tab list. |
| `orientation` | `Responsive<'horizontal' \| 'vertical'>` | horizontal | Resolved at runtime and handed to the engine, which publishes data-orientation/aria-orientation and adapts the arrow keys. On native it takes only "horizontal" or "vertical" (no responsive object). |
| `activateOnFocus` | `boolean` | true | Automatic activation: the arrow switches the panel along with focus. Set false for the APG's manual pattern — the arrow moves focus and Enter/Space activates. Use false when switching a tab is expensive. Web only: it is about the arrow keys. |
| `loopFocus` | `boolean` | true | Whether the arrow wraps from the last tab back to the first. Web only: it is about the arrow keys. |
| `panel` | `'card' \| 'plain'` | card | The panel. `card` is an inset card. `plain` drops the box: the content starts on the same line as what is outside the Tabs, with only the space-2 gap above it. Both panels sit space-2 below the tabs. Use it when the content already has a frame (Table, DataGrid, a list of cards), which would otherwise be a box inside a box. The same prop on native. |
| `variant` | `primary \| secondary` | primary | secondary has no track, a hairline under the list, the chosen tab marked by the Aurea selected line. Laid flat, the tabs fill the row and share it equally (never narrower than their label; when they do not fit, the row scrolls). |
| `justify` | `"start" \| "center" \| "end"` | "start" | Where the row of tabs sits when it fits on the line. Only on the horizontal primary row: the secondary row fills the line, so it has nowhere to move. The same prop as the native package. |
