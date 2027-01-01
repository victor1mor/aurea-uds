import * as React from "react";
import { type LayoutChangeEvent } from "react-native";
import { type AureaIcon } from "./icon.js";
export type AureaOverlaySide = "top" | "right" | "bottom" | "left";
type Retangulo = {
    x: number;
    y: number;
    width: number;
    height: number;
};
type Tamanho = {
    width: number;
    height: number;
};
interface Camada {
    aberto: boolean;
    ancora: Retangulo | null;
    tamanho: Tamanho | null;
    fechar: () => void;
    aoMedirPainel: (e: LayoutChangeEvent) => void;
    gatilho: React.ReactElement;
}
export declare function useCamada(trigger: React.ReactElement, aoFecharTambem?: () => void): Camada;
interface CamadaProps {
    c: Camada;
    side: AureaOverlaySide;
    seta?: boolean;
    menu?: boolean;
    label?: string;
    testID?: string;
    children?: React.ReactNode;
    align?: "start" | "center" | "end";
}
export declare function CamadaPresa({ c, side, seta, menu, label, testID, children, align }: CamadaProps): React.JSX.Element;
export interface PopoverProps {
    /** One element, and it becomes the trigger — the engine merges the ref and the ARIA into it instead of wrapping it, so your button stays your button. */
    trigger: React.ReactElement;
    /** Optional heading inside the panel, rendered as a <strong>. */
    title?: React.ReactNode;
    /** The content. This is the overlay that may hold focus and interactive elements; a Tooltip may not. */
    children: React.ReactNode;
    /** Preferred side. It flips on its own when there is no room, so this is a preference, not a promise. */
    side?: AureaOverlaySide;
    /** The arrow, off by default. A fine point, 12 × 6 (two straight sides), with the surface fill and the border line. */
    arrow?: boolean;
    testID?: string;
}
/** Anchored floating surface with content or interaction. */
export declare function Popover({ trigger, title, children, side, arrow, testID }: PopoverProps): React.JSX.Element;
interface MenuItemBase {
    label: React.ReactNode;
    disabled?: boolean;
    leadingIcon?: AureaIcon;
    description?: React.ReactNode;
    trailingIcon?: AureaIcon;
}
export interface MenuActionDef extends MenuItemBase {
    kind?: "item";
    onPress?: () => void;
    onClick?: () => void;
    destructive?: boolean;
}
export interface MenuLinkDef {
    kind: "link";
    label: React.ReactNode;
    leadingIcon?: AureaIcon;
    href: string;
    description?: React.ReactNode;
    trailingIcon?: AureaIcon;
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
    label?: React.ReactNode;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    items: Array<{
        value: string;
        label: React.ReactNode;
        disabled?: boolean;
        leadingIcon?: AureaIcon;
    }>;
}
export interface MenuSubmenuDef extends MenuItemBase {
    kind: "submenu";
    items: MenuEntry[];
}
export interface MenuGroupDef {
    kind: "group";
    label?: React.ReactNode;
    items: MenuEntry[];
}
export type MenuEntry = MenuActionDef | MenuLinkDef | MenuCheckboxDef | MenuRadioGroupDef | MenuSubmenuDef | MenuGroupDef | "separator";
export interface DropdownMenuProps {
    /** The element that opens the menu. Usually a Button or an IconButton. */
    trigger: React.ReactElement;
    /** The menu, as data: {label, onPress?, onClick?, disabled?, leadingIcon?, description?, trailingIcon?, destructive?}. The literal string "separator" draws a rule — a separator is not an item, so it never takes focus. description is a line under the label, in the small muted text; trailingIcon sits at the end of the item (for example, arrow-square-out on a link that opens another site). On native, a link item opens only https:, mailto: and tel: addresses; any other scheme is ignored. destructive marks an item that deletes or destroys something: the label and its icons turn the red of an error message, and the highlighted item takes the soft danger background, as on native. Picking an option of a radiogroup closes the menu (a single choice is done); a checkbox item keeps it open. */
    items: MenuEntry[];
    /** Preferred side; it flips when there is no room. */
    side?: AureaOverlaySide;
    /** How the menu lines up with the trigger along that side. end puts the menu's edge on the trigger's edge, as on a split button. On native the default is center too; the bottom sheet of mobileSheet ignores it. */
    align?: "start" | "center" | "end";
    /** Accessible name of the menu itself. Worth setting when a page has more than one — otherwise a screen reader lists several menus with nothing to tell them apart. */
    label?: string;
    /** On a phone, the bottom sheet: on a narrow screen (below 48em, the md breakpoint), the menu rises from the bottom edge at the full width of the screen, with the sheet corner on top and a scrim behind; the handle follows a downward drag, and pulling past a third of its height, or a quick flick, closes it. The menu itself is the same (arrows, Esc, the gliding highlight). On a wide screen, the menu anchored to the trigger, as always. With reduced motion, it does not drag. On native the same, with label as the sheet title. */
    mobileSheet?: boolean;
    testID?: string;
}
/** Menu of actions triggered by a control. */
export declare function DropdownMenu({ trigger, items, side, align, label, mobileSheet, testID, }: DropdownMenuProps): React.JSX.Element;
export {};
