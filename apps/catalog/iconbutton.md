# IconButton

IconButton is a Button whose whole label is a glyph. The `label` prop is required and becomes the accessible name — an icon carries no text, so without it the control is mute to a screen reader. That requirement is the reason this component exists instead of a Button you happen to fill with an Icon.

## Usage

```tsx
import {IconButton} from "@aurea-uds/react";
```

```tsx
import {IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <IconButton icon="pencil-simple" label="Edit" />
      <IconButton icon="copy" label="Duplicate" variant="outline" />
      <IconButton icon="gear" label="Settings" variant="secondary" />
      <IconButton icon="trash" label="Delete" variant="danger-ghost" />
    </>
  );
}
```

- label is required, not optional: the API refuses to let you ship a nameless control.

- Square target — the width follows the same density token as the height, at every size.

- Softly squared, not pill: a round-ended square would read as a dot next to a text button.

- Every Button variant and state applies, including loading and href.

- Pair it with Tooltip when the glyph alone is not obvious; the tooltip repeats the label.

## Examples

### Sizes

Five square targets. The glyph keeps its own scale; the box grows with the density token.

```tsx
import {IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <IconButton icon="plus" label="Add" size="xs" />
      <IconButton icon="plus" label="Add" size="sm" />
      <IconButton icon="plus" label="Add" />
      <IconButton icon="plus" label="Add" size="lg" />
      <IconButton icon="plus" label="Add" size="xl" />
    </>
  );
}
```

### With tooltip

When the glyph is not self-evident, the tooltip says the same words as the label — never different ones. Point at the button, or reach it with Tab, to see the balloon.

```tsx
import {IconButton, Tooltip} from "@aurea-uds/react";

export function Example() {
  return (
    <Tooltip content="Duplicate">
      <IconButton icon="copy" label="Duplicate" />
    </Tooltip>
  );
}
```

### Toggle

An icon button that stays on (a pinned view, a muted channel, a starred row) is a Toggle with only an icon.

```tsx
import {Toggle} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Toggle icon="star" label="Star" variant="ghost" defaultPressed />
      <Toggle icon="push-pin" label="Pin" variant="ghost" />
    </>
  );
}
```

### Loading and disabled

Busy replaces the glyph with the spinner and sets aria-busy; disabled keeps the target in place.

```tsx
import {IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <IconButton icon="floppy-disk" label="Save" loading />
      <IconButton icon="floppy-disk" label="Save" disabled />
    </>
  );
}
```

### Row of actions

Grouped, they get one accessible name for the set — the classic end of a table row.

```tsx
import {ButtonGroup, IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <ButtonGroup label="Row actions">
      <IconButton icon="eye" label="Open" />
      <IconButton icon="pencil-simple" label="Edit" />
      <IconButton icon="trash" label="Delete" variant="danger-ghost" />
    </ButtonGroup>
  );
}
```

### Appearances

How much weight the circle carries, from the fill to the bare glyph. nav is the navigation item.

```tsx
import {IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <IconButton icon="star" label="Appearance solid" appearance="solid" />
      <IconButton icon="star" label="Appearance soft" appearance="soft" />
      <IconButton icon="star" label="Appearance outline" appearance="outline" />
      <IconButton icon="star" label="Appearance ghost" appearance="ghost" />
      <IconButton icon="star" label="Appearance link" appearance="link" />
      <IconButton icon="star" label="Appearance nav" appearance="nav" />
    </>
  );
}
```

### Tones

What the color means; every tone works with every appearance. Here, solid.

```tsx
import {IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <IconButton icon="star" label="Tone neutral" appearance="solid" tone="neutral" />
      <IconButton icon="star" label="Tone brand" appearance="solid" tone="brand" />
      <IconButton icon="star" label="Tone info" appearance="solid" tone="info" />
      <IconButton icon="star" label="Tone success" appearance="solid" tone="success" />
      <IconButton icon="star" label="Tone warning" appearance="solid" tone="warning" />
      <IconButton icon="star" label="Tone danger" appearance="solid" tone="danger" />
    </>
  );
}
```

### Every shortcut

variant is the short name for an (appearance, tone) pair — the same list as Button.

```tsx
import {IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <IconButton icon="star" label="Variant primary" variant="primary" />
      <IconButton icon="star" label="Variant secondary" variant="secondary" />
      <IconButton icon="star" label="Variant tertiary" variant="tertiary" />
      <IconButton icon="star" label="Variant outline" variant="outline" />
      <IconButton icon="star" label="Variant ghost" variant="ghost" />
      <IconButton icon="star" label="Variant link" variant="link" />
      <IconButton icon="star" label="Variant nav" variant="nav" />
      <IconButton icon="star" label="Variant primary-outline" variant="primary-outline" />
      <IconButton icon="star" label="Variant primary-ghost" variant="primary-ghost" />
      <IconButton icon="star" label="Variant link-primary" variant="link-primary" />
      <IconButton icon="star" label="Variant danger" variant="danger" />
      <IconButton icon="star" label="Variant danger-soft" variant="danger-soft" />
      <IconButton icon="star" label="Variant danger-outline" variant="danger-outline" />
      <IconButton icon="star" label="Variant danger-ghost" variant="danger-ghost" />
      <IconButton icon="star" label="Variant link-danger" variant="link-danger" />
    </>
  );
}
```

### Every size

The control scale; on a touch screen every size keeps a 44 target.

```tsx
import {IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <IconButton icon="star" label="Size xs" size="xs" variant="secondary" />
      <IconButton icon="star" label="Size sm" size="sm" variant="secondary" />
      <IconButton icon="star" label="Size md" size="md" variant="secondary" />
      <IconButton icon="star" label="Size lg" size="lg" variant="secondary" />
      <IconButton icon="star" label="Size xl" size="xl" variant="secondary" />
    </>
  );
}
```

### Finishes

The Button's finishes, chosen by the app: glow under the primary one, ring around a soft-filled one.

```tsx
import {IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <IconButton icon="plus" label="Add" variant="primary" glow />
      <IconButton icon="star" label="Favorite" appearance="soft" tone="brand" ring />
    </>
  );
}
```

### Finishes for a whole area

data-glow and data-ring on a container turn a finish on for every button inside; the button with its own prop wins, so glow={false} or ring={false} keeps one out. quiet mutes the glyph. Press the buttons and flip the switches.

```tsx
import {useState} from "react";
import {Cluster, IconButton, Switch} from "@aurea-uds/react";

export function Example() {
  const [glow, setGlow] = useState(true);
  const [ring, setRing] = useState(true);

  return (
    <>
      <Cluster data-glow={String(glow)} data-ring={String(ring)}>
        <IconButton variant="primary" icon="plus" label="Add" onPress={add} />
        <IconButton appearance="soft" tone="brand" icon="star" label="Favorite" onPress={favorite} />
        <IconButton appearance="soft" tone="brand" ring={false} icon="bell" label="Alerts" onPress={alerts} />
        <IconButton variant="primary" glow={false} icon="check" label="Done" onPress={done} />
        <IconButton quiet icon="gear" label="Settings" onPress={openSettings} />
      </Cluster>
      <Switch label="Glow in the area" checked={glow} onCheckedChange={setGlow} />
      <Switch label="Ring in the area" checked={ring} onCheckedChange={setRing} />
    </>
  );
}
```

### Wide icon buttons

grow shares a row equally between icon buttons, and fullWidth takes the whole line — the attach row and the send button of a chat on a phone. The glyph stays in the middle. Press them.

```tsx
import {useState} from "react";
import {Card, Cluster, IconButton, Stack, Text} from "@aurea-uds/react";

export function Example() {
  const [last, setLast] = useState("Nothing attached yet.");

  return (
    <Card>
      <Stack gap="normal">
        <Text color="muted">{last}</Text>
        <Cluster>
          <IconButton grow variant="secondary" icon="camera" label="Take a photo" onPress={() => setLast("Camera opened.")} />
          <IconButton grow variant="secondary" icon="image" label="Pick an image" onPress={() => setLast("Gallery opened.")} />
          <IconButton grow variant="secondary" icon="microphone" label="Record audio" onPress={() => setLast("Recording…")} />
        </Cluster>
        <IconButton fullWidth variant="primary" icon="paper-plane-tilt" label="Send" onPress={() => setLast("Sent.")} />
      </Stack>
    </Card>
  );
}
```

### Where a link opens

A report in a frame of its own, like a widget inside a page. target says where the link opens: _self here in the frame, _blank in a new tab, _parent and _top in place of this documentation page (with one frame the two do the same; they differ only when frames are nested). download saves the file instead of opening it: turn the switch off and the same link opens it in a new tab.

```tsx
import {useState} from "react";
import {Cluster, IconButton, Switch} from "@aurea-uds/react";

export function Example() {
  const [save, setSave] = useState(true);
  const next = "?page=2";

  return (
    <>
      <Cluster>
        <IconButton href={next} target="_self" icon="caret-right" label="Next page" />
        <IconButton href={next} target="_blank" icon="arrow-square-out" label="In a new tab" />
        <IconButton href={next} target="_parent" icon="arrow-up-left" label="On the page around" />
        <IconButton href={next} target="_top" icon="arrows-out" label="In the whole window" />
        <IconButton href="../llms.txt" target="_blank" download={save} icon="download-simple" label="The docs as text" />
      </Cluster>
      <Switch label="Save the file instead of opening it" checked={save} onCheckedChange={setSave} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | REQUIRED. Becomes aria-label: an icon with no text has no accessible name without it. |
| `icon` | `AureaIcon` | — | Glyph, an icon name as on the Icons page — or the app's own drawing (a component that returns its <svg>), as Icon takes. Same name on native, where `name` is also accepted (the older name). |
| `variant` | `ButtonVariant \| danger-soft` | ghost | Same variants as Button. Ghost by default, so a row of them stays quiet. `secondary` is the neutral fill with the emphasis label (the brand color in the dark theme, the text color in the light one); `tertiary` the neutral fill with the plain label. |
| `appearance` | `solid \| outline \| ghost \| link \| nav \| soft` | ghost | Inherited from Button. How much weight the box carries; the default here is ghost. |
| `tone` | `neutral \| brand \| danger \| success \| warning \| info` | neutral | Inherited from Button. What the color means; every combination exists. |
| `onPress` | `(e: MouseEvent) => void` | — | Inherited from Button. The press — the same name on the web and on native; onClick still works, as an alias, and with both, both run, onPress first. |
| `size` | `xs \| sm \| md \| lg \| xl` | md | Square target: the width follows the same density token as the height. |
| `loading` | `boolean` | false | Spinner in place of the glyph, aria-busy set, interaction blocked. On the web the button KEEPS FOCUS: it is aria-disabled, not disabled, and nothing that would activate it passes (click, Enter, Space, form submission, a menu or dialog trigger). In tests, expect aria-disabled="true", not toBeDisabled(). |
| `href` | `string` | — | Renders an anchor with the same skin, like Button. |
| `leadingIcon` | `AureaIcon` | — | A second glyph before the main one. Rare on an icon button, and it is here because the type is shared with Button. |
| `trailingIcon` | `AureaIcon` | — | A glyph after the main one — a chevron on a button that opens a menu, for instance. |
| `kbd` | `string \| string[]` | — | Shows the shortcut inside the button AND announces it with aria-keyshortcuts. Showing it without announcing would be decoration. A list (["Ctrl", "K"]) shows one key cap per key and announces the combination (Control+K). |
| `fullWidth` | `boolean` | false | Fills the width of the container instead of hugging the glyph. |
| `grow` | `boolean` | false | In a row (Cluster), takes an equal share with the other buttons that also grow. `fullWidth` asks for the whole line instead. |
| `target` | `HTMLAttributeAnchorTarget` | — | Link attribute, only with `href`. |
| `rel` | `string` | — | Link attribute, only with `href`. |
| `download` | `boolean \| string` | — | Link attribute, only with `href`. |
| `render` | `ReactElement` | — | The element drawn instead of the <button>/<a> — your router's link, e.g. render={<Link href="/reports" />}. It receives the button's skin, content (icons, label, shortcut) and attributes; the destination is its own. Disabled or loading, its click is blocked too, like the disabled link. |
| `share` | `{ url?: string; title?: string; text?: string }` | — | The button shares. It asks the browser whether it can share this link (navigator.canShare) — detecting the capability, not guessing the device. If it can (phones; Chrome, Edge and Safari on desktop), the device's share sheet opens, and cancelling is not an error. If it cannot, it copies the link and shows "Link copied" anchored to the button, at the button's size. If the copy fails, it says so and shows the link selected. The notice speaks to the screen reader. Without url, it is the page's address. Needs the AureaProvider (or aurea.js on the page) to give the notice; it emits [data-aurea-share], which aurea.js also reads. Only on a <button> (ignored with href or render). On native, the same name opens the system share sheet. |
| `quiet` | `boolean` | false | Less weight: muted text one step smaller — the Button's quiet. |
| `glow` | `boolean` | — | A finish the app chooses: under the primary button, a soft glow in its own color at 40%. Focus is still the ring. Writes data-glow; the same attribute on a container (or <html>) covers the buttons inside, and glow={false} takes one out. On any other button it draws nothing. Web and native. |
| `ring` | `boolean` | — | A finish the app chooses: around a soft-filled button (soft and outline appearances), its tone at 30%, inside the edge. It is a line — the named exception to "no line", only when chosen. Writes data-ring, with the same container rule as glow. On native, the outline appearance (the tone at 16%). On any other button it draws nothing. |
