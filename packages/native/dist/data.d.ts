import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import type { AureaBadgeCategory, AureaBadgeTone } from "./display.js";
import type { AureaIcon } from "./icon.js";
type Virtualizavel = {
    virtualized?: boolean;
};
export type AureaTimelineItem = {
    title: React.ReactNode;
    description?: React.ReactNode;
    time?: React.ReactNode;
    icon?: AureaIcon;
    tone?: Exclude<AureaBadgeTone, AureaBadgeCategory>;
    trailing?: React.ReactNode;
    between?: React.ReactNode;
};
export type AureaTimelineVariant = "default" | "ring" | "latest" | "time" | "contrast";
export interface TimelineProps extends Virtualizavel {
    /** The events, rendered as an <ol> because the order IS the information. `time` is a node, so an absolute date and a relative one are equally welcome. `icon` puts a glyph in a 40px round frame in place of the dot (a node on the web, such as <Icon name="check" />; an icon name or drawing on React Native); `tone` colors that frame with the Badge words (neutral, primary, info, success, warning, danger); `trailing` goes to the right of the title; `between` is written beside the line, up to the next item, and never after the last one. One item with an icon gives every item a 40px marker column. Web and React Native. `brand` is the name of the yellow, as in `Button`; `primary` still works, as an alias. */
    items: readonly AureaTimelineItem[];
    /** The style, all on the fixed rail that runs under the dots and stops at the last one: default (the solid yellow dot), ring (a hollow dot with a yellow ring), latest (muted dots, only the last one yellow with a halo), time (the time in a column on the left, right-aligned; the rail moves with the dot) or contrast (dots in the text color). Written as data-timeline-style. Web and React Native; on React Native an item with an icon keeps its frame in every style. */
    variant?: AureaTimelineVariant;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Chronological sequence of events. */
export declare function Timeline({ items, variant, virtualized, style, testID }: TimelineProps): React.JSX.Element;
export type AureaDataListItem = {
    term: React.ReactNode;
    value: React.ReactNode;
};
export interface DataListProps {
    /** Term and value pairs, rendered as a real <dl>. The pairing is in the markup, so it survives with the stylesheet off and reads correctly to a screen reader. */
    items: readonly AureaDataListItem[];
    /** auto puts the term beside the value and stacks them below 40em (as always); stacked always puts the term above the value; inline always keeps them side by side. The same names as the native DataList. */
    layout?: "auto" | "stacked" | "inline";
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Key/value or item list for structured data. */
export declare function DataList({ items, layout, style, testID }: DataListProps): React.JSX.Element;
export interface AureaColumn<T> {
    key: string;
    header: React.ReactNode;
    cell?: (linha: T) => React.ReactNode;
    primary?: boolean;
}
export interface TableProps<T> extends Virtualizavel {
    /** Rendered as a real <caption>, and when it is a string it also becomes the accessible name of the scroll region around the table. Without it the region falls back to "Table". */
    caption?: React.ReactNode;
    columns: readonly AureaColumn<T>[];
    rows: readonly T[];
    keyExtractor?: (linha: T, n: number) => string;
    onRowPress?: (linha: T) => void;
    empty?: React.ReactNode;
    /** A light line between the body rows, none after the last — the frame stays. The line is the text color at 10%, the same light line as the outline card, and no measurement changes: the cell's bottom border already exists and only gains a color. A named exception to the no-line rule, drawn only when the app asks for it. No effect with variant="rows", and the Ember brand stays without it. */
    dividers?: boolean;
    /** rows drops the frame: each row is a 54 capsule, 4 apart; --fill-1 on hover; a row with data-selected (the one the app marked) the yellow at 14%. The head in uppercase code font, muted, without fill or column dividers. It fits the width. On React Native, where each row is a card, rows drops the card fill and keeps the rows 4 apart; a pressable row darkens to the text at 6% while pressed. */
    variant?: AureaTableVariant;
    /** Gives every other body row a fill — the 1st, the 3rd and so on — so the eye can follow a row across a wide table. Works with both variants; in rows, the striped rows take the 16 corner. It is a fill, not a line. On React Native the striped cards are the text at 6% over the card; with rows, the text at 6% with the 16 corner. */
    striped?: boolean;
    /** The highlighted column, counted from 0 in reading order: its cells get the yellow at 10% over the cell fill (group bands are left out). When it changes, the highlight glides from the old column to the new one on the firm spring. Color only: also say in text which one is chosen (a Badge in the header), because color alone does not reach someone who cannot see it (WCAG 1.4.1). On native the column is counted in the order of columns, and its cell is highlighted in every card, without the glide. */
    highlightColumn?: number;
    /** The 'differences only' view — hides the rows the page marked as identical with <tr data-same>. The table does not compare cells itself; the page knows which rows are equal and owns the switch. On native, the app marks the row object with same: true. */
    differencesOnly?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export type AureaTableVariant = "default" | "rows";
/** Presents rows and columns of data — also a comparison table: groups of rows, the row's name pinned while scrolling sideways, the header pinned while scrolling down, the best value marked and a 'differences only' switch. Every cell has tabular figures, so price and year columns line up. */
export declare function Table<T>({ caption, columns, rows, keyExtractor, onRowPress, empty, dividers, variant, striped, virtualized, highlightColumn, differencesOnly, style, testID, }: TableProps<T>): React.JSX.Element;
export {};
