# Cluster

Horizontal wrapping/layout primitive.

## Usage

```tsx
import {Cluster} from "@aurea-uds/react";
```

```tsx
import {Badge, Cluster} from "@aurea-uds/react";

export function Example() {
  return (
    <Cluster>
      <Badge>one</Badge>
      <Badge>two</Badge>
      <Badge>three</Badge>
    </Cluster>
  );
}
```

## Examples

### Gap

The space between the items, from the density scale: tight, normal or loose.

```tsx
import {Badge, Cluster} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Cluster gap="tight">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="normal">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="loose">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
    </>
  );
}
```

### Gap from the spacing scale

gap also takes any step of the spacing scale that already exists, from "05" (2) to "24" (96) — the name of the step is the name of the token.

```tsx
import {Badge, Cluster} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Cluster gap="05">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="1">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="2">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="3">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="4">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="5">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="6">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="7">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="8">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="10">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="12">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="16">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="20">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster gap="24">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
    </>
  );
}
```

### Justify

Where the row sits along the line. between pushes the first and the last item to the ends.

```tsx
import {Badge, Cluster} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Cluster justify="start">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster justify="center">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster justify="end">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
      <Cluster justify="between">
        <Badge>one</Badge>
        <Badge>two</Badge>
        <Badge>three</Badge>
      </Cluster>
    </>
  );
}
```

### Align

How items of different heights line up across the row. baseline lines up the text.

```tsx
import {Badge, Button, Cluster} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Cluster align="start">
        <Button size="lg">Large</Button>
        <Badge>Small</Badge>
      </Cluster>
      <Cluster align="center">
        <Button size="lg">Large</Button>
        <Badge>Small</Badge>
      </Cluster>
      <Cluster align="end">
        <Button size="lg">Large</Button>
        <Badge>Small</Badge>
      </Cluster>
      <Cluster align="baseline">
        <Button size="lg">Large</Button>
        <Badge>Small</Badge>
      </Cluster>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | — | Horizontal flow that wraps: centered on the cross axis, --space-3 between items. It is the row of chips, buttons or tags — the one layout that must never cause sideways scrolling, which is why wrapping is not optional. |
| `gap` | `"tight" \| "normal" \| "loose" \| "05" \| "1" \| "2" \| "3" \| "4" \| "5" \| "6" \| "7" \| "8" \| "10" \| "12" \| "16" \| "20" \| "24"` | "normal" | tight is --space-2, normal is --space-3, loose is --space-6. It also takes any step of the spacing scale, from "05" (--space-05, 2) to "24" (--space-24, 96): the name of the step is the name of the token, so no new measure enters. |
| `align` | `"start" \| "center" \| "end" \| "baseline"` | "center" | The cross axis (vertical). Same names as the native Cluster. |
| `justify` | `"start" \| "center" \| "end" \| "between"` | "start" | The main axis. `between` spreads the free space: a name on the left, a button on the right. |
| `wrap` | `boolean` | true | The row wraps by default. `false` keeps everything on one line. |
| `className` | `string` | — | For justification or width. Every other div attribute passes through. |
