# Filter row

Search plus a scope select — the pair that heads most collections.

## Usage

```tsx
import {SearchField, Select} from "@aurea-uds/react";
```

```tsx
import {SearchField, Select} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SearchField placeholder="Search components…" />
      <Select aria-label="Category" defaultValue="all">
        <option value="all">All categories</option>
      </Select>
    </>
  );
}
```
