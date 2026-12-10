# ThemeToggle

The light/dark switch, with colour in the glyph: a dark moon in the light theme, the brand yellow sun in the dark one.

## Usage

```tsx
import {ThemeToggle} from "@aurea-uds/react";
```

```tsx
import {ThemeToggle} from "@aurea-uds/react";

export function Example() {
  return <ThemeToggle />;
}
```

## Examples

### Three positions — light, dark and the system

mode="light-dark-system" is the switch at the top of this site: three choices in one capsule, and "System" follows the computer. It is a radio group named "Theme": Tab enters on the chosen one, the arrows move and choose.

```tsx
import {ThemeToggle} from "@aurea-uds/react";

export function Example() {
  return <ThemeToggle mode="light-dark-system" />;
}
```

### How the new theme arrives

transition="reveal" (the default) grows the new theme from the button in a circle across the page; "eclipse" crosses it from left to right; "none" switches at once. The sun and the moon swap with a turn. It uses the browser's view transition; without it, or with reduced motion, the switch is immediate.

```tsx
import {ThemeToggle} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ThemeToggle transition="reveal" />
      <ThemeToggle transition="eclipse" />
      <ThemeToggle transition="none" />
    </>
  );
}
```

### Sizes

The control sizes, from xs to xl; on a touch screen every size floors at 44.

```tsx
import {ThemeToggle} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ThemeToggle size="xs" />
      <ThemeToggle size="sm" />
      <ThemeToggle size="md" />
      <ThemeToggle size="lg" />
      <ThemeToggle size="xl" />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `mode` | `"light-dark" \| "light-dark-system"` | "light-dark" | light-dark is the button that flips the theme. light-dark-system is the reference's three-way switch — light, dark and system (follow the computer, and change with it): a radio group of three icon options, the chosen one filled. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | "md" | The IconButton size. The button is round, like every icon-only button. |
| `disabled` | `boolean` | false | Blocks the switch. |
| `className` | `string` | — | Added to the button. |
| `grow` | `boolean` | false | Inherited from Button: the button takes the free space of its row. |
| `transition` | `reveal \| eclipse \| none` | reveal | Web only. How the new theme arrives: `reveal` grows from the button in a circle across the page; `eclipse` crosses the page from left to right; `none` switches at once. Uses the browser's view transition; without it, or with reduced motion, the switch is immediate. Only the toggle button (mode `light-dark`). On both platforms the sun and moon swap with a turn on the firm spring. |
| `keepWidth` | `boolean` | false | From Button: when the label changes, the width never shrinks (the widest it has been stays as its minimum). |
