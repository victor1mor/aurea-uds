import React, { type ReactNode } from "react";
import { type Responsive } from "./pure.js";
import { type AureaStrings, type AureaTheme, type AureaThemePreference, type AureaDensity } from "./internal.js";
import type { AureaBrand } from "./pure.js";
export declare function AureaProvider({ children, strings, direction, spriteUrl, portalContainer, theme, defaultTheme, onThemeChange, onThemePreferenceChange, density, defaultDensity, onDensityChange, toastPlacement, brand }: {
    children: ReactNode;
    strings?: Partial<AureaStrings>;
    direction?: "ltr" | "rtl";
    spriteUrl?: string;
    portalContainer?: HTMLElement | null;
    theme?: AureaThemePreference;
    defaultTheme?: AureaThemePreference;
    onThemeChange?: (theme: AureaTheme) => void;
    onThemePreferenceChange?: (preference: AureaThemePreference) => void;
    density?: AureaDensity;
    defaultDensity?: AureaDensity;
    onDensityChange?: (density: AureaDensity) => void;
    toastPlacement?: ToastPlacement;
    /**
     * A marca (o AUD-1, grupo 2 — 27/11/2026, o Victor: *"Aprovo as quatro"*): `"ember"` ou uma das 11 da paleta da 1.0. O
     * mesmo nome e os mesmos valores do `brand` do `AureaProvider` do nativo. O provedor escreve o `data-brand` no `<html>`;
     * ausente, ele não toca no documento — e o `data-brand` escrito à mão continua valendo, como sempre. A marca muda só cor.
     *
     *     <AureaProvider brand="cobalt">
     */
    brand?: AureaBrand;
}): React.JSX.Element;
export type AureaToastType = "info" | "success" | "warning" | "danger";
export declare const useToast: () => import("@base-ui/react").UseToastManagerReturnValue<any>;
export type AureaThemeName = "dark" | "light";
export type { AureaDensity };
export declare function useAureaTheme(): {
    theme: AureaThemeName | null;
    density: AureaDensity | null;
    /** O que foi escolhido (15/10/2026): pode ser `"system"`. Fora de um provider, o tema na tela. */
    preference: "system" | AureaThemeName | null;
    setTheme: (t: AureaThemePreference) => void;
    setDensity: (d: AureaDensity) => void;
    toggleTheme: () => void;
};
export type ToastPlacement = "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end";
export type { IconName, PhosphorIconName, AureaIconNames, IconWeight } from "./icon-names.js";
import { type IconName, type IconWeight } from "./icon-names.js";
export type IconSize = "sm" | "md" | "lg" | "xl";
/**
 * O DESENHO do próprio app, como no nativo (`AureaIcon`, R-11) — MNT-02, ADR-0064, 10/10/2026. Um
 * componente que devolve o `<svg>` dele; recebe a classe e o tamanho da Aurea, e herda a cor
 * (`currentColor`). Serve ao glifo que o Phosphor não tem (o roteador de um mapa de rede) e ao
 * logotipo do app, sem sprite próprio nem `declare module`. Não tem forma cheia.
 */
export type AureaIconComponent = (props: React.SVGAttributes<SVGSVGElement>) => React.ReactElement;
/** Um ícone: o NOME de um glifo do sprite, ou o DESENHO do app. */
export type AureaIcon = IconName | AureaIconComponent;
export interface IconProps extends Omit<React.SVGAttributes<SVGSVGElement>, "name"> {
    name: AureaIcon;
    spriteUrl?: string;
    size?: Responsive<IconSize>;
    /** `fill` desenha a forma cheia — a do item escolhido (ADR-0053). `bold`, o traço grosso, só nos
     *  nomes que o têm (hoje, o `x`); os outros, e o nome próprio do app, ficam no `regular`. */
    weight?: IconWeight;
    /** A cor do desenho (o lote 130, 01/12/2026 — o mesmo nome do nativo). Sem ela, a cor do texto em volta (`currentColor`). */
    color?: string;
    /** O nome para o leitor de tela (o lote 130 — o mesmo nome do nativo). Sem ele o ícone é decorativo e some da árvore de
     *  acessibilidade, que é o certo quando há texto ao lado dizendo a mesma coisa. Com ele, é uma imagem com esse nome. */
    label?: string;
}
export declare function Icon({ name, spriteUrl, size, weight, color, label, className, style, ...props }: IconProps): React.JSX.Element;
