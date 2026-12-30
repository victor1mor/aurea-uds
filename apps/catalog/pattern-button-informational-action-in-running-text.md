# Informational action in running text

Info tone on the link appearance: a pointer to context that is neither a warning nor a commitment.

## Usage

```tsx
import {Button} from "@aurea-uds/react";
```

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <p>
      The deploy is on hold. <Button appearance="link" tone="info">Why is this blocked?</Button>
    </p>
  );
}
```
