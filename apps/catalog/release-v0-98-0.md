# v0.98.0

Anchored badges take the size you ask for; SearchField draws its own clear button in every browser; key symbols get a name for screen readers; and a few measurements move to what most design systems do.

## Breaking (types)

- **`searchClear`**, a new phrase in the web `AureaStrings` ("Clear search"). If you build the whole `AureaStrings` object by hand, add it.

## Fixed

- **Anchored `Badge` (and `Chip`) honour `size`.** An anchored badge used to be 16px whatever size you asked for. Now, with `size` set, `sm` is 16, `md` 28 and `lg` 32 — the same as on native — and a single digit is a circle. Without `size`, it stays the 16px counter it always was.
- **`SearchField` has its own clear button.** It used to be the browser's: Firefox drew none, and Chrome and Safari each drew their own. Now, with text in the field, an Aurea clear button ("Clear search") appears in every browser. It stays out of the Tab order; from the keyboard, Escape clears. Clearing goes through your `onChange`, so a controlled field empties too, and the focus returns to the field.
- **Key symbols have a name for screen readers** (`Kbd`, and the shortcuts in `Button`, `ListBox` and `CommandPalette`): "⌘K" is read "Command K". Nothing changes on screen.

## Changed

- **Disabled buttons use the disabled token, 0.5** (was 0.45): web `Button` and the unavailable `NavList` row; on native, `Button`, `IconButton`, the pressable `Card` and `PressableFeedback`.
- **`AvatarGroup`**: avatars overlap by 8 (was 9), and the "+N" uses the avatar's initials size (14 at medium, growing with the avatar; was 12).
- **`ConfirmDialog` is as wide as `Dialog`**: 448 on the web (was 420), 560 on native (was 420).
- **On phones, `Dialog` and `Drawer` keep their padding** (24; was 20 below 640), **and a side `Drawer` no longer fills the screen**: it keeps its `min(20rem, 85vw)`, with the page visible beside it.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.98.0 @aurea-uds/core@0.98.0 @aurea-uds/fonts@0.98.0 @aurea-uds/icons@0.98.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.98.0
```
