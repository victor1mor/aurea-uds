---
title: Accessibility
description: What Aurea does for contrast, keyboard and screen-reader users, and how each part is checked.
icon: eye
sources: css:--focus-*, css:--target-min, css:--touch-control-h-*, css:--success, css:--info, css:--warning, css:--destructive
---

Aurea measures its accessibility instead of promising it. This page lists what the components do on their own, what the test suite checks, and the places where Aurea knowingly falls short.

## At a glance

| Area | What Aurea does | Checked by |
|---|---|---|
| Type | Inter for text, Sora for titles, IBM Plex Mono for code and values | the fonts package |
| Contrast | measured in the browser, in both themes | axe on every page, a contrast matrix for buttons |
| Focus | one visible ring, 2px, on every focusable piece | a sweep that tabs through every preview |
| Touch | 44px targets for buttons and navigation rows; fields, boxes and switches are smaller | geometry tests, native unit tests |
| Keyboard | behavior from Base UI, focus order follows the document | engine and focus-order tests |
| Screen readers | names, states and descriptions wired by the components | axe, native state tests |
| Motion | animations stop when the system asks for less motion | a global CSS rule, a native hook |
| Forced colors | focus and icons repaint in system colors | a forced-colors test |
| Text size | no page scrolls sideways with text at 200% | the site sweep |

## Readable type

Text uses **Inter**, a typeface drawn for screens. Titles, from `h1` to `h6`, use **Sora**. Code and values use **IBM Plex Mono**. All three ship in `@aurea-uds/fonts` as WOFF2 for the web.

Values, such as the figure of a KPI or a number marked `numeric`, use IBM Plex Mono, where every digit has the same width. Other numbers that are read in columns, in tables, also use digits of the same width, in Inter, so the columns line up. Inter also adjusts its shapes to the size of the text on its own (its optical size covers 14 to 32 pixels): more open in small text, a little tighter in large text.

The selected item of a navigation (a tab, the current menu item, the bottom bar) switches its icon to the filled weight. The state changes shape, not only color.

## Contrast

### Measured, not assumed

Contrast is checked on the color the browser actually paints, after every token and color mix is resolved.

- **axe** runs on every page of this site, in the dark and the light theme, with the WCAG 2.0, 2.1 and 2.2 A and AA rules plus best practices. It runs in Chromium, Firefox and WebKit. Five of the six criteria that WCAG 2.2 adds at A and AA have no automated rule in axe: focus not obscured, dragging movements, consistent help, redundant entry and accessible authentication. The first one has a test of its own: it walks four pages backwards with the keyboard, at three screen sizes, and fails if the focused piece is hidden behind the fixed header or the bottom bar. The sweep does not check them; only target size (2.5.8) is checked automatically.
- A **contrast matrix** checks every `appearance` and `tone` of the button, in both themes.
- A unit test fails if text is ever painted with the background color of a state. Filled state backgrounds (`--success`, `--info`, `--warning`, `--destructive`) are for fills; text, icons and bars on the page use their `-400` pair.
- Text on the brand yellow is the ink (`brand-yellow-ink`, `#18181B`), at {{medida:tinta-no-amarelo}}:1, in both themes.
- Every brand (`data-brand`) is checked the same way: axe runs on the pieces the palette touches, in each of the thirteen brands and both themes.

### Known trade-offs

Aurea has a few documented gaps against WCAG and one documented loss for readers with low vision. All are deliberate project decisions, made with the numbers in front of them.

**1. Field boundaries.** Aurea draws no lines (see [Design Principles](./docs-design-principles.html)). Fields and controls are told apart from what is behind them by a fill, not by a border. In the light theme a field is white with a soft shadow: its fill measures {{medida:campo-pagina-claro}}:1 against the page and {{medida:campo-cartao-claro}}:1 inside a white card, where only the shadow draws the edge. Aurea Ember keeps a translucent fill there, at {{medida:ember-campo-cartao}}:1. In the dark theme a field has a translucent fill: {{medida:campo-pagina-escuro}}:1 on the page and {{medida:campo-cartao-escuro}}:1 inside a card. A checkbox, a radio or a switch that is off measures {{medida:controle-pagina-claro}}:1 in the light theme, and {{medida:controle-pagina-escuro}}:1 to {{medida:controle-cartao-escuro}}:1 in the dark one. WCAG 1.4.11 asks for 3:1, so they do not meet it.

**2. Letters that look alike.** The text font is Inter, set without its disambiguation alternates (`ss02`). The capital `I` and the lowercase `l` are the same straight stroke, and the zero differs from the letter `O` only by its width. Titles, in Sora, behave the same way. WCAG does not ask for a particular typeface, but readers with low vision lose a help the previous typeface gave them. What still protects them is the rest of this page: contrast measured in both themes, a visible focus, 44px targets, and pages that do not scroll sideways with text at 200%.

**3. White and yellow marks on the yellow.** In Aurea Gold, the marks inside a chosen control (the switch thumb, the checkbox mark, the radio dot) are white on the yellow: {{medida:branco-no-amarelo}}:1. Fields show their focus in the yellow, {{medida:amarelo-na-pagina}}:1 on the page in the light theme; with the system's "increase contrast" on, it turns graphite. And `currentStyle="brand-white"` on the bottom bar draws white on the yellow, {{medida:branco-no-amarelo}}:1 — it is a style you choose, never the default.

**4. Aurea Ember in the light theme.** The label of its primary button is white on the brand's orange (`#f76500`): {{medida:ember-botao}}:1, below the 4.5:1 that WCAG asks of text. Aurea Ember keeps the colors of the system it was made for, where the button is drawn this way; the brand's own dark text would measure {{medida:ember-escuro}}:1 and black {{medida:ember-preto}}:1, and neither is used. Its links are the same orange: {{medida:ember-link-cartao}}:1 on a card and {{medida:ember-link-pagina}}:1 on the page. Its filled danger color, with white text, measures {{medida:ember-perigo}}:1. The other brands are not affected.

Accent text in the light theme passes: since v0.45.0 the yellow is never text there. Accent text and links are the text color, except for the links of Aurea Ember (4 above).

If your product must meet WCAG AA in full, account for the field boundaries — and, with Aurea Ember, for its primary button, its links and its danger fill.

## Focus

Every focusable piece shows one focus line. It is never a border plus a separate ring.

- Width: `--focus-width`, 2px. Gap from the piece: `--focus-offset`, 2px.
- Inside a clipped container (a table row, a tree item), the ring is drawn inward so it is not cut off.
- In the light theme, the ring of most pieces is the text color (`--focus-strong`): {{medida:anel-na-pagina}}:1 on the page and {{medida:anel-no-amarelo}}:1 around the yellow button. Fields use the yellow (trade-off 3 above). In the dark theme, the ring is the brand color: the yellow in Aurea Gold, and the primary color of each of the other brands. Aurea Ember keeps the colors of the system it was made for: its links are the primary orange, and in the light theme its focus ring is that system's `#ff6600` — a deliberate exception that measures below 3:1 on white.
- On an invalid field, the ring takes the danger color, so the error stays visible while it is being fixed.
- React Native has no outline. There, focus is shown as a border in the focus color.

A sweep tabs through every component preview on this site and fails if a focused piece draws two lines.

## Touch targets

The minimum target is `--target-min`: 2.75rem, which is 44px at a 16px root.

- **Web.** On a touch screen (`pointer: coarse`), buttons, fields, list options, pagination, media controls and navigation rows grow to at least 44px. Tabs keep their drawing and get a 44px hit area; a segmented control gets a 44px track, with 36px options inside it. Small close and remove buttons keep their drawing and get an invisible 44px hit area around it.
- **Native.** `Button` and `IconButton` always keep a 44-point target, even when the drawing is smaller. The target is real layout, not an extended hit zone, so the screen reader sees it too. Native buttons, fields and selects are 48 tall by default (`--touch-control-h-md`, comfortable density).
- **Smaller than 44.** Checkboxes, radios and switches follow their own drawing: on the web the row is about 22 to 24px with one line of text, on native a checkbox or radio on its own has a 36-point target and a switch is 24 points tall. On the web, menu items and calendar days are 36px by default, the boxes of `OTPField` are 40px, and color swatches, carousel dots, slider thumbs and text links keep their own size.

## Keyboard

On the web, keyboard behavior comes from Base UI. Aurea does not reimplement it. A test checks that each component's documentation declares every key the engine handles.

- Focus order follows the document. Nothing is reordered visually without being reordered in the markup, and a sweep checks that visual order equals focus order on every page.
- The date picker and the color picker open with focus inside and return focus to the trigger on `Esc`. The color picker keeps `Tab` inside while it is open.
- `AppShell` renders a "Skip to content" link at the start of the shell.

## Screen readers

Components wire names, descriptions and states themselves.

```tsx
<Field label="Email" hint="We never share it." error="Enter a valid address.">
  <Input type="email" />
</Field>

<IconButton icon="trash" label="Delete" />
```

- `Field` connects the label, the hint and the error to the control, and marks it invalid when there is an error.
- `IconButton` requires `label`. On both targets the type does not compile without it, because a button with only an icon has no text to announce.
- On native, every state a component reports to assistive technology (checked, selected, disabled) is also written as the matching `aria-*` attribute, so it reaches screen readers in the browser too.
- A second test opens the menus, dialogs, drawers, lists and pickers on this site in Chromium, in both themes, and runs the same WCAG rules on what opened. Best-practice rules are left out there.

### Language

Every built-in label (close, loading, pagination, skip to content) comes from a set of strings. English is the default. Portuguese is included, and any label can be replaced.

```tsx
import {AureaProvider, ptBR} from "@aurea-uds/react";

<AureaProvider strings={ptBR}>{app}</AureaProvider>
```

## Motion

- **Web.** Under `prefers-reduced-motion: reduce`, one global rule in the core stylesheet cuts animations, transitions and smooth scrolling to near zero. Components do not need to opt in.
- **Native.** React Native has no global rule, so Aurea asks the system. `useReduceMotion()` returns `true`, `false`, or `null` while the system has not answered yet. Aurea's animations wait for the answer, so not a single frame plays for someone who asked for less motion.

```tsx
import {useReduceMotion} from "@aurea-uds/native";

const reduce = useReduceMotion();
if (reduce !== false) return; // skip the animation until we know it is allowed
```

See [Animation](./docs-animation.html).

## Forced colors

When the system forces its own colors (`forced-colors: active`), the focus ring uses the system text color. The selected item — a segment, a tab, a pressed button, a tag, a list item, a calendar day, a table row — takes the system highlight color, so it never looks like the others; the carousel dots and the badge dot use the system text color. Icons drawn as masks would vanish, so they repaint in the system color of the text next to them. Color swatches keep their color, because the color is their content. A dedicated test checks each of these.

When the system asks for more contrast (`prefers-contrast: more`), fields get an outline that measures at least 3:1, the marks inside a chosen control (the switch thumb, the checkbox mark, the radio dot) turn to the ink, the focus of a field turns graphite in the light theme, and a pressed button in the neutral style gets an outline. Outside that preference, none of this is drawn. The Aurea Ember brand keeps its fields and marks as they are.

Your app can also turn high contrast on itself, without waiting for the system: `<AppShell highContrast>`, or `data-contrast="high"` on any container (the root included). It draws everything above and more: an outline on cards and buttons, the supporting text closer to the text, and links always underlined. It works in every brand, Aurea Ember included, and nothing changes until the app turns it on.

## Text size and reflow

A sweep sets the root text size to 200% on every page of this site and fails any page that then scrolls sideways. Breakpoints are in `em`, so they follow the browser's default font size: with the font doubled, a 1280px screen gets the layout of a 640px one, the same layout zoom gives. A second sweep checks that no page scrolls sideways at any width.

For large text across the app, use `<AppShell textSize="lg">`, or `data-text="lg"` on any container. Every text step grows by 2px (14px body text becomes 16px), and the medium control grows to the 44px touch target. It works in every brand.

## Right-to-left

Set `dir="rtl"` on the `html` element and `direction="rtl"` on `AureaProvider`. The stylesheet uses logical properties, so layouts mirror on the inline axis. A test checks that components mirror, and that what must not mirror stays in place. See [RTL](./docs-rtl.html).

## What stays with your app

Aurea cannot check content it does not own.

- Write meaningful labels, alt text (`imageAlt` on `Badge`, for example) and headings in order.
- Check the contrast of your own colors and images.
- Content you place inside a component is your responsibility. On native, do not put a pressable element inside a piece that is marked as one accessible element: on iOS, VoiceOver hides what is inside.
