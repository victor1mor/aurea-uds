"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// OS GRÁFICOS E AS TABELAS COM VIDA — o lote 151 (a leva 147 a 152, o resto dos efeitos; ADR-0096). A `TreeView`, a
// `DataGrid`, a `Table`, o `KPI`, a `Timeline` e o `Carousel` já existiam; aqui mora só a parte que se mexe. Em repouso o
// HTML é o de antes (o que se acrescenta durante o movimento sai no fim); com menos movimento, ou sem a folha da Aurea,
// nada se move (`podeAnimar`).
//
// Um arquivo só deste lote, e não o fim do `vida-dados-client.tsx`, porque outros lotes acrescentam nos outros ao mesmo tempo.
import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { jaMexeu, molaDoToken, NumeroQueRola, podeAnimar, tempoDaFolha } from "./vida-client.js";
/** A caixa de um elemento no espaço de `dentro` (o que conta para um filho com `position:absolute`, com a rolagem). */
function caixaEm(dentro, el) {
    const r = el instanceof Element ? el.getBoundingClientRect() : el, d = dentro.getBoundingClientRect();
    return { x: r.left - d.left - dentro.clientLeft + dentro.scrollLeft, y: r.top - d.top - dentro.clientTop + dentro.scrollTop, w: r.width, h: r.height };
}
/** A caixa que cobre várias. */
function uniao(cs) {
    if (!cs.length)
        return null;
    const x = Math.min(...cs.map(c => c.x)), y = Math.min(...cs.map(c => c.y));
    return { x, y, w: Math.max(...cs.map(c => c.x + c.w)) - x, h: Math.max(...cs.map(c => c.y + c.h)) - y };
}
/**
 * O DESTAQUE QUE VIAJA. Um fundo só (`.destaque-viaja`, a cor do destaque translúcida, por cima) sai da caixa de antes e
 * vai até a nova — o lugar e o tamanho — com a mola firme; os que chegam escondem o próprio fundo durante a viagem
 * (`data-destaque-chegando`). No fim, o fundo que viajou sai e cada um volta a pintar o seu: o HTML parado é o de antes.
 * Devolve a função que para (e limpa).
 */
export function viajarDestaque(dentro, de, para, chegando, tipo, raio) {
    const mola = molaDoToken(dentro, "firm");
    if (!mola)
        return () => { };
    const estatico = getComputedStyle(dentro).position === "static";
    if (estatico)
        dentro.style.position = "relative";
    const fundo = document.createElement("span");
    fundo.className = "destaque-viaja";
    fundo.setAttribute("aria-hidden", "true");
    fundo.setAttribute("data-tipo", tipo);
    if (raio)
        fundo.style.borderRadius = raio;
    dentro.append(fundo);
    for (const c of chegando)
        c.setAttribute("data-destaque-chegando", "");
    const quadro = (c) => ({ transform: `translate(${c.x}px,${c.y}px)`, width: `${c.w}px`, height: `${c.h}px` });
    const a = fundo.animate([quadro(de), quadro(para)], { ...mola, fill: "both" });
    let feito = false;
    const limpar = () => { if (feito)
        return; feito = true; a.cancel(); fundo.remove(); for (const c of chegando)
        c.removeAttribute("data-destaque-chegando"); if (estatico)
        dentro.style.position = ""; };
    a.finished.then(limpar, limpar);
    return limpar;
}
/**
 * O ESCOLHIDO QUE VIAJA (a `TreeView`). Quando a escolha muda depois de a pessoa mexer, o fundo do escolhido sai da linha
 * de antes e desliza até a nova. Se a de antes não está à vista (a pasta fechou), a nova só aparece, como sempre.
 */
export function useEscolhidoQueViaja(ref, chave, achar) {
    const antes = useRef(chave);
    const parar = useRef(null);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = chave;
        const raiz = ref.current;
        if (de === chave || !de || !chave || !raiz || !jaMexeu() || !podeAnimar(raiz))
            return;
        const velho = achar(raiz, de), novo = achar(raiz, chave);
        if (!velho || !novo || velho.offsetParent === null || novo.offsetParent === null)
            return;
        parar.current?.();
        parar.current = viajarDestaque(raiz, caixaEm(raiz, velho), caixaEm(raiz, novo), [novo], "tree", getComputedStyle(novo).borderRadius);
    }, [chave]);
    useLayoutEffect(() => () => parar.current?.(), []);
}
/** As faixas de linhas escolhidas seguidas (`tr[data-selected]` vizinhas), de cima para baixo. */
function faixas(corpo) {
    const grupos = [];
    let atual = null;
    for (const tr of corpo.querySelectorAll(":scope > tr")) {
        if (tr.offsetParent === null)
            continue;
        if (tr.hasAttribute("data-selected")) {
            if (!atual)
                grupos.push(atual = []);
            atual.push(tr);
        }
        else
            atual = null;
    }
    return grupos;
}
/**
 * A SELEÇÃO QUE SALTA (a `DataGrid`). Quando a escolha muda depois de a pessoa mexer, cada faixa de linhas escolhidas
 * nova parte da faixa de antes mais perto (a que cresce, a que pula para outra linha) e chega com a mola firme. A primeira
 * escolha (nada antes) e a última que sai acontecem na hora, como sempre.
 */
export function useSelecaoQueSalta(ref, assinatura) {
    const antes = useRef(null);
    const assinaturaDeAntes = useRef(assinatura);
    const paradas = useRef([]);
    useLayoutEffect(() => {
        const tabela = ref.current;
        const caixa = tabela?.parentElement;
        const corpo = tabela?.tBodies[0];
        if (!tabela || !caixa || !corpo) {
            antes.current = null;
            return;
        }
        const grupos = faixas(corpo);
        const agora = grupos.map(g => uniao(g.map(tr => caixaEm(caixa, tr))));
        const de = antes.current;
        antes.current = agora;
        const mudou = assinaturaDeAntes.current !== assinatura;
        assinaturaDeAntes.current = assinatura;
        if (!mudou || !de || !de.length || !agora.length || !jaMexeu() || !podeAnimar(caixa))
            return;
        for (const p of paradas.current)
            p();
        paradas.current = [];
        const raio = getComputedStyle(corpo.querySelector("td") ?? tabela).borderRadius;
        agora.forEach((nova, i) => {
            if (de.some(v => Math.abs(v.y - nova.y) < 1 && Math.abs(v.h - nova.h) < 1))
                return;
            const perto = de.reduce((a, b) => Math.abs(b.y + b.h / 2 - (nova.y + nova.h / 2)) < Math.abs(a.y + a.h / 2 - (nova.y + nova.h / 2)) ? b : a);
            paradas.current.push(viajarDestaque(caixa, perto, nova, grupos[i], "grid", raio));
        });
    }, [assinatura]);
    useLayoutEffect(() => () => { for (const p of paradas.current)
        p(); }, []);
}
/** As células da coluna `n` (contando as que se estendem, `colSpan`); a faixa de grupo, que cobre a linha, fica de fora. */
function celulasDaColuna(tabela, n) {
    const fora = [];
    for (const tr of tabela.rows) {
        let c = 0;
        for (const cel of tr.cells) {
            const ate = c + cel.colSpan;
            if (n >= c && n < ate) {
                if (cel.colSpan === 1)
                    fora.push(cel);
                break;
            }
            c = ate;
        }
    }
    return fora;
}
/**
 * A COLUNA EM DESTAQUE (a `Table`, `highlightColumn`): as células da coluna ganham `data-column-highlight` (o fundo do
 * destaque, pelo CSS). Quando a coluna muda depois de a pessoa mexer, o destaque desliza da coluna de antes até a nova.
 */
export function useColunaEmDestaque(ref, coluna) {
    const antes = useRef(undefined);
    const parar = useRef(null);
    useLayoutEffect(() => {
        const regiao = ref.current;
        const tabela = regiao?.querySelector(":scope > table");
        if (!regiao || !tabela)
            return;
        const de = antes.current;
        antes.current = coluna;
        for (const c of tabela.querySelectorAll("[data-column-highlight]"))
            if (coluna == null || !celulasDaColuna(tabela, coluna).includes(c))
                c.removeAttribute("data-column-highlight");
        if (coluna == null)
            return;
        const novas = celulasDaColuna(tabela, coluna);
        for (const c of novas)
            c.setAttribute("data-column-highlight", "");
        if (de == null || de === coluna || !jaMexeu() || !podeAnimar(regiao))
            return;
        const velhas = celulasDaColuna(tabela, de);
        const a = uniao(velhas.map(c => caixaEm(regiao, c))), b = uniao(novas.map(c => caixaEm(regiao, c)));
        if (!a || !b)
            return;
        parar.current?.();
        parar.current = viajarDestaque(regiao, a, b, novas, "column", getComputedStyle(novas[novas.length - 1]).borderEndEndRadius);
    });
    useLayoutEffect(() => () => parar.current?.(), []);
}
/**
 * OS NÚMEROS QUE ROLAM NA CÉLULA (a `Table`, `<td data-roll>`; os preços da tabela de planos). Quando o texto de um número
 * dentro de uma célula marcada muda (o mensal vira anual), os algarismos dele rolam do valor de antes até o novo — o mesmo
 * número que rola do `KPI`. Durante o giro, uma camada com o fundo da célula cobre só o número, e no fim sai: o HTML parado
 * é o de antes. O leitor de tela lê a célula, que já tem o valor novo. Devolve as camadas (portais), para a tabela desenhar.
 */
export function useNumerosQueRolam(ref) {
    const [rolos, setRolos] = useState([]);
    const n = useRef(0);
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz || typeof MutationObserver !== "function")
            return;
        const obs = new MutationObserver(registros => {
            if (!jaMexeu() || !podeAnimar(raiz))
                return;
            for (const reg of registros) {
                const no = reg.target;
                if (reg.type !== "characterData" || !(no instanceof Text))
                    continue;
                const de = reg.oldValue ?? "", para = no.data;
                if (de === para || !/\d/.test(de) || !/\d/.test(para))
                    continue;
                const cel = no.parentElement?.closest("[data-roll]");
                if (!cel || !raiz.contains(cel))
                    continue;
                const faixa = document.createRange();
                faixa.selectNodeContents(no);
                const t = faixa.getBoundingClientRect(), c = cel.getBoundingClientRect();
                const estatico = getComputedStyle(cel).position === "static";
                if (estatico)
                    cel.style.position = "relative";
                const camada = document.createElement("span");
                camada.className = "table-roll";
                camada.setAttribute("aria-hidden", "true");
                Object.assign(camada.style, { left: `${t.left - c.left - cel.clientLeft}px`, top: `${t.top - c.top - cel.clientTop}px`, height: `${t.height}px` });
                cel.append(camada);
                const id = ++n.current;
                const fim = () => { camada.remove(); if (estatico)
                    cel.style.position = ""; setRolos(x => x.filter(y => y.id !== id)); };
                // nasce com o valor de antes; um quadro depois recebe o novo, e é a troca que faz o número rolar
                setRolos(x => [...x, { id, camada, texto: de, para, fim }]);
                requestAnimationFrame(() => setRolos(x => x.map(y => y.id === id ? { ...y, texto: para } : y)));
            }
        });
        obs.observe(raiz, { subtree: true, characterData: true, characterDataOldValue: true });
        return () => obs.disconnect();
    }, []);
    // cada camada com a sua chave: sem ela, a que sai antes faz as outras renascerem e pararem no meio
    return rolos.map(r => createPortal(_jsx(NumeroQueRola, { aoTerminar: r.texto === r.para ? r.fim : undefined, children: r.texto }), r.camada, String(r.id)));
}
const EH_VISTO = /#(?:i-)?check(?:-circle|-fat|-square)?(?:-fill|-bold)?$/;
/**
 * OS VISTOS QUE ENTRAM (a `Table` de comparação). Na primeira vez que a tabela fica à vista, cada visto (o ícone `check`)
 * das células se desenha da esquerda para a direita (um recorte que abre, no tempo de quem abre) e cresce de 0,6 com a
 * mola firme, em cascata de cima para baixo. Só uma vez; depois, os vistos ficam parados.
 */
export function useVistosQueEntram(ref) {
    useLayoutEffect(() => {
        const regiao = ref.current;
        if (!regiao || typeof IntersectionObserver !== "function")
            return;
        const vistos = () => [...regiao.querySelectorAll("tbody td svg.icon")].filter(s => EH_VISTO.test(s.querySelector("use")?.getAttribute("href") ?? ""));
        if (!vistos().length || !podeAnimar(regiao))
            return;
        const obs = new IntersectionObserver(([e]) => {
            if (!e?.isIntersecting)
                return;
            obs.disconnect();
            const abre = tempoDaFolha(regiao, "slow", "emphasized"), firme = molaDoToken(regiao, "firm"), passo = tempoDaFolha(regiao, "fast", "standard");
            if (!abre || !firme || !passo)
                return;
            const rtl = getComputedStyle(regiao).direction === "rtl";
            const linhas = [...regiao.querySelectorAll("tbody tr")];
            for (const v of vistos()) {
                const atraso = Math.min(linhas.indexOf(v.closest("tr")), 15) * passo.duration / 4;
                v.animate([{ clipPath: rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { ...abre, delay: atraso, fill: "backwards" });
                v.animate([{ scale: ".6" }, { scale: "1" }], { ...firme, delay: atraso, fill: "backwards" });
            }
        }, { threshold: .25 });
        obs.observe(regiao);
        return () => obs.disconnect();
    }, []);
}
// ── O GRÁFICO (o `Chart` da web; quem desenha é o motor de gráficos, e estas peças entram no lugar do desenho dele) ──────
/**
 * A LINHA DA MÉDIA QUE ANDA (a linha de referência do motor). Desenha a mesma `<line>` que o motor desenharia; quando os
 * dados a mudam de lugar, ela — com o rótulo dela, que mora no mesmo grupo — parte de onde estava e assenta no lugar novo,
 * com a mola suave. Na primeira vez, e com menos movimento, ela só aparece no lugar.
 */
const LINHA = "aurea-linha-da-media";
/** Onde a linha está na tela, medida a partir do desenho (o `<svg>`) — não da janela, que pode rolar. */
function naTela(el) {
    const r = el.getBoundingClientRect(), s = el.ownerSVGElement?.getBoundingClientRect();
    return { x: r.left - (s?.left ?? 0), y: r.top - (s?.top ?? 0) };
}
export function LinhaQueAnda({ x1, y1, x2, y2, ...resto }) {
    const ref = useRef(null);
    // o lugar PINTADO (lido num quadro depois de cada desenho): o motor redesenha mais de uma vez numa troca, e o desenho do
    // meio nunca chega à tela — a viagem parte sempre do que a pessoa viu
    const pintado = useRef(null);
    const x = Number(x1), y = Number(y1);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const grupo = el.parentNode instanceof SVGGElement ? el.parentNode : el;
        const medir = () => { if (el.isConnected)
            pintado.current = naTela(el); };
        for (const a of grupo.getAnimations())
            if (a.id === LINHA)
                a.cancel();
        const de = pintado.current, agora = naTela(el);
        let id = requestAnimationFrame(medir);
        if (!de || !Number.isFinite(x) || !Number.isFinite(y) || !podeAnimar(el))
            return () => cancelAnimationFrame(id);
        const dx = de.x - agora.x, dy = de.y - agora.y;
        const t = molaDoToken(el, "smooth");
        if (!t || (Math.abs(dx) < .5 && Math.abs(dy) < .5))
            return () => cancelAnimationFrame(id);
        const a = grupo.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { ...t, id: LINHA });
        // enquanto anda, o lugar pintado acompanha (uma troca no meio da viagem parte de onde ela está)
        const seguir = () => { medir(); if (a.playState === "running")
            id = requestAnimationFrame(seguir); };
        cancelAnimationFrame(id);
        id = requestAnimationFrame(seguir);
        return () => cancelAnimationFrame(id);
    }, [x, y]);
    if (![x1, y1, x2, y2].every(v => Number.isFinite(Number(v))))
        return null;
    return _jsx("line", { ref: ref, x1: x1, y1: y1, x2: x2, y2: y2, ...resto });
}
/** Um elemento do desenho que nasce: na primeira vez, `quadros` com a mola suave (com menos movimento, nada). */
function useNasce(quadros) {
    const ref = useRef(null);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el || !podeAnimar(el))
            return;
        const t = molaDoToken(el, "smooth");
        if (t)
            el.animate(quadros, t);
    }, []);
    return ref;
}
const num = (p, k) => Number(p[k]);
/**
 * A FITA DO FLUXO (o `Sankey`): a curva que o motor calcula, na cor da rampa (`.chart-flow-link`). Ao aparecer, ela engrossa
 * de zero (cresce do centro da fita); quando os dados mudam, a forma e a espessura andam com a mola suave (pelo CSS).
 */
export function FitaQueCresce(p) {
    const [sourceX, targetX, sourceY, targetY, sourceControlX, targetControlX, linkWidth] = ["sourceX", "targetX", "sourceY", "targetY", "sourceControlX", "targetControlX", "linkWidth"].map(k => num(p, k));
    const ref = useNasce([{ strokeWidth: "0" }, { strokeWidth: `${linkWidth}px` }]);
    const d = `M${sourceX},${sourceY} C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}`;
    return _jsx("path", { ref: ref, className: "chart-flow-link", d: d, style: { strokeWidth: linkWidth } });
}
/**
 * O NÓ DO FLUXO (o `Sankey`): o retângulo que o motor calcula, na cor da rampa (`.chart-flow-node`). Ao aparecer, cresce do
 * centro dele; quando os dados mudam, o lugar e o tamanho andam com a mola suave (pelo CSS).
 */
export function NoQueCresce(p) {
    const [x, y, largura, altura] = ["x", "y", "width", "height"].map(k => num(p, k));
    const ref = useNasce([{ transform: "scaleY(0)" }, { transform: "none" }]);
    if (![x, y, largura, altura].every(Number.isFinite))
        return null;
    return _jsx("rect", { ref: ref, className: "chart-flow-node", x: x, y: y, width: largura, height: altura });
}
/** Um token de tamanho em pixels, medido (o token pode estar em `rem`). */
function pxDoToken(dentro, token) {
    const s = document.createElement("span");
    s.style.cssText = `position:absolute;visibility:hidden;inline-size:var(${token})`;
    dentro.append(s);
    const w = s.getBoundingClientRect().width;
    s.remove();
    return w;
}
/**
 * AS PARTÍCULAS DO FLUXO (`Chart particles`, o `Sankey`). Pontos que correm ao longo de cada fita, da origem ao destino,
 * sempre na mesma velocidade — `--space-10` a cada `--duration-slow` —, um a cada `--space-20` de fita, num `<canvas>` por
 * cima do desenho (é o desenho a cada quadro, o QUADRO da ADR-0096). Param quando o gráfico sai da tela ou a aba fica
 * escondida; com menos movimento, e no alto contraste, não existem.
 */
export function ParticulasDoFluxo() {
    const tela = useRef(null);
    useLayoutEffect(() => {
        // a caixa é a do gráfico, onde a tela mora (o `ref` do pai ainda não está ligado quando o efeito do filho roda)
        const cv = tela.current, box = cv?.parentElement;
        if (!box || !cv)
            return;
        const ctx = cv.getContext?.("2d");
        if (!ctx || !podeAnimar(box) || matchMedia("(forced-colors: active)").matches) {
            cv.hidden = true;
            return;
        }
        cv.hidden = false;
        const lento = tempoDaFolha(box, "slow", "standard");
        if (!lento) {
            cv.hidden = true;
            return;
        }
        const passo = pxDoToken(box, "--space-10"), vao = pxDoToken(box, "--space-20"), raio = pxDoToken(box, "--space-05");
        const vel = passo / lento.duration;
        let id = 0, ult = 0, andou = 0, visivel = true;
        const desenhar = () => {
            const r = box.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
            const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
            if (cv.width !== w || cv.height !== h) {
                cv.width = w;
                cv.height = h;
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, r.width, r.height);
            box.querySelectorAll("path.chart-flow-link").forEach((p, i) => {
                const L = p.getTotalLength();
                if (!(L > 0))
                    return;
                const m = p.getScreenCTM();
                if (!m)
                    return;
                const n = Math.max(1, Math.round(L / vao)), entre = L / n;
                const cs = getComputedStyle(p);
                ctx.fillStyle = cs.stroke;
                const espessura = parseFloat(cs.strokeWidth) || 0;
                const rr = Math.min(raio, Math.max(espessura / 2, raio / 2));
                for (let k = 0; k < n; k++) {
                    const d = (andou + k * entre + i * passo * .7) % L;
                    const pt = p.getPointAtLength(d);
                    const x = m.a * pt.x + m.c * pt.y + m.e - r.left, y = m.b * pt.x + m.d * pt.y + m.f - r.top;
                    ctx.beginPath();
                    ctx.arc(x, y, rr, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
        };
        const quadro = (t) => {
            id = 0;
            if (!visivel || document.hidden) {
                ult = 0;
                return;
            }
            if (ult)
                andou += vel * Math.min(t - ult, 64);
            ult = t;
            desenhar();
            id = requestAnimationFrame(quadro);
        };
        const seguir = () => { if (!id && visivel && !document.hidden)
            id = requestAnimationFrame(quadro); };
        const io = typeof IntersectionObserver === "function" ? new IntersectionObserver(([e]) => { visivel = !!e?.isIntersecting; seguir(); }) : null;
        io?.observe(box);
        document.addEventListener("visibilitychange", seguir);
        seguir();
        return () => { cancelAnimationFrame(id); io?.disconnect(); document.removeEventListener("visibilitychange", seguir); };
    }, []);
    return _jsx("canvas", { ref: tela, className: "chart-flow-particles", "aria-hidden": "true" });
}
// ── O KPI E A LINHA DO TEMPO ──────────────────────────────────────────────────────────────────────────────────────────
/** O texto com cada algarismo trocado por zero ("R$ 12.400" → "R$ 00.000"): a mesma largura, os mesmos separadores. */
export const comZeros = (texto) => texto.replace(/[0-9]/g, "0");
/**
 * O NÚMERO QUE CONTA DO ZERO (`KPI countUp`, a faixa de números). Antes de aparecer, o número mostra os algarismos em zero
 * (o leitor de tela ouve o valor); na primeira vez que o `KPI` fica à vista, ele sobe `--space-2` aparecendo e os
 * algarismos rolam até o valor (o número que rola, o mesmo da troca). Vários `KPI` lado a lado começam um depois do outro,
 * pela ordem (um `--duration-fast` entre eles). Com menos movimento, ou sem a folha, o valor de sempre, parado.
 */
export function ContagemQueComeca({ valor, render }) {
    const ref = useRef(null);
    // "espera" (os zeros, parados) → "zero" (os zeros no número que rola, um quadro) → "conta" (o valor: o número rola)
    const [fase, setFase] = React.useState("pronto");
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver !== "function" || !podeAnimar(el))
            return;
        setFase("espera");
        const obs = new IntersectionObserver(([e]) => {
            if (!e?.isIntersecting)
                return;
            obs.disconnect();
            const kpi = el.closest(".kpi"), pai = kpi?.parentElement;
            const irmaos = pai ? [...pai.querySelectorAll(":scope > .kpi")].filter(k => k.querySelector("[data-count-up]")) : [];
            const passo = tempoDaFolha(el, "fast", "standard")?.duration ?? 0;
            const atraso = Math.max(0, irmaos.indexOf(kpi)) * passo;
            const mola = molaDoToken(el, "smooth");
            if (mola)
                el.animate([{ transform: "translateY(var(--space-2))", opacity: 0 }, { transform: "none", opacity: 1 }], { ...mola, delay: atraso, fill: "backwards" });
            setTimeout(() => setFase("zero"), atraso);
        }, { threshold: .5 });
        obs.observe(el);
        return () => obs.disconnect();
    }, []);
    useLayoutEffect(() => { if (fase !== "zero")
        return; const id = requestAnimationFrame(() => setFase("conta")); return () => cancelAnimationFrame(id); }, [fase]);
    const zeros = comZeros(valor);
    return _jsx("span", { ref: ref, className: "kpi-count", "data-count-up": "", children: fase === "espera" ? _jsxs(_Fragment, { children: [_jsx("span", { className: "sr-only", children: valor }), _jsx("span", { "aria-hidden": "true", children: render(zeros) })] })
            : render(fase === "zero" ? zeros : valor) });
}
/**
 * A TRILHA QUE SE DESENHA (a `Timeline`). Na primeira vez que cada item fica à vista, o ponto (ou a moldura do ícone) entra
 * crescendo de 0,4 com a mola firme, e o trilho até o próximo item se desenha de cima para baixo, com a mola suave. Antes de
 * aparecer, o item espera no começo do movimento (parado). Com menos movimento, ou sem a folha, tudo no lugar.
 */
export function useTrilhaQueSeDesenha(ref) {
    useLayoutEffect(() => {
        const ol = ref.current;
        if (!ol || typeof IntersectionObserver !== "function" || !podeAnimar(ol))
            return;
        const firme = molaDoToken(ol, "firm"), suave = molaDoToken(ol, "smooth");
        if (!firme || !suave)
            return;
        const passo = (tempoDaFolha(ol, "fast", "standard")?.duration ?? 0) / 2;
        let fila = 0, ultimo = 0;
        // o item entra: o ponto cresce e o trilho até o próximo se desenha, um pouco depois do anterior que entrou junto
        const entrar = (li) => {
            const agora = performance.now();
            if (agora - ultimo > passo * 8)
                fila = 0;
            ultimo = agora;
            const atraso = Math.min(fila++, 6) * passo;
            const marca = li.querySelector(":scope > .timeline-dot, :scope > .timeline-icon");
            if (marca)
                marca.animate([{ scale: ".4", opacity: 0 }, { scale: "1", opacity: 1 }], { ...firme, delay: atraso, fill: "backwards" });
            if (li.nextElementSibling)
                li.animate([{ transform: "scaleY(0)" }, { transform: "none" }], { ...suave, delay: atraso, pseudoElement: "::before", fill: "backwards" });
        };
        const tela = window.innerHeight || document.documentElement.clientHeight;
        const depois = [];
        for (const li of ol.children) {
            const r = li.getBoundingClientRect();
            if (r.bottom > 0 && r.top < tela)
                entrar(li);
            else
                depois.push(li);
        }
        if (!depois.length)
            return;
        const obs = new IntersectionObserver(es => { for (const e of es) {
            if (!e.isIntersecting)
                continue;
            obs.unobserve(e.target);
            entrar(e.target);
        } }, { threshold: 0 });
        for (const li of depois)
            obs.observe(li);
        return () => obs.disconnect();
    }, []);
}
// ── A OLHADA RÁPIDA (o `Card` que abre uma `Dialog` com `origin`) ──────────────────────────────────────────────────────
/** O caminho de `el` até a caixa de `origem`: deslocar e esticar a partir do canto de cima (a caixa de `el` vira a dela). */
function ateAOrigem(el, origem) {
    const a = el.getBoundingClientRect(), b = origem.getBoundingClientRect();
    if (!a.width || !a.height)
        return "none";
    return `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width},${b.height / a.height})`;
}
/**
 * A JANELA QUE NASCE DO CARTÃO (`Dialog origin`, a olhada rápida). Ao abrir, a superfície da janela sai da caixa do
 * elemento de origem (o cartão) e cresce até o lugar dela, com a mola suave; o conteúdo aparece depois, quando ela já está
 * quase no lugar. Ao fechar, volta para dentro do cartão, mais rápido (a mola firme), com o conteúdo sumindo primeiro.
 * Devolve o `ref` da janela. Sem origem, com menos movimento, ou sem a folha, a janela abre e fecha como sempre.
 */
export function useJanelaQueNasce(origem, aberto) {
    const janela = useRef(null);
    const ref = React.useCallback((el) => {
        janela.current = el;
        const o = origem?.current;
        if (!el || !o || !podeAnimar(el))
            return;
        const suave = molaDoToken(el, "smooth"), base = tempoDaFolha(el, "base", "standard");
        if (!suave || !base)
            return;
        el.setAttribute("data-origin", "");
        el.style.transformOrigin = "0 0";
        el.animate([{ transform: ateAOrigem(el, o) }, { transform: "none" }], suave);
        for (const f of el.children)
            f.animate([{ opacity: 0 }, { opacity: 1 }], { ...base, delay: suave.duration * .35, fill: "backwards" });
    }, [origem]);
    useLayoutEffect(() => {
        if (aberto)
            return;
        const el = janela.current, o = origem?.current;
        if (!el || !o || !el.isConnected || !el.hasAttribute("data-origin") || !podeAnimar(el))
            return;
        const firme = molaDoToken(el, "firm"), rapido = tempoDaFolha(el, "fast", "standard");
        if (!firme || !rapido)
            return;
        for (const f of el.children)
            f.animate([{ opacity: 1 }, { opacity: 0 }], { ...rapido, fill: "forwards" });
        el.animate([{ transform: "none" }, { transform: ateAOrigem(el, o) }], { ...firme, fill: "forwards" });
    }, [aberto]);
    return ref;
}
