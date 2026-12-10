# Row actions

Actions live at the end of the row, ghost so they do not shout over the data.

## Usage

```tsx
import {Button, Table} from "@aurea-uds/react";
```

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <td className="cluster">
      <Button variant="ghost" size="sm">Edit</Button>
      <Button variant="ghost" size="sm">Remove</Button>
    </td>
  );
}
```
