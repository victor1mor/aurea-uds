import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Image as ImageRN, Platform, Pressable, View, useWindowDimensions, } from "react-native";
import { useFalhaDaFoto } from "./display.js";
import { Spinner } from "./feedback.js";
import { canto, comOpacidade, criarFolha, estadoAcessivel, dentroDaBorda, misturaNoOklab } from "./estilos.js";
import { Icon } from "./icon.js";
import { Grid } from "./layout.js";
import { marcaHC, useRegraDoAltoContraste } from "./altocontraste.js";
import { Dialog } from "./overlays.js";
import { Text } from "./text.js";
import { useAureaStrings, useAureaTokens } from "./theme.js";
const folha = criarFolha((t) => ({
    imagem: {
        width: "100%",
        ...canto(t.size.radiusLg),
        backgroundColor: t.color.surface3 ?? t.color.muted,
    },
    contain: { backgroundColor: "transparent" },
    quebrada: { alignItems: "center", justifyContent: "center" },
    moldura: {
        padding: dentroDaBorda(t, t.size.space2),
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusSheet),
        backgroundColor: t.color.card,
        ...(t.shadowLayers.shadowMd ? { boxShadow: [...t.shadowLayers.shadowMd] } : null),
    },
    naMoldura: { ...canto(t.size.radiusSheet - t.size.space2), aspectRatio: 9 / 19.5 },
    ladrilho: { gap: t.size.space1, padding: t.size.space1, ...canto(t.size.radiusLg) },
    fimDaGaleria: { alignItems: "center", justifyContent: "center", minHeight: t.size.iconSm, paddingVertical: t.size.space3 },
    ladrilhoEscolhido: { backgroundColor: t.color.secondary },
    fioDoEscolhido: { position: "absolute", left: t.size.space4, right: t.size.space4, bottom: 0, height: t.size.space05,
        ...canto(t.size.radiusFull), backgroundColor: comOpacidade(t.color.primary, 0.75) },
}));
const corDaLegendaEscolhida = (t) => t.theme !== "light" ? t.color.primary
    : t.brand === "ember" ? misturaNoOklab(t.color.primary, t.color.foreground, 0.45) : t.color.foreground;
function razao(v) {
    if (v == null)
        return undefined;
    if (typeof v === "number")
        return Number.isFinite(v) && v > 0 ? v : undefined;
    const partes = v.split(/[/:]/);
    if (partes.length === 2) {
        const a = Number(partes[0]), b = Number(partes[1]);
        if (Number.isFinite(a) && Number.isFinite(b) && b !== 0)
            return a / b;
    }
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : undefined;
}
const fonteDaImagem = (s) => typeof s === "string" ? { uri: s } : s;
export function Image({ source: fonteClara, alt, ratio, fit = "cover", fallback, fallbackIcon = "image", render, onError, frame, sourceDark, style, testID, }) {
    const t = useAureaTokens();
    const s = folha(t);
    const source = t.theme === "dark" && sourceDark ? sourceDark : fonteClara;
    const [quebrou, falhar] = useFalhaDaFoto(source);
    const proporcao = razao(ratio);
    const caixa = [
        s.imagem,
        fit === "contain" && s.contain,
        frame && s.naMoldura,
        proporcao != null && { aspectRatio: proporcao },
        !frame && style,
    ];
    const moldar = (filho) => frame ? _jsx(View, { testID: testID, style: [s.moldura, style], children: filho }) : filho;
    if (quebrou) {
        return moldar(_jsx(View, { testID: frame ? undefined : testID, style: [caixa, s.quebrada], accessible: !!alt, accessibilityRole: alt ? "image" : undefined, accessibilityLabel: alt || undefined, children: fallback ?? (fallbackIcon
                ? _jsx(Icon, { name: fallbackIcon, size: "lg", color: t.color.mutedForeground })
                : null) }));
    }
    const comuns = {
        source: fonteDaImagem(source),
        style: caixa,
        onError: () => { falhar(); onError?.(); },
        accessible: alt !== "",
        accessibilityRole: alt !== "" ? "image" : undefined,
        accessibilityLabel: alt !== "" ? alt : undefined,
        testID: frame ? undefined : testID,
    };
    if (render)
        return moldar(React.cloneElement(render, comuns));
    return moldar(_jsx(ImageRN, { ...comuns, style: caixa, resizeMode: fit }));
}
function useFimNaTela(ativo, leva, aoChegar) {
    const fim = React.useRef(null);
    const { height: tela } = useWindowDimensions();
    const avisar = React.useRef(aoChegar);
    avisar.current = aoChegar;
    React.useEffect(() => {
        if (!ativo)
            return;
        let visto = false;
        const olhar = () => fim.current?.measureInWindow?.((_x, y, _w, altura) => {
            const aVista = y < tela && y + altura > 0;
            if (aVista && !visto)
                avisar.current?.();
            visto = aVista;
        });
        const relogio = setInterval(olhar, 250);
        return () => clearInterval(relogio);
    }, [ativo, leva, tela]);
    return React.useCallback((no) => { fim.current = no; }, []);
}
export function Gallery({ items, label, selectedId, selected: selectedAntigo, onSelect, zoom, ratio = 1, minTileWidth = 128, selectionMode = "single", selectedIds, onSelectionChange, hasMore, loading, onEndReached, style, testID, }) {
    const selected = selectedId === undefined ? selectedAntigo : selectedId ?? undefined;
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const [ampliado, setAmpliado] = React.useState(null);
    useRegraDoAltoContraste();
    const multipla = selectionMode === "multiple";
    const interativo = !!onSelect || !!zoom || multipla;
    const marcados = new Set(selectedIds);
    const alternar = (id) => onSelectionChange?.(marcados.has(id) ? (selectedIds ?? []).filter((x) => x !== id) : [...(selectedIds ?? []), id]);
    const refDoFim = useFimNaTela(!!hasMore && !loading, items.length, onEndReached);
    const aberto = items.find((i) => i.id === ampliado) ?? null;
    return (_jsxs(_Fragment, { children: [_jsx(Grid, { testID: testID, minColumnWidth: minTileWidth, accessibilityRole: "list", accessibilityLabel: label ?? strings.galleryLabel, ...(loading ? estadoAcessivel({ busy: true }) : null), style: style, children: items.map((item) => {
                    const temLegenda = item.caption != null;
                    const escolhido = multipla ? marcados.has(item.id) : item.id === selected;
                    const corDaLegenda = !interativo ? undefined : escolhido ? corDaLegendaEscolhida(t) : t.color.mutedForeground;
                    const miolo = (_jsxs(_Fragment, { children: [_jsx(Image, { source: item.source, alt: temLegenda ? "" : item.alt, ratio: ratio }), temLegenda && (typeof item.caption === "string"
                                ? _jsx(Text, { size: "sm", numberOfLines: 2, style: corDaLegenda != null && { color: corDaLegenda }, children: item.caption })
                                : item.caption)] }));
                    if (!interativo) {
                        return _jsx(View, { role: "listitem", style: s.ladrilho, children: miolo }, item.id);
                    }
                    return (_jsx(View, { role: "listitem", children: _jsxs(Pressable, { testID: testID ? `${testID}-${item.id}` : undefined, onPress: () => {
                                if (multipla) {
                                    alternar(item.id);
                                    return;
                                }
                                onSelect?.(item.id);
                                if (zoom)
                                    setAmpliado(item.id);
                            }, 
                            accessibilityRole: "imagebutton", role: Platform.OS === "web" ? "button" : undefined, 
                            accessibilityLabel: temLegenda && typeof item.caption === "string"
                                ? item.caption : item.alt, ...(multipla ? estadoAcessivel({ pressed: escolhido }) : estadoAcessivel({ selected: escolhido }, "button")), style: [s.ladrilho, escolhido && s.ladrilhoEscolhido], children: [miolo, escolhido && _jsx(View, { pointerEvents: "none", ...marcaHC("ligada"), style: s.fioDoEscolhido })] }) }, item.id));
                }) }), hasMore
                ? _jsx(View, { ref: refDoFim, collapsable: false, style: s.fimDaGaleria, children: loading ? _jsx(Spinner, { size: "sm" }) : null })
                : null, zoom && !multipla && (_jsx(FotoAmpliada, { source: aberto?.source, title: aberto ? (typeof aberto.caption === "string" ? aberto.caption : aberto.alt) : "", alt: aberto?.alt ?? "", ratio: ratio, onClose: () => setAmpliado(null), testID: testID ? `${testID}-ampliada` : undefined }))] }));
}
export function FotoAmpliada({ source, title, alt, ratio, onClose, testID }) {
    return (_jsx(Dialog, { open: source != null, title: title, onClose: onClose, testID: testID, children: source != null && _jsx(Image, { source: source, alt: alt, fit: "contain", ratio: ratio }) }));
}
