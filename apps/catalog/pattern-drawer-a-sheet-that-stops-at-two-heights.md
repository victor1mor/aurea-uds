# A sheet that stops at two heights

snapPoints makes the bottom drawer rest at a peek and at a taller height: drag the handle and release — it picks the height by distance and by the speed of the hand, and below the smallest it closes. Past the tallest it resists.

## Usage

```tsx
import {Drawer, Button} from "@aurea-uds/react";
```

```tsx
<Drawer open={open} onClose={close} title="Filters" snapPoints={[0.4, 0.85]}>
  …
</Drawer>
```
