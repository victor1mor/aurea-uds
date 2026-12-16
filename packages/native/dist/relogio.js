import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Aurea nativo — o SELETOR DE HORA DA AUREA que o `DatePicker mode="time"` abre NO NAVEGADOR (o Victor, 14/12/2026, depois
// do AUR-017: *"Seletor da Aurea"* — a hora deixava o campo do navegador invisível por cima do gatilho, com o foco que não
// aparecia). No celular continua o diálogo do Android e do iPhone (`sistema.tsx`).
//
// O mesmo jeito do calendário (`calendario.tsx`): feito só com `View`, `Pressable`, `ScrollView` e o `Text` da Aurea — sem
// `document` nem `window` —, e aberto na janela presa ao gatilho (a do `Popover`).
//
// ── O DESENHO ──────────────────────────────────────────────────────────────────────────────────────────────────────────
//   duas colunas que rolam, a HORA e o MINUTO (e a terceira, AM/PM, quando o relógio da língua é de 12 horas); cada uma
//   com o nome em cima (12, peso médio, apagado — como os dias da semana do calendário) e as opções embaixo, na altura de
//   controle do meio, em cápsula, 14 em peso médio com algarismos da mesma largura; a escolhida no amarelo da marca com a
//   letra do botão principal (o dia escolhido do calendário). Os minutos de 5 em 5 — e o minuto do valor, quando não cai
//   na conta. Os nomes das colunas vêm da língua (`Intl.DisplayNames`): nenhuma frase nova.
//
// ── O TECLADO ──────────────────────────────────────────────────────────────────────────────────────────────────────────
//   uma parada de Tab por coluna (a opção escolhida); as setas de cima e de baixo andam, Home e End vão às pontas, Enter e
//   Espaço escolhem. Escolher a hora (ou AM/PM) muda o valor e deixa a janela aberta; escolher o minuto muda e fecha. O Esc
//   fecha, e o foco volta ao gatilho (a janela do `react-native-web`).
import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { criarFolha, canto } from "./estilos.js";
import { Text } from "./text.js";
import { useAureaTokens } from "./theme.js";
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
/** O nome do campo na língua do aparelho ("Hour", "Hora"); sem a API, o nome em inglês. */
const nomeDoCampo = (campo, reserva) => {
    try {
        return maiusculaNoComeco(new Intl.DisplayNames(undefined, { type: "dateTimeField" }).of(campo) ?? reserva);
    }
    catch {
        return reserva;
    }
};
/** O relógio da língua do aparelho é de 12 horas? */
const dozeHoras = () => {
    try {
        return !!new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12;
    }
    catch {
        return false;
    }
};
/** "AM" e "PM" na língua do aparelho. */
const periodos = () => [9, 21].map((h) => {
    const parte = new Intl.DateTimeFormat(undefined, { hour: "numeric", hour12: true }).formatToParts(new Date(2026, 0, 1, h))
        .find((p) => p.type === "dayPeriod");
    return parte?.value ?? (h < 12 ? "AM" : "PM");
});
/** O seletor de hora da Aurea, só no navegador. Interno: quem o usa é o `DatePicker` (`sistema.tsx`). */
export function RelogioDoNavegador({ valor, aoEscolher, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const doze = React.useMemo(dozeHoras, []);
    const base = valor ?? new Date();
    const h = base.getHours(), m = base.getMinutes();
    const [am, pm] = React.useMemo(periodos, []);
    const horas = doze
        ? Array.from({ length: 12 }, (_, i) => { const v = i === 0 ? 12 : i; return { valor: i, rotulo: String(v), falado: String(v) }; })
        : Array.from({ length: 24 }, (_, i) => ({ valor: i, rotulo: dois(i), falado: String(i) }));
    const minutos = [...new Set([...Array.from({ length: 12 }, (_, i) => i * 5), m])].sort((a, b) => a - b)
        .map((v) => ({ valor: v, rotulo: dois(v), falado: dois(v) }));
    const meio = [{ valor: 0, rotulo: am, falado: am }, { valor: 1, rotulo: pm, falado: pm }];
    const comHora = (hora) => { const d = new Date(base.getTime()); d.setHours(hora, m, 0, 0); return d; };
    const colunas = [
        { chave: "hora", nome: nomeDoCampo("hour", "Hour"), opcoes: horas, atual: doze ? h % 12 : h,
            escolher: (v) => aoEscolher(comHora(doze ? v + (h >= 12 ? 12 : 0) : v), false) },
        { chave: "minuto", nome: nomeDoCampo("minute", "Minute"), opcoes: minutos, atual: m,
            escolher: (v) => { const d = new Date(base.getTime()); d.setHours(h, v, 0, 0); aoEscolher(d, true); } },
        ...(doze ? [{ chave: "periodo", nome: nomeDoCampo("dayPeriod", "AM/PM"), opcoes: meio, atual: h >= 12 ? 1 : 0,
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
    // Ao abrir, a escolhida no meio da coluna; e o foco nela, na primeira coluna, depois que a janela se põe no lugar.
    React.useEffect(() => {
        rolagem.current?.scrollTo({ y: Math.max(0, (indiceAtual - (VISIVEIS - 1) / 2) * alturaOpcao), animated: false });
        if (!primeira)
            return;
        const id = setTimeout(() => opcoesRef.current.get(indiceAtual)?.focus?.(), 0);
        return () => clearTimeout(id);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps -- só ao abrir
    const levar = React.useRef(false);
    React.useLayoutEffect(() => {
        if (!levar.current)
            return;
        levar.current = false;
        opcoesRef.current.get(foco)?.focus?.();
    }, [foco]);
    const ir = (i) => { levar.current = true; setFoco(Math.min(opcoes.length - 1, Math.max(0, i))); };
    // `onKeyDown` é do `react-native-web` (no aparelho a coluna nem existe): o tipo do React Native não o conhece.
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
    return (_jsxs(View, { style: s.coluna, children: [_jsx(View, { style: s.nome, children: _jsx(Text, { size: "xs", weight: 500, tone: "muted", "aria-hidden": true, children: nome }) }), _jsx(ScrollView, { ref: rolagem, style: s.lista, showsVerticalScrollIndicator: false, ...{ tabIndex: -1 }, children: _jsx(View, { ...{ role: "listbox" }, "aria-label": nome, ...aoTeclar, children: opcoes.map((o, i) => {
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
