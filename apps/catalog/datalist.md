# DataList

Key/value or item list for structured data.

## Usage

```tsx
import {DataList} from "@aurea-uds/react";
```

```tsx
import {DataList} from "@aurea-uds/react";

export function Example() {
  return (
    <DataList items={[
      {term: "Plan", value: "Pro"},
      {term: "Seats", value: "12"},
    ]} />
  );
}
```

## Examples

### Layout

auto (the default) puts the term beside the value and stacks them on a narrow screen, below 40em. stacked always puts the term above the value; inline always keeps them side by side — for short pairs that fit even on a phone. The same names as on the native DataList.

```tsx
import {DataList} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <DataList items={[{term: "Plan", value: "Pro"}, {term: "Seats", value: "12"}]} layout="auto" />
      <DataList items={[{term: "Plan", value: "Pro"}, {term: "Seats", value: "12"}]} layout="stacked" />
      <DataList items={[{term: "Plan", value: "Pro"}, {term: "Seats", value: "12"}]} layout="inline" />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Array<{term: ReactNode; value: ReactNode}>` | — | Term and value pairs, rendered as a real <dl>. The pairing is in the markup, so it survives with the stylesheet off and reads correctly to a screen reader. |
| `layout` | `"auto" \| "stacked" \| "inline"` | "auto" | auto puts the term beside the value and stacks them below 40em (as always); stacked always puts the term above the value; inline always keeps them side by side. The same names as the native DataList. |
