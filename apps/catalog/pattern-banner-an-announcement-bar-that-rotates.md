# An announcement bar that rotates

messages shows one message at a time, each for interval milliseconds; the ring around the pause button counts the time. Hover, focus or pause hold the message, and with reduced motion nothing rotates on its own.

## Usage

```tsx
import {Banner, IconButton} from "@aurea-uds/react";
```

```tsx
import {Banner} from "@aurea-uds/react";

export function Example() {
  return (
    <Banner variant="info" interval={6000} messages={[
      "Version 2 is out — see what changed.",
      "Join the live demo on Thursday.",
    ]} />
  );
}
```
