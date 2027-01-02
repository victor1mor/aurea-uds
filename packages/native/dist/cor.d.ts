import type { AureaStrings } from "./strings.js";
export interface Rgb {
    r: number;
    g: number;
    b: number;
}
export interface Hsb {
    h: number;
    s: number;
    b: number;
}
export interface Hsl {
    h: number;
    s: number;
    l: number;
}
export interface Cor extends Hsb {
    a: number;
}
export type ColorSpace = "rgb" | "hsl" | "hsb";
export type ColorChannel = "hue" | "saturation" | "brightness" | "lightness" | "red" | "green" | "blue" | "alpha";
export declare function parseHex(texto: string): (Rgb & {
    a: number;
}) | null;
export declare function toHex({ r, g, b, a }: Rgb & {
    a?: number;
}): string;
export declare function parseColor(texto: string): Cor | null;
export declare const corToHex: (c: Cor) => string;
export declare function rgbToHsb({ r, g, b }: Rgb): Hsb;
export declare function hsbToRgb({ h, s, b }: Hsb): Rgb;
export declare function rgbToHsl({ r, g, b }: Rgb): Hsl;
export declare function hslToRgb({ h, s, l }: Hsl): Rgb;
export declare function channelRange(ch: ColorChannel): {
    min: number;
    max: number;
    step: number;
    page: number;
};
export declare function spaceOf(ch: ColorChannel, pedido?: ColorSpace): ColorSpace;
export declare function getChannel(c: Cor, ch: ColorChannel, space?: ColorSpace): number;
export declare function setChannel(c: Cor, ch: ColorChannel, v: number, space?: ColorSpace): Cor;
export type ColorNameStrings = Pick<AureaStrings, "colorHue" | "colorTone" | "colorNameFormat">;
export type ColorHueName = keyof AureaStrings["colorHue"];
export type ColorToneName = keyof AureaStrings["colorTone"];
export declare function colorName(rgb: Rgb, s: ColorNameStrings): string;
export declare function formatChannel(ch: ColorChannel, v: number): string;
export declare function trackColors(c: Cor, ch: ColorChannel, space?: ColorSpace): {
    cor: string;
    alfa: number;
}[];
export declare const pureHue: (h: number) => string;
