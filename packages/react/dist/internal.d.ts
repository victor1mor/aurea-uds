import React from "react";
import { reduzMovimento, type AureaStrings, type AureaTheme, type AureaThemePreference, type AureaDensity } from "./pure.js";
export { cx, fundirRender, defaultStrings, ptBR, defaultSpriteUrl, universalStates, stateSeverity, type AureaStrings, type UniversalState, type AureaTheme, type AureaThemePreference, type AureaDensity } from "./pure.js";
export declare const controlesRotulaveis: WeakSet<object>;
export declare const controlesQueRecebemOErro: WeakSet<object>;
export declare const StringsContext: React.Context<AureaStrings>;
/** Read the string dictionary the provider is using, to translate your own labels with it. */
export declare const useAureaStrings: () => AureaStrings;
export declare const SpriteContext: React.Context<string>;
/** Read where the provider is loading icon glyphs from. */
export declare const useSpriteUrl: () => string;
export declare const ThemeContext: React.Context<{
    theme?: AureaTheme;
    preference?: AureaThemePreference;
    setTheme: (t: AureaThemePreference) => void;
    toggleTheme: () => void;
}>;
/** Read the current theme and switch it, from anywhere inside AureaProvider. */
export declare const useTheme: () => {
    theme?: AureaTheme;
    preference?: AureaThemePreference;
    setTheme: (t: AureaThemePreference) => void;
    toggleTheme: () => void;
};
export declare const DensityContext: React.Context<{
    density?: AureaDensity;
    setDensity: (d: AureaDensity) => void;
}>;
/** Read the current density and switch it, from anywhere inside AureaProvider. */
export declare const useDensity: () => {
    density?: AureaDensity;
    setDensity: (d: AureaDensity) => void;
};
export declare const DentroDoProviderContext: React.Context<boolean>;
export declare const avisosAncorados: import("@base-ui/react").ToastManager<any>;
export declare const PortalContext: React.Context<HTMLElement | null | undefined>;
/** The node every Aurea popup is mounted into, as configured once on AureaProvider. */
export declare const usePortalContainer: () => HTMLElement | null | undefined;
export { reduzMovimento };
export declare function tempoDoToken(el: Element, duracao: string, curva: string): {
    duration: number;
    easing: string;
} | null;
export declare function useDeslize(ref: React.RefObject<HTMLElement | null>, seletor: string, chave: unknown, { manterFundo }?: {
    manterFundo?: boolean;
}): void;
export interface ReorderState<E extends HTMLElement> {
    ref: React.RefObject<E | null>;
    grabbed: number | null;
    announcement: string;
    onHandleKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => void;
    onHandlePointerDown: (e: React.PointerEvent<HTMLButtonElement>, index: number) => void;
    onPointerMove: (e: React.PointerEvent) => void;
    onPointerUp: () => void;
}
export interface ReorderOptions {
    count: number;
    order: unknown;
    onReorder: (from: number, to: number) => void;
    rowSelector: string;
    handleSelector: string;
}
export declare const moverPelaMao: unique symbol;
/** The accessible drag-and-drop reordering protocol, shared by SortableList and BlockEditor. */
export declare function useReorder<E extends HTMLElement>({ count, order, onReorder, rowSelector, handleSelector }: ReorderOptions): ReorderState<E>;
export declare function avisarSeJaQuebrou(img: HTMLImageElement | null): void;
