import * as React from "react";
import { type ImageSourcePropType, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { type TomDeCor } from "./estilos.js";
import { type AureaUniversalState } from "./strings.js";
import type { AureaTokens } from "./tokens.js";
export type AureaBadgeCategory = "red" | "orange" | "green" | "teal" | "cyan" | "blue" | "violet" | "pink";
export type AureaBadgeState = "running" | "paused" | "offline" | "review";
export type AureaBadgeTone = TomDeCor | "brand" | AureaBadgeCategory;
export type AureaBadgeEmphasis = "soft" | "outline" | "solid" | "flat";
export type AureaBadgeSize = "xs" | "sm" | "md" | "lg";
export type AureaBadgeAnchor = "top-end" | "top-start" | "bottom-end" | "bottom-start";
export type AureaBadgeFit = "auto" | "content";
/** The number a badge shows: the count, or "max+" above max (99 by default). */
export declare const formatBadgeCount: (count: number, max?: number) => string;
/** @deprecated Old name of `formatBadgeCount`. It still works; it is the same function. */
export declare const formatarContagem: typeof formatBadgeCount;
export interface BadgeProps extends ViewProps {
    /** The color, with the native package's name — the same names on web and native. The same axis as variant; it wins when both are given. `brand` is the name of the yellow, as in `Button`; `primary` still works, as an alias. */
    tone?: AureaBadgeTone | AureaBadgeState;
    /** How loud the tone is. `soft` is the tinted pill you already know; `outline` is contour only; `solid` fills with the accent and is what a notification counter wants. All 36 combinations of variant × emphasis × theme were measured for contrast — the lowest is 5.6:1, and the skin spec keeps it that way. flat is the soft tone without the line around it. */
    emphasis?: AureaBadgeEmphasis;
    /** `md` is the historical size and did not move, so nothing that already uses Badge changed. `xs` (16px, borderless) is the counter that rides on an icon — it is what BottomNav asks for; `sm` sits between them; `lg` is for a standalone label. Every size is its OWN class, never a contextual override: `geometry.spec` holds `.badge` to one height per page, and a rule that shrank it by context reproved — correctly. ANCHORED (with `anchor`), the badge is the 16px counter until you choose a size: then `sm` is 16, `md` 28 and `lg` 32, as in the native package, with a single digit drawn as a circle. */
    size?: AureaBadgeSize;
    /** A status dot before the text, inheriting the current color. With `anchor` and nothing to show, the dot IS the badge — the plain 8px mark that means "something new". */
    dot?: boolean;
    /** A glyph before or after the text. They take a NODE, not an icon name, and that is a boundary decision, not laziness: Icon reads the sprite through a hook, so importing it here would drag this module to the client and undo the 118.5 KB that keeping it on the server saved. */
    leading?: React.ReactNode;
    /** A glyph before or after the text. They take a NODE, not an icon name, and that is a boundary decision, not laziness: Icon reads the sprite through a hook, so importing it here would drag this module to the client and undo the 118.5 KB that keeping it on the server saved. */
    trailing?: React.ReactNode;
    /** Numeric content. Over `max` it reads `99+`. Zero hides itself unless `showZero`, because an empty inbox does not deserve a mark. `formatBadgeCount(count, max)` is exported so the accessible name can say the same string the eye sees. */
    count?: number;
    /** Numeric content. Over `max` it reads `99+`. Zero hides itself unless `showZero`, because an empty inbox does not deserve a mark. `formatBadgeCount(count, max)` is exported so the accessible name can say the same string the eye sees. */
    max?: number;
    /** Numeric content. Over `max` it reads `99+`. Zero hides itself unless `showZero`, because an empty inbox does not deserve a mark. `formatBadgeCount(count, max)` is exported so the accessible name can say the same string the eye sees. */
    showZero?: boolean;
    /** `content` keeps the badge as wide as its text even inside a column. The default follows the container, and that was measured: `.stack` declares no `align-items`, so a badge inside it stretches (300 px in a 300 px column, 55 px loose in a block). Implemented as `inline-size: fit-content`, not `align-self`, so a badge in a row keeps its vertical centring. Ignored with `anchor`. The native Badge takes the same prop. */
    fit?: AureaBadgeFit;
    /** Switches to the OVERLAY shape: `children` becomes the thing being decorated (a bell, an avatar, a menu row) and the badge hangs off that corner. Without it, `children` is the pill's content and nothing about the old usage changes. */
    anchor?: AureaBadgeAnchor;
    /** `circle` pulls the badge 14% back into the corner. Without it a counter on a round avatar floats off the edge. */
    anchorShape?: "square" | "circle";
    /** What the overlay shows when it is not a number. Named after a reference library's prop and not `content`, which collides with the HTML attribute of that name. */
    badgeContent?: React.ReactNode;
    /** Hides the overlay without moving the child. Use it when the count is loading rather than absent. */
    invisible?: boolean;
    /** A finish the app chooses: around a badge that is not solid, its tone at 30%, inside the edge — it never changes the size. It is a line — the named exception to "no line", only when chosen. Writes data-ring; the same attribute on a container (or <html>) covers the badges inside, and ring={false} takes one out. On solid it draws nothing. Web and native. */
    ring?: boolean;
    /** A round picture at the start — an avatar or a flag. Empty alt when it is decorative, which is the usual case beside a name. */
    image?: ImageSourcePropType | string;
    /** A round picture at the start — an avatar or a flag. Empty alt when it is decorative, which is the usual case beside a name. */
    imageAlt?: string;
    /** The label — or, with `anchor`, the element being decorated. Short by construction: it is a pill, and a badge that wraps to a second line is a sentence in the wrong component. */
    children?: React.ReactNode;
}
export declare const LETRA_DO_SELO: (t: AureaTokens, size: string) => {
    fontSize: number;
    lineHeight: number;
};
/** Short metadata label or status marker. */
export declare function Badge({ tone: tomPedido, emphasis, size, dot, count, max, showZero, leading, trailing, fit, anchor, anchorShape, badgeContent, invisible, ring, image, imageAlt, children, style, ...rest }: BadgeProps): React.JSX.Element;
export type ChipProps = BadgeProps;
/** Another name for Badge, for those who know this piece as a chip. Identical in everything: the same props, the same look, the same behavior. */
export declare function Chip(props: BadgeProps): React.JSX.Element;
export declare const coresDaCategoria: (t: AureaTokens) => Record<AureaBadgeCategory, [string, string]>;
export type AureaStatusVariant = "neutral" | "online" | "offline" | "busy" | "away" | "running" | "success" | "warning" | "danger" | "info";
export interface StatusProps extends ViewProps {
    /** Which condition, and therefore which dot. The operational names (online/busy/away) and the semantic ones (success/warning/danger) map to the same theme-aware tokens — pick the vocabulary of your domain. */
    tone?: AureaStatusVariant;
    /** @deprecated use `tone`. Still works, as an alias; with both, `tone` wins. */
    variant?: AureaStatusVariant;
    /** Universal state (Part J) — an axis of its own alongside `variant`: the variant is the color of the dot, the state is the condition. It sets `data-state` and, when no `variant` is given, derives one: `offline` keeps the hollow dot it has always had, the other six fall back to severity. With no children the label comes from the shared string table, so the same condition reads the same on every screen. */
    state?: AureaUniversalState;
    /** The label, and it is not optional in practice: it is what carries the meaning when the color cannot. */
    children?: React.ReactNode;
}
/** Operational condition of a thing: a colored dot plus a readable label. */
export declare function Status({ variant: variantAntigo, tone, state, children, style, ...rest }: StatusProps): React.JSX.Element;
export type AureaAvatarSize = "sm" | "md" | "lg";
export interface AvatarProps {
    /** The picture with the React Native name: the same as src, and it wins when both are given. */
    source?: ImageSourcePropType | string;
    /** The picture. A broken URL falls back instead of showing the browser's broken-image glyph — measured, it did not before. */
    src?: string;
    /** Empty by default, because an avatar usually sits beside the name it stands for and repeating it is noise. Fill it when the avatar is the only identification. */
    alt?: string;
    /** What shows with no src, or when src fails: initials, an icon, anything. Without it the circle is empty, which is a legitimate placeholder. */
    fallback?: React.ReactNode;
    /** Token scale, not pixels. It shares --control-h-* with the controls, so an avatar next to a button of the same size lines up by construction, and density reaches it. */
    size?: AureaAvatarSize;
    /** The color of the fallback letter or icon — what it means. */
    tone?: AureaAvatarTone;
    /** soft drops the ring and gives the tone's light background. */
    emphasis?: "default" | "soft";
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export type AureaAvatarTone = "neutral" | "brand" | "danger" | "success" | "warning" | "info";
export declare const temFoto: (source: unknown) => boolean;
export declare function useFalhaDaFoto(source: unknown): [boolean, () => void, number];
/** Represents a user or entity with image or initials. */
export declare function Avatar({ source: fonteDoRn, src, alt, fallback, size, tone, emphasis, style, testID }: AvatarProps): React.JSX.Element;
export type AureaKPIDirection = "up" | "down" | "flat";
export type AureaKPITone = "success" | "danger" | "neutral";
export type AureaKPIVariant = "card" | "plain" | "brand";
export interface AureaKPIBar {
    label: string;
    value: React.ReactNode;
    amount: number;
}
export interface KPIProps extends ViewProps {
    /** What is being measured. Sits above the number, in muted text. */
    label: React.ReactNode;
    /** The number itself, already formatted — the component does not format. To keep a currency symbol on the same line as the number in a narrow column, join them with a no-break space (U+00A0): `value={"R$\u00a012,400"}`. `Intl.NumberFormat` with `style: "currency"` already puts one there. A text or number value rolls when it changes: each digit turns the way the number moved, and the columns stop from left to right. At rest it is the same text. It never splits a number: in a narrow card the letters shrink to fit, down to the text size. A number that is still too long for the card needs a wider card or a shorter format, such as 12.3B. */
    value: React.ReactNode;
    /** The change, as a node and not a number: the sign, the unit and the wording belong to the domain, not to a card. */
    trend?: React.ReactNode;
    /** Where the number went. Draws the arrow (trend-up, trend-down, minus), colors the trend and puts a word in front of it for screen readers — so the direction never depends on color alone. */
    direction?: AureaKPIDirection;
    /** The color of the trend. By default up is success, down is danger and flat is neutral; set it when going up is bad (cost, errors). Without direction it paints nothing: color never travels alone. */
    tone?: AureaKPITone;
    /** The word a screen reader hears before the trend. English by default, like every built-in label of the web package; pass it in the language of the page. */
    directionLabel?: string;
    /** `plain` drops the card: the number sits inside a card that already exists, instead of a box inside a box. brand is the yellow card: the brand yellow with the ink and the medium shadow. On React Native too: the label goes semibold in the ink, and the trend takes the ink. */
    variant?: AureaKPIVariant;
    /** Bars under the number, 128 tall, 8 apart, up to 32 wide. Each bar is a button; hovering, focusing or clicking one chooses it, and the reading above says its label and value. On brand, the bars are ink and the chosen one is white; elsewhere, --fill-3 and the text color. On React Native each bar is a radio button; touching one chooses it, and the number above is one stop for the screen reader, the bars the next ones. */
    bars?: readonly AureaKPIBar[];
    /** The bar chosen at the start (its index). */
    defaultBar?: number;
    /** Count up from zero (a stats band). Until the KPI is on screen its digits show as zeros; the first time it appears, the number rises --space-2 and rolls up to the value, and KPIs side by side start one --duration-fast apart. Text or number values only. The screen reader always hears the value; with reduced motion, the value shows still. On React Native it counts when it mounts. */
    countUp?: boolean;
}
/** Single headline metric with optional delta. */
export declare function KPI({ label, value, trend, direction, tone, directionLabel, variant, bars, defaultBar, countUp, style, ...rest }: KPIProps): React.JSX.Element;
