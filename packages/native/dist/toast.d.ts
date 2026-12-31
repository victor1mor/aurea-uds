import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import { type AureaIcon } from "./icon.js";
import { type AureaAlertVariant } from "./feedback.js";
export type AureaToastType = Exclude<AureaAlertVariant, "neutral">;
export interface AureaToastInput {
    title: React.ReactNode;
    description?: React.ReactNode;
    type?: AureaToastType;
    duration?: number;
    action?: React.ReactNode;
    icon?: AureaIcon | false;
}
export interface AureaToast extends AureaToastInput {
    id: string;
}
export interface AureaToastManager {
    add: (aviso: AureaToastInput) => string;
    close: (id: string) => void;
    toasts: readonly AureaToast[];
}
/** Raise a transient notification from anywhere inside AureaProvider. add, update and the options of promise take duration (the React Native name) or timeout, in milliseconds; 0 never closes on its own. */
export declare function useToast(): AureaToastManager;
export interface ToastHostProps {
    /** The app. */
    children?: React.ReactNode;
    /** How many toasts show at once. */
    max?: number;
    /** How long a toast stays, in milliseconds. */
    duration?: number;
    /** Extra room at the bottom, above a bar. */
    offset?: number;
    /** Extra style on the host. */
    style?: StyleProp<ViewStyle>;
    /** The id for tests. */
    testID?: string;
}
/** Holds the stack of toasts and draws it over the app — React Native has no portal, so it goes once, as high as possible, inside the provider. Native only. */
export declare function ToastHost({ children, max, duration, offset, style, testID, }: ToastHostProps): React.JSX.Element;
export interface LugarNaPilha {
    deslocamento: number;
    escala: number;
    atras: boolean;
    alturaPresa: number | null;
    aoMedir: (altura: number) => void;
    aoTocarAtras: () => void;
}
/** The card one toast is drawn on. ToastHost renders it for you: in an app, show toasts with useToast instead of mounting this. */
export declare function Toast({ toast, onClose, stack, pilha: pilhaAntiga }: {
    /** The message the host draws. */
    toast: AureaToast;
    /** Called when the person closes it. */
    onClose: () => void;
    stack?: LugarNaPilha;
    pilha?: LugarNaPilha;
}): React.JSX.Element;
