# Slider

Slider picks a number by dragging a thumb along a track: label and value on top, the track with its fill, a capsule thumb in the brand color. One value or a range of two, horizontal or vertical, with the number written by the platform's Intl. It speaks numbers — onValueChange(value) — where Range speaks the browser's change event.

## Usage

```tsx
import {Slider} from "@aurea-uds/react";
```

```tsx
import {Slider} from "@aurea-uds/react";

export function Example() {
  return <Slider label="Volume" defaultValue={40} />;
}
```

- The label names the thumbs; with two values, thumbLabels gives each one its own name.

- Arrows step, Page Up/Down and Shift + arrow take the large step, Home and End jump to the ends.

- onValueChange on every step; onValueCommitted when the thumb is released — the moment to save.

- format and locale write the value (percent, currency…) with Intl, as NumberField does.

- Range stays for the browser's own slider, with its change event.

- channel makes it a color track — hue, saturation, brightness, lightness, red, green, blue or alpha: painted with the channel, the thumb in the color.

- On a color track the value is the color (hex, rgb(), hsl(), hsb()), so several tracks share one color; onValueChange gives the hex.

## Examples

### A range of two

Pass a list: two thumbs, and the fill between them. Each thumb has its own name.

```tsx
import {Slider} from "@aurea-uds/react";

export function Example() {
  return (
    <Slider label="Price" defaultValue={[200, 800]} min={0} max={1000} step={50}
      thumbLabels={["Minimum", "Maximum"]} format={{style: "currency", currency: "BRL"}} locale="pt-BR" />
  );
}
```

### Formatted

A percentage, written by Intl. The stored value stays the raw number.

```tsx
import {Slider} from "@aurea-uds/react";

export function Example() {
  return <Slider label="Discount" defaultValue={0.25} min={0} max={1} step={0.05} format={{style: "percent"}} />;
}
```

### Vertical

Value on top, track in the middle, label below. The height is --range-vertical-size.

```tsx
import {Slider} from "@aurea-uds/react";

export function Example() {
  return <Slider label="Level" orientation="vertical" defaultValue={60} />;
}
```

### Color track

The hue, from 0 to 360 degrees. The screen reader hears the color's name with the number.

```tsx
import {Slider} from "@aurea-uds/react";

export function Example() {
  return <Slider label="Hue" channel="hue" defaultValue="hsl(210, 100%, 50%)" />;
}
```

### Color track, disabled

Unavailable, not hidden.

```tsx
import {Slider} from "@aurea-uds/react";

export function Example() {
  return <Slider label="Hue" channel="hue" defaultValue="hsl(120, 100%, 40%)" disabled />;
}
```

### Color track, vertical

Standing up, like the number slider.

```tsx
import {Slider} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Slider label="Hue" channel="hue" orientation="vertical" defaultValue="hsl(280, 90%, 55%)" />
      <Slider label="Brightness" channel="brightness" orientation="vertical" defaultValue="hsl(280, 90%, 55%)" />
    </>
  );
}
```

### Color track with the value

Controlled: the value is the color, and onValueChange gives the hex.

```tsx
import {useState} from "react";
import {ColorSwatch, Slider} from "@aurea-uds/react";

export function Example() {
  const [color, setColor] = useState("hsl(30, 100%, 50%)");

  return (
    <>
      <Slider label="Hue" channel="hue" value={color} onValueChange={setColor} />
      <ColorSwatch color={color} label="The color" />
    </>
  );
}
```

### HSL channels

Three tracks share one color: each one is painted with the other two.

```tsx
import {useState} from "react";
import {Slider} from "@aurea-uds/react";

export function Example() {
  const [color, setColor] = useState("hsl(200, 80%, 50%)");

  return (
    <>
      <Slider label="Hue" channel="hue" colorSpace="hsl" value={color} onValueChange={setColor} />
      <Slider label="Saturation" channel="saturation" colorSpace="hsl" value={color} onValueChange={setColor} />
      <Slider label="Lightness" channel="lightness" value={color} onValueChange={setColor} />
    </>
  );
}
```

### Transparency

The alpha track, from transparent to solid, over a checkerboard. With transparency, the hex has eight digits.

```tsx
import {useState} from "react";
import {Slider} from "@aurea-uds/react";

export function Example() {
  const [color, setColor] = useState("rgba(4, 133, 247, 0.6)");

  return <Slider label="Alpha" channel="alpha" value={color} onValueChange={setColor} />;
}
```

### RGB channels

Red, green and blue, from 0 to 255.

```tsx
import {useState} from "react";
import {Slider} from "@aurea-uds/react";

export function Example() {
  const [color, setColor] = useState("rgb(240, 194, 0)");

  return (
    <>
      <Slider label="Red" channel="red" value={color} onValueChange={setColor} />
      <Slider label="Green" channel="green" value={color} onValueChange={setColor} />
      <Slider label="Blue" channel="blue" value={color} onValueChange={setColor} />
    </>
  );
}
```

### Elastic

elastic: pull past either end and the track stretches like rubber, then springs back with your release speed; the thumb swells under the finger and a value tag sways with the speed. Home and End at an end give a pull that comes back. One value, horizontal.

```tsx
import {Slider} from "@aurea-uds/react";

export function Example() {
  return <Slider label="Volume" defaultValue={40} elastic />;
}
```

### Disabled

Unavailable, not hidden.

```tsx
import {Slider} from "@aurea-uds/react";

export function Example() {
  return <Slider label="Brightness" defaultValue={70} disabled />;
}
```

### One color space for a whole picker

colorSpace="rgb" on every track of a picker: red, green and blue are RGB channels already, and beside them a hue track reads rgb as hsb. So one value serves every track, and the picker passes it once.

```tsx
import {useState} from "react";
import {ColorSwatch, Slider} from "@aurea-uds/react";

export function Example() {
  const [color, setColor] = useState("rgb(4, 133, 247)");

  return (
    <>
      <Slider label="Hue" channel="hue" colorSpace="rgb" value={color} onValueChange={setColor} />
      <Slider label="Red" channel="red" colorSpace="rgb" value={color} onValueChange={setColor} />
      <Slider label="Green" channel="green" colorSpace="rgb" value={color} onValueChange={setColor} />
      <Slider label="Blue" channel="blue" colorSpace="rgb" value={color} onValueChange={setColor} />
      <ColorSwatch color={color} label="The color" />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | — | REQUIRED. Names the thumbs. labelHidden keeps it for screen readers only. |
| `labelHidden` | `boolean` | false | Hides the label from the screen, keeps it as the accessible name. |
| `value / defaultValue` | `number \| number[]` | — | A number, or a list of two for a range (two thumbs). With channel, the color (hex or rgb()/hsl()/hsb()). |
| `onValueChange` | `(value) => void` | — | Called on every step with the number (or the list). |
| `onValueCommitted` | `(value) => void` | — | Called when the thumb is released — the moment to save. After a quick release (a flick, not an adjustment) the thumb carries on a little with the smooth spring to the nearest step, and this is called once, at the end, with that value. |
| `min / max / step` | `number` | 0 / 100 / 1 | The scale. |
| `largeStep` | `number` | 10 | The step for Page Up/Down and Shift + arrow. Web only: a phone has no Page Up/Down or Shift + arrow keys, and the screen reader moves by step. |
| `orientation` | `horizontal \| vertical` | horizontal | Vertical stacks value, track and label; its height is --range-vertical-size. |
| `format / locale` | `Intl.NumberFormatOptions / string` | — | How the value is written (currency, percent…), by the platform's Intl. |
| `showValue` | `boolean` | true | Shows the value next to the label. The digits roll when the value changes at once (a key, a click); while dragging they follow the finger. A value bubble also rises over the thumb while it is dragged or has keyboard focus (not on the elastic slider, which has its own tag). At either end, the key that would push past makes the thumb strain and spring back, and a click on the track carries the thumb there with the firm spring. |
| `thumbLabels` | `string[]` | — | With two values, each thumb's name, in order ("Minimum", "Maximum"). |
| `disabled` | `boolean` | false | Disables the slider. |
| `name` | `string` | — | For the form: the engine renders the hidden input with the raw value. Web only: on a phone nothing sends a form. |
| `channel` | `ColorChannel` | — | The color track, a variation of this Slider: hue, saturation, brightness, lightness, red, green, blue or alpha. The value becomes the COLOR (hex), so several tracks share one color; the track is painted with the channel, the thumb shows the color, alpha has the checkerboard, and the screen reader hears the channel and the color's name. On native the track is drawn with react-native-svg and has no value bubble, as on the web. |
| `colorSpace` | `"hsb" \| "hsl" \| "rgb"` | "hsb" | With channel: the space of hue and saturation. The other channels already say theirs (red, green and blue are rgb), so one colorSpace serves every track of a picker; with hue or saturation, rgb reads as hsb. |
| `className` | `string` | — | Merged onto the outermost element, after the Aurea skin. Web only. |
| `id` | `string` | — | The id of the slider root. Web only. |
| `elastic` | `boolean` | false | The elastic slider: pulling past either end stretches the track like rubber, and it springs back with the release speed; the thumb swells under the finger; a value tag rises over the thumb and sways with the speed. One value, horizontal. With reduced motion, nothing stretches or sways. |
