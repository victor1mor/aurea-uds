"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// O CAMPO POR PARTES (o lote 139, 03/12/2026 — as peças aprovadas na D6, 19/10/2026): `DateField` (a data digitada em dia,
// mês e ano) e `TimeField` (a hora em hora e minuto, com o AM/PM quando a língua usa). Um motor só para os dois.
//
// O DESENHO é o do campo de data das referências (a maioria lida no código publicado delas): um grupo com a pele do campo
// (`.input`), e dentro dele cada parte é um `spinbutton` que recebe o foco — as setas sobem e descem (dando a volta), o
// número digitado entra e, quando a parte está cheia, o foco pula para a próxima; Backspace apaga; as setas de lado andam
// entre as partes (invertidas na escrita da direita para a esquerda); Home e End vão ao mínimo e ao máximo. O nome de cada
// parte vem da própria língua (`Intl.DisplayNames`), sem frase nova; a ordem das partes, também (`formatToParts`).
//
// O MOVIMENTO (ADR-0096): a parte que muda pelas setas ROLA — o número novo sobe de baixo quando aumenta e desce de cima
// quando diminui, com a mola firme. O que se digita não rola (a pessoa vê o que escreveu). Com menos movimento, troca.
import React from "react";
import { cx, controlesQueRecebemOErro } from "./internal.js";
import { peleDoEixo } from "./pure.js";
import { molaDoToken, podeAnimar } from "./vida-client.js";
/** As partes e os separadores, na ordem da língua. */
function pedacos(locale, hora, hora12) {
    const opcoes = hora
        ? { hour: "2-digit", minute: "2-digit", ...(hora12 === undefined ? {} : { hour12: hora12 }) }
        : { day: "2-digit", month: "2-digit", year: "numeric" };
    const partes = new Intl.DateTimeFormat(locale, opcoes).formatToParts(new Date(2000, 0, 1, 13, 0));
    const doze = hora && partes.some(p => p.type === "dayPeriod");
    const lista = [];
    for (const p of partes) {
        const t = p.type;
        // O espaço do separador vira o comum: o Node (ICU 72+) escreve o espaço fino (U+202F) antes do AM/PM e o
        // Chromium escreve o comum — o texto da página montada no servidor não batia com o do navegador, e a prévia
        // não hidratava (React #418). Medido em 03/12/2026: Node 78.3 dá " ", o Chromium dá " ".
        if (t === "literal") {
            lista.push({ literal: p.value.replace(/[   ]/g, " ") });
            continue;
        }
        if (t === "day")
            lista.push({ parte: { tipo: "day", min: 1, max: 31 } });
        else if (t === "month")
            lista.push({ parte: { tipo: "month", min: 1, max: 12 } });
        else if (t === "year")
            lista.push({ parte: { tipo: "year", min: 1, max: 9999 } });
        else if (t === "hour")
            lista.push({ parte: { tipo: "hour", min: doze ? 1 : 0, max: doze ? 12 : 23 } });
        else if (t === "minute")
            lista.push({ parte: { tipo: "minute", min: 0, max: 59 } });
        else if (t === "dayPeriod")
            lista.push({ parte: { tipo: "dayPeriod", min: 0, max: 1 } });
    }
    return lista;
}
const diasNoMes = (ano, mes) => mes == null ? 31 : new Date(ano ?? 2000, mes, 0).getDate();
const nomeDaParte = (locale, tipo) => {
    try {
        return new Intl.DisplayNames(locale, { type: "dateTimeField" }).of(tipo === "dayPeriod" ? "dayPeriod" : tipo) ?? tipo;
    }
    catch {
        return tipo;
    }
};
const comZeros = (n, tipo) => tipo === "year" ? String(n).padStart(4, "0") : String(n).padStart(2, "0");
const vazioDe = (tipo) => tipo === "year" ? "––––" : "––";
/** A parte que ROLA quando a seta a muda: o número novo entra do lado do sentido, com a mola firme. */
function useRolar(ref, chave, sentido) {
    const primeira = React.useRef(true);
    React.useLayoutEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        const el = ref.current, dir = sentido.current;
        sentido.current = 0;
        if (!dir || !podeAnimar(el))
            return;
        const t = molaDoToken(el, "firm");
        if (!t)
            return;
        el.animate([{ translate: `0 ${dir * 0.6}lh`, opacity: 0 }, { translate: "0 0", opacity: 1 }], t);
    }, [chave]);
}
function Segmento({ parte, valor, locale, periodos, desativado, invalido, aoMudar, aoAndar, rtl, primeiro }) {
    const ref = React.useRef(null);
    const texto = React.useRef(null);
    const digitado = React.useRef("");
    const sentido = React.useRef(0);
    useRolar(texto, valor, sentido);
    const { tipo, min, max } = parte;
    const passo = (d) => {
        digitado.current = "";
        const de = valor ?? (d > 0 ? max : min);
        const novo = de + d > max ? min : de + d < min ? max : de + d;
        sentido.current = d;
        aoMudar(novo, false, d);
    };
    const aoTeclar = (e) => {
        if (desativado)
            return;
        const frente = rtl ? "ArrowLeft" : "ArrowRight", tras = rtl ? "ArrowRight" : "ArrowLeft";
        if (e.key === "ArrowUp") {
            e.preventDefault();
            passo(1);
        }
        else if (e.key === "ArrowDown") {
            e.preventDefault();
            passo(-1);
        }
        else if (e.key === "Home") {
            e.preventDefault();
            digitado.current = "";
            aoMudar(min, false, 0);
        }
        else if (e.key === "End") {
            e.preventDefault();
            digitado.current = "";
            aoMudar(max, false, 0);
        }
        else if (e.key === frente) {
            e.preventDefault();
            aoAndar(1);
        }
        else if (e.key === tras) {
            e.preventDefault();
            aoAndar(-1);
        }
        else if (e.key === "Backspace" || e.key === "Delete") {
            e.preventDefault();
            const resto = digitado.current ? digitado.current.slice(0, -1) : "";
            digitado.current = resto;
            aoMudar(resto ? Number(resto) : null, false, 0);
            if (!resto && valor == null && e.key === "Backspace")
                aoAndar(-1);
        }
        else if (tipo === "dayPeriod" && /^[ap]$/i.test(e.key)) {
            e.preventDefault();
            const alvo = e.key.toLowerCase() === periodos[0].charAt(0).toLowerCase() ? 0 : 1;
            aoMudar(alvo, true, 0);
        }
        else if (tipo !== "dayPeriod" && /^\d$/.test(e.key)) {
            e.preventDefault();
            let s = digitado.current + e.key;
            if (Number(s) > max)
                s = e.key;
            digitado.current = s;
            const n = Number(s);
            const cheia = s.length >= String(max).length || n * 10 > max;
            if (cheia)
                digitado.current = "";
            // Enquanto digita, o zero de quem só começou (o "0" do "05") fica como texto; o valor entra quando dá número.
            aoMudar(n >= min || !cheia ? (n === 0 && min > 0 ? null : n) : min, cheia, 0);
        }
    };
    const nome = nomeDaParte(locale, tipo);
    const mostra = valor == null ? vazioDe(tipo) : tipo === "dayPeriod" ? periodos[valor] : comZeros(valor, tipo);
    const falado = valor == null ? undefined : tipo === "dayPeriod" ? periodos[valor] : String(valor);
    const juntar = (el) => {
        ref.current = el;
        if (typeof primeiro === "function")
            primeiro(el);
        else if (primeiro)
            primeiro.current = el;
    };
    return _jsx("span", { ref: juntar, role: "spinbutton", tabIndex: desativado ? -1 : 0, className: cx("date-field-segment", tipo === "year" && "date-field-segment-year"), "data-type": tipo, "data-placeholder": valor == null ? "" : undefined, "aria-label": nome, "aria-valuemin": min, "aria-valuemax": max, "aria-valuenow": valor ?? undefined, "aria-valuetext": falado ?? "", "aria-disabled": desativado || undefined, "aria-invalid": invalido || undefined, inputMode: tipo === "dayPeriod" ? undefined : "numeric", onKeyDown: aoTeclar, onBlur: () => { digitado.current = ""; }, children: _jsx("span", { ref: texto, className: "date-field-value", children: mostra }) });
}
/** O motor: as partes, o foco entre elas e o valor montado quando todas estão preenchidas. */
function CampoPorPartes({ hora, hora12, valores, aoMudar, campo, props }) {
    const { locale = "en-US", disabled, size, name, id, className } = props;
    const lista = React.useMemo(() => pedacos(locale, hora, hora12), [locale, hora, hora12]);
    const periodos = React.useMemo(() => {
        const p = (h) => new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true }).formatToParts(new Date(2000, 0, 1, h)).find(x => x.type === "dayPeriod")?.value ?? (h < 12 ? "AM" : "PM");
        return [p(9), p(21)];
    }, [locale]);
    const raiz = React.useRef(null);
    const [rtl, setRtl] = React.useState(false);
    React.useLayoutEffect(() => { if (raiz.current)
        setRtl(getComputedStyle(raiz.current).direction === "rtl"); }, []);
    const invalido = props["aria-invalid"] === true || props["aria-invalid"] === "true";
    const segmentos = () => [...(raiz.current?.querySelectorAll(".date-field-segment") ?? [])];
    const andar = (de, d) => {
        const todos = segmentos(), i = de ? todos.indexOf(de) : -1;
        todos[Math.min(todos.length - 1, Math.max(0, i + d))]?.focus();
    };
    const partes = lista.filter((p) => "parte" in p).map(p => p.parte);
    return _jsxs("div", { ref: raiz, role: "group", id: id, "aria-label": props["aria-label"], "aria-labelledby": props["aria-labelledby"], "aria-describedby": props["aria-describedby"], "aria-disabled": disabled || undefined, "aria-invalid": invalido || undefined, "data-disabled": disabled ? "" : undefined, className: cx("input", "date-field", peleDoEixo("input", size), className), onMouseDown: e => {
            // Clicar no campo fora das partes leva o foco à primeira vazia (ou à primeira), como nas referências.
            if (disabled || e.target.closest(".date-field-segment"))
                return;
            e.preventDefault();
            const todos = segmentos();
            (todos.find(s => s.hasAttribute("data-placeholder")) ?? todos[0])?.focus();
        }, children: [lista.map((p, i) => "literal" in p
                ? _jsx("span", { className: "date-field-literal", "aria-hidden": "true", children: p.literal }, i)
                : _jsx(Segmento, { parte: p.parte.tipo === "day" ? { ...p.parte, max: diasNoMes(valores.year ?? null, valores.month ?? null) } : p.parte, valor: valores[p.parte.tipo], locale: locale, periodos: periodos, desativado: disabled, invalido: invalido, rtl: rtl, aoMudar: (v, completa) => {
                        aoMudar({ ...valores, [p.parte.tipo]: v });
                        if (completa)
                            andar(segmentos()[partes.indexOf(p.parte)] ?? null, 1);
                    }, aoAndar: d => andar(segmentos()[partes.indexOf(p.parte)] ?? null, d) }, p.parte.tipo)), name && _jsx("input", { type: "hidden", name: name, value: campo })] });
}
const daData = (d) => d ? { day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear() } : {};
/**
 * A data digitada por partes — dia, mês e ano, na ordem da língua. As setas sobem e descem a parte (e ela rola), os números
 * entram e o foco pula para a próxima parte quando a de agora está cheia. É a peça para quem SABE a data (nascimento,
 * vencimento); para escolher num calendário, o `DatePicker`.
 */
export function DateField(props) {
    const [interno, setInterno] = React.useState(() => daData(props.defaultValue));
    const controlado = props.value !== undefined;
    const [partesDoControlado, setPartesDoControlado] = React.useState(() => daData(props.value));
    const ultimo = React.useRef(props.value);
    if (controlado && props.value !== ultimo.current) {
        ultimo.current = props.value;
        const de = daData(props.value);
        if (props.value || Object.values(partesDoControlado).every(v => v != null))
            setPartesDoControlado(de);
    }
    const valores = controlado ? partesDoControlado : interno;
    const mudar = (v) => {
        const { day, month, year } = v;
        const completa = day != null && month != null && year != null;
        const dia = completa ? Math.min(day, diasNoMes(year, month)) : day;
        const fixo = { ...v, day: dia };
        if (controlado)
            setPartesDoControlado(fixo);
        else
            setInterno(fixo);
        const antes = valores.day != null && valores.month != null && valores.year != null;
        if (completa)
            props.onChange?.(new Date(year, month - 1, dia));
        else if (antes)
            props.onChange?.(null);
    };
    const { day, month, year } = valores;
    const campo = day != null && month != null && year != null
        ? `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` : "";
    return _jsx(CampoPorPartes, { hora: false, valores: valores, aoMudar: mudar, campo: campo, props: props });
}
function daHora(h, doze) {
    const m = h ? /^(\d{1,2}):(\d{2})/.exec(h) : null;
    if (!m)
        return doze ? { dayPeriod: null } : {};
    const hh = Number(m[1]), mm = Number(m[2]);
    return doze ? { hour: hh % 12 || 12, minute: mm, dayPeriod: hh >= 12 ? 1 : 0 } : { hour: hh, minute: mm };
}
const doze = (locale, ciclo) => ciclo ? ciclo === 12
    : new Intl.DateTimeFormat(locale, { hour: "numeric" }).formatToParts(new Date(2000, 0, 1, 13)).some(p => p.type === "dayPeriod");
/**
 * A hora digitada por partes — hora e minuto (e o AM/PM quando a língua usa). As setas sobem e descem a parte: a hora
 * depois SOBE de baixo, a de antes DESCE de cima. Para escolher a hora num relógio do sistema, o `Input type="time"`.
 */
export function TimeField(props) {
    const locale = props.locale ?? "en-US";
    const em12 = doze(locale, props.hourCycle);
    const [interno, setInterno] = React.useState(() => daHora(props.defaultValue, em12));
    const controlado = props.value !== undefined;
    const [partesDoControlado, setPartesDoControlado] = React.useState(() => daHora(props.value, em12));
    const ultimo = React.useRef(props.value);
    if (controlado && props.value !== ultimo.current) {
        ultimo.current = props.value;
        if (props.value || (partesDoControlado.hour != null && partesDoControlado.minute != null))
            setPartesDoControlado(daHora(props.value, em12));
    }
    const valores = controlado ? partesDoControlado : interno;
    const texto = (v) => {
        if (v.hour == null || v.minute == null || (em12 && v.dayPeriod == null))
            return null;
        const h = em12 ? (v.hour % 12) + (v.dayPeriod ? 12 : 0) : v.hour;
        return `${String(h).padStart(2, "0")}:${String(v.minute).padStart(2, "0")}`;
    };
    const mudar = (v) => {
        if (controlado)
            setPartesDoControlado(v);
        else
            setInterno(v);
        const agora = texto(v), antes = texto(valores);
        if (agora)
            props.onChange?.(agora);
        else if (antes)
            props.onChange?.(null);
    };
    return _jsx(CampoPorPartes, { hora: true, hora12: props.hourCycle ? props.hourCycle === 12 : undefined, valores: valores, aoMudar: mudar, campo: texto(valores) ?? "", props: { ...props, locale } });
}
// Dentro de um `Field`, o rótulo, a dica, a frase de erro e o inválido chegam ao grupo das partes (`aria-labelledby`,
// `aria-describedby`, `aria-invalid`), como no `NumberField` e no `FileInput` — o grupo não é rotulável por `<label for>`.
controlesQueRecebemOErro.add(DateField);
controlesQueRecebemOErro.add(TimeField);
