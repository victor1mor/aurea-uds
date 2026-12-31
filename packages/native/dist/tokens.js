import { base, themes, densities, brands, tracking, shadowLayers, themeShadowLayers, springs, REM_EM_DP } from "@aurea-uds/tokens/native";
const ehCor = (v) => typeof v === "object" && v !== null && "hex" in v;
const ehSombra = (v) => typeof v === "object" && v !== null && "blurRadius" in v;
function mesclar(...grupos) {
    return Object.assign({}, ...grupos);
}
const PESOS = [400, 500, 600, 700, 800];
function normalizarEscala(entrada, familiaCrua) {
    const disponiveis = PESOS.filter((p) => entrada?.[String(p)]);
    const escala = {};
    for (const p of PESOS) {
        const exato = entrada?.[String(p)];
        if (exato) {
            escala[p] = exato;
            continue;
        }
        const perto = disponiveis
            .slice()
            .sort((a, b) => Math.abs(a - p) - Math.abs(b - p) || a - b)[0];
        escala[p] = (perto && entrada?.[String(perto)]) || familiaCrua;
    }
    const italico = entrada?.["400i"];
    if (italico)
        escala.italic = italico;
    return escala;
}
export function resolveTokens(theme, density, fontFamilies, brand) {
    const marca = brand ? brands[brand]?.[theme] : undefined;
    if (brand && !marca)
        throw new Error(`Aurea: the brand "${brand}" does not exist in the tokens`);
    const cru = mesclar(base, themes[theme], marca ?? {}, densities[density]);
    const color = {};
    const size = {};
    const shadow = {};
    const easing = {};
    const texto = {};
    for (const [nome, valor] of Object.entries(cru)) {
        if (ehCor(valor))
            color[nome] = valor.hex;
        else if (ehSombra(valor))
            shadow[nome] = valor;
        else if (typeof valor === "number")
            size[nome] = valor;
        else if (Array.isArray(valor))
            easing[nome] = valor;
        else if (typeof valor === "string")
            texto[nome] = valor;
    }
    const font = {
        ui: normalizarEscala(fontFamilies?.ui, texto.fontUi ?? "System"),
        code: normalizarEscala(fontFamilies?.code, texto.fontCode ?? "System"),
        heading: normalizarEscala(fontFamilies?.heading ?? fontFamilies?.ui, texto.fontHeading ?? texto.fontUi ?? "System"),
    };
    return { theme, density, brand: brand ?? null, color, size, font, shadow, shadowLayers: { ...shadowLayers, ...themeShadowLayers[theme] }, easing, spring: springs, tracking: { ...tracking }, remInDp: REM_EM_DP };
}
export const resolverTokens = resolveTokens;
