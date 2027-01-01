import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
import { I18nManager, useColorScheme } from "react-native";
import { IconRegistryProvider } from "./icon.js";
import { comOpacidade, misturaOpaca } from "./estilos.js";
import { useMarcarPrimeiraTela } from "./movimento.js";
import { defaultStrings } from "./strings.js";
import { resolverTokens, } from "./tokens.js";
const SEM_MODOS = { alto: false, texto: "md" };
function aplicarModos(t, m) {
    if (!m.alto && m.texto === "md")
        return t;
    const s = t.size;
    const size = m.texto === "lg" ? { ...s,
        textXs: s.textXs + 2, textSm: s.textSm + 2, textBase: s.textBase + 2,
        textLg: s.textLg + 2, textXl: s.textXl + 2, text2xl: s.text2xl + 2 } : s;
    const c = t.color;
    const color = m.alto ? { ...c,
        mutedForeground: misturaOpaca(c.foreground, c.background, 0.8),
        controlThumb: c.brandYellowInk, controlSelectedForeground: c.brandYellowInk, controlSelectedDot: c.brandYellowInk } : c;
    return { ...t, size, color };
}
const DENSIDADE_PADRAO = "comfortable";
const TEMA_PADRAO = "light";
const Contexto = React.createContext(null);
export function AureaProvider({ children, theme, density, brand, defaultTheme, defaultDensity, fontFamilies, icons, strings, direction, highContrast, textSize, onThemeChange, onDensityChange, onThemePreferenceChange, toastPlacement, }) {
    const deFora = React.useContext(Contexto);
    const alto = highContrast ?? deFora?.modos?.alto ?? false, texto = textSize ?? deFora?.modos?.texto ?? "md";
    const modos = React.useMemo(() => ({ alto, texto }), [alto, texto]);
    const doAparelho = useColorScheme();
    const [temaInterno, setTemaInterno] = React.useState(defaultTheme ?? null);
    const [densidadeInterna, setDensidadeInterna] = React.useState(defaultDensity ?? null);
    const temaProprio = theme ?? temaInterno;
    const temaDoSistema = doAparelho === "dark" ? "dark" : doAparelho === "light" ? "light" : TEMA_PADRAO;
    const temaEfetivo = temaProprio === "system"
        ? temaDoSistema
        : temaProprio ?? deFora?.tokens.theme ?? temaDoSistema;
    const preferencia = temaProprio ?? temaEfetivo;
    const lugarDosAvisos = toastPlacement ?? deFora?.lugarDosAvisos;
    const densidadeEfetiva = density ?? densidadeInterna ?? deFora?.controle.density ?? DENSIDADE_PADRAO;
    const fontes = fontFamilies ?? deFora?.fontes;
    const marca = brand ?? deFora?.marca ?? null;
    const controlado = theme !== undefined;
    const densidadeControlada = density !== undefined;
    const setTheme = React.useCallback((p) => {
        if (!controlado)
            setTemaInterno(p);
        onThemePreferenceChange?.(p);
        onThemeChange?.(p === "system" ? temaDoSistema : p);
    }, [controlado, onThemeChange, onThemePreferenceChange, temaDoSistema]);
    const setDensity = React.useCallback((d) => {
        if (!densidadeControlada)
            setDensidadeInterna(d);
        onDensityChange?.(d);
    }, [densidadeControlada, onDensityChange]);
    const valor = React.useMemo(() => {
        const comTema = (tema) => aplicarModos(resolverTokens(tema, densidadeEfetiva, fontes, marca), modos);
        const proprio = {
            controle: {
                theme: temaEfetivo,
                preference: preferencia,
                density: densidadeEfetiva,
                setTheme,
                setDensity,
                toggleTheme: () => setTheme(temaEfetivo === "dark" ? "light" : "dark"),
            },
            tokens: comTema(temaEfetivo),
            modos,
            strings: strings ? { ...(deFora?.strings ?? defaultStrings), ...strings } : deFora?.strings ?? defaultStrings,
            fontes,
            marca,
            lugarDosAvisos,
            raiz: null,
        };
        const app = temaProprio == null ? deFora?.raiz : null;
        return app ? { ...proprio, raiz: { ...proprio, tokens: comTema(app.tokens.theme) } } : proprio;
    }, [temaEfetivo, temaProprio, densidadeEfetiva, setTheme, setDensity, fontes, strings, marca, modos, deFora, preferencia, lugarDosAvisos]);
    const comIcones = icons
        ? _jsx(IconRegistryProvider, { registry: icons, children: children })
        : children;
    const conteudo = direction
        ? _jsx(DirecaoContext.Provider, { value: direction, children: comIcones })
        : comIcones;
    useMarcarPrimeiraTela();
    return _jsx(Contexto.Provider, { value: valor, children: conteudo });
}
const DirecaoContext = React.createContext(null);
export function useLugarDosAvisos() {
    return React.useContext(Contexto)?.lugarDosAvisos;
}
export function useAltoContraste() {
    return React.useContext(Contexto)?.modos?.alto ?? false;
}
export function useDirecaoRtl() {
    const d = React.useContext(DirecaoContext);
    return d ? d === "rtl" : I18nManager.isRTL;
}
function usar(hook) {
    const v = React.useContext(Contexto);
    if (v === null) {
        throw new Error(`${hook}: no <AureaProvider> above this component. React Native has no style `
            + `cascade, so without the provider there is no theme to read — and a silent default here `
            + `would draw the whole app in the wrong theme with nothing saying so.`);
    }
    return v;
}
export function useAureaTheme() {
    return usar("useAureaTheme").controle;
}
export function useAureaTokens() {
    return usar("useAureaTokens").tokens;
}
export const AvisosContext = React.createContext(null);
export function useAureaStrings() {
    return usar("useAureaStrings").strings;
}
const SobreAMarcaCtx = React.createContext(null);
export const SobreAMarca = SobreAMarcaCtx;
export function useSobreAMarca() {
    return React.useContext(SobreAMarcaCtx);
}
export function ForaDaMarca({ children }) {
    const v = React.useContext(Contexto);
    const corpo = _jsx(SobreAMarcaCtx.Provider, { value: null, children: children });
    return v?.raiz ? _jsx(Contexto.Provider, { value: v.raiz, children: corpo }) : corpo;
}
export function useTokensDoApp() {
    const v = usar("useTokensDoApp");
    return (v.raiz ?? v).tokens;
}
export function TemaDentro({ tema, children }) {
    const v = usar("TemaDentro");
    const valor = React.useMemo(() => ({
        ...v,
        tokens: aplicarModos(resolverTokens(tema, v.controle.density, v.fontes, v.marca), v.modos ?? SEM_MODOS),
        raiz: v.raiz ?? v,
    }), [v, tema]);
    if (v.tokens.theme === tema)
        return _jsx(_Fragment, { children: children });
    return _jsx(Contexto.Provider, { value: valor, children: children });
}
export function usePeleSobreAMarca() {
    const marca = useSobreAMarca();
    return marca == null
        ? null
        : { borderColor: "transparent", backgroundColor: comOpacidade(marca.tinta, 0.14), color: marca.tinta };
}
