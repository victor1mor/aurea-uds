# Initials when there is no picture

The fallback is not a placeholder, it is the normal case: most people in most systems have no photo. Initials come from the name so two rows never look alike by accident.

## Usage

```tsx
import {Avatar} from "@aurea-uds/react";
```

```tsx
import {Avatar} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Avatar fallback="AN" alt="Analyst" />
      <Avatar src="/people/curator.jpg" alt="Curator" size="lg" />
    </>
  );
}
```
