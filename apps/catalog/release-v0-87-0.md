# v0.87.0

Native Tabs get the full 44 touch height, the native Switch thumb moves on the motion tokens, and twelve hand-written native numbers become tokens of the same value.

## Fixed

- **Native `Tabs` (the capsule list) have a 44 touch height.** Only the 36 capsule used to respond, while the row was 44: the 4 above and below belonged to the track, outside the tab. That padding now sits inside the pressable tab, and the painted capsule is an inner view, so the look is the same and both the finger and the screen reader get the full height. `secondary` tabs are unchanged.
- **The native `Switch` thumb moves on the motion tokens**: `durationBase` and `easeStandard`, the same as the web switch. It used a hand-written 160 ms with the default curve.

## Changed

- **Twelve hand-written numbers in the native package are now the token with the same value.** Nothing changes on screen: the dialog padding and title spacing, the bottom sheet and search handle, the BottomNav icon slot, the status dot, the field label gap and the progress bar height.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.87.0 @aurea-uds/core@0.87.0 @aurea-uds/fonts@0.87.0 @aurea-uds/icons@0.87.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.87.0
```
