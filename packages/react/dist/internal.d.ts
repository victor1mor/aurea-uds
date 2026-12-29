import React from "react";
import { reduzMovimento, type AureaStrings, type AureaTheme, type AureaThemePreference, type AureaDensity } from "./pure.js";
export { cx, fundirRender, defaultStrings, ptBR, defaultSpriteUrl, universalStates, stateSeverity, type AureaStrings, type UniversalState, type AureaTheme, type AureaThemePreference, type AureaDensity } from "./pure.js";
export declare const controlesRotulaveis: WeakSet<object>;
export declare const controlesQueRecebemOErro: WeakSet<object>;
export declare const StringsContext: React.Context<AureaStrings>;
export declare const useAureaStrings: () => AureaStrings;
export declare const SpriteContext: React.Context<string>;
export declare const useSpriteUrl: () => string;
export declare const ThemeContext: React.Context<{
    theme?: AureaTheme;
    preference?: AureaThemePreference;
    setTheme: (t: AureaThemePreference) => void;
    toggleTheme: () => void;
}>;
/** Tema atual e como trocá-lo. Fora de um `AureaProvider`, devolve `undefined` e no-ops — não
 *  lança: um componente isolado num teste não deve morrer por falta de provider. */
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
/** Densidade atual e como trocá-la. Mesma regra do `useTheme`. */
export declare const useDensity: () => {
    density?: AureaDensity;
    setDensity: (d: AureaDensity) => void;
};
export declare const DentroDoProviderContext: React.Context<boolean>;
export declare const avisosAncorados: import("@base-ui/react").ToastManager<any>;
export declare const PortalContext: React.Context<HTMLElement | null | undefined>;
export declare const usePortalContainer: () => HTMLElement | null | undefined;
export { reduzMovimento };
export declare function tempoDoToken(el: Element, duracao: string, curva: string): {
    duration: number;
    easing: string;
} | null;
export declare function useDeslize(ref: React.RefObject<HTMLElement | null>, seletor: string, chave: unknown, { manterFundo }?: {
    manterFundo?: boolean;
}): void;
/** What `useReorder` returns: the list ref, the grabbed index, the live-region text and the handle/row handlers. */
export interface ReorderState<E extends HTMLElement> {
    /** Put on the list element: rows and handles are found inside it. */
    ref: React.RefObject<E | null>;
    /** Index of the grabbed item, or `null`. */
    grabbed: number | null;
    /** The text to render in a `role="status"` live region: every grab, move, drop and cancel is announced. */
    announcement: string;
    /** On the handle: Space/Enter grabs and drops, arrows move, Escape cancels. */
    onHandleKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => void;
    /** On the handle: starts a pointer drag (mouse, touch, pen). */
    onHandlePointerDown: (e: React.PointerEvent<HTMLButtonElement>, index: number) => void;
    /** On the handle: follows the pointer while dragging. */
    onPointerMove: (e: React.PointerEvent) => void;
    /** On the handle, for `pointerup` and `pointercancel`: drops the item. */
    onPointerUp: () => void;
}
/** The options of `useReorder`. */
export interface ReorderOptions {
    /** How many items the list has. */
    count: number;
    /** The current collection (any value that changes when the order changes): focus follows the moved item. */
    order: unknown;
    /** Called with the old and the new index of the moved item: apply the new order to your state. */
    onReorder: (from: number, to: number) => void;
    /** CSS selector of a row, inside the list. */
    rowSelector: string;
    /** CSS selector of a row's drag handle (a `<button>`), inside the list. */
    handleSelector: string;
}
/** The accessible reordering protocol of `SortableList` and `BlockEditor`, for a list of your own: keyboard, pointer and announcements. */
export declare function useReorder<E extends HTMLElement>({ count, order, onReorder, rowSelector, handleSelector }: ReorderOptions): ReorderState<E>;
export declare function avisarSeJaQuebrou(img: HTMLImageElement | null): void;
