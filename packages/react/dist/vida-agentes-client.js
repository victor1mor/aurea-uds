"use client";
import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
// AS PEÇAS DE AGENTE COM VIDA — o lote 138c (o 1.0-G, a onda 3; ADR-0096). As dez peças de agente já existiam; aqui mora só a
// parte que se mexe quando o dado MUDA depois de montado (a tarefa que chega, o passo novo, o evento novo, a linha que muda de
// lugar, o estado que troca, o detalhe que abre). Em repouso o HTML é o de antes; na primeira vez, nada se move; com menos
// movimento, ou sem a folha da Aurea, também não (`podeAnimar`, a mesma pergunta das outras peças com vida).
//
// ⚠ Diferente da tabela e da árvore (o lote 138b), aqui NÃO se espera a pessoa mexer na página (`jaMexeu`): o painel de um
// agente recebe o dado sozinho, ao vivo — como a conversa (`MessageList`), em que a mensagem nova sobe sem ninguém clicar.
// O que já está na tela ao montar continua parado.
//
// O brilho de "trabalhando" (o `shimmer`) NÃO entra aqui: é do `Text`, e mora noutro lote.
//
// Um arquivo só deste lote, e não o fim do `vida-client.tsx`, porque outros lotes acrescentam lá ao mesmo tempo.
import React, { useLayoutEffect, useRef } from "react";
import { abrirAltura, molaDoToken, podeAnimar, subirDoBorrao, tempoDaFolha } from "./vida-client.js";
/** Junta o `ref` de quem usa a peça com o `ref` de dentro (o React 19 passa o `ref` como prop). */
export function juntarRef(...refs) {
    return (el) => { for (const r of refs) {
        if (typeof r === "function")
            r(el);
        else if (r)
            r.current = el;
    } };
}
const DESLIZE = "aurea-agente-linha";
/**
 * A LISTA QUE RECEBE (a fila de tarefas, os passos de uma execução, o fluxo de eventos, o livro da memória, o uso por
 * modelo). A cada desenho, guarda o lugar de cada item (`offsetTop`, que não sente a animação) e compara com o do desenho
 * seguinte:
 *   • o item que CONTINUA e mudou de lugar desliza do lugar de antes até o novo, com a mola firme (a ordem nova, o filtro
 *     que fecha os vãos, o item que chegou em cima e empurrou os outros);
 *   • o item NOVO chega como `chegada` diz; com `pisca`, o fundo dele acende no tom do estado e apaga uma vez
 *     (`data-arrived`, o CSS desenha).
 * Só com até 200 itens (ler o lugar de mil a cada desenho custaria mais do que o movimento vale), e só quando algum item
 * continua (trocar a lista inteira não anima).
 */
export function useListaQueRecebe(ref, seletor, chegada, pisca = false, 
/** O lote 152: de onde o item novo sai (o campo em que a pessoa escreveu). Sem ele, a chegada de sempre. */
origem) {
    const antes = useRef(null);
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz)
            return;
        // a cópia que voa (o lote 152) não é item da lista
        const todas = raiz.querySelectorAll(`${seletor}:not([data-copia])`);
        if (todas.length > 200) {
            antes.current = null;
            return;
        }
        const itens = [...todas].filter(l => l.offsetParent !== null);
        const mapa = antes.current;
        const novo = new WeakMap();
        for (const l of itens)
            novo.set(l, l.offsetTop);
        antes.current = novo;
        if (!mapa || !podeAnimar(raiz))
            return;
        if (!itens.some(l => mapa.has(l)))
            return;
        const mola = molaDoToken(raiz, "firm");
        if (!mola)
            return;
        const chegaram = [];
        for (const l of itens) {
            const de = mapa.get(l);
            if (de == null) {
                chegaram.push(l);
                continue;
            }
            const d = de - l.offsetTop;
            if (Math.abs(d) < 1)
                continue;
            for (const a of l.getAnimations?.() ?? [])
                if (a.id === DESLIZE)
                    a.cancel();
            l.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { ...mola, id: DESLIZE });
        }
        const de = origem?.current;
        for (const l of chegaram) {
            if (de?.isConnected && l === chegaram[0]) {
                voarDaOrigem(raiz, l, de);
                continue;
            }
            if (chegada === "altura")
                abrirAltura(l);
            else
                subirDoBorrao(l);
            if (pisca) {
                l.setAttribute("data-arrived", "");
                l.addEventListener("animationend", () => l.removeAttribute("data-arrived"), { once: true });
            }
        }
    });
}
/**
 * O DETALHE QUE ABRE (o passo da execução, a origem da memória, o porquê do recado). Quando um `<details>` de dentro abre,
 * ele cresce da altura do resumo até a inteira, com a mola suave; a seta do resumo gira no CSS. Fechar é na hora, como a
 * pasta da árvore. O `<details>` continua o do navegador: teclado e leitor de tela não mudam.
 */
export function useDetalhesQueAbrem(ref) {
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz)
            return;
        const paradas = new Map();
        const aoAbrir = (e) => {
            const d = e.target;
            if (!(d instanceof HTMLDetailsElement) || !raiz.contains(d))
                return;
            paradas.get(d)?.cancel();
            paradas.delete(d);
            if (!d.open || !podeAnimar(d))
                return;
            const mola = molaDoToken(d, "smooth"), resumo = d.querySelector(":scope > summary");
            if (!mola || !resumo)
                return;
            const h1 = d.getBoundingClientRect().height, h0 = resumo.getBoundingClientRect().height;
            if (h1 - h0 < 1)
                return;
            const a = d.animate([{ height: `${h0}px`, overflow: "clip" }, { height: `${h1}px`, overflow: "clip" }], mola);
            paradas.set(d, a);
            const limpar = () => { if (paradas.get(d) === a)
                paradas.delete(d); };
            a.finished.then(limpar, limpar);
        };
        // o `toggle` não sobe pela árvore: escuta-se na captura
        raiz.addEventListener("toggle", aoAbrir, true);
        return () => { raiz.removeEventListener("toggle", aoAbrir, true); paradas.forEach(a => a.cancel()); };
    }, []);
}
/**
 * O ESTADO QUE TROCA (o `AgentStatus`, a célula da `HealthMatrix`). Quando o rótulo muda, o texto novo sobe do borrão e a
 * largura do estado acompanha com a mola suave. `ref` é o `.status` inteiro; o texto é o `.status-label` dele.
 */
export function useEstadoQueTroca(ref, rotulo) {
    const antes = useRef(rotulo);
    const largura = useRef(null);
    const parar = useRef(null);
    // a largura de antes se lê no desenho, quando o rótulo muda (o HTML ainda é o velho): a mesma lição do `useLarguraComMola`
    if (rotulo !== antes.current && ref.current)
        largura.current = ref.current.getBoundingClientRect().width;
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = rotulo;
        const w0 = largura.current;
        largura.current = null;
        const el = ref.current;
        if (de === rotulo || !el || !podeAnimar(el))
            return;
        subirDoBorrao(el.querySelector(".status-label"));
        const w1 = el.getBoundingClientRect().width;
        const mola = molaDoToken(el, "smooth");
        if (w0 == null || !mola || Math.abs(w1 - w0) < 0.5)
            return;
        parar.current?.cancel();
        parar.current = el.animate([{ width: `${w0}px`, overflow: "clip" }, { width: `${w1}px`, overflow: "clip" }], mola);
    }, [rotulo]);
}
/** A DECISÃO QUE APARECE (o `HumanApproval`): quando o pedido é decidido, o resultado sobe do borrão no lugar dos botões. */
export function useDecisaoQueSobe(ref, decisao) {
    const antes = useRef(decisao);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = decisao;
        if (de === decisao || !decisao)
            return;
        subirDoBorrao(ref.current?.querySelector(":scope > .alert"));
    }, [decisao]);
}
// ━━ O LOTE 152 (o 1.0-G: os agentes, a conversa e os blocos de página; ADR-0096) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
/**
 * A LINHA QUE SAI DO CAMPO (o `MemoryLedger` com `enterFrom`). O espaço da linha nova abre com a mola suave e, por cima dele,
 * uma CÓPIA da linha sai do lugar do campo e desliza até o lugar dela (só posição), também com a mola suave; ao pousar, some
 * e fica a linha de verdade. A cópia é `aria-hidden` e não recebe o ponteiro.
 */
function voarDaOrigem(lista, linha, origem) {
    const mola = molaDoToken(lista, "smooth");
    const rl = lista.getBoundingClientRect(), rd = linha.getBoundingClientRect(), ro = origem.getBoundingClientRect();
    abrirAltura(linha);
    if (!mola)
        return;
    const copia = linha.cloneNode(true);
    copia.setAttribute("data-copia", "");
    copia.setAttribute("aria-hidden", "true");
    copia.removeAttribute("style");
    const fim = `${rd.left - rl.left}px ${rd.top - rl.top}px`, inicio = `${ro.left - rl.left}px ${ro.top - rl.top}px`;
    Object.assign(copia.style, { position: "absolute", left: "0", top: "0", inlineSize: `${rd.width}px`,
        translate: fim, pointerEvents: "none", margin: "0", zIndex: "1" });
    const posicao = getComputedStyle(lista).position;
    if (posicao === "static")
        lista.style.position = "relative";
    lista.append(copia);
    const a = copia.animate([{ translate: inicio, opacity: 1 }, { translate: fim, opacity: 1, offset: .85 }, { translate: fim, opacity: 0 }], mola);
    // a linha de verdade fica por baixo, apagada, até a cópia pousar
    const b = linha.animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], mola);
    const limpar = () => { copia.remove(); b.cancel(); if (posicao === "static")
        lista.style.removeProperty("position"); if (!lista.getAttribute("style"))
        lista.removeAttribute("style"); };
    a.finished.then(limpar, limpar);
}
/**
 * OS PONTOS QUE SE APAGAM (o `EventStream` com `unread`). Quando dois ou mais eventos deixam de ser não lidos de uma vez
 * ("marcar todos como lidos"), uma linha fina desce pela lista e cada ponto se apaga quando ela passa por ele. Os pontos
 * de antes são lidos no desenho (o DOM ainda é o velho) e voltam como cópias, que se apagam e saem.
 */
export function usePontosQueSeApagam(ref, naoLidos) {
    const ultima = useRef(null);
    const antes = useRef(null);
    if (ultima.current !== null && ultima.current !== naoLidos && ref.current) {
        const r = ref.current.getBoundingClientRect();
        antes.current = [...ref.current.querySelectorAll(".event-item[data-unread] .event-unread")].map(p => {
            const q = p.getBoundingClientRect();
            return { id: p.closest(".event-item").dataset.eventId ?? "", x: q.left - r.left, y: q.top - r.top };
        });
    }
    useLayoutEffect(() => {
        const raiz = ref.current, velhos = antes.current, primeira = ultima.current === null;
        ultima.current = naoLidos;
        antes.current = null;
        if (primeira || !velhos || !podeAnimar(raiz))
            return;
        const ainda = new Set([...raiz.querySelectorAll(".event-item[data-unread]")].map(e => e.dataset.eventId));
        const apagados = velhos.filter(p => !ainda.has(p.id));
        if (apagados.length < 2)
            return;
        const t = tempoDaFolha(raiz, "slow", "standard");
        if (!t)
            return;
        const altura = raiz.scrollHeight, descida = t.duration * 2;
        const linha = document.createElement("span");
        linha.className = "event-sweep";
        linha.setAttribute("aria-hidden", "true");
        raiz.append(linha);
        const tirar = (el) => () => el.remove();
        linha.animate([{ translate: "0 0", opacity: 1 }, { translate: `0 ${altura}px`, opacity: 0 }], { duration: descida, easing: "linear" }).finished.then(tirar(linha), tirar(linha));
        for (const p of apagados) {
            const c = document.createElement("span");
            c.className = "event-unread";
            c.setAttribute("aria-hidden", "true");
            c.setAttribute("data-copia", "");
            Object.assign(c.style, { position: "absolute", left: `${p.x}px`, top: `${p.y}px`, margin: "0" });
            raiz.append(c);
            c.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: ".4" }], { duration: t.duration, easing: t.easing, delay: descida * (p.y / Math.max(altura, 1)), fill: "backwards" })
                .finished.then(tirar(c), tirar(c));
        }
    }, [naoLidos]);
}
/**
 * OS CONECTORES QUE SE DESENHAM (o `TraceTimeline` com `connectors`). Cada passo de dentro (`depth` > 0) se liga ao passo de
 * quem ele saiu por uma linha que desce do trilho do pai até o começo da barra dele. O comprimento se mede a cada desenho
 * (a distância entre os dois trilhos). O conector de um passo que CHEGOU se desenha de cima para baixo, por recorte.
 */
export function useConectoresDoRastro(ref, ligado) {
    const vistos = useRef(null);
    useLayoutEffect(() => {
        const ol = ref.current;
        if (!ol || !ligado) {
            vistos.current = null;
            return;
        }
        const linhas = [...ol.querySelectorAll(":scope > .trace-span")];
        const primeira = vistos.current === null, antes = vistos.current ?? new Set();
        const agora = new Set();
        const t = tempoDaFolha(ol, "slow", "standard");
        for (const li of linhas) {
            const elo = li.querySelector(".trace-link");
            if (!elo)
                continue;
            const pai = linhas[Number(elo.dataset.parent)];
            const id = li.dataset.spanId ?? "";
            agora.add(id);
            const trilho = li.querySelector(".trace-track"), trilhoPai = pai?.querySelector(".trace-track");
            if (!trilho || !trilhoPai)
                continue;
            const a = trilho.getBoundingClientRect(), b = trilhoPai.getBoundingClientRect();
            elo.style.blockSize = `${Math.max(0, (a.top + a.height / 2) - b.bottom)}px`;
            if (!primeira && !antes.has(id) && t && podeAnimar(elo))
                elo.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], t);
        }
        vistos.current = agora;
    });
}
/**
 * O DESTAQUE QUE ANDA (a `HealthMatrix` com `selectedId`). Quando o escolhido muda, um fundo só sai da célula de antes e
 * desliza até a nova, com a mola firme (posição e tamanho); durante a viagem, a célula escolhida não pinta o próprio fundo
 * (`data-gliding` na grade).
 */
export function useDestaqueDaSaude(ref, escolhido) {
    const ultimo = useRef(null);
    const antes = useRef(null);
    if (ultimo.current !== null && ultimo.current !== escolhido && ref.current)
        antes.current = ref.current.querySelector(".health-cell[data-selected]")?.getBoundingClientRect() ?? null;
    useLayoutEffect(() => {
        const ul = ref.current, de = antes.current, primeira = ultimo.current === null;
        ultimo.current = escolhido;
        antes.current = null;
        if (primeira || !ul || !de || !podeAnimar(ul))
            return;
        const alvo = ul.querySelector(".health-cell[data-selected]");
        if (!alvo)
            return;
        const mola = molaDoToken(ul, "firm");
        if (!mola)
            return;
        const r = ul.getBoundingClientRect(), para = alvo.getBoundingClientRect();
        const fundo = document.createElement("span");
        fundo.className = "health-highlight";
        fundo.setAttribute("aria-hidden", "true");
        ul.append(fundo);
        ul.setAttribute("data-gliding", "");
        const caixa = (q) => ({ translate: `${q.left - r.left}px ${q.top - r.top}px`, inlineSize: `${q.width}px`, blockSize: `${q.height}px` });
        const a = fundo.animate([caixa(de), caixa(para)], mola);
        const limpar = () => { fundo.remove(); ul.removeAttribute("data-gliding"); };
        a.finished.then(limpar, limpar);
    }, [escolhido]);
}
/** O sentido em que o número andou (1 subiu, -1 desceu, 0 não se sabe), pelos algarismos do texto. */
function sentidoDoNumero(de, para) {
    const n = (v) => typeof v === "number" ? v : typeof v === "string" && /\d/.test(v) ? parseFloat((/-\s*\d/.test(v) ? "-" : "") + v.replace(/[^\d.]/g, "")) : NaN;
    const a = n(de), b = n(para);
    return Number.isFinite(a) && Number.isFinite(b) && a !== b ? (b > a ? 1 : -1) : 0;
}
/**
 * O RÓTULO QUE ENTRA (o `KPI`). Quando o rótulo muda, ele chega do lado em que o número andou — de baixo, se subiu; de cima,
 * se desceu (sem número, de baixo) —, saindo do borrão, com a mola suave. Desenha o mesmo `<span className="muted">`.
 */
export function RotuloQueEntra({ chave, valor, children }) {
    const ref = useRef(null);
    const antes = useRef({ chave, valor });
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = { chave, valor };
        const el = ref.current;
        if (de.chave === chave || (typeof chave !== "string" && typeof chave !== "number") || !podeAnimar(el))
            return;
        const mola = molaDoToken(el, "smooth");
        if (!mola)
            return;
        const lado = sentidoDoNumero(de.valor, valor) === -1 ? "-1" : "1";
        el.animate([{ transform: `translateY(calc(var(--space-2) * ${lado}))`, opacity: 0, filter: "blur(5px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], mola);
    }, [chave]);
    return _jsx("span", { ref: ref, className: "muted", children: children });
}
/**
 * O TEXTO QUE CHEGA EM PEDAÇOS (a mensagem da `MessageList` com `streaming`). Enquanto a resposta chega, o texto que já está
 * na tela fica parado e cada pedaço novo (o que o app acrescentou desde o último desenho) entra numa caixa própria que só
 * esmaece, no tempo rápido da folha. Quando a resposta termina (`ativo` falso), volta a ser o texto inteiro — o HTML
 * parado é o de antes. Se o texto novo não continua o de antes (o app trocou a resposta), recomeça sem esmaecer.
 */
export function TextoQueChega({ texto, ativo }) {
    const [pedacos, setPedacos] = React.useState([texto]);
    const ultimo = useRef(texto);
    const ref = useRef(null);
    useLayoutEffect(() => {
        const de = ultimo.current;
        ultimo.current = texto;
        if (!ativo) {
            setPedacos(p => p.length === 1 && p[0] === texto ? p : [texto]);
            return;
        }
        if (texto === de)
            return;
        if (de.length > 0 && texto.startsWith(de) && podeAnimar(ref.current))
            setPedacos(p => p.join("") === de ? [...p, texto.slice(de.length)] : [texto]);
        else
            setPedacos([texto]);
    }, [texto, ativo]);
    // os pedaços somam o texto; se o desenho chegou antes do efeito, vale o texto inteiro
    if (!ativo)
        return _jsx(_Fragment, { children: texto });
    const partes = pedacos.join("") === texto ? pedacos : [texto];
    return _jsx("span", { ref: ref, className: "message-text", children: partes.map((p, i) => i === 0 ? _jsx(React.Fragment, { children: p }, 0) : _jsx("span", { className: "message-chunk", children: p }, i)) });
}
