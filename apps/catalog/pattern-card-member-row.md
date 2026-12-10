# Member row

Avatar, name and role — the identity line that repeats in every list of people.

## Usage

```tsx
import {Avatar, Badge, Card} from "@aurea-uds/react";
```

```tsx
import {Avatar, Badge, Card} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <div className="cluster">
        <Avatar fallback="AM" />
        <div><strong>Analyst</strong><p className="muted">analyst@acme.dev</p></div>
        <Badge>admin</Badge>
      </div>
    </Card>
  );
}
```
