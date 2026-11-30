// Gerado por scripts/build-tokens.mjs.
export type AureaColor = {hex: string; p3: string; oklch: string | null};
export type AureaShadow = {offsetX: number; offsetY: number; blurRadius: number; spreadDistance: number; color: string};
export declare const REM_EM_DP: number;
export declare const base: Record<string, number | string | number[] | AureaColor | AureaShadow>;
export declare const tracking: Record<string, number>;
export declare const breakpoints: Record<string, number>;
export declare const shadowLayers: Record<string, AureaShadow[]>;
export declare const themes: Record<"dark" | "light", Record<string, AureaColor | number | AureaShadow>>;
export declare const themeShadowLayers: Record<"dark" | "light", Record<string, AureaShadow[]>>;
export declare const densities: Record<"compact" | "comfortable" | "spacious", Record<string, number>>;
export type AureaBrandName = "ember" | "sun" | "honey" | "orange" | "magenta" | "violet" | "indigo" | "cobalt" | "cyan" | "turquoise" | "emerald" | "lime";
export declare const brands: Record<AureaBrandName, Record<"dark" | "light", Record<string, AureaColor>>>;
export type AureaSpring = {stiffness: number; damping: number; mass: number};
export declare const springs: Record<string, AureaSpring>;
