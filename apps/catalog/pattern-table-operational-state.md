# Operational state

A Status per row instead of a coloured cell: the condition is spelled out, not encoded in a fill.

## Usage

```tsx
import {Status, Table} from "@aurea-uds/react";
```

```tsx
import {Status} from "@aurea-uds/react";

export function Example() {
  return <td><Status variant="online">online</Status></td>;
}
```
