# Checkbox

Checkbox is a yes-or-no that waits: it changes a value the form will submit later. A Switch applies immediately — that is the whole difference, and it decides which one you want. The label is required and lives inside the <label>, so the entire row is the target, not a 16px box.

## Usage

```tsx
import {Checkbox} from "@aurea-uds/react";
```

```tsx
import {Checkbox} from "@aurea-uds/react";

export function Example() {
  return (
    <Checkbox label="Public workspace"
      description="Anyone with the link can read it." />
  );
}
```

- The label is part of the target: clicking the words toggles it, which matters on a phone.

- description adds a second line for the consequence, without inflating the label.

- labelHidden keeps the name for the screen reader and takes it off screen — for a selection column.

- indeterminate draws a dash for a group with some selected, and a screen reader hears "mixed".

- Checkbox waits for submit; Switch applies now. Pick by the moment of effect, not by the look.

## Examples

### A list of options

Many-of-many. Each one is independent — for one-of-many use Radio.

```tsx
import {Checkbox} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Checkbox label="Email" defaultChecked />
      <Checkbox label="Push" />
      <Checkbox label="Weekly digest" defaultChecked />
    </>
  );
}
```

### Hidden label

A table selection column: the per-row name stays for the reader, off screen, so the column stays narrow.

```tsx
import {Checkbox} from "@aurea-uds/react";

export function Example() {
  return <Checkbox label="Select Analyst" labelHidden />;
}
```

### Indeterminate

Some, not all: the box shows a dash and a screen reader hears "mixed". The app decides — a click checks or clears it, and the app says whether it stays indeterminate.

```tsx
import {useState} from "react";
import {Checkbox} from "@aurea-uds/react";

export function Example() {
  const rows = ["Ingest", "Embed", "Index"];
  const [selected, setSelected] = useState(["Ingest"]);
  const all = selected.length === rows.length;

  return (
    <Checkbox label="Select all" checked={all}
      indeterminate={selected.length > 0 && !all}
      onChange={() => setSelected(all ? [] : rows)} />
  );
}
```

### Disabled

Unavailable but still readable — the reason belongs somewhere on the screen.

```tsx
import {Checkbox} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Checkbox label="Audit log" disabled />
      <Checkbox label="SSO" defaultChecked disabled />
    </>
  );
}
```

### Sizes

The system's size step — sm, md and lg, the same scale as the fields beside it. md is the default.

```tsx
import {Checkbox} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Checkbox label="Compact rows" defaultChecked size="sm" />
      <Checkbox label="Comfortable rows" defaultChecked />
      <Checkbox label="Spacious rows" defaultChecked size="lg" />
    </>
  );
}
```

### Pill

variant="pill" puts a capsule around the box and the label — the whole capsule is the target, 44 tall (36 with size="md"). tone="success" turns a checked one green: done.

```tsx
import {Checkbox} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Checkbox variant="pill" label="Mark as done" />
      <Checkbox variant="pill" tone="success" label="Done" defaultChecked />
      <Checkbox variant="pill" size="md" label="Smaller" />
    </>
  );
}
```

### Where the box sits on a long label

align: start, the default on the web, centres the box on the first line; center centres it on the whole block. It only changes when the text runs to more than one line. The same prop as the native package.

```tsx
import {Checkbox} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Checkbox label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />
      <Checkbox align="center" label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />
    </>
  );
}
```

### The value, not the event

onCheckedChange receives true or false — the same name as Switch and React Native. onChange still receives the input event.

```tsx
import {useState} from "react";
import {Checkbox} from "@aurea-uds/react";

export function Example() {
  const [digest, setDigest] = useState(true);

  return (
    <>
      <Checkbox label="Weekly digest" checked={digest} onCheckedChange={setDigest} />
      <p className="muted">{digest ? "We send it on Mondays." : "No digest."}</p>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | — | REQUIRED, and inside the <label>: the whole row is the target, not just the 16px box. |
| `labelHidden` | `boolean` | false | Keeps the label in the DOM but out of sight — for a table selection column. On native the text is not drawn and stays as the accessibility name and hint; a non-text label needs accessibilityLabel. |
| `description` | `ReactNode` | — | Second line under the label, for the consequence of ticking it. |
| `checked / defaultChecked` | `boolean` | — | Controlled or uncontrolled. For the third state, the one between, use indeterminate. On native, when it becomes checked, the fill grows in from 60% of its size with a spring while the check draws itself. |
| `indeterminate` | `boolean` | false | Some, not all — the "select all" of a list with part of it selected. The box shows a dash in the checked color, and a screen reader hears "mixed" (the input's indeterminate property, set by the component). The app controls it: a click checks or clears the box, and the app says whether it stays indeterminate. On React Native too: the same dash, and the screen reader hears "mixed"; a press calls onChange with the opposite of checked. |
| `onCheckedChange` | `(checked: boolean) => void` | — | Called with the new value, true or false — the same name as on Switch, on web and on React Native. onChange still works; with both, both run, onCheckedChange first. |
| `size` | `Responsive<FieldSize>` | md | The system's size step. It is not the HTML size attribute, which does not exist on a checkbox anyway. |
| `variant` | `"default" \| "pill"` | "default" | pill puts a capsule around the box and the label (the --fill-2 fill, weight 600): the whole capsule is the target, 44 tall (--target-min, box 24), or 36 with size="sm" or "md" (--control-h-md, box 20). The focus ring goes around the capsule. Native too. |
| `tone` | `"success"` | — | With variant="pill", a checked capsule turns to done: the capsule on --success-bg (the soft success badge fill), the label and the box in --success-400. Native too. |
| `align` | `"start" \| "center"` | "start" | Where the box sits against the text: start centres it on the first line, center on the whole block. It only changes with text of more than one line. The same prop as the native package. On native the default is start as well. |
