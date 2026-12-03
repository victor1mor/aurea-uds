# v0.101.0

Menus, dialogs, popovers, progress and empty states move with the spring tokens, a button's icon morphs when it changes, and the web Button gains leading and trailing slots.

## Changed

On the web, only the change moves: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `DropdownMenu`, `ContextMenu`, `Menubar` and submenus: the menu grows from near its trigger with the spring, the items come in one after the other from top to bottom, and the background of the item under the pointer slides from one item to the next. With the keyboard it jumps, without sliding.
- `Icon` inside an icon-only button: when the icon name changes (copy → check), the old glyph turns and shrinks away while the new one turns and grows in (the firm spring). A change of weight only (the filled glyph of a selected item) does not animate.
- `Dialog` and `ConfirmDialog`: the window rises a little and grows from 0.96 to its full size (the smooth spring); it used to grow from 1.05. When the title changes, the new one rises out of a blur.
- `Drawer`: arrives with the smooth spring and settles.
- `Popover`, `HoverCard` and `Tooltip`: settle with the spring, growing from near what opened them.
- `Progress` and `ProgressCircle`: move to the new value with the firm spring, and the `Progress` number rolls along. The indeterminate bar does not change.
- `Skeleton`: the pulse lasts 2 s, and each box in a group pulses a little after the one above it.
- `EmptyState`: when the text changes, the new text rises in and the height moves to the new one.
- `NotificationCenter`: on opening, the bell swings a little and the list grows from near it.

On native, the same pieces move with the `t.spring` springs, and with reduced motion nothing moves.

- Native `DropdownMenu` and `Popover` come in with the spring, and the menu items come in one after the other. Closing stays quick.
- Native `IconButton`: the icon morphs as on the web.
- Native `Dialog` and `ConfirmDialog`: the window rises a little and grows from 0.96.
- Native `Drawer`: arrives with the smooth spring.
- Native `BottomSheet`: released past the threshold, it leaves with the speed of the finger; before it, it springs back; the backdrop lightens as the sheet goes down; and if the finger goes down and then back above where it started, the sheet rises only a little, with resistance.
- Native `Progress`: moves to the new value with the firm spring.
- Native `Skeleton`: the pulse lasts 2 s, as on the web.
- Native `EmptyState`: when the text changes, the new text rises in and the height follows.

## Added

- **`leading` and `trailing` on the web `Button`**: a free slot before and after the label (a logo, an image, a count), with the same name as on native. Aurea does not tint what goes in.
- **`framed` on the native `EmptyState`**: with `framed={false}`, the icon stands alone, without the round frame, as the web shows it by default. Without the prop nothing changes.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.101.0 @aurea-uds/core@0.101.0 @aurea-uds/fonts@0.101.0 @aurea-uds/icons@0.101.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.101.0
```
