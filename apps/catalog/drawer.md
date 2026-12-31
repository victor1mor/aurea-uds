# Drawer

Panel that slides in from a screen edge.

## Usage

```tsx
import {Drawer} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, Drawer, Field, Input} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onPress={() => setOpen(true)}>Edit member</Button>
      
      <Drawer open={open} onClose={() => setOpen(false)} title="Edit member" side="right"
        footer={<Button variant="primary">Save</Button>}>
        <Field label="Name"><Input defaultValue="Analyst" /></Field>
      </Drawer>
      
      {/* On a phone, the panel that rises from the bottom (swipe down to close): */}
      <Drawer open={open} onClose={() => setOpen(false)} title="Filters" side="bottom">…</Drawer>
    </>
  );
}
```

## Examples

### Sides

Which edge the panel comes from. bottom is the sheet that rises on a phone, with a 32 corner.

```tsx
import {useState} from "react";
import {Button, Drawer} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen("right")}>right</Button>
      <Drawer open={open === "right"} onClose={() => setOpen(null)} title="Side right" side="right">…</Drawer>
      <Button variant="secondary" onPress={() => setOpen("left")}>left</Button>
      <Drawer open={open === "left"} onClose={() => setOpen(null)} title="Side left" side="left">…</Drawer>
      <Button variant="secondary" onPress={() => setOpen("top")}>top</Button>
      <Drawer open={open === "top"} onClose={() => setOpen(null)} title="Side top" side="top">…</Drawer>
      <Button variant="secondary" onPress={() => setOpen("bottom")}>bottom</Button>
      <Drawer open={open === "bottom"} onClose={() => setOpen(null)} title="Side bottom" side="bottom">…</Drawer>
    </>
  );
}
```

### Content that scrolls on its own

scroll, on by default, makes the body scroll. Turn it off when the content already scrolls by itself: the body hands it the height that is left, and there is only one scrollbar. The same prop as the native package.

```tsx
import {useState} from "react";
import {Button, Drawer} from "@aurea-uds/react";

export function Example() {
  const lines = Array.from({length: 40}, (_, n) => <p key={n}>Event {n + 1}: a line of the log.</p>);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen("true")}>scroll={"{true}"}</Button>
      <Drawer open={open === "true"} onClose={() => setOpen(null)} side="right" title="Activity">{lines}</Drawer>
      <Button variant="secondary" onPress={() => setOpen("false")}>scroll={"{false}"}</Button>
      <Drawer open={open === "false"} onClose={() => setOpen(null)} side="right" title="Activity" scroll={false}>
        <div role="region" aria-label="Activity" tabIndex={0} style={{overflowY: "auto"}}>{lines}</div>
      </Drawer>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Controlled, same contract as Dialog. |
| `title` | `ReactNode` | — | The <h2> in the header, and the accessible name. |
| `children` | `ReactNode` | — | The panel body. |
| `footer` | `ReactNode` | — | The actions row, at the end, with 8 between the buttons. Left out, there is no footer. |
| `onClose` | `() => void` | — | Escape, backdrop and close button all route here. |
| `side` | `"left" \| "right" \| "top" \| "bottom"` | bottom | The edge it slides from — all four; bottom is the panel that rises on a phone. left/right are PHYSICAL sides. The side ones are 320 wide on a phone and 384 from 640 up (never more than 85% of the screen), with the 22 corner on the inner side; top and bottom take the full width and up to 85% of the height, with the 32 sheet corner and the 36 × 4 handle. A swipe toward its edge closes it. The default is bottom. On native the default stays right: the native drawer only slides sideways, and the panel that rises from the bottom is BottomSheet. |
| `scroll` | `boolean` | true | The body scrolls, with the title and the footer held in place. Turn it off when the content already scrolls on its own: the body stops scrolling and hands the remaining height to the content. The same prop as the native package. |
| `snapPoints` | `Array<number \| string>` | — | Web only (on native, BottomSheet has the same prop). The heights the top or bottom drawer stops at: a fraction of the screen from 0 to 1, pixels above 1, or a CSS length such as "20rem". Dragging and releasing picks the height by distance and by the speed of the hand; below the smallest, it closes. Dragging past the tallest resists. Ignored on the left and right drawers. |
| `defaultSnapPoint` | `number \| string` | the first of snapPoints | Web only. The height it opens at. |
