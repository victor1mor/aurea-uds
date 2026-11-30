# v0.89.0

Motion with life. Springs become tokens; buttons morph their label and width, hold to confirm, KPI numbers roll, the slider stretches, the theme crosses the page, the selected item slides on a spring and text can shimmer while work runs — on the web and on native.

## Added

- **Spring tokens.** `--spring-smooth` (753 ms, never overshoots), `--spring-roll` (932 ms, for rolling digits), `--spring-firm` (350 ms, overshoots by 1.5% and settles) and `--spring-elastic` (987 ms, rubber that springs back). Each holds the duration and the curve together, so it goes right after the property: `transition: transform var(--spring-firm)`. On native they are in `useAureaTokens().spring` (`springSmooth`, `springRoll`, `springFirm`, `springElastic`), with the names `Animated.spring` takes; the settle time is in `size`.
- **Hold to confirm on `Button`** (web and native): `onHoldConfirm`, `holdDuration` (1200 ms by default) and `holdConfirmed`. The button fills while held — mouse, finger, Space or Enter — at the pace of the clock; let go early and it springs back with a shake; when the hold completes, the function runs (and the phone vibrates). A plain click does nothing, and the screen reader hears how to use it.
- **`Slider elastic`** (web and native): pull past either end and the track stretches like rubber, then springs back with the release speed; the thumb swells under the finger; a value tag rises over the thumb and sways with the speed.
- **`ThemeToggle transition`** (web): `"reveal"` (the default) grows the new theme from the button in a circle across the page; `"eclipse"` crosses it from left to right; `"none"` switches at once. It uses the browser's view transition.
- **`Text shimmer`** (web and native): a band of light sweeps across the words while something works, and the text is marked busy.

## Changed

- **A button label that changes morphs** (web and native): only the letters that change rise in (from a blur on the web), the width follows on a spring, the leaving icon goes out, the new one grows in, and a `check` draws itself. The press sinks on the firm spring.
- **`KPI` numbers roll** (web and native): when a text or number value changes, each digit turns the way the number moved, and the digits stop from left to right.
- **The `ThemeToggle` sun and moon swap with a turn** (web and native).
- **The selected item of `SegmentedControl` and `Tabs` slides on the firm spring** (web and native): it arrives sooner, passes by a hair and settles.
- At rest nothing changes: a label or a number is split into pieces only while it changes. With reduced motion nothing moves, except the hold-to-confirm fill, which is a clock. Without the Aurea stylesheet on the page, there is no motion.

## May break compilation

- **The new `holdToConfirm` phrase** in the web `AureaStrings`. If you build the whole strings object yourself, add it.
- **`AureaTokens.spring`** on native. If you build an `AureaTokens` object by hand (in a test, for example), add the field.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.89.0 @aurea-uds/core@0.89.0 @aurea-uds/fonts@0.89.0 @aurea-uds/icons@0.89.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.89.0
```
