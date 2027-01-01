import React, { type HTMLAttributes, type RefAttributes, type ReactNode, type ReactElement } from "react";
import { type Responsive } from "./pure.js";
import { type IconName, type AureaIcon } from "./system.js";
import { type IconButtonProps } from "./actions.js";
export type StepState = "default" | "active" | "done" | "error";
export interface StepItem {
    label: ReactNode;
    state?: StepState;
    optional?: ReactNode;
    onPress?: () => void;
    onClick?: () => void;
    href?: string;
    disabled?: boolean;
}
export type StepperVariant = "default" | "path" | "bar";
/** Progress through numbered steps, for a task that happens in a fixed order. */
export declare function Stepper({ items, label, variant, orientation, leading, trailing, startContent: inicioAntigo, endContent: fimAntigo, doneIcon, errorIcon, className, children }: {
    /** REQUIRED. One entry per step: label, state, optional note, and an optional handler. The number comes from the position, so it can never drift. */
    items: StepItem[];
    /** Accessible name of the whole list. */
    label?: string;
    /** path: a path you choose on — 50 dots (--control-h-xl) on the card with the small shadow, numbers in the code font, one 8 rail (--fill-2) end to end, the chosen step inverted and 56; the labels stay for screen readers; under a 30rem container, four per row and no rail. bar: progress in parts — each step is a 12 part of the bar, 6 apart, the link or button of its step, green when done; the label stays for screen readers. */
    variant?: StepperVariant;
    /** vertical: one step under the other, for a narrow column — the dot on the start side, the label beside it (--space-3), the optional note under the label, --space-6 between steps, and the connecting line running down between the dots (yellow when the next step is done or current). Only with variant="default"; path and bar keep their own layout. On native, when a horizontal step name is wider than its column (a phone), only the current step name is drawn, under the row; the other names stay for the screen reader. */
    orientation?: "horizontal" | "vertical";
    /** What comes before the steps: the start end of `path`, or the name before the bar in `bar`. The same name as in `Button` and `Badge`. */
    leading?: ReactNode;
    /** What comes after the steps: the end of `path`, or the count after the bar in `bar`. */
    trailing?: ReactNode;
    /** @deprecated use `leading`. Still works, as an alias; with both, `leading` wins. */
    startContent?: ReactNode;
    /** @deprecated use `trailing`. Still works, as an alias; with both, `trailing` wins. */
    endContent?: ReactNode;
    /** The drawing of a finished step: a sprite name or the app's own drawing. false shows the number. The path variant always shows the number. The same prop as the native package. */
    doneIcon?: AureaIcon | false;
    /** The drawing of a step with an error: a sprite name or the app's own drawing. false shows the number. The same prop as the native package. */
    errorIcon?: AureaIcon | false;
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. */
    className?: string;
    /** The content of the current step (a multi-step form), under the steps. When the current step changes, the new content comes in --space-2 from the side you are moving to (forward, from the end of the line; back, from the start) and the frame springs from the old height to the new one. A step note (optional) that changes rises in. Only with the default variant. Web and native. */
    children?: ReactNode;
}): React.JSX.Element;
export interface BreadcrumbItem {
    label: ReactNode;
    href?: string;
    render?: ReactElement;
}
/** Trail showing the current location in a hierarchy. */
export declare function Breadcrumb({ items, label }: {
    /** The trail, in order. An item with no href renders as a <strong> carrying aria-current="page" instead of a link — the last crumb is where you already are, and a link to the current page is one more thing to skip. An item may carry render (a ReactElement, your router's link) instead of href — it receives the item's skin, the current-page state and the item's content. */
    items: BreadcrumbItem[];
    /** Accessible name of the <nav>. Two navigation landmarks sharing a name fail axe. */
    label?: string;
}): React.JSX.Element;
export type TabsOrientation = "horizontal" | "vertical";
export type TabsPanel = "card" | "plain";
export type TabsVariant = "primary" | "secondary";
export type TabsJustify = "start" | "center" | "end";
/** Switch between peer views in the same context. */
export declare function Tabs({ tabs, value, onValueChange, onChange, label, orientation, activateOnFocus, loopFocus, panel, variant, justify }: {
    /** Tab and panel together, because they are one thing: a tab with no panel is a button. */
    tabs: Array<{
        id: string;
        label: ReactNode;
        content: ReactNode;
        disabled?: boolean;
    }>;
    /** The id of the open tab. Controlled. */
    value: string;
    /** Fires on click and on arrow keys. */
    onValueChange?: (id: string) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (id: string) => void;
    /** Accessible name of the tab list. */
    label?: string;
    /** Resolved at runtime and handed to the engine, which publishes data-orientation/aria-orientation and adapts the arrow keys. On native it takes only "horizontal" or "vertical" (no responsive object). */
    orientation?: Responsive<TabsOrientation>;
    /** Automatic activation: the arrow switches the panel along with focus. Set false for the APG's manual pattern — the arrow moves focus and Enter/Space activates. Use false when switching a tab is expensive. Web only: it is about the arrow keys. */
    activateOnFocus?: boolean;
    /** Whether the arrow wraps from the last tab back to the first. Web only: it is about the arrow keys. */
    loopFocus?: boolean;
    /** The panel. `card` is an inset card. `plain` drops the box: the content starts on the same line as what is outside the Tabs, with only the space-2 gap above it. Both panels sit space-2 below the tabs. Use it when the content already has a frame (Table, DataGrid, a list of cards), which would otherwise be a box inside a box. The same prop on native. */
    panel?: TabsPanel;
    /** secondary has no track, a hairline under the list, the chosen tab marked by the Aurea selected line. Laid flat, the tabs fill the row and share it equally (never narrower than their label; when they do not fit, the row scrolls). */
    variant?: TabsVariant;
    /** Where the row of tabs sits when it fits on the line. Only on the horizontal primary row: the secondary row fills the line, so it has nowhere to move. The same prop as the native package. */
    justify?: TabsJustify;
}): React.JSX.Element;
export type PaginationVariant = "numbers" | "simple" | "compact";
export interface PaginationProps {
    /** The current page, counting from 1. */
    page: number;
    /** How many PAGES there are, not how many rows. Previous and Next disable themselves at the ends. */
    total: number;
    /** Called with the new page. Optional with href: the page can just navigate. */
    onPageChange?: (p: number) => void;
    /** numbers: the page numbers, with ellipses (the default). simple: previous and next only. compact: Previous · 3 / 12 · Next, for a tight toolbar. */
    variant?: PaginationVariant;
    /** The summary on the left — "1 to 5 of 50 orders". */
    summary?: ReactNode;
    /** The address of each page. With it, pages are real links a search engine follows. */
    href?: (page: number) => string;
    /** How many pages show on each side of the current one. */
    siblings?: number;
    /** The name of the navigation landmark. With two paginations on one page, each says what it pages through ("Orders", "Search results"); otherwise a screen reader hears two identical landmarks. */
    label?: string;
    /** Merged onto the nav, after the Aurea skin. */
    className?: string;
}
/** Navigate across pages of content. */
export declare function Pagination({ page, total, onPageChange, variant, summary, href, siblings, label, className }: PaginationProps): React.JSX.Element;
export interface TocItem {
    id: string;
    label: string;
    sub?: boolean;
}
/** In-page index of a document's sections. Sticky beside the content, marks the section in view. */
export declare function TableOfContents({ items, current, label, progress, indicator, className, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** The entries: {id, label, sub?}. `sub` indents one level and there is no level below that — a contents list that mirrors five heading levels is a second document. */
    items: TocItem[];
    /** The id of the section you are in; it gets aria-current. Which one that is depends on scroll, and scroll is the page's business, not the component's. */
    current?: string;
    /** Both the visible heading and the accessible name of the <nav> — one string, so they cannot say different things. */
    label?: string;
    /** A reading ring in place of the heading icon: how much of the page has been scrolled, in the ring and as a number at the end of the line. Decoration for reading — the ring and the number are hidden from screen readers, which already hear the current section through aria-current. */
    progress?: boolean;
    /** How the current item is marked: line, the stroke at the side; segment, the raised capsule of the Sidebar; or track, the reading line — a track beside the headings that bends where a heading is nested (sub) and fills as you read, with its tip marked; each section fills from its heading to the next. It follows the scroll on the smooth spring (directly, with reduced motion) and stays out of the screen reader (aria-current says the section). */
    indicator?: "line" | "segment" | "track";
}): React.JSX.Element;
export interface TreeNode {
    id: string;
    label: ReactNode;
    icon?: IconName;
    children?: TreeNode[];
    hasChildren?: boolean;
    disabled?: boolean;
}
/** Hierarchical, expandable tree of items. */
export declare function TreeView({ items, defaultExpandedIds, onSelect, onExpand, selectedId, label, className }: {
    /** The tree: {id, label, icon?, children?, hasChildren?}. Nesting is by containment — the group lives inside its treeitem, with no aria-owns to keep in sync. `hasChildren: true` makes a node openable before its children exist; the children arrive later through `items`. A node with disabled is dimmed, shows the not-allowed cursor and stays gray under the mouse; it cannot be selected, opened or closed. The arrows still reach it (aria-disabled on the treeitem). */
    items: TreeNode[];
    /** Which nodes start open. Only the initial value: after that the tree owns its own expansion. */
    defaultExpandedIds?: string[];
    /** The whole node, not just the id — you rarely want only the id. */
    onSelect?: (node: TreeNode) => void;
    /** Called every time a node opens (never when it closes). If it returns a promise and the node has no children yet, the node shows the spinner where the caret was and is aria-busy until the promise settles. A rejected promise closes the node again, so opening it retries. */
    onExpand?: (node: TreeNode) => void | Promise<unknown>;
    /** Controls which node is selected, as in DependencyGraph. `null` means none. Without it the tree keeps the selection itself, as before. */
    selectedId?: string | null;
    /** Accessible name of the root. */
    label?: string;
    /** On the root <ul>, which is the element with role="tree". */
    className?: string;
}): ReactElement<unknown, string | React.JSXElementConstructor<any>>;
export interface SidebarItem {
    id: string;
    label: ReactNode;
    href?: string;
    icon?: IconName;
    badge?: ReactNode;
    onPress?: () => void;
    onClick?: () => void;
    items?: SidebarEntry[];
    render?: ReactElement;
    avatar?: {
        src?: string;
        fallback?: ReactNode;
    };
    action?: ReactNode;
    collapsible?: boolean;
    defaultOpen?: boolean;
    disabled?: boolean;
}
export type SidebarEntry = SidebarItem | "separator";
export type SidebarVariant = "floating" | "flush" | "plain";
export type SidebarScrollbar = "hover" | "visible";
export type SidebarPlacement = "left" | "right";
export type SidebarCollapsible = "icon" | "capsule" | "offcanvas";
export type SidebarIndicator = "brand" | "segment" | "segment-dot" | "segment-line" | "subtle";
export interface SidebarState {
    collapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
    toggle: () => void;
    collapsible: SidebarCollapsible;
    id: string;
}
/** The sidebar state — collapsed, setCollapsed, toggle — inside Sidebar.Provider or an AppShell with sidebarCollapsible. */
export declare function useSidebar(): SidebarState | null;
declare function SidebarProvider({ collapsed, defaultCollapsed, onCollapsedChange, collapsible, shortcut, id, children }: {
    collapsed?: boolean;
    defaultCollapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
    collapsible?: SidebarCollapsible;
    shortcut?: boolean;
    id?: string;
    children?: ReactNode;
}): React.JSX.Element;
type ForaDoBotaoDeRecolher = "href" | "target" | "rel" | "download" | "fullWidth" | "grow" | "keepWidth" | "loading";
declare function SidebarToggle({ variant, className, onClick, ...props }: Omit<IconButtonProps, "icon" | "label" | "variant" | "children" | ForaDoBotaoDeRecolher> & {
    variant?: "icon" | "item";
}): React.JSX.Element | null;
/** Floating side panel that holds the application's navigation. */
export declare function Sidebar({ items, current, collapsed, collapsible, indicator, panel, contrast, variant, side, placement: placementAntigo, scrollbar, label, header, footer, children, className, onClick, id, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** The navigation, as data. One shape covers grouping and nesting: an item with `items` and no href is a group heading; with an href it is a parent that also has a sublist. Each item is {id, label, href?, icon?, badge?, onPress?, onClick?, items?}. onClick is an alias of onPress. An item may carry render (a ReactElement, your router's link) instead of href — it receives the item's skin, the current-page state and the item's content. An item also takes avatar ({src?, fallback?}, a photo or a team logo in place of the icon — it stays on the rail), action (a small IconButton such as "⋯" or "+", rendered NEXT TO the link, never inside it; hidden on the rail) and, on a group heading, collapsible and defaultOpen (the heading becomes a disclosure button with aria-expanded). The string "separator" between items splits the list in two with a gap — no line. On the rail, sublists are hidden: a sub-item without an icon used to become an empty button there. */
    items?: SidebarEntry[];
    /** The id of the item you are on. It gets aria-current="page", which is also what the skin paints — one source for both, so they cannot drift apart. */
    current?: string;
    /** Icon rail. Labels stay in the DOM as screen-reader-only text, and the panel narrows to --sidebar-rail. In AppShell, a floating rail keeps its outer margins in the grid track; flush uses the token as the raw track width. Controlled by you: the sidebar never decides on its own when to collapse. */
    collapsed?: boolean;
    /** floating is the default and it is what this design system looks like: the panel detaches from the edges, takes the card radius and a border all the way around. flush is the ONE exception this system makes to that rule, and it is opt-in: the sidebar sits against the edges, takes the full height and is separated from the content by a single rule instead of a gap. That is what most admin panels do. Aurea's own pages stay floating; flush is there for the applications that want it. plain is the sidebar with NO box — no fill, no line, no shadow — in the floating one's place and height: the items sit loose on the page, like a documentation page's "On this page" column. The 1px border stays, transparent, so switching variants moves nothing. */
    variant?: SidebarVariant;
    /** Which side the sidebar lives on. On the right, the flush variant's line moves to the inner side. It is the AppShell's aside column. */
    side?: SidebarPlacement;
    /** @deprecated use `side`. Still works, as an alias; with both, `side` wins. */
    placement?: SidebarPlacement;
    /** hover is a light scrollbar that is invisible at rest and comes back with the pointer over the sidebar, with keyboard focus inside it, and always on a screen without hover (touch). It stays native and keeps its width, so nothing jumps when it shows. visible keeps the bar on screen all the time, for whoever needs it. */
    scrollbar?: SidebarScrollbar;
    /** Accessible name of the <nav> that `items` renders. Two navigation landmarks with the same name fail axe, so name it when a page has more than one. */
    label?: string;
    /** How the sidebar looks when collapsed. icon is the rail of icons (the default, as before). capsule is the same rail with the control radius (a capsule) instead of the card radius. offcanvas takes the sidebar off the screen on the desktop. Inside Sidebar.Provider it comes from the provider. */
    collapsible?: SidebarCollapsible;
    /** How the current item is drawn. brand is today's: in the light theme, the primary button; in the dark one, the gray capsule with the yellow text and the line. segment is the capsule of the selected tab (--segment + --shadow-sm), the text in the text color and regular weight, with no line. segment-dot adds a yellow dot before the name; segment-line adds the yellow line underneath. subtle is the gray alone (the same gray as hover: only the text weight and the filled icon set the current item apart). */
    indicator?: SidebarIndicator;
    /** Sections with a panel. The first level of items becomes sections: the rail shows one icon per section, and the list of the chosen section lives in a panel. docked puts the panel beside the rail (collapsing hides only the panel); overlay opens it over the page, next to the icon, in a popover that takes focus and closes with Escape or a click outside. The section that contains the current page gets aria-current="true". */
    panel?: "docked" | "overlay";
    /** A dark sidebar on any page. It carries the dark theme inside, like the contrast card: the text, the icons and the current item come from the brand's dark theme. Only the surface follows the page: on a light page it is the dark card; on a dark page it goes darker than the page, so the two still stand apart. The Ember brand keeps its own measured colors (the sidebar-contrast tokens, which only Ember defines). */
    contrast?: boolean;
    /** The fixed top of the sidebar: the app brand (Sidebar.Brand), a search. It does not scroll with the list. With header or footer, only the middle (the list and children) scrolls. */
    header?: ReactNode;
    /** The fixed bottom of the sidebar: the person and the sign-out (Sidebar.User), a short list (Sidebar.Nav), a highlight card. It does not scroll with the list. */
    footer?: ReactNode;
}): React.JSX.Element;
export declare namespace Sidebar {
    export { SidebarBrand as Brand };
    export { SidebarUser as User };
    export { SidebarNav as Nav };
    export { SidebarShow as Show };
    export { SidebarProvider as Provider };
    export { SidebarToggle as Toggle };
}
declare function SidebarBrand({ logo, name, description, variant, action, className, ...props }: Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    logo: ReactNode;
    name: ReactNode;
    description?: ReactNode;
    variant?: "tile" | "plain";
    action?: ReactNode;
}): React.JSX.Element;
declare function SidebarUser({ avatar, name, description, action, className, ...props }: Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    avatar: ReactNode;
    name: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
}): React.JSX.Element;
declare function SidebarNav({ items, current, label, className, ...props }: Omit<HTMLAttributes<HTMLElement>, "children"> & {
    items: SidebarEntry[];
    current?: string;
    label: string;
}): React.JSX.Element;
declare function SidebarShow({ when, children }: {
    when: "expanded" | "collapsed";
    children?: ReactNode;
}): React.JSX.Element | null;
export type BottomNavVariant = "floating" | "edge";
export type BottomNavIndicator = "none" | "subtle" | "pill" | "circle" | "circle-raised" | "circle-bold" | "circle-outline" | "capsule" | "expand";
export type BottomNavWidth = "full" | "content";
export type BottomNavCurrentStyle = "current" | "neutral" | "contrast" | "brand" | "ring" | "plain" | "brand-white" | "white-ring" | "brand-gradient" | "bar-ink" | "bar-ring" | "bar-plain" | "bar-light";
/** @deprecated The four old names. Use `variant` with `indicator`. */
export type BottomNavVariantLegacy = "flat" | "surface" | "pill" | "dock";
export type BottomNavVariantAny = BottomNavVariant | BottomNavVariantLegacy;
/** Floating bar pinned to the bottom that holds an application's top-level navigation. */
export declare function BottomNav({ items, current, variant, indicator, width, label, currentStyle, className, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** The navigation, as data — the SAME type Sidebar takes, on purpose: one list feeds the sidebar on desktop and the bar on the phone, and two lists of one menu drift apart. Each item is {id, label, href?, icon?, badge?, onPress?, onClick?}. onClick is an alias of onPress. A nested `items` is ignored here: a bottom bar is flat. `badge` hangs off the icon's top corner and is sized against it (16px on a 24px icon, the ratio measured in shipping apps); pass an EMPTY badge (`badge: ""`) to get the plain dot that means "something new". An item may carry render (a ReactElement, your router's link) instead of href — it receives the item's skin, the current-page state and the item's content. An item with disabled is dimmed, shows the not-allowed cursor and does nothing when tapped; it becomes a <button aria-disabled> (a disabled link does not exist in HTML) and stays in the Tab order, like the unavailable row of NavList. */
    items: SidebarEntry[];
    /** The id of the item you are on. It gets aria-current="page", which is also what the skin paints — one source for both, so they cannot drift apart. */
    current?: string;
    /** Where the BAR sits: floating as a loose pill, or edge against the screen with a hairline above it. It says nothing about how the current item is marked — that is `indicator`, and keeping the two apart is the point. The older names (flat, surface, pill, dock) are still accepted and map onto the pair; they are deprecated, not removed. */
    variant?: BottomNavVariantAny;
    /** The SHAPE that marks the current item. The meaning never changes with the shape: current is always the brand gold. `none` marks by color alone; `subtle` and `pill` wrap icon and label in a tinted container and differ only in radius; `circle`, `circle-raised` and `circle-outline` wrap only the icon, by fill, by elevation or by a ring; `circle-bold` is a solid disc around icon and label, the only one that flips the whole foreground; `capsule` is a 56 × 28 capsule behind the icon (the active indicator of the design reference, kept at the bar's height), behind the icon; `expand` draws only icons and grows the current item into a gold capsule with its label — the others keep theirs for the screen reader. Every other indicator keeps every label visible. No measure depends on which item is current, so the bar never moves. */
    indicator?: BottomNavIndicator;
    /** How wide the floating pill is. `full` spans the screen minus the margin, as it always has; `content` sizes the pill to its items and centres it. Items then measure their own content instead of sharing the width equally, with the item's own touch target (--control-h-lg) as the minimum. Ignored on `edge`, which sits against the screen edge and stays full width. */
    width?: BottomNavWidth;
    /** Accessible name of the <nav>. Two navigation landmarks with the same name fail axe, and a page with a bottom bar usually has a Topbar or Sidebar too — name it. */
    label?: string;
    /** The COLOR of the current item — indicator picks the shape, currentStyle the color. current (the default), neutral (gray), contrast (graphite), brand (solid yellow), ring (a yellow ring, no fill), plain (only the filled icon and a semibold label); brand-white (yellow with white — it FAILS WCAG: white on the yellow measures 1.91:1, chosen knowing it), white-ring (white with a yellow ring, ink inside) and brand-gradient (a yellow gradient — the one gradient in a navigation component; on React Native without gradients, solid yellow); and the whole bar in yellow, with every icon and label in ink: bar-ink, bar-ring, bar-plain and bar-light. The color goes where the shape paints: the item in pill, subtle and expand; the icon frame in circle, circle-outline, circle-raised and capsule; the disc in circle-bold. The none indicator has no fill and does not change. Floating and edge bars alike. Written as data-current-style; the same attribute on a container sets it for every bar inside. Web and React Native. */
    currentStyle?: BottomNavCurrentStyle;
}): React.JSX.Element;
export interface NavListIndicator {
    icon: IconName;
    label: string;
}
export interface NavListItem {
    id: string;
    label: ReactNode;
    description?: ReactNode;
    value?: ReactNode;
    icon?: IconName;
    href?: string;
    onPress?: () => void;
    onClick?: () => void;
    disabled?: boolean;
    render?: ReactElement;
    avatar?: {
        src?: string;
        source?: string;
        fallback?: ReactNode;
    };
    indicators?: NavListIndicator[];
    tone?: BadgeCategory;
    current?: boolean;
}
/** A list of tappable rows that open something: leading icon, label, an optional second line, an optional trailing value, and the chevron that says "this goes somewhere". The brick of every settings screen. */
export declare function NavList({ items, size, currentLabel, chevron, className, ...props }: HTMLAttributes<HTMLUListElement> & RefAttributes<HTMLUListElement> & {
    /** The rows, as data — the house idiom, the same one Sidebar, BottomNav, Timeline and Breadcrumb use. Each item is {id, label, description?, value?, icon?, avatar?, indicators?, href?, onPress?, onClick?, disabled?}. onClick is an alias of onPress. `description` is the second line and it is optional on purpose: a settings row often needs it ("Notifications" / "Push, email") and a plain destination row does not. `value` is the trailing accessory and takes any node, so Badge, Status or plain text compose in without this component knowing about them. `href` decides the element AND the chevron: with it the row is a link and gets the arrow, without it the row is a button and carries none — an arrow promises the row opens something. `disabled` forces the button form and marks it aria-disabled. An item may carry render (a ReactElement, your router's link) instead of href — it receives the item's skin, the current-page state and the item's content. `avatar` ({src?, fallback?}, the same shape as ChatMessage.avatar) puts a photo at the start of the row, in place of the icon. `indicators` ([{icon, label}]) are small muted signs before the value — pinned, muted — and each label is read by the screen reader, not drawn. avatar takes src, or source (the React Native name), and fallback. */
    items: NavListItem[];
    /** lg is the large list (the phone menu): a 56 capsule row (a 40 circle and 8 above and below), 16 between the circle and the name, 18 semibold letters; the 20 icon sits in a 40 circle tinted by the item's tone. */
    size?: "md" | "lg";
    /** The "this opens" arrow at the end of a row with a destination: a sprite name, the app's own drawing, or false for no arrow. The default arrow turns around in right-to-left writing; a drawing the app passes stays as it came. The same prop as the native package. */
    chevron?: AureaIcon | false;
    /** The text of the badge on the current row ("You are here"), the solid primary Badge. */
    currentLabel?: ReactNode;
}): React.JSX.Element;
import type { BadgeCategory } from "./markup.js";
export interface CommandItem {
    id: string;
    label: string;
    icon?: IconName;
    kbd?: string;
    run: () => void;
    group?: string;
    description?: string;
    tone?: BadgeCategory;
    disabled?: boolean;
    keywords?: string[];
}
/** The command palette with the engine wired up: type, filter, run. */
export declare function CommandPalette({ open, onClose, items, placeholder, label, shortcuts, size, filters, preview, footer }: {
    /** REQUIRED. You own the state, as in Dialog and Drawer. Closed, it renders nothing at all. */
    open: boolean;
    /** REQUIRED. Fires on Escape and after a command is chosen — in that order: closing happens BEFORE the command runs, so a command that navigates does not leave the palette floating over the new screen. */
    onClose: () => void;
    /** REQUIRED. Commands as DATA ({id, label, icon?, kbd?, run}), never children — a list kept as children drifts out of sync with the filter, which is the same decision Combobox took. */
    items: CommandItem[];
    /** Also the accessible name of the input. */
    placeholder?: string;
    /** Accessible name of the dialog. */
    label?: string;
    /** The line under the list that teaches the keys: ↑ ↓ move, Enter open, Esc close. Each item may also say its group (item.group): items of the same group come together under its title. */
    shortcuts?: boolean;
    /** lg is the large search: a window as wide as --breakpoint-lg (1024), a 52 field (the magnifier, 18 letters and Esc inside), group titles in uppercase code font with their count, 50 items with the icon in a 40 circle, the title and a cut description, and ↵ on the active row. */
    size?: "md" | "lg";
    /** With lg: what goes under the field — the filters the app draws (a ToggleGroup, for example). */
    filters?: ReactNode;
    /** With lg: the preview of the active item, beside the list, on --fill-1 with radius 22. It goes when the window is under 1240 wide. */
    preview?: (item: CommandItem) => ReactNode;
    /** With lg: what goes in the foot, next to the key hints. */
    footer?: ReactNode;
}): React.JSX.Element;
/** Overlay shell for a searchable command palette. */
export declare function CommandPaletteShell({ open, query, onQueryChange, onClose, label, children }: {
    /** Controlled. Closed it renders null, so nothing is left in the DOM to be tabbed into. */
    open: boolean;
    /** The value of the search field. Controlled, because the filtering is yours. */
    query: string;
    /** Every keystroke. */
    onQueryChange: (v: string) => void;
    /** Called when the dialog asks to close — Escape, or a click outside. Without it the dialog stays open until `open` changes. */
    onClose?: () => void;
    /** The name of the dialog. */
    label?: string;
    /** The results, rendered by you. The shell owns the surface and the field; matching is domain knowledge and does not belong to a design system. */
    children?: ReactNode;
}): React.JSX.Element;
export {};
