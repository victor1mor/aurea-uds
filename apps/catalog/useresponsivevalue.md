# useResponsiveValue

Resolves a Responsive<T> into the single value that applies right now — by viewport, by container, or not at all.

## Usage

```tsx
import {useResponsiveValue} from "@aurea-uds/react";
```

```tsx
import {useRef} from "react";
import {Toggle, ToggleGroup, useResponsiveValue} from "@aurea-uds/react";

export function Example() {
  const anchor = useRef<HTMLDivElement>(null);
  const orientation = useResponsiveValue<"vertical" | "horizontal">(
    {base: "vertical", container: {xs: "horizontal"}},
    "horizontal",
    anchor,
  );

  return (
    <div ref={anchor} className="container-scope">
      <ToggleGroup label="Align" orientation={orientation}>
        <Toggle value="left">Left</Toggle>
        <Toggle value="center">Center</Toggle>
      </ToggleGroup>
    </div>
  );
}
```
