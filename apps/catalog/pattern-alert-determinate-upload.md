# Determinate upload

Known progress with a label. Unknown progress is a Skeleton or a spinner, never a fake bar.

## Usage

```tsx
import {Progress} from "@aurea-uds/react";
```

```tsx
import {Progress} from "@aurea-uds/react";

export function Example() {
  return <Progress value={64} label="Uploading" showLabel />;
}
```
