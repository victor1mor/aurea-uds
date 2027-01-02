# v0.122.0

React Native gains the options only the web had, from upload queues and date ranges to site headers, and fields that fit narrow screens.

## ⚠ May break compilation

- `@aurea-uds/native`: `AureaStrings` gains 31 phrases, for the theme switch, the site header, date ranges, file uploads and color names. If you build the whole object with this type, add them.
- `@aurea-uds/native`: `expo-image-picker` and `expo-document-picker` must be version 55 or newer, the Expo line that matches React Native 0.82. You need them only for `PhotoInput` and `FileInput`.
- `@aurea-uds/native`: `DatePickerProps` is now a union, `useAureaTheme()` also returns `preference`, and some appearance, tone and side types have new values. Only code that extends those types or lists every value needs a change.

## Added

Options that only the web had now work in `@aurea-uds/native`, with the same names:

- `Button` and `IconButton`: `variant`, `href`, `quiet`, `grow`, and the `link`, `nav` and `soft` appearances. `Button` also has `keepWidth`, and `IconButton` has `loading` and `fullWidth`.
- `ThemeToggle mode="light-dark-system"`, and `theme="system"` on `AureaProvider`, which follows the device. `toastPlacement` chooses where toasts appear.
- `Form errors`, and `Field` with `name`, `description` and a label beside the control.
- `indeterminate` on `Checkbox`, `indicatorPlacement` on `Switch`, and `defaultValue`, `description`, `error` and `required` on `RadioGroup`.
- `DatePicker` with `range` and `locale`. The range opens the Aurea calendar on the phone too.
- `FileInput` with an upload queue: progress, pause, cancel, retry, a receipt and thumbnails.
- `scrubbable` on `NumberField`, `groupSize` on `OTPField`, and color tracks on `Slider`.
- `Dialog` with `size`, `icon`, `placement` and `dismissible`. `Drawer` from the top and the bottom, with `footer` and `snapPoints`.
- `Header` with site links, a phone menu and a second row of sections. `Tabs` can be vertical.
- `highlightColumn` and `differencesOnly` on `Table`, and choosing several pictures in `Gallery`.
- Work states and pictures on `Badge` and `Chip`, and tones on `Heading`, `Paragraph` and `Code`.

On the web, `Checkbox` and `Radio` in `@aurea-uds/react` gain `onCheckedChange`, which gives your app the value.

## Changed

- `@aurea-uds/native`: outline, ghost and text buttons in the brand tone, and text in the brand tone, use the same color as the web. In the colored brands they were black on light, and hard to read on dark. Aurea Gold does not change.

## Fixed

- `@aurea-uds/react`: a disabled `Collapsible` stays reachable with the Tab key when your app uses Base UI 1.10.
- `@aurea-uds/core`: on narrow screens, `NumberField` with the drag handle, the file rows of `FileInput` and the date range of `DatePicker` fit their box. They were cut off.
- `@aurea-uds/react`: "Keep both" in `FileInput` respects `max`.
- `@aurea-uds/react`: the date range of `DatePicker` closes on the right days when your app answers late.

## Site

- Every new React Native option has a live example.
- The [Quick Start](./docs-quick-start.html) page lists the browsers Aurea supports.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.122.0 @aurea-uds/core@0.122.0 @aurea-uds/fonts@0.122.0 @aurea-uds/icons@0.122.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.122.0
```
