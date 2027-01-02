import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Linking, Platform, Pressable, View } from "react-native";
import RNDateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { IconButton } from "./actions.js";
import { juntarAvisos, canto, criarFolha, estadoAcessivel, preenchimento, fundoDeCampo, dentroDaBorda, contornoDeErro } from "./estilos.js";
import { useNaSuperficie } from "./superficie.js";
import { useMaisContraste } from "./contraste.js";
import { Alert } from "./feedback.js";
import { Icon } from "./icon.js";
import { alturaDoTamanho, respiroDoTamanho, PONTA_DO_ICONE, useAvisoDeMudanca, useCampo } from "./inputs.js";
import { FotoAmpliada, Image } from "./midia.js";
import { Text } from "./text.js";
import { useAureaStrings, useAureaTokens } from "./theme.js";
import { useEntradaNova, TextoQueTroca } from "./vida.js";
import { useCamada, CamadaPresa } from "./menu.js";
import { CalendarioDoNavegador, codigoDaLingua } from "./calendario.js";
import { RelogioDoNavegador } from "./relogio.js";
const folha = criarFolha((t) => ({
    gatilho: {
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
        width: "100%", borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusControl),
    },
    invalido: contornoDeErro(t),
    desabilitado: { opacity: t.size.opacityDisabled },
    galeria: {
        flexDirection: "row", flexWrap: "wrap", columnGap: t.size.space4,
        rowGap: foraDoX(t) + t.size.space2,
    },
    comX: { paddingTop: foraDoX(t), paddingRight: foraDoX(t) },
    miniatura: { position: "relative", width: t.size.space16 },
    remover: { position: "absolute", top: -foraDoX(t), right: -foraDoX(t) },
    adicionar: {
        alignItems: "center", justifyContent: "center", gap: t.size.space1,
        width: t.size.space16, height: t.size.space16, ...canto(t.size.radiusLg),
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        borderStyle: "dashed", backgroundColor: preenchimento(t, 2),
    },
}));
const foraDoX = (t) => (t.size.touchControlHSm + Math.max(t.size.touchControlHSm, t.size.targetMin)) / 2;
export function DatePicker(props) {
    const { mode = "date", range, minimumDate, maximumDate, disabled, size, locale, format, placeholder, icon: iconeDado, label, style, testID, } = props;
    const onChange = juntarAvisos(props.onValueChange, props.onChange);
    const icon = iconeDado ?? (mode === "time" ? undefined : "calendar");
    const doApp = props.value;
    const guarda = !!range || "defaultValue" in props;
    const [solto, setSolto] = React.useState(props.defaultValue ?? undefined);
    const manda = doApp !== undefined;
    const [mandava, setMandava] = React.useState(manda);
    if (manda !== mandava) {
        setMandava(manda);
        if (!manda)
            setSolto(undefined);
    }
    const valor = (doApp !== undefined ? doApp : guarda ? solto : undefined) ?? undefined;
    const intervalo = range ? valor : undefined;
    const value = range ? undefined : valor;
    const mexeu = useAvisoDeMudanca(doApp);
    const escolher = (v) => {
        mexeu();
        if (doApp === undefined)
            setSolto(v);
        onChange?.(v);
    };
    const t = useAureaTokens();
    const naSuperficie = useNaSuperficie();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const strings = useAureaStrings();
    const campo = useCampo();
    const tam = size ?? campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled;
    const [abertoNoIOS, setAbertoNoIOS] = React.useState(false);
    const codigo = codigoDaLingua(locale);
    const escrever = (d) => format ? format(d)
        : mode === "time" ? d.toLocaleTimeString(codigo, { hour: "2-digit", minute: "2-digit" })
            : codigo ? d.toLocaleDateString(codigo, { day: "numeric", month: "short", year: "numeric" })
                : d.toLocaleDateString();
    const de = intervalo?.from, ate = intervalo?.to;
    const escrito = range
        ? de ? (ate && ate.getTime() !== de.getTime() ? `${escrever(de)} – ${escrever(ate)}` : escrever(de)) : undefined
        : value ? escrever(value) : undefined;
    const vazio = placeholder
        ?? (range ? strings.dateRangePlaceholder : mode === "time" ? strings.timePlaceholder : strings.datePlaceholder);
    const texto = escrito ?? vazio;
    const receber = React.useCallback((evento, data) => {
        setAbertoNoIOS(false);
        if (evento.type === "set" && data)
            escolher(data);
    }, [onChange, doApp]);
    const abrir = React.useCallback(() => {
        if (Platform.OS === "android") {
            DateTimePickerAndroid.open({
                value: value ?? new Date(), mode, minimumDate, maximumDate, onChange: receber,
            });
            return;
        }
        setAbertoNoIOS(true);
    }, [value, mode, minimumDate, maximumDate, receber]);
    const mostrarSeletorIOS = abertoNoIOS && Platform.OS !== "android";
    const momento = range ? de?.getTime() : value?.getTime();
    const fimDoIntervalo = range ? ate?.getTime() : undefined;
    const direcao = React.useRef({ t: momento, f: fimDoIntervalo, s: 1 });
    if (momento !== direcao.current.t || fimDoIntervalo !== direcao.current.f) {
        const d = direcao.current;
        const antes = d.t !== momento ? d.t : d.f, agora = d.t !== momento ? momento : fimDoIntervalo;
        if (antes !== undefined && agora !== undefined)
            d.s = agora < antes ? -1 : 1;
        d.t = momento;
        d.f = fimDoIntervalo;
    }
    const tamDaLetra = tam === "sm" ? "xs" : tam === "lg" ? "lg" : "md";
    const conteudo = (_jsxs(_Fragment, { children: [escrito !== undefined
                ? _jsx(TextoQueTroca, { sentido: direcao.current.s, render: (x) => _jsx(Text, { size: tamDaLetra, tone: "default", numberOfLines: 1, children: x }), children: texto })
                : _jsx(Text, { size: tamDaLetra, tone: "subtle", numberOfLines: 1, children: texto }), icon && _jsx(Icon, { name: icon, size: "sm", color: t.color.subtleForeground })] }));
    const pele = [
        s.gatilho,
        fundoDeCampo(t, naSuperficie, maisContraste),
        { height: alturaDoTamanho(t, tam),
            paddingStart: dentroDaBorda(t, respiroDoTamanho(t, tam)), paddingEnd: dentroDaBorda(t, PONTA_DO_ICONE(t)) },
        campo?.invalido && s.invalido,
        inativo && s.desabilitado,
        style,
    ];
    if (Platform.OS === "web" || range) {
        return (_jsx(SeletorNaJanela, { mode: mode, pele: pele, rotulo: label ?? campo?.label, texto: texto, descricao: campo?.hint, invalido: !!campo?.invalido, inativo: !!inativo, value: value, intervalo: intervalo, eIntervalo: !!range, locale: locale, minimumDate: minimumDate, maximumDate: maximumDate, onChange: escolher, testID: testID, children: conteudo }));
    }
    return (_jsxs(_Fragment, { children: [_jsx(Pressable, { testID: testID, onPress: inativo ? undefined : abrir, disabled: inativo, accessibilityRole: "button", accessibilityLabel: label ?? campo?.label, accessibilityHint: campo?.hint, accessibilityValue: { text: value ? texto : undefined }, ...estadoAcessivel({ disabled: !!inativo }), style: pele, children: conteudo }), mostrarSeletorIOS && (_jsx(RNDateTimePicker, { value: value ?? new Date(), mode: mode, minimumDate: minimumDate, maximumDate: maximumDate, ...(codigo ? { locale: codigo } : null), onChange: receber }))] }));
}
function SeletorNaJanela({ mode, pele, rotulo, texto, descricao, invalido, inativo, value, intervalo, eIntervalo, locale, minimumDate, maximumDate, onChange, testID, children }) {
    const noNavegador = Platform.OS === "web";
    const gatilho = noNavegador ? (_jsx(Pressable, { testID: testID, disabled: inativo, role: "button", "aria-haspopup": "dialog", accessibilityLabel: rotulo ? `${rotulo}, ${texto}` : texto, accessibilityHint: descricao, "aria-invalid": invalido || undefined, ...estadoAcessivel({ disabled: inativo }), style: pele, children: children })) : (_jsx(Pressable, { testID: testID, disabled: inativo, accessibilityRole: "button", accessibilityLabel: rotulo, accessibilityHint: descricao, accessibilityValue: { text: intervalo?.from ? texto : undefined }, ...estadoAcessivel({ disabled: inativo }), style: pele, children: children }));
    const primeira = React.useRef(undefined);
    const c = useCamada(gatilho, () => { primeira.current = undefined; });
    const nomeDoIntervalo = useAureaStrings().dateRangePlaceholder;
    return (_jsxs(_Fragment, { children: [c.gatilho, _jsx(CamadaPresa, { c: c, side: "bottom", label: rotulo ?? (eIntervalo ? nomeDoIntervalo : texto), testID: testID ? `${testID}-${mode === "time" ? "relogio" : "calendario"}` : undefined, children: mode === "time"
                    ? _jsx(RelogioDoNavegador, { valor: value, lingua: locale, testID: testID ? `${testID}-horas` : undefined, aoEscolher: (d, fechar) => { if (fechar)
                            c.fechar(); onChange(d); } })
                    : _jsx(CalendarioDoNavegador, { valor: value, intervalo: intervalo, eIntervalo: eIntervalo, lingua: locale, minimo: minimumDate, maximo: maximumDate, testID: testID ? `${testID}-grade` : undefined, aoEscolher: (dia) => {
                            if (eIntervalo) {
                                const inicio = primeira.current;
                                if (!inicio) {
                                    primeira.current = dia;
                                    onChange({ from: dia, to: undefined });
                                    return;
                                }
                                c.fechar();
                                onChange(dia < inicio ? { from: dia, to: inicio } : { from: inicio, to: dia });
                                return;
                            }
                            const d = new Date((value ?? new Date()).getTime());
                            d.setFullYear(dia.getFullYear(), dia.getMonth(), dia.getDate());
                            c.fechar();
                            onChange(d);
                        } }) })] }));
}
function dataDaFoto(exif) {
    const bruto = exif?.DateTimeOriginal ?? exif?.DateTimeDigitized;
    if (typeof bruto !== "string")
        return undefined;
    const m = /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(bruto.trim());
    if (!m)
        return undefined;
    const [ano, mes, dia, hora, minuto, segundo] = m.slice(1).map(Number);
    if (ano === 0 || mes < 1 || mes > 12 || dia < 1 || dia > 31 || hora > 23 || minuto > 59 || segundo > 59) {
        return undefined;
    }
    const fuso = exif?.OffsetTimeOriginal ?? exif?.OffsetTimeDigitized;
    const f = typeof fuso === "string" ? /^([+-])(\d{2}):(\d{2})$/.exec(fuso.trim()) : null;
    if (f) {
        const minutos = (f[1] === "-" ? -1 : 1) * (Number(f[2]) * 60 + Number(f[3]));
        return new Date(Date.UTC(ano, mes - 1, dia, hora, minuto, segundo) - minutos * 60000);
    }
    return new Date(ano, mes - 1, dia, hora, minuto, segundo);
}
function MiniaturaQueChega({ nova, style, children }) {
    const v = useEntradaNova(nova);
    if (!nova)
        return _jsx(View, { style: style, children: children });
    return _jsx(Animated.View, { style: [style, { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }], children: children });
}
const SEM_FOTOS = [];
export function PhotoInput({ value: doApp, onValueChange, onChange: onChangeAntigo, max = 1, source = "camera", disabled, offerSettings = true, onPermissionDenied, exif = false, addIcon = "camera", removeIcon = "x", style, testID, }) {
    const avisar = juntarAvisos(onValueChange, onChangeAntigo);
    const value = doApp ?? SEM_FOTOS;
    const mexeu = useAvisoDeMudanca(doApp);
    const onChange = (fotos) => { mexeu(); avisar?.(fotos); };
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const campo = useCampo();
    const inativo = disabled ?? campo?.disabled;
    const [negadoDeVez, setNegadoDeVez] = React.useState(false);
    const [aberta, setAberta] = React.useState(null);
    const cheio = value.length >= max;
    const nomeDa = (n) => value.length > 1
        ? `${strings.photo} ${n + 1} ${strings.positionOf} ${value.length}` : strings.photo;
    const fotoAberta = aberta != null ? value[aberta] : undefined;
    const montado = React.useRef(false);
    React.useEffect(() => { montado.current = true; }, []);
    const vezes = new Map();
    const chaveDaFoto = (uri) => { const vez = vezes.get(uri) ?? 0; vezes.set(uri, vez + 1); return `${uri}-${vez}`; };
    const escolher = React.useCallback(async () => {
        if (source === "camera") {
            const atual = await ImagePicker.getCameraPermissionsAsync();
            let resposta = atual;
            if (!atual.granted && atual.canAskAgain)
                resposta = await ImagePicker.requestCameraPermissionsAsync();
            if (!resposta.granted) {
                setNegadoDeVez(!resposta.canAskAgain);
                onPermissionDenied?.();
                return;
            }
        }
        const cabem = max - value.length;
        const r = source === "camera"
            ? await ImagePicker.launchCameraAsync({ quality: 0.7, exif })
            : await ImagePicker.launchImageLibraryAsync(cabem > 1
                ? { quality: 0.7, exif, allowsMultipleSelection: true, selectionLimit: cabem }
                : { quality: 0.7, exif });
        if (r.canceled || !r.assets?.length)
            return;
        const novas = r.assets
            .slice(0, cabem)
            .map((a) => {
            const foto = { uri: a.uri, width: a.width, height: a.height };
            const quando = exif ? dataDaFoto(a.exif) : undefined;
            if (quando)
                foto.takenAt = quando;
            return foto;
        });
        onChange?.([...value, ...novas]);
    }, [source, max, value, onChange, onPermissionDenied, exif]);
    return (_jsxs(View, { testID: testID, style: style, children: [negadoDeVez && (_jsx(Alert, { variant: "warning", children: _jsxs(View, { style: { gap: t.size.space2 }, children: [_jsx(Text, { size: "sm", tone: "muted", children: strings.cameraDenied }), offerSettings && (_jsx(Pressable, { onPress: () => Linking.openSettings(), accessibilityRole: "button", accessibilityLabel: strings.openSettings, children: _jsx(Text, { size: "sm", weight: 600, tone: "primary", children: strings.openSettings }) }))] }) })), _jsxs(View, { style: [s.galeria, value.length > 0 && s.comX], children: [value.map((foto, n) => (_jsxs(MiniaturaQueChega, { nova: montado.current, style: s.miniatura, children: [_jsx(Pressable, { onPress: () => setAberta(n), 
                                accessibilityRole: "imagebutton", role: Platform.OS === "web" ? "button" : undefined, accessibilityLabel: nomeDa(n), accessibilityHint: strings.photoOpen, children: _jsx(Image, { source: foto.uri, alt: "", ratio: 1 }) }), _jsx(View, { style: s.remover, children: _jsx(IconButton, { appearance: "solid", size: "sm", name: removeIcon, label: `${strings.photoRemove} ${n + 1}`, disabled: inativo, onPress: () => onChange?.(value.filter((_, i) => i !== n)) }) })] }, chaveDaFoto(foto.uri)))), !cheio && (_jsx(Pressable, { onPress: inativo ? undefined : escolher, disabled: inativo, accessibilityRole: "button", accessibilityLabel: campo?.label ?? strings.photoAdd, ...estadoAcessivel({ disabled: !!inativo }), style: [s.adicionar, inativo && s.desabilitado], children: addIcon && _jsx(Icon, { name: addIcon, size: "lg", color: t.color.subtleForeground }) }))] }), _jsx(FotoAmpliada, { source: fotoAberta?.uri, title: aberta != null ? nomeDa(aberta) : "", alt: aberta != null ? nomeDa(aberta) : "", 
                ratio: fotoAberta?.width && fotoAberta.height ? fotoAberta.width / fotoAberta.height : 1, onClose: () => setAberta(null) })] }));
}
