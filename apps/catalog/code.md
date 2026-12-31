# Code

A short piece of code inside a sentence. For a block of code use CodeBlock.

## Usage

```tsx
import {Code} from "@aurea-uds/react";
```

```tsx
import {Code, Paragraph} from "@aurea-uds/react";

export function Example() {
  return <Paragraph>Run <Code>pnpm build</Code> before you publish.</Paragraph>;
}
```

## Examples

### Weights

The role keeps its size; weight only changes how heavy it reads. extrabold (800) is for a cover title.

```tsx
import {Code} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Code weight="normal">weight-normal</Code>
      <Code weight="medium">weight-medium</Code>
      <Code weight="semibold">weight-semibold</Code>
      <Code weight="bold">weight-bold</Code>
      <Code weight="extrabold">weight-extrabold</Code>
    </>
  );
}
```

### Tones

The text color, with the same names as the native package. Every tone passes 4.5:1 on the page in both themes.

```tsx
import {Code} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Code tone="default">tone-default</Code>
      <Code tone="muted">tone-muted</Code>
      <Code tone="subtle">tone-subtle</Code>
      <Code tone="brand">tone-brand</Code>
      <Code tone="link">tone-link</Code>
      <Code tone="info">tone-info</Code>
      <Code tone="success">tone-success</Code>
      <Code tone="warning">tone-warning</Code>
      <Code tone="danger">tone-danger</Code>
    </>
  );
}
```

### Alignment

start and end follow the writing direction, so the same value mirrors in a right-to-left page.

```tsx
import {Code} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Code align="start">align-start</Code>
      <Code align="center">align-center</Code>
      <Code align="end">align-end</Code>
      <Code align="justify">align-justify — every line but the last reaches both edges of the box, so it takes a second line, and here it has one, to show what justify does</Code>
    </>
  );
}
```

### Numbers and long values

numeric marks a figure, as on Text. Code is already set in IBM Plex Mono, whose digits share one width, so it looks the same; the prop is there so the four text pieces take the same props. truncate cuts a long value with an ellipsis instead of breaking the line.

```tsx
import {Code, Paragraph, Stack} from "@aurea-uds/react";

export function Example() {
  return (
    <Stack gap="tight">
      <Paragraph>Bundle size: <Code numeric>118.5 KB</Code></Paragraph>
      <div style={{maxInlineSize: 240}}>
        <Code truncate>sha256-9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08</Code>
      </div>
    </Stack>
  );
}
```

### Figures that line up, switched live

numeric gives every digit the same width, so values in a column line up; numeric={false}, the default, lets each digit take its own width. Turn it off and watch the column move.

```tsx
import {useState} from "react";
import {Code, Switch} from "@aurea-uds/react";

export function Example() {
  const [aligned, setAligned] = useState(true);

  return (
    <>
      <Code numeric={aligned}>#1041 · 1,118.00</Code>
      <Code numeric={aligned}>#1042 · 74.50</Code>
      <Code numeric={aligned}>#1043 · 9,001.11</Code>
      <Switch label="Same-width figures" checked={aligned} onCheckedChange={setAligned} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `color` | `"default" \| "muted"` | "default" | Two colors only: the text color or the muted one. A closed list protects contrast — both pass AA on every Aurea surface. |
| `tone` | `"default" \| "muted" \| "subtle" \| "primary" \| "link" \| "danger" \| "success" \| "warning" \| "info"` | — | The text color, with the names of the native Text. The native Code takes color instead (default or muted). link is for a real link only: the text color with the yellow highlighter behind it on the light theme, the yellow underlined on the dark one — both say "tap here". For emphasis that is not a link, use primary: the text color on the light theme, where the yellow is never text, and the yellow on the dark one, with nothing under it. The state colors are the -400 pair. It wins over color when both are given. `brand` is the name of the yellow, as in `Button`; `primary` still works, as an alias. |
| `weight` | `"normal" \| "medium" \| "semibold" \| "bold" \| "extrabold"` | — (the role's own) | Overrides the weight of the role. Headings are semibold and body text is regular by default. "extrabold" (800, --weight-extrabold) is for a cover title; the default title weight is still semibold. |
| `align` | `"start" \| "center" \| "end" \| "justify"` | — (inherited) | Text alignment. start and end follow the writing direction, so the same value mirrors in RTL. |
| `truncate` | `boolean` | false | One line, cut with an ellipsis. Turns the element into a block so the cut has a width to measure against. |
| `children` | `ReactNode` | — | The text. |
| `numeric` | `boolean` | false | Value figures: on the web, the code font (IBM Plex Mono) with tabular figures (font-variant-numeric: tabular-nums) — for values and identifiers that line up in a column (price, year, contract number) or change on screen. Off by default: in running text the narrow "1" is right. Native: the same prop sets fontVariant ["tabular-nums"]; the native font change comes with the native typeface files. |
