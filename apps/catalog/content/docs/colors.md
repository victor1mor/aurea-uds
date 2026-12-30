---
title: Colors
description: The color roles of Aurea, what each one is for, and their values in the light and dark themes.
icon: paint-bucket
sources: css:--primary*, css:--secondary*, css:--card*, css:--fill-*, css:--foreground, css:--muted-foreground, css:--accent*, css:--success*, css:--warning*, css:--destructive*, css:--info*, css:--danger-*
---

Aurea names colors by role, not by hue. A component asks for "the card" or "the text on the primary button", and each theme answers with its own value.

Every role is a CSS custom property. The values come from the token file (DTCG format, with Aurea's reference profile) and are written in hex or OKLCH. The same roles exist in React Native, with camelCase names.

The page always has a theme: `data-theme="light"` or `data-theme="dark"` on `<html>`. Without it, the page follows the computer's light or dark setting, and is light when the computer says nothing. See [Dark Mode](./docs-dark-mode.html).

::: demo color-roles

```css
.my-panel {
  background: var(--card);
  color: var(--card-foreground);
}

.my-action {
  background: var(--primary);
  color: var(--primary-foreground);
}
```

## Accent

The accent is the brand yellow, `oklch(0.795 0.184 86.047)`. It is the same in both themes. It marks the main action, the current item and the chosen control.

With `data-brand`, the accent is the brand's own color, and every role below follows it. The thirteen brands are on [Theming](./docs-theming.html).

| Token | Use |
|---|---|
| `--primary` | The yellow fill: the primary button, the brand card, full bars |
| `--primary-foreground` | Text and icons on the yellow. The ink `#18181B` in both themes |
| `--primary-hover` | The yellow fill under the pointer |
| `--primary-active` | The yellow fill while pressed |
| `--primary-emphasis` | The accent used as text or icon: the text color in the light theme, the yellow in the dark theme |
| `--primary-outline` | Yellow used as a stroke or a thin mark |
| `--primary-mark` | A mark drawn on the yellow that is not a label: the icon of a filled bottom bar, the play button. The ink |
| `--link` | Link text: the text color in the light theme, the yellow in the dark theme |
| `--link-hover` | Link text under the pointer |
| `--link-mark` | The yellow highlight behind a link in the light theme. Transparent in the dark theme |
| `--link-underline` | The yellow underline of a link |
| `--control-selected` | A checked checkbox, radio, switch or slider |
| `--control-selected-foreground` | The white tick on a checked checkbox |
| `--control-thumb` | The white knob of a switch and handle of a slider |
| `--control-selected-dot` | The white dot of a checked radio |

In the light theme the yellow is never used as text. Emphasis text and links are the text color, and a link stands apart from the text around it with a yellow highlight behind its letters — or a yellow underline, with `data-link="underline"` on the link or on a container. The yellow stays the brand: fills, lines, highlights, checked controls, and emphasis in the dark theme. Inside a checked control the marks are white; when the system asks for more contrast, they turn to the ink.

## Neutrals

Neutrals are the grays that fill quiet controls and hover states.

| Token | Use |
|---|---|
| `--secondary` | The neutral fill of secondary and tertiary buttons, and of a list item under the pointer |
| `--secondary-foreground` | Text on `--secondary` |
| `--secondary-hover` | `--secondary` under the pointer |
| `--muted` | A quiet neutral fill |
| `--accent` | The hover fill of outline and ghost buttons. In Aurea Gold it is a gray; in the eleven brands of the 1.0 palette, a light tint of the brand color |
| `--accent-foreground` | Text on `--accent` |
| `--segment` | The chosen tab in tabs and segmented controls |

## Fills

Aurea draws no borders around components. A piece that needs to stand apart from what is behind it gets a fill instead. The fills are the text color at a low opacity, so they show on any background. In the light theme, fields are the exception: they are white, with a soft shadow, everywhere — inside cards and dialogs too.

| Token | Use |
|---|---|
| `--fill-1` | The text color at 6% |
| `--fill-2` | The text color at 10%: fields, outline buttons, code blocks |
| `--fill-3` | The text color at 20%: the box of a checkbox or radio, the track of a switch |
| `--fill-2-solid` | `--fill-2` mixed opaque over the page color |
| `--fill-3-solid` | `--fill-3` mixed opaque over the page color |

Use the `-solid` versions when something passes behind the piece, or when one piece covers another. A see-through fill would let it show.

## Status colors

There are four status colors: success, warning, danger and info. Each one has three roles, and they are never swapped.

| Role | Success | Warning | Danger | Info |
|---|---|---|---|---|
| Full fill | `--success` | `--warning` | `--destructive` | `--info` |
| Text on the fill | `--success-foreground` | `--warning-foreground` | `--destructive-foreground` | `--info-foreground` |
| Fill under the pointer | `--success-hover` | `--warning-hover` | none | `--info-hover` |
| Text, icon or bar on the page | `--success-400` | `--warning-400` | `--danger-400` | `--info-400` |
| Soft background | `--success-bg` | `--warning-bg` | `--danger-bg` | `--info-bg` |

- The full fill is the **same color in both themes**. A solid success button looks the same in light and dark.
- Text on the warning fill is the ink. Text on the other three fills is white.
- Aurea Orange moves the warning to honey (`#F5A524`), so a warning never looks like the brand.
- Text, icons and progress bars on the page use the `-400` role. Each theme sets it so it reads on its own surfaces.
- **Never paint text with a full fill color.** As text, several of them fall below 4.5:1: success, info and danger in the dark theme, warning in the light one.

## Foreground

| Token | Use |
|---|---|
| `--foreground` | Body text |
| `--foreground-strong` | Text that must stand out a little more |
| `--muted-foreground` | Secondary text: hints, descriptions, metadata. With high contrast on (`data-contrast="high"`), it is the text color at 80% |
| `--subtle-foreground` | Quiet text |
| `--text-muted` | Another name for `--muted-foreground` |

## Background

`--background` is the page. The `<body>` gets it, with `--foreground` as its text color, as soon as the Aurea CSS loads.

## Surface

Surfaces float over the page: cards, dialogs, menus, panels.

| Token | Use |
|---|---|
| `--card` | Cards, dialogs and panels |
| `--card-foreground` | Text on a card |
| `--popover` | Menus and popovers. A [Tooltip](./tooltip.html) is inverted: it is filled with `--foreground`, and its text is `--background` |
| `--popover-foreground` | Text on a popover |
| `--surface-1` | The first level of surface. Same as `--card` |
| `--surface-2` | The second level |
| `--surface-3` | The third level |
| `--surface-inset` | A recessed area, below the page |
| `--surface-hover` | A surface under the pointer |
| `--sidebar` | The application sidebar |
| `--sidebar-foreground` | Text in the sidebar |
| `--sidebar-primary` | The current item in the sidebar |
| `--sidebar-accent` | A sidebar item under the pointer |

The dark sidebar (`Sidebar contrast`) carries the dark theme inside and paints `--sidebar` and `--sidebar-accent` from the page's theme: the dark card on a light page, darker than the page on a dark one. On the Ember brand it uses Ember's own measured colors instead, `--sidebar-contrast`, `--sidebar-contrast-accent`, `--sidebar-contrast-foreground` and `--sidebar-contrast-muted`; no other brand defines them.

## Form field

Fields (input, textarea, select, number field) have no border. In the light theme they are white with a soft shadow; in the dark theme they are filled with `--fill-2`. When the system asks for more contrast (`prefers-contrast: more`), they get a 3:1 outline, `--input-strong`.

An invalid field keeps its fill and gets a red border, `--danger-400`, the color of the error message. Its focus ring and its label turn the same red. A checked checkbox with an error is filled with `--destructive`.

The `secondary` look of a field uses `--secondary` instead.

## Separator

`--border` is the color of the [Separator](./separator.html), a 1px drawn line between groups. It is a fill, not a border around a piece.

Components draw no borders. The few lines that stay are listed in [Design Principles](./docs-design-principles.html).

## Category colors

Eight colors mark a **group**, not a status: "Cars" and "Bikes", not "done" or "failed". They are `red`, `orange`, `green`, `teal`, `cyan`, `blue`, `violet` and `pink`.

| Token | Use |
|---|---|
| `--category-red` | Text and icon of the category |
| `--category-red-bg` | The soft background of the category |

The other seven follow the same pattern. Yellow is not a category: it belongs to the brand.

- Category colors do not change with the brand. The name says the color.
- Neighbors on the color wheel alternate two lightness levels, so they differ by more than hue.
- Each one passes 4.5:1 in both themes.
- The color never goes alone. Put the word on it, and an icon if you can.

The [Badge](./badge.html) takes them as `variant` on the web and as `tone` in React Native.

## Other

| Token | Use |
|---|---|
| `--focus-strong` | The focus ring. The yellow in the dark theme, the text color in the light theme |
| `--focus` | The focus of the brand: the bronze `#BD7000` in the light theme. Fields use the yellow for their focus |
| `--selection` | Selected text |
| `--overlay` | The veil behind dialogs and drawers |
| `--chart-1` to `--chart-5` | The chart scale. In the default brand, five steps of one blue |

## Primitives

Primitives are the raw values behind the roles. They are the same in both themes. Prefer the roles.

| Token | Value |
|---|---|
| `--brand-yellow` | `oklch(0.795 0.184 86.047)` |
| `--brand-yellow-ink` | `#18181B`, the ink on the yellow |
| `--white` | `oklch(1 0 0)` |
| `--black` | `oklch(0 0 0)` |

## How to use colors

Pair each fill with its own text color. `--card` goes with `--card-foreground`, `--primary` with `--primary-foreground`.

```css
.notice {
  background: var(--warning-bg);
  color: var(--foreground);
}

.notice-icon {
  color: var(--warning-400);
}

.save {
  background: var(--primary);
  color: var(--primary-foreground);
}

.save:hover {
  background: var(--primary-hover);
}
```

In React Native, read the roles from `useAureaTokens()`. Colors come as hex strings, because React Native does not read OKLCH.

```tsx
import {View, Text} from "react-native";
import {useAureaTokens} from "@aurea-uds/native";

export function Panel() {
  const t = useAureaTokens();
  return (
    <View style={{backgroundColor: t.color.card}}>
      <Text style={{color: t.color.cardForeground}}>Saved</Text>
    </View>
  );
}
```

## Default theme

The main roles, side by side.

| Token | Light | Dark |
|---|---|---|
| `--background` | `#f5f5f5` | `#09090b` |
| `--foreground` | `#09090b` | `#fafafa` |
| `--card` | `#ffffff` | `#18181b` |
| `--secondary` | `#ebebed` | `#27272a` |
| `--muted-foreground` | `#5e5e65` | `#a1a1aa` |
| `--border` | `#e4e4e7` | `#2f2f35` |
| `--primary` | the brand yellow | the brand yellow |
| `--primary-foreground` | `#18181b` | `#18181b` |
| `--success` | `#107c10` | `#107c10` |
| `--success-400` | `#0e700e` | `#54b054` |
| `--warning` | `#f7630c` | `#f7630c` |
| `--warning-400` | `#8a3707` | `#faa06b` |
| `--destructive` | `#c50f1f` | `#c50f1f` |
| `--danger-400` | `#b10e1c` | `#eeacb2` |
| `--info` | `#0078d4` | `#0078d4` |
| `--info-400` | `#006cbf` | `#5caae5` |
| `--overlay` | black at 40% | black at 50% |

Every token, with its value in each theme, is on the [Tokens](./tokens.html) page.

## Customizing colors

The yellow is Aurea's identity and stays the same in every theme. Another palette comes in as a **brand**, with `data-brand`. You can also override a single role in your own CSS. Both are explained in [Theming](./docs-theming.html).
