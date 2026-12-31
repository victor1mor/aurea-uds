# Composition

Build bigger pieces from parts, slots, item lists and the render prop.

Aurea components fit together in a few fixed ways. A component can have parts, take other elements in named slots, draw a list from data, or hand its look to an element you choose. This page shows each one.

## Parts

Some components come in parts that you arrange yourself. The parts hang from the main component, with a dot.

```tsx
import {Button, Card} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Weekly report</Card.Title>
        <Card.Description>Sent every Monday at 9:00.</Card.Description>
      </Card.Header>
      <Card.Content>12 people receive it.</Card.Content>
      <Card.Footer>
        <Button variant="primary">Edit</Button>
        <Button variant="tertiary">Pause</Button>
      </Card.Footer>
    </Card>
  );
}
```

| Component | Parts |
|---|---|
| `Card` | `Card.Media`, `Card.Header`, `Card.Title`, `Card.Description`, `Card.Content`, `Card.Footer` |
| `RadioGroup` | `RadioGroup.Item` |
| `Grid` | `Grid.Item`, which takes a `span` of 1 to 12 columns |

Each part is optional. Use the ones you need, in the order the design asks for. `Card.Title` is an `h3`.

## Slots

Many components take other elements through named props. The component places them and spaces them; you choose what goes in.

```tsx
import {AppShell, SearchField} from "@aurea-uds/react";
// Your app's own components (not part of Aurea): replace with yours.
import {Reports} from "./your-app";

export function Example() {
  return (
    <AppShell
      brand={<strong>Acme</strong>}
      navItems={[
        {id: "home", label: "Home", href: "/", icon: "house"},
        {id: "reports", label: "Reports", href: "/reports", icon: "chart-bar"},
      ]}
      currentNavId="reports"
      header={<SearchField aria-label="Search" placeholder="Search" />}
    >
      <Reports />
    </AppShell>
  );
}
```

| Component | Slots |
|---|---|
| `AppShell` | `brand`, `navigation`, `header`, `headerActions`, `sidebarFooter`, `aside`, `children` |
| `Header` | `brand`, `actions`, `menuActions`, `children` |
| `Button` | `leadingIcon`, `trailingIcon`, `kbd` |
| `Badge` | `leading`, `trailing` |
| `Popover` | `trigger` |
| `Tooltip` | its single child is the trigger |

## Lists from data

Navigation and lists take an `items` array and draw the markup themselves: `Sidebar`, `Header`, `Breadcrumb`, `Timeline`, `Accordion`, `TreeView` and others. You pass data, Aurea keeps the structure, the keyboard behavior and the current-item marker right.

```tsx
import {Breadcrumb} from "@aurea-uds/react";

export function Example() {
  return (
    <Breadcrumb
      items={[
        {label: "Home", href: "/"},
        {label: "Reports", href: "/reports"},
        {label: "Weekly"},
      ]}
    />
  );
}
```

## The render prop

A button that navigates should be your router's link, not a `button` with a click handler. The `render` prop does that. Pass an element, and Aurea draws its own look and content on it.

```tsx
import {RouterLink} from "./router";
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <Button variant="primary" leadingIcon="chart-bar" render={<RouterLink to="/reports" />}>
      Reports
    </Button>
  );
}
```

The element receives the classes, the content (icons, text, shortcut) and the attributes of the button. The destination stays yours. When the button is disabled or loading, the click is blocked on your element too.

These accept `render`:

- `Button` and `IconButton`;
- `Card`, which needs it with `variant="interactive"`, so a whole card can be a link (the brand card, `variant="brand"`, never takes it: its `action` is the button inside);
- navigation items: the items of `Sidebar`, `AppShell`, `Header` (and its `tabs`), `NavList` and `Breadcrumb`, and the action items of `DropdownMenu`;
- `Image`.

```tsx
import {Card} from "@aurea-uds/react";
// Your app's own components (not part of Aurea): replace with yours.
import {RouterLink} from "./your-app";

export function Example() {
  return (
    <Card variant="interactive" render={<RouterLink to="/reports/weekly" />}>
      <Card.Title>Weekly report</Card.Title>
    </Card>
  );
}
```

Follow two rules so behavior and accessibility stay right:

- Render the element that matches the job: a link for navigation, a button for an action.
- Your element's own props win over Aurea's, and its `className` is added after Aurea's. Do not drop the props it receives.

For a plain link you do not need `render`. A `Button` with `href` already renders an `a`.

## Your own components

Wrap an Aurea component to fix the props your app repeats. Keep the rest open.

```tsx
import {Button, type ButtonProps} from "@aurea-uds/react";

export function SaveButton(props: Omit<ButtonProps, "variant">) {
  return <Button variant="primary" leadingIcon="floppy-disk" {...props} />;
}
```

Aurea itself grows the same way. A new need becomes a variation of an existing component, a new `variant` value or a new prop, before it becomes a new component. When you miss something, look for the variation first.

## Entry points

Everything is exported from `@aurea-uds/react`. The same components are also grouped by category, matching the catalog:

```tsx
import {Button, IconButton} from "@aurea-uds/react/actions";
import {Input, Select} from "@aurea-uds/react/inputs";

```

The categories are `actions`, `inputs`, `navigation`, `overlays`, `disclosure`, `feedback`, `data-display`, `identity`, `media`, `code`, `communication`, `layout`, `system` and `agents`. The package is tree-shaken either way. The categories help you read and adopt Aurea one area at a time.

Heavier modules live only on their own entry point, so you install their engine only if you use them: `code-editor`, `code-highlight`, `data-grid`, `qrcode`, `calendar`, `chart`, `graph` and `graph-worker`.

### Helpers and values

The packages also export a few values and functions that are not components. They are there so an app does not write the same rule twice.

On the web:

| Name | Import from | What it does | Example |
| --- | --- | --- | --- |
| `BREAKPOINTS` | `@aurea-uds/react` | The window points of responsive props, in pixels: `2xs` 360, `xs` 480, `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 | `BREAKPOINTS.md` is `768` |
| `CONTAINER_BREAKPOINTS` | `@aurea-uds/react` | The points of responsive props that follow the container, from `2xs` 360 to `lg` 1024 | `CONTAINER_BREAKPOINTS.lg` is `1024` |
| `buttonSkin` | `@aurea-uds/react/actions` | The color classes of a `Button` for a variant, an appearance and a tone. Add the `btn` class yourself. Prefer `render` when you can | `buttonSkin("danger")` is `"btn-danger"` |
| `spokenTime` | `@aurea-uds/react/media` | A number of seconds in words, for screen readers. English only, minutes and seconds only | `spokenTime(243)` is `"4 minutes and 3 seconds"` |
| `aureaEditorTheme` | `@aurea-uds/react/code-editor` | The CodeMirror theme of `CodeEditor`, for an editor you build yourself | `extensions: [aureaEditorTheme]` |
| `aureaHighlightStyle` | `@aurea-uds/react/code-editor` | The code colors of `CodeEditor`, a CodeMirror `HighlightStyle` | `syntaxHighlighting(aureaHighlightStyle)` |
| `highlightLanguages` | `@aurea-uds/react/code-highlight` | The languages `highlightCode` colors. For any other it returns `null` | `highlightLanguages.includes("tsx")` is `true` |

In React Native:

| Name | Import from | What it does | Example |
| --- | --- | --- | --- |
| `AUREA_UNIVERSAL_STATES` | `@aurea-uds/native` | The seven states `Alert`, `Banner` and `EmptyState` accept | `AUREA_UNIVERSAL_STATES.length` is `7` |
| `stateSeverity` | `@aurea-uds/native` | The tone a state asks for: `info` for the three `waiting_` states, `warning` for the others | `stateSeverity("offline")` is `"warning"` |
| `ALERT_ICONS` | `@aurea-uds/native` | The icon name each `Alert` variant uses | `ALERT_ICONS.success` is `"check-circle"` |
| `formatBadgeCount` | `@aurea-uds/native` | The text of a `Badge` count, with a ceiling (99 by default) | `formatBadgeCount(120)` is `"99+"` |
| `useField` | `@aurea-uds/native` | Inside a `Field`, its `label`, `hint`, `invalid` (there is an error), `disabled` and `size`; `null` outside. For a control of your own | `useField()?.invalid` |
| `useInputGroup` | `@aurea-uds/native` | Inside an `InputGroup`, its `size`, `disabled` and `onFocusChange(focused)`, which your input calls on focus and blur; `null` outside | `useInputGroup()?.onFocusChange(true)` |
| `formatSize` | `@aurea-uds/native/system/file` | A file size in words | `formatSize(1536)` is `"1.5 KB"` |
| `matchesAccept` | `@aurea-uds/native/system/file` | Whether a MIME type passes an `accept` value. With no `accept` or no type, it passes | `matchesAccept("image/png", "image/*")` is `true` |
| `REM_IN_DP` | `@aurea-uds/tokens/native` | The `dp` of one `rem` in the native tokens | `REM_IN_DP` is `16` |
| `AUREA_FONT_FILES` | `@aurea-uds/fonts/native` | One entry per font file: `file`, `postScriptName`, `family`, `typographicFamily`, `role`, `weight` and `style` | `AUREA_FONT_FILES.filter((f) => f.role === "code")` |

## Next steps

- Change the look in [Styling](./docs-styling.html).
- Browse every component in [Components](./components.html).
- See full screens built from these pieces in [Patterns](./patterns.html).
