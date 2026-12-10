# The two axes

Appearance is how much weight the box has; tone is what the colour means. The old names are shortcuts for pairs — variant="danger-outline" and appearance/tone below render the same button.

## Usage

```tsx
import {Button} from "@aurea-uds/react";
```

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button appearance="outline" tone="danger">Delete</Button>
      <Button variant="danger-outline">Delete</Button>  {/* o mesmo */}
    </>
  );
}
```
