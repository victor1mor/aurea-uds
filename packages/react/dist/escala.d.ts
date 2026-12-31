/** The breakpoint widths in pixels, the same values as the --breakpoint-* tokens. Responsive props read this scale. */
export declare const BREAKPOINTS: {
    readonly "2xs": 360;
    readonly xs: 480;
    readonly sm: 640;
    readonly md: 768;
    readonly lg: 1024;
    readonly xl: 1280;
    readonly "2xl": 1536;
};
/** @deprecated Old name of `BREAKPOINTS`. It still works and it has the same values. */
export declare const ESCALA: typeof BREAKPOINTS;
/** The breakpoints that container queries use (2xs to lg): the subset of BREAKPOINTS that a container can ask about. */
export declare const CONTAINER_BREAKPOINTS: {
    readonly "2xs": 360;
    readonly xs: 480;
    readonly sm: 640;
    readonly md: 768;
    readonly lg: 1024;
};
/** @deprecated Old name of `CONTAINER_BREAKPOINTS`. It still works and it has the same values. */
export declare const ESCALA_CONTAINER: typeof CONTAINER_BREAKPOINTS;
export type Breakpoint = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type ContainerBreakpoint = "2xs" | "xs" | "sm" | "md" | "lg";
export declare const PONTOS_DESC: ReadonlyArray<Breakpoint>;
export declare const PONTOS_CONTAINER_DESC: ReadonlyArray<ContainerBreakpoint>;
