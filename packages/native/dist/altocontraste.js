import * as React from "react";
import { Platform } from "react-native";
const REGRA = "@media (forced-colors:active){"
    + "[data-aurea-hc=ligada],[data-aurea-hc=escolhida]{forced-color-adjust:none;background-color:Highlight!important}"
    + "[data-aurea-hc=miolo]{forced-color-adjust:none;background-color:CanvasText!important}"
    + "[data-aurea-hc=ligada] [data-aurea-hc=miolo]{background-color:HighlightText!important}"
    + "[data-aurea-hc=caixa] path{stroke:CanvasText!important}"
    + "[data-aurea-hc=escolhida] *{color:HighlightText!important}"
    + "[data-aurea-hc=escolhida] [fill]:not([fill=none]){fill:HighlightText!important}"
    + "[data-aurea-hc=escolhida] [stroke]:not([stroke=none]){stroke:HighlightText!important}"
    + "}";
export function marcaHC(tipo) {
    if (Platform.OS !== "web")
        return {};
    return { dataSet: { aureaHc: tipo } };
}
const ID = "aurea-alto-contraste";
export function useRegraDoAltoContraste() {
    React.useInsertionEffect(() => {
        if (Platform.OS !== "web")
            return;
        const doc = globalThis.document;
        if (!doc || doc.getElementById(ID))
            return;
        const folha = doc.createElement("style");
        folha.id = ID;
        folha.textContent = REGRA;
        doc.head.append(folha);
    }, []);
}
