import * as React from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { useAltoContraste } from "./theme.js";
const midia = () => globalThis.matchMedia;
export function useMaisContraste() {
    const [mais, setMais] = React.useState(false);
    React.useEffect(() => {
        if (Platform.OS === "web") {
            const perguntar = midia();
            const consulta = typeof perguntar === "function" ? perguntar.call(globalThis, "(prefers-contrast: more)") : null;
            if (!consulta)
                return;
            setMais(consulta.matches);
            const ouvir = (e) => setMais(e.matches);
            consulta.addEventListener?.("change", ouvir);
            return () => consulta.removeEventListener?.("change", ouvir);
        }
        const a11y = AccessibilityInfo;
        const [perguntar, evento] = Platform.OS === "ios"
            ? [a11y.isDarkerSystemColorsEnabled, "darkerSystemColorsChanged"]
            : [a11y.isHighTextContrastEnabled, "highTextContrastChanged"];
        if (typeof perguntar !== "function")
            return;
        let vivo = true;
        perguntar.call(AccessibilityInfo).then((v) => { if (vivo)
            setMais(v); }, () => { });
        const inscricao = AccessibilityInfo.addEventListener(evento, setMais);
        return () => { vivo = false; inscricao?.remove?.(); };
    }, []);
    const doApp = useAltoContraste();
    return mais || doApp;
}
