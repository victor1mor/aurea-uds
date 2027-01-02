import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { criarFolha, canto } from "./estilos.js";
import { Text } from "./text.js";
import { useAureaTokens } from "./theme.js";
import { codigoDaLingua } from "./calendario.js";
const VISIVEIS = 6;
const folha = criarFolha((t) => ({
    colunas: { flexDirection: "row", gap: t.size.space2 },
    coluna: { alignItems: "stretch" },
    nome: { alignItems: "center", paddingBottom: t.size.space2 },
    lista: { height: t.size.controlHMd * VISIVEIS, flexGrow: 0 },
    opcao: { width: t.size.space12, height: t.size.controlHMd, alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull) },
}));
const dois = (n) => String(n).padStart(2, "0");
const maiusculaNoComeco = (s) => s.charAt(0).toLocaleUpperCase() + s.slice(1);
const nomeDoCampo = (campo, reserva, lingua) => {
    try {
        return maiusculaNoComeco(new Intl.DisplayNames(lingua, { type: "dateTimeField" }).of(campo) ?? reserva);
    }
    catch {
        return reserva;
    }
};
const dozeHoras = (lingua) => {
    try {
        return !!new Intl.DateTimeFormat(lingua, { hour: "numeric" }).resolvedOptions().hour12;
    }
    catch {
        return false;
    }
};
const periodos = (lingua) => [9, 21].map((h) => {
    const parte = new Intl.DateTimeFormat(lingua, { hour: "numeric", hour12: true }).formatToParts(new Date(2026, 0, 1, h))
        .find((p) => p.type === "dayPeriod");
    return parte?.value ?? (h < 12 ? "AM" : "PM");
});
export function RelogioDoNavegador({ valor, lingua, aoEscolher, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const codigo = codigoDaLingua(lingua);
    const doze = React.useMemo(() => dozeHoras(codigo), [codigo]);
    const base = valor ?? new Date();
    const h = base.getHours(), m = base.getMinutes();
    const [am, pm] = React.useMemo(() => periodos(codigo), [codigo]);
    const horas = doze
        ? Array.from({ length: 12 }, (_, i) => { const v = i === 0 ? 12 : i; return { valor: i, rotulo: String(v), falado: String(v) }; })
        : Array.from({ length: 24 }, (_, i) => ({ valor: i, rotulo: dois(i), falado: String(i) }));
    const minutos = [...new Set([...Array.from({ length: 12 }, (_, i) => i * 5), m])].sort((a, b) => a - b)
        .map((v) => ({ valor: v, rotulo: dois(v), falado: dois(v) }));
    const meio = [{ valor: 0, rotulo: am, falado: am }, { valor: 1, rotulo: pm, falado: pm }];
    const comHora = (hora) => { const d = new Date(base.getTime()); d.setHours(hora, m, 0, 0); return d; };
    const colunas = [
        { chave: "hora", nome: nomeDoCampo("hour", "Hour", codigo), opcoes: horas, atual: doze ? h % 12 : h,
            escolher: (v) => aoEscolher(comHora(doze ? v + (h >= 12 ? 12 : 0) : v), false) },
        { chave: "minuto", nome: nomeDoCampo("minute", "Minute", codigo), opcoes: minutos, atual: m,
            escolher: (v) => { const d = new Date(base.getTime()); d.setHours(h, v, 0, 0); aoEscolher(d, true); } },
        ...(doze ? [{ chave: "periodo", nome: nomeDoCampo("dayPeriod", "AM/PM", codigo), opcoes: meio, atual: h >= 12 ? 1 : 0,
                escolher: (v) => aoEscolher(comHora((h % 12) + (v ? 12 : 0)), false) }] : []),
    ];
    return (_jsx(View, { style: s.colunas, testID: testID, children: colunas.map((c, i) => _jsx(Coluna, { ...c, primeira: i === 0, testID: testID ? `${testID}-${c.chave}` : undefined }, c.chave)) }));
}
function Coluna({ nome, opcoes, atual, escolher, primeira, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const indiceAtual = Math.max(0, opcoes.findIndex((o) => o.valor === atual));
    const [foco, setFoco] = React.useState(indiceAtual);
    const opcoesRef = React.useRef(new Map());
    const rolagem = React.useRef(null);
    const alturaOpcao = t.size.controlHMd;
    React.useEffect(() => {
        rolagem.current?.scrollTo({ y: Math.max(0, (indiceAtual - (VISIVEIS - 1) / 2) * alturaOpcao), animated: false });
        if (!primeira)
            return;
        const id = setTimeout(() => opcoesRef.current.get(indiceAtual)?.focus?.(), 0);
        return () => clearTimeout(id);
    }, []);
    const levar = React.useRef(false);
    React.useLayoutEffect(() => {
        if (!levar.current)
            return;
        levar.current = false;
        opcoesRef.current.get(foco)?.focus?.();
    }, [foco]);
    const ir = (i) => { levar.current = true; setFoco(Math.min(opcoes.length - 1, Math.max(0, i))); };
    const aoTeclar = {
        onKeyDown: (e) => {
            const agir = {
                ArrowDown: () => ir(foco + 1), ArrowUp: () => ir(foco - 1), Home: () => ir(0), End: () => ir(opcoes.length - 1),
            };
            if (!agir[e.key])
                return;
            e.preventDefault();
            agir[e.key]();
        },
    };
    return (_jsxs(View, { style: s.coluna, children: [_jsx(View, { style: s.nome, children: _jsx(Text, { size: "xs", weight: 500, tone: "muted", "aria-hidden": true, children: nome }) }), _jsx(ScrollView, { keyboardShouldPersistTaps: "handled", ref: rolagem, style: s.lista, showsVerticalScrollIndicator: false, ...{ tabIndex: -1 }, children: _jsx(View, { ...{ role: "listbox" }, "aria-label": nome, ...aoTeclar, children: opcoes.map((o, i) => {
                        const escolhida = o.valor === atual;
                        return (_jsx(Pressable, { ref: (n) => { if (n)
                                opcoesRef.current.set(i, n);
                            else
                                opcoesRef.current.delete(i); }, role: "option", "aria-selected": escolhida, accessibilityLabel: `${o.falado}`, focusable: i === foco, tabIndex: i === foco ? 0 : -1, onFocus: () => { if (i !== foco)
                                setFoco(i); }, onPress: () => escolher(o.valor), testID: testID ? `${testID}-${o.valor}` : undefined, style: ({ hovered, pressed }) => [
                                s.opcao,
                                escolhida ? { backgroundColor: t.color.primary, borderWidth: t.size.borderWidth, borderColor: "transparent" }
                                    : (hovered || pressed) ? { backgroundColor: t.color.secondary } : null,
                            ], children: _jsx(Text, { size: "sm", weight: 500, numeric: true, font: "ui", style: { color: escolhida ? t.color.primaryForeground : t.color.foreground }, children: o.rotulo }) }, o.valor));
                    }) }) })] }));
}
