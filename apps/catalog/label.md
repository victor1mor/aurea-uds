# Label

The field label on its own, for when you are not using Field.

## Usage

```tsx
import {Label} from "@aurea-uds/react";
```

```tsx
import {Input, Label} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Label htmlFor="workspace">Workspace</Label>
      <Input id="workspace" defaultValue="acme" />
    </>
  );
}
```

## Examples

### Something at the other end

trailing puts something at the other end of the label — "Optional", a character count. The same prop as the native package.

```tsx
import {Input, Label} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Label htmlFor="bio" trailing={<span className="muted">Optional</span>}>Bio</Label>
      <Input id="bio" />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `htmlFor` | `string` | — | The id of the control this labels. Without it the label names nothing — use Field when you want that wiring done for you. |
| `trailing` | `ReactNode` | — | What goes at the other end of the label: "Optional", a character count. The same prop as the native package. |
