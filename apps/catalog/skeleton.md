# Skeleton

Placeholder shown while content loads.

## Usage

```tsx
import {Skeleton} from "@aurea-uds/react";
```

```tsx
import {Skeleton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Skeleton style={{height: "0.875rem", width: "70%"}} />
      <Skeleton style={{height: "0.875rem", width: "90%"}} />
    </>
  );
}
```

## Examples

### Animation

pulse breathes while loading; none stays still — and with reduced motion, pulse stays still too.

```tsx
import {Skeleton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Skeleton style={{height: "0.875rem", width: "70%"}} animation="pulse" />
      <Skeleton style={{height: "0.875rem", width: "70%"}} animation="none" />
    </>
  );
}
```

### Size and corner as props

width, height and radius size the box without writing style. On the web the size is a CSS length (a token, rem or a percentage) and the corner is an Aurea corner — control, the capsule; card. The native package takes numbers. The same prop as the native package.

```tsx
import {Skeleton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Skeleton width="var(--space-12)" height="var(--space-12)" radius="control" />
      <Skeleton width="60%" height="0.875rem" />
      <Skeleton height="var(--space-24)" radius="card" />
    </>
  );
}
```

### The real content takes its place

loading={false} swaps the box for the children, in the same place. The same prop as the native package.

```tsx
import {Skeleton} from "@aurea-uds/react";

export function Example() {
  return (
    <Skeleton loading={loading} width="60%" height="0.875rem">
      <p>Twelve new messages since yesterday.</p>
    </Skeleton>
  );
}
```

### Loading, with the small corner

radius="sm" is the usual corner of a line of text; loading swaps the box for the real content when it arrives. Press Reload.

```tsx
import {useState} from "react";
import {Button, Skeleton, Text} from "@aurea-uds/react";

export function Example() {
  const [loading, setLoading] = useState(false);
  const reload = () => { setLoading(true); setTimeout(() => setLoading(false), 1500); };   // your own request

  return (
    <>
      <Skeleton loading={loading} radius="sm" width="60%">
        <Text weight="semibold">Kate Moore</Text>
      </Skeleton>
      <Skeleton loading={loading} radius="sm" width="90%">
        <Text color="muted">Product designer in Lisbon.</Text>
      </Skeleton>
      <Button size="sm" onPress={reload} disabled={loading}>Reload</Button>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `animation` | `"pulse" \| "none"` | "pulse" | pulse or none. With reduced motion requested by the system, it never pulses. |
| `className` | `string` | — | Where the shape comes from. There is no size prop on purpose: a skeleton stands in for one specific piece of content, and only the page knows how big that is. |
| `style` | `CSSProperties` | — | The usual way to give it width and height for a one-off. Every other div attribute passes through as well. |
| `width` | `string` | — | The width of the box, as a CSS length — a token, rem or a percentage ("60%"). Without it, the available width. The native package takes a number of points. |
| `height` | `string` | — | The height of the box, as a CSS length ("0.875rem", "var(--space-12)"). Without it, one line of text. The native package takes a number of points. |
| `radius` | `"sm" \| "control" \| "card"` | "sm" | The corner of the box: sm (the usual one), control (the capsule) or card. The native package takes a number. |
| `loading` | `boolean` | true | false swaps the box for the real content (children). The box and the content take turns in the same place. The same prop as the native package. |
| `isLoading` | `boolean` | true | Deprecated: use `loading`. Still works, as an alias; with both, `loading` wins. |
