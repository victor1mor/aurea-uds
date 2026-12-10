# Pinned filters

Many-of-many is a ToggleGroup with multiple: each button is its own toggle, so two can be on at once.

## Usage

```tsx
import {Toggle, ToggleGroup} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Toggle, ToggleGroup} from "@aurea-uds/react";

export function Example() {
  const [on, setOn] = useState(["starred", "shared"]);

  return (
    <ToggleGroup label="Filters" multiple value={on} onValueChange={setOn}>
      <Toggle value="starred">Starred</Toggle>
      <Toggle value="archived">Archived</Toggle>
      <Toggle value="shared">Shared</Toggle>
    </ToggleGroup>
  );
}
```
