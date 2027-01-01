import * as React from "react";
import { type TextProps as TextPropsRN } from "react-native";
export type AureaTextSize = "xs" | "sm" | "md" | "base" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";
export type AureaTextWeight = 400 | 500 | 600 | 700 | 800;
export type AureaTextFont = "ui" | "code" | "heading";
export type AureaTextTone = "default" | "muted" | "subtle" | "brand" | "primary" | "link" | "danger" | "success" | "warning" | "info";
export type AureaTextLeading = "none" | "tight" | "normal" | "relaxed";
export type AureaTextType = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "body" | "body-sm" | "body-xs" | "code";
export interface TextProps extends TextPropsRN {
    /** The role. The list is closed on purpose: pick "h2" or "body-sm", never a pixel size. Only the look changes — the element stays a span, so a visual h2 is not a heading for a screen reader (use Heading for that). */
    type?: AureaTextType;
    size?: AureaTextSize;
    /** Overrides the weight of the role. Headings are semibold and body text is regular by default. "extrabold" (800, --weight-extrabold) is for a cover title; the default title weight is still semibold. The numbers are the React Native ones: 400 normal, 500 medium, 600 semibold, 700 bold, 800 extrabold. */
    weight?: AureaTextWeight;
    /** The font family, with the native name: ui is Inter, heading is Sora, code is IBM Plex Mono. It wins over the role's font. */
    font?: AureaTextFont;
    /** The text color with the native package's name — the same names on web and native. link is for a real link only: the text color with the yellow highlighter behind it on the light theme, the yellow underlined on the dark one — both say "tap here". For emphasis that is not a link, use primary: the text color on the light theme, where the yellow is never text, and the yellow on the dark one, with nothing under it. The state colors are the -400 pair. It wins over color when both are given. `brand` is the name of the yellow, as in `Button`; `primary` still works, as an alias. */
    tone?: AureaTextTone;
    /** The line height, with the native names and values. It wins over the role's line height. */
    leading?: AureaTextLeading;
    /** Italic. It exists only in the body font (Inter); on headings and code it changes nothing, and the browser does not slant the letters on its own. */
    italic?: boolean;
    /** Text alignment. auto (the default) adds nothing and the text follows its container. start and end follow the writing direction, so the same value mirrors in RTL; left and right are the side of the screen, as on native. */
    align?: "auto" | "left" | "right" | "center" | "start" | "end" | "justify";
    /** Two colors only: the text color or the muted one. A closed list protects contrast — both pass AA on every Aurea surface. */
    color?: "default" | "muted";
    /** One line, cut with an ellipsis. Turns the element into a block so the cut has a width to measure against. */
    truncate?: boolean;
    /** The letter spacing, with the native names and values. It wins over the role's letter spacing. */
    tracking?: "tight" | "normal" | "wide" | "wider" | "widest";
    /** Value figures: on the web, the code font (IBM Plex Mono) with tabular figures (font-variant-numeric: tabular-nums) — for values and identifiers that line up in a column (price, year, contract number) or change on screen. Off by default: in running text the narrow "1" is right. On React Native the same: tabular figures in the code font. */
    numeric?: boolean;
    /** The working shimmer: a band of light sweeps across the words while something is working ("Generating summary"), and the text is marked busy (`aria-busy`). For one short line. It stops with reduced motion and in forced colors. Outside the band the letters are the muted text color (`--muted-foreground`), which keeps 4.5:1. On native, the same text is drawn twice: in the muted text color underneath and full inside the moving band. */
    shimmer?: boolean;
}
/** Text in one of a closed list of roles — a heading level, body text or code — never a loose size. */
export declare function Text({ type, size, weight: pesoPedido, font: fontePedida, tone: tomPedido, color, leading, italic, align: alinhamentoPedido, tracking: trackingPedido, numeric, shimmer, truncate, style, ...resto }: TextProps): React.JSX.Element;
export type AureaTypographyColor = "default" | "muted";
export type AureaTypographyWeight = "normal" | "medium" | "semibold" | "bold" | "extrabold";
export type AureaTypographyAlign = "start" | "center" | "end" | "justify";
interface AureaTypographyBase extends Omit<TextPropsRN, "children"> {
    color?: AureaTypographyColor;
    tone?: AureaTextTone;
    numeric?: boolean;
    weight?: AureaTypographyWeight;
    align?: AureaTypographyAlign;
    truncate?: boolean;
    children?: React.ReactNode;
}
export interface HeadingProps extends AureaTypographyBase {
    /** The level with the React Native name: type="h2" is the same as level={2}. It wins when both are given. */
    type?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
    /** The heading level: it renders h1…h6 and takes that role's size (4xl down to base, semibold, tight leading). There is no separate size prop — the level is the design. */
    level?: 1 | 2 | 3 | 4 | 5 | 6;
}
/** A heading, h1 to h6. The level picks both the element and the size. */
export declare function Heading({ type: papelPedido, level, accessibilityRole, ...rest }: HeadingProps): React.JSX.Element;
export interface ParagraphProps extends AureaTypographyBase {
    /** The size with the React Native name: body, body-sm and body-xs are base, sm and xs. It wins when both are given. */
    type?: "body" | "body-sm" | "body-xs";
    /** Body text at 16, 14 or 12px, all with a 1.5 line height. */
    size?: "base" | "sm" | "xs";
}
/** A paragraph of body text in one of three sizes. */
export declare function Paragraph({ type, size, ...rest }: ParagraphProps): React.JSX.Element;
export type CodeProps = AureaTypographyBase;
/** A short piece of code inside a sentence. For a block of code use CodeBlock. */
export declare function Code(props: CodeProps): React.JSX.Element;
export {};
