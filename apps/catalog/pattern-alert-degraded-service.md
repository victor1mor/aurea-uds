# Degraded service

Page-width notice for something that affects the whole surface, dismissible by the reader.

## Usage

```tsx
import {Banner} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Banner} from "@aurea-uds/react";

export function Example() {
  const [shown, setShown] = useState(true);

  return (
    <>
      {shown && <Banner variant="warning" title="Degraded performance" onDismiss={() => setShown(false)}>
        Search is slower than usual while we reindex.
      </Banner>}
    </>
  );
}
```
