import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Pressable, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { IconButton } from "./actions.js";
import { juntarAvisos, canto, criarFolha, estadoAcessivel, preenchimento, dentroDaBorda, contornoDeErro } from "./estilos.js";
import { Icon } from "./icon.js";
import { alturaDoTamanho, respiroDoTamanho, recuoDoBotaoNaPonta, useCampo } from "./inputs.js";
import { Text } from "./text.js";
import { useAureaStrings, useAureaTokens } from "./theme.js";
import { useAlturaQueAbre, useCaixaQueFecha } from "./vida.js";
import { useReduceMotion, anunciarNoIPhone } from "./movimento.js";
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
}));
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
export function FileInput({ value = [], onValueChange, onChange: onChangeAntigo, accept, max = 1, maxSize, disabled, addIcon = "paperclip", fileIcon = "file-text", removeIcon = "x", style, testID, }) {
    const onChange = juntarAvisos(onValueChange, onChangeAntigo);
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const campo = useCampo();
    const tam = campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled;
    const [recusados, setRecusados] = React.useState([]);
    const cheio = value.length >= max;
    const medida = { height: alturaDoTamanho(t, tam), paddingHorizontal: dentroDaBorda(t, respiroDoTamanho(t, tam)) };
    const montado = React.useRef(false);
    React.useEffect(() => { montado.current = true; }, []);
    const vezes = new Map();
    const escolher = React.useCallback(async () => {
        const r = await DocumentPicker.getDocumentAsync({
            ...(accept != null ? { type: accept } : {}),
            multiple: max - value.length > 1,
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
        const cabem = aceitos.slice(0, max - value.length);
        if (cabem.length)
            onChange?.([...value, ...cabem]);
    }, [accept, max, maxSize, value, onChange, strings]);
    return (_jsxs(View, { testID: testID, style: [s.pilha, style], children: [value.map((arquivo, n) => {
                const tamanho = arquivo.size != null ? formatarTamanho(arquivo.size) : null;
                const vez = vezes.get(arquivo.uri) ?? 0;
                vezes.set(arquivo.uri, vez + 1);
                return (_jsx(LinhaQueAbre, { nova: montado.current, children: (sair) => (_jsxs(View, { style: [s.caixa, medida, { paddingRight: recuoDoBotaoNaPonta(t, t.size.borderWidth) }], children: [_jsxs(View, { style: s.nomeETamanho, accessible: true, accessibilityLabel: tamanho ? `${arquivo.name}, ${tamanho}` : arquivo.name, children: [fileIcon && _jsx(Icon, { name: fileIcon, size: "sm", color: t.color.subtleForeground }), _jsx(Text, { size: "sm", numberOfLines: 1, ellipsizeMode: "middle", style: s.nome, children: arquivo.name }), tamanho && _jsx(Text, { size: "xs", tone: "muted", children: tamanho })] }), _jsx(IconButton, { appearance: "ghost", size: "sm", name: removeIcon, label: `${strings.fileRemove} ${arquivo.name}`, disabled: inativo, onPress: () => sair(() => onChange?.(value.filter((_, i) => i !== n))) })] })) }, `${arquivo.uri}-${vez}`));
            }), !cheio && (_jsxs(Pressable, { onPress: inativo ? undefined : escolher, disabled: inativo, accessibilityRole: "button", accessibilityLabel: campo?.label ? `${campo.label}, ${strings.fileChoose}` : strings.fileChoose, accessibilityHint: campo?.hint, ...estadoAcessivel({ disabled: !!inativo }), style: [s.caixa, medida, (campo?.invalido || recusados.length > 0) && s.invalido,
                    inativo && s.desabilitado], children: [addIcon && _jsx(Icon, { name: addIcon, size: "sm", color: t.color.mutedForeground }), _jsx(Text, { size: tam === "sm" ? "xs" : tam === "lg" ? "lg" : "md", tone: "muted", numberOfLines: 1, children: strings.fileChoose })] })), recusados.length > 0 && (_jsx(View, { accessibilityLiveRegion: "polite", children: recusados.map((r, n) => (_jsx(Text, { size: "xs", tone: "danger", children: `${r.motivo === "tamanho" ? strings.fileTooLarge : strings.fileWrongType}: ${r.nome}` }, n))) }))] }));
}
