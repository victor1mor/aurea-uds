# Differences only

A switch hides the rows that are the same for every item — the page marks them <tr data-same>, and `differencesOnly` hides them. Removing what does not differ is what makes a long comparison readable.

## Usage

```tsx
import {Badge, Switch, Table} from "@aurea-uds/react";
```

```tsx
import {Switch, Table} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Switch label="Differences only" checked={only} onChange={e => setOnly(e.target.checked)} />
      <Table caption="Compare models" differencesOnly={only}>
        …<tr data-same><th scope="row">Plug</th><td>USB-C</td><td>USB-C</td><td>USB-C</td></tr>…
      </Table>
    </>
  );
}
```
