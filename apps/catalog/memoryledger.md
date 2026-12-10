# MemoryLedger

What the agent stored, recalled or forgot — and where it came from.

## Usage

```tsx
import {MemoryLedger} from "@aurea-uds/react";
```

```tsx
import {MemoryLedger} from "@aurea-uds/react";

export function Example() {
  return (
    <MemoryLedger records={[
      {id: "1", content: "Prefers metric units", scope: "semantic",
       operation: "added", time: "10:02", source: "conversation"},
      {id: "2", content: "Old shipping address", scope: "episodic",
       operation: "forgotten", time: "10:41"},
    ]} />
  );
}
```

## Examples

### From the field where it was written

enterFrom is the element a new memory comes from. The new row glides from there to its place while its slot opens.

```tsx
import {useRef} from "react";
import {Field, Input, MemoryLedger} from "@aurea-uds/react";

export function Example() {
  const field = useRef<HTMLInputElement>(null);

  return (
    <>
      <Field label="New memory"><Input ref={field} /></Field>
      <MemoryLedger records={records} enterFrom={field} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `records` | `MemoryRecord[]` | — | One entry per posting, not per memory. A ledger is append-only: "forgotten" does not drop the row, it records the forgetting — and that row is exactly what you go looking for when an agent stops knowing something. |
| `enterFrom` | `RefObject<HTMLElement \| null>` | — | The element a new memory comes from (the field where it was written). The new row glides from there to its place while its slot opens. |
| `label` | `string` | "Memory ledger" | Accessible name of the list. |
| `className` | `string` | — | On the list. |
