import React, { type ReactNode } from "react";
export type AccordionVariant = "default" | "surface";
export interface AccordionItem {
    id: string;
    title: ReactNode;
    content: ReactNode;
    disabled?: boolean;
}
/** Stack of expandable/collapsible sections. */
export declare function Accordion({ items, variant, multiple, defaultValue, value, onValueChange, indicator, size, orientation, className }: {
    /** The sections. Built on native <details>/<summary>, so opening, closing, keyboard and find-in-page come from the browser and the component ships no JavaScript at all. Several can be open at once: exclusivity would need the `name` attribute, and hiding what someone just opened is rarely what they wanted. */
    items: AccordionItem[];
    /** surface puts the items in a card, with the line at 94% and the neutral hover. */
    variant?: AccordionVariant;
    /** horizontal is the accordion on its side: the items stand side by side, 12 apart, each a card (radius 22); a closed one is 104 wide and the open one takes the rest of the row. One open at a time, and the open one does not close on click. The height is the parent's. Under a 47.5rem container it becomes the upright accordion. The same prop on native: give it a height, and narrower than the md breakpoint (768) it becomes a stack of cards. */
    orientation?: "vertical" | "horizontal";
    /** How opening is drawn: the arrow at the end, or a plus in a circle that turns 45° into a yellow × when the item opens (the FAQ of this site). The same prop on native. */
    indicator?: "chevron" | "plus";
    /** lg is the 60-tall row with body-size (16) text, 22 from the edge, for questions that stand alone. The same prop on native, where the title is already 16 and lg makes it semibold. */
    size?: "md" | "lg";
    /** Lets several items stay open. Without it, opening one closes the other. */
    multiple?: boolean;
    /** The ids of the items that start open. Without it, the vertical accordion starts all closed; the horizontal one opens its first enabled item, so there is always one in view. */
    defaultValue?: string[];
    /** The open items, owned by you (the id of each). With it, a click does not open or close by itself: it calls onValueChange with the new list, and the accordion follows value. The same prop as the native package. */
    value?: string[];
    /** Called with the new list of open ids on every click — with or without value. */
    onValueChange?: (value: string[]) => void;
    /** Merged onto the outermost element, after the Aurea skin. */
    className?: string;
}): React.JSX.Element;
/** One section that opens and closes, with the open state owned by the app. */
export declare function Collapsible({ trigger, children, open, defaultOpen, onOpenChange, disabled, className }: {
    /** What you click to open and close. It becomes the button, and the chevron is added in front of it. */
    trigger: ReactNode;
    /** The panel's content. It stays in the DOM when closed, so in-page search still finds it. */
    children: ReactNode;
    /** Controlled open state. */
    open?: boolean;
    /** Starts open without controlling it. Do not switch this after mount on an uncontrolled Collapsible — the engine warns about it in as many words. */
    defaultOpen?: boolean;
    /** Fires with the new state, from the trigger or from the keyboard. */
    onOpenChange?: (open: boolean) => void;
    /** The trigger stays focusable and inert, so keyboard users still find out the section exists. */
    disabled?: boolean;
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. */
    className?: string;
}): React.JSX.Element;
