import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, Modal, Platform, Pressable, ScrollView, View, useWindowDimensions, } from "react-native";
import Svg, { Path } from "react-native-svg";
import { SafeAreaInsetsContext, initialWindowMetrics } from "react-native-safe-area-context";
import { canto, criarFolha, estadoAcessivel, dentroDaBorda, juntarAvisos, letraDoToken } from "./estilos.js";
import { FundoEmVolta, NaSuperficie } from "./superficie.js";
import { Icon } from "./icon.js";
import { abrirEndereco } from "./endereco.js";
import { Text } from "./text.js";
import { ForaDaMarca, useDirecaoRtl, useTokensDoApp } from "./theme.js";
import { useReduceMotion, driverNativo } from "./movimento.js";
import { estiloDaCascata } from "./vida.js";
import { BottomSheet } from "./overlays.js";
import { breakpoints } from "@aurea-uds/tokens/native";
const folha = criarFolha((t) => ({
    camada: { flex: 1 },
    fundoDeToque: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
    painel: {
        position: "absolute",
        backgroundColor: t.color.popover,
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusCard),
        boxShadow: [...t.shadowLayers.shadowLg],
    },
    painelPopover: { paddingVertical: dentroDaBorda(t, t.size.space3), paddingHorizontal: dentroDaBorda(t, t.size.space4) },
    painelMenu: { paddingVertical: dentroDaBorda(t, t.size.space3), paddingHorizontal: dentroDaBorda(t, t.size.space1) },
    titulo: { marginBottom: t.size.space2 },
    rolagem: { flexGrow: 0, flexShrink: 1 },
    item: {
        minHeight: t.size.targetMin, flexDirection: "row", alignItems: "center",
        gap: t.size.space2, paddingVertical: t.size.space2, paddingHorizontal: t.size.space4,
        ...canto(t.size.radiusControl),
    },
    itemTocando: { backgroundColor: t.color.surface3, transform: [{ scale: 0.98 }] },
    itemTocandoPerigo: { backgroundColor: t.color.dangerBg, transform: [{ scale: 0.98 }] },
    desabilitado: { opacity: t.size.opacityDisabled },
    rotulo: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
    textos: { flexGrow: 1, flexShrink: 1, minWidth: 0, gap: t.size.space05 },
    itemComDescricao: { ...canto(t.size.radiusCard - t.size.space1) },
    indicador: { width: t.size.iconMd, height: t.size.iconMd, alignItems: "center", justifyContent: "center" },
    ponto: {
        width: t.size.space2, height: t.size.space2, ...canto(t.size.radiusFull),
        backgroundColor: t.color.mutedForeground,
    },
    rotuloDoGrupo: { paddingHorizontal: t.size.space4, paddingTop: t.size.space2, paddingBottom: t.size.space1 },
    separador: {
        height: t.size.borderWidth, marginVertical: t.size.space2, marginHorizontal: t.size.space2,
        backgroundColor: t.color.border,
    },
    fundoDoSubmenu: {
        position: "absolute", top: 0, right: 0, bottom: 0, left: 0,
        backgroundColor: t.color.popover,
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusLg),
        boxShadow: [...t.shadowLayers.shadowMd],
    },
}));
const larguraDaSeta = (t) => t.size.space5;
const alturaDaSeta = (t) => t.size.space3;
const preso = (v, min, max) => Math.max(min, Math.min(v, max));
function posicionar(a, c, W, H, r, d, pedido, alinhar = "center", rtl = false) {
    const vertical = pedido === "top" || pedido === "bottom";
    let lado = pedido;
    if (vertical) {
        const baixo = H - r.bottom - (a.y + a.height + d);
        const cima = a.y - d - r.top;
        if (pedido === "bottom" && c.height > baixo && cima > baixo)
            lado = "top";
        if (pedido === "top" && c.height > cima && baixo > cima)
            lado = "bottom";
    }
    else {
        const direita = W - r.right - (a.x + a.width + d);
        const esquerda = a.x - d - r.left;
        if (pedido === "right" && c.width > direita && esquerda > direita)
            lado = "left";
        if (pedido === "left" && c.width > esquerda && direita > esquerda)
            lado = "right";
    }
    const ponta = alinhar === "center" ? 0.5 : (alinhar === "end") !== (vertical && rtl) ? 1 : 0;
    const left = vertical ? a.x + (a.width - c.width) * ponta
        : lado === "right" ? a.x + a.width + d : a.x - d - c.width;
    const top = !vertical ? a.y + (a.height - c.height) * ponta
        : lado === "bottom" ? a.y + a.height + d : a.y - d - c.height;
    return {
        lado,
        left: preso(left, r.left, W - r.right - c.width),
        top: preso(top, r.top, H - r.bottom - c.height),
    };
}
export function useCamada(trigger, aoFecharTambem) {
    const [aberto, setAberto] = React.useState(false);
    const [ancora, setAncora] = React.useState(null);
    const [tamanho, setTamanho] = React.useState(null);
    const no = React.useRef(null);
    const { width: W, height: H } = useWindowDimensions();
    const props = trigger.props;
    const refOriginal = props.ref;
    const medir = React.useCallback((e) => {
        const alvo = no.current ?? e?.currentTarget;
        if (alvo && typeof alvo.measureInWindow === "function") {
            alvo.measureInWindow((x, y, width, height) => {
                if ([x, y, width, height].every(Number.isFinite))
                    setAncora({ x, y, width, height });
            });
            return;
        }
        const toque = e?.nativeEvent;
        if (toque)
            setAncora({ x: toque.pageX, y: toque.pageY, width: 0, height: 0 });
    }, []);
    const abertoAgora = React.useRef(aberto);
    abertoAgora.current = aberto;
    React.useEffect(() => { if (abertoAgora.current)
        medir(); }, [W, H, medir]);
    const fechar = React.useCallback(() => {
        setAberto(false);
        setAncora(null);
        setTamanho(null);
        aoFecharTambem?.();
    }, [aoFecharTambem]);
    const aoMedirPainel = React.useCallback((e) => {
        const { width, height } = e.nativeEvent.layout;
        setTamanho((antes) => antes && antes.width === width && antes.height === height ? antes : { width, height });
    }, []);
    const ref = React.useCallback((n) => {
        no.current = n ?? null;
        if (typeof refOriginal === "function")
            refOriginal(n);
        else if (refOriginal && typeof refOriginal === "object")
            refOriginal.current = n;
    }, [refOriginal]);
    const doApp = props.onPress;
    const tocar = React.useCallback((e) => {
        medir(e);
        setAberto(true);
        doApp?.(e);
    }, [medir, doApp]);
    const estado = {
        ...props.accessibilityState,
        ...(props.disabled != null ? { disabled: !!props.disabled } : null),
        ...(props.pressed !== undefined ? { checked: props.pressed } : null),
        expanded: aberto,
    };
    const gatilho = React.cloneElement(trigger, {
        ref, onPress: tocar, accessibilityState: estado, "aria-expanded": aberto,
    });
    return { aberto, ancora, tamanho, fechar, aoMedirPainel, gatilho };
}
const SEM_RECUO = { top: 0, right: 0, bottom: 0, left: 0 };
export function CamadaPresa({ c, side, seta = false, menu = false, label, testID, children, align = "center" }) {
    const tf = useTokensDoApp();
    const s = folha(tf);
    const { width: W, height: H } = useWindowDimensions();
    const reduzir = useReduceMotion();
    const sa = React.useContext(SafeAreaInsetsContext) ?? initialWindowMetrics?.insets ?? SEM_RECUO;
    const recuo = {
        top: tf.size.space3 + sa.top, right: tf.size.space3 + sa.right,
        bottom: tf.size.space3 + sa.bottom, left: tf.size.space3 + sa.left,
    };
    const distancia = seta ? alturaDaSeta(tf) : tf.size.space2;
    const pronto = c.aberto && c.ancora != null && c.tamanho != null;
    const rtl = useDirecaoRtl();
    const posAberto = pronto ? posicionar(c.ancora, c.tamanho, W, H, recuo, distancia, side, align, rtl) : null;
    const retrato = React.useRef(null);
    if (posAberto)
        retrato.current = { pos: posAberto, ancora: c.ancora, tamanho: c.tamanho };
    const [saida, setSaida] = React.useState(null);
    const [abertoVisto, setAbertoVisto] = React.useState(c.aberto);
    if (abertoVisto !== c.aberto) {
        setAbertoVisto(c.aberto);
        const r = retrato.current;
        setSaida(!c.aberto && r != null && reduzir === false ? r : null);
        if (!c.aberto)
            retrato.current = null;
    }
    const saindo = !c.aberto && saida != null;
    const pos = posAberto ?? (saindo ? saida.pos : null);
    const ancora = c.ancora ?? (saindo ? saida.ancora : null);
    const tamanho = c.tamanho ?? (saindo ? saida.tamanho : null);
    const progresso = React.useRef(new Animated.Value(0)).current;
    React.useEffect(() => {
        if (c.aberto) {
            if (!pronto) {
                progresso.setValue(0);
                return;
            }
            if (reduzir !== false) {
                progresso.setValue(1);
                return;
            }
            const laco = Animated.spring(progresso, {
                toValue: 1, ...(menu ? tf.spring.springSmooth : tf.spring.springFirm), useNativeDriver: driverNativo(),
            });
            laco.start();
            return () => laco.stop();
        }
        if (!saindo) {
            progresso.setValue(0);
            return;
        }
        if (reduzir !== false) {
            progresso.setValue(0);
            setSaida(null);
            return;
        }
        let feito = false;
        const terminar = () => { if (feito)
            return; feito = true; progresso.setValue(0); setSaida(null); };
        const laco = Animated.timing(progresso, {
            toValue: 0, duration: tf.size.durationFast, useNativeDriver: driverNativo(),
            easing: Easing.bezier(...tf.easing.easeStandard),
        });
        laco.start((fim) => { if (fim?.finished)
            terminar(); });
        const relogio = setTimeout(terminar, tf.size.durationBase);
        return () => { laco.stop(); clearTimeout(relogio); };
    }, [c.aberto, pronto, saindo, reduzir, progresso, menu, tf.spring.springSmooth, tf.spring.springFirm,
        tf.size.durationBase, tf.size.durationFast, tf.easing.easeStandard]);
    const passo = Math.min(distancia, alturaDaSeta(tf));
    const de = pos && (pos.lado === "bottom" || pos.lado === "right") ? -passo : passo;
    const desloca = progresso.interpolate({ inputRange: [0, 1], outputRange: [de, 0] });
    const entrada = pos
        ? {
            left: pos.left, top: pos.top, opacity: progresso,
            transform: [
                pos.lado === "top" || pos.lado === "bottom" ? { translateY: desloca } : { translateX: desloca },
                { scale: progresso.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
            ],
        }
        : { opacity: 0 };
    const nomeDaJanela = Platform.OS === "web" && !menu && label ? { "aria-label": label } : {};
    return (_jsx(ForaDaMarca, { children: _jsx(Modal, { visible: c.aberto || saindo, transparent: true, animationType: "none", statusBarTranslucent: true, navigationBarTranslucent: true, onRequestClose: c.fechar, testID: testID, ...nomeDaJanela, children: c.aberto || saindo ? (_jsxs(View, { style: s.camada, pointerEvents: saindo ? "none" : "auto", children: [_jsx(Pressable, { style: s.fundoDeToque, onPress: saindo ? undefined : c.fechar, accessible: false, testID: testID ? `${testID}-fundo` : undefined }), _jsxs(Animated.View, { testID: testID ? `${testID}-painel` : undefined, onLayout: saindo ? undefined : c.aoMedirPainel, onAccessibilityEscape: saindo ? undefined : c.fechar, pointerEvents: pos && !saindo ? "auto" : "none", accessibilityRole: menu ? "menu" : undefined, accessibilityLabel: label, style: [
                            s.painel, menu ? s.painelMenu : s.painelPopover,
                            { left: recuo.left, top: recuo.top,
                                maxWidth: W - recuo.left - recuo.right, maxHeight: H - recuo.top - recuo.bottom },
                            entrada,
                        ], children: [seta && pos && ancora && tamanho
                                ? _jsx(Seta, { tf: tf, lado: pos.lado, ancora: ancora, painel: { ...tamanho, x: pos.left, y: pos.top } })
                                : null, _jsx(CascataDoMenu.Provider, { value: menu && !saindo ? progresso : null, children: children })] })] })) : null }) }));
}
function Seta({ tf, lado, ancora, painel }) {
    const w = larguraDaSeta(tf);
    const h = alturaDaSeta(tf);
    const b = tf.size.borderWidth;
    const meio = b / 2;
    const vertical = lado === "top" || lado === "bottom";
    const ao = vertical
        ? preso(ancora.x + ancora.width / 2 - painel.x - b - w / 2, tf.size.space3, painel.width - 2 * b - w - tf.size.space3)
        : preso(ancora.y + ancora.height / 2 - painel.y - b - w / 2, tf.size.space3, painel.height - 2 * b - w - tf.size.space3);
    const linha = lado === "bottom" ? `M0 ${h} L${w / 2} ${meio} L${w} ${h}`
        : lado === "top" ? `M0 0 L${w / 2} ${h - meio} L${w} 0`
            : lado === "right" ? `M${h} 0 L${meio} ${w / 2} L${h} ${w}`
                : `M0 0 L${h - meio} ${w / 2} L0 ${w}`;
    const lugar = lado === "bottom" ? { top: -h, left: ao }
        : lado === "top" ? { bottom: -h, left: ao }
            : lado === "right" ? { left: -h, top: ao }
                : { right: -h, top: ao };
    return (_jsx(View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: [{ position: "absolute" }, lugar], children: _jsxs(Svg, { width: vertical ? w : h, height: vertical ? h : w, children: [_jsx(Path, { d: `${linha} Z`, fill: tf.color.popover }), _jsx(Path, { d: linha, fill: "none", stroke: tf.color.border, strokeWidth: b, strokeLinecap: "round", strokeLinejoin: "miter" })] }) }));
}
export function Popover({ trigger, title, children, side = "bottom", arrow = false, testID }) {
    const c = useCamada(trigger);
    return (_jsxs(_Fragment, { children: [c.gatilho, _jsxs(CamadaPresa, { c: c, side: side, seta: arrow, testID: testID, children: [_jsx(TituloDoPopover, { title: title }), _jsx(NaSuperficie.Provider, { value: true, children: _jsx(FundoEmVolta.Provider, { value: "cartao", children: typeof children === "string" ? _jsx(Text, { size: "md", tone: "muted", children: children }) : children }) })] })] }));
}
function TituloDoPopover({ title }) {
    const s = folha(useTokensDoApp());
    if (title == null || title === false)
        return null;
    return _jsx(Text, { size: "lg", weight: 500, accessibilityRole: "header", style: s.titulo, children: title });
}
const apagado = (k, aberto) => aberto != null && k !== aberto && !k.startsWith(`${aberto}/`) && !aberto.startsWith(`${k}/`);
export function DropdownMenu({ trigger, items, side = "bottom", align = "center", label, mobileSheet = false, testID, }) {
    const { width: W } = useWindowDimensions();
    const tf = useTokensDoApp();
    const s = folha(tf);
    const [subAberto, setSubAberto] = React.useState(null);
    const [marcado, setMarcado] = React.useState({});
    const fecharSub = React.useCallback(() => setSubAberto(null), []);
    const c = useCamada(trigger, fecharSub);
    const marcar = React.useCallback((k, v) => setMarcado((m) => ({ ...m, [k]: v })), []);
    const ctx = { tf, s, subAberto, setSubAberto, marcado, marcar, fechar: c.fechar };
    if (mobileSheet && W < breakpoints.breakpointMd) {
        return (_jsxs(_Fragment, { children: [c.gatilho, _jsx(BottomSheet, { open: c.aberto, onClose: c.fechar, title: label ?? "", testID: testID, children: _jsx(View, { accessibilityRole: "menu", accessibilityLabel: label, children: renderizar(items, "", null, ctx) }) })] }));
    }
    return (_jsxs(_Fragment, { children: [c.gatilho, _jsx(CamadaPresa, { c: c, side: side, align: align, menu: true, label: label, testID: testID, children: _jsx(ScrollView, { keyboardShouldPersistTaps: "handled", style: s.rolagem, children: renderizar(items, "", null, ctx) }) })] }));
}
const CascataDoMenu = React.createContext(null);
function ItemEmCascata({ i, children }) {
    const v = React.useContext(CascataDoMenu);
    const tf = useTokensDoApp();
    if (!v)
        return _jsx(_Fragment, { children: children });
    return _jsx(Animated.View, { style: estiloDaCascata(v, i, tf.size.space1), children: children });
}
function renderizar(items, prefixo, paiSub, ctx) {
    if (prefixo === "") {
        return renderizarNivel(items, prefixo, paiSub, ctx).map((no, i) => _jsx(ItemEmCascata, { i: i, children: no }, `c${i}`));
    }
    return renderizarNivel(items, prefixo, paiSub, ctx);
}
function renderizarNivel(items, prefixo, paiSub, ctx) {
    const { s, subAberto } = ctx;
    return items.map((it, i) => {
        const k = `${prefixo}${i}`;
        if (it === "separator") {
            return _jsx(View, { style: [s.separador, apagado(k, subAberto) && s.desabilitado], accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" }, k);
        }
        switch (it.kind ?? "item") {
            case "group": {
                const g = it;
                return (_jsxs(View, { children: [_jsx(RotuloDoGrupo, { ctx: ctx, k: k, children: g.label }), renderizar(g.items, `${k}/`, paiSub, ctx)] }, k));
            }
            case "radiogroup": {
                const g = it;
                const atual = g.value ?? ctx.marcado[k] ?? g.defaultValue;
                return (_jsxs(View, { accessibilityRole: "radiogroup", accessibilityLabel: typeof g.label === "string" ? g.label : undefined, children: [_jsx(RotuloDoGrupo, { ctx: ctx, k: k, children: g.label }), g.items.map((r, j) => {
                            const kr = `${k}/${j}`;
                            const escolhido = r.value === atual;
                            return (_jsx(Linha, { ctx: ctx, papel: "radio", rotulo: r.label, icone: r.leadingIcon, estado: { checked: escolhido }, inativo: !!r.disabled || apagado(kr, subAberto), marca: escolhido ? _jsx(View, { style: s.ponto }) : null, aoTocar: () => {
                                    if (!escolhido) {
                                        if (g.value === undefined)
                                            ctx.marcar(k, r.value);
                                        g.onValueChange?.(r.value);
                                    }
                                    ctx.fechar();
                                } }, kr));
                        })] }, k));
            }
            case "checkbox": {
                const cb = it;
                const ligado = cb.checked ?? ctx.marcado[k] ?? cb.defaultChecked ?? false;
                return (_jsx(Linha, { ctx: ctx, papel: "checkbox", rotulo: cb.label, icone: cb.leadingIcon, descricao: cb.description, ponta: cb.trailingIcon, estado: { checked: ligado }, inativo: !!cb.disabled || apagado(k, subAberto), marca: ligado ? _jsx(Icon, { name: "check", size: "sm", color: ctx.tf.color.mutedForeground }) : null, aoTocar: () => {
                        if (cb.checked === undefined)
                            ctx.marcar(k, !ligado);
                        cb.onCheckedChange?.(!ligado);
                    } }, k));
            }
            case "link": {
                const l = it;
                return (_jsx(Linha, { ctx: ctx, papel: "link", rotulo: l.label, icone: l.leadingIcon, descricao: l.description, ponta: l.trailingIcon, inativo: apagado(k, subAberto), aoTocar: () => {
                        abrirEndereco(l.href);
                        if (l.closeOnClick ?? true)
                            ctx.fechar();
                    } }, k));
            }
            case "submenu": {
                const sm = it;
                const aberto = subAberto === k || (subAberto?.startsWith(`${k}/`) ?? false);
                return (_jsx(LinhaDeSubmenu, { ctx: ctx, def: sm, aberto: aberto, inativo: !!sm.disabled || apagado(k, subAberto), alternar: () => ctx.setSubAberto(aberto ? paiSub : k), children: renderizar(sm.items, `${k}/`, k, ctx) }, k));
            }
            default: {
                const a = it;
                return (_jsx(Linha, { ctx: ctx, papel: "menuitem", rotulo: a.label, icone: a.leadingIcon, descricao: a.description, ponta: a.trailingIcon, destrutivo: a.destructive, inativo: !!a.disabled || apagado(k, subAberto), aoTocar: () => { juntarAvisos(a.onPress, a.onClick)?.(); ctx.fechar(); } }, k));
            }
        }
    });
}
function RotuloDoGrupo({ ctx, k, children }) {
    if (children == null || children === false)
        return null;
    return (_jsx(View, { style: [ctx.s.rotuloDoGrupo, apagado(k, ctx.subAberto) && ctx.s.desabilitado], children: typeof children === "string"
            ? _jsx(Text, { size: "xs", weight: 500, tone: "muted", accessibilityRole: "header", children: children })
            : children }));
}
function Linha({ ctx, papel, rotulo, icone, marca, estado, inativo = false, destrutivo = false, final, descricao, ponta, aoTocar, }) {
    const { tf, s } = ctx;
    const cor = destrutivo ? letraDoToken(tf, "destructive") ?? tf.color.destructive : tf.color.foreground;
    return (_jsxs(Pressable, { onPress: inativo ? undefined : aoTocar, disabled: inativo, 
        accessibilityRole: papel === "checkbox" ? "checkbox" : papel === "radio" ? "radio"
            : papel === "link" ? "link" : "menuitem", ...estadoAcessivel({ ...estado, disabled: inativo }), style: ({ pressed }) => [
            s.item, descricao != null && s.itemComDescricao,
            pressed && (destrutivo ? s.itemTocandoPerigo : s.itemTocando), inativo && s.desabilitado,
        ], children: [icone ? _jsx(Icon, { name: icone, size: "md", color: cor }) : null, descricao != null ? (_jsxs(View, { style: s.textos, children: [typeof rotulo === "string" || typeof rotulo === "number"
                        ? _jsx(Text, { size: "md", weight: 500, tone: destrutivo ? "danger" : "default", children: rotulo }) : rotulo, typeof descricao === "string" || typeof descricao === "number"
                        ? _jsx(Text, { size: "xs", tone: "muted", children: descricao }) : descricao] })) : typeof rotulo === "string" || typeof rotulo === "number"
                ? _jsx(Text, { size: "md", weight: 500, tone: destrutivo ? "danger" : "default", style: s.rotulo, children: rotulo })
                : _jsx(View, { style: s.rotulo, children: rotulo }), ponta ? _jsx(Icon, { name: ponta, size: "md", color: destrutivo ? cor : tf.color.mutedForeground }) : null, final, marca !== undefined ? _jsx(View, { style: s.indicador, children: marca }) : null] }));
}
function LinhaDeSubmenu({ ctx, def, aberto, inativo, alternar, children }) {
    const { tf, s } = ctx;
    const reduzir = useReduceMotion();
    const rtl = useDirecaoRtl();
    const giro = React.useRef(new Animated.Value(aberto ? 1 : 0)).current;
    const antes = React.useRef(aberto);
    React.useEffect(() => {
        const mudou = antes.current !== aberto;
        antes.current = aberto;
        if (!mudou || reduzir !== false) {
            giro.setValue(aberto ? 1 : 0);
            return;
        }
        const laco = Animated.timing(giro, {
            toValue: aberto ? 1 : 0, duration: tf.size.durationFast, useNativeDriver: driverNativo(),
            easing: Easing.bezier(...tf.easing.easeStandard),
        });
        laco.start();
        return () => laco.stop();
    }, [aberto, reduzir, giro, tf.size.durationFast, tf.easing.easeStandard]);
    const seta = (_jsx(Animated.View, { style: { transform: [{ scaleX: rtl ? -1 : 1 }, { rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "90deg"] }) }] }, children: _jsx(Icon, { name: "caret-right", size: "sm", color: tf.color.mutedForeground }) }));
    return (_jsxs(View, { children: [aberto ? _jsx(View, { pointerEvents: "none", style: s.fundoDoSubmenu }) : null, _jsx(Linha, { ctx: ctx, papel: "menuitem", rotulo: def.label, icone: def.leadingIcon, descricao: def.description, ponta: def.trailingIcon, estado: { expanded: aberto }, inativo: inativo, final: seta, aoTocar: alternar }), aberto ? children : null] }));
}
