# v0.121.0

One name for each idea ahead of 1.0, tables that fit their box, status badges you can see on light, 44-pixel touch targets, and a site that opens in your system theme.

## ⚠ May break compilation

- `@aurea-uds/react`: `AureaStrings` gains `sortableMoveUp` and `sortableMoveDown`. If you build the whole object with this type, add them.
- `"brand"` joins six tone types: `TypographyTone`, `BadgeVariant`, `TimelineTone` and `AlertVariant` in `@aurea-uds/react`, `AureaTextTone` and `AureaBadgeTone` in `@aurea-uds/native`. Only code that lists every value needs it.

## Removed

- `@aurea-uds/tokens`: 19 colors that no component used: the eleven `--oracle-*`, and eight old status colors, such as `--success-500` and `--danger-800`. The [Migration](./docs-migration.html) page lists each one and what to use instead.

## Added

- One name for each idea, on both platforms. Every old name still works. Examples: `loading`, `disabled`, `error`, `onValueChange`, `selectedId`, `tone`, and `header…` instead of `topbar…` on `AppShell`. The full list is on the [Migration](./docs-migration.html) page.
- Public names that were in Portuguese have an English name, such as `createStyles`, `withOpacity` and `createGlyph`.
- `@aurea-uds/react`: tapping the handle of `SortableList` and `BlockEditor` opens "Move up" and "Move down", for people who cannot drag.
- `@aurea-uds/native`: `gap` on `Stack`, `Cluster` and `Grid`, `anchorShape` on `Badge` and `Chip`, and `labelHidden` on `RadioGroup`.

## Changed

- `@aurea-uds/core`: `Table` and `DataGrid` fit their box. In a narrow space the text wraps first, and the table scrolls sideways only when it still does not fit.
- `@aurea-uds/core`: status and category badges have a background you can see in the light theme, and so do `Alert` and `Banner`, which use the same colors.
- `@aurea-uds/tokens`: in Aurea Ember, charts start with its orange. `--chart-1` and `--chart-2` trade places, so a chart that sets `--chart-1` by hand in Ember turns yellow.
- `@aurea-uds/core`: on touch screens, fields, list options and the touch area of tabs are 44 tall. With a mouse, nothing changes.
- `@aurea-uds/core`: `OTPField` boxes are circles, the count of `NotificationCenter` is red, nested `Sidebar` items line up with the name above them, and the bars of `Chart` have a rounded top.
- `@aurea-uds/native`: `NumberField` has its buttons inside the field, and the text and icons of all fields line up.
- `@aurea-uds/native`: `RadioGroup` shows its `label` above the options. If your app already writes the name, pass `labelHidden`.
- `@aurea-uds/native`: the selected photo of `Gallery`, `OTPField` and the bars of `Chart` match the web drawing.

## Fixed

- `@aurea-uds/core`: in the light theme, the focus ring of a field with an error is red, like its border. It was yellow.
- An `AureaProvider` inside another keeps what the outer one set: strings, direction and icons on the web; brand, fonts, strings, density and theme in React Native.
- `Skeleton`, `Progress` and `ProgressCircle` are visible in the dark theme of Aurea Ember.

## Site

- The site opens in the theme of your system on the first visit.
- The component gallery shows the real component on every card.
- Eight operations screens were redrawn, and the code below each one draws what you see.
- Code, notices, selected items and page links look the same everywhere.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.121.0 @aurea-uds/core@0.121.0 @aurea-uds/fonts@0.121.0 @aurea-uds/icons@0.121.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.121.0
```
