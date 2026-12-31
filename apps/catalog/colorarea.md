# ColorArea

ColorArea is the square where you pick two channels of a color for the third one fixed — saturation (across) and brightness (up) by default, or any pair of HSB, HSL or RGB. It works by pointer, touch and keyboard, and the screen reader hears the channels and the color's name.

## Usage

```tsx
import {ColorArea} from "@aurea-uds/react";
```

```tsx
import {ColorArea} from "@aurea-uds/react";

export function Example() {
  return <ColorArea defaultValue="#0485f7" aria-label="Fill" />;
}
```

- The value is hex (#rrggbb), like the browser's color input: value, defaultValue, onValueChange, onValueCommitted.

- Arrows move one step (Shift: ten); Page Up/Down change the brightness, Home/End the saturation.

- Two hidden range inputs, one per axis, announced as a 2D slider, with the color's name in the app's language.

- colorSpace, xChannel and yChannel choose the pair: hue and saturation in HSL, red and blue in RGB…

- showDots draws a grid of dots over the area, to see the position.

- Dragging to gray keeps the hue: the area does not jump to red.

## Examples

### With dots

showDots: a grid of dots over the area.

```tsx
import {ColorArea} from "@aurea-uds/react";

export function Example() {
  return <ColorArea defaultValue="#7c3aed" showDots aria-label="Fill" />;
}
```

### Color spaces and channels

Any pair of channels, and the third one stays fixed: hue and saturation in HSL, red and blue in RGB, hue and brightness in HSB.

```tsx
import {ColorArea} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ColorArea colorSpace="hsl" xChannel="hue" yChannel="saturation" defaultValue="hsl(200, 80%, 50%)" aria-label="HSL" />
      <ColorArea colorSpace="rgb" xChannel="red" yChannel="blue" defaultValue="rgb(120, 40, 220)" aria-label="RGB" />
      <ColorArea xChannel="hue" yChannel="brightness" defaultValue="#16a34a" aria-label="HSB" />
    </>
  );
}
```

### Disabled

The area does not move, and the keyboard skips it.

```tsx
import {ColorArea} from "@aurea-uds/react";

export function Example() {
  return <ColorArea defaultValue="#e11d48" disabled aria-label="Fill" />;
}
```

### With the value

Controlled: the swatch and the code follow the area.

```tsx
import {useState} from "react";
import {ColorArea, ColorSwatch} from "@aurea-uds/react";

export function Example() {
  const [color, setColor] = useState("#0485f7");

  return (
    <>
      <ColorArea value={color} onValueChange={setColor} aria-label="Accent" />
      <ColorSwatch color={color} label="Accent" />
    </>
  );
}
```

### Every channel on each axis

Three areas per color space, so each channel goes across once and up once. In each area the channel left out is the one that stays fixed.

```tsx
import {ColorArea} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" defaultValue="#0485f7" aria-label="HSB, saturation and brightness" />
      <ColorArea colorSpace="hsb" xChannel="brightness" yChannel="hue" defaultValue="#0485f7" aria-label="HSB, brightness and hue" />
      <ColorArea colorSpace="hsb" xChannel="hue" yChannel="saturation" defaultValue="#0485f7" aria-label="HSB, hue and saturation" />
      <ColorArea colorSpace="hsl" xChannel="saturation" yChannel="lightness" defaultValue="#16a34a" aria-label="HSL, saturation and lightness" />
      <ColorArea colorSpace="hsl" xChannel="lightness" yChannel="hue" defaultValue="#16a34a" aria-label="HSL, lightness and hue" />
      <ColorArea colorSpace="hsl" xChannel="hue" yChannel="saturation" defaultValue="#16a34a" aria-label="HSL, hue and saturation" />
      <ColorArea colorSpace="rgb" xChannel="green" yChannel="red" defaultValue="#e11d48" aria-label="RGB, green and red" />
      <ColorArea colorSpace="rgb" xChannel="blue" yChannel="green" defaultValue="#e11d48" aria-label="RGB, blue and green" />
      <ColorArea colorSpace="rgb" xChannel="red" yChannel="blue" defaultValue="#e11d48" aria-label="RGB, red and blue" />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | The color, in hex or rgb()/hsl()/hsb(), controlled. |
| `defaultValue` | `string` | "#ffffff" | The starting color when you do not control it. |
| `onValueChange` | `(value: string) => void` | — | Called on every step with #rrggbb. |
| `onValueCommitted` | `(value: string) => void` | — | Called when the pointer is released and on every key — the moment to save. |
| `colorSpace` | `"hsb" \| "hsl" \| "rgb"` | "hsb" | The color space of the area. Without it, the one the channels ask for. |
| `xChannel` | `Exclude<ColorChannel, "alpha">` | saturation (HSB, HSL) · red (RGB) | The channel across. |
| `yChannel` | `Exclude<ColorChannel, "alpha">` | brightness (HSB) · lightness (HSL) · green (RGB) | The channel up. |
| `showDots` | `boolean` | false | A grid of dots over the area — it helps to see the position. |
| `disabled` | `boolean` | false | The area does not move. |
| `name` | `string` | — | Sends the color with a form, as #rrggbb. |
| `id` | `string` | — | Id of the group. |
| `aria-label` | `string` | strings.colorPicker | What the color is for ("Background"). The inputs are named "Background, Color picker"; without it, "Color picker". |
| `aria-labelledby` | `string` | — | Names the group and the inputs by another element's id. |
| `aria-describedby` | `string` | — | Goes to the inputs. |
| `className` | `string` | — | Merged onto the area, after the Aurea skin. |
