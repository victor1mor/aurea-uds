import * as React from "react";
export type AureaIconComponent = (props: {
    size?: number;
    color?: string;
}) => React.ReactElement;
export type AureaIcon = IconName | AureaIconComponent;
export type { IconName, PhosphorIconName, AureaIconNames, IconWeight } from "./icon-names.js";
import type { BoldIconName, IconName, IconWeight, PhosphorIconName } from "./icon-names.js";
export type AureaIconRegistry = Readonly<Partial<Record<IconName | `${PhosphorIconName}-fill` | `${BoldIconName}-bold`, AureaIconComponent>>>;
export declare const criarRegistroDeIcones: <T extends AureaIconRegistry>(r: T) => T;
interface Pintura {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    strokeLinecap?: "butt" | "round" | "square";
    strokeLinejoin?: "miter" | "round" | "bevel";
}
export interface AureaGlifoCaminho extends Pintura {
    d: string;
    fillRule?: "nonzero" | "evenodd";
}
export interface AureaGlifoCirculo extends Pintura {
    cx: number;
    cy: number;
    r: number;
}
export interface AureaGlifoRetangulo extends Pintura {
    x: number;
    y: number;
    width: number;
    height: number;
    rx?: number;
}
export interface AureaGlifoDesenho extends Pintura {
    viewBox?: string;
    rects?: readonly AureaGlifoRetangulo[];
    circles?: readonly AureaGlifoCirculo[];
    paths?: readonly (string | AureaGlifoCaminho)[];
}
export declare function criarGlifo(desenho: AureaGlifoDesenho): AureaIconComponent;
/** Hands the icon drawings to every piece below it, so an icon is only bundled when the app imports it. Native only. */
export declare function IconRegistryProvider({ registry, children }: {
    /** The map from icon name to drawing, made with criarRegistroDeIcones from the icons the app imports one by one. */
    registry: AureaIconRegistry;
    /** The part of the app that reads the registry. */
    children: React.ReactNode;
}): React.JSX.Element;
export type AureaIconSize = "sm" | "md" | "lg" | "xl";
export interface IconProps {
    /** The glyph id, resolved against the sprite as #i-<name>. A name with no glyph renders nothing visible and throws nothing — check it against the catalogue. It also takes the app's OWN drawing — a component that returns its <svg> and receives the Aurea class and size, inheriting the color (currentColor) — for a glyph the set does not have, or the app's logo, with no sprite of its own. A drawing has no fill weight. */
    name: AureaIcon;
    /** Token scale. It follows the text it sits next to. */
    size?: AureaIconSize | number;
    /** The color of the drawing. Without it, the color of the text around it. The same prop as the native package. */
    color?: string;
    icons?: AureaIconRegistry;
    /** fill draws the filled shape of the glyph — the one the selected item uses. bold draws the thick stroke, only for the glyphs drawn in it (today, x — the CloseButton's); the others stay regular. An app's own glyph stays regular. */
    weight?: IconWeight;
    /** A name for the screen reader. Without it the icon is decorative and hidden from the accessibility tree, which is right when text beside it says the same thing. With it, the icon is an image with this name. The same prop as the native package. */
    label?: string;
}
export declare const GlifoParado: React.Context<boolean>;
/** Icon primitive rendered from a sprite. */
export declare function Icon({ name, size, color, icons, label, weight }: IconProps): React.JSX.Element | null;
