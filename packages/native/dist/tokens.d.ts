export type AureaThemeName = "dark" | "light";
export type AureaDensity = "compact" | "comfortable" | "spacious";
export type AureaBrand = "ember" | "sun" | "honey" | "orange" | "magenta" | "violet" | "indigo" | "cobalt" | "cyan" | "turquoise" | "emerald" | "lime";
export type AureaShadow = {
    offsetX: number;
    offsetY: number;
    blurRadius: number;
    spreadDistance: number;
    color: string;
};
export type AureaFontScale = Record<400 | 500 | 600 | 700 | 800, string> & {
    italic?: string;
};
export type AureaFontInput = Partial<Record<"400" | "500" | "600" | "700" | "800" | "400i", string>>;
export type AureaTokens = {
    theme: AureaThemeName;
    density: AureaDensity;
    brand: AureaBrand | null;
    color: Record<string, string>;
    size: Record<string, number>;
    font: {
        ui: AureaFontScale;
        code: AureaFontScale;
        heading: AureaFontScale;
    };
    shadow: Record<string, AureaShadow>;
    shadowLayers: Record<string, readonly AureaShadow[]>;
    easing: Record<string, readonly [number, number, number, number]>;
    spring: Record<string, {
        readonly stiffness: number;
        readonly damping: number;
        readonly mass: number;
    }>;
    tracking: Record<string, number>;
    remInDp: number;
};
export type AureaFontFamilies = {
    ui: AureaFontInput;
    code: AureaFontInput;
    heading?: AureaFontInput;
};
/** The token values for one theme and density, and a brand if you pass one: the same object useAureaTokens returns. */
export declare function resolveTokens(theme: AureaThemeName, density: AureaDensity, fontFamilies?: AureaFontFamilies, brand?: AureaBrand | null): AureaTokens;
/** @deprecated Old name of `resolveTokens`. It still works; it is the same function. */
export declare const resolverTokens: typeof resolveTokens;
