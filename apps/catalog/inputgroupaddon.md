# InputGroupAddon

What sits glued to the control inside an InputGroup: a glyph, a prefix, a button.

## Usage

```tsx
import {InputGroupAddon} from "@aurea-uds/react";
```

```tsx
import {Icon, InputGroupAddon} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <InputGroupAddon side="start" layout="inline"><Icon name="magnifying-glass" /></InputGroupAddon>
      <InputGroupAddon side="end" layout="inline">.00</InputGroupAddon>
    </>
  );
}
```

## Examples

### On its own line

layout="block" puts the addon on its own line above the control instead of beside it.

```tsx
import {Input, InputGroup, InputGroupAddon} from "@aurea-uds/react";

export function Example() {
  return (
    <InputGroup>
      <InputGroupAddon side="start" layout="block">Search the reports</InputGroupAddon>
      <Input defaultValue="quarterly revenue" aria-label="Search the reports" />
    </InputGroup>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` | `AddonSide` | start | Which end of the group the addon is glued to. It is LOGICAL, not physical: in RTL "start" is the right-hand side. On React Native, without it the addon stays where it is written. |
| `layout` | `Responsive<AddonLayout>` | inline | "block" puts the addon on its own line above or below the control instead of beside it — the shape a filter bar takes when it runs out of width. Responsive, so it can be inline on a wide screen and block on a narrow one. On React Native too: "inline" or "block" (no responsive object). |
