# Detail panel beside the list

The row stays on screen and the detail slides in beside it — the reason to pick a drawer over a dialog is exactly this: the context does not disappear.

## Usage

```tsx
import {Button, Drawer, Field} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, Drawer, Field, Input} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onPress={() => setOpen(true)}>Open run</Button>
      
      <Drawer open={open} onClose={() => setOpen(false)} side="right" title="Run #4821">
        <Field label="Status"><Input readOnly value="waiting_approval" /></Field>
        <Field label="Started"><Input readOnly value="14:31" /></Field>
      </Drawer>
    </>
  );
}
```
