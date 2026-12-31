# Chip

Another name for Badge, for those who know this piece as a chip. Identical in everything: the same props, the same look, the same behavior.

## Usage

```tsx
import {Chip} from "@aurea-uds/react";
```

```tsx
import {Chip, Cluster} from "@aurea-uds/react";

export function Example() {
  return (
    <Cluster>
      <Chip tone="success">Paid</Chip>
      <Chip tone="brand" emphasis="solid">New</Chip>
      <Chip tone="blue">Design</Chip>
    </Cluster>
  );
}
```

## Examples

### Every tone, in three groups

Six tones say how things are, four say what a process is doing, and eight are categories with no meaning of their own. The word inside carries the meaning, never the color alone.

```tsx
import {Chip, Cluster, Stack} from "@aurea-uds/react";

export function Example() {
  return (
    <Stack gap="normal">
      <Cluster>
        <Chip tone="neutral">Draft</Chip>
        <Chip tone="primary">New</Chip>
        <Chip tone="info">Note</Chip>
        <Chip tone="success">Paid</Chip>
        <Chip tone="warning">Due soon</Chip>
        <Chip tone="danger">Overdue</Chip>
      </Cluster>
      <Cluster>
        <Chip tone="running">Running</Chip>
        <Chip tone="paused">Paused</Chip>
        <Chip tone="offline">Offline</Chip>
        <Chip tone="review">In review</Chip>
      </Cluster>
      <Cluster>
        <Chip tone="red">Billing</Chip>
        <Chip tone="orange">Support</Chip>
        <Chip tone="green">Growth</Chip>
        <Chip tone="teal">Data</Chip>
        <Chip tone="cyan">Infra</Chip>
        <Chip tone="blue">Design</Chip>
        <Chip tone="violet">Research</Chip>
        <Chip tone="pink">Brand</Chip>
      </Cluster>
    </Stack>
  );
}
```

### Emphasis, dot, fit and ring

Chip takes every prop of Badge, and the Badge page explains each one. flat is the soft tone without the line around it; outline is the contour; dot adds a status dot. In a column a chip follows the column's width, and fit="content" keeps it as wide as its text. ring is a finish: ring={false} takes it out of one chip inside a container with data-ring.

```tsx
import {Chip, Cluster, Stack} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Cluster>
        <Chip tone="success" emphasis="flat">Flat</Chip>
        <Chip tone="success" emphasis="outline">Outline</Chip>
        <Chip tone="success" dot>Online</Chip>
      </Cluster>
      <Stack>
        <Chip tone="info">Follows the column</Chip>
        <Chip tone="info" fit="content">As wide as its text</Chip>
      </Stack>
      <Cluster>
        <Chip tone="brand" ring>With ring</Chip>
      </Cluster>
      <Cluster data-ring="true">
        <Chip tone="warning">Review</Chip>
        <Chip tone="warning" ring={false}>Without ring</Chip>
      </Cluster>
    </>
  );
}
```

### A count on the corner: zero, and hidden

With anchor, the chip is the count on the corner of something else. It disappears at zero; showZero keeps a 0. invisible hides the count without moving the button — while it loads, for example. Add orders, ship them all, and turn the two switches.

```tsx
import {useState} from "react";
import {Button, Chip, IconButton, Switch} from "@aurea-uds/react";

export function Example() {
  const [items, setItems] = useState(2);
  const [zero, setZero] = useState(false);
  const [hidden, setHidden] = useState(false);

  return (
    <>
      <Chip anchor="top-end" count={items} showZero={zero} invisible={hidden} tone="brand" emphasis="solid">
        <IconButton icon="package" variant="secondary" label={`Orders, ${items} to ship`} />
      </Chip>
      <Button variant="secondary" size="sm" onPress={() => setItems((n) => n + 1)}>An order arrives</Button>
      <Button variant="secondary" size="sm" onPress={() => setItems(0)}>Ship them all</Button>
      <Switch label="Show zero" checked={zero} onCheckedChange={setZero} />
      <Switch label="Hide the count" checked={hidden} onCheckedChange={setHidden} />
    </>
  );
}
```

### Any corner, and a round parent

anchor hangs the chip on any of the four corners. On a round parent, anchorShape="circle" pulls it back onto the circle, so it does not float off the edge. The count goes in the button's name.

```tsx
import {Avatar, Chip, IconButton} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Chip anchor="top-start" count={3} emphasis="solid" tone="danger">
        <IconButton icon="bell" variant="secondary" label="Alerts, 3 unread" />
      </Chip>
      <Chip anchor="bottom-end" count={5} emphasis="solid" tone="danger">
        <IconButton icon="bell" variant="secondary" label="Messages, 5 unread" />
      </Chip>
      <Chip anchor="bottom-start" count={2} emphasis="solid" tone="danger">
        <IconButton icon="bell" variant="secondary" label="Tasks, 2 open" />
      </Chip>
      <Chip anchor="top-end" anchorShape="circle" dot emphasis="solid" tone="success">
        <Avatar alt="Ana Prado" fallback="AP" />
      </Chip>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `neutral \| primary \| info \| success \| warning \| danger \| running \| paused \| offline \| review \| red \| orange \| green \| teal \| cyan \| blue \| violet \| pink` | neutral | Tone of the label. The four operational ones exist because the state of a job is metadata as often as it is a condition; when it is a condition standing on its own, use Status. The eight color names (red, orange, green, teal, cyan, blue, violet, pink) are CATEGORIES, not states — they mark a group (a section, a type of item) and say nothing about health. They skip yellow, which belongs to the brand, and pass AA in both themes in all three emphases. Pair the color with a word or a leading icon: color alone is never the label. |
| `tone` | `BadgeVariant` | — | The color, with the native package's name — the same names on web and native. The same axis as variant; it wins when both are given. `brand` is the name of the yellow, as in `Button`; `primary` still works, as an alias. |
| `emphasis` | `soft \| outline \| solid \| flat` | soft | How loud the tone is. `soft` is the tinted pill you already know; `outline` is contour only; `solid` fills with the accent and is what a notification counter wants. All 36 combinations of variant × emphasis × theme were measured for contrast — the lowest is 5.6:1, and the skin spec keeps it that way. flat is the soft tone without the line around it. |
| `size` | `xs \| sm \| md \| lg` | md | `md` is the historical size and did not move, so nothing that already uses Badge changed. `xs` (16px, borderless) is the counter that rides on an icon — it is what BottomNav asks for; `sm` sits between them; `lg` is for a standalone label. Every size is its OWN class, never a contextual override: `geometry.spec` holds `.badge` to one height per page, and a rule that shrank it by context reproved — correctly. ANCHORED (with `anchor`), the badge is the 16px counter until you choose a size: then `sm` is 16, `md` 28 and `lg` 32, as in the native package, with a single digit drawn as a circle. |
| `dot` | `boolean` | false | A status dot before the text, inheriting the current color. With `anchor` and nothing to show, the dot IS the badge — the plain 8px mark that means "something new". |
| `leading / trailing` | `ReactNode` | — | A glyph before or after the text. They take a NODE, not an icon name, and that is a boundary decision, not laziness: Icon reads the sprite through a hook, so importing it here would drag this module to the client and undo the 118.5 KB that keeping it on the server saved. |
| `image / imageAlt` | `string` | — | A round picture at the start — an avatar or a flag. Empty alt when it is decorative, which is the usual case beside a name. |
| `count / max / showZero` | `number / number / boolean` | — / 99 / false | Numeric content. Over `max` it reads `99+`. Zero hides itself unless `showZero`, because an empty inbox does not deserve a mark. `formatBadgeCount(count, max)` is exported so the accessible name can say the same string the eye sees. |
| `fit` | `"auto" \| "content"` | "auto" | `content` keeps the badge as wide as its text even inside a column. The default follows the container, and that was measured: `.stack` declares no `align-items`, so a badge inside it stretches (300 px in a 300 px column, 55 px loose in a block). Implemented as `inline-size: fit-content`, not `align-self`, so a badge in a row keeps its vertical centring. Ignored with `anchor`. The native Badge takes the same prop. |
| `anchor` | `top-end \| top-start \| bottom-end \| bottom-start` | — | Switches to the OVERLAY shape: `children` becomes the thing being decorated (a bell, an avatar, a menu row) and the badge hangs off that corner. Without it, `children` is the pill's content and nothing about the old usage changes. |
| `anchorShape` | `square \| circle` | square | `circle` pulls the badge 14% back into the corner. Without it a counter on a round avatar floats off the edge. |
| `invisible` | `boolean` | false | Hides the overlay without moving the child. Use it when the count is loading rather than absent. |
| `children` | `ReactNode` | — | The label — or, with `anchor`, the element being decorated. Short by construction: it is a pill, and a badge that wraps to a second line is a sentence in the wrong component. |
| `badgeContent` | `ReactNode` | — | What the overlay shows when it is not a number. Named after a reference library's prop and not `content`, which collides with the HTML attribute of that name. |
| `ring` | `boolean` | — | A finish the app chooses: around a badge that is not solid, its tone at 30%, inside the edge — it never changes the size. It is a line — the named exception to "no line", only when chosen. Writes data-ring; the same attribute on a container (or <html>) covers the badges inside, and ring={false} takes one out. On solid it draws nothing. Web and native. |
