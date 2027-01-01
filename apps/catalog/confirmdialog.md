# ConfirmDialog

Alert dialog for a decision that cannot be taken back.

## Usage

```tsx
import {ConfirmDialog} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, ConfirmDialog} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="danger" onPress={() => setOpen(true)}>Delete article</Button>
      
      <ConfirmDialog
        open={open}
        title="Delete this article?"
        description="It leaves the site immediately, and this cannot be undone."
        confirmLabel="Delete"
        destructive
        icon="trash"
        onConfirm={() => { /* delete it here */ setOpen(false); }}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
```

## Examples

### Placement

The same four places as Dialog: auto (bottom on a phone, center from 640 up), bottom, center and top.

```tsx
import {useState} from "react";
import {Button, ConfirmDialog} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen("auto")}>auto</Button>
      <ConfirmDialog open={open === "auto"} title="Placement auto" description="This confirmation opens at auto." placement="auto" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
      <Button variant="secondary" onPress={() => setOpen("bottom")}>bottom</Button>
      <ConfirmDialog open={open === "bottom"} title="Placement bottom" description="This confirmation opens at bottom." placement="bottom" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
      <Button variant="secondary" onPress={() => setOpen("center")}>center</Button>
      <ConfirmDialog open={open === "center"} title="Placement center" description="This confirmation opens at center." placement="center" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
      <Button variant="secondary" onPress={() => setOpen("top")}>top</Button>
      <ConfirmDialog open={open === "top"} title="Placement top" description="This confirmation opens at top." placement="top" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
    </>
  );
}
```

### Icon tones

The color of the circle behind the icon. destructive picks danger on its own.

```tsx
import {useState} from "react";
import {Button, ConfirmDialog} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen("neutral")}>neutral</Button>
      <ConfirmDialog open={open === "neutral"} title="Icon tone neutral" description="The circle behind the icon is neutral." icon="info" iconTone="neutral" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
      <Button variant="secondary" onPress={() => setOpen("brand")}>brand</Button>
      <ConfirmDialog open={open === "brand"} title="Icon tone brand" description="The circle behind the icon is brand." icon="info" iconTone="brand" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
      <Button variant="secondary" onPress={() => setOpen("info")}>info</Button>
      <ConfirmDialog open={open === "info"} title="Icon tone info" description="The circle behind the icon is info." icon="info" iconTone="info" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
      <Button variant="secondary" onPress={() => setOpen("success")}>success</Button>
      <ConfirmDialog open={open === "success"} title="Icon tone success" description="The circle behind the icon is success." icon="info" iconTone="success" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
      <Button variant="secondary" onPress={() => setOpen("warning")}>warning</Button>
      <ConfirmDialog open={open === "warning"} title="Icon tone warning" description="The circle behind the icon is warning." icon="info" iconTone="warning" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
      <Button variant="secondary" onPress={() => setOpen("danger")}>danger</Button>
      <ConfirmDialog open={open === "danger"} title="Icon tone danger" description="The circle behind the icon is danger." icon="info" iconTone="danger" onConfirm={() => setOpen(null)} onCancel={() => setOpen(null)} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | REQUIRED. You own the state, as in Dialog and Drawer. |
| `title` | `ReactNode` | — | REQUIRED. The question, in the words of the thing at stake — "Delete this article?", not "Are you sure?". |
| `description` | `ReactNode` | — | REQUIRED, and it is a prop rather than children because it is the node behind aria-describedby: only what goes through it gets announced. Say what is lost and whether it comes back. |
| `confirmLabel` | `string` | "Continue" | Name the action, not the agreement: "Delete" tells the reader what the button does; "OK" makes them remember the title. |
| `cancelLabel` | `string` | "Cancel" | The way out. It is the focused control when the dialog opens. |
| `destructive` | `boolean` | false | Turns the confirm button danger. Use it when the action destroys data — not for merely important ones, or the color stops meaning anything. |
| `onConfirm` | `() => void` | — | REQUIRED. Fires only on the confirm button. Nothing else in this dialog can reach it. |
| `onCancel` | `() => void` | — | REQUIRED. Fires on the cancel button. Neither Escape nor a click outside closes this dialog — that is the difference from Dialog, and it is why an accidental click cannot answer for the user. |
| `icon` | `IconName` | — | An icon in a 40 circle above the title. |
| `iconTone` | `"neutral" \| "brand" \| "info" \| "success" \| "warning" \| "danger"` | destructive ? "danger" : "neutral" | The circle's color. Left out, it follows destructive. |
| `placement` | `"auto" \| "center" \| "top" \| "bottom"` | "auto" | Where it sits; auto is at the bottom on a phone and in the middle from 640 up. On native the default is center. |
