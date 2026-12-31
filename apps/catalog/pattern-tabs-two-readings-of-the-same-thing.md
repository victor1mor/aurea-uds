# Two readings of the same thing

Tabs are for alternative views of one subject, never for steps — a step has an order and a tab does not. If the user must visit all of them, it was a form, not a tab set.

## Usage

```tsx
import {Tabs} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Code, Tabs} from "@aurea-uds/react";
// Your app's own components (not part of Aurea): replace with yours.
import {Preview} from "./your-app";

export function Example() {
  const [tab, setTab] = useState("preview");

  return (
    <Tabs
      label="Component view"
      value={tab}
      onValueChange={setTab}
      tabs={[
        {id: "preview", label: "Preview", content: <Preview />},
        {id: "code", label: "Code", content: <Code />},
      ]}
    />
  );
}
```
