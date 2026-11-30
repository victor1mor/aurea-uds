import React from "react";
/** Uma aba do `CodeBlock` em abas: o nome (o "npm"), o código e, se for outra, a língua dele. */
export interface CodeBlockTab {
    label: string;
    code: string;
    language?: string;
}
/** Um pedaço de uma linha de código, com a classe da cor (`tok-keyword`, `tok-string`…) quando tem cor. */
export interface CodeToken {
    text: string;
    className?: string;
}
/** Uma linha de código: os pedaços, na ordem. */
export type CodeLine = CodeToken[];
/** Quem colore: recebe o código e a língua e devolve as linhas, ou `null` quando não conhece a língua. O da Aurea é o
 *  `highlightCode` de `@aurea-uds/react/code-highlight`. */
export type CodeHighlighter = (code: string, language: string) => CodeLine[] | null;
/** As linhas da diferença: as que entraram (`added`, o fundo verde e o "+") e as que saíram (`removed`, o vermelho e o
 *  "−"). Os números contam de 1, como os da coluna `lineNumbers`. */
export interface CodeBlockDiff {
    added?: number[];
    removed?: number[];
}
export declare function CodeBlock({ children, language, copyable, preview, previewLayout, lineNumbers, highlight, tabs, filename, wrap, highlightedLines, diff, maxLines, className }: {
    children?: string;
    language?: string;
    copyable?: boolean;
    /** A linha longa desce em vez de rolar para o lado. Com `lineNumbers`, a continuação começa embaixo do código. Sem ela,
     *  o bloco com `filename` desce e o outro rola; `wrap={false}` faz o bloco com `filename` rolar. */
    wrap?: boolean;
    /** As linhas destacadas (contam de 1): o fundo leve na cor da marca e o traço no começo. */
    highlightedLines?: number[];
    /** As linhas que entraram e as que saíram: o fundo verde com "+" e o vermelho com "−". O sinal não entra no texto
     *  copiado; o leitor de tela ouve "Added line" e "Removed line". */
    diff?: CodeBlockDiff;
    /** Com mais linhas do que isso, o código vem recolhido nessas linhas, com o "Expand code" no pé. */
    maxLines?: number;
    /** O nome do arquivo na cabeça do bloco; com ele, o "Copy" é escrito e a linha longa desce. */
    filename?: React.ReactNode;
    /** A prévia viva do código: com ela, o bloco vira a caixa de exemplo, com as abas Prévia | Código. */
    preview?: React.ReactNode;
    /** Com `preview`: `tabs` (as abas Prévia | Código, o padrão) ou `stacked` (a peça em cima e o código embaixo; mais de 5
     *  linhas, recolhido com o "Expand code" — ADR-0089). */
    previewLayout?: "tabs" | "stacked";
    /** Mostra o número de cada linha à esquerda. O número não entra no texto copiado nem é lido pelo leitor de tela. */
    lineNumbers?: boolean;
    /** Colore o código. Passe o `highlightCode` de `@aurea-uds/react/code-highlight` (os analisadores são peer opcional). */
    highlight?: CodeHighlighter;
    /** As alternativas do mesmo passo, em abas (o comando de instalar em npm, pnpm, yarn e bun): a fileira em cima, dentro
     *  da caixa, e um código por aba. Com `tabs`, o `children` não é lido. */
    tabs?: CodeBlockTab[];
    className?: string;
}): React.JSX.Element;
