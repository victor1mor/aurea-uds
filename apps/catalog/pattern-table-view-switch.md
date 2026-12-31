# View switch

Table or cards for the same data — SegmentedControl switches the view, never the meaning.

## Usage

```tsx
import {Card, SegmentedControl, Table} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Card, SegmentedControl, Table} from "@aurea-uds/react";

export function Example() {
  const [view, setView] = useState("table");

  return (
    <>
      <SegmentedControl label="View" value={view} onValueChange={setView}
        items={[{value: "table", label: "Table"}, {value: "cards", label: "Cards"}]} />
      {view === "table" ? (
        <Table caption="Members">…</Table>
      ) : (
        members.map((m) => <Card key={m.name}><strong>{m.name}</strong><p>{m.plan}</p></Card>)
      )}
    </>
  );
}
```
