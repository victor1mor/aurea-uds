# useDensity

Read the current density and switch it, from anywhere inside AureaProvider.

## Usage

```tsx
import {useDensity} from "@aurea-uds/react";
```

```tsx
import {type AureaDensity, SegmentedControl, useDensity} from "@aurea-uds/react";

export function Example() {
  const {density, setDensity} = useDensity();

  return (
    <SegmentedControl
      value={density ?? "comfortable"}
      onChange={(v) => setDensity(v as AureaDensity)}
      items={[
        {value: "compact", label: "Compact"},
        {value: "comfortable", label: "Comfortable"},
        {value: "spacious", label: "Spacious"},
      ]}
    />
  );
}
```
