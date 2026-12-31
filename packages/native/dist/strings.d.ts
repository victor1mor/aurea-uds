export type AureaUniversalState = "waiting_user" | "waiting_approval" | "waiting_dependency" | "offline" | "stale" | "partial" | "degraded";
/** The universal states anything can be in (waiting, offline, stale, partial, degraded), besides loading and error. */
export declare const AUREA_UNIVERSAL_STATES: readonly AureaUniversalState[];
/** How serious a universal state is: "info" for the waiting states, "warning" for the others. */
export declare const stateSeverity: (estado: AureaUniversalState) => "info" | "warning";
/** @deprecated Old name of `stateSeverity`. It still works; it is the same function. */
export declare const gravidadeDoEstado: typeof stateSeverity;
export interface AureaStrings {
    loading: string;
    dataError: string;
    dataCrashed: string;
    dataRetry: string;
    dataEmpty: string;
    bottomNavLabel: string;
    tabsLabel: string;
    stepperLabel: string;
    datePlaceholder: string;
    timePlaceholder: string;
    cameraDenied: string;
    openSettings: string;
    photoRemove: string;
    photo: string;
    positionOf: string;
    photoOpen: string;
    photoAdd: string;
    passwordShow: string;
    passwordHide: string;
    close: string;
    confirmCancel: string;
    confirmProceed: string;
    dismissNotification: string;
    linkCopied: string;
    linkCopyFailed: string;
    holdToConfirm: string;
    tableLabel: string;
    chartLabel: string;
    increment: string;
    decrement: string;
    comboboxEmpty: string;
    comboboxClear: string;
    themeToDark: string;
    themeToLight: string;
    comboboxLoading: string;
    comboboxSearch: string;
    comboboxOpen: string;
    searchClear: string;
    galleryLabel: string;
    fileChoose: string;
    fileRemove: string;
    fileTooLarge: string;
    fileWrongType: string;
    universalState: Record<AureaUniversalState, string>;
}
export declare const defaultStrings: AureaStrings;
export declare const ptBR: AureaStrings;
