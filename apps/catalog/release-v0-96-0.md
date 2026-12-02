# v0.96.0

Components that already exist start to move. Alerts and banners open and close their height with a spring, the single-choice ToggleGroup slides its selection, toasts rise with a spring and draw their check, and Accordion and Collapsible open with a spring.

Every movement uses the spring and duration tokens. With reduced motion turned on, nothing moves. At rest, the HTML is the same as before.

## Changed

- **`Alert` and `Banner` open and close their height.** An alert that appears after the person has interacted with the page opens with the smooth spring; content already on the page when it loads does not "appear". Dismissed with the close button, it closes its height, its opacity and the gap in its stack with the firm spring, and only then calls `onDismiss`, so whatever is below moves up instead of jumping. If your app keeps the alert, it returns to how it was. When an alert changes tone (from "saving" to "saved"), the new icon grows out of a blur and the text rises. ⚠ `onDismiss` now arrives after the spring (about 350 ms); with reduced motion it is immediate, as before.
- **The `Banner` close button is the `CloseButton`**, the same circle as the `Alert`. It was the small ghost `IconButton`.
- **Native `Alert`:** dismissed, it closes its height with the firm spring before `onDismiss`; when it changes tone, the icon grows and the text rises (no blur: the device has none).
- **Single-choice `ToggleGroup`:** the selected background slides from the previous button to the new one with the firm spring, like the `SegmentedControl`. With `multiple` or `detached`, nothing changes.
- **`ButtonGroup`:** in a group without a background (ghost buttons), the hover background slides from button to button. In attached groups (`ButtonGroup` and `ToggleGroup`), pressing sinks the button's content (the group still does not shrink), and the divider next to the hovered button fades out.
- **Toasts (`useToast`):** they rise from 0.96 with the smooth spring instead of entering from off-screen; the stack fans out with the same spring; they leave faster than they enter. The check of a success toast and of "Link copied" draws itself from left to right (right to left in right-to-left pages).
- **Native `Toast`:** rises from 0.96 with the smooth spring; the success check is revealed by a sliding cover (position only, so it runs on the device's animation driver).
- **"Link copied" from `Button share` stays 2 s** (was 1.5 s), on the web, in `aurea.js` and on native — the same as the `CodeBlock` "copied" message.
- **`Accordion`:** the height opens with the smooth spring, without overshooting, and closes with the firm one, in browsers that can animate to the content height (`interpolate-size`: today Chrome and Edge); elsewhere it opens at once, as before. The answer of an item the person opens moves down 6 px out of a blur, in every browser. The horizontal accordion does not change.
- **`Collapsible`:** the height opens with the smooth spring and closes with the firm one; the section moves down out of a blur.
- **Native `Accordion`:** the answer opens and closes its height (it used to only fade in over 200 ms), moving down 6 and fading in. While closing, it leaves the screen reader at once and the screen when the spring ends.

## Fixed

- **The native `Toast` entrance never played.** While the device had not yet answered whether reduced motion was on, the toast was shown in full, and by the time the answer arrived there was nothing left to animate. It now waits for the answer.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.96.0 @aurea-uds/core@0.96.0 @aurea-uds/fonts@0.96.0 @aurea-uds/icons@0.96.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.96.0
```
