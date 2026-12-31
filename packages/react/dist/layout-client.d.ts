import React, { type HTMLAttributes, type RefAttributes, type ReactNode } from "react";
import { type Orientation, type Responsive } from "./pure.js";
import { type IconButtonProps } from "./actions.js";
import { type HeaderVariant, type HeaderTab, type SidebarVariant, type SidebarScrollbar, type SidebarEntry, type SidebarCollapsible, type SidebarIndicator } from "./navigation.js";
declare function AppShellSidebarToggle(props: Omit<IconButtonProps, "icon" | "label" | "onClick" | "variant" | "href" | "target" | "rel" | "download" | "fullWidth" | "grow" | "keepWidth" | "loading">): React.JSX.Element;
/** Application frame: sidebar, topbar and main content. */
export declare function AppShell({ brand, navigation, navItems, currentNavId, navLabel, header, headerVariant, headerDivider, headerTabs, headerCurrentTab, headerTabsLabel, headerTabsEnd, headerActions, headerBlurred, headerScrollEffect, themeToggle, topbar: barraAntiga, topbarVariant: varianteAntiga, topbarDivider: fioAntigo, topbarTabs: areasAntigas, topbarCurrentTab: areaAntiga, topbarTabsLabel: nomeAntigo, topbarTabsEnd: pontaAntiga, topbarActions: acoesAntigas, topbarBlurred: embacarAntigo, topbarScrollEffect: rolagemAntiga, layout, sidebarVariant, sidebarScrollbar, sidebarFooter, sidebarCollapsed, sidebarCollapsible, sidebarToggle, sidebarShortcut, sidebarIndicator, sidebarPanel, sidebarContrast, defaultSidebarCollapsed, onSidebarCollapsedChange, contentVariant, highContrast, textSize, aside, asideLabel, asideVariant, children, className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    /** Logotype and product name. By default it lives at the top of the sidebar (a Sidebar.Brand fits there); with layout="app" or "docs" it lives in the topbar, beside the navigation toggle. */
    brand: ReactNode;
    /** The sidebar content, usually a <nav>. The shell never invents one, so the landmark and its label are yours. With no navigation, no navItems and no sidebarFooter, the shell draws no sidebar at all (no empty panel, no drawer or collapse button), the arrangement falls back to layout="app" and the content takes the full width — except when you pass layout="sidebar" yourself, where the sidebar holds the brand. */
    navigation?: ReactNode;
    /** The sidebar list, handed to the Sidebar the shell already creates — same shape as Sidebar items. Use this instead of passing a second <Sidebar> as navigation: that nests two panels, two borders and two 22px radii, and the inner one clips its text. When navigation is also given, the list comes first. */
    navItems?: SidebarEntry[];
    /** The id of the current item in navItems. Marked with aria-current="page" and the selected skin. */
    currentNavId?: string;
    /** Accessible name of the <nav> built from navItems. Falls back to the sidebarLabel string. */
    navLabel?: string;
    /** What sits in the topbar next to the brand: the page title, sections, search. What belongs at the far end goes in topbarActions. */
    header?: ReactNode;
    /** Skin of the topbar. flush removes the outer gap, and the sidebar rises to meet it; pill is a capsule that floats over the page, as wide as the block, and with layout="docs" the columns sit 28 apart. */
    headerVariant?: HeaderVariant;
    /** Passes Topbar's `divider` to the flush bar the shell builds. */
    headerDivider?: boolean;
    /** The second row of the bar on top: the site's areas, forwarded as the Header's tabs. */
    headerTabs?: HeaderTab[];
    /** The id of the current area, forwarded as the Header's currentTab. */
    headerCurrentTab?: string;
    /** The accessible name of the second row, forwarded as the Header's tabsLabel. */
    headerTabsLabel?: string;
    /** The end of the areas row (the Header's tabsEnd): the Web | Native switch of a documentation site. */
    headerTabsEnd?: ReactNode;
    /** The far end of the topbar, away from the brand and from topbar: the account, notifications. It is the Header's actions; the light/dark switch comes after it (themeToggle). With layout="sidebar" the content bar appears when this, topbar or themeToggle is there; with layout="docs" the drawer button stays last, after them. */
    headerActions?: ReactNode;
    /** The top bar's background blurs what scrolls under it — the Header's blurred, on flush and pill. */
    headerBlurred?: boolean;
    /** The top bar reacts to scrolling: once the page (the window or the shell's main) has scrolled past --space-4, solid makes the bar's background solid (the card color; topbarBlurred stops blurring) and compact folds the bar to the smaller height of Header size="sm". The change springs; back at the top, it undoes. Without it, the bar does not change. Only in the AppShell: a standalone Header is plain markup and runs no code. */
    headerScrollEffect?: "solid" | "compact";
    /** @deprecated use `header`. Still works, as an alias; with both, `header` wins. */
    topbar?: ReactNode;
    /** @deprecated use `headerVariant`. Still works, as an alias; with both, `headerVariant` wins. */
    topbarVariant?: HeaderVariant;
    /** @deprecated use `headerDivider`. Still works, as an alias; with both, `headerDivider` wins. */
    topbarDivider?: boolean;
    /** Skin of the sidebar, forwarded to it. flush is the one exception this design system makes to its floating surfaces: the panel sits against the edges and takes the full height; it is the default of the default arrangement (layout="sidebar"). floating keeps the card radius and the margin around it. Without this prop the variant would be unreachable for anyone composing through the shell, which is the normal path. */
    sidebarVariant?: SidebarVariant;
    /** The arrangement. sidebar (the default): the sidebar runs from the top to the bottom of the window with the brand at its top; the top bar sits over the content alone, at the same height as the brand, with the collapse button first and the light/dark switch last, its ends lined up with the edges of the content card. With nothing for the sidebar (no navItems, navigation or sidebarFooter) the default is app. app (the default of earlier versions): the bar spans the window with the brand, and the sidebar starts below it. docs is the one of a documentation site: one block of 1400 in the middle of the screen with the sidebar (220), the text and, from 1280 up, the table of contents (240 at the start of a 268 column); the bar on top is the small one, on the same block. Both columns start 16 below the bar and stop 32 above the bottom of the screen; inside the sidebar, 16 on both sides and 8 inside each item; the table of contents shows no scrollbar. From 768 up the sidebar is a column; below, it is a drawer that opens from the end of the bar, where its button goes (after the bar's actions). Below 1280 the table of contents is a sticky bar under the top bar, 40 high, with the name of the section in view; it opens the list as a drawer. On a phone the text keeps 24 from the edge and 32 below that bar. "sidebar": the sidebar runs from the top of the window to the bottom, with the brand at its top (the sidebar header); the topbar exists only when you pass `header` or `headerActions`, and then it sits over the content column alone. With sidebarVariant, floating or flush. The collapse button is AppShell.SidebarToggle, beside the page title. */
    layout?: "app" | "docs" | "sidebar";
    /** The fixed bottom of the sidebar (Sidebar footer): the person and the sign-out (Sidebar.User), a short list (Sidebar.Nav). Only the list in the middle scrolls. Works in every layout. */
    sidebarFooter?: ReactNode;
    /** @deprecated use `headerTabs`. Still works, as an alias; with both, `headerTabs` wins. */
    topbarTabs?: HeaderTab[];
    /** @deprecated use `headerCurrentTab`. Still works, as an alias; with both, `headerCurrentTab` wins. */
    topbarCurrentTab?: string;
    /** @deprecated use `headerTabsLabel`. Still works, as an alias; with both, `headerTabsLabel` wins. */
    topbarTabsLabel?: string;
    /** @deprecated use `headerTabsEnd`. Still works, as an alias; with both, `headerTabsEnd` wins. */
    topbarTabsEnd?: ReactNode;
    /** @deprecated use `headerActions`. Still works, as an alias; with both, `headerActions` wins. */
    topbarActions?: ReactNode;
    /** The light/dark switch at the far end of the top bar (a ThemeToggle, after topbarActions). On by default. Pass false when the app already puts its own switch in the bar (otherwise there are two) or places it elsewhere, such as the person's menu. */
    themeToggle?: boolean;
    /** @deprecated use `headerBlurred`. Still works, as an alias; with both, `headerBlurred` wins. */
    topbarBlurred?: boolean;
    /** @deprecated use `headerScrollEffect`. Still works, as an alias; with both, `headerScrollEffect` wins. */
    topbarScrollEffect?: "solid" | "compact";
    /** The left sidebar's scrollbar, forwarded to it: hover (light, shown with the pointer over it, with focus inside and on touch screens) or visible (always on screen). */
    sidebarScrollbar?: SidebarScrollbar;
    /** The right-hand column — a documentation page's "On this page" (a TableOfContents). From 1280 up it is the third column; below, it follows the content. With the docs layout, below 1280 it is the drawer of the table-of-contents bar instead. */
    aside?: ReactNode;
    /** The right column's name for screen readers. */
    asideLabel?: string;
    /** Skin of the right-hand column. Without it, the same as the left sidebar. plain removes the box — the items sit loose on the page, like a documentation page's "On this page". */
    asideVariant?: SidebarVariant;
    /** Narrows the sidebar panel to --sidebar-rail. A floating panel keeps its two outer margins in the grid track; flush uses the token as the raw track width. Controlled by you, like the palette's open: the shell does not decide when to collapse. Controlled and without sidebarCollapsible, the shell draws no button of its own; with it, the button calls onSidebarCollapsedChange and you decide. Below 1024px the drawer is never a rail, controlled or not: collapsed inside the drawer it was a column of unnamed icons. */
    sidebarCollapsed?: boolean;
    /** Draws the collapse button in the top bar — at the start of the content bar with layout="sidebar", before the brand with layout="app" (the same Sidebar.Toggle; hidden below 1024px, where the drawer button opens the sidebar) — and turns the sidebar into the rail on its own between 1024 and 1279px. On by default, as the rail of icons. Off by default with layout="docs", and when you control sidebarCollapsed (an app that already drives it with its own button does not get a second one). Pass false to drop the button and the automatic rail. Also takes the way to collapse: icon (the rail), capsule, offcanvas. */
    sidebarCollapsible?: boolean | SidebarCollapsible;
    /** Where the shell puts its collapse button. edge: in the top bar, before the brand (in layout="sidebar", at the start of the content bar). none: the shell puts none, and the app places Sidebar.Toggle where it wants — inside the sidebar next to the brand, or as a row at the bottom. */
    sidebarToggle?: "edge" | "none";
    /** Ctrl+B (Cmd+B on a Mac) collapses and expands the sidebar; below 1024 it opens and closes the drawer. On with sidebarCollapsible. It does not act while the person is typing in a field. */
    sidebarShortcut?: boolean;
    /** How the current item of the sidebar is drawn — the indicator of the Sidebar: brand (the default), segment, segment-dot, segment-line or subtle. */
    sidebarIndicator?: SidebarIndicator;
    /** Sections with a panel — the panel of the Sidebar: the first level of navItems becomes sections. docked puts the list beside the rail (collapsing hides the list); overlay opens it over the page. */
    sidebarPanel?: "docked" | "overlay";
    /** A dark sidebar on any page — the contrast of the Sidebar, forwarded to it: dark on a light page, darker than the page on a dark one. */
    sidebarContrast?: boolean;
    /** Starts collapsed without controlling it. The person's choice holds until the window crosses 1280px; then the width decides again. */
    defaultSidebarCollapsed?: boolean;
    /** Called on every change — the button, or the width crossing 1280px. Keeping the preference is the app's job, as before. */
    onSidebarCollapsedChange?: (collapsed: boolean) => void;
    /** `plain` removes the box around the content area. `.content` is a card — same background, border and radius as `.card` — so a Card inside it would be a box inside an identical box. The margin stays. */
    contentVariant?: "surface" | "plain";
    /** High contrast across the whole app: an outline on fields, cards and buttons, the supporting text closer to the text, and links always underlined. It marks the shell and the page root (data-contrast="high"), so menus and dialogs, which open outside the shell, match. Every brand. */
    highContrast?: boolean;
    /** Large text across the whole app: every text step 2px larger, and the medium control at the 44px touch target. It marks the shell and the page root (data-text="lg"). Every brand. */
    textSize?: "md" | "lg";
}): React.JSX.Element;
export declare namespace AppShell {
    export { AppShellSidebarToggle as SidebarToggle };
}
export type SeparatorSpacing = "none" | "tight" | "normal" | "loose";
/** A rule between things. Horizontal or vertical, one hairline in the border color — the thing a sidebar uses between sections and a toolbar uses between groups. */
export declare function Separator({ orientation, spacing, label, className, ...props }: HTMLAttributes<HTMLHRElement> & RefAttributes<HTMLHRElement> & {
    /** Horizontal is a full-width hairline; vertical is a 1px column that stretches to the tallest sibling, with a floor so it cannot measure zero inside a flex row. BEHAVIOURAL and not visual: the resolved value goes to the engine, which publishes data-orientation and, in the vertical case, aria-orientation — the horizontal one is role="separator"'s implicit default and announcing it would be noise. This is why the component is client-side: an attribute cannot come from a CSS class. */
    orientation?: Responsive<Orientation>;
    /** The space on both sides of the line, in the same three steps as the layout primitives' gap. On a vertical separator the space goes to the sides. */
    spacing?: SeparatorSpacing;
    /** A text in the middle of the line ("or continue with"). The two halves stretch and stay silent; the screen reader reads only the text. With a label the line is always horizontal. The same prop as the native package. */
    label?: ReactNode;
}): React.JSX.Element;
export {};
