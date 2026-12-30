# The bar that carries the brand and the global actions

Brand on the left, actions on the right, and nothing in between that belongs to a single page. The floating variant sits on the content; flush joins the page — pick one per application, not per screen.

## Usage

```tsx
import {Avatar, Cluster, ThemeToggle, Topbar} from "@aurea-uds/react";
```

```tsx
import {Avatar, Cluster, ThemeToggle, Topbar} from "@aurea-uds/react";

export function Example() {
  return (
    <Topbar brand={<strong>Aurea UDS</strong>}>
      <Cluster gap="3">
        <ThemeToggle />
        <Avatar alt="Ana Costa" fallback="AC" size="sm" />
      </Cluster>
    </Topbar>
  );
}
```
