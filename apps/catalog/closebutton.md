# CloseButton

CloseButton is the small round button that closes a notice, a panel or a dialog: a 24 circle on the neutral fill with a 16 X in the Bold stroke. It names itself — "Close", or "Fechar" with the Portuguese strings — so a bare `<CloseButton />` is never a mute control.

## Usage

```tsx
import {CloseButton} from "@aurea-uds/react";
```

```tsx
import {CloseButton} from "@aurea-uds/react";

export function Example() {
  return <CloseButton onClick={close} />;
}
```

- The accessible name comes by itself; pass `label` to say what closes when a screen has more than one.

- A 24 circle with a 16 glyph, so it sits in a title row without making it taller.

- On touch the circle stays 24 and the target grows to 44 around it, invisibly.

- Darkens on hover and shrinks a little when pressed, like every Aurea button.

- `children` replaces the X when a closing action needs another glyph.

## Examples

### In a title row

At the end of a card's title row. The `label` says what closes.

```tsx
import {Card, CloseButton, Text} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <div style={{display: "flex", alignItems: "center", justifyContent: "space-between"}}>
        <strong>Backup finished</strong>
        <CloseButton label="Close notice" onClick={close} />
      </div>
      <Text color="muted">Photos were saved at 22:40.</Text>
    </Card>
  );
}
```

### Disabled

When closing is not possible yet — while a save is still running, for example.

```tsx
import {CloseButton} from "@aurea-uds/react";

export function Example() {
  return <CloseButton disabled />;
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | strings.close | The accessible name. Defaults to "Close" ("Fechar" in ptBR); pass what closes when there is more than one on the screen, e.g. "Close notice". |
| `children` | `ReactNode` | the X (Bold) | Replaces the X, as in the reference. Keep it a 16 glyph. |
| `onPress` | `(e: MouseEvent) => void` | — | What closing does — the same name on the web and on native. onClick still works, as an alias; with both, both run, onPress first. |
| `onClick` | `MouseEventHandler` | — | An alias of onPress, kept for compatibility. |
| `disabled` | `boolean` | false | Disables the button; it leaves the focus order. |
| `keepWidth` | `boolean` | false | From Button: when the label changes, the width never shrinks (the widest it has been stays as its minimum). |
