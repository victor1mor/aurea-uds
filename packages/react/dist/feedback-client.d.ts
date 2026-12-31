import { type Responsive } from "./pure.js";
import React, { type HTMLAttributes, type RefAttributes, type ReactNode } from "react";
import { type UniversalState } from "./internal.js";
import { type IconName } from "./system.js";
import { type OverlaySide } from "./overlays.js";
export type StatusVariant = "neutral" | "online" | "offline" | "busy" | "away" | "running" | "success" | "warning" | "danger" | "info";
/** Operational condition of a thing: a colored dot plus a readable label. */
export declare function Status({ variant: variantAntigo, tone, state, children, className, ...props }: HTMLAttributes<HTMLSpanElement> & RefAttributes<HTMLSpanElement> & {
    /** Which condition, and therefore which dot. The operational names (online/busy/away) and the semantic ones (success/warning/danger) map to the same theme-aware tokens — pick the vocabulary of your domain. */
    tone?: StatusVariant;
    /** @deprecated use `tone`. Still works, as an alias; with both, `tone` wins. */
    variant?: StatusVariant;
    /** Universal state (Part J) — an axis of its own alongside `variant`: the variant is the color of the dot, the state is the condition. It sets `data-state` and, when no `variant` is given, derives one: `offline` keeps the hollow dot it has always had, the other six fall back to severity. With no children the label comes from the shared string table, so the same condition reads the same on every screen. */
    state?: UniversalState;
}): React.JSX.Element;
export type AlertVariant = "neutral" | "info" | "success" | "warning" | "danger" | "brand" | "accent";
/** Inline message that stays in context. */
export declare function Alert({ variant, tone, state, title, icon, onDismiss, action, appearance, children, className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    /** Tone and, with it, the live region: `danger` renders role="alert", which interrupts the screen reader; the others render role="status", which waits for a pause. `neutral` (the default) paints the icon and the title in the text color. `accent` uses Aurea's link color. The state color paints the icon and the title, on the card surface. Color is never the only signal — what carries the meaning is the text. `brand` is the same notice as `accent`, which still works, as an alias. */
    tone?: AlertVariant;
    /** @deprecated use `tone`. Still works, as an alias; with both, `tone` wins. */
    variant?: AlertVariant;
    /** Universal state (Part J) — an axis of its own alongside `variant`, because the two answer different questions: `variant` is how serious this is, `state` is what is happening. Merging them would put “out of date” next to “danger” and force the caller to pick one. It sets `data-state`, derives the severity when no `variant` is given — waiting states inform, the rest warn, and none of the seven is `danger`, because in all seven the screen still works — and supplies the message when there are no children. */
    state?: UniversalState;
    /** Rendered as a <strong> above the body. Optional on purpose: a one-line alert reads better without one. */
    title?: ReactNode;
    /** Overrides the glyph. The icon is a FUNCTION of the variant by default, because a system that makes you remember which glyph means "danger" ends up with four answers to the same question. */
    icon?: IconName;
    /** Shows the X (the CloseButton) and is called when it is pressed. */
    onDismiss?: () => void;
    /** The skin. card is the card surface with its shadow, the state color on the icon and the title. soft is the state color at 14% behind the whole alert, no shadow, with the body in the text color at 16 and the title in bold. Under the Aurea Ember brand, soft keeps the card skin. Web and React Native. */
    appearance?: "card" | "soft";
    /** The alert's button (Upgrade, Undo): after the text and before the X, in the middle; on a phone (below 640) it goes under the text, in the same column. On React Native it always sits under the text, in its column, outside the group the screen reader reads as one. */
    action?: ReactNode;
}): React.JSX.Element;
export type BannerVariant = "info" | "success" | "warning" | "danger" | "consent";
export interface ConsentCategory {
    id: string;
    label: ReactNode;
    description?: ReactNode;
    required?: boolean;
}
export type ConsentChoice = Record<string, boolean>;
export type ConsentAction = "accept-all" | "reject" | "custom";
export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, "title">, RefAttributes<HTMLDivElement> {
    /** The color of the banner: info, success, warning or danger. */
    tone?: Exclude<BannerVariant, "consent">;
    /** The kind of banner: `consent` is the cookie notice. For the color, use `tone`; a color written here still works, as an alias (with both, `tone` wins). */
    variant?: BannerVariant;
    /** Universal state (Part J) — same axis and same derivation as on Alert: `variant` is severity, `state` is the condition. It sets `data-state`, picks the severity when no `variant` is given, and supplies the message when there are no children. A banner is the page-width place to say “no connection” or “working with reduced capability”, which is why it carries the same vocabulary as the inline alert instead of a second one. */
    state?: UniversalState;
    /** Rendered as a <strong> above the body. On consent it is the h2 that names the region; without it, the strings' consentTitle. */
    title?: ReactNode;
    /** Glyph in the leading column. Leave it out and the column still holds its place — an empty span keeps the three-column grid — so banners stacked together stay aligned. */
    icon?: IconName;
    /** Passing it is what draws the close button. Without it the banner cannot be dismissed, which is the right default for something the reader has to see. On consent it is the "Hide this message" button of the confirmation; without it the notice hides itself. */
    onDismiss?: () => void;
    /** Only on consent: the categories of the preferences window, in order — {id, label, description?, required?}. Required ones are always on and have no switch; the others start OFF. */
    categories?: ConsentCategory[];
    /** Only on consent: the choice already stored, {[id]: boolean}, so the person can come back and change it — show the notice again from a "Cookie settings" link. Without it, only the required categories are on. */
    value?: ConsentChoice;
    /** Only on consent: the choice made, for the app to store and obey. Required categories always come as true. */
    onConsent?: (choice: ConsentChoice, action: ConsentAction) => void;
    /** Only with variant="consent": where the cookie preferences open. dialog, the preferences window. inline, the notice itself turns into the preferences panel in place: the height follows on a spring, the new face rises in, focus moves to the panel title, and Escape goes back to the notice. */
    preferences?: "dialog" | "inline";
    /** A ring that counts, in place of the icon — the trial notice: days left out of the trial length. It springs to each new value and takes the color of the variant. label is the name a screen reader announces. */
    progress?: {
        value: number;
        max: number;
        label: string;
    };
    /** Messages shown one at a time, in place of children — the announcement bar. The next rises from below (the previous from above) and the height follows on a spring. The bar stops announcing each change to screen readers. Hover, focus inside or the pause button hold the current message. With reduced motion, nothing rotates on its own. */
    messages?: ReactNode[];
    /** With messages: how long each message stays, in milliseconds. The ring around the pause button counts this time. */
    interval?: number;
    /** With messages: shows previous, pause (with the ring that counts the time of the message) and next. */
    controls?: boolean;
    /** A live countdown to this moment (a Date or milliseconds since 1970), after the text: days, then hours, minutes and seconds. The digits that change roll down. It is a timer (role="timer"): screen readers do not hear every second. On the server, nothing is written. */
    countdown?: Date | number;
    /** Called once, when the countdown reaches zero. */
    onCountdownEnd?: () => void;
}
/** Prominent message spanning a wide region. variant="consent" is the cookie notice, with the preferences window (or, with preferences="inline", the panel in place). progress adds the ring of a trial notice; messages makes it an announcement bar; countdown adds a live countdown. */
export declare function Banner(props: BannerProps): React.JSX.Element;
export type SpinnerSize = "sm" | "md" | "lg" | "xl";
/** Indeterminate activity indicator for a wait with no known end. */
export declare function Spinner({ size, label, decorative, className, ...props }: HTMLAttributes<HTMLSpanElement> & RefAttributes<HTMLSpanElement> & {
    /** 16, 24, 32, 40. The component default is md, 24; the bare glyph inside a button stays 16. */
    size?: Responsive<SpinnerSize>;
    /** What is being waited for. Announced by screen readers. */
    label?: string;
    /** Hides it from assistive tech. Use only inside a control that already announces the wait — a Button with `loading` does. */
    decorative?: boolean;
}): React.JSX.Element;
export type DataStateValue = "loading" | "error" | "empty" | UniversalState;
export type DataStateProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & RefAttributes<HTMLDivElement> & {
    /** Leave it out and the children render, plain. THE RULE THAT MATTERS: the three terminal faces (loading, error, empty) replace the content, and every universal state (stale, partial, degraded, offline, waiting_*) does NOT — it keeps the content on screen and puts the notice above it. Showing old data without saying so is worse than showing none, and hiding what the reader already had because it went stale is losing information they were using. This is the same decision DataGrid took. */
    state?: DataStateValue;
    /** Replaces the built-in sentence. Only you know what actually failed — "the billing service is down" beats "this could not be loaded". */
    message?: ReactNode;
    /** The shape of what is coming. The default is a single bar, which is honest but says nothing; a skeleton that mirrors the real layout is what stops the page from jumping when the data lands. */
    skeleton?: ReactNode;
    /** Say what is missing in the words of the thing: "No invoices" beats "No results". */
    emptyTitle?: ReactNode;
    /** Passed through to EmptyState. */
    emptyIcon?: IconName;
    /** The way out of the empty face — usually the button that creates the first one. */
    action?: ReactNode;
    /** REQUIRED. Pass a function when building the content is expensive: in the loading face it is never called, so you do not pay to render what has not arrived. */
    children: ReactNode | (() => ReactNode);
    /** Catches a rendering error inside the region and shows the error face in its place, with a "Try again" button that renders the content again — the rest of the screen stays. Without it, the error goes up as before and can blank the whole page. The message prop also applies to this face. */
    catchErrors?: boolean;
    /** Called once for each error caught by catchErrors, with the error and React's component stack — the place to send it to your error log. */
    onCatch?: (error: unknown, info: React.ErrorInfo) => void;
};
/** One region, four faces: loading, failed, empty, or the content itself. */
export declare function DataState({ catchErrors, onCatch, ...props }: DataStateProps): React.JSX.Element;
/** Placeholder for an empty or zero-result view. */
export declare function EmptyState({ icon, title, titleAs: TitleTag, description, action, state, framed }: {
    /** Glyph above the title, rendered at size xl. Defaults to `document--blank`. */
    icon?: IconName;
    /** What is not here. Required: an empty state without a sentence is a blank area. */
    title: ReactNode;
    /** The heading level belongs to the DOCUMENT, not to the component. Frozen at h3, an empty state at the top of a page jumps h1 → h3 and axe fails heading-order. Pass `p` when it is not a heading at all. */
    titleAs?: "h2" | "h3" | "h4" | "p";
    /** One line on why it is empty, or on what fills it. */
    description?: ReactNode;
    /** The way out — usually a Button. An empty state with nothing to do next is a dead end. */
    action?: ReactNode;
    /** Universal state (Part J). It derives no color on purpose — an empty view is already neutral, and coloring it would be an alarm where there is only absence. What it does is set `data-state` and supply the default description, so “no connection” is not seven different sentences on seven screens. */
    state?: UniversalState;
    /** Puts the icon inside a round frame of 64. On the web it is off unless you ask for it; on native it is on, and `framed={false}` shows the icon alone, as the web does by default. */
    framed?: boolean;
}): React.JSX.Element;
export interface NotificationItem {
    id: string;
    title: ReactNode;
    description?: ReactNode;
    time?: ReactNode;
    icon?: IconName;
    read?: boolean;
    group?: string;
    onPress?: () => void;
    onClick?: () => void;
}
/** Inbox surface aggregating notifications. */
export declare function NotificationCenter({ items, onItemPress, onItemClick, onMarkAllRead, label, icon, side }: {
    /** The feed, as data: {id, title, description?, time?, icon?, read?, group?, onPress?, onClick?} — onClick is an alias of onPress. Read and unread are yours — the panel is presentational. So is the order: groups are formed in order of first appearance and never re-sorted. */
    items: NotificationItem[];
    /** Fires for every item. An item that has neither this nor its own onPress or onClick renders as a <div>, not a button — nothing that does nothing is focusable. */
    onItemPress?: (item: NotificationItem) => void;
    /** @deprecated use `onItemPress`. Still works, as an alias; with both, both run. */
    onItemClick?: (item: NotificationItem) => void;
    /** Draws the mark-all action, and only while something is unread. */
    onMarkAllRead?: () => void;
    /** Accessible name of the trigger and of the panel. The unread count is appended to the trigger's name, so it is heard and not only seen. */
    label?: string;
    /** Glyph on the trigger. */
    icon?: IconName;
    /** Which side the panel opens on. It flips on its own when there is no room. */
    side?: OverlaySide;
}): React.JSX.Element;
