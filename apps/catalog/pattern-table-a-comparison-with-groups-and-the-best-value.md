# A comparison with groups and the best value

Items are columns, specs are rows. Each group of rows is a <tbody> that opens with a band; each row is named by a <th scope="row">. The name column stays put when the table scrolls sideways, and the header stays at the top of the box when it scrolls down. The best value is bold and also says so in text — a Badge, because color alone tells nothing to someone who cannot see it.

## Usage

```tsx
import {Badge, Table} from "@aurea-uds/react";
```

```tsx
import {Badge, Table} from "@aurea-uds/react";

export function Example() {
  return (
    <Table caption="Compare models" stickyHeader stickyFirstColumn>
      <thead><tr><th scope="col">Spec</th><th scope="col">Model A</th>…</tr></thead>
      <tbody>
        <tr><th scope="rowgroup" colSpan={4}>Battery</th></tr>
        <tr>
          <th scope="row">Life</th>
          <td>10 hours</td>
          <td data-best>14 hours <Badge>Best</Badge></td>
          <td>9 hours</td>
        </tr>
      </tbody>
    </Table>
  );
}
```
