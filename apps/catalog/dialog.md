# Dialog

Modal surface that interrupts for a focused task.

## Usage

```tsx
import {Dialog} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, Dialog} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="danger" onPress={() => setOpen(true)}>Delete project</Button>
      
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete project"
        icon="trash"
        iconTone="danger"
        footer={<><Button variant="tertiary" onPress={() => setOpen(false)}>Cancel</Button>
          <Button variant="danger" onPress={() => setOpen(false)}>Delete</Button></>}
      >
        This removes every component and token in it. It cannot be undone.
      </Dialog>
    </>
  );
}
```

## Examples

### Placement

auto, the default, sits at the bottom on a phone (where the thumb is) and in the center from 640 up. bottom, center and top fix it in one place on every screen.

```tsx
import {useState} from "react";
import {Button, Dialog} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen("auto")}>auto</Button>
      <Dialog open={open === "auto"} onClose={() => setOpen(null)} title="Placement auto" placement="auto">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("bottom")}>bottom</Button>
      <Dialog open={open === "bottom"} onClose={() => setOpen(null)} title="Placement bottom" placement="bottom">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("center")}>center</Button>
      <Dialog open={open === "center"} onClose={() => setOpen(null)} title="Placement center" placement="center">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("top")}>top</Button>
      <Dialog open={open === "top"} onClose={() => setOpen(null)} title="Placement top" placement="top">…</Dialog>
    </>
  );
}
```

### Sizes

The width: xs 320, sm 384, md 448 (the default), lg 512, xl 1024 and full, the whole screen.

```tsx
import {useState} from "react";
import {Button, Dialog} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen("xs")}>xs</Button>
      <Dialog open={open === "xs"} onClose={() => setOpen(null)} title="Size xs" size="xs">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("sm")}>sm</Button>
      <Dialog open={open === "sm"} onClose={() => setOpen(null)} title="Size sm" size="sm">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("md")}>md</Button>
      <Dialog open={open === "md"} onClose={() => setOpen(null)} title="Size md" size="md">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("lg")}>lg</Button>
      <Dialog open={open === "lg"} onClose={() => setOpen(null)} title="Size lg" size="lg">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("xl")}>xl</Button>
      <Dialog open={open === "xl"} onClose={() => setOpen(null)} title="Size xl" size="xl">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("full")}>full</Button>
      <Dialog open={open === "full"} onClose={() => setOpen(null)} title="Size full" size="full">…</Dialog>
    </>
  );
}
```

### Icon tones

The color of the circle behind the icon: the state colors, or brand.

```tsx
import {useState} from "react";
import {Button, Dialog} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen("neutral")}>neutral</Button>
      <Dialog open={open === "neutral"} onClose={() => setOpen(null)} title="Icon tone neutral" icon="info" iconTone="neutral">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("brand")}>brand</Button>
      <Dialog open={open === "brand"} onClose={() => setOpen(null)} title="Icon tone brand" icon="info" iconTone="brand">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("info")}>info</Button>
      <Dialog open={open === "info"} onClose={() => setOpen(null)} title="Icon tone info" icon="info" iconTone="info">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("success")}>success</Button>
      <Dialog open={open === "success"} onClose={() => setOpen(null)} title="Icon tone success" icon="info" iconTone="success">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("warning")}>warning</Button>
      <Dialog open={open === "warning"} onClose={() => setOpen(null)} title="Icon tone warning" icon="info" iconTone="warning">…</Dialog>
      <Button variant="secondary" onPress={() => setOpen("danger")}>danger</Button>
      <Dialog open={open === "danger"} onClose={() => setOpen(null)} title="Icon tone danger" icon="info" iconTone="danger">…</Dialog>
    </>
  );
}
```

### Content that scrolls on its own

scroll, on by default, makes the body scroll with the title and the footer held in place. Turn it off when the content already scrolls by itself — a long list, a conversation: the body hands it the height that is left, and there is only one scrollbar. The same prop as the native package.

```tsx
import {useState} from "react";
import {Button, Dialog} from "@aurea-uds/react";

export function Example() {
  const lines = Array.from({length: 40}, (_, n) => <p key={n}>Event {n + 1}: a line of the log.</p>);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen("true")}>scroll={"{true}"}</Button>
      <Dialog open={open === "true"} onClose={() => setOpen(null)} title="Activity">{lines}</Dialog>
      <Button variant="secondary" onPress={() => setOpen("false")}>scroll={"{false}"}</Button>
      <Dialog open={open === "false"} onClose={() => setOpen(null)} title="Activity" scroll={false}>
        <div role="region" aria-label="Activity" tabIndex={0} style={{overflowY: "auto"}}>{lines}</div>
      </Dialog>
    </>
  );
}
```

### Born from a card (a quick look)

origin is the ref of the element the dialog is born from. On open, the dialog leaves the card's box and grows to its place; on close, it goes back into the card. With reduced motion it opens as usual.

```tsx
import {useRef, useState} from "react";
import {Card, Dialog} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  return (
    <>
      <Card ref={card} variant="interactive" render={<button type="button" />} onPress={() => setOpen(true)}>…</Card>
      <Dialog open={open} onClose={() => setOpen(false)} title="Arc chair" origin={card}>…</Dialog>
    </>
  );
}
```

### It cannot close mid-operation

Start the export: while it runs, dismissible={false} holds the window — Escape and a click outside do nothing, and the X is disabled instead of hidden, so the header does not move. When it ends, the window closes as usual.

```tsx
import {useState} from "react";
import {Button, Dialog, Progress} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(0);
  // Stands for your own export: 10% at a time.
  const startExport = () => {
    setRunning(true);
    for (let n = 1; n <= 10; n++) setTimeout(() => { setDone(n * 10); if (n === 10) setRunning(false); }, n * 300);
  };

  return (
    <>
      <Button onPress={() => setOpen(true)}>Export the report</Button>
      <Dialog
        open={open} onClose={() => setOpen(false)} title="Export the report" icon="download-simple"
        dismissible={!running}
        footer={<>
          <Button variant="tertiary" disabled={running} onPress={() => setOpen(false)}>Cancel</Button>
          <Button variant="primary" loading={running} onPress={startExport}>Start the export</Button>
        </>}
      >
        <Progress value={done} label="Export" showValue />
      </Dialog>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Controlled, always. The dialog never closes itself; it asks, through onClose, and you decide. Two sources for one piece of state is how a dialog gets stuck open. |
| `title` | `ReactNode` | — | Rendered as the <h2> in the header and used as the accessible name. Required: a modal with no name announces only "dialog". |
| `children` | `ReactNode` | — | The body. It is the part that scrolls; the header and footer stay put. |
| `footer` | `ReactNode` | — | The actions row. Leave it out and the footer is not rendered at all, rather than rendered empty. |
| `onClose` | `() => void` | — | Called by Escape, by the backdrop, and by the close button — one exit for the three, so a dialog cannot be dismissable one way and not another. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl" \| "full"` | "md" | The width: xs 320, sm 384, md 448 (the default), lg 512, xl (1024, the --breakpoint-lg token) for a wide detail view, and full: the screen minus the usual margin, keeping the 22 radius. On native, without size the dialog is up to 560 wide; xs to lg only show on a wide screen, because a phone is narrower than they are. |
| `dismissible` | `boolean` | true | false keeps the dialog open during an operation: no Escape, no click outside, and the close button is DISABLED rather than hidden, so the header does not move mid-operation. |
| `icon` | `IconName` | — | An icon in a 40 circle above the title. Decorative: the title says what the dialog is. |
| `iconTone` | `"neutral" \| "brand" \| "info" \| "success" \| "warning" \| "danger"` | "neutral" | The circle's color: the state colors (the *-bg fill and the -400 glyph), or brand — the light yellow wash with the yellow-as-text glyph. |
| `placement` | `"auto" \| "center" \| "top" \| "bottom"` | "auto" | Where the dialog sits. auto, the default: at the BOTTOM on a phone (below 640, where the thumb reaches) and in the middle from 640 up. On native the default is center. |
| `scroll` | `boolean` | true | The body scrolls, with the title and the footer held in place. Turn it off when the content already scrolls on its own (a long list, a conversation): the body stops scrolling and hands the remaining height to the content. The same prop as the native package. |
| `origin` | `RefObject<HTMLElement>` | none | Where the dialog is born (a quick look): the ref of an element, such as a Card. On open, the dialog leaves that element's box and grows to its place on the smooth spring, and the content shows once it is almost there; on close it goes back into the element, faster. With reduced motion it opens as usual. On native, pass the ref of a View that wraps the Card. |
