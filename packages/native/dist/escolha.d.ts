import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import { type AureaIcon, type AureaIconRegistry } from "./icon.js";
import { type ColorChannel, type ColorSpace } from "./cor.js";
export type AureaSliderOrientation = "horizontal" | "vertical";
export interface SliderColorProps {
    label: React.ReactNode;
    labelHidden?: boolean;
    channel: ColorChannel;
    colorSpace?: ColorSpace;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    onValueCommitted?: (value: string) => void;
    orientation?: AureaSliderOrientation;
    disabled?: boolean;
    showValue?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export interface SliderProps<V extends number | readonly number[] = number | readonly number[]> {
    /** REQUIRED. Names the thumbs. labelHidden keeps it for screen readers only. */
    label: React.ReactNode;
    /** Hides the label from the screen, keeps it as the accessible name. */
    labelHidden?: boolean;
    /** A number, or a list of two for a range (two thumbs). With channel, the color (hex or rgb()/hsl()/hsb()). */
    value?: V;
    /** A number, or a list of two for a range (two thumbs). With channel, the color (hex or rgb()/hsl()/hsb()). */
    defaultValue?: V;
    /** Called on every step with the number (or the list). */
    onValueChange?: (value: V) => void;
    /** Called when the thumb is released — the moment to save. After a quick release (a flick, not an adjustment) the thumb carries on a little with the smooth spring to the nearest step, and this is called once, at the end, with that value. */
    onValueCommitted?: (value: V) => void;
    /** The scale. */
    min?: number;
    /** The scale. */
    max?: number;
    /** The scale. */
    step?: number;
    /** Vertical stacks value, track and label; its height is --range-vertical-size. */
    orientation?: AureaSliderOrientation;
    /** Disables the slider. */
    disabled?: boolean;
    /** How the value is written (currency, percent…), by the platform's Intl. */
    format?: Intl.NumberFormatOptions;
    /** How the value is written (currency, percent…), by the platform's Intl. */
    locale?: string;
    /** Shows the value next to the label. The digits roll when the value changes at once (a key, a click); while dragging they follow the finger. A value bubble also rises over the thumb while it is dragged or has keyboard focus (not on the elastic slider, which has its own tag). At either end, the key that would push past makes the thumb strain and spring back, and a click on the track carries the thumb there with the firm spring. */
    showValue?: boolean;
    /** With two values, each thumb's name, in order ("Minimum", "Maximum"). */
    thumbLabels?: readonly string[];
    /** The color track, a variation of this Slider: hue, saturation, brightness, lightness, red, green, blue or alpha. The value becomes the COLOR (hex), so several tracks share one color; the track is painted with the channel, the thumb shows the color, alpha has the checkerboard, and the screen reader hears the channel and the color's name. On native the track is drawn with react-native-svg and has no value bubble, as on the web. */
    channel?: undefined;
    /** The elastic slider: pulling past either end stretches the track like rubber, and it springs back with the release speed; the thumb swells under the finger; a value tag rises over the thumb and sways with the speed. One value, horizontal. With reduced motion, nothing stretches or sways. */
    elastic?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Drawn slider: label and value on top, a 20 track with the fill, a capsule thumb. One value or a range of two, horizontal or vertical, number formatted by Intl. */
export declare function Slider<V extends number | readonly number[]>(props: SliderProps<V> | SliderColorProps): React.JSX.Element;
export interface OTPFieldProps {
    /** REQUIRED. How many characters the code has. Without it the field cannot know when it is complete. */
    length: number;
    /** Controlled or uncontrolled. The whole code as one string, not one value per box. */
    value?: string;
    /** Controlled or uncontrolled. The whole code as one string, not one value per box. */
    defaultValue?: string;
    /** Fires on every character, including when a full code is pasted at once. The typed character rises into its box; a pasted code rises in a wave, left to right. With mask, nothing rises. With reduced motion, nothing moves. When focus moves from one box to another, the focus ring glides from the old box to the new one with a spring. */
    onValueChange?: (value: string) => void;
    /** Hides the characters, the way a password does. */
    mask?: boolean;
    /** The dash between groups: one every groupSize boxes (3 for a 6-digit code). Drawing only — the screen reader goes box by box. */
    groupSize?: number;
    /** secondary gives the boxes the neutral background of the secondary Input, for a field inside a card. */
    variant?: "primary" | "secondary";
    /** Standard form states, forwarded to every box. required is web only: on a phone nothing sends a form. */
    disabled?: boolean;
    /** Accessible name of the group — what the code is for. */
    label?: string;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** One box per character, for a verification code the user types or pastes. */
export declare function OTPField({ length, value, defaultValue, onValueChange, mask, disabled, label, groupSize, variant, style, testID }: OTPFieldProps): React.JSX.Element;
export type AureaTagGroupSelectionMode = "none" | "single" | "multiple";
export type AureaTagSize = "sm" | "md" | "lg";
export type AureaTagVariant = "default" | "surface";
export interface AureaTagItem {
    id: string;
    label: React.ReactNode;
    textValue?: string;
    icon?: AureaIcon;
    disabled?: boolean;
}
export interface TagGroupProps {
    /** REQUIRED. The group's name. labelHidden keeps it for screen readers only. */
    label: React.ReactNode;
    /** Hides the label from the screen, not from screen readers. */
    labelHidden?: boolean;
    /** Help under the tags, in aria-describedby. */
    description?: React.ReactNode;
    /** The error under the tags, in aria-describedby. */
    error?: React.ReactNode;
    /** @deprecated use `error`. Still works, as an alias; with both, `error` wins. */
    errorMessage?: React.ReactNode;
    /** REQUIRED. {id, label, textValue?, icon?, disabled?}. */
    items: readonly AureaTagItem[];
    /** none: a list. single/multiple: each tag toggles (aria-pressed); the selected one is in the light yellow wash. */
    selectionMode?: AureaTagGroupSelectionMode;
    /** The selected ids, controlled or not. A selected tag shows a check that draws in from left to right while the tag's width springs, and its neighbours glide along. */
    selectedKeys?: readonly string[];
    /** The selected ids, controlled or not. A selected tag shows a check that draws in from left to right while the tag's width springs, and its neighbours glide along. */
    defaultSelectedKeys?: readonly string[];
    /** Called with the new list. */
    onSelectionChange?: (keys: string[]) => void;
    /** With it each tag gets the X, and Delete/Backspace remove the active one; the focus goes to the neighbour. The removed tag shrinks away where it was and the others glide to their new places; a new tag arrives from a blur. */
    onRemove?: (ids: string[]) => void;
    /** 20, 24, 32 high. */
    size?: AureaTagSize;
    /** The neutral fill, or the card fill (for a tag on a gray surface). */
    variant?: AureaTagVariant;
    icons?: AureaIconRegistry;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** A wrapping row of tags with a label: none, one or several can be selected, and each can be removed. */
export declare function TagGroup({ label, labelHidden, description, error, errorMessage: errorMessageAntigo, items, selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove, size, variant, icons, style, testID, }: TagGroupProps): React.JSX.Element;
