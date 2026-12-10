# Facts list

Term and value in two columns — for a record's attributes, not for tabular data.

## Usage

```tsx
import {Card, DataList} from "@aurea-uds/react";
```

```tsx
import {Card, DataList} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <DataList items={[{term:"Plan",value:"Pro"},{term:"Seats",value:"12"}]} />
    </Card>
  );
}
```
