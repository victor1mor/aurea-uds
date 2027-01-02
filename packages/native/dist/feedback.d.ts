import * as React from "react";
import { Animated, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { type IconName, type AureaIcon } from "./icon.js";
import { type AureaUniversalState } from "./strings.js";
export type AureaSpinnerSize = "sm" | "md" | "lg" | "xl";
export interface SpinnerProps {
    /** 16, 24, 32, 40. The component default is md, 24; the bare glyph inside a button stays 16. */
    size?: AureaSpinnerSize;
    /** What is being waited for. Announced by screen readers. */
    label?: string;
    /** Hides it from assistive tech. Use only inside a control that already announces the wait — a Button with `loading` does. */
    decorative?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Indeterminate activity indicator for a wait with no known end. */
export declare function Spinner({ size, label, decorative, style, testID }: SpinnerProps): React.JSX.Element;
export type AureaSkeletonAnimation = "pulse" | "none";
export interface SkeletonProps {
    /** The width of the box, as a CSS length — a token, rem or a percentage ("60%"). Without it, the available width. The native package takes a number of points. */
    width?: number | `${number}%`;
    /** The height of the box, as a CSS length ("0.875rem", "var(--space-12)"). Without it, one line of text. The native package takes a number of points. */
    height?: number;
    /** The corner of the box: sm (the usual one), control (the capsule) or card. The native package takes a number. */
    radius?: number;
    /** The usual way to give it width and height for a one-off. Every other div attribute passes through as well. */
    style?: StyleProp<ViewStyle>;
    testID?: string;
    /** false swaps the box for the real content (children). The box and the content take turns in the same place. The same prop as the native package. */
    loading?: boolean;
    /** @deprecated use `loading`. Still works, as an alias; with both, `loading` wins. */
    isLoading?: boolean;
    children?: React.ReactNode;
    /** pulse or none. With reduced motion requested by the system, it never pulses. */
    animation?: AureaSkeletonAnimation;
}
export interface GrupoDeEsqueletoValor {
    isLoading: boolean;
    animation: AureaSkeletonAnimation;
    fase: Animated.Value;
    vez: () => number;
}
export declare const GrupoDeEsqueleto: React.Context<GrupoDeEsqueletoValor | null>;
export declare function usePulsoDoEsqueleto(ativo: boolean): Animated.Value;
export declare function useFaseDoEsqueleto(ativo: boolean): Animated.Value;
export declare function ondaDoEsqueleto(fase: Animated.Value, vez: number, passo: number): Animated.Interpolation<0.55 | 1>;
/** Placeholder shown while content loads. */
export declare function Skeleton({ width, height, radius, style, testID, loading, isLoading: isLoadingAntigo, children, animation }: SkeletonProps): React.JSX.Element;
export type AureaProgressTone = "brand" | "neutral" | "success" | "warning" | "danger" | "info";
export interface ProgressProps {
    /** Percentage, 0 to 100. Clamped once and used for both the fill and aria-valuenow, so what is drawn and what is announced cannot drift apart. Without a value the bar is indeterminate: a piece two fifths wide runs across the track in 1.5 s, instead of a 0% that reads as stalled. With reduced motion it does not run: the whole bar, dimmed, never a still piece that would read as 40% done. */
    value?: number;
    /** Accessible name of the bar. Not drawn. Without it the screen reader announces a bare number with no subject. */
    label?: string;
    /** Supporting text above the track, on the end side: speed, time left, bytes. Small, muted, tabular figures. As text it also becomes aria-valuetext; anything else (a link) stays where it is for the screen reader to reach. */
    detail?: React.ReactNode;
    /** What the fill color means — the same closed list as Button's tone. Paused is neutral; failed is danger. Every tone keeps 3:1 against the track in both themes, except brand in the light theme (the brand gold is a fill). */
    tone?: AureaProgressTone;
    /** shows the label above the bar, at the start. Without it, label only names the bar for screen readers. */
    showLabel?: boolean;
    /** shows the value ("60%") above the bar, at the end, when there is no detail. */
    showValue?: boolean;
    /** The track: 4, 8 or 12 thick. */
    size?: "sm" | "md" | "lg";
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Progress bar: determinate, or indeterminate when the total is not known yet, with a supporting detail and a tone. */
export declare function Progress({ value, label, detail, tone, showLabel, showValue, size, style, testID }: ProgressProps): React.JSX.Element;
export type AureaAlertVariant = "neutral" | "info" | "success" | "warning" | "danger" | "brand";
/** The icon Alert shows for each variant when you do not pass one. */
export declare const ALERT_ICONS: Readonly<Record<AureaAlertVariant, IconName>>;
/** @deprecated Old name of `ALERT_ICONS`. It still works; it is the same value. */
export declare const ICONE_DA_VARIANTE: Readonly<Record<AureaAlertVariant, IconName>>;
export interface AlertProps extends ViewProps {
    /** Tone and, with it, the live region: `danger` renders role="alert", which interrupts the screen reader; the others render role="status", which waits for a pause. `neutral` (the default) paints the icon and the title in the text color. `accent` uses Aurea's link color. The state color paints the icon and the title, on the card surface. Color is never the only signal — what carries the meaning is the text. `brand` is the same notice as `accent`, which still works, as an alias. */
    tone?: AureaAlertVariant;
    /** @deprecated use `tone`. Still works, as an alias; with both, `tone` wins. */
    variant?: AureaAlertVariant;
    /** Universal state (Part J) — an axis of its own alongside `variant`, because the two answer different questions: `variant` is how serious this is, `state` is what is happening. Merging them would put “out of date” next to “danger” and force the caller to pick one. It sets `data-state`, derives the severity when no `variant` is given — waiting states inform, the rest warn, and none of the seven is `danger`, because in all seven the screen still works — and supplies the message when there are no children. */
    state?: AureaUniversalState;
    /** Rendered as a <strong> above the body. Optional on purpose: a one-line alert reads better without one. */
    title?: React.ReactNode;
    /** Overrides the glyph. The icon is a FUNCTION of the variant by default, because a system that makes you remember which glyph means "danger" ends up with four answers to the same question. */
    icon?: AureaIcon;
    /** Shows the X (the CloseButton) and is called when it is pressed. */
    onDismiss?: () => void;
    /** The skin. card is the card surface with its shadow, the state color on the icon and the title. soft is the state color at 14% behind the whole alert, no shadow, with the body in the text color at 16 and the title in bold. Under the Aurea Ember brand, soft keeps the card skin. Web and React Native. */
    appearance?: "card" | "soft";
    /** The alert's button (Upgrade, Undo): after the text and before the X, in the middle; on a phone (below 640) it goes under the text, in the same column. On React Native it always sits under the text, in its column, outside the group the screen reader reads as one. */
    action?: React.ReactNode;
    /** The message. An Alert stays in the reading flow, in context — a page-width warning is a Banner and a transient one is a Toast. */
    children?: React.ReactNode;
}
/** Inline message that stays in context. */
export declare function Alert({ variant, tone, state, title, icon, onDismiss, appearance, action, children, style, accessibilityLabel, accessibilityHint, ...rest }: AlertProps): React.JSX.Element;
export interface EmptyStateProps {
    /** Glyph above the title, rendered at size xl. Defaults to `document--blank`. */
    icon?: AureaIcon;
    /** What is not here. Required: an empty state without a sentence is a blank area. */
    title: React.ReactNode;
    /** One line on why it is empty, or on what fills it. */
    description?: React.ReactNode;
    /** The way out — usually a Button. An empty state with nothing to do next is a dead end. */
    action?: React.ReactNode;
    /** Universal state (Part J). It derives no color on purpose — an empty view is already neutral, and coloring it would be an alarm where there is only absence. What it does is set `data-state` and supply the default description, so “no connection” is not seven different sentences on seven screens. */
    state?: AureaUniversalState;
    /** Puts the icon inside a round frame of 64. On the web it is off unless you ask for it; on native it is on, and `framed={false}` shows the icon alone, as the web does by default. */
    framed?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Placeholder for an empty or zero-result view. */
export declare function EmptyState({ icon, title, description, action, state, framed, style, testID, }: EmptyStateProps): React.JSX.Element;
export type AureaDataStateValue = "loading" | "error" | "empty" | AureaUniversalState;
export interface DataStateProps extends Omit<ViewProps, "children"> {
    /** Leave it out and the children render, plain. THE RULE THAT MATTERS: the three terminal faces (loading, error, empty) replace the content, and every universal state (stale, partial, degraded, offline, waiting_*) does NOT — it keeps the content on screen and puts the notice above it. Showing old data without saying so is worse than showing none, and hiding what the reader already had because it went stale is losing information they were using. This is the same decision DataGrid took. */
    state?: AureaDataStateValue;
    /** Replaces the built-in sentence. Only you know what actually failed — "the billing service is down" beats "this could not be loaded". */
    message?: React.ReactNode;
    /** The shape of what is coming. The default is a single bar, which is honest but says nothing; a skeleton that mirrors the real layout is what stops the page from jumping when the data lands. */
    skeleton?: React.ReactNode;
    /** Say what is missing in the words of the thing: "No invoices" beats "No results". */
    emptyTitle?: React.ReactNode;
    /** Passed through to EmptyState. */
    emptyIcon?: AureaIcon;
    /** The way out of the empty face — usually the button that creates the first one. */
    action?: React.ReactNode;
    /** REQUIRED. Pass a function when building the content is expensive: in the loading face it is never called, so you do not pay to render what has not arrived. */
    children: React.ReactNode | (() => React.ReactNode);
    /** Catches a rendering error inside the region and shows the error face in its place, with a "Try again" button that renders the content again — the rest of the screen stays. Without it, the error goes up as before and can blank the whole page. The message prop also applies to this face. */
    catchErrors?: boolean;
    /** Called once for each error caught by catchErrors, with the error and React's component stack — the place to send it to your error log. */
    onCatch?: (error: unknown, info: React.ErrorInfo) => void;
}
/** One region, four faces: loading, failed, empty, or the content itself. */
export declare function DataState({ catchErrors, onCatch, ...props }: DataStateProps): React.JSX.Element;
