# Animation

The motion Aurea ships, the tokens behind it, and how it stops when the user asks for less movement.

Aurea moves little, and only to explain a change: a window that opens, a button that is pressed, something that is still loading. Most of it is plain CSS in the core stylesheet; the pieces that measure or follow something, like a number that rolls or a slider that stretches, run a little JavaScript inside `@aurea-uds/react`. There is no animation library to install.

## Built-in motion

These are the main ones; many other pieces move the same way when something changes:

| What | How it moves |
|---|---|
| `Button` and `IconButton` | colors change smoothly; the button sinks a little while pressed, on the firm spring; a new label rises in letter by letter (only the letters that change), the width follows on the smooth spring, the leaving icon goes out and the check draws itself |
| `Dialog` | the backdrop fades in; the window fades in from slightly larger, and leaves slightly smaller |
| `Drawer` | slides in from its side |
| `Popover` and `Tooltip` | fade and grow in, fade and shrink out |
| `Toast` | slides in, and slides out in the direction it was swiped |
| `Accordion` | the chevron turns when an item opens |
| `Spinner`, `Skeleton`, `Progress`, `ProgressCircle` | loop while the wait has no end |

A tooltip opened from the keyboard, or moved to a neighbor, appears at once, without the entry animation.

These move too:

- **`Button` with `onHoldConfirm`** fills while held, at the pace of the clock; let go early and it springs back with a shake.
- **`KPI`** rolls a changed value, digit by digit, the way the number moved.
- **`Slider` with `elastic`** stretches past either end and springs back with the release speed; the thumb swells and the value tag sways.
- **`ThemeToggle`** swaps the sun and the moon with a turn; on the web the new theme opens from the button in a circle (`transition="eclipse"` crosses the page).
- **`SegmentedControl` and `Tabs`** slide the selected background to the new choice on the firm spring.
- **`Text` with `shimmer`** sweeps a band of light across the words while something works.

```tsx
import {Button, Popover} from "@aurea-uds/react";

export function Example() {
  return (
    <Popover trigger={<Button>Open popover</Button>} title="Popover">
      It grows in and shrinks out.
    </Popover>
  );
}
```

## Motion tokens

Every transition in the core reads its timing from a token. Use the same tokens in your own CSS, and your motion matches the rest of the interface.

| Token | Value | Used for |
|---|---|---|
| `--duration-fast` | 120ms | color changes, presses, and dialogs, popovers and tooltips that leave |
| `--duration-base` | 180ms | the switch, popovers and tooltips that enter |
| `--duration-slow` | 280ms | dialogs, drawers and toasts that enter |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | the default curve |
| `--ease-emphasized` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | the drawer and the toast sliding in |

```css
.result-row {
  transition: background var(--duration-fast) var(--ease-standard);
}

.result-row:hover {
  background: var(--fill-1);
}
```

The loops (the spinner, the skeleton pulse, the indeterminate progress and the text shimmer) keep their own timing, because they repeat.

### Springs

Some motion follows a spring instead of a curve: it starts fast, slows down on its own, and can be interrupted midway without a jump. Each spring token holds the duration and the curve together, so it goes right after the property:

| Token | Settles in | Used for |
|---|---|---|
| `--spring-smooth` | 753ms | a size that follows new content, a value that changes; it never overshoots |
| `--spring-roll` | 932ms | the digits that roll; it never overshoots |
| `--spring-firm` | 350ms | presses, the selected item that slides, an icon that swaps; it overshoots by 1.5% and settles |
| `--spring-elastic` | 987ms | rubber that springs back, a tag that sways |

```css
.chip {
  transition: transform var(--spring-firm);
}
```

The curve is a CSS `linear()` easing, which every current browser supports. On React Native the same springs are in `useAureaTokens().spring` (`springSmooth`, `springRoll`, `springFirm`, `springElastic`), with the names `Animated.spring` takes:

```tsx
import * as React from "react";
import {Animated} from "react-native";
import {useAureaTokens} from "@aurea-uds/native";

export function useSpringIn(): Animated.Value {
  const t = useAureaTokens();
  const value = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.spring(value, {toValue: 1, ...t.spring.springFirm, useNativeDriver: true}).start();
  }, [value, t.spring.springFirm]);
  return value;
}
```

At rest nothing changes: a label or a number is only split into pieces while it changes, and it is whole text again when the motion ends.

## Entering and leaving

Dialogs, drawers, popovers, tooltips and toasts are built on Base UI. While one of them enters, it carries `data-starting-style`. While it leaves, it carries `data-ending-style`. The core sets the start and end look on these attributes, and the transition does the rest.

Change the movement by writing your own rule for the same attributes. Your CSS sits outside the `aurea` cascade layer, so it wins:

```css
.popover[data-starting-style],
.popover[data-ending-style] {
  opacity: 0;
  scale: 1;
}
```

This popover now only fades. See [Styling](./docs-styling.html) for the other state attributes.

## Reduced motion

Aurea follows the system setting. When the user turns on "reduce motion", the media query `prefers-reduced-motion: reduce` matches, and the stylesheet acts on its own:

- **One global rule.** It cuts every animation and every transition on the page to almost zero, plays each animation once, and turns smooth scrolling off.
- **The spinners keep turning, slower.** The `Spinner` and the indeterminate `ProgressCircle` turn at a third of their speed, without end. Stopped, they would read as nothing loading.
- **Rules for single parts.** They remove the transition of the slider thumb, the color area thumb, the color swatch, the progress circle fill and the accordion chevron. The skeleton stops pulsing.
- **The indeterminate progress bar** does not freeze as a short piece, which would read as a value. It shows the whole bar, dimmed.

CSS cannot reach motion you start from JavaScript. Check the same setting before you animate:

```ts

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
```

## React Native

React Native has no stylesheet cascade, so there is no global rule. The native components that animate ask the system first, and stay still when the user asked for less movement ("Reduce Motion" on iOS, "Remove animations" on Android). The `Spinner` is the exception, as on the web: it keeps turning, at a third of its speed.

The same question is public for your own animations: `useReduceMotion()`. It returns `true`, `false`, or `null` while the system has not answered yet. Wait for the answer, so not even one frame plays for someone who asked for none. The durations come from the tokens, as numbers in milliseconds.

```tsx
import * as React from "react";
import {Animated} from "react-native";
import {useAureaTokens, useReduceMotion} from "@aurea-uds/native";

export function FadeIn({children}: {children: React.ReactNode}) {
  const t = useAureaTokens();
  const reduce = useReduceMotion();
  const opacity = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (reduce === null) return;
    if (reduce) { opacity.setValue(1); return; }
    Animated.timing(opacity, {toValue: 1, duration: t.size.durationBase, useNativeDriver: true}).start();
  }, [reduce, opacity, t.size.durationBase]);
  return <Animated.View style={{opacity}}>{children}</Animated.View>;
}
```

## Next steps

- Target state attributes in [Styling](./docs-styling.html).
- See every token on the [Tokens](./tokens.html) page.
- Read how Aurea handles accessibility in [Accessibility](./docs-accessibility.html).
