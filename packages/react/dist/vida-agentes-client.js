"use client";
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
import { useLayoutEffect, useRef } from "react";
import { abrirAltura, molaDoToken, podeAnimar, subirDoBorrao } from "./vida-client.js";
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
export function useListaQueRecebe(ref, seletor, chegada, pisca = false) {
    const antes = useRef(null);
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz)
            return;
        const todas = raiz.querySelectorAll(seletor);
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
        for (const l of chegaram) {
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
