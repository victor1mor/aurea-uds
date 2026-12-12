"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React from "react";
import { cx, useAureaStrings } from "./internal.js";
import { Icon } from "./system.js";
import { useAlturaComMola, TextoQueTroca } from "./vida-client.js";
// copyable: o gatilho é marcado com data-aurea-copy e o COMPORTAMENTO mora no aurea.js do
// core (uma implementação para React e para HTML puro). O onClick daqui atende quem só
// carrega o pacote React; ele para a propagação pro core não copiar duas vezes.
// DOC-02 (0.32.0): a CAIXA DE EXEMPLO do site da Aurea virou o `preview` do `CodeBlock` — as abas
// Prévia | Código (o controle segmentado ocupando a largura), a prévia no fundo afundado e o código sem
// moldura. É a caixa do site de hoje (decisão do Victor, 06/10/2026: a da Aurea, não a da referência),
// agora no pacote, para o site usar só peças da Aurea. O teclado é o das abas do APG: setas, Home e End.
// Sem o `aurea.js` na página — quem troca a aba é o React.
// A CAIXA EMPILHADA (`previewLayout="stacked"`, ADR-0089): a peça em cima e o código embaixo, sem as abas; mais de 5
// linhas, o código vem recolhido com o "Expand code".
function CaixaEmpilhada({ preview, codigo, linhas, className }) {
    const s = useAureaStrings();
    const id = React.useId();
    const [aberto, setAberto] = React.useState(false);
    const dobra = linhas > 5;
    return _jsxs("div", { className: cx("demo code-preview demo-stacked", className), "data-collapsed": dobra && !aberto ? "" : undefined, "data-expanded": dobra && aberto ? "" : undefined, children: [_jsx("div", { className: "demo-panel", "data-panel": "preview", children: preview }), _jsxs("div", { className: "demo-panel demo-code", "data-panel": "code", id: `${id}-code`, children: [codigo, dobra && _jsx("button", { type: "button", className: "btn btn-tertiary btn-sm demo-stacked-toggle", "aria-expanded": aberto, "aria-controls": `${id}-code`, onClick: () => setAberto(!aberto), children: aberto ? s.codeBlockCollapse : s.codeBlockExpand })] })] });
}
function CaixaDeExemplo({ preview, codigo, className }) {
    const s = useAureaStrings();
    const id = React.useId();
    const [aba, setAba] = React.useState("preview");
    const refPrevia = React.useRef(null), refCodigo = React.useRef(null);
    const ir = (a) => { setAba(a); (a === "preview" ? refPrevia : refCodigo).current?.focus(); };
    const tecla = (e) => {
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key))
            return;
        e.preventDefault();
        ir(e.key === "Home" ? "preview" : e.key === "End" ? "code" : aba === "preview" ? "code" : "preview");
    };
    const botao = (a, rotulo) => _jsx("button", { type: "button", role: "tab", id: `${id}-${a}`, ref: a === "preview" ? refPrevia : refCodigo, className: aba === a ? "active" : undefined, "aria-selected": aba === a, "aria-controls": `${id}-${a}-panel`, tabIndex: aba === a ? 0 : -1, onClick: () => setAba(a), onKeyDown: tecla, children: rotulo });
    // `data-aurea-managed`: a fileira é do React, e o `aurea.js` do core não mexe nela — sem a marca, a seta andava duas vezes
    // (a escolhida ia para Code e o foco voltava para Preview; a auditoria da Codex, lote C2, 11/12/2026).
    return _jsxs("div", { className: cx("demo code-preview", className), children: [_jsx("div", { className: "demo-tabs", children: _jsxs("div", { className: "segmented", role: "tablist", "data-aurea-managed": "", children: [botao("preview", s.codeBlockPreview), botao("code", s.codeBlockCode)] }) }), _jsx("div", { className: "demo-panel", "data-panel": "preview", role: "tabpanel", id: `${id}-preview-panel`, "aria-labelledby": `${id}-preview`, tabIndex: 0, hidden: aba !== "preview", children: preview }), _jsx("div", { className: "demo-panel demo-code", "data-panel": "code", role: "tabpanel", id: `${id}-code-panel`, "aria-labelledby": `${id}-code`, tabIndex: 0, hidden: aba !== "code", children: codigo })] });
}
// O CÓDIGO EM ABAS (bloco 1, o 3-A — 23/10/2026): as alternativas do MESMO passo, uma de cada vez — o comando de instalar
// em npm, pnpm, yarn e bun, como na documentação da referência (a fileira em cima, dentro da caixa do código). O estado é
// do React; os painéis levam `data-aurea-tabpanel` para o `aurea.js` do core trocar também na página que não acende (o
// site estático). A tecla para aqui (`stopPropagation`): com os dois na página, a seta andaria duas abas.
function CodigoEmAbas({ tabs, language, copyable, highlight, wrap, className }) {
    const s = useAureaStrings();
    const id = React.useId();
    const [aba, setAba] = React.useState(0);
    const refs = React.useRef([]);
    const ir = (i) => { setAba(i); refs.current[i]?.focus(); };
    const tecla = (e) => {
        const n = tabs.length;
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key))
            return;
        e.preventDefault();
        e.stopPropagation();
        ir(e.key === "Home" ? 0 : e.key === "End" ? n - 1 : e.key === "ArrowRight" ? (aba + 1) % n : (aba - 1 + n) % n);
    };
    return _jsxs("div", { className: cx("code-tabs", className), children: [_jsx("div", { className: "code-tabs-list", role: "tablist", "aria-label": s.tabsLabel, children: tabs.map((t, i) => _jsx("button", { type: "button", role: "tab", id: `${id}-${i}`, ref: el => { refs.current[i] = el; }, className: cx("code-tab", aba === i && "active"), "aria-selected": aba === i, "aria-controls": `${id}-${i}-panel`, tabIndex: aba === i ? 0 : -1, onClick: () => setAba(i), onKeyDown: tecla, children: t.label }, t.label)) }), tabs.map((t, i) => _jsx("div", { role: "tabpanel", id: `${id}-${i}-panel`, "aria-labelledby": `${id}-${i}`, "data-aurea-tabpanel": "", hidden: aba !== i, children: _jsx(CodeBlock, { language: t.language ?? language, copyable: copyable, highlight: highlight, wrap: wrap, children: t.code }) }, t.label))] });
}
// lineNumbers e highlight (lote V, 20/10/2026): as linhas viram um <span class="code-line"> cada, com o "\n" entre
// elas — o texto do bloco continua IGUAL ao código (copiar com o mouse traz o mesmo texto), e o número é desenhado pelo
// CSS, sem entrar no texto nem no leitor de tela. Sem as duas, a marcação é a de antes, sem mudar nada.
// O "\n" do fim (o código que termina em quebra de linha) não vira uma linha numerada e vazia: ele sai depois da última.
function linhasDoCodigo(codigo, language, highlight) {
    const linhas = highlight?.(codigo, language) ?? codigo.split("\n").map(l => l === "" ? [] : [{ text: l }]);
    return codigo.endsWith("\n") && linhas.length > 1 && linhas[linhas.length - 1].length === 0 ? linhas.slice(0, -1) : linhas;
}
// AS TRÊS VARIAÇÕES (o lote 125, 30/11/2026 — a AUD-1, grupo 1; a bancada, o Victor: "Aprovo as três"), pelos nomes da
// maioria das referências, lidos no código publicado delas:
// - `wrap`: a linha longa DESCE em vez de rolar (4 de 5 deixam escolher). Com o número, a continuação começa embaixo do
//   código, não embaixo do número. Sem `wrap`, o de sempre: o bloco com `filename` desce, o outro rola; `wrap={false}` faz
//   o bloco com `filename` rolar.
// - `highlightedLines` e `diff`: a linha marcada é uma faixa da largura do bloco (3 de 5). O destaque é o fundo leve na cor
//   da marca e o traço de 2 no começo; a diferença, o fundo verde ou vermelho e o sinal + ou −, que é desenho (não entra
//   no texto copiado) com o nome para o leitor de tela ("Added line"/"Removed line", no `AureaStrings`).
// - `maxLines`: com mais linhas do que isso, o código vem recolhido, sumindo num degradê, com o "Expand code" no pé (5 de
//   5) — o mesmo botão e o mesmo degradê da caixa empilhada (ADR-0089).
// Sem nenhuma das quatro, a marcação é a de antes, sem mudar nada.
export function CodeBlock({ children, language = "text", copyable, preview, previewLayout = "tabs", lineNumbers, highlight, tabs, filename, wrap, highlightedLines, diff, maxLines, className }) {
    // Os hooks ANTES de todo `return` (auditoria externa, 05/11/2026): moravam depois dos três retornos da caixa e dos dois do
    // bloco sem cópia, e trocar `copyable` entre renderizações mudava a ordem dos hooks — o React avisava e o "copiado" se
    // perdia. Regra dos hooks do React: mesma ordem, em toda renderização.
    const s = useAureaStrings();
    const id = React.useId();
    const [copiado, setCopiado] = React.useState(false);
    const [aberto, setAberto] = React.useState(false);
    // ABRIR E RECOLHER COM MOLA (o lote 138a, o 1.0-G): a altura do código vai da recolhida à inteira (e de volta) com a mola
    // suave, e o texto do botão troca (só as letras que mudam sobem). Com menos movimento, de uma vez.
    const codigo = React.useRef(null);
    useAlturaComMola(codigo, aberto);
    if (tabs && tabs.length > 0)
        return _jsx(CodigoEmAbas, { tabs: tabs, language: language, copyable: copyable, highlight: highlight, wrap: wrap, className: className });
    if (preview !== undefined && previewLayout === "stacked")
        return _jsx(CaixaEmpilhada, { preview: preview, className: className, linhas: (children ?? "").split("\n").length, codigo: _jsx(CodeBlock, { language: language, copyable: copyable, lineNumbers: lineNumbers, highlight: highlight, wrap: wrap, highlightedLines: highlightedLines, diff: diff, children: children }) });
    if (preview !== undefined)
        return _jsx(CaixaDeExemplo, { preview: preview, className: className, codigo: _jsx(CodeBlock, { language: language, copyable: copyable, lineNumbers: lineNumbers, highlight: highlight, wrap: wrap, highlightedLines: highlightedLines, diff: diff, maxLines: maxLines, children: children }) });
    // tabIndex no <pre>: `.code-block` é `overflow:auto` por construção, então é REGIÃO ROLÁVEL
    // e não tem nada focável dentro — quem navega por teclado não alcança o código que passa da
    // largura. É a regra `scrollable-region-focusable` do axe, e o mesmo defeito que o painel de
    // demo do catálogo já tinha corrigido em 30/07/2026 no lado dele; aqui, na biblioteca, ele
    // seguia aberto e só não aparecia porque nenhuma linha era comprida o bastante. Quem o achou
    // foi o `catalog-sweep` em 10/08/2026, quando o bloco do I1 fez a linha de import crescer.
    children ??= "";
    const added = new Set(diff?.added ?? []), removed = new Set(diff?.removed ?? []), destacadas = new Set(highlightedLines ?? []);
    const temDiff = added.size + removed.size > 0;
    const marcadas = temDiff || destacadas.size > 0;
    const linhas = lineNumbers || highlight || marcadas ? linhasDoCodigo(children, language, highlight) : null;
    const colorido = linhas != null && highlight != null && linhas.some(l => l.some(p => p.className));
    // Recolhe só quando passa do número: com menos linhas, nada muda (nem o botão aparece).
    const dobra = maxLines != null && maxLines > 0 && linhasDoCodigo(children, language).length > maxLines;
    // Os algarismos da última linha: a coluna do número tem a largura deles (99 → 2, 100 → 3).
    const estilo = lineNumbers && linhas || dobra ? { ...(lineNumbers && linhas ? { "--code-line-digits": String(linhas.length).length } : {}), ...(dobra ? { "--code-max-lines": maxLines } : {}) } : undefined;
    const estado = (n) => added.has(n) ? "added" : removed.has(n) ? "removed" : destacadas.has(n) ? "highlighted" : undefined;
    const pre = _jsx("pre", { ref: dobra ? codigo : undefined, id: dobra ? `${id}-code` : undefined, className: cx("code-block", lineNumbers && "code-block-numbered", colorido && "code-block-highlighted", marcadas && "code-block-marked", temDiff && "code-block-diff", wrap === true && "code-block-wrapped", wrap === false && filename != null && "code-block-nowrap", dobra && (aberto ? "code-block-expanded" : "code-block-collapsed"), !copyable && filename == null && !dobra && className), style: estilo, "data-language": language, tabIndex: 0, children: _jsx("code", { children: linhas
                ? _jsxs(_Fragment, { children: [linhas.map((l, i) => {
                            const st = estado(i + 1);
                            return _jsxs(React.Fragment, { children: [_jsx("span", { className: "code-line", "data-line": st, "data-label": st === "added" ? s.codeBlockLineAdded : st === "removed" ? s.codeBlockLineRemoved : undefined, children: l.map((p, j) => p.className ? _jsx("span", { className: p.className, children: p.text }, j) : p.text) }), i < linhas.length - 1 ? "\n" : null] }, i);
                        }), children.endsWith("\n") ? "\n" : null] })
                : children }) });
    const botaoDobra = dobra ? _jsxs("button", { type: "button", className: "btn btn-tertiary btn-sm code-block-toggle", "aria-expanded": aberto, "aria-controls": `${id}-code`, onClick: () => setAberto(!aberto), children: [_jsx(TextoQueTroca, { children: aberto ? s.codeBlockCollapse : s.codeBlockExpand }), _jsx(Icon, { name: "caret-down", size: "sm", className: "code-block-toggle-caret" })] }) : null;
    if (!copyable && filename == null)
        return dobra ? _jsxs("div", { className: cx("code-block-fold", className), children: [pre, botaoDobra] }) : pre;
    if (!copyable)
        return _jsxs("div", { className: cx("code-block-wrap", "code-block-file", dobra && "code-block-fold", className), children: [_jsx("div", { className: "code-block-head", children: _jsx("span", { className: "code-block-title", children: filename }) }), pre, botaoDobra] });
    // 0.28.0: o "copiado" é dito ao leitor de tela. Com o `aurea.js` na página, é ele quem diz (pelo
    // texto do `data-aurea-copy-done`, na língua do app); sem ele, a região de status daqui.
    const onCopy = (e) => {
        e.stopPropagation();
        const vanilla = window.Aurea;
        if (vanilla?.copy) {
            vanilla.copy(e.currentTarget);
            return;
        }
        // Sem área de transferência (ou sem promessa), não há o que avisar — e não pode quebrar o clique.
        const copia = navigator.clipboard?.writeText(children);
        if (typeof copia?.then !== "function")
            return;
        // O "copiado" fica 2 s (o lote 117, 27/11/2026 — o Victor: "Aprovo 2 segundos"; 3 de 4 referências). Era 1,5 s. O mesmo no `aurea.js`.
        void copia.then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 2000); }, () => { });
    };
    if (filename != null)
        return _jsxs("div", { className: cx("code-block-wrap", "code-block-file", dobra && "code-block-fold", className), "data-aurea-copy-scope": true, children: [_jsx("span", { className: "sr-only", role: "status", "aria-live": "polite", children: copiado ? s.copied : "" }), _jsxs("div", { className: "code-block-head", children: [_jsx("span", { className: "code-block-title", children: filename }), _jsxs("button", { type: "button", className: cx("btn btn-secondary copy-code-text", copiado && "is-done"), "data-aurea-copy": true, "data-aurea-copy-done": s.copied, onClick: onCopy, children: [_jsx(Icon, { name: "copy", size: "sm", className: "c-copy" }), _jsx(Icon, { name: "check", size: "sm", className: "c-done" }), _jsx("span", { className: "c-copy", children: s.copy }), _jsx("span", { className: "c-done", children: s.copied })] })] }), pre, botaoDobra] });
    return _jsxs("div", { className: cx("code-block-wrap", dobra && "code-block-fold", className), "data-aurea-copy-scope": true, children: [_jsx("span", { className: "sr-only", role: "status", "aria-live": "polite", children: copiado ? s.copied : "" }), _jsxs("button", { type: "button", className: cx("btn btn-icon btn-ghost copy-code", copiado && "is-done"), "data-aurea-copy": true, "data-aurea-copy-done": s.copied, "aria-label": s.copyCode, onClick: onCopy, children: [_jsx(Icon, { name: "copy", size: "sm", className: "c-copy" }), _jsx(Icon, { name: "check", size: "sm", className: "c-done" })] }), pre, botaoDobra] });
}
