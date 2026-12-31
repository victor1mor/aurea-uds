import * as React from "react";
/** Tells the screens that a bottom bar floats over them, so a Screen reserves the room it takes. Native only. */
export declare function BottomNavProvider({ children }: {
    /** The navigator whose screens sit under the bar. */
    children?: React.ReactNode;
}): React.JSX.Element;
export declare function useBottomNavSpace(): number;
export declare function useAnotarBottomNav(): ((n: number) => void) | null;
