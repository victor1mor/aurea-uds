import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, KeyboardAvoidingView as KeyboardAvoidingViewRN, Modal, Platform, Pressable, ScrollView, TextInput, View, } from "react-native";
import Svg, { Path } from "react-native-svg";
import { juntarAvisos, canto, cantosDeCima, criarFolha, estadoAcessivel, peleDoCartao, peleDoCartaoEscolhido, preenchimento, fundoDeCampo, bordaDeFoco, dentroDaBorda, semAnelDaWeb, marcaDoControle, aroDoEstilo, peleDoSegmento, marcaDoEstilo, contornoDeErro, acentoDoTom } from "./estilos.js";
import { useFundoEmVolta, useNaSuperficie } from "./superficie.js";
import { useMaisContraste } from "./contraste.js";
import { marcaHC, useRegraDoAltoContraste } from "./altocontraste.js";
import { FilaRolante } from "./rolagem.js";
import { IconButton } from "./actions.js";
import { Badge, LETRA_DO_SELO } from "./display.js";
import { Icon } from "./icon.js";
import { useReduceMotion, driverNativo } from "./movimento.js";
import { useAlturaQueAbre, useMarcaQueEntra, useMarcaQueSai, useSobeQuandoEscolhido, NumeroQueRola, animarMola } from "./vida.js";
import { IndicadorQueDesliza, useFilaQueDesliza } from "./deslize.js";
import { RecuoDaFolha } from "./screen.js";
import { Text } from "./text.js";
import { useAureaStrings, useAureaTokens, useTokensDoApp, usePeleSobreAMarca, ForaDaMarca } from "./theme.js";
export const alturaDoTamanho = (t, s) => s === "sm" ? t.size.touchControlHSm : s === "lg" ? t.size.touchControlHLg : t.size.touchControlHMd;
const fonteDoTamanho = (t, s) => s === "sm" ? t.size.textSm : s === "lg" ? t.size.textLg : t.size.textBase;
export const respiroDoTamanho = (t, s) => s === "lg" ? t.size.space4 : t.size.space3;
export const PONTA_DO_ICONE = (t) => t.size.space4;
export const recuoDoBotaoNaPonta = (t, borda) => PONTA_DO_ICONE(t) - (t.size.targetMin - t.size.iconSm) / 2 - borda;
const folha = criarFolha((t) => ({
    campo: { gap: t.size.space2 },
    rotulo: { flexDirection: "row", justifyContent: "space-between", gap: t.size.space3 },
    nomeObrigatorio: { flexDirection: "row", alignItems: "flex-start", flexShrink: 1, columnGap: t.size.space05 },
    nomeQueQuebra: { flexShrink: 1 },
    caixa: {
        width: "100%", minWidth: 0,
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusControl),
        color: t.color.foreground,
    },
    areaDeTexto: { minHeight: t.size.space24 + t.size.space8, paddingVertical: dentroDaBorda(t, t.size.space2),
        ...canto(t.size.radiusLg) },
    invalido: contornoDeErro(t),
    desabilitado: { opacity: t.size.opacityDisabled },
    grupo: {
        flexDirection: "row", alignItems: "center", width: "100%", minWidth: 0,
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusControl),
        gap: t.size.space3,
    },
    campoNoGrupo: { flex: 1, minWidth: 0, paddingVertical: 0, textAlignVertical: "center" },
    encaixe: { flexDirection: "row", alignItems: "center", flexShrink: 0, gap: t.size.space1 },
    marcaBase: {
        alignItems: "center", justifyContent: "center",
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        backgroundColor: preenchimento(t, 3),
    },
    linhaDeControle: { flexDirection: "row", alignItems: "center", gap: t.size.space3 },
    itemCartao: { ...peleDoCartao(t), alignItems: "flex-start" },
    itemCartaoEscolhido: peleDoCartaoEscolhido(t),
    linhaNoTopo: { alignItems: "flex-start" },
    trilho: { ...canto(t.size.radiusFull), backgroundColor: preenchimento(t, 3),
        borderWidth: t.size.borderWidth, borderColor: "transparent", justifyContent: "center" },
    polegar: { position: "absolute", left: t.size.space05 - t.size.borderWidth, ...canto(t.size.radiusFull) },
    segmentada: {
        flexDirection: "row", alignSelf: "flex-start", gap: 3, padding: dentroDaBorda(t, t.size.space1),
        minHeight: t.size.controlHMd, ...canto(t.size.radiusControl),
        backgroundColor: t.color.muted, borderWidth: t.size.borderWidth, borderColor: "transparent",
    },
    segmento: { alignItems: "center", justifyContent: "center",
        paddingHorizontal: 14, ...canto(t.size.radiusControl) },
    segmentoCheio: { flexGrow: 1, flexShrink: 0, flexBasis: "auto" },
    segmentadaDeToque: { borderWidth: 0, paddingVertical: 0, paddingHorizontal: t.size.space1 },
    segmentadaCheia: { flexGrow: 1 },
    segmentoAtivo: { backgroundColor: t.color.primary },
    segmentoComPonto: { flexDirection: "row", alignItems: "center", gap: t.size.space2 },
    pontoDoSegmento: { width: t.size.space1 + t.size.space05, height: t.size.space1 + t.size.space05,
        ...canto(t.size.radiusFull), backgroundColor: "transparent" },
    formulario: { gap: t.size.space4 },
    fundoDaLista: { flex: 1, justifyContent: "flex-end", backgroundColor: "#00000080" },
    fundoDeToque: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
    lista: {
        maxHeight: "60%", paddingVertical: dentroDaBorda(t, t.size.space2),
        ...cantosDeCima(t.size.radiusSheet),
        backgroundColor: t.color.popover, borderWidth: t.size.borderWidth, borderColor: "transparent",
    },
    opcao: { minHeight: t.size.touchControlHMd, flexDirection: "row", alignItems: "center",
        gap: t.size.space2, paddingVertical: t.size.space3, paddingHorizontal: dentroDaBorda(t, t.size.space4) },
    indicador: { width: t.size.iconMd, height: t.size.iconMd, alignItems: "center", justifyContent: "center" },
}));
const CampoCtx = React.createContext(null);
export function useField() {
    return React.useContext(CampoCtx);
}
export const useCampo = useField;
const GrupoDeCampo = React.createContext(null);
export function useInputGroup() {
    return React.useContext(GrupoDeCampo);
}
export const useGrupoDeCampo = useInputGroup;
function FraseQueTroca({ children, tone, onLayout }) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const anterior = React.useRef(children);
    const [troca, setTroca] = React.useState(null);
    const [rolar, setRolar] = React.useState(false);
    const aoRolar = React.useRef(() => { });
    React.useLayoutEffect(() => {
        const de = anterior.current;
        anterior.current = children;
        if (de === children || !de || reduzir !== false) {
            if (troca)
                setTroca(null);
            return;
        }
        setRolar(false);
        setTroca((x) => ({ de, para: children, n: (x?.n ?? 0) + 1 }));
    }, [children, reduzir]);
    const palavras = troca ? troca.para.split(" ") : [];
    const velhas = troca ? troca.de.split(" ") : [];
    const rola = (i) => velhas[i] !== undefined && velhas[i] !== palavras[i] && TEM_NUMERO.test(palavras[i]) && TEM_NUMERO.test(velhas[i]);
    const valores = React.useMemo(() => palavras.map(() => new Animated.Value(0)), [troca]);
    React.useEffect(() => {
        if (!troca)
            return;
        let ordem = 0, rolos = 0;
        const anims = palavras.flatMap((p, i) => {
            if (velhas[i] === p) {
                valores[i].setValue(1);
                return [];
            }
            if (rola(i)) {
                valores[i].setValue(1);
                rolos++;
                return [];
            }
            return [Animated.timing(valores[i], { toValue: 1, duration: t.size.durationSlow, delay: Math.min(ordem++, 8) * 30,
                    easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo() })];
        });
        let vivo = true, faltam = rolos + (anims.length ? 1 : 0);
        const um = () => { if (vivo && --faltam <= 0) {
            setTroca(null);
            setRolar(false);
        } };
        aoRolar.current = um;
        if (faltam === 0) {
            setTroca(null);
            return;
        }
        const a = Animated.parallel(anims);
        if (anims.length)
            a.start(({ finished }) => { if (finished)
                um(); });
        const quadro = rolos ? requestAnimationFrame(() => { if (vivo)
            setRolar(true); }) : 0;
        return () => { vivo = false; cancelAnimationFrame(quadro); a.stop(); };
    }, [troca]);
    if (!troca)
        return _jsx(Text, { size: "xs", tone: tone, onLayout: onLayout, children: children });
    const linha = t.size.textSm * t.size.leadingNormal;
    return (_jsx(View, { accessible: true, accessibilityLabel: children, onLayout: onLayout, style: { flexDirection: "row", flexWrap: "wrap" }, children: palavras.map((p, i) => {
            const fim = i < palavras.length - 1 ? " " : "";
            if (rola(i))
                return (_jsxs(View, { style: { flexDirection: "row" }, children: [_jsx(NumeroQueRola, { linha: linha, aoTerminar: () => aoRolar.current(), render: (x) => _jsx(Text, { size: "xs", tone: tone, children: x }), children: rolar ? p : velhas[i] }), fim ? _jsx(Text, { size: "xs", tone: tone, children: fim }) : null] }, `${troca.n}-${i}`));
            return (_jsx(Animated.View, { style: { opacity: valores[i], transform: [{ translateY: valores[i].interpolate({ inputRange: [0, 1], outputRange: [t.size.space1 + t.size.space05, 0] }) }] }, children: _jsx(Text, { size: "xs", tone: tone, children: p + fim }) }, `${troca.n}-${i}`));
        }) }));
}
const TEM_NUMERO = /\d/;
function LinhaDoCampo({ children, tone }) {
    const t = useAureaTokens();
    const tem = children != null && children !== false && children !== "";
    const ultimo = React.useRef(children);
    if (tem)
        ultimo.current = children;
    const a = useAlturaQueAbre(tem);
    if (!a.montado)
        return null;
    const mostrar = tem ? children : ultimo.current;
    const f = a.conteudo ? Number(a.conteudo.opacity ?? 1) : 1;
    if (!a.caixa && !a.conteudo && typeof mostrar === "string")
        return _jsx(FraseQueTroca, { tone: tone, onLayout: a.aoMedir, children: mostrar });
    return (_jsx(View, { style: [a.caixa, f < 1 && { marginTop: -t.size.space2 * (1 - f) }], accessibilityElementsHidden: !tem, importantForAccessibility: tem ? "auto" : "no-hide-descendants", children: _jsx(View, { onLayout: a.aoMedir, style: a.conteudo, children: typeof mostrar === "string" ? _jsx(FraseQueTroca, { tone: tone, children: mostrar }) : mostrar }) }));
}
export function Field({ label, hint, error, disabled, size = "md", required, children, style, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const invalido = error != null && error !== false;
    const ctx = React.useMemo(() => ({
        label,
        hint: [invalido && typeof error === "string" ? error : undefined, typeof hint === "string" ? hint : undefined]
            .filter(Boolean).join(". ") || undefined,
        invalid: invalido, invalido, disabled, size,
    }), [label, hint, error, invalido, disabled, size]);
    return (_jsx(CampoCtx.Provider, { value: ctx, children: _jsxs(View, { style: [s.campo, style], ...rest, children: [label != null && (() => {
                    const nome = invalido && typeof label === "string" && !(React.isValidElement(children) && children.type === Switch)
                        ? _jsx(Text, { size: "sm", weight: 500, tone: "danger", children: label }) : label;
                    if (!required)
                        return _jsx(Label, { children: nome });
                    return (_jsx(Label, { children: _jsxs(View, { style: s.nomeObrigatorio, children: [typeof nome === "string" ? _jsx(Text, { size: "sm", weight: 500, style: s.nomeQueQuebra, children: nome }) : nome, _jsx(Text, { size: "sm", weight: 500, tone: "danger", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", children: "*" })] }) }));
                })(), children, _jsx(LinhaDoCampo, { tone: "muted", children: hint }), _jsx(LinhaDoCampo, { tone: "danger", children: invalido ? error : null })] }) }));
}
export function Label({ children, trailing, style, ...rest }) {
    const s = folha(useAureaTokens());
    return (_jsxs(View, { style: [s.rotulo, style], ...rest, children: [typeof children === "string"
                ? _jsx(Text, { size: "sm", weight: 500, children: children }) : children, trailing] }));
}
export function Input({ value, defaultValue, onChangeText, placeholder, disabled, size, keyboardType, secureTextEntry, autoCapitalize, formatOnBlur, onBlur, onFocus, multiline, variant, invalid, style, testID, label, 
...rest }) {
    const t = useAureaTokens();
    const naSuperficie = useNaSuperficie();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const peleDaMarca = usePeleSobreAMarca();
    const campo = useCampo();
    const grupo = useGrupoDeCampo();
    const tam = size ?? grupo?.size ?? campo?.size ?? "md";
    const inativo = disabled ?? grupo?.disabled ?? campo?.disabled;
    const invalido = invalid ?? campo?.invalido;
    const [focado, setFocado] = React.useState(false);
    return (_jsx(TextInput
    , { ...rest, testID: testID, value: value, defaultValue: defaultValue, onChangeText: onChangeText, placeholder: placeholder, placeholderTextColor: peleDaMarca?.color ?? t.color.subtleForeground, editable: !inativo, keyboardType: keyboardType, secureTextEntry: secureTextEntry, autoCapitalize: autoCapitalize, multiline: multiline, onFocus: () => { setFocado(true); grupo?.aoFocar(true); onFocus?.(); }, onBlur: () => {
            setFocado(false);
            grupo?.aoFocar(false);
            if (formatOnBlur && value != null) {
                const formatado = formatOnBlur(value);
                if (formatado !== value)
                    onChangeText?.(formatado);
            }
            onBlur?.();
        }, 
        accessibilityLabel: label ?? campo?.label, accessibilityHint: campo?.hint, ...estadoAcessivel({ disabled: !!inativo }), "aria-invalid": invalido, 
        selectionColor: t.color.selection, style: [
            grupo ? s.campoNoGrupo : s.caixa,
            !grupo && fundoDeCampo(t, naSuperficie, maisContraste),
            !grupo && variant === "secondary" && { backgroundColor: t.color.secondary, boxShadow: [] },
            grupo
                ? { fontSize: fonteDoTamanho(t, tam), fontFamily: t.font.ui[400], color: t.color.foreground }
                : { height: alturaDoTamanho(t, tam), paddingHorizontal: dentroDaBorda(t, respiroDoTamanho(t, tam)),
                    fontSize: fonteDoTamanho(t, tam), fontFamily: t.font.ui[400], color: t.color.foreground,
                    paddingVertical: 0, textAlignVertical: "center" },
            !grupo && invalido && s.invalido,
            !grupo && focado && bordaDeFoco(t, maisContraste, respiroDoTamanho(t, tam)),
            !grupo && focado && invalido && s.invalido,
            peleDaMarca && { color: peleDaMarca.color },
            !grupo && peleDaMarca,
            !grupo && peleDaMarca && focado && { borderWidth: t.size.borderWidth * 2 },
            !grupo && inativo && s.desabilitado,
            semAnelDaWeb(),
            style,
        ] }));
}
export function Textarea({ rows, size, style, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const campo = useCampo();
    const tam = size ?? campo?.size ?? "md";
    return (_jsx(Input, { ...rest, size: tam, style: [
            s.areaDeTexto,
            rows != null && { minHeight: alturaDoTamanho(t, tam) * rows },
            { height: undefined, textAlignVertical: "top" },
            style,
        ], multiline: true }));
}
export function InputGroup({ size, disabled, children, style, testID, ...rest }) {
    const t = useAureaTokens();
    const naSuperficie = useNaSuperficie();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const peleDaMarca = usePeleSobreAMarca();
    const campo = useCampo();
    const tam = size ?? campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled ?? false;
    const [focado, setFocado] = React.useState(false);
    const temBotaoRedondo = (no) => React.isValidElement(no) && (no.type === IconButton || temBotaoRedondo(no.props.children));
    const pecas = React.Children.toArray(children);
    const botaoNoInicio = temBotaoRedondo(pecas[0]);
    const botaoNoFim = pecas.length > 1 && temBotaoRedondo(pecas[pecas.length - 1]);
    const borda = focado ? t.size.focusWidth : t.size.borderWidth;
    const recheio = (botao) => botao ? recuoDoBotaoNaPonta(t, borda) : respiroDoTamanho(t, tam) - borda;
    const ctx = React.useMemo(() => ({ size: tam, disabled: inativo, onFocusChange: setFocado, aoFocar: setFocado }), [tam, inativo]);
    return (_jsx(View, { testID: testID, style: [
            s.grupo,
            fundoDeCampo(t, naSuperficie, maisContraste),
            { height: alturaDoTamanho(t, tam), paddingHorizontal: dentroDaBorda(t, respiroDoTamanho(t, tam)) },
            campo?.invalido && s.invalido,
            focado && bordaDeFoco(t, maisContraste, respiroDoTamanho(t, tam)),
            focado && campo?.invalido && s.invalido,
            peleDaMarca,
            peleDaMarca && focado && { borderWidth: t.size.borderWidth * 2 },
            (botaoNoInicio || botaoNoFim)
                && { paddingHorizontal: undefined, paddingStart: recheio(botaoNoInicio), paddingEnd: recheio(botaoNoFim) },
            inativo && s.desabilitado,
            style,
        ], ...rest, children: _jsx(GrupoDeCampo.Provider, { value: ctx, children: children }) }));
}
export function InputGroupAddon({ children, style, testID, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    return _jsx(View, { testID: testID, style: [s.encaixe, style], ...rest, children: children });
}
const RiscoDoOlho = React.createContext({ riscado: false });
function OlhoComRisco({ size = 24, color }) {
    const t = useAureaTokens();
    const { riscado, icons } = React.useContext(RiscoDoOlho);
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(riscado ? 1 : 0)).current;
    const primeira = React.useRef(true);
    React.useEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        if (reduzir !== false) {
            v.setValue(riscado ? 1 : 0);
            return;
        }
        const a = riscado
            ? Animated.spring(v, { toValue: 1, ...t.spring.springSmooth, restDisplacementThreshold: 0.002, restSpeedThreshold: 0.02, useNativeDriver: driverNativo() })
            : Animated.timing(v, { toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [riscado]);
    const k = size / 24;
    const comprimento = Math.hypot(15, 16.5) * k, traco = 1.5 * k;
    const angulo = `${Math.atan2(16.5, 15) * 180 / Math.PI}deg`;
    const cor = color ?? t.color.foreground;
    return (_jsxs(View, { style: { width: size, height: size }, children: [_jsx(Icon, { name: "eye", size: size, color: cor, icons: icons }), _jsx(Animated.View, { pointerEvents: "none", style: {
                    position: "absolute", left: 12 * k - comprimento / 2, top: 12 * k - traco / 2, width: comprimento, height: traco,
                    ...canto(traco / 2), backgroundColor: cor, opacity: v.interpolate({ inputRange: [0, 0.01, 1], outputRange: [0, 1, 1] }),
                    transform: [{ rotate: angulo }, { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-comprimento / 2, 0] }) }, { scaleX: v }],
                } })] }));
}
export function PasswordField({ defaultVisible = false, visible, onVisibleChange, size, disabled, autoCapitalize = "none", leading, icons, testID, style, ...rest }) {
    const strings = useAureaStrings();
    const campo = useCampo();
    const [interno, setInterno] = React.useState(defaultVisible);
    const visivel = visible ?? interno;
    const trocar = () => {
        const novo = !visivel;
        if (visible === undefined)
            setInterno(novo);
        onVisibleChange?.(novo);
    };
    const tam = size ?? campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled;
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const [opacidade, setOpacidade] = React.useState(1);
    const eraVisivel = React.useRef(visivel);
    React.useEffect(() => {
        const era = eraVisivel.current;
        eraVisivel.current = visivel;
        if (era === visivel || reduzir !== false)
            return;
        setOpacidade(0.35);
        const parar = animarMola(0.35, 1, t.spring.springSmooth, (x) => setOpacidade(Math.min(1, x)), { eps: 0.005, aoFim: () => setOpacidade(1) });
        return () => { parar(); setOpacidade(1); };
    }, [visivel]);
    return (_jsxs(InputGroup, { size: tam, disabled: inativo, testID: testID, children: [leading ? _jsx(InputGroupAddon, { children: leading }) : null, _jsx(Input, { ...rest, size: tam, disabled: inativo, autoCapitalize: autoCapitalize, secureTextEntry: !visivel, style: opacidade < 1 ? [style, { opacity: opacidade }] : style, testID: testID ? `${testID}-campo` : undefined }), _jsx(InputGroupAddon, { children: _jsx(RiscoDoOlho.Provider, { value: { riscado: visivel, icons }, children: _jsx(IconButton, { name: OlhoComRisco, label: visivel ? strings.passwordHide : strings.passwordShow, appearance: "ghost", size: tam === "lg" ? "md" : "sm", disabled: inativo, icons: icons, onPress: trocar, testID: testID ? `${testID}-olho` : undefined }) }) })] }));
}
const FOLGA_DO_TOQUE = (t) => t.size.space1 + t.size.space05;
function ControleMarcado({ papel, label, description, checked, onChange, disabled, size, style, testID, accessibilityLabel, align = "start", variant, tone, }) {
    const t = useAureaTokens();
    useRegraDoAltoContraste();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const campo = useCampo();
    const tam = size ?? campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled;
    const erro = !!campo?.invalido;
    const temTexto = label != null || description != null;
    const capsula = papel === "checkbox" && variant === "pill";
    const alturaDaCapsula = size === "sm" || size === "md" ? t.size.controlHMd : t.size.targetMin;
    const lado = capsula ? (size === "sm" || size === "md" ? t.size.space5 : t.size.space6) : alturaDoTamanho(t, tam) / 2;
    const vaoDaCapsula = (alturaDaCapsula - lado) / 2;
    const feito = capsula && tone === "success" && !!checked;
    const verde = t.color.success400 ?? t.color.success;
    const linha = t.size.textBase * t.size.leadingNormal;
    const noAlto = align === "start" && !capsula;
    const noTopo = noAlto ? { marginTop: Math.max(0, (linha - lado) / 2) } : null;
    const textoNoTopo = noAlto && lado > linha ? { marginTop: (lado - linha) / 2 } : null;
    const entra = useMarcaQueEntra(!!checked, { nativo: papel === "radio" });
    const dentro = lado - 2 * t.size.borderWidth;
    const fundo = useFundoQueEntra(papel === "checkbox" && !!checked);
    const corDoFundo = erro && papel === "checkbox" ? t.color.destructive : feito ? verde : t.color.controlSelected;
    const sai = useMarcaQueSai(papel === "radio" && !!checked);
    return (_jsxs(Pressable, { testID: testID, 
        onPress: inativo ? undefined : () => { if (papel === "radio" && checked)
            return; onChange?.(!checked); }, disabled: inativo, accessibilityRole: papel, ...estadoAcessivel({ checked: !!checked, disabled: !!inativo }), 
        accessibilityLabel: accessibilityLabel ?? (typeof label === "string" ? label : campo?.label), accessibilityHint: typeof description === "string" ? description : campo?.hint, 
        hitSlop: capsula ? undefined : FOLGA_DO_TOQUE(t), style: [s.linhaDeControle, noAlto && s.linhaNoTopo,
            capsula && { alignItems: "center", gap: vaoDaCapsula, minHeight: alturaDaCapsula, paddingLeft: vaoDaCapsula,
                paddingRight: size === "sm" || size === "md" ? t.size.space3 : t.size.space4, ...canto(t.size.radiusFull),
                backgroundColor: feito ? t.color.successBg : preenchimento(t, 2) },
            inativo && s.desabilitado, style], children: [_jsxs(View, { ...marcaHC(papel === "checkbox" ? "caixa" : checked ? "ligada" : "desligada"), style: [
                    s.marcaBase, noTopo,
                    { width: lado, height: lado,
                        ...canto(papel === "radio" ? t.size.radiusFull : t.size.radiusSm) },
                    checked && { backgroundColor: feito ? verde : t.color.controlSelected, borderColor: "transparent" },
                    erro && (checked && papel === "checkbox"
                        ? { backgroundColor: t.color.destructive, borderColor: "transparent" } : contornoDeErro(t)),
                    fundo.entrando && checked && { backgroundColor: "transparent" },
                ], children: [fundo.entrando && checked && (_jsx(Animated.View, { pointerEvents: "none", style: { position: "absolute", top: -t.size.borderWidth, left: -t.size.borderWidth,
                            width: lado, height: lado, ...canto(t.size.radiusSm), backgroundColor: corDoFundo,
                            opacity: fundo.v.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: "clamp" }),
                            transform: [{ scale: fundo.v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] } })), !checked && sai.saindo && papel === "radio" && (_jsx(Animated.View, { pointerEvents: "none", style: { width: dentro, height: dentro, ...canto(t.size.radiusFull),
                            backgroundColor: t.color.controlSelected, transform: [{ scale: sai.v }] } })), checked && (papel === "radio"
                        ? _jsx(Animated.View, { ...marcaHC("miolo"), style: { width: t.size.space2 + t.size.space05, height: t.size.space2 + t.size.space05,
                                ...canto(t.size.radiusFull), backgroundColor: marcaDoControle(t, t.color.controlSelectedDot, maisContraste),
                                transform: [{ scale: entra }] } })
                        : _jsx(Animated.View, { style: { alignSelf: "flex-start", width: entra.interpolate({ inputRange: [0, 1], outputRange: [0, dentro] }),
                                height: dentro, overflow: "hidden" }, children: _jsx(Animated.View, { style: { width: dentro, height: dentro,
                                    transform: [{ scale: entra.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }, children: _jsx(Svg, { width: "100%", height: "100%", viewBox: "0 0 16 16", children: _jsx(Path, { d: "M3.5 8.5l3 3 6-7", fill: "none", stroke: erro ? t.color.destructiveForeground : feito ? t.color.background : marcaDoControle(t, t.color.controlSelectedForeground, maisContraste), strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }) }) }) }))] }), temTexto && (capsula
                ? (typeof label === "string"
                    ? _jsx(Text, { size: "sm", weight: 600, numberOfLines: 1, style: feito ? { color: verde } : undefined, children: label }) : label)
                : _jsxs(View, { style: [{ flex: 1 }, textoNoTopo], children: [typeof label === "string" ? _jsx(Text, { size: "sm", children: label }) : label, description != null && (typeof description === "string"
                            ? _jsx(Text, { size: "xs", tone: "muted", children: description }) : description)] }))] }));
}
function useFundoQueEntra(ligado) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(1)).current;
    const [entrando, setEntrando] = React.useState(false);
    const antes = React.useRef(ligado);
    React.useLayoutEffect(() => {
        const era = antes.current;
        antes.current = ligado;
        if (!ligado) {
            setEntrando(false);
            return;
        }
        if (era || reduzir !== false)
            return;
        v.setValue(0);
        setEntrando(true);
        const a = Animated.spring(v, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        a.start(({ finished }) => { if (finished)
            setEntrando(false); });
        return () => { a.stop(); v.setValue(1); };
    }, [ligado]);
    return { v, entrando };
}
export function Checkbox(p) { return _jsx(ControleMarcado, { ...p, papel: "checkbox" }); }
export function Radio(p) { return _jsx(ControleMarcado, { ...p, papel: "radio" }); }
const juntarMarcas = (a, b) => {
    const da = a.dataSet, db = b.dataSet;
    return da || db ? { dataSet: { ...da, ...db } } : {};
};
const GrupoDeRadio = React.createContext(null);
function RaizDoGrupoDeRadio({ value, onValueChange, disabled, invalid, label, labelHidden, orientation = "vertical", indicatorPlacement, variant = "list", style, children, ...rest }) {
    const t = useAureaTokens();
    const lista = variant === "list";
    const grupo = React.useRef(null);
    const [caixas, setCaixas] = React.useState({});
    const medir = React.useCallback((v, c) => {
        setCaixas((cs) => {
            const a = cs[v];
            return a && a.x === c.x && a.y === c.y && a.width === c.width && a.height === c.height ? cs : { ...cs, [v]: c };
        });
    }, []);
    const [, setPronto] = React.useState(false);
    const caixa = lista && value != null ? caixas[value] : undefined;
    const alvo = caixa ? { x: caixa.x - t.size.space3, y: caixa.y - t.size.space2, width: caixa.width + 2 * t.size.space3,
        height: caixa.height + 2 * t.size.space2 } : null;
    const contexto = React.useMemo(() => ({ value, onValueChange, disabled, invalid, indicatorPlacement, variant, medir: lista ? medir : undefined, grupo }), [value, onValueChange, disabled, invalid, indicatorPlacement, variant, lista, medir]);
    const nomeNaTela = !labelHidden && !!label;
    const deitado = orientation === "horizontal";
    return (_jsx(GrupoDeRadio.Provider, { value: contexto, children: _jsxs(View, { ref: grupo, accessibilityRole: "radiogroup", accessibilityLabel: label, ...estadoAcessivel({ disabled: !!disabled }), 
            style: [{ gap: lista ? t.size.space4 : t.size.space3, flexDirection: deitado ? "row" : "column" },
                nomeNaTela && deitado && { flexWrap: "wrap" }, style], ...rest, children: [lista && _jsx(IndicadorQueDesliza, { alvo: alvo, aoFicarPronto: setPronto, style: { backgroundColor: preenchimento(t, 1), ...canto(t.size.radiusCard) } }), nomeNaTela && (_jsx(Label, { style: [deitado && { width: "100%" }, !lista && { marginBottom: t.size.space1 }], children: invalid ? _jsx(Text, { size: "sm", weight: 500, tone: "danger", children: label }) : label })), children] }) }));
}
function ItemDoGrupoDeRadio({ value, label, description, disabled, invalid, indicatorPlacement, icon, style, accessibilityLabel, children, ...rest }) {
    const t = useAureaTokens();
    useRegraDoAltoContraste();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const grupo = React.useContext(GrupoDeRadio);
    if (__DEV__ && !grupo)
        console.warn("Aurea: RadioGroup.Item outside a RadioGroup selects nothing.");
    const escolhido = grupo?.value === value;
    const inativo = disabled ?? grupo?.disabled;
    const erro = invalid ?? grupo?.invalid;
    const marca = t.size.space6;
    const ponto = t.size.space2 + t.size.space05;
    const lado = indicatorPlacement ?? grupo?.indicatorPlacement ?? "end";
    const noInicio = lado === "start";
    const cartao = grupo?.variant === "card";
    const semMarca = cartao && lado === "none";
    const entra = useMarcaQueEntra(escolhido);
    const sai = useMarcaQueSai(escolhido);
    const sobe = useSobeQuandoEscolhido(cartao && escolhido);
    const proprio = React.useRef(null);
    const aoMedir = grupo?.medir ? () => {
        const no = proprio.current, raiz = grupo.grupo?.current;
        if (!no?.measureLayout || !raiz)
            return;
        no.measureLayout(raiz, (x, y, width, height) => grupo.medir?.(value, { x, y, width, height }), () => { });
    } : undefined;
    const texto = (label != null || description != null || children != null) && (_jsxs(View, { style: { flex: 1, minWidth: 0 }, children: [typeof label === "string"
                ? _jsx(Text, { size: "base", weight: 500, children: label }) : label, description != null && (typeof description === "string"
                ? _jsx(Text, { size: "xs", tone: "muted", children: description }) : description), children != null && _jsx(View, { style: { marginTop: t.size.space3 }, children: children })] }, "texto"));
    const marcaDesenhada = (_jsxs(View, { ...marcaHC(escolhido ? "ligada" : "desligada"), style: [
            s.marcaBase,
            { width: marca, height: marca, ...canto(t.size.radiusFull) },
            escolhido && { backgroundColor: t.color.controlSelected, borderColor: "transparent" },
            erro && contornoDeErro(t),
        ], children: [!escolhido && sai.saindo && _jsx(Animated.View, { pointerEvents: "none", style: { width: marca - 2 * t.size.borderWidth, height: marca - 2 * t.size.borderWidth,
                    ...canto(t.size.radiusFull), backgroundColor: t.color.controlSelected, transform: [{ scale: sai.v }] } }), escolhido && _jsx(Animated.View, { ...marcaHC("miolo"), style: { width: ponto, height: ponto, ...canto(t.size.radiusFull),
                    backgroundColor: marcaDoControle(t, t.color.controlSelectedDot, maisContraste),
                    transform: [{ scale: entra }] } })] }, "marca"));
    const glifo = icon != null && (_jsx(Icon, { name: icon, size: "lg", weight: escolhido ? "fill" : "regular", color: t.color.foreground }, "icone"));
    return (_jsx(PressavelQueSobe, { ref: proprio, onLayout: aoMedir, onPress: inativo || escolhido ? undefined : () => grupo?.onValueChange?.(value), disabled: inativo, accessibilityRole: "radio", ...estadoAcessivel({ checked: escolhido, disabled: !!inativo }), accessibilityLabel: accessibilityLabel ?? (typeof label === "string" ? label : undefined), accessibilityHint: typeof description === "string" ? description : undefined, style: [
            { flexDirection: "row", alignItems: "center", justifyContent: "space-between",
                gap: t.size.space3, minHeight: t.size.targetMin },
            cartao && s.itemCartao,
            cartao && escolhido && s.itemCartaoEscolhido,
            cartao && erro && contornoDeErro(t),
            cartao && { transform: [{ translateY: sobe.interpolate({ inputRange: [0, 1], outputRange: [0, -t.size.space1] }) }] },
            inativo && s.desabilitado, style,
        ], ...juntarMarcas(marcaDoEstilo("aureaInvalid", erro ? "true" : undefined), semMarca && escolhido ? marcaHC("escolhida") : {}), ...rest, children: semMarca ? [glifo, texto] : noInicio ? [marcaDesenhada, glifo, texto] : [glifo, texto, marcaDesenhada] }));
}
const PressavelQueSobe = Animated.createAnimatedComponent(Pressable);
export const RadioGroup = Object.assign(RaizDoGrupoDeRadio, { Item: ItemDoGrupoDeRadio });
export function Switch({ label, description, checked, onChange, onCheckedChange, disabled, size, style, testID, accessibilityLabel, align = "start", }) {
    const t = useAureaTokens();
    useRegraDoAltoContraste();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const campo = useCampo();
    const tam = size ?? campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled;
    const reduzir = useReduceMotion();
    const temTexto = label != null || description != null;
    const h = alturaDoTamanho(t, tam);
    const larguraDoTrilho = h;
    const alturaDoTrilho = h / 2;
    const alturaDoPolegar = alturaDoTrilho - 2 * t.size.space05;
    const larguraDoPolegar = alturaDoPolegar + t.size.space2;
    const curso = larguraDoTrilho - larguraDoPolegar - 2 * t.size.space05;
    const linha = t.size.textBase * t.size.leadingNormal;
    const noTopo = align === "start" ? { marginTop: Math.max(0, (linha - alturaDoTrilho) / 2) } : null;
    const textoNoTopo = align === "start" && alturaDoTrilho > linha ? { marginTop: (alturaDoTrilho - linha) / 2 } : null;
    const pos = React.useRef(new Animated.Value(checked ? 1 : 0)).current;
    React.useEffect(() => {
        const destino = checked ? 1 : 0;
        if (reduzir === true) {
            pos.setValue(destino);
            return;
        }
        if (reduzir === null)
            return;
        const a = Animated.spring(pos, { toValue: destino, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [checked, pos, reduzir, t.spring.springFirm]);
    return (_jsxs(Pressable, { testID: testID, onPress: inativo ? undefined : () => { onCheckedChange?.(!checked); onChange?.(!checked); }, disabled: inativo, accessibilityRole: "switch", ...estadoAcessivel({ checked: !!checked, disabled: !!inativo }), 
        accessibilityLabel: accessibilityLabel ?? (typeof label === "string" ? label : campo?.label), 
        accessibilityHint: typeof description === "string" ? description : campo?.hint, 
        style: [
            { flexDirection: "row", alignItems: align === "start" ? "flex-start" : "center" },
            temTexto && { gap: t.size.space3 },
            inativo && s.desabilitado, style,
        ], children: [_jsx(View, { ...marcaHC(checked ? "ligada" : "desligada"), style: [
                    s.trilho, noTopo,
                    { width: larguraDoTrilho, height: alturaDoTrilho },
                    checked && { backgroundColor: t.color.controlSelected, borderColor: "transparent" },
                ], children: _jsx(Animated.View, { ...marcaHC("miolo"), style: [
                        s.polegar,
                        { width: larguraDoPolegar, height: alturaDoPolegar,
                            backgroundColor: checked ? marcaDoControle(t, t.color.controlThumb, maisContraste) : t.color.mutedForeground,
                            transform: [{ translateX: pos.interpolate({ inputRange: [0, 1], outputRange: [0, curso] }) }] },
                    ] }) }), temTexto && (_jsxs(View, { style: [{ flex: 1 }, textoNoTopo], children: [typeof label === "string" ? _jsx(Text, { size: "sm", children: label }) : label, description != null && (typeof description === "string"
                        ? _jsx(Text, { size: "xs", tone: "muted", children: description }) : description)] }))] }));
}
export function SegmentedControl({ items, value, onValueChange, onChange: onChangeAntigo, label, disabled, justify, fullWidth, selectedStyle, size = "md", wrap, orientation = "horizontal", style, ...rest }) {
    const onChange = juntarAvisos(onValueChange, onChangeAntigo);
    const t = useAureaTokens();
    const s = folha(t);
    const pele = peleDoSegmento(t, selectedStyle);
    const noInset = useFundoEmVolta() === "inset" && { backgroundColor: preenchimento(t, 1) };
    const campo = useCampo();
    const inativo = disabled ?? campo?.disabled;
    const emPe = orientation === "vertical";
    const quebra = !!wrap && !emPe;
    const deitada = !emPe && !quebra;
    const altura = size === "sm" ? t.size.controlHSm : size === "lg" ? t.size.controlHLg : size === "xl" ? t.size.controlHXl
        : size === "2xl" ? t.size.space12 + 2 * t.size.space1 : t.size.controlHMd;
    const grande = size === "2xl";
    const folga = deitada ? Math.max(t.size.space1, ((t.size.targetMin ?? 44) - altura) / 2) : 0;
    const fila = useFilaQueDesliza(value, folga);
    const pinturaDoAceso = [s.segmentoAtivo, pele && { backgroundColor: pele.fundo,
            boxShadow: [...(pele.aro ? [aroDoEstilo(t, pele.aro)] : []), ...(pele.sombra ? t.shadowLayers.shadowSm : [])] }];
    const embrulhar = (conteudo, ativo, comPonto) => !deitada ? conteudo.props.children : (_jsx(View, { collapsable: false, style: [s.segmento, { minHeight: altura }, ativo && !fila.pronto && pinturaDoAceso,
            comPonto && s.segmentoComPonto], children: conteudo }));
    const trilho = (_jsxs(View, { accessibilityRole: "radiogroup", accessibilityLabel: label ?? campo?.label, style: [s.segmentada, noInset, deitada ? s.segmentadaDeToque : { minHeight: altura }, fullWidth && s.segmentadaCheia,
            quebra && { flexWrap: "wrap", ...canto(t.size.radiusCard) },
            emPe && { flexDirection: "column", alignSelf: "stretch", ...canto(t.size.radiusCard) },
            inativo && s.desabilitado, style], ...marcaDoEstilo("segmentStyle", selectedStyle), ...rest, children: [_jsx(IndicadorQueDesliza, { alvo: fila.alvo, aoFicarPronto: fila.aoFicarPronto, style: [canto(t.size.radiusControl), pinturaDoAceso] }), items.map((it) => {
                const ativo = it.value === value;
                const fora = inativo || it.disabled;
                return (_jsx(Pressable, { onLayout: fila.medir(it.value), onPress: fora ? undefined : () => onChange?.(it.value), disabled: fora, accessibilityRole: "radio", ...estadoAcessivel({ checked: ativo, disabled: !!fora }), accessibilityLabel: typeof it.label === "string" ? it.label : undefined, style: deitada
                        ? [{ paddingVertical: folga, justifyContent: "center" }, fullWidth && s.segmentoCheio,
                            it.disabled && !inativo && { opacity: t.size.opacityDisabled }]
                        : [s.segmento, fullWidth && s.segmentoCheio, ativo && !fila.pronto && pinturaDoAceso,
                            (pele?.ponto || it.icon != null || it.badge != null) && s.segmentoComPonto,
                            quebra && { minHeight: altura - 2 * t.size.space1 },
                            emPe && { alignSelf: "stretch", paddingVertical: t.size.space2 },
                            it.disabled && !inativo && { opacity: t.size.opacityDisabled }], children: embrulhar(_jsxs(_Fragment, { children: [pele?.ponto && _jsx(View, { collapsable: false, style: [s.pontoDoSegmento, ativo && { backgroundColor: t.color.primary }] }), it.icon != null && _jsx(Icon, { name: it.icon, size: grande ? "md" : "sm", weight: ativo ? "fill" : "regular", color: ativo ? (pele?.letra ?? t.color.primaryForeground) : t.color.mutedForeground }), typeof it.label === "string"
                                ? _jsx(Text, { size: grande ? "base" : "sm", weight: ativo ? 600 : 400, 
                                    style: { color: ativo ? (pele?.letra ?? t.color.primaryForeground) : t.color.mutedForeground }, children: it.label })
                                : it.label, it.badge != null && _jsx(Badge, { size: "sm", tone: ativo ? "success" : "neutral", 
                                style: ativo ? undefined : { backgroundColor: preenchimento(t, 2) }, children: it.rollingBadge
                                    ? _jsx(NumeroQueRola, { linha: LETRA_DO_SELO(t, "sm").lineHeight, render: (x) => _jsx(Text, { weight: 500, style: [LETRA_DO_SELO(t, "sm"), { color: ativo ? acentoDoTom(t, "success") : t.color.secondaryForeground }], children: x }), children: ativo ? it.selectedBadge ?? it.badge : it.badge })
                                    : ativo ? it.selectedBadge ?? it.badge : it.badge })] }), ativo, !!(pele?.ponto || it.icon != null || it.badge != null)) }, it.value));
            })] }));
    return quebra || emPe ? trilho : _jsx(FilaRolante, { justify: justify, fill: fullWidth, children: trilho });
}
import { useValorQueChega as useNomeQueChega, useEntradaQueAssenta as useEntradaDaFolha, estiloDaCascata as cascataDaOpcao } from "./vida.js";
export const indicadorDaEscolhida = (t) => (_jsx(View, { style: folha(t).indicador, children: _jsx(Icon, { name: "check", size: "sm", color: t.color.mutedForeground }) }));
export function Select({ items, value, onValueChange, onChange: onChangeAntigo, placeholder, disabled, size, chevron = "caret-down", style, testID, }) {
    const onChange = juntarAvisos(onValueChange, onChangeAntigo);
    const t = useAureaTokens();
    const naSuperficie = useNaSuperficie();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const tf = useTokensDoApp();
    const sf = folha(tf);
    const peleDaMarca = usePeleSobreAMarca();
    const campo = useCampo();
    const tam = size ?? campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled;
    const [aberto, setAberto] = React.useState(false);
    const escolhido = items.find((i) => i.value === value);
    const chega = useNomeQueChega(value, items.map((i) => i.value));
    const entrada = useEntradaDaFolha(aberto);
    return (_jsxs(_Fragment, { children: [_jsxs(Pressable, { testID: testID, onPress: inativo ? undefined : () => setAberto(true), disabled: inativo, accessibilityRole: "button", accessibilityLabel: campo?.label, accessibilityHint: campo?.hint, accessibilityValue: { text: escolhido?.label }, ...estadoAcessivel({ disabled: !!inativo, expanded: aberto }), style: [
                    s.caixa,
                    fundoDeCampo(t, naSuperficie, maisContraste),
                    { flexDirection: "row", alignItems: "center", justifyContent: "space-between",
                        gap: t.size.space3, height: alturaDoTamanho(t, tam),
                        paddingStart: dentroDaBorda(t, respiroDoTamanho(t, tam)), paddingEnd: dentroDaBorda(t, PONTA_DO_ICONE(t)) },
                    campo?.invalido && s.invalido,
                    peleDaMarca,
                    inativo && s.desabilitado,
                    style,
                ], children: [_jsx(Animated.View, { style: [{ flexShrink: 1, minWidth: 0 }, chega], children: _jsx(Text, { size: tam === "sm" ? "xs" : tam === "lg" ? "lg" : "md", tone: escolhido ? "default" : "subtle", numberOfLines: 1, children: escolhido?.label ?? placeholder ?? "" }) }), chevron && _jsx(Icon, { name: chevron, size: "sm", color: peleDaMarca?.color ?? t.color.subtleForeground })] }), _jsx(ForaDaMarca, { children: _jsx(Modal, { visible: aberto, transparent: true, animationType: "slide", statusBarTranslucent: true, navigationBarTranslucent: true, onRequestClose: () => setAberto(false), children: _jsxs(View, { style: sf.fundoDaLista, children: [_jsx(Pressable, { style: sf.fundoDeToque, onPress: () => setAberto(false), accessible: false }), _jsxs(View, { style: sf.lista, onAccessibilityEscape: () => setAberto(false), children: [_jsx(ScrollView, { keyboardShouldPersistTaps: "handled", children: items.map((it, i) => (_jsx(Animated.View, { style: cascataDaOpcao(entrada, i, tf.size.space1), children: _jsxs(Pressable, { disabled: it.disabled, onPress: () => { onChange?.(it.value); setAberto(false); }, accessibilityRole: "menuitem", ...estadoAcessivel({ selected: it.value === value, disabled: !!it.disabled }), style: [sf.opcao, it.disabled && sf.desabilitado], children: [_jsx(Text, { size: "md", weight: 500, style: { flex: 1, minWidth: 0 }, children: it.label }), it.value === value && indicadorDaEscolhida(tf)] }) }, it.value))) }), _jsx(RecuoDaFolha, {})] })] }) }) })] }));
}
export function Form({ children, style, ...rest }) {
    const s = folha(useAureaTokens());
    return _jsx(View, { style: [s.formulario, style], ...rest, children: children });
}
export function KeyboardAvoiding({ children, offset, style, ...rest }) {
    return (_jsx(KeyboardAvoidingViewRN, { behavior: Platform.OS === "ios" ? "padding" : "height", keyboardVerticalOffset: offset, style: [{ flex: 1 }, style], ...rest, children: children }));
}
