"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// AS PEÇAS DE DADOS COM VIDA — o lote 138b (o 1.0-G, a onda 3; ADR-0096). A `Table`, a `DataGrid`, a `TreeView`, o `Chart`,
// o `KPI` e a `Timeline` já existiam; aqui mora só a parte que se mexe quando algo MUDA depois de montado (a ordem das
// linhas, a pasta que abre, o valor novo, o item que chega). Em repouso o HTML é o de antes; na primeira vez, nada se move;
// com menos movimento, ou sem a folha da Aurea, também não (`podeAnimar`, a mesma pergunta das outras peças com vida).
//
// Um arquivo só deste lote, e não o fim do `vida-client.tsx`, porque outros lotes acrescentam lá ao mesmo tempo.
import { useLayoutEffect, useRef } from "react";
import { abrirAltura, jaMexeu, molaDoToken, podeAnimar, subirDoBorrao, tempoDaFolha, useLarguraComMola } from "./vida-client.js";
import { MOLAS } from "./molas.js";
import { useTrilhaQueSeDesenha } from "./vida-graficos-client.js";
/**
 * A CURVA DE UMA MOLA COMO FUNÇÃO (o motor de gráficos não lê a folha). Lê a mesma `linear()` do token (`MOLAS`, gerado do
 * DTCG) com a regra do CSS: o primeiro ponto sem posição fica em 0%, o último em 100%, e os do meio sem posição se repartem
 * por igual entre os vizinhos que têm. Entre dois pontos, a reta — o mesmo desenho que o navegador faz.
 */
export function curvaDaMola(nome) {
    const partes = MOLAS[nome].easing.trim().replace(/^linear\(/, "").replace(/\)$/, "").split(",").map(p => p.trim().split(/\s+/));
    const pts = partes.map(([v, pc]) => ({ v: parseFloat(v), x: pc != null ? parseFloat(pc) / 100 : null }));
    if (pts.length < 2)
        return t => t;
    if (pts[0].x == null)
        pts[0].x = 0;
    if (pts[pts.length - 1].x == null)
        pts[pts.length - 1].x = 1;
    for (let i = 1; i < pts.length; i++) {
        if (pts[i].x != null) {
            pts[i].x = Math.max(pts[i].x, pts[i - 1].x);
            continue;
        }
        let j = i;
        while (pts[j].x == null)
            j++;
        const a = pts[i - 1].x, b = pts[j].x;
        for (let k = i; k < j; k++)
            pts[k].x = a + (b - a) * (k - i + 1) / (j - i + 1);
    }
    return (t) => {
        if (t <= 0)
            return pts[0].v;
        if (t >= 1)
            return pts[pts.length - 1].v;
        let i = 1;
        while (i < pts.length - 1 && pts[i].x < t)
            i++;
        const p = pts[i - 1], q = pts[i];
        const dx = q.x - p.x;
        return dx <= 0 ? q.v : p.v + (q.v - p.v) * (t - p.x) / dx;
    };
}
const ANIMACAO = "aurea-linha";
/**
 * AS LINHAS QUE DESLIZAM (a `Table`, a `DataGrid`). Quando a ordem muda (o app ordenou, a grade ordenou, o "só as
 * diferenças" escondeu as iguais), cada linha que continua parte de onde estava e desliza até o lugar novo, com a mola
 * firme; a que volta a aparecer esmaece. É a conta "primeiro, último, inverte, toca": o lugar de cada linha (`offsetTop`,
 * que não sente a animação) é guardado no fim de cada desenho e comparado com o do desenho seguinte.
 * Só depois de a pessoa mexer, só com até 200 linhas, e só quando alguma linha continua (trocar de página não desliza).
 * `quadro`: o que muda a LARGURA da peça (o painel de detalhe da `DataGrid`). No desenho em que ele muda, as linhas só
 * mudam de altura, e nada desliza.
 */
export function useLinhasQueDeslizam(ref, seletor, quadro) {
    const antes = useRef(null);
    const quadroAntes = useRef(quadro);
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz)
            return;
        const mudouDeQuadro = quadroAntes.current !== quadro;
        quadroAntes.current = quadro;
        const todas = raiz.querySelectorAll(seletor);
        // tabela grande não mede: ler o lugar de mil linhas a cada desenho custaria mais que o movimento vale
        if (todas.length > 200) {
            antes.current = null;
            return;
        }
        const linhas = [...todas].filter(l => l.offsetParent !== null);
        const mapa = antes.current;
        const novo = new WeakMap();
        for (const l of linhas)
            novo.set(l, l.offsetTop);
        antes.current = novo;
        if (!mapa || mudouDeQuadro || !jaMexeu() || !podeAnimar(raiz))
            return;
        const continuam = linhas.filter(l => mapa.has(l));
        if (!continuam.length)
            return;
        const mola = molaDoToken(raiz, "firm"), entra = tempoDaFolha(raiz, "base", "standard");
        if (!mola)
            return;
        for (const l of linhas) {
            const de = mapa.get(l);
            if (de == null) {
                if (entra)
                    l.animate([{ opacity: 0 }, { opacity: 1 }], entra);
                continue;
            }
            const d = de - l.offsetTop;
            if (Math.abs(d) < 1)
                continue;
            for (const a of l.getAnimations?.() ?? [])
                if (a.id === ANIMACAO)
                    a.cancel();
            l.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { ...mola, id: ANIMACAO });
        }
    });
}
/**
 * A PASTA QUE ABRE (a `TreeView`). Quando um nó abre depois de a pessoa mexer, o grupo dos filhos abre a altura com a mola
 * suave e os filhos chegam em cascata curta, do primeiro ao sexto (o mesmo passo da cascata do menu). Fechar é na hora.
 */
export function abrirPasta(grupo) {
    if (!grupo || !jaMexeu() || !podeAnimar(grupo))
        return;
    const mola = molaDoToken(grupo, "smooth"), passo = tempoDaFolha(grupo, "fast", "standard");
    if (!mola)
        return;
    const parar = abrirAltura(grupo);
    [...grupo.querySelectorAll(":scope > .tree-item")].forEach((f, i) => {
        f.animate([{ opacity: 0, transform: "translateY(calc(-1 * var(--space-1)))" }, { opacity: 1, transform: "none" }], { ...mola, delay: passo ? Math.min(i, 6) * passo.duration / 6 : 0, fill: "backwards" });
    });
    return parar;
}
/** O mesmo, como `ref` do grupo: a função é uma só (fora do componente), e o React a chama só quando o grupo NASCE. */
export const refDaPasta = (el) => abrirPasta(el);
/**
 * A VARIAÇÃO DO `KPI` QUE ENTRA DO LADO DO NÚMERO. Quando a variação muda, ela chega do lado para onde o número andou (de
 * baixo, se subiu; de cima, se desceu), saindo do borrão, e a largura da pílula acompanha com a mola suave. Desenha o
 * mesmo `<small>` de antes.
 */
export function TendenciaQueEntra({ chave, direcao, className, children }) {
    const ref = useRef(null);
    const antes = useRef(chave);
    useLarguraComMola(ref, chave);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = chave;
        const el = ref.current;
        if (de === chave || !el || !podeAnimar(el))
            return;
        const mola = molaDoToken(el, "smooth");
        if (!mola)
            return;
        const lado = direcao === "down" ? "-1" : "1";
        el.animate([{ transform: `translateY(calc(var(--space-2) * ${lado}))`, opacity: 0, filter: "blur(5px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], mola);
    }, [chave]);
    return _jsx("small", { ref: ref, className: className, children: children });
}
/**
 * A LINHA DO TEMPO QUE RECEBE O NOVO. Quando chegam itens no topo (a novidade), eles sobem do borrão e os de baixo descem,
 * com a mola suave, até o lugar novo; quando chegam no fim, só eles sobem. Os itens são comparados pelo texto (a chave do
 * item é a posição, e a posição de todos muda quando um chega no topo). Desenha a mesma `<ol>` de antes.
 */
export function TrilhaQueRecebe({ className, estilo, children }) {
    const ref = useRef(null);
    // A TRILHA SE DESENHA (o lote 151): na primeira vez que cada item aparece, o ponto entra e o trilho se desenha
    useTrilhaQueSeDesenha(ref);
    const antes = useRef(null);
    useLayoutEffect(() => {
        const ol = ref.current;
        if (!ol)
            return;
        const itens = [...ol.children];
        const textos = itens.map(i => i.textContent ?? "");
        const de = antes.current;
        antes.current = textos;
        if (!de || textos.length <= de.length || !jaMexeu() || !podeAnimar(ol))
            return;
        const k = textos.length - de.length;
        const noTopo = de.every((t, i) => t === textos[i + k]), noFim = de.every((t, i) => t === textos[i]);
        if (noTopo) {
            const novos = itens.slice(0, k);
            const altura = itens[k].offsetTop - itens[0].offsetTop;
            novos.forEach(n => subirDoBorrao(n));
            const mola = molaDoToken(ol, "smooth");
            if (!mola)
                return;
            for (const resto of itens.slice(k))
                resto.animate([{ transform: `translateY(${-altura}px)` }, { transform: "none" }], mola);
        }
        else if (noFim)
            itens.slice(de.length).forEach(n => subirDoBorrao(n));
    });
    return _jsx("ol", { ref: ref, className: className, "data-timeline-style": estilo, children: children });
}
