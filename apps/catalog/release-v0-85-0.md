# v0.85.0

Disabled items in BottomNav, TreeView and Stepper; Stack justify; layout gaps from the spacing scale; brand on the web AureaProvider; a pending step in InvocationPanel; DataList layout on the web; PasswordField visible from outside; the native horizontal Stepper gets its line.

## Added

- **`justify` on `Stack`** (web and native): where the column puts the leftover height — `start` (the default), `center`, `end` or `between`. The same names as `Cluster` `justify`.
- **`gap` on `Stack`, `Cluster` and `Grid` takes the spacing scale steps** (web): besides `tight`, `normal` and `loose`, `"05"`, `"1"` to `"8"`, `"10"`, `"12"`, `"16"`, `"20"` and `"24"`. The step name is the token name (`"4"` is `--space-4`). No new measure.
- **`brand` on the web `AureaProvider`**: the same name and the same twelve values as the native `brand` (no brand means Gold). The provider writes `data-brand` on `<html>` and restores what was there when it unmounts or changes. Without `brand` it leaves the document alone, and a hand-written `data-brand` keeps working. New type: `AureaBrand`.
- **A `pending` step in `InvocationPanel`** (web): a step that has not started yet, in the muted text colour. The default is still `done`.
- **`disabled` on a `TreeView` item** (web): dimmed, with the not-allowed cursor and no hover background. It cannot be selected, expanded or collapsed. The arrow keys still reach it (`aria-disabled`), as with a disabled `NavList` row.
- **`layout` on the web `DataList`** (`auto`, `stacked`, `inline`), the values of the native `DataList`: `auto` is the usual (side by side, stacked below 40em); `stacked` always stacks; `inline` always stays side by side. New type: `DataListLayout`.
- **`visible` and `onVisibleChange` on `PasswordField`** (web and native, the same names): show the password from outside, for example one "show both" box for a password and its confirmation. `defaultVisible` stays.
- **`disabled` on a `Stepper` step** (web and native): dimmed, with the not-allowed cursor on the web, and tapping does nothing. On the web, a step with a press handler or a link becomes `<button aria-disabled>` and stays in the Tab order; on native, the screen reader hears it as unavailable.

## Changed

- **The `running` and `error` steps of `InvocationPanel` are capsules** (web), like other one-line items. The padding sits inside the step, so the other rows do not move. With the details open, the step goes back to the surface corner.
- **The native horizontal `Stepper` has a line between steps**, as on the web: behind the dots, in the brand colour up to the current step and grey after it. A line that reaches a disabled step is dimmed with it. The vertical `Stepper` is unchanged.

## Fixed

- **`disabled` on a `BottomNav` item** (web and native): the type always accepted it, and the bar ignored it. On the web the item looked like the others and still navigated; now it is `<button aria-disabled>`, dimmed, with the not-allowed cursor, does nothing when pressed and stays in the Tab order, as a disabled `NavList` row. On native, tapping already did nothing; now it is dimmed too.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.85.0 @aurea-uds/core@0.85.0 @aurea-uds/fonts@0.85.0 @aurea-uds/icons@0.85.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.85.0
```
