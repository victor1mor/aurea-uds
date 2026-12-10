# Header with action

Title on the left, the action on the right, on the same baseline. The card owns its own header.

## Usage

```tsx
import {Badge, Button, Card} from "@aurea-uds/react";
```

```tsx
import {Badge, Button, Card} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <div className="cluster" style={{justifyContent:"space-between"}}>
        <strong>API keys <Badge>2</Badge></strong>
        <Button variant="outline">New key</Button>
      </div>
    </Card>
  );
}
```
