# ToolbarButton

ToolbarButton is the Button that belongs to a Toolbar. Same API, same skin — what changes is that it joins the roving tabindex of the bar instead of owning a tab stop of its own. Outside a Toolbar it has nothing to roam, so use Button there.

## Usage

```tsx
import {Toolbar, ToolbarButton} from "@aurea-uds/react";
```

```tsx
import {Toolbar, ToolbarButton} from "@aurea-uds/react";

export function Example() {
  return (
    <Toolbar label="Style">
      <ToolbarButton pressed>Bold</ToolbarButton>
      <ToolbarButton>Italic</ToolbarButton>
      <ToolbarButton>Underline</ToolbarButton>
    </Toolbar>
  );
}
```

- Accepts every Button prop: variant, size, icons, loading, pressed, disabled.

- Ghost by default — inside a toolbar the surface already frames the action.

- Reachable by arrow keys, not by Tab: the bar owns the single tab stop.

- pressed makes it a toggle (bold, italic) with aria-pressed, the same state as Button.

- Disabled buttons stay in the arrow order so the row does not renumber under the user.

## Examples

### With icons

Glyph plus word: in a dense bar the icon speeds the scan and the label keeps the meaning.

```tsx
import {ToolbarButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ToolbarButton leadingIcon="arrow-counter-clockwise">Undo</ToolbarButton>
      <ToolbarButton leadingIcon="arrow-clockwise">Redo</ToolbarButton>
    </>
  );
}
```

### A destructive action in the bar

Even here the tone carries weight: ghost destructive reads as available, not as the main move.

```tsx
import {ToolbarButton, ToolbarSeparator} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ToolbarButton>Duplicate</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton variant="danger-ghost" leadingIcon="trash">Delete</ToolbarButton>
    </>
  );
}
```

### Appearances

ghost is the default inside a toolbar, where the bar already frames the action.

```tsx
import {Toolbar, ToolbarButton} from "@aurea-uds/react";

export function Example() {
  return (
    <Toolbar label="Appearances">
      <ToolbarButton appearance="solid">solid</ToolbarButton>
      <ToolbarButton appearance="soft">soft</ToolbarButton>
      <ToolbarButton appearance="outline">outline</ToolbarButton>
      <ToolbarButton appearance="ghost">ghost</ToolbarButton>
      <ToolbarButton appearance="link">link</ToolbarButton>
      <ToolbarButton appearance="nav">nav</ToolbarButton>
    </Toolbar>
  );
}
```

### Tones

What the colour means, with the solid appearance.

```tsx
import {Toolbar, ToolbarButton} from "@aurea-uds/react";

export function Example() {
  return (
    <Toolbar label="Tones">
      <ToolbarButton tone="neutral" appearance="solid">neutral</ToolbarButton>
      <ToolbarButton tone="brand" appearance="solid">brand</ToolbarButton>
      <ToolbarButton tone="info" appearance="solid">info</ToolbarButton>
      <ToolbarButton tone="success" appearance="solid">success</ToolbarButton>
      <ToolbarButton tone="warning" appearance="solid">warning</ToolbarButton>
      <ToolbarButton tone="danger" appearance="solid">danger</ToolbarButton>
    </Toolbar>
  );
}
```

### Every shortcut

The same variant shortcuts as Button.

```tsx
import {Toolbar, ToolbarButton} from "@aurea-uds/react";

export function Example() {
  return (
    <Toolbar label="Every shortcut">
      <ToolbarButton variant="primary">primary</ToolbarButton>
      <ToolbarButton variant="secondary">secondary</ToolbarButton>
      <ToolbarButton variant="tertiary">tertiary</ToolbarButton>
      <ToolbarButton variant="outline">outline</ToolbarButton>
      <ToolbarButton variant="ghost">ghost</ToolbarButton>
      <ToolbarButton variant="link">link</ToolbarButton>
      <ToolbarButton variant="nav">nav</ToolbarButton>
      <ToolbarButton variant="primary-outline">primary-outline</ToolbarButton>
      <ToolbarButton variant="primary-ghost">primary-ghost</ToolbarButton>
      <ToolbarButton variant="link-primary">link-primary</ToolbarButton>
      <ToolbarButton variant="danger">danger</ToolbarButton>
      <ToolbarButton variant="danger-soft">danger-soft</ToolbarButton>
      <ToolbarButton variant="danger-outline">danger-outline</ToolbarButton>
      <ToolbarButton variant="danger-ghost">danger-ghost</ToolbarButton>
      <ToolbarButton variant="link-danger">link-danger</ToolbarButton>
    </Toolbar>
  );
}
```

### Every size

The size step shared with Button.

```tsx
import {Toolbar, ToolbarButton} from "@aurea-uds/react";

export function Example() {
  return (
    <Toolbar label="Every size">
      <ToolbarButton size="xs">xs</ToolbarButton>
      <ToolbarButton size="sm">sm</ToolbarButton>
      <ToolbarButton size="md">md</ToolbarButton>
      <ToolbarButton size="lg">lg</ToolbarButton>
      <ToolbarButton size="xl">xl</ToolbarButton>
    </Toolbar>
  );
}
```

### The colour of the on state

pressedStyle (ADR-0084), when the button is pressed: brand — the default — neutral or contrast.

```tsx
import {ToolbarButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ToolbarButton pressed pressedStyle="brand">Bold</ToolbarButton>
      <ToolbarButton pressed pressedStyle="neutral">Bold</ToolbarButton>
      <ToolbarButton pressed pressedStyle="contrast">Bold</ToolbarButton>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `ButtonVariant \| danger-soft` | ghost | Ghost by default: inside a toolbar the surface already frames the action. `secondary` is the neutral fill with the emphasis label (the brand colour in the dark theme, the text colour in the light one); `tertiary` the neutral fill with the plain label. |
| `appearance` | `solid \| outline \| ghost \| link \| nav \| soft` | ghost | Inherited from Button. How much weight the box carries; the default here is ghost. |
| `tone` | `neutral \| brand \| danger \| success \| warning \| info` | neutral | Inherited from Button. What the colour means; every combination exists. |
| `pressed` | `boolean` | — | Toggle inside the toolbar (bold, italic), announced as aria-pressed, not a variant. Button and IconButton have no pressed; a button that stays on outside a toolbar is a Toggle. |
| `onPress` | `(e: MouseEvent) => void` | — | Inherited from Button. The press — the same name on the web and on native; onClick still works, as an alias, and with both, both run, onPress first. |
| `leadingIcon` | `AureaIcon` | — | Same icon API as Button; every Button prop is accepted. |
| `disabled` | `boolean` | false | Stays in the roving order but is not activatable, so the set does not shift. |
| `size` | `Responsive<ComponentSize>` | md | The system's size step, shared with Button. Responsive. |
| `href` | `string` | — | Renders an <a> instead of a <button>: a toolbar item that NAVIGATES has to be a link, or middle-click and open-in-new-tab stop working. |
| `loading` | `boolean` | false | Shows the spinner and sets aria-busy. |
| `trailingIcon` | `AureaIcon` | — | A glyph after the label. |
| `kbd` | `string \| string[]` | — | Shows the shortcut and announces it with aria-keyshortcuts. A list (["Ctrl", "K"]) shows one key cap per key and announces the combination (Control+K). |
| `fullWidth` | `boolean` | false | Fills the width of the container. |
| `grow` | `boolean` | false | In a row (Cluster), takes an equal share with the other buttons that also grow. `fullWidth` asks for the whole line instead. |
| `target` | `HTMLAttributeAnchorTarget` | — | Link attribute, only with `href`. |
| `rel` | `string` | — | Link attribute, only with `href`. |
| `download` | `boolean \| string` | — | Link attribute, only with `href`. |
| `render` | `ReactElement` | — | Inherited from Button: the element that renders the button — the router's link, for example — receiving the Aurea skin and the content. |
| `quiet` | `boolean` | false | Less weight: muted text one step smaller — the Button's quiet. |
| `pressedStyle` | `"brand" \| "neutral" \| "contrast"` | "brand" | The colour of the ON state: brand — the yellow of the primary button, the default — neutral (grey) or contrast (graphite, inverted). Written as data-pressed-style; the same attribute on a container, or on <html>, sets it for every pressed button inside, and a button's own value wins. With the system's "increase contrast", neutral gets a 3:1 outline. |
| `glow` | `boolean` | — | A finish the app chooses: under the primary button, a soft glow in its own colour at 40%. Focus is still the ring. Writes data-glow; the same attribute on a container (or <html>) covers the buttons inside, and glow={false} takes one out. On any other button it draws nothing. Web only: ToolbarButton is planned on native. |
| `ring` | `boolean` | — | A finish the app chooses: around a soft-filled button (soft and outline appearances), its tone at 30%, inside the edge. It is a line — the named exception to "no line", only when chosen. Writes data-ring, with the same container rule as glow. On native, the outline appearance (the tone at 16%). On any other button it draws nothing. |
| `loadingText` | `string \| false` | none | From Button: the label while busy, or false to fold the button into a circle with only the spinner; the screen reader still hears its name. |
| `keepWidth` | `boolean` | false | From Button: when the label changes, the width never shrinks (the widest it has been stays as its minimum). |
