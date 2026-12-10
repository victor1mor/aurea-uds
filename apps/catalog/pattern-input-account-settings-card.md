# Account settings card

A short form on a surface: text, a choice, two toggles and one primary action.

## Usage

```tsx
import {Button, Card, Checkbox, Field, Input, Select, Switch} from "@aurea-uds/react";
```

```tsx
import {Button, Card, Checkbox, Field, Input, Select, Switch} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <Field label="Display name"><Input defaultValue="Curator" /></Field>
      <Field label="Language"><Select defaultValue="en">…</Select></Field>
      <Switch label="Email notifications" defaultChecked />
      <Checkbox label="Public profile" />
      <Button variant="primary">Save changes</Button>
    </Card>
  );
}
```
