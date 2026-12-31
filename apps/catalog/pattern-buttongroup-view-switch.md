# View switch

One-of-many is not this component: SegmentedControl carries one value and one tab stop.

## Usage

```tsx
import {SegmentedControl} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  const [view, setView] = useState("board");

  return (
    <SegmentedControl label="View" value={view} onValueChange={setView}
      items={[{value: "list", label: "List"}, {value: "board", label: "Board"}]} />
  );
}
```
