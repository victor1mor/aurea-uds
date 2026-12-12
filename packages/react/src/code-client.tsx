"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React from "react";
import {cx, useAureaStrings} from "./internal.js";
import {Icon} from "./system.js";
import {useAlturaComMola, TextoQueTroca} from "./vida-client.js";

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
function CaixaEmpilhada({preview,codigo,linhas,className}:{preview:React.ReactNode;codigo:React.ReactNode;linhas:number;className?:string}){
  const s=useAureaStrings();
  const id=React.useId();
  const [aberto,setAberto]=React.useState(false);
  const dobra=linhas>5;
  return <div className={cx("demo code-preview demo-stacked",className)} data-collapsed={dobra&&!aberto?"":undefined} data-expanded={dobra&&aberto?"":undefined}>
    <div className="demo-panel" data-panel="preview">{preview}</div>
    <div className="demo-panel demo-code" data-panel="code" id={`${id}-code`}>{codigo}
      {dobra&&<button type="button" className="btn btn-tertiary btn-sm demo-stacked-toggle" aria-expanded={aberto} aria-controls={`${id}-code`}
        onClick={()=>setAberto(!aberto)}>{aberto?s.codeBlockCollapse:s.codeBlockExpand}</button>}</div>
  </div>;
}
function CaixaDeExemplo({preview,codigo,className}:{preview:React.ReactNode;codigo:React.ReactNode;className?:string}){
  const s=useAureaStrings();
  const id=React.useId();
  const [aba,setAba]=React.useState<"preview"|"code">("preview");
  const refPrevia=React.useRef<HTMLButtonElement>(null), refCodigo=React.useRef<HTMLButtonElement>(null);
  const ir=(a:"preview"|"code")=>{setAba(a);(a==="preview"?refPrevia:refCodigo).current?.focus()};
  const tecla=(e:React.KeyboardEvent<HTMLButtonElement>)=>{
    if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;
    e.preventDefault();
    ir(e.key==="Home"?"preview":e.key==="End"?"code":aba==="preview"?"code":"preview");
  };
  const botao=(a:"preview"|"code",rotulo:string)=><button type="button" role="tab" id={`${id}-${a}`} ref={a==="preview"?refPrevia:refCodigo}
    className={aba===a?"active":undefined} aria-selected={aba===a} aria-controls={`${id}-${a}-panel`} tabIndex={aba===a?0:-1}
    onClick={()=>setAba(a)} onKeyDown={tecla}>{rotulo}</button>;
  // `data-aurea-managed`: a fileira é do React, e o `aurea.js` do core não mexe nela — sem a marca, a seta andava duas vezes
  // (a escolhida ia para Code e o foco voltava para Preview; a auditoria da Codex, lote C2, 11/12/2026).
  return <div className={cx("demo code-preview",className)}>
    <div className="demo-tabs"><div className="segmented" role="tablist" data-aurea-managed="">{botao("preview",s.codeBlockPreview)}{botao("code",s.codeBlockCode)}</div></div>
    <div className="demo-panel" data-panel="preview" role="tabpanel" id={`${id}-preview-panel`} aria-labelledby={`${id}-preview`} tabIndex={0} hidden={aba!=="preview"}>{preview}</div>
    <div className="demo-panel demo-code" data-panel="code" role="tabpanel" id={`${id}-code-panel`} aria-labelledby={`${id}-code`} tabIndex={0} hidden={aba!=="code"}>{codigo}</div>
  </div>;
}
/** Uma aba do `CodeBlock` em abas: o nome (o "npm"), o código e, se for outra, a língua dele. */
export interface CodeBlockTab{label:string;code:string;language?:string}
// O CÓDIGO EM ABAS (bloco 1, o 3-A — 23/10/2026): as alternativas do MESMO passo, uma de cada vez — o comando de instalar
// em npm, pnpm, yarn e bun, como na documentação da referência (a fileira em cima, dentro da caixa do código). O estado é
// do React; os painéis levam `data-aurea-tabpanel` para o `aurea.js` do core trocar também na página que não acende (o
// site estático). A tecla para aqui (`stopPropagation`): com os dois na página, a seta andaria duas abas.
function CodigoEmAbas({tabs,language,copyable,highlight,wrap,className}:{tabs:CodeBlockTab[];language:string;copyable?:boolean;highlight?:CodeHighlighter;wrap?:boolean;className?:string}){
  const s=useAureaStrings();
  const id=React.useId();
  const [aba,setAba]=React.useState(0);
  const refs=React.useRef<(HTMLButtonElement|null)[]>([]);
  const ir=(i:number)=>{setAba(i);refs.current[i]?.focus()};
  const tecla=(e:React.KeyboardEvent<HTMLButtonElement>)=>{
    const n=tabs.length;
    if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    ir(e.key==="Home"?0:e.key==="End"?n-1:e.key==="ArrowRight"?(aba+1)%n:(aba-1+n)%n);
  };
  return <div className={cx("code-tabs",className)}>
    <div className="code-tabs-list" role="tablist" aria-label={s.tabsLabel}>{tabs.map((t,i)=><button key={t.label} type="button" role="tab"
      id={`${id}-${i}`} ref={el=>{refs.current[i]=el}} className={cx("code-tab",aba===i&&"active")} aria-selected={aba===i}
      aria-controls={`${id}-${i}-panel`} tabIndex={aba===i?0:-1} onClick={()=>setAba(i)} onKeyDown={tecla}>{t.label}</button>)}</div>
    {tabs.map((t,i)=><div key={t.label} role="tabpanel" id={`${id}-${i}-panel`} aria-labelledby={`${id}-${i}`} data-aurea-tabpanel=""
      hidden={aba!==i}><CodeBlock language={t.language??language} copyable={copyable} highlight={highlight} wrap={wrap}>{t.code}</CodeBlock></div>)}
  </div>;
}
/** Um pedaço de uma linha de código, com a classe da cor (`tok-keyword`, `tok-string`…) quando tem cor. */
export interface CodeToken{text:string;className?:string}
/** Uma linha de código: os pedaços, na ordem. */
export type CodeLine=CodeToken[];
/** Quem colore: recebe o código e a língua e devolve as linhas, ou `null` quando não conhece a língua. O da Aurea é o
 *  `highlightCode` de `@aurea-uds/react/code-highlight`. */
export type CodeHighlighter=(code:string,language:string)=>CodeLine[]|null;
// lineNumbers e highlight (lote V, 20/10/2026): as linhas viram um <span class="code-line"> cada, com o "\n" entre
// elas — o texto do bloco continua IGUAL ao código (copiar com o mouse traz o mesmo texto), e o número é desenhado pelo
// CSS, sem entrar no texto nem no leitor de tela. Sem as duas, a marcação é a de antes, sem mudar nada.
// O "\n" do fim (o código que termina em quebra de linha) não vira uma linha numerada e vazia: ele sai depois da última.
function linhasDoCodigo(codigo:string,language:string,highlight?:CodeHighlighter):CodeLine[]{
  const linhas=highlight?.(codigo,language)??codigo.split("\n").map(l=>l===""?[]:[{text:l}]);
  return codigo.endsWith("\n")&&linhas.length>1&&linhas[linhas.length-1]!.length===0?linhas.slice(0,-1):linhas;
}
// `filename` (o site B, aprovado pela bancada em 01/11/2026, o item 6 — "Ícone + nome"): a CABEÇA do arquivo — o nome do
// arquivo à esquerda e, com `copyable`, o "Copy" ESCRITO (o botão secundário, com o ícone antes do nome; vira "Copied").
// O bloco vira o cartão (canto 22, a cor do cartão) e a linha longa DESCE em vez de rolar. Sem `filename`, o de sempre.
/** As linhas da diferença: as que entraram (`added`, o fundo verde e o "+") e as que saíram (`removed`, o vermelho e o
 *  "−"). Os números contam de 1, como os da coluna `lineNumbers`. */
export interface CodeBlockDiff{added?:number[];removed?:number[]}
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
export function CodeBlock({children,language="text",copyable,preview,previewLayout="tabs",lineNumbers,highlight,tabs,filename,wrap,highlightedLines,diff,maxLines,className}:{children?:string;language?:string;copyable?:boolean;
  /** A linha longa desce em vez de rolar para o lado. Com `lineNumbers`, a continuação começa embaixo do código. Sem ela,
   *  o bloco com `filename` desce e o outro rola; `wrap={false}` faz o bloco com `filename` rolar. */
  wrap?:boolean;
  /** As linhas destacadas (contam de 1): o fundo leve na cor da marca e o traço no começo. */
  highlightedLines?:number[];
  /** As linhas que entraram e as que saíram: o fundo verde com "+" e o vermelho com "−". O sinal não entra no texto
   *  copiado; o leitor de tela ouve "Added line" e "Removed line". */
  diff?:CodeBlockDiff;
  /** Com mais linhas do que isso, o código vem recolhido nessas linhas, com o "Expand code" no pé. */
  maxLines?:number;
  /** O nome do arquivo na cabeça do bloco; com ele, o "Copy" é escrito e a linha longa desce. */
  filename?:React.ReactNode;
  /** A prévia viva do código: com ela, o bloco vira a caixa de exemplo, com as abas Prévia | Código. */
  preview?:React.ReactNode;
  /** Com `preview`: `tabs` (as abas Prévia | Código, o padrão) ou `stacked` (a peça em cima e o código embaixo; mais de 5
   *  linhas, recolhido com o "Expand code" — ADR-0089). */
  previewLayout?:"tabs"|"stacked";
  /** Mostra o número de cada linha à esquerda. O número não entra no texto copiado nem é lido pelo leitor de tela. */
  lineNumbers?:boolean;
  /** Colore o código. Passe o `highlightCode` de `@aurea-uds/react/code-highlight` (os analisadores são peer opcional). */
  highlight?:CodeHighlighter;
  /** As alternativas do mesmo passo, em abas (o comando de instalar em npm, pnpm, yarn e bun): a fileira em cima, dentro
   *  da caixa, e um código por aba. Com `tabs`, o `children` não é lido. */
  tabs?:CodeBlockTab[];
  className?:string}){
// Os hooks ANTES de todo `return` (auditoria externa, 05/11/2026): moravam depois dos três retornos da caixa e dos dois do
// bloco sem cópia, e trocar `copyable` entre renderizações mudava a ordem dos hooks — o React avisava e o "copiado" se
// perdia. Regra dos hooks do React: mesma ordem, em toda renderização.
const s=useAureaStrings();
const id=React.useId();
const [copiado,setCopiado]=React.useState(false);
const [aberto,setAberto]=React.useState(false);
// ABRIR E RECOLHER COM MOLA (o lote 138a, o 1.0-G): a altura do código vai da recolhida à inteira (e de volta) com a mola
// suave, e o texto do botão troca (só as letras que mudam sobem). Com menos movimento, de uma vez.
const codigo=React.useRef<HTMLPreElement|null>(null);
useAlturaComMola(codigo,aberto);
if(tabs&&tabs.length>0)return <CodigoEmAbas tabs={tabs} language={language} copyable={copyable} highlight={highlight} wrap={wrap} className={className}/>;
if(preview!==undefined&&previewLayout==="stacked")return <CaixaEmpilhada preview={preview} className={className} linhas={(children??"").split("\n").length}
  codigo={<CodeBlock language={language} copyable={copyable} lineNumbers={lineNumbers} highlight={highlight} wrap={wrap} highlightedLines={highlightedLines} diff={diff}>{children}</CodeBlock>}/>;
if(preview!==undefined)return <CaixaDeExemplo preview={preview} className={className}
  codigo={<CodeBlock language={language} copyable={copyable} lineNumbers={lineNumbers} highlight={highlight} wrap={wrap} highlightedLines={highlightedLines} diff={diff} maxLines={maxLines}>{children}</CodeBlock>}/>;
// tabIndex no <pre>: `.code-block` é `overflow:auto` por construção, então é REGIÃO ROLÁVEL
// e não tem nada focável dentro — quem navega por teclado não alcança o código que passa da
// largura. É a regra `scrollable-region-focusable` do axe, e o mesmo defeito que o painel de
// demo do catálogo já tinha corrigido em 30/07/2026 no lado dele; aqui, na biblioteca, ele
// seguia aberto e só não aparecia porque nenhuma linha era comprida o bastante. Quem o achou
// foi o `catalog-sweep` em 10/08/2026, quando o bloco do I1 fez a linha de import crescer.
children??="";
const added=new Set(diff?.added??[]),removed=new Set(diff?.removed??[]),destacadas=new Set(highlightedLines??[]);
const temDiff=added.size+removed.size>0;
const marcadas=temDiff||destacadas.size>0;
const linhas=lineNumbers||highlight||marcadas?linhasDoCodigo(children,language,highlight):null;
const colorido=linhas!=null&&highlight!=null&&linhas.some(l=>l.some(p=>p.className));
// Recolhe só quando passa do número: com menos linhas, nada muda (nem o botão aparece).
const dobra=maxLines!=null&&maxLines>0&&linhasDoCodigo(children,language).length>maxLines;
// Os algarismos da última linha: a coluna do número tem a largura deles (99 → 2, 100 → 3).
const estilo=lineNumbers&&linhas||dobra?{...(lineNumbers&&linhas?{"--code-line-digits":String(linhas.length).length}:{}),...(dobra?{"--code-max-lines":maxLines}:{})} as React.CSSProperties:undefined;
const estado=(n:number)=>added.has(n)?"added":removed.has(n)?"removed":destacadas.has(n)?"highlighted":undefined;
const pre=<pre ref={dobra?codigo:undefined} id={dobra?`${id}-code`:undefined} className={cx("code-block",lineNumbers&&"code-block-numbered",colorido&&"code-block-highlighted",marcadas&&"code-block-marked",
  temDiff&&"code-block-diff",wrap===true&&"code-block-wrapped",wrap===false&&filename!=null&&"code-block-nowrap",dobra&&(aberto?"code-block-expanded":"code-block-collapsed"),
  !copyable&&filename==null&&!dobra&&className)} style={estilo} data-language={language} tabIndex={0}><code>{linhas
  ?<>{linhas.map((l,i)=>{const st=estado(i+1);return <React.Fragment key={i}><span className="code-line" data-line={st}
    data-label={st==="added"?s.codeBlockLineAdded:st==="removed"?s.codeBlockLineRemoved:undefined}>{l.map((p,j)=>p.className?<span key={j} className={p.className}>{p.text}</span>:p.text)}</span>{i<linhas.length-1?"\n":null}</React.Fragment>})}{children.endsWith("\n")?"\n":null}</>
  :children}</code></pre>;
const botaoDobra=dobra?<button type="button" className="btn btn-tertiary btn-sm code-block-toggle" aria-expanded={aberto} aria-controls={`${id}-code`}
  onClick={()=>setAberto(!aberto)}><TextoQueTroca>{aberto?s.codeBlockCollapse:s.codeBlockExpand}</TextoQueTroca>
  {/* a seta (o lote 152): aponta para baixo recolhido e gira para cima aberto, com a mola firme (no CSS) */}
  <Icon name="caret-down" size="sm" className="code-block-toggle-caret"/></button>:null;
if(!copyable&&filename==null)return dobra?<div className={cx("code-block-fold",className)}>{pre}{botaoDobra}</div>:pre;
if(!copyable)return <div className={cx("code-block-wrap","code-block-file",dobra&&"code-block-fold",className)}><div className="code-block-head"><span className="code-block-title">{filename}</span></div>{pre}{botaoDobra}</div>;
// 0.28.0: o "copiado" é dito ao leitor de tela. Com o `aurea.js` na página, é ele quem diz (pelo
// texto do `data-aurea-copy-done`, na língua do app); sem ele, a região de status daqui.
const onCopy=(e:React.MouseEvent<HTMLButtonElement>)=>{e.stopPropagation();const vanilla=(window as any).Aurea;
  if(vanilla?.copy){vanilla.copy(e.currentTarget);return}
  // Sem área de transferência (ou sem promessa), não há o que avisar — e não pode quebrar o clique.
  const copia=navigator.clipboard?.writeText(children);if(typeof copia?.then!=="function")return;
  // O "copiado" fica 2 s (o lote 117, 27/11/2026 — o Victor: "Aprovo 2 segundos"; 3 de 4 referências). Era 1,5 s. O mesmo no `aurea.js`.
  void copia.then(()=>{setCopiado(true);setTimeout(()=>setCopiado(false),2000)},()=>{})};
if(filename!=null)return <div className={cx("code-block-wrap","code-block-file",dobra&&"code-block-fold",className)} data-aurea-copy-scope>
<span className="sr-only" role="status" aria-live="polite">{copiado?s.copied:""}</span>
<div className="code-block-head"><span className="code-block-title">{filename}</span>
<button type="button" className={cx("btn btn-secondary copy-code-text",copiado&&"is-done")} data-aurea-copy data-aurea-copy-done={s.copied} onClick={onCopy}>
<Icon name="copy" size="sm" className="c-copy"/><Icon name="check" size="sm" className="c-done"/><span className="c-copy">{s.copy}</span><span className="c-done">{s.copied}</span></button></div>
{pre}{botaoDobra}</div>;
return <div className={cx("code-block-wrap",dobra&&"code-block-fold",className)} data-aurea-copy-scope>
<span className="sr-only" role="status" aria-live="polite">{copiado?s.copied:""}</span>
<button type="button" className={cx("btn btn-icon btn-ghost copy-code",copiado&&"is-done")} data-aurea-copy data-aurea-copy-done={s.copied} aria-label={s.copyCode} onClick={onCopy}>
<Icon name="copy" size="sm" className="c-copy"/><Icon name="check" size="sm" className="c-done"/></button>
{pre}{botaoDobra}</div>
}

// A pele do log é de TRÊS colunas — hora, nível, texto — e o componente emitia DUAS. Medido no
// item E13 (07/08/2026), com só o core: o texto caía na coluna do NÍVEL, 72px de largura, e a
// prop `level` não pintava nada, porque o core estiliza `.log-level.error` (um elemento) e o
// componente escrevia `log-error` (no container). Gate nenhum via: o check 18 só enxerga classe
// LITERAL, e `log-${level}` é template; o check 15 dava a classe por produzível pelo mesmo
// motivo, via prefixo. É o achado A6 outra vez — a regra do core servia a `apps/docs/index.html`,
// escrito à mão com as três partes, e a biblioteca pagava a conta.
// A célula do nível é SEMPRE renderizada, mesmo vazia: sem ela a linha sem `level` volta a ter
// dois filhos e o texto volta para a coluna estreita.
