# Empty project state

First run with nothing to show: says what is missing, why, and the one action that fixes it.

## Usage

```tsx
import {Badge, Button, Card, EmptyState} from "@aurea-uds/react";
```

```tsx
import {Button, Card, EmptyState} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <EmptyState icon="folder" title="No projects yet"
        description="A project holds your components, tokens and releases."
        action={<Button variant="primary" leadingIcon="plus">New project</Button>} />
    </Card>
  );
}
```
