# Radio

Radio is one-of-many: the options share a name, and choosing one releases the other. What groups them is the name attribute — without it every radio is its own group and two can be on at once, which is the most common bug with this control.

## Usage

```tsx
import {Radio} from "@aurea-uds/react";
```

```tsx
import {Radio} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Radio name="billing" label="Monthly" defaultChecked />
      <Radio name="billing" label="Yearly" />
      <Radio name="billing" label="Lifetime" />
    </>
  );
}
```

- The shared name is what makes a group. Same name, one choice; different names, no group at all.

- The label is inside the <label>, so the words are part of the target.

- Native keyboard: the arrows move within the set and Tab leaves it — the browser's own behavior.

- One of the options should start selected; a group with nothing chosen has no default to submit.

- For two options that apply immediately, consider SegmentedControl or Switch instead.

## Examples

### With a description

The muted line under each name, as the Checkbox has. For a named group with an error, use RadioGroup.

```tsx
import {Radio} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Radio name="plan" label="Basic" description="For one person" defaultChecked />
      <Radio name="plan" label="Pro" description="For a small team" />
    </>
  );
}
```

### With a disabled option

The unavailable choice keeps its place, so the list never reorders under the arrows.

```tsx
import {Radio} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Radio name="region" label="Europe" defaultChecked />
      <Radio name="region" label="South America" disabled />
    </>
  );
}
```

### Inside a Field

The Field names the question; each Radio names an answer.

```tsx
import {Field} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Visibility" hint="Who can open this workspace">
      <div className="stack">…radios…</div>
    </Field>
  );
}
```

### Sizes

The system's size step — sm, md and lg, the same scale as the fields beside it. md is the default.

```tsx
import {Radio} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Radio name="size" label="Small" size="sm" />
      <Radio name="size" label="Medium" defaultChecked />
      <Radio name="size" label="Large" size="lg" />
    </>
  );
}
```

### Where the dot sits on a long label

align: start, the default on the web, centres the dot on the first line; center centres it on the whole block. It only changes when the text runs to more than one line. The same prop as the native package.

```tsx
import {Radio} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Radio name="digest" label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />
      <Radio name="digest" align="center" label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />
    </>
  );
}
```

### A column of choices in a table

labelHidden keeps each label for the screen reader and out of sight: the row already says what the radio picks. Choose a shipping option; the total follows.

```tsx
import {useState} from "react";
import {Radio, Table} from "@aurea-uds/react";

export function Example() {
  const [ship, setShip] = useState("std");

  return (
    <Table fit caption="Shipping options">
      <thead><tr><th><span className="sr-only">Choose</span></th><th>Shipping</th><th>Arrives</th><th>Price</th></tr></thead>
      <tbody>
        {options.map((o) => (
          <tr key={o.id}>
            <td><Radio name="shipping" value={o.id} label={o.name} labelHidden checked={ship === o.id} onChange={() => setShip(o.id)} /></td>
            <td>{o.name}</td><td>{o.arrives}</td><td>{o.price}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
```

### Which one was chosen

onCheckedChange is called with true when a radio becomes the chosen one — the same name as Switch and React Native.

```tsx
import {useState} from "react";
import {Radio} from "@aurea-uds/react";

export function Example() {
  const [cup, setCup] = useState("small");

  return (
    <>
      <Radio name="cup" label="Small" checked={cup === "small"} onCheckedChange={() => setCup("small")} />
      <Radio name="cup" label="Large" checked={cup === "large"} onCheckedChange={() => setCup("large")} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | — | REQUIRED. One radio per option, all sharing the same name. |
| `labelHidden` | `boolean` | false | Keeps the label in the DOM but out of sight, as the Checkbox does — for a row of bare controls, where the group names them. On native the text is not drawn and stays as the accessibility name and hint; a non-text label needs accessibilityLabel. |
| `onCheckedChange` | `(checked: boolean) => void` | — | Called with true when this radio becomes the chosen one — the same name as on Switch, on web and on React Native. onChange still works; with both, both run, onCheckedChange first. |
| `description` | `ReactNode` | — | A muted line under the label, as on the Checkbox — then the label is set in bold. |
| `name` | `string` | — | What groups the set. Without it every radio is its own group and two can be on. |
| `checked / defaultChecked` | `boolean` | — | Controlled or uncontrolled. |
| `disabled` | `boolean` | false | Native disabled; the option keeps its place in the list. |
| `size` | `Responsive<FieldSize>` | md | The system's size step. |
| `align` | `"start" \| "center"` | "start" | Where the dot sits against the text: start centres it on the first line, center on the whole block. It only changes with text of more than one line. The same prop as the native package. On native the default is start as well. |
