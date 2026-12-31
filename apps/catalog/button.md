# Button

Buttons trigger an action or navigate. Keep one primary button per view so the main action is unmistakable; everything else recedes to secondary, outline, ghost or link.

## Usage

```tsx
import {Button} from "@aurea-uds/react";
```

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button variant="primary">Publish</Button>
      <Button variant="secondary">Edit</Button>
      <Button variant="tertiary">Cancel</Button>
      <Button variant="outline">Preview</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="danger">Delete</Button>
    </>
  );
}
```

- Variants over two axes — appearance (solid, outline, ghost, link) and tone (neutral, brand, destructive) — plus secondary, the neutral fill with the emphasis label (the brand color in the dark theme, the text color in the light one).

- Five sizes (xs / sm / md / lg / xl) from density tokens; the pill shape is invariant.

- type="button" by default: a Cancel button inside a <form> never fires submit by accident.

- Loading shows a spinner and sets aria-busy; the label stays for context.

- With href it renders an anchor — same skin, link semantics. Disabled becomes aria-disabled.

- share opens the device's share sheet when the browser has one; otherwise it copies the link and says "Link copied" under the button, at the button's own size, and to the screen reader.

- Stretch with fullWidth, announce a shortcut with kbd. For a button that stays on, use Toggle.

- A label that changes morphs: only the changed letters rise in, and the width follows on a spring. onHoldConfirm turns it into hold to confirm.

## Examples

### Sizes

Five heights from density tokens. On a coarse pointer every size floors at 44px, so xs never becomes an impossible target.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button size="xs">Extra small</Button>
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="xl">Extra large</Button>
    </>
  );
}
```

### Destructive hierarchy

Deleting is not always the loudest action on the screen. Same tone, three weights.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button variant="danger">Delete</Button>
      <Button variant="danger-outline">Delete</Button>
      <Button variant="danger-ghost">Delete</Button>
    </>
  );
}
```

### Soft

The pale fill of the tone with the tone's letter. danger-soft is the shortcut for the destructive one that should not shout.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button appearance="soft" tone="brand">Upgrade</Button>
      <Button appearance="soft" tone="success">Approve</Button>
      <Button variant="danger-soft">Remove</Button>
    </>
  );
}
```

### Quiet

The muted letter, one step smaller: a secondary control that sits beside the main ones without competing, like the Theme button at the top of this site.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return <Button size="sm" variant="tertiary" quiet leadingIcon="paint-bucket">Theme</Button>;
}
```

### Finishes

Two finishes the app chooses — nothing changes unless asked. glow puts a soft glow in the button's own color under the primary button; ring draws the tone at 30% around a soft-filled button (soft and outline). Focus is still the ring of every button.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button variant="primary" glow>Get started</Button>
      <Button appearance="soft" tone="brand" ring>Upgrade</Button>
      <Button appearance="soft" tone="success" ring>Approve</Button>
      <Button variant="danger-outline" ring>Remove</Button>
    </>
  );
}
```

### Finishes for a whole area

The same attributes on a container — or on <html> — turn a finish on for every button inside; the button with its own prop wins, so glow={false} or ring={false} takes one out.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <div data-glow="true" data-ring="true">
      <Button variant="primary">Save</Button>
      <Button appearance="soft" tone="brand">With ring</Button>
      <Button appearance="soft" tone="brand" ring={false}>Without ring</Button>
      <Button variant="primary" glow={false}>Without glow</Button>
    </div>
  );
}
```

### Link appearance

Text with no capsule, for inline actions. The underline is there at rest — revealing it on hover would hide the affordance.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button variant="link">Learn more</Button>
      <Button variant="link-primary">Upgrade plan</Button>
      <Button variant="link-danger">Delete account</Button>
    </>
  );
}
```

### Loading

Busy and blocked, with the label kept: aria-busy is set and the spinner replaces nothing.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return <Button variant="primary" loading>Publishing…</Button>;
}
```

### Loading text, or a circle

loadingText is the label while busy: a string takes the place of the children (only the letters that change rise in, and the width follows on a spring); false folds the button into a circle with only the spinner, and the screen reader still hears its name. Press them.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button loading={saving} loadingText="Saving…">Save</Button>
      <Button variant="tertiary" loading={sending} loadingText={false} trailingIcon="arrow-right">Send the order</Button>
    </>
  );
}
```

### Disabled

Unavailable, not hidden — the reason has to be reachable somewhere on the screen.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button variant="primary" disabled>Publish</Button>
      <Button variant="tertiary" disabled>Save draft</Button>
      <Button variant="outline" disabled>Preview</Button>
    </>
  );
}
```

### With icons

Glyphs on either side. The icon never replaces the label — it repeats it.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button leadingIcon="plus">New item</Button>
      <Button variant="outline" trailingIcon="caret-down">Sort by</Button>
      <Button variant="danger" leadingIcon="trash">Delete</Button>
    </>
  );
}
```

### With shortcut

The key that fires it, shown and announced: kbd renders a Kbd inside the button and sets aria-keyshortcuts. Pass a list for a combination: one cap per key, and the reader hears Control+K.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button variant="primary" kbd="⌘K">Command</Button>
      <Button variant="outline" kbd="/">Search</Button>
      <Button variant="tertiary" leadingIcon="magnifying-glass" kbd={["Ctrl", "K"]}>Search</Button>
    </>
  );
}
```

### As a link

With href it renders an anchor wearing the same skin: a button that navigates is a link, and the reader announces it as one.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return <Button variant="outline" href="/docs" trailingIcon="arrow-right">Read the docs</Button>;
}
```

### Share

share asks the browser whether it can share this link — feature detection, not device guessing. On a phone (and in Chrome, Edge or Safari on a computer) the device's share sheet opens, and closing it is not an error. Where the browser cannot share, the link is copied and "Link copied" appears under the button, at the button's own size. If copying fails, the link is shown selected for Ctrl+C.

```tsx
import {Button, IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button share={{url: "https://example.com/report", title: "Weekly report"}} leadingIcon="share-network">Share</Button>
      <IconButton icon="share-network" label="Share link" variant="secondary" share={{url: "https://example.com/report"}} />
    </>
  );
}
```

### Full width

Stretched to the container for a form footer or a narrow screen — only the width changes.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return <Button variant="primary" fullWidth>Continue</Button>;
}
```

### Brand hierarchy

The brand tone in three weights, like the destructive one: the fill for the main action, the outline and the ghost for brand actions that should not compete with it.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button variant="primary">Upgrade</Button>
      <Button variant="primary-outline">Compare plans</Button>
      <Button variant="primary-ghost">See pricing</Button>
    </>
  );
}
```

### Navigation item

nav is an appearance of its own, not a tone: a navigation item, muted at rest. variant="nav" is the shortcut for appearance="nav" with the neutral tone, so the two below draw the same.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button variant="nav">Overview</Button>
      <Button appearance="nav">Reports</Button>
    </>
  );
}
```

### A label that changes

When the label changes, only the letters that change rise in from a blur, the width follows on a spring, the arrow leaves forward, the spinner grows in and the check draws itself. Nothing to switch on: change the children and the icons. With reduced motion, it all changes at once.

```tsx
import {useState} from "react";
import {Button} from "@aurea-uds/react";

export function Example() {
  const [state, setState] = useState("idle");
  const publish = () => { setState("busy"); setTimeout(() => setState("done"), 1700); };   // your own request

  return (
    <Button
      loading={state === "busy"}
      leadingIcon={state === "done" ? "check" : undefined}
      trailingIcon={state === "idle" ? "arrow-right" : undefined}
      onPress={publish}
    >
      {state === "idle" ? "Publish" : state === "busy" ? "Publishing" : "Published"}
    </Button>
  );
}
```

### Hold to confirm

With onHoldConfirm the button acts only after it is held for holdDuration (1200 ms by default) — mouse, finger, Space or Enter. It fills while held; let go early and it springs back with a shake. A plain click does nothing, and the screen reader hears how to use it.

```tsx
import {useState} from "react";
import {Button} from "@aurea-uds/react";

export function Example() {
  const [deleted, setDeleted] = useState(false);

  return (
    <Button
      variant="danger-soft"
      leadingIcon={deleted ? "check" : "trash"}
      holdConfirmed={deleted}
      onHoldConfirm={() => setDeleted(true)}
    >
      {deleted ? "Deleted" : "Hold to delete"}
    </Button>
  );
}
```

### Keep the width

With keepWidth the button never gets narrower than it has been: the label changes and the width stays, so the form around it does not move. A wider label grows on the spring.

```tsx
import {useState} from "react";
import {Button} from "@aurea-uds/react";

export function Example() {
  const [done, setDone] = useState(false);

  return (
    <Button variant="primary" keepWidth onPress={() => setDone(true)}>
      {done ? "Done" : "Subscribe"}
    </Button>
  );
}
```

### Where a link opens

A report in a frame of its own, like a widget inside a page. target says where the link opens: _self here in the frame, _blank in a new tab, _parent and _top in place of this documentation page (with one frame the two do the same; they differ only when frames are nested). download saves the file instead of opening it: turn the switch off and the same link opens it in a new tab.

```tsx
import {useState} from "react";
import {Button, Cluster, Switch} from "@aurea-uds/react";

export function Example() {
  const [save, setSave] = useState(true);
  const next = "?page=2";

  return (
    <>
      <Cluster>
        <Button href={next} target="_self" trailingIcon="caret-right">Next page</Button>
        <Button variant="tertiary" href={next} target="_blank" trailingIcon="arrow-square-out">In a new tab</Button>
        <Button variant="tertiary" href={next} target="_parent">On the page around</Button>
        <Button variant="tertiary" href={next} target="_top">In the whole window</Button>
        <Button variant="tertiary" href="../llms.txt" target="_blank" download={save} leadingIcon="download-simple">The docs as text</Button>
      </Cluster>
      <Switch label="Save the file instead of opening it" checked={save} onCheckedChange={setSave} />
    </>
  );
}
```

### Two answers that share the row

grow gives each button an equal share of the row, whatever the length of its label: the two answers to one question weigh the same. Press one.

```tsx
import {useState} from "react";
import {Button, Card, Cluster, Stack, Text} from "@aurea-uds/react";

export function Example() {
  const [answer, setAnswer] = useState("");

  return (
    <Card>
      <Stack gap="normal">
        <Text type="h6">Discard the draft?</Text>
        <Text color="muted">{answer || "The changes since 10:40 will be lost."}</Text>
        <Cluster>
          <Button grow onPress={() => setAnswer("Kept. Keep writing.")}>Keep editing</Button>
          <Button grow variant="danger" onPress={() => setAnswer("Discarded.")}>Discard</Button>
        </Cluster>
      </Stack>
    </Card>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `primary \| secondary \| tertiary \| outline \| ghost \| primary-outline \| primary-ghost \| danger \| danger-outline \| danger-ghost \| link \| link-primary \| link-danger \| nav \| danger-soft` | primary | A shortcut for the (appearance, tone) pair; the two-axis API is appearance + tone. `secondary` is the neutral fill with the emphasis label (the brand color in the dark theme, the text color in the light one); `tertiary` the neutral fill with the plain label. With no variant, appearance or tone, the button is `primary`; passing only `appearance` or only `tone` keeps the other axis at the neutral fill. |
| `appearance` | `solid \| outline \| ghost \| link \| nav \| soft` | solid | How much weight the box carries. nav is an appearance of its own (a navigation item), not a tone. soft is the tone's light background with the tone's text. |
| `tone` | `neutral \| brand \| danger \| success \| warning \| info` | neutral | What the color means. Every tone works with every appearance, filled included — each has its own color and text pair per theme. |
| `size` | `xs \| sm \| md \| lg \| xl` | md | Height comes from the density tokens; the pill radius never changes. |
| `href` | `string` | — | Renders an <a> with the same skin. A button that navigates is a link. |
| `loading` | `boolean` | false | Shows the spinner in place of the leading icon, sets aria-busy and blocks interaction. The label stays. On the web a busy button KEEPS FOCUS: it is aria-disabled, not disabled, and the component blocks every activation (click, Enter, Space, form submission, onPress, onHoldConfirm and whatever a menu or dialog trigger puts on it); hover and focus still reach a Tooltip. In tests, expect aria-disabled="true", not toBeDisabled(). Only the server-rendered HTML, before React hydrates, uses disabled. On native the same: the spinner takes the icon color and size, the press is blocked and the screen reader hears busy. |
| `loadingText` | `string \| false` | — | The label while busy. Without it, the label stays, as always. With a string, it takes the place of the children while loading ("Saving…"): only the letters that change rise in, and the width follows on a spring. false: the label leaves and the button folds into a circle with only the spinner (the width springs to the height); the screen reader still hears the button's name. No effect with fullWidth or grow. Web and native. |
| `disabled` | `boolean` | false | Native disabled: the control leaves the tab order entirely. With href it becomes aria-disabled, since a link has no disabled state. USE IT WHEN THERE IS NOTHING TO EXPLAIN — measured on 2026-08-13, a disabled button cannot be focused, so a Tooltip hung on it is never read by anyone navigating with a keyboard, and wrapping it in a span (what other libraries document) fixes the pointer and not the keyboard, because the span comes in at tabIndex -1. |
| `aria-disabled` | `boolean` | — | Inert but REACHABLE: the control keeps its place in the tab order and announces itself as disabled, and this component blocks activation — click, Enter, Space, pointer and mouse handlers, and the arrow keys and typing a menu or select trigger listens to; Tab, Escape and the side arrows still pass. The attribute is semantics only, so leaving it to the browser would announce "disabled" on a button that still acts. Use it when there IS a why to tell, and put the why in a Tooltip, which now reaches. To hide an action the user cannot take, or show it inert with the reason, use AccessGate (web). Hiding a button is not security. |
| `leadingIcon` | `AureaIcon` | — | Glyph before the label — an icon name, as on the Icons page, or the app’s own drawing (a component that returns its <svg>), as Icon and IconButton take. |
| `trailingIcon` | `AureaIcon` | — | Glyph after the label — a name, or the app’s own drawing, as leadingIcon. |
| `leading` | `ReactNode` | — | A free slot before the label, ahead of `leadingIcon`: the logo of a service (“Sign in with …”), an image from the app. Aurea does not tint what goes in, so a third-party mark keeps its own color. The same name as on native. |
| `trailing` | `ReactNode` | — | The same free slot after the label, after `trailingIcon`: a count, a badge. |
| `type` | `button \| submit \| reset` | button | Deliberately not submit: a Cancel inside a form must not fire the main action. |
| `fullWidth` | `boolean` | false | Stretches to the container. Only the width changes — the pill radius is invariant. |
| `quiet` | `boolean` | false | Less weight: muted text one step smaller (12 on sm) — a site header's tool button. The box and the background stay the appearance's: use it with tertiary, ghost or outline, not with the primary button, where muted letters cannot be read on the brand color. |
| `kbd` | `string \| string[]` | — | Shortcut shown as a Kbd inside the button and announced with aria-keyshortcuts. A list (["Ctrl", "K"]) shows one key cap per key and announces the combination (Control+K). |
| `onPress` | `(e: MouseEvent) => void` | — | The press — the same name on the web and on native. It runs on a click and on Enter and Space. onClick still works, as an alias; with both, both run, onPress first. A disabled or loading button runs neither. |
| `grow` | `boolean` | false | In a row (Cluster), takes an equal share with the other buttons that also grow. `fullWidth` asks for the whole line instead. |
| `target` | `HTMLAttributeAnchorTarget` | — | Link attribute, only with `href`. |
| `rel` | `string` | — | Link attribute, only with `href`. |
| `download` | `boolean \| string` | — | Link attribute, only with `href`. |
| `render` | `ReactElement` | — | The element drawn instead of the <button>/<a> — your router's link, e.g. render={<Link href="/reports" />}. It receives the button's skin, content (icons, label, shortcut) and attributes; the destination is its own. Disabled or loading, its click is blocked too, like the disabled link. |
| `keepWidth` | `boolean` | false | The button never gets narrower than it has been: the label changes (Subscribe → Subscribed) and the width stays, so the form around it does not move. A wider label grows on the spring. |
| `share` | `{ url?: string; title?: string; text?: string }` | — | The button shares. It asks the browser whether it can share this link (navigator.canShare) — detecting the capability, not guessing the device. If it can (phones; Chrome, Edge and Safari on desktop), the device's share sheet opens, and cancelling is not an error. If it cannot, it copies the link and shows "Link copied" anchored to the button, at the button's size. If the copy fails, it says so and shows the link selected. The notice speaks to the screen reader. Without url, it is the page's address. Needs the AureaProvider (or aurea.js on the page) to give the notice; it emits [data-aurea-share], which aurea.js also reads. Only on a <button> (ignored with href or render). On native, the same name opens the system share sheet. |
| `glow` | `boolean` | — | A finish the app chooses: under the primary button, a soft glow in its own color at 40%. Focus is still the ring. Writes data-glow; the same attribute on a container (or <html>) covers the buttons inside, and glow={false} takes one out. On any other button it draws nothing. Web and native. |
| `ring` | `boolean` | — | A finish the app chooses: around a soft-filled button (soft and outline appearances), its tone at 30%, inside the edge. It is a line — the named exception to "no line", only when chosen. Writes data-ring, with the same container rule as glow. On native, the outline appearance (the tone at 16%). On any other button it draws nothing. |
| `onHoldConfirm` | `() => void` | — | Hold to confirm: the button acts only after it is held — mouse, finger, Space or Enter. It fills while held; releasing early springs back and shakes. When the hold completes, this is called (a plain click does nothing). The label after confirming is the app's: change the children, and the leadingIcon to `check`, which draws itself. On native, it vibrates. |
| `holdDuration` | `number` | 1200 | How long to hold, in milliseconds. |
| `holdConfirmed` | `boolean` | — | The confirmed state, controlled: `false` empties the button again. Without it, the button confirms once. |
