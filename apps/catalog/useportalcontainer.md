# usePortalContainer

The node every Aurea popup is mounted into, as configured once on AureaProvider.

## Usage

```tsx
import {usePortalContainer} from "@aurea-uds/react";
```

```tsx
import {useState, type ReactNode} from "react";
import {createPortal} from "react-dom";
import {AureaProvider, Button, Card, usePortalContainer} from "@aurea-uds/react";

// Your own popup lands in the same node as every Aurea popup.
function MyPopup({children}: {children: ReactNode}) {
  const container = usePortalContainer();
  return createPortal(<Card>{children}</Card>, container ?? document.body);
}

export function App() {
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <AureaProvider portalContainer={layer}>
        <Button variant="tertiary" onPress={() => setOpen(!open)}>{open ? "Close my popup" : "Open my popup"}</Button>
        {open ? <MyPopup>Hello from the layer.</MyPopup> : null}
      </AureaProvider>
      <p>The layer:</p>
      <div ref={setLayer} />
    </>
  );
}
```
