import { jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
import { Text as TextRN } from "react-native";
import { canto, criarFolha, letraDoAmarelo, letraDoToken, preenchimento } from "./estilos.js";
import { useFundoEmVolta } from "./superficie.js";
import { useAltoContraste, useAureaTokens, useSobreAMarca } from "./theme.js";
import { TextoBrilhando } from "./vida.js";
const TAMANHO = {
    xs: "textSm", sm: "textBase", md: "textBase", base: "textBase", lg: "textLg",
    xl: "textXl", "2xl": "text2xl", "3xl": "text3xl", "4xl": "text4xl", "5xl": "text5xl",
};
const ENTRELINHA = {
    none: "leadingNone", tight: "leadingTight", normal: "leadingNormal", relaxed: "leadingRelaxed",
};
const ENTRELINHA_DO_TITULO = {
    text4xl: "text4xlLeading", text3xl: "text3xlLeading", text2xl: "text2xlLeading",
    textXl: "textXlLeading", textLg: "textLgLeading", textBase: "leadingNormal",
};
const titulo = (tamanho) => ({ tamanho, peso: 600, entrelinha: ENTRELINHA_DO_TITULO[tamanho] ?? "leadingTight", fonte: "heading", junto: true });
const PAPEL = {
    h1: titulo("text4xl"), h2: titulo("text3xl"), h3: titulo("text2xl"),
    h4: titulo("textXl"), h5: titulo("textLg"), h6: titulo("textBase"),
    body: { tamanho: "textBase", peso: 400, entrelinha: "leadingNormal", fonte: "ui" },
    "body-sm": { tamanho: "textSm", peso: 400, entrelinha: "leadingNormal", fonte: "ui" },
    "body-xs": { tamanho: "textXs", peso: 400, entrelinha: "leadingNormal", fonte: "ui" },
    code: { tamanho: "textSm", peso: 400, entrelinha: "leadingNormal", fonte: "code" },
};
const COR = {
    default: "foreground", muted: "mutedForeground", subtle: "subtleForeground",
    primary: "primary", link: "link", danger: "destructive", success: "success",
    warning: "warning", info: "info",
};
const folha = criarFolha((t) => {
    const tons = {};
    for (const [tom, token] of Object.entries(COR)) {
        tons[tom] = { color: letraDoToken(t, token) ?? t.color.foreground };
    }
    tons.primary = { color: letraDoAmarelo(t) };
    return tons;
});
export function Text({ type, size, weight: pesoPedido, font: fontePedida, tone: tomPedido, color, leading, italic = false, align: alinhamentoPedido, tracking: trackingPedido, numeric = false, shimmer = false, truncate, style, ...resto }) {
    const pedido = tomPedido ?? color ?? "default";
    const tone = pedido === "brand" ? "primary" : pedido;
    const align = alinhamentoPedido === "start" ? "left" : alinhamentoPedido === "end" ? "right" : alinhamentoPedido;
    const rest = truncate ? { ...resto, numberOfLines: 1 } : resto;
    const t = useAureaTokens();
    const s = folha(t);
    const sobreAMarca = useSobreAMarca();
    const alto = useAltoContraste();
    const fundoEmVolta = useFundoEmVolta();
    const sublinhadoDoAlto = alto ? { textDecorationLine: "underline" } : null;
    const papel = type ? PAPEL[type] : undefined;
    const weight = pesoPedido ?? papel?.peso ?? 400;
    const font = fontePedida ?? (numeric ? "code" : papel?.fonte ?? "ui");
    const tracking = trackingPedido ?? (papel?.junto ? "tight" : undefined);
    const proprio = React.useMemo(() => {
        const fontSize = size
            ? t.size[TAMANHO[size]] ?? t.size.textBase
            : papel ? t.size[papel.tamanho] ?? t.size.textBase : t.size[TAMANHO.md];
        const razao = leading
            ? t.size[ENTRELINHA[leading]] ?? t.size.leadingNormal
            : papel ? t.size[papel.entrelinha] ?? t.size.leadingNormal : t.size.leadingNormal;
        const escala = t.font[font];
        const familia = italic && escala.italic ? escala.italic : escala[weight];
        return {
            fontFamily: familia,
            fontSize,
            lineHeight: fontSize * razao,
            ...(tracking ? { letterSpacing: fontSize * t.tracking[`tracking${tracking[0].toUpperCase()}${tracking.slice(1)}`] } : null),
            ...(align ? { textAlign: align } : null),
            ...(numeric ? { fontVariant: ["tabular-nums"] } : null),
            ...(type === "code" ? {
                alignSelf: "flex-start",
                backgroundColor: fundoEmVolta === "inset" ? preenchimento(t, 2) : t.color.surface2, ...canto(t.size.radiusXs),
                paddingHorizontal: t.size.space1 + t.size.space05, paddingVertical: t.size.space05,
            } : null),
        };
    }, [t, type, papel, size, weight, font, leading, italic, align, tracking, numeric, fundoEmVolta]);
    if (tone === "link" && !sobreAMarca && t.brand !== "ember") {
        const { children, ...resto } = rest;
        if (t.theme === "light") {
            return (_jsx(TextRN, { style: [s[tone], proprio, sublinhadoDoAlto, style], ...resto, children: _jsx(TextRN, { style: { backgroundColor: t.color.linkMark }, children: children }) }));
        }
        return (_jsx(TextRN, { style: [s[tone], proprio, { textDecorationLine: "underline", textDecorationColor: t.color.linkUnderline }, style], ...resto, children: children }));
    }
    if (shimmer) {
        const { children, ...resto } = rest;
        const apagado = { color: sobreAMarca ? sobreAMarca.tinta : t.color.mutedForeground };
        return _jsx(TextoBrilhando, { render: (camada) => _jsx(TextRN, { style: [s[tone], sobreAMarca && { color: sobreAMarca.tinta }, proprio, style,
                    camada === "base" && apagado], ...resto, children: children }) });
    }
    return _jsx(TextRN, { style: [s[tone], sobreAMarca && { color: sobreAMarca.tinta }, proprio, style], ...rest });
}
const PESO = { normal: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800 };
const ALINHA = { start: "left", center: "center", end: "right", justify: "justify" };
function papelDe(type, { color, tone, weight, align, truncate, style, ...rest }) {
    return (_jsx(Text, { ...rest, type: type, tone: tone ?? (color === "muted" ? "muted" : "default"), weight: weight ? PESO[weight] : undefined, numberOfLines: truncate ? 1 : rest.numberOfLines, style: [align ? { textAlign: ALINHA[align] } : null, style] }));
}
export function Heading({ type: papelPedido, level = 1, accessibilityRole = "header", ...rest }) {
    const type = papelPedido ?? `h${level}`;
    const nivel = { "aria-level": Number(type.slice(1)) };
    return papelDe(type, { accessibilityRole, ...nivel, ...rest });
}
export function Paragraph({ type, size = "base", ...rest }) {
    return papelDe(type ?? (size === "base" ? "body" : `body-${size}`), rest);
}
export function Code(props) {
    return papelDe("code", props);
}
