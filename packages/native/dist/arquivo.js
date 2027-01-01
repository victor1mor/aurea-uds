import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { AccessibilityInfo, Image, Platform, Pressable, Share, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Button, IconButton } from "./actions.js";
import { Progress } from "./feedback.js";
import { juntarAvisos, canto, criarFolha, estadoAcessivel, preenchimento, dentroDaBorda, contornoDeErro } from "./estilos.js";
import { Icon } from "./icon.js";
import { Label, alturaDoTamanho, respiroDoTamanho, recuoDoBotaoNaPonta, useAvisoDeMudanca, useCampo } from "./inputs.js";
import { Text } from "./text.js";
import { useAureaStrings, useAureaTokens } from "./theme.js";
import { useAlturaQueAbre, useCaixaQueFecha } from "./vida.js";
import { useReduceMotion, anunciarNoIPhone, useAnuncioNoIPhone } from "./movimento.js";
const folha = criarFolha((t) => ({
    pilha: { gap: t.size.space2 },
    caixa: {
        flexDirection: "row", alignItems: "center", gap: t.size.space2,
        width: "100%", minWidth: 0, borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusControl), backgroundColor: preenchimento(t, 2),
    },
    invalido: contornoDeErro(t),
    desabilitado: { opacity: t.size.opacityDisabled },
    nomeETamanho: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: t.size.space2 },
    nome: { flexShrink: 1 },
    inteiro: { flexShrink: 0 },
    miniatura: { width: t.size.space5, height: t.size.space5, ...canto(t.size.radiusSm) },
    nomeSubindo: { minWidth: t.size.space20 },
    barra: { width: t.size.space20, flexShrink: 1, minWidth: t.size.space8 },
    porcento: { minWidth: t.size.space8, textAlign: "right" },
    acoes: { flexDirection: "row", justifyContent: "flex-end" },
    conflito: {
        flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: t.size.space2,
        padding: t.size.space3, ...canto(t.size.radiusCard), backgroundColor: preenchimento(t, 2),
    },
    recibo: { padding: t.size.space3, gap: t.size.space1, ...canto(t.size.radiusCard), backgroundColor: t.color.card },
    cabecaDoRecibo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: t.size.space2 },
    itemDoRecibo: { flexDirection: "row", gap: t.size.space2, paddingLeft: t.size.space2 },
    textoDoRecibo: { flex: 1, minWidth: 0 },
    soLeitor: { position: "absolute", width: 1, height: 1, overflow: "hidden" },
    anuncio: { color: "transparent" },
}));
const EM_ANDAMENTO = new Set(["pending", "uploading", "paused"]);
const restaurar = (q) => ({ ...q, restored: true, status: EM_ANDAMENTO.has(q.status) ? "canceled" : q.status });
const paraFila = (l) => l.map(({ id, name, bytes, status, progress, restored, checksum, finishedAt }) => ({
    id, name, bytes: bytes ?? 0, status, progress,
    ...(checksum ? { checksum } : null), ...(finishedAt ? { finishedAt } : null), ...(restored ? { restored: true } : null),
}));
const agora = () => new Date().toISOString();
export function formatSize(bytes) {
    if (bytes < 1024)
        return `${bytes} B`;
    const unidades = ["KB", "MB", "GB"];
    let n = bytes / 1024, i = 0;
    while (n >= 1024 && i < unidades.length - 1) {
        n /= 1024;
        i++;
    }
    return `${n < 10 ? n.toFixed(1) : Math.round(n)} ${unidades[i]}`;
}
export const formatarTamanho = formatSize;
export function matchesAccept(mimeType, accept) {
    if (accept == null || !mimeType)
        return true;
    const tipo = mimeType.toLowerCase();
    return (Array.isArray(accept) ? accept : [accept]).some((padrao) => {
        const p = padrao.trim().toLowerCase();
        if (p === "*/*" || p === tipo)
            return true;
        return p.endsWith("/*") && tipo.startsWith(p.slice(0, -1));
    });
}
export const aceitaTipo = matchesAccept;
function LinhaQueAbre({ nova, children }) {
    const t = useAureaTokens();
    const [aberta, setAberta] = React.useState(!nova);
    const reduzir = useReduceMotion();
    React.useEffect(() => { if (nova && reduzir !== null)
        setAberta(true); }, [reduzir]);
    const a = useAlturaQueAbre(aberta);
    const f = useCaixaQueFecha();
    const fecha = f.fracao != null ? { marginBottom: -t.size.space2 * (1 - f.fracao) } : null;
    const corpo = children(f.fechar);
    if (!nova)
        return _jsx(View, { onLayout: f.aoMedir, style: [f.estilo, fecha], children: corpo });
    if (!a.montado)
        return null;
    return _jsx(View, { onLayout: f.aoMedir, style: [f.estilo, fecha], children: _jsx(View, { style: a.caixa, children: _jsx(View, { onLayout: a.aoMedir, style: a.conteudo, children: corpo }) }) });
}
export function FileInput({ value: doApp, onValueChange, onChange: onChangeAntigo, accept, max: maxPedido, maxSize, disabled, multiple, upload, label, hint, initialQueue, onQueueChange, preview, addIcon = "paperclip", fileIcon = "file-text", removeIcon = "x", style, testID, }) {
    const avisarOApp = juntarAvisos(onValueChange, onChangeAntigo);
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const campo = useCampo();
    const tam = campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled;
    const [recusados, setRecusados] = React.useState([]);
    const [interno, setInterno] = React.useState(() => (initialQueue ?? []).map(restaurar));
    const comFila = !!(upload || initialQueue || onQueueChange || multiple || preview);
    const solto = doApp === undefined && (comFila || interno.length > 0);
    const value = doApp ?? (solto ? interno.flatMap((e) => (e.file ? [e.file] : [])) : []);
    const mexeu = useAvisoDeMudanca(doApp);
    const onChange = (arquivos) => { mexeu(); avisarOApp?.(arquivos); };
    const max = maxPedido ?? (multiple ? Infinity : 1);
    const lista = React.useMemo(() => {
        if (!comFila && interno.length === 0)
            return [];
        if (solto)
            return interno;
        const usadas = new Set();
        const vez = new Map();
        return value.map((file) => {
            const n = vez.get(file.uri) ?? 0;
            vez.set(file.uri, n + 1);
            const achada = interno.find((e) => !usadas.has(e) && e.file?.uri === file.uri);
            if (achada) {
                usadas.add(achada);
                return achada;
            }
            return { id: `v:${file.uri}:${n}`, file, name: file.name, bytes: file.size, status: "pending", progress: 0 };
        });
    }, [comFila, solto, interno, value]);
    const emFila = comFila || interno.length > 0;
    const cheio = (emFila ? lista.length : value.length) >= max;
    const [conflitos, setConflitos] = React.useState([]);
    const [anuncio, setAnuncio] = React.useState("");
    useAnuncioNoIPhone(emFila ? anuncio : "");
    const envios = React.useRef(new Map());
    const ultimo = React.useRef({ lista, value, upload });
    React.useLayoutEffect(() => { ultimo.current = { lista, value, upload }; });
    const numero = React.useRef(0);
    const novoId = () => {
        const usados = new Set([...interno.map((e) => e.id), ...ultimo.current.lista.map((e) => e.id)]);
        let id;
        do {
            id = `f${numero.current++}`;
        } while (usados.has(id));
        return id;
    };
    const mudar = (id, parte) => setInterno((antes) => antes.map((e) => (e.id === id ? { ...e, ...parte } : e)));
    const enviar = (e, resumeFrom = 0) => {
        const fn = ultimo.current.upload;
        if (!fn || !e.file)
            return;
        const c = new AbortController();
        envios.current.set(e.id, c);
        mudar(e.id, { status: "uploading", progress: resumeFrom, finishedAt: undefined });
        const vale = () => envios.current.get(e.id) === c;
        const fim = (status) => {
            if (!vale())
                return;
            envios.current.delete(e.id);
            mudar(e.id, { status, finishedAt: agora(), ...(status === "done" ? { progress: 1 } : null) });
            setAnuncio(`${status === "done" ? strings.uploadComplete : status === "error" ? strings.uploadError : strings.uploadCanceled}: ${e.name}`);
        };
        Promise.resolve()
            .then(() => fn(e.file, { signal: c.signal, resumeFrom, onProgress: (f) => {
                if (vale() && !c.signal.aborted)
                    mudar(e.id, { progress: Math.max(0, Math.min(1, f)) });
            } }))
            .then(() => fim(c.signal.aborted ? "canceled" : "done"), () => fim(c.signal.aborted ? "canceled" : "error"));
    };
    const parar = (e, status) => {
        const c = envios.current.get(e.id);
        envios.current.delete(e.id);
        c?.abort();
        mudar(e.id, { status, ...(status === "canceled" ? { finishedAt: agora() } : null) });
        setAnuncio(`${status === "paused" ? strings.uploadPaused : strings.uploadCanceled}: ${e.name}`);
    };
    React.useEffect(() => () => { envios.current.forEach((c) => c.abort()); }, []);
    const naTela = React.useRef(new Set());
    React.useEffect(() => {
        if (!emFila)
            return;
        const agoraNaTela = new Set(lista.map((e) => e.id));
        const sairam = [...naTela.current].filter((id) => !agoraNaTela.has(id));
        naTela.current = agoraNaTela;
        if (sairam.length) {
            for (const id of sairam) {
                envios.current.get(id)?.abort();
                envios.current.delete(id);
            }
            setInterno((antes) => antes.filter((e) => !sairam.includes(e.id)));
        }
        for (const e of lista) {
            if (e.daPessoa && e.status === "pending" && upload && !envios.current.has(e.id))
                enviar(e);
        }
    });
    const avisoDaFila = JSON.stringify(emFila ? paraFila(lista) : []);
    const jaAvisado = React.useRef(avisoDaFila);
    React.useEffect(() => {
        if (jaAvisado.current === avisoDaFila)
            return;
        jaAvisado.current = avisoDaFila;
        onQueueChange?.(paraFila(ultimo.current.lista));
    }, [avisoDaFila]);
    const medida = { height: alturaDoTamanho(t, tam), paddingHorizontal: dentroDaBorda(t, respiroDoTamanho(t, tam)) };
    const montado = React.useRef(false);
    React.useEffect(() => { montado.current = true; }, []);
    const vezes = new Map();
    const juntar = (arquivos, fora = []) => {
        const novos = arquivos.map((file) => ({
            id: novoId(), file, name: file.name, bytes: file.size, status: "pending", progress: 0, daPessoa: true,
        }));
        const ficam = ultimo.current.lista.filter((e) => !fora.includes(e.id));
        for (const id of fora) {
            envios.current.get(id)?.abort();
            envios.current.delete(id);
        }
        setInterno((antes) => [...antes.filter((e) => !fora.includes(e.id)), ...novos]);
        onChange([...ficam.flatMap((e) => (e.file ? [e.file] : [])), ...arquivos]);
        setAnuncio(`${strings.fileAdded}: ${arquivos.map((a) => a.name).join(", ")}`);
    };
    const escolher = React.useCallback(async () => {
        const r = await DocumentPicker.getDocumentAsync({
            ...(accept != null ? { type: accept } : {}),
            multiple: multiple || max - value.length > 1,
        });
        if (r.canceled || !r.assets?.length)
            return;
        const aceitos = [];
        const fora = [];
        for (const a of r.assets) {
            if (!aceitaTipo(a.mimeType, accept)) {
                fora.push({ nome: a.name, motivo: "tipo" });
                continue;
            }
            if (maxSize != null && a.size != null && a.size > maxSize) {
                fora.push({ nome: a.name, motivo: "tamanho" });
                continue;
            }
            aceitos.push({ uri: a.uri, name: a.name, size: a.size, mimeType: a.mimeType });
        }
        setRecusados(fora);
        anunciarNoIPhone(fora.map((r) => `${r.motivo === "tamanho" ? strings.fileTooLarge : strings.fileWrongType}: ${r.nome}`).join(". "));
        if (!emFila) {
            const cabem = aceitos.slice(0, max - value.length);
            if (cabem.length)
                onChange([...value, ...cabem]);
            return;
        }
        const atuais = ultimo.current.lista;
        const livres = [];
        const repetidos = [];
        for (const a of aceitos) {
            const ja = multiple ? atuais.find((e) => e.name === a.name) : undefined;
            if (ja)
                repetidos.push({ file: a, existente: ja.id });
            else
                livres.push(a);
        }
        if (repetidos.length) {
            setConflitos((c) => [...c, ...repetidos]);
            anunciarNoIPhone(repetidos.map((c) => `${strings.fileConflict}: ${c.file.name}`).join(". "));
        }
        const cabem = livres.slice(0, Math.max(0, max - atuais.length));
        if (cabem.length)
            juntar(cabem);
    }, [accept, max, maxSize, value, onChange, strings, multiple, emFila]);
    const resolver = (n, escolha) => {
        const c = conflitos[n];
        setConflitos((l) => l.filter((_, i) => i !== n));
        const fora = escolha === "replace" ? [c.existente] : [];
        if (ultimo.current.lista.filter((e) => !fora.includes(e.id)).length >= max)
            return;
        juntar([c.file], fora);
    };
    const tirar = (e) => {
        envios.current.get(e.id)?.abort();
        envios.current.delete(e.id);
        const ficam = ultimo.current.lista.filter((x) => x.id !== e.id);
        setInterno((antes) => antes.filter((x) => x.id !== e.id));
        onChange(ficam.flatMap((x) => (x.file ? [x.file] : [])));
        setAnuncio(`${strings.fileRemoved}: ${e.name}`);
    };
    const enviando = lista.some((e) => e.status === "uploading");
    const pausados = lista.some((e) => e.status === "paused");
    const emVoo = enviando || pausados || lista.some((e) => e.status === "pending");
    const recibo = lista.filter((e) => e.status === "done" || e.status === "error" || e.status === "canceled");
    const situacao = (e) => e.status === "done" ? strings.uploadComplete : e.status === "canceled" ? strings.uploadCanceled : strings.uploadError;
    const textoDoRecibo = recibo.map((e) => [e.name, e.status, e.finishedAt ?? ""].join("\t")).join("\n");
    const levarRecibo = async () => {
        if (Platform.OS !== "web") {
            try {
                await Share.share({ message: textoDoRecibo });
            }
            catch { }
            return;
        }
        const nav = globalThis.navigator;
        try {
            if (typeof nav?.clipboard?.writeText !== "function")
                return;
            await nav.clipboard.writeText(textoDoRecibo);
            setAnuncio(strings.copied);
            AccessibilityInfo.announceForAccessibility(strings.copied);
        }
        catch { }
    };
    const linhaDaFila = (e) => {
        const tamanho = e.bytes != null ? formatSize(e.bytes) : null;
        const pct = Math.round(e.progress * 100);
        const subindo = e.status === "uploading";
        const parado = e.status === "paused";
        const falhou = e.status === "error" || e.status === "canceled";
        const imagem = preview && e.file?.mimeType?.toLowerCase().startsWith("image/");
        const situacaoNaLinha = parado ? `${strings.uploadPaused} · ${pct}%` : falhou ? situacao(e) : null;
        const leitura = [e.name, !subindo && !parado && !falhou ? tamanho : null,
            e.status === "done" ? strings.uploadComplete : situacaoNaLinha].filter(Boolean).join(", ");
        const botao = (nome, frase, aoTocar) => (_jsx(IconButton, { appearance: "ghost", size: "sm", name: nome, label: `${frase} ${e.name}`, disabled: inativo, onPress: aoTocar }));
        return (_jsx(LinhaQueAbre, { nova: montado.current, children: (sair) => (_jsxs(View, { style: [s.caixa, medida, { paddingRight: recuoDoBotaoNaPonta(t, t.size.borderWidth) }], children: [_jsxs(View, { style: [s.nomeETamanho, subindo && s.nomeSubindo], accessible: true, accessibilityLabel: leitura, children: [imagem
                                ? _jsx(Image, { source: { uri: e.file.uri }, style: s.miniatura })
                                : fileIcon && _jsx(Icon, { name: fileIcon, size: "sm", color: t.color.subtleForeground }), _jsx(Text, { size: "sm", numberOfLines: 1, ellipsizeMode: "middle", style: s.nome, children: e.name }), e.status === "done" && _jsx(Icon, { name: "check-circle", weight: "fill", size: "sm", color: t.color.foreground }), !subindo && !parado && !falhou && tamanho && _jsx(Text, { size: "xs", tone: "muted", style: s.inteiro, children: tamanho }), e.checksum && !subindo && !parado && !falhou && _jsx(Text, { size: "xs", tone: "muted", font: "code", style: s.inteiro, children: e.checksum.slice(0, 8) }), situacaoNaLinha && _jsx(Text, { size: "xs", tone: falhou ? "danger" : "muted", style: s.inteiro, children: situacaoNaLinha })] }), subindo && (_jsxs(_Fragment, { children: [_jsx(Progress, { value: pct, label: `${strings.uploadSending} ${e.name}`, style: s.barra }), _jsx(Text, { size: "xs", tone: "muted", numeric: true, font: "ui", style: s.porcento, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", children: `${pct}%` }), botao("pause", strings.uploadPause, () => parar(e, "paused")), botao(removeIcon, strings.uploadCancel, () => parar(e, "canceled"))] })), parado && botao("play", strings.uploadResume, () => enviar(e, e.progress)), falhou && e.file && !e.restored && upload && botao("arrow-counter-clockwise", strings.uploadRetry, () => enviar({ ...e, daPessoa: true })), !subindo && botao(removeIcon, strings.fileRemove, () => sair(() => tirar(e)))] })) }, e.id));
    };
    const rotulo = typeof label === "string" ? label : campo?.label;
    const dica = [campo?.hint, typeof hint === "string" ? hint : undefined].filter(Boolean).join(". ") || undefined;
    return (_jsxs(View, { testID: testID, style: [s.pilha, style], children: [label != null && (typeof label === "string" ? _jsx(Label, { children: label }) : label), upload && (enviando || pausados) && (_jsx(View, { style: s.acoes, children: _jsx(Button, { appearance: "solid", tone: "neutral", size: "sm", disabled: inativo, leadingIcon: enviando ? "pause" : "play", onPress: () => (enviando
                        ? lista.filter((e) => e.status === "uploading").forEach((e) => parar(e, "paused"))
                        : lista.filter((e) => e.status === "paused").forEach((e) => enviar(e, e.progress))), children: enviando ? strings.uploadPause : strings.uploadResume }) })), emFila ? lista.map(linhaDaFila) : value.map((arquivo, n) => {
                const tamanho = arquivo.size != null ? formatarTamanho(arquivo.size) : null;
                const vez = vezes.get(arquivo.uri) ?? 0;
                vezes.set(arquivo.uri, vez + 1);
                return (_jsx(LinhaQueAbre, { nova: montado.current, children: (sair) => (_jsxs(View, { style: [s.caixa, medida, { paddingRight: recuoDoBotaoNaPonta(t, t.size.borderWidth) }], children: [_jsxs(View, { style: s.nomeETamanho, accessible: true, accessibilityLabel: tamanho ? `${arquivo.name}, ${tamanho}` : arquivo.name, children: [fileIcon && _jsx(Icon, { name: fileIcon, size: "sm", color: t.color.subtleForeground }), _jsx(Text, { size: "sm", numberOfLines: 1, ellipsizeMode: "middle", style: s.nome, children: arquivo.name }), tamanho && _jsx(Text, { size: "xs", tone: "muted", children: tamanho })] }), _jsx(IconButton, { appearance: "ghost", size: "sm", name: removeIcon, label: `${strings.fileRemove} ${arquivo.name}`, disabled: inativo, onPress: () => sair(() => onChange?.(value.filter((_, i) => i !== n))) })] })) }, `${arquivo.uri}-${vez}`));
            }), !cheio && (_jsxs(Pressable, { onPress: inativo ? undefined : escolher, disabled: inativo, accessibilityRole: "button", accessibilityLabel: rotulo ? `${rotulo}, ${strings.fileChoose}` : strings.fileChoose, accessibilityHint: dica, ...estadoAcessivel({ disabled: !!inativo }), style: [s.caixa, medida, (campo?.invalido || recusados.length > 0) && s.invalido,
                    inativo && s.desabilitado], children: [addIcon && _jsx(Icon, { name: addIcon, size: "sm", color: t.color.mutedForeground }), _jsx(Text, { size: tam === "sm" ? "xs" : tam === "lg" ? "lg" : "md", tone: "muted", numberOfLines: 1, children: strings.fileChoose })] })), !cheio && hint != null && hint !== false && (typeof hint === "string"
                ? _jsx(Text, { size: "xs", tone: "muted", children: hint }) : hint), conflitos.map((c, n) => (_jsxs(View, { style: s.conflito, accessibilityLiveRegion: "polite", children: [_jsx(Text, { size: "sm", children: `${strings.fileConflict}: ${c.file.name}` }), _jsx(Button, { appearance: "solid", tone: "neutral", size: "sm", disabled: inativo, onPress: () => resolver(n, "replace"), children: strings.fileReplace }), !cheio && (_jsx(Button, { appearance: "solid", tone: "neutral", size: "sm", disabled: inativo, onPress: () => resolver(n, "both"), children: strings.fileKeepBoth })), _jsx(Button, { appearance: "ghost", size: "sm", disabled: inativo, onPress: () => setConflitos((l) => l.filter((_, i) => i !== n)), children: strings.fileSkip })] }, `${c.file.uri}-${n}`))), recibo.length > 0 && !emVoo && (_jsxs(View, { style: s.recibo, children: [_jsxs(View, { style: s.cabecaDoRecibo, children: [_jsx(Text, { size: "sm", weight: 600, children: strings.uploadReceipt }), _jsx(Button, { appearance: "ghost", size: "sm", leadingIcon: "copy", onPress: levarRecibo, children: Platform.OS === "web" ? strings.uploadReceiptCopy : strings.uploadReceiptShare })] }), recibo.map((e) => (_jsxs(View, { style: s.itemDoRecibo, children: [_jsx(Text, { size: "sm", tone: "muted", accessibilityElementsHidden: true, importantForAccessibility: "no", children: "\u2022" }), _jsx(Text, { size: "sm", tone: "muted", style: s.textoDoRecibo, children: `${e.name} · ${situacao(e)}${e.finishedAt ? ` · ${e.finishedAt}` : ""}` })] }, e.id)))] })), recusados.length > 0 && (_jsx(View, { accessibilityLiveRegion: "polite", children: recusados.map((r, n) => (_jsx(Text, { size: "xs", tone: "danger", children: `${r.motivo === "tamanho" ? strings.fileTooLarge : strings.fileWrongType}: ${r.nome}` }, n))) })), emFila && _jsx(View, { style: s.soLeitor, accessibilityLiveRegion: "polite", children: _jsx(Text, { size: "xs", style: s.anuncio, children: anuncio }) })] }));
}
