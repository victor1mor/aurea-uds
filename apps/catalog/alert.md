# Alert

Inline message that stays in context.

## Usage

```tsx
import {Alert} from "@aurea-uds/react";
```

```tsx
import {Alert, Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Alert tone="info" title="Heads up">Contextual information.</Alert>
      <Alert tone="danger" title="Upload failed">The file exceeds 10 MB.</Alert>
      <Alert title="You have 2 credits left" action={<Button variant="tertiary">Upgrade</Button>}>
        Get a paid plan for more credits
      </Alert>
    </>
  );
}
```

## Examples

### Variants

How serious it is. danger interrupts the screen reader (role=alert); the others wait for a pause (role=status).

```tsx
import {Alert} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Alert tone="info">A info alert.</Alert>
      <Alert tone="success">A success alert.</Alert>
      <Alert tone="warning">A warning alert.</Alert>
      <Alert tone="danger">A danger alert.</Alert>
      <Alert tone="brand">A brand alert.</Alert>
    </>
  );
}
```

### Appearance

card is the card surface, the default. soft fills the alert with the state color at 14%, with no shadow and the body at 16 in the text color.

```tsx
import {Alert} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Alert appearance="card">A card alert.</Alert>
      <Alert appearance="soft">A soft alert.</Alert>
    </>
  );
}
```

### Every state

What is happening, apart from how serious it is. Without children, the alert says the state in words of its own.

```tsx
import {Alert} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Alert state="stale" />
      <Alert state="partial" />
      <Alert state="degraded" />
      <Alert state="offline" />
      <Alert state="waiting_user" />
      <Alert state="waiting_approval" />
      <Alert state="waiting_dependency" />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `neutral \| info \| success \| warning \| danger \| accent` | neutral | Tone and, with it, the live region: `danger` renders role="alert", which interrupts the screen reader; the others render role="status", which waits for a pause. `neutral` (the default) paints the icon and the title in the text color. `accent` uses Aurea's link color. The state color paints the icon and the title, on the card surface. Color is never the only signal — what carries the meaning is the text. `brand` is the same notice as `accent`, which still works, as an alias. |
| `variant` | `neutral \| info \| success \| warning \| danger \| accent` | neutral | Deprecated: use `tone`. Still works, as an alias; with both, `tone` wins. |
| `title` | `ReactNode` | — | Rendered as a <strong> above the body. Optional on purpose: a one-line alert reads better without one. |
| `children` | `ReactNode` | — | The message. An Alert stays in the reading flow, in context — a page-width warning is a Banner and a transient one is a Toast. |
| `state` | `waiting_user \| waiting_approval \| waiting_dependency \| offline \| stale \| partial \| degraded` | — | Universal state (Part J) — an axis of its own alongside `variant`, because the two answer different questions: `variant` is how serious this is, `state` is what is happening. Merging them would put “out of date” next to “danger” and force the caller to pick one. It sets `data-state`, derives the severity when no `variant` is given — waiting states inform, the rest warn, and none of the seven is `danger`, because in all seven the screen still works — and supplies the message when there are no children. |
| `icon` | `IconName` | — | Overrides the glyph. The icon is a FUNCTION of the variant by default, because a system that makes you remember which glyph means "danger" ends up with four answers to the same question. |
| `action` | `ReactNode` | — | The alert's button (Upgrade, Undo): after the text and before the X, in the middle; on a phone (below 640) it goes under the text, in the same column. On React Native it always sits under the text, in its column, outside the group the screen reader reads as one. |
| `appearance` | `card \| soft` | card | The skin. card is the card surface with its shadow, the state color on the icon and the title. soft is the state color at 14% behind the whole alert, no shadow, with the body in the text color at 16 and the title in bold. Under the Aurea Ember brand, soft keeps the card skin. Web and React Native. |
| `onDismiss` | `() => void` | — | Shows the X (the CloseButton) and is called when it is pressed. |
