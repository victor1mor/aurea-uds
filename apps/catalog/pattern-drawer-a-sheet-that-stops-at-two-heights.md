# A sheet that stops at two heights

snapPoints makes the bottom drawer rest at a peek and at a taller height: drag the handle and release — it picks the height by distance and by the speed of the hand, and below the smallest it closes. Past the tallest it resists.

## Usage

```tsx
import {Button, Drawer} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, Drawer, Field, Input} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onPress={() => setOpen(true)}>Open sheet</Button>
      
      <Drawer open={open} onClose={() => setOpen(false)} title="Filters" snapPoints={[0.4, 0.85]}>
        <Field label="Status"><Input readOnly value="Open" /></Field>
        <Field label="Owner"><Input readOnly value="Anyone" /></Field>
      </Drawer>
    </>
  );
}
```
