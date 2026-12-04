# v0.110.0

A white Toolbar with a shadow, the list group title of the menu, body text at 1.5, lighter shadows in the light theme, React Native 0.82 or newer, and a minified stylesheet.

## Changed

- **`Toolbar` is white with the medium shadow** (was a translucent gray with no shadow), like the attached toolbar of most libraries that box it. The yellow toolbar (`tone="brand"`) is unchanged. A field inside the toolbar follows the field-in-a-card rule.
- **The group title of the `Select` and `Combobox` list matches the menu**: 14px, medium weight, with the menu padding and aligned with the item text (was 12px semibold).
- **Body text uses a 1.5 line height** (`Text` and `Paragraph` with `body`, `body-sm` and `body-xs`, web and native): 24px for 16px text, 21px for 14px and 18px for 12px (was 1.7). `Prose` keeps 1.7.
- **Lighter medium and large shadows in the light theme**: they were the dark-theme shadows (black at 28% and 42%). Now they are three soft layers at 3–8%, in the same family as the small shadow. The dark theme is unchanged. This affects menus, popovers, dialogs, drawers, toasts, tooltips, the bottom navigation and other floating pieces, on web and native.
- **Native: medium and large shadows draw every layer.** `Card variant="raised"`, `Dialog`, `Drawer`, `BottomSheet`, `Toast`, the `BottomNav` bar and circle, and the phone frame of `Image` used only the first layer; they now use `shadowLayers`, like the menu.
- ⚠ **`@aurea-uds/native` requires React Native 0.82 or newer** (was 0.76). 0.82 is the first version that runs only on the New Architecture; on older versions with the legacy architecture turned on, every Aurea shadow disappeared without warning. Older apps get a peer dependency warning on install.
- **`@aurea-uds/core/css` now serves a minified stylesheet** (`dist/aurea.min.css`): the same stylesheet without comments or whitespace between parts — 856 KB down to 495 KB, and 206 KB down to 62 KB gzipped. No selector, value or at-rule changes: all 11,070 declarations are the same, in the same order. The readable stylesheet is still in the package as `dist/aurea.css`.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.110.0 @aurea-uds/core@0.110.0 @aurea-uds/fonts@0.110.0 @aurea-uds/icons@0.110.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.110.0
```
