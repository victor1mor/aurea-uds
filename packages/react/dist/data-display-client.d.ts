import React, { type HTMLAttributes, type RefAttributes, type ReactNode } from "react";
export interface TableProps extends HTMLAttributes<HTMLTableElement>, RefAttributes<HTMLTableElement> {
    /** Rendered as a real <caption>, and when it is a string it also becomes the accessible name of the scroll region around the table. Without it the region falls back to "Table". */
    caption?: ReactNode;
    /** The header stays at the top of the table's box while the body scrolls inside it — the same name and mechanism as DataGrid. The box gets a ceiling, `--table-max-h` (60vh by default), set in CSS: a box with no ceiling never scrolls inside itself. It pins to the box, not to the page: the box also scrolls sideways, and a sticky element only sticks to its nearest scroll container. Web only: on native each row is a card. */
    stickyHeader?: boolean;
    /** The first column — the name of each row — stays put while the table scrolls sideways, on an opaque background so the rest slides under it, with a hairline at its end. With stickyHeader too, the corner stays above both. Web only: on native each row is a card. */
    stickyFirstColumn?: boolean;
    /** Kept for compatibility: the table already fits its box by default, and scrolls sideways only when its content does not fit. For a comparison on a narrow phone, choose which two items to show (a Select above the table). Web only: on native each row is a card. */
    fit?: boolean;
    /** rows drops the frame: each row is a 54 capsule, 4 apart; --fill-1 on hover; a row with data-selected (the one the app marked) the yellow at 14%. The head in uppercase code font, muted, without fill or column dividers. It fits the width. On React Native, where each row is a card, rows drops the card fill and keeps the rows 4 apart; a pressable row darkens to the text at 6% while pressed. */
    variant?: "default" | "rows";
    /** The 'differences only' view — hides the rows the page marked as identical with <tr data-same>. The table does not compare cells itself; the page knows which rows are equal and owns the switch. On native, the app marks the row object with same: true. */
    differencesOnly?: boolean;
    /** Gives every other body row a fill — the 1st, the 3rd and so on — so the eye can follow a row across a wide table. Works with both variants; in rows, the striped rows take the 16 corner. It is a fill, not a line. On React Native the striped cards are the text at 6% over the card; with rows, the text at 6% with the 16 corner. */
    striped?: boolean;
    /** A light line between the body rows, none after the last — the frame stays. The line is the text color at 10%, the same light line as the outline card, and no measurement changes: the cell's bottom border already exists and only gains a color. A named exception to the no-line rule, drawn only when the app asks for it. No effect with variant="rows", and the Ember brand stays without it. */
    dividers?: boolean;
    /** The highlighted column, counted from 0 in reading order: its cells get the yellow at 10% over the cell fill (group bands are left out). When it changes, the highlight glides from the old column to the new one on the firm spring. Color only: also say in text which one is chosen (a Badge in the header), because color alone does not reach someone who cannot see it (WCAG 1.4.1). On native the column is counted in the order of columns, and its cell is highlighted in every card, without the glide. */
    highlightColumn?: number;
}
/** Presents rows and columns of data — also a comparison table: groups of rows, the row's name pinned while scrolling sideways, the header pinned while scrolling down, the best value marked and a 'differences only' switch. Every cell has tabular figures, so price and year columns line up. */
export declare function Table({ caption, stickyHeader, stickyFirstColumn, fit, differencesOnly, striped, dividers, highlightColumn, variant, children, className, ...props }: TableProps): React.JSX.Element;
export interface SortableItem {
    id: string;
    label: ReactNode;
}
export interface SortableListProps extends Omit<HTMLAttributes<HTMLUListElement>, "onReorder">, RefAttributes<HTMLUListElement> {
    /** The rows, in the order they are shown. Data and not children, the same idiom as Timeline, Stepper and Sidebar. */
    items: SortableItem[];
    /** Called with the two indexes. The list is controlled and keeps no order of its own — the keyboard path and the pointer path call this same callback, so there are never two sources of truth about the order. */
    onReorder: (from: number, to: number) => void;
    /** Accessible name of the list. */
    label?: string;
}
/** Reorder by dragging — and by keyboard, which is the reason it may exist at all. */
export declare function SortableList({ items, onReorder, label, className, ...props }: SortableListProps): React.JSX.Element;
