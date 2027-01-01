import * as React from "react";
import { type ViewProps } from "react-native";
export type AureaStackAlign = "start" | "center" | "end" | "stretch";
export interface StackProps extends ViewProps {
    /** Vertical flow: a column with --space-4 between items. gap changes the space, by name or by a step of the spacing scale. */
    children?: React.ReactNode;
    /** The cross axis. The default stretches children to the column width, as always; `start` keeps each child at its own width. */
    align?: AureaStackAlign;
    /** tight is --space-2, normal is --space-4, loose is --space-6. It also takes any step of the spacing scale, from "05" (--space-05, 2) to "24" (--space-24, 96): the name of the step is the name of the token, so no new measure enters. */
    gap?: Gap;
    /** The main axis: where the column puts the height left over — at the top (start), in the middle, at the bottom, or between the items. It only shows when the stack is taller than its content. The same names as Cluster's justify. */
    justify?: AureaStackJustify;
}
type Gap = "tight" | "normal" | "loose" | "05" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "10" | "12" | "16" | "20" | "24";
export type AureaStackJustify = "start" | "center" | "end" | "between";
/** Vertical spacing/layout primitive. */
export declare function Stack({ align, justify, gap, style, ...rest }: StackProps): React.JSX.Element;
export type AureaClusterAlign = "start" | "center" | "end" | "baseline";
export type AureaClusterJustify = "start" | "center" | "end" | "between";
export interface ClusterProps extends Omit<StackProps, "align" | "justify"> {
    /** The cross axis (vertical). Same names as the native Cluster. */
    align?: AureaClusterAlign;
    /** The main axis. `between` spreads the free space: a name on the left, a button on the right. */
    justify?: AureaClusterJustify;
    /** The row wraps by default. `false` keeps everything on one line. */
    wrap?: boolean;
}
/** Horizontal wrapping/layout primitive. */
export declare function Cluster({ align, justify, wrap, gap, style, ...rest }: ClusterProps): React.JSX.Element;
export type AureaGridMin = "xs" | "sm" | "md" | "lg";
export interface GridProps extends ViewProps {
    /** The narrowest a column may be: by name, as a CSS length, or as a number of pixels. It is the native package's name for min, which keeps working; with both, this one wins. */
    minColumnWidth?: number | AureaGridMin;
    /** A fixed number of equal columns. With it, `min` stops applying. With 12, Grid.Item's `span` gives the 7-of-12 layout of a website page. */
    columns?: number;
    /** tight is --space-2, normal is --space-4, loose is --space-6. It also takes any step of the spacing scale, from "05" (--space-05, 2) to "24" (--space-24, 96): the name of the step is the name of the token, so no new measure enters. */
    gap?: Gap;
    /** Responsive columns with no breakpoints: each one is at least --grid-min wide (15rem by default) and they fill the row, with --space-4 between them. */
    children?: React.ReactNode;
}
/** Two-dimensional layout primitive. */
export declare function Grid({ minColumnWidth: pedido, columns, gap, style, children, onLayout, ...rest }: GridProps): React.JSX.Element;
export interface SeparatorProps extends ViewProps {
    /** Horizontal is a full-width hairline; vertical is a 1px column that stretches to the tallest sibling, with a floor so it cannot measure zero inside a flex row. BEHAVIOURAL and not visual: the resolved value goes to the engine, which publishes data-orientation and, in the vertical case, aria-orientation — the horizontal one is role="separator"'s implicit default and announcing it would be noise. This is why the component is client-side: an attribute cannot come from a CSS class. */
    orientation?: "horizontal" | "vertical";
    /** A text in the middle of the line ("or continue with"). The two halves stretch and stay silent; the screen reader reads only the text. With a label the line is always horizontal. The same prop as the native package. */
    label?: React.ReactNode;
    /** The space on both sides of the line, in the same three steps as the layout primitives' gap. On a vertical separator the space goes to the sides. */
    spacing?: "none" | "tight" | "normal" | "loose";
}
/** A rule between things. Horizontal or vertical, one hairline in the border color — the thing a sidebar uses between sections and a toolbar uses between groups. */
export declare function Separator({ orientation, label, spacing, style, ...rest }: SeparatorProps): React.JSX.Element;
export type AureaCardVariant = "base" | "raised" | "interactive" | "inset" | "outline" | "selected" | "danger" | "brand" | "contrast";
export type AureaCardAccent = "brand" | "success" | "info" | "warning" | "danger";
interface CardBase extends ViewProps {
    children?: React.ReactNode;
    accent?: AureaCardAccent;
}
interface CardDaMarca extends CardBase {
    variant: "brand";
    action: React.ReactNode;
}
interface CardComum extends CardBase {
    variant?: Exclude<AureaCardVariant, "brand">;
    action?: never;
    onPress?: undefined;
}
interface CardTocavel extends CardBase {
    variant?: Exclude<AureaCardVariant, "brand">;
    action?: never;
    onPress: () => void;
    accessibilityLabel: string;
    disabled?: boolean;
    lift?: boolean;
}
export type CardProps = CardDaMarca | CardComum | CardTocavel;
/** Floating surface that groups related content. */
export declare function Card(props: CardProps): React.JSX.Element;
export {};
