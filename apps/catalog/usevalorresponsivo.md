# useValorResponsivo

The old name of useResponsiveValue. Same hook, still works the same; use useResponsiveValue.

## Usage

```tsx
import {useValorResponsivo} from "@aurea-uds/react";
```

```tsx
import {useValorResponsivo} from "@aurea-uds/react";

export function Example() {
  const orientation = useValorResponsivo(
    {base: "vertical", container: {sm: "horizontal"}},
    "horizontal",
    anchorRef,
  );

  return null;
}
```
