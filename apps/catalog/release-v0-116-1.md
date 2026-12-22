# v0.116.1

The native DatePicker and hold-to-confirm button are named correctly in the browser, the web calendar fits narrow spaces, and chart labels keep their colour with Recharts 3.11.

## Fixed

- `@aurea-uds/native/system`: in the browser, the calendar and time panels of the `DatePicker` now carry the name of their field, so a screen reader announces "Due date" instead of an unnamed dialog. Android and iPhone are unchanged.
- `@aurea-uds/native`: in the browser, a `Button` or `LinkButton` with `onHoldConfirm` has its text once in its accessible name. It used to be repeated, and spelled out letter by letter while the text changed. Android and iPhone are unchanged.
- `@aurea-uds/core`: the calendar of the `DatePicker` can use all the room available around it. In a narrow area it was held to the width of the screen minus 32, and the last column of days ended up outside. On ordinary screens nothing changes.
- `@aurea-uds/core`: the axis labels of the `Chart` keep Aurea's colour with Recharts 3.11, which now writes its own colour inline. On the dark theme, contrast goes from 3.47:1 back to 7.76:1. To change the colour, set `--muted-foreground` on the element around the chart; a rule of your own aimed at the label text, even with `!important`, no longer wins.

## Site

- On the `Header` page, the menu button of the example opens the menu of its own bar on a phone, and the links can be reached with Tab and clicked.
- The box around a calendar example goes back to its height after you pick a date, also when your system asks for less motion, and at 320 the whole calendar fits.
- The `Chip` playground shows each variant in its own tone, and the copied code no longer carries the tone of the example.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.116.1 @aurea-uds/core@0.116.1 @aurea-uds/fonts@0.116.1 @aurea-uds/icons@0.116.1
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.116.1
```
