# v0.108.0

Select, Combobox, MultiCombobox and ListBox move with the spring tokens, and the web Combobox gets the search props of the native one.

## Changed

On the web, only the change moves: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `Select`, `Combobox` and `MultiCombobox`: the list opens like the menu — it grows with the spring, the options come in one after another, and the highlight slides between options with the mouse (it jumps with the keyboard).
- `Select`: the new value comes into the field from below when the option is further down the list, and from above when it is further up, out of a short blur, with the smooth spring.
- `Combobox`: the chosen option rises into the field, out of a short blur; the height of the list follows the filter and the results of a remote search with the smooth spring; the clear button grows in with the firm spring and leaves faster.
- `MultiCombobox`: a new chip grows in from 0.9 out of a short blur, and the others slide to their new place.
- `Combobox`, `MultiCombobox`, `Select` and `ListBox`: when an option is checked, the check mark draws from left to right and grows in with the firm spring.

On native, with reduced motion nothing moves.

- `Select`: the new value comes into the trigger from below or from above, with the smooth spring, and the options of the sheet come in one after another when it opens.
- `Combobox`: the chosen option rises into the field, the options of the sheet come in one after another, and the clear button grows in with the firm spring.

## Added

The web `Combobox` gets the search props of the native one, with the same names:

- `onSearchChange` receives what was typed, after `searchDelay` (250 ms by default; `0` calls on every letter). With it, Aurea does not filter: the app searches and Aurea draws what comes back.
- `loading` shows the wait: in place of the empty message, or above the list while the previous results are still on screen.
- `onEndReached` says the end of the list was reached — where a remote catalogue pages. A list that does not fill its height has reached the end too, and it does not fire while `loading`.
- `searchPlaceholder` is the hint while the list is open.
- `clearable={false}` takes the clear button away.

## Includes v0.107.0

### Fixed

- **`MessageList` stays at the latest message when the list grows twice in a row.** When two photos at the end finished loading one right after the other, the conversation could end up about 360 px above the latest message. Now only scrolling up takes it away from the end.
- **`MessageList` no longer pushes the conversation down when the loading spinner appears at the top.** While older messages load, the top row grows with the spinner; the position used to come back only on the next frame, so anything reading the page in between (a screen reader, a test) saw the conversation 24 px lower. Now the position is held in the same update in which the top or bottom row changes (`loadingBefore`, `loadingAfter`, `hasMoreBefore`, `hasMoreAfter`).

## Includes v0.106.0

### Changed

The agent pieces receive their data live, so they move without waiting for the person to interact with the page, like a conversation. What is already on screen when the piece mounts stays still, at rest the HTML is the same as before, and with reduced motion nothing moves.

- `TaskQueue`: a task that arrives opens its height with the smooth spring and its background lights up once, in the tone of its state; the others slide to their new place with the firm spring.
- `InvocationPanel`: a new step opens its height; a step with a body (`<details>`) opens with the smooth spring. Closing stays instant.
- `EventStream`, `TraceTimeline`, `ModelUsage` and `MemoryLedger`: a new item rises out of a blur, and a list that changes order (or a filter that closes the gaps) slides with the firm spring. Up to 200 items; above that, they jump. A memory's details open with the spring.
- `AgentStatus` and the `HealthMatrix` cell: when the state changes, the new word rises out of a blur and the width follows with the smooth spring.
- `HumanApproval`: once the request is decided, the outcome rises out of a blur where the buttons were; a new title rises too.
- The bars of `TraceTimeline`, `CostMeter` and `ModelUsage` move to their new width with the smooth spring (the usage bars in a cascade), and the usage total and the amount spent roll like the `KPI` number.
- `Button`: a straight trailing arrow (`arrow-right`, `arrow-left`) tilts 45° upward under the pointer with the firm spring, and comes back when the pointer leaves. Only where there is a pointer; other icons do not change.
- `Code` (and `code` inside `Prose`): 6 on each side and 2 above and below (was 4 and 2), on the web and on native.

### Added

- **`font`, `leading`, `italic`, `tracking` and `align` with `auto`, `left` and `right` on the web `Text`** — the native names and values. Each option you pass wins over the type. Italic exists only in the body font (Inter); on headings and code it changes nothing, and the browser does not slant the letters on its own. The `TextFont`, `TextLeading`, `TextTracking` and `TextAlign` types are exported.

## Includes v0.105.0

### Changed

- **`Radio` and `Switch` with a `description`** (web): the label now uses the medium weight (500), like the `Checkbox` label, instead of bold; the description is 12 with a 16 line height, in the regular weight (it was 14). `RadioGroup variant="card"` uses the same `Radio`, so it follows.
- **`Accordion` questions are headings** (web): each question now sits in an `<h3 class="accordion-title">` inside the `<summary>`, level 3, as on native. Screen readers list every question among the page headings. Nothing changes on screen: the heading takes the trigger's type, with no margin, also inside `Prose`. ⚠ If you styled `span.accordion-title` by its tag name, it is now an `h3`; the class is the same.
- **Rolling numbers** (web, in `KPI`, `Progress` and anything that rolls a number): a digit that appears (60 → 100, the "1") or that stays the same (15 → 25, the "5") showed a "0" during the roll. Every digit now starts in its own place.

### Added

- **`shimmer` on `Text`, web and native**: the "working" shimmer. Outside the band the letters are the muted text colour (`--muted-foreground`; on native, `mutedForeground`, fully opaque), so the line stays readable at 4.5:1 or more in every brand and theme, and a band in the text colour passes over them. The text announces itself as busy (`aria-busy`; on native, `accessibilityState.busy`). With reduced motion, and in Windows high contrast, the text stays still, whole, in its own colour.

## Includes v0.104.0

### Changed

On the web, only the change moves, and only after the person has interacted with the page: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `Table`: when rows change place (a new order, or `differencesOnly` hiding and showing rows), each row that stays slides from its old place to the new one with the firm spring, and a row that comes back fades in. Up to 200 rows; above that, they jump.
- `DataGrid`: the same when sorting by a header.
- `TreeView`: a folder opens its height with the smooth spring and its children come in one after the other (the menu cascade, up to the sixth); the caret turns with the firm spring. Closing stays instant.
- `SortableList`: the grabbed row grows a little (1.02) with the firm spring, together with its shadow.
- `Chart`: chart marks (bar, line, area, pie, radar, scatter, funnel, treemap) that do not set their own timing animate with the duration and curve of the smooth spring; a mark that sets its own timing keeps it.
- `KPI`: a new trend comes in from the side the number moved to (from below when it went up, from above when it went down), out of a blur, and the width follows with the smooth spring.
- `Timeline`: an event added at the top rises out of a blur and the ones below move down to their new place; an event added at the end just rises.

On native, with the `t.spring` springs; with reduced motion nothing moves.

- Native `Chart`: on first draw, bars grow from the baseline and the line draws from left to right; when the data changes, each point moves to its new value with the smooth spring.
- Native `KPI`: the trend comes in from the side the number moved to, as on the web.
- Native `Timeline`: a new event rises in, fading (without the blur, which iOS does not draw).

### Added

- **Native `Table variant="rows"` and `striped`** (the web names): `rows` drops the card of each row and keeps the rows 4 apart, and a pressable row darkens while pressed (the text at 6%); `striped` fills every other row (on the card, the text at 6% mixed into the card; with `rows`, the text at 6% with the 16 corner). It is a fill, not a line.
- **Native `KPI variant="brand"`, `bars` and `defaultBar`** (the web names): the brand card, with the medium shadow and the label and trend in the ink; and the bars, each one a radio button (the last one chosen when nothing is said), with the reading of the chosen bar on top. The `AureaKPIBar` and `AureaTableVariant` types are exported.

## Includes v0.103.0

### Changed

On the web, only the change moves: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `Checkbox` and `CheckboxGroup`: when checked, the check mark draws from left to right and grows in with the firm spring; when unchecked, it leaves faster. The indeterminate dash and the `pill` capsule do the same.
- `Radio` and `RadioGroup`: the dot of the new option comes in with the firm spring, and the old one shrinks away. In `variant="card"`, the chosen card rises a little.
- `Switch`: the knob travels with the firm spring. Pressing it does not change.
- `TagGroup`: a new tag grows in; when one is removed, the others slide to their new place.
- `Calendar`: the new month comes in from the side you moved to, the month name changes only in the letters that differ, the mark of the chosen day slides to the new day, and a pressed day sinks to 0.9 and springs back.
- `Calendar mode="range"` and `DatePicker range`: the days between the ends sit on one soft band, and the two ends close it. Before, the middle days looked the same as the ends.
- `DatePicker`: when another day is picked, the field text changes only in the parts that differ.
- `ColorArea` and `ColorPicker`: a click on a point takes the knob there with the firm spring, while dragging stays under the pointer. The colour window is 248 wide (it was 240).
- `FileInput`: with a file over the drop area, its icon rises; the rows of the queue open and close their height with the spring.

On native, the same pieces move with the `t.spring` springs, and with reduced motion nothing moves.

- `Checkbox`, `Radio` and `RadioGroup`: the mark comes in with the firm spring.
- `Switch`: the knob travels with the firm spring.
- `TagGroup` and `PhotoInput`: a new tag or a new thumbnail grows in. What is there when the screen opens does not move.
- `FileInput`: a new row opens its height.
- **Native `Checkbox`, `Radio` and `Switch` sit at the top by default**: without `align`, the mark is centred on the first line of the label, as on the web (it was centred on the whole block). `align="center"` keeps the old look. This changes labels or descriptions of more than one line that did not pass `align`.

### Added

- **`DateField` and `TimeField`**: a date or a time typed in parts — day, month and year; hour, minute and AM/PM —, in the order of the language (`locale`). Each part is a spinbutton: the arrows step it (and the number rolls), typing fills it and moves on, Backspace erases, Home and End go to the ends. Inside a `Field`, the label and the error reach them on their own.
- **`DatePicker mode="time"`**: the time, typed in parts, with the value a `Date` — the same as native.
- **`icon` on `RadioGroup.Item`**: a picture before the name, filled when the option is chosen, as on native.
- **`value`, `onChange` and `max` on `FileInput`**: the files controlled from outside, and the most the field holds — extra files are cut, and when it is full the drop area hides until a file is removed.
- **Native catches up with the web**: `Checkbox variant="pill"` and `tone="success"`; `RadioGroup indicatorPlacement="none"` on cards; `SegmentedControl` with `size`, `icon` on items, `wrap` and `orientation="vertical"`.

## Includes v0.102.0

### Changed

On the web, only the change moves: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `Badge` and `Chip`: the new text rises (only the letters that change) and the width follows with the smooth spring; the count rolls to the new number; an anchored badge (`anchor`) shrinks away and grows back in from its corner.
- `Avatar`: a photo that was still loading comes in out of a blur; a photo from the cache appears as always.
- `AvatarGroup`: a person who joins grows in; a person who leaves opens the gap, and the others move to their new place.
- `Card variant="interactive"`: under the pointer it lifts with the firm spring and the media inside zooms in a little (1.04); with reduced motion the media does not grow.
- `Carousel`: the slides entering and leaving the view shrink a little (they do not fade, so their captions stay readable); the current dot stretches into a pill (`--space-5`).
- `MediaPlayer`: the play icon swaps out of a blur, and a new video fades in.
- `MessageList`: a new message rises and grows from the bottom corner on its own side (only the bubble moves).
- `MessageComposer`: the "replying to" strip (and the attachments strip) opens its height with the smooth spring.
- `CodeBlock` with `maxLines`: expanding and collapsing move the height with the smooth spring, and the button text changes; "copied" draws only the check.
- **The `Carousel` stops with the current slide in the middle, whole** (slides snap to the center; the first and last keep the spare room on the outside). The lit dot and the arrows measure center to center. With full-width slides, nothing changes on screen.
- **The `Carousel` edges blur instead of cutting hard**, only on the side that still hides slides: the edge fades on a soft curve and a band of up to 40 (`--space-10`, never wider than the neighbor that peeks in) blurs by `--space-1`. It follows the scroll with no script; where the browser lacks scroll-driven animations, the edge is cut as before. It works in both writing directions.
- **Every card has the small surface shadow** (`--shadow-sm`, the same as fields), on web and native, in both themes and every brand. `inset`, `outline` and the brand card stay without it; the native `raised` keeps the large one. The top `accent` stroke adds to the shadow.
- **Native, motion:** `Badge` (the text, the count and the width; the anchored badge shrinks away and grows back in) and `Avatar` (a slow photo fades in), with the `t` springs and durations; with reduced motion nothing moves.

### Added

- **Web `Card variant="brand"`**: the brand card with the native name. `fill="brand"` keeps working as an alias. Nothing changes on screen.
- **Native `Card lift`**: a pressable card that, under the finger, lifts 4 with the firm spring and gets the medium shadow instead of shrinking (the pair of the web `lift`); with reduced motion, only the shadow.
- **Web `Gallery minTileWidth`** (the native name): the minimum width of each tile, as a number (pixels) or a CSS length; without it, the usual 8rem.

## Includes v0.101.0

### Changed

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

### Added

- **`leading` and `trailing` on the web `Button`**: a free slot before and after the label (a logo, an image, a count), with the same name as on native. Aurea does not tint what goes in.
- **`framed` on the native `EmptyState`**: with `framed={false}`, the icon stands alone, without the round frame, as the web shows it by default. Without the prop nothing changes.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.108.0 @aurea-uds/core@0.108.0 @aurea-uds/fonts@0.108.0 @aurea-uds/icons@0.108.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.108.0
```
