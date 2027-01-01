import React, { type ReactNode, type ReactElement } from "react";
import { type Responsive } from "./pure.js";
import { type IconName } from "./system.js";
export type DialogSize = "xs" | "sm" | "md" | "lg" | "xl" | "full";
export type DialogPlacement = "auto" | "center" | "top" | "bottom";
export type DialogIconTone = "neutral" | "brand" | "info" | "success" | "warning" | "danger";
/** Modal surface that interrupts for a focused task. */
export declare function Dialog({ open, title, children, footer, onClose, size, dismissible, icon, iconTone, placement, scroll, origin }: {
    /** Controlled, always. The dialog never closes itself; it asks, through onClose, and you decide. Two sources for one piece of state is how a dialog gets stuck open. */
    open: boolean;
    /** Rendered as the <h2> in the header and used as the accessible name. Required: a modal with no name announces only "dialog". */
    title: ReactNode;
    /** The body. It is the part that scrolls; the header and footer stay put. */
    children: ReactNode;
    /** The actions row. Leave it out and the footer is not rendered at all, rather than rendered empty. */
    footer?: ReactNode;
    /** Called by Escape, by the backdrop, and by the close button — one exit for the three, so a dialog cannot be dismissable one way and not another. */
    onClose: () => void;
    /** The width: xs 320, sm 384, md 448 (the default), lg 512, xl (1024, the --breakpoint-lg token) for a wide detail view, and full: the screen minus the usual margin, keeping the 22 radius. On native, without size the dialog is up to 560 wide; xs to lg only show on a wide screen, because a phone is narrower than they are. */
    size?: DialogSize;
    /** false keeps the dialog open during an operation: no Escape, no click outside, and the close button is DISABLED rather than hidden, so the header does not move mid-operation. */
    dismissible?: boolean;
    /** An icon in a 40 circle above the title. Decorative: the title says what the dialog is. */
    icon?: IconName;
    /** The circle's color: the state colors (the *-bg fill and the -400 glyph), or brand — the light yellow wash with the yellow-as-text glyph. */
    iconTone?: DialogIconTone;
    /** Where the dialog sits. auto, the default: at the BOTTOM on a phone (below 640, where the thumb reaches) and in the middle from 640 up. On native the default is center. */
    placement?: DialogPlacement;
    /** The body scrolls, with the title and the footer held in place. Turn it off when the content already scrolls on its own (a long list, a conversation): the body stops scrolling and hands the remaining height to the content. The same prop as the native package. */
    scroll?: boolean;
    /** Where the dialog is born (a quick look): the ref of an element, such as a Card. On open, the dialog leaves that element's box and grows to its place on the smooth spring, and the content shows once it is almost there; on close it goes back into the element, faster. With reduced motion it opens as usual. On native, pass the ref of a View that wraps the Card. */
    origin?: React.RefObject<HTMLElement | null>;
}): React.JSX.Element;
/** Alert dialog for a decision that cannot be taken back. */
export declare function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel, icon, iconTone, placement }: {
    /** REQUIRED. You own the state, as in Dialog and Drawer. */
    open: boolean;
    /** REQUIRED. The question, in the words of the thing at stake — "Delete this article?", not "Are you sure?". */
    title: ReactNode;
    /** REQUIRED, and it is a prop rather than children because it is the node behind aria-describedby: only what goes through it gets announced. Say what is lost and whether it comes back. */
    description: ReactNode;
    /** Name the action, not the agreement: "Delete" tells the reader what the button does; "OK" makes them remember the title. */
    confirmLabel?: string;
    /** The way out. It is the focused control when the dialog opens. */
    cancelLabel?: string;
    /** Turns the confirm button danger. Use it when the action destroys data — not for merely important ones, or the color stops meaning anything. */
    destructive?: boolean;
    /** REQUIRED. Fires only on the confirm button. Nothing else in this dialog can reach it. */
    onConfirm: () => void;
    /** REQUIRED. Fires on the cancel button. Neither Escape nor a click outside closes this dialog — that is the difference from Dialog, and it is why an accidental click cannot answer for the user. */
    onCancel: () => void;
    /** An icon in a 40 circle above the title. */
    icon?: IconName;
    /** The circle's color. Left out, it follows destructive. */
    iconTone?: DialogIconTone;
    /** Where it sits; auto is at the bottom on a phone and in the middle from 640 up. On native the default is center. */
    placement?: DialogPlacement;
}): React.JSX.Element;
export type DrawerSide = "left" | "right" | "top" | "bottom";
export type DrawerSnapPoint = number | string;
/** Panel that slides in from a screen edge. */
export declare function Drawer({ open, title, children, footer, onClose, side, scroll, snapPoints, defaultSnapPoint }: {
    /** Controlled, same contract as Dialog. */
    open: boolean;
    /** The <h2> in the header, and the accessible name. */
    title: ReactNode;
    /** The panel body. */
    children: ReactNode;
    /** The actions row, at the end, with 8 between the buttons. Left out, there is no footer. */
    footer?: ReactNode;
    /** Escape, backdrop and close button all route here. */
    onClose: () => void;
    /** The edge it slides from — all four; bottom is the panel that rises on a phone. left/right are PHYSICAL sides. The side ones are 320 wide on a phone and 384 from 640 up (never more than 85% of the screen), with the 22 corner on the inner side; top and bottom take the full width and up to 85% of the height, with the 32 sheet corner and the 36 × 4 handle. A swipe toward its edge closes it. The default is bottom. On native the default stays right; top and bottom have the same grabber as the web, and BottomSheet stays. */
    side?: DrawerSide;
    /** The body scrolls, with the title and the footer held in place. Turn it off when the content already scrolls on its own: the body stops scrolling and hands the remaining height to the content. The same prop as the native package. */
    scroll?: boolean;
    /** The heights the top or bottom drawer stops at: a fraction of the screen from 0 to 1, pixels above 1, or a CSS length such as "20rem". Dragging and releasing picks the height by distance and by the speed of the hand; below the smallest, it closes. Dragging past the tallest resists. Ignored on the left and right drawers. On native, fractions or points (no CSS length). */
    snapPoints?: DrawerSnapPoint[];
    /** The height it opens at. Without it, the first of snapPoints. */
    defaultSnapPoint?: DrawerSnapPoint;
}): React.JSX.Element;
export type AccessGateProps = {
    /** REQUIRED, and it is an ANSWER, not a question: Aurea holds no rules, roles or policies. You decide, from whatever your app uses, and pass the result. THIS IS NOT SECURITY — hiding a button stops nobody from calling the API. The server is what refuses; this only avoids offering what would be refused. */
    allowed: boolean;
    /** REQUIRED. A single element — the action being gated. When allowed, it comes through untouched, with no wrapper. */
    children: ReactElement;
} & ({
    /** hide removes the action from the DOM, which is what an authorization library does and the right default when the action would mean nothing to this user. disable keeps it visible and inert, for when they should know it exists. That choice is the whole reason this component exists. */
    mode?: "hide";
    /** Only in hide mode: what takes the place of the action. Use it for a read-only rendering of the same information, not for a second "you cannot do this" message. */
    fallback?: ReactNode;
    /** REQUIRED when mode is disable, and the type enforces it: an action that says "no" without saying why is worse than one that is simply absent. It is shown in a Tooltip on the inert control. */
    reason?: never;
} | {
    /** hide removes the action from the DOM, which is what an authorization library does and the right default when the action would mean nothing to this user. disable keeps it visible and inert, for when they should know it exists. That choice is the whole reason this component exists. */
    mode: "disable";
    /** REQUIRED when mode is disable, and the type enforces it: an action that says "no" without saying why is worse than one that is simply absent. It is shown in a Tooltip on the inert control. */
    reason: ReactNode;
    /** Only in hide mode: what takes the place of the action. Use it for a read-only rendering of the same information, not for a second "you cannot do this" message. */
    fallback?: never;
});
/** Hides an action the user cannot take, or shows it inert with the reason. */
export declare function AccessGate({ allowed, children, ...resto }: AccessGateProps): React.JSX.Element;
export type OverlaySide = "top" | "right" | "bottom" | "left";
/** Brief label revealed on hover or focus, inverted: dark on a light page, light on a dark one. */
export declare function Tooltip({ children, content, side, arrow, delay, closeDelay }: {
    /** The trigger, as a single element. It receives aria-describedby pointing at the popup — that reference is what makes the hint exist for a screen reader instead of only for the eye. When the element is not focusable on its own (a <span>, a Badge), it becomes focusable, as a button — — so the tip opens from the keyboard too. */
    children: ReactElement;
    /** The hint. Short, and never the only place the information lives: a tooltip is a description, and it must hold nothing focusable. */
    content: ReactNode;
    /** Preferred side; it flips when there is no room. */
    side?: OverlaySide;
    /** The arrow, off by default. A fine point, 12 × 6 (two straight sides), all in the color of the hint. */
    arrow?: boolean;
    /** Milliseconds the pointer rests before it opens — 0.1 s, as most libraries do (the engine's own is 0.6 s). From the keyboard it opens at once, and once one is open its neighbours open without waiting. */
    delay?: number;
    /** Milliseconds before it closes after the pointer leaves — 0.1 s. */
    closeDelay?: number;
}): React.JSX.Element;
/** Anchored floating surface with content or interaction. */
export declare function Popover({ trigger, title, children, side, arrow }: {
    /** One element, and it becomes the trigger — the engine merges the ref and the ARIA into it instead of wrapping it, so your button stays your button. */
    trigger: ReactElement;
    /** Optional heading inside the panel, rendered as a <strong>. */
    title?: ReactNode;
    /** The content. This is the overlay that may hold focus and interactive elements; a Tooltip may not. */
    children: ReactNode;
    /** Preferred side. It flips on its own when there is no room, so this is a preference, not a promise. */
    side?: OverlaySide;
    /** The arrow, off by default. A fine point, 12 × 6 (two straight sides), with the surface fill and the border line. */
    arrow?: boolean;
}): React.JSX.Element;
/** Rich preview that opens when the pointer rests on a link, and whose content can be reached. */
export declare function HoverCard({ trigger, children, side }: {
    /** REQUIRED. The element the pointer rests on, usually a link or a name. */
    trigger: ReactElement;
    /** The preview. Never put anything essential here: pointer rest is not available to keyboard-only or touch users. */
    children: ReactNode;
    /** Preferred side. The engine flips it when there is no room. */
    side?: OverlaySide;
}): React.JSX.Element;
interface MenuItemBase {
    label: ReactNode;
    disabled?: boolean;
    leadingIcon?: IconName;
    description?: ReactNode;
    trailingIcon?: IconName;
}
export interface MenuActionDef extends MenuItemBase {
    kind?: "item";
    onPress?: () => void;
    onClick?: () => void;
    render?: ReactElement;
    destructive?: boolean;
}
export interface MenuLinkDef {
    kind: "link";
    label: ReactNode;
    leadingIcon?: IconName;
    description?: ReactNode;
    trailingIcon?: IconName;
    href: string;
    target?: string;
    rel?: string;
    closeOnClick?: boolean;
}
export interface MenuCheckboxDef extends MenuItemBase {
    kind: "checkbox";
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}
export interface MenuRadioGroupDef {
    kind: "radiogroup";
    label?: ReactNode;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    items: Array<{
        value: string;
        label: ReactNode;
        disabled?: boolean;
        leadingIcon?: IconName;
    }>;
}
export interface MenuSubmenuDef extends MenuItemBase {
    kind: "submenu";
    items: MenuEntry[];
}
export interface MenuGroupDef {
    kind: "group";
    label?: ReactNode;
    items: MenuEntry[];
}
export type MenuEntry = MenuActionDef | MenuLinkDef | MenuCheckboxDef | MenuRadioGroupDef | MenuSubmenuDef | MenuGroupDef | "separator";
/** @deprecated Use `MenuEntry`. Kept because `MenuActionDef` is the old shape: code typed with `MenuItemDef` still compiles. */
export type MenuItemDef = MenuActionDef;
/** Menu of actions triggered by a control. */
export declare function DropdownMenu({ trigger, items, side, align, label, mobileSheet }: {
    /** The element that opens the menu. Usually a Button or an IconButton. */
    trigger: ReactElement;
    /** The menu, as data: {label, onPress?, onClick?, disabled?, leadingIcon?, description?, trailingIcon?, destructive?}. The literal string "separator" draws a rule — a separator is not an item, so it never takes focus. description is a line under the label, in the small muted text; trailingIcon sits at the end of the item (for example, arrow-square-out on a link that opens another site). On native, a link item opens only https:, mailto: and tel: addresses; any other scheme is ignored. destructive marks an item that deletes or destroys something: the label and its icons turn the red of an error message, and the highlighted item takes the soft danger background, as on native. Picking an option of a radiogroup closes the menu (a single choice is done); a checkbox item keeps it open. */
    items: MenuEntry[];
    /** Preferred side; it flips when there is no room. */
    side?: OverlaySide;
    /** How the menu lines up with the trigger along that side. end puts the menu's edge on the trigger's edge, as on a split button. On native the default is center too; the bottom sheet of mobileSheet ignores it. */
    align?: "start" | "center" | "end";
    /** Accessible name of the menu itself. Worth setting when a page has more than one — otherwise a screen reader lists several menus with nothing to tell them apart. */
    label?: string;
    /** On a phone, the bottom sheet: on a narrow screen (below 48em, the md breakpoint), the menu rises from the bottom edge at the full width of the screen, with the sheet corner on top and a scrim behind; the handle follows a downward drag, and pulling past a third of its height, or a quick flick, closes it. The menu itself is the same (arrows, Esc, the gliding highlight). On a wide screen, the menu anchored to the trigger, as always. With reduced motion, it does not drag. On native the same, with label as the sheet title. */
    mobileSheet?: boolean;
}): React.JSX.Element;
/** Actions menu opened by right-click or long-press. */
export declare function ContextMenu({ children, items, label, className }: {
    /** The region that answers the right button. It is rendered focusable (tabIndex 0) on purpose: the keyboard route into a context menu is Shift+F10 or the Menu key, and the browser only fires those over a FOCUSED element. Without that, the menu is mouse-only. */
    children: ReactNode;
    /** The menu, as data: {label, onPress?, onClick?, disabled?, leadingIcon?, destructive?}. The literal string "separator" draws a rule — a separator is not an item, so it never takes focus. Each item can carry a description (a line under the label) and a trailingIcon (an icon at the end), as in DropdownMenu. destructive turns an item that deletes something red, and picking a radiogroup option closes the menu, as in DropdownMenu. */
    items: MenuEntry[];
    /** Names both the trigger region and the menu. A right-click target with no name is announced as nothing at all. */
    label?: string;
    /** Goes on the trigger region, which is the element you can see. */
    className?: string;
}): React.JSX.Element;
export type MenubarOrientation = "horizontal" | "vertical";
/** The application menu row — File, Edit, View — where an open menu hands over to its neighbour. */
export declare function Menubar({ menus, label, modal, disabled, loopFocus, orientation, className }: {
    /** The bar, as data: one entry per top-level menu, each with its own MenuEntry list. Passing them together is what lets an open menu hand over to its neighbour on the arrow key. */
    menus: Array<{
        label: ReactNode;
        items: MenuEntry[];
        disabled?: boolean;
    }>;
    /** Accessible name of the bar. */
    label?: string;
    /** While a menu is open the rest of the page is inert. Turn it off for a bar that stays usable with a menu down. */
    modal?: boolean;
    /** Turns the whole bar off. */
    disabled?: boolean;
    /** The arrow wraps from the last menu back to the first. */
    loopFocus?: boolean;
    /** A vertical menubar is the side-panel shape. Responsive. */
    orientation?: Responsive<MenubarOrientation>;
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. */
    className?: string;
}): React.JSX.Element;
export {};
