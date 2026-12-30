# One box that gates the action

The label is the whole sentence and it is clickable — a checkbox whose label is not part of the target is a 16px hit area, which fails on touch. Never pre-checked when it grants permission.

## Usage

```tsx
import {Button, Checkbox} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, Checkbox} from "@aurea-uds/react";

export function Example() {
  const [accepted, setAccepted] = useState(false);

  return (
    <>
      <Checkbox
        label="I have read the terms of use"
        description="You need to accept them to create the account."
        checked={accepted}
        onChange={(e) => setAccepted(e.target.checked)}
      />
      <Button variant="primary" disabled={!accepted}>Create account</Button>
    </>
  );
}
```
