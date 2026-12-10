# A description field that grows

Rows set the starting height, not the limit. The field keeps the pill radius of every other control, because a text area is still a field — the shape changes only when it becomes a composition box with its own toolbar.

## Usage

```tsx
import {Field, Textarea} from "@aurea-uds/react";
```

```tsx
import {Field, Textarea} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Description" hint="Markdown is supported">
      <Textarea rows={4} placeholder="What does this project do?" />
    </Field>
  );
}
```
