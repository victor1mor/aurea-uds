# Degraded service

Page-width notice for something that affects the whole surface, dismissible by the reader.

## Usage

```tsx
import {Banner} from "@aurea-uds/react";
```

```tsx
import {Banner} from "@aurea-uds/react";

export function Example() {
  return (
    <Banner variant="warning" title="Degraded performance" onDismiss={close}>
      Search is slower than usual while we reindex.
    </Banner>
  );
}
```
