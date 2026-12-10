# Gated by plan

Visible so the value is known, disabled so it cannot be flipped — with the reason next to it.

## Usage

```tsx
import {Badge, Switch} from "@aurea-uds/react";
```

```tsx
import {Badge, Switch} from "@aurea-uds/react";

export function Example() {
  return (
    <div className="cluster" style={{justifyContent: "space-between"}}>
      <Switch label="Audit log" disabled />
      <Badge variant="primary">Scale</Badge>
    </div>
  );
}
```
