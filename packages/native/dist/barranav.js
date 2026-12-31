import { jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
const BarraCtx = React.createContext(null);
export function BottomNavProvider({ children }) {
    const [espaco, setEspaco] = React.useState(0);
    const valor = React.useMemo(() => ({ espaco, anotar: setEspaco }), [espaco]);
    return _jsx(BarraCtx.Provider, { value: valor, children: children });
}
export function useBottomNavSpace() {
    return React.useContext(BarraCtx)?.espaco ?? 0;
}
export function useAnotarBottomNav() {
    return React.useContext(BarraCtx)?.anotar ?? null;
}
