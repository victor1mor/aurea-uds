# Card header action

One glyph in the corner of a surface: the title keeps the space, the action keeps the reach.

## Usage

```tsx
import {Badge, Card, IconButton} from "@aurea-uds/react";
```

```tsx
import {Badge, Card, IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <div className="cluster" style={{justifyContent: "space-between"}}>
        <strong>Webhooks <Badge>3</Badge></strong>
        <IconButton icon="plus" label="New webhook" />
      </div>
    </Card>
  );
}
```
