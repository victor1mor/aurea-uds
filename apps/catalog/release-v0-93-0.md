# v0.93.0

Web and native match a little more. Native Avatar gets tone and soft emphasis; web Accordion can be controlled with value and onValueChange; web Separator takes a label in the middle of the line.

## Added

- **Native `Avatar`: `tone` and `emphasis="soft"`**, as on the web, with the same six names (`neutral`, `brand`, `info`, `success`, `warning`, `danger`). The tone colours the initials; with a tone the circle takes the `surface3` colour, and `soft` gives it the tone's light background. `neutral` does not change. An icon passed as `fallback` keeps the colour you give it: on native, colour is not inherited. New type: `AureaAvatarTone`.
- **Web `Accordion`: `value` and `onValueChange`**, as on native. With `value`, your state decides what is open: a click (or Enter) does not open or close the item by itself, it calls `onValueChange` with the new list, and the accordion follows `value`. Without `value`, the `<details>` keeps its own state and still opens without JavaScript, and `onValueChange`, if given, hears the new list on every click.
- **Web `Separator`: `label`**, as on native: a text in the middle of the line, such as "or continue with" on a sign-in screen. The two halves stretch and stay silent for the screen reader, which reads only the text. With a label the line is always horizontal. In Windows high contrast the line takes the text colour.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.93.0 @aurea-uds/core@0.93.0 @aurea-uds/fonts@0.93.0 @aurea-uds/icons@0.93.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.93.0
```
