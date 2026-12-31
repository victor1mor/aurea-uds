import * as React from "react";
import { type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { Skeleton, type AureaSkeletonAnimation } from "./feedback.js";
export type AureaAccordionVariant = "default" | "surface";
export type AureaAccordionIndicator = "chevron" | "plus";
export type AureaAccordionSize = "md" | "lg";
export type AureaAccordionOrientation = "vertical" | "horizontal";
export interface AureaAccordionItem {
    id: string;
    title: React.ReactNode;
    content: React.ReactNode;
    disabled?: boolean;
}
export interface AccordionProps {
    /** The sections. Built on native <details>/<summary>, so opening, closing, keyboard and find-in-page come from the browser and the component ships no JavaScript at all. Several can be open at once: exclusivity would need the `name` attribute, and hiding what someone just opened is rarely what they wanted. */
    items: AureaAccordionItem[];
    /** surface puts the items in a card, with the line at 94% and the neutral hover. */
    variant?: AureaAccordionVariant;
    /** Lets several items stay open. Without it, opening one closes the other. */
    multiple?: boolean;
    /** The ids of the items that start open. Without it, the vertical accordion starts all closed; the horizontal one opens its first enabled item, so there is always one in view. */
    defaultValue?: string[];
    /** The open items, owned by you (the id of each). With it, a click does not open or close by itself: it calls onValueChange with the new list, and the accordion follows value. The same prop as the native package. */
    value?: string[];
    /** Called with the new list of open ids on every click — with or without value. */
    onValueChange?: (value: string[]) => void;
    /** How opening is drawn: the arrow at the end, or a plus in a circle that turns 45° into a yellow × when the item opens (the FAQ of this site). The same prop on native. */
    indicator?: AureaAccordionIndicator;
    /** lg is the 60-tall row with body-size (16) text, 22 from the edge, for questions that stand alone. The same prop on native, where the title is already 16 and lg makes it semibold. */
    size?: AureaAccordionSize;
    /** horizontal is the accordion on its side: the items stand side by side, 12 apart, each a card (radius 22); a closed one is 104 wide and the open one takes the rest of the row. One open at a time, and the open one does not close on click. The height is the parent's. Under a 47.5rem container it becomes the upright accordion. The same prop on native: give it a height, and narrower than the md breakpoint (768) it becomes a stack of cards. */
    orientation?: AureaAccordionOrientation;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Stack of expandable/collapsible sections. */
export declare function Accordion({ items, variant, multiple, defaultValue, value, onValueChange, indicator, size, orientation, style, testID, }: AccordionProps): React.JSX.Element;
export type AureaScrollShadowOrientation = "horizontal" | "vertical";
export type AureaScrollShadowVisibility = "auto" | "top" | "bottom" | "left" | "right" | "both" | "none";
export type AureaScrollShadowVariant = "surface" | "plain";
export interface ScrollShadowProps {
    /** What scrolls. */
    children: React.ReactElement;
    /** The scroll direction. */
    orientation?: AureaScrollShadowOrientation;
    /** Which edge shows the fade: auto follows the scroll; the others fix it. */
    visibility?: AureaScrollShadowVisibility;
    /** `true` takes the edge shadows away. The same name as the other pieces. */
    disabled?: boolean;
    /** @deprecated use `disabled` (the opposite of this one). Still works, as an alias; with both, `disabled` wins. */
    isEnabled?: boolean;
    /** surface is the card surface with the 22 corner; plain has no box, for inside a card. */
    variant?: AureaScrollShadowVariant;
    /** Extra style. */
    style?: StyleProp<ViewStyle>;
    /** The id for tests. */
    testID?: string;
}
/** A scrolling list on an Aurea surface that fades the edge where there is more to scroll. Native only. */
export declare function ScrollShadow({ children, orientation, visibility, disabled, isEnabled: isEnabledAntigo, variant, style, testID, }: ScrollShadowProps): React.JSX.Element | null;
export interface SkeletonGroupProps {
    /** The skeletons and what they stand for. */
    children?: React.ReactNode;
    /** Shows the skeletons instead of the content. */
    loading?: boolean;
    /** @deprecated use `loading`. Still works, as an alias; with both, `loading` wins. */
    isLoading?: boolean;
    /** Hides the whole group when loading ends, for a group made only of skeletons. */
    isSkeletonOnly?: boolean;
    /** pulse breathes; none stays still. With reduced motion, it stays still. */
    animation?: AureaSkeletonAnimation;
    /** Extra style. */
    style?: StyleProp<ViewStyle>;
    /** The id for tests. */
    testID?: string;
}
declare function SkeletonGroupRaiz({ children, loading, isLoading: isLoadingAntigo, isSkeletonOnly, animation, style, testID, }: SkeletonGroupProps): React.JSX.Element | null;
/** One switch for many skeletons: they pulse together, and the content shows when loading ends. Native only. */
export declare const SkeletonGroup: typeof SkeletonGroupRaiz & {
    Item: typeof Skeleton;
};
export interface PressableFeedbackProps extends Omit<PressableProps, "children" | "style" | "disabled"> {
    /** What is touched. */
    children?: React.ReactNode;
    /** Turns the touch off. */
    disabled?: boolean;
    /** @deprecated use `disabled`. Still works, as an alias; with both, `disabled` wins. */
    isDisabled?: boolean;
    /** The feedback's timing. */
    animation?: boolean | "disable-all";
    /** How much it shrinks under the finger. */
    scale?: number;
    /** Extra style. */
    style?: StyleProp<ViewStyle>;
}
declare function PressableFeedbackRaiz({ children, disabled, isDisabled: isDisabledAntigo, animation, scale, style, onLayout, onPressIn, onPressOut, accessibilityRole, accessibilityState, ...resto }: PressableFeedbackProps): React.JSX.Element;
export interface PressableFeedbackScaleProps {
    children?: React.ReactNode;
    scale?: number;
    animation?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
declare function EscalaDoToque({ children, scale, animation, style, testID }: PressableFeedbackScaleProps): React.JSX.Element;
export interface PressableFeedbackHighlightProps {
    color?: string;
    opacity?: number;
    animation?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
declare function RealceDoToque({ color, opacity, animation, style, testID }: PressableFeedbackHighlightProps): React.JSX.Element | null;
export interface PressableFeedbackRippleProps {
    color?: string;
    opacity?: number;
    animation?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
declare function OndaDoToque({ color, opacity, animation, style, testID }: PressableFeedbackRippleProps): React.JSX.Element | null;
/** A touch target that answers the finger: the piece shrinks a little, and the parts Highlight, Ripple and Scale combine. Native only. */
export declare const PressableFeedback: typeof PressableFeedbackRaiz & {
    Scale: typeof EscalaDoToque;
    Highlight: typeof RealceDoToque;
    Ripple: typeof OndaDoToque;
};
export {};
