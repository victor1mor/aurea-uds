# A color stroke on top

A stroke on the top edge in the tone's fill color, the same in both themes. It is decoration: the title already says the subject.

## Usage

```tsx
import {Card} from "@aurea-uds/react";
```

```tsx
import {Card} from "@aurea-uds/react";

export function Example() {
  return (
    <Card accent="success">
      <span className="muted">Last backup</span>
      <strong>3 days ago</strong>
    </Card>
  );
}
```
