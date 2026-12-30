# ColorPicker

ColorPicker is a swatch with a name that opens a window to pick a color: the area, the hue track and the hex field, which is always there. With swatches, ready colors too; as the swatches variation, a closed palette.

## Usage

```tsx
import {ColorPicker} from "@aurea-uds/react";
```

```tsx
import {ColorPicker} from "@aurea-uds/react";

export function Example() {
  return <ColorPicker label="Brand color" defaultValue="#0485f7" />;
}
```

- The value is hex (#rrggbb): value, defaultValue, onValueChange, onValueCommitted — like ColorArea and Slider.

- The hex field applies on Enter or when it loses focus; text that is not a color goes back.

- Swatches without a label are named by the color's name, in the app's language.

- variant="swatches" is the closed palette: only the swatches and the hex field.

- Dragging to gray keeps the hue, and the hue track still moves the area.

- The window can be assembled: children replaces the default content, and the color pieces inside — ColorArea, Slider with channel, ColorField — share the picker's color.

## Examples

### With swatches

Ready colors under the hue track. Controlled: the code follows.

```tsx
import {useState} from "react";
import {ColorPicker} from "@aurea-uds/react";

export function Example() {
  const [color, setColor] = useState("#0485f7");

  return (
    <ColorPicker label="Brand color" value={color} onValueChange={setColor}
      swatches={[{color: "#0485f7", label: "Ocean"}, {color: "#16a34a", label: "Forest"}]} />
  );
}
```

### A closed palette

variant="swatches": only the swatches and the hex field.

```tsx
import {ColorPicker} from "@aurea-uds/react";

export function Example() {
  return (
    <ColorPicker label="Tag color" variant="swatches" defaultValue="#16a34a"
      swatches={[{color: "#0485f7", label: "Ocean"}, {color: "#16a34a", label: "Forest"}]} />
  );
}
```

### With fields

The window assembled with children: the area, the hue, and one field per channel — the color space chosen in a Select.

```tsx
import {useState} from "react";
import {ColorArea, type ColorChannel, ColorField, ColorPicker, type ColorSpace, Select, Slider} from "@aurea-uds/react";

export function Example() {
  const [space, setSpace] = useState<ColorSpace>("hsl");
  const channels: Record<ColorSpace, ColorChannel[]> = {hsb: ["hue", "saturation", "brightness"], hsl: ["hue", "saturation", "lightness"], rgb: ["red", "green", "blue"]};

  return (
    <ColorPicker label="Pick a color" defaultValue="hsla(220, 90%, 50%, 0.8)">
      <ColorArea />
      <Slider label="Hue" channel="hue" />
      <Select aria-label="Color space" value={space} onValueChange={(v) => setSpace(v as ColorSpace)}
        items={[{value: "hsl", label: "HSL"}, {value: "hsb", label: "HSB"}, {value: "rgb", label: "RGB"}]} />
      <div style={{display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "var(--space-2)"}}>
        {channels[space].map((channel) => (
          <ColorField key={channel} channel={channel} colorSpace={space} variant="secondary" aria-label={channel} />
        ))}
      </div>
    </ColorPicker>
  );
}
```

### With sliders

One track per channel, transparency included — the color space chosen in a Select.

```tsx
import {useState} from "react";
import {type ColorChannel, ColorPicker, type ColorSpace, Select, Slider} from "@aurea-uds/react";

export function Example() {
  const [space, setSpace] = useState<ColorSpace>("hsl");
  const channels: Record<ColorSpace, ColorChannel[]> = {hsb: ["hue", "saturation", "brightness"], hsl: ["hue", "saturation", "lightness"], rgb: ["red", "green", "blue"]};

  return (
    <ColorPicker label="Pick a color" defaultValue="hsl(219, 58%, 93%)">
      <Select aria-label="Color space" value={space} onValueChange={(v) => setSpace(v as ColorSpace)}
        items={[{value: "hsl", label: "HSL"}, {value: "hsb", label: "HSB"}, {value: "rgb", label: "RGB"}]} />
      {[...channels[space], "alpha" as const].map((channel) => (
        <Slider key={channel} label={channel} channel={channel} colorSpace={space} />
      ))}
    </ColorPicker>
  );
}
```

### Locked

disabled: the trigger does not open. Unlock the brand color, pick another, and lock it again.

```tsx
import {useState} from "react";
import {ColorPicker, Switch} from "@aurea-uds/react";

export function Example() {
  const [color, setColor] = useState("#0485f7");
  const [locked, setLocked] = useState(true);

  return (
    <>
      <ColorPicker label="Brand color" value={color} onValueChange={setColor} disabled={locked} />
      <Switch label="Lock the brand color" checked={locked} onCheckedChange={setLocked} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | REQUIRED. The name next to the swatch on the trigger ("Brand color"). Names the trigger and the window. The panel grows out of the swatch, revealed from the trigger with the smooth spring; a click on the hue track carries its thumb there with the firm spring. |
| `value` | `string` | — | The color in hex (#rrggbb or #rgb), controlled. |
| `defaultValue` | `string` | "#ffffff" | The starting color when you do not control it. |
| `onValueChange` | `(value: string) => void` | — | Called on every step with #rrggbb. |
| `onValueCommitted` | `(value: string) => void` | — | Called on release, on every key, when a swatch is chosen and when the hex is confirmed — the moment to save. |
| `swatches` | `(string \| {color, label?})[]` | — | Ready colors, under the hue track; with variant="swatches", in place of the area. Without a label, each is named by the color's name in the app's language. |
| `variant` | `"full" \| "swatches"` | "full" | "swatches": the closed palette (the "C") — only the swatches and the hex field. |
| `children` | `ReactNode` | area, hue, swatches, hex field | The content of the window, built by you ("with fields", "with sliders"): the color pieces without a value of their own — ColorArea, Slider with channel, ColorField — share the picker's color. |
| `disabled` | `boolean` | false | The trigger does not open. |
| `name` | `string` | — | Sends the color with a form, as #rrggbb. |
| `id` | `string` | — | Id of the trigger. |
| `className` | `string` | — | Merged onto the trigger, after the Aurea skin. |
