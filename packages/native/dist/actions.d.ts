import * as React from "react";
import { type PressableProps } from "react-native";
import { type AureaIconRegistry, type AureaIcon } from "./icon.js";
import type { AureaTokens } from "./tokens.js";
export type AureaButtonAppearance = "solid" | "outline" | "ghost" | "link" | "nav" | "soft";
export type AureaButtonVariant = "primary" | "secondary" | "tertiary" | "outline" | "ghost" | "primary-outline" | "primary-ghost" | "danger" | "danger-outline" | "danger-ghost" | "link" | "link-primary" | "link-danger" | "nav" | "danger-soft";
export type AureaButtonTone = "neutral" | "brand" | "danger" | "success" | "warning" | "info";
export type AureaButtonSize = "xs" | "sm" | "md" | "lg" | "xl";
export interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
    children?: React.ReactNode;
    /** A shortcut for the (appearance, tone) pair; the two-axis API is appearance + tone. `secondary` is the neutral fill with the emphasis label (the brand color in the dark theme, the text color in the light one); `tertiary` the neutral fill with the plain label. With no variant, appearance or tone, the button is `primary`; passing only `appearance` or only `tone` keeps the other axis at the neutral fill. */
    variant?: AureaButtonVariant;
    /** How much weight the box carries. nav is an appearance of its own (a navigation item), not a tone. soft is the tone's light background with the tone's text. */
    appearance?: AureaButtonAppearance;
    /** What the color means. Every tone works with every appearance, filled included — each has its own color and text pair per theme. */
    tone?: AureaButtonTone;
    /** Height comes from the density tokens; the pill radius never changes. */
    size?: AureaButtonSize;
    /** Glyph before the label — an icon name, as on the Icons page, or the app’s own drawing (a component that returns its <svg>), as Icon and IconButton take. */
    leadingIcon?: AureaIcon;
    /** Glyph after the label — a name, or the app’s own drawing, as leadingIcon. */
    trailingIcon?: AureaIcon;
    /** A free slot before the label, ahead of `leadingIcon`: the logo of a service (“Sign in with …”), an image from the app. Aurea does not tint what goes in, so a third-party mark keeps its own color. The same name as on native. */
    leading?: React.ReactNode;
    /** The same free slot after the label, after `trailingIcon`: a count, a badge. */
    trailing?: React.ReactNode;
    icons?: AureaIconRegistry;
    /** Stretches to the container. Only the width changes — the pill radius is invariant. */
    fullWidth?: boolean;
    /** Renders an <a> with the same skin. A button that navigates is a link. */
    href?: string;
    /** Less weight: muted text one step smaller (12 on sm) — a site header's tool button. The box and the background stay the appearance's: use it with tertiary, ghost or outline, not with the primary button, where muted letters cannot be read on the brand color. */
    quiet?: boolean;
    /** In a row (Cluster), takes an equal share with the other buttons that also grow. `fullWidth` asks for the whole line instead. */
    grow?: boolean;
    /** The button never gets narrower than it has been: the label changes (Subscribe → Subscribed) and the width stays, so the form around it does not move. A wider label grows on the spring. */
    keepWidth?: boolean;
    /** Shows the spinner in place of the leading icon, sets aria-busy and blocks interaction. The label stays. On the web a busy button KEEPS FOCUS: it is aria-disabled, not disabled, and the component blocks every activation (click, Enter, Space, form submission, onPress, onHoldConfirm and whatever a menu or dialog trigger puts on it); hover and focus still reach a Tooltip. In tests, expect aria-disabled="true", not toBeDisabled(). Only the server-rendered HTML, before React hydrates, uses disabled. On native the same: the spinner takes the icon color and size, the press is blocked and the screen reader hears busy. */
    loading?: boolean;
    /** The label while busy. Without it, the label stays, as always. With a string, it takes the place of the children while loading ("Saving…"): only the letters that change rise in, and the width follows on a spring. false: the label leaves and the button folds into a circle with only the spinner (the width springs to the height); the screen reader still hears the button's name. No effect with fullWidth or grow. Web and native. */
    loadingText?: string | false;
    pressed?: boolean;
    /** Hold to confirm: the button acts only after it is held — mouse, finger, Space or Enter. It fills while held; releasing early springs back and shakes. When the hold completes, this is called (a plain click does nothing). The label after confirming is the app's: change the children, and the leadingIcon to `check`, which draws itself. On native, it vibrates. */
    onHoldConfirm?: () => void;
    /** How long to hold, in milliseconds. */
    holdDuration?: number;
    /** The confirmed state, controlled: `false` empties the button again. Without it, the button confirms once. */
    holdConfirmed?: boolean;
    /** The button shares. It asks the browser whether it can share this link (navigator.canShare) — detecting the capability, not guessing the device. If it can (phones; Chrome, Edge and Safari on desktop), the device's share sheet opens, and cancelling is not an error. If it cannot, it copies the link and shows "Link copied" anchored to the button, at the button's size. If the copy fails, it says so and shows the link selected. The notice speaks to the screen reader. Without url, it is the page's address. Needs the AureaProvider (or aurea.js on the page) to give the notice; it emits [data-aurea-share], which aurea.js also reads. Only on a <button> (ignored with href or render). On native, the same name opens the system share sheet. */
    share?: AureaShareData;
    /** A finish the app chooses: under the primary button, a soft glow in its own color at 40%. Focus is still the ring. Writes data-glow; the same attribute on a container (or <html>) covers the buttons inside, and glow={false} takes one out. On any other button it draws nothing. Web and native. */
    glow?: boolean;
    /** A finish the app chooses: around a soft-filled button (soft and outline appearances), its tone at 30%, inside the edge. It is a line — the named exception to "no line", only when chosen. Writes data-ring, with the same container rule as glow. On native, the outline appearance (the tone at 16%). On any other button it draws nothing. */
    ring?: boolean;
}
export interface AureaShareData {
    url?: string;
    title?: string;
    text?: string;
}
/** Trigger for an action or navigation. The primary interactive control. A one-word label that changes morphs: only the letters that change rise in (from a blur, on the web), and the width follows on a spring. */
export declare function Button(props: ButtonProps): React.JSX.Element;
export interface LinkButtonProps extends Omit<ButtonProps, "variant" | "appearance" | "fullWidth" | "glow" | "ring" | "loading" | "loadingText" | "keepWidth"> {
}
/** A text button that sits flush with the text around it, with no box: "Choose by brand", "Add it by hand". Native only; on the web, Button with variant="link". */
export declare function LinkButton(props: LinkButtonProps): React.JSX.Element;
export interface IconButtonBase extends Omit<ButtonProps, "children" | "leadingIcon" | "trailingIcon" | "leading" | "trailing" | "loadingText" | "onHoldConfirm" | "holdDuration" | "holdConfirmed" | "keepWidth"> {
    label: string;
}
export type IconButtonProps = IconButtonBase & ({
    name: AureaIcon;
    /** Glyph, an icon name as on the Icons page — or the app's own drawing (a component that returns its <svg>), as Icon takes. Same name on native, where `name` is also accepted (the older name). */
    icon?: undefined;
} | {
    /** Glyph, an icon name as on the Icons page — or the app's own drawing (a component that returns its <svg>), as Icon takes. Same name on native, where `name` is also accepted (the older name). */
    icon: AureaIcon;
    name?: undefined;
});
/** Icon-only button with a required accessible label. */
export declare function IconButton({ icon, name, ...props }: IconButtonProps): React.JSX.Element;
export declare function folgaDoToque(t: AureaTokens, size?: AureaButtonSize): number;
export interface ThemeToggleProps extends Omit<IconButtonBase, "label" | "onPress" | "variant" | "appearance" | "tone" | "share" | "glow" | "ring" | "href" | "loading" | "quiet" | "grow" | "fullWidth"> {
    /** light-dark is the button that flips the theme. light-dark-system is the three-way switch — light, dark and system (follow the computer, and change with it): a radio group of three icon options, the chosen one filled. */
    mode?: "light-dark" | "light-dark-system";
}
/** The light/dark switch, with color in the glyph: a dark moon in the light theme, the brand yellow sun in the dark one. */
export declare function ThemeToggle({ mode, ...props }: ThemeToggleProps): React.JSX.Element;
export interface CloseButtonProps {
    /** The accessible name. Defaults to "Close" ("Fechar" in ptBR); pass what closes when there is more than one on the screen, e.g. "Close notice". */
    label?: string;
    /** What closing does — the same name on the web and on native. onClick still works, as an alias; with both, both run, onPress first. */
    onPress?: PressableProps["onPress"];
    /** Disables the button; it leaves the focus order. */
    disabled?: boolean;
    icons?: AureaIconRegistry;
    /** Replaces the X. Keep it a 16 glyph. */
    children?: React.ReactNode;
    testID?: string;
}
/** The round close button: a 24 circle on the neutral fill with a 16 X in the Bold stroke, named "Close" by itself. */
export declare function CloseButton({ label, onPress, disabled, icons, children, testID }: CloseButtonProps): React.JSX.Element;
