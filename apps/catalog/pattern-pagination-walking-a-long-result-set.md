# Walking a long result set

The current page is announced, not just highlighted. Previous and Next keep their labels for screen readers even when they show only a chevron — a nameless arrow is a dead end.

## Usage

```tsx
import {Pagination} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Pagination} from "@aurea-uds/react";

export function Example() {
  const [page, setPage] = useState(1);

  return <Pagination page={page} total={12} onPageChange={setPage} />;
}
```
