# v0.120.0

Each component keeps its own text size, nothing fades into the background it sits on, native details catch up with the web, and importing only the Button costs a quarter of what it did.

## ⚠ May break compilation

- `@aurea-uds/native`: `AureaStrings` gains `holdToConfirm`. If you build the whole object with this type, add it.
- `@aurea-uds/react`: `type` in `useToast` accepts only `info`, `success`, `warning`, `danger`, `loading` and `error`. Any text used to compile, and the toast came out with no color or icon.
- `@aurea-uds/contracts`: the fields of `api-surface.json` and `api-surface-native.json` have English names, and `referencePreset` is gone from the contract.

## Added

- `@aurea-uds/react` accepts the native names next to its own: `type` on `Heading` and `Paragraph`, a number in `weight` on `Text`, `source` on `Avatar`, `Image` and the photo of `NavList`, and `duration` in `useToast`.
- `@aurea-uds/native`: `label` on `Input`, `PasswordField` and `DatePicker`, the name a screen reader says when there is no visible label.
- `@aurea-uds/react` and `@aurea-uds/native` resolve through `require`, so Jest finds them.

## Fixed

- `@aurea-uds/core`: fields, `Tabs`, `SegmentedControl`, `Stepper` and `TreeView` keep their own text size, 14, wherever they are placed. Fields stay at 16 on phones.
- `@aurea-uds/core`: tracks, tags, badges, keys and code are visible on a gray card, and so is an `Alert` inside a card or a dialog.
- `@aurea-uds/core`: the selected day of `Calendar`, the red button and `Collapsible` stay readable under the mouse.
- `@aurea-uds/core`: in narrow spaces, `MemoryLedger`, `InterAgentMessage`, `DataList`, `MediaPlayer` and `MultiCombobox` no longer overlap, and the number of `KPI` shrinks to fit.
- `@aurea-uds/core`: vertical `Tabs`, the vertical color track of `Slider` and vertical `Toolbar` groups have the right shape.
- `@aurea-uds/core`: bars meant to be compared start at the same point in `ModelUsage` and `TraceTimeline`, and `CodeBlock` uses IBM Plex Mono.
- `@aurea-uds/react`: `Chart` shows the first and last names of the axis in full, and its legend follows the order of the series.
- `@aurea-uds/react`: `CostMeter`, `ModelUsage`, `ToolPermission` and `EventStream` are groups for screen readers, not repeated page regions.
- `@aurea-uds/react`: an app that imports only `Button` ships 17 KB compressed instead of 67 KB, not counting React.
- `@aurea-uds/native`: step names no longer touch in a horizontal `Stepper`. When only one fits, it is the step with an error, or the current one.
- `@aurea-uds/native`: with the keyboard open the first tap counts, and `Dialog`, `ConfirmDialog` and `Drawer` move up with it.
- `@aurea-uds/native`: on iOS, windows close with the VoiceOver escape gesture, and toasts, alerts and refused files are announced.
- `@aurea-uds/native`: steps, radios, lists, titles, tables and timelines match the web drawing.
- `@aurea-uds/native`: the number of `KPI` with `countUp` was almost invisible, and an `Alert` that arrives after the first screen could stay invisible. Both now appear.
- Spring animations end on time on screens that draw few frames.

## Changed

- The published packages are in English and carry no internal comments. Your editor shows a description for every prop.
- `@aurea-uds/tokens`: `./json` no longer has a `$description` for each token.

## Site

- Each page says what else to install, with the version, and examples use the current names.
- The Tokens page lists every CSS name, with search.
- The accessibility page measures its contrast numbers when the site is built, and says where Ember falls short.
- A page with the licenses of everything the site ships.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.120.0 @aurea-uds/core@0.120.0 @aurea-uds/fonts@0.120.0 @aurea-uds/icons@0.120.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.120.0
```
