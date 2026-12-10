# Icon

Icon primitive rendered from a sprite.

## Usage

```tsx
import {Icon} from "@aurea-uds/react";
```

```tsx
import {Icon} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Icon name="magnifying-glass" />
      <Icon name="plus" size="lg" />
      <Icon name="check" size="xl" />
    </>
  );
}
```

## Examples

### Weights

regular is the line icon; bold is heavier for small sizes; fill is the solid shape the chosen item uses.

```tsx
import {Icon} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Icon name="star" weight="regular" />
      <Icon name="star" weight="bold" />
      <Icon name="star" weight="fill" />
    </>
  );
}
```

### Sizes

From the icon scale; the icon follows the text size when no size is given.

```tsx
import {Icon} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Icon name="star" size="sm" />
      <Icon name="star" size="md" />
      <Icon name="star" size="lg" />
      <Icon name="star" size="xl" />
    </>
  );
}
```

### Colour and a name

color paints the drawing; without it, it takes the colour of the text around. label gives the icon a name for the screen reader — without it the icon is decorative and hidden, which is right when text beside it says the same thing. The same prop as the native package.

```tsx
import {Icon} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Icon name="check-circle" color="var(--success-400)" label="Passed" />
      <Icon name="warning" color="var(--warning-400)" label="Needs attention" />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `IconName \| AureaIconComponent` | — | The glyph id, resolved against the sprite as #i-<name>. A name with no glyph renders nothing visible and throws nothing — check it against the catalogue. It also takes the app's OWN drawing — a component that returns its <svg> and receives the Aurea class and size, inheriting the colour (currentColor) — for a glyph the set does not have, or the app's logo, with no sprite of its own. A drawing has no fill weight. |
| `size` | `sm \| md \| lg \| xl` | md | Token scale. It follows the text it sits next to. |
| `spriteUrl` | `string` | — | LOCAL override of where the glyphs come from. The normal way is to set it once on AureaProvider; this is for the rare page carrying two sprites. |
| `weight` | `"regular" \| "fill" \| "bold"` | "regular" | fill draws the filled shape of the glyph — the one the selected item uses. bold draws the thick stroke, only for the glyphs drawn in it (today, x — the CloseButton's); the others stay regular. An app's own glyph stays regular. |
| `color` | `string` | currentColor | The colour of the drawing. Without it, the colour of the text around it. The same prop as the native package. |
| `label` | `string` | — | A name for the screen reader. Without it the icon is decorative and hidden from the accessibility tree, which is right when text beside it says the same thing. With it, the icon is an image with this name. The same prop as the native package. |
