# useValorResponsivo

The old name of useResponsiveValue. Same hook, still works the same; use useResponsiveValue.

## Usage

```tsx
import {useValorResponsivo} from "@aurea-uds/react";
```

```tsx
import {useRef} from "react";
import {Toggle, ToggleGroup, useValorResponsivo} from "@aurea-uds/react";

export function Example() {
  const anchor = useRef<HTMLDivElement>(null);
  const orientation = useValorResponsivo<"vertical" | "horizontal">(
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
