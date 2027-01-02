import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { type AureaIcon } from "./icon.js";
export type AureaDialogSize = "xs" | "sm" | "md" | "lg" | "xl" | "full";
export type AureaDialogPlacement = "auto" | "center" | "top" | "bottom";
export type AureaDialogIconTone = "neutral" | "brand" | "info" | "success" | "warning" | "danger";
export interface DialogProps {
    /** Controlled, always. The dialog never closes itself; it asks, through onClose, and you decide. Two sources for one piece of state is how a dialog gets stuck open. */
    open: boolean;
    /** Rendered as the <h2> in the header and used as the accessible name. Required: a modal with no name announces only "dialog". */
    title: React.ReactNode;
    /** The body. It is the part that scrolls; the header and footer stay put. */
    children?: React.ReactNode;
    /** The actions row. Leave it out and the footer is not rendered at all, rather than rendered empty. */
    footer?: React.ReactNode;
    /** Called by Escape, by the backdrop, and by the close button — one exit for the three, so a dialog cannot be dismissable one way and not another. */
    onClose: () => void;
    /** The body scrolls, with the title and the footer held in place. Turn it off when the content already scrolls on its own (a long list, a conversation): the body stops scrolling and hands the remaining height to the content. The same prop as the native package. */
    scroll?: boolean;
    /** Where the dialog is born (a quick look): the ref of an element, such as a Card. On open, the dialog leaves that element's box and grows to its place on the smooth spring, and the content shows once it is almost there; on close it goes back into the element, faster. With reduced motion it opens as usual. On native, pass the ref of a View that wraps the Card. */
    origin?: React.RefObject<React.ComponentRef<typeof View> | null>;
    /** The width: xs 320, sm 384, md 448 (the default), lg 512, xl (1024, the --breakpoint-lg token) for a wide detail view, and full: the screen minus the usual margin, keeping the 22 radius. On native, without size the dialog is up to 560 wide; xs to lg only show on a wide screen, because a phone is narrower than they are. */
    size?: AureaDialogSize;
    /** false keeps the dialog open during an operation: no Escape, no click outside, and the close button is DISABLED rather than hidden, so the header does not move mid-operation. */
    dismissible?: boolean;
    /** An icon in a 40 circle above the title. Decorative: the title says what the dialog is. */
    icon?: AureaIcon;
    /** The circle's color: the state colors (the *-bg fill and the -400 glyph), or brand — the light yellow wash with the yellow-as-text glyph. */
    iconTone?: AureaDialogIconTone;
    /** Where the dialog sits. auto, the default: at the BOTTOM on a phone (below 640, where the thumb reaches) and in the middle from 640 up. On native the default is center. */
    placement?: AureaDialogPlacement;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Modal surface that interrupts for a focused task. */
export declare function Dialog({ open, title, children, footer, onClose, scroll, origin, size, dismissible, icon, iconTone, placement, style, testID, }: DialogProps): React.JSX.Element;
export interface ConfirmDialogProps {
    /** REQUIRED. You own the state, as in Dialog and Drawer. */
    open: boolean;
    /** REQUIRED. The question, in the words of the thing at stake — "Delete this article?", not "Are you sure?". */
    title: React.ReactNode;
    /** REQUIRED, and it is a prop rather than children because it is the node behind aria-describedby: only what goes through it gets announced. Say what is lost and whether it comes back. */
    description: React.ReactNode;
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
    icon?: AureaIcon;
    /** The circle's color. Left out, it follows destructive. */
    iconTone?: AureaDialogIconTone;
    /** Where it sits; auto is at the bottom on a phone and in the middle from 640 up. On native the default is center. */
    placement?: AureaDialogPlacement;
    testID?: string;
}
/** Alert dialog for a decision that cannot be taken back. */
export declare function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel, icon, iconTone, placement, testID, }: ConfirmDialogProps): React.JSX.Element;
export type AureaDrawerSide = "left" | "right" | "top" | "bottom";
export interface DrawerProps {
    /** Controlled, same contract as Dialog. */
    open: boolean;
    /** The <h2> in the header, and the accessible name. */
    title: React.ReactNode;
    /** The panel body. */
    children?: React.ReactNode;
    /** Escape, backdrop and close button all route here. */
    onClose: () => void;
    /** The edge it slides from — all four; bottom is the panel that rises on a phone. left/right are PHYSICAL sides. The side ones are 320 wide on a phone and 384 from 640 up (never more than 85% of the screen), with the 22 corner on the inner side; top and bottom take the full width and up to 85% of the height, with the 32 sheet corner and the 36 × 4 handle. A swipe toward its edge closes it. The default is bottom. On native the default stays right; top and bottom have the same grabber as the web, and BottomSheet stays. */
    side?: AureaDrawerSide;
    /** The actions row, at the end, with 8 between the buttons. Left out, there is no footer. */
    footer?: React.ReactNode;
    /** The heights the top or bottom drawer stops at: a fraction of the screen from 0 to 1, pixels above 1, or a CSS length such as "20rem". Dragging and releasing picks the height by distance and by the speed of the hand; below the smallest, it closes. Dragging past the tallest resists. Ignored on the left and right drawers. On native, fractions or points (no CSS length). */
    snapPoints?: number[];
    /** The height it opens at. Without it, the first of snapPoints. */
    defaultSnapPoint?: number;
    /** The body scrolls, with the title and the footer held in place. Turn it off when the content already scrolls on its own: the body stops scrolling and hands the remaining height to the content. The same prop as the native package. */
    scroll?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Panel that slides in from a screen edge. */
export declare function Drawer({ open, title, children, onClose, side, footer, snapPoints, defaultSnapPoint, scroll, style, testID, }: DrawerProps): React.JSX.Element;
export interface BottomSheetProps {
    /** Whether the sheet is open. */
    open: boolean;
    /** The sheet's title, which names it for the screen reader. */
    title?: React.ReactNode;
    /** The content. */
    children?: React.ReactNode;
    /** Called when the person closes it: the drag down, the backdrop, Back. */
    onClose: () => void;
    /** Shows the small bar at the top that says it can be dragged. */
    grabber?: boolean;
    /** Lets the person drag it down to close. */
    draggable?: boolean;
    /** The heights the sheet stops at: up to 1 a fraction of the screen, above 1 points. The sheet takes the tallest; dragging and releasing picks the nearest height to where the hand is heading (position plus speed); below the smallest, it closes. Dragging up takes the sheet until it is at the tallest, then the content scrolls. Left out, the sheet is as tall as its content, as before. The same prop as the web Drawer. */
    snapPoints?: number[];
    /** The height it opens at. */
    defaultSnapPoint?: number;
    /** Makes the content scroll inside the sheet. */
    scroll?: boolean;
    /** Extra style on the panel. */
    style?: StyleProp<ViewStyle>;
    /** The id for tests. */
    testID?: string;
}
/** The panel that rises from the bottom of the phone, with the grabber, the drag to close and a 32 corner. Native only; on the web, Drawer side="bottom". */
export declare function BottomSheet({ open, title, children, onClose, grabber, draggable, snapPoints, defaultSnapPoint, scroll, style, testID, }: BottomSheetProps): React.JSX.Element;
