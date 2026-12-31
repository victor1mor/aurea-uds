# AppShell

Application frame: sidebar, topbar and main content.

## Usage

```tsx
import {AppShell} from "@aurea-uds/react";
```

```tsx
import {AppShell, Button} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      brand={<strong>Acme</strong>}
      navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a><a href="/archive">Archive</a></nav>}
      header={<Button variant="primary" size="sm">New</Button>}
    >
      <h1>Inbox</h1>
    </AppShell>
  );
}
```

## Examples

### The documentation arrangement

layout="docs" is the arrangement of this site: one block in the middle of the screen with the sidebar, the text and the table of contents. Here the sidebar, the content and the aside have no box (plain).

```tsx
import {AppShell} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      layout="docs"
      sidebarVariant="plain"
      contentVariant="plain"
      asideVariant="plain"
      brand={<strong>Acme</strong>}
      navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a></nav>}
      aside={<p>On this page</p>}
    >
      <h1>Inbox</h1>
    </AppShell>
  );
}
```

### A floating aside, and the scrollbar always on

asideVariant="floating" puts the right column in a card of its own; sidebarScrollbar="visible" keeps the sidebar's scrollbar showing, instead of only under the pointer.

```tsx
import {AppShell} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      layout="app"
      asideVariant="floating"
      sidebarScrollbar="visible"
      brand={<strong>Acme</strong>}
      navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a></nav>}
      aside={<p>On this page</p>}
    >
      <h1>Inbox</h1>
    </AppShell>
  );
}
```

### The top bar that turns solid when scrolled

headerScrollEffect="solid": once the page scrolls a little, the top bar takes the solid card color, on a spring; with headerBlurred, it stops blurring. Back at the top, it undoes. Scroll inside the frame.

```tsx
import {AppShell} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      layout="app"
      headerVariant="flush"
      headerScrollEffect="solid"
      brand={<strong>Acme</strong>}
      navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a></nav>}
      aside={<p>On this page</p>}
    >
      <h1>Inbox</h1>
    </AppShell>
  );
}
```

### The top bar that folds when scrolled

headerScrollEffect="compact": once the page scrolls a little, the top bar folds to the smaller height, on a spring; back at the top, it unfolds. Scroll inside the frame.

```tsx
import {AppShell} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      layout="app"
      headerVariant="flush"
      headerScrollEffect="compact"
      brand={<strong>Acme</strong>}
      navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a></nav>}
      aside={<p>On this page</p>}
    >
      <h1>Inbox</h1>
    </AppShell>
  );
}
```

### A flush aside

asideVariant="flush" glues the right column to the edge of the window, like the flush sidebar.

```tsx
import {AppShell} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      layout="app"
      asideVariant="flush"
      sidebarVariant="flush"
      brand={<strong>Acme</strong>}
      navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a></nav>}
      aside={<p>On this page</p>}
    >
      <h1>Inbox</h1>
    </AppShell>
  );
}
```

### The pill on top

headerVariant="pill" puts the top bar in a capsule that floats over the page, as wide as the block; with layout="docs" the columns sit 28 apart and the aside is as tall as what it shows. headerBlurred blurs what scrolls under the capsule.

```tsx
import {AppShell} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      layout="docs"
      headerVariant="pill"
      sidebarIndicator="segment-dot"
      brand={<strong>Acme</strong>}
      navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a></nav>}
      aside={<p>On this page</p>}
    >
      <h1>Inbox</h1>
    </AppShell>
  );
}
```

### High contrast and large text

highContrast draws an outline on fields, cards and buttons, darkens the supporting text and underlines links; textSize="lg" makes every text step 2px larger and the medium control 44px tall. Both mark the page root, so menus and dialogs match.

```tsx
import {AppShell, Button, Field, Input, Link} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      highContrast
      textSize="lg"
      brand={<strong>Acme</strong>}
      navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a></nav>}
    >
      <h1>Inbox</h1>
      <Field label="Search the inbox">
        <Input placeholder="Sender or subject" />
      </Field>
      <p>Read the <Link href="/help">inbox guide</Link>.</p>
      <Button variant="primary">New message</Button>
    </AppShell>
  );
}
```

### The collapse button in every look

AppShell.SidebarToggle takes the looks of IconButton: appearance, tone, size, glow, ring and quiet. Every button here collapses the sidebar. Flip the switches to see glow, ring and quiet.

```tsx
import {useState} from "react";
import {AppShell, Cluster, Sidebar, Stack, Switch} from "@aurea-uds/react";

export function Example() {
  const [glow, setGlow] = useState(true);
  const [ring, setRing] = useState(false);
  const [quiet, setQuiet] = useState(false);

  return (
    <AppShell layout="sidebar" themeToggle={false} sidebarVariant="flush" sidebarCollapsible
      brand={<Sidebar.Brand logo="A" name="Acme" description="Workspace" />} navItems={navItems} currentNavId="reports">
      <div style={{display: "flex", alignItems: "center", gap: "var(--space-3)"}}>
        <AppShell.SidebarToggle />
        <h1>Reports</h1>
      </div>
      <Stack gap="normal">
        <Cluster>
          <AppShell.SidebarToggle appearance="soft" />
          <AppShell.SidebarToggle appearance="solid" />
          <AppShell.SidebarToggle appearance="outline" />
          <AppShell.SidebarToggle appearance="link" />
          <AppShell.SidebarToggle appearance="nav" />
        </Cluster>
        <Cluster>
          <AppShell.SidebarToggle appearance="soft" tone="brand" />
          <AppShell.SidebarToggle appearance="soft" tone="info" />
          <AppShell.SidebarToggle appearance="soft" tone="success" />
          <AppShell.SidebarToggle appearance="soft" tone="warning" />
          <AppShell.SidebarToggle appearance="soft" tone="danger" />
        </Cluster>
        <Cluster>
          <AppShell.SidebarToggle appearance="soft" size="xs" />
          <AppShell.SidebarToggle appearance="soft" size="sm" />
          <AppShell.SidebarToggle appearance="soft" size="md" />
          <AppShell.SidebarToggle appearance="soft" size="lg" />
          <AppShell.SidebarToggle appearance="soft" size="xl" />
        </Cluster>
        <AppShell.SidebarToggle appearance="soft" tone="brand" glow={glow} ring={ring} quiet={quiet} />
        <Cluster>
          <Switch label="glow" checked={glow} onCheckedChange={setGlow} />
          <Switch label="ring" checked={ring} onCheckedChange={setRing} />
          <Switch label="quiet" checked={quiet} onCheckedChange={setQuiet} />
        </Cluster>
      </Stack>
    </AppShell>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `brand` | `ReactNode` | — | Logotype and product name. By default it lives at the top of the sidebar (a Sidebar.Brand fits there); with layout="app" or "docs" it lives in the topbar, beside the navigation toggle. |
| `navigation` | `ReactNode` | — | The sidebar content, usually a <nav>. The shell never invents one, so the landmark and its label are yours. With no navigation, no navItems and no sidebarFooter, the shell draws no sidebar at all (no empty panel, no drawer or collapse button), the arrangement falls back to layout="app" and the content takes the full width — except when you pass layout="sidebar" yourself, where the sidebar holds the brand. |
| `navItems` | `SidebarEntry[]` | — | The sidebar list, handed to the Sidebar the shell already creates — same shape as Sidebar items. Use this instead of passing a second <Sidebar> as navigation: that nests two panels, two borders and two 22px radii, and the inner one clips its text. When navigation is also given, the list comes first. |
| `currentNavId` | `string` | — | The id of the current item in navItems. Marked with aria-current="page" and the selected skin. |
| `navLabel` | `string` | — | Accessible name of the <nav> built from navItems. Falls back to the sidebarLabel string. |
| `header` | `ReactNode` | — | What sits in the topbar next to the brand: the page title, sections, search. What belongs at the far end goes in topbarActions. |
| `topbar` | `ReactNode` | — | Deprecated: use `header`. Still works, as an alias; with both, `header` wins. |
| `headerVariant` | `"floating" \| "flush" \| "pill"` | "floating" | Skin of the topbar. flush removes the outer gap, and the sidebar rises to meet it; pill is a capsule that floats over the page, as wide as the block, and with layout="docs" the columns sit 28 apart. |
| `topbarVariant` | `"floating" \| "flush" \| "pill"` | "floating" | Deprecated: use `headerVariant`. Still works, as an alias; with both, `headerVariant` wins. |
| `headerBlurred` | `boolean` | false | The top bar's background blurs what scrolls under it — the Header's blurred, on flush and pill. |
| `topbarBlurred` | `boolean` | false | Deprecated: use `headerBlurred`. Still works, as an alias; with both, `headerBlurred` wins. |
| `headerScrollEffect` | `solid \| compact` | — | The top bar reacts to scrolling: once the page (the window or the shell's main) has scrolled past --space-4, solid makes the bar's background solid (the card color; topbarBlurred stops blurring) and compact folds the bar to the smaller height of Header size="sm". The change springs; back at the top, it undoes. Without it, the bar does not change. Only in the AppShell: a standalone Header is plain markup and runs no code. |
| `topbarScrollEffect` | `solid \| compact` | — | Deprecated: use `headerScrollEffect`. Still works, as an alias; with both, `headerScrollEffect` wins. |
| `sidebarVariant` | `"floating" \| "flush" \| "plain"` | "flush" with layout="sidebar"; "floating" otherwise | Skin of the sidebar, forwarded to it. flush is the one exception this design system makes to its floating surfaces: the panel sits against the edges and takes the full height; it is the default of the default arrangement (layout="sidebar"). floating keeps the card radius and the margin around it. Without this prop the variant would be unreachable for anyone composing through the shell, which is the normal path. |
| `sidebarScrollbar` | `hover \| visible` | hover | The left sidebar's scrollbar, forwarded to it: hover (light, shown with the pointer over it, with focus inside and on touch screens) or visible (always on screen). |
| `sidebarFooter` | `ReactNode` | — | The fixed bottom of the sidebar (Sidebar footer): the person and the sign-out (Sidebar.User), a short list (Sidebar.Nav). Only the list in the middle scrolls. Works in every layout. |
| `AppShell.SidebarToggle` | `component` | — | The collapse button of layout="sidebar": the bare icon button with the sidebar glyph, placed 12 from the page title. With a topbar the shell puts it first in the bar; without one, place it beside your own title. It renders nothing without sidebarCollapsible, and hides below 1024, where the drawer button opens the sidebar. |
| `sidebarCollapsed` | `boolean` | false | Narrows the sidebar panel to --sidebar-rail. A floating panel keeps its two outer margins in the grid track; flush uses the token as the raw track width. Controlled by you, like the palette's open: the shell does not decide when to collapse. Controlled and without sidebarCollapsible, the shell draws no button of its own; with it, the button calls onSidebarCollapsedChange and you decide. Below 1024px the drawer is never a rail, controlled or not: collapsed inside the drawer it was a column of unnamed icons. |
| `sidebarCollapsible` | `boolean \| "icon" \| "capsule" \| "offcanvas"` | true (except with layout="docs", or when you control sidebarCollapsed) | Draws the collapse button in the top bar — at the start of the content bar with layout="sidebar", before the brand with layout="app" (the same Sidebar.Toggle; hidden below 1024px, where the drawer button opens the sidebar) — and turns the sidebar into the rail on its own between 1024 and 1279px. On by default, as the rail of icons. Off by default with layout="docs", and when you control sidebarCollapsed (an app that already drives it with its own button does not get a second one). Pass false to drop the button and the automatic rail. Also takes the way to collapse: icon (the rail), capsule, offcanvas. |
| `sidebarToggle` | `"edge" \| "none"` | edge | Where the shell puts its collapse button. edge: in the top bar, before the brand (in layout="sidebar", at the start of the content bar). none: the shell puts none, and the app places Sidebar.Toggle where it wants — inside the sidebar next to the brand, or as a row at the bottom. |
| `sidebarShortcut` | `boolean` | true | Ctrl+B (Cmd+B on a Mac) collapses and expands the sidebar; below 1024 it opens and closes the drawer. On with sidebarCollapsible. It does not act while the person is typing in a field. |
| `sidebarIndicator` | `"brand" \| "segment" \| "segment-dot" \| "segment-line" \| "subtle"` | brand | How the current item of the sidebar is drawn — the indicator of the Sidebar: brand (the default), segment, segment-dot, segment-line or subtle. |
| `sidebarPanel` | `"docked" \| "overlay"` | — | Sections with a panel — the panel of the Sidebar: the first level of navItems becomes sections. docked puts the list beside the rail (collapsing hides the list); overlay opens it over the page. |
| `sidebarContrast` | `boolean` | false | A dark sidebar on any page — the contrast of the Sidebar, forwarded to it: dark on a light page, darker than the page on a dark one. |
| `highContrast` | `boolean` | false | High contrast across the whole app: an outline on fields, cards and buttons, the supporting text closer to the text, and links always underlined. It marks the shell and the page root (data-contrast="high"), so menus and dialogs, which open outside the shell, match. Every brand. |
| `textSize` | `"md" \| "lg"` | "md" | Large text across the whole app: every text step 2px larger, and the medium control at the 44px touch target. It marks the shell and the page root (data-text="lg"). Every brand. |
| `defaultSidebarCollapsed` | `boolean` | — | Starts collapsed without controlling it. The person's choice holds until the window crosses 1280px; then the width decides again. |
| `onSidebarCollapsedChange` | `(collapsed: boolean) => void` | — | Called on every change — the button, or the width crossing 1280px. Keeping the preference is the app's job, as before. |
| `children` | `ReactNode` | — | Page content. Rendered inside the <main> the shell owns. |
| `headerDivider` | `boolean` | false | Passes Topbar's `divider` to the flush bar the shell builds. |
| `topbarDivider` | `boolean` | false | Deprecated: use `headerDivider`. Still works, as an alias; with both, `headerDivider` wins. |
| `layout` | `"app" \| "docs" \| "sidebar"` | "sidebar" ("app" when there is nothing for the sidebar) | The arrangement. sidebar (the default): the sidebar runs from the top to the bottom of the window with the brand at its top; the top bar sits over the content alone, at the same height as the brand, with the collapse button first and the light/dark switch last, its ends lined up with the edges of the content card. With nothing for the sidebar (no navItems, navigation or sidebarFooter) the default is app. app (the default of earlier versions): the bar spans the window with the brand, and the sidebar starts below it. docs is the one of a documentation site: one block of 1400 in the middle of the screen with the sidebar (220), the text and, from 1280 up, the table of contents (240 at the start of a 268 column); the bar on top is the small one, on the same block. Both columns start 16 below the bar and stop 32 above the bottom of the screen; inside the sidebar, 16 on both sides and 8 inside each item; the table of contents shows no scrollbar. From 768 up the sidebar is a column; below, it is a drawer that opens from the end of the bar, where its button goes (after the bar's actions). Below 1280 the table of contents is a sticky bar under the top bar, 40 high, with the name of the section in view; it opens the list as a drawer. On a phone the text keeps 24 from the edge and 32 below that bar. "sidebar": the sidebar runs from the top of the window to the bottom, with the brand at its top (the sidebar header); the topbar exists only when you pass `header` or `headerActions`, and then it sits over the content column alone. With sidebarVariant, floating or flush. The collapse button is AppShell.SidebarToggle, beside the page title. |
| `headerTabs` | `HeaderTab[]` | — | The second row of the bar on top: the site's areas, forwarded as the Header's tabs. |
| `topbarTabs` | `HeaderTab[]` | — | Deprecated: use `headerTabs`. Still works, as an alias; with both, `headerTabs` wins. |
| `headerCurrentTab` | `string` | — | The id of the current area, forwarded as the Header's currentTab. |
| `topbarCurrentTab` | `string` | — | Deprecated: use `headerCurrentTab`. Still works, as an alias; with both, `headerCurrentTab` wins. |
| `headerTabsLabel` | `string` | "Sections" | The accessible name of the second row, forwarded as the Header's tabsLabel. |
| `topbarTabsLabel` | `string` | "Sections" | Deprecated: use `headerTabsLabel`. Still works, as an alias; with both, `headerTabsLabel` wins. |
| `contentVariant` | `"surface" \| "plain"` | "surface" | `plain` removes the box around the content area. `.content` is a card — same background, border and radius as `.card` — so a Card inside it would be a box inside an identical box. The margin stays. |
| `aside` | `ReactNode` | — | The right-hand column — a documentation page's "On this page" (a TableOfContents). From 1280 up it is the third column; below, it follows the content. With the docs layout, below 1280 it is the drawer of the table-of-contents bar instead. |
| `asideLabel` | `string` | strings.tocLabel | The right column's name for screen readers. |
| `asideVariant` | `"floating" \| "flush" \| "plain"` | sidebarVariant | Skin of the right-hand column. Without it, the same as the left sidebar. plain removes the box — the items sit loose on the page, like a documentation page's "On this page". |
| `headerTabsEnd` | `ReactNode` | — | The end of the areas row (the Header's tabsEnd): the Web \| Native switch of a documentation site. |
| `topbarTabsEnd` | `ReactNode` | — | Deprecated: use `headerTabsEnd`. Still works, as an alias; with both, `headerTabsEnd` wins. |
| `headerActions` | `ReactNode` | — | The far end of the topbar, away from the brand and from topbar: the account, notifications. It is the Header's actions; the light/dark switch comes after it (themeToggle). With layout="sidebar" the content bar appears when this, topbar or themeToggle is there; with layout="docs" the drawer button stays last, after them. |
| `topbarActions` | `ReactNode` | — | Deprecated: use `headerActions`. Still works, as an alias; with both, `headerActions` wins. |
| `themeToggle` | `boolean` | true | The light/dark switch at the far end of the top bar (a ThemeToggle, after topbarActions). On by default. Pass false when the app already puts its own switch in the bar (otherwise there are two) or places it elsewhere, such as the person's menu. |
