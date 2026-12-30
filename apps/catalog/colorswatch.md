# ColorSwatch

ColorSwatch shows a color as a round sample. A thin ring inside keeps a color that matches the background visible. It is an image for screen readers, named by label.

## Usage

```tsx
import {ColorSwatch} from "@aurea-uds/react";
```

```tsx
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ColorSwatch color="#f0c200" size="xs" label="Aurea yellow" />
      <ColorSwatch color="#f0c200" size="sm" label="Aurea yellow" />
      <ColorSwatch color="#f0c200" label="Aurea yellow" />
      <ColorSwatch color="#f0c200" size="lg" label="Aurea yellow" />
      <ColorSwatch color="#f0c200" size="xl" label="Aurea yellow" />
    </>
  );
}
```

- Any CSS color: hex, oklch(), or a token such as var(--primary).

- Five sizes: 16, 24, 32, 36 and 40.

- Round only. A transparent color shows a checkerboard underneath.

- role="img" named by label; without it, the color value is read.

- With options, a group of swatches to pick one from: native radio buttons, so the choice and the arrows work without JavaScript.

## Examples

### A palette

Tokens work too; the ring keeps the background color visible.

```tsx
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ColorSwatch color="var(--primary)" label="Primary" />
      <ColorSwatch color="var(--success)" label="Success" />
      <ColorSwatch color="var(--background)" label="Background" />
    </>
  );
}
```

### Pick from a palette

options turns the swatch into a group to pick one color. The chosen one gets the ring in its own color and a check in the ink that contrasts most.

```tsx
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  return (
    <ColorSwatch
      name="accent"
      label="Accent color"
      defaultValue="#0485f7"
      options={[
        {color: "#0485f7", label: "Ocean"},
        {color: "#16a34a", label: "Forest"},
        {color: "#f0c200", label: "Aurea yellow"},
        {color: "#e11d48", label: "Ruby"},
        {color: "#7c3aed", label: "Violet"},
      ]}
    />
  );
}
```

### Transparency

A color with alpha below 1 — hex of eight digits, rgba(), hsla() — shows the checkerboard underneath.

```tsx
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ColorSwatch color="#0485f7" label="Solid" />
      <ColorSwatch color="#0485f7aa" label="Two thirds" />
      <ColorSwatch color="rgba(4, 133, 247, 0.35)" label="A third" />
      <ColorSwatch color="#0485f700" label="Transparent" />
    </>
  );
}
```

### A name for the screen reader

The swatch is an image. label names it; without it, the screen reader reads the color's code.

```tsx
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ColorSwatch color="#16a34a" label="Forest green" />
      <ColorSwatch color="#16a34a" />
    </>
  );
}
```

### Options in sizes

The group takes the same five sizes.

```tsx
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ColorSwatch size="sm" name="small" label="Small" defaultValue="#0485f7" options={options} />
      <ColorSwatch name="medium" label="Medium" defaultValue="#0485f7" options={options} />
      <ColorSwatch size="xl" name="large" label="Large" defaultValue="#0485f7" options={options} />
    </>
  );
}
```

### A color you cannot pick

disabled on one option: the others stay available. disabled on the group turns off all of them.

```tsx
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  return (
    <ColorSwatch name="plan" label="Plan color" defaultValue="#0485f7" options={[
        {color: "#0485f7", label: "Ocean"},
        {color: "#16a34a", label: "Forest"},
        {color: "#f0c200", label: "Aurea yellow", disabled: true},
        {color: "#e11d48", label: "Ruby"},
      ]} />
  );
}
```

### In a column

layout="stack": one under the other.

```tsx
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  return (
    <ColorSwatch layout="stack" name="stack" label="Status color" defaultValue="#16a34a"
      options={[
        {color: "#0485f7", label: "Ocean"},
        {color: "#16a34a", label: "Forest"},
        {color: "#f0c200", label: "Aurea yellow"},
        {color: "#e11d48", label: "Ruby"},
        {color: "#7c3aed", label: "Violet"},
      ]} />
  );
}
```

### Starting value

defaultValue picks one when the page opens; without it, none is picked.

```tsx
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ColorSwatch name="start" label="Theme color" defaultValue="#7c3aed" options={options} />
      <ColorSwatch name="none" label="No color yet" options={options} />
    </>
  );
}
```

### Options with the value

Controlled: onChange is the browser's event, as in Radio — event.target.value is the color.

```tsx
import {useState} from "react";
import {ColorSwatch} from "@aurea-uds/react";

export function Example() {
  const [color, setColor] = useState("#e11d48");

  return (
    <ColorSwatch name="label-colour" label="Label color" value={color}
      onChange={(e) => setColor(e.target.value)} options={[
        {color: "#0485f7", label: "Ocean"},
        {color: "#16a34a", label: "Forest"},
        {color: "#f0c200", label: "Aurea yellow"},
        {color: "#e11d48", label: "Ruby"},
        {color: "#7c3aed", label: "Violet"},
      ]} />
  );
}
```

### Another mark

indicator replaces the check on the chosen color; it gets the ink that contrasts most.

```tsx
import {ColorSwatch, Icon} from "@aurea-uds/react";

export function Example() {
  return (
    <ColorSwatch name="favourite" label="Favorite color" defaultValue="#e11d48"
      indicator={<Icon name="heart" />} options={options} />
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `color` | `string` | — | REQUIRED without options. Any CSS color: hex (#f0c200), a name, the CSS color functions (rgb(), hsl(), oklch(), color()…) or var(--primary). Anything else (with ;, braces, quotes, a comment or url()) is not written into the style. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | "md" | 16, 24, 32, 36 and 40. Always round; the checkerboard shows only under a transparent color. |
| `label` | `string` | color | The name a screen reader announces ("Aurea yellow"); without it, the color value. With options, the name of the group ("Accent color"), and REQUIRED. |
| `options` | `(string \| {color, label?})[]` | — | The picker variation: the colors to pick from, as a color string or {color, label?, disabled?}. Turns the swatch into a radio group; a disabled option cannot be chosen. |
| `name` | `string` | — | With options, REQUIRED: the group's name in a form, and what makes the swatches one group (the arrows move between them). |
| `value` | `string` | — | With options: the chosen color, controlled. |
| `defaultValue` | `string` | — | With options: the color chosen at the start. |
| `onChange` | `ChangeEventHandler<HTMLInputElement>` | — | With options: the browser's event, as in Radio — event.target.value is the chosen color. |
| `layout` | `"grid" \| "stack"` | "grid" | With options: in a wrapping row (grid) or in a column (stack). |
| `indicator` | `ReactNode` | the check | With options: the mark of the chosen color, in place of the check (an Icon, for example). It takes the ink that contrasts most. |
| `showLabels` | `boolean` | false | With options: each color's name under it (its label, or the color value). The whole item picks; the name is only for the eyes — the radio already has it. |
| `disabled` | `boolean` | false | With options: no color can be chosen. |
| `id` | `string` | — | With options: the id of the group. |
| `className` | `string` | — | Added to the swatch. |
