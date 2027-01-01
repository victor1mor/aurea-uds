# InputGroup

The box that looks like a field and holds the control plus whatever is glued to it.

## Usage

```tsx
import {InputGroup} from "@aurea-uds/react";
```

```tsx
import {Input, InputGroup, InputGroupAddon} from "@aurea-uds/react";

export function Example() {
  return (
    <InputGroup>
      <InputGroupAddon>https://</InputGroupAddon>
      <Input placeholder="acme.dev" />
    </InputGroup>
  );
}
```

## Examples

### With an error

Inside a Field with error, the whole group turns red and the field in the middle is named by the label and reads the message. Outside a Field, pass aria-invalid.

```tsx
import {Field, Input, InputGroup, InputGroupAddon} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Website" error="Enter a full address">
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <Input defaultValue="example" />
      </InputGroup>
    </Field>
  );
}
```

### Size and disabled from the group

size and disabled on the group reach the field and the buttons inside, as on native — what a field or a button says itself wins.

```tsx
import {Button, Input, InputGroup, InputGroupAddon} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <InputGroup size="sm">
        <InputGroupAddon>https://</InputGroupAddon>
        <Input placeholder="acme.dev" aria-label="Domain, small" />
      </InputGroup>
      <InputGroup size="md">
        <InputGroupAddon>https://</InputGroupAddon>
        <Input placeholder="acme.dev" aria-label="Domain, medium" />
      </InputGroup>
      <InputGroup size="lg">
        <InputGroupAddon>https://</InputGroupAddon>
        <Input placeholder="acme.dev" aria-label="Domain" />
      </InputGroup>
      <InputGroup disabled>
        <Input defaultValue="you@acme.dev" aria-label="E-mail" />
        <InputGroupAddon side="end" layout="inline"><Button variant="ghost" size="sm" onPress={copy}>Copy</Button></InputGroupAddon>
      </InputGroup>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `width` | `string` | — | Takes the group out of 100%: "20rem" for a measure, "auto" for the content size. With it the group also stops growing in a row. On React Native it takes points or a percentage string ("50%"). |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Goes to the field in the middle (not to the box): the group turns red like the other fields, and a screen reader hears "invalid". Inside a Field with error it arrives on its own; a field that says its own aria-invalid keeps it. Web only. |
| `aria-labelledby` | `string` | — | Goes to the field in the middle (not to the box). Inside a Field it arrives on its own, pointing at the Field label; a field that sets its own aria-label or aria-labelledby keeps it. Web only. |
| `aria-describedby` | `string` | — | Goes to the field in the middle (not to the box), added to the one it already has. Inside a Field it arrives on its own, pointing at the hint and the error message. Web only. |
| `disabled` | `boolean` | false | Disables the field in the middle and the buttons in the addons (an element that is a <button> or has onClick, onPress or href), as on native. What a field or a button says itself wins. |
| `size` | `Responsive<FieldSize>` | — | The size step of the field in the middle — the group's height follows it —, as on native. The field's own size wins. |
