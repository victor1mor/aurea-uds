import React, { type AnchorHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactElement, type ReactNode, type RefAttributes, type TextareaHTMLAttributes } from "react";
import { type Responsive } from "./pure.js";
import type { ComponentSize } from "./actions.js";
import type { SidebarItem } from "./navigation-client.js";
export type BadgeCategory = "red" | "orange" | "green" | "teal" | "cyan" | "blue" | "violet" | "pink";
export type BadgeVariant = "neutral" | "brand" | "primary" | "info" | "success" | "warning" | "danger" | "running" | "paused" | "offline" | "review" | BadgeCategory;
export type AvatarSize = "sm" | "md" | "lg";
export type HeaderVariant = "floating" | "flush" | "pill";
/** @deprecated `Topbar` is the old name of `Header`. The type still works; use `HeaderVariant`. */
export type TopbarVariant = HeaderVariant;
export type CardAccent = "brand" | "success" | "info" | "warning" | "danger";
type CardBase = HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    padding?: "normal" | "none";
    orientation?: "vertical" | "horizontal";
    accent?: CardAccent;
    lift?: boolean;
    fill?: "brand";
    onPress?: HTMLAttributes<HTMLDivElement>["onClick"];
    disabled?: boolean;
};
export type CardProps = CardBase & ({
    /** Which surface it is. `interactive` is the only one that answers the pointer, so use it only when the whole card really is a target; `inset` recesses instead of floating, which is what a panel inside a card wants. `contrast` stands out from the screen in both themes: in the light theme it is the dark theme's card, with no outline; in the dark theme it is the regular card with a yellow outline. Inside it the whole dark theme applies (data-theme="dark" on the card), so every child adjusts by itself. Do not use it in a list of choices: in the dark theme its outline is close to `selected`. `outline` has no fill of its own — it takes the color of whatever it sits on — and keeps only the line around it: the big showcase box of a documentation home page. `brand` is the card painted in the brand color — the same as `fill="brand"`, with the name the native card uses. Every card except `inset`, `outline` and the brand one has the small surface shadow (--shadow-sm). */
    variant?: "base" | "raised" | "inset" | "outline" | "selected" | "danger" | "contrast";
    /** The ELEMENT the card renders as, with the Aurea surface merged into it. Required when variant is "interactive": a card that is a target has to be a real target — <button> for an action, <a href> for navigation — and only you know which. tabIndex on a <div> would give focus with no role, no key and no accessible name. */
    render?: ReactElement;
    /** Required when variant is "brand": what the person does here — a Button, a field. It sits under the content, 12px below it. The brand card is never a target as a whole (no render, no onPress): brand yellow means "act here", and the action is the button inside — the same rule as on native. The `fill="brand"` alias keeps working without it. */
    action?: never;
} | {
    /** Which surface it is. `interactive` is the only one that answers the pointer, so use it only when the whole card really is a target; `inset` recesses instead of floating, which is what a panel inside a card wants. `contrast` stands out from the screen in both themes: in the light theme it is the dark theme's card, with no outline; in the dark theme it is the regular card with a yellow outline. Inside it the whole dark theme applies (data-theme="dark" on the card), so every child adjusts by itself. Do not use it in a list of choices: in the dark theme its outline is close to `selected`. `outline` has no fill of its own — it takes the color of whatever it sits on — and keeps only the line around it: the big showcase box of a documentation home page. `brand` is the card painted in the brand color — the same as `fill="brand"`, with the name the native card uses. Every card except `inset`, `outline` and the brand one has the small surface shadow (--shadow-sm). */
    variant: "brand";
    /** Required when variant is "brand": what the person does here — a Button, a field. It sits under the content, 12px below it. The brand card is never a target as a whole (no render, no onPress): brand yellow means "act here", and the action is the button inside — the same rule as on native. The `fill="brand"` alias keeps working without it. */
    action: ReactNode;
    /** The ELEMENT the card renders as, with the Aurea surface merged into it. Required when variant is "interactive": a card that is a target has to be a real target — <button> for an action, <a href> for navigation — and only you know which. tabIndex on a <div> would give focus with no role, no key and no accessible name. */
    render?: never;
    /** The press — the same name as on native. It goes to the element of render, together with onClick, which still works as an alias; with both, both run, onPress first. */
    onPress?: never;
} | {
    /** Which surface it is. `interactive` is the only one that answers the pointer, so use it only when the whole card really is a target; `inset` recesses instead of floating, which is what a panel inside a card wants. `contrast` stands out from the screen in both themes: in the light theme it is the dark theme's card, with no outline; in the dark theme it is the regular card with a yellow outline. Inside it the whole dark theme applies (data-theme="dark" on the card), so every child adjusts by itself. Do not use it in a list of choices: in the dark theme its outline is close to `selected`. `outline` has no fill of its own — it takes the color of whatever it sits on — and keeps only the line around it: the big showcase box of a documentation home page. `brand` is the card painted in the brand color — the same as `fill="brand"`, with the name the native card uses. Every card except `inset`, `outline` and the brand one has the small surface shadow (--shadow-sm). */
    variant: "interactive";
    /** The ELEMENT the card renders as, with the Aurea surface merged into it. Required when variant is "interactive": a card that is a target has to be a real target — <button> for an action, <a href> for navigation — and only you know which. tabIndex on a <div> would give focus with no role, no key and no accessible name. */
    render: ReactElement;
    /** Required when variant is "brand": what the person does here — a Button, a field. It sits under the content, 12px below it. The brand card is never a target as a whole (no render, no onPress): brand yellow means "act here", and the action is the button inside — the same rule as on native. The `fill="brand"` alias keeps working without it. */
    action?: never;
});
/** Floating surface that groups related content. */
export declare function Card({ variant, padding, orientation, accent, lift, fill, disabled, className, render, onPress, onClick, action, children, ...props }: CardProps): ReactElement<unknown, string | React.JSXElementConstructor<any>>;
export declare namespace Card {
    export { CardMedia as Media };
    export { CardHeader as Header };
    export { CardTitle as Title };
    export { CardDescription as Description };
    export { CardContent as Content };
    export { CardFooter as Footer };
}
declare function CardMedia({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
declare function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
declare function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement> & RefAttributes<HTMLHeadingElement>): React.JSX.Element;
declare function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement> & RefAttributes<HTMLParagraphElement>): React.JSX.Element;
declare function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
declare function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
export type LayoutGap = "tight" | "normal" | "loose" | SpaceStep;
export type SpaceStep = "05" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "10" | "12" | "16" | "20" | "24";
export type StackAlign = "start" | "center" | "end" | "stretch";
export type StackJustify = "start" | "center" | "end" | "between";
export type ClusterAlign = "start" | "center" | "end" | "baseline";
export type ClusterJustify = "start" | "center" | "end" | "between";
type DivProps = HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>;
export interface StackProps extends DivProps {
    /** tight is --space-2, normal is --space-4, loose is --space-6. It also takes any step of the spacing scale, from "05" (--space-05, 2) to "24" (--space-24, 96): the name of the step is the name of the token, so no new measure enters. */
    gap?: LayoutGap;
    /** The cross axis. The default stretches children to the column width, as always; `start` keeps each child at its own width. */
    align?: StackAlign;
    /** The main axis: where the column puts the height left over — at the top (start), in the middle, at the bottom, or between the items. It only shows when the stack is taller than its content. The same names as Cluster's justify. */
    justify?: StackJustify;
}
/** Vertical spacing/layout primitive. */
export declare function Stack({ gap, align, justify, className, ...props }: StackProps): React.JSX.Element;
export interface ClusterProps extends DivProps {
    /** tight is --space-2, normal is --space-3, loose is --space-6. It also takes any step of the spacing scale, from "05" (--space-05, 2) to "24" (--space-24, 96): the name of the step is the name of the token, so no new measure enters. */
    gap?: LayoutGap;
    /** The cross axis (vertical). Same names as the native Cluster. */
    align?: ClusterAlign;
    /** The main axis. `between` spreads the free space: a name on the left, a button on the right. */
    justify?: ClusterJustify;
    /** The row wraps by default. `false` keeps everything on one line. */
    wrap?: boolean;
}
/** Horizontal wrapping/layout primitive. */
export declare function Cluster({ gap, align, justify, wrap, className, ...props }: ClusterProps): React.JSX.Element;
export type GridMin = "xs" | "sm" | "md" | "lg";
export interface GridProps extends DivProps {
    /** tight is --space-2, normal is --space-4, loose is --space-6. It also takes any step of the spacing scale, from "05" (--space-05, 2) to "24" (--space-24, 96): the name of the step is the name of the token, so no new measure enters. */
    gap?: LayoutGap;
    /** The minimum column width. By name: xs 8rem, sm 12rem, md 15rem (the default) or lg 20rem — each a number the system already uses (the Gallery tile, the health matrix cell, the Grid default, the xs dialog). Or as a CSS length ("10rem", "155px"), the --grid-min the CSS reads. */
    min?: GridMin | (string & {});
    /** The narrowest a column may be: by name, as a CSS length, or as a number of pixels. It is the native package's name for min, which keeps working; with both, this one wins. */
    minColumnWidth?: GridMin | number | (string & {});
    /** A fixed number of equal columns. With it, `min` stops applying. With 12, Grid.Item's `span` gives the 7-of-12 layout of a website page. */
    columns?: number;
}
/** Two-dimensional layout primitive. */
export declare function Grid({ gap, min: apelido, minColumnWidth, columns, className, style, ...props }: GridProps): React.JSX.Element;
export declare namespace Grid {
    export { GridItem as Item };
}
export type GridSpan = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "11" | "12";
export interface GridItemProps extends DivProps {
    span?: Responsive<GridSpan>;
}
declare function GridItem({ span, className, ...props }: GridItemProps): React.JSX.Element;
export type ContainerSize = "sm" | "md" | "lg" | "xl" | "2xl" | "docs" | "full";
export interface ContainerProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    /** How far the content grows, by the names of the breakpoint scale: sm 640, md 768, lg 1024, xl 1280 (the default), 2xl 1536, docs 1400 (the documentation block, with 24 of padding from 768 up), or full with no cap. */
    size?: ContainerSize;
}
/** The reading width of a website page: centered, capped, with side gutters that grow with the screen. */
export declare function Container({ size, className, ...props }: ContainerProps): React.JSX.Element;
export type SectionSurface = "background" | "card" | "inset";
export type SectionVariant = "base" | "footer" | "hero";
export interface SectionFooterGroup {
    title: ReactNode;
    items: SidebarItem[];
}
export type SectionSpacing = "sm" | "md";
export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, "title">, RefAttributes<HTMLElement> {
    /** The band's background: the page's (the default), a card surface, or the recessed inset surface. */
    surface?: SectionSurface;
    /** The space above and below: md is --space-16 (64) and --space-24 (96) from the md breakpoint up; sm is half of that. The values come from existing tokens. */
    spacing?: SectionSpacing;
    /** A theme for this band only: theme="dark" makes a dark band inside a light page, and the other way round. The background, the text and every piece inside follow the band's theme, and the page's light-theme rules do not leak into it. */
    theme?: "light" | "dark";
    /** footer makes the band the website's footer: a <footer> with the brand, the link columns and the legal line, its content already in a Container. Surface, spacing and theme keep working — a dark footer on a light page is theme="dark". On a phone everything stacks in one column. `hero` is the opening of a page: eyebrow, title, text, buttons or an e-mail field, and an image beside them; on a phone, everything stacks. */
    variant?: SectionVariant;
    /** Footer only: the brand and a short line, top left. */
    brand?: ReactNode;
    /** Footer only: the link columns, each { title, items }. The items are SidebarItem (id, label, href, render), the same shape as the menus. From 768px the columns share the width, each at least 8rem. */
    links?: SectionFooterGroup[];
    /** Only on footer: columns is the large site footer; inline is ONE centered line — the legal sentence, the links (without the column titles) and the children (social icons). The brand does not go in. */
    layout?: "columns" | "inline";
    /** Footer only: the bottom line — rights, terms, privacy — under a hairline. */
    legal?: ReactNode;
    /** Footer only: how far the content grows, on the Container's scale. */
    maxWidth?: ContainerSize;
    /** Footer only: the footer navigation's name for screen readers. Pass it in the page's language. */
    navLabel?: string;
    /** Only on hero: the title of the opening, the page's h1. It grows with the width of the BAND, not of the window: --text-4xl (36), --text-6xl (60) from 768 and --text-7xl (72) from 1024. On the other variants a string here is still the HTML title attribute. */
    title?: ReactNode;
    /** Only on hero: the tag of the title. The opening is the start of the page, so h1; h2 when the band opens a section further down. */
    titleAs?: "h1" | "h2";
    /** Only on hero: the line above the title — a badge, a short phrase, a link to what changed. 8 above the title, 16 from 1024. */
    eyebrow?: ReactNode;
    /** Only on hero: the text under the title, glued to it. 16/24, and 18/28 from 768, at most 672 wide. */
    description?: ReactNode;
    /** Only on hero: the buttons, or a form with the e-mail field and its button (the form grows up to 480). 16 under the text. */
    actions?: ReactNode;
    /** Only on hero: the image, or the piece that proves what the text says. With align="start" it sits beside the text from 1024 and under it before that. It takes the width of its column: size a phone frame in the app. */
    media?: ReactNode;
    /** Only on hero: start puts the text on the left and the image beside it; center puts everything on the middle line, with the image under the text. What comes as children goes after the buttons. */
    align?: "start" | "center";
    /** Only with variant="hero": on load, the eyebrow, title, description and actions rise in reading order, and the media rises after them. They rise from behind a line, without fading, so text is never half-faded. The media also settles from a slight 3D tilt back, like a screen straightening up. With reduced motion, it appears still. */
    reveal?: boolean;
}
/** An edge-to-edge band of a website page, with its own surface, site spacing and, optionally, its own theme. variant="footer" makes it the site's footer; variant="hero" makes it the page opening. */
export declare function Section({ surface, spacing, theme, variant, brand, links, legal, layout, maxWidth, navLabel, title, titleAs: Titulo, eyebrow, description, actions, media, align, reveal, children, className, ...props }: SectionProps): React.JSX.Element;
export type KPIDirection = "up" | "down" | "flat";
export type KPITone = "success" | "danger" | "neutral";
export type KPIVariant = "card" | "plain" | "brand";
export interface KPIBar {
    label: string;
    value: ReactNode;
    amount: number;
}
export interface KPIProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    /** What is being measured. Sits above the number, in muted text. */
    label: ReactNode;
    /** The number itself, already formatted — the component does not format. To keep a currency symbol on the same line as the number in a narrow column, join them with a no-break space (U+00A0): `value={"R$\u00a012,400"}`. `Intl.NumberFormat` with `style: "currency"` already puts one there. A text or number value rolls when it changes: each digit turns the way the number moved, and the columns stop from left to right. At rest it is the same text. It never splits a number: in a narrow card the letters shrink to fit, down to the text size. A number that is still too long for the card needs a wider card or a shorter format, such as 12.3B. */
    value: ReactNode;
    /** The change, as a node and not a number: the sign, the unit and the wording belong to the domain, not to a card. */
    trend?: ReactNode;
    /** Where the number went. Draws the arrow (trend-up, trend-down, minus), colors the trend and puts a word in front of it for screen readers — so the direction never depends on color alone. */
    direction?: KPIDirection;
    /** The color of the trend. By default up is success, down is danger and flat is neutral; set it when going up is bad (cost, errors). Without direction it paints nothing: color never travels alone. */
    tone?: KPITone;
    /** The word a screen reader hears before the trend. English by default, like every built-in label of the web package; pass it in the language of the page. */
    directionLabel?: string;
    /** `plain` drops the card: the number sits inside a card that already exists, instead of a box inside a box. brand is the yellow card: the brand yellow with the ink and the medium shadow. On React Native too: the label goes semibold in the ink, and the trend takes the ink. */
    variant?: KPIVariant;
    /** Bars under the number, 128 tall, 8 apart, up to 32 wide. Each bar is a button; hovering, focusing or clicking one chooses it, and the reading above says its label and value. On brand, the bars are ink and the chosen one is white; elsewhere, --fill-3 and the text color. On React Native each bar is a radio button; touching one chooses it, and the number above is one stop for the screen reader, the bars the next ones. */
    bars?: KPIBar[];
    /** The bar chosen at the start (its index). */
    defaultBar?: number;
    /** Count up from zero (a stats band). Until the KPI is on screen its digits show as zeros; the first time it appears, the number rises --space-2 and rolls up to the value, and KPIs side by side start one --duration-fast apart. Text or number values only. The screen reader always hears the value; with reduced motion, the value shows still. On React Native it counts when it mounts. */
    countUp?: boolean;
}
/** Single headline metric with optional delta. */
export declare function KPI({ label, value, trend, direction, tone, directionLabel, variant, bars, defaultBar, countUp, className, ...props }: KPIProps): React.JSX.Element;
export type DataListLayout = "auto" | "stacked" | "inline";
/** Key/value or item list for structured data. */
export declare function DataList({ items, layout }: {
    /** Term and value pairs, rendered as a real <dl>. The pairing is in the markup, so it survives with the stylesheet off and reads correctly to a screen reader. */
    items: Array<{
        term: ReactNode;
        value: ReactNode;
    }>;
    /** auto puts the term beside the value and stacks them below 40em (as always); stacked always puts the term above the value; inline always keeps them side by side. The same names as the native DataList. */
    layout?: DataListLayout;
}): React.JSX.Element;
export type TimelineVariant = "default" | "ring" | "latest" | "time" | "contrast";
export type TimelineTone = "neutral" | "brand" | "primary" | "info" | "success" | "warning" | "danger";
export interface TimelineItem {
    title: ReactNode;
    description?: ReactNode;
    time?: ReactNode;
    icon?: ReactNode;
    tone?: TimelineTone;
    trailing?: ReactNode;
    between?: ReactNode;
}
/** Chronological sequence of events. */
export declare function Timeline({ items, variant }: {
    /** The events, rendered as an <ol> because the order IS the information. `time` is a node, so an absolute date and a relative one are equally welcome. `icon` puts a glyph in a 40px round frame in place of the dot (a node on the web, such as <Icon name="check" />; an icon name or drawing on React Native); `tone` colors that frame with the Badge words (neutral, primary, info, success, warning, danger); `trailing` goes to the right of the title; `between` is written beside the line, up to the next item, and never after the last one. One item with an icon gives every item a 40px marker column. Web and React Native. `brand` is the name of the yellow, as in `Button`; `primary` still works, as an alias. */
    items: TimelineItem[];
    /** The style, all on the fixed rail that runs under the dots and stops at the last one: default (the solid yellow dot), ring (a hollow dot with a yellow ring), latest (muted dots, only the last one yellow with a halo), time (the time in a column on the left, right-aligned; the rail moves with the dot) or contrast (dots in the text color). Written as data-timeline-style. Web and React Native; on React Native an item with an icon keeps its frame in every style. */
    variant?: TimelineVariant;
}): React.JSX.Element;
/** The skin for long-form text. It is not the parser — that stays yours. */
export declare function Prose({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
export type TypographyType = "body" | "body-sm" | "body-xs" | "code" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
export type TypographyColor = "default" | "muted";
export type TypographyWeight = "normal" | "medium" | "semibold" | "bold" | "extrabold";
export type TypographyAlign = "start" | "center" | "end" | "justify";
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type ParagraphSize = "base" | "sm" | "xs";
export type TypographyTone = "default" | "muted" | "subtle" | "brand" | "primary" | "link" | "danger" | "success" | "warning" | "info";
interface TypographyBase {
    align?: TypographyAlign;
    color?: TypographyColor;
    tone?: TypographyTone;
    weight?: TypographyWeight;
    truncate?: boolean;
    numeric?: boolean;
}
export type TextFont = "ui" | "code" | "heading";
export type TextLeading = "none" | "tight" | "normal" | "relaxed";
export type TextTracking = "tight" | "normal" | "wide" | "wider" | "widest";
export type TextAlign = TypographyAlign | "auto" | "left" | "right";
export interface TextProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color">, RefAttributes<HTMLSpanElement>, Omit<TypographyBase, "align" | "weight"> {
    /** The role. The list is closed on purpose: pick "h2" or "body-sm", never a pixel size. Only the look changes — the element stays a span, so a visual h2 is not a heading for a screen reader (use Heading for that). */
    type?: TypographyType;
    /** Overrides the weight of the role. Headings are semibold and body text is regular by default. "extrabold" (800, --weight-extrabold) is for a cover title; the default title weight is still semibold. The numbers are the React Native ones: 400 normal, 500 medium, 600 semibold, 700 bold, 800 extrabold. */
    weight?: TypographyWeight | 400 | 500 | 600 | 700 | 800;
    /** Text alignment. auto (the default) adds nothing and the text follows its container. start and end follow the writing direction, so the same value mirrors in RTL; left and right are the side of the screen, as on native. */
    align?: TextAlign;
    /** The font family, with the native name: ui is Inter, heading is Sora, code is IBM Plex Mono. It wins over the role's font. */
    font?: TextFont;
    /** The line height, with the native names and values. It wins over the role's line height. */
    leading?: TextLeading;
    /** Italic. It exists only in the body font (Inter); on headings and code it changes nothing, and the browser does not slant the letters on its own. */
    italic?: boolean;
    /** The letter spacing, with the native names and values. It wins over the role's letter spacing. */
    tracking?: TextTracking;
    /** The working shimmer: a band of light sweeps across the words while something is working ("Generating summary"), and the text is marked busy (`aria-busy`). For one short line. It stops with reduced motion and in forced colors. Outside the band the letters are the muted text color (`--muted-foreground`), which keeps 4.5:1. On native, the same text is drawn twice: in the muted text color underneath and full inside the moving band. */
    shimmer?: boolean;
}
/** Text in one of a closed list of roles — a heading level, body text or code — never a loose size. */
export declare function Text({ type, align, color, tone, weight: peso, truncate, numeric, font, leading, italic, tracking, shimmer, className, ...props }: TextProps): React.JSX.Element;
export interface HeadingProps extends Omit<HTMLAttributes<HTMLHeadingElement>, "color">, RefAttributes<HTMLHeadingElement>, TypographyBase {
    /** The heading level: it renders h1…h6 and takes that role's size (4xl down to base, semibold, tight leading). There is no separate size prop — the level is the design. */
    level?: HeadingLevel;
    /** The level with the React Native name: type="h2" is the same as level={2}. It wins when both are given. */
    type?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}
/** A heading, h1 to h6. The level picks both the element and the size. */
export declare function Heading({ level, type, align, color, tone, weight, truncate, numeric, className, ...props }: HeadingProps): React.JSX.Element;
export interface ParagraphProps extends Omit<HTMLAttributes<HTMLParagraphElement>, "color">, RefAttributes<HTMLParagraphElement>, TypographyBase {
    /** Body text at 16, 14 or 12px, all with a 1.5 line height. */
    size?: ParagraphSize;
    /** The size with the React Native name: body, body-sm and body-xs are base, sm and xs. It wins when both are given. */
    type?: "body" | "body-sm" | "body-xs";
}
/** A paragraph of body text in one of three sizes. */
export declare function Paragraph({ size, type, align, color, tone, weight, truncate, numeric, className, ...props }: ParagraphProps): React.JSX.Element;
export interface CodeProps extends Omit<HTMLAttributes<HTMLElement>, "color">, RefAttributes<HTMLElement>, TypographyBase {
}
/** A short piece of code inside a sentence. For a block of code use CodeBlock. */
export declare function Code({ align, color, tone, weight, truncate, numeric, className, ...props }: CodeProps): React.JSX.Element;
export type BadgeEmphasis = "soft" | "solid" | "outline" | "flat";
export type BadgeSize = "xs" | "sm" | "md" | "lg";
export type BadgePlacement = "top-end" | "top-start" | "bottom-end" | "bottom-start";
export type BadgeFit = "auto" | "content";
export declare function formatBadgeCount(count: number, max?: number): string;
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, RefAttributes<HTMLSpanElement> {
    /** Tone of the label. The four operational ones exist because the state of a job is metadata as often as it is a condition; when it is a condition standing on its own, use Status. The eight color names (red, orange, green, teal, cyan, blue, violet, pink) are CATEGORIES, not states — they mark a group (a section, a type of item) and say nothing about health. They skip yellow, which belongs to the brand, and pass AA in both themes in all three emphases. Pair the color with a word or a leading icon: color alone is never the label. */
    variant?: BadgeVariant;
    /** The color, with the native package's name — the same names on web and native. The same axis as variant; it wins when both are given. `brand` is the name of the yellow, as in `Button`; `primary` still works, as an alias. */
    tone?: BadgeVariant;
    /** How loud the tone is. `soft` is the tinted pill you already know; `outline` is contour only; `solid` fills with the accent and is what a notification counter wants. All 36 combinations of variant × emphasis × theme were measured for contrast — the lowest is 5.6:1, and the skin spec keeps it that way. flat is the soft tone without the line around it. */
    emphasis?: BadgeEmphasis;
    /** `md` is the historical size and did not move, so nothing that already uses Badge changed. `xs` (16px, borderless) is the counter that rides on an icon — it is what BottomNav asks for; `sm` sits between them; `lg` is for a standalone label. Every size is its OWN class, never a contextual override: `geometry.spec` holds `.badge` to one height per page, and a rule that shrank it by context reproved — correctly. ANCHORED (with `anchor`), the badge is the 16px counter until you choose a size: then `sm` is 16, `md` 28 and `lg` 32, as in the native package, with a single digit drawn as a circle. */
    size?: BadgeSize;
    /** A status dot before the text, inheriting the current color. With `anchor` and nothing to show, the dot IS the badge — the plain 8px mark that means "something new". */
    dot?: boolean;
    /** A glyph before or after the text. They take a NODE, not an icon name, and that is a boundary decision, not laziness: Icon reads the sprite through a hook, so importing it here would drag this module to the client and undo the 118.5 KB that keeping it on the server saved. */
    leading?: ReactNode;
    /** A glyph before or after the text. They take a NODE, not an icon name, and that is a boundary decision, not laziness: Icon reads the sprite through a hook, so importing it here would drag this module to the client and undo the 118.5 KB that keeping it on the server saved. */
    trailing?: ReactNode;
    /** A round picture at the start — an avatar or a flag. Empty alt when it is decorative, which is the usual case beside a name. */
    image?: string;
    /** A round picture at the start — an avatar or a flag. Empty alt when it is decorative, which is the usual case beside a name. */
    imageAlt?: string;
    /** Numeric content. Over `max` it reads `99+`. Zero hides itself unless `showZero`, because an empty inbox does not deserve a mark. `formatBadgeCount(count, max)` is exported so the accessible name can say the same string the eye sees. */
    count?: number;
    /** Numeric content. Over `max` it reads `99+`. Zero hides itself unless `showZero`, because an empty inbox does not deserve a mark. `formatBadgeCount(count, max)` is exported so the accessible name can say the same string the eye sees. */
    max?: number;
    /** Numeric content. Over `max` it reads `99+`. Zero hides itself unless `showZero`, because an empty inbox does not deserve a mark. `formatBadgeCount(count, max)` is exported so the accessible name can say the same string the eye sees. */
    showZero?: boolean;
    /** `content` keeps the badge as wide as its text even inside a column. The default follows the container, and that was measured: `.stack` declares no `align-items`, so a badge inside it stretches (300 px in a 300 px column, 55 px loose in a block). Implemented as `inline-size: fit-content`, not `align-self`, so a badge in a row keeps its vertical centring. Ignored with `anchor`. The native Badge takes the same prop. */
    fit?: BadgeFit;
    /** Switches to the OVERLAY shape: `children` becomes the thing being decorated (a bell, an avatar, a menu row) and the badge hangs off that corner. Without it, `children` is the pill's content and nothing about the old usage changes. */
    anchor?: BadgePlacement;
    /** `circle` pulls the badge 14% back into the corner. Without it a counter on a round avatar floats off the edge. */
    anchorShape?: "square" | "circle";
    /** Hides the overlay without moving the child. Use it when the count is loading rather than absent. */
    invisible?: boolean;
    /** What the overlay shows when it is not a number. Named after a reference library's prop and not `content`, which collides with the HTML attribute of that name. */
    badgeContent?: ReactNode;
    /** A finish the app chooses: around a badge that is not solid, its tone at 30%, inside the edge — it never changes the size. It is a line — the named exception to "no line", only when chosen. Writes data-ring; the same attribute on a container (or <html>) covers the badges inside, and ring={false} takes one out. On solid it draws nothing. Web and native. */
    ring?: boolean;
}
/** Short metadata label or status marker. */
export declare function Badge({ variant: variantProp, tone, emphasis, size: sizeProp, dot, leading, trailing, image, imageAlt, count, max, showZero, fit, anchor, anchorShape, invisible, badgeContent, ring, children, className, ...props }: BadgeProps): React.JSX.Element;
export type ChipProps = BadgeProps;
/** Another name for Badge, for those who know this piece as a chip. Identical in everything: the same props, the same look, the same behavior. */
export declare function Chip(props: BadgeProps): React.JSX.Element;
export type ProgressTone = "brand" | "neutral" | "success" | "warning" | "danger" | "info";
export interface ProgressProps {
    /** Percentage, 0 to 100. Clamped once and used for both the fill and aria-valuenow, so what is drawn and what is announced cannot drift apart. Without a value the bar is indeterminate: a piece two fifths wide runs across the track in 1.5 s, instead of a 0% that reads as stalled. With reduced motion it does not run: the whole bar, dimmed, never a still piece that would read as 40% done. */
    value?: number;
    /** Accessible name of the bar. Not drawn. Without it the screen reader announces a bare number with no subject. */
    label?: string;
    /** Supporting text above the track, on the end side: speed, time left, bytes. Small, muted, tabular figures. As text it also becomes aria-valuetext; anything else (a link) stays where it is for the screen reader to reach. */
    detail?: ReactNode;
    /** What the fill color means — the same closed list as Button's tone. Paused is neutral; failed is danger. Every tone keeps 3:1 against the track in both themes, except brand in the light theme (the brand gold is a fill). */
    tone?: ProgressTone;
    /** shows the label above the bar, at the start. Without it, label only names the bar for screen readers. */
    showLabel?: boolean;
    /** shows the value ("60%") above the bar, at the end, when there is no detail. */
    showValue?: boolean;
    /** The track: 4, 8 or 12 thick. */
    size?: ProgressSize;
    /** Goes on the outer box, the one that holds the detail and the track. */
    className?: string;
}
export type ProgressSize = "sm" | "md" | "lg";
/** Progress bar: determinate, or indeterminate when the total is not known yet, with a supporting detail and a tone. */
export declare function Progress({ value, label, detail, tone, showLabel, showValue, size, className }: ProgressProps): React.JSX.Element;
export type SkeletonAnimation = "pulse" | "none";
export type SkeletonRadius = "sm" | "control" | "card";
export interface SkeletonProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    /** pulse or none. With reduced motion requested by the system, it never pulses. */
    animation?: SkeletonAnimation;
    /** The width of the box, as a CSS length — a token, rem or a percentage ("60%"). Without it, the available width. The native package takes a number of points. */
    width?: string;
    /** The height of the box, as a CSS length ("0.875rem", "var(--space-12)"). Without it, one line of text. The native package takes a number of points. */
    height?: string;
    /** The corner of the box: sm (the usual one), control (the capsule) or card. The native package takes a number. */
    radius?: SkeletonRadius;
    /** false swaps the box for the real content (children). The box and the content take turns in the same place. The same prop as the native package. */
    loading?: boolean;
    /** @deprecated use `loading`. Still works, as an alias; with both, `loading` wins. */
    isLoading?: boolean;
}
/** Placeholder shown while content loads. */
export declare function Skeleton({ animation, width, height, radius, loading, isLoading: isLoadingAntigo, className, style, children, ...props }: SkeletonProps): React.JSX.Element;
/** Overlapping stack of avatars, with a count for the ones that do not fit. */
export declare function AvatarGroup({ children, max, total, label, size, className }: {
    /** REQUIRED. The Avatar elements. They overlap in source order. */
    children: ReactNode;
    /** How many to show. The rest become a single count. Without it, every avatar is shown. */
    max?: number;
    /** Use when the real total lives on the server and only a page of avatars was sent. */
    total?: number;
    /** Whose faces these are. A row of portraits with no name says nothing. */
    label?: string;
    /** Size of the count bubble, so it matches the avatars beside it — pass the same value you passed them. The scale is Avatar's. */
    size?: Responsive<AvatarSize>;
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. */
    className?: string;
}): React.JSX.Element;
/** Live-appending stream of log lines. */
export declare function LogStream({ lines }: {
    /** The lines. The container is role="log" with aria-live="polite", so lines added after mount are announced as they arrive and the ones already there are not re-read. `level` becomes the .log-<level> class. */
    lines: Array<{
        time?: string;
        level?: string;
        text: string;
    }>;
}): React.JSX.Element;
/** Layout shell hosting a media player and its chrome. */
export declare function MediaPlayerShell({ children, className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
export interface HeaderProps extends HTMLAttributes<HTMLElement>, RefAttributes<HTMLElement> {
    /** The skin. floating is a detached card; flush merges into the background so the bar frames the window; pill is a centered capsule for a site header — not for a shell, because search plus density plus theme plus command do not fit in a capsule. */
    variant?: HeaderVariant;
    /** The lockup. It lives here and not in the sidebar: the top crosses the full width and the side panel starts below it. Inside a shell this is also where the drawer toggle sits, injected before what you pass. */
    brand?: ReactNode;
    /** Only on `flush`: a hairline under the bar. flush has the page's background and sticks to the top, so without a line the content scrolls under it with nothing saying where the bar ends. */
    divider?: boolean;
    /** Only on the flush bar: the space on its sides. bar is the usual 20; page is the 16 of the page content, so the title lines up with the text below; none is for a bar that already sits inside padded content. The same prop as the native package. */
    inset?: HeaderInset;
    /** The website's links — the same list the Sidebar and the BottomNav take, so the app keeps one menu. Uses id, label, href, render (the router link) and onPress (onClick still works, as an alias), as the Sidebar does; sub-items and icon are ignored: the bar is flat. Below 768px they leave the bar and drop into the menu panel. On native there is no render, href opens only https:, mailto: and tel: addresses, and the menu button needs the list and x icons in the registry. */
    items?: SidebarItem[];
    /** The id of the current page's item: it gets aria-current="page", the highlight color and the medium weight, in the bar and in the menu panel. */
    current?: string;
    /** What sits on the right: search, a call to action, the account. It stays in the bar on a phone too. */
    actions?: ReactNode;
    /** How far the bar's content grows, on the Container's scale, so the bar lines up with the page below it. Without it, the bar keeps its own padding. docs is the documentation block, 1400 (--docs-width), with 24 of padding from 768 up. On pill, the capsule itself takes that width, instead of hugging its content. Native has no docs width. */
    maxWidth?: ContainerSize;
    /** Where the links sit: end (just before the actions, at the other end from the brand) or start (right after the brand, with the actions at the other end, as on a home page). */
    itemsJustify?: "start" | "end";
    /** The bar's height: md is 64, sm is 56, with 6 between the actions instead of 8. */
    size?: "md" | "sm";
    /** On flush and pill: a transparent background that blurs what scrolls under it. With reduced transparency asked by the system, or a browser without backdrop blur, the background is solid. Web only. */
    blurred?: boolean;
    /** What only the phone menu carries, under the links (the GitHub link, the account). Not shown in the wide bar. */
    menuActions?: ReactNode;
    /** The navigation's name for screen readers. Pass it in the page's language. */
    navLabel?: string;
    /** The phone menu button's name for screen readers. Pass it in the page's language. In an app with client-side routing the panel does not close by itself on a page change: give the Header a key that changes with the route. */
    menuLabel?: string;
    /** The id of the phone menu panel, which the button points at with popovertarget. Change it only when a page has two website headers: each one needs its own. Web only. */
    menuId?: string;
    /** A second row: the site's areas, each with an optional icon. The row is 40 tall, the areas sit at its bottom, 12 apart (4 on a phone), and it scrolls sideways when they do not fit. The current one gets aria-current="page" and a 2px bar in the accent color. It comes last in the Tab order, after the actions. With tabs the bar is exactly its height and the divider line hangs just below it. On native each area also takes onPress. */
    tabs?: HeaderTab[];
    /** The id of the current area in the second row. */
    currentTab?: string;
    /** The accessible name of the second row. */
    tabsLabel?: string;
    /** What sits at the END of the second row, opposite the areas: the Web | Native switch of a documentation site, for example. Hidden below 768. Shown only with tabs. */
    tabsEnd?: ReactNode;
}
export interface HeaderTab {
    id: string;
    label: ReactNode;
    href?: string;
    icon?: ReactNode;
    render?: SidebarItem["render"];
}
export type HeaderInset = "bar" | "page" | "none";
/** The top bar of an app or a website — also called header, navbar or top bar. Brand, the site's links with the current page marked, actions, and on a phone a menu button that drops the links below the bar. */
export declare function Header({ variant, divider, inset, brand, items, current, actions, maxWidth, itemsJustify, size, blurred, menuActions, navLabel, menuLabel, menuId, tabs, currentTab, tabsLabel, tabsEnd, children, className, ...props }: HeaderProps): React.JSX.Element;
/** @deprecated Old name of `Header`. It works the same; use `Header`. */
export declare function Topbar(props: HeaderProps): React.JSX.Element;
/** A keyboard key or shortcut, shown as the user would press it. Renders the <kbd> element. */
export declare function Kbd({ children, className, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement>): React.JSX.Element;
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, RefAttributes<HTMLTextAreaElement> {
    /** The system's size step, NOT the HTML rows/cols. Height still grows with the content. */
    size?: Responsive<FieldSize>;
    /** secondary is the neutral fill with no visible border, for a field inside a card. */
    variant?: FieldVariant;
}
/** Multi-line text entry control. */
export declare const Textarea: React.ForwardRefExoticComponent<Omit<TextareaProps, "ref"> & RefAttributes<HTMLTextAreaElement>>;
export type ControlAlign = "center" | "start";
/** Binary or tri-state selection control. */
export declare function Checkbox({ label, labelHidden, description, size, variant, tone, indeterminate, align, ref, className, onChange, onCheckedChange, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & RefAttributes<HTMLInputElement> & {
    /** REQUIRED, and inside the <label>: the whole row is the target, not just the 16px box. */
    label: ReactNode;
    /** Keeps the label in the DOM but out of sight — for a table selection column. On native the text is not drawn and stays as the accessibility name and hint; a non-text label needs accessibilityLabel. */
    labelHidden?: boolean;
    /** Second line under the label, for the consequence of ticking it. */
    description?: ReactNode;
    /** The system's size step. It is not the HTML size attribute, which does not exist on a checkbox anyway. */
    size?: Responsive<FieldSize>;
    /** pill puts a capsule around the box and the label (the --fill-2 fill, weight 600): the whole capsule is the target, 44 tall (--target-min, box 24), or 36 with size="sm" or "md" (--control-h-md, box 20). The focus ring goes around the capsule. Native too. */
    variant?: "default" | "pill";
    /** With variant="pill", a checked capsule turns to done: the capsule on --success-bg (the soft success badge fill), the label and the box in --success-400. Native too. */
    tone?: "success";
    /** Called with the new value, true or false — the same name as on Switch, on web and on React Native. onChange still works; with both, both run, onCheckedChange first. */
    onCheckedChange?: (checked: boolean) => void;
    /** Where the box sits against the text: start centres it on the first line, center on the whole block. It only changes with text of more than one line. The same prop as the native package. On native the default is start as well. */
    align?: ControlAlign;
    /** Some, not all — the "select all" of a list with part of it selected. The box shows a dash in the checked color, and a screen reader hears "mixed" (the input's indeterminate property, set by the component). The app controls it: a click checks or clears the box, and the app says whether it stays indeterminate. On React Native too: the same dash, and the screen reader hears "mixed"; a press calls onChange with the opposite of checked. */
    indeterminate?: boolean;
}): React.JSX.Element;
/** Single choice within a group. */
export declare function Radio({ label, labelHidden, description, size, align, className, onChange, onCheckedChange, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & RefAttributes<HTMLInputElement> & {
    /** REQUIRED. One radio per option, all sharing the same name. */
    label: ReactNode;
    /** Keeps the label in the DOM but out of sight, as the Checkbox does — for a row of bare controls, where the group names them. On native the text is not drawn and stays as the accessibility name and hint; a non-text label needs accessibilityLabel. */
    labelHidden?: boolean;
    /** A muted line under the label, as on the Checkbox — then the label is set in bold. */
    description?: ReactNode;
    /** The system's size step. */
    size?: Responsive<FieldSize>;
    /** Called with true when this radio becomes the chosen one — the same name as on Switch, on web and on React Native. onChange still works; with both, both run, onCheckedChange first. */
    onCheckedChange?: (checked: boolean) => void;
    /** Where the dot sits against the text: start centres it on the first line, center on the whole block. It only changes with text of more than one line. The same prop as the native package. On native the default is start as well. */
    align?: ControlAlign;
}): React.JSX.Element;
/** On/off toggle. */
export declare function Switch({ label, labelHidden, description, indicatorPlacement, size, align, className, onChange, onCheckedChange, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & RefAttributes<HTMLInputElement> & {
    /** REQUIRED. A switch with no label is a mystery toggle. */
    label: ReactNode;
    /** Keeps the label in the DOM but out of sight, as the Checkbox does — for a switch whose name is already on screen beside it. On native the text is not drawn and stays as the accessibility name and hint; a non-text label needs accessibilityLabel. */
    labelHidden?: boolean;
    /** A muted line under the label, as on the Checkbox — then the label is set in bold. */
    description?: ReactNode;
    /** Where the switch sits: before the label (the default) or after it, with the label and description on the left — the same name as the native RadioGroup. On React Native too. */
    indicatorPlacement?: "start" | "end";
    /** The system's size step. */
    size?: Responsive<FieldSize>;
    /** Called with the new value, true or false — the same name as in React Native. onChange still works and still receives the input event; with both, both run, onCheckedChange first. */
    onCheckedChange?: (checked: boolean) => void;
    /** Where the switch sits against the text: center on the whole block, start centres it on the first line. It only changes with text of more than one line. On the web the default is center; on native it is start. */
    align?: ControlAlign;
}): React.JSX.Element;
export type RangeOrientation = "horizontal" | "vertical";
/** Slider for selecting a value from a range. */
export declare function Range({ orientation, className, ...props }: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> & {
    /** A vertical slider. The engine publishes the orientation and the arrow keys follow it, so this is not only a rotation. */
    orientation?: Responsive<RangeOrientation>;
}): React.JSX.Element;
export type FieldSize = Extract<ComponentSize, "sm" | "md" | "lg">;
export type FieldVariant = "primary" | "secondary";
/** The field label on its own, for when you are not using Field. */
export declare function Label({ htmlFor, trailing, className, children, ...props }: HTMLAttributes<HTMLLabelElement> & RefAttributes<HTMLLabelElement> & {
    /** The id of the control this labels. Without it the label names nothing — use Field when you want that wiring done for you. */
    htmlFor?: string;
    /** What goes at the other end of the label: "Optional", a character count. The same prop as the native package. */
    trailing?: ReactNode;
}): React.JSX.Element;
export type AddonSide = "start" | "end";
export type AddonLayout = "inline" | "block";
/** The box that looks like a field and holds the control plus whatever is glued to it. */
export declare function InputGroup({ className, children, width, style, disabled, size, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    /** Takes the group out of 100%: "20rem" for a measure, "auto" for the content size. With it the group also stops growing in a row. On React Native it takes points or a percentage string ("50%"). */
    width?: string;
    /** Disables the field in the middle and the buttons in the addons (an element that is a <button> or has onClick, onPress or href), as on native. What a field or a button says itself wins. */
    disabled?: boolean;
    /** The size step of the field in the middle — the group's height follows it —, as on native. The field's own size wins. */
    size?: Responsive<FieldSize>;
}): React.JSX.Element;
/** What sits glued to the control inside an InputGroup: a glyph, a prefix, a button. */
export declare function InputGroupAddon({ side, layout, className, children, ...props }: HTMLAttributes<HTMLSpanElement> & RefAttributes<HTMLSpanElement> & {
    /** Which end of the group the addon is glued to. It is LOGICAL, not physical: in RTL "start" is the right-hand side. On React Native, without it the addon stays where it is written. */
    side?: AddonSide;
    /** "block" puts the addon on its own line above or below the control instead of beside it — the shape a filter bar takes when it runs out of width. Responsive, so it can be inline on a wide screen and block on a narrow one. On React Native too: "inline" or "block" (no responsive object). */
    layout?: Responsive<AddonLayout>;
}): React.JSX.Element;
/** A box that keeps its proportion, whatever the width. */
export declare function AspectRatio({ ratio, className, style, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    /** Width over height, as a number — 16/9 is 1.777…. It becomes the CSS aspect-ratio, so the box keeps the proportion at any width. */
    ratio?: number;
}): React.JSX.Element;
export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, RefAttributes<HTMLAnchorElement> {
    /** Opens in a new tab (target="_blank", rel="noopener noreferrer") and shows an arrow, drawn by CSS mask. A screen reader hears that it opens in a new tab, in visually hidden text. */
    external?: boolean;
    /** What a screen reader hears after the text of an external link. Pass it in the app's language. */
    externalLabel?: string;
    /** Does not navigate: rendered without href and with aria-disabled. */
    disabled?: boolean;
}
/** A text link: medium weight in the link color, no underline until hovered; external opens in a new tab with the arrow. */
export declare function Link({ external, externalLabel, disabled, href, target, rel, className, children, ...props }: LinkProps): React.JSX.Element;
export type ColorSwatchSize = "xs" | "sm" | "md" | "lg" | "xl";
export interface ColorSwatchProps extends HTMLAttributes<HTMLSpanElement>, RefAttributes<HTMLSpanElement> {
    /** REQUIRED without options. Any CSS color: hex (#f0c200), a name, the CSS color functions (rgb(), hsl(), oklch(), color()…) or var(--primary). Anything else (with ;, braces, quotes, a comment or url()) is not written into the style. */
    color: string;
    /** 16, 24, 32, 36 and 40. Always round; the checkerboard shows only under a transparent color. */
    size?: ColorSwatchSize;
    /** The name a screen reader announces ("Aurea yellow"); without it, the color value. With options, the name of the group ("Accent color"), and REQUIRED. */
    label?: string;
}
export interface ColorSwatchOption {
    color: string;
    label?: string;
    disabled?: boolean;
}
export interface ColorSwatchBase {
    size?: ColorSwatchSize;
}
export interface ColorSwatchPickerProps {
    options: readonly (string | ColorSwatchOption)[];
    name: string;
    label: string;
    value?: string;
    defaultValue?: string;
    onChange?: React.ChangeEventHandler<HTMLInputElement>;
    layout?: "grid" | "stack";
    indicator?: ReactNode;
    showLabels?: boolean;
    size?: ColorSwatchSize;
    disabled?: boolean;
    id?: string;
    className?: string;
}
/** A round sample of a color, with a thin inner ring so a color the same as the background still shows, and a checkerboard under a transparent color. With options, a group of swatches to pick one from (a closed palette). */
export declare function ColorSwatch(props: ColorSwatchBase & (ColorSwatchProps | ColorSwatchPickerProps)): React.JSX.Element;
export type ProgressCircleSize = "sm" | "md" | "lg";
export interface ProgressCircleProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    /** From min to max. Left out, the ring spins: nobody knows how much is left. */
    value?: number;
    /** The start. */
    min?: number;
    /** The end. */
    max?: number;
    /** 20, 28, 36: a 4 stroke on a 36 frame, round cap. */
    size?: ProgressCircleSize;
    /** The fill color, the same tones as Progress. */
    tone?: ProgressTone;
    /** REQUIRED. What is in progress ("Uploading the file"). */
    label: string;
}
/** Progress as a ring that fills from the top; without a value it spins. */
export declare function ProgressCircle({ value, min, max, size, tone, label, className, ...props }: ProgressCircleProps): React.JSX.Element;
export {};
