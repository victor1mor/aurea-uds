// SEM `"use client"`, e a ausência é o ponto deste arquivo — item O1 do PLANO-1.0, decidido na
// [ADR-0026](../../../decisions/0026-marcacao-pura-e-de-servidor.md).
//
// O QUE ESTÁ AQUI: os componentes que não fazem NADA que exija o navegador. Sem hook, sem
// manipulador preso em JSX, sem motor de terceiro. `cx` mais marcação. A medição está em
// `node scripts/measure-boundary.mjs`, e ela é o motivo de o arquivo existir:
//
//   importar `Card` — uma <div> com uma classe — embarcava 9 módulos e 118,5 KB de JavaScript,
//   porque `layout.js` tem a diretiva e num framework de RSC a diretiva contamina o módulo
//   INTEIRO e o fecho transitivo dele. `Prose`, que também é uma <div>, custava 123,5 KB.
//
// A PROVA DE QUE ISSO SE RESOLVE JÁ ESTAVA NO REPOSITÓRIO: o `Accordion` mora no
// `disclosure.tsx`, que nunca teve a diretiva, e importá-lo custa **0,3 KB**. Mesma natureza do
// `Card`, três ordens de grandeza de diferença — e a única distinção era o arquivo em que cada um
// tinha caído na Fase 9.
//
// POR QUE UM MÓDULO NOVO E NÃO UM `.pure` POR CATEGORIA: o precedente é o `Kbd`, e ele já estava
// escrito no `MAP.md`. Ele mora no `internal.tsx` **por dependência** (o `Button` precisa dele) e
// a casa PÚBLICA dele é `/data-display`, que o reexporta. Aqui é a mesma regra em escala: o
// arquivo é onde a coisa mora, a categoria é o que a ficha declara, e as duas não precisam
// coincidir. A taxonomia do registry não muda, e nenhuma ficha muda.
//
// A API NÃO QUEBRA. Cada módulo de categoria reexporta os seus, então
// `@aurea-uds/react/layout` continua entregando `Card`. O que muda é o `index.tsx`: ele exporta
// estes nomes EXPLICITAMENTE daqui, e é isso — e só isso — que faz
// `import {Card} from "@aurea-uds/react"` chegar como componente de SERVIDOR. Sem a linha
// explícita o nome ainda existe, vindo do módulo de categoria, e volta a ser cliente sem que
// nada reprove. O check 35 cobra a linha, e foi provado contra esse defeito exato.
//
// LIMITE DECLARADO: pelo subpath da categoria (`@aurea-uds/react/layout`) o `Card` continua
// vindo de um módulo com a diretiva, porque o `AppShell` mora lá e a diretiva é do ARQUIVO. Quem
// renderiza no servidor por SEO deve importar do barril. Separar cada categoria em duas entradas
// resolveria também esse caminho, e é mudança de fronteira pública — não entra sem o Victor.
//
// PARA QUEM VIER: componente novo só entra aqui se não chamar hook, não prender manipulador e não
// tocar motor. Na dúvida, ele NÃO entra — cliente a mais é lento, servidor a mais é quebrado.
import React, {forwardRef, type AnchorHTMLAttributes, type ChangeEvent, type HTMLAttributes, type InputHTMLAttributes, type ReactElement,
  type ReactNode, type RefAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes} from "react";
// A única peça de cliente que este arquivo usa (o lote 124): o número que rola no `KPI`. Ela entra como peça de
// cliente dentro da marcação de servidor — o `KPI` continua sendo desenhado no servidor, e só o número acende no navegador.
import {NumeroQueRola, EsqueletoQueRevela} from "./vida-client.js";
import {AncoraDoSelo, PilhaDeRetratos, SeloQueTroca} from "./vida-conteudo-client.js";
import {TendenciaQueEntra, TrilhaQueRecebe} from "./vida-dados-client.js";
import {ContagemQueComeca} from "./vida-graficos-client.js";
// O lote 152: o rótulo do `KPI` que entra do lado em que o número andou.
import {RotuloQueEntra} from "./vida-agentes-client.js";
import {cx, fundirRender, juntarMarcado, juntarToque, peleDoEixo, type Responsive} from "./pure.js";
// As contas de cor são funções puras, sem estado e sem navegador (ADR-0069): o `ColorSwatch` usa a do contraste.
import {contrastingInk, hsbToRgb, parseColor} from "./color.js";
// TIPO apenas: `import type` some na emissão, então isto não faz o `markup` depender de um
// módulo de cliente. O degrau do campo é o MESMO do botão de propósito (G-FORM-01).
import type {ComponentSize} from "./actions.js";
import type {SidebarItem} from "./navigation-client.js";

// Os três tipos abaixo vieram junto com os componentes que os usam. São uniões de string, então
// não custam runtime nenhum; cada módulo de categoria os reexporta para não mexer em import de
// consumidor.
// GAR-07 (ADR-0060, 09/10/2026): as oito cores de CATEGORIA — marcam grupo, não estado. Nome de
// cor, o padrão de mercado; o amarelo fica de fora porque é da marca. O nativo tem as mesmas oito.
export type BadgeCategory="red"|"orange"|"green"|"teal"|"cyan"|"blue"|"violet"|"pink";
export type BadgeVariant="neutral"|"brand"|"primary"|"info"|"success"|"warning"|"danger"|"running"|"paused"|"offline"|"review"|BadgeCategory;
export type AvatarSize="sm"|"md"|"lg";
export type HeaderVariant="floating"|"flush"|"pill";
/** @deprecated `Topbar` é o nome antigo do `Header` (07/10/2026). O tipo continua valendo; use `HeaderVariant`. */
export type TopbarVariant=HeaderVariant;

// ── Layout ───────────────────────────────────────────────────────────────────────────────────
// CARTÃO INTERATIVO É ALVO, e alvo tem de ser elemento de verdade. Um cartão-alvo pode ser AÇÃO
// (<button>) ou NAVEGAÇÃO (<a href>), e o componente não pode adivinhar qual: escolher <button>
// sempre quebraria abrir-em-nova-aba num cartão-link, e `tabIndex` numa <div> daria foco sem
// papel, sem tecla e sem nome acessível — verde no gate e inútil para quem usa leitor de tela.
//
// Então quem sabe decide: `render` recebe o ELEMENTO e a Aurea funde a pele nele. É o idioma que
// o DropdownMenu, o Popover e o Combobox já usam com a Base UI, e a união discriminada abaixo
// torna a forma defeituosa IMPOSSÍVEL DE ESCREVER — `<Card variant="interactive">` sem `render`
// não compila. O gate `alvo-clicavel.spec.ts` continua lá para o que o tipo não alcança (HTML
// escrito à mão); o tipo impede o que a API produz.
//
// Isto voltou em 29/08/2026: o merge das duas linhagens ficou com a versão anterior, que era
// sempre uma <div>, e os cinco testes do `card-alvo.test.tsx` foram o que pegou.
// C-05 (24/09/2026): `padding="none"` tira o respiro interno — a imagem que encosta na borda do
// cartão. O raio 22 continua; quem recorta a imagem no raio é o `overflow:hidden` da classe. Só
// `none` entrou: `sm`/`md` não têm caso medido, e um degrau sem uso é superfície para manter.
// A-14 (24/09/2026), da especificação do `Card` aprovada pelo Victor em 22/09: `orientation=
// "horizontal"` é o modo LISTA — a mídia (`Card.Media`) à esquerda, com a largura de miniatura, e
// o conteúdo ao lado. No modo lista de um app a capa ocupava a largura toda (954 × 1.431 px) e cada
// cartão virava um pôster: um por tela. A medida é a do exemplo horizontal da referência (a imagem
// de 96, e o vão de 16), que é o nosso `--space-24`. O padrão continua vertical.
// MT-01 e MT-02 (10/10/2026, ADR-0063), pedido de um app: `variant="contrast"` é o cartão que se
// destaca da tela nos dois temas — no claro, o cartão do tema ESCURO; no escuro, o cartão comum com
// contorno amarelo. Por dentro ele é o tema escuro inteiro (`data-theme="dark"` no próprio cartão,
// o caminho da `Section theme`), então todo filho se ajusta sozinho. É o jeito da referência
// principal de fazer um pedaço escuro (o tema num elemento); ela não tem o cartão.
// `accent` é o traço de cor no topo, na cor CHEIA do tom, igual nos dois temas — a exceção que a
// ADR-0063 abriu na ADR-0061 para enfeite: o nome da caixa diz o assunto, o traço não carrega nada.
// 0.32.0: `variant="outline"` é o cartão da cor de onde ele está, só com a linha em volta — a caixa
// grande do Início da documentação da referência. O nome é o dela para "sem fundo, com contorno".
export type CardAccent="brand"|"success"|"info"|"warning"|"danger";
// `lift` (o site B, aprovado pela bancada em 01/11/2026): no cartão clicável, ao passar o mouse ele SOBE com sombra em vez de
// trocar o fundo. Só vale com `variant="interactive"`; nos outros, não faz nada.
// `fill="brand"` (o site B, 02/11/2026, a "B" na imagem): o cartão pintado no amarelo da marca, com a tinta por cima.
// `variant="brand"` (o lote 138a, 03/12/2026 — o Victor: "Nome do celular na web"): o MESMO cartão, com o nome do nativo (a regra
// do mesmo nome nos dois alvos); o `fill="brand"` continua valendo, como apelido. Nada muda na tela.
type CardBase=HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>&{padding?:"normal"|"none";orientation?:"vertical"|"horizontal";accent?:CardAccent;lift?:boolean;fill?:"brand";
  /** O toque (DOC-11, 16/11/2026): o mesmo nome do nativo. Vai para o elemento do `render`, junto do `onClick`, que continua
   *  valendo como apelido; com os dois, rodam os dois. */
  onPress?:HTMLAttributes<HTMLDivElement>["onClick"];
  /** O cartão clicável indisponível (o lote 130, 01/12/2026 — o mesmo nome do nativo): apagado, o toque não age e o leitor de
   *  tela ouve "indisponível". Continua no Tab, como a linha indisponível da `NavList`. Só no `interactive`. */
  disabled?:boolean};
// Os literais são escritos NOS DOIS RAMOS, sem `Exclude<Alias,…>`: quem lê a assinatura pública
// vê os valores em vez de seguir dois aliases, e o `api-surface` os enxerga sem ginástica.
// O CARTÃO AMARELO SEGUE A REGRA DO CELULAR (o lote 145, 04/12/2026 — o Victor, na bancada: "Bancada Aprovada"). O
// `variant="brand"` EXIGE `action` (o que a pessoa faz ali: um botão, um campo) e NÃO é clicável inteiro (sem `render`,
// sem `onPress`): botão dentro de botão é o defeito que o leitor de tela não perdoa, e o amarelo é "aja aqui" — a regra
// combinada em 17/09/2026 e escrita no TIPO do nativo (`layout.tsx`). O apelido `fill="brand"` continua livre, como era: o
// site o usa decorando e como link (a página Styling, aprovada em 02/11/2026); se ele segue a regra é pergunta à parte.
export type CardProps=CardBase&(
  {variant?:"base"|"raised"|"inset"|"outline"|"selected"|"danger"|"contrast";render?:ReactElement;action?:never}|
  {variant:"brand";
    /** O que a pessoa faz aqui — um `Button`, um campo. Sem isto não compila (a regra do cartão amarelo, igual à do celular). */
    action:ReactNode;render?:never;onPress?:never}|
  {variant:"interactive";render:ReactElement;action?:never});
export function Card({variant="base",padding="normal",orientation="vertical",accent,lift,fill,disabled,className,render,onPress,onClick,action,children,...props}:CardProps){
const fora=!!disabled&&variant==="interactive";
// Indisponível, o clique não age — e o link não navega: o `preventDefault` segura o `<a href>` que o `render` trouxe.
const toque=fora?(e:React.MouseEvent<HTMLDivElement>)=>e.preventDefault():juntarToque(onPress,onClick);
return fundirRender(render,{className:cx("card",variant!=="base"&&variant!=="brand"&&`card-${variant}`,lift&&variant==="interactive"&&"card-lift",accent&&`card-accent card-accent-${accent}`,(fill==="brand"||variant==="brand")&&"card-fill-brand",padding==="none"&&"card-flush",orientation==="horizontal"&&"card-horizontal",fora&&"card-disabled",className),...(variant==="contrast"?{"data-theme":"dark"}:null),...(fora?{"aria-disabled":true}:null),...(toque?{onClick:toque}:null),...props,
  children:action!=null?<>{children}<div className="card-brand-action">{action}</div></>:children})}
/** A mídia do cartão — a primeira das partes da especificação do `Card` (A-14). No vertical,
 *  primeira filha, ela SANGRA até a borda de cima e dos lados; no horizontal, fica à esquerda com a
 *  largura de miniatura, dentro do respiro, com o raio que sai da conta da casa (ADR-0033: raio do
 *  cartão menos o respiro dele). O que vai dentro — `Image`, vídeo — é do app. */
function CardMedia({className,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>){return <div className={cx("card-media",className)} {...props}/>}
Card.Media=CardMedia;
// AS PARTES DO CARTÃO (15/10/2026, o Victor: "A, B, C, pode"), como as da referência: o cabeçalho (o título e a
// descrição, colados), o conteúdo (4 entre os itens) e o rodapé (em linha). 12 entre as partes, o vão dela — por margem,
// porque o `Card` da Aurea é um bloco e virar coluna mudaria quem já o usa. O título é um `h3`, como lá.
function CardHeader({className,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>){return <div className={cx("card-header",className)} {...props}/>}
function CardTitle({className,...props}:HTMLAttributes<HTMLHeadingElement>&RefAttributes<HTMLHeadingElement>){return <h3 className={cx("card-title",className)} {...props}/>}
function CardDescription({className,...props}:HTMLAttributes<HTMLParagraphElement>&RefAttributes<HTMLParagraphElement>){return <p className={cx("card-description",className)} {...props}/>}
function CardContent({className,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>){return <div className={cx("card-content",className)} {...props}/>}
function CardFooter({className,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>){return <div className={cx("card-footer",className)} {...props}/>}
Card.Header=CardHeader;Card.Title=CardTitle;Card.Description=CardDescription;Card.Content=CardContent;Card.Footer=CardFooter;
// ── Stack, Cluster e Grid ganham props de layout — B-01, 24/09/2026 ────────────────────────────
// A falta que mais gerou remendo num app: 180 `style={{}}` e 122 `<div>`, quase todos flex + gap.
// Os nomes `align`, `justify` e `wrap` são os MESMOS do `Cluster` nativo (R-09), de propósito.
//
// `gap` tem TRÊS degraus, e não a escala inteira — ADR-0051, decisão do Victor. A ficha do Stack
// dizia "sem prop de espaçamento: um primitivo que aceita qualquer espaçamento é como um sistema
// deixa de ter espaçamento". A regra continua valendo contra QUALQUER espaçamento; o que entrou são
// dois degraus a mais, do `--space-*`, para os dois casos medidos (a nota embaixo de um valor, a
// grade de filtros). Sem a prop, nada muda.
//
// ⚠ **Não aceitam `Responsive` ainda.** A camada responsiva gera uma regra por degrau × ponto da
// escala, e três eixos novos nos três primitivos a multiplicariam sem nenhum caso medido pedindo.
// Valor simples cobre os casos da ficha; o responsivo entra quando houver tela que peça.
export type LayoutGap="tight"|"normal"|"loose"|SpaceStep;
// O AUD-1, grupo 2 (27/11/2026, o Victor: *"Aprovo as quatro"*): os três nomes continuam, e o `gap` aceita também os
// passos da escala de espaço que JÁ EXISTE (`--space-05` a `--space-24`: 2 a 96) — 4 de 5 referências dão mais que três
// tamanhos. Nenhuma medida nova: o nome do passo é o do token (`"4"` é o `--space-4`, `"05"` o `--space-05`).
export type SpaceStep="05"|"1"|"2"|"3"|"4"|"5"|"6"|"7"|"8"|"10"|"12"|"16"|"20"|"24";
const PASSOS_DE_ESPACO=new Set<string>(["05","1","2","3","4","5","6","7","8","10","12","16","20","24"]);
/**
 * O fim da classe do espaço entre os itens: o nome (`tight`, `loose`) ou o passo da escala (`s4`); `normal`, nada. Cada peça
 * escreve o começo dela por extenso (`` `stack-gap-${g}` ``) — é assim que a fronteira do core vê que a classe tem dono.
 */
const fimDoGap=(gap:LayoutGap|undefined)=>gap==null||gap==="normal"?undefined
  :PASSOS_DE_ESPACO.has(gap)?`s${gap}`:gap==="tight"||gap==="loose"?gap:undefined;
export type StackAlign="start"|"center"|"end"|"stretch";
/** O eixo principal (o vertical) da `Stack` — o AUD-1, grupo 2 (27/11/2026). Os mesmos nomes do `justify` do `Cluster`. */
export type StackJustify="start"|"center"|"end"|"between";
export type ClusterAlign="start"|"center"|"end"|"baseline";
export type ClusterJustify="start"|"center"|"end"|"between";
type DivProps=HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>;
export interface StackProps extends DivProps{
  /** `tight` (--space-2), `normal` (o de sempre, --space-4) ou `loose` (--space-6); ou um passo da escala (`"1"` a `"24"`). */
  gap?:LayoutGap;
  /** Eixo cruzado. Padrão `stretch`: os filhos ocupam a largura, como sempre. */
  align?:StackAlign;
  /**
   * Eixo principal (o vertical): onde a coluna põe o que sobra de altura — no começo (`start`, o padrão de sempre), no
   * meio, no fim, ou espalhado entre os itens (`between`). Só se vê quando a coluna é mais alta que o conteúdo.
   */
  justify?:StackJustify;
}
export function Stack({gap,align,justify,className,...props}:StackProps){const g=fimDoGap(gap);return <div className={cx("stack",g&&`stack-gap-${g}`,align&&align!=="stretch"&&`stack-align-${align}`,justify&&justify!=="start"&&`stack-justify-${justify}`,className)} {...props}/>}
// SEPARATOR — a régua entre coisas. Faltava: a Aurea só tinha `.prose hr` (preso à prosa) e o
// `ToolbarSeparator` (preso ao Toolbar). Uma das referências precisa dela para a variante de seções da
// lateral, e ela serve em todo lugar.
//
// É `<hr>`, e isso é decisão medida em 18/08/2026. O motor que já usamos ENTREGA um `Separator` —
// mas ele é `'use client'`, usa hook (`useRenderElement`) e o que produz são DOIS atributos:
// `role="separator"` e `aria-orientation`. Importá-lo arrastaria este módulo para o lado cliente,
// que é o defeito da ADR-0026 (o `Card` custou 118,5 KB atravessando essa fronteira). Aqui a regra
// "se o motor entrega, não escrevemos" (BUILDING.md passo 2) PERDE para a fronteira — e o registro
// existe para a próxima sessão não "corrigir" isto de volta.
//
// `<hr>` nativo JÁ TEM `role="separator"` implícito, então escrever o papel seria ARIA redundante —
// e o APG avisa que ARIA a mais é pior que ARIA nenhuma. O papel `separator` também tem orientação
// HORIZONTAL por padrão: por isso `aria-orientation` só aparece quando é vertical.
//
// O que NÃO entrou, pelo passo 5: as três tonalidades da referência (`secondary`/`tertiary`) — a Aurea
// tem um `--border` e inventar escala de tom aqui seria copiar o sistema de token dela. E o
// separador COM RÓTULO no meio ("or", uma data numa conversa), que ela monta com
// um contêiner, as linhas e o conteúdo: é outra estrutura (o `<hr>` não carrega texto),
// ninguém pediu ainda, e fica registrado aqui como o próximo degrau se alguém precisar.
// O `Separator` SAIU daqui em 29/08/2026, e a razão é o gate que provou a decisão errada.
// Ele era um <hr> com orientação estática, e o `comportamental.multi-motor.spec.ts` — a prova
// das cinco capacidades que o Victor especificou no G-AXIS-06 — cobra dele `data-orientation`
// e `aria-orientation` RESOLVIDOS por largura de contêiner. Isso é eixo COMPORTAMENTAL: não
// sai de classe CSS, precisa de runtime, e runtime precisa de hook. Um componente que precisa
// de hook é de cliente, e é isso que a ADR-0026 manda — ela separa quem PRECISA do cliente de
// quem só caiu num módulo com a diretiva. Mora no `layout-client.tsx`.
export interface ClusterProps extends DivProps{
  /** `tight` (--space-2), `normal` (o de sempre, --space-3) ou `loose` (--space-6); ou um passo da escala (`"1"` a `"24"`). */
  gap?:LayoutGap;
  /** Eixo cruzado (o vertical). Padrão `center`, como sempre. */
  align?:ClusterAlign;
  /** Eixo principal. `between` espalha o que sobrar: o nome à esquerda, o botão à direita. */
  justify?:ClusterJustify;
  /** Padrão `true`: a fila quebra linha. `false` mantém tudo numa linha só. */
  wrap?:boolean;
}
export function Cluster({gap,align,justify,wrap,className,...props}:ClusterProps){const g=fimDoGap(gap);return <div className={cx("cluster",g&&`cluster-gap-${g}`,align&&align!=="center"&&`cluster-align-${align}`,justify&&justify!=="start"&&`cluster-justify-${justify}`,wrap===false&&"cluster-nowrap",className)} {...props}/>}
/**
 * A largura mínima da coluna, por nome — AN-08 (03/10/2026). A referência não tem `Grid`, e nenhum dos
 * quatro números é novo: cada um já mede uma grade ou uma caixa da Aurea (ver `.grid-min-*` no CSS).
 * `md` é o padrão de sempre.
 */
export type GridMin="xs"|"sm"|"md"|"lg";
const GRID_MIN=new Set<string>(["xs","sm","md","lg"]);
export interface GridProps extends DivProps{
  /** `tight` (--space-2), `normal` (o de sempre, --space-4) ou `loose` (--space-6); ou um passo da escala (`"1"` a `"24"`). */
  gap?:LayoutGap;
  /**
   * Largura mínima de cada coluna. Por nome (AN-08): `xs` 8rem, `sm` 12rem, `md` 15rem (o padrão)
   * ou `lg` 20rem. Ou em unidade de CSS (`"10rem"`, `"155px"`) — o `--grid-min` que o CSS sempre
   * leu. Até a 0.17, `"sm"` passava pelo tipo e a grade virava UMA coluna, sem aviso.
   */
  min?:GridMin|(string&{});
  /** O nome do nativo para a mesma coisa (o lote 130, 01/12/2026 — a regra de 24/11: o nome do nativo vence e o `min` fica como
   *  apelido). Por nome, em unidade de CSS, ou em número (pixels, como os dp do nativo). Com os dois, vale este. */
  minColumnWidth?:GridMin|number|(string&{});
  /** Número fixo de colunas, iguais. Com ele, `min` deixa de valer. */
  columns?:number;
}
export function Grid({gap,min:apelido,minColumnWidth,columns,className,style,...props}:GridProps){
  const min=typeof minColumnWidth==="number"?`${minColumnWidth}px`:minColumnWidth??apelido;
  const nome=min!=null&&GRID_MIN.has(min);
  const medida=min!=null&&!nome?min:undefined;
  const vars=medida!=null||columns!=null
    ?{...(medida!=null?{"--grid-min":medida}:{}),...(columns!=null?{"--grid-cols":String(columns)}:{}),...style} as React.CSSProperties
    :style;
  const g=fimDoGap(gap);
  return <div className={cx("grid",g&&`grid-gap-${g}`,nome&&min!=="md"&&`grid-min-${min}`,columns!=null&&"grid-fixed",className)} style={vars} {...props}/>}
/**
 * Quantas colunas da grade o item ocupa — GAR-03 (06/10/2026). Texto, e não número, porque é o
 * valor de um eixo responsivo, como `size` e `orientation`.
 */
export type GridSpan="1"|"2"|"3"|"4"|"5"|"6"|"7"|"8"|"9"|"10"|"11"|"12";
export interface GridItemProps extends DivProps{
  /**
   * Quantas colunas o item ocupa (GAR-03). Com `<Grid columns={12}>` é o "7 de 12" de página de
   * site. Responsivo, mobile-first: `{base: "12", viewport: {md: "7"}}` ocupa a linha inteira no
   * estreito e 7 de 12 a partir do `md`. Sem `span`, uma coluna, como qualquer filho de grade.
   */
  span?:Responsive<GridSpan>;
}
/** O item da grade que sabe quantas colunas ocupa (GAR-03). Mora em `Grid.Item`, como `Card.Media`. */
function GridItem({span,className,...props}:GridItemProps){
  return <div className={cx("grid-item",peleDoEixo("grid-span",span,"","grid-span"),className)} {...props}/>}
Grid.Item=GridItem;

// ── Página de site: Container e Section (GAR-02, GAR-04, GAR-05 — 06/10/2026) ───────────────
// A referência principal não tem nenhum dos dois. Na fila de referências, a primeira que tem o
// container usa largura máxima de 1280px e respiro de 16 que vai a 32 a partir do ponto médio, e outra tem o
// contêiner com largura máxima por ponto da escala. As seções daquela primeira são pagas e não foram
// lidas: o respiro da `Section` é escolha da Aurea, com tokens que já existem (ver o `aurea.css`).
/** A largura máxima do `Container`, pelos nomes da escala de pontos. `xl` (1280) é o padrão. */
export type ContainerSize="sm"|"md"|"lg"|"xl"|"2xl"|"docs"|"full";
// `HTMLAttributes` + `RefAttributes` escritos aqui, e não o `DivProps`: o `build-api-surface` não
// enxerga as props de quem estende o `DivProps` (o `Grid` sai vazio no `api-surface.json` pelo mesmo
// motivo), e o check 11 confere o `size` da ficha contra o tipo por esse arquivo.
export interface ContainerProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement>{
  /** Até onde o conteúdo cresce: `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 (padrão) · `2xl` 1536 · `full` sem teto. */
  size?:ContainerSize;
}
/**
 * A largura de leitura de uma página de SITE: centrada, com teto e o respiro dos lados que cresce
 * com a tela (16 no estreito, 32 a partir do `md`). É o que vai DENTRO de uma `Section`. O painel
 * de aplicativo continua sendo o `AppShell`.
 */
export function Container({size="xl",className,...props}:ContainerProps){
  return <div className={cx("container",size!=="xl"&&`container-${size}`,className)} {...props}/>}
/** O fundo da faixa: o da página (padrão), o de cartão ou o rebaixado. */
export type SectionSurface="background"|"card"|"inset";
/** `base` é a faixa comum; `footer` é o rodapé do site (GAR-06, 07/10/2026); `hero` é a abertura da página (GAR-21, 19/10/2026). */
export type SectionVariant="base"|"footer"|"hero";
/** Uma coluna de links do rodapé: o título e os itens. */
export interface SectionFooterGroup{title:ReactNode;items:SidebarItem[]}
/** O respiro de cima e de baixo: `md` (padrão, 64 e 96 a partir do `md`) ou `sm` (32 e 48). */
export type SectionSpacing="sm"|"md";
export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>,"title">, RefAttributes<HTMLElement>{
  surface?:SectionSurface;
  spacing?:SectionSpacing;
  /**
   * Um tema só para esta faixa (GAR-05): `"dark"` faz uma faixa escura dentro de uma página clara,
   * e o contrário. Fundo, letra e peças de dentro seguem o tema da faixa, e as regras de tema da
   * página não vazam para dentro dela.
   */
  theme?:"light"|"dark";
  /**
   * `footer` faz da faixa o RODAPÉ do site (GAR-06): `<footer>` com a marca, as colunas de links e a
   * linha legal, e o miolo já num `Container`. No celular, tudo empilha.
   */
  variant?:SectionVariant;
  /** Só no `footer`: a marca e uma frase curta, no alto à esquerda. */
  brand?:ReactNode;
  /** Só no `footer`: as colunas de links, cada uma com título. Os itens são `SidebarItem` (`id`, `label`, `href`, `render`). */
  links?:SectionFooterGroup[];
  /** Só no `footer` (15/10/2026): `"columns"` (o padrão, o rodapé de site grande) ou `"inline"` — UMA linha centrada, como
   *  o rodapé da página inicial da referência: a frase legal, os links (sem os títulos das colunas) e o que vier dentro
   *  (os ícones sociais). A marca não entra. */
  layout?:"columns"|"inline";
  /** Só no `footer`: a linha de baixo — direitos, termos, privacidade. */
  legal?:ReactNode;
  /** No `footer` e no `hero`: até onde o miolo cresce, pela escala do `Container`. Padrão: `xl`. */
  maxWidth?:ContainerSize;
  /** Só no `footer`: o nome da navegação do rodapé para o leitor de tela. Padrão: `"Footer"`. */
  navLabel?:string;
  /** No `hero`: o título da abertura. Nas outras variações, um texto aqui é o atributo `title` do HTML, como antes. */
  title?:ReactNode;
  /** Só no `hero`: a etiqueta do título. Padrão: `"h1"` — a abertura é o começo da página. */
  titleAs?:"h1"|"h2";
  /** Só no `hero`: a sobrelinha, acima do título — um selo, uma frase curta, um link para o que mudou. */
  eyebrow?:ReactNode;
  /** Só no `hero`: o texto abaixo do título. */
  description?:ReactNode;
  /** Só no `hero`: os botões, ou o campo de e-mail com o botão. */
  actions?:ReactNode;
  /** Só no `hero`: a imagem, ou a peça que prova o que o texto diz. Com `align="start"`, fica ao lado do texto a partir de 1024. */
  media?:ReactNode;
  /** Só no `hero`: `"start"` (o padrão; o texto à esquerda e a imagem ao lado) ou `"center"` (tudo centrado, a imagem embaixo). */
  align?:"start"|"center";
  /** O lote 152 (só com `variant="hero"`): ao carregar, o texto sobe em ordem de leitura — o selo, o título, a descrição,
   *  as ações — e a imagem sobe depois, atrás dele, e assenta de uma leve inclinação 3D (o lote 153). Com menos movimento,
   *  aparece parado. */
  reveal?:boolean;
}
/**
 * A faixa de ponta a ponta de uma página de site (GAR-04): `<section>` com fundo e respiro de site.
 * O conteúdo vai dentro de um `Container`. Dê um nome à faixa (`aria-labelledby` no título dela)
 * quando ela for uma região que o leitor de tela deva listar.
 */
// GAR-06 (07/10/2026): o rodapé de site é uma VARIAÇÃO da Section (regra do Victor: peça nova entra
// como variação), porque o rodapé é a última faixa da página: herda o fundo (`surface`), o respiro
// (`spacing`) e o tema próprio (`theme` — rodapé escuro numa página clara). Nenhuma referência da
// fila tem um rodapé aberto; o desenho é da Aurea, com tokens que já existem. Os links de cada
// coluna são `SidebarItem`, a mesma forma dos menus, e o `render` leva o link do roteador.
// GAR-21 e GAR-22 (lote U, 19/10/2026): a abertura de página é outra VARIAÇÃO, `hero`. Nenhuma referência da fila tem a
// peça aberta; a anatomia é a do pedido (sobrelinha, título, texto, botões ou e-mail, imagem ao lado, empilhado no
// celular) e os vãos são os do início da referência, medidos em 15/10/2026. O título cresce 36, 60 e 72 com a largura
// da FAIXA (`--text-4xl`, `--text-6xl` a partir de 768, `--text-7xl` a partir de 1024), decisão do Victor de 19/10/2026.
export function Section({surface="background",spacing="md",theme,variant="base",brand,links,legal,layout="columns",maxWidth="xl",navLabel="Footer",title,titleAs:Titulo="h1",eyebrow,description,actions,media,align="start",reveal,children,className,...props}:SectionProps){
  const pele=cx("section",surface!=="background"&&`section-${surface}`,spacing!=="md"&&`section-spacing-${spacing}`);
  // Fora do `hero`, o `title` em texto continua sendo o atributo do HTML, como era antes de ele virar o título da abertura.
  const atributo=variant!=="hero"&&typeof title==="string"?{title}:{};
  if(variant==="hero")return <section data-theme={theme} className={cx(pele,"section-hero",align==="center"&&"section-hero-center",align!=="center"&&media!=null&&"section-hero-split",reveal&&"section-hero-reveal",className)} {...props}>
    <div className={cx("container",maxWidth!=="xl"&&`container-${maxWidth}`,"section-hero-inner")}>
      <div className="section-hero-content">
        {eyebrow!=null&&<div className="section-hero-eyebrow">{eyebrow}</div>}
        <div className="section-hero-text">
          {title!=null&&<Titulo className="section-hero-title">{title}</Titulo>}
          {description!=null&&<p className="section-hero-description">{description}</p>}
        </div>
        {actions!=null&&<div className="section-hero-actions">{actions}</div>}
        {children}
      </div>
      {media!=null&&<div className="section-hero-media">{media}</div>}
    </div>
  </section>;
  if(variant!=="footer")return <section data-theme={theme} className={cx(pele,className)} {...atributo} {...props}>{children}</section>;
  if(layout==="inline"){
    const itens=(links??[]).flatMap((g)=>g.items);
    return <footer data-theme={theme} className={cx(pele,"section-footer","section-footer-inline",className)} {...atributo} {...props}>
      <div className={cx("container",maxWidth!=="xl"&&`container-${maxWidth}`,"section-footer-line")}>
        {legal!=null&&<p className="section-footer-inline-legal">{legal}</p>}
        {itens.length>0&&<nav aria-label={navLabel}><ul className="section-footer-inline-links">{itens.map(it=><li key={it.id}>{it.render
          ?fundirRender(it.render,{className:"section-footer-link",children:it.label},"a")
          :<a className="section-footer-link" href={it.href}>{it.label}</a>}</li>)}</ul></nav>}
        {children}
      </div>
    </footer>;
  }
  return <footer data-theme={theme} className={cx(pele,"section-footer",className)} {...atributo} {...props}>
    <div className={cx("container",maxWidth!=="xl"&&`container-${maxWidth}`)}>
      <div className="section-footer-top">
        {brand!=null&&<div className="section-footer-brand">{brand}</div>}
        {links&&links.length>0&&<nav className="section-footer-nav" aria-label={navLabel}>{links.map((g,n)=><div className="section-footer-group" key={n}>
          <h2 className="section-footer-title">{g.title}</h2>
          <ul className="section-footer-links">{g.items.map(it=><li key={it.id}>{it.render
            ?fundirRender(it.render,{className:"section-footer-link",children:it.label},"a")
            :<a className="section-footer-link" href={it.href}>{it.label}</a>}</li>)}</ul>
        </div>)}</nav>}
        {children}
      </div>
      {legal!=null&&<div className="section-footer-legal">{legal}</div>}
    </div>
  </footer>;
}

// ── Data Display ─────────────────────────────────────────────────────────────────────────────
// GAR-09 + MNT-04 (ADR-0060, 09/10/2026). A referência principal não tem KPI no grátis; o modelo é o
// de mercado (alta, baixa, estável). A DIREÇÃO desenha a seta e diz a palavra ao leitor de tela, e
// a cor vem junto, nunca sozinha: sem `direction`, `tone` não pinta nada. `tone` existe para o caso
// em que subir é ruim (custo, erro). `variant="plain"` tira a caixa, para o número dentro de um
// cartão (MNT-04) — como o `panel="plain"` do `Tabs`.
// A seta é a do Phosphor desenhada por MÁSCARA no CSS, como o menu do `Header`: o `Icon` lê o
// sprite por hook, e o KPI é marcação pura, sem JavaScript no navegador (ADR-0026).
export type KPIDirection="up"|"down"|"flat";
export type KPITone="success"|"danger"|"neutral";
export type KPIVariant="card"|"plain"|"brand";
/** Uma barra do `KPI` (o site B): o nome curto ("Jun"), o valor dito na leitura ("$48.2k") e o número que dá a altura. */
export interface KPIBar{label:string;value:ReactNode;amount:number}
const TOM_DA_DIRECAO:Record<KPIDirection,KPITone>={up:"success",down:"danger",flat:"neutral"};
const PALAVRA_DA_DIRECAO:Record<KPIDirection,string>={up:"Up",down:"Down",flat:"No change"};
// Uma assinatura curta e determinística de um texto (djb2, em base 36): o mesmo texto dá o mesmo nome no servidor e no
// navegador, sem hook.
const assinatura=(texto:string)=>{let h=5381;for(let i=0;i<texto.length;i++)h=((h<<5)+h+texto.charCodeAt(i))|0;return (h>>>0).toString(36)};
export interface KPIProps extends HTMLAttributes<HTMLDivElement>,RefAttributes<HTMLDivElement>{
  label:ReactNode;
  value:ReactNode;
  /** A mudança, como texto do domínio ("+8% no mês"). */
  trend?:ReactNode;
  /** Para onde foi. Desenha a seta, pinta a tendência e diz a palavra ao leitor de tela. */
  direction?:KPIDirection;
  /** A cor da tendência. Padrão: alta = `success`, baixa = `danger`, estável = `neutral`. */
  tone?:KPITone;
  /** A palavra que o leitor de tela ouve antes da tendência. Padrão em inglês: "Up", "Down", "No change". */
  directionLabel?:string;
  /** `plain` tira a caixa: o número dentro de um cartão que já existe. `brand` (o site B, 0.54.0) é o cartão AMARELO, com
   *  a tinta e a sombra média. */
  variant?:KPIVariant;
  /** As barras embaixo do número (o site B, 0.54.0): cada uma é um botão de opção nativo; a escolhida fica branca no
   *  `brand` (na cor do texto, fora dele) e a leitura diz o nome e o valor dela. */
  bars?:KPIBar[];
  /** A barra que começa escolhida (o índice). Padrão: a última. Dois `KPI` com o mesmo título E as mesmas barras na
   *  mesma página precisam de `id` diferentes, para cada um guardar a sua barra. */
  defaultBar?:number;
  /** Contar do zero ao aparecer (o lote 151, a faixa de números): antes de ficar à vista, os algarismos em zero; na
   *  primeira vez que aparece, o número sobe `--space-2` e rola até o valor. Vários lado a lado começam um depois do outro.
   *  Só com o valor em texto ou número. O leitor de tela ouve sempre o valor; com menos movimento, o valor parado. */
  countUp?:boolean;
}
// O NÚMERO QUE CONTA DO ZERO (o lote 151): o mesmo número que rola, dentro da contagem
export function KPI({label,value,trend,direction,tone,directionLabel,variant="card",bars,defaultBar,countUp,className,...props}:KPIProps){
  const tom=direction?(tone??TOM_DA_DIRECAO[direction]):undefined;
  // OS NÚMEROS QUE ROLAM (o lote 124): o valor de texto ou número rola quando muda. Em repouso é o `<strong>` de sempre.
  // O NÚMERO NÃO SE PARTE NEM SAI DO CARTÃO (item 23 da leva 7): o `<strong>` é a caixa que se mede e o de dentro leva a letra,
  // que encolhe quando o número não cabe (o `.kpi-value` da folha, só CSS). Ele precisa saber quantas letras tem o número e a
  // maior palavra — o número só quebra no espaço comum, como antes.
  const numero=(texto:string)=>{
    const letras=[...texto].length,palavra=Math.max(...texto.split(" ").map(parte=>[...parte].length),1);
    return <strong className="kpi-value" style={{"--kpi-len":letras,"--kpi-word":palavra} as React.CSSProperties}><NumeroQueRola as="span">{texto}</NumeroQueRola></strong>;
  };
  const miolo=<><RotuloQueEntra chave={label} valor={value}>{label}</RotuloQueEntra>{typeof value==="string"||typeof value==="number"?(countUp?<ContagemQueComeca valor={String(value)} render={numero}/>:numero(String(value))):<strong>{value}</strong>}
    {/* A VARIAÇÃO QUE ENTRA DO LADO DO NÚMERO (o lote 138b): quando ela muda, chega de baixo se subiu, de cima se desceu, e a
        largura acompanha com a mola. Em repouso é o `<small>` de sempre. */}
    {(trend||trend===0||direction)&&<TendenciaQueEntra chave={`${direction??""}|${typeof trend==="string"||typeof trend==="number"?trend:""}`} direcao={direction} className={direction?cx("kpi-trend",`kpi-trend-${direction}`,`kpi-tone-${tom}`):undefined}>
      {direction&&<span className="kpi-trend-icon" aria-hidden="true"/>}
      {direction&&<span className="sr-only">{directionLabel??PALAVRA_DA_DIRECAO[direction]}</span>}
      {trend}</TendenciaQueEntra>}</>;
  const maior=bars&&bars.length>0?Math.max(...bars.map(b=>b.amount),1):1;
  const escolhida=bars&&bars.length>0?Math.min(Math.max(defaultBar??bars.length-1,0),bars.length-1):-1;
  const leituraDe=(b:KPIBar)=>`${b.label} · ${typeof b.value==="string"||typeof b.value==="number"?b.value:""}`;
  // As barras são botões de opção NATIVOS (o KPI é marcação pura, roda no servidor): o grupo é um `fieldset` com o rótulo
  // do KPI, cada barra o `label` de um rádio com a leitura dela; o CSS mostra a leitura da escolhida e a da que está sob o
  // mouse.
  // O `name` do grupo (auditoria externa de 05/11/2026): vinha SÓ do rótulo, e dois KPI com o mesmo título — ou com o
  // título em JSX, que virava "x" — caíam no mesmo grupo de rádios; medido no Chromium e no Firefox, o primeiro já
  // perdia a barra escolhida ao carregar. Marcação pura não chama `useId` (a mesma regra do `menuId` do `Header`), então
  // o nome junta o `id` do KPI, quando o app passa um, o rótulo e uma assinatura das próprias barras: dois KPI com dados
  // diferentes nunca colidem, e dois idênticos se separam pelo `id`.
  const nomeDoGrupo=bars&&bars.length>0?`kpi-bars-${props.id?`${props.id}-`:""}${typeof label==="string"?label.toLowerCase().replace(/[^a-z0-9]+/g,"-"):"x"}-${assinatura(bars.map(b=>`${b.label}:${b.amount}`).join("|"))}`:"";
  const barras=bars&&bars.length>0&&<fieldset className="kpi-bars-wrap">
    {typeof label==="string"&&<legend className="sr-only">{label}</legend>}
    <div className="kpi-bars" style={{"--kpi-bars":bars.length} as React.CSSProperties}>{bars.map((b,i)=>
      <label key={i} className="kpi-bar"><input type="radio" className="kpi-bar-input" name={nomeDoGrupo} value={String(i)} defaultChecked={i===escolhida} aria-label={leituraDe(b)}/>
        <span className="kpi-bar-fill" style={{"--kpi-bar-h":`${Math.round(b.amount/maior*100)}%`} as React.CSSProperties}/>
        <span className="kpi-bar-reading" aria-hidden="true">{leituraDe(b)}</span></label>)}</div>
    <div className="kpi-bars-x" aria-hidden="true" style={{"--kpi-bars":bars.length} as React.CSSProperties}>{bars.map((b,i)=><span key={i}>{b.label}</span>)}</div>
  </fieldset>;
  return variant==="plain"?<div className={cx("kpi",className)} {...props}>{miolo}{barras}</div>
    :<Card className={cx("kpi",variant==="brand"&&"kpi-brand",className)} {...props}>{miolo}{barras}</Card>;
}
// `layout` (o AUD-1, grupo 4 — 27/11/2026, o Victor: *"Aprovo as duas"*): o mesmo nome e os mesmos valores do `DataList` do
// nativo. `auto` é o de sempre (lado a lado; empilha no estreito, abaixo de 40em); `stacked` empilha sempre (o termo em
// cima do valor); `inline` fica lado a lado sempre — para o par curto que cabe até no telefone.
export type DataListLayout="auto"|"stacked"|"inline";
export function DataList({items,layout="auto"}:{items:Array<{term:ReactNode;value:ReactNode}>;layout?:DataListLayout}){return <dl className={cx("data-list",layout!=="auto"&&`data-list-${layout}`)}>{items.map((i,n)=><React.Fragment key={n}><dt>{i.term}</dt><dd>{i.value}</dd></React.Fragment>)}</dl>}
// `variant` (ADR-0084, 27/10/2026): cinco estilos aprovados pelo Victor em 26/10/2026, todos sobre o conserto da ADR-0083 —
// `default` (o ponto amarelo cheio, o padrão), `ring` (o ponto vazado), `latest` (só o último em destaque), `time` (a hora
// numa coluna à esquerda) e `contrast` (os pontos na cor do texto). Vai como `data-timeline-style`.
export type TimelineVariant="default"|"ring"|"latest"|"time"|"contrast";
// `icon`, `tone`, `trailing` e `between` no item (o lote 115, 27/11/2026 — a paridade com o nativo, a regra do Victor de
// 24/11/2026; no nativo desde a R-18, 02/10/2026, `data.tsx`): o glifo numa moldura redonda de 40 no lugar do ponto, com o
// glifo de 20; o tom da moldura com o vocabulário do `Badge`; o que vai à direita do título; e o que aconteceu ENTRE este
// item e o próximo, ao lado da linha (no último não aparece). Basta um item com `icon` para a coluna do marcador ter 40 —
// os pontos ficam no centro dela, e o trilho também.
// O `icon` é NÓ (um `<Icon name="check"/>`), não `IconName`, pela mesma razão do `leading` do `Badge`: este arquivo não
// importa o `Icon` (ADR-0026). No nativo é o `AureaIcon`; o NOME da prop é o mesmo.
export type TimelineTone="neutral"|"brand"|"primary"|"info"|"success"|"warning"|"danger";
export interface TimelineItem{title:ReactNode;description?:ReactNode;time?:ReactNode;
  /** O glifo numa moldura redonda de 40, no lugar do ponto (um `<Icon name="check"/>`). */
  icon?:ReactNode;
  /** A cor da moldura, com o vocabulário do `Badge`. Sem `icon`, não faz nada. Padrão: `neutral`. */
  tone?:TimelineTone;
  /** O que vai à DIREITA do título: um valor, um selo. */
  trailing?:ReactNode;
  /** O que aconteceu entre este item e o próximo ("6 dias depois"), ao lado da linha. No último item não aparece. */
  between?:ReactNode}
export function Timeline({items,variant}:{items:TimelineItem[];variant?:TimelineVariant}){const comMoldura=items.some(i=>i.icon!=null);
  // A NOVIDADE ENTRA NO TOPO (o lote 138b): o item que chega sobe do borrão e os de baixo descem até o lugar novo. Em
  // repouso é a mesma `<ol>` de sempre.
  return <TrilhaQueRecebe className={cx("timeline",comMoldura&&"timeline-has-icons")} estilo={variant}>{items.map((i,n)=><li key={n}>
    {i.icon!=null?<span className="timeline-icon" data-tone={i.tone&&i.tone!=="neutral"?(i.tone==="brand"?"primary":i.tone):undefined} aria-hidden="true">{i.icon}</span>:<span className="timeline-dot"/>}
    <div>{i.trailing!=null?<span className="timeline-title-row"><strong>{i.title}</strong><span className="timeline-trailing">{i.trailing}</span></span>:<strong>{i.title}</strong>}
      {i.description&&<p>{i.description}</p>}{i.time&&<small className="muted">{i.time}</small>}
      {i.between!=null&&n<items.length-1&&<small className="timeline-between">{i.between}</small>}</div></li>)}</TrilhaQueRecebe>}
// Prose (item L5): UMA LINHA, e é para ser mesmo — quem transforma Markdown em elementos é o
// consumidor. A trava do item é no CSS, escopada em `.prose`, e há prova dela no `skin.spec`.
// Segurança, porque é o caminho de uso mais provável: quem entrega HTML de terceiro por
// `dangerouslySetInnerHTML` tem de SANITIZAR antes. A Aurea desenha o texto; ela não pode decidir
// o que é seguro renderizar. Está dito na ficha, em voz alta.
export function Prose({className,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>){return <div className={cx("prose",className)} {...props}/>}

// ── Tipografia: Text, Heading, Paragraph e Code — B-02, 25/09/2026 ─────────────────────────────
// No molde da referência (o componente de tipografia e os atalhos `Heading`, `Paragraph`, `Code`),
// por ordem do Victor: a referência sempre primeiro. A forma é a dela — uma LISTA FECHADA de papéis, e não
// tamanhos soltos: quem usa escolhe "título 2", nunca "25px". É a resposta de fundação à ordem de
// 19/09/2026, "existem variações demais". Os números são nossos, todos de token (`aurea.css`,
// bloco TIPOGRAFIA). Como na referência, o `Text` não troca de elemento: é um `<span>`; parágrafo,
// título e código têm peça própria, com o elemento certo para o leitor de tela.
export type TypographyType="body"|"body-sm"|"body-xs"|"code"|"h1"|"h2"|"h3"|"h4"|"h5"|"h6";
export type TypographyColor="default"|"muted";
export type TypographyWeight="normal"|"medium"|"semibold"|"bold"|"extrabold";
export type TypographyAlign="start"|"center"|"end"|"justify";
export type HeadingLevel=1|2|3|4|5|6;
export type ParagraphSize="base"|"sm"|"xs";
/** A cor do texto com o NOME do nativo (DOC-11, os mesmos nomes na web e no nativo). `link` é o amarelo
 *  de ESCREVER (legível nos dois temas); `primary` é o de PREENCHER, e no tema claro quase some — como no
 *  nativo. As cores de estado são o par `-400` (ADR-0061). Vence o `color` quando os dois vêm. `brand` é o amarelo, com o
 *  nome do `Button`; `primary` continua valendo, como apelido. */
export type TypographyTone="default"|"muted"|"subtle"|"brand"|"primary"|"link"|"danger"|"success"|"warning"|"info";
interface TypographyBase{align?:TypographyAlign;color?:TypographyColor;tone?:TypographyTone;weight?:TypographyWeight;truncate?:boolean;
  /** GAR-16 (0.28.0): algarismos da mesma largura — para número que alinha em coluna (preço, ano,
   *  ficha técnica) ou que muda na tela. Desligado por padrão: no texto corrido o "1" estreito é o certo. */
  numeric?:boolean}
const tipografia=(tipo:TypographyType,{align,color,tone,weight,truncate,numeric}:TypographyBase,className?:string)=>
  cx("typography",`typography-${tipo}`,(tone??color)==="muted"&&"typography-muted",tone&&tone!=="default"&&tone!=="muted"&&`typography-tone-${tone==="brand"?"primary":tone}`,weight&&`typography-weight-${weight}`,align&&`typography-align-${align}`,truncate&&"typography-truncate",numeric&&"typography-numeric",className);
// O lote 138c (o P2): o `Text` da web com as opções soltas do nativo, nos mesmos nomes e valores (`font`, `leading`,
// `italic`, `tracking`) e o alinhamento do nativo a mais (`auto`, `left`, `right`). Cada uma passada vale por cima do
// papel, como no nativo. O itálico só existe na fonte do texto (a Inter); nas outras não tem efeito, e o navegador não
// inclina a letra por conta própria (ADR-0039).
export type TextFont="ui"|"code"|"heading";
export type TextLeading="none"|"tight"|"normal"|"relaxed";
export type TextTracking="tight"|"normal"|"wide"|"wider"|"widest";
export type TextAlign=TypographyAlign|"auto"|"left"|"right";
export interface TextProps extends Omit<HTMLAttributes<HTMLSpanElement>,"color">,RefAttributes<HTMLSpanElement>,Omit<TypographyBase,"align"|"weight">{type?:TypographyType;
  /** O peso em palavra ou em número, como no nativo: 400 é `normal`, 500 `medium`, 600 `semibold`, 700 `bold`, 800 `extrabold`. */
  weight?:TypographyWeight|400|500|600|700|800;
  /** `auto` é o padrão (nenhuma classe); `left` e `right` são o lado da tela, como no nativo; `start` e `end` seguem a escrita. */
  align?:TextAlign;font?:TextFont;leading?:TextLeading;italic?:boolean;tracking?:TextTracking;
  /** O BRILHO DE "TRABALHANDO" (o lote 124; de volta no lote 142): uma faixa de luz passa pelas palavras enquanto algo
   *  trabalha ("Gerando o resumo"). A letra fora da faixa é a do texto de apoio. Marca o texto como ocupado
   *  (`aria-busy`). Para um texto curto, de uma linha. Com menos movimento, para. */
  shimmer?:boolean}
const PESO_EM_PALAVRA={400:"normal",500:"medium",600:"semibold",700:"bold",800:"extrabold"} as const;
export function Text({type="body",align,color,tone,weight:peso,truncate,numeric,font,leading,italic,tracking,shimmer,className,...props}:TextProps){const lado=align==="left"||align==="right",weight=typeof peso==="number"?PESO_EM_PALAVRA[peso]:peso;return <span className={tipografia(type,{align:lado||align==="auto"?undefined:align,color,tone,weight,truncate,numeric},cx(lado&&`typography-align-${align}`,font&&`typography-font-${font}`,leading&&`typography-leading-${leading}`,italic&&"typography-italic",tracking&&`typography-tracking-${tracking}`,shimmer&&"text-shimmer",className))} aria-busy={shimmer||undefined} {...props}/>}
export interface HeadingProps extends Omit<HTMLAttributes<HTMLHeadingElement>,"color">,RefAttributes<HTMLHeadingElement>,TypographyBase{level?:HeadingLevel;
  /** O nível com o nome do nativo (item 74): `type="h2"` é o mesmo que `level={2}`. Vence o `level` quando os dois vêm. */
  type?:"h1"|"h2"|"h3"|"h4"|"h5"|"h6"}
// O nível decide o elemento E o tamanho, como na referência: um `h2` tem a cara de título 2.
export function Heading({level=1,type,align,color,tone,weight,truncate,numeric,className,...props}:HeadingProps){const Tag=type??(`h${level}` as "h1");return <Tag className={tipografia(Tag,{align,color,tone,weight,truncate,numeric},className)} {...props}/>}
export interface ParagraphProps extends Omit<HTMLAttributes<HTMLParagraphElement>,"color">,RefAttributes<HTMLParagraphElement>,TypographyBase{size?:ParagraphSize;
  /** O tamanho com o nome do nativo (item 74): `body`, `body-sm` e `body-xs` são `base`, `sm` e `xs`. Vence o `size` quando os dois vêm. */
  type?:"body"|"body-sm"|"body-xs"}
export function Paragraph({size="base",type,align,color,tone,weight,truncate,numeric,className,...props}:ParagraphProps){return <p className={tipografia(type??(size==="base"?"body":`body-${size}`),{align,color,tone,weight,truncate,numeric},className)} {...props}/>}
export interface CodeProps extends Omit<HTMLAttributes<HTMLElement>,"color">,RefAttributes<HTMLElement>,TypographyBase{}
// O `numeric` do `Code` (achado do lote A da auditoria da Codex, 10/12/2026): o tipo o aceitava (`TypographyBase`) e a
// função não o tirava das props — ele ia para o HTML como atributo e o React avisava. Agora ele faz o que faz no `Text`.
export function Code({align,color,tone,weight,truncate,numeric,className,...props}:CodeProps){return <code className={tipografia("code",{align,color,tone,weight,truncate,numeric},className)} {...props}/>}

// ── Feedback ─────────────────────────────────────────────────────────────────────────────────
// ── BADGE ────────────────────────────────────────────────────────────────────────────────────
// Reescrito em 17/08/2026 lendo, no fonte local, o selo de uma das referências e o
// de outra. O anterior era UMA forma, UM tamanho e seis cores — e o Victor tinha razão: pobre.
//
// AS DUAS PEÇAS QUE AS REFERÊNCIAS CHAMAM PELO MESMO NOME, e que aqui viram UM componente:
//   • o CHIP  — duas das referências e o nosso de antes: metadado curto numa pílula.
//   • o SOBREPOSTO — a segunda dessas duas referências: contador no canto de OUTRA coisa (sino, avatar, item de menu).
// A chave é `anchor`. Sem ela, `children` é o conteúdo do chip — o uso de sempre, intacto. Com
// ela, `children` é o que se decora e o conteúdo vem de `count`/`content`/`dot`.
//
// `leading`/`trailing` são NÓ, não `IconName`, e isto não é preguiça de tipo: o `Icon` mora num
// módulo com `"use client"` (ele lê o sprite por hook), e este arquivo não tem a diretiva de
// propósito — ADR-0026. Um `Badge` que importasse `Icon` voltaria a custar os 118,5 KB que o
// item O1 tirou. Quem passa o glifo é quem já está no cliente.
//
// O QUE NÃO ENTROU, e as duas razões batem: **botão de fechar**. Pela `DIRECTION.md` §3.6, chip
// removível é `Tag`, não `Badge` — e um manipulador em JSX exigiria `"use client"` aqui, que é
// exatamente o que este arquivo existe para não ter. `Tag` não existe na Aurea: é lacuna de
// verdade, achada por esta leitura, e está registrada no REFERENCES.md.
export type BadgeEmphasis="soft"|"solid"|"outline"|"flat";
export type BadgeSize="xs"|"sm"|"md"|"lg";
export type BadgePlacement="top-end"|"top-start"|"bottom-end"|"bottom-start";
// R-01 (24/09/2026): `content` põe o selo do tamanho do texto DENTRO de uma coluna. O padrão
// segue o recipiente — medido: numa `.stack` o `.badge` estica (300 px numa coluna de 300), porque
// ela não declara `align-items`. O mesmo acontece no nativo; a prop é igual nos dois alvos.
export type BadgeFit="auto"|"content";
// `max` com `+` é o idioma universal do contador (três das referências o usam). Exportada porque quem
// escreve o nome acessível precisa do MESMO texto — "99+ unread" tem de bater com o que se vê.
export function formatBadgeCount(count:number,max=99){return count>max?`${max}+`:String(count)}
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>,RefAttributes<HTMLSpanElement>{
  variant?:BadgeVariant;
  /** A cor, com o NOME do nativo (DOC-11, 0.32.0: os mesmos nomes na web e no nativo). É o mesmo
   *  eixo do `variant`, e vence quando os dois vêm. */
  tone?:BadgeVariant;
  /** `soft` é o tom de sempre; `solid` preenche com o acento; `outline` é só contorno; `flat` (15/10/2026) é o tom de
   *  sempre SEM a linha em volta, como o selo da referência (que chamava essa forma de `flat`). */
  emphasis?:BadgeEmphasis;
  size?:BadgeSize;
  /** Ponto de estado antes do texto. Sozinho num `anchor`, ele É o badge. */
  dot?:boolean;
  leading?:ReactNode;
  trailing?:ReactNode;
  /** Foto redonda no início — o selo com imagem da referência. */
  image?:string;
  imageAlt?:string;
  /** Conteúdo numérico. Passa por `max` e some em zero, salvo `showZero`. */
  count?:number;
  max?:number;
  showZero?:boolean;
  /** `content`: do tamanho do texto mesmo numa coluna. Padrão `auto`, que segue o recipiente. */
  fit?:BadgeFit;
  /** Liga o modo SOBREPOSTO e escolhe o canto. `children` passa a ser o que se decora. */
  anchor?:BadgePlacement;
  /** `circle` recolhe o canto em 14% — é a sobreposição circular da referência, para avatar redondo. */
  anchorShape?:"square"|"circle";
  /** Esconde sem tirar o filho do lugar. */
  invisible?:boolean;
  /** Conteúdo do badge no modo sobreposto (no modo chip, quem manda é `children`).
   *  Chama-se assim, e não `content`, porque este colide com o atributo HTML de mesmo nome. */
  badgeContent?:ReactNode;
  /** O fio (ADR-0086, 28/10/2026): em volta do selo que não é cheio, o tom a 30%, por dentro. É linha — a exceção
   *  nomeada à ADR-0072, só quando o app escolhe. Escreve `data-ring`; o mesmo atributo num contêiner vale para os selos
   *  de dentro, e `ring={false}` tira um deles. No `solid`, não desenha nada. */
  ring?:boolean;
}
export function Badge({variant:variantProp="neutral",tone,emphasis="soft",size:sizeProp,dot,leading,trailing,image,imageAlt,count,max=99,showZero,fit="auto",anchor,anchorShape="square",invisible,badgeContent,ring,children,className,...props}:BadgeProps){
  // `brand` é o amarelo, com o nome do `Button`; `primary` continua valendo, como apelido. A classe é a mesma.
  const pedido=tone??variantProp,variant=pedido==="brand"?"primary":pedido;
  // Preso a outra peça, o selo é o contador de 16 até o app ESCOLHER um tamanho — então o `md` escolhido também
  // vira classe (`badge-md`), e a regra do contador deixa de valer (lote 134, o selo preso no tamanho pedido).
  const size=sizeProp??"md";
  const numero=count!=null?formatBadgeCount(count,max):undefined;
  const miolo=anchor?(numero??badgeContent):(numero??children);
  // Ponto puro: `dot` sem nada para mostrar. Aí o badge não tem conteúdo, e ganha medida própria.
  const soPonto=!!dot&&miolo==null;
  const chip=<span
    className={cx("badge",variant!=="neutral"&&`badge-${variant}`,emphasis!=="soft"&&`badge-${emphasis}`,
      (size!=="md"||(anchor&&sizeProp))&&`badge-${size}`,fit==="content"&&!anchor&&"badge-fit",
      anchor&&`badge-overlay badge-at-${anchor}`,anchor&&anchorShape==="circle"&&"badge-on-circle",
      anchor&&soPonto&&"badge-is-dot",className)}
    data-ring={ring===undefined?undefined:String(ring)}
    {...props}>
    {dot&&!soPonto&&<span className="badge-dot"/>}
    {image&&<img className="badge-image" src={image} alt={imageAlt??""}/>}
    {leading}
    {/* O lote 138a (o 1.0-G): o texto e o número do selo trocam com vida — o texto novo sobe do borrão, o número rola, e a
        largura acompanha. Em repouso, o mesmo texto de antes (a caixa `.badge-label` não tem caixa). */}
    {typeof miolo==="string"||typeof miolo==="number"?<SeloQueTroca rola={numero!=null||typeof miolo==="number"}>{String(miolo)}</SeloQueTroca>:miolo}
    {trailing}
  </span>;
  if(!anchor)return chip;
  // Some em zero por padrão, como na referência: caixa de entrada zerada não merece um "0" no canto.
  const escondido=invisible||(count===0&&!showZero)||(miolo==null&&!dot);
  // `aria-hidden` no contador, e o número vai para o nome de QUEM É DECORADO — regra da própria
  // documentação da referência e das três fontes de acessibilidade lidas em 17/08/2026. Sem isso, o
  // botão do sino é anunciado "sino 8" e ninguém sabe o que é o 8.
  // O selo preso entra crescendo do canto e sai encolhendo (o lote 138a) — a `AncoraDoSelo` desenha o mesmo `.badge-anchor`.
  return <AncoraDoSelo selo={escondido?null:React.cloneElement(chip,{"aria-hidden":true})}>{children}</AncoraDoSelo>;
}
/** `Chip` é outro nome do `Badge` (GAR-20, 19/10/2026): o nome que a referência dá à mesma peça. Igual em tudo. */
export type ChipProps=BadgeProps;
/** `Chip` é outro nome do `Badge` (GAR-20, 19/10/2026): o nome que a referência dá à mesma peça. Igual em tudo. */
export function Chip(props:BadgeProps){return <Badge {...props}/>}
/** O tom da barra: a mesma lista fechada do `ButtonTone`. Pausado é `neutral`; falha é `danger`. */
export type ProgressTone="brand"|"neutral"|"success"|"warning"|"danger"|"info";
export interface ProgressProps{
  /** 0 a 100; fora disso é grampeado. **Sem `value`, a barra é indeterminada** (AN-07): o total
   *  ainda não se sabe, e um pedaço corre pelo trilho, no lugar de um 0% que parece parado. */
  value?:number;
  /** O nome que o leitor de tela anuncia. Não aparece. */
  label?:string;
  /** O texto de apoio, no alto à direita — a saída de texto da barra de progresso da referência: velocidade, tempo
   *  que falta, bytes. Em texto, vai junto no `aria-valuetext`. */
  detail?:ReactNode;
  tone?:ProgressTone;
  /** 0.32.0: o rótulo À MOSTRA, no alto à esquerda (o da barra da referência). Sem ele, o `label` só
   *  nomeia a barra para o leitor de tela, como sempre. */
  showLabel?:boolean;
  /** 0.32.0: o valor ("60%") no alto à direita, quando não há `detail`. */
  showValue?:boolean;
  /** A espessura do trilho: sm 4, md 8, lg 12 — os da referência. */
  size?:ProgressSize;
  className?:string;
}
export type ProgressSize="sm"|"md"|"lg";
// AN-07 (03/10/2026). Tudo novo é acréscimo: com `value` e sem `detail` nem `tone`, a marcação é a
// de antes, mais a classe da caixa de fora. A anatomia é a da barra de progresso da referência: a
// saída no alto à direita, o trilho embaixo, e sem `aria-valuenow` quando não há total.
export function Progress({value,label,detail,tone="brand",showLabel,showValue,size="md",className}:ProgressProps){
  const semTotal=value==null||Number.isNaN(value);
  const pct=semTotal?undefined:Math.max(0,Math.min(100,value));
  const temApoio=detail!=null&&detail!==false&&detail!=="";
  // Texto vai no `aria-valuetext`, e o desenho dele sai do leitor de tela para não ser lido duas
  // vezes. Apoio que não é texto (um ícone, um link) fica onde está, para o leitor achar sozinho.
  const emTexto=temApoio&&(typeof detail==="string"||typeof detail==="number")?String(detail):undefined;
  const valuetext=emTexto==null?undefined:pct==null?emTexto:`${pct}%, ${emTexto}`;
  // O rótulo à mostra sai do leitor de tela (`aria-hidden`): quem nomeia a barra continua o `aria-label`,
  // com o mesmo texto — sem isso, o leitor o leria duas vezes. (Este arquivo não usa hook, então nada de
  // id gerado para `aria-labelledby`.)
  const rotuloVisivel=!!showLabel&&!!label;
  const valor=!temApoio&&showValue&&pct!=null?`${Math.round(pct)}%`:undefined;
  return <div className={cx("progress-field",className)}>
    {rotuloVisivel&&<span className="progress-label" aria-hidden="true">{label}</span>}
    {temApoio&&<div className="progress-detail" aria-hidden={emTexto!=null||undefined}>{detail}</div>}
    {/* O lote 137 (o 1.0-G): o número mostrado rola junto com a barra (o `NumeroQueRola`, que parado é o texto inteiro). */}
    {valor&&<div className="progress-detail" aria-hidden="true"><NumeroQueRola>{valor}</NumeroQueRola></div>}
    <div className={cx("progress",semTotal&&"progress-indeterminate",tone!=="brand"&&`progress-tone-${tone}`,size!=="md"&&`progress-${size}`)} role="progressbar"
      aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={valuetext}>
      <span style={pct==null?undefined:{width:`${pct}%`}}/></div>
  </div>}
// Skeleton (0.32.0): o "pulse" da referência é o padrão, e `animation="none"` o para. O "shimmer" dela
// (o brilho que corre) é DEGRADÊ, e degradê a Aurea não tem (CLAUDE.md §5) — não entra.
export type SkeletonAnimation="pulse"|"none";
// `width`, `height`, `radius` e `isLoading` (o lote 130, 01/12/2026 — a paridade com o nativo, os mesmos nomes): a medida da
// caixa sem escrever `style`, e o conteúdo de verdade no lugar dela quando `isLoading` é `false`. Na web a medida é de CSS
// (`"60%"`, `"3rem"`, `"var(--space-12)"`) e não número: a regra do check 23 (dimensão não é número cru — a densidade e o
// texto grande não alcançariam o pixel). O nativo continua com número, o da plataforma. O canto é um dos da Aurea: `sm`
// (o de sempre), `control` (a cápsula) ou `card`. Sem as props novas, a caixa de sempre.
export type SkeletonRadius="sm"|"control"|"card";
export interface SkeletonProps extends HTMLAttributes<HTMLDivElement>,RefAttributes<HTMLDivElement>{animation?:SkeletonAnimation;
  /** A largura, numa medida de CSS (`"60%"`, `"3rem"`). Padrão: a largura disponível. */
  width?:string;
  /** A altura, numa medida de CSS (`"0.875rem"`, `"var(--space-12)"`). Padrão: a do CSS (uma linha de texto). */
  height?:string;
  /** O canto: `sm` (o de sempre), `control` (a cápsula) ou `card` (o canto do cartão). */
  radius?:SkeletonRadius;
  /** `false` troca a caixa pelo conteúdo de verdade (`children`). Padrão: `true`, a caixa. O mesmo nome do `Button`. */
  loading?:boolean;
  /** @deprecated Use `loading`. Continua valendo; com os dois, vale o `loading`. */
  isLoading?:boolean}
const CANTO_DO_ESQUELETO={sm:"var(--radius-sm)",control:"var(--radius-control)",card:"var(--radius-card)"} as const;
// O lote 150 (o 1.0-G): com `isLoading`, quando o carregamento acaba, o conteúdo que entra no lugar da caixa sobe 4 e
// aparece, e a altura vai da caixa ao conteúdo, com a mola suave (o `EsqueletoQueRevela`). Parado, a marcação é a de antes:
// a caixa, ou o conteúdo sozinho. Sem `isLoading`, a caixa de sempre.
export function Skeleton({animation="pulse",width,height,radius,loading,isLoading:isLoadingAntigo,className,style,children,...props}:SkeletonProps){
  const isLoading=loading??isLoadingAntigo;
  const medida=width!=null||height!=null||radius!=null
    ?{...(width!=null?{inlineSize:width}:null),...(height!=null?{blockSize:height}:null),
      ...(radius!=null?{borderRadius:CANTO_DO_ESQUELETO[radius]}:null),...style}
    :style;
  const caixa=<div className={cx("skeleton",animation==="none"&&"skeleton-static",className)} aria-hidden="true" style={medida} {...props}>{isLoading===true?null:children}</div>;
  if(isLoading==null)return caixa;
  return <EsqueletoQueRevela carregando={isLoading} caixa={caixa}>{children}</EsqueletoQueRevela>}

// ── Identity ─────────────────────────────────────────────────────────────────────────────────
// `React.Children` não é hook — é utilitário de leitura de `children`, e roda no servidor.
export function AvatarGroup({children,max,total,label,size,className}:{children:ReactNode;max?:number;total?:number;label?:string;size?:Responsive<AvatarSize>;className?:string}){
  const itens=React.Children.toArray(children);
  const mostra=max?itens.slice(0,max):itens;
  const resto=(total??itens.length)-mostra.length;
  // O lote 138a (o 1.0-G): quem entra ou sai abre ou fecha a vaga com mola, e o "+N" rola — a `PilhaDeRetratos` desenha a
  // mesma `<div role="group">` de antes.
  return <PilhaDeRetratos label={label} className={cx("avatar-group",className)}>
    {mostra}
    {resto>0&&<span className={cx("avatar","avatar-count",peleDoEixo("avatar",size))} aria-hidden="true"><NumeroQueRola>{`+${resto}`}</NumeroQueRola></span>}
  </PilhaDeRetratos>}

// ── Code ─────────────────────────────────────────────────────────────────────────────────────
// O NÍVEL É MODIFICADOR DA CÉLULA, não classe na linha. O core pinta `.log-level.warn`, e a
// regra descendente que pintava a partir de uma classe no container (`.log-warn .log-level`)
// saiu do CSS de propósito — o comentário dela dizia, com todas as letras, que servia a um
// arquivo que não existe mais. O merge das duas linhagens ficou com o React da versão antiga
// contra o CSS da nova: `log-warn` era emitido e ninguém o pintava, e `.log-level` saía sem
// modificador nenhum. Os dois testes do `grade-do-core.test.tsx` pegaram os dois lados.
//
// `<time>` fica: é a semântica certa para a hora, e o core casa pela CLASSE, não pela tag.
export function LogStream({lines}:{lines:Array<{time?:string;level?:string;text:string}>}){return <div className="log-stream" role="log" aria-live="polite" tabIndex={0}>{lines.map((l,n)=><div key={n} className="log-line"><time className="log-time">{l.time}</time><span className={cx("log-level",l.level&&l.level.toLowerCase())}>{l.level}</span><span>{l.text}</span></div>)}</div>}

// ── Media ────────────────────────────────────────────────────────────────────────────────────
export function MediaPlayerShell({children,className,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>){return <div className={cx("media-player",className)} {...props}>{children}</div>}

// ── Navigation ───────────────────────────────────────────────────────────────────────────────
// HEADER — o nome era `Topbar` até 07/10/2026. O Victor mandou trocar pelo nome de mercado: no
// catálogo que reúne 38 design systems, "Header" é o de 16; "Topbar"/"Top bar", de 2. O nome
// antigo NÃO sai (regra dele: componente não se exclui) — `Topbar` continua, logo abaixo, como o
// mesmo componente. As classes `.topbar*` também ficam: trocar quebraria quem as usa no CSS.
//
// B-07 (24/09/2026): `divider` põe a linha de baixo na `flush`. Ela é fundo igual ao da página e
// gruda no topo; sem linha, o conteúdo passa por baixo dela e nada diz onde a barra acaba. Só na
// `flush`: a `floating` e a `pill` são caixas com borda própria.
//
// GAR-01 (07/10/2026): o CABEÇALHO DE SITE é este componente com quatro props a mais, e não uma
// peça nova (regra do Victor: peça nova entra como variação). A referência principal tirou o dela
// na versão atual e publicou como montar um; dele vêm a altura (64, o `--topbar-height`), o
// `aria-current="page"` no item atual com a cor de destaque, e o menu do celular abaixo de 768.
//   • `items` é a MESMA lista do `Sidebar` e do `BottomNav` (`SidebarItem`): o app não mantém duas
//     listas do mesmo menu. Daqui só se usam `id`, `label`, `href` e `render`; subitens, ícone e
//     `onClick` ficam de fora — a barra é plana, e marcação pura não prende manipulador.
//   • O MENU DO CELULAR é um POPOVER nativo, sem JavaScript: o botão é o `popovertarget` e o painel
//     é o `<nav popover="auto">`, o mesmo mecanismo da gaveta do `AppShell`. Os links descem num
//     painel logo abaixo da barra. Era um `<details>` na primeira versão do K2; o Victor escolheu o
//     popover (07/10/2026, opção "B") depois da medição nos três motores: com o `<details>` nem o
//     Esc nem o toque fora fechavam o painel; com o popover os dois fecham, o Esc devolve o foco ao
//     botão, e o Tab depois do botão entra no painel (medido também no WebKit 26.5, com o painel
//     aberto pelo teclado — o defeito da ADR-0019 não se repete aqui). O `Header` continua de
//     servidor. Limite declarado: em app com rota no cliente, o painel não fecha sozinho ao trocar
//     de página — dê ao `Header` uma `key` que mude com a rota.
//   • O `id` do painel é FIXO (`aurea-header-menu`), como o da gaveta do `AppShell`: marcação pura
//     não chama `useId` (o check 26 exigiria a diretiva de cliente no arquivo inteiro). Página com
//     dois cabeçalhos de site passa um `menuId` diferente para cada um.
//   • `maxWidth` alinha o miolo da barra com o `Container` da página, pela mesma escala.
export interface HeaderProps extends HTMLAttributes<HTMLElement>, RefAttributes<HTMLElement>{
  /** A pele: `floating` (caixa solta), `flush` (encostada, o fundo da página) ou `pill` (cápsula). */
  variant?:HeaderVariant;
  /** A marca. No `AppShell`, é aqui que entra também o botão que abre a lateral. */
  brand?:ReactNode;
  /** Só na `flush` (B-07): a linha embaixo da barra. */
  divider?:boolean;
  /** Só na `flush` (o lote 130, 01/12/2026 — o mesmo nome e os mesmos valores do nativo, R-02): o recuo dos lados. `bar` (20, o
   *  de sempre), `page` (16, o recuo do conteúdo, para o título alinhar com o texto embaixo) ou `none` (a barra que já vai dentro
   *  de um conteúdo com recuo). */
  inset?:HeaderInset;
  /**
   * Os links do site (GAR-01) — a mesma lista do `Sidebar` e do `BottomNav`. No celular (abaixo
   * de 768) eles saem da barra e entram no painel do botão de menu.
   */
  items?:SidebarItem[];
  /** O `id` do item da página atual: ganha `aria-current="page"` e a cor de destaque. */
  current?:string;
  /** O que fica do lado direito: busca, botão de ação, conta. Fica na barra também no celular. */
  actions?:ReactNode;
  /** Até onde o miolo da barra cresce, pela escala do `Container` (`sm` 640 … `2xl` 1536, `full`). Na `pill` (o site B,
   *  30/10/2026), a cápsula passa a ser o miolo, da largura do `Container`, e não do conteúdo. */
  maxWidth?:ContainerSize;
  /**
   * Onde ficam os links (14/10/2026): `"end"` (o padrão) logo antes das ações, na outra ponta da marca; `"start"`
   * colados na marca, com as ações na outra ponta — a página inicial da referência. O nome é o `justify` do
   * conteúdo da barra dela.
   */
  itemsJustify?:"start"|"end";
  /**
   * A altura (15/10/2026): `"md"` (o padrão, 64 — a do guia de barra da referência) ou `"sm"` (56, a do topo da página
   * inicial dela), com 6 entre as ações em vez de 8.
   */
  size?:"md"|"sm";
  /**
   * Na `flush` (15/10/2026) e na `pill` (o site B, 30/10/2026): o fundo transparente que EMBAÇA o que passa por baixo,
   * como o topo da página inicial da referência. Quem pede menos transparência no sistema, ou o navegador sem desfoque,
   * recebe o fundo cheio.
   */
  blurred?:boolean;
  /** O que entra no MENU DO CELULAR, embaixo dos links (15/10/2026): o GitHub, a conta. Na barra larga não aparece. */
  menuActions?:ReactNode;
  /** O nome da navegação para o leitor de tela. Padrão: `"Main"`. */
  navLabel?:string;
  /** O nome do botão de menu do celular. Padrão: `"Menu"`. */
  menuLabel?:string;
  /** O `id` do painel do celular. Padrão: `"aurea-header-menu"`. Troque só se a página tiver dois cabeçalhos de site. */
  menuId?:string;
  /**
   * A SEGUNDA LINHA (lote T, 17/10/2026): as áreas do site, cada uma com o ícone, como a linha das áreas da documentação da
   * referência. A atual (`currentTab`) ganha `aria-current="page"` e o traço embaixo. Fica por último na ordem do Tab.
   */
  tabs?:HeaderTab[];
  /** O `id` da área atual da segunda linha. */
  currentTab?:string;
  /** O nome da segunda linha para o leitor de tela. Padrão: `"Sections"`. */
  tabsLabel?:string;
  /** O que fica na PONTA da segunda linha, do lado oposto das áreas (bloco 1, o 5-A — 23/10/2026): a chave Web | Native
   *  da documentação da referência. Some abaixo de 768, como lá. Sem `tabs`, não aparece. */
  tabsEnd?:ReactNode;
}
/** Uma área da segunda linha do `Header`: o nome, o endereço e, se quiser, o ícone (o desenho que o app passa). */
export interface HeaderTab{id:string;label:ReactNode;href?:string;icon?:ReactNode;render?:SidebarItem["render"]}
// O item da barra e o do painel são o MESMO elemento com a mesma pele: o atual é o atual nos dois.
function linksDoHeader(items:SidebarItem[],current:string|undefined){
  return <ul className="topbar-links">{items.map(it=>{
    // O `onClick` do item vale aqui também (06/11/2026): a `Sidebar` o liga e o `Header` o jogava fora — o mesmo `SidebarItem`
    // fazia coisas diferentes nas duas peças. Não é hook: é a prop do `<a>`, que a marcação pura pode passar.
    const p={className:"topbar-link","aria-current":it.id===current?"page" as const:undefined,onClick:juntarToque(it.onPress,it.onClick),children:it.label};
    return <li key={it.id}>{it.render?fundirRender(it.render,p,"a"):<a href={it.href} {...p}/>}</li>;
  })}</ul>;
}
/** O recuo dos lados do `Header` `flush`: o mesmo do `AureaHeaderInset` do nativo. */
export type HeaderInset="bar"|"page"|"none";
export function Header({variant="floating",divider,inset="bar",brand,items,current,actions,maxWidth,itemsJustify="end",size="md",blurred,menuActions,navLabel="Main",menuLabel="Menu",menuId="aurea-header-menu",tabs,currentTab,tabsLabel="Sections",tabsEnd,children,className,...props}:HeaderProps){
  const site=!!items&&items.length>0,comAbas=!!tabs&&tabs.length>0;
  const miolo=<>
    {brand!=null&&<div className="brand">{brand}</div>}
    {site&&<nav className="topbar-nav" aria-label={navLabel}>{linksDoHeader(items!,current)}</nav>}
    {children}
    {actions!=null&&<div className="topbar-actions">{actions}</div>}
    {site&&<>
      <button type="button" className="btn btn-ghost btn-icon topbar-menu-toggle" popoverTarget={menuId} aria-label={menuLabel}><span className="topbar-menu-icon" aria-hidden="true"/></button>
      <nav id={menuId} popover="auto" className="topbar-menu-panel" aria-label={navLabel}>{linksDoHeader(items!,current)}
        {menuActions!=null&&<div className="topbar-menu-actions">{menuActions}</div>}</nav>
    </>}
    {comAbas&&(()=>{
      const abas=<nav className="topbar-tabs" aria-label={tabsLabel}>{tabs!.map(t=>{
        const p={className:"topbar-tab","aria-current":t.id===currentTab?"page" as const:undefined,
          children:<>{t.icon!=null&&<span className="topbar-tab-icon" aria-hidden="true">{t.icon}</span>}<span>{t.label}</span></>};
        return <React.Fragment key={t.id}>{t.render?fundirRender(t.render,p,"a"):<a href={t.href} {...p}/>}</React.Fragment>;
      })}</nav>;
      // Sem o encaixe, a marcação de sempre; com ele, a linha das áreas e a ponta numa mesma faixa.
      return tabsEnd==null?abas:<div className="topbar-tabs-row">{abas}<div className="topbar-tabs-end">{tabsEnd}</div></div>;
    })()}
  </>;
  return <header className={cx("topbar",`topbar-${variant}`,divider&&variant==="flush"&&"topbar-divider",variant==="flush"&&inset!=="bar"&&`topbar-inset-${inset}`,site&&"topbar-site",site&&itemsJustify==="start"&&"topbar-items-start",size==="sm"&&"topbar-sm",blurred&&(variant==="flush"||variant==="pill")&&"topbar-blurred",maxWidth&&"topbar-contained",comAbas&&"topbar-with-tabs",className)} {...props}>
    {maxWidth?<div className={cx("container",maxWidth!=="xl"&&`container-${maxWidth}`,"topbar-inner")}>{miolo}</div>:miolo}
  </header>;
}
/** @deprecated `Topbar` é o nome antigo do `Header` (07/10/2026). Continua funcionando, igual; use `Header`. */
export function Topbar(props:HeaderProps){return <Header {...props}/>}

// ── System / interno ─────────────────────────────────────────────────────────────────────────
// Kbd — representação de tecla/atalho. <kbd> é o elemento HTML certo; a pele é nossa. Ele já
// morava fora da casa dele (no `internal.tsx`, por causa do `Button`); agora mora aqui, pelo
// mesmo motivo elevado a regra.
// 0.32.0: uma tecla de UM caractere ("K", "⌘", "/") sai redonda (`kbd-single`), e uma palavra
// ("Esc", "Enter") em cápsula — o canto da Aurea sobre a medida da referência. Conta-se o que a
// pessoa vê (`Array.from` não parte um emoji ao meio); conteúdo que não é texto fica em cápsula.
const umCaractere=(c:React.ReactNode)=>(typeof c==="string"||typeof c==="number")&&Array.from(String(c).trim()).length===1;
// Lote 134 (01/12/2026): o SÍMBOLO de tecla ganha nome para o leitor de tela. "⌘" sozinho era lido como "símbolo de
// lugar de interesse" ou não era lido. O texto que se vê fica INTEIRO, num pedaço só, para os olhos (`aria-hidden`: o
// desenho das letras não muda nem 0,1), e o que se ouve vai em texto escondido (`.sr-only`): "⌘K" é lido "Command K".
// Tudo num `<span>` só, para a `.kbd` (flex, com `gap`) não ganhar vão. Os nomes são os da referência (em inglês, como
// o que está escrito nas teclas: "Shift", "Tab").
const NOME_DA_TECLA:Record<string,string>={"⌘":"Command","⇧":"Shift","⌃":"Control","⌥":"Option","↵":"Enter","⏎":"Enter",
  "⌫":"Delete","⌦":"Forward Delete","⎋":"Escape","⇥":"Tab","⇪":"Caps Lock","↑":"Up","→":"Right","↓":"Down","←":"Left",
  "⇞":"Page Up","⇟":"Page Down","↖":"Home","↘":"End","␣":"Space"};
function teclasComNome(c:React.ReactNode):React.ReactNode{
  if(typeof c!=="string")return c;
  const letras=Array.from(c);
  if(!letras.some(l=>l in NOME_DA_TECLA))return c;
  const falado=letras.map(l=>NOME_DA_TECLA[l]?` ${NOME_DA_TECLA[l]} `:l).join("").replace(/\s+/g," ").trim();
  return <span><span aria-hidden="true">{c}</span><span className="sr-only">{falado}</span></span>;
}
export function Kbd({children,className,...props}:HTMLAttributes<HTMLElement>&RefAttributes<HTMLElement>){return <kbd className={cx("kbd",umCaractere(children)&&"kbd-single",className)} {...props}>{teclasComNome(children)}</kbd>}

// ── Inputs ───────────────────────────────────────────────────────────────────────────────────
// Os seis controles abaixo NÃO prendem manipulador nenhum: quem escuta `onChange` é o consumidor,
// e por isso eles são marcação. O `Field`, o `Input` e o `Combobox` ficaram no `inputs.tsx` —
// aqueles chamam hook de verdade.
// O `Select` SAIU DAQUI em 24/09/2026 e mora no `inputs-client.tsx`. Ele era o `<select>` nativo,
// e a lista que o nativo abre é do sistema operacional — CSS de autor não a alcança. O Victor mandou
// trocar: "tudo deve ser padrão aurea". Pele própria na lista exige motor, e motor exige cliente.
// O textarea não tem `size` no HTML (tem rows/cols), então aqui não há nada a tirar.
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>,RefAttributes<HTMLTextAreaElement>{size?:Responsive<FieldSize>;
  /** 0.32.0, a da referência: `secondary` é o fundo neutro, para o campo dentro de um cartão. */
  variant?:FieldVariant}
export const Textarea=/*@__PURE__*/forwardRef<HTMLTextAreaElement,TextareaProps>(function Textarea({className,size,variant,...props},ref){return <textarea ref={ref} className={cx("textarea",peleDoEixo("textarea",size),variant==="secondary"&&"textarea-secondary",className)} {...props}/>});
// `size` nos três marcáveis pela mesma razão do campo: uma linha de formulário com um campo `sm`
// e um checkbox de tamanho fixo ao lado desalinha. O degrau vai na MARCA, não no rótulo.
// `variant="pill"` (o site B, o "Mark as done" — aprovado pela bancada em 01/11/2026, o item 4): a cápsula em volta, o alvo
// inteiro, de 44 (`--target-min`, a caixa 24) ou, com `size` sm/md, de 36 (`--control-h-md`, a caixa 20). `tone="success"`
// pinta a marcada de "feito" (a cápsula no verde a 18%, a letra e a caixa no verde). Sem `pill`, a caixa de sempre.
// D-00 (0.64.0): o MEIO-MARCADO não é atributo de HTML — é a propriedade `indeterminate` do campo, que só existe no
// navegador (é ela que faz o leitor de tela dizer "misto"). Um ref de função a liga sem hook — esta marcação continua
// pura — e repassa o elemento ao `ref` do app. Sem a prop, o `ref` do app passa como veio. É o que a `DataGrid` já fazia
// no "selecionar todos"; a referência chama a prop do mesmo nome.
function refDoMeio(indeterminate:boolean|undefined,ref:React.Ref<HTMLInputElement>|undefined):React.Ref<HTMLInputElement>|undefined{
  if(indeterminate==null)return ref;
  return (el:HTMLInputElement|null)=>{
    if(el)el.indeterminate=indeterminate;
    if(typeof ref==="function")ref(el);else if(ref)(ref as React.RefObject<HTMLInputElement|null>).current=el;
  };
}
// `align` (o lote 130, 01/12/2026 — o mesmo nome e os mesmos valores do nativo, E5): onde a marca fica na altura do texto.
// `start`, no meio da PRIMEIRA linha, e `center`, no meio do bloco inteiro — só muda com texto de mais de uma linha. Sem ele,
// cada peça fica como sempre foi na web: a caixa e o rádio no `start`, a chave no `center`.
export type ControlAlign="center"|"start";
export function Checkbox({label,labelHidden,description,size,variant="default",tone,indeterminate,align,ref,className,onChange,onCheckedChange,...props}:Omit<InputHTMLAttributes<HTMLInputElement>,"size">&RefAttributes<HTMLInputElement>&{label:ReactNode;labelHidden?:boolean;description?:ReactNode;size?:Responsive<FieldSize>;variant?:"default"|"pill";tone?:"success";
  /** Avisa o app com verdadeiro/falso, o mesmo nome do `Switch` e do nativo. Com o `onChange`, os dois rodam, este primeiro. */
  onCheckedChange?:(checked:boolean)=>void;
  /** Onde a marca fica na altura do texto. O mesmo nome do nativo. */
  align?:ControlAlign;
  /** O meio-marcado: o "selecionar todos" com só parte escolhida. Desenha o tracinho e o leitor de tela diz "misto".
   *  O app controla: o clique marca ou desmarca o campo, e o app decide se ele continua meio-marcado. */
  indeterminate?:boolean}){
const campoRef=refDoMeio(indeterminate,ref);
const campo={...props,onChange:juntarMarcado<ChangeEvent<HTMLInputElement>>(onCheckedChange,onChange)};
if(variant==="pill")return <label className={cx("checkbox","checkbox-pill",(size==="sm"||size==="md")&&"checkbox-pill-md",className)} data-tone={tone}><input type="checkbox" ref={campoRef} {...campo}/><span className="control-mark"/><span className={labelHidden?"sr-only":undefined}>{label}</span></label>;
return <label className={cx("checkbox",labelHidden&&"checkbox-bare",align==="center"&&"control-align-center",className)}><input type="checkbox" ref={campoRef} {...campo}/><span className={cx("control-mark",peleDoEixo("control-mark",size))}/><span className={labelHidden?"sr-only":undefined}><strong>{label}</strong>{description&&<><br/><span className="muted">{description}</span></>}</span></label>}
// `description` no `Radio` e no `Switch` (15/10/2026, a referência tem nos dois): a linha apagada embaixo do nome, do
// mesmo jeito do `Checkbox`. Sem ela, a marcação é a de sempre.
const comDescricao=(label:ReactNode,description:ReactNode)=>description?<span><strong>{label}</strong><br/><span className="muted">{description}</span></span>:label;
// `labelHidden` (15/10/2026) no `Radio` e no `Switch`, o mesmo do `Checkbox`: o nome sai da tela e fica para o leitor
// de tela — a fileira de controles sem rótulo da vitrine da referência.
export function Radio({label,labelHidden,description,size,align,className,onChange,onCheckedChange,...props}:Omit<InputHTMLAttributes<HTMLInputElement>,"size">&RefAttributes<HTMLInputElement>&{label:ReactNode;labelHidden?:boolean;description?:ReactNode;size?:Responsive<FieldSize>;
  /** Avisa o app quando este rádio passa a ser o escolhido, o mesmo nome do `Switch` e do nativo. Com o `onChange`, os dois
   *  rodam, este primeiro. */
  onCheckedChange?:(checked:boolean)=>void;
  /** Onde a marca fica na altura do texto. O mesmo nome do nativo. */
  align?:ControlAlign}){const campo={...props,onChange:juntarMarcado<ChangeEvent<HTMLInputElement>>(onCheckedChange,onChange)};return <label className={cx("radio",labelHidden&&"radio-bare",align==="center"&&"control-align-center",className)}><input type="radio" {...campo}/><span className={cx("control-mark",peleDoEixo("control-mark",size))}/>{labelHidden?<span className="sr-only">{comDescricao(label,description)}</span>:comDescricao(label,description)}</label>}
// `indicatorPlacement` (15/10/2026, o Victor: "A sim"): a chave no FIM, como o "Allow notifications" da vitrine da
// referência — o nome e a descrição à esquerda. O mesmo nome do `RadioGroup` do nativo. Muda só a ordem do DESENHO: o
// campo escondido continua logo antes da chave (o CSS do estado depende disso), e o rótulo é um só para o leitor.
// `onCheckedChange` (0.81.0, DOC-11; o Victor: "Sim, os dois jeitos"): avisa o app com verdadeiro/falso, como o `Switch`
// do nativo — o mesmo nome do item de marcar do menu, nos dois alvos. O `onChange` de sempre (o evento do campo) continua;
// com os dois, os dois rodam, o `onCheckedChange` primeiro (`juntarMarcado`, no `pure.tsx`).
export function Switch({label,labelHidden,description,indicatorPlacement="start",size,align,className,onChange,onCheckedChange,...props}:Omit<InputHTMLAttributes<HTMLInputElement>,"size">&RefAttributes<HTMLInputElement>&{label:ReactNode;labelHidden?:boolean;description?:ReactNode;indicatorPlacement?:"start"|"end";size?:Responsive<FieldSize>;onCheckedChange?:(checked:boolean)=>void;
  /** Onde a chave fica na altura do texto. O mesmo nome do nativo. */
  align?:ControlAlign}){const campo={...props,onChange:juntarMarcado<ChangeEvent<HTMLInputElement>>(onCheckedChange,onChange)};return <label className={cx("switch",labelHidden&&"switch-bare",indicatorPlacement==="end"&&"switch-end",align==="start"&&"control-align-start",className)}><input type="checkbox" role="switch" {...campo}/><span className={cx("switch-track",peleDoEixo("switch-track",size))}/><span className={labelHidden?"sr-only":undefined}>{comDescricao(label,description)}</span></label>}
// `orientation` no `<input type=range>` NATIVO — a vertical não exige trocar de motor, e isso foi
// medido nos três navegadores. Sem `aria-orientation`: o papel `slider` é implícito do elemento e
// o navegador já anuncia a orientação a partir do writing-mode; pôr o atributo à mão criaria uma
// segunda fonte de verdade que pode divergir do que o CSS fez.
export type RangeOrientation="horizontal"|"vertical";
export function Range({orientation,className,...props}:InputHTMLAttributes<HTMLInputElement>&RefAttributes<HTMLInputElement>&{orientation?:Responsive<RangeOrientation>}){return <input className={cx("range",peleDoEixo("range",orientation,"horizontal","range"),className)} type="range" {...props}/>}

// ── PORTADO da linhagem da ATIVIDADE-2 no merge de 28/08/2026 ────────────────────────────────
// Estes cinco não existiam em lugar nenhum da `main`. Entram no `markup` e não no `-client`
// porque nenhum deles usa hook: são marcação e `cx`, então chegam como componente de SERVIDOR,
// que é o ganho do item O1.

// TAMANHO DE CAMPO (G-FORM-01). Três degraus, que é onde as referências convergem: uma
// dá sm/md/lg ao input e ao select, outra dá small/medium ao campo base. Não são os cinco do
// botão — campo com xs não cabe texto digitável, e xl é caixa de busca de página inteira, que é
// composição e não tamanho. `Extract` em vez de união solta para o degrau ser O MESMO do botão:
// um `sm` de campo e um `sm` de botão ao lado têm de medir igual (§23 e §132 da ATIVIDADE-2).
export type FieldSize=Extract<ComponentSize,"sm"|"md"|"lg">;
// O DESENHO DO CAMPO (0.32.0), o da referência: `primary` é o campo de sempre (fundo de campo e
// borda); `secondary` é o de fundo neutro, sem borda, para quando o campo mora dentro de um cartão —
// lá o fundo de campo some contra o cartão.
export type FieldVariant="primary"|"secondary";
// `md` é a classe base — não existe `.input-md`, como não existe `.btn-md`. O prefixo é escrito
// literal em cada chamada (`input-${size}`, e não `${base}-${size}`) porque é assim que o check 15
// enxerga uma classe montada em tempo de execução; com prefixo dinâmico ele para de proteger a
// fronteira do core justamente nas classes novas.

// RÓTULO avulso. O `Field` já traz o dele, e é o caminho normal; este existe para quem monta o
// próprio campo — uma linha de tabela editável, um filtro que não é um `Field`. Sem ele, quem sai
// do `Field` escreve um `<label>` cru e perde a pele.
// `trailing` (o lote 130, 01/12/2026 — o mesmo nome do nativo): o que vai na outra ponta do rótulo — "Opcional", a contagem de
// letras. O `.label` já reparte a linha entre as duas pontas. O espaço entre as duas não aparece (é só espaço numa linha
// flexível) e separa as palavras no nome que o leitor de tela lê ("Bio Opcional", e não "BioOpcional").
export function Label({htmlFor,trailing,className,children,...props}:HTMLAttributes<HTMLLabelElement>&RefAttributes<HTMLLabelElement>&{htmlFor?:string;
  /** O que vai na outra ponta do rótulo. */
  trailing?:ReactNode}){return <label htmlFor={htmlFor} className={cx("label",className)} {...props}>{trailing!=null?<><span>{children}</span>{" "}{trailing}</>:children}</label>}

// `orientation` (G-AXIS-01): a linha do formulário de configurações — rótulo à esquerda,
// controle à direita — só saía da Aurea com CSS ad hoc. Uma das referências tem um terceiro valor,
// `responsive`, que NÃO entrou aqui e a ausência é medida: lá ele depende de uma container query
// com contêiner NOMEADO, declarado por um componente de grupo de campos que a Aurea
// não tem. Um elemento não consulta o próprio tamanho, então `responsive` sem esse componente
// seria media query de viewport — que responde a pergunta errada, porque quem aperta o campo é o
// cartão em volta dele, não a janela. Fica em `G-AXIS-02`.

// DOIS EIXOS INDEPENDENTES, e a separação é o coração da ADR-0048.
//
//   side    ESTRUTURAL   — o adorno pertence antes ou depois do controle. Decide o DOM, decide a
//                          ordem de foco, e por isso NÃO é responsivo: trocar `start`/`end` por
//                          largura mudaria a sequência lógica, que é outra coisa.
//   layout  VISUAL       — ao lado ou em faixa própria. É geometria pura, e é o que responde a
//                          espaço: `inline ↔ block` não mexe em ordem nenhuma.
//
// Substituiu o `align` de quatro valores em 22/08/2026 (quebra registrada no CHANGELOG). A
// migração é mecânica: `inline-start` → `side="start" layout="inline"`, e assim por diante.
export type AddonSide="start"|"end";
export type AddonLayout="inline"|"block";

function ladoDoAdorno(no:ReactNode):"start"|"end"|null{
  if(!React.isValidElement(no))return null;
  const p=no.props as {side?:AddonSide;className?:string};
  if(no.type===InputGroupAddon)return p.side??"start";
  // o adorno já desenhado: numa página de servidor o `Field` refaz o grupo a partir da marcação pronta (item 8b)
  const feito=no.type==="span"?/(?:^| )input-group-addon-(start|end)(?: |$)/.exec(p.className??""):null;
  return feito?feito[1] as AddonSide:null;
}

// A-08 (24/09/2026): `width` tira o grupo dos 100% — `"20rem"` para uma medida, `"auto"` para o
// tamanho do conteúdo. Sem ela, 100% como sempre. Com ela, o grupo também deixa de crescer numa
// fila (`flex:none`): o `flex:1` que as barras dão a ele desfaria a medida pedida.
// 0.67.0 (ADR-0094): `aria-invalid` não fica na caixa — vai para o campo do meio (o que não é adorno), que é quem o leitor
// de tela ouve e quem a regra do inválido lê (`.input-group:has(>[aria-invalid="true"])`). O `Field` com `error` o manda
// sozinho. O campo que já diz o seu `aria-invalid` vence.
// O lote 135 (a paridade com o nativo): `disabled` e `size`, como no nativo. O `size` vai ao campo do meio (a altura do
// grupo já segue a dele); o `disabled` vai ao campo do meio e aos BOTÕES dos adornos (o que tem `onClick`, `onPress` ou
// `href`, ou é um `<button>`) — o ícone e o texto ficam como estão. O que o filho já diz de si vence.
export function InputGroup({className,children,width,style,disabled,size,"aria-invalid":invalido,"aria-labelledby":rotuladoPor,"aria-describedby":descritoPor,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>&{width?:string;
  /** O campo e os botões de dentro indisponíveis (o lote 135, o nome do nativo). */
  disabled?:boolean;
  /** O degrau do campo de dentro, `sm`, `md` ou `lg` (o lote 135, o nome do nativo). */
  size?:Responsive<FieldSize>}){
const filhos=React.Children.toArray(children);
const ehApertavel=(f:React.ReactElement<Record<string,unknown>>)=>f.type==="button"||["onClick","onPress","href"].some(k=>f.props[k]!==undefined);
const adorno=(f:React.ReactNode)=>{
  if(!disabled||!React.isValidElement<Record<string,unknown>>(f))return f;
  return React.cloneElement(f,{},React.Children.map(f.props.children as React.ReactNode,b=>
    React.isValidElement<Record<string,unknown>>(b)&&ehApertavel(b)&&b.props.disabled===undefined?React.cloneElement(b,{disabled:true}):b));
};
const inicio=filhos.filter(f=>ladoDoAdorno(f)==="start").map(adorno);
const fim=filhos.filter(f=>ladoDoAdorno(f)==="end").map(adorno);
// O inválido (0.67.0) e a ligação ao rótulo e à frase do `Field` (0.68.0) vão para o campo do MEIO, e não para a caixa:
// é ele que recebe o foco. O que o campo já diz de si vence — o `aria-invalid` e o nome dele; a frase SOMA à dele.
const meio=filhos.filter(f=>ladoDoAdorno(f)===null).map(f=>{
  if(!React.isValidElement<Record<string,unknown>>(f)||typeof f.type==="symbol")return f;
  const p=f.props, extra:Record<string,unknown>={};
  if(invalido!==undefined&&p["aria-invalid"]===undefined)extra["aria-invalid"]=invalido;
  if(rotuladoPor&&p["aria-label"]===undefined&&p["aria-labelledby"]===undefined)extra["aria-labelledby"]=rotuladoPor;
  if(descritoPor)extra["aria-describedby"]=[p["aria-describedby"],descritoPor].filter(Boolean).join(" ");
  if(disabled&&p.disabled===undefined)extra.disabled=true;
  if(size!==undefined&&p.size===undefined&&typeof f.type!=="string")extra.size=size;
  return Object.keys(extra).length?React.cloneElement(f,extra):f;});
return <div className={cx("input-group",className)} style={width!=null?{inlineSize:width,flex:"none",...style}:style} {...props}>{[...inicio,...meio,...fim]}</div>}

// `layout` é responsivo, e a triagem que o autorizou está no `G-AXIS-07`: com o adorno em linha,
// a 200px de caixa sobram 48% da largura para o campo; com ele em faixa, 99%. Não é preferência
// de desenho — é o campo deixar de caber.
//
// `padrao: ""` porque as duas geometrias têm regra própria: um `inline` que não emitisse classe
// ficaria sem o recuo, que mora na regra composta `.…-inline.…-start`.
export function InputGroupAddon({side="start",layout="inline",className,children,...props}:HTMLAttributes<HTMLSpanElement>&RefAttributes<HTMLSpanElement>&{side?:AddonSide;layout?:Responsive<AddonLayout>}){
return <span className={cx("input-group-addon",`input-group-addon-${side}`,peleDoEixo("input-group-addon",layout,"","input-group-addon"),className)} {...props}>{children}</span>}

// PORTADO no merge de 28/08/2026: não existia na `main`, e a pele (`.aspect-ratio`) veio junto
// no core. Marcação pura — uma linha de CSS —, então é servidor.
// PROPORÇÃO FIXA. Quatro referências têm. Hoje é uma linha de CSS — `aspect-ratio` é suportado em
// todo navegador que a Aurea alcança —, e ainda assim é componente: sem ele cada consumidor
// escreve o `padding-top: 56.25%` de 2015, ou esquece o `min-width: 0` que impede a caixa de
// estourar dentro de um grid.
export function AspectRatio({ratio=1,className,style,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>&{ratio?:number}){return <div className={cx("aspect-ratio",className)} style={{aspectRatio:ratio,...style}} {...props}/>}

// ── 0.32.0, passo 6: três peças da referência que não pedem o navegador ─────────────────────────

// Link — o link de texto da referência: peso médio, a cor de link da Aurea (`--link`), sem sublinhado;
// com o mouse (ou apertado), o sublinhado de 1,5 a 4 da letra, na cor esmaecida a meia força. `external`
// abre noutra aba (`target="_blank"` com `rel="noopener noreferrer"`) e põe a seta da referência — o
// `arrow-up-right` do Phosphor desenhado por MÁSCARA no CSS, porque este arquivo não importa o `Icon`
// (ele usa hook). `disabled` não navega: o link sai SEM `href`, com `aria-disabled`.
// S-13 (0.63.0): a seta é só para quem vê. Quem ouve recebe o aviso em texto escondido — "(opens in a new
// tab)" — e o app troca a frase por `externalLabel`, como o `directionLabel` do `KPI`: este arquivo não lê o
// `AureaStrings` (é hook). O espaço vai DENTRO do texto escondido, para não abrir vão entre a palavra e a seta.
export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>,RefAttributes<HTMLAnchorElement>{
  /** Abre noutra aba e mostra a seta. */
  external?:boolean;
  /** O aviso que o leitor de tela ouve num link `external`. Padrão: "(opens in a new tab)". */
  externalLabel?:string;
  /** Não navega: sai sem `href` e com `aria-disabled`. */
  disabled?:boolean;
}
const AVISO_DE_NOVA_ABA="(opens in a new tab)";
export function Link({external,externalLabel,disabled,href,target,rel,className,children,...props}:LinkProps){
  return <a className={cx("link",className)} href={disabled?undefined:href} aria-disabled={disabled||undefined}
    target={external?target??"_blank":target} rel={external?rel??"noopener noreferrer":rel} {...props}>
    {children}{external&&<span className="link-external" aria-hidden="true"/>}
    {external&&<span className="sr-only">{" "+(externalLabel??AVISO_DE_NOVA_ABA)}</span>}
  </a>;
}

// ColorSwatch — a amostra de cor da referência, só REDONDA (decisão do Victor): um círculo da cor pedida com um
// anel de 1 por dentro, que segura a amostra branca no fundo branco. Tamanhos da referência: xs 16, sm 24, md 32,
// lg 36, xl 40. É imagem (`role="img"`): o nome é `label`, e sem ele, o próprio valor da cor.
// O XADREZ entra só onde há transparência (o Victor, 14/10/2026: "xadrez sim, quadrado não") — é como se vê que a
// cor é transparente. A amostra sabe quando: a cor em hex/`rgb()`/`hsl()` com alfa abaixo de 1.
export type ColorSwatchSize="xs"|"sm"|"md"|"lg"|"xl";
export interface ColorSwatchProps extends HTMLAttributes<HTMLSpanElement>,RefAttributes<HTMLSpanElement>{
  /** Qualquer cor do CSS: `#f0c200`, `oklch(…)`, `var(--primary)`. */
  color:string;
  size?:ColorSwatchSize;
  /** O nome que o leitor de tela anuncia ("Amarelo Aurea"). Sem ele, o valor da cor. */
  label?:string;
}
// AS AMOSTRAS PARA ESCOLHER (0.32.0, ADR-0069 — a "C" do Victor, "como VARIAÇÃO do ColorSwatch"): com `options`,
// a amostra vira um GRUPO de escolha — a paleta fechada. São botões de opção NATIVOS, um por cor, invisíveis sobre
// a amostra: a escolha única e as setas são do navegador, sem JavaScript, e por isso ela continua marcação pura.
// O desenho é o da referência (lido no CSS publicado dela, 3.2.6): a escolhida ganha a borda na cor dela, encolhe a
// 77% por dentro e mostra o "visto" — na tinta que contrasta mais com a cor, pela conta da WCAG.
// O nome de cada cor é o `label` dela; sem ele, o código. (O nome da cor na língua do app pede o contexto das
// frases, que a marcação pura não tem — o `ColorPicker` o põe.)
export interface ColorSwatchOption{color:string;label?:string;
  /** Esta cor não se escolhe (as outras sim). */
  disabled?:boolean}
/** O que as duas formas têm em comum: a escala. (É a base que o leitor da API segue em `base & (a | b)`.) */
export interface ColorSwatchBase{size?:ColorSwatchSize}
export interface ColorSwatchPickerProps{
  /** As cores para escolher — `"#0485f7"` ou `{color, label}`. É o que faz da amostra um grupo de escolha. */
  options:readonly (string|ColorSwatchOption)[];
  /** O nome do grupo no formulário, e o que faz das amostras UM grupo (as setas andam entre elas). */
  name:string;
  /** O nome do grupo para o leitor de tela ("Cor de destaque"). */
  label:string;
  value?:string;defaultValue?:string;
  /** O evento do navegador, como no `Radio`: `event.target.value` é a cor escolhida. */
  onChange?:React.ChangeEventHandler<HTMLInputElement>;
  /** `"grid"` (o padrão: em linha, quebrando) ou `"stack"` (em coluna), como na referência. */
  layout?:"grid"|"stack";
  /** A marca da escolhida, no lugar do "visto" (um `<Icon>`, por exemplo). Ela ganha a tinta que contrasta. */
  indicator?:ReactNode;
  /** O nome de cada cor embaixo dela (o `label` da opção; sem ele, o código), como a escolha de tema da referência. */
  showLabels?:boolean;
  size?:ColorSwatchSize;disabled?:boolean;id?:string;className?:string;
}
// Transparente quando o texto diz alfa abaixo de 1 (hex de 4 ou 8 dígitos, `rgba()`, `hsla()`…). Cor de token ou
// `oklch()` a marcação não lê: fica sem xadrez.
const transparente=(cor:string)=>{const c=parseColor(cor);return c!==null&&c.a<1;};
// A cor só entra no estilo quando É uma cor (31/10/2026, a auditoria de segurança): o texto ia cru para a variável, e
// no HTML do servidor um ";" abria regras novas (cobrir a tela, buscar imagem de outro endereço). Aceita o que a ficha
// promete — hex, nome, as funções de cor do CSS e `var(--token)` — e nada com ";", chaves, barra invertida, aspas,
// comentário ou outra função (`url(`). Recusada, a variável não se escreve: a amostra fica sem cor, e o nome continua.
// (O `parseColor` não serve de filtro: ele não lê `oklch()` nem `var()`, que a ficha promete.)
const COR_DE_CSS=/^(?:#[0-9a-f]{3,8}|[a-z]+|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^;{}\\"'()]*\)|var\(--[\w-]+\))$/i;
const corDeCss=(cor:string)=>{const c=cor.trim();return COR_DE_CSS.test(c)&&!c.includes("/*")?c:undefined;};
export function ColorSwatch(props:ColorSwatchBase&(ColorSwatchProps|ColorSwatchPickerProps)){
  if("options" in props){
    const {options,name,label,value,defaultValue,onChange,layout="grid",indicator,showLabels,size="md",disabled,id,className}=props;
    // O `onChange` é o do CONSUMIDOR, repassado, como no `Checkbox` e no `Radio` desta casa: nenhum manipulador nosso
    // é escrito aqui (a marcação continua de servidor). Vai por espalhamento, como lá.
    // `showLabels` (14/10/2026): o rótulo passa a ser a amostra E o nome embaixo — o círculo continua o mesmo
    // (`.color-swatch-option`, agora um `span`), e clicar no nome também escolhe. O nome é só para os olhos: o leitor
    // de tela já ouve o `aria-label` do botão de opção.
    return <div role="radiogroup" aria-label={label} id={id} aria-disabled={disabled||undefined}
      className={cx("color-swatch-picker",size!=="md"&&`color-swatch-picker-${size}`,layout==="stack"&&"color-swatch-picker-stack",showLabels&&"color-swatch-picker-labels",className)}>
      {options.map((o)=>{
        const op:ColorSwatchOption=typeof o==="string"?{color:o}:o;
        const cor=parseColor(op.color),rgb=cor&&hsbToRgb(cor);
        const circulo=(Tag:"label"|"span",key?:string)=><Tag key={key} className={cx("color-swatch-option",rgb&&contrastingInk(rgb)==="dark"&&"color-swatch-option-dark")}
          style={{["--color-swatch-current" as string]:corDeCss(op.color)}}>
          <input type="radio" className="color-swatch-input" name={name} value={op.color} aria-label={op.label??op.color}
            checked={value===undefined?undefined:value===op.color} defaultChecked={value===undefined?defaultValue===op.color:undefined}
            disabled={disabled||op.disabled} {...(onChange?{onChange}:{})}/>
          <span className={cx("color-swatch",cor&&cor.a<1&&"color-swatch-alpha")} aria-hidden="true"/>
          {indicator!=null&&<span className="color-swatch-indicator" aria-hidden="true">{indicator}</span>}
        </Tag>;
        return showLabels
          ?<label key={op.color} className="color-swatch-item">{circulo("span")}<span className="color-swatch-name" aria-hidden="true">{op.label??op.color}</span></label>
          :circulo("label",op.color);
      })}
    </div>;
  }
  const {color,size="md",label,className,style,...resto}=props;
  return <span role="img" aria-label={label??color} className={cx("color-swatch",size!=="md"&&`color-swatch-${size}`,transparente(color)&&"color-swatch-alpha",className)}
    style={{...style,["--color-swatch-current" as string]:corDeCss(color)}} {...resto}/>;
}

// ProgressCircle — o progresso em círculo da referência: um anel de 4 num quadro de 36 (a geometria
// dela), começando no topo, com a ponta redonda. sm 20, md 28, lg 36. Sem `value`, gira (não se sabe
// quanto falta). As cores são as do `Progress` (`tone`, com o amarelo da marca por padrão). Tem de ter
// nome (`label`): uma barra de progresso sem nome o leitor de tela anuncia só como "progresso".
export type ProgressCircleSize="sm"|"md"|"lg";
export interface ProgressCircleProps extends HTMLAttributes<HTMLDivElement>,RefAttributes<HTMLDivElement>{
  /** De `min` a `max`. Sem ele, o círculo gira. */
  value?:number;
  min?:number;
  max?:number;
  size?:ProgressCircleSize;
  tone?:ProgressTone;
  /** O nome que o leitor de tela anuncia ("Enviando o arquivo"). */
  label:string;
}
export function ProgressCircle({value,min=0,max=100,size="md",tone="brand",label,className,...props}:ProgressCircleProps){
  const semTotal=value==null||Number.isNaN(value);
  const pct=semTotal?25:Math.max(0,Math.min(100,(value-min)/(max-min)*100));
  return <div role="progressbar" aria-label={label} aria-valuemin={semTotal?undefined:min} aria-valuemax={semTotal?undefined:max}
    aria-valuenow={semTotal?undefined:value}
    className={cx("progress-circle",size!=="md"&&`progress-circle-${size}`,tone!=="brand"&&`progress-circle-${tone}`,semTotal&&"progress-circle-indeterminate",className)} {...props}>
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <circle className="progress-circle-track" cx="18" cy="18" r="16"/>
      <circle className="progress-circle-fill" cx="18" cy="18" r="16" pathLength={100} strokeDasharray="100" strokeDashoffset={100-pct}/>
    </svg>
  </div>;
}
