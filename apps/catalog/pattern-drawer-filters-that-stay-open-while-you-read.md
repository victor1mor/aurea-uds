# Filters that stay open while you read

Filters on the left, results on the right. A dialog would cover the results the filters are changing, which is the one thing a filter panel must not do.

## Usage

```tsx
import {Button, Drawer, Select} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, Drawer, Field, Select} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" leadingIcon="funnel" onPress={() => setOpen(true)}>Filters</Button>
      
      <Drawer open={open} onClose={() => setOpen(false)} side="left" title="Filters">
        <Field label="Status">
          <Select defaultValue="any" items={[{value: "any", label: "Any status"},
            {value: "running", label: "Running"}, {value: "failed", label: "Failed"}]} />
        </Field>
        <Field label="Owner">
          <Select defaultValue="anyone" items={[{value: "anyone", label: "Anyone"}, {value: "me", label: "Me"}]} />
        </Field>
        <Button variant="primary" fullWidth onPress={() => setOpen(false)}>Apply</Button>
      </Drawer>
    </>
  );
}
```
