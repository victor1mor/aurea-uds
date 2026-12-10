# A live countdown

countdown counts down to a moment, after the text; the digits that change roll down. It is a timer: screen readers do not hear every second. onCountdownEnd is called once at zero.

## Usage

```tsx
import {Banner} from "@aurea-uds/react";
```

```tsx
import {Banner} from "@aurea-uds/react";

export function Example() {
  return (
    <Banner variant="success" title="Launch week" countdown={saleEnds} onCountdownEnd={hideSale}>
      The sale ends in
    </Banner>
  );
}
```
