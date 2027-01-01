import { Platform, StyleSheet } from "react-native";
import { base } from "@aurea-uds/tokens/native";
export function createStyles(descrever) {
    const cache = new Map();
    return (t) => {
        const chave = `${t.theme}:${t.density}:${t.brand ?? ""}`;
        let folha = cache.get(chave);
        if (!folha) {
            folha = StyleSheet.create(descrever(t));
            cache.set(chave, folha);
        }
        return folha;
    };
}
export const criarFolha = createStyles;
export const withOpacity = (cor, pct) => /^#[0-9a-fA-F]{6}$/.test(cor)
    ? cor + Math.round(Math.max(0, Math.min(1, pct)) * 255).toString(16).padStart(2, "0")
    : cor;
export const comOpacidade = withOpacity;
export const preenchimento = (t, nivel) => comOpacidade(t.color.foreground, nivel === 1 ? 0.06 : nivel === 2 ? 0.1 : 0.2);
export const fundoDeCampo = (t, _naSuperficie, maisContraste = false) => ({
    ...(t.theme === "light"
        ? { backgroundColor: t.color.card, boxShadow: [...t.shadowLayers.shadowSm] }
        : { backgroundColor: preenchimento(t, 2) }),
    ...(maisContraste ? { borderColor: t.brand === "ember" ? t.color.primary : t.color.inputStrong } : null),
});
export const contornoDeErro = (t) => ({ borderColor: t.color.danger400 ?? t.color.destructive });
export const focoDoCampo = (t, maisContraste = false) => 
maisContraste || t.brand === "ember" ? t.color.focusStrong : t.color.primary;
export const bordaDeFoco = (t, maisContraste = false, respiro) => ({
    borderColor: focoDoCampo(t, maisContraste),
    borderWidth: t.size.focusWidth,
    ...(respiro != null ? { paddingHorizontal: respiro - t.size.focusWidth } : null),
});
export const dentroDaBorda = (t, distancia) => distancia - t.size.borderWidth;
export const semAnelDaWeb = () => (Platform.OS === "web" ? { outlineStyle: "none" } : {});
export const marcaDoControle = (t, branca, maisContraste = false) => maisContraste ? t.color.brandYellowInk : branca;
export const misturaOpaca = (frente, fundo, pct) => {
    const hex = /^#([0-9a-fA-F]{6})$/;
    const a = hex.exec(frente), b = hex.exec(fundo);
    if (!a || !b)
        return frente;
    const canal = (h, i) => parseInt(h.slice(i, i + 2), 16);
    return "#" + [0, 2, 4].map((i) => Math.round(canal(a[1], i) * pct + canal(b[1], i) * (1 - pct))
        .toString(16).padStart(2, "0")).join("");
};
const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const tela = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const paraOklab = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const doOklab = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return "#" + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
        .map((c) => Math.round(Math.min(1, Math.max(0, tela(c))) * 255).toString(16).padStart(2, "0")).join("");
};
export const misturaNoOklab = (frente, fundo, pct) => {
    const hex = /^#[0-9a-fA-F]{6}$/;
    if (!hex.test(frente) || !hex.test(fundo))
        return frente;
    const a = paraOklab(frente), b = paraOklab(fundo);
    return doOklab([0, 1, 2].map((i) => a[i] * pct + b[i] * (1 - pct)));
};
export const corDoEscolhido = (t) => t.theme === "light" ? t.color.foreground : t.color.primaryEmphasis;
export const letraDoAmarelo = (t) => t.theme === "light" ? t.color.primaryEmphasis : t.color.primary;
export const aroDoEstilo = (t, cor, vezes = 1.5) => ({ offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: vezes * t.size.borderWidth, color: cor, inset: true });
export const fioDoAcabamento = (t, tom, corDaLetra) => aroDoEstilo(t, comOpacidade(tom === "primary" || tom === "brand" ? t.color.primary : tom === "success" ? t.color.success
    : tom === "danger" ? t.color.destructive : tom === "info" ? t.color.info : tom === "warning" ? t.color.warning
        : corDaLetra, 0.3), 1);
export const brilhoDoBotao = (t) => ({ offsetX: 0, offsetY: t.size.space1, blurRadius: t.size.space3 + t.size.space05, spreadDistance: 0,
    color: comOpacidade(t.color.primary, 0.4) });
export const marcaDoEstilo = (nome, valor) => valor ? { dataSet: { [nome]: valor } } : {};
export const peleDoSegmento = (t, estilo) => {
    const neutra = { fundo: t.color.segment, letra: t.color.foreground, sombra: true, aro: null, ponto: false };
    switch (estilo) {
        case "neutral": return neutra;
        case "contrast": return { fundo: t.color.foreground, letra: t.color.background, sombra: false, aro: null, ponto: false };
        case "brand": return { fundo: t.color.primary, letra: t.color.primaryForeground, sombra: false, aro: null, ponto: false };
        case "ring": return { ...neutra, aro: t.color.primary };
        case "dot": return { ...neutra, ponto: true };
        case "emphasis": return { ...neutra, letra: corDoEscolhido(t) };
        default: return null;
    }
};
export const peleDoAtual = (t, estilo) => {
    const p = (fundo, letra, extra = {}) => ({ fundo, letra, aro: null, degrade: null, negrito: false, barra: false, ...extra });
    const nada = "transparent";
    switch (estilo) {
        case "neutral": return p(t.color.secondary, t.color.foreground);
        case "contrast": return p(t.color.foreground, t.color.background);
        case "brand": return p(t.color.primary, t.color.primaryForeground);
        case "ring": return p(nada, t.color.foreground, { aro: t.color.primary });
        case "plain": return p(nada, t.color.foreground, { negrito: true });
        case "brand-white": return p(t.color.primary, t.color.white);
        case "white-ring": return p(t.color.white, t.color.brandYellowInk, { aro: t.color.primary });
        case "brand-gradient": return p(t.color.primary, t.color.primaryForeground, { degrade: misturaNoOklab(t.color.primary, t.color.white, 0.3) });
        case "bar-ink": return p(t.color.primaryForeground, t.color.primary, { barra: true });
        case "bar-ring": return p(nada, t.color.primaryForeground, { aro: t.color.primaryForeground, barra: true });
        case "bar-plain": return p(nada, t.color.primaryForeground, { negrito: true, barra: true });
        case "bar-light": return p(misturaNoOklab(t.color.primary, t.color.white, 0.45), t.color.brandYellowInk, { barra: true });
        default: return null;
    }
};
export const fundoDaPele = (pele) => {
    if (!pele.degrade)
        return { backgroundColor: pele.fundo };
    const degrade = `linear-gradient(135deg, ${pele.fundo} 20%, ${pele.degrade})`;
    return { backgroundColor: pele.fundo, backgroundImage: degrade, experimental_backgroundImage: degrade };
};
export const peleDoPonto = (t, estilo, ultimo) => {
    switch (estilo) {
        case "ring": return { fundo: "transparent", aro: t.color.primary, halo: null };
        case "latest": return ultimo
            ? { fundo: t.color.primary, aro: null, halo: comOpacidade(t.color.primary, 0.28) }
            : { fundo: t.color.mutedForeground, aro: null, halo: null };
        case "contrast": return { fundo: t.color.foreground, aro: null, halo: null };
        default: return null;
    }
};
export const canto = (raio, curva = "continuous") => ({ borderRadius: raio, borderCurve: curva });
export const cantosDeCima = (raio) => ({ borderTopLeftRadius: raio, borderTopRightRadius: raio, borderCurve: "continuous" });
export const cantosDaBarra = (raio, baixo) => ({ borderTopLeftRadius: raio, borderTopRightRadius: raio, borderBottomLeftRadius: baixo, borderBottomRightRadius: baixo, borderCurve: "continuous" });
export const peleDoCartao = (t) => ({
    ...canto(t.size.radiusCard),
    padding: dentroDaBorda(t, t.size.cardPad),
    backgroundColor: t.color.card,
    borderWidth: t.size.borderWidth,
    borderColor: "transparent",
});
export const peleDoCartaoEscolhido = (t) => ({ borderColor: "transparent", backgroundColor: comOpacidade(t.color.primary, 0.12) });
export function juntarAvisos(novo, antigo) {
    if (!novo)
        return antigo;
    if (!antigo)
        return novo;
    return (...a) => { novo(...a); antigo(...a); };
}
export const acentoDoTom = (t, tom) => tom === "primary" ? t.color.primaryEmphasis
    : tom === "info" ? t.color.info400 ?? t.color.info
        : tom === "success" ? t.color.success400 ?? t.color.success
            : tom === "warning" ? t.color.warning400 ?? t.color.warning
                : tom === "danger" ? t.color.danger400 ?? t.color.destructive
                    : t.color.secondaryForeground;
const PAR_DE_LETRA = {
    success: "success400", info: "info400", warning: "warning400", destructive: "danger400",
};
export const letraDoToken = (t, token) => (PAR_DE_LETRA[token] ? t.color[PAR_DE_LETRA[token]] : undefined) ?? t.color[token];
export const preenchimentoDoTom = (t, tom) => tom === "primary" ? [t.color.primary, t.color.primaryForeground]
    : tom === "success" ? [t.color.success, t.color.successForeground]
        : tom === "warning" ? [t.color.warning, t.color.warningForeground]
            : tom === "info" ? [t.color.info, t.color.infoForeground]
                : tom === "danger" ? [t.color.destructive, t.color.destructiveForeground]
                    : undefined;
export const fundoDoTom = (t, tom) => tom === "info" ? t.color.infoBg
    : tom === "success" ? t.color.successBg
        : tom === "warning" ? t.color.warningBg
            : tom === "danger" ? t.color.dangerBg
                : undefined;
export const fioDoEscolhido = (t) => ({
    position: "absolute", left: 0, right: 0, bottom: 0, height: 2,
    ...canto(t.size.radiusFull), backgroundColor: comOpacidade(t.color.primary, 0.75),
});
export const REACAO_AO_TOQUE = {
    pressionado: { opacity: 0.9, transform: [{ scale: 0.97 }] },
    inerte: { opacity: base.opacityDisabled },
};
export function estadoAcessivel(estado, papel) {
    if (!estado)
        return { accessibilityState: undefined };
    const { pressed, ...resto } = estado;
    const doAparelho = pressed === undefined ? resto : { ...resto, checked: pressed };
    const escolhido = resto.selected;
    return {
        accessibilityState: doAparelho,
        "aria-checked": resto.checked,
        "aria-selected": papel ? undefined : escolhido,
        "aria-current": escolhido ? (papel === "link" ? "page" : papel === "step" ? "step" : undefined) : undefined,
        "aria-disabled": resto.disabled,
        "aria-expanded": resto.expanded,
        "aria-busy": resto.busy,
        "aria-pressed": pressed ?? (papel === "button" ? escolhido : undefined),
    };
}
export function larguraPedida(t, largura) {
    if (typeof largura === "number" || largura === "auto")
        return largura;
    const n = parseFloat(largura);
    return largura.endsWith("rem") ? n * t.remInDp : largura.endsWith("px") ? n : largura;
}
