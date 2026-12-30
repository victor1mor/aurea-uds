# Every family follows its own scale

The same three containers, now with one piece from each family. Control, mark and avatar come from the control height and step together; the icon inside the button comes from the glyph scale and does NOT follow the button — a large button with a huge glyph is not a larger button, it is a different drawing. The two behaviors in one picture are the point: sharing a step is measured, never assumed.

## Usage

```tsx
import {Avatar, Button, Checkbox, Switch} from "@aurea-uds/react";
```

```tsx
import {Avatar, Button, Checkbox, Switch} from "@aurea-uds/react";

export function Example() {
  return (
    <div className="container-scope">
      <Button variant="secondary" leadingIcon="plus" size={{base: "xs", container: {"2xs": "sm", xs: "md"}}}>Add</Button>
      <Checkbox label="Include drafts" size={{base: "sm", container: {"2xs": "md", xs: "lg"}}} />
      <Switch label="Live" size={{base: "sm", container: {"2xs": "md", xs: "lg"}}} />
      <Avatar fallback="AB" size={{base: "sm", container: {"2xs": "md", xs: "lg"}}} />
    </div>
  );
}
```
