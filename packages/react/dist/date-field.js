"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { cx, controlesQueRecebemOErro } from "./internal.js";
import { juntarToque, peleDoEixo } from "./pure.js";
import { molaDoToken, podeAnimar } from "./vida-client.js";
function pedacos(locale, hora, hora12) {
    const opcoes = hora
        ? { hour: "2-digit", minute: "2-digit", ...(hora12 === undefined ? {} : { hour12: hora12 }) }
        : { day: "2-digit", month: "2-digit", year: "numeric" };
    const partes = new Intl.DateTimeFormat(locale, opcoes).formatToParts(new Date(2000, 0, 1, 13, 0));
    const doze = hora && partes.some(p => p.type === "dayPeriod");
    const lista = [];
    for (const p of partes) {
        const t = p.type;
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
const dataDe = (ano, mes, dia) => {
    const d = new Date(ano, mes - 1, dia);
    d.setFullYear(ano, mes - 1, dia);
    return d;
};
const queExiste = (v) => v.day != null && v.month != null && v.year != null && v.day > diasNoMes(v.year, v.month)
    ? { ...v, day: diasNoMes(v.year, v.month) } : v;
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
const RASTRO = 50;
function useMemoria({ objeto, chave: bruta, daProp, comeco, texto }) {
    const [m, setM] = React.useState(() => ({ tela: comeco(), objeto, chave: bruta, mandados: [], voltaram: 0, rastro: 0,
        digitando: false, difere: false, emUso: false, trocas: 0 }));
    const algarismos = React.useRef("");
    const chave = bruta === undefined && m.chave !== undefined ? null : bruta;
    if (objeto !== m.objeto) {
        const veio = chave ?? null, i = m.mandados.indexOf(veio, m.voltaram), falta = m.voltaram < m.mandados.length;
        const doApp = { ...m, objeto, chave, tela: daProp(), mandados: [], voltaram: 0, difere: false };
        setM(i >= 0 ? { ...m, objeto, chave, voltaram: i + 1, rastro: m.rastro + 1, difere: false }
            : falta ? (chave && !m.digitando ? doApp
                : { ...m, objeto, chave, voltaram: chave === m.chave ? m.voltaram : m.mandados.length, difere: true })
                : m.mandados.includes(veio) ? { ...m, objeto, chave, difere: veio !== texto(m.tela) }
                    : m.rastro ? (chave && !m.digitando ? doApp : { ...m, objeto, chave, difere: true })
                        : chave && chave === m.chave && m.emUso ? { ...m, objeto }
                            : { ...doApp, trocas: m.trocas + 1 });
    }
    React.useLayoutEffect(() => { algarismos.current = ""; }, [m.trocas]);
    React.useEffect(() => {
        if (!m.rastro)
            return;
        const fim = setTimeout(() => setM(x => ({ ...x, rastro: 0 })), RASTRO);
        return () => clearTimeout(fim);
    }, [m.rastro]);
    return { tela: m.tela, algarismos,
        campo: (m.difere ? m.chave : texto(m.tela)) ?? "",
        escrever: (tela, digitando, mandou) => setM(x => ({ ...x, tela, digitando, rastro: x.rastro + 1, mandados: mandou === undefined ? x.mandados : [...x.mandados, mandou] })),
        entrar: () => setM(x => x.emUso ? x : { ...x, emUso: true }),
        refazer: (f) => setM(x => ({ ...x, tela: f(x.tela) })),
        sair: () => setM(x => ({ ...x, emUso: false, mandados: [], voltaram: 0, rastro: 0, difere: false,
            tela: x.difere && (x.chave || texto(x.tela)) ? daProp() : queExiste(x.tela) })) };
}
function periodoDaTecla(tecla, [manha, tarde]) {
    const k = tecla.toLowerCase(), m = manha.charAt(0).toLowerCase(), t = tarde.charAt(0).toLowerCase();
    if (m !== t && (k === m || k === t))
        return k === m ? 0 : 1;
    return k === "a" ? 0 : k === "p" ? 1 : undefined;
}
const nadaAvisa = () => () => { };
const ondeEstou = () => /^(iPhone|iPad|iPod)/.test(navigator.platform)
    || (/^Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) ? "ios" : "outro";
const noServidor = () => "servidor";
function recolher(el, sempre) {
    const raiz = el.getRootNode();
    const s = raiz.getSelection?.() ?? el.ownerDocument.getSelection();
    if (!s || (!sempre && (!el.contains(s.anchorNode)
        || (s.isCollapsed && s.anchorNode === el && s.anchorOffset === el.childNodes.length))))
        return;
    s.collapse(el, el.childNodes.length);
}
function Segmento({ parte, limite = parte.max, valor, locale, periodos, desativado, invalido, algarismos, aoMudar, aoAndar, rtl, primeiro }) {
    const ref = React.useRef(null);
    const texto = React.useRef(null);
    const sentido = React.useRef(0);
    useRolar(texto, valor, sentido);
    const { tipo, min, max } = parte;
    const passo = (d) => {
        algarismos.current = "";
        const de = valor ?? (d > 0 ? limite : min);
        const novo = valor == null && tipo === "year" ? Math.min(max, Math.max(min, new Date().getFullYear()))
            : de + d > limite ? min : de + d < min ? limite : de + d;
        sentido.current = d;
        aoMudar(novo, false, d);
    };
    const escrever = (entrada) => {
        if (tipo === "dayPeriod") {
            const nomeado = periodos.findIndex(p => p.toLowerCase() === entrada.toLowerCase());
            const periodo = nomeado >= 0 ? nomeado : periodoDaTecla(entrada, periodos);
            if (periodo !== undefined)
                aoMudar(periodo, true, 0);
            return;
        }
        if (!/^\d+$/.test(entrada))
            return;
        let s = algarismos.current, n = 0, cheia = false;
        for (const d of entrada) {
            s += d;
            if (Number(s) > max)
                s = d;
            n = Number(s);
            cheia = s.length >= String(max).length || n * 10 > max;
            if (cheia)
                break;
        }
        algarismos.current = cheia ? "" : s;
        aoMudar(n >= min || !cheia ? (n === 0 && min > 0 ? null : n) : min, cheia, 0, true);
    };
    const apagar = (paraTras) => {
        const resto = algarismos.current.slice(0, -1);
        algarismos.current = resto;
        aoMudar(resto && (Number(resto) >= min) ? Number(resto) : null, false, 0, true);
        if (!resto && valor == null && paraTras)
            aoAndar(-1);
    };
    const aoTeclar = (e) => {
        if (desativado)
            return;
        const atalho = (e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState("AltGraph");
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
            algarismos.current = "";
            aoMudar(min, false, 0);
        }
        else if (e.key === "End") {
            e.preventDefault();
            algarismos.current = "";
            aoMudar(limite, false, 0);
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
            apagar(e.key === "Backspace");
        }
        else if (!atalho && (tipo === "dayPeriod" ? periodoDaTecla(e.key, periodos) !== undefined : /^\d$/.test(e.key))) {
            e.preventDefault();
            escrever(e.key);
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
    const onde = React.useSyncExternalStore(nadaAvisa, ondeEstou, noServidor);
    const editavel = !desativado && onde !== "servidor";
    const ios = onde === "ios";
    const composto = React.useRef({ dado: "", nova: false });
    const esquecer = () => { composto.current = { dado: "", nova: false }; };
    const soltar = React.useRef(undefined);
    const entrar = (el) => {
        soltar.current?.();
        const doc = el.ownerDocument;
        const vigiar = () => recolher(el, false);
        doc.addEventListener("selectionchange", vigiar);
        soltar.current = () => doc.removeEventListener("selectionchange", vigiar);
        recolher(el, true);
    };
    React.useEffect(() => () => soltar.current?.(), []);
    React.useLayoutEffect(() => {
        const el = ref.current;
        if (editavel && el && el.getRootNode().activeElement === el)
            entrar(el);
    }, [editavel]);
    const desenhado = React.useRef(mostra);
    React.useLayoutEffect(() => {
        desenhado.current = mostra;
        const el = ref.current, filho = texto.current;
        if (!editavel || !el || !filho)
            return;
        const restaurar = () => {
            if (el.childNodes.length !== 1 || el.firstChild !== filho)
                el.replaceChildren(filho);
            if (filho.textContent !== desenhado.current)
                filho.textContent = desenhado.current;
        };
        const daComposicao = (dado) => {
            const { dado: antes, nova } = composto.current;
            composto.current = { dado, nova: false };
            if (dado.length < antes.length && antes.startsWith(dado))
                return apagar(true);
            const novo = dado.length > antes.length && dado.startsWith(antes) ? dado.slice(antes.length) : dado !== antes || nova ? dado : "";
            if (novo)
                escrever(novo);
        };
        const antesDeEntrar = (e) => {
            if (e.inputType === "insertCompositionText")
                return;
            e.preventDefault();
            if (e.inputType === "insertFromComposition")
                return daComposicao(e.data ?? "");
            if (e.inputType.startsWith("delete")) {
                if (/^delete(Content|Word|SoftLine|HardLine|EntireSoftLine)/.test(e.inputType))
                    apagar(e.inputType !== "deleteContentForward");
                return;
            }
            const chegou = (e.data ?? e.dataTransfer?.getData("text/plain") ?? "").trim();
            if (chegou)
                escrever(chegou);
        };
        const depoisDeEntrar = (e) => {
            restaurar();
            const { inputType, data } = e;
            if (inputType === "insertCompositionText")
                daComposicao(data ?? "");
        };
        const comecar = () => { composto.current.nova = true; };
        const terminar = () => { esquecer(); restaurar(); };
        el.addEventListener("beforeinput", antesDeEntrar);
        el.addEventListener("input", depoisDeEntrar);
        el.addEventListener("compositionstart", comecar);
        el.addEventListener("compositionend", terminar);
        return () => {
            el.removeEventListener("beforeinput", antesDeEntrar);
            el.removeEventListener("input", depoisDeEntrar);
            el.removeEventListener("compositionstart", comecar);
            el.removeEventListener("compositionend", terminar);
        };
    });
    return _jsx("span", { ref: juntar, role: ios ? "textbox" : "spinbutton", tabIndex: desativado ? -1 : 0, className: cx("date-field-segment", tipo === "year" && "date-field-segment-year"), "data-type": tipo, "data-placeholder": valor == null ? "" : undefined, "aria-label": nome, "aria-valuemin": ios ? undefined : min, "aria-valuemax": ios ? undefined : limite, "aria-valuenow": ios ? undefined : valor ?? undefined, "aria-valuetext": ios ? undefined : falado ?? "", "aria-disabled": desativado || undefined, "aria-invalid": invalido || undefined, inputMode: tipo === "dayPeriod" ? undefined : "numeric", onKeyDown: aoTeclar, contentEditable: editavel || undefined, suppressContentEditableWarning: true, spellCheck: false, autoCorrect: "off", autoCapitalize: "off", onFocus: e => { if (editavel)
            entrar(e.currentTarget); }, onBlur: () => { algarismos.current = ""; esquecer(); soltar.current?.(); }, children: _jsx("span", { ref: texto, className: "date-field-value", "aria-hidden": ios && valor == null ? true : undefined, children: mostra }) });
}
function CampoPorPartes({ hora, hora12, valores, algarismos, aoMudar, aoEntrar, aoSairDoCampo, campo, props }) {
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
    return _jsxs("div", { ref: raiz, role: "group", id: id, "aria-label": props["aria-label"], "aria-labelledby": props["aria-labelledby"], "aria-describedby": props["aria-describedby"], "aria-disabled": disabled || undefined, "aria-invalid": invalido || undefined, "data-disabled": disabled ? "" : undefined, onFocus: aoEntrar, onBlur: e => { if (!e.currentTarget.contains(e.relatedTarget))
            aoSairDoCampo(); }, className: cx("input", "date-field", peleDoEixo("input", size), className), onMouseDown: e => {
            if (disabled || e.target.closest(".date-field-segment"))
                return;
            e.preventDefault();
            const todos = segmentos();
            (todos.find(s => s.hasAttribute("data-placeholder")) ?? todos[0])?.focus();
        }, children: [lista.map((p, i) => "literal" in p
                ? _jsx("span", { className: "date-field-literal", "aria-hidden": "true", children: p.literal }, i)
                : _jsx(Segmento, { parte: p.parte, algarismos: algarismos, limite: p.parte.tipo === "day" ? diasNoMes(valores.year ?? null, valores.month ?? null) : undefined, valor: valores[p.parte.tipo], locale: locale, periodos: periodos, desativado: disabled, invalido: invalido, rtl: rtl, aoMudar: (v, completa, _sentido, digitando) => {
                        aoMudar({ ...valores, [p.parte.tipo]: v }, !!digitando, !!digitando && p.parte.tipo === "year" && completa);
                        if (completa)
                            andar(segmentos()[partes.indexOf(p.parte)] ?? null, 1);
                    }, aoAndar: d => andar(segmentos()[partes.indexOf(p.parte)] ?? null, d) }, p.parte.tipo)), name && _jsx("input", { type: "hidden", name: name, value: campo, disabled: disabled })] });
}
const daData = (d) => d ? { day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear() } : {};
export function DateField(props) {
    const texto = (v) => {
        const { day, month, year } = queExiste(v);
        return day != null && month != null && year != null
            ? `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` : null;
    };
    const { tela, algarismos, campo, escrever, entrar, sair } = useMemoria({ objeto: props.value, texto,
        chave: props.value ? texto(daData(props.value)) : props.value, daProp: () => daData(props.value),
        comeco: () => daData(props.value !== undefined ? props.value : props.defaultValue) });
    const mudar = (v, digitando, fechouOAno) => {
        const existe = queExiste(v), agora = texto(existe), avisa = agora !== null || texto(tela) !== null;
        const avisar = juntarToque(props.onValueChange, props.onChange);
        escrever(digitando && !fechouOAno ? v : existe, digitando, avisa && avisar ? agora : undefined);
        if (avisa)
            avisar?.(agora ? dataDe(existe.year, existe.month, existe.day) : null);
    };
    return _jsx(CampoPorPartes, { hora: false, valores: tela, algarismos: algarismos, aoMudar: mudar, aoEntrar: entrar, aoSairDoCampo: sair, campo: campo, props: props });
}
function daHora(h, doze) {
    const m = h ? /^(\d{1,2}):(\d{2})/.exec(h) : null;
    if (!m)
        return doze ? { dayPeriod: null } : {};
    const hh = Number(m[1]), mm = Number(m[2]);
    return doze ? { hour: hh % 12 || 12, minute: mm, dayPeriod: hh >= 12 ? 1 : 0 } : { hour: hh, minute: mm };
}
function noRelogio(v, doze) {
    if (("dayPeriod" in v) === doze)
        return v;
    const { hour, minute, dayPeriod } = v;
    if (doze)
        return hour == null ? { minute, dayPeriod: null } : { hour: hour % 12 || 12, minute, dayPeriod: hour >= 12 ? 1 : 0 };
    return { hour: hour != null && dayPeriod != null ? (hour % 12) + (dayPeriod ? 12 : 0) : null, minute };
}
const doze = (locale, ciclo) => ciclo ? ciclo === 12
    : new Intl.DateTimeFormat(locale, { hour: "numeric" }).formatToParts(new Date(2000, 0, 1, 13)).some(p => p.type === "dayPeriod");
export function TimeField(props) {
    const locale = props.locale ?? "en-US";
    const em12 = doze(locale, props.hourCycle);
    const texto = (v) => {
        if (v.hour == null || v.minute == null || (em12 && v.dayPeriod == null))
            return null;
        const h = em12 ? (v.hour % 12) + (v.dayPeriod ? 12 : 0) : v.hour;
        return `${String(h).padStart(2, "0")}:${String(v.minute).padStart(2, "0")}`;
    };
    const { limparSempre } = props;
    const { tela, algarismos, campo, escrever, entrar, sair, refazer } = useMemoria({ objeto: props.value, texto,
        chave: props.value ? texto(daHora(props.value, em12)) : props.value === undefined ? undefined : null,
        daProp: () => daHora(props.value, em12),
        comeco: () => daHora(props.value !== undefined ? props.value : props.defaultValue, em12) });
    if (("dayPeriod" in tela) !== em12)
        refazer(v => noRelogio(v, em12));
    const mudar = (v, digitando) => {
        const agora = texto(v), avisa = agora !== null || texto(tela) !== null;
        const avisar = juntarToque(props.onValueChange, props.onChange);
        escrever(v, digitando, avisa && avisar && (agora || !limparSempre) ? agora : undefined);
        if (avisa)
            avisar?.(agora);
    };
    return _jsx(CampoPorPartes, { hora: true, hora12: props.hourCycle ? props.hourCycle === 12 : undefined, valores: tela, algarismos: algarismos, aoMudar: mudar, aoEntrar: entrar, aoSairDoCampo: sair, campo: campo, props: { ...props, locale } });
}
controlesQueRecebemOErro.add(DateField);
controlesQueRecebemOErro.add(TimeField);
