# Text

Text in one of a closed list of roles — a heading level, body text or code — never a loose size.

## Usage

```tsx
import {Text} from "@aurea-uds/react";
```

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Text>Body text</Text>
      <Text type="body-sm" color="muted">Supporting text</Text>
      <Text type="h4">Looks like a heading, reads as text</Text>
      <Text weight="semibold">Semibold</Text>
      <Text weight="extrabold">Extrabold, for a cover title</Text>
      <Text numeric>$ 41,118.00</Text>
    </>
  );
}
```

## Examples

### Working shimmer

shimmer sweeps a band of light across the words while something works, and marks the text busy. Outside the band the letters are the muted text color, so the line stays readable. Keep it to one short line; turn it off when the work ends. It stops with reduced motion.

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return (
    <Text type="h4" shimmer={working}>
      {working ? "Generating summary" : "Summary ready"}
    </Text>
  );
}
```

### Roles

The closed list of roles. A role is a size, a weight and a line height together — there is no size between h3 and h4.

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Text type="h1">Role h1</Text>
      <Text type="h2">Role h2</Text>
      <Text type="h3">Role h3</Text>
      <Text type="h4">Role h4</Text>
      <Text type="h5">Role h5</Text>
      <Text type="h6">Role h6</Text>
      <Text type="body">Role body</Text>
      <Text type="body-sm">Role body-sm</Text>
      <Text type="body-xs">Role body-xs</Text>
      <Text type="code">Role code</Text>
    </>
  );
}
```

### Weights

The role keeps its size; weight only changes how heavy it reads. extrabold (800) is for a cover title.

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Text weight="normal">Weight normal</Text>
      <Text weight="medium">Weight medium</Text>
      <Text weight="semibold">Weight semibold</Text>
      <Text weight="bold">Weight bold</Text>
      <Text weight="extrabold">Weight extrabold</Text>
    </>
  );
}
```

### Tones

The text color, with the same names as the native package. Every tone passes 4.5:1 on the page in both themes.

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Text tone="default">Tone default</Text>
      <Text tone="muted">Tone muted</Text>
      <Text tone="subtle">Tone subtle</Text>
      <Text tone="brand">Tone brand</Text>
      <Text tone="link">Tone link</Text>
      <Text tone="info">Tone info</Text>
      <Text tone="success">Tone success</Text>
      <Text tone="warning">Tone warning</Text>
      <Text tone="danger">Tone danger</Text>
    </>
  );
}
```

### Alignment

auto, the default, follows the container. start and end follow the writing direction, so the same value mirrors in a right-to-left page; left and right are the side of the screen, as on native.

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Text align="auto">Aligned to auto</Text>
      <Text align="start">Aligned to start</Text>
      <Text align="center">Aligned to center</Text>
      <Text align="end">Aligned to end</Text>
      <Text align="justify">Aligned to justify — every line but the last reaches both edges of the box, so it takes a second line, and here it has one, to show what justify does</Text>
      <Text align="left">Aligned to left</Text>
      <Text align="right">Aligned to right</Text>
    </>
  );
}
```

### Fonts

The font family, with the native names: ui is Inter, heading is Sora, code is IBM Plex Mono. It wins over the role's font.

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Text font="ui">Font ui</Text>
      <Text font="heading">Font heading</Text>
      <Text font="code">Font code</Text>
    </>
  );
}
```

### Line height

The line height, with the native names. It wins over the role's line height.

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Text leading="none">Leading none: a longer line of text that wraps onto a second line when the box is narrow</Text>
      <Text leading="tight">Leading tight: a longer line of text that wraps onto a second line when the box is narrow</Text>
      <Text leading="normal">Leading normal: a longer line of text that wraps onto a second line when the box is narrow</Text>
      <Text leading="relaxed">Leading relaxed: a longer line of text that wraps onto a second line when the box is narrow</Text>
    </>
  );
}
```

### Letter spacing

The letter spacing, with the native names. It wins over the role's letter spacing.

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Text tracking="tight">Tracking tight</Text>
      <Text tracking="normal">Tracking normal</Text>
      <Text tracking="wide">Tracking wide</Text>
      <Text tracking="wider">Tracking wider</Text>
      <Text tracking="widest">Tracking widest</Text>
    </>
  );
}
```

### Italic

italic exists only in the body font (Inter); on headings and code it changes nothing, and the browser does not slant the letters on its own.

```tsx
import {Text} from "@aurea-uds/react";

export function Example() {
  return <Text italic>An aside, in italic</Text>;
}
```

### Cut with an ellipsis

truncate keeps the text on one line and cuts it with an ellipsis when the column is too narrow. Turn the narrow column on and off.

```tsx
import {useState} from "react";
import {Card, Heading, Paragraph, Switch, Text} from "@aurea-uds/react";

export function Example() {
  const [narrow, setNarrow] = useState(true);

  return (
    <>
      <Switch label="Narrow column" checked={narrow} onCheckedChange={setNarrow} />
      <Card style={{width: narrow ? "14rem" : "100%"}}>
        <Heading level={3} truncate>Quarterly report for the finance team</Heading>
        <Paragraph truncate>Sent by Writer on Monday, with the figures of every store.</Paragraph>
        <Text truncate color="muted" title={fileName}>{fileName}</Text>
      </Card>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `type` | `"body" \| "body-sm" \| "body-xs" \| "code" \| "h1" … "h6"` | "body" | The role. The list is closed on purpose: pick "h2" or "body-sm", never a pixel size. Only the look changes — the element stays a span, so a visual h2 is not a heading for a screen reader (use Heading for that). |
| `color` | `"default" \| "muted"` | "default" | Two colors only: the text color or the muted one. A closed list protects contrast — both pass AA on every Aurea surface. |
| `tone` | `"default" \| "muted" \| "subtle" \| "primary" \| "link" \| "danger" \| "success" \| "warning" \| "info"` | — | The text color with the native package's name — the same names on web and native. link is for a real link only: the text color with the yellow highlighter behind it on the light theme, the yellow underlined on the dark one — both say "tap here". For emphasis that is not a link, use primary: the text color on the light theme, where the yellow is never text, and the yellow on the dark one, with nothing under it. The state colors are the -400 pair. It wins over color when both are given. `brand` is the name of the yellow, as in `Button`; `primary` still works, as an alias. |
| `weight` | `"normal" \| "medium" \| "semibold" \| "bold" \| "extrabold" \| 400 \| 500 \| 600 \| 700 \| 800` | — (the role's own) | Overrides the weight of the role. Headings are semibold and body text is regular by default. "extrabold" (800, --weight-extrabold) is for a cover title; the default title weight is still semibold. The numbers are the React Native ones: 400 normal, 500 medium, 600 semibold, 700 bold, 800 extrabold. |
| `align` | `"auto" \| "start" \| "center" \| "end" \| "justify" \| "left" \| "right"` | "auto" | Text alignment. auto (the default) adds nothing and the text follows its container. start and end follow the writing direction, so the same value mirrors in RTL; left and right are the side of the screen, as on native. |
| `font` | `"ui" \| "heading" \| "code"` | — (the role's own) | The font family, with the native name: ui is Inter, heading is Sora, code is IBM Plex Mono. It wins over the role's font. |
| `leading` | `"none" \| "tight" \| "normal" \| "relaxed"` | — (the role's own) | The line height, with the native names and values. It wins over the role's line height. |
| `italic` | `boolean` | false | Italic. It exists only in the body font (Inter); on headings and code it changes nothing, and the browser does not slant the letters on its own. |
| `tracking` | `"tight" \| "normal" \| "wide" \| "wider" \| "widest"` | — (the role's own) | The letter spacing, with the native names and values. It wins over the role's letter spacing. |
| `truncate` | `boolean` | false | One line, cut with an ellipsis. Turns the element into a block so the cut has a width to measure against. |
| `children` | `ReactNode` | — | The text. |
| `numeric` | `boolean` | false | Value figures: on the web, the code font (IBM Plex Mono) with tabular figures (font-variant-numeric: tabular-nums) — for values and identifiers that line up in a column (price, year, contract number) or change on screen. Off by default: in running text the narrow "1" is right. Native: the same prop sets fontVariant ["tabular-nums"]; the native font change comes with the native typeface files. |
| `shimmer` | `boolean` | false | The working shimmer: a band of light sweeps across the words while something is working ("Generating summary"), and the text is marked busy (`aria-busy`). For one short line. It stops with reduced motion and in forced colors. Outside the band the letters are the muted text color (`--muted-foreground`), which keeps 4.5:1. On native, the same text is drawn twice: in the muted text color underneath and full inside the moving band. |
