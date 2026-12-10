# Confirm and cancel

The pair that closes a dialog: one primary, one ghost. Cancel is never a button of equal weight.

## Usage

```tsx
import {Button} from "@aurea-uds/react";
```

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <div className="cluster">
      <Button variant="ghost">Cancel</Button>
      <Button variant="primary">Confirm</Button>
    </div>
  );
}
```
