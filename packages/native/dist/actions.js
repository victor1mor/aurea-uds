import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { AccessibilityInfo, Animated, Platform, Pressable, Share, View, useWindowDimensions } from "react-native";
import { aroDoEstilo, brilhoDoBotao, canto, comOpacidade, criarFolha, fioDoAcabamento, misturaOpaca, preenchimento, REACAO_AO_TOQUE, estadoAcessivel, dentroDaBorda } from "./estilos.js";
import { AnelQueGira } from "./giro.js";
import { abrirEndereco } from "./endereco.js";
import { IndicadorQueDesliza, useFilaQueDesliza } from "./deslize.js";
import { driverNativo, useReduceMotion } from "./movimento.js";
import { TextoQueTroca, useCorQueMuda, useIconeQueTroca, useLarguraQueAcompanha, useSegurar } from "./vida.js";
import { GlifoParado, Icon } from "./icon.js";
import { Text } from "./text.js";
import { AvisosContext, useAltoContraste, useDirecaoRtl, useAureaStrings, useAureaTheme, useAureaTokens, useSobreAMarca } from "./theme.js";
const MEDIDA = {
    xs: (s) => ({ altura: s.controlHSm, recheio: s.space3, vao: s.space1 + s.space05 }),
    sm: (s) => ({ altura: s.touchControlHSm, recheio: s.space3 + s.space05, vao: s.space1 + s.space05 }),
    md: (s) => ({ altura: s.touchControlHMd, recheio: s.space4, vao: s.space2 }),
    lg: (s) => ({ altura: s.touchControlHLg, recheio: s.space5, vao: s.space2 + s.space05 }),
    xl: (s) => ({ altura: s.touchControlHLg + s.space2, recheio: s.space6, vao: s.space2 + s.space05 }),
};
const FONTE = {
    xs: "xs", sm: "xs", md: "base", lg: "lg", xl: "lg",
};
const ICONE = {
    xs: "sm", sm: "sm", md: "md", lg: "lg", xl: "lg",
};
const LADO_DO_ICONE = {
    sm: (t) => t.size.iconSm, md: (t) => t.size.iconMd, lg: (t) => t.size.iconLg,
};
function pintar(t, tone) {
    const m = {
        neutral: { solido: t.color.secondary, texto: t.color.secondaryForeground, sobre: t.color.foreground },
        brand: { solido: t.color.primary, texto: t.color.primaryForeground, sobre: t.color.primaryEmphasis },
        danger: { solido: t.color.destructive, texto: t.color.destructiveForeground, sobre: t.color.danger400 ?? t.color.destructive },
        success: { solido: t.color.success, texto: t.color.successForeground, sobre: t.color.success400 ?? t.color.success },
        warning: { solido: t.color.warning, texto: t.color.warningForeground, sobre: t.color.warning400 ?? t.color.warning },
        info: { solido: t.color.info, texto: t.color.infoForeground, sobre: t.color.info400 ?? t.color.info },
    };
    return m[tone];
}
const EIXOS = {
    primary: ["solid", "brand"], secondary: ["solid", "neutral"], tertiary: ["solid", "neutral"],
    outline: ["outline", "neutral"], ghost: ["ghost", "neutral"],
    "primary-outline": ["outline", "brand"], "primary-ghost": ["ghost", "brand"],
    danger: ["solid", "danger"], "danger-outline": ["outline", "danger"], "danger-ghost": ["ghost", "danger"],
    link: ["link", "neutral"], "link-primary": ["link", "brand"], "link-danger": ["link", "danger"],
    nav: ["nav", "neutral"], "danger-soft": ["soft", "danger"],
};
function peleDoBotao(t, appearance, tone, marca, cor, secundario) {
    if (secundario && !marca)
        return { fundo: t.color.secondary, letra: t.color.primaryEmphasis };
    if (appearance === "solid")
        return { fundo: cor.solido, letra: cor.texto };
    const naMarca = marca ? comOpacidade(marca.tinta, 0.14) : null;
    const doTom = marca ? cor.sobre
        : tone === "neutral" ? t.color.foreground
            : tone === "brand" ? t.color.primaryEmphasis
                : cor.sobre;
    if (appearance === "link")
        return { fundo: "transparent", letra: doTom };
    if (appearance === "nav")
        return { fundo: "transparent", letra: marca ? cor.sobre : t.color.mutedForeground };
    if (appearance === "soft") {
        const fundo = naMarca ?? (tone === "neutral" ? t.color.muted
            : tone === "brand" ? comOpacidade(t.color.primary, 0.14)
                : tone === "danger" ? t.color.dangerBg
                    : tone === "success" ? t.color.successBg
                        : tone === "warning" ? t.color.warningBg : t.color.infoBg);
        return { fundo, letra: doTom };
    }
    const letra = corDaLetra(t, tone, appearance, marca, cor.sobre);
    if (appearance === "outline")
        return { fundo: naMarca ?? (tone !== "neutral" ? comOpacidade(cor.solido, 0.16) : preenchimento(t, 2)), letra };
    return { fundo: "transparent", letra };
}
function useOcupadoNoNavegador(ocupado, refDoApp) {
    const botao = React.useRef(null);
    const guardar = React.useCallback((no) => {
        botao.current = no;
        if (typeof refDoApp === "function")
            refDoApp(no);
        else if (refDoApp)
            refDoApp.current = no;
    }, [refDoApp]);
    React.useLayoutEffect(() => {
        if (!ocupado)
            return;
        const elemento = botao.current;
        elemento?.setAttribute("aria-disabled", "true");
        return () => elemento?.removeAttribute("aria-disabled");
    }, [ocupado]);
    return guardar;
}
const TONS_COM_COR = new Set(["success", "danger", "warning", "info"]);
function corDaLetra(t, tone, appearance, marca, sobre) {
    const deEstado = tone === "info" || tone === "success" || tone === "warning" || tone === "danger";
    return appearance === "outline" && !marca && deEstado && t.theme === "light" ? misturaOpaca(sobre, t.color.foreground, 0.8) : sobre;
}
function pintarSobreAMarca(base, marca, tone, appearance) {
    if (marca == null)
        return base;
    if (appearance === "solid" && TONS_COM_COR.has(tone))
        return { ...base, contorno: marca.tinta };
    return { solido: marca.tinta, texto: marca.fundo, sobre: marca.tinta };
}
const folha = criarFolha((t) => ({
    alvo: { minHeight: t.size.targetMin, justifyContent: "center" },
    alvoLargura: { alignSelf: "stretch" },
    caixa: {
        flexDirection: "row", alignItems: "center", justifyContent: "center",
        ...canto(t.size.radiusControl),
        borderWidth: t.size.borderWidth,
    },
    ...REACAO_AO_TOQUE,
    cresce: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
    sublinhado: { textDecorationLine: "underline" },
}));
async function compartilhar(dados, avisos, strings) {
    if (Platform.OS !== "web") {
        const mensagem = [dados.text, dados.url].filter(Boolean).join(" ");
        try {
            await Share.share(Platform.OS === "ios" && dados.url
                ? { url: dados.url, message: dados.text, title: dados.title }
                : { message: mensagem, title: dados.title });
        }
        catch { }
        return;
    }
    const g = globalThis;
    const nav = g.navigator;
    const url = dados.url ?? g.location?.href ?? "";
    const pacote = { url, ...(dados.title ? { title: dados.title } : null), ...(dados.text ? { text: dados.text } : null) };
    if (typeof nav?.share === "function" && (typeof nav.canShare !== "function" || nav.canShare(pacote))) {
        try {
            await nav.share(pacote);
            return;
        }
        catch (e) {
            if (e?.name === "AbortError")
                return;
        }
    }
    const avisar = (falhou) => {
        const texto = falhou ? strings.linkCopyFailed : strings.linkCopied;
        avisos?.add(falhou ? { title: texto, description: url, type: "danger", duration: 0 } : { title: texto, type: "success", duration: 2000 });
        AccessibilityInfo.announceForAccessibility(texto);
    };
    try {
        if (typeof nav?.clipboard?.writeText !== "function")
            throw new Error("no clipboard");
        await nav.clipboard.writeText(url);
        avisar(false);
    }
    catch {
        avisar(true);
    }
}
function useToqueComShare(share, onPress) {
    const avisos = React.useContext(AvisosContext);
    const strings = useAureaStrings();
    if (!share)
        return onPress;
    return (e) => { onPress?.(e); void compartilhar(share, avisos, strings); };
}
export function Button(props) {
    return _jsx(CorpoDoBotao, { ...props });
}
function acabamentoDoBotao(t, glow, ring, appearance, tone, disabled, corDoTexto, alto = false) {
    const comBrilho = !!glow && appearance === "solid" && tone === "brand" && !disabled;
    const comFio = !!ring && (appearance === "outline" || appearance === "soft");
    const anel = alto ? aroDoEstilo(t, appearance === "solid" && tone === "brand" ? t.color.primaryForeground : t.color.inputStrong, 1) : null;
    const acabamento = comBrilho || comFio || anel
        ? { boxShadow: [...(comBrilho ? [brilhoDoBotao(t)] : []), ...(comFio ? [fioDoAcabamento(t, tone, corDoTexto)] : []), ...(anel ? [anel] : [])] }
        : null;
    const marcaDoAcabamento = glow !== undefined || ring !== undefined || anel
        ? { dataSet: { ...(glow !== undefined ? { glow: String(glow) } : null), ...(ring !== undefined ? { ring: String(ring) } : null),
                ...(anel ? { aureaContrast: "high" } : null) } }
        : {};
    return { acabamento, marcaDoAcabamento };
}
function CorpoDoBotao({ children, variant, appearance: aparenciaPedida, tone: tomPedido, size = "md", href, quiet = false, grow = false, keepWidth = false, leadingIcon, trailingIcon, leading, trailing, icons, fullWidth = false, pressed, disabled: desativadoPedido, loading = false, loadingText, accessibilityLabel, semRecuo = false, share, glow, ring, onPress, onHoldConfirm, holdDuration = 1200, holdConfirmed, ...rest }) {
    const disabled = !!desativadoPedido || loading;
    const ocupadoNoNavegador = Platform.OS === "web" && loading && !desativadoPedido;
    const guardar = useOcupadoNoNavegador(ocupadoNoNavegador, rest.ref);
    const par = variant ? EIXOS[variant] : undefined;
    const appearance = aparenciaPedida ?? par?.[0] ?? "solid";
    const tone = tomPedido ?? par?.[1] ?? (aparenciaPedida === undefined && pressed === undefined ? "brand" : "neutral");
    const secundario = variant === "secondary" && aparenciaPedida === undefined && tomPedido === undefined;
    const link = appearance === "link" && !semRecuo;
    const t = useAureaTokens();
    const strings = useAureaStrings();
    const comShare = useToqueComShare(share, onPress);
    const aoTocar = href && !disabled
        ? (e) => { comShare?.(e); abrirEndereco(href); }
        : comShare;
    const s = folha(t);
    const marca = useSobreAMarca();
    const cor = pintarSobreAMarca(pintar(t, tone), marca, tone, appearance);
    const pele = peleDoBotao(t, appearance, tone, marca, cor, secundario);
    const medida = MEDIDA[size](t.size);
    const caixa = React.useMemo(() => ({
        height: medida.altura,
        paddingHorizontal: dentroDaBorda(t, medida.recheio),
        gap: medida.vao,
        backgroundColor: pele.fundo,
        borderColor: "transparent",
        ...(semRecuo ? { height: undefined, paddingHorizontal: 0, borderWidth: 0 } : null),
        ...(link ? { height: undefined, minHeight: t.size.space6, paddingHorizontal: 0, borderWidth: 0,
            gap: t.size.space1 + t.size.space05, ...canto(t.size.radiusSm) } : null),
    }), [medida.altura, medida.recheio, medida.vao, pele.fundo, semRecuo, link, t]);
    const corDoTexto = quiet && !marca && !(appearance === "solid" && (tone === "success" || tone === "warning" || tone === "info"))
        ? t.color.mutedForeground : pele.letra;
    const vaiTrocar = loading && loadingText !== undefined;
    const conteudo = vaiTrocar ? (loadingText === false ? null : loadingText) : children;
    const circulo = vaiTrocar && loadingText === false && !fullWidth && !semRecuo;
    const formaDoCirculo = circulo ? { width: medida.altura, paddingHorizontal: 0 } : null;
    const janela = useWindowDimensions().width;
    const [maior, setMaior] = React.useState({ janela, largura: 0 });
    const guardaLargura = keepWidth && !fullWidth && !grow;
    const larguraMinima = guardaLargura && maior.janela === janela && maior.largura > 0 ? { minWidth: maior.largura } : null;
    const nomeDoCirculo = circulo && accessibilityLabel == null && typeof children === "string" ? children : accessibilityLabel;
    const alto = useAltoContraste();
    const { acabamento, marcaDoAcabamento } = acabamentoDoBotao(t, glow, ring, appearance, tone, disabled, corDoTexto, alto && !semRecuo);
    const trocaDaFrente = useIconeQueTroca(loading ? undefined : leadingIcon);
    const trocaDeTras = useIconeQueTroca(circulo ? undefined : trailingIcon);
    const ladoDoIcone = LADO_DO_ICONE[ICONE[size]](t);
    const desenhoDoIcone = (nome, cor) => _jsx(GlifoParado.Provider, { value: true, children: _jsx(Icon, { name: nome, size: ICONE[size], color: cor, icons: icons }) });
    const encaixe = (troca, nome, cor) => !troca
        ? desenhoDoIcone(nome, cor)
        : _jsx(Animated.View, { onLayout: troca.aoMedir, style: troca.estiloDeQuemEntra, children: troca.recorte
                ? _jsx(View, { style: { width: ladoDoIcone, height: ladoDoIcone }, children: _jsx(Animated.View, { style: { position: "absolute", left: 0, top: 0, bottom: 0, overflow: "hidden",
                            width: troca.recorte.interpolate({ inputRange: [0, 1], outputRange: [0, ladoDoIcone] }) }, children: _jsx(View, { style: { width: ladoDoIcone }, children: desenhoDoIcone(nome, cor) }) }) })
                : desenhoDoIcone(nome, cor) });
    const fantasmas = [trocaDaFrente, trocaDeTras].map((troca, i) => troca.fantasma && troca.estiloDoFantasma
        ? _jsx(Animated.View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: troca.estiloDoFantasma, children: desenhoDoIcone(troca.fantasma.nome, corDoTexto) }, `f${i}-${troca.fantasma.n}`)
        : null);
    const escrita = !quiet || size === "xs" ? { size: FONTE[size] }
        : size === "sm" ? { type: "body-xs" } : { size: size === "md" ? "xs" : "base" };
    const textoDoBotao = (cor, letra) => _jsx(Text, { ...escrita, weight: 500, leading: "normal", style: [{ color: cor }, link && s.sublinhado], children: letra });
    const linha = (cor, vivo) => _jsxs(_Fragment, { children: [loading
                ? _jsx(AnelQueGira, { lado: LADO_DO_ICONE[ICONE[size]](t), cor: cor, acessibilidade: { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" } })
                : _jsxs(_Fragment, { children: [leading ?? null, leadingIcon ? encaixe(vivo ? trocaDaFrente : null, leadingIcon, cor) : null] }), typeof conteudo === "string"
                ? (vivo ? _jsx(TextoQueTroca, { render: (x) => textoDoBotao(cor, x), children: conteudo }) : textoDoBotao(cor, conteudo))
                : conteudo, trailingIcon && !circulo ? encaixe(vivo ? trocaDeTras : null, trailingIcon, cor) : null, circulo ? null : trailing ?? null] });
    const chaveDaForma = `${quiet ? 1 : 0}|${typeof conteudo === "string" ? conteudo : ""}|${loading ? 1 : 0}|${circulo ? 1 : 0}|${String(leadingIcon ?? "")}|${String(trailingIcon ?? "")}`;
    const largura = useLarguraQueAcompanha(chaveDaForma, !fullWidth && !semRecuo, linha(corDoTexto, false));
    const [larguraDaCaixa, setLarguraDaCaixa] = React.useState(0);
    const segurar = useSegurar({ ativo: !!onHoldConfirm && !disabled, duracao: holdDuration, aoConfirmar: onHoldConfirm, confirmado: holdConfirmed });
    const CaixaDoBotao = (segurar ? Animated.View : View);
    const fundoQueMuda = useCorQueMuda(String(caixa.backgroundColor));
    const corDoCheio = tone === "danger" ? { fundo: t.color.destructive, texto: t.color.destructiveForeground } : { fundo: t.color.primary, texto: t.color.primaryForeground };
    return (_jsx(Pressable, { disabled: disabled && !ocupadoNoNavegador, onPress: segurar ? undefined : aoTocar, onPressIn: segurar?.onPressIn, onPressOut: segurar?.onPressOut, delayLongPress: segurar ? holdDuration * 4 : undefined, accessibilityRole: href ? "link" : "button", accessibilityLabel: nomeDoCirculo, ...estadoAcessivel({ disabled: ocupadoNoNavegador ? undefined : !!disabled, pressed, ...(loading ? { busy: true } : null) }), style: ({ pressed: tocando }) => [
            s.alvo, fullWidth && s.alvoLargura,
            grow && [s.cresce, { minHeight: Math.max(t.size.targetMin, medida.altura) }],
            tocando && !disabled && s.pressionado, disabled && s.inerte,
        ], ...rest, ...(ocupadoNoNavegador ? { onPress: undefined, onPressIn: undefined, onPressOut: undefined, onLongPress: undefined } : null), ref: guardar, ...(segurar ? { accessibilityHint: [rest.accessibilityHint?.replace(/\.$/, ""), strings.holdToConfirm].filter(Boolean).join(". ") } : null), children: _jsxs(CaixaDoBotao, { onLayout: (e) => {
                const medido = e.nativeEvent.layout.width;
                largura.aoMedir(e);
                setLarguraDaCaixa(medido);
                if (guardaLargura)
                    setMaior((m) => (m.janela === janela && m.largura >= medido ? m : { janela, largura: medido }));
            }, style: [s.caixa, caixa, fundoQueMuda !== caixa.backgroundColor ? { backgroundColor: fundoQueMuda } : null, formaDoCirculo, larguraMinima, acabamento, largura.estilo, segurar && { overflow: "hidden", transform: [{ translateX: segurar.balanco }] }], ...marcaDoAcabamento, children: [linha(corDoTexto, true), fantasmas, segurar
                    ? _jsx(Animated.View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", "aria-hidden": true, style: { position: "absolute", left: 0, top: 0, bottom: 0, width: larguraDaCaixa, overflow: "hidden", backgroundColor: corDoCheio.fundo,
                            transform: [{ translateX: segurar.progresso.interpolate({ inputRange: [0, 1], outputRange: [-larguraDaCaixa, 0] }) }] }, children: _jsx(Animated.View, { style: [s.caixa, caixa, { width: larguraDaCaixa, backgroundColor: "transparent",
                                    transform: [{ translateX: segurar.progresso.interpolate({ inputRange: [0, 1], outputRange: [larguraDaCaixa, 0] }) }] }], children: linha(corDoCheio.texto, false) }) })
                    : null, largura.copia
                    ? _jsx(View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", "aria-hidden": true, style: { position: "absolute", left: 0, top: 0, width: 10000, opacity: 0, flexDirection: "row" }, children: _jsx(View, { onLayout: largura.aoMedirCopia, style: [s.caixa, caixa, formaDoCirculo, { alignSelf: "flex-start" }], children: largura.copia }) })
                    : null] }) }));
}
export function LinkButton(props) {
    return _jsx(CorpoDoBotao, { ...props, appearance: "ghost", semRecuo: true });
}
export function IconButton({ icon, name, ...props }) {
    return _jsx(BotaoDeIcone, { ...props, name: (name ?? icon) });
}
export function folgaDoToque(t, size = "md") {
    const lado = MEDIDA[size](t.size).altura;
    return Math.max(0, (Math.max(lado, t.size.targetMin) - lado) / 2);
}
function BotaoDeIcone({ name, label, variant, appearance: aparenciaPedida, tone: tomPedido, size = "md", fullWidth = false, loading = false, href, quiet = false, grow = false, icons, pressed, disabled: desativadoPedido, corDoIcone, pesoDoIcone, giroDoIcone, empurraoDoIcone = 0, share, glow, ring, onPress, ...comSobras }) {
    const { leading: _antes, trailing: _depois, ...rest } = comSobras;
    const t = useAureaTokens();
    const par = variant ? EIXOS[variant] : undefined;
    const appearance = aparenciaPedida ?? par?.[0] ?? "ghost";
    const tone = tomPedido ?? par?.[1] ?? "neutral";
    const disabled = !!desativadoPedido || loading;
    const ocupadoNoNavegador = Platform.OS === "web" && loading && !desativadoPedido;
    const guardar = useOcupadoNoNavegador(ocupadoNoNavegador, rest.ref);
    const comShare = useToqueComShare(share, onPress);
    const aoTocar = href && !disabled
        ? (e) => { comShare?.(e); abrirEndereco(href); }
        : comShare;
    const s = folha(t);
    const marca = useSobreAMarca();
    const cor = pintarSobreAMarca(pintar(t, tone), marca, tone, appearance);
    const pele = peleDoBotao(t, appearance, tone, marca, cor, variant === "secondary" && aparenciaPedida === undefined && tomPedido === undefined);
    const lado = MEDIDA[size](t.size).altura;
    const estica = fullWidth || grow;
    const corDaLetraDoIcone = corDoIcone && !marca ? corDoIcone
        : quiet && !marca && !(appearance === "solid" && (tone === "success" || tone === "warning" || tone === "info")) ? t.color.mutedForeground
            : pele.letra;
    const alto = useAltoContraste();
    const { acabamento, marcaDoAcabamento } = acabamentoDoBotao(t, glow, ring, appearance, tone, disabled, corDaLetraDoIcone, alto);
    const reduzir = useReduceMotion();
    const rtl = useDirecaoRtl();
    const giro = React.useRef(new Animated.Value(1)).current;
    const nomeDeAntes = React.useRef(name);
    React.useEffect(() => {
        const antes = nomeDeAntes.current;
        nomeDeAntes.current = name;
        if (!giroDoIcone || antes === name || reduzir !== false)
            return;
        giro.setValue(0);
        const a = Animated.spring(giro, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [name, giroDoIcone, reduzir, giro, t.spring.springFirm]);
    const caixa = React.useMemo(() => ({
        height: lado, width: estica ? "100%" : lado, paddingHorizontal: 0,
        ...canto(t.size.radiusControl),
        backgroundColor: pele.fundo,
        borderColor: "transparent",
    }), [t, lado, estica, pele.fundo]);
    return (_jsx(Pressable, { disabled: disabled && !ocupadoNoNavegador, onPress: aoTocar, accessibilityRole: href ? "link" : "button", accessibilityLabel: label, ...estadoAcessivel({ disabled: ocupadoNoNavegador ? undefined : disabled, pressed, ...(loading ? { busy: true } : null) }), style: ({ pressed: tocando }) => [
            s.alvo, estica ? null : { width: Math.max(lado, t.size.targetMin), alignItems: "center" },
            fullWidth && s.alvoLargura, grow && [s.cresce, { minHeight: Math.max(t.size.targetMin, lado) }],
            tocando && !disabled && s.pressionado, disabled && s.inerte,
        ], ...rest, ...(ocupadoNoNavegador ? { onPress: undefined, onPressIn: undefined, onPressOut: undefined, onLongPress: undefined } : null), ref: guardar, children: _jsx(View, { style: [s.caixa, caixa, acabamento], ...marcaDoAcabamento, children: loading ? _jsx(AnelQueGira, { lado: LADO_DO_ICONE[ICONE[size]](t), cor: corDaLetraDoIcone, acessibilidade: { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" } })
                : _jsx(Animated.View, { style: giroDoIcone ? { opacity: giro, transform: [
                            { translateX: giro.interpolate({ inputRange: [0, 1], outputRange: [-empurraoDoIcone * (rtl ? -1 : 1) * t.size.space1, 0] }) },
                            { rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ["-90deg", "0deg"] }) },
                            { scale: giro.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }
                        ] } : null, children: _jsx(GlifoParado.Provider, { value: !!giroDoIcone, children: _jsx(Icon, { name: name, size: ICONE[size], icons: icons, weight: pesoDoIcone, color: corDaLetraDoIcone }) }) }) }) }));
}
export function ThemeToggle({ mode = "light-dark", ...props }) {
    return mode === "light-dark-system"
        ? _jsx(ChaveDeTema, { disabled: !!props.disabled, icons: props.icons, testID: props.testID })
        : _jsx(BotaoDeTema, { ...props });
}
function ChaveDeTema({ disabled, icons, testID }) {
    const { preference, setTheme } = useAureaTheme();
    const t = useAureaTokens();
    const f = useAureaStrings();
    const fila = useFilaQueDesliza(preference);
    const opcoes = [["light", "sun", f.themeLight], ["dark", "moon", f.themeDark], ["system", "monitor", f.themeSystem]];
    const escolhida = { ...canto(t.size.radiusFull), backgroundColor: t.color.white, boxShadow: [...t.shadowLayers.shadowSm] };
    return (_jsxs(View, { accessibilityRole: "radiogroup", accessibilityLabel: f.themeChoice, testID: testID, style: { flexDirection: "row", alignSelf: "flex-start", padding: t.size.space1, ...canto(t.size.radiusControl), backgroundColor: t.color.muted }, children: [_jsx(IndicadorQueDesliza, { alvo: fila.alvo, aoFicarPronto: fila.aoFicarPronto, style: escolhida }), opcoes.map(([v, icone, nome], n) => {
                const marcada = preference === v;
                return (_jsx(Pressable, { disabled: disabled, onLayout: fila.medir(v), testID: testID ? `${testID}-${v}` : undefined, onPress: () => { if (!marcada)
                        setTheme(v); }, accessibilityRole: "radio", accessibilityLabel: nome, ...estadoAcessivel({ checked: marcada, disabled }), style: [{ width: t.size.targetMin, height: t.size.targetMin, alignItems: "center", justifyContent: "center" },
                        marcada && !fila.pronto && escolhida, disabled && REACAO_AO_TOQUE.inerte], children: _jsx(GlifoEmpurrado, { lugar: marcada ? n : null, escolhido: opcoes.findIndex(([x]) => x === preference), children: _jsx(Icon, { name: icone, size: "sm", icons: icons, weight: marcada ? "fill" : undefined, color: !marcada ? t.color.mutedForeground : v === "light" ? t.color.brandYellow : t.color.black }) }) }, v));
            })] }));
}
function GlifoEmpurrado({ lugar, escolhido, children }) {
    const t = useAureaTokens();
    const rtl = useDirecaoRtl();
    const reduzir = useReduceMotion();
    const anda = React.useRef(new Animated.Value(0)).current;
    const antes = React.useRef(escolhido);
    React.useEffect(() => {
        const de = antes.current;
        antes.current = escolhido;
        if (lugar == null || de === escolhido || reduzir !== false)
            return;
        anda.setValue(-Math.sign(escolhido - de) * (rtl ? -1 : 1) * t.size.space1);
        const a = Animated.spring(anda, { toValue: 0, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        a.start();
        return () => { a.stop(); anda.setValue(0); };
    }, [escolhido]);
    return _jsx(Animated.View, { style: { transform: [{ translateX: anda }] }, children: children });
}
function BotaoDeTema(props) {
    const { theme, toggleTheme } = useAureaTheme();
    const t = useAureaTokens();
    const s = useAureaStrings();
    const escuro = theme === "dark";
    return (_jsx(BotaoDeIcone, { ...props, name: escuro ? "sun" : "moon", label: escuro ? s.themeToLight : s.themeToDark, corDoIcone: escuro ? t.color.brandYellow : t.color.foreground, pesoDoIcone: "fill", giroDoIcone: true, empurraoDoIcone: escuro ? 1 : -1, onPress: toggleTheme }));
}
export function CloseButton({ label, onPress, disabled, icons, children, testID }) {
    const t = useAureaTokens();
    const s = useAureaStrings();
    const lado = t.size.touchControlHSm;
    return (_jsx(Pressable, { disabled: disabled, onPress: onPress, accessibilityRole: "button", accessibilityLabel: label ?? s.close, ...estadoAcessivel({ disabled: !!disabled }), hitSlop: t.size.space3, testID: testID, style: ({ pressed: tocando }) => [
            { width: lado, height: lado, alignItems: "center", justifyContent: "center",
                ...canto(t.size.radiusFull), backgroundColor: t.color.secondary },
            tocando && { opacity: REACAO_AO_TOQUE.pressionado.opacity, transform: [{ scale: 0.93 }] },
            disabled && REACAO_AO_TOQUE.inerte,
        ], children: children ?? _jsx(Icon, { name: "x", weight: "bold", size: "md", icons: icons, color: t.color.mutedForeground }) }));
}
