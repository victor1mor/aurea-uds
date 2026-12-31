import { type ReactNode, type RefObject } from "react";
import { type Responsive } from "./pure.js";
/** Declares an Aurea container: the box that container-responsive values measure themselves against. */
export declare function ContainerScope({ children, className, ...props }: {
    /** What is measured against this box. */
    children?: ReactNode;
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. */
    className?: string;
} & React.HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
/** Resolves a Responsive<T> into the single value that applies right now — by viewport, by container, or not at all. */
export declare function useResponsiveValue<T extends string>(valor: Responsive<T> | undefined, padrao: T, ancora?: RefObject<HTMLElement | null>): T;
/** The old name of useResponsiveValue. Same hook, still works the same; use useResponsiveValue. */
export declare const useValorResponsivo: typeof useResponsiveValue;
