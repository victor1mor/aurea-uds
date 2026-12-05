"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// AS PEÇAS DE CONTEÚDO COM VIDA — o lote 138a (o 1.0-G, a onda 3; ADR-0096). O `Badge`, o `Chip` e o `AvatarGroup` moram
// no `markup.tsx`, que é de servidor e não tem hook; a parte deles que se mexe mora aqui, num componente de cliente que
// desenha EXATAMENTE a marcação de antes (a mesma classe, o mesmo texto) e só acrescenta o movimento quando algo muda
// depois de montado. Na primeira vez, nada se move; com menos movimento, ou sem a folha da Aurea, também não
// (`podeAnimar`, a mesma pergunta das outras peças com vida).
//
// Um arquivo só deste lote, e não o fim do `vida-client.tsx`, porque três lotes acrescentam lá ao mesmo tempo.
import React, { useLayoutEffect, useRef, useState } from "react";
import { molaDoToken, podeAnimar, tempoDaFolha, useLarguraComMola, NumeroQueRola, TextoQueTroca } from "./vida-client.js";
/**
 * O TEXTO DO SELO QUE TROCA. O texto novo sobe do borrão (só as letras que mudaram, o `TextoQueTroca`), o número rola
 * (o `NumeroQueRola`, o mesmo do `KPI`), e a largura do selo acompanha com a mola suave. A caixa `.badge-label` não tem
 * caixa (`display:contents`): o selo se desenha igual ao de antes.
 */
export function SeloQueTroca({ children, rola }) {
    const texto = useRef(null);
    // O selo é o pai do texto. Lido no desenho, como o `useLarguraComMola` lê a largura de antes: o pai de agora é o da
    // troca anterior, e é dele a largura que a mola parte.
    const selo = useRef(null);
    selo.current = texto.current?.parentElement ?? null;
    useLarguraComMola(selo, children);
    return _jsx("span", { ref: el => { texto.current = el; selo.current = el?.parentElement ?? null; }, className: "badge-label", children: rola ? _jsx(NumeroQueRola, { children: children }) : _jsx(TextoQueTroca, { children: children }) });
}
/**
 * O SELO PRESO QUE ENTRA E SAI. Quando o selo aparece (o contador sai do zero, o ponto acende), ele cresce do canto com a
 * mola firme — passa 1,5% e assenta; quando some, encolhe e apaga no tempo curto (sai mais rápido do que entra), e só
 * então deixa a página. Montado já com o selo, nada se move.
 */
export function AncoraDoSelo({ children, selo }) {
    const raiz = useRef(null);
    const tinha = useRef(!!selo);
    const ultimo = useRef(selo);
    const [saindo, setSaindo] = useState(null);
    if (selo)
        ultimo.current = selo;
    useLayoutEffect(() => {
        const antes = tinha.current;
        tinha.current = !!selo;
        const el = raiz.current;
        if (antes === !!selo || !el)
            return;
        if (selo) {
            setSaindo(null);
            const s = el.querySelector(":scope > .badge-overlay");
            if (!podeAnimar(s))
                return;
            const t = molaDoToken(s, "firm");
            if (!t)
                return;
            s.animate([{ scale: "0", opacity: 0 }, { scale: "1", opacity: 1 }], t);
        }
        else if (podeAnimar(el) && ultimo.current)
            setSaindo(ultimo.current);
    }, [!!selo]);
    useLayoutEffect(() => {
        const el = raiz.current;
        if (!saindo || !el)
            return;
        const s = el.querySelector(":scope > .badge-overlay");
        const t = s ? tempoDaFolha(s, "fast", "standard") : null;
        if (!s || !t) {
            setSaindo(null);
            return;
        }
        const a = s.animate([{ scale: "1", opacity: 1 }, { scale: "0", opacity: 0 }], { ...t, fill: "forwards" });
        let vivo = true;
        a.finished.then(() => { if (vivo)
            setSaindo(null); }, () => { });
        return () => { vivo = false; a.cancel(); };
    }, [saindo]);
    return _jsxs("span", { ref: raiz, className: "badge-anchor", children: [children, selo ?? (saindo && React.cloneElement(saindo, { "data-leaving": "" }))] });
}
/**
 * A PILHA DE RETRATOS QUE ABRE E FECHA A VAGA (o `AvatarGroup`). Quem entra cresce de metade e aparece; quem fica desliza
 * do lugar de antes ao novo (os que estavam depois de quem saiu andam para fechar a vaga), os dois com a mola suave. O
 * "+N" rola. Desenha a mesma `<div role="group">` de antes.
 */
export function PilhaDeRetratos({ children, className, label }) {
    const raiz = useRef(null);
    // As posições de antes, lidas no desenho (antes de o React trocar os filhos): cada retrato pelo próprio elemento.
    const antes = useRef(null);
    const el0 = raiz.current;
    if (el0) {
        const m = new Map();
        for (const f of Array.from(el0.children))
            m.set(f, f.getBoundingClientRect().left);
        antes.current = m;
    }
    const montou = useRef(false);
    useLayoutEffect(() => {
        const el = raiz.current, velhas = antes.current;
        antes.current = null;
        if (!montou.current) {
            montou.current = true;
            return;
        }
        if (!el || !velhas || !podeAnimar(el))
            return;
        const t = molaDoToken(el, "smooth");
        if (!t)
            return;
        for (const f of Array.from(el.children)) {
            const x0 = velhas.get(f);
            if (x0 === undefined) {
                f.animate([{ scale: ".5", opacity: 0 }, { scale: "1", opacity: 1 }], t);
                continue;
            }
            const dx = x0 - f.getBoundingClientRect().left;
            if (Math.abs(dx) > 0.5)
                f.animate([{ translate: `${dx}px 0` }, { translate: "0 0" }], t);
        }
    });
    // O NOME SOB O MOUSE (o lote 152): com o mouse num retrato, ele vem para a frente inteiro (no CSS) e o nome aparece num
    // balão acima dele — o texto alternativo da foto, ou o nome do retrato sem foto. O balão repete o que o leitor de tela já
    // ouve no retrato, então é `aria-hidden`. Só onde há mouse; o toque não acende nada.
    const [dica, setDica] = useState(null);
    const aoPassar = (e) => {
        if (e.pointerType !== "mouse")
            return;
        const av = e.target.closest?.(".avatar:not(.avatar-count)");
        const el = raiz.current;
        if (!av || !el || !el.contains(av)) {
            setDica(null);
            return;
        }
        const nome = (av.querySelector("img")?.getAttribute("alt") || av.getAttribute("aria-label") || av.getAttribute("title") || av.textContent || "").trim();
        if (!nome) {
            setDica(null);
            return;
        }
        const r = av.getBoundingClientRect(), g = el.getBoundingClientRect();
        setDica(d => d && d.nome === nome ? d : { nome, x: r.left - g.left + r.width / 2 });
    };
    return _jsxs("div", { ref: raiz, role: "group", "aria-label": label, className: className, onPointerOver: aoPassar, onPointerLeave: () => setDica(null), children: [children, dica && _jsx("span", { className: "avatar-group-tip", "aria-hidden": "true", style: { left: `${dica.x}px` }, children: dica.nome })] });
}
