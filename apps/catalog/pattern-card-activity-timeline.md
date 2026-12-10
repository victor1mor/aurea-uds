# Activity timeline

What happened, in order, with the time on the side. History, not a feed of live events.

## Usage

```tsx
import {Card, Timeline} from "@aurea-uds/react";
```

```tsx
import {Card, Timeline} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <Timeline items={[{title:"Created",time:"09:00"},{title:"Shipped",time:"14:20"}]} />
    </Card>
  );
}
```
