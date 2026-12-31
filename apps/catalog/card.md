# Card

Floating surface that groups related content.

## Usage

```tsx
import {Card} from "@aurea-uds/react";
```

```tsx
import {Button, Card} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>A floating surface</Card.Title>
        <Card.Description>Radius 22px, no line, no shadow stack.</Card.Description>
      </Card.Header>
      <Card.Content>
        <p>The parts are optional: a card can hold anything.</p>
      </Card.Content>
      <Card.Footer>
        <Button variant="primary">Save</Button>
        <Button variant="tertiary">Cancel</Button>
      </Card.Footer>
    </Card>
  );
}
```

## Examples

### Variants

base is the floating surface, with the small surface shadow (every card has it, except inset, outline and brand); interactive answers the pointer; inset sinks into the page; outline is the one card with a line; selected and danger mark a state; contrast is the dark theme inside the card; brand is the card in the brand color, always with its button (action), the same card as fill="brand"; variant is the React Native name.

```tsx
import {Button, Card} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Card variant="base">variant base</Card>
      <Card variant="raised">variant raised</Card>
      <Card variant="interactive" render={<a href="#" />}>variant interactive</Card>
      <Card variant="inset">variant inset</Card>
      <Card variant="outline">variant outline</Card>
      <Card variant="selected">variant selected</Card>
      <Card variant="danger">variant danger</Card>
      <Card variant="contrast">variant contrast</Card>
      <Card variant="brand" action={<Button tone="neutral">Upgrade</Button>}>variant brand</Card>
    </>
  );
}
```

### Brand fill

fill="brand" paints the whole card in the brand color, with the ink on top — for the one card that leads a row.

```tsx
import {Card} from "@aurea-uds/react";

export function Example() {
  return (
    <Card fill="brand">
      <Card.Title>Props</Card.Title>
      <Card.Description>appearance, tone, variant, size</Card.Description>
    </Card>
  );
}
```

### A clickable card you cannot open yet

disabled on the interactive card dims it, the press does nothing and a link does not navigate; the screen reader hears it as unavailable, and it stays in the Tab order. The same prop as the native package.

```tsx
import {Card} from "@aurea-uds/react";

export function Example() {
  return (
    <Card variant="interactive" disabled render={<a href="/reports" />}>
      <strong>Reports</strong>
      <p>Available on the Team plan.</p>
    </Card>
  );
}
```

### A photo to the edge

padding="none" lets the media reach the edges; the 22 corner stays and clips it. Like the photo.

```tsx
import {useState} from "react";
import {Card, Cluster, IconButton, Text} from "@aurea-uds/react";

export function Example() {
  const [liked, setLiked] = useState(false);

  return (
    <Card padding="none">
      <Card.Media><img src={photo} alt="A mountain lake at dawn" /></Card.Media>
      <Cluster>
        <Text weight="semibold">Lake Tahoe, 6:10</Text>
        <IconButton icon="heart" label={liked ? "Unlike" : "Like"} onPress={() => setLiked(!liked)} />
      </Cluster>
    </Card>
  );
}
```

### A list with the photo beside

orientation="horizontal" puts Card.Media on the left at thumbnail width and the content beside it — a list of articles. Save one for later.

```tsx
import {Button, Card, Stack, Text} from "@aurea-uds/react";

export function Example() {
  return (
    <Card orientation="horizontal">
      <Card.Media><img src={thumbnail} alt="" /></Card.Media>
      <Stack gap="tight">
        <Text weight="semibold">Packing for a week of rain</Text>
        <Text color="muted">6 min read</Text>
        <Button size="sm" appearance="soft" onPress={save}>{saved ? "Saved" : "Save for later"}</Button>
      </Stack>
    </Card>
  );
}
```

### A danger stroke on top

accent="danger" draws the red stroke over a declined payment; the title still says what happened, so the color adds nothing a reader needs. Try again: the stroke turns to success.

```tsx
import {useState} from "react";
import {Button, Card, Text} from "@aurea-uds/react";

export function Example() {
  const [state, setState] = useState("failed");
  const retry = () => { setState("busy"); setTimeout(() => setState("paid"), 1500); };   // your own request

  return (
    <>
      {state === "paid" ? (
        <Card accent="success">
          <Text weight="semibold">Payment received</Text>
        </Card>
      ) : (
        <Card accent="danger">
          <Text weight="semibold">The payment was declined</Text>
          <Button variant="primary" loading={state === "busy"} onPress={retry}>Try again</Button>
        </Card>
      )}
    </>
  );
}
```

### Cards that rise

lift, with variant="interactive": the card rises on hover instead of changing its fill. Point at a plan and choose it.

```tsx
import {useState} from "react";
import {Card, Grid, Stack, Text} from "@aurea-uds/react";

export function Example() {
  const [plan, setPlan] = useState("");

  return (
    <Grid minColumnWidth="xs">
      {[["Starter", "$0"], ["Team", "$12"], ["Business", "$29"]].map(([name, price]) => (
        <Card key={name} variant="interactive" lift render={<button type="button" onClick={() => setPlan(name)} />}>
          <Stack gap="tight">
            <Text weight="semibold">{name}</Text>
            <Text color="muted">{price} a month</Text>
          </Stack>
        </Card>
      ))}
    </Grid>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `base \| raised \| interactive \| inset \| outline \| selected \| danger \| contrast \| brand` | base | Which surface it is. `interactive` is the only one that answers the pointer, so use it only when the whole card really is a target; `inset` recesses instead of floating, which is what a panel inside a card wants. `contrast` stands out from the screen in both themes: in the light theme it is the dark theme's card, with no outline; in the dark theme it is the regular card with a yellow outline. Inside it the whole dark theme applies (data-theme="dark" on the card), so every child adjusts by itself. Do not use it in a list of choices: in the dark theme its outline is close to `selected`. `outline` has no fill of its own — it takes the color of whatever it sits on — and keeps only the line around it: the big showcase box of a documentation home page. `brand` is the card painted in the brand color — the same as `fill="brand"`, with the name the native card uses. Every card except `inset`, `outline` and the brand one has the small surface shadow (--shadow-sm). |
| `children` | `ReactNode` | — | The content. Padding comes from --card-pad and the 22px radius from --radius-card; neither is a prop, because the floating surface is the identity of the system. |
| `render` | `ReactElement` | — | The ELEMENT the card renders as, with the Aurea surface merged into it. Required when variant is "interactive": a card that is a target has to be a real target — <button> for an action, <a href> for navigation — and only you know which. tabIndex on a <div> would give focus with no role, no key and no accessible name. |
| `onPress` | `MouseEventHandler` | — | The press — the same name as on native. It goes to the element of render, together with onClick, which still works as an alias; with both, both run, onPress first. |
| `accent` | `brand \| success \| info \| warning \| danger` | — | A color stroke on the top edge, --accent-width (4) tall, in the tone's FILL color, the same in both themes. It is decoration: the card's own title says the subject, so the stroke carries no information of its own. The other sides keep the regular 1px border, and the stroke wins over `selected`, `danger` and the `contrast` outline. |
| `fill` | `"brand"` | — | Paints the whole card in the brand color, with the ink on top (--primary-foreground): the title, the supporting text and anything that reads the card color follow. The accent stroke is hidden (brand on brand); an interactive card keeps the color under the pointer. Under the Aurea Ember brand, the card stays a regular card. `variant="brand"` is the same card, with the native name. |
| `action` | `ReactNode` | — | Required when variant is "brand": what the person does here — a Button, a field. It sits under the content, 12px below it. The brand card is never a target as a whole (no render, no onPress): brand yellow means "act here", and the action is the button inside — the same rule as on native. The `fill="brand"` alias keeps working without it. |
| `padding` | `"normal" \| "none"` | "normal" | none removes the inner padding so media bleeds to the edge; the 22 radius stays and clips the media. |
| `orientation` | `"vertical" \| "horizontal"` | "vertical" | `horizontal` is the list mode: Card.Media on the left at thumbnail width (96, --space-24) and the content beside it. |
| `lift` | `boolean` | false | With `variant="interactive"`, the card RISES on hover: it lifts 4px and takes a medium shadow, instead of changing its fill. Still for people who ask for less motion. Web only; on the other variants it does nothing. |
| `Card.Media` | `component` | — | The card's media part. Vertical, as first child, it bleeds to the top and side edges; horizontal, it sits on the left inside the padding, with the house's concentric radius. |
| `Card.Header` | `component` | — | The header: the title and the description, together. 12 between the parts. |
| `Card.Title` | `component` | — | The card's title — an h3, 14/24 medium. 12 between the parts. |
| `Card.Description` | `component` | — | The line under the title, 14/20 muted. 12 between the parts. |
| `Card.Content` | `component` | — | The body: a column with 4 between the items. 12 between the parts. |
| `Card.Footer` | `component` | — | The footer: a row (the buttons), 8 between them. 12 between the parts. |
| `disabled` | `boolean` | false | Only on the interactive card: dimmed, the press does nothing (a link does not navigate), and the screen reader hears it as unavailable. It stays in the Tab order, like an unavailable NavList row. The same prop as the native package. |
