import { type ImageStyle, type TextStyle, type ViewStyle } from "react-native";
import type { AureaTokens } from "./tokens.js";
type NamedStyles<T> = {
    [P in keyof T]: ViewStyle | TextStyle | ImageStyle;
};
/** Creates a stylesheet from the theme tokens, cached by theme, density and brand. Call the result with useAureaTokens(). */
export declare function createStyles<T extends NamedStyles<T> | NamedStyles<Record<string, unknown>>>(descrever: (t: AureaTokens) => T & NamedStyles<Record<string, unknown>>): (t: AureaTokens) => T;
/** @deprecated Old name of `createStyles`. It still works; it is the same function. */
export declare const criarFolha: typeof createStyles;
/** A #RRGGBB color with an opacity from 0 to 1, as #RRGGBBAA. Any other color format comes back as it is. */
export declare const withOpacity: (cor: string, pct: number) => string;
/** @deprecated Old name of `withOpacity`. It still works; it is the same function. */
export declare const comOpacidade: typeof withOpacity;
export declare const preenchimento: (t: AureaTokens, nivel: 1 | 2 | 3) => string;
export declare const fundoDeCampo: (t: AureaTokens, _naSuperficie: boolean, maisContraste?: boolean) => ViewStyle;
export declare const contornoDeErro: (t: AureaTokens) => ViewStyle;
export declare const focoDoCampo: (t: AureaTokens, maisContraste?: boolean) => string;
export declare const bordaDeFoco: (t: AureaTokens, maisContraste?: boolean, respiro?: number) => ViewStyle;
export declare const dentroDaBorda: (t: AureaTokens, distancia: number) => number;
export declare const semAnelDaWeb: () => TextStyle;
export declare const marcaDoControle: (t: AureaTokens, branca: string, maisContraste?: boolean) => string;
export declare const misturaOpaca: (frente: string, fundo: string, pct: number) => string;
export declare const misturaNoOklab: (frente: string, fundo: string, pct: number) => string;
export declare const corDoEscolhido: (t: AureaTokens) => string;
export declare const letraDoAmarelo: (t: AureaTokens) => string;
export declare const aroDoEstilo: (t: AureaTokens, cor: string, vezes?: number) => {
    readonly offsetX: 0;
    readonly offsetY: 0;
    readonly blurRadius: 0;
    readonly spreadDistance: number;
    readonly color: string;
    readonly inset: true;
};
export declare const fioDoAcabamento: (t: AureaTokens, tom: TomDeCor | "brand", corDaLetra: string) => {
    readonly offsetX: 0;
    readonly offsetY: 0;
    readonly blurRadius: 0;
    readonly spreadDistance: number;
    readonly color: string;
    readonly inset: true;
};
export declare const brilhoDoBotao: (t: AureaTokens) => {
    readonly offsetX: 0;
    readonly offsetY: number;
    readonly blurRadius: number;
    readonly spreadDistance: 0;
    readonly color: string;
};
export declare const marcaDoEstilo: (nome: string, valor: string | undefined) => object;
export type PeleDoSegmento = {
    fundo: string;
    letra: string;
    sombra: boolean;
    aro: string | null;
    ponto: boolean;
};
export declare const peleDoSegmento: (t: AureaTokens, estilo: string | undefined) => PeleDoSegmento | null;
export type PeleDoAtual = {
    fundo: string;
    letra: string;
    aro: string | null;
    degrade: string | null;
    negrito: boolean;
    barra: boolean;
};
export declare const peleDoAtual: (t: AureaTokens, estilo: string | undefined) => PeleDoAtual | null;
export declare const fundoDaPele: (pele: {
    fundo: string;
    degrade?: string | null;
}) => ViewStyle;
export type PeleDoPonto = {
    fundo: string;
    aro: string | null;
    halo: string | null;
};
export declare const peleDoPonto: (t: AureaTokens, estilo: string | undefined, ultimo: boolean) => PeleDoPonto | null;
export declare const canto: (raio: number, curva?: "continuous" | "circular") => {
    readonly borderRadius: number;
    readonly borderCurve: "circular" | "continuous";
};
export declare const cantosDeCima: (raio: number) => {
    readonly borderTopLeftRadius: number;
    readonly borderTopRightRadius: number;
    readonly borderCurve: "continuous";
};
export declare const cantosDaBarra: (raio: number, baixo: number) => {
    readonly borderTopLeftRadius: number;
    readonly borderTopRightRadius: number;
    readonly borderBottomLeftRadius: number;
    readonly borderBottomRightRadius: number;
    readonly borderCurve: "continuous";
};
export declare const peleDoCartao: (t: AureaTokens) => {
    borderRadius: number;
    borderCurve: "circular" | "continuous";
    padding: number;
    backgroundColor: string;
    borderWidth: number;
    borderColor: string;
};
export declare const peleDoCartaoEscolhido: (t: AureaTokens) => {
    borderColor: string;
    backgroundColor: string;
};
export type TomDeCor = "neutral" | "primary" | "info" | "success" | "warning" | "danger";
export declare function juntarAvisos<A extends unknown[]>(novo: ((...a: A) => void) | undefined, antigo: ((...a: A) => void) | undefined): ((...a: A) => void) | undefined;
export declare const acentoDoTom: (t: AureaTokens, tom: TomDeCor) => string;
export declare const letraDoToken: (t: AureaTokens, token: string) => string | undefined;
export declare const preenchimentoDoTom: (t: AureaTokens, tom: TomDeCor) => [string, string] | undefined;
export declare const fundoDoTom: (t: AureaTokens, tom: TomDeCor) => string | undefined;
export declare const fioDoEscolhido: (t: AureaTokens) => ViewStyle;
export declare const REACAO_AO_TOQUE: {
    readonly pressionado: {
        readonly opacity: 0.9;
        readonly transform: readonly [{
            readonly scale: 0.97;
        }];
    };
    readonly inerte: {
        readonly opacity: number;
    };
};
export type EstadoAcessivel = {
    checked?: boolean | "mixed";
    selected?: boolean;
    disabled?: boolean;
    expanded?: boolean;
    busy?: boolean;
    pressed?: boolean;
};
export type PapelDoEscolhido = "link" | "button" | "step";
export declare function estadoAcessivel(estado: EstadoAcessivel | undefined, papel?: PapelDoEscolhido): {
    accessibilityState: undefined;
    "aria-checked"?: undefined;
    "aria-selected"?: undefined;
    "aria-current"?: undefined;
    "aria-disabled"?: undefined;
    "aria-expanded"?: undefined;
    "aria-busy"?: undefined;
    "aria-pressed"?: undefined;
} | {
    accessibilityState: {
        checked?: boolean | "mixed";
        selected?: boolean;
        disabled?: boolean;
        expanded?: boolean;
        busy?: boolean;
    };
    "aria-checked": "mixed" | boolean | undefined;
    "aria-selected": boolean | undefined;
    "aria-current": string | undefined;
    "aria-disabled": boolean | undefined;
    "aria-expanded": boolean | undefined;
    "aria-busy": boolean | undefined;
    "aria-pressed": boolean | undefined;
};
export type AureaWidth = number | `${number}rem` | `${number}%` | `${number}px` | "auto";
export declare function larguraPedida(t: AureaTokens, largura: AureaWidth): number | `${number}%` | "auto";
export {};
