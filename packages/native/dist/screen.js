import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Keyboard, Platform, RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaInsetsContext, SafeAreaView, initialWindowMetrics } from "react-native-safe-area-context";
import { useBottomNavSpace } from "./barranav.js";
import { criarFolha } from "./estilos.js";
import { useAureaTokens } from "./theme.js";
const folha = criarFolha((t) => ({
    raiz: { flex: 1 },
    fundo_background: { backgroundColor: t.color.background },
    fundo_surface1: { backgroundColor: t.color.surface1 },
    fundo_surface2: { backgroundColor: t.color.surface2 },
    respiro: { padding: t.size.space4 },
    conteudo: { flexGrow: 1 },
    rodape: { marginTop: "auto", padding: t.size.space4 },
    rodapeNoRespiro: { marginTop: "auto", paddingTop: t.size.space4 },
}));
const TODAS_AS_BORDAS = ["top", "right", "bottom", "left"];
export function Screen(props) {
    const temProvedor = React.useContext(SafeAreaInsetsContext) != null;
    if (Platform.OS === "web" && !temProvedor) {
        return _jsx(SafeAreaInsetsContext.Provider, { value: SEM_FOLGA, children: _jsx(CascaDaTela, { ...props }) });
    }
    return _jsx(CascaDaTela, { ...props });
}
const SEM_FOLGA = { top: 0, right: 0, bottom: 0, left: 0 };
function CascaDaTela({ edges = TODAS_AS_BORDAS, padded = true, scroll = false, background = "background", onRefresh, refreshing, footer, style, children, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const fundo = s[`fundo_${background}`];
    const respiroDaBarra = useBottomNavSpace();
    return (_jsxs(SafeAreaView, { style: [s.raiz, fundo, !scroll && padded && s.respiro, style], edges: edges, ...rest, children: [scroll ? (_jsx(ScrollView, { style: s.raiz, 
                focusable: Platform.OS === "web", 
                contentContainerStyle: [
                    s.conteudo, padded && s.respiro,
                    respiroDaBarra > 0 && footer == null
                        && { paddingBottom: (padded ? t.size.space4 : 0) + respiroDaBarra },
                ], 
                refreshControl: onRefresh ? (_jsx(RefreshControl, { refreshing: !!refreshing, onRefresh: onRefresh, tintColor: t.color.primary, colors: [t.color.primary], progressBackgroundColor: t.color.card })) : undefined, 
                keyboardShouldPersistTaps: "handled", children: children })) : (children), footer != null && (_jsx(Rodape, { dentroDoRespiro: !scroll && padded, pegaABorda: edges.includes("bottom"), respiroDaBarra: respiroDaBarra, children: footer }))] }));
}
function Rodape({ dentroDoRespiro, pegaABorda, respiroDaBarra, children }) {
    const t = useAureaTokens();
    const s = folha(t);
    const recuo = [
        dentroDoRespiro ? s.rodapeNoRespiro : s.rodape,
        respiroDaBarra > 0
            && { paddingBottom: (dentroDoRespiro ? 0 : t.size.space4) + respiroDaBarra },
    ];
    if (pegaABorda || respiroDaBarra > 0)
        return _jsx(View, { style: recuo, children: children });
    return _jsx(SafeAreaView, { edges: ["bottom"], style: recuo, children: children });
}
export function useRecuoDoSistema() {
    const doContexto = React.useContext(SafeAreaInsetsContext);
    return (doContexto ?? initialWindowMetrics?.insets)?.bottom ?? 0;
}
function useTecladoAberto() {
    const [aberto, setAberto] = React.useState(false);
    React.useEffect(() => {
        const mostra = Keyboard.addListener("keyboardDidShow", () => setAberto(true));
        const esconde = Keyboard.addListener("keyboardDidHide", () => setAberto(false));
        return () => { mostra.remove(); esconde.remove(); };
    }, []);
    return aberto;
}
export function RecuoDaFolha({ comTeclado = false }) {
    const recuo = useRecuoDoSistema();
    const teclado = useTecladoAberto();
    return _jsx(View, { style: { height: comTeclado && teclado ? 0 : recuo } });
}
