# SegmentedControl

SegmentedControl is one-of-many, always visible: two to five options in a track, the chosen one raised. It carries one value and one tab stop. Past five options it usually becomes a Select; when every option must stay in sight, wrap lets the track break onto more lines.

## Usage

```tsx
import {SegmentedControl} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  const [view, setView] = useState("board");

  return (
    <SegmentedControl label="View" value={view} onValueChange={setView}
      items={[{value: "list", label: "List"}, {value: "board", label: "Board"}]} />
  );
}
```

- One value, controlled by design: one-of-many always has an owner.

- Two to five options. More than that is a Select; many-of-many is a ButtonGroup of toggles.

- The selected option shows the system's selected language — raised capsule, brand label, yellow bar.

- The track keeps the pill; the options never fuse into a single bar.

- Switches the VIEW of the same data, never its meaning — that would be a filter.

## Examples

### A segment you cannot choose

disabled on an item dims that segment and it does not take the choice; the arrows skip it. With the pointer over a segment that is not chosen, its label takes the text color.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <SegmentedControl label="View" value={view} onValueChange={setView}
      items={[{value: "list", label: "List"}, {value: "board", label: "Board"}, {value: "map", label: "Map", disabled: true}]} />
  );
}
```

### Time range

Three spans over the same chart — the classic dashboard header.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <SegmentedControl label="Range" value="7d" onValueChange={setRange}
      items={[{value: "24h", label: "24h"}, {value: "7d", label: "7 days"}, {value: "30d", label: "30 days"}]} />
  );
}
```

### The ceiling

Five is the limit. At this width it already asks to become a Select — which is the signal to switch.

```tsx

// five options: still a track. six: use Select.
```

### Sizes

sm (34) is the low capsule of a documentation switch; md (40), the default, is the control height; lg (44) and xl (48) are the tall capsules — the Web | Native switch and the area switch of this site; 2xl (56) has 48 segments.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SegmentedControl size="sm" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl size="md" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl size="lg" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl size="xl" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl size="2xl" label="View" value={view} onValueChange={setView} items={views} />
    </>
  );
}
```

### As navigation

With href on every item it is a <nav> of links: going to another page is navigation, and the current one is marked with aria-current="page" — like the Web | Native switch of this site.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <SegmentedControl size="sm" label="Platform" value="web" items={[
      {value: "web", label: "Web", href: "/button.html"},
      {value: "native", label: "Native", href: "/native-button.html"},
    ]} />
  );
}
```

### With icons

An icon on each item, 8 before the label; the selected one switches to the filled form by itself. size="2xl" is one step taller: 48 segments, 20 icons, 16 letters.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SegmentedControl label="View" value={view} onValueChange={setView} items={[
        {value: "grid", label: "Grid", icon: "squares-four"},
        {value: "list", label: "List", icon: "list"},
      ]} />
      <SegmentedControl size="2xl" label="Section" value={section} onValueChange={setSection} items={[
        {value: "home", label: "Home", icon: "house"},
        {value: "alerts", label: "Alerts", icon: "bell"},
        {value: "settings", label: "Settings", icon: "gear"},
      ]} />
    </>
  );
}
```

### Wrapping and vertical

wrap lets a long set break onto more lines, and the track takes the card radius (22). orientation="vertical" stands it up, each segment the full width.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SegmentedControl wrap label="Principle" value={p} onValueChange={setP} items={principles} />
      <SegmentedControl orientation="vertical" label="Reader" value={r} onValueChange={setR} items={readers} />
    </>
  );
}
```

### The color of the selected segment

selectedStyle: current — the raised capsule with the yellow line, the default — neutral, contrast (graphite), brand (yellow), ring (a yellow ring) and dot (a yellow dot before the label; its place is kept in every segment, so the width does not jump) and emphasis (the raised capsule with the emphasis letter, no line).

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SegmentedControl selectedStyle="current" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl selectedStyle="neutral" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl selectedStyle="contrast" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl selectedStyle="brand" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl selectedStyle="ring" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl selectedStyle="dot" label="View" value={view} onValueChange={setView} items={views} />
      <SegmentedControl selectedStyle="emphasis" label="View" value={view} onValueChange={setView} items={views} />
    </>
  );
}
```

### Where the control sits

justify places the control when it fits on the line: start (the default), center or end. With fullWidth it fills the line, and justify has no effect. The same prop as the native package.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SegmentedControl justify="start" label="View" value={view} onValueChange={setView}
        items={[{value: "list", label: "List"}, {value: "board", label: "Board"}]} />
      <SegmentedControl justify="center" label="View" value={view} onValueChange={setView}
        items={[{value: "list", label: "List"}, {value: "board", label: "Board"}]} />
      <SegmentedControl justify="end" label="View" value={view} onValueChange={setView}
        items={[{value: "list", label: "List"}, {value: "board", label: "Board"}]} />
    </>
  );
}
```

### A badge, and a price that rolls

badge puts a badge after the option's name; when the option is selected, it takes the success tone and its text changes to selectedBadge. rollingBadge makes the badge's digits roll to the new amount (the same roll as the KPI number) — the price of a billing switch. The same props as the native package.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SegmentedControl label="Billing" value={plan} onValueChange={setPlan} items={[
        {value: "monthly", label: "Monthly"},
        {value: "yearly", label: "Yearly", badge: "Save 20%", selectedBadge: "You save $144"},
      ]} />
      <SegmentedControl label="Price" value={plan} onValueChange={setPlan} items={[
        {value: "monthly", label: "Monthly", badge: "$59/mo"},
        {value: "yearly", label: "Yearly", badge: "$708/yr", selectedBadge: "$564/yr", rollingBadge: true},
      ]} />
    </>
  );
}
```

### The whole control unavailable

disabled on the control dims every segment, and none can be chosen; the screen reader hears them as unavailable. One segment alone uses disabled on its item. The same prop as the native package.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <SegmentedControl disabled label="View" value="list"
      items={[{value: "list", label: "List"}, {value: "board", label: "Board"}, {value: "table", label: "Table"}]} />
  );
}
```

### Filling a card

fullWidth fills the row: each segment grows from its own label and never shrinks below it. Switch the calendar view.

```tsx
import {useState} from "react";
import {SegmentedControl, Text} from "@aurea-uds/react";

export function Example() {
  const [view, setView] = useState("week");

  return (
    <>
      <SegmentedControl label="Calendar view" fullWidth value={view} onValueChange={setView}
        items={[{value: "day", label: "Day"}, {value: "week", label: "Week"}, {value: "month", label: "Month"}]} />
      <Text>{counts[view]}</Text>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Array<{value, label, href?, icon?}>` | — | The options. Two to five: past that it is a Select, not a segmented control. With href on EVERY item, the control is a <nav> of links — the current one gets aria-current="page" — instead of a choice: going to another page is navigation, and a screen reader hears "link", not "option". It is the Web \| Native switch of this site. |
| `value` | `string` | — | The selected value. Controlled by design — one of many always has an owner. |
| `onValueChange` | `(v: string) => void` | — | Fires with the new value. Not needed when the items are links (href). |
| `onChange` | `(v: string) => void` | — | Deprecated: use `onValueChange`. Still works, as an alias; with both, both run. |
| `label` | `string` | — | Accessible name of the set. |
| `fullWidth` | `boolean` | false | Fills the row: each segment grows from its own label and never shrinks below it, so no label wraps. When the options do not fit, the control runs past its container, as without the prop; wrap breaks it onto more lines. The same prop on native. |
| `size` | `"sm" \| "md" \| "lg" \| "xl" \| "2xl"` | md | sm (34) is the low capsule of a documentation switch: 24 tabs, 14 text. md (40) is the default. lg (44) and xl (48) are the tall capsules — the Web \| Native switch and the area switch of this site. 2xl: 48 segments (--space-12), 20 icons, 16 letters. Native too. |
| `selectedStyle` | `"current" \| "neutral" \| "contrast" \| "brand" \| "ring" \| "dot" \| "emphasis"` | "current" | The color of the selected segment: current — the raised capsule with the yellow line, the default (on React Native, the yellow capsule) — neutral (the raised capsule, no line), contrast (graphite), brand (yellow), ring (the neutral capsule with a yellow ring) or dot (the neutral capsule with a yellow dot before the label; the dot's place is kept in every segment so the width does not jump) or emphasis (the raised capsule with the emphasis letter — yellow in the dark theme, the text color in the light one — and no line). Written as data-segment-style; the same attribute on a container, or on <html>, sets it for every segmented control inside. Web and React Native. |
| `items[].icon` | `IconName` | — | An icon before the label (16, 8 from it); the selected item switches to the filled form by itself. Native too. |
| `items[].badge` | `string` | — | A badge after the option's name (the billing switch's "Save 20%"). When the option is the selected one, the badge takes the success tone and its text changes to `selectedBadge`, only in the letters that differ. Web and native. |
| `items[].selectedBadge` | `string` | the same `badge` | The badge text while the option is selected ("You save $48"). Web and native. |
| `items[].rollingBadge` | `boolean` | false | The price that rolls: when the badge text changes ("$708/yr" → "$564/yr"), its digits roll to the new amount — the same roll as the KPI number — instead of the letters swapping. With reduced motion, it changes at once. Web and native. |
| `wrap` | `boolean` | false | The track breaks onto more lines when the options do not fit, and takes the card radius (22). Native too. |
| `orientation` | `"horizontal" \| "vertical"` | "horizontal" | vertical stands the control up: the control as wide as its widest segment and every segment that width, the track with the card radius (22). With fullWidth it takes the width of its container. Native too. |
| `className` | `string` | — | Web only. Added to the track (the radio group, or the <nav> when every item has href). |
| `justify` | `"start" \| "center" \| "end"` | "start" | Where the control sits when it fits on the line. With fullWidth it fills the line and justify has no effect. The same prop as the native package. |
| `disabled` | `boolean` | false | Every segment unavailable: dimmed, nothing can be chosen, and the screen reader hears them as unavailable. A single segment uses items[].disabled. The same prop as the native package. |
