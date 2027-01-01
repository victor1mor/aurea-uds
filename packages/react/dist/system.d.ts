import React, { type ReactNode } from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { type Responsive } from "./pure.js";
import { type AureaStrings, type AureaTheme, type AureaThemePreference, type AureaDensity } from "./internal.js";
import type { AureaBrand } from "./pure.js";
/** Root provider: strings, icon sprite, text direction, toasts and where popups mount. */
export declare function AureaProvider({ children, strings, direction: direcaoPedida, spriteUrl: spritePedido, portalContainer: portalPedido, theme, defaultTheme, onThemeChange, onThemePreferenceChange, density, defaultDensity, onDensityChange, toastPlacement, brand }: {
    /** Your application. Put the provider once, at the root — everything below it reads the context. A second provider inside it keeps whatever it does not say from the one above: the sentences, the direction and the icons, on the web also where windows open, and on native also theme, density, brand, fonts and the reading modes. On the web, theme, density and brand live on the html element, so they are the page's. */
    children: ReactNode;
    /** Overrides for the built-in accessible names and labels. Merged over the defaults, so you translate only what you need. `ptBR` ships as a ready locale. */
    strings?: Partial<AureaStrings>;
    /** Tells the engine which way the inline axis runs, so popup sides and arrow keys mirror, and the arrows that point one way (breadcrumb, pagination, carousel, the row and submenu chevrons) point the way the text reads. On the web the CSS mirrors on its own through logical properties — but you still have to put dir="rtl" on your <html>; the provider does not touch the DOM. On native, unset means the device setting (I18nManager.isRTL); the system already mirrors the layout, and the provider mirrors the NavList and submenu chevrons. */
    direction?: "ltr" | "rtl";
    /** Where the icon sprite lives. Application configuration, so it belongs here and not on every Icon — an app served from a sub-path used to lose every glyph and had to be fixed component by component. Web only. */
    spriteUrl?: string;
    /** Where every popup mounts: dialog, drawer, tooltip, popover, hover card, both menus, notification panel, combobox list and toasts. Unset, they mount on document.body — which is what lets them stack and position without inheriting overflow or transform from anything. Point it at a node inside one of your landmarks when you need popup content to satisfy the "all content in a landmark" check. Web only. */
    portalContainer?: HTMLElement | null;
    /** Controlled theme. Pass it to command; the provider then never writes it on its own. "system" follows the computer's light/dark (prefers-color-scheme) and changes with it. */
    theme?: AureaThemePreference;
    /** Seeds the theme without controlling it. With NEITHER of the two, the provider adopts whatever the document already carries on <html> — the data-theme in the markup exists so the page does not flash, and a provider that overwrote it on first paint would bring the flash back. With no data-theme on <html> either, the page follows the computer's light/dark through the CSS, and is light when the computer says nothing. On native, unset follows the device, and is light when the device says nothing. "system" follows the computer's light/dark (prefers-color-scheme) and changes with it. */
    defaultTheme?: AureaThemePreference;
    /** Fires with the new theme, whether it changed from here or from useTheme. */
    onThemeChange?: (theme: AureaTheme) => void;
    /** Called with what was CHOSEN, which can be "system" (onThemeChange gets the theme on screen). The moment to save the choice. */
    onThemePreferenceChange?: (preference: AureaThemePreference) => void;
    /** Controlled density. Same convention as theme. */
    density?: AureaDensity;
    /** Seeds the density without controlling it. */
    defaultDensity?: AureaDensity;
    /** Fires with the new density. */
    onDensityChange?: (density: AureaDensity) => void;
    /** Where the toasts of useToast() appear. bottom (the middle of the bottom edge) is the default. 460 wide from 640 up; the screen minus 16 on each side on a phone. A provider inside another one has no toast region of its own: its toasts go to the outer provider's stack, at the outer placement. On native, each ToastHost reads the nearest provider that says it; without it, the toasts stay at the bottom, at the end, as before. */
    toastPlacement?: ToastPlacement;
    /** The brand palette — the same names as the native provider's brand and as data-brand. The provider writes data-brand on <html>, and puts back what was there when it leaves; without brand it leaves the document alone, so a data-brand written by hand still works. A brand changes color only. */
    brand?: AureaBrand;
}): React.JSX.Element;
export type AureaToastType = "info" | "success" | "warning" | "danger";
type TipoDoAviso = AureaToastType | "loading" | "error";
type ComTipo<O> = Omit<O, "type"> & {
    type?: TipoDoAviso;
};
type Motor = ReturnType<typeof BaseToast.useToastManager>;
type Aviso = ComTipo<Motor["toasts"][number]>;
type ComDuracao<O> = O & {
    duration?: number;
};
type Novo = ComDuracao<ComTipo<Parameters<Motor["add"]>[0]>>;
type Mudanca = ComTipo<Exclude<Parameters<Motor["update"]>[1], Function>>;
interface Gerente {
    toasts: Aviso[];
    add: (options: Novo) => string;
    close: (toastId?: string) => void;
    update: (toastId: string, options: ComDuracao<Mudanca> | ((prevToast: Aviso) => ComDuracao<Mudanca>)) => void;
    promise: <Value>(promise: Promise<Value>, options: {
        loading: string | ComDuracao<Mudanca>;
        success: string | ComDuracao<Mudanca> | ((result: Value) => string | ComDuracao<Mudanca>);
        error: string | ComDuracao<Mudanca> | ((error: any) => string | ComDuracao<Mudanca>);
    }) => Promise<Value>;
}
/** Raise a transient notification from anywhere inside AureaProvider. add, update and the options of promise take duration (the React Native name) or timeout, in milliseconds; 0 never closes on its own. */
export declare const useToast: () => Gerente;
export type AureaThemeName = "dark" | "light";
export type { AureaDensity };
/** Read theme and density straight from the document, and set them — for a host that owns the <html> attributes. */
export declare function useAureaTheme(): {
    theme: AureaThemeName | null;
    density: AureaDensity | null;
    preference: "system" | AureaThemeName | null;
    setTheme: (t: AureaThemePreference) => void;
    setDensity: (d: AureaDensity) => void;
    toggleTheme: () => void;
};
export type ToastPlacement = "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end";
export type { IconName, PhosphorIconName, AureaIconNames, IconWeight } from "./icon-names.js";
import { type IconName, type IconWeight } from "./icon-names.js";
export type IconSize = "sm" | "md" | "lg" | "xl";
export type AureaIconComponent = (props: React.SVGAttributes<SVGSVGElement>) => React.ReactElement;
export type AureaIcon = IconName | AureaIconComponent;
export interface IconProps extends Omit<React.SVGAttributes<SVGSVGElement>, "name"> {
    /** The glyph id, resolved against the sprite as #i-<name>. A name with no glyph renders nothing visible and throws nothing — check it against the catalogue. It also takes the app's OWN drawing — a component that returns its <svg> and receives the Aurea class and size, inheriting the color (currentColor) — for a glyph the set does not have, or the app's logo, with no sprite of its own. A drawing has no fill weight. */
    name: AureaIcon;
    /** LOCAL override of where the glyphs come from. The normal way is to set it once on AureaProvider; this is for the rare page carrying two sprites. */
    spriteUrl?: string;
    /** Token scale. It follows the text it sits next to. */
    size?: Responsive<IconSize>;
    /** fill draws the filled shape of the glyph — the one the selected item uses. bold draws the thick stroke, only for the glyphs drawn in it (today, x — the CloseButton's); the others stay regular. An app's own glyph stays regular. */
    weight?: IconWeight;
    /** The color of the drawing. Without it, the color of the text around it. The same prop as the native package. */
    color?: string;
    /** A name for the screen reader. Without it the icon is decorative and hidden from the accessibility tree, which is right when text beside it says the same thing. With it, the icon is an image with this name. The same prop as the native package. */
    label?: string;
}
/** Icon primitive rendered from a sprite. */
export declare function Icon({ name, spriteUrl, size, weight, color, label, className, style, ...props }: IconProps): React.JSX.Element;
