# With pagination

The full collection composition: filter above, selection in the first column, pagination below.

## Usage

```tsx
import {Checkbox, Pagination, SearchField, Table} from "@aurea-uds/react";
```

```tsx
import {Pagination, SearchField, Table} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SearchField placeholder="Filter members…" />
      <Table caption="Members">…</Table>
      <Pagination page={1} total={3} onPageChange={setPage} />
    </>
  );
}
```
