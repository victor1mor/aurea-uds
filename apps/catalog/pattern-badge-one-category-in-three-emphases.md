# One category in three emphases

The categories take the same three emphases as every other badge: soft for a list, solid for the one that must stand out, outline (since 0.34.0 a light tint, no line) when the surface is already busy.

## Usage

```tsx
import {Badge} from "@aurea-uds/react";
```

```tsx
import {Badge} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Badge variant="teal">Research</Badge>
      <Badge variant="teal" emphasis="solid">Research</Badge>
      <Badge variant="teal" emphasis="outline">Research</Badge>
    </>
  );
}
```
