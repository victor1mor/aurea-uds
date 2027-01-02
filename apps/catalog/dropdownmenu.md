# DropdownMenu

Menu of actions triggered by a control.

## Usage

```tsx
import {DropdownMenu} from "@aurea-uds/react";
```

```tsx
import {Button, DropdownMenu} from "@aurea-uds/react";

export function Example() {
  return (
    <DropdownMenu
      label="Record actions"
      trigger={<Button variant="outline" trailingIcon="caret-down">Actions</Button>}
      items={[
        {label: "Duplicate", leadingIcon: "copy"},
        {label: "Rename", leadingIcon: "pencil-simple"},
        "separator",
        {label: "Delete", leadingIcon: "trash"},
      ]}
    />
  );
}
```

## Examples

### Sides

Which side of the trigger it opens on. When there is no room on that side, it flips to the opposite one.

```tsx
import {Button, DropdownMenu} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <DropdownMenu label="Side top" side="top" trigger={<Button variant="outline">Side top</Button>} items={[{label: "Duplicate"}, {label: "Rename"}]} />
      <DropdownMenu label="Side right" side="right" trigger={<Button variant="outline">Side right</Button>} items={[{label: "Duplicate"}, {label: "Rename"}]} />
      <DropdownMenu label="Side bottom" side="bottom" trigger={<Button variant="outline">Side bottom</Button>} items={[{label: "Duplicate"}, {label: "Rename"}]} />
      <DropdownMenu label="Side left" side="left" trigger={<Button variant="outline">Side left</Button>} items={[{label: "Duplicate"}, {label: "Rename"}]} />
    </>
  );
}
```

### Alignment

How the menu lines up with the trigger. end puts the menu's edge on the trigger's edge — the split button of a page's actions opens this way.

```tsx
import {Button, DropdownMenu} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <DropdownMenu label="Align start" align="start" trigger={<Button variant="outline">Align start</Button>} items={[{label: "Duplicate"}, {label: "Rename"}]} />
      <DropdownMenu label="Align center" align="center" trigger={<Button variant="outline">Align center</Button>} items={[{label: "Duplicate"}, {label: "Rename"}]} />
      <DropdownMenu label="Align end" align="end" trigger={<Button variant="outline">Align end</Button>} items={[{label: "Duplicate"}, {label: "Rename"}]} />
    </>
  );
}
```

### A bottom sheet on a phone

mobileSheet: on a narrow screen (below 48em) the menu rises from the bottom edge at the full width of the screen, near the thumb, with a scrim behind; the handle follows a downward drag, and pulling it down closes it. On a wide screen, the menu anchored to the trigger, as always — narrow the window to see the sheet.

```tsx
import {Button, DropdownMenu} from "@aurea-uds/react";

export function Example() {
  return (
    <DropdownMenu
      label="Account"
      mobileSheet
      trigger={<Button variant="outline" leadingIcon="user">My account</Button>}
      items={[{label: "Profile", leadingIcon: "user"}, {label: "Settings", leadingIcon: "gear"}, "separator",
        {label: "Sign out", leadingIcon: "sign-out", destructive: true}]}
    />
  );
}
```

### Destructive item and a single choice

destructive paints an item that deletes something in the red of an error message — the label, the icon and, when highlighted, a soft red background, the same as on native. Picking an option of a radiogroup closes the menu; a checkbox item keeps it open.

```tsx
import {Button, DropdownMenu} from "@aurea-uds/react";

export function Example() {
  return (
    <DropdownMenu
      label="File actions"
      trigger={<Button variant="outline" trailingIcon="caret-down">File</Button>}
      items={[
        {kind: "radiogroup", label: "Sort by", defaultValue: "date", items: [
          {value: "date", label: "Date"},
          {value: "name", label: "Name"},
        ]},
        {kind: "checkbox", label: "Show hidden files"},
        "separator",
        {label: "Delete", leadingIcon: "trash", destructive: true, onPress: remove},
      ]}
    />
  );
}
```

### Descriptions and an end icon

description puts a line under the label, in the small muted text; trailingIcon sits at the end — arrow-square-out says a link opens another site.

```tsx
import {Button, DropdownMenu} from "@aurea-uds/react";

export function Example() {
  return (
    <DropdownMenu
      label="Page actions"
      align="end"
      trigger={<Button variant="tertiary" trailingIcon="caret-down">Page actions</Button>}
      items={[
        {kind: "link", label: "View as Markdown", description: "View page as Markdown format", leadingIcon: "file-text", href: "/page.md"},
        {kind: "link", label: "Open in a chat", description: "Ask questions about this page", leadingIcon: "chat-circle",
          trailingIcon: "arrow-square-out", href: "https://example.com", target: "_blank", rel: "noreferrer"},
      ]}
    />
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `trigger` | `ReactElement` | — | The element that opens the menu. Usually a Button or an IconButton. |
| `items` | `Array<MenuItemDef \| "separator">` | — | The menu, as data: {label, onPress?, onClick?, disabled?, leadingIcon?, description?, trailingIcon?, destructive?}. The literal string "separator" draws a rule — a separator is not an item, so it never takes focus. description is a line under the label, in the small muted text; trailingIcon sits at the end of the item (for example, arrow-square-out on a link that opens another site). On native, a link item opens only https:, mailto: and tel: addresses; any other scheme is ignored. destructive marks an item that deletes or destroys something: the label and its icons turn the red of an error message, and the highlighted item takes the soft danger background, as on native. Picking an option of a radiogroup closes the menu (a single choice is done); a checkbox item keeps it open. |
| `side` | `top \| right \| bottom \| left` | bottom | Preferred side; it flips when there is no room. |
| `align` | `start \| center \| end` | center | How the menu lines up with the trigger along that side. end puts the menu's edge on the trigger's edge, as on a split button. On native the default is center too; the bottom sheet of mobileSheet ignores it. |
| `label` | `string` | — | Accessible name of the menu itself. Worth setting when a page has more than one — otherwise a screen reader lists several menus with nothing to tell them apart. |
| `mobileSheet` | `boolean` | false | On a phone, the bottom sheet: on a narrow screen (below 48em, the md breakpoint), the menu rises from the bottom edge at the full width of the screen, with the sheet corner on top and a scrim behind; the handle follows a downward drag, and pulling past a third of its height, or a quick flick, closes it. The menu itself is the same (arrows, Esc, the gliding highlight). On a wide screen, the menu anchored to the trigger, as always. With reduced motion, it does not drag. On native the same, with label as the sheet title. |
