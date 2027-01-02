import * as React from "react";
import { type ImageSourcePropType, type ViewProps } from "react-native";
import { type AureaBadgeCategory } from "./display.js";
import { type AureaIcon } from "./icon.js";
import { type AureaFilaJustify } from "./rolagem.js";
export interface AureaNavItem {
    id: string;
    label: React.ReactNode;
    icon?: AureaIcon;
    badge?: number | boolean;
    onPress?: () => void;
    disabled?: boolean;
}
export type AureaBottomNavVariant = "floating" | "edge";
export type AureaBottomNavWidth = "full" | "content";
export type AureaBottomNavIndicator = "none" | "subtle" | "pill" | "circle" | "circle-raised" | "circle-outline" | "circle-bold" | "capsule" | "expand";
export type AureaBottomNavCurrentStyle = "current" | "neutral" | "contrast" | "brand" | "ring" | "plain" | "brand-white" | "white-ring" | "brand-gradient" | "bar-ink" | "bar-ring" | "bar-plain" | "bar-light";
export interface BottomNavProps extends ViewProps {
    /** The navigation, as data — the SAME type Sidebar takes, on purpose: one list feeds the sidebar on desktop and the bar on the phone, and two lists of one menu drift apart. Each item is {id, label, href?, icon?, badge?, onPress?, onClick?}. onClick is an alias of onPress. A nested `items` is ignored here: a bottom bar is flat. `badge` hangs off the icon's top corner and is sized against it (16px on a 24px icon, the ratio measured in shipping apps); pass an EMPTY badge (`badge: ""`) to get the plain dot that means "something new". An item may carry render (a ReactElement, your router's link) instead of href — it receives the item's skin, the current-page state and the item's content. An item with disabled is dimmed, shows the not-allowed cursor and does nothing when tapped; it becomes a <button aria-disabled> (a disabled link does not exist in HTML) and stays in the Tab order, like the unavailable row of NavList. */
    items: AureaNavItem[];
    /** The id of the item you are on. It gets aria-current="page", which is also what the skin paints — one source for both, so they cannot drift apart. */
    current?: string;
    /** Where the BAR sits: floating as a loose pill, or edge against the screen with a hairline above it. It says nothing about how the current item is marked — that is `indicator`, and keeping the two apart is the point. The older names (flat, surface, pill, dock) are still accepted and map onto the pair; they are deprecated, not removed. */
    variant?: AureaBottomNavVariant;
    /** The SHAPE that marks the current item. The meaning never changes with the shape: current is always the brand gold. `none` marks by color alone; `subtle` and `pill` wrap icon and label in a tinted container and differ only in radius; `circle`, `circle-raised` and `circle-outline` wrap only the icon, by fill, by elevation or by a ring; `circle-bold` is a solid disc around icon and label, the only one that flips the whole foreground; `capsule` is a 56 × 28 capsule behind the icon (the active indicator of the design reference, kept at the bar's height), behind the icon; `expand` draws only icons and grows the current item into a gold capsule with its label — the others keep theirs for the screen reader. Every other indicator keeps every label visible. No measure depends on which item is current, so the bar never moves. */
    indicator?: AureaBottomNavIndicator;
    /** How wide the floating pill is. `full` spans the screen minus the margin, as it always has; `content` sizes the pill to its items and centres it. Items then measure their own content instead of sharing the width equally, with the item's own touch target (--control-h-lg) as the minimum. Ignored on `edge`, which sits against the screen edge and stays full width. */
    width?: AureaBottomNavWidth;
    /** Accessible name of the <nav>. Two navigation landmarks with the same name fail axe, and a page with a bottom bar usually has a Topbar or Sidebar too — name it. */
    label?: string;
    /** The COLOR of the current item — indicator picks the shape, currentStyle the color. current (the default), neutral (gray), contrast (graphite), brand (solid yellow), ring (a yellow ring, no fill), plain (only the filled icon and a semibold label); brand-white (yellow with white — it FAILS WCAG: white on the yellow measures 1.91:1, chosen knowing it), white-ring (white with a yellow ring, ink inside) and brand-gradient (a yellow gradient — the one gradient in a navigation component; on React Native without gradients, solid yellow); and the whole bar in yellow, with every icon and label in ink: bar-ink, bar-ring, bar-plain and bar-light. The color goes where the shape paints: the item in pill, subtle and expand; the icon frame in circle, circle-outline, circle-raised and capsule; the disc in circle-bold. The none indicator has no fill and does not change. Floating and edge bars alike. Written as data-current-style; the same attribute on a container sets it for every bar inside. Web and React Native. */
    currentStyle?: AureaBottomNavCurrentStyle;
}
/** Floating bar pinned to the bottom that holds an application's top-level navigation. */
export declare function BottomNav({ items, current, variant, indicator, width, label, currentStyle, style, ...rest }: BottomNavProps): React.JSX.Element;
export type AureaHeaderVariant = "floating" | "flush" | "pill";
export type AureaHeaderInset = "bar" | "page" | "none";
/** @deprecated Old name of `AureaHeaderVariant`. It still works. */
export type AureaTopbarVariant = AureaHeaderVariant;
/** @deprecated Old name of `AureaHeaderInset`. It still works. */
export type AureaTopbarInset = AureaHeaderInset;
export interface AureaHeaderItem {
    id: string;
    label: React.ReactNode;
    href?: string;
    onPress?: () => void;
    onClick?: () => void;
}
export interface AureaHeaderTab {
    id: string;
    label: React.ReactNode;
    href?: string;
    icon?: React.ReactNode;
    onPress?: () => void;
}
export type AureaHeaderSize = "md" | "sm";
export type AureaHeaderMaxWidth = "sm" | "md" | "lg" | "xl" | "2xl" | "full";
export interface HeaderProps extends ViewProps {
    /** The skin. floating is a detached card; flush merges into the background so the bar frames the window; pill is a centered capsule for a site header — not for a shell, because search plus density plus theme plus command do not fit in a capsule. */
    variant?: AureaHeaderVariant;
    /** Only on the flush bar: the space on its sides. bar is the usual 20; page is the 16 of the page content, so the title lines up with the text below; none is for a bar that already sits inside padded content. The same prop as the native package. */
    inset?: AureaHeaderInset;
    /** The lockup. It lives here and not in the sidebar: the top crosses the full width and the side panel starts below it. Inside a shell this is also where the drawer toggle sits, injected before what you pass. */
    brand?: React.ReactNode;
    /** Everything beside the brand: sections, search, actions, account. Presentational — the bar never decides what collapses. It wraps by content, so text at 200% breaks it to a second line instead of overflowing; hide what is secondary with hide-below-md/lg. */
    children?: React.ReactNode;
    /** The website's links — the same list the Sidebar and the BottomNav take, so the app keeps one menu. Uses id, label, href, render (the router link) and onPress (onClick still works, as an alias), as the Sidebar does; sub-items and icon are ignored: the bar is flat. Below 768px they leave the bar and drop into the menu panel. On native there is no render, href opens only https:, mailto: and tel: addresses, and the menu button needs the list and x icons in the registry. */
    items?: AureaHeaderItem[];
    /** The id of the current page's item: it gets aria-current="page", the highlight color and the medium weight, in the bar and in the menu panel. */
    current?: string;
    /** What sits on the right: search, a call to action, the account. It stays in the bar on a phone too. */
    actions?: React.ReactNode;
    /** How far the bar's content grows, on the Container's scale, so the bar lines up with the page below it. Without it, the bar keeps its own padding. docs is the documentation block, 1400 (--docs-width), with 24 of padding from 768 up. On pill, the capsule itself takes that width, instead of hugging its content. Native has no docs width. */
    maxWidth?: AureaHeaderMaxWidth;
    /** Where the links sit: end (just before the actions, at the other end from the brand) or start (right after the brand, with the actions at the other end, as on a home page). */
    itemsJustify?: "start" | "end";
    /** The bar's height: md is 64, sm is 56, with 6 between the actions instead of 8. */
    size?: AureaHeaderSize;
    /** Only on `flush`: a hairline under the bar. flush has the page's background and sticks to the top, so without a line the content scrolls under it with nothing saying where the bar ends. */
    divider?: boolean;
    /** What only the phone menu carries, under the links (the GitHub link, the account). Not shown in the wide bar. */
    menuActions?: React.ReactNode;
    /** The navigation's name for screen readers. Pass it in the page's language. */
    navLabel?: string;
    /** The phone menu button's name for screen readers. Pass it in the page's language. In an app with client-side routing the panel does not close by itself on a page change: give the Header a key that changes with the route. */
    menuLabel?: string;
    /** A second row: the site's areas, each with an optional icon. The row is 40 tall, the areas sit at its bottom, 12 apart (4 on a phone), and it scrolls sideways when they do not fit. The current one gets aria-current="page" and a 2px bar in the accent color. It comes last in the Tab order, after the actions. With tabs the bar is exactly its height and the divider line hangs just below it. On native each area also takes onPress. */
    tabs?: AureaHeaderTab[];
    /** The id of the current area in the second row. */
    currentTab?: string;
    /** The accessible name of the second row. */
    tabsLabel?: string;
    /** What sits at the END of the second row, opposite the areas: the Web | Native switch of a documentation site, for example. Hidden below 768. Shown only with tabs. */
    tabsEnd?: React.ReactNode;
}
/** @deprecated Old name of `HeaderProps`. It still works. */
export type TopbarProps = HeaderProps;
/** The top bar of an app or a website — also called header, navbar or top bar. Brand, the site's links with the current page marked, actions, and on a phone a menu button that drops the links below the bar. */
export declare function Header({ variant, inset, brand, children, style, items, current, actions, maxWidth, itemsJustify, size, divider, menuActions, navLabel, menuLabel, tabs, currentTab, tabsLabel, tabsEnd, ...rest }: HeaderProps): React.JSX.Element;
/** @deprecated Old name of `Header`. It works the same; use `Header`. */
export declare function Topbar(props: HeaderProps): React.JSX.Element;
export interface AureaNavListIndicator {
    icon: AureaIcon;
    label: string;
}
export interface AureaNavListItem {
    id: string;
    label: React.ReactNode;
    description?: React.ReactNode;
    value?: React.ReactNode;
    icon?: AureaIcon;
    onPress?: () => void;
    disabled?: boolean;
    avatar?: {
        source?: ImageSourcePropType | string;
        fallback?: React.ReactNode;
    };
    indicators?: AureaNavListIndicator[];
    tone?: AureaBadgeCategory;
    current?: boolean;
}
export interface NavListProps extends ViewProps {
    /** The rows, as data — the house idiom, the same one Sidebar, BottomNav, Timeline and Breadcrumb use. Each item is {id, label, description?, value?, icon?, avatar?, indicators?, href?, onPress?, onClick?, disabled?}. onClick is an alias of onPress. `description` is the second line and it is optional on purpose: a settings row often needs it ("Notifications" / "Push, email") and a plain destination row does not. `value` is the trailing accessory and takes any node, so Badge, Status or plain text compose in without this component knowing about them. `href` decides the element AND the chevron: with it the row is a link and gets the arrow, without it the row is a button and carries none — an arrow promises the row opens something. `disabled` forces the button form and marks it aria-disabled. An item may carry render (a ReactElement, your router's link) instead of href — it receives the item's skin, the current-page state and the item's content. `avatar` ({src?, fallback?}, the same shape as ChatMessage.avatar) puts a photo at the start of the row, in place of the icon. `indicators` ([{icon, label}]) are small muted signs before the value — pinned, muted — and each label is read by the screen reader, not drawn. avatar takes src, or source (the React Native name), and fallback. */
    items: AureaNavListItem[];
    /** The "this opens" arrow at the end of a row with a destination: a sprite name, the app's own drawing, or false for no arrow. The default arrow turns around in right-to-left writing; a drawing the app passes stays as it came. The same prop as the native package. */
    chevron?: AureaIcon | false;
    /** lg is the large list (the phone menu): a 56 capsule row (a 40 circle and 8 above and below), 16 between the circle and the name, 18 semibold letters; the 20 icon sits in a 40 circle tinted by the item's tone. */
    size?: "md" | "lg";
    /** The text of the badge on the current row ("You are here"), the solid primary Badge. */
    currentLabel?: React.ReactNode;
}
/** A list of tappable rows that open something: leading icon, label, an optional second line, an optional trailing value, and the chevron that says "this goes somewhere". The brick of every settings screen. */
export declare function NavList({ items, chevron, size, currentLabel, style, ...rest }: NavListProps): React.JSX.Element;
export type AureaStepState = "default" | "active" | "done" | "error";
export interface AureaStepItem {
    label: React.ReactNode;
    state?: AureaStepState;
    optional?: React.ReactNode;
    onPress?: () => void;
    disabled?: boolean;
}
export type AureaStepperVariant = "default" | "path" | "bar";
export interface StepperProps extends ViewProps {
    /** REQUIRED. One entry per step: label, state, optional note, and an optional handler. The number comes from the position, so it can never drift. */
    items: AureaStepItem[];
    /** Accessible name of the whole list. */
    label?: string;
    /** path: a path you choose on — 50 dots (--control-h-xl) on the card with the small shadow, numbers in the code font, one 8 rail (--fill-2) end to end, the chosen step inverted and 56; the labels stay for screen readers; under a 30rem container, four per row and no rail. bar: progress in parts — each step is a 12 part of the bar, 6 apart, the link or button of its step, green when done; the label stays for screen readers. */
    variant?: AureaStepperVariant;
    /** vertical: one step under the other, for a narrow column — the dot on the start side, the label beside it (--space-3), the optional note under the label, --space-6 between steps, and the connecting line running down between the dots (yellow when the next step is done or current). Only with variant="default"; path and bar keep their own layout. On native, when a horizontal step name is wider than its column (a phone), only the current step name is drawn, under the row; the other names stay for the screen reader. */
    orientation?: "horizontal" | "vertical";
    /** What comes before the steps: the start end of `path`, or the name before the bar in `bar`. The same name as in `Button` and `Badge`. */
    leading?: React.ReactNode;
    /** What comes after the steps: the end of `path`, or the count after the bar in `bar`. */
    trailing?: React.ReactNode;
    /** @deprecated use `leading`. Still works, as an alias; with both, `leading` wins. */
    startContent?: React.ReactNode;
    /** @deprecated use `trailing`. Still works, as an alias; with both, `trailing` wins. */
    endContent?: React.ReactNode;
    /** The drawing of a finished step: a sprite name or the app's own drawing. false shows the number. The path variant always shows the number. The same prop as the native package. */
    doneIcon?: AureaIcon | false;
    /** The drawing of a step with an error: a sprite name or the app's own drawing. false shows the number. The same prop as the native package. */
    errorIcon?: AureaIcon | false;
    /** The content of the current step (a multi-step form), under the steps. When the current step changes, the new content comes in --space-2 from the side you are moving to (forward, from the end of the line; back, from the start) and the frame springs from the old height to the new one. A step note (optional) that changes rises in. Only with the default variant. Web and native. */
    children?: React.ReactNode;
}
/** Progress through numbered steps, for a task that happens in a fixed order. */
export declare function Stepper({ items, label, variant, orientation, leading, trailing, startContent: inicioAntigo, endContent: fimAntigo, doneIcon, errorIcon, style, children, ...rest }: StepperProps): React.JSX.Element;
export interface AureaTabItem {
    id: string;
    label: React.ReactNode;
    content: React.ReactNode;
    disabled?: boolean;
}
export interface TabsProps extends ViewProps {
    /** Tab and panel together, because they are one thing: a tab with no panel is a button. */
    tabs: AureaTabItem[];
    /** The id of the open tab. Controlled. */
    value: string;
    /** Fires on click and on arrow keys. */
    onValueChange?: (id: string) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (id: string) => void;
    /** Accessible name of the tab list. */
    label?: string;
    /** Where the row of tabs sits when it fits on the line. Only on the horizontal primary row: the secondary row fills the line, so it has nowhere to move. The same prop as the native package. */
    justify?: AureaFilaJustify;
    /** secondary has no track, a hairline under the list, the chosen tab marked by the Aurea selected line. Laid flat, the tabs fill the row and share it equally (never narrower than their label; when they do not fit, the row scrolls). */
    variant?: AureaTabsVariant;
    /** The panel. `card` is an inset card. `plain` drops the box: the content starts on the same line as what is outside the Tabs, with only the space-2 gap above it. Both panels sit space-2 below the tabs. Use it when the content already has a frame (Table, DataGrid, a list of cards), which would otherwise be a box inside a box. The same prop on native. */
    panel?: AureaTabsPanel;
    /** Resolved at runtime and handed to the engine, which publishes data-orientation/aria-orientation and adapts the arrow keys. On native it takes only "horizontal" or "vertical" (no responsive object). */
    orientation?: "horizontal" | "vertical";
}
export type AureaTabsVariant = "primary" | "secondary";
export type AureaTabsPanel = "card" | "plain";
/** Switch between peer views in the same context. */
export declare function Tabs({ tabs, value, onValueChange, onChange: onChangeAntigo, label, justify, variant, panel, orientation, style, ...rest }: TabsProps): React.JSX.Element;
