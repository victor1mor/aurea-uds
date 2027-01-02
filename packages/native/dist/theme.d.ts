import type { AureaToastManager } from "./toast.js";
import * as React from "react";
import { type AureaIconRegistry } from "./icon.js";
import { type AureaStrings } from "./strings.js";
import { type AureaBrand, type AureaDensity, type AureaFontFamilies, type AureaThemeName, type AureaTokens } from "./tokens.js";
export type AureaThemePreference = AureaThemeName | "system";
export type ToastPlacement = "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end";
export type AureaThemeControl = {
    theme: AureaThemeName;
    preference: AureaThemePreference;
    density: AureaDensity;
    setTheme: (t: AureaThemePreference) => void;
    setDensity: (d: AureaDensity) => void;
    toggleTheme: () => void;
};
export type AureaTextSize = "md" | "lg";
export type AureaProviderProps = {
    /** Your application. Put the provider once, at the root — everything below it reads the context. A second provider inside it keeps whatever it does not say from the one above: the sentences, the direction and the icons, on the web also where windows open, and on native also theme, density, brand, fonts and the reading modes. On the web, theme, density and brand live on the html element, so they are the page's. */
    children: React.ReactNode;
    /** Controlled theme. Pass it to command; the provider then never writes it on its own. "system" follows the computer's light/dark (prefers-color-scheme) and changes with it. */
    theme?: AureaThemePreference;
    /** Controlled density. Same convention as theme. */
    density?: AureaDensity;
    /** The brand palette — the same names as the native provider's brand and as data-brand. The provider writes data-brand on <html>, and puts back what was there when it leaves; without brand it leaves the document alone, so a data-brand written by hand still works. A brand changes color only. */
    brand?: AureaBrand;
    /** Seeds the theme without controlling it. With NEITHER of the two, the provider adopts whatever the document already carries on <html> — the data-theme in the markup exists so the page does not flash, and a provider that overwrote it on first paint would bring the flash back. With no data-theme on <html> either, the page follows the computer's light/dark through the CSS, and is light when the computer says nothing. On native, unset follows the device, and is light when the device says nothing. "system" follows the computer's light/dark (prefers-color-scheme) and changes with it. */
    defaultTheme?: AureaThemePreference;
    /** Seeds the density without controlling it. */
    defaultDensity?: AureaDensity;
    fontFamilies?: AureaFontFamilies;
    icons?: AureaIconRegistry;
    /** Overrides for the built-in accessible names and labels. Merged over the defaults, so you translate only what you need. `ptBR` ships as a ready locale. */
    strings?: Partial<AureaStrings>;
    /** Tells the engine which way the inline axis runs, so popup sides and arrow keys mirror, and the arrows that point one way (breadcrumb, pagination, carousel, the row and submenu chevrons) point the way the text reads. On the web the CSS mirrors on its own through logical properties — but you still have to put dir="rtl" on your <html>; the provider does not touch the DOM. On native, unset means the device setting (I18nManager.isRTL); the system already mirrors the layout, and the provider mirrors the NavList and submenu chevrons. */
    direction?: "ltr" | "rtl";
    /** Native only (on the web it is the AppShell's highContrast). The high-contrast reading mode for the whole app: everything the system's increase-contrast setting does, plus darker supporting text, an outline on cards and buttons, and links always underlined. A provider inside another without it keeps the outer one. */
    highContrast?: boolean;
    /** Native only (on the web it is the AppShell's textSize). lg is the large-text reading mode: every type step from xs to 2xl goes up 2. Control heights stay, because the native medium control already has the touch target. A provider inside another without it keeps the outer one. */
    textSize?: AureaTextSize;
    /** Fires with the new theme, whether it changed from here or from useTheme. */
    onThemeChange?: (t: AureaThemeName) => void;
    /** Called with what was CHOSEN, which can be "system" (onThemeChange gets the theme on screen). The moment to save the choice. */
    onThemePreferenceChange?: (preference: AureaThemePreference) => void;
    /** Where the toasts of useToast() appear. bottom (the middle of the bottom edge) is the default. 460 wide from 640 up; the screen minus 16 on each side on a phone. A provider inside another one has no toast region of its own: its toasts go to the outer provider's stack, at the outer placement. On native, each ToastHost reads the nearest provider that says it; without it, the toasts stay at the bottom, at the end, as before. */
    toastPlacement?: ToastPlacement;
    /** Fires with the new density. */
    onDensityChange?: (d: AureaDensity) => void;
};
/** Root provider: strings, icon sprite, text direction, toasts and where popups mount. */
export declare function AureaProvider({ children, theme, density, brand, defaultTheme, defaultDensity, fontFamilies, icons, strings, direction, highContrast, textSize, onThemeChange, onDensityChange, onThemePreferenceChange, toastPlacement, }: AureaProviderProps): React.JSX.Element;
export declare function useLugarDosAvisos(): ToastPlacement | undefined;
export declare function useAltoContraste(): boolean;
export declare function useDirecaoRtl(): boolean;
/** Read theme and density straight from the document, and set them — for a host that owns the <html> attributes. */
export declare function useAureaTheme(): AureaThemeControl;
export declare function useAureaTokens(): AureaTokens;
export declare const AvisosContext: React.Context<AureaToastManager | null>;
/** Read the string dictionary the provider is using, to translate your own labels with it. */
export declare function useAureaStrings(): AureaStrings;
export interface SobreAMarcaValor {
    tinta: string;
    fundo: string;
}
export declare const SobreAMarca: React.Context<SobreAMarcaValor | null>;
export declare function useSobreAMarca(): SobreAMarcaValor | null;
export declare function ForaDaMarca({ children }: {
    children?: React.ReactNode;
}): React.JSX.Element;
export declare function useTokensDoApp(): AureaTokens;
export declare function TemaDentro({ tema, children }: {
    tema: AureaThemeName;
    children?: React.ReactNode;
}): React.JSX.Element;
export declare function usePeleSobreAMarca(): {
    borderColor: string;
    backgroundColor: string;
    color: string;
} | null;
