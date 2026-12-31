/** The breakpoint widths in pixels, the same values as the --breakpoint-* tokens. Responsive props read this scale. */
export declare const ESCALA: {
    readonly "2xs": 360;
    readonly xs: 480;
    readonly sm: 640;
    readonly md: 768;
    readonly lg: 1024;
    readonly xl: 1280;
    readonly "2xl": 1536;
};
/** The breakpoints that container queries use (2xs to lg): the subset of ESCALA that a container can ask about. */
export declare const ESCALA_CONTAINER: {
    readonly "2xs": 360;
    readonly xs: 480;
    readonly sm: 640;
    readonly md: 768;
    readonly lg: 1024;
};
export type Breakpoint = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type ContainerBreakpoint = "2xs" | "xs" | "sm" | "md" | "lg";
export declare const PONTOS_DESC: ReadonlyArray<Breakpoint>;
export declare const PONTOS_CONTAINER_DESC: ReadonlyArray<ContainerBreakpoint>;
