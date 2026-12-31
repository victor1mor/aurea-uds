# Grid

Two-dimensional layout primitive.

## Usage

```tsx
import {Grid} from "@aurea-uds/react";
```

```tsx
import {Card, Grid} from "@aurea-uds/react";

export function Example() {
  return (
    <Grid>
      <Card>One</Card>
      <Card>Two</Card>
      <Card>Three</Card>
    </Grid>
  );
}
```

## Examples

### Gap

The space between the cells, from the density scale: tight, normal or loose.

```tsx
import {Card, Grid} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Grid gap="tight">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid gap="normal">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid gap="loose">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
    </>
  );
}
```

### Gap from the spacing scale

gap also takes any step of the spacing scale that already exists, from "05" (2) to "24" (96) — the name of the step is the name of the token.

```tsx
import {Card, Grid} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Grid columns={3} gap="05">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="1">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="2">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="3">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="4">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="5">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="6">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="7">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="8">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="10">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="12">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="16">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="20">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
      <Grid columns={3} gap="24">
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </Grid>
    </>
  );
}
```

### The native name: minColumnWidth

minColumnWidth is the native package's name for min, and the same grid comes out: by name, as a CSS length, or as a number of pixels. min keeps working; with both, minColumnWidth wins.

```tsx
import {Grid} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Grid minColumnWidth="sm">…</Grid>
      <Grid minColumnWidth={160}>…</Grid>
      <Grid minColumnWidth="lg">…</Grid>
    </>
  );
}
```

### Cards that never get narrower than 20rem

min="lg" makes every column at least 20rem: four products sit in a row on a wide screen and stack on a phone, without a breakpoint. Add a few to the cart; widen and narrow the window.

```tsx
import {useState} from "react";
import {Button, Card, Grid, Text} from "@aurea-uds/react";

export function Example() {
  const [cart, setCart] = useState(0);

  return (
    <>
      <Grid minColumnWidth="lg">
        {products.map((p) => (
          <Card key={p.name}>
            <Text weight="semibold">{p.name}</Text>
            <Text color="muted">${p.price}</Text>
            <Button size="sm" variant="tertiary" onPress={() => setCart(cart + 1)}>Add to cart</Button>
          </Card>
        ))}
      </Grid>
      <Text>Cart: {cart} items.</Text>
    </>
  );
}
```

### The twelve columns

With columns={12}, each Grid.Item takes span columns of the twelve. Choose a layout for the main area and the side panel; below, every split of the twelve.

```tsx
import {useState} from "react";
import {Grid, type GridSpan, SegmentedControl} from "@aurea-uds/react";

export function Example() {
  const [split, setSplit] = useState<GridSpan>("8");

  return (
    <>
      <SegmentedControl label="Layout" value={split} onValueChange={(v) => setSplit(v as GridSpan)} items={layouts} />
      <Grid columns={12}>
        <Grid.Item span={split}>Main</Grid.Item>
        <Grid.Item span={String(12 - Number(split)) as GridSpan}>Side</Grid.Item>
      </Grid>
      
      <Grid columns={12}>
        <Grid.Item span="7">7</Grid.Item>
        <Grid.Item span="5">5</Grid.Item>
        <Grid.Item span="8">8</Grid.Item>
        <Grid.Item span="4">4</Grid.Item>
        <Grid.Item span="9">9</Grid.Item>
        <Grid.Item span="3">3</Grid.Item>
        <Grid.Item span="10">10</Grid.Item>
        <Grid.Item span="2">2</Grid.Item>
        <Grid.Item span="11">11</Grid.Item>
        <Grid.Item span="1">1</Grid.Item>
        <Grid.Item span="6">6</Grid.Item>
        <Grid.Item span="6">6</Grid.Item>
      </Grid>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | — | Responsive columns with no breakpoints: each one is at least --grid-min wide (15rem by default) and they fill the row, with --space-4 between them. |
| `gap` | `"tight" \| "normal" \| "loose" \| "05" \| "1" \| "2" \| "3" \| "4" \| "5" \| "6" \| "7" \| "8" \| "10" \| "12" \| "16" \| "20" \| "24"` | "normal" | tight is --space-2, normal is --space-4, loose is --space-6. It also takes any step of the spacing scale, from "05" (--space-05, 2) to "24" (--space-24, 96): the name of the step is the name of the token, so no new measure enters. |
| `min` | `"xs" \| "sm" \| "md" \| "lg" \| string` | "md" | The minimum column width. By name: xs 8rem, sm 12rem, md 15rem (the default) or lg 20rem — each a number the system already uses (the Gallery tile, the health matrix cell, the Grid default, the xs dialog). Or as a CSS length ("10rem", "155px"), the --grid-min the CSS reads. |
| `columns` | `number` | — | A fixed number of equal columns. With it, `min` stops applying. With 12, Grid.Item's `span` gives the 7-of-12 layout of a website page. |
| `Grid.Item span` | `Responsive<"1" \| … \| "12">` | — | Grid.Item is a grid child that knows how many columns it takes. Responsive and mobile-first: span={{base: "12", viewport: {md: "7"}}} takes the whole row on a narrow screen and 7 of 12 from md up. By container too ({base, container: {sm: …}}). Without span, one column, like any grid child. |
| `className` | `string` | — | Where you set --grid-min for a denser or a wider grid. That variable is the adjustment knob, the same idea as --qr-size on QRCode: a column count as a prop would freeze a number that the container is the one who knows. |
| `minColumnWidth` | `"xs" \| "sm" \| "md" \| "lg" \| number \| string` | "md" | The narrowest a column may be: by name, as a CSS length, or as a number of pixels. It is the native package's name for min, which keeps working; with both, this one wins. |
