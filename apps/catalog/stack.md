# Stack

Vertical spacing/layout primitive.

## Usage

```tsx
import {Stack} from "@aurea-uds/react";
```

```tsx
import {Card, Stack} from "@aurea-uds/react";

export function Example() {
  return (
    <Stack>
      <Card>First</Card>
      <Card>Second</Card>
    </Stack>
  );
}
```

## Examples

### Gap

The space between the items, from the density scale: tight, normal or loose.

```tsx
import {Card, Stack} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Stack gap="tight">
        <Card>First</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="normal">
        <Card>First</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="loose">
        <Card>First</Card>
        <Card>Second</Card>
      </Stack>
    </>
  );
}
```

### Align

Where each item sits across the column. stretch, the default, makes every item as wide as the stack.

```tsx
import {Button, Stack} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Stack align="start">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
      </Stack>
      <Stack align="center">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
      </Stack>
      <Stack align="end">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
      </Stack>
      <Stack align="stretch">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
      </Stack>
    </>
  );
}
```

### Justify

Where the column puts the height left over: start keeps the items at the top (the default), center and end move them, between spreads them — the title at the top, the button at the bottom. It only shows when the stack is taller than its content.

```tsx
import {Button, Card, Stack} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Card variant="inset">
        <Stack justify="start" style={{blockSize: "12rem"}}>
          <strong>Invite people</strong>
          <Button>Send</Button>
        </Stack>
      </Card>
      <Card variant="inset">
        <Stack justify="center" style={{blockSize: "12rem"}}>
          <strong>Invite people</strong>
          <Button>Send</Button>
        </Stack>
      </Card>
      <Card variant="inset">
        <Stack justify="end" style={{blockSize: "12rem"}}>
          <strong>Invite people</strong>
          <Button>Send</Button>
        </Stack>
      </Card>
      <Card variant="inset">
        <Stack justify="between" style={{blockSize: "12rem"}}>
          <strong>Invite people</strong>
          <Button>Send</Button>
        </Stack>
      </Card>
    </>
  );
}
```

### Gap from the spacing scale

Besides tight, normal and loose, gap takes any step of the spacing scale that already exists — "05" is --space-05 (2), "1" is --space-1 (4), up to "24" (96). No new measure: the name of the step is the name of the token. The same on Cluster and Grid.

```tsx
import {Card, Stack} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Stack gap="05">
        <Card>gap 05</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="1">
        <Card>gap 1</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="2">
        <Card>gap 2</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="3">
        <Card>gap 3</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="4">
        <Card>gap 4</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="5">
        <Card>gap 5</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="6">
        <Card>gap 6</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="7">
        <Card>gap 7</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="8">
        <Card>gap 8</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="10">
        <Card>gap 10</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="12">
        <Card>gap 12</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="16">
        <Card>gap 16</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="20">
        <Card>gap 20</Card>
        <Card>Second</Card>
      </Stack>
      <Stack gap="24">
        <Card>gap 24</Card>
        <Card>Second</Card>
      </Stack>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | — | Vertical flow: a column with --space-4 between items. gap changes the space, by name or by a step of the spacing scale. |
| `gap` | `"tight" \| "normal" \| "loose" \| "05" \| "1" \| "2" \| "3" \| "4" \| "5" \| "6" \| "7" \| "8" \| "10" \| "12" \| "16" \| "20" \| "24"` | "normal" | tight is --space-2, normal is --space-4, loose is --space-6. It also takes any step of the spacing scale, from "05" (--space-05, 2) to "24" (--space-24, 96): the name of the step is the name of the token, so no new measure enters. |
| `align` | `"start" \| "center" \| "end" \| "stretch"` | "stretch" | The cross axis. The default stretches children to the column width, as always; `start` keeps each child at its own width. |
| `justify` | `"start" \| "center" \| "end" \| "between"` | "start" | The main axis: where the column puts the height left over — at the top (start), in the middle, at the bottom, or between the items. It only shows when the stack is taller than its content. The same names as Cluster's justify. |
| `className` | `string` | — | For alignment or width that this one job needs. Every other div attribute passes through. |
