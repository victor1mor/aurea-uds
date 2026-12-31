# ButtonGroup

ButtonGroup binds buttons of the same kind into one coordinated set. It groups visually and semantically — every button stays tabbable, which is exactly what separates it from a Toolbar. Pick by the keyboard behavior you want, never by how it looks.

## Usage

```tsx
import {ButtonGroup, Button} from "@aurea-uds/react";
```

```tsx
import {Button, ButtonGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <ButtonGroup label="Range" variant="tertiary">
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  );
}
```

- role="group" with an accessible name: a set with no name is a pile of buttons to a screen reader.

- Every button keeps its own tab stop. For arrow-key navigation with a single tab stop use Toolbar.

- Joined into one capsule: no gap, rounded only at the ends, a hairline between buttons. `detached` keeps them as loose pills with a small gap.

- variant, size and disabled set on the group reach every button; a button may still set its own.

- fullWidth stretches the group and shares the width equally.

- Selection: one-of-many is SegmentedControl; many-of-many is ToggleGroup.

- Disabling one item does not disable the set, and the disabled item keeps its place.

## Examples

### With leading icons

The glyph repeats the verb of each button; the group still reads as one unit.

```tsx
import {Button, ButtonGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <ButtonGroup label="Export" variant="tertiary">
      <Button leadingIcon="download">Download</Button>
      <Button leadingIcon="share">Share</Button>
      <Button leadingIcon="link-simple">Copy link</Button>
    </ButtonGroup>
  );
}
```

### Variant and size from the group

Set once on the group; every button follows. Here the outline look in the small size.

```tsx
import {Button, ButtonGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <ButtonGroup label="Zoom" variant="outline" size="sm">
      <Button leadingIcon="minus">Out</Button>
      <Button>100%</Button>
      <Button leadingIcon="plus">In</Button>
    </ButtonGroup>
  );
}
```

### Detached

Loose pills with a small gap, for buttons that belong together but are not one control.

```tsx
import {Button, ButtonGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <ButtonGroup label="Actions" variant="tertiary" detached>
      <Button>Duplicate</Button>
      <Button>Move</Button>
      <Button>Archive</Button>
    </ButtonGroup>
  );
}
```

### Single selection

The same job with the right component: SegmentedControl carries one value and one tab stop.

```tsx
import {SegmentedControl} from "@aurea-uds/react";

export function Example() {
  return (
    <SegmentedControl label="View" value="board" onValueChange={setView}
      items={[{value: "list", label: "List"}, {value: "board", label: "Board"}]} />
  );
}
```

### Disabled item

One unavailable option does not disable the set, and it keeps its place so the row never shifts.

```tsx
import {Button, ButtonGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <ButtonGroup label="Plan" variant="tertiary">
      <Button>Monthly</Button>
      <Button>Yearly</Button>
      <Button disabled>Lifetime</Button>
    </ButtonGroup>
  );
}
```

### Every variant

Any Button variant, set once on the group. The joined capsule and the hairline between the buttons stay the same; only the weight and the tone change.

```tsx
import {Button, ButtonGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ButtonGroup label="Primary" variant="primary"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Secondary" variant="secondary"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Tertiary" variant="tertiary"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Outline" variant="outline"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Ghost" variant="ghost"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Primary outline" variant="primary-outline"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Primary ghost" variant="primary-ghost"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Danger" variant="danger"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Danger outline" variant="danger-outline"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Danger ghost" variant="danger-ghost"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Danger soft" variant="danger-soft"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Link" variant="link" detached><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Link primary" variant="link-primary"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Link danger" variant="link-danger"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Nav" variant="nav"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
    </>
  );
}
```

### Every size

The five button heights, from the density tokens. The group passes the size to every button inside.

```tsx
import {Button, ButtonGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <ButtonGroup label="Extra small" size="xs" variant="tertiary"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Small" size="sm" variant="tertiary"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Medium" size="md" variant="tertiary"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Large" size="lg" variant="tertiary"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
      <ButtonGroup label="Extra large" size="xl" variant="tertiary"><Button>Day</Button><Button>Week</Button><Button>Month</Button></ButtonGroup>
    </>
  );
}
```

### Vertical

The same buttons stacked. Visual only: the order, the semantics and the Tab stops do not change.

```tsx
import {Button, ButtonGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <ButtonGroup label="Align" variant="tertiary" orientation="vertical">
      <Button>Top</Button>
      <Button>Middle</Button>
      <Button>Bottom</Button>
    </ButtonGroup>
  );
}
```

### Filling the card

fullWidth stretches the group to its container and shares the width equally — a day pager at the top of a card. Press the buttons; turn the switch off and the group hugs its buttons again.

```tsx
import {useState} from "react";
import {Button, ButtonGroup, Card, Stack, Switch, Text} from "@aurea-uds/react";

export function Example() {
  const [day, setDay] = useState(0);
  const [wide, setWide] = useState(true);

  return (
    <Card>
      <Stack gap="normal">
        <Text type="h6">{day === 0 ? "Today" : day > 0 ? `Today + ${day}` : `Today − ${-day}`}</Text>
        <ButtonGroup label="Day" variant="tertiary" fullWidth={wide}>
          <Button leadingIcon="caret-left" onPress={() => setDay(day - 1)}>Previous</Button>
          <Button onPress={() => setDay(0)}>Today</Button>
          <Button trailingIcon="caret-right" onPress={() => setDay(day + 1)}>Next</Button>
        </ButtonGroup>
        <Switch label="Fill the width" checked={wide} onCheckedChange={setWide} />
      </Stack>
    </Card>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | Options | Accessible name of the group. Falls back to the i18n string, but a real name beats a generic one. |
| `children` | `ReactNode` | — | Buttons of the same kind. Mixing controls here breaks the promise of a group. |
| `className` | `string` | — | Extra classes on the wrapper. |
| `orientation` | `Responsive<Orientation>` | horizontal | Stacks the buttons instead of lining them up. Visual only — it changes no order, no semantics and no keyboard — so it resolves in the CSS layer and costs no observer. |
| `variant` | `ButtonVariant \| danger-soft` | — | The look of every button inside; a button may set its own. |
| `size` | `xs \| sm \| md \| lg \| xl` | — | The size of every button inside; a button may set its own. Accepts a responsive value. |
| `fullWidth` | `boolean` | false | Fills the parent's width, and the buttons share it equally. |
| `disabled` | `boolean` | false | Disables every button inside. |
| `detached` | `boolean` | false | Loose capsules with a 4 gap that wrap, instead of joined. |
