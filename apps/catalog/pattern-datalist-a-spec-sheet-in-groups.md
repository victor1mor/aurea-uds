# A spec sheet in groups

A long list of facts reads better cut by subject. Each group is a card with its own title and its own list; the grid lays the cards side by side and stacks them on a phone. No group component to learn — the parts already exist.

## Usage

```tsx
import {Card, DataList, Grid} from "@aurea-uds/react";
```

```tsx
import {Card, DataList, Grid} from "@aurea-uds/react";

export function Example() {
  return (
    <Grid minColumnWidth="sm">
      <Card>
        <h3>Display</h3>
        <DataList items={display} />
      </Card>
      <Card>
        <h3>Battery</h3>
        <DataList items={battery} />
      </Card>
      <Card>
        <h3>Ports</h3>
        <DataList items={ports} />
      </Card>
    </Grid>
  );
}
```
