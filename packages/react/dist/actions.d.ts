import React, { type ButtonHTMLAttributes, type HTMLAttributes, type ReactElement, type RefAttributes } from "react";
import { type Orientation, type Responsive } from "./pure.js";
import { type IconName, type AureaIcon } from "./system.js";
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "outline" | "ghost" | "primary-outline" | "primary-ghost" | "danger" | "danger-outline" | "danger-ghost" | "link" | "link-primary" | "link-danger" | "nav" | "danger-soft";
export type ButtonAppearance = "solid" | "outline" | "ghost" | "link" | "nav" | "soft";
export type ButtonTone = "neutral" | "brand" | "danger" | "success" | "warning" | "info";
export type ComponentSize = "xs" | "sm" | "md" | "lg" | "xl";
/** The CSS classes that paint a button for a variant, or for an appearance and a tone. Use it to dress your own button element like Button. With no arguments it is the primary button. */
export declare function buttonSkin(variant?: ButtonVariant, appearance?: ButtonAppearance, tone?: ButtonTone): string;
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, RefAttributes<HTMLButtonElement> {
    /** A shortcut for the (appearance, tone) pair; the two-axis API is appearance + tone. `secondary` is the neutral fill with the emphasis label (the brand color in the dark theme, the text color in the light one); `tertiary` the neutral fill with the plain label. With no variant, appearance or tone, the button is `primary`; passing only `appearance` or only `tone` keeps the other axis at the neutral fill. */
    variant?: ButtonVariant;
    /** How much weight the box carries. nav is an appearance of its own (a navigation item), not a tone. soft is the tone's light background with the tone's text. */
    appearance?: ButtonAppearance;
    /** What the color means. Every tone works with every appearance, filled included — each has its own color and text pair per theme. */
    tone?: ButtonTone;
    /** Height comes from the density tokens; the pill radius never changes. */
    size?: Responsive<ComponentSize>;
    /** Shows the spinner in place of the leading icon, sets aria-busy and blocks interaction. The label stays. On the web a busy button KEEPS FOCUS: it is aria-disabled, not disabled, and the component blocks every activation (click, Enter, Space, form submission, onPress, onHoldConfirm and whatever a menu or dialog trigger puts on it); hover and focus still reach a Tooltip. In tests, expect aria-disabled="true", not toBeDisabled(). Only the server-rendered HTML, before React hydrates, uses disabled. On native the same: the spinner takes the icon color and size, the press is blocked and the screen reader hears busy. */
    loading?: boolean;
    /** Glyph before the label — an icon name, as on the Icons page, or the app’s own drawing (a component that returns its <svg>), as Icon and IconButton take. */
    leadingIcon?: AureaIcon;
    /** Glyph after the label — a name, or the app’s own drawing, as leadingIcon. */
    trailingIcon?: AureaIcon;
    /** Renders an <a> with the same skin. A button that navigates is a link. */
    href?: string;
    /** Stretches to the container. Only the width changes — the pill radius is invariant. */
    fullWidth?: boolean;
    /** The button never gets narrower than it has been: the label changes (Subscribe → Subscribed) and the width stays, so the form around it does not move. A wider label grows on the spring. */
    keepWidth?: boolean;
    /** Less weight: muted text one step smaller (12 on sm) — a site header's tool button. The box and the background stay the appearance's: use it with tertiary, ghost or outline, not with the primary button, where muted letters cannot be read on the brand color. */
    quiet?: boolean;
    /** A free slot before the label, ahead of `leadingIcon`: the logo of a service (“Sign in with …”), an image from the app. Aurea does not tint what goes in, so a third-party mark keeps its own color. The same name as on native. */
    leading?: React.ReactNode;
    /** The same free slot after the label, after `trailingIcon`: a count, a badge. */
    trailing?: React.ReactNode;
    /** In a row (Cluster), takes an equal share with the other buttons that also grow. `fullWidth` asks for the whole line instead. */
    grow?: boolean;
    /** The element drawn instead of the <button>/<a> — your router's link, e.g. render={<Link href="/reports" />}. It receives the button's skin, content (icons, label, shortcut) and attributes; the destination is its own. Disabled or loading, its click is blocked too, like the disabled link. */
    render?: ReactElement;
    /** Link attribute, only with `href`. */
    target?: React.HTMLAttributeAnchorTarget;
    /** Link attribute, only with `href`. */
    rel?: string;
    /** Link attribute, only with `href`. */
    download?: boolean | string;
    /** Shortcut shown as a Kbd inside the button and announced with aria-keyshortcuts. A list (["Ctrl", "K"]) shows one key cap per key and announces the combination (Control+K). */
    kbd?: string | readonly string[];
    /** The press — the same name on the web and on native. It runs on a click and on Enter and Space. onClick still works, as an alias; with both, both run, onPress first. A disabled or loading button runs neither. */
    onPress?: (e: React.MouseEvent<HTMLButtonElement>) => void;
    /** The button shares. It asks the browser whether it can share this link (navigator.canShare) — detecting the capability, not guessing the device. If it can (phones; Chrome, Edge and Safari on desktop), the device's share sheet opens, and cancelling is not an error. If it cannot, it copies the link and shows "Link copied" anchored to the button, at the button's size. If the copy fails, it says so and shows the link selected. The notice speaks to the screen reader. Without url, it is the page's address. Needs the AureaProvider (or aurea.js on the page) to give the notice; it emits [data-aurea-share], which aurea.js also reads. Only on a <button> (ignored with href or render). On native, the same name opens the system share sheet. */
    share?: ButtonShareData;
    /** A finish the app chooses: under the primary button, a soft glow in its own color at 40%. Focus is still the ring. Writes data-glow; the same attribute on a container (or <html>) covers the buttons inside, and glow={false} takes one out. On any other button it draws nothing. Web and native. */
    glow?: boolean;
    /** A finish the app chooses: around a soft-filled button (soft and outline appearances), its tone at 30%, inside the edge. It is a line — the named exception to "no line", only when chosen. Writes data-ring, with the same container rule as glow. On native, the outline appearance (the tone at 16%). On any other button it draws nothing. */
    ring?: boolean;
    /** Hold to confirm: the button acts only after it is held — mouse, finger, Space or Enter. It fills while held; releasing early springs back and shakes. When the hold completes, this is called (a plain click does nothing). The label after confirming is the app's: change the children, and the leadingIcon to `check`, which draws itself. On native, it vibrates. */
    onHoldConfirm?: () => void;
    /** How long to hold, in milliseconds. */
    holdDuration?: number;
    /** The confirmed state, controlled: `false` empties the button again. Without it, the button confirms once. */
    holdConfirmed?: boolean;
    /** The label while busy. Without it, the label stays, as always. With a string, it takes the place of the children while loading ("Saving…"): only the letters that change rise in, and the width follows on a spring. false: the label leaves and the button folds into a circle with only the spinner (the width springs to the height); the screen reader still hears the button's name. No effect with fullWidth or grow. Web and native. */
    loadingText?: string | false;
}
export interface ButtonShareData {
    url?: string;
    title?: string;
    text?: string;
}
/** Trigger for an action or navigation. The primary interactive control. A one-word label that changes morphs: only the letters that change rise in (from a blur, on the web), and the width follows on a spring. */
export declare const Button: React.ForwardRefExoticComponent<Omit<ButtonProps, "ref"> & RefAttributes<HTMLButtonElement>>;
interface ToggleBase {
    pressed?: boolean;
    defaultPressed?: boolean;
    onPressedChange?: (pressed: boolean) => void;
    value?: string;
    icon?: IconName;
    size?: Responsive<Extract<ComponentSize, "sm" | "md" | "lg" | "xl">>;
    disabled?: boolean;
    id?: string;
    className?: string;
    variant?: ToggleVariant;
    pressedStyle?: TogglePressedStyle;
    area?: boolean | "pill";
}
export type ToggleVariant = "default" | "ghost";
export type TogglePressedStyle = "neutral" | "contrast" | "brand";
type ToggleChildren = Exclude<React.ReactNode, boolean | null | undefined>;
export type ToggleProps = ToggleBase & ({
    /** What the toggle shows. With children you may omit label; with no children label is REQUIRED, because a bare icon with no accessible name is a control nobody can announce. The type enforces it — the form without a name does not compile. */
    children: ToggleChildren;
    /** REQUIRED and non-blank when there is no visible text: an icon-only toggle with no name is unusable by screen reader. Since 2026-08-12 the ToggleProps union rejects omitted, boolean and nullish children unless label is present. Blank labels, empty strings, arrays, Fragments and decorative-only elements need a runtime guard because TypeScript/ReactNode cannot encode whether arbitrary content will render text; they emit console.error too. A custom child that receives apparently visible children but discards them remains the consumer's responsibility (AUD-0003). */
    label?: string;
} | {
    /** What the toggle shows. With children you may omit label; with no children label is REQUIRED, because a bare icon with no accessible name is a control nobody can announce. The type enforces it — the form without a name does not compile. */
    children?: never;
    /** REQUIRED and non-blank when there is no visible text: an icon-only toggle with no name is unusable by screen reader. Since 2026-08-12 the ToggleProps union rejects omitted, boolean and nullish children unless label is present. Blank labels, empty strings, arrays, Fragments and decorative-only elements need a runtime guard because TypeScript/ReactNode cannot encode whether arbitrary content will render text; they emit console.error too. A custom child that receives apparently visible children but discards them remains the consumer's responsibility (AUD-0003). */
    label: string;
});
/** Two-state button that stays pressed, for a setting you flip in place. */
export declare function Toggle({ pressed, defaultPressed, onPressedChange, value, icon, label, size: sizePedido, disabled, id, className, children, variant, pressedStyle, area }: ToggleProps): React.JSX.Element;
export interface IconButtonProps extends Omit<ButtonProps, "children" | "onHoldConfirm" | "holdDuration" | "holdConfirmed" | "loadingText" | "leading" | "trailing" | "keepWidth"> {
    /** REQUIRED. Becomes aria-label: an icon with no text has no accessible name without it. */
    label: string;
    /** Glyph, an icon name as on the Icons page — or the app's own drawing (a component that returns its <svg>), as Icon takes. Same name on native, where `name` is also accepted (the older name). */
    icon: AureaIcon;
}
/** Icon-only button with a required accessible label. */
export declare const IconButton: React.ForwardRefExoticComponent<Omit<IconButtonProps, "ref"> & RefAttributes<HTMLButtonElement>>;
export interface CloseButtonProps extends Omit<ButtonProps, "onHoldConfirm" | "holdDuration" | "holdConfirmed" | "loadingText" | "quiet" | "variant" | "appearance" | "tone" | "size" | "loading" | "leadingIcon" | "trailingIcon" | "leading" | "trailing" | "href" | "target" | "rel" | "download" | "render" | "kbd" | "fullWidth" | "grow" | "share" | "glow" | "ring" | "keepWidth"> {
    /** The accessible name. Defaults to "Close" ("Fechar" in ptBR); pass what closes when there is more than one on the screen, e.g. "Close notice". */
    label?: string;
}
/** The round close button: a 24 circle on the neutral fill with a 16 X in the Bold stroke, named "Close" by itself. */
export declare const CloseButton: React.ForwardRefExoticComponent<Omit<CloseButtonProps, "ref"> & RefAttributes<HTMLButtonElement>>;
export interface ThemeToggleProps extends Omit<IconButtonProps, "quiet" | "icon" | "label" | "onClick" | "onPress" | "variant" | "appearance" | "tone" | "href" | "target" | "rel" | "download" | "render" | "kbd" | "loading" | "leadingIcon" | "trailingIcon" | "leading" | "trailing" | "fullWidth" | "grow" | "share" | "glow" | "ring"> {
    /** light-dark is the button that flips the theme. light-dark-system is the three-way switch — light, dark and system (follow the computer, and change with it): a radio group of three icon options, the chosen one filled. */
    mode?: "light-dark" | "light-dark-system";
    /** Web only. How the new theme arrives: `reveal` grows from the button in a circle across the page; `eclipse` crosses the page from left to right; `none` switches at once. Uses the browser's view transition; without it, or with reduced motion, the switch is immediate. Only the toggle button (mode `light-dark`). On both platforms the sun and moon swap with a turn on the firm spring. */
    transition?: "reveal" | "eclipse" | "none";
}
/** The light/dark switch, with color in the glyph: a dark moon in the light theme, the brand yellow sun in the dark one. */
export declare const ThemeToggle: React.ForwardRefExoticComponent<Omit<ThemeToggleProps, "ref"> & RefAttributes<HTMLButtonElement>>;
export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    /** Accessible name of the group. Falls back to the i18n string, but a real name beats a generic one. */
    label?: string;
    /** Stacks the buttons instead of lining them up. Visual only — it changes no order, no semantics and no keyboard — so it resolves in the CSS layer and costs no observer. */
    orientation?: Responsive<Orientation>;
    /** The look of every button inside; a button may set its own. */
    variant?: ButtonVariant;
    /** The size of every button inside; a button may set its own. Accepts a responsive value. */
    size?: Responsive<ComponentSize>;
    /** Fills the parent's width, and the buttons share it equally. */
    fullWidth?: boolean;
    /** Disables every button inside. */
    disabled?: boolean;
    /** Loose capsules with a 4 gap that wrap, instead of joined. */
    detached?: boolean;
}
/** Buttons joined into one capsule — no gap, rounded only at the ends, a hairline between them — that share their variant, size and disabled state. */
export declare function ButtonGroup({ label, orientation, variant, size, fullWidth, disabled, detached, className, ref: deFora, onPointerOver, onPointerLeave, ...props }: ButtonGroupProps): React.JSX.Element;
/** Container of actions with roving-tabindex keyboard navigation. Horizontal, it stays on one line: what does not fit moves to a More menu at the end. */
export declare function Toolbar({ orientation, label, className, pressedStyle, tone, children, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    /** Vertical stacks the buttons and swaps which arrows navigate. */
    orientation?: Responsive<Orientation>;
    /** Accessible name of the toolbar. Two toolbars on a page must not share one. */
    label?: string;
    /** The color of the ON state: brand — the yellow of the primary button, the default — neutral (gray) or contrast (graphite, inverted). Written as data-pressed-style; the same attribute on a container, or on <html>, sets it for every pressed button inside, and a button's own value wins. With the system's "increase contrast", neutral gets a 3:1 outline. For every pressed ToolbarButton inside; each may set its own. */
    pressedStyle?: TogglePressedStyle;
    /** brand is the yellow selection bar ("3 selected", Clear, Remove): the brand yellow, 52 tall, the text in the ink at 600, the ends apart, and the buttons inside white with the ink. */
    tone?: "default" | "brand";
}): React.JSX.Element;
/** Structural grouping of toolbar items. */
export declare function ToolbarGroup({ label, className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    /** Names the sub-group. Without it the group is only visual. */
    label?: string;
}): React.JSX.Element;
/** Visual divider between toolbar groups. */
export declare function ToolbarSeparator({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
export interface ToolbarButtonProps extends Omit<ButtonProps, "share" | "onHoldConfirm" | "holdDuration" | "holdConfirmed" | "leading" | "trailing"> {
    /** Toggle inside the toolbar (bold, italic), announced as aria-pressed, not a variant. Button and IconButton have no pressed; a button that stays on outside a toolbar is a Toggle. */
    pressed?: boolean;
    /** The color of the ON state: brand — the yellow of the primary button, the default — neutral (gray) or contrast (graphite, inverted). Written as data-pressed-style; the same attribute on a container, or on <html>, sets it for every pressed button inside, and a button's own value wins. With the system's "increase contrast", neutral gets a 3:1 outline. */
    pressedStyle?: TogglePressedStyle;
}
/** Button tuned for use inside a Toolbar. */
export declare const ToolbarButton: React.ForwardRefExoticComponent<Omit<ToolbarButtonProps, "ref"> & RefAttributes<HTMLButtonElement>>;
export interface ToggleGroupProps {
    /** Controlled selection. An array even in single mode, which is the engine's shape. */
    value?: string[];
    /** Seeds the selection without controlling it. */
    defaultValue?: string[];
    /** Fires with the new selection. */
    onValueChange?: (value: string[]) => void;
    /** More than one toggle pressed at a time. */
    multiple?: boolean;
    /** Stacks the toggles, and the arrow keys follow the axis. Responsive. */
    orientation?: Responsive<Orientation>;
    /** Turns every toggle off at once. */
    disabled?: boolean;
    /** Accessible name of the group. Without it the group is a set of buttons with no subject. */
    label?: string;
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. */
    className?: string;
    /** The Toggles that share the state. */
    children: React.ReactNode;
    /** The size of every toggle inside; a toggle may set its own. */
    size?: Extract<ComponentSize, "sm" | "md" | "lg" | "xl">;
    /** Fills the parent's width, and the toggles share it equally. */
    fullWidth?: boolean;
    /** Loose toggles with a 4 gap, instead of joined in one capsule. */
    detached?: boolean;
    /** The color of the ON state: brand — the yellow of the primary button, the default — neutral (gray) or contrast (graphite, inverted). Written as data-pressed-style; the same attribute on a container, or on <html>, sets it for every pressed button inside, and a button's own value wins. With the system's "increase contrast", neutral gets a 3:1 outline. For every toggle inside; each may set its own. */
    pressedStyle?: TogglePressedStyle;
}
/** Several toggles sharing one state, with arrow-key navigation between them. */
export declare function ToggleGroup({ value, defaultValue, onValueChange, multiple, orientation, disabled, label, className, children, size, fullWidth, detached, pressedStyle }: ToggleGroupProps): React.JSX.Element;
export {};
