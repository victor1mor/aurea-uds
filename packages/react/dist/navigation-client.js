"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, { useRef } from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { useDirection } from "@base-ui/react/direction-provider";
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { useResponsiveValue } from "./responsivo-runtime.js";
import { juntarToque } from "./pure.js";
import { cx, fundirRender, useAureaStrings, usePortalContainer, useDeslize } from "./internal.js";
import { Kbd, ProgressCircle } from "./markup.js";
import { Icon } from "./system.js";
import { Button, IconButton } from "./actions.js";
import { Badge, Spinner } from "./feedback.js";
import { SearchField } from "./inputs.js";
import { useAlturaComMola, entrarDeLado, entrarDoBorrao, molaDoToken, tempoDaFolha, podeAnimar, useDestaqueQueDesliza, useLinhasQueDeslizam, abrirAltura, fecharAltura, useSobeQuandoMuda, NumeroQueRola, subirDoBorrao, animarMola, pxDoToken } from "./vida-client.js";
import { refDaPasta } from "./vida-dados-client.js";
import { useEscolhidoQueViaja } from "./vida-graficos-client.js";
// `overlays` PASSOU A VIR ANTES de `navigation` no DAG (18/08/2026, MAP.md §DAG). Ele só
// importa `internal`, `system` e `actions` — todos anteriores —, então não há ciclo: o que
// mudou foi a ORDEM documentada, que colocava overlays no "resto" sem motivo medido.
import { Tooltip } from "./overlays.js";
import { Avatar } from "./identity-client.js";
// `orientation` (PV-08, 14/11/2026): `"vertical"` põe uma etapa embaixo da outra, para a coluna estreita. Só no `default`
// (o `path` e o `bar` têm o desenho deles); o padrão, `"horizontal"`, não muda.
// `doneIcon` e `errorIcon` (o lote 130, 01/12/2026 — a paridade com o nativo): o desenho da etapa feita e da etapa com erro —
// um nome do sprite, o desenho do app, ou `false` para ficar o número. Os padrões são os de sempre (`check` e `x-circle`).
// AS ETAPAS COM VIDA (o lote 136, o 1.0-G): quando uma etapa acende (vira a atual ou a feita), a linha que chega a ela ENCHE no
// sentido da leitura (de cima para baixo, em pé), com a mola suave; se várias acendem de uma vez, uma depois da outra; a
// bolinha da etapa atual cresce de 0,8 com a mola firme (o anel cresce com ela); e o visto da etapa feita se DESENHA (o recorte
// que abre, o mesmo do botão). Na primeira vez, nada se move; com menos movimento, nada se move; o HTML parado é o de antes.
const acesa = (st) => st === "done" || st === "active";
function useEtapasVivas(lista, estados, emPe, linhas, rtl) {
    const antes = useRef(null);
    const chave = estados.join(",");
    React.useLayoutEffect(() => {
        const velhos = antes.current;
        antes.current = estados;
        const raiz = lista.current;
        if (!velhos || !raiz || !podeAnimar(raiz))
            return;
        const encher = molaDoToken(raiz, "smooth"), firme = molaDoToken(raiz, "firm"), desenha = tempoDaFolha(raiz, "slow", "emphasized"), vez = tempoDaFolha(raiz, "fast", "standard");
        if (!encher || !firme || !desenha || !vez)
            return;
        const passos = [...raiz.querySelectorAll(":scope > .step")];
        const origem = emPe ? "top" : rtl ? "right" : "left";
        let k = 0;
        estados.forEach((st, n) => {
            const era = velhos[n];
            if (era === st)
                return;
            const el = passos[n];
            if (!el)
                return;
            const atraso = acesa(st) && !acesa(era) ? (k++) * vez.duration : 0;
            if (linhas && acesa(st) && !acesa(era) && n > 0) {
                const dono = emPe ? passos[n - 1] : el;
                dono?.animate([{ transform: emPe ? "scaleY(0)" : "scaleX(0)", transformOrigin: origem }, { transform: "none", transformOrigin: origem }], { ...encher, delay: atraso, fill: "backwards", pseudoElement: emPe ? "::after" : "::before" });
            }
            const bolinha = el.querySelector(".step-dot");
            if (st === "active" && bolinha)
                bolinha.animate([{ transform: "scale(.8)" }, { transform: "none" }], { ...firme, delay: atraso, fill: "backwards" });
            const visto = st === "done" ? bolinha?.querySelector(".icon") : null;
            if (visto)
                visto.animate([{ clipPath: rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { ...desenha, duration: desenha.duration * 1.4, delay: atraso, fill: "backwards" });
        });
    }, [chave]);
}
export function Stepper({ items, label, variant = "default", orientation = "horizontal", startContent, endContent, doneIcon, errorIcon, className, children }) {
    const s = useAureaStrings();
    const comPontas = variant === "path";
    const raizDaLista = useRef(null);
    const emPe = variant === "default" && orientation === "vertical";
    const rtlDoPasso = useDirection() === "rtl";
    useEtapasVivas(raizDaLista, items.map(it => it.state ?? "default"), emPe, variant === "default", rtlDoPasso);
    // A NOTA QUE MUDA SOBE (o lote 149): a nota de uma etapa (`optional`) que troca de texto sobe do borrão, e a lista vai da
    // altura de antes à nova com a mola suave. Na primeira vez, nada se move.
    const notas = items.map(it => typeof it.optional === "string" || typeof it.optional === "number" ? String(it.optional) : "").join("\u0000");
    useAlturaComMola(raizDaLista, notas);
    const notasDeAntes = useRef(notas);
    React.useLayoutEffect(() => {
        const de = notasDeAntes.current.split("\u0000");
        notasDeAntes.current = notas;
        const raiz = raizDaLista.current;
        if (!raiz || de.join("\u0000") === notas)
            return;
        const passos = [...raiz.querySelectorAll(":scope > .step")];
        notas.split("\u0000").forEach((n, i) => { if (n && n !== de[i])
            subirDoBorrao(passos[i]?.querySelector(".step-optional")); });
    }, [notas]);
    // O QUADRO DA ETAPA (o lote 149): o conteúdo novo entra de lado (adiante, do fim da linha; voltando, do começo) e a altura
    // segue, com a mola suave — o painel das `Tabs`.
    const quadro = useRef(null);
    const atual = items.findIndex(it => it.state === "active");
    useAlturaComMola(quadro, atual);
    const atualDeAntes = useRef(atual);
    React.useLayoutEffect(() => {
        const de = atualDeAntes.current;
        atualDeAntes.current = atual;
        const el = quadro.current;
        if (!el || de === atual || de < 0 || atual < 0)
            return;
        const sentido = (atual > de ? 1 : -1) * (rtlDoPasso ? -1 : 1);
        for (const filho of el.children)
            entrarDeLado(filho, sentido, 0);
    }, [atual]);
    const lista = _jsxs("div", { ref: raizDaLista, role: "list", "aria-label": label ?? s.stepperLabel, className: cx("stepper", variant === "default" && orientation === "vertical" && "stepper-vertical", variant === "default" && className), style: comPontas ? { "--stepper-cols": items.length + (startContent != null ? 1 : 0) + (endContent != null ? 1 : 0) } : undefined, children: [comPontas && startContent != null && _jsx("div", { role: "listitem", className: "step-end step-end-start", children: startContent }), items.map((it, n) => {
                const st = it.state ?? "default";
                const marca = st === "done" && variant !== "path" && doneIcon !== false ? _jsx(Icon, { name: doneIcon ?? "check" }) : st === "error" && errorIcon !== false ? _jsx(Icon, { name: errorIcon ?? "x-circle" }) : n + 1;
                const miolo = variant === "bar" ? _jsx("span", { className: "sr-only", children: it.label }) : _jsxs(_Fragment, { children: [_jsx("span", { className: "step-dot", children: marca }), _jsx("strong", { children: it.label }), it.optional && _jsx("small", { className: "step-optional", children: it.optional })] });
                const toque = juntarToque(it.onPress, it.onClick);
                return _jsx("div", { role: "listitem", className: cx("step", st !== "default" && `step-${st}`, it.disabled && "step-disabled"), "aria-current": st === "active" ? "step" : undefined, children: it.disabled ? (it.href || toque || variant === "bar" ? _jsx("button", { type: "button", className: "step-trigger", "aria-disabled": "true", children: miolo }) : miolo)
                        : it.href ? _jsx("a", { className: "step-trigger", href: it.href, onClick: toque, children: miolo }) : toque || variant === "bar" ? _jsx("button", { type: "button", className: "step-trigger", onClick: toque, children: miolo }) : miolo }, n);
            }), comPontas && endContent != null && _jsx("div", { role: "listitem", className: "step-end", children: endContent })] });
    if (variant === "path")
        return _jsx("div", { className: cx("stepper-path", className), children: lista });
    if (variant === "bar")
        return _jsxs("div", { className: cx("stepper-bar", className), children: [startContent != null && _jsx("span", { className: "stepper-bar-label", children: startContent }), lista, endContent != null && _jsx("span", { className: "stepper-bar-count", role: "status", children: endContent })] });
    if (children != null)
        return _jsxs("div", { className: "stepper-with-panel", children: [lista, _jsx("div", { ref: quadro, className: "stepper-panel", children: children })] });
    return lista;
}
// Na escrita da direita para a esquerda a seta aponta para a esquerda, para onde se lê (como a referência, que gira o
// separador 180°): o ícone sai pela direção do provedor, como no grupo que dobra da `Sidebar` — e não por `:dir()`,
// que o empacotador do app reescreve (13/11/2026).
// A MIGALHA NOVA ENTRA (o lote 136, o 1.0-G): quando a trilha muda (o app andou para outra página), cada migalha que não estava
// ali — e a seta antes dela — entra 8 do lado de onde se vem, saindo do borrão, com a mola suave. As que ficaram não se
// mexem; na primeira vez que a trilha aparece, nada se move. A migalha se reconhece pelo texto e pelo endereço, na posição.
const assinaturaDaMigalha = (i) => `${typeof i.label === "string" || typeof i.label === "number" ? i.label : "·"}|${i.href ?? ""}`;
// AS VIZINHAS DESLIZAM (o lote 149): a migalha que já estava na trilha e mudou de lugar (outra entrou ou saiu antes dela, ou
// a de antes mudou de largura) não pula — ela e a seta dela andam do lugar de antes ao novo com a mola suave. O lugar de
// antes se lê no desenho velho, na hora da troca (é o único momento em que ele existe).
const pecasDaMigalha = (filhos, n) => n === 0 ? [filhos[0]] : [filhos[2 * n - 1], filhos[2 * n]];
function useMigalhasNovas(nav, items, rtl) {
    const antes = useRef(null);
    const agora = items.map(assinaturaDaMigalha);
    const chave = agora.join("\u0000");
    const ultima = useRef(chave);
    const lugares = useRef(null);
    if (chave !== ultima.current) {
        ultima.current = chave;
        const el = nav.current, velhas = antes.current;
        if (el && velhas) {
            const filhos = [...el.children], m = new Map();
            velhas.forEach((sig, n) => { const a = filhos[n === 0 ? 0 : 2 * n]; if (a && !m.has(sig))
                m.set(sig, a.getBoundingClientRect()); });
            lugares.current = m;
        }
    }
    React.useLayoutEffect(() => {
        const velhas = antes.current;
        antes.current = agora;
        const de = lugares.current;
        lugares.current = null;
        const el = nav.current;
        if (!velhas || !el)
            return;
        // os filhos do <nav>: a migalha 0, e depois, para cada uma, a seta e a migalha (o espaço entre elas é texto)
        const filhos = [...el.children];
        const t = podeAnimar(el) ? molaDoToken(el, "smooth") : null;
        for (let n = 0; n < agora.length; n++) {
            const r0 = de?.get(agora[n]);
            if (r0 === undefined) {
                if (velhas[n] !== agora[n])
                    for (const a of pecasDaMigalha(filhos, n))
                        entrarDoBorrao(a, rtl ? 1 : -1);
                continue;
            }
            const migalha = filhos[n === 0 ? 0 : 2 * n];
            if (!migalha || !t)
                continue;
            const r1 = migalha.getBoundingClientRect(), dx = r0.left - r1.left, dy = r0.top - r1.top;
            if (Math.abs(dx) > .5 || Math.abs(dy) > .5)
                for (const a of pecasDaMigalha(filhos, n))
                    a?.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], t);
        }
    }, [chave]);
}
export function Breadcrumb({ items, label }) { const s = useAureaStrings(); const rtl = useDirection() === "rtl"; const nav = useRef(null); useMigalhasNovas(nav, items, rtl); return _jsx("nav", { ref: nav, className: "breadcrumb", "aria-label": label ?? s.breadcrumbLabel, children: items.map((i, n) => _jsxs(React.Fragment, { children: [n > 0 && _jsx(Icon, { name: rtl ? "caret-left" : "caret-right", size: "sm" }), " ", i.render ? fundirRender(i.render, { children: i.label }, "a") : i.href ? _jsx("a", { href: i.href, children: i.label }) : _jsx("strong", { "aria-current": "page", children: i.label })] }, n)) }); }
// O painel da aba escolhida: o que ela controla (`aria-controls`). No primeiro quadro da troca, o velho ainda está na tela.
function painelAberto(raiz) {
    const id = raiz.querySelector(':scope > [role=tablist] [role=tab][aria-selected="true"]')?.getAttribute("aria-controls");
    const porId = id ? raiz.ownerDocument.getElementById(id) : null;
    if (porId && porId.parentElement === raiz)
        return porId;
    const visiveis = raiz.querySelectorAll(":scope > [role=tabpanel]:not([hidden])");
    return visiveis[visiveis.length - 1] ?? null;
}
export function Tabs({ tabs, value, onChange, label, orientation, activateOnFocus = true, loopFocus, panel = "card", variant = "primary", justify = "start" }) {
    const s = useAureaStrings();
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    const lista = useRef(null);
    useDeslize(lista, ".tab[data-active]", value);
    // O PAINEL QUE CHEGA E A ALTURA QUE ACOMPANHA (o lote 136, o 1.0-G): o painel novo entra 8 do lado da aba escolhida (de
    // baixo ou de cima, em pé; virado na escrita da direita para a esquerda) e a altura vai da do painel de antes à do novo,
    // com a mola suave. Em repouso, o HTML é o de sempre; com menos movimento, a troca é de uma vez.
    const rtl = useDirection() === "rtl";
    useAlturaComMola(ancora, value, true, (raiz) => {
        // No primeiro quadro, o motor ainda mostra o painel velho junto do novo: a altura nova é a de agora menos ele (com o vão).
        const aberto = painelAberto(raiz), vao = parseFloat(getComputedStyle(raiz).rowGap) || 0;
        return [...raiz.querySelectorAll(":scope > [role=tabpanel]:not([hidden])")].filter(p => p !== aberto)
            .reduce((h, p) => { const e = getComputedStyle(p); return h - p.getBoundingClientRect().height - vao - (parseFloat(e.marginBlockStart) || 0) - (parseFloat(e.marginBlockEnd) || 0); }, raiz.getBoundingClientRect().height);
    });
    const abaAntes = useRef(value);
    React.useLayoutEffect(() => {
        const de = abaAntes.current;
        abaAntes.current = value;
        if (de === value)
            return;
        const i0 = tabs.findIndex(t => t.id === de), i1 = tabs.findIndex(t => t.id === value);
        if (i0 < 0 || i1 < 0)
            return;
        const painel = ancora.current ? painelAberto(ancora.current) : null;
        if (!painel)
            return;
        const lado = i1 > i0 ? 1 : -1;
        if (resolvida === "vertical")
            entrarDeLado(painel, 0, lado);
        else
            entrarDeLado(painel, rtl ? -lado : lado, 0);
    }, [value]);
    // `data-aurea-managed`: a lista é do motor, e o `aurea.js` do core não mexe nela — sem a marca, ele dava a volta na seta
    // mesmo com `loopFocus={false}` e marcava a aba desligada como escolhida no clique (a auditoria da Codex, lote C2, 11/12/2026).
    return _jsxs(BaseTabs.Root, { ref: ancora, value: value, onValueChange: v => onChange(String(v)), orientation: resolvida, className: "tabs-root", children: [_jsx(BaseTabs.List, { ref: lista, "data-aurea-managed": "", className: cx("tabs", variant === "secondary" && "tabs-secondary", variant !== "secondary" && resolvida !== "vertical" && justify !== "start" && `tabs-justify-${justify}`), "aria-label": label ?? s.tabsLabel, activateOnFocus: activateOnFocus, loopFocus: loopFocus, children: tabs.map(t => _jsx(BaseTabs.Tab, { value: t.id, className: "tab", disabled: t.disabled, children: t.label }, t.id)) }), tabs.map(t => _jsx(BaseTabs.Panel, { value: t.id, className: panel === "plain" ? "tabs-panel" : "card card-inset", tabIndex: 0, children: t.content }, t.id))] });
}
function paginasVisiveis(page, total, siblings) {
    if (total <= 5 + siblings * 2)
        return Array.from({ length: total }, (_, i) => i + 1);
    const ini = Math.max(2, page - siblings), fim = Math.min(total - 1, page + siblings);
    const meio = Array.from({ length: fim - ini + 1 }, (_, i) => ini + i);
    return [1, ...(ini > 2 ? ["..."] : []), ...meio, ...(fim < total - 1 ? ["..."] : []), total];
}
// A MARCA QUE ANDA (o lote 136, o 1.0-G): a página atual não troca de lugar de uma vez — a marca dela (o "clarinho") anda até a
// nova com a mola firme, pelo mesmo `useDeslize` das abas e do segmento, sem mudar nada nele. No alto contraste do Windows
// nada desliza (a peça de passagem copiaria a cor do sistema e a atual sumiria durante a troca), como no grupo de botões.
const coresForcadas = () => typeof matchMedia === "function" && matchMedia("(forced-colors: active)").matches;
const SEM_RAIZ = { current: null };
export function Pagination({ page, total, onPageChange, variant = "numbers", summary, href, siblings = 1, label, className }) {
    const s = useAureaStrings();
    const numeros = useRef(null);
    useDeslize(coresForcadas() ? SEM_RAIZ : numeros, ".pagination-link.active", page);
    // OS NÚMEROS COMO ESTEIRA (o lote 149): quando a janela de números anda (da página 5 à 6, o 4 sai e o 7 entra), os números
    // que ficam DESLIZAM de casa, quantas casas a janela andou, e o que chega vem da ponta de onde a janela anda, com a mola
    // firme — junto com a marca da página atual, que anda pelo `useDeslize`. O passo é a largura de uma casa (o número e o vão).
    const paginaDeAntes = useRef(page);
    const sentido = Math.sign(page - paginaDeAntes.current);
    React.useLayoutEffect(() => { paginaDeAntes.current = page; }, [page]);
    const lista = numeros.current, casa = lista?.querySelector(":scope > li:nth-child(2)");
    const passo = lista && casa ? (casa.offsetWidth + (parseFloat(getComputedStyle(lista).columnGap) || 0)) * (getComputedStyle(lista).direction === "rtl" ? -1 : 1) : 0;
    useLinhasQueDeslizam(coresForcadas() ? SEM_RAIZ : numeros, page, ":scope > li", { entra: { x: sentido * passo, y: 0 } });
    if (variant === "compact")
        return _jsxs("nav", { className: cx("pagination", className), "aria-label": label ?? s.paginationLabel, children: [_jsx(Button, { variant: "ghost", size: "sm", disabled: page <= 1, onClick: () => onPageChange?.(page - 1), children: s.previous }), _jsxs(Badge, { variant: "primary", children: [page, " / ", total] }), _jsx(Button, { variant: "ghost", size: "sm", disabled: page >= total, onClick: () => onPageChange?.(page + 1), children: s.next })] });
    // Um item: link (com `href`) ou botão. Desligado (a primeira página no "anterior"), sem endereço.
    const item = (alvo, conteudo, { atual = false, nav, rotulo } = {}) => {
        const fora = alvo < 1 || alvo > total;
        const cls = cx("pagination-link", nav && "pagination-link-nav", atual && "active");
        const comuns = { className: cls, "aria-label": rotulo, "aria-current": atual ? "page" : undefined };
        if (href)
            return fora ? _jsx("a", { ...comuns, "aria-disabled": "true", children: conteudo })
                : _jsx("a", { ...comuns, href: href(alvo), onClick: onPageChange ? (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        onPageChange(alvo);
                    } } : undefined, children: conteudo });
        return _jsx("button", { type: "button", ...comuns, disabled: fora, onClick: () => onPageChange?.(alvo), children: conteudo });
    };
    // Na escrita da direita para a esquerda a seta aponta para onde se lê: o ícone sai pela direção do provedor, como no
    // `Breadcrumb` e no grupo que dobra da `Sidebar` — e não por `:dir()`, que o empacotador do app reescreve (13/11/2026).
    const rtl = useDirection() === "rtl";
    const anterior = item(page - 1, _jsxs(_Fragment, { children: [_jsx(Icon, { name: rtl ? "caret-right" : "caret-left", className: "pagination-nav-icon" }), _jsx("span", { children: s.previous })] }), { nav: "prev" });
    const proxima = item(page + 1, _jsxs(_Fragment, { children: [_jsx("span", { children: s.next }), _jsx(Icon, { name: rtl ? "caret-left" : "caret-right", className: "pagination-nav-icon" })] }), { nav: "next" });
    return _jsxs("nav", { className: cx("pagination", className), "aria-label": label ?? s.paginationLabel, children: [summary != null && _jsx("span", { className: "pagination-summary", children: summary }), _jsxs("ul", { ref: numeros, className: "pagination-content", children: [_jsx("li", { children: anterior }), variant === "numbers" && paginasVisiveis(page, total, siblings).map((p, i) => p === "..."
                        ? _jsx("li", { children: _jsx("span", { className: "pagination-ellipsis", "aria-hidden": "true", children: "\u2026" }) }, `e${i}`)
                        : _jsx("li", { children: item(p, p, { atual: p === page, rotulo: `${s.paginationPage} ${p}` }) }, p)), _jsx("li", { children: proxima })] })] });
}
//
// O SITE B (30/10/2026, protótipo): `progress` troca o ícone do nome pelo ANEL DE LEITURA — quanto da página já rolou, no
// anel (o `ProgressCircle`) e em número, na ponta da linha. É enfeite de leitura: o anel e o número ficam fora do leitor
// de tela (o que importa a ele é a seção atual, que o `aria-current` já diz).
export function TableOfContents({ items, current, label, progress, indicator = "line", className, ...props }) {
    const s = useAureaStrings();
    const meu = React.useRef(null);
    const observado = useSecaoEmVista(items, current === undefined, meu);
    const atual = current ?? observado;
    // O ATUAL ANDA (o lote 136, o 1.0-G): quando a seção em vista muda, a marca do item atual anda até o novo com a mola firme —
    // a cápsula do `segment` pelo `useDeslize` (como está), e o traço do `line` pelo próprio traço (o `::before`), que sai de
    // onde estava e assenta no novo. No alto contraste do Windows, nada desliza. Na primeira marcação, nada se move.
    useDeslize(indicator === "segment" && !coresForcadas() ? meu : SEM_RAIZ, "a[aria-current]", atual);
    useTracoQueAnda(meu, indicator === "line" ? atual : undefined);
    const trilho = useRef(null);
    useLinhaDaLeitura(meu, trilho, indicator === "track" ? items : null);
    const [lido, setLido] = React.useState(0);
    const Rotulo = progress ? "div" : "p";
    React.useEffect(() => {
        if (!progress || typeof window === "undefined")
            return;
        const ler = () => {
            const alto = document.documentElement.scrollHeight - window.innerHeight;
            setLido(alto > 0 ? Math.round(Math.min(1, Math.max(0, window.scrollY / alto)) * 100) : 100);
        };
        ler();
        window.addEventListener("scroll", ler, { passive: true });
        window.addEventListener("resize", ler);
        return () => { window.removeEventListener("scroll", ler); window.removeEventListener("resize", ler); };
    }, [progress]);
    // O `ref` do consumidor continua chegando: em React 19 ele é prop comum, então espalhá-lo por
    // `...props` depois do nosso o sobrescreveria em silêncio. Os dois são atendidos aqui.
    const refDele = props.ref;
    const { ref: _ignorado, ...resto } = props;
    return _jsxs("nav", { ref: n => { meu.current = n; if (typeof refDele === "function")
            refDele(n);
        else if (refDele)
            refDele.current = n; }, className: cx("toc", indicator === "segment" && "toc-segment", indicator === "track" && "toc-track", className), "aria-label": label ?? s.tocLabel, ...resto, children: [indicator === "track" && _jsxs("svg", { ref: trilho, className: "toc-track-line", "aria-hidden": "true", children: [_jsx("path", { className: "toc-track-base" }), _jsx("path", { className: "toc-track-fill" }), _jsx("circle", { className: "toc-track-tip" })] }), _jsxs(Rotulo, { className: cx("toc-label", progress && "toc-label-progress"), children: [progress
                        ? _jsx("span", { className: "toc-progress", "aria-hidden": "true", children: _jsx(ProgressCircle, { value: lido, size: "lg", label: label ?? s.tocLabel }) })
                        : _jsx("span", { className: "toc-label-icon", "aria-hidden": "true" }), label ?? s.tocLabel, progress && _jsxs("span", { className: "toc-progress-value", "aria-hidden": "true", children: [lido, "%"] })] }), items.map(i => _jsx("a", { href: `#${i.id}`, className: cx(i.sub && "toc-sub"), ...(i.id === atual ? { "aria-current": "true" } : {}), children: i.label }, i.id))] });
}
/**
 * A LINHA DA LEITURA (`indicator="track"`, o lote 149). O desenho: um trilho que passa ao lado de cada título, na linha onde o
 * texto dele começa menos `--space-3` — o de dentro (`sub`) é recuado, e o trilho DOBRA na passagem (um degrau em diagonal de
 * `--space-1` para cima e para baixo). A leitura: a posição é o índice da seção mais a fração dela que já passou da linha de
 * leitura (a quarta parte de cima da janela, a mesma do índice que marca a seção em vista) — da altura do título dela à do
 * próximo; no fim da página, tudo cheio. A parte cheia vai até lá pelo comprimento do trilho, com a ponta marcada, seguindo
 * a rolagem com a mola suave (com menos movimento, direto). Nada disso entra no leitor de tela.
 */
function useLinhaDaLeitura(nav, svg, items) {
    const ids = items ? items.map(i => i.id).join(" ") : null;
    React.useLayoutEffect(() => {
        const raiz = nav.current, desenho = svg.current;
        if (ids === null || !raiz || !desenho || typeof window === "undefined")
            return;
        const [base, cheio, ponta] = [...desenho.children];
        const lista = ids ? ids.split(" ") : [];
        let marcos = [], total = 0, p = 0, parar = null, quadro = 0;
        const token = (n) => pxDoToken(raiz, n);
        const pintar = (q) => {
            p = q;
            if (!total)
                return;
            const i = Math.min(marcos.length - 2, Math.max(0, Math.floor(q))), f = Math.min(1, Math.max(0, q - i));
            const L = q <= 0 ? 0 : marcos[i] + f * (marcos[i + 1] - marcos[i]);
            cheio.style.strokeDasharray = `${L} ${total + 1}`;
            const pt = typeof cheio.getPointAtLength === "function" ? cheio.getPointAtLength(L) : null;
            if (pt) {
                ponta.setAttribute("cx", String(pt.x));
                ponta.setAttribute("cy", String(pt.y));
            }
            ponta.style.opacity = L > 0 ? "1" : "0";
        };
        const medir = () => {
            const links = [...raiz.querySelectorAll(":scope > a")];
            if (!links.length)
                return;
            const recuo = token("--space-3"), degrau = token("--space-1"), grossura = token("--space-05");
            const rtl = getComputedStyle(raiz).direction === "rtl";
            const xs = links.map(a => {
                const ini = (parseFloat(getComputedStyle(a).paddingInlineStart) || 0) - recuo + grossura / 2;
                return rtl ? a.offsetLeft + a.offsetWidth - ini : a.offsetLeft + ini;
            });
            let x = xs[0], y = links[0].offsetTop, len = 0, d = `M${x} ${y}`;
            marcos = [0];
            links.forEach((a, i) => {
                const fim = a.offsetTop + a.offsetHeight, prox = xs[i + 1], dobra = prox !== undefined && Math.abs(prox - xs[i]) > .5;
                const ate = dobra ? fim - degrau : fim;
                len += Math.max(0, ate - y);
                y = ate;
                d += ` L${x} ${y}`;
                if (dobra) {
                    const y2 = links[i + 1].offsetTop + degrau;
                    len += Math.hypot(prox - x, y2 - y);
                    x = prox;
                    y = y2;
                    d += ` L${x} ${y}`;
                }
                else if (prox !== undefined) {
                    const y2 = links[i + 1].offsetTop;
                    len += Math.max(0, y2 - y);
                    y = y2;
                    d += ` L${x} ${y}`;
                }
                marcos.push(len);
            });
            total = len;
            base.setAttribute("d", d);
            cheio.setAttribute("d", d);
            // o desenho tem a largura de dentro do índice e a altura até o fim do último título: não cria rolagem própria
            const ultimo = links[links.length - 1];
            desenho.setAttribute("width", String(raiz.clientWidth));
            desenho.setAttribute("height", String(ultimo.offsetTop + ultimo.offsetHeight));
            pintar(p);
        };
        const alvo = () => {
            const titulos = lista.map(id => document.getElementById(id));
            if (!titulos.length)
                return 0;
            const linha = innerHeight / 4, maximo = document.documentElement.scrollHeight - innerHeight;
            if (maximo > 0 && scrollY >= maximo - 1)
                return titulos.length;
            const topos = titulos.map(t => t ? t.getBoundingClientRect().top : Infinity);
            let i = -1;
            topos.forEach((t, k) => { if (t <= linha)
                i = k; });
            if (i < 0)
                return 0;
            const prox = topos[i + 1] ?? (document.documentElement.scrollHeight - scrollY);
            return i + Math.min(1, Math.max(0, (linha - topos[i]) / Math.max(1, prox - topos[i])));
        };
        const seguir = () => { quadro = 0; const q = alvo(); if (Math.abs(q - p) < .001)
            return; parar?.(); parar = animarMola(p, q, "smooth", x => pintar(x), { eps: .001 }); };
        const aoRolar = () => { if (!quadro)
            quadro = requestAnimationFrame(seguir); };
        medir();
        p = alvo();
        pintar(p);
        const obs = typeof ResizeObserver === "function" ? new ResizeObserver(() => medir()) : null;
        obs?.observe(raiz);
        addEventListener("scroll", aoRolar, { passive: true });
        addEventListener("resize", aoRolar);
        return () => { parar?.(); cancelAnimationFrame(quadro); obs?.disconnect(); removeEventListener("scroll", aoRolar); removeEventListener("resize", aoRolar); };
    }, [ids]);
}
/** O traço do item atual (o `::before` do `line`) sai da altura e do lugar do traço de antes e assenta no novo. */
function useTracoQueAnda(nav, atual) {
    const antes = useRef(null);
    React.useLayoutEffect(() => {
        const raiz = nav.current;
        if (!raiz)
            return;
        const novo = atual === undefined ? null : raiz.querySelector("a[aria-current]");
        const velho = antes.current;
        antes.current = novo ? { el: novo, topo: novo.offsetTop, alto: novo.offsetHeight } : null;
        if (!novo || !velho || velho.el === novo || coresForcadas() || !podeAnimar(novo))
            return;
        const t = molaDoToken(novo, "firm");
        if (!t || !antes.current)
            return;
        const { topo, alto } = antes.current;
        if (!alto)
            return;
        novo.animate([{ transform: `translateY(${velho.topo - topo}px) scaleY(${velho.alto / alto})`, transformOrigin: "top" },
            { transform: "none", transformOrigin: "top" }], { ...t, pseudoElement: "::before" });
    }, [atual]);
}
/** Qual dos `items` está na faixa de leitura, observando o documento. Devolve `undefined` até o
 *  primeiro cálculo — e em SSR, onde não há documento para observar.
 *
 *  A afinação NÃO é escolha nova: é a mesma do `tocSpy` do `aurea.js`, que já estava provada em
 *  produção. Uma faixa estreita no alto da janela (`-75%` embaixo), e vence o ÚLTIMO que a cruza,
 *  não o primeiro — seção e subseção cruzam juntas, e o específico é o que interessa. Nada
 *  cruzando quer dizer topo da página, e aí o atual é o primeiro item. Reimplementar com outra
 *  régua seria criar a terceira versão divergente do mesmo comportamento, que é o defeito que
 *  este componente existe para encerrar. */
function useSecaoEmVista(items, ligado, nav) {
    const [atual, setAtual] = React.useState(undefined);
    // os ids como string estável: sem isto o efeito re-roda a cada render, porque `items` é um
    // array novo toda vez que o pai renderiza.
    const ids = items.map(i => i.id).join(" ");
    React.useEffect(() => {
        if (!ligado)
            return;
        if (typeof IntersectionObserver === "undefined")
            return; // navegador antigo: fica lista de links
        const lista = ids ? ids.split(" ") : [];
        const alvos = lista.map(id => document.getElementById(id)).filter((e) => e !== null);
        if (!alvos.length)
            return;
        // O acordo com o runtime vanilla, e ele mora no EFEITO e não no render por um motivo medido:
        // o catálogo é gerado ESTÁTICO a partir deste mesmo componente. Marcar no render poria o
        // atributo nas páginas todas, onde não há React vivo para observar — e o `tocSpy` do
        // `aurea.js`, que é quem de fato marca lá, se afastaria de um substituto inexistente. Efeito
        // só roda onde há React de verdade, que é exatamente o que a marca precisa afirmar.
        nav.current?.setAttribute("data-toc-spy", "react");
        setAtual(alvos[0].id);
        const visivel = new Map();
        const obs = new IntersectionObserver(entradas => {
            for (const e of entradas)
                visivel.set(e.target.id, e.isIntersecting);
            let achado = alvos[0].id;
            for (const alvo of alvos)
                if (visivel.get(alvo.id))
                    achado = alvo.id;
            setAtual(achado);
        }, { rootMargin: "0px 0px -75% 0px" });
        for (const alvo of alvos)
            obs.observe(alvo);
        return () => obs.disconnect();
    }, [ids, ligado]);
    return ligado ? atual : undefined;
}
const temFilhos = (node) => !!node.children?.length || !!node.hasChildren;
function flattenVisible(nodes, expanded, level = 1, parentId, acc = []) {
    for (const node of nodes) {
        acc.push({ node, level, parentId });
        if (node.children?.length && expanded.has(node.id))
            flattenVisible(node.children, expanded, level + 1, node.id, acc);
    }
    return acc;
}
export function TreeView({ items, defaultExpandedIds, onSelect, onExpand, selectedId, label, className }) {
    const s = useAureaStrings();
    const baseId = React.useId();
    const [expanded, setExpanded] = React.useState(() => new Set(defaultExpandedIds));
    const [selectedInterno, setSelected] = React.useState();
    const selected = selectedId !== undefined ? (selectedId ?? undefined) : selectedInterno;
    const [carregando, setCarregando] = React.useState(() => new Set());
    const [active, setActive] = React.useState(() => items[0]?.id);
    const rootRef = React.useRef(null);
    const rtl = useDirection() === "rtl";
    // o fundo do escolhido desliza da linha de antes até a nova (o lote 151)
    useEscolhidoQueViaja(rootRef, selected, (r, id) => r.querySelector(`[data-tree-id="${CSS.escape(id)}"] > .tree-node`));
    const visible = flattenVisible(items, expanded);
    // Roving tab stop derivado: se o nó ativo saiu do conjunto visível (dados
    // trocados, nó removido), o primeiro visível volta a ser tabulável — senão a
    // árvore inteira fica tabIndex=-1 e some da ordem do Tab (auditoria, MÉDIO 1).
    const effectiveActive = active !== undefined && visible.some(v => v.node.id === active) ? active : visible[0]?.node.id;
    const focusId = (id) => { setActive(id); rootRef.current?.querySelector(`[data-tree-id="${CSS.escape(id)}"]`)?.focus(); };
    const marcar = (id, open) => setExpanded(prev => { const n = new Set(prev); if (open)
        n.add(id);
    else
        n.delete(id); return n; });
    const tirarDaCarga = (id) => setCarregando(prev => { const n = new Set(prev); n.delete(id); return n; });
    const toggle = (node, open) => {
        marcar(node.id, open);
        if (!open || !onExpand)
            return;
        const r = onExpand(node);
        if (node.children?.length || !r || typeof r.then !== "function")
            return;
        setCarregando(prev => new Set(prev).add(node.id));
        r.then(() => tirarDaCarga(node.id), () => { tirarDaCarga(node.id); marcar(node.id, false); });
    };
    const select = (node) => { if (selectedId === undefined)
        setSelected(node.id); onSelect?.(node); };
    const onKeyDown = (e) => {
        const idx = visible.findIndex(v => v.node.id === effectiveActive);
        if (idx < 0)
            return;
        const cur = visible[idx], hasChildren = temFilhos(cur.node), isOpen = expanded.has(cur.node.id), inerte = !!cur.node.disabled;
        const rtlDom = getComputedStyle(e.currentTarget).direction === "rtl";
        const expandKey = rtlDom ? "ArrowLeft" : "ArrowRight", collapseKey = rtlDom ? "ArrowRight" : "ArrowLeft";
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                if (idx < visible.length - 1)
                    focusId(visible[idx + 1].node.id);
                break;
            case "ArrowUp":
                e.preventDefault();
                if (idx > 0)
                    focusId(visible[idx - 1].node.id);
                break;
            case expandKey:
                e.preventDefault();
                if (hasChildren && !isOpen) {
                    if (!inerte)
                        toggle(cur.node, true);
                }
                else if (isOpen && cur.node.children?.length)
                    focusId(cur.node.children[0].id);
                break;
            case collapseKey:
                e.preventDefault();
                if (hasChildren && isOpen && !inerte)
                    toggle(cur.node, false);
                else if (cur.parentId)
                    focusId(cur.parentId);
                break;
            case "Home":
                e.preventDefault();
                focusId(visible[0].node.id);
                break;
            case "End":
                e.preventDefault();
                focusId(visible[visible.length - 1].node.id);
                break;
            case "Enter":
            case " ":
                e.preventDefault();
                if (inerte)
                    break;
                select(cur.node);
                if (hasChildren)
                    toggle(cur.node, !isOpen);
                break;
        }
    };
    const renderNodes = (nodes, level) => (_jsx("ul", { ref: level === 1 ? rootRef : refDaPasta, className: cx(level === 1 ? "tree" : "tree-group", level === 1 && className), role: level === 1 ? "tree" : "group", "aria-label": level === 1 ? (label ?? s.treeLabel) : undefined, onKeyDown: level === 1 ? onKeyDown : undefined, children: nodes.map(node => {
            const hasChildren = temFilhos(node), isOpen = expanded.has(node.id), isSelected = selected === node.id, isLoading = isOpen && carregando.has(node.id), labelId = baseId + node.id;
            return _jsxs("li", { className: "tree-item", role: "treeitem", "data-tree-id": node.id, "aria-level": level, "aria-expanded": hasChildren ? isOpen : undefined, "aria-selected": isSelected, "aria-busy": isLoading || undefined, "aria-disabled": node.disabled || undefined, "aria-labelledby": labelId, tabIndex: node.id === effectiveActive ? 0 : -1, children: [_jsxs("span", { className: "tree-node", "data-selected": isSelected || undefined, style: { paddingInlineStart: `calc(var(--space-3) + ${level - 1} * var(--space-4))` }, onClick: () => { focusId(node.id); if (node.disabled)
                            return; select(node); if (hasChildren)
                            toggle(node, !isOpen); }, children: [isLoading ? _jsx(Spinner, { decorative: true, className: "tree-twist" }) : hasChildren ? _jsx(Icon, { name: "caret-right", size: "sm", className: cx("tree-twist", rtl && "tree-twist-rtl") }) : _jsx("span", { className: "tree-indent", "aria-hidden": "true" }), node.icon && _jsx(Icon, { name: node.icon, size: "sm" }), _jsx("span", { id: labelId, className: "tree-label", children: node.label })] }), isOpen && !!node.children?.length && renderNodes(node.children, level + 1)] }, node.id);
        }) }));
    return renderNodes(items, 1);
}
// A DIVISÓRIA PARTE A LISTA (4-E, 25/10/2026). Na referência ela mora ENTRE grupos, fora das listas — então aqui cada trecho
// entre duas divisórias é uma lista própria, e a divisória é um vão entre elas. Um `<li>` vazio de papel apagado no meio da
// lista confundiria a conta de itens do leitor de tela ("3 de 9").
function sidebarList(entradas, ctx, sub, labelledBy) {
    const trechos = [[]];
    for (const e of entradas)
        e === "separator" ? trechos.push([]) : trechos[trechos.length - 1].push(e);
    const listas = trechos.filter(t => t.length > 0);
    const ul = (itens, k) => _jsx("ul", { className: cx("sidebar-list", sub && "sidebar-sub"), "aria-labelledby": labelledBy, children: itens.map(it => _jsx(SidebarRow, { it: it, ctx: ctx }, it.id)) }, k);
    return listas.length < 2 ? ul(listas[0] ?? [], 0) : _jsx(_Fragment, { children: listas.map((t, k) => _jsxs(React.Fragment, { children: [k > 0 && _jsx("div", { className: "sidebar-separator", "aria-hidden": "true" }), ul(t, k)] }, k)) });
}
// Uma linha da lateral. O `id` do HTML (o que dá nome à sublista e ao grupo) é gerado aqui, e não sai do `id` do app: um `id`
// com espaço virava duas referências quebradas, e a lista ficava sem nome.
function SidebarRow({ it, ctx }) {
    const lid = React.useId();
    const filhos = it.items?.length ? it.items : undefined;
    // Rótulo escondido vira `.sr-only` em vez de sumir do DOM: na lateral recolhida o item
    // continua tendo nome para quem usa leitor de tela. Ícone sozinho não nomeia nada.
    const oculto = (no) => ctx.collapsed ? _jsx("span", { className: "sr-only", children: no }) : no;
    if (filhos && !it.href && !juntarToque(it.onPress, it.onClick) && !it.render)
        return _jsx(SidebarGroup, { item: it, filhos: filhos, lid: lid, ctx: ctx });
    const ativo = it.id === ctx.current;
    // O item escolhido desenha o ícone CHEIO (ADR-0053). Com `avatar`, a foto toma o lugar do ícone (4-E).
    // A CONTAGEM QUE ROLA (o lote 149): o `badge` que é só um número ("4", 12) é a contagem do item — os não lidos —, e ela rola
    // algarismo por algarismo quando muda, sem o app precisar de um `Badge`. Parada, é o número, na letra apagada.
    const contagem = typeof it.badge === "number" || (typeof it.badge === "string" && /^\d+$/.test(it.badge));
    const miolo = _jsxs(_Fragment, { children: [it.avatar ? _jsx(Avatar, { src: it.avatar.src, fallback: it.avatar.fallback, className: "sidebar-avatar" }) : it.icon && _jsx(Icon, { name: it.icon, weight: ativo ? "fill" : undefined }), _jsx("span", { className: cx("sidebar-label", ctx.collapsed && "sr-only"), children: it.label }), it.badge != null && oculto(contagem ? _jsx(NumeroQueRola, { className: "sidebar-count", children: String(it.badge) }) : it.badge)] });
    const alvo = it.disabled
        ? _jsx("button", { id: lid, type: "button", className: "sidebar-item", "aria-disabled": "true", children: miolo })
        : it.render
            ? fundirRender(it.render, { id: lid, className: "sidebar-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo }, "a")
            : it.href
                ? _jsx("a", { id: lid, href: it.href, className: "sidebar-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo })
                : _jsx("button", { id: lid, type: "button", className: "sidebar-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo });
    // NO TRILHO O NOME SÓ EXISTE NO TOOLTIP. Recolhida, a lateral manda o rótulo para `.sr-only`: quem
    // usa leitor de tela continua ouvindo, e quem ENXERGA fica com um ícone mudo. A referência resolve
    // isso com tooltip no botão de navegação dela, e é o que falta para um trilho de ícone não virar adivinhação.
    // Só quando recolhida: com o rótulo visível ao lado, o tooltip repetiria o que já está na tela.
    // `side="right"` porque a lateral encosta na borda esquerda — para cima o balão sairia do trilho.
    // A SUBLISTA SOME NA TRILHA (2-A, o achado 13 do item 106): recolhido, o subitem sem ícone virava um botão vazio. A
    // referência esconde a sublista quando a lateral recolhe; o item pai continua, com o nome na dica.
    const acao = it.action != null && !ctx.collapsed;
    return _jsxs("li", { className: cx(acao && "sidebar-item-with-action"), children: [ctx.collapsed ? _jsx(Tooltip, { content: it.label, side: "right", children: alvo }) : alvo, acao && _jsx("span", { className: "sidebar-item-action", children: it.action }), filhos && !ctx.collapsed && sidebarList(filhos, ctx, true, lid)] });
}
// O GRUPO QUE DOBRA (4-D, 25/10/2026). O nome do grupo vira o botão de abrir e fechar — o padrão de divulgação (o mesmo
// do `Collapsible`): `aria-expanded` no botão e `aria-controls` na lista, que fica no DOM com `hidden` quando fechada. A
// seta aponta para baixo aberto e para o fim da linha fechado, como a do grupo que dobra da referência principal. A ação do grupo (o "+") fica ao lado do nome. Recolhida, o
// nome vai para o leitor de tela e a lista aparece inteira, como o grupo de sempre: na trilha não há onde dobrar.
// O GRUPO ABRE PELA ALTURA (o lote 149): abrir não pula — a lista abre a altura com a mola suave; fechar a fecha com a firme
// (sai mais rápido do que entra), e só no fim ela fica escondida (`hidden`). Com menos movimento, de uma vez.
function SidebarGroup({ item, filhos, lid, ctx }) {
    const [aberto, setAberto] = React.useState(item.defaultOpen ?? true);
    const caixa = useRef(null);
    const vaiAbrir = useRef(false);
    const pararDeAbrir = useRef(null);
    React.useLayoutEffect(() => {
        if (!aberto || !vaiAbrir.current)
            return;
        vaiAbrir.current = false;
        // reabrir logo depois de fechar: a caixa ainda tem a altura zero do fechar — sai antes de medir a altura natural
        const el = caixa.current;
        if (el) {
            el.removeAttribute("data-closing");
            el.removeAttribute("style");
        }
        pararDeAbrir.current = abrirAltura(el);
    }, [aberto]);
    React.useLayoutEffect(() => () => pararDeAbrir.current?.(), []);
    const alternar = () => {
        if (!aberto) {
            vaiAbrir.current = true;
            setAberto(true);
            return;
        }
        pararDeAbrir.current?.();
        pararDeAbrir.current = null;
        fecharAltura(caixa.current, () => setAberto(false));
    };
    const direita = useDirection() === "rtl";
    const dobra = !!item.collapsible && !ctx.collapsed;
    const acao = item.action != null && !ctx.collapsed;
    const nome = dobra
        ? _jsxs("button", { id: lid, type: "button", className: "sidebar-group-label sidebar-group-toggle", "aria-expanded": aberto, "aria-controls": lid + "-lista", onClick: alternar, children: [_jsx("span", { children: item.label }), _jsx(Icon, { name: aberto ? "caret-down" : direita ? "caret-left" : "caret-right", size: "sm", className: "sidebar-group-caret" })] })
        : _jsx("p", { id: lid, className: cx("sidebar-group-label", ctx.collapsed && "sr-only"), children: item.label });
    const lista = sidebarList(filhos, ctx, false, lid);
    return _jsxs("li", { children: [acao || dobra ? _jsxs("div", { className: "sidebar-group-head", children: [nome, acao && _jsx("span", { className: "sidebar-group-action", children: item.action })] }) : nome, dobra ? _jsx("div", { ref: caixa, id: lid + "-lista", className: "sidebar-group-list", hidden: !aberto, children: lista }) : lista] });
}
// A GAVETA FECHA AO ESCOLHER (A-06, 23/09/2026). Abaixo de lg a lateral do `AppShell` é popover,
// e a biblioteca a abria e NUNCA a fechava por código: `hidePopover` tinha zero ocorrências. O
// usuário tocava "Relatórios", a página trocava por baixo e a gaveta ficava na frente dela. Duas das
// referências de desenho e o guia de gaveta do iOS fecham ao escolher. O fechamento mora NA LATERAL, e não no
// item, para valer também para a navegação que o consumidor escreve e passa como `children` — o
// catálogo é um desses. Fora do popover (desktop, lateral solta) o teste de `:popover-open` falha e
// nada acontece. O `try` é porque `:popover-open` é seletor desconhecido em motor antigo, e lá o
// `matches` lança em vez de devolver falso.
function fecharGavetaAoEscolher(e) {
    if (e.defaultPrevented)
        return;
    const gaveta = e.currentTarget;
    const alvo = e.target?.closest?.("a[href], .sidebar-item");
    if (!alvo || !gaveta.contains(alvo))
        return;
    try {
        if (gaveta.matches(":popover-open"))
            gaveta.hidePopover();
    }
    catch { /* motor sem popover: não há gaveta */ }
}
// O TOPO E O PÉ FIXOS (4-C, o item 107 — as quinze laterais aprovadas pelo Victor em 21/10/2026, e o PV-15 de um
// segundo app). `header` e `footer` ficam presos; só o meio (a lista e o que vier em `children`) rola. Sem eles, a
// lateral continua a caixa de sempre — o mesmo HTML. As partes que moram neles (`Sidebar.Brand`, `Sidebar.User`,
// `Sidebar.Nav`, `Sidebar.Show`) sabem se a lateral está recolhida por este contexto, interno: o estado de recolher
// com gancho, para o app, é o 4-B.
const SidebarContext = React.createContext({ collapsed: false });
// DENTRO DE UMA LATERAL (o lote 156): a `Sidebar` liga para os filhos. A de dentro (a que o app põe na `navigation` do shell)
// não entra no estado do provedor — nem o `id`, nem o recolhido. Antes, ela pegava o `aurea-shell-nav` (dois no documento) e
// recolhia junto. (A coluna da direita do `AppShell` caía no mesmo defeito; o shell passa a ela o `id` e o `collapsed`.)
const DentroDeUmaLateral = React.createContext(false);
const SidebarStateContext = React.createContext(null);
/** O estado da lateral: dentro de um `Sidebar.Provider` ou de um `AppShell` com `sidebarCollapsible`. Fora deles, `null`. */
export function useSidebar() { return React.useContext(SidebarStateContext); }
// O ATALHO, como o da referência: Ctrl+B, e Cmd+B no Mac. A DIVERGÊNCIA, com o motivo: na referência ele vale até dentro de um
// campo, e rouba o negrito de quem escreve num editor; aqui ele não age onde se digita.
const ONDE_SE_DIGITA = "input,textarea,select,[contenteditable]:not([contenteditable=false])";
function SidebarProvider({ collapsed, defaultCollapsed = false, onCollapsedChange, collapsible = "icon", shortcut = true, id, children }) {
    const [interno, setInterno] = React.useState(defaultCollapsed);
    const controlado = collapsed !== undefined;
    const valor = controlado ? !!collapsed : interno;
    const gerado = React.useId();
    const aviso = useRef(onCollapsedChange);
    aviso.current = onCollapsedChange;
    const setCollapsed = React.useCallback((v) => { if (!controlado)
        setInterno(v); aviso.current?.(v); }, [controlado]);
    const toggle = React.useCallback(() => setCollapsed(!valor), [setCollapsed, valor]);
    const alternar = useRef(toggle);
    alternar.current = toggle;
    React.useEffect(() => {
        if (!shortcut || typeof window === "undefined")
            return;
        const f = (e) => {
            if (e.defaultPrevented || e.altKey || e.shiftKey || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "b")
                return;
            if (e.target?.closest?.(ONDE_SE_DIGITA))
                return;
            e.preventDefault();
            alternar.current();
        };
        window.addEventListener("keydown", f);
        return () => window.removeEventListener("keydown", f);
    }, [shortcut]);
    const estado = React.useMemo(() => ({ collapsed: valor, setCollapsed, toggle, collapsible, id: id ?? "aurea-sidebar" + gerado.replace(/:/g, "") }), [valor, setCollapsed, toggle, collapsible, id, gerado]);
    return _jsx(SidebarStateContext.Provider, { value: estado, children: children });
}
function SidebarToggle({ variant = "icon", className, onClick, ...props }) {
    const estado = React.useContext(SidebarStateContext);
    const { collapsed } = React.useContext(SidebarContext);
    const s = useAureaStrings();
    if (!estado)
        return null;
    const rotulo = estado.collapsed ? s.sidebarExpand : s.sidebarCollapse;
    const comum = { "aria-expanded": !estado.collapsed, "aria-controls": estado.id, onClick: (e) => { onClick?.(e); if (!e.defaultPrevented)
            estado.toggle(); } };
    if (variant === "item") {
        // A linha é um botão do HTML: o que só o `IconButton` entende (tamanho, aparência, ocupado) não passa para ele.
        const { size: _t, appearance: _a, tone: _o, leadingIcon: _li, trailingIcon: _ti, quiet: _q, render: _r, share: _s, kbd: _k, ...html } = props;
        const linha = _jsxs("button", { type: "button", ...html, ...comum, className: cx("sidebar-item", "sidebar-toggle-item", className), children: [_jsx(Icon, { name: "sidebar-simple" }), _jsx("span", { className: cx("sidebar-label", collapsed && "sr-only"), children: rotulo })] });
        return collapsed ? _jsx(Tooltip, { content: rotulo, side: "right", children: linha }) : linha;
    }
    return _jsx(IconButton, { ...props, ...comum, className: cx("sidebar-collapse-trigger", className), icon: "sidebar-simple", label: rotulo });
}
// A TRILHA DAS SEÇÕES E O PAINEL (4-F e 4-G, 25/10/2026 — as 6 e 7 das quinze). Com `panel`, os itens do primeiro nível são
// SEÇÕES: a trilha mostra o ícone de cada uma, e a lista da seção mora num painel. `docked` (a 6): o painel fica ao lado da
// trilha, e recolher a lateral esconde só o painel. `overlay` (a 7): o painel abre POR CIMA, ao lado do ícone, numa janelinha
// que segura o foco e fecha com o Esc ou com um clique fora (a janelinha da Aurea, o motor dela). A referência faz a 6 com duas
// laterais lado a lado (a trilha que escolhe e a lista da escolhida); a 7 não tem nela — vem da bancada das quinze.
// A seção da página atual leva `aria-current="true"` (a "atual de um conjunto"), e não `page`: ela não é a página.
const contem = (it, id) => !!id && (it.id === id || !!it.items?.some(f => f !== "separator" && contem(f, id)));
function SidebarSectionButton({ sec, ctx, aberta, painelId, onEscolher, recolhida }) {
    return _jsx(Tooltip, { content: sec.label, side: "right", children: _jsxs("button", { type: "button", className: "sidebar-item", "aria-current": contem(sec, ctx.current) ? "true" : undefined, "aria-expanded": !recolhida && aberta, "aria-controls": painelId, onClick: onEscolher, children: [sec.avatar ? _jsx(Avatar, { src: sec.avatar.src, fallback: sec.avatar.fallback, className: "sidebar-avatar" }) : sec.icon && _jsx(Icon, { name: sec.icon, weight: contem(sec, ctx.current) ? "fill" : undefined }), _jsx("span", { className: "sidebar-label sr-only", children: sec.label })] }) });
}
function SidebarSectionFlyout({ sec, ctx }) {
    const portal = usePortalContainer();
    const atual = contem(sec, ctx.current);
    const tituloId = React.useId();
    return _jsxs(BasePopover.Root, { children: [_jsx(Tooltip, { content: sec.label, side: "right", children: _jsxs(BasePopover.Trigger, { render: _jsx("button", { type: "button", className: "sidebar-item", "aria-current": atual ? "true" : undefined }), children: [sec.avatar ? _jsx(Avatar, { src: sec.avatar.src, fallback: sec.avatar.fallback, className: "sidebar-avatar" }) : sec.icon && _jsx(Icon, { name: sec.icon, weight: atual ? "fill" : undefined }), _jsx("span", { className: "sidebar-label sr-only", children: sec.label })] }) }), _jsx(BasePopover.Portal, { container: portal, children: _jsx(BasePopover.Positioner, { className: "positioner", side: "right", align: "start", sideOffset: 8, children: _jsxs(BasePopover.Popup, { className: "popover sidebar-flyout", "aria-labelledby": tituloId, children: [_jsx("p", { id: tituloId, className: "sidebar-panel-title", children: sec.label }), _jsx("nav", { className: "sidebar-nav", "aria-labelledby": tituloId, children: sidebarList(sec.items ?? [], { ...ctx, collapsed: false }) })] }) }) })] });
}
// A LATERAL DOBRA COM MOLA (o lote 136, o 1.0-G): recolher e abrir não pulam — a largura anda da de antes à nova com a mola
// suave. Dentro do `AppShell` quem anda é a coluna da grade (o conteúdo ao lado acompanha); solta, a própria lateral. Durante
// a troca, o que passa da borda da lateral fica escondido (o recorte do lado de dentro), e a sombra continua. A forma
// `offcanvas` sai da tela de uma vez (ela some, não dobra). Na primeira vez, e com menos movimento, nada se move.
function useLateralQueDobra(aside, recolhida, ativo, direita) {
    const antes = useRef(null);
    const ultima = useRef(recolhida);
    if (recolhida !== ultima.current) {
        ultima.current = recolhida;
        const el = aside.current;
        const pai = el?.parentElement?.classList.contains("app-shell") ? el.parentElement : null;
        antes.current = el ? { w: el.getBoundingClientRect().width, grade: pai ? getComputedStyle(pai).gridTemplateColumns : null } : null;
    }
    React.useLayoutEffect(() => {
        const velho = antes.current;
        antes.current = null;
        const el = aside.current;
        if (!velho || !el || !ativo || !velho.w || !podeAnimar(el))
            return;
        const t = molaDoToken(el, "smooth");
        if (!t)
            return;
        const w = el.getBoundingClientRect().width;
        if (!w || Math.abs(w - velho.w) < 0.5)
            return;
        const pai = el.parentElement?.classList.contains("app-shell") ? el.parentElement : null;
        const folga = "calc(var(--space-4) * -1)";
        el.style.clipPath = direita ? `inset(${folga} ${folga} ${folga} 0)` : `inset(${folga} 0 ${folga} ${folga})`;
        const a = pai && velho.grade ? pai.animate([{ gridTemplateColumns: velho.grade }, { gridTemplateColumns: getComputedStyle(pai).gridTemplateColumns }], t)
            : el.animate([{ inlineSize: `${velho.w}px` }, { inlineSize: `${w}px` }], t);
        const fim = () => { el.style.removeProperty("clip-path"); if (!el.getAttribute("style"))
            el.removeAttribute("style"); };
        a.finished.then(fim, fim);
        return () => a.cancel();
    }, [recolhida]);
}
// A LARGURA DA BARRA DO MEIO (09/12/2026, o Victor: "pode, conserte os três"). Com o topo e o pé fixos, quando o meio
// (`.sidebar-body`) rola, a barra tira lugar dele, e a lista acabava antes da caixa da pessoa. A lateral mede o que a barra
// ocupa (a largura do meio menos a de dentro) e escreve em `--sidebar-scrollbar`; o CSS recua o topo e o pé o mesmo tanto.
// Sem rolar (ou recolhida, onde a barra não ocupa lugar), a medida é 0 e a propriedade sai.
function useBarraDoMeio(aside, ligado) {
    React.useEffect(() => {
        const el = aside.current;
        if (!ligado || !el || typeof ResizeObserver === "undefined")
            return;
        const meio = el.querySelector(":scope > .sidebar-body");
        if (!meio)
            return;
        const medir = () => {
            const w = meio.offsetWidth - meio.clientWidth;
            if (w > 0)
                el.style.setProperty("--sidebar-scrollbar", `${w}px`);
            else
                el.style.removeProperty("--sidebar-scrollbar");
        };
        const ro = new ResizeObserver(medir);
        ro.observe(meio);
        medir();
        return () => { ro.disconnect(); el.style.removeProperty("--sidebar-scrollbar"); };
    }, [ligado]);
}
/** A ordem dos itens da lateral, numa linha (os ids, os de dentro também): muda quando o app reordena, tira ou põe um item. */
const ordemDosItens = (items) => (items ?? []).map(e => e === "separator" ? "|" : `${e.id}(${ordemDosItens(e.items)})`).join(",");
export function Sidebar({ items, current, collapsed, collapsible, indicator = "brand", panel, contrast = false, variant = "floating", placement = "left", scrollbar = "hover", label, header, footer, children, className, onClick, id, ...props }) {
    const s = useAureaStrings();
    const baseId = React.useId();
    // Dentro de um provedor, a lateral segue o estado dele; a prop escrita ganha (quem escreveu as duas quis a prop). A de dentro de
    // outra lateral fica fora dele (o lote 156). A da direita segue o provedor como qualquer outra — uma lateral só, à direita, é a
    // principal do app; a coluna da direita do `AppShell` é que diz `collapsed={false}` e o `id` dela.
    const doProvedor = React.useContext(SidebarStateContext);
    const aninhada = React.useContext(DentroDeUmaLateral);
    const estado = aninhada ? null : doProvedor;
    const recolhida = collapsed ?? estado?.collapsed ?? false;
    const forma = collapsible ?? estado?.collapsible ?? "icon";
    const meu = useRef(null);
    useLateralQueDobra(meu, recolhida, forma !== "offcanvas", placement === "right");
    // O `ref` do app continua chegando (em React 19 ele é prop comum, e o `...props` o traria por cima do nosso): os dois são
    // atendidos aqui, como no `TableOfContents`.
    const refDele = props.ref;
    const juntarRef = (n) => { meu.current = n; if (typeof refDele === "function")
        refDele(n);
    else if (refDele)
        refDele.current = n; };
    const lista = items && items.length > 0 && _jsx("nav", { className: "sidebar-nav", "aria-label": label ?? s.sidebarLabel, children: sidebarList(items, { current, collapsed: recolhida }) });
    const partes = header != null || footer != null;
    const contexto = React.useMemo(() => ({ collapsed: recolhida, current }), [recolhida, current]);
    const secoes = panel ? (items ?? []).filter((it) => it !== "separator") : [];
    const [escolhida, setEscolhida] = React.useState(() => secoes.find(x => contem(x, current))?.id ?? secoes[0]?.id);
    const naTrilha = React.useMemo(() => ({ collapsed: true, current }), [current]);
    // O TÍTULO SOBE PARA O NOME DA SEÇÃO (o lote 149): no painel ao lado da trilha, trocar de seção faz o título novo subir do
    // borrão, com a mola suave, em vez de trocar parado.
    const tituloDoPainel = useRef(null);
    useSobeQuandoMuda(tituloDoPainel, panel ? (secoes.find(x => x.id === escolhida) ?? secoes[0])?.id : undefined);
    // OS ITENS REORDENAM COM MOVIMENTO (o lote 149: os favoritos que o app reordena, o item que entra): quando a lista muda, cada
    // item que ficou anda do lugar de antes ao novo com a mola firme, e o que chega aparece no lugar.
    useLinhasQueDeslizam(meu, ordemDosItens(items), ".sidebar-list > li");
    useBarraDoMeio(meu, partes && !panel);
    if (panel) {
        const secao = secoes.find(x => x.id === escolhida) ?? secoes[0];
        const painelId = baseId.replace(/:/g, "") + "-painel";
        const ctxTrilha = { current, collapsed: true };
        const trilha = _jsx("nav", { className: "sidebar-nav", "aria-label": label ?? s.sidebarLabel, children: _jsx("ul", { className: "sidebar-list", children: secoes.map(sec => _jsx("li", { children: panel === "overlay"
                        ? _jsx(SidebarSectionFlyout, { sec: sec, ctx: ctxTrilha })
                        : _jsx(SidebarSectionButton, { sec: sec, ctx: ctxTrilha, aberta: sec.id === secao?.id, painelId: painelId, recolhida: recolhida, onEscolher: () => { setEscolhida(sec.id); if (recolhida)
                                estado?.setCollapsed(false); } }) }, sec.id)) }) });
        return _jsxs("aside", { id: id ?? estado?.id, className: cx("sidebar", variant !== "floating" && `sidebar-${variant}`, `sidebar-panel-${panel}`, contrast && "sidebar-contrast", recolhida && "sidebar-collapsed", indicator !== "brand" && `sidebar-indicator-${indicator}`, placement === "right" && "sidebar-right", scrollbar === "visible" && "sidebar-scrollbar-visible", className), "data-placement": placement, ...(contrast ? { "data-theme": "dark" } : null), onClick: e => { onClick?.(e); fecharGavetaAoEscolher(e); }, ...props, ref: juntarRef, children: [_jsx("div", { className: "sidebar-rail-box", children: _jsx(DentroDeUmaLateral.Provider, { value: true, children: _jsxs(SidebarContext.Provider, { value: naTrilha, children: [header != null && _jsx("div", { className: "sidebar-header", children: header }), _jsxs("div", { className: "sidebar-body", children: [trilha, children] }), footer != null && _jsx("div", { className: "sidebar-footer", children: footer })] }) }) }), panel === "docked" && secao && _jsxs("div", { className: "sidebar-panel", id: painelId, hidden: recolhida, children: [_jsx("p", { ref: tituloDoPainel, className: "sidebar-panel-title", id: painelId + "-titulo", children: secao.label }), _jsx("nav", { className: "sidebar-nav", "aria-labelledby": painelId + "-titulo", children: sidebarList(secao.items ?? [], { current, collapsed: false }) })] })] });
    }
    return _jsx("aside", { id: id ?? estado?.id, className: cx("sidebar", variant !== "floating" && `sidebar-${variant}`, contrast && "sidebar-contrast", recolhida && "sidebar-collapsed", forma !== "icon" && `sidebar-collapse-${forma}`, indicator !== "brand" && `sidebar-indicator-${indicator}`, placement === "right" && "sidebar-right", scrollbar === "visible" && "sidebar-scrollbar-visible", partes && "sidebar-with-parts", className), "data-placement": placement, ...(contrast ? { "data-theme": "dark" } : null), onClick: e => { onClick?.(e); fecharGavetaAoEscolher(e); }, ...props, ref: juntarRef, children: _jsx(DentroDeUmaLateral.Provider, { value: true, children: _jsx(SidebarContext.Provider, { value: contexto, children: partes
                    ? _jsxs(_Fragment, { children: [header != null && _jsx("div", { className: "sidebar-header", children: header }), _jsxs("div", { className: "sidebar-body", children: [lista, children] }), footer != null && _jsx("div", { className: "sidebar-footer", children: footer })] })
                    : _jsxs(_Fragment, { children: [lista, children] }) }) }) });
}
// As partes moram LOGO DEPOIS da lateral (as funções sobem no módulo): assim a leitura do check 46 alcança, a partir da
// `Sidebar`, os ícones fixos delas — o `sidebar-simple` do `Sidebar.Toggle` ficava sem ficha que o alcançasse.
Sidebar.Brand = SidebarBrand;
Sidebar.User = SidebarUser;
Sidebar.Nav = SidebarNav;
Sidebar.Show = SidebarShow;
Sidebar.Provider = SidebarProvider;
Sidebar.Toggle = SidebarToggle;
/** A marca do app no topo da lateral: o `logo` (a letra, o desenho, a imagem), o nome e o subtítulo. `variant="tile"` (o
 *  padrão, a 11 das quinze) põe o logo num quadrinho na cor primária; `plain` (da 8 à 10) é o desenho solto e o nome
 *  grande. Recolhida, fica só o logo. */
// `action` (o bloco 2, 0.44.0): o botão de recolher ao lado da marca, dentro da lateral (as 13, 14 e 15 das quinze) — o mesmo
// lugar que a `Sidebar.User` dá ao "sair". Recolhida, ele desce para baixo do logo.
function SidebarBrand({ logo, name, description, variant = "tile", action, className, ...props }) {
    const { collapsed } = React.useContext(SidebarContext);
    return _jsxs("div", { className: cx("sidebar-brand", variant === "plain" && "sidebar-brand-plain", action != null && "sidebar-brand-with-action", className), ...props, children: [_jsx("span", { className: "sidebar-brand-logo", "aria-hidden": "true", children: logo }), _jsxs("span", { className: cx("sidebar-brand-text", collapsed && "sr-only"), children: [_jsx("strong", { className: "sidebar-brand-name", children: name }), description != null && _jsx("span", { className: "sidebar-brand-description", children: description })] }), action] });
}
/** A pessoa no pé da lateral, numa caixinha: a foto (`avatar`), o nome, o papel e a ação (o sair). Recolhida, a foto e a ação, empilhadas. */
function SidebarUser({ avatar, name, description, action, className, ...props }) {
    const { collapsed } = React.useContext(SidebarContext);
    return _jsxs("div", { className: cx("sidebar-user", className), ...props, children: [avatar, _jsxs("span", { className: cx("sidebar-user-text", collapsed && "sr-only"), children: [_jsx("strong", { className: "sidebar-user-name", children: name }), description != null && _jsx("span", { className: "sidebar-user-description", children: description })] }), action] });
}
/** Uma segunda lista com a pele da lateral (a do pé: Suporte, Ajustes). `label` é obrigatório: duas listas com o mesmo nome confundem o leitor de tela. */
function SidebarNav({ items, current, label, className, ...props }) {
    const ctx = React.useContext(SidebarContext);
    return _jsx("nav", { className: cx("sidebar-nav", className), "aria-label": label, ...props, children: sidebarList(items, { current: current ?? ctx.current, collapsed: ctx.collapsed }) });
}
/** O que só aparece com a lateral aberta (`when="expanded"`: a busca, o cartão de destaque) ou só recolhida (`when="collapsed"`: o botão da lupa). */
function SidebarShow({ when, children }) {
    const { collapsed } = React.useContext(SidebarContext);
    return (when === "collapsed") === collapsed ? _jsx(_Fragment, { children: children }) : null;
}
const LEGADO = {
    flat: ["edge", "none"], surface: ["floating", "circle"], pill: ["floating", "pill"], dock: ["floating", "circle"]
};
export function BottomNav({ items, current, variant = "floating", indicator = "none", width = "full", label, currentStyle, className, ...props }) {
    const s = useAureaStrings();
    const [layout, marca0] = variant in LEGADO ? LEGADO[variant] : [variant, indicator];
    // O indicador explícito ganha do que o nome legado implica: quem escreveu os dois quis os dois.
    const ind = indicator !== "none" ? indicator : marca0;
    return _jsx("nav", { className: cx("bottom-nav", layout === "edge" && "bottom-nav-edge", layout !== "edge" && width === "content" && "bottom-nav-content", `bottom-nav-ind-${ind}`, className), "data-current-style": currentStyle, "aria-label": label ?? s.bottomNavLabel, ...props, children: items.filter((it) => it !== "separator").map(it => {
            const ativo = it.id === current;
            // O CONTADOR PENDURA NO ÍCONE, e é por isso que existe esta caixa. Pendurado no ITEM (a
            // primeira versão), `50%` cai no meio do RÓTULO quando o item é linha — o Victor viu o número
            // cobrir o nome inteiro em 17/08/2026. A pesquisa (uma das referências de desenho e os guias de
            // barra de abas do iOS) diz a mesma coisa: canto superior do ÍCONE, encostando na borda dele, nunca sobre o
            // texto. A caixa é o que dá ao contador um canto para se ancorar — e nos quatro indicadores
            // redondos é ela que VIRA o círculo, com o rótulo embaixo, fora dele.
            // `size="lg"` porque a proporção contra o contador foi medida: 24 para 16, razão 0,67.
            // O item escolhido desenha o ícone CHEIO (ADR-0053).
            const marca = _jsxs("span", { className: "bottom-nav-mark", children: [it.icon && _jsx(Icon, { name: it.icon, size: "lg", weight: ativo ? "fill" : undefined }), it.badge != null && _jsx("span", { className: "bottom-nav-badge", children: it.badge })] });
            // O DISCO DO `circle-bold` é uma caixa DENTRO do item, em todos os itens (03/10/2026): quando o
            // disco ERA o item escolhido, ele media 56 e os outros o conteúdo, e trocar de aba mudava a
            // largura da barra. Agora o item mede o mesmo escolhido ou não; só a pintura muda.
            // No `expand` o nome dos não escolhidos sai da TELA e fica para o leitor de tela: a `.sr-only`.
            const corpo = _jsxs(_Fragment, { children: [marca, _jsx("span", { className: cx("bottom-nav-label", ind === "expand" && !ativo && "sr-only"), children: it.label })] });
            const miolo = ind === "circle-bold" ? _jsx("span", { className: "bottom-nav-disc", children: corpo }) : corpo;
            // O ITEM INDISPONÍVEL (o AUD-1, grupo 2 — 27/11/2026, o Victor: *"Aprovo as quatro"*): o tipo sempre aceitou `disabled` e
            // a barra o ignorava — o item ficava igual aos outros e navegava. Agora ele é a linha indisponível da `NavList` e da
            // `Sidebar`: `<button aria-disabled>` (link desabilitado não existe em HTML), sem o toque, e continua no Tab, para quem usa
            // teclado saber que ele existe. Apagado e com o cursor de proibido pelo CSS (`.bottom-nav-item[aria-disabled]`).
            return it.disabled
                ? _jsx("button", { type: "button", className: "bottom-nav-item", "aria-current": ativo ? "page" : undefined, "aria-disabled": "true", children: miolo }, it.id)
                : it.render
                    ? _jsx(React.Fragment, { children: fundirRender(it.render, { className: "bottom-nav-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo }, "a") }, it.id)
                    : it.href
                        ? _jsx("a", { href: it.href, className: "bottom-nav-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo }, it.id)
                        : _jsx("button", { type: "button", className: "bottom-nav-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo }, it.id);
        }) });
}
// `size="lg"` (o site B — o menu do celular, aprovado pela bancada em 01/11/2026, o item 10): a linha de 56 em cápsula (o
// ícone de 40 + 8 em cima e embaixo), o ícone num círculo de 40 tingido (`tone`), a letra 18 seminegrito. `current` marca a
// linha atual (o fundo `--fill-2`), e `currentLabel` é o selo que ela leva no lugar da seta ("You are here"). Sem `lg`, a
// lista de sempre; `current` vale nos dois tamanhos.
// `chevron` (o lote 130, 01/12/2026 — a paridade com o nativo): o desenho de "isto abre", no fim da linha com destino — um nome
// do sprite, o desenho do app, ou `false` para não ter seta. Sem ele, a seta de sempre, que vira na escrita da direita para a
// esquerda; o desenho que o app passa fica como veio, como no nativo.
export function NavList({ items, size = "md", currentLabel, chevron, className, ...props }) {
    const grande = size === "lg";
    const rtl = useDirection() === "rtl";
    return _jsx("ul", { className: cx("nav-list", grande && "nav-list-lg", className), ...props, children: items.map(it => {
            const icone = it.icon && (grande ? _jsx("span", { className: "nav-list-tile", "data-tone": it.tone, children: _jsx(Icon, { name: it.icon }) }) : _jsx(Icon, { name: it.icon }));
            const miolo = _jsxs(_Fragment, { children: [it.avatar ? _jsx(Avatar, { src: it.avatar.src, fallback: it.avatar.fallback }) : icone, _jsxs("span", { className: "nav-list-text", children: [_jsx("span", { className: "nav-list-label", children: it.label }), it.description != null && _jsx("span", { className: "nav-list-description", children: it.description })] }), it.indicators && it.indicators.length > 0 && _jsx("span", { className: "nav-list-indicators", children: it.indicators.map(x => _jsxs("span", { children: [_jsx(Icon, { name: x.icon, size: "sm" }), _jsx("span", { className: "sr-only", children: x.label })] }, x.label)) }), it.value != null && _jsx("span", { className: "nav-list-value", children: it.value }), it.current && currentLabel != null ? _jsx(Badge, { variant: "primary", emphasis: "solid", className: "nav-list-here", children: currentLabel })
                        : (it.href || it.render) && chevron !== false && _jsx(Icon, { name: chevron ?? (rtl ? "caret-left" : "caret-right"), size: "sm", className: "nav-list-chevron" })] });
            const atual = it.current ? "page" : undefined;
            return _jsx("li", { children: it.render && !it.disabled
                    ? fundirRender(it.render, { className: "nav-list-row", onClick: juntarToque(it.onPress, it.onClick), "aria-current": atual, children: miolo }, "a")
                    : it.href && !it.disabled
                        ? _jsx("a", { href: it.href, className: "nav-list-row", "aria-current": atual, onClick: juntarToque(it.onPress, it.onClick), children: miolo })
                        : _jsx("button", { type: "button", className: "nav-list-row", "aria-current": atual, "aria-disabled": it.disabled || undefined, onClick: it.disabled ? undefined : juntarToque(it.onPress, it.onClick), children: miolo }) }, it.id);
        }) });
}
// A BUSCA NAS PALAVRAS (item 53). Onde a consulta acha o item: 0 no nome, 1 na descrição, 2 nas palavras a mais, -1 em
// lugar nenhum. O item sem `keywords` só se procura pelo nome, como sempre.
function ondeAcha(item, consulta, contem) {
    if (contem(item.label, consulta))
        return 0;
    if (!item.keywords)
        return -1;
    if (item.description && contem(item.description, consulta))
        return 1;
    return item.keywords.some(k => contem(k, consulta)) ? 2 : -1;
}
// Os itens que a consulta acha, o do nome primeiro, depois o da descrição, depois o das palavras; empate fica como estava.
// Com grupos, a mesma ordem vale dentro de cada um e entre eles (o grupo do melhor achado sobe).
function buscaAmpliada(itens, consulta, contem) {
    const ordena = (lista) => lista.map(item => ({ item, onde: ondeAcha(item, consulta, contem) }))
        .filter(x => x.onde >= 0).sort((a, b) => a.onde - b.onde);
    if (!(itens[0] && "items" in itens[0]))
        return ordena(itens).map(x => x.item);
    return itens.map(g => ({ value: g.value, achados: ordena(g.items) })).filter(g => g.achados.length > 0)
        .sort((a, b) => a.achados[0].onde - b.achados[0].onde).map(g => ({ value: g.value, items: g.achados.map(x => x.item) }));
}
// A RAIZ DO MOTOR, COM A CONSULTA DELA. A consulta mora aqui, e não na paleta, porque esta peça nasce e morre junto com o
// campo: reabrindo a janela no meio da saída, o texto que ficou no campo e a lista continuam de acordo. Sem `keywords` em
// item nenhum, `filteredItems` não vai e o motor filtra pelo nome, como sempre.
function RaizDaBusca({ itens, onConsulta, onItemHighlighted, children }) {
    const [consulta, setConsulta] = React.useState("");
    const { contains } = BaseAutocomplete.useFilter();
    const temPalavras = (i) => i.keywords !== undefined;
    const amplia = itens.some(x => "items" in x ? x.items.some(temPalavras) : temPalavras(x));
    const achados = React.useMemo(() => amplia ? buscaAmpliada(itens, consulta.trim(), contains) : undefined, [amplia, itens, consulta, contains]);
    // O `as` é sobre TIPO: o motor aceita os grupos em execução (é o exemplo de paleta dele), mas o genérico do `Root` fica
    // preso em `CommandItem` pelo `itemToStringValue`. O teste de grupo (`lote-q-navegacao.test.tsx`) prova que filtra
    // DENTRO dos grupos.
    return _jsx(BaseAutocomplete.Root, { items: itens, filteredItems: achados, itemToStringValue: (i) => i.label, mode: "list", open: true, inline: true, autoHighlight: "always", keepHighlight: true, onItemHighlighted: onItemHighlighted, onValueChange: v => { setConsulta(v); onConsulta(v); }, children: children });
}
// O destaque que anda (o lote 149) liga quando a lista EXISTE — ela só nasce com a janela aberta, depois da paleta. Por isso
// ele mora numa peça que nasce junto com ela (não desenha nada).
function DestaqueDaBusca({ lista }) { useDestaqueQueDesliza(lista); return null; }
// `size="lg"` (o site B — a busca nova, aprovada pela bancada em 01/11/2026, o item 2 e o D-2): a janela da largura `lg`
// (1024), o campo de 52 (era 64 na 0.54.0; o Victor, 03/11/2026, como a referência) com a lupa e o "Esc" dentro, o encaixe `filters` embaixo dele, o título do grupo em mono maiúsculo
// com a contagem, o item de 50 com o ícone num círculo de 40 tingido (`tone`), o título e a descrição cortada, o "↵" na
// linha ativa, a prévia (`preview`) do item ativo ao lado da lista — some abaixo de 1240 — e o encaixe `footer` no pé,
// ao lado das teclas. Sem `size="lg"`, a paleta de sempre; os encaixes só valem no `lg`.
export function CommandPalette({ open, onClose, items, placeholder, label, shortcuts = true, size = "md", filters, preview, footer }) {
    const grande = size === "lg";
    const [ativo, setAtivo] = React.useState(undefined);
    // A LISTA ACOMPANHA O FILTRO (o lote 136, o 1.0-G): a cada letra, a altura da lista vai da de antes à nova com a mola suave,
    // em vez de pular. Quem diz que o filtro mudou é o próprio motor (`onValueChange`); o texto continua com ele.
    const [consulta, setConsulta] = React.useState("");
    const caixaDaLista = useRef(null);
    useAlturaComMola(caixaDaLista, consulta);
    // AS LINHAS DESLIZAM E O DESTAQUE ANDA (o lote 149): a cada letra, as linhas que ficam andam ao lugar novo (o passo curto;
    // o longo vai de uma vez), e o fundo da linha ativa anda de linha em linha com a mola firme — pelo mouse e pelas setas (o
    // destaque do menu, o mesmo do `DropdownMenu`).
    useLinhasQueDeslizam(caixaDaLista, consulta, ".command-item", { longe: true });
    // ao abrir de novo, o campo volta vazio: o filtro também (senão a primeira letra igual à de antes não mexeria a lista)
    React.useEffect(() => { if (open)
        setConsulta(""); }, [open]);
    const s = useAureaStrings();
    const idAtalhos = React.useId();
    // GRUPOS (0.32.0, DOC-06). Em 13/08/2026 a Aurea ficou SEM grupo, e a medição decidiu: dar a cada
    // `Group` a sua fatia de itens passava POR CIMA do filtro do motor (digitar "the" devolvia os três).
    // O caminho certo é o da documentação do motor (1.6.0, a paleta de exemplo dele): `items` agrupados
    // (`{value, items}`), e a lista recebe os grupos JÁ FILTRADOS. Sem `group` em nenhum item, a lista é
    // a de sempre.
    const grupos = React.useMemo(() => {
        if (!items.some(i => i.group))
            return null;
        const mapa = new Map();
        for (const i of items) {
            const g = i.group ?? "";
            if (!mapa.has(g))
                mapa.set(g, []);
            mapa.get(g).push(i);
        }
        return [...mapa].map(([value, itens]) => ({ value, items: itens }));
    }, [items]);
    const portal = usePortalContainer();
    const campo = useRef(null);
    const executa = (item) => { onClose(); item.run(); };
    // O DESATIVADO NÃO REAGE AO MOUSE (o lote 117 — a decisão do Victor de 27/11/2026 diz "não reage ao mouse"): o motor acende
    // o item que o mouse cruza (o `onMouseMove` da navegação da lista), também o desativado, e o fundo do acendido aparecia.
    // Aqui o item desativado impede esse passo do motor (`preventBaseUIHandler`, o caminho que o próprio motor oferece). O
    // teclado continua chegando nele, com o fundo — é por onde quem usa o teclado vê onde está —, e nem o Enter nem o
    // clique o executam.
    const semRealceDoMouse = (e) => e.preventBaseUIHandler?.();
    const linha = (item) => grande
        ? _jsxs(BaseAutocomplete.Item, { value: item, className: "menu-item command-item", disabled: item.disabled, onClick: item.disabled ? undefined : () => executa(item), onMouseMove: item.disabled ? semRealceDoMouse : undefined, children: [_jsx("span", { className: "command-item-tile", "data-tone": item.tone, children: item.icon && _jsx(Icon, { name: item.icon }) }), _jsxs("span", { className: "command-item-text", children: [_jsx("span", { className: "command-item-label", children: item.label }), item.description && _jsx("span", { className: "command-item-description", children: item.description })] }), item.kbd ? _jsx(Kbd, { children: item.kbd }) : _jsx(Kbd, { className: "command-item-enter", "aria-hidden": "true", children: "\u21B5" })] }, item.id)
        : _jsxs(BaseAutocomplete.Item, { value: item, className: "menu-item command-item", disabled: item.disabled, onClick: item.disabled ? undefined : () => executa(item), onMouseMove: item.disabled ? semRealceDoMouse : undefined, children: [item.icon && _jsx(Icon, { name: item.icon }), _jsx("span", { className: "command-item-label", children: item.label }), item.kbd && _jsx(Kbd, { children: item.kbd })] }, item.id);
    // A JANELA É A DO MOTOR (14/10/2026), como na paleta de exemplo dele (1.6.0): `Dialog` por fora,
    // `Autocomplete` `inline` por dentro. Até aqui a moldura era uma `div` feita à mão, e o Victor achou no site
    // publicado: o clique no fundo não fechava, e depois dele o foco ia para a página — o Esc, que era escutado
    // dentro da caixa, não chegava mais. A janela do motor fecha pelos dois caminhos, prende o Tab, trava a
    // rolagem de trás e devolve o foco a quem abriu. O `open` continua do consumidor: o motor só AVISA
    // (`onOpenChange`), e quem fecha é o `onClose` — mesma regra do Dialog e do Drawer daqui. Os nomes de classe
    // ficaram: a moldura (`Viewport`) é a `.command-overlay`, a caixa (`Popup`) é a `.command-palette`.
    return _jsx(BaseDialog.Root, { open: open, onOpenChange: o => { if (!o)
            onClose(); }, children: _jsx(BaseDialog.Portal, { container: portal, children: _jsx(BaseDialog.Viewport, { className: "command-overlay", children: _jsxs(BaseDialog.Popup, { className: cx("command-palette", grande && "command-palette-lg"), "aria-label": label ?? s.commandLabel, initialFocus: campo, children: [_jsxs(RaizDaBusca, { itens: grupos ?? items, onConsulta: setConsulta, onItemHighlighted: grande && preview ? v => { if (v)
                                setAtivo(v); } : undefined, children: [grande
                                    ? _jsxs("div", { className: "command-field", children: [_jsx(Icon, { name: "magnifying-glass" }), _jsx(BaseAutocomplete.Input, { ref: campo, className: "command-input", "aria-label": placeholder ?? s.commandPlaceholder, placeholder: placeholder ?? s.commandPlaceholder, "aria-expanded": true, "aria-describedby": shortcuts ? idAtalhos : undefined }), _jsx(Kbd, { children: "Esc" })] })
                                    : _jsx(BaseAutocomplete.Input, { ref: campo, className: "input", "aria-label": placeholder ?? s.commandPlaceholder, placeholder: placeholder ?? s.commandPlaceholder, "aria-expanded": true, "aria-describedby": shortcuts ? idAtalhos : undefined }), grande && filters != null && _jsx("div", { className: "command-filters", children: filters }), _jsxs("div", { className: grande && preview ? "command-body" : "command-body-plain", children: [_jsxs("div", { ref: caixaDaLista, className: "menu command-list", children: [_jsx(BaseAutocomplete.Empty, { className: "combobox-empty", children: s.comboboxEmpty }), _jsx(BaseAutocomplete.List, { children: grupos
                                                        ? (g) => _jsxs(BaseAutocomplete.Group, { items: g.items, className: "command-group", children: [g.value && _jsxs(BaseAutocomplete.GroupLabel, { className: "command-group-label", children: [g.value, grande && _jsx("span", { className: "command-group-count", children: g.items.length })] }), _jsx(BaseAutocomplete.Collection, { children: linha })] }, g.value)
                                                        : _jsx(BaseAutocomplete.Collection, { children: linha }) })] }), _jsx(DestaqueDaBusca, { lista: caixaDaLista }), grande && preview && ativo && _jsx("div", { className: "command-preview", children: preview(ativo) })] })] }), (shortcuts || (grande && footer != null)) && _jsxs("div", { className: grande ? "command-foot" : "command-foot-plain", children: [shortcuts && _jsxs("p", { className: "command-shortcuts", id: idAtalhos, children: [_jsxs("span", { children: [_jsx(Kbd, { children: "\u2191" }), _jsx(Kbd, { children: "\u2193" }), " ", s.commandHintMove] }), _jsxs("span", { children: [_jsx(Kbd, { children: "Enter" }), " ", s.commandHintSelect] }), _jsxs("span", { children: [_jsx(Kbd, { children: "Esc" }), " ", s.commandHintClose] })] }), grande && footer] })] }) }) }) });
}
// A CASCA (15/10/2026, o Victor: "C sim"): a mesma janela do motor da `CommandPalette` acima. Até aqui era uma `div`
// feita à mão — o mesmo defeito que a busca do site teve: o clique fora e o Esc não fechavam, e o Tab saía da caixa.
// Agora o motor avisa pelos dois caminhos (`onClose`, novo), prende o Tab e devolve o foco a quem abriu. Sem `onClose`,
// a janela fica aberta até o `open` do consumidor mudar — como antes. O campo recebe o foco pelo `initialFocus`.
export function CommandPaletteShell({ open, query, onQueryChange, onClose, label, children }) {
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const campo = useRef(null);
    // A ALTURA ACOMPANHA (o lote 149): o que o app põe embaixo do campo muda com a busca, e a janela vai da altura de antes à
    // nova com a mola suave, como a lista da `CommandPalette`. Quem anda é a própria janela: nenhuma caixa nova em volta.
    const janela = useRef(null);
    useAlturaComMola(janela, query);
    return _jsx(BaseDialog.Root, { open: open, onOpenChange: o => { if (!o)
            onClose?.(); }, children: _jsx(BaseDialog.Portal, { container: portal, children: _jsx(BaseDialog.Viewport, { className: "command-overlay", children: _jsxs(BaseDialog.Popup, { ref: janela, className: "command-palette", "aria-label": label ?? s.commandLabel, initialFocus: campo, children: [_jsx(SearchField, { ref: campo, "aria-label": s.commandPlaceholder, value: query, onChange: e => onQueryChange(e.target.value), placeholder: s.commandPlaceholder }), children] }) }) }) });
}
