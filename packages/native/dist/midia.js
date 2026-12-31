import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Image as ImageRN, Platform, Pressable, View, } from "react-native";
import { useFalhaDaFoto } from "./display.js";
import { canto, criarFolha, estadoAcessivel, dentroDaBorda } from "./estilos.js";
import { Icon } from "./icon.js";
import { Grid } from "./layout.js";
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
    ladrilhoEscolhido: { backgroundColor: t.color.secondary },
}));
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
export function Gallery({ items, label, selected, onSelect, zoom, ratio = 1, minTileWidth = 128, style, testID, }) {
    const s = folha(useAureaTokens());
    const strings = useAureaStrings();
    const [ampliado, setAmpliado] = React.useState(null);
    const interativo = !!onSelect || !!zoom;
    const aberto = items.find((i) => i.id === ampliado) ?? null;
    return (_jsxs(_Fragment, { children: [_jsx(Grid, { testID: testID, minColumnWidth: minTileWidth, accessibilityRole: "list", accessibilityLabel: label ?? strings.galleryLabel, style: style, children: items.map((item) => {
                    const temLegenda = item.caption != null;
                    const miolo = (_jsxs(_Fragment, { children: [_jsx(Image, { source: item.source, alt: temLegenda ? "" : item.alt, ratio: ratio }), temLegenda && (typeof item.caption === "string"
                                ? _jsx(Text, { size: "sm", numberOfLines: 2, children: item.caption })
                                : item.caption)] }));
                    if (!interativo) {
                        return _jsx(View, { role: "listitem", style: s.ladrilho, children: miolo }, item.id);
                    }
                    return (_jsx(View, { role: "listitem", children: _jsx(Pressable, { testID: testID ? `${testID}-${item.id}` : undefined, onPress: () => { onSelect?.(item.id); if (zoom)
                                setAmpliado(item.id); }, 
                            accessibilityRole: "imagebutton", role: Platform.OS === "web" ? "button" : undefined, 
                            accessibilityLabel: temLegenda && typeof item.caption === "string"
                                ? item.caption : item.alt, ...estadoAcessivel({ selected: item.id === selected }, "button"), style: [s.ladrilho, item.id === selected && s.ladrilhoEscolhido], children: miolo }) }, item.id));
                }) }), zoom && (_jsx(FotoAmpliada, { source: aberto?.source, title: aberto ? (typeof aberto.caption === "string" ? aberto.caption : aberto.alt) : "", alt: aberto?.alt ?? "", ratio: ratio, onClose: () => setAmpliado(null), testID: testID ? `${testID}-ampliada` : undefined }))] }));
}
export function FotoAmpliada({ source, title, alt, ratio, onClose, testID }) {
    return (_jsx(Dialog, { open: source != null, title: title, onClose: onClose, testID: testID, children: source != null && _jsx(Image, { source: source, alt: alt, fit: "contain", ratio: ratio }) }));
}
