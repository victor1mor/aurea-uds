# Time range

Day, week, month over the same chart — the label names the set, the buttons the spans.

## Usage

```tsx
import {Button, ButtonGroup} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, ButtonGroup} from "@aurea-uds/react";

export function Example() {
  const [range, setRange] = useState("Day");

  return (
    <ButtonGroup label="Range" variant="tertiary">
      {["Day", "Week", "Month"].map((p) => (
        <Button key={p} variant={range === p ? "primary" : "tertiary"} aria-pressed={range === p} onPress={() => setRange(p)}>
          {p}
        </Button>
      ))}
    </ButtonGroup>
  );
}
```
