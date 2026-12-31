# Heading

A heading, h1 to h6. The level picks both the element and the size.

## Usage

```tsx
import {Heading} from "@aurea-uds/react";
```

```tsx
import {Heading} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Heading level={2}>This month</Heading>
      <Heading level={3}>By team</Heading>
      <Heading level={4}>Analyst</Heading>
      <Heading level={5}>Notes</Heading>
      <Heading level={6}>Footnote</Heading>
    </>
  );
}
```

## Examples

### The React Native names

type takes the names of the native package: h2 is the same as level 2. Use the one your team already writes; type wins when both are given.

```tsx
import {Heading} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Heading type="h1">Heading, h1</Heading>
      <Heading type="h2">Heading, h2</Heading>
      <Heading type="h3">Heading, h3</Heading>
      <Heading type="h4">Heading, h4</Heading>
      <Heading type="h5">Heading, h5</Heading>
      <Heading type="h6">Heading, h6</Heading>
    </>
  );
}
```

### Weights

The role keeps its size; weight only changes how heavy it reads. extrabold (800) is for a cover title.

```tsx
import {Heading} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Heading level={3} weight="normal">Heading, normal</Heading>
      <Heading level={3} weight="medium">Heading, medium</Heading>
      <Heading level={3} weight="semibold">Heading, semibold</Heading>
      <Heading level={3} weight="bold">Heading, bold</Heading>
      <Heading level={3} weight="extrabold">Heading, extrabold</Heading>
    </>
  );
}
```

### Tones

The text color, with the same names as the native package. Every tone passes 4.5:1 on the page in both themes.

```tsx
import {Heading} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Heading level={3} tone="default">Heading, default</Heading>
      <Heading level={3} tone="muted">Heading, muted</Heading>
      <Heading level={3} tone="subtle">Heading, subtle</Heading>
      <Heading level={3} tone="brand">Heading, brand</Heading>
      <Heading level={3} tone="link">Heading, link</Heading>
      <Heading level={3} tone="info">Heading, info</Heading>
      <Heading level={3} tone="success">Heading, success</Heading>
      <Heading level={3} tone="warning">Heading, warning</Heading>
      <Heading level={3} tone="danger">Heading, danger</Heading>
    </>
  );
}
```

### Alignment

start and end follow the writing direction, so the same value mirrors in a right-to-left page.

```tsx
import {Heading} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Heading level={3} align="start">Heading, start</Heading>
      <Heading level={3} align="center">Heading, center</Heading>
      <Heading level={3} align="end">Heading, end</Heading>
      <Heading level={3} align="justify">Heading, justify — every line but the last reaches both edges of the box, so it takes a second line, and here it has one, to show what justify does</Heading>
    </>
  );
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
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | 1 | The heading level: it renders h1…h6 and takes that role's size (4xl down to base, semibold, tight leading). There is no separate size prop — the level is the design. |
| `type` | `"h1" … "h6"` | — | The level with the React Native name: type="h2" is the same as level={2}. It wins when both are given. |
| `color` | `"default" \| "muted"` | "default" | Two colors only: the text color or the muted one. A closed list protects contrast — both pass AA on every Aurea surface. |
| `tone` | `"default" \| "muted" \| "subtle" \| "primary" \| "link" \| "danger" \| "success" \| "warning" \| "info"` | — | The text color, with the names of the native Text. The native Heading takes color instead (default or muted). link is for a real link only: the text color with the yellow highlighter behind it on the light theme, the yellow underlined on the dark one — both say "tap here". For emphasis that is not a link, use primary: the text color on the light theme, where the yellow is never text, and the yellow on the dark one, with nothing under it. The state colors are the -400 pair. It wins over color when both are given. `brand` is the name of the yellow, as in `Button`; `primary` still works, as an alias. |
| `weight` | `"normal" \| "medium" \| "semibold" \| "bold" \| "extrabold"` | — (the role's own) | Overrides the weight of the role. Headings are semibold and body text is regular by default. "extrabold" (800, --weight-extrabold) is for a cover title; the default title weight is still semibold. |
| `align` | `"start" \| "center" \| "end" \| "justify"` | — (inherited) | Text alignment. start and end follow the writing direction, so the same value mirrors in RTL. |
| `truncate` | `boolean` | false | One line, cut with an ellipsis. Turns the element into a block so the cut has a width to measure against. |
| `children` | `ReactNode` | — | The text. |
| `numeric` | `boolean` | false | Value figures: on the web, the code font (IBM Plex Mono) with tabular figures (font-variant-numeric: tabular-nums) — for values and identifiers that line up in a column (price, year, contract number) or change on screen. Off by default: in running text the narrow "1" is right. Native: the same prop sets fontVariant ["tabular-nums"]; the native font change comes with the native typeface files. |
