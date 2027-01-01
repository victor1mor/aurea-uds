import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, FlatList, Pressable, View, useWindowDimensions, } from "react-native";
import { aroDoEstilo, canto, criarFolha, marcaDoEstilo, misturaOpaca, peleDoPonto, preenchimento, dentroDaBorda } from "./estilos.js";
import { IconeEmMoldura } from "./moldura.js";
import { Text } from "./text.js";
import { estiloQueAssenta } from "./vida.js";
import { useNovidadeQueEntra } from "./vida-dados.js";
import { useLinhasQueDeslizam, useTrilhaQueSeDesenha } from "./vida-graficos.js";
import { useAureaStrings, useAureaTokens } from "./theme.js";
const folha = criarFolha((t) => ({
    trilha: { gap: t.size.space5 },
    itemDaTrilha: { gap: t.size.space5 },
    trilho: {
        position: "absolute", top: t.size.space2, bottom: t.size.space2,
        left: t.size.space3 / 2,
        width: t.size.borderWidth, backgroundColor: t.color.input,
    },
    evento: { flexDirection: "row", alignItems: "flex-start", gap: t.size.space3 },
    ponto: {
        flexGrow: 0, flexShrink: 0,
        width: t.size.space3, height: t.size.space3, ...canto(t.size.radiusFull),
        marginTop: t.size.space1, backgroundColor: t.color.primary,
        borderWidth: t.size.space05, borderColor: "transparent",
    },
    colunaDoEvento: { flex: 1, minWidth: 0, gap: t.size.space05 },
    colunaDoPonto: { width: t.size.space10, alignItems: "center", flexGrow: 0, flexShrink: 0 },
    linhaDoTitulo: {
        flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between",
        gap: t.size.space2,
    },
    tituloQueEncolhe: { flexShrink: 1 },
    entre: { flexDirection: "row", alignItems: "center" },
    pares: { gap: t.size.space2 },
    parEmpilhado: { gap: t.size.space05 },
    parLadoALado: { flexDirection: "row", gap: t.size.space6, alignItems: "flex-start" },
    termoLadoALado: { flexShrink: 0, maxWidth: "60%", alignItems: "flex-start" },
    valor: { flex: 1, minWidth: 0 },
    tabela: { gap: t.size.space2 },
    linha: {
        padding: dentroDaBorda(t, t.size.space3), gap: t.size.space2,
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusLg), backgroundColor: t.color.card,
    },
    linhaTocavel: { minHeight: t.size.targetMin ?? 44 },
    celula: { flexDirection: "row", gap: t.size.space3, alignItems: "flex-start" },
    emDestaque: {
        marginHorizontal: -t.size.space2, paddingHorizontal: t.size.space2, marginVertical: -t.size.space05,
        paddingVertical: t.size.space05, ...canto(t.size.radiusMd), backgroundColor: misturaOpaca(t.color.primary, t.color.card, 0.1),
    },
    nomeDaColuna: { flexShrink: 0, maxWidth: "45%", alignItems: "flex-start" },
    grupo: { ...canto(t.size.radiusLg), backgroundColor: t.color.card, overflow: "hidden" },
    linhaNoGrupo: { ...canto(0), backgroundColor: "transparent" },
    divisoria: { height: t.size.borderWidth, backgroundColor: preenchimento(t, 2) },
    tabelaSolta: { gap: t.size.space1 },
    linhaSolta: { backgroundColor: "transparent" },
    listraSolta: { backgroundColor: preenchimento(t, 1), ...canto(t.size.radiusLg) },
    vazio: { paddingVertical: t.size.space6, alignItems: "center" },
}));
function useColunaDosNomes(chave) {
    const [medida, setMedida] = React.useState({ chave, largura: 0 });
    const medir = React.useCallback((e) => {
        const w = Math.ceil(e.nativeEvent.layout.width);
        setMedida((m) => (m.chave !== chave ? { chave, largura: w } : w > m.largura ? { chave, largura: w } : m));
    }, [chave]);
    return [medida.chave === chave && medida.largura > 0 ? medida.largura : undefined, medir];
}
const EMPILHA_ABAIXO_DE = 640;
export function Timeline({ items, variant, virtualized = false, style, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const comMoldura = items.some((i) => i.icon != null);
    const marcador = comMoldura ? t.size.space10 : t.size.space3;
    const novidade = useNovidadeQueEntra(items.map((i, n) => typeof i.title === "string" ? i.title : `#${n}`));
    const desenho = useTrilhaQueSeDesenha(items.length);
    const colunaDaHora = variant === "time" ? t.size.space12 + t.size.space1 : 0;
    const recuo = colunaDaHora ? colunaDaHora + t.size.space3 : 0;
    const peleDoPontoEm = (n) => {
        const pp = peleDoPonto(t, variant, n === items.length - 1);
        if (pp == null)
            return null;
        return [{ backgroundColor: pp.fundo },
            pp.aro ? { borderWidth: 0, boxShadow: [aroDoEstilo(t, pp.aro, 2)] } : null,
            pp.halo ? { boxShadow: [{ offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: t.size.space1, color: pp.halo }] } : null];
    };
    const [alturaDoUltimo, setAlturaDoUltimo] = React.useState(0);
    const centroDoPonto = comMoldura ? t.size.space10 / 2 : t.size.space1 + t.size.space3 / 2;
    const desenhar = React.useCallback((item, n) => {
        const titulo = typeof item.title === "string"
            ? _jsx(Text, { size: "md", weight: 600, style: s.tituloQueEncolhe, children: item.title }) : item.title;
        const vp = desenho.ponto(n);
        const entra = { opacity: vp.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: "clamp" }),
            transform: [{ scale: vp.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] };
        const ponto = item.icon != null
            ? _jsx(Animated.View, { style: entra, children: _jsx(IconeEmMoldura, { icon: item.icon, tone: item.tone === "brand" ? "primary" : item.tone, moldura: t.size.space10, glifo: t.size.iconMd, sobre: t.color.surface1 }) })
            : comMoldura ? _jsx(View, { style: s.colunaDoPonto, children: _jsx(Animated.View, { style: entra, children: _jsx(View, { style: [s.ponto, peleDoPontoEm(n)] }) }) })
                : _jsx(Animated.View, { style: entra, children: _jsx(View, { style: [s.ponto, peleDoPontoEm(n)] }) });
        const entre = item.between != null && n < items.length - 1 ? (_jsx(View, { style: [s.entre, { paddingLeft: recuo + marcador + t.size.space3 }], children: typeof item.between === "string"
                ? _jsx(Text, { size: "xs", tone: "muted", children: item.between }) : item.between })) : null;
        return (_jsxs(View, { role: "listitem", style: s.itemDaTrilha, onLayout: n === items.length - 1 ? (e) => setAlturaDoUltimo(e.nativeEvent.layout.height) : undefined, children: [_jsxs(View, { style: s.evento, children: [colunaDaHora ? (_jsx(View, { style: { width: colunaDaHora, flexGrow: 0, flexShrink: 0 }, children: item.time != null
                                ? (typeof item.time === "string"
                                    ? _jsx(Text, { size: "xs", tone: "muted", style: { textAlign: "right", fontVariant: ["tabular-nums"] }, children: item.time })
                                    : item.time)
                                : null })) : null, ponto, _jsxs(View, { style: s.colunaDoEvento, children: [item.trailing != null ? (_jsxs(View, { style: s.linhaDoTitulo, children: [titulo, typeof item.trailing === "string"
                                            ? _jsx(Text, { size: "md", weight: 600, children: item.trailing }) : item.trailing] })) : titulo, item.description != null
                                    ? (typeof item.description === "string"
                                        ? _jsx(Text, { size: "sm", tone: "muted", children: item.description }) : item.description)
                                    : null, item.time != null && !colunaDaHora
                                    ? (typeof item.time === "string"
                                        ? _jsx(Text, { size: "xs", tone: "muted", children: item.time }) : item.time)
                                    : null] })] }), entre] }));
    }, [s, t, comMoldura, marcador, items.length, colunaDaHora, recuo, variant, desenho]);
    if (virtualized) {
        return (_jsx(FlatList, { keyboardShouldPersistTaps: "handled", accessibilityRole: "list", data: items, keyExtractor: (_, n) => String(n), 
            renderItem: ({ item, index }) => _jsx(View, { style: s.trilha, children: desenhar(item, index) }), ItemSeparatorComponent: () => _jsx(View, { style: { height: t.size.space5 } }), 
            style: style, testID: testID }));
    }
    return (_jsxs(View, { accessibilityRole: "list", style: [s.trilha, style], testID: testID, ...marcaDoEstilo("timelineStyle", variant), children: [items.length > 0 ? (_jsx(Animated.View, { pointerEvents: "none", style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0,
                    transformOrigin: "top", transform: [{ scaleY: desenho.trilho }] }, children: _jsx(View, { style: [s.trilho, { left: recuo + marcador / 2 },
                        alturaDoUltimo ? { bottom: alturaDoUltimo - centroDoPonto } : null] }) })) : null, items.map((item, n) => {
                const v = novidade(n);
                return v
                    ? _jsx(Animated.View, { style: estiloQueAssenta(v, { sobe: t.size.space2 }), children: desenhar(item, n) }, n)
                    : _jsx(React.Fragment, { children: desenhar(item, n) }, n);
            })] }));
}
export function DataList({ items, layout = "auto", style, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const { width } = useWindowDimensions();
    const ladoALado = layout === "inline" || (layout === "auto" && width >= EMPILHA_ABAIXO_DE);
    const [colunaDosNomes, medirNome] = useColunaDosNomes(items.map((i) => (typeof i.term === "string" ? i.term : "")).join("\n"));
    const larguraDoNome = colunaDosNomes ? { minWidth: colunaDosNomes } : undefined;
    return (_jsx(View, { accessibilityRole: "list", style: [s.pares, style], testID: testID, children: items.map((item, n) => {
            const nome = typeof item.term === "string" && typeof item.value === "string"
                ? `${item.term}: ${item.value}`
                : undefined;
            return (_jsxs(View, { role: "listitem", accessible: true, accessibilityLabel: nome, style: ladoALado ? s.parLadoALado : s.parEmpilhado, children: [ladoALado ? (_jsx(View, { style: [s.termoLadoALado, larguraDoNome], children: _jsx(View, { onLayout: medirNome, children: typeof item.term === "string" ? _jsx(Text, { size: "sm", tone: "muted", children: item.term }) : item.term }) })) : typeof item.term === "string"
                        ? _jsx(Text, { size: "sm", tone: "muted", children: item.term })
                        : item.term, typeof item.value === "string"
                        ? _jsx(Text, { size: "sm", style: s.valor, children: item.value })
                        : _jsx(View, { style: s.valor, children: item.value })] }, n));
        }) }));
}
export function Table({ caption, columns, rows, keyExtractor, onRowPress, empty, dividers, variant = "default", striped, virtualized = false, highlightColumn, differencesOnly, style, testID, }) {
    const t = useAureaTokens();
    const s = folha(t);
    const soltas = variant === "rows";
    const agrupada = !!dividers && !soltas && t.brand !== "ember";
    const peleDaFileira = (n) => [
        soltas && s.linhaSolta,
        striped && n % 2 === 0 && (soltas ? s.listraSolta : { backgroundColor: misturaOpaca(t.color.foreground, t.color.card, 0.06) }),
    ];
    const strings = useAureaStrings();
    const principal = columns.find((c) => c.primary);
    const secundarias = columns.filter((c) => c !== principal);
    const destacada = highlightColumn == null ? undefined : columns[highlightColumn];
    const visiveis = React.useMemo(() => rows.map((linha, n) => ({ linha, n }))
        .filter(({ linha }) => !(differencesOnly && linha.same === true)), [rows, differencesOnly]);
    const conteudo = React.useCallback((coluna, linha) => {
        if (coluna.cell)
            return coluna.cell(linha);
        const bruto = linha[coluna.key];
        return bruto == null ? "" : String(bruto);
    }, []);
    const [colunaDosNomes, medirNome] = useColunaDosNomes(secundarias.map((c) => (typeof c.header === "string" ? c.header : "")).join("\n"));
    const desenharLinha = React.useCallback((linha, n) => {
        const corpo = (_jsxs(_Fragment, { children: [principal ? (_jsx(View, { accessible: true, collapsable: false, style: principal === destacada && s.emDestaque, children: (() => {
                        const v = conteudo(principal, linha);
                        return typeof v === "string" ? _jsx(Text, { size: "md", weight: 600, numeric: true, font: "ui", children: v }) : v;
                    })() })) : null, secundarias.map((coluna) => {
                    const v = conteudo(coluna, linha);
                    const nome = typeof coluna.header === "string" && typeof v === "string"
                        ? `${coluna.header}: ${v}` : undefined;
                    return (_jsxs(View, { accessible: true, accessibilityLabel: nome, collapsable: false, style: [s.celula, coluna === destacada && s.emDestaque], children: [_jsx(View, { style: [s.nomeDaColuna, colunaDosNomes ? { minWidth: colunaDosNomes } : null], children: _jsx(View, { onLayout: medirNome, children: typeof coluna.header === "string" ? _jsx(Text, { size: "sm", tone: "muted", children: coluna.header }) : coluna.header }) }), typeof v === "string" ? _jsx(Text, { size: "sm", numeric: true, font: "ui", style: s.valor, children: v }) : v] }, coluna.key));
                })] }));
        return onRowPress
            ? _jsx(View, { role: "listitem", children: _jsx(Pressable, { accessibilityRole: "button", onPress: () => onRowPress(linha), style: ({ pressed }) => [s.linha, s.linhaTocavel, agrupada && s.linhaNoGrupo, peleDaFileira(n),
                        soltas && pressed && s.listraSolta], children: corpo }) })
            : _jsx(View, { role: "listitem", style: [s.linha, agrupada && s.linhaNoGrupo, peleDaFileira(n)], children: corpo });
    }, [principal, secundarias, destacada, conteudo, onRowPress, s, agrupada, soltas, striped, t]);
    const chave = React.useCallback((linha, n) => keyExtractor ? keyExtractor(linha, n) : String(n), [keyExtractor]);
    const nomeDaLista = typeof caption === "string" ? caption : strings.tableLabel;
    const chaves = keyExtractor && !virtualized ? visiveis.map(({ linha, n }) => keyExtractor(linha, n)) : [];
    const deslize = useLinhasQueDeslizam(chaves);
    if (rows.length === 0) {
        return (_jsx(View, { style: [s.vazio, style], testID: testID, children: empty != null
                ? (typeof empty === "string" ? _jsx(Text, { size: "sm", tone: "muted", children: empty }) : empty)
                : _jsx(Text, { size: "sm", tone: "muted", children: strings.dataEmpty }) }));
    }
    if (virtualized) {
        return (_jsx(FlatList, { keyboardShouldPersistTaps: "handled", accessibilityRole: "list", accessibilityLabel: nomeDaLista, data: visiveis, keyExtractor: ({ linha, n }) => chave(linha, n), renderItem: ({ item, index }) => desenharLinha(item.linha, index), ItemSeparatorComponent: () => _jsx(View, { "aria-hidden": true, style: agrupada ? s.divisoria : { height: soltas ? t.size.space1 : t.size.space2 } }), style: [agrupada && s.grupo, style], testID: testID }));
    }
    return (_jsx(View, { accessibilityRole: "list", accessibilityLabel: nomeDaLista, style: [agrupada ? s.grupo : s.tabela, soltas && s.tabelaSolta, style], testID: testID, children: visiveis.map(({ linha, n: origem }, n) => {
            const k = chave(linha, origem);
            const d = keyExtractor ? deslize.deslocamento(k) : null;
            return (_jsxs(React.Fragment, { children: [agrupada && n > 0 ? _jsx(View, { "aria-hidden": true, style: s.divisoria }) : null, keyExtractor
                        ? _jsx(Animated.View, { onLayout: deslize.aoMedir(k), style: d ? { transform: [{ translateY: d }] } : undefined, children: desenharLinha(linha, n) })
                        : desenharLinha(linha, n)] }, k));
        }) }));
}
