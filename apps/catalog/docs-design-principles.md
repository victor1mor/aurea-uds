# Design Principles

The rules behind every Aurea component, and how each one is checked.

Aurea is a design system for React on the web and React Native. It follows the principles below. Each one comes from a recorded decision, and most of them are enforced by a test or a build check, not by convention.

## Core principles

### 1. Accessible by measure, not by promise

Every component is checked for contrast, focus and keyboard use, and that choice shapes the rest of the system. Focus is always visible. On a touch screen, buttons, fields and navigation rows are at least 44px. Contrast is measured in the browser, not estimated.

Where the identity and legibility pull in different directions, the trade-off is written down, with its numbers. See [Accessibility](./docs-accessibility.html).

### 2. Tokens are the single source

Every color, radius, font, weight, line height and space comes from a token. The tokens live in one file in the DTCG format (`$value` and `$type`), with Aurea's reference profile. The CSS is one output of that file. The object the native package reads is another.

A raw number in a component is treated as a defect. The build ratchets raw pixel, radius, font and weight values, so a new one fails.

```css
.my-panel {
  border-radius: var(--radius-card);
  padding: var(--space-4);
  background: var(--card);
}
```

See [Tokens](./tokens.html).

### 3. A shape you can recognise

The geometry is fixed and shared by every component.

- Surfaces float. Cards, dialogs and panels have a 22px corner (`--radius-card`).
- The sheet that rises from the bottom has a 32px corner (`--radius-sheet`).
- Text buttons, fields, filters and tabs are capsules (`--radius-control`).
- A button that holds only an icon is a circle, at every size, on both targets.

Nothing is square.

### 4. No lines

Aurea components do not draw borders. Every border color is transparent. The border width stays, so no measurement changes.

What a line used to separate is separated by a fill instead. The fills are the text color, made translucent: `--fill-1` at 6%, `--fill-2` at 10%, `--fill-3` at 20%. Because they are translucent, they stay visible on any surface. Where something passes behind a piece, the opaque version is used (`--fill-2-solid`, `--fill-3-solid`).

Fields are the one exception in the light theme: a field is white, with a soft shadow (`--shadow-sm`), on the page and inside white surfaces too (the Aurea Ember brand keeps the translucent fill inside them). In the dark theme a field keeps the translucent fill, with no shadow.

A few lines stay, by decision. This is the whole list.

Always drawn, as a light line:

- around the outline card, `Card variant="outline"`;
- under the area tabs of a site header, across the whole width (`Header` with `tabs` and `divider`);
- under a row of `Tabs variant="secondary"`;
- between the sections of a `ListBox`;
- in `Prose`: the `hr`, the table rows and the bar of a quote;
- under the header of the `NotificationCenter`;
- above the legal line of a footer (`Section variant="footer"`);
- above the actions in the mobile menu of the `Header`.

Drawn only when you ask for it:

- between the rows of a `Table` or a `DataGrid` with `dividers` (not in the Aurea Ember brand).

Drawn to say something, or to be seen:

- the red border of an invalid field;
- with more contrast, an outline on the fields (`prefers-contrast: more`, or `data-contrast="high"`), and on cards and buttons (`data-contrast="high"` only).

Some styles you pick draw a ring, such as `selectedStyle="ring"` on a `SegmentedControl`, and an `AvatarGroup` rings the picture under the pointer. The focus ring is not a border. It stays.

### 5. The yellow does not change

The brand yellow is `oklch(0.795 0.184 86.047)`. It is the same in the dark and the light theme.

A brand (`data-brand`) is a separate axis from the theme. A brand redefines color and nothing else: type, radius, density, spacing and icons stay Aurea's. Without `data-brand`, nothing changes.

See [Colors](./docs-colors.html) and [Theming](./docs-theming.html).

### 6. Meaning before appearance

A button has two independent axes. `appearance` says how it is drawn. `tone` says what it means.

```tsx
import {Button} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Button appearance="solid" tone="brand">Save</Button>
      <Button appearance="outline" tone="neutral">Edit</Button>
      <Button appearance="ghost" tone="danger" leadingIcon="trash">Delete</Button>
    </>
  );
}
```

| Axis | Values |
|---|---|
| `appearance` | `solid`, `outline`, `ghost`, `link`, `nav`, `soft` |
| `tone` | `neutral`, `brand`, `danger`, `success`, `warning`, `info` |

If two different intentions end up looking the same, the meaning wins and gets its own token. The API does not degrade in silence: a value you ask for is the value you get.

### 7. Behavior from a proven engine, skin from Aurea

Aurea does not reimplement focus, keyboard or ARIA. On the web, behavior comes from Base UI and the skin is entirely Aurea's: no engine style reaches the core stylesheet. On native, components are built on React Native primitives, with a plain `StyleSheet` and Aurea's own theme provider.

Presentation is CSS first. When a prop changes semantics, keyboard or ARIA (for example, the orientation of `Tabs`), JavaScript resolves it, so the drawing and the behavior never disagree.

### 8. One API across web and native

Props that exist on both targets have the same name. React Native may accept fewer values than the web; the page of each component lists them. `tone`, `appearance` and `size` mean the same thing in `@aurea-uds/react` and `@aurea-uds/native`.

```tsx
// Web
import {Button} from "@aurea-uds/react";

<Button appearance="solid" tone="brand" size="md">Save</Button>
```

```tsx
// React Native
import {Button} from "@aurea-uds/native";

<Button appearance="solid" tone="brand" size="md" onPress={save}>Save</Button>
```

The scale is adapted to each target. Web controls are 32, 36 and 40px tall (`sm`, `md`, `lg`, comfortable density). Native controls use a scale made for the finger: 40, 48 and 56 (`--touch-control-h-sm`, `-md`, `-lg`). Both scales move with the three densities: compact, comfortable and spacious. See [Density](./docs-density.html).

### 9. Grow by variation, never by removal

A component is corrected, never removed. A new need enters as a variant or a prop of a component that already exists. When a component is renamed, the old name keeps working: `Topbar` still works next to `Header`.

This keeps upgrades additive. Code written against an earlier version keeps compiling, except where a release note says otherwise.

## How the principles are kept

Each principle has a check behind it, so it cannot drift quietly.

| Principle | Checked by |
|---|---|
| Tokens only | the validator's raw-value ratchet |
| No lines | a unit test that reads the code in every state, and a browser sweep of every page in both themes |
| Round icon-only buttons | a geometry test, in the three densities |
| One focus line | a sweep that tabs through every preview |
| Measured contrast | axe on every page, in both themes |

The site sweeps run in Chromium, Firefox and WebKit.
