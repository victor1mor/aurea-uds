# The state of a service, in a row

A colored dot plus a word. The word is mandatory: color alone fails for a third of readers, and green and amber are the pair people confuse most.

## Usage

```tsx
import {Status} from "@aurea-uds/react";
```

```tsx
import {Status} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Status variant="online">Running</Status>
      <Status variant="offline">Stopped</Status>
      <Status>Unknown</Status>
    </>
  );
}
```
