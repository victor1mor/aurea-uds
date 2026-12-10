# usePortalContainer

The node every Aurea popup is mounted into, as configured once on AureaProvider.

## Usage

```tsx
import {usePortalContainer} from "@aurea-uds/react";
```

```tsx
import {useRef, type ReactNode} from "react";
import {createPortal} from "react-dom";
import {AureaProvider, usePortalContainer} from "@aurea-uds/react";

// Your own popup lands in the same node as every Aurea popup.
function MyPopup({children}: {children: ReactNode}) {
  const container = usePortalContainer();
  return createPortal(children, container ?? document.body);
}

export function App() {
  const layer = useRef<HTMLDivElement>(null);
  return (
    <>
      <AureaProvider portalContainer={layer.current}>
        <MyPopup>Hello</MyPopup>
      </AureaProvider>
      <div ref={layer} />
    </>
  );
}
```
