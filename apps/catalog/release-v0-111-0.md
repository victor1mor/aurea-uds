# v0.111.0

The rest of the motion effects across text fields, choice fields, buttons and navigation, notices and overlays, charts and tables, and agents and chat — with the new options some of them need.

## ⚠ May break compilation

- **New strings in `AureaStrings`**: `fileDropActive`, `chatStop`, `chatReactions`, `eventStreamNew` and `healthLatency`. If you pass a whole strings object, add them.

## Text fields come alive

- `Field`: when the help or error message changes, a word with a number in it ("8 characters" → "12 characters") rolls digit by digit instead of rising (web and native).
- `NumberField`: holding + or − speeds up — a 400 ms pause, then steps from 150 ms down to 40 ms (web and native; native did not repeat before). A press past a limit nudges the number toward the press and it springs back.
- `OTPField`: the focus ring glides from one box to the next (web and native).
- `PasswordField`: the text resolves in after each show/hide (web and native).
- `Checkbox` (native): the fill grows in with a spring while the check draws itself.
- `FileInput`: on the web, dragging a file over the zone says "Drop to add", the upload percentage sits beside the bar and rolls, and the finished check draws itself; on native, a removed file's row closes before it leaves.
- `FileInput` (web): the file row is now a capsule, as on native; so are the file attachments in `MessageList` and `MessageComposer`.
- `SearchField`: the clear button grows in with a spring (web and native) and, on the web, shrinks out.

## Choice fields come alive

- `RadioGroup` (list): the selected option gets a soft highlight that glides to the new one (web and native); on native the old dot shrinks and the selected card lifts, like on the web.
- `TagGroup`: the selected tag gets a check that draws in while its width springs; new tags arrive from a blur and removed tags shrink away while the others glide.
- `Combobox` (native): the sheet follows the filtered height.
- `DatePicker` changes only the parts that differ — rising for a later date, dropping for an earlier one (web and native, time too). The `DatePicker` range and `ColorPicker` panels grow out of their trigger; the range `Calendar` stretches its band with the pointer and glides its ends.
- `Slider`: a value bubble, rolling digits, a strain at the limits, a spring jump on track clicks and a little momentum after a quick release (web and native; the colour slider gets the spring jump).
- `SegmentedControl` items: `badge`, `selectedBadge` and `rollingBadge` (the badge digits roll to the new price).

## Buttons and navigation come alive

- `Button`: `loadingText` (web and native) — the label while busy ("Saving…"), or `false` to fold the button into a circle with only the spinner; the screen reader still hears its name. When the tone changes, the colour arrives on the same spring as the width. On native, the arrow now leaves forward and the check draws itself when the icon changes.
- `Icon`: the bell rings and the heart bursts when they turn to the filled form (web and native).
- `ThemeToggle`: the icon arrives nudged toward the chosen theme (web and native); the three-way switch glides.
- `DropdownMenu`: `mobileSheet` (web and native) — on a narrow screen the menu rises from the bottom as a sheet; drag it down to close.
- `Breadcrumb`: neighbouring crumbs slide into place. `CommandPalette`: rows glide and the highlight travels; `CommandPaletteShell` springs to its new height. `Pagination`: numbers move like a belt.
- `Sidebar`: groups open and close by height; a numeric count rolls; reordered items slide; the panel title rises into the new section's name.
- `Stepper`: `children` (web and native) — the current step's content, which comes in from the side and springs to its new height; a changing step note rises in.
- `AppShell`: `topbarScrollEffect` (`"solid"` or `"compact"`) — the top bar reacts to scrolling; the current area's underline glides.
- `TableOfContents`: `indicator="track"` — the reading line, which bends at nested headings and fills as you read.
- `ScrollShadow` (native): the edge line fades on the motion tokens.

## Notices and overlays come alive

- `Alert` (native): an alert that arrives after the first screen opens its height on a spring, as on the web.
- `Dialog` and `ConfirmDialog` (native): a new title rises in when an open dialog changes step.
- `Drawer` (native): drag it toward its edge to close; past a third of its width, or with a flick, it closes with your finger's speed. Dragged inward, it resists.
- `Drawer` `snapPoints` (web) and `BottomSheet` `snapPoints` (native): the heights a bottom sheet rests at, as fractions of the screen or pixels. Releasing picks the height by distance and speed; below the smallest, it closes. `defaultSnapPoint` sets where it opens.
- `HoverCard`: a card that opens right after another one only fades in.
- `NotificationCenter`: a row removed while the panel is open closes its height; "Mark all as read" cascades down the list.
- `Skeleton` and `DataState`: when loading ends, the content rises 4 pixels into place and the height springs from the placeholder to the content. On native, `SkeletonGroup` pulses in a wave.
- `Toast`: stacked toasts peek 14 pixels (was 12). On native, toasts now stack like on the web — tap one behind to fan them out — and the front one can be swiped away.
- `Tooltip`: when an open tooltip's text changes, the bubble springs to its new size.
- `Banner`: `progress` adds a counting ring in place of the icon (a trial notice); `messages`, `interval` and `controls` make an announcement bar that rotates, with a ring around the pause button counting the time; `countdown` and `onCountdownEnd` add a live countdown.
- `Banner variant="consent"`: `preferences="inline"` turns the notice into the preferences panel in place, instead of opening a dialog. The dialog stays the default.
- `ProgressCircle`: fills when it appears, and a color change made by the app at a threshold is smooth.

## Charts and tables come alive

- `Chart` (web): a reference line glides on the smooth spring when the data change; the `ChartTooltip` cursor and bubble glide on the firm spring and its number rolls. A `Sankey` now wears the Aurea ramp, grows in from the middle and changes shape on the spring; `particles` adds dots that run along its ribbons.
- `Chart` (native): bars grow in a cascade; the axis and the grid glide when the data change; the selection cursor glides and a sideways drag moves it; `endDot` marks where a line ends.
- `Table`: `highlightColumn` highlights a column and glides when it changes; checks draw in when the table comes into view; a cell marked `data-roll` rolls its number when it changes. On native, with `keyExtractor`, rows slide when they are reordered.
- `DataGrid`: the selection jumps between rows on the firm spring. `TreeView`: the selected row's highlight glides.
- `KPI`: `countUp` counts up from zero when it appears (web and native). `Timeline`: the line draws and the dots pop in.
- `Carousel`: `autoplay` rotates the slides, with a draining dot and a Pause button.
- `Dialog` (web): `origin` makes the dialog grow out of an element — a card's quick look — and go back into it.

## Agents, chat and page blocks come alive

- `MessageList`: replies stream in by chunks that fade in (`streaming`), a thinking line with the working shimmer (`thinking`), and reactions (`reactions`, `onReact`) that grow in with rolling counts. A `<details>` in a message opens by height, and when you are at the end, earlier messages glide up by the new height instead of jumping.
- `MessageComposer`: `generating` and `onStop` turn the send button into a stop button — the same button, so focus stays.
- `EventStream`: new events can wait behind a button (`pendingCount`, `onShowPending`); unread events show a dot, and marking them read sweeps a hairline down the list.
- `AgentStatus`: while thinking or running, the dot becomes a spinning ring.
- `TraceTimeline`: an `active` span has a shining square leading edge; `connectors` links nested spans to their parent.
- Disclosure arrows in `InvocationPanel`, `MemoryLedger` and `InterAgentMessage` now rotate.
- `KPI`: a new label enters from the direction the number moved (web and native).
- `HealthMatrix`: `selectedId`/`onSelect` with a gliding highlight, and an entry's `latency` line that morphs.
- `CostMeter`: `history` draws the spend line. `MemoryLedger`: `enterFrom` makes a new row glide from the field.
- `AvatarGroup` shows the name on hover; `MediaPlayer` glides the played track on jumps; `CodeBlock`'s expand arrow rotates; `Section variant="hero"` gains `reveal`; `Button` gains `keepWidth`.

## Everywhere

- With reduced motion, nothing moves.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.111.0 @aurea-uds/core@0.111.0 @aurea-uds/fonts@0.111.0 @aurea-uds/icons@0.111.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.111.0
```
