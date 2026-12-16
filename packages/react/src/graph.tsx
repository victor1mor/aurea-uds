"use client";
// DependencyGraph — PLANO-1.0, Parte H, item H14 (09/08/2026).
//
// SUBPATH PRÓPRIO (`@aurea-uds/react/graph`), como ./chart, ./data-grid, ./calendar e ./qrcode:
// é o único componente que precisa do `@xyflow/react`, que entra como peer OPCIONAL. Quem
// instala a biblioteca pelo Button não paga por ele — e o check 19 reprova se este import
// aparecer em qualquer outro módulo.
//
// A diretiva NÃO vem de um hook nosso: vem do motor, que usa `zustand` e não publica
// `"use client"` no dist — o mesmo caso do `recharts`, do `@tanstack/react-table` e do
// `react-day-picker`, medido em 06/08/2026 e cobrado pelo check 26.
//
// ── O MOTOR, e por que este ──────────────────────────────────────────────────────────────
// Autorizado pelo Victor em 09/08/2026, e a autorização foi RECONFIRMADA por medição depois de
// eu mesmo levantar dúvida. A dúvida era boa e a resposta desfez: a vista de grafo de rastreio
// da referência mais próxima do domínio desenha `<div>` posicionados por um motor de layout de terceiro e NÃO
// usa React Flow, e o React Flow não faz layout nenhum, então adotá-lo não entrega um grafo
// pronto. O que decidiu foi o ALVO, que o Victor nomeou: uma aplicação de automação de fluxos. Aí a conta
// vira outra, e ela é medida:
//   • uma das referências, que já está em `Referencia/` e é concorrente direta do líder desse tipo de aplicação, usa
//     `@xyflow/react` — está no `package.json` dela;
//   • o próprio líder usa o irmão Vue do React Flow, da mesma equipe xyflow.
// Grafo de LEITURA não precisa de motor. EDITOR precisa, e o padrão de mercado para este
// editor é o xyflow. Registro completo no `REFERENCES.md`.
//
// Segurança e saúde, conferidas em 09/08/2026 antes de instalar: `@xyflow/react` 12.11.2,
// **MIT**, publicado há ~1 mês, mantido em tempo integral; **zero** avisos no GitHub Advisory
// Database para `xyflow`. Traz `@xyflow/system`, `classcat` e `zustand@4` — e só para quem
// instalar o peer.
//
// ── A PELE, e a linha que não se cruza ───────────────────────────────────────────────────
// O motor publica DUAS folhas, e só uma pode entrar:
//   • `dist/style.css` é a IDENTIDADE deles — `--xy-node-border-radius-default: 3px`, `#1a192b`,
//     sombras, nó branco. É exatamente o que o `BUILDING.md` proíbe extrair. **Não entra.**
//   • `dist/base.css` é ESTRUTURA — posição, `z-index`, `transform-origin`, `pointer-events` —
//     e todo valor visível está atrás de `var(--xy-algo, --xy-algo-default)`. Sobrescritível
//     por token, no idioma que o `--qr-size` e o `--datagrid-max-h` já usam.
// Quem importa a folha é o CONSUMIDOR, uma vez, como já importa o `@aurea-uds/core/css`: um
// `import "…css"` dentro deste módulo quebraria em Node puro e o build daqui é `tsc` só.
import React, {type ReactNode} from "react";
import {ReactFlow, ReactFlowProvider, Background, BaseEdge, EdgeLabelRenderer, EdgeText, Handle, MiniMap, Panel, Position, SelectionMode, ViewportPortal, applyNodeChanges, getBezierPath, getSmoothStepPath, useNodesInitialized, useOnViewportChange, useReactFlow, useStore, type AriaLabelConfig, type Node, type Edge, type EdgeProps, type NodeChange, type NodePositionChange, type NodeProps} from "@xyflow/react";
import {cx, useAureaStrings} from "./internal.js";
import {proprio} from "./pure.js";
import {Icon, type AureaIcon} from "./system.js";
import {Badge} from "./markup.js";
import {Button, IconButton, Toolbar, ToolbarButton, ToolbarSeparator} from "./actions.js";
import {alinhar, distribuir, subarvores, recolher, remapear, simplificar, pontes, tracado, meioDoTracado, ladoDoTrecho, rotaCruza,
  bordaNaDirecao, rotulosQueSomem, contornoDeNuvem, naGrade, rotaNaGrade, guiasDoArraste, type Borda, type Caixa, type Guia, type Ponto, type Ponte, type PontaDoArraste} from "./graph-geometria.js";

// ── RODADA 1 DA REDE (ADR-0064, 10/10/2026) ──────────────────────────────────────────────
// Um app de topologia de rede pediu o mapa no padrão do mercado (MNT-06 a MNT-19). A referência
// principal não tem grafo; o padrão do mercado é o motor que já usamos mais um arrumador em camadas
// (`elkjs`, peer OPCIONAL, autorizado pelo Victor). Tudo entrou como prop GENÉRICA do mesmo
// componente — vale para qualquer grafo, não só rede —, porque peça nova entra como variação.
// O app traduz o domínio dele (fibra, enlace caído, 20 estações) para estas props.
export type GraphOrientation="horizontal"|"vertical";
/**
 * `simple` (a de sempre, sem dependência), `layered` (camadas, com contêineres por dentro), `tree`
 * (árvore compacta) e `radial` (a raiz no centro, as linhas retas). As três últimas pedem o `elkjs`.
 */
export type GraphLayout="simple"|"layered"|"tree"|"radial";
export type GraphEdgeShape="curve"|"step";
export type GraphPortSide="top"|"right"|"bottom"|"left";
/** Uma porta do nó: uma alça com nome e lado (MNT-14). A aresta liga nela por `fromPort`/`toPort`. */
export interface GraphPort{id:string;side:GraphPortSide;label?:string}
export type GraphTone="neutral"|"info"|"success"|"warning"|"danger";
export interface GraphNodeItem{id:string;label:string;kind?:string;detail?:ReactNode;x?:number;y?:number;
  /** O ícone do tipo, JUNTO do texto do tipo, nunca no lugar dele (MNT-07). Nome do sprite ou desenho do app. */
  icon?:AureaIcon;
  /** O selo de quantidade no canto (MNT-09): "20". `countLabel` é o que o leitor de tela ouve ("20 estações"). */
  count?:number;countLabel?:string;
  /** O selo de estado, no outro canto (MNT-16): a palavra, e o tom só reforça. */
  status?:{label:string;tone?:GraphTone};
  ports?:GraphPort[];
  /** A FAIXA do nó na arrumação `layered`: é ORDEM, não número — 0, 5 e 10 viram a 1ª, a 2ª e a 3ª, e nós com o mesmo
   *  `layer` saem na mesma altura (MNT-27). Vale quando TODO nó fora de contêiner tem um; faltando em algum, o mapa sai
   *  como sem `layer` e avisa uma vez no console. O contêiner entra na faixa dele (ou na menor dos nós de dentro), e
   *  DENTRO dele o motor arruma sozinho: lá o `layer` não vale. */
  layer?:number;
  // ── Rodada 2 (ADR-0065) ──
  /** O CONTÊINER deste nó (site, andar, rack): um só. O contêiner é um nó como os outros, e vira
   *  a caixa em volta dos filhos, com o botão de fechar (MNT-16.6). VLAN não é contêiner: um
   *  equipamento está em várias — ela é filtro e destaque (`hiddenIds`, `highlight`). */
  parentId?:string;
  /** Começa FECHADO: o contêiner esconde o que tem dentro, e o nó com `collapsible` esconde a
   *  subárvore. Fechado, ele mostra quantos guarda (MNT-16.4 e 16.7). */
  collapsed?:boolean;
  /** Fixo no lugar: não arrasta, e "Reorganizar" não o move (MNT-13.4). */
  pinned?:boolean;
  /** `cloud` desenha o nó como nuvem: Internet, nuvem pública, site remoto (MNT-16.5). */
  shape?:"box"|"cloud"}
export type GraphEdgePattern="solid"|"dashed"|"dotted"|"double";
export type GraphEdgeWeight="regular"|"thick"|"heavy";
export type GraphEdgeMark="cross"|"dot"|"lock";
// `id` é OPCIONAL e entrou em 23/09/2026 (A-10): sem ele, a identidade da aresta era o par
// `from->to`, e duas arestas entre os mesmos nós — cabo redundante, agregação de enlaces — viravam
// UMA, com o rótulo da primeira sumindo. Quem não passa `id` recebe o de antes.
export interface GraphEdgeItem{id?:string;from:string;to:string;label?:string;animated?:boolean;
  /** A porta de cada ponta (MNT-14); sem ela, o lado de sempre. */
  fromPort?:string;toPort?:string;
  /** O nome da porta escrito na PONTA da linha, perto do nó (MNT-14.3). */
  sourceLabel?:string;targetLabel?:string;
  /** O desenho do traço, que diz o que a linha é SEM depender de cor (MNT-08 e MNT-15). */
  pattern?:GraphEdgePattern;weight?:GraphEdgeWeight;mark?:GraphEdgeMark;
  /** O ESTADO da ligação (MNT-26), como o selo do nó: a palavra e o tom. O tom pinta o traço; a palavra
   *  entra na parte "Estado" da legenda, com a amostra na cor — quem não distingue a cor lê a palavra.
   *  `mark` é o SINAL do estado no meio da linha (o × do "Caído"), ao lado da marca do tipo, para o
   *  estado se ver também sem cor. O TIPO da ligação (cobre, fibra) continua no desenho, no `mark` da
   *  linha e no `legend`: são duas coisas, e a legenda as mostra separadas (decisão do Victor, 12/10/2026). */
  status?:{label:string;tone?:GraphTone;mark?:GraphEdgeMark};
  /** Um número no meio da linha: os membros de uma agregação (LAG). */
  count?:number;
  /** O nome do TIPO desta linha na parte "Tipo de ligação" da legenda automática (`legend`). */
  legend?:string;
  /** Quando dois rótulos se encostam, fica o de prioridade MAIOR; no empate, o que vem antes na
   *  lista (MNT-12.5). O nome da porta na ponta conta com a mesma prioridade da linha. */
  priority?:number}
/** A arrumação para o app guardar (MNT-13.6): onde cada nó está e quais estão fixos. */
export interface GraphLayoutChange{positions:Record<string,{x:number;y:number}>;pinned:string[]}
export type GraphAlign=Borda;
/** O que o app pede ao mapa pelo `apiRef` (MNT-18 e MNT-19). */
export interface DependencyGraphApi{fitView():void;zoomIn():void;zoomOut():void;focus(id:string):void;
  /** O mapa como arquivo do draw.io (`.drawio`), com as posições e as dobras de agora. */
  toDrawio():string;
  /** A foto do mapa inteiro, como `data:` URL. Pede o peer opcional `modern-screenshot`. */
  toPng():Promise<string>;toSvg():Promise<string>;
  // ── Rodada 2 (ADR-0065): os comandos do modo de arrumar (`editable`) ──
  undo():void;redo():void;
  /** Alinha os nós escolhidos pela borda pedida. */
  align(edge:GraphAlign):void;
  /** Deixa os vãos iguais entre os escolhidos (três ou mais). */
  distribute(axis:"horizontal"|"vertical"):void;
  /** Volta à arrumação automática, menos os fixos. */
  relayout():void;
  /** A arrumação de agora, no mesmo formato do `onLayoutChange`. */
  getLayout():GraphLayoutChange}

// ── O layout ─────────────────────────────────────────────────────────────────────────────
// O motor recebe `x`/`y` PRONTOS: ele não posiciona nada. Sem isto, um grafo sem coordenadas
// empilha tudo em (0,0) — que foi a medição que quase derrubou a escolha do motor.
//
// Camadas por caminho mais longo: a profundidade de um nó é a maior profundidade entre os que
// apontam para ele, mais um. É o esqueleto do Sugiyama sem a parte cara.
//
// ponytail: sem minimização de cruzamento de arestas — grafo denso vai desenhar linhas se
// cruzando, e isso é aceitável para dependência (dezenas de nós), não para mil. O caminho de
// subida é uma biblioteca de layout automático de grafos, a que a referência usa, e ela é DEPENDÊNCIA NOVA: entra com
// autorização, não de contrabando.
const LARGURA=180,ALTURA=52,VAO_X=90,VAO_Y=24;
// ── AS MEDIDAS DA RODADA 2 (ADR-0065), cada uma com o token que dá o mesmo número ─────────────────
// O contêiner: a cabeça (botão de fechar + nome) tem `--space-10` (40) e o recheio em volta dos
// filhos é `--space-4` (16) — a caixa desenhada e o recheio que o arrumador usa são os MESMOS números.
const CABECA_DO_GRUPO=40,RECHEIO_DO_GRUPO=16;
// A grade do modo de arrumar: `--space-4` (16). As setas andam um passo dela; com Shift, quatro.
const GRADE=16;
// As guias do arraste (MNT-28): o nó encaixa no vizinho a até `--space-2` (8) dele, em unidade do mapa.
const TOLERANCIA_DA_GUIA=8;
// A ponte no cruzamento: meia elipse de raio `--radius-xs` (6) — o tamanho do salto do draw.io.
const RAIO_DA_PONTE=6;
// O desvio de linhas (`@tisoap/react-flow-smart-edge`): folga em volta do nó e malha da busca, as duas
// `--space-2` (8). Com folga de 16, o vão de 24 entre dois irmãos (`VAO_Y`) fechava de vez, e a linha
// entre dois vizinhos dava a volta no mapa inteiro (medido na bancada, na arrumação em árvore).
const FOLGA_DO_DESVIO=8,MALHA_DO_DESVIO=8;
// Abaixo desta escala o texto das linhas some (MNT-12.5 e 19.1): a 60%, o `--text-xs` vira ~8px.
const ESCALA_DOS_ROTULOS=0.6;
// O mapa grande (MNT-19.1) precisa caber na tela: o motor para em 50% por padrão, e um site de 100
// equipamentos com andares não cabe nisso. Afasta até 10%.
// A margem que o motor põe em volta do mapa ao caber na tela (o padrão do `fitView` dele, 10%).
const MARGEM_DO_MOTOR=0.1;
const ESCALA_MINIMA=0.1;
// O MAPA NÃO NASCE COM O NÓ MENOR QUE O ALVO DE TOQUE (o axe em 375 da reauditoria de 14/12/2026, `target-size`): ao caber na
// tela, o motor encolhia o mapa até 0,33 numa tela de 375, e o corpo do nó (57 de altura sem zoom) ficava com 19 — abaixo dos
// 24 do WCAG 2.5.8. Ao abrir e no "caber na tela", a escala não desce de 24/57 ≈ 0,45; o mapa que não cabe se arrasta, e
// os botões de zoom continuam indo até 0,1.
const ESCALA_DO_ALVO=0.45;
// O VÃO ENTRE COLUNAS CRESCE COM O RÓTULO (A-09, 23/09/2026). Com o rótulo legível, a primeira
// imagem mostrou o que o preto escondia: "Te1/1/1 ↔ Te1/0/1" é mais largo que 90px e entrava por
// baixo dos nós. O layout roda também no servidor, onde não há texto para medir, então a largura
// é ESTIMADA com números medidos, não chutados: o rótulo é `--text-xs` (0.8125rem = 13px com a
// raiz de 16px), e no Chromium, com a IBM Plex Sans 400 carregada, o algarismo mede 0,600 da
// altura da letra e o texto de enlace ("Te1/1/1 ↔ Te1/0/1") mede 0,513 — o algarismo é o teto
// do texto comum, e é ele que entra. Mais os 2 × 4px do fundo do rótulo (padrão do motor) e uma
// folga de 16px de cada lado para a linha aparecer antes e depois dele. Nunca encolhe abaixo de
// `VAO_X`: grafo sem rótulo sai idêntico ao de antes.
// ⚠ A MEDIDA É DA FONTE DE ANTES (anotado em 09/11/2026): a IBM Plex Sans saiu na 0.13.0, e a fonte do texto é a
// Inter desde a 0.39.0 (ADR-0077). O 0,6 não foi medido de novo com ela — trocar o número muda o arranjo do mapa,
// e isso é mudança de aparência, com imagem antes.
const FONTE_DO_ROTULO=13,GLIFO_DO_ROTULO=0.6,FUNDO_X=8,FOLGA_X=32;
const vaoEntreColunas=(edges:GraphEdgeItem[])=>Math.max(VAO_X,...edges.map(e=>
  e.label?Math.ceil(e.label.length*FONTE_DO_ROTULO*GLIFO_DO_ROTULO)+FUNDO_X+FOLGA_X:0));
// O TAMANHO DO NÓ acompanha o texto do nó (MNT-19.3, para baixa visão): no `lg` o rótulo vai de
// `--text-sm` para `--text-base`, e a caixa cresce na mesma razão (1rem / 0,875rem), para o nome
// não cortar mais cedo. O `md` é o de sempre, 180 × 52.
type Medidas={larg:number;alt:number};
const medidasDoNo=(texto:"md"|"lg"):Medidas=>texto==="lg"
  ?{larg:Math.round(LARGURA*16/14),alt:Math.round(ALTURA*16/14)}:{larg:LARGURA,alt:ALTURA};
function dispor(nodes:GraphNodeItem[],edges:GraphEdgeItem[],orientacao:GraphOrientation="horizontal",m:Medidas={larg:LARGURA,alt:ALTURA}):{posicoes:Map<string,{x:number;y:number}>;extensao:{larg:number;alt:number}}{
  const entram=new Map<string,string[]>();
  for(const n of nodes)entram.set(n.id,[]);
  for(const e of edges)if(entram.has(e.to)&&entram.has(e.from))entram.get(e.to)!.push(e.from);
  const profundidade=new Map<string,number>();
  // `visitando` corta CICLO. Um grafo de dependências com ciclo é um defeito do dado, não
  // deste componente — mas travar o navegador por causa dele seria defeito nosso.
  const visitando=new Set<string>();
  const calcular=(id:string):number=>{
    const pronto=profundidade.get(id);
    if(pronto!=null)return pronto;
    if(visitando.has(id))return 0;
    visitando.add(id);
    const pais=entram.get(id)??[];
    const d=pais.length?Math.max(...pais.map(calcular))+1:0;
    visitando.delete(id);
    profundidade.set(id,d);
    return d;
  };
  for(const n of nodes)calcular(n.id);
  const ocupacao=new Map<number,number>();
  const posicoes=new Map<string,{x:number;y:number}>();
  // DE CIMA PARA BAIXO (MNT-06): a profundidade vira a LINHA, e os irmãos ficam lado a lado. Cada
  // camada se centra na mais larga — a raiz no meio e os filhos equilibrados, como pede a MNT-11.4.
  // O vão entre camadas é o `VAO_X` de sempre: o rótulo da linha fica deitado no meio dela, e a
  // largura dele não pede mais altura. Esquerda→direita continua EXATAMENTE como era.
  if(orientacao==="vertical"){
    const porCamada=new Map<number,string[]>();
    for(const n of nodes){const d=profundidade.get(n.id)??0;porCamada.set(d,[...(porCamada.get(d)??[]),n.id])}
    const maior=Math.max(...[...porCamada.values()].map(l=>l.length),1);
    const passo=m.larg+VAO_Y;
    for(const [d,ids] of porCamada){
      const recuo=(maior-ids.length)*passo/2;
      ids.forEach((id,i)=>posicoes.set(id,{x:recuo+i*passo,y:d*(m.alt+VAO_X)}));
    }
    const camadas=Math.max(...[...porCamada.keys()],0)+1;
    return {posicoes,extensao:{larg:maior*m.larg+(maior-1)*VAO_Y,alt:camadas*m.alt+(camadas-1)*VAO_X}};
  }
  const vaoX=vaoEntreColunas(edges);
  for(const n of nodes){
    const d=profundidade.get(n.id)??0;
    const linha=ocupacao.get(d)??0;
    ocupacao.set(d,linha+1);
    posicoes.set(n.id,{x:d*(m.larg+vaoX),y:linha*(m.alt+VAO_Y)});
  }
  // A EXTENSÃO existe para o SERVIDOR: sem ela o `fitView` não tem viewport para caber, e o
  // grafo renderizado fora do navegador sai ancorado no canto, com metade dos nós do lado de
  // fora da caixa. É a diferença entre a prévia do catálogo existir e não existir.
  //
  // Os campos se chamam `larg`/`alt` e não `width`/`height` por dois motivos: é o vocabulário
  // interno deste arquivo (`posicoes`, `ocupacao`, `profundidade`), e o check 23 lê o fonte
  // INTEIRO — ele existe para impedir prop de dimensão em número, e um par de pixels de layout
  // interno o acionava sem ser prop de ninguém.
  const colunas=Math.max(...[...ocupacao.keys()],0)+1;
  const linhas=Math.max(...[...ocupacao.values()],1);
  return {posicoes,extensao:{larg:colunas*m.larg+(colunas-1)*vaoX,alt:linhas*m.alt+(linhas-1)*VAO_Y}};
}

// ── A ARRUMAÇÃO EM CAMADAS (MNT-06 e MNT-11, ADR-0064) ──────────────────────────────────────
// `layout="layered"` chama o `elkjs` (peer OPCIONAL, EPL-2.0): camadas, MENOS cruzamento de linha,
// a raiz no topo (`rootId`, restrição FIRST), a camada que o app sugere (`layer`) e as portas no
// lado declarado. Ele entra por `import()` só quando pedido — quem não usa não baixa os ~465 KB — e
// roda depois do primeiro desenho: até a resposta, e no servidor, vale a arrumação simples acima.
// Sem o pacote instalado, o mapa avisa uma vez no console e fica na simples: não quebra a tela.
const LADO_ELK:Record<GraphPortSide,string>={top:"NORTH",right:"EAST",bottom:"SOUTH",left:"WEST"};
// ⚠ 10/10/2026, rodada 1: a porta ia com ORDEM FIXA (`FIXED_ORDER`), e não só com o lado — o arrumador
// livre reordenava as portas por dentro e a "porta 1" à esquerda ia ao vizinho da direita (as linhas se
// cruzavam, medido na bancada). Na rodada 2 a ordem virou POSIÇÃO FIXA (`FIXED_POS`): a rota que o
// arrumador devolve tem de nascer EXATAMENTE na alça desenhada, e a alça fica na fração do lado.
// E no nó com porta, a linha SEM porta vai a uma porta "de base", no meio do lado de entrada ou de
// saída: medido no protótipo, sem ela o arrumador ligava a linha no CANTO do nó (o 0,0 da caixa).
let avisouSemElk=false;
let avisouFaixa=false;
// ── RODADA 2 (ADR-0065) ─────────────────────────────────────────────────────────────────────────
// A mesma chamada arruma em ÁRVORE (`mrtree`) e em CÍRCULO (`radial`), põe os filhos DENTRO do
// contêiner (`INCLUDE_CHILDREN` — só o `layered` aceita) e devolve as ROTAS das linhas, em ângulo reto
// e com as paralelas separadas, que a rodada 1 jogava fora. Tudo sai em coordenada ABSOLUTA
// (`json.shapeCoords` e `json.edgeCoords` = ROOT), a mesma do mapa — medido no protótipo.
// A árvore e o círculo pedem ÁRVORE: entra só a árvore geradora a partir da raiz (as outras linhas
// continuam desenhadas; só não mandam na arrumação).
type ElkNo=import("elkjs/lib/elk-api.js").ElkNode;
type MotorElk=import("elkjs/lib/elk-api.js").ELK;
type EntradaElk={algoritmo:"layered"|"mrtree"|"radial";orientacao:GraphOrientation;
  folhas:{id:string;larg:number;alt:number;portas:GraphPort[];camada?:number;pai?:string;raiz?:boolean}[];
  grupos:{id:string;pai?:string;camada?:number}[];
  arestas:{id:string;de:string;para:string;portaDe?:string;portaPara?:string}[]};
type SaidaElk={posicoes:Map<string,Ponto>;rotas:Map<string,Ponto[]>};
let elkNaTela:Promise<MotorElk>|null=null;
// FORA DA TELA PRINCIPAL (MNT-19.1): o `elk.bundled.js` roda na própria tela (é um "falso trabalhador").
// Com `layoutWorker`, o APP entrega o trabalhador de verdade — o jeito de criar um trabalhador muda de
// empacotador para empacotador, e copiar o do `elkjs` para dentro do nosso pacote seria redistribuí-lo
// (decisão do Victor, 10/10/2026). A receita de cada empacotador está no README.
async function motorElk(trabalhador?:()=>Worker):Promise<MotorElk|null>{
  try{
    if(trabalhador){const ELK=(await import("elkjs/lib/elk-api.js")).default;return new ELK({workerFactory:()=>trabalhador()})}
    elkNaTela??=import("elkjs/lib/elk.bundled.js").then(m=>new m.default());
    return await elkNaTela;
  }catch{
    elkNaTela=null;
    if(!avisouSemElk){avisouSemElk=true;console.warn("DependencyGraph: layout=\"layered\", \"tree\" e \"radial\" precisam do pacote `elkjs` (peer opcional). Ficou a arrumação simples.")}
    return null;
  }
}
const PORTA_DE_ENTRADA="\u0000entra",PORTA_DE_SAIDA="\u0000sai";
async function arrumarComElk(elk:MotorElk,e:EntradaElk):Promise<SaidaElk|null>{
  const vertical=e.orientacao==="vertical";
  const hierarquia=e.algoritmo==="layered"&&e.grupos.length>0;
  const ids=new Set(e.folhas.map(f=>f.id)),grupos=new Set(hierarquia?e.grupos.map(g=>g.id):[]);
  const existe=(x:string)=>ids.has(x)||grupos.has(x);
  let arestas=e.arestas.filter(a=>existe(a.de)&&existe(a.para));
  if(e.algoritmo!=="layered"){
    // A árvore geradora: a primeira linha que alcança cada nó, em largura, a partir da raiz.
    const raizes=new Set([...e.folhas.filter(f=>f.raiz).map(f=>f.id),...e.folhas.filter(f=>!arestas.some(a=>a.para===f.id)).map(f=>f.id)]);
    const visto=new Set(raizes),fila=[...raizes],arvore:typeof arestas=[];
    while(fila.length||visto.size<ids.size){
      if(!fila.length){const solto=e.folhas.find(f=>!visto.has(f.id))!;visto.add(solto.id);fila.push(solto.id);continue}
      const n=fila.shift()!;
      for(const a of arestas){
        const outro=a.de===n?a.para:a.para===n?a.de:null;
        if(outro&&ids.has(outro)&&!visto.has(outro)){visto.add(outro);fila.push(outro);arvore.push({...a,de:n,para:outro,portaDe:undefined,portaPara:undefined})}
      }
    }
    arestas=arvore;
  }
  // A FAIXA QUE O APP PEDE (`layer`, MNT-27, 17/10/2026). A opção que ia antes (`layerChoiceConstraint`) só é lida pelo
  // arrumador interativo do ELK, que o `elkjs` não tem: medido no 0.12.0, o mapa saía igual com e sem ela — o firewall
  // secundário caía abaixo do núcleo, como o app relatou. O que funciona é a PARTIÇÃO do motor (ordem das faixas). Medido
  // no motor: (1) com partição em só alguns nós, nada muda — por isso ela liga só quando TODO nó de cima tem faixa;
  // (2) com partição DENTRO de contêiner, o mapa inteiro quebra (o núcleo ia para baixo) — por isso ela vai só nos nós
  // de cima e no contêiner, que entra na faixa dele ou na menor dos de dentro; lá dentro, o motor arruma sozinho.
  const paiDoGrupo=new Map(e.grupos.map(g=>[g.id,g.pai]));
  const topoDe=(pai?:string)=>{let t=pai;while(t&&paiDoGrupo.get(t))t=paiDoGrupo.get(t);return t};
  const faixaDoGrupo=(id:string)=>{const g=e.grupos.find(x=>x.id===id);if(g?.camada!=null)return g.camada;
    const de=e.folhas.filter(f=>f.camada!=null&&topoDe(f.pai)===id).map(f=>f.camada!);return de.length?Math.min(...de):undefined};
  const deCima=[...e.folhas.filter(f=>!(hierarquia&&f.pai)).map(f=>f.camada),...(hierarquia?e.grupos.filter(g=>!g.pai).map(g=>faixaDoGrupo(g.id)):[])];
  const algumaFaixa=e.algoritmo==="layered"&&e.folhas.some(f=>f.camada!=null);
  const porFaixa=algumaFaixa&&deCima.every(c=>c!=null);
  if(algumaFaixa&&!porFaixa&&!avisouFaixa){avisouFaixa=true;console.warn("DependencyGraph: `layer` só vale quando todo nó fora de contêiner tem um (e todo contêiner, ou um nó dentro dele). Ficou a arrumação sem faixas.")}
  const comPortas=new Set(e.algoritmo==="layered"?e.folhas.filter(f=>f.portas.length).map(f=>f.id):[]);
  const noElk=(f:EntradaElk["folhas"][number]):ElkNo=>{
    const opcoes:Record<string,string>={};
    if(f.raiz&&e.algoritmo==="layered")opcoes["elk.layered.layering.layerConstraint"]="FIRST";
    if(porFaixa&&!f.pai)opcoes["elk.partitioning.partition"]=String(f.camada);
    if(!comPortas.has(f.id))return {id:f.id,width:f.larg,height:f.alt,layoutOptions:opcoes};
    opcoes["elk.portConstraints"]="FIXED_POS";
    const porLado=new Map<GraphPortSide,GraphPort[]>();
    for(const p of f.portas)porLado.set(p.side,[...(porLado.get(p.side)??[]),p]);
    const xy=(s:GraphPortSide,frac:number)=>s==="left"?{x:0,y:f.alt*frac}:s==="right"?{x:f.larg,y:f.alt*frac}:s==="top"?{x:f.larg*frac,y:0}:{x:f.larg*frac,y:f.alt};
    const porta=(id:string,s:GraphPortSide,frac:number)=>({id:`${f.id}::${id}`,width:0,height:0,...xy(s,frac),layoutOptions:{"elk.port.side":LADO_ELK[s]}});
    const entra:GraphPortSide=vertical?"top":"left",sai:GraphPortSide=vertical?"bottom":"right";
    return {id:f.id,width:f.larg,height:f.alt,layoutOptions:opcoes,
      ports:[...[...porLado].flatMap(([s,l])=>l.map((p,k)=>porta(p.id,s,(k+1)/(l.length+1)))),porta(PORTA_DE_ENTRADA,entra,1/2),porta(PORTA_DE_SAIDA,sai,1/2)]};
  };
  const portasValidas=new Set(e.folhas.flatMap(f=>f.portas.map(p=>`${f.id}::${p.id}`)));
  const ponta=(no:string,porta:string|undefined,saida:boolean)=>!comPortas.has(no)?no
    :porta&&portasValidas.has(`${no}::${porta}`)?`${no}::${porta}`:`${no}::${saida?PORTA_DE_SAIDA:PORTA_DE_ENTRADA}`;
  // Cada folha DENTRO do contêiner dela. O recheio do contêiner é o mesmo da caixa desenhada.
  const raiz:ElkNo={id:"\u0000raiz",children:[],edges:[]};
  const caixas=new Map<string,ElkNo>();
  const recheio=`[top=${RECHEIO_DO_GRUPO+CABECA_DO_GRUPO},left=${RECHEIO_DO_GRUPO},bottom=${RECHEIO_DO_GRUPO},right=${RECHEIO_DO_GRUPO}]`;
  if(hierarquia)for(const g of e.grupos)caixas.set(g.id,{id:g.id,children:[],layoutOptions:{"elk.padding":recheio,
    ...(porFaixa&&!g.pai?{"elk.partitioning.partition":String(faixaDoGrupo(g.id))}:{})}});
  const dentro=(pai?:string)=>(pai&&caixas.get(pai))||raiz;
  if(hierarquia)for(const g of e.grupos)dentro(g.pai).children!.push(caixas.get(g.id)!);
  // A raiz pedida vai PRIMEIRO: o círculo e a árvore começam pelo primeiro nó.
  for(const f of [...e.folhas].sort((a,b)=>Number(!!b.raiz)-Number(!!a.raiz)))dentro(hierarquia?f.pai:undefined).children!.push(noElk(f));
  raiz.edges=arestas.map(a=>({id:a.id,sources:[ponta(a.de,a.portaDe,true)],targets:[ponta(a.para,a.portaPara,false)]}));
  raiz.layoutOptions={"elk.json.shapeCoords":"ROOT","elk.json.edgeCoords":"ROOT","elk.spacing.nodeNode":String(VAO_Y),
    ...(e.algoritmo==="layered"?{"elk.algorithm":"layered","elk.direction":vertical?"DOWN":"RIGHT",
      "elk.layered.spacing.nodeNodeBetweenLayers":String(VAO_X),
      "elk.layered.nodePlacement.strategy":"BRANDES_KOEPF","elk.layered.nodePlacement.bk.fixedAlignment":"BALANCED",
      ...(porFaixa?{"elk.partitioning.activate":"true"}:{}),
      ...(hierarquia?{"elk.hierarchyHandling":"INCLUDE_CHILDREN"}:{})}
    :e.algoritmo==="mrtree"?{"elk.algorithm":"mrtree","elk.direction":vertical?"DOWN":"RIGHT"}
    :{"elk.algorithm":"radial"})};
  let r:ElkNo;
  try{r=await elk.layout(raiz)}
  catch(erro){console.warn("DependencyGraph: o arrumador recusou o mapa; ficou a arrumação simples.",erro);return null}
  const posicoes=new Map<string,Ponto>(),rotas=new Map<string,Ponto[]>();
  const percorrer=(n:ElkNo)=>{
    for(const c of n.children??[]){posicoes.set(c.id,{x:c.x??0,y:c.y??0});percorrer(c)}
    // A rota só vale no `layered`: a árvore devolve diagonais tortas, e o círculo, retas que o mapa já traça.
    if(e.algoritmo==="layered")for(const a of (n.edges??[]) as import("elkjs/lib/elk-api.js").ElkExtendedEdge[])
      if(a.sections?.length)rotas.set(a.id,simplificar(a.sections.flatMap(s=>[s.startPoint,...(s.bendPoints??[]),s.endPoint])));
  };
  percorrer(r);
  return {posicoes,rotas};
}

// ── AS ALÇAS: o lado de sempre, e as portas (MNT-06 e MNT-14) ─────────────────────────────────
// Sem porta, a linha entra por um lado e sai pelo oposto: esquerda→direita no horizontal, cima→
// baixo no vertical. Com porta, cada uma fica no lado dela, repartindo o lado em partes iguais. As
// alças entram também na lista do nó (`handles`) para a linha existir sem medir — no servidor e no
// modo de leitura, em que a alça não é desenhada (ver o nó, abaixo).
const LADO:Record<GraphPortSide,Position>={top:Position.Top,right:Position.Right,bottom:Position.Bottom,left:Position.Left};
type Alca={id?:string;type:"source"|"target";position:Position;x:number;y:number;frac:number;rotulo?:string};
function alcasDoNo(n:GraphNodeItem,orientacao:GraphOrientation,m:Medidas):Alca[]{
  const entra=orientacao==="vertical"?Position.Top:Position.Left;
  const sai=orientacao==="vertical"?Position.Bottom:Position.Right;
  const ponto=(pos:Position,frac:number)=>({frac,...(pos===Position.Left?{x:0,y:m.alt*frac}:pos===Position.Right?{x:m.larg,y:m.alt*frac}
    :pos===Position.Top?{x:m.larg*frac,y:0}:{x:m.larg*frac,y:m.alt})});
  const base:Alca[]=[{type:"target",position:entra,...ponto(entra,1/2)},{type:"source",position:sai,...ponto(sai,1/2)}];
  const porLado=new Map<GraphPortSide,GraphPort[]>();
  for(const p of n.ports??[])porLado.set(p.side,[...(porLado.get(p.side)??[]),p]);
  const portas:Alca[]=[];
  for(const [lado,lista] of porLado)lista.forEach((p,k)=>{
    const pos=LADO[lado],xy=ponto(pos,(k+1)/(lista.length+1));
    // A porta é as duas coisas: o cabo de rede não tem sentido, e a linha pode sair ou chegar nela.
    portas.push({id:p.id,type:"source",position:pos,...xy,rotulo:p.label},{id:p.id,type:"target",position:pos,...xy,rotulo:p.label});
  });
  return [...base,...portas];
}
/** Onde a alça fica NO MAPA, com a caixa medida (a fração do lado vale para qualquer tamanho). */
const pontoDaAlca=(c:Caixa,a:Alca):Ponto=>a.position===Position.Left?{x:c.x,y:c.y+c.alt*a.frac}:a.position===Position.Right?{x:c.x+c.larg,y:c.y+c.alt*a.frac}
  :a.position===Position.Top?{x:c.x+c.larg*a.frac,y:c.y}:{x:c.x+c.larg*a.frac,y:c.y+c.alt};

// O nó é NOSSO, e é o ponto em que este componente deixa de ser "React Flow com outra cor".
// O componente de nó da referência declara o motivo em uma linha — a acessibilidade de HTML de
// verdade, que é a vantagem sobre o antigo desenho em canvas —: nó desenhado em canvas não existe para o teclado nem
// para o leitor de tela. Aqui ele é `<button>` de verdade quando dá para selecionar.
//
// O que NÃO entrou: as DEZ cores por tipo de nó da referência (agente roxo, ferramenta laranja,
// geração magenta…). É a quarta vez que esta parte recusa a mesma coisa. `kind` sai como
// TEXTO, que é legível também por quem não separa as cores.
// MNT-07 (10/10/2026): o ÍCONE do tipo entra JUNTO do texto do tipo, não no lugar dele — o que a
// recusa das cores protegia continua de pé: quem não separa cor, ou não reconhece o desenho, ainda
// lê a palavra. Os selos (quantidade e estado) ficam nos cantos, por cima da borda, como no mercado.
type Recolher={fechado:boolean;n:number;alternar:()=>void;abrir:string;fechar:string;ocultos:string};
type DadosDoNo={label:string;kind?:string;detail?:ReactNode;icone?:AureaIcon;contagem?:number;nomeDaContagem?:string;
  estado?:{label:string;tone?:GraphTone};alcas:Alca[];selecionado?:boolean;focado?:boolean;apagado?:boolean;
  aoSelecionar?:()=>void;conectavel?:boolean;aoTeclar?:(tecla:string)=>void;
  // Rodada 2 (ADR-0065)
  nuvem?:boolean;fixo?:{nome:string};recolher?:Recolher;editavel?:boolean};
const SETAS=new Set(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);
/**
 * O botão de fechar e abrir (MNT-16.4 e 16.7), no canto de baixo à direita — fora do nome, longe do
 * selo de estado (embaixo, à esquerda) e da alça (no meio do lado). Fechado, ele mostra QUANTOS o nó
 * guarda ("+12"), o "número no canto" do mercado; aberto, um traço. O nome diz o que ele faz.
 */
// O clique NÃO sobe até a caixa do motor: no modo de arrumar, ela escolheria o nó junto (medido na bancada).
function BotaoDeRecolher({r,rotulo}:{r:Recolher;rotulo:string}){
  return <button type="button" className="graph-node-toggle nodrag nopan" aria-expanded={!r.fechado}
                 aria-label={`${r.fechado?r.abrir:r.fechar} ${rotulo}${r.fechado?` (${r.n} ${r.ocultos})`:""}`} onClick={e=>{e.stopPropagation();r.alternar()}}>
    {r.fechado?<span aria-hidden="true">+{r.n}</span>:<Icon name="minus" size="sm"/>}
  </button>;
}
const NoAurea=React.memo(function NoAurea({data,selected,width,height}:NodeProps){
  const d=data as unknown as DadosDoNo;
  const corpo=<>
    {d.icone&&<Icon name={d.icone} size="md" className="graph-node-icon"/>}
    <span className="graph-node-text">
      <span className="graph-node-label">{d.label}</span>
      {d.kind&&<span className="graph-node-kind">{d.kind}</span>}
      {d.detail&&<span className="hint">{d.detail}</span>}
    </span>
  </>;
  // As SETAS andam de nó em nó (MNT-19.4) — o mais perto na direção da seta. Só no nó que é botão:
  // nó de leitura não recebe foco, e dar foco a um `<span>` sem papel seria pior que não dar.
  const teclar=(e:React.KeyboardEvent)=>{if(d.aoTeclar&&SETAS.has(e.key)){e.preventDefault();d.aoTeclar(e.key)}};
  // A NUVEM (MNT-16.5) é desenho de FUNDO, do tamanho medido do nó: recortar a caixa cortaria o foco.
  const larg=width??LARGURA,alt=height??ALTURA;
  return <div className="graph-node" data-selected={d.selecionado||selected||undefined} data-focused={d.focado||undefined} data-dimmed={d.apagado||undefined}
              data-shape={d.nuvem?"cloud":undefined}>
    {/* Os conectores só existem quando o grafo é conectável: alça pendurada num grafo de
        leitura é affordance mentindo — ela promete um arraste que não vai a lugar nenhum.
        ISTO ESTAVA ESCRITO AQUI E ERA MENTIRA, e é a sexta vez que comentário passa por código
        neste repositório: a alça era RENDERIZADA sempre, só com `isConnectable={false}`. O motor
        desenha o ponto do mesmo jeito, com `cursor:pointer` no `base.css` dele, então o grafo de
        leitura oferecia a mão de ponteiro sobre uma alça inerte. O gate `alvo-clicavel` pegou em
        29/08/2026, em duas páginas do catálogo. Agora ela não existe quando não serve.
        ⚠ 10/10/2026 (ADR-0064): no grafo de LEITURA a alça volta a existir, mas ESCONDIDA e surda
        (`graph-handle-oculta`: sem visibilidade e sem ponteiro — nenhuma mão promete nada). Ela
        existe para o motor MEDIR onde a borda está: sem ela, a linha saía do ponto calculado para o
        nó de 52 de altura, e num nó com endereço (mais alto) começava DENTRO dele — e o nome da porta
        na ponta ficava escondido atrás do nó. Medido na bancada da rodada 1. */}
    {d.alcas.map(a=>{
      // A alça de porta fica no ponto dela ao longo do lado, em porcentagem: o nó pode crescer.
      const lugar=a.position===Position.Left||a.position===Position.Right?{top:`${a.frac*100}%`}:{left:`${a.frac*100}%`};
      return <Handle key={`${a.type}:${a.id??"lado"}`} id={a.id} type={a.type} position={a.position} isConnectable={!!d.conectavel}
                     className={cx("graph-handle",!d.conectavel&&"graph-handle-oculta")} style={a.id?lugar:undefined} title={d.conectavel?a.rotulo:undefined}/>;
    })}
    {d.nuvem&&<svg className="graph-node-cloud" viewBox={`0 0 ${larg} ${alt}`} aria-hidden="true"><path d={contornoDeNuvem(larg,alt)}/></svg>}
    {/* No modo de ARRUMAR, quem recebe o foco é a caixa do motor (as setas movem, Enter escolhe): um
        botão dentro dela seria uma segunda parada de Tab para o mesmo nó. */}
    {d.aoSelecionar&&!d.editavel
      ?<button type="button" className={cx("graph-node-body",d.icone&&"graph-node-has-icon")} aria-pressed={!!d.selecionado} onClick={d.aoSelecionar} onKeyDown={teclar}>{corpo}</button>
      :<span className={cx("graph-node-body",d.icone&&"graph-node-has-icon")}>{corpo}</span>}
    {d.contagem!=null&&<span className="graph-node-count">
      <Badge size="xs" variant="neutral" emphasis="solid" aria-hidden={d.nomeDaContagem?true:undefined}>{d.contagem}</Badge>
      {d.nomeDaContagem&&<span className="sr-only">{d.nomeDaContagem}</span>}
    </span>}
    {d.estado&&<span className="graph-node-status"><Badge size="xs" variant={d.estado.tone??"neutral"}>{d.estado.label}</Badge></span>}
    {d.fixo&&<span className="graph-node-pin"><Icon name="push-pin" size="sm"/><span className="sr-only">{d.fixo.nome}</span></span>}
    {d.recolher&&<BotaoDeRecolher r={d.recolher} rotulo={d.label}/>}
  </div>;
});
/**
 * O CONTÊINER aberto (MNT-16.6): site, andar, rack. É a caixa em volta dos filhos — que o motor
 * desenha por cima dela —, com a cabeça: o botão de fechar, o ícone, o nome e o tipo. Raio de
 * cartão (`--radius-card`), como toda superfície da casa.
 */
type DadosDoGrupo={label:string;kind?:string;icone?:AureaIcon;alcas:Alca[];recolher:Recolher;apagado?:boolean;fixo?:{nome:string}};
const NoGrupo=React.memo(function NoGrupo({data,selected}:NodeProps){
  const d=data as unknown as DadosDoGrupo;
  return <div className="graph-group" data-selected={selected||undefined} data-dimmed={d.apagado||undefined}>
    {d.alcas.map(a=><Handle key={`${a.type}:lado`} type={a.type} position={a.position} isConnectable={false} className="graph-handle graph-handle-oculta"/>)}
    <div className="graph-group-head">
      <button type="button" className="graph-group-toggle nodrag nopan" aria-expanded="true" aria-label={`${d.recolher.fechar} ${d.label}`} onClick={e=>{e.stopPropagation();d.recolher.alternar()}}>
        <Icon name="caret-down" size="sm"/>
      </button>
      {d.icone&&<Icon name={d.icone} size="sm" className="graph-node-icon"/>}
      <span className="graph-group-label">{d.label}</span>
      {d.kind&&<span className="graph-node-kind">{d.kind}</span>}
      {d.fixo&&<span className="graph-node-pin"><Icon name="push-pin" size="sm"/><span className="sr-only">{d.fixo.nome}</span></span>}
    </div>
  </div>;
});
const TIPOS={aurea:NoAurea,aureaGrupo:NoGrupo};

// ── A ARESTA, e por que ela também é nossa (A-09 e A-10, 23/09/2026) ─────────────────────────
// A-09 · O RÓTULO SAÍA PRETO SOBRE PRETO no tema escuro. O core declara `--xy-edge-label-color` e
// `--xy-edge-label-background-color` desde o H14, e NINGUÉM AS LIA: quem consome essas duas é o
// `style.css` do motor — a identidade dele, que esta casa proíbe —, e não o `base.css` que o
// consumidor importa. Medido em 23/09 num app que instalou a 0.8.7: `fill: rgb(0,0,0)` no texto e
// no fundo. As variáveis continuam sendo a fonte, e agora quem as lê é o próprio rótulo.
//
// A-10 · ARESTAS PARALELAS. Com `id` distinto as duas existem, mas o motor desenha as duas no
// MESMO caminho e os rótulos se sobrepõem. Cada uma sai de uma altura própria do nó: as `n`
// paralelas dividem a altura do nó em `n + 1` partes iguais. Uma aresta só fica no meio, que é o
// desenho de antes. O número vem de `ALTURA`, a do próprio nó — não há distância inventada aqui.
const ROTULO={fill:"var(--xy-edge-label-color)",fontSize:"var(--graph-edge-label-size,var(--text-xs))"} as const;
const FUNDO_DO_ROTULO={fill:"var(--xy-edge-label-background-color)"} as const;
// O canto do DEGRAU (MNT-10) é o `--radius-sm` (8): o traçado em ângulo reto dobra arredondado,
// como o resto da casa, e não em quina viva.
const CANTO_DO_DEGRAU=8;
// O rótulo da PONTA fica a um `--space-1` (4) da alça, do lado de fora da linha.
const FOLGA_DA_PONTA=4;
const pontaDoRotulo=(x:number,y:number,pos:Position)=>{
  const f=FOLGA_DA_PONTA;
  if(pos===Position.Bottom)return `translate(${x+f}px,${y+f}px)`;
  if(pos===Position.Top)return `translate(${x+f}px,${y-f}px) translateY(-100%)`;
  if(pos===Position.Right)return `translate(${x+f}px,${y-f}px) translateY(-100%)`;
  return `translate(${x-f}px,${y-f}px) translate(-100%,-100%)`;
};
type DadosDaAresta={deslocamento:number;vertical:boolean;forma:GraphEdgeShape;padrao?:GraphEdgePattern;peso?:GraphEdgeWeight;tom?:GraphTone;
  marca?:GraphEdgeMark;marcaDoEstado?:GraphEdgeMark;contagem?:number;origem?:string;destino?:string;apagada?:boolean;
  grupo?:{n:number;aberto:boolean;alternar:()=>void;mostrar:string;juntar:string;conexoes:string};
  clicavel?:boolean;
  // ── Rodada 2 (ADR-0065) ──
  // A ROTA pronta — do arrumador, do desvio ou a reta da arrumação radial —, as PONTES dela, e a
  // prioridade e a ordem que decidem qual rótulo fica quando dois se encostam.
  rota?:Ponto[];saltos?:[number,Ponte[]][];prioridade?:number;ordem?:number};
const ArestaAurea=React.memo(function ArestaAurea({id,sourceX,sourceY,targetX,targetY,sourcePosition,targetPosition,label,data,markerEnd,style}:EdgeProps){
  const d=(data??{deslocamento:0,vertical:false,forma:"curve"}) as DadosDaAresta;
  // A-10 · as paralelas se afastam na direção ATRAVESSADA à linha: na vertical, para os lados.
  const dx=d.vertical?d.deslocamento:0,dy=d.vertical?0:d.deslocamento;
  // COM ROTA (MNT-12.1 e 12.3), o traçado é NOSSO: passa pelos pontos, dobra com o canto da casa e salta
  // nas pontes. A ponta e o lado de cada rótulo da ponta saem do primeiro e do último trecho dela — no
  // arrumador, a linha nasce onde ele a repartiu no lado, e não no meio da alça.
  const rota=d.rota&&d.rota.length>1?d.rota:undefined;
  let caminho:string,lx:number,ly:number,ini:Ponto,fim:Ponto,ladoIni:Position,ladoFim:Position;
  if(rota){
    caminho=tracado(rota,CANTO_DO_DEGRAU,d.saltos?new Map(d.saltos):undefined,RAIO_DA_PONTE);
    ({x:lx,y:ly}=meioDoTracado(rota));
    ini=rota[0];fim=rota[rota.length-1];
    ladoIni=LADO[ladoDoTrecho(rota[0],rota[1],true)];ladoFim=LADO[ladoDoTrecho(rota[rota.length-2],fim,false)];
  }else{
    const pontos={sourceX:sourceX+dx,sourceY:sourceY+dy,sourcePosition,targetX:targetX+dx,targetY:targetY+dy,targetPosition};
    [caminho,lx,ly]=d.forma==="step"?getSmoothStepPath({...pontos,borderRadius:CANTO_DO_DEGRAU}):getBezierPath(pontos);
    ini={x:pontos.sourceX,y:pontos.sourceY};fim={x:pontos.targetX,y:pontos.targetY};ladoIni=sourcePosition;ladoFim=targetPosition;
  }
  // O rótulo de texto é SVG (sai também no servidor). Quando a linha tem marca, número ou grupo, o
  // rótulo vai para a pastilha de HTML do meio, junto deles — dois desenhos no mesmo ponto se cobririam.
  // O traço DUPLO desenha o miolo por cima da linha — e por cima do rótulo SVG, que sairia riscado
  // (medido na bancada). Com rótulo, ele também vai para a pastilha.
  const pastilha=!!(d.marca||d.marcaDoEstado||d.contagem||d.grupo||(d.padrao==="double"&&label!=null));
  const cls=cx("graph-edge",d.padrao&&d.padrao!=="solid"&&`graph-edge-${d.padrao}`,d.peso&&d.peso!=="regular"&&`graph-edge-${d.peso}`,
    d.tom&&d.tom!=="neutral"&&`graph-edge-tone-${d.tom}`,d.apagada&&"is-dimmed");
  // MNT-12.5: cada rótulo leva quem é, a prioridade e a ordem — o mapa esconde o que encosta.
  const marca=(parte:string)=>({"data-edge-label":`${id}${parte}`,"data-priority":d.prioridade??0,"data-order":d.ordem??0});
  return <>
    <BaseEdge id={id} path={caminho} className={cls} markerEnd={markerEnd} style={style}/>
    {/* O traço DUPLO (fibra, no mercado) é a linha grossa com um miolo da cor do fundo por cima. */}
    {d.padrao==="double"&&<path d={caminho} fill="none" className={cx("graph-edge-double-core",d.peso&&d.peso!=="regular"&&`graph-edge-${d.peso}`,
      d.tom&&d.tom!=="neutral"&&`graph-edge-tone-${d.tom}`,d.apagada&&"is-dimmed")}/>}
    {!pastilha&&label!=null&&<EdgeText x={lx} y={ly} label={label} labelStyle={ROTULO} labelShowBg labelBgStyle={FUNDO_DO_ROTULO}
                                       className={cx("graph-edge-text",d.apagada&&"is-dimmed")} {...marca("")}/>}
    {(pastilha||d.origem||d.destino)&&<EdgeLabelRenderer>
      {pastilha&&<div className={cx("graph-edge-chip nodrag nopan",d.apagada&&"is-dimmed")} style={{transform:`translate(-50%,-50%) translate(${lx}px,${ly}px)`}} {...marca("")}>
        {d.marca&&<MarcaDaLinha marca={d.marca}/>}
        {d.marcaDoEstado&&d.marcaDoEstado!==d.marca&&<MarcaDaLinha marca={d.marcaDoEstado}/>}
        {label!=null&&<span className="graph-edge-chip-text">{label}</span>}
        {d.contagem!=null&&<span className="graph-edge-count">×{d.contagem}</span>}
        {/* MNT-12.4: as linhas entre o mesmo par viram UMA com o número, e o número é um BOTÃO —
            abre nas linhas separadas e junta de novo. O nome diz o que ele faz e quantas são. */}
        {d.grupo&&<button type="button" className="graph-edge-group" data-edge-group={id} aria-expanded={d.grupo.aberto}
          aria-label={`${d.grupo.aberto?d.grupo.juntar:d.grupo.mostrar} ${d.grupo.n} ${d.grupo.conexoes}`} onClick={d.grupo.alternar}>×{d.grupo.n}</button>}
      </div>}
      {d.origem&&<div className={cx("graph-edge-end",d.apagada&&"is-dimmed")} style={{transform:pontaDoRotulo(ini.x,ini.y,ladoIni)}} {...marca(":origem")}>{d.origem}</div>}
      {d.destino&&<div className={cx("graph-edge-end",d.apagada&&"is-dimmed")} style={{transform:pontaDoRotulo(fim.x,fim.y,ladoFim)}} {...marca(":destino")}>{d.destino}</div>}
    </EdgeLabelRenderer>}
  </>;
});
const TIPOS_DE_ARESTA={aurea:ArestaAurea};
/** A marca do meio da linha: o × e o ponto são desenho do CSS; o cadeado, o ícone. */
function MarcaDaLinha({marca}:{marca:GraphEdgeMark}){
  return <span className={`graph-edge-mark graph-edge-mark-${marca}`} aria-hidden="true">{marca==="lock"&&<Icon name="lock-key" size="sm"/>}</span>;
}
/** A amostra de uma linha na legenda: o traço, o miolo do duplo e a marca — o mesmo desenho do mapa. */
function AmostraDaLinha({padrao,peso,tom,marca}:{padrao?:GraphEdgePattern;peso?:GraphEdgeWeight;tom?:GraphTone;marca?:GraphEdgeMark}){
  return <>
    <svg className="graph-legend-sample" aria-hidden="true" viewBox="0 0 32 8"><path d="M0 4H32"
      className={cx("graph-edge",padrao&&padrao!=="solid"&&`graph-edge-${padrao}`,peso&&peso!=="regular"&&`graph-edge-${peso}`,
        tom&&tom!=="neutral"&&`graph-edge-tone-${tom}`)}/>
      {padrao==="double"&&<path d="M0 4H32" className={cx("graph-edge-double-core",peso&&peso!=="regular"&&`graph-edge-${peso}`)}/>}</svg>
    {marca&&<MarcaDaLinha marca={marca}/>}
  </>;
}
/** A chave de um PAR sem sentido: o cabo entre A e B é o mesmo que entre B e A. */
const parSemSentido=(e:GraphEdgeItem)=>e.from<e.to?`${e.from}|${e.to}`:`${e.to}|${e.from}`;
/**
 * O que se desenha com `groupParallel` (MNT-12.4): de cada par com duas ou mais linhas, fechado,
 * só a PRIMEIRA, com o número do grupo; aberto, todas, e a primeira leva o botão de juntar.
 */
function agruparParalelas(edges:GraphEdgeItem[],ligado:boolean,abertos:ReadonlySet<string>):{item:GraphEdgeItem;grupo?:{chave:string;n:number;aberto:boolean}}[]{
  if(!ligado)return edges.map(item=>({item}));
  const total=new Map<string,number>();
  for(const e of edges){const k=parSemSentido(e);total.set(k,(total.get(k)??0)+1)}
  const visto=new Set<string>();
  const saida:{item:GraphEdgeItem;grupo?:{chave:string;n:number;aberto:boolean}}[]=[];
  for(const e of edges){
    const k=parSemSentido(e),n=total.get(k)!;
    if(n<2){saida.push({item:e});continue}
    const aberto=abertos.has(k),primeira=!visto.has(k);
    visto.add(k);
    if(primeira)saida.push({item:e,grupo:{chave:k,n,aberto}});
    else if(aberto)saida.push({item:e});
  }
  return saida;
}
/** Identidade e deslocamento de cada aresta — interno; o teste lê o resultado no DOM. */
function arestasParalelas(edges:GraphEdgeItem[],alt:number=ALTURA):{id:string;deslocamento:number}[]{
  const total=new Map<string,number>();
  for(const e of edges){const k=`${e.from}->${e.to}`;total.set(k,(total.get(k)??0)+1)}
  const vista=new Map<string,number>();
  const usados=new Set<string>();
  return edges.map(e=>{
    const par=`${e.from}->${e.to}`;
    const k=vista.get(par)??0;vista.set(par,k+1);
    const n=total.get(par)!;
    // Sem `id`, a primeira do par mantém o id de sempre; a segunda em diante ganha o índice.
    let id=e.id??(k===0?par:`${par}#${k}`);
    while(usados.has(id))id=`${id}#`;
    usados.add(id);
    return {id,deslocamento:n>1?alt*((k+1)/(n+1)-1/2):0};
  });
}

// ── AS ALÇAS DECLARADAS SÓ VALEM ATÉ A MEDIDA (achado na bancada da rodada 1, 10/10/2026) ──────
// O motor, quando o nó traz `handles`, usa SEMPRE a lista declarada — mesmo depois de medir a tela
// (`parseHandles`, no `@xyflow/system`). A lista é o que faz o grafo existir no servidor, mas ela
// foi calculada para o nó de 52 de altura: num nó com endereço, mais alto, a linha nascia DENTRO
// dele, e o nome da porta na ponta ficava escondido atrás do texto. Medido: os seis nomes de porta
// cobertos pelo endereço do nó. Depois da primeira medida, a lista sai e vale a borda real.
const semAlcasDeclaradas=(n:Node):Node=>{if(!n.measured?.width)return n;const {handles:_,...resto}=n;return resto};

// DependencyGraph — quem depende de quem.
//
// O vocabulário da API é NOSSO — `{from,to}`, não `{source,target}`. Não é preciosismo: é o que
// permite trocar o motor sem quebrar quem usa, e é a mesma razão pela qual o `Chart` não expõe
// os tipos do Recharts. Nada de painel solto do motor, de nó redimensionável nem de seleção por
// retângulo — isso é superfície de EDITOR, e o editor é a Parte I (`VisualBuilder`, item I8), que
// compõe este componente em vez de reescrevê-lo.
// ⚠ O MINIMAPA SAIU DESSA LISTA em 10/10/2026 (ADR-0064): um mapa de rede de 97 equipamentos não
// se lê sem a visão geral, e o pedido é de LEITURA. Ele entra como opção (`minimap`), desligada por
// padrão, vestido pelas variáveis do próprio motor — nenhuma classe `.react-flow__*` no core.
export interface DependencyGraphProps extends Omit<React.HTMLAttributes<HTMLDivElement>,"onSelect">{
  nodes:GraphNodeItem[];edges:GraphEdgeItem[];label?:string;selectedId?:string|null;
  /** Escolher um nó chama com o id dele. Com um nó escolhido, clicar na área vazia do desenho ou apertar Esc
   *  dentro do mapa chama com `null`, nos dois modos (MNT-35). */
  onSelect?:(id:string|null)=>void;
  connectable?:boolean;onConnect?:(edge:{from:string;to:string;fromPort?:string;toPort?:string})=>void;
  onNodeMove?:(id:string,pos:{x:number;y:number})=>void;height?:string;className?:string;
  /** `vertical` desenha de cima para baixo: a linha entra por cima e sai por baixo (MNT-06). */
  orientation?:GraphOrientation;
  /** `layered` arruma em camadas com o `elkjs` (peer opcional): menos cruzamento, raiz no topo (MNT-11). */
  layout?:GraphLayout;
  /** O nó do topo, na arrumação `layered`. */
  rootId?:string;
  /** `step` desenha a linha em ângulo reto, com o canto arredondado (MNT-10). */
  edgeShape?:GraphEdgeShape;
  /** As linhas entre o mesmo par viram uma só, com o número; o número abre e junta (MNT-12.4). */
  groupParallel?:boolean;
  /** A visão geral no canto, com o retângulo da parte que está na tela (MNT-18.1). */
  minimap?:boolean;
  /** Os botões de aproximar, afastar e caber na tela (MNT-18.1). */
  controls?:boolean;
  /** A legenda das espécies de linha, montada sozinha pelo `legend` de cada aresta (MNT-15). */
  legend?:boolean;
  /** A legenda ganha o botão "Legenda", parado no canto, que a abre e fecha; aberta, a lista sobe acima
   *  dele; fechada, sobra só o botão (MNT-31). */
  legendCollapsible?:boolean;
  /** A legenda que fecha começa aberta. Ligado por padrão. */
  defaultLegendOpen?:boolean;
  /** O botão que esconde e mostra o minimapa, junto dos botões de zoom, em cima (MNT-31). */
  minimapToggle?:boolean;
  /** O minimapa com botão começa aberto. Ligado por padrão. */
  defaultMinimapOpen?:boolean;
  /** Centraliza e marca este nó — o "ir até" de uma busca (MNT-18.2). */
  focusId?:string|null;
  /** Destaca um caminho (nós e arestas) e apaga o resto (MNT-18.3). */
  highlight?:{nodes?:string[];edges?:string[]}|null;
  /** Com um nó escolhido, destaca ele e os vizinhos e apaga o resto (MNT-18.6). */
  highlightNeighbors?:boolean;
  /** Some com estes nós SEM refazer a arrumação: o resto fica onde estava (MNT-18.5). */
  hiddenIds?:string[];
  onNodeHover?:(id:string|null)=>void;
  onNodeContextMenu?:(id:string,point:{x:number;y:number})=>void;
  onEdgeSelect?:(id:string)=>void;
  /** O texto do nó, independente do zoom (MNT-19.3). */
  textSize?:"md"|"lg";
  /** Linhas e bordas no tom da letra, e mais grossas (MNT-19.3). */
  highContrast?:boolean;
  /** Os comandos do mapa para o app: caber, aproximar, ir até, e exportar (MNT-18 e MNT-19). */
  apiRef?:React.Ref<DependencyGraphApi>;
  // ── Rodada 2 (ADR-0065) ──
  /**
   * O MODO DE ARRUMAR (MNT-13): arrastar na área vazia faz o laço; Shift soma à escolha; arrastar
   * move todos os escolhidos; a barra alinha, distribui, fixa, reorganiza, desfaz e refaz; as setas
   * movem os escolhidos (com Shift, quatro passos). Desligado, é o mapa de leitura.
   */
  editable?:boolean;
  /** A grade com encaixe do modo de arrumar. Ligada por padrão. */
  grid?:boolean;
  /** A arrumação mudou (arraste, alinhar, fixar, reorganizar, desfazer): guardar é do app (MNT-13.6). */
  onLayoutChange?:(layout:GraphLayoutChange)=>void;
  /** Os nós escolhidos no modo de arrumar. Com UM escolhido, o `onSelect` também é chamado. */
  onSelectionChange?:(ids:string[])=>void;
  /** Os nós com subárvore ganham o botão de fechar e abrir (MNT-16.7). O contêiner sempre tem. */
  collapsible?:boolean;
  /** Um contêiner ou uma subárvore abriu ou fechou. */
  onCollapseChange?:(id:string,collapsed:boolean)=>void;
  /** Desenha só o que está na tela (mapa muito grande, MNT-19.1). */
  visibleOnly?:boolean;
  /** O trabalhador que arruma FORA da tela principal (MNT-19.1). A receita de cada empacotador está no README. */
  layoutWorker?:()=>Worker;
}

const EM_PAR=(a?:string[]|null)=>a?new Set(a):null;
/** O arquivo do draw.io, escrito à mão como o formato documenta (`mxfile > diagram > mxGraphModel`). */
// As aspas vão por código (\x22, \x27): o leitor de declarações do check 46 não casa aspa solta.
const XML=(t:string)=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\x22/g,"&quot;").replace(/\x27/g,"&apos;");
const TRACO_DRAWIO:Record<GraphEdgePattern,string>={solid:"",dashed:"dashed=1;dashPattern=8 4;",dotted:"dashed=1;dashPattern=1 4;",double:"shape=link;"};
const PESO_DRAWIO:Record<GraphEdgeWeight,number>={regular:1,thick:2,heavy:3};
// Rodada 2 (ADR-0065): o CONTÊINER sai como contêiner do draw.io (`container=1`), com os filhos dentro
// dele em coordenada RELATIVA — a mesma do motor —; a NUVEM sai com a forma de nuvem do draw.io; e a
// linha com rota leva as DOBRAS (`Array as="points"`), para o desenho abrir lá como está aqui.
function paraDrawio(nos:Node[],linhas:{item:GraphEdgeItem;rota?:Ponto[]}[],forma:GraphEdgeShape,titulo:string):string{
  const visiveis=nos.filter(n=>!n.hidden);
  const ids=new Set(visiveis.map(n=>n.id));
  const celulas:string[]=['<mxCell id="0"/>','<mxCell id="1" parent="0"/>'];
  for(const n of visiveis){
    const d=n.data as unknown as DadosDoNo;
    const texto=[d.label,d.kind,typeof d.detail==="string"?d.detail:undefined].filter(Boolean).join("\n");
    const w=n.width??n.measured?.width??n.initialWidth??LARGURA,h=n.height??n.measured?.height??n.initialHeight??ALTURA;
    const estilo=n.type==="aureaGrupo"?"rounded=1;arcSize=6;container=1;collapsible=0;verticalAlign=top;align=left;spacingLeft=8;whiteSpace=wrap;html=0;"
      :d.nuvem?"ellipse;shape=cloud;whiteSpace=wrap;html=0;":"rounded=1;arcSize=20;whiteSpace=wrap;html=0;";
    const pai=n.parentId&&ids.has(n.parentId)?XML(`n-${n.parentId}`):"1";
    celulas.push(`<mxCell id="${XML(`n-${n.id}`)}" value="${XML(texto)}" style="${estilo}" vertex="1" parent="${pai}"><mxGeometry x="${Math.round(n.position.x)}" y="${Math.round(n.position.y)}" width="${Math.round(w)}" height="${Math.round(h)}" as="geometry"/></mxCell>`);
  }
  linhas.forEach(({item:e,rota},i)=>{
    if(!ids.has(e.from)||!ids.has(e.to))return;
    const id=`e-${i}`;
    const estilo=`endArrow=none;html=0;${forma==="step"?"edgeStyle=orthogonalEdgeStyle;rounded=1;":"curved=1;"}${proprio(TRACO_DRAWIO,e.pattern??"solid")??""}strokeWidth=${proprio(PESO_DRAWIO,e.weight??"regular")??1};`;
    const dobras=rota&&rota.length>2?`<Array as="points">${rota.slice(1,-1).map(p=>`<mxPoint x="${Math.round(p.x)}" y="${Math.round(p.y)}"/>`).join("")}</Array>`:"";
    celulas.push(`<mxCell id="${id}" value="${XML(e.label??"")}" style="${estilo}" edge="1" parent="1" source="${XML(`n-${e.from}`)}" target="${XML(`n-${e.to}`)}"><mxGeometry relative="1" as="geometry">${dobras}</mxGeometry></mxCell>`);
    // O nome da porta na ponta: o rótulo-filho da linha, a 80% do caminho para cada lado (o idioma do draw.io).
    for(const [txt,x,suf] of [[e.sourceLabel,-0.8,"s"],[e.targetLabel,0.8,"t"]] as const)if(txt)
      celulas.push(`<mxCell id="${id}-${suf}" value="${XML(txt)}" style="edgeLabel;html=0;align=center;verticalAlign=middle;resizable=0;points=[];" vertex="1" connectable="0" parent="${id}"><mxGeometry x="${x}" relative="1" as="geometry"><mxPoint as="offset"/></mxGeometry></mxCell>`);
  });
  return `<mxfile host="Aurea"><diagram name="${XML(titulo)}" id="aurea"><mxGraphModel><root>${celulas.join("")}</root></mxGraphModel></diagram></mxfile>`;
}

// ── O DESVIO (MNT-12.1), peer OPCIONAL ──────────────────────────────────────────────────────────
// Depois de arrumar à mão, a rota do arrumador deixa de valer. A linha que passa POR DENTRO de um nó
// pede o desvio do `@tisoap/react-flow-smart-edge` (MIT, sem dependência; autorizado pelo Victor em
// 10/10/2026): só a CONTA dele — a função pura que devolve os pontos —, e não a aresta dele; o desenho
// continua o nosso, com o canto e as pontes. Roda em lotes pequenos entre um quadro e outro, para a
// tela não travar num mapa grande. Sem o pacote, a linha fica como está e o console avisa uma vez.
let desviadorCarregado:Promise<typeof import("@tisoap/react-flow-smart-edge")|null>|null=null;
let avisouSemDesvio=false;
function desviador(){
  desviadorCarregado??=import("@tisoap/react-flow-smart-edge").catch(()=>{
    if(!avisouSemDesvio){avisouSemDesvio=true;console.warn("DependencyGraph: o desvio de linhas precisa do pacote `@tisoap/react-flow-smart-edge` (peer opcional). As linhas que cruzam nós ficaram como estão.")}
    return null;
  });
  return desviadorCarregado;
}
const LOTE_DO_DESVIO=16;
/** O degrau simples, o mesmo do motor quando os nós estão bem postos: sai, dobra no meio, entra. */
function esqueleto(s:Ponto,ls:Position,t:Ponto,lt:Position):Ponto[]|null{
  if(ls===Position.Bottom&&lt===Position.Top&&t.y>s.y){const my=(s.y+t.y)/2;return simplificar([s,{x:s.x,y:my},{x:t.x,y:my},t])}
  if(ls===Position.Right&&lt===Position.Left&&t.x>s.x){const mx=(s.x+t.x)/2;return simplificar([s,{x:mx,y:s.y},{x:mx,y:t.y},t])}
  return null;
}
const centroDe=(c:Caixa):Ponto=>({x:c.x+c.larg/2,y:c.y+c.alt/2});
const naBorda=(p:Ponto,c:Caixa)=>p.x>=c.x-1&&p.x<=c.x+c.larg+1&&p.y>=c.y-1&&p.y<=c.y+c.alt+1
  &&(Math.abs(p.x-c.x)<1||Math.abs(p.x-c.x-c.larg)<1||Math.abs(p.y-c.y)<1||Math.abs(p.y-c.y-c.alt)<1);
// O modo de arrumar: o laço é o botão principal na área vazia; a tela anda com o do meio e o direito
// (e com Espaço + arrastar, o padrão do motor). Shift, Ctrl e Cmd somam à escolha, como no draw.io.
const BOTOES_DE_ARRASTAR=[1,2],TECLAS_DE_SOMAR=["Shift","Meta","Control"];
// Esperar a medida chegar antes de chamar o arrumador: sem isto, ele roda duas vezes no começo.
const ESPERA_DO_ARRUMADOR=30;
type Comando={antes:Map<string,Ponto>;depois:Map<string,Ponto>;fixosAntes?:Map<string,boolean>;fixosDepois?:Map<string,boolean>};
// O desfazer guarda os últimos CEM passos, como o draw.io. É PILHA DE COMANDOS (cada passo com o
// inverso), e não foto do mapa inteiro: o mapa é controlado pelo app, e cada passo — para frente ou
// para trás — vira um `onLayoutChange` com as posições, que o app guarda (decisão do Victor, 10/10/2026).
const LIMITE_DO_DESFAZER=100;
type Acoes={desfazer():void;refazer():void;alinhar(b:Borda):void;distribuir(e:"horizontal"|"vertical"):void;fixar():void;
  reorganizar():void;escolherTodos():void;arrumacao():GraphLayoutChange};
type Barra={podeDesfazer:boolean;podeRefazer:boolean;alinhaveis:number;escolhidos:number;todosFixos:boolean};

export function DependencyGraph({nodes,edges,label,selectedId,onSelect,connectable,onConnect,onNodeMove,height,className,
  orientation="horizontal",layout="simple",rootId,edgeShape="curve",groupParallel,minimap,controls,legend,
  legendCollapsible,defaultLegendOpen=true,minimapToggle,defaultMinimapOpen=true,focusId,highlight,
  highlightNeighbors,hiddenIds,onNodeHover,onNodeContextMenu,onEdgeSelect,textSize="md",highContrast,apiRef,
  editable,grid=true,onLayoutChange,onSelectionChange,collapsible,onCollapseChange,visibleOnly,layoutWorker,style,onKeyDown,...props}:DependencyGraphProps){
  const s=useAureaStrings();
  const m=React.useMemo(()=>medidasDoNo(textSize),[textSize]);
  const vertical=orientation==="vertical";
  const editavel=!!editable;
  const porId=React.useMemo(()=>new Map(nodes.map(n=>[n.id,n])),[nodes]);

  // ── O CONTÊINER (MNT-16.6): quem está dentro de quem ──────────────────────────────────────
  const pais=React.useMemo(()=>{
    const p=new Map<string,string>();
    for(const n of nodes)if(n.parentId&&n.parentId!==n.id&&porId.has(n.parentId))p.set(n.id,n.parentId);
    // Contêiner em ciclo (A dentro de B dentro de A) é defeito do dado; o elo que fecha o ciclo sai.
    for(const id of [...p.keys()]){const visto=new Set([id]);for(let q=p.get(id);q;q=p.get(q)){if(visto.has(q)){p.delete(id);break}visto.add(q)}}
    return p;
  },[nodes,porId]);
  const contemFilhos=React.useMemo(()=>new Set(pais.values()),[pais]);

  // ── O QUE O APP DISSE × O QUE A PESSOA FEZ (MNT-13) ─────────────────────────────────────────
  // O mapa é controlado pelo app (`x`/`y`, `pinned`, `collapsed`), mas a pessoa mexe nele antes de o app
  // guardar. Vale o ÚLTIMO QUE ESCREVEU: o que a pessoa fez vale até o app mudar AQUELE valor — aí vale
  // o do app. Quem devolve o que recebeu pelo `onLayoutChange` não muda nada.
  const [posMao,setPosMao]=React.useState<ReadonlyMap<string,Ponto>>(()=>new Map());
  const [fixoMao,setFixoMao]=React.useState<ReadonlyMap<string,boolean>>(()=>new Map());
  const [fechadoMao,setFechadoMao]=React.useState<ReadonlyMap<string,boolean>>(()=>new Map());
  const nodesAntes=React.useRef(nodes);
  React.useEffect(()=>{
    const antes=new Map(nodesAntes.current.map(n=>[n.id,n]));
    nodesAntes.current=nodes;
    const mudou=(f:(a:GraphNodeItem,n:GraphNodeItem)=>boolean)=>nodes.filter(n=>{const a=antes.get(n.id);return !!a&&f(a,n)}).map(n=>n.id);
    const sem=<T,>(ids:string[])=>(x:ReadonlyMap<string,T>)=>{if(!ids.some(i=>x.has(i)))return x;const b=new Map(x);for(const i of ids)b.delete(i);return b};
    setPosMao(sem(mudou((a,n)=>a.x!==n.x||a.y!==n.y)));
    setFixoMao(sem(mudou((a,n)=>a.pinned!==n.pinned)));
    setFechadoMao(sem(mudou((a,n)=>a.collapsed!==n.collapsed)));
  },[nodes]);
  const fechados=React.useMemo(()=>new Set(nodes.filter(n=>fechadoMao.get(n.id)??n.collapsed).map(n=>n.id)),[nodes,fechadoMao]);
  const fixos=React.useMemo(()=>new Set(nodes.filter(n=>fixoMao.get(n.id)??n.pinned).map(n=>n.id)),[nodes,fixoMao]);

  // ── O QUE FECHA (MNT-16.4, 16.6 e 16.7) ────────────────────────────────────────────────────
  const dominados=React.useMemo(()=>collapsible?subarvores(nodes.filter(n=>!contemFilhos.has(n.id)).map(n=>n.id),edges,rootId):new Map<string,string[]>(),
    [collapsible,nodes,edges,rootId,contemFilhos]);
  const {rep,guardados}=React.useMemo(()=>recolher(nodes.map(n=>n.id),pais,dominados,fechados,contemFilhos),[nodes,pais,dominados,fechados,contemFilhos]);
  // ABERTO: o contêiner visível, não fechado, com algum filho visível. Todo o resto que se vê é FOLHA.
  const abertosLogicos=React.useMemo(()=>new Set([...contemFilhos].filter(c=>rep.get(c)===c&&!fechados.has(c)
    &&nodes.some(n=>pais.get(n.id)===c&&rep.get(n.id)===n.id))),[contemFilhos,rep,fechados,nodes,pais]);
  // Na ÁRVORE e no CÍRCULO o contêiner aberto não vira caixa: o arrumador só põe filho dentro de pai na
  // arrumação em camadas, e a caixa em volta de filhos espalhados cobria os outros nós (medido na
  // bancada). Ali os filhos aparecem soltos; fechado, o contêiner continua sendo um nó.
  const abertos=React.useMemo(()=>layout==="tree"||layout==="radial"?new Set<string>():abertosLogicos,[layout,abertosLogicos]);
  const folhas=React.useMemo(()=>nodes.filter(n=>rep.get(n.id)===n.id&&!abertosLogicos.has(n.id)),[nodes,rep,abertosLogicos]);
  const paiAberto=React.useCallback((id:string)=>{const p=pais.get(id);return p&&abertos.has(p)?p:undefined},[pais,abertos]);
  const profundidade=React.useCallback((id:string)=>{let k=0;for(let q=pais.get(id);q;q=pais.get(q))k++;return k},[pais]);
  const descendentes=React.useCallback((g:string)=>folhas.filter(n=>{for(let q=pais.get(n.id);q;q=pais.get(q))if(q===g)return true;return false}).map(n=>n.id),[folhas,pais]);

  const desenhaveis=React.useMemo(()=>new Set([...folhas.map(n=>n.id),...abertos]),[folhas,abertos]);
  // As linhas depois do fechamento: a de dentro some, a do escondido sai do representante, e as que
  // sobram entre o mesmo par viram UMA com o número. A porta do escondido não existe no representante.
  const remapeadas=React.useMemo(()=>remapear(edges,rep).map(({item,de,para,n})=>de===item.from&&para===item.to?item:{...item,from:de,to:para,
    fromPort:de===item.from?item.fromPort:undefined,toPort:para===item.to?item.toPort:undefined,
    sourceLabel:de===item.from?item.sourceLabel:undefined,targetLabel:para===item.to?item.targetLabel:undefined,
    label:n>1?undefined:item.label,count:n>1?n:item.count})
    // A linha que liga num contêiner sem caixa (árvore e círculo) não tem onde chegar: não se desenha.
    .filter(e=>desenhaveis.has(e.from)&&desenhaveis.has(e.to)),[edges,rep,desenhaveis]);
  const [gruposAbertos,setGruposAbertos]=React.useState<ReadonlySet<string>>(()=>new Set());
  const alternarGrupo=React.useCallback((k:string)=>setGruposAbertos(a=>{const b=new Set(a);if(b.has(k))b.delete(k);else b.add(k);return b}),[]);
  const desenhadas=React.useMemo(()=>agruparParalelas(remapeadas,!!groupParallel,gruposAbertos),[remapeadas,groupParallel,gruposAbertos]);
  const ident=React.useMemo(()=>arestasParalelas(desenhadas.map(x=>x.item),vertical?m.larg:m.alt),[desenhadas,vertical,m]);

  // ── AS MEDIDAS (vêm do motor; antes de medir, a estimada) ─────────────────────────────────
  const [medidas,setMedidas]=React.useState<ReadonlyMap<string,Medidas>>(()=>new Map());
  const tamanho=React.useCallback((id:string):Medidas=>medidas.get(id)??m,[medidas,m]);

  // ── A ARRUMAÇÃO AUTOMÁTICA ─────────────────────────────────────────────────────────────────
  // O layout só roda para quem não trouxe coordenada. Quem traz manda — é o que deixa a Parte I
  // guardar a posição que a pessoa arrastou sem brigar com a disposição automática.
  const automatico=React.useMemo(()=>dispor(folhas,remapeadas,orientation,m),[folhas,remapeadas,orientation,m]);
  const algoritmo=layout==="layered"?"layered":layout==="tree"?"mrtree":layout==="radial"?"radial":null;
  const entradaElk=React.useMemo<EntradaElk|null>(()=>algoritmo?{algoritmo,orientacao:orientation,
    folhas:folhas.map(n=>({id:n.id,...tamanho(n.id),portas:n.ports??[],camada:n.layer,pai:paiAberto(n.id),raiz:n.id===rootId})),
    grupos:[...abertos].sort((a,b)=>profundidade(a)-profundidade(b)).map(id=>({id,pai:paiAberto(id),camada:porId.get(id)?.layer})),
    arestas:desenhadas.map((x,i)=>({id:ident[i].id,de:x.item.from,para:x.item.to,portaDe:x.item.fromPort,portaPara:x.item.toPort}))}:null,
    [algoritmo,orientation,folhas,tamanho,paiAberto,rootId,abertos,profundidade,desenhadas,ident,porId]);
  const chaveElk=React.useMemo(()=>entradaElk?JSON.stringify(entradaElk):"",[entradaElk]);
  // A arrumação chega DEPOIS (é assíncrona e o pacote é opcional); até lá, e no servidor, a simples.
  const [elk,setElk]=React.useState<SaidaElk|null>(null);
  const trabalhador=React.useRef(layoutWorker);trabalhador.current=layoutWorker;
  const motorProprio=React.useRef<MotorElk|null>(null);
  React.useEffect(()=>()=>{motorProprio.current?.terminateWorker();motorProprio.current=null},[]);
  // O mapa cabe na tela de novo quando chega a PRIMEIRA arrumação de um dado novo — e não quando um
  // grupo abre ou fecha, que a câmera pular a cada clique desorienta.
  const [pedidoDeCaber,setPedidoDeCaber]=React.useState(0);
  const dadosCabidos=React.useRef<unknown>(null);
  React.useEffect(()=>{
    if(!entradaElk){setElk(null);return}
    let vivo=true;
    const espera=setTimeout(async()=>{
      let motor:MotorElk|null;
      if(trabalhador.current){motorProprio.current??=await motorElk(()=>trabalhador.current!());motor=motorProprio.current}
      else motor=await motorElk();
      if(!motor||!vivo)return;
      const r=await arrumarComElk(motor,entradaElk);
      if(!vivo||!r)return;
      setElk(r);
      if(dadosCabidos.current!==nodes){dadosCabidos.current=nodes;setPedidoDeCaber(x=>x+1)}
    },ESPERA_DO_ARRUMADOR);
    return ()=>{vivo=false;clearTimeout(espera)};
  // `entradaElk` muda junto com a chave; a chave é o que diz se mudou DE VERDADE.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[chaveElk]);
  // MNT-28: com a grade ligada, o arranjo automático JÁ na grade — o motor e a arrumação simples —, e a rota do
  // motor acompanha o nó (`rotaNaGrade`). Assim o nó arrastado volta exatamente à linha dos outros.
  const naGradeLigada=editavel&&grid;
  const elkVisto=React.useMemo<SaidaElk|null>(()=>{
    if(!elk||!naGradeLigada)return elk;
    const posicoes=new Map<string,Ponto>(),delta=new Map<string,Ponto>();
    for(const [id,p] of elk.posicoes){const q={x:naGrade(p.x,GRADE),y:naGrade(p.y,GRADE)};posicoes.set(id,q);delta.set(id,{x:q.x-p.x,y:q.y-p.y})}
    const pontas=new Map((entradaElk?.arestas??[]).map(a=>[a.id,a] as const)),zero={x:0,y:0};
    const rotas=new Map<string,Ponto[]>();
    for(const [id,r] of elk.rotas){const a=pontas.get(id);rotas.set(id,a?rotaNaGrade(r,delta.get(a.de)??zero,delta.get(a.para)??zero):r)}
    return {posicoes,rotas};
  },[elk,naGradeLigada,entradaElk]);
  const autoDe=React.useCallback((id:string):Ponto=>{
    const doMotor=elkVisto?.posicoes.get(id);if(doMotor)return doMotor;
    const a=automatico.posicoes.get(id)??{x:0,y:0};
    return naGradeLigada?{x:naGrade(a.x,GRADE),y:naGrade(a.y,GRADE)}:a;
  },[elkVisto,automatico,naGradeLigada]);

  // ── ONDE CADA UM ESTÁ (coordenada ABSOLUTA) ──────────────────────────────────────────────────
  const posFinal=React.useMemo(()=>{
    const p=new Map<string,Ponto>();
    for(const n of folhas){
      const auto=autoDe(n.id),mao=posMao.get(n.id);
      // O `x`/`y` do contêiner não vale: a caixa dele é a dos filhos. Fechado, ele está onde a arrumação o pôs.
      const proprio=contemFilhos.has(n.id)?undefined:n;
      p.set(n.id,mao??{x:proprio?.x??auto.x,y:proprio?.y??auto.y});
    }
    return p;
  },[folhas,posMao,autoDe,contemFilhos]);
  const caixas=React.useMemo(()=>{
    const c=new Map<string,Caixa>();
    for(const n of folhas){const p=posFinal.get(n.id)!,t=tamanho(n.id);c.set(n.id,{x:p.x,y:p.y,larg:t.larg,alt:t.alt})}
    // O contêiner ABERTO envolve os filhos, mais o recheio e a cabeça — do mais fundo para o de fora.
    for(const g of [...abertos].sort((a,b)=>profundidade(b)-profundidade(a))){
      const filhos=[...c].filter(([id])=>pais.get(id)===g).map(([,x])=>x);
      if(!filhos.length)continue;
      const x0=Math.min(...filhos.map(f=>f.x))-RECHEIO_DO_GRUPO,y0=Math.min(...filhos.map(f=>f.y))-RECHEIO_DO_GRUPO-CABECA_DO_GRUPO;
      const x1=Math.max(...filhos.map(f=>f.x+f.larg))+RECHEIO_DO_GRUPO,y1=Math.max(...filhos.map(f=>f.y+f.alt))+RECHEIO_DO_GRUPO;
      c.set(g,{x:x0,y:y0,larg:x1-x0,alt:y1-y0});
    }
    return c;
  },[folhas,posFinal,tamanho,abertos,profundidade,pais]);

  // ── O que fica aceso: o caminho pedido, ou o nó escolhido e os vizinhos ────────────────────
  const ocultos=React.useMemo(()=>new Set(hiddenIds??[]),[hiddenIds]);
  const aceso=React.useMemo(()=>{
    if(highlight)return {nos:EM_PAR(highlight.nodes),arestas:EM_PAR(highlight.edges)};
    if(highlightNeighbors&&selectedId){
      const nos=new Set([selectedId]),arestas=new Set<string>();
      const ident0=arestasParalelas(edges,vertical?m.larg:m.alt);
      edges.forEach((e,i)=>{if(e.from===selectedId||e.to===selectedId){nos.add(e.from);nos.add(e.to);arestas.add(ident0[i].id)}});
      return {nos,arestas};
    }
    return null;
  },[highlight,highlightNeighbors,selectedId,edges,vertical,m]);

  // As setas e o "ir até" moram no lado de DENTRO do provedor (eles precisam do motor); o nó chama
  // por esta referência estável, sem refazer a lista de nós a cada render. O botão de fechar também.
  const teclado=React.useRef<(id:string,tecla:string)=>void>(undefined);
  const alternar=React.useRef<(id:string)=>void>(()=>{});
  const nosDoMotor=React.useMemo<Node[]>(()=>{
    const lista:Node[]=[];
    const relativa=(id:string)=>{const c=caixas.get(id)!,p=paiAberto(id),cp=p?caixas.get(p):undefined;return cp?{x:c.x-cp.x,y:c.y-cp.y}:{x:c.x,y:c.y}};
    const recolherDe=(id:string):Recolher=>({fechado:fechados.has(id),n:guardados.get(id)??0,alternar:()=>alternar.current(id),
      abrir:s.graphExpand,fechar:s.graphCollapse,ocultos:s.graphHidden});
    const fixoDe=(id:string)=>editavel&&fixos.has(id)?{nome:s.graphPinned}:undefined;
    // O pai vem ANTES dos filhos na lista: é o que o motor pede para o filho andar junto com ele.
    for(const g of [...abertos].filter(x=>caixas.has(x)).sort((a,b)=>profundidade(a)-profundidade(b))){
      const n=porId.get(g)!,c=caixas.get(g)!,pai=paiAberto(g);
      lista.push({id:g,type:"aureaGrupo",position:relativa(g),...(pai?{parentId:pai}:{}),width:c.larg,height:c.alt,
        draggable:editavel&&!fixos.has(g),selectable:editavel,focusable:editavel,hidden:ocultos.has(g),
        ariaLabel:editavel?[n.label,n.kind].filter(Boolean).join(", "):undefined,
        data:{label:n.label,kind:n.kind,icone:n.icon,alcas:alcasDoNo({...n,ports:undefined},orientation,{larg:c.larg,alt:c.alt}),
              recolher:recolherDe(g),apagado:aceso?.nos?!aceso.nos.has(g):false,fixo:fixoDe(g)} satisfies DadosDoGrupo});
    }
    for(const n of folhas){
      const pai=paiAberto(n.id);
      // O botão de fechar: todo contêiner (fechado, ele é folha) e, com `collapsible`, todo nó com subárvore.
      const recolhivel=contemFilhos.has(n.id)||(!!collapsible&&dominados.has(n.id));
      lista.push({id:n.id,type:"aurea",position:relativa(n.id),...(pai?{parentId:pai}:{}),
        draggable:(editavel||!!onNodeMove)&&!fixos.has(n.id),
        // `selectable:false` no PRÓPRIO nó, como na aresta: no servidor (a prévia do catálogo) o motor ainda
        // não recebeu o `elementsSelectable={false}` do fluxo, e o nó saía com a classe `.selectable` e a
        // mão de ponteiro — num mapa sem `onSelect`, uma promessa de clique sem teclado. O gate
        // `alvo-clicavel` pegou na página do padrão de rede (10/10/2026).
        // (Rodada 2) No modo de arrumar, escolher é o trabalho: aí ele é escolhível e recebe o foco.
        selectable:editavel,focusable:editavel,
        ariaLabel:editavel?[n.label,n.kind].filter(Boolean).join(", "):undefined,
        hidden:ocultos.has(n.id),
        // ── O QUE FAZ ESTE GRAFO EXISTIR FORA DO NAVEGADOR ─────────────────────────────────
        // O motor só desenha nó que tem tamanho, e no servidor não há o que medir. `initialWidth`
        // e `initialHeight` valem SÓ até a primeira medição — no navegador o tamanho real assume
        // e um nó de três linhas deixa de ser aproximado. E sem `handles` declarados a aresta não
        // sabe de onde sai nem onde chega, então ela some.
        //
        // Eu tinha concluído que grafo não cabia em HTML estático e escrevi isso como limite do
        // componente. Era conclusão minha, não medição: o motor tem caminho de SSR documentado, e
        // são estas três coisas. A prévia do catálogo existe por causa deste bloco.
        initialWidth:m.larg,initialHeight:m.alt,
        handles:alcasDoNo(n,orientation,m).map(({rotulo:_r,frac:_f,...a})=>a),
        data:{label:n.label,kind:n.kind,detail:n.detail,icone:n.icon,contagem:n.count,nomeDaContagem:n.countLabel,estado:n.status,
              alcas:alcasDoNo(n,orientation,m),selecionado:selectedId===n.id,focado:focusId===n.id,
              apagado:aceso?.nos?!aceso.nos.has(n.id):false,
              conectavel:!!connectable,aoSelecionar:onSelect?()=>onSelect(n.id):undefined,
              aoTeclar:onSelect&&!editavel?(tecla:string)=>teclado.current?.(n.id,tecla):undefined,
              nuvem:n.shape==="cloud",fixo:fixoDe(n.id),recolher:recolhivel?recolherDe(n.id):undefined,editavel} satisfies DadosDoNo,
      });
    }
    return lista;
  },[abertos,caixas,paiAberto,profundidade,porId,editavel,fixos,ocultos,orientation,aceso,folhas,contemFilhos,collapsible,dominados,
     onNodeMove,m,selectedId,focusId,connectable,onSelect,fechados,guardados,s]);

  // ── A LISTA VIVA DO MOTOR ────────────────────────────────────────────────────────────────────
  // ── A MEDIDA TEM DE PODER VOLTAR, e isto foi achado NO NAVEGADOR ───────────────────────
  // A primeira versão passava `nodes` e nenhum `onNodesChange`. O motor aceita calado e o
  // resultado é um grafo INVISÍVEL: ele só tira o `visibility:hidden` do nó depois de gravar
  // a medida dele de volta na lista, e sem o retorno não tem onde gravar. Medido em
  // 09/08/2026 num navegador de verdade — os cinco nós saíam `visibility: hidden`, com ZERO
  // aresta e o `fitView` parado em `scale(1)`. Nenhum teste de jsdom pega isso, porque lá
  // não há layout para medir.
  //
  // A lista interna preserva `measured` quando os dados de fora mudam: sem isso, trocar a
  // seleção jogaria a medida fora e o grafo piscaria a cada clique. (Rodada 2) Preserva também a
  // ESCOLHA do modo de arrumar — e a medida só passa entre nós do MESMO tipo: o contêiner que fecha
  // vira nó comum, e a caixa grande de antes não é a medida dele.
  const [nosVivos,setNosVivos]=React.useState<Node[]>(nosDoMotor);
  React.useEffect(()=>{
    setNosVivos(anteriores=>{
      const antes=new Map(anteriores.map(n=>[n.id,n]));
      return nosDoMotor.map(n=>{
        const a=antes.get(n.id),mesmo=!!a&&a.type===n.type;
        return semAlcasDeclaradas({...n,measured:mesmo?a!.measured:undefined,selected:editavel&&mesmo?a!.selected:undefined});
      });
    });
  },[nosDoMotor,editavel]);
  const confirmar=React.useRef<(c:NodePositionChange[])=>void>(()=>{});
  const abertosAgora=React.useRef(abertos);abertosAgora.current=abertos;
  // ── AS GUIAS DO ARRASTE (MNT-28) ───────────────────────────────────────────────────────────────
  // Um nó só, arrastado no modo de arrumar: ele encaixa na borda ou no centro do vizinho mais perto
  // (`guiasDoArraste`), e a guia aparece. A posição encaixada vale também ao soltar — no fim do arraste o
  // motor manda a posição DELE, e a que fica é a nossa.
  const [guias,setGuias]=React.useState<readonly Guia[]>([]);
  const agora=React.useRef({caixas,paiAberto,ocultos,editavel});agora.current={caixas,paiAberto,ocultos,editavel};
  const encaixado=React.useRef(new Map<string,Ponto>());
  // As pontas das linhas do nó arrastado, para ele encaixar onde a linha fica RETA (o Victor, 17/10/2026: a linha da
  // porta 1 do Núcleo "nunca fica reta"). A mesma conta do traçado: a alça, a porta e o afastamento das paralelas.
  const pontasDe=React.useRef<(id:string)=>PontaDoArraste[]>(()=>[]);
  pontasDe.current=id=>{
    const alca=(no:string,porta:string|undefined,tipo:"source"|"target")=>{
      const n=porId.get(no),c=caixas.get(no);if(!n||!c)return undefined;
      const lista=alcasDoNo(abertos.has(no)||contemFilhos.has(no)?{...n,ports:undefined}:n,orientation,{larg:c.larg,alt:c.alt});
      return (porta&&lista.find(a=>a.id===porta&&a.type===tipo))||lista.find(a=>!a.id&&a.type===tipo);
    };
    const deitada=(a:Alca)=>a.position===Position.Left||a.position===Position.Right;
    const saida:PontaDoArraste[]=[];
    desenhadas.forEach(({item:e},i)=>{
      if((e.from!==id&&e.to!==id)||e.from===e.to||ocultos.has(e.from)||ocultos.has(e.to))return;
      const sou=e.from===id,outro=sou?e.to:e.from,cm=caixas.get(id),co=caixas.get(outro);
      const am=alca(id,sou?e.fromPort:e.toPort,sou?"source":"target"),ao=alca(outro,sou?e.toPort:e.fromPort,sou?"target":"source");
      if(!cm||!co||!am||!ao||deitada(am)!==deitada(ao))return;
      const desl=ident[i].deslocamento,ddx=vertical?desl:0,ddy=vertical?0:desl;
      const pm=pontoDaAlca(cm,am),po=pontoDaAlca(co,ao);
      saida.push({meu:{x:pm.x-cm.x+ddx,y:pm.y-cm.y+ddy},outro:{x:po.x+ddx,y:po.y+ddy},eixo:deitada(am)?"y":"x"});
    });
    return saida;
  };
  const comGuias=React.useCallback((mudancas:NodeChange[]):NodeChange[]=>{
    const {caixas:cx,paiAberto:paiDe,ocultos:oc,editavel:ed}=agora.current,grupos=abertosAgora.current;
    const arrastes=mudancas.filter((c):c is NodePositionChange=>c.type==="position"&&!!c.dragging&&!!c.position);
    let saida=mudancas;
    const c=arrastes.length===1?arrastes[0]:undefined,eu=c?cx.get(c.id):undefined;
    if(ed&&c&&eu&&!grupos.has(c.id)){
      const pai=paiDe(c.id),cp=pai?cx.get(pai):undefined,ox=cp?.x??0,oy=cp?.y??0;
      const outros=[...cx].filter(([id])=>id!==c.id&&!oc.has(id)&&!grupos.has(id)).map(([,x])=>x);
      const r=guiasDoArraste({...eu,x:c.position!.x+ox,y:c.position!.y+oy},outros,TOLERANCIA_DA_GUIA,pontasDe.current(c.id));
      const rel={x:r.x-ox,y:r.y-oy};
      encaixado.current.set(c.id,rel);
      saida=saida.map(m=>m===c?{...c,position:rel}:m);
      setGuias(g=>g.length===r.guias.length&&g.every((x,i)=>x.eixo===r.guias[i].eixo&&x.em===r.guias[i].em&&x.de===r.guias[i].de&&x.ate===r.guias[i].ate)?g:r.guias);
    }else if(arrastes.length)setGuias(g=>g.length?[]:g);
    if(mudancas.some(m=>m.type==="position"&&!m.dragging)){
      saida=saida.map(m=>{
        if(m.type!=="position"||m.dragging)return m;
        const e=encaixado.current.get(m.id);if(!e)return m;
        encaixado.current.delete(m.id);return {...m,position:e};
      });
      setGuias(g=>g.length?[]:g);
    }
    return saida;
  },[]);
  const aoMudarNos=React.useCallback((mudancasDoMotor:NodeChange[])=>{
    const mudancas=comGuias(mudancasDoMotor);
    setNosVivos(anteriores=>applyNodeChanges(mudancas,anteriores).map(semAlcasDeclaradas));
    const dims=mudancas.filter(c=>c.type==="dimensions"&&!!c.dimensions&&!abertosAgora.current.has(c.id));
    if(dims.length)setMedidas(md=>{
      let b:Map<string,Medidas>|null=null;
      for(const c of dims)if(c.type==="dimensions"&&c.dimensions){
        const v=md.get(c.id),{width:larg,height:alt}=c.dimensions;
        if(!v||Math.abs(v.larg-larg)>0.5||Math.abs(v.alt-alt)>0.5){b??=new Map(md);b.set(c.id,{larg,alt})}
      }
      return b??md;
    });
    // SOLTOU (fim do arraste) ou ANDOU PELA SETA: a mudança de posição que não está mais arrastando.
    const soltos=mudancas.filter((c):c is NodePositionChange=>c.type==="position"&&!c.dragging&&!!c.position);
    if(soltos.length)confirmar.current(soltos);
  },[comGuias]);

  // ── O DESFAZER (MNT-13.5) E O AVISO PARA O APP GUARDAR (MNT-13.6) ─────────────────────────────
  const pilha=React.useRef<{lista:Comando[];ponteiro:number}>({lista:[],ponteiro:0});
  const [,setVersaoDaPilha]=React.useState(0);
  const arrumacao=(pos?:ReadonlyMap<string,Ponto>,fix?:ReadonlyMap<string,boolean>):GraphLayoutChange=>{
    const positions:Record<string,{x:number;y:number}>={};
    for(const n of nodes){
      if(abertosLogicos.has(n.id))continue;
      const p=pos?.get(n.id)??posMao.get(n.id)??posFinal.get(n.id)??(n.x!=null&&n.y!=null?{x:n.x,y:n.y}:undefined);
      if(p)positions[n.id]={x:Math.round(p.x),y:Math.round(p.y)};
    }
    return {positions,pinned:nodes.filter(n=>fix?.get(n.id)??fixoMao.get(n.id)??n.pinned).map(n=>n.id)};
  };
  const aplicar=(pos:Map<string,Ponto>,fix?:Map<string,boolean>)=>{
    if(pos.size)setPosMao(x=>{const b=new Map(x);for(const [k,v] of pos)b.set(k,v);return b});
    if(fix?.size)setFixoMao(x=>{const b=new Map(x);for(const [k,v] of fix)b.set(k,v);return b});
    onLayoutChange?.(arrumacao(pos,fix));
  };
  const executar=(c:Comando)=>{
    if(!c.depois.size&&!c.fixosDepois?.size)return;
    const p=pilha.current;
    p.lista=[...p.lista.slice(0,p.ponteiro),c].slice(-LIMITE_DO_DESFAZER);p.ponteiro=p.lista.length;
    setVersaoDaPilha(v=>v+1);
    aplicar(c.depois,c.fixosDepois);
  };
  const posAntes=(ids:Iterable<string>)=>new Map([...ids].map(id=>[id,posFinal.get(id)??caixas.get(id)??{x:0,y:0}] as const));
  confirmar.current=mudancas=>{
    const depois=new Map<string,Ponto>();
    // Primeiro os nós soltos; DEPOIS o contêiner, que arrasta os filhos junto pelo mesmo tanto.
    const ordenadas=[...mudancas].sort((a,b)=>Number(abertos.has(a.id))-Number(abertos.has(b.id)));
    for(const c of ordenadas){
      const pai=paiAberto(c.id),cp=pai?caixas.get(pai):undefined;
      const abs={x:c.position!.x+(cp?.x??0),y:c.position!.y+(cp?.y??0)};
      if(abertos.has(c.id)){
        const antes=caixas.get(c.id);if(!antes)continue;
        const dx=abs.x-antes.x,dy=abs.y-antes.y;
        if(!dx&&!dy)continue;
        for(const f of descendentes(c.id)){const p=depois.get(f)??posFinal.get(f);if(p)depois.set(f,{x:p.x+dx,y:p.y+dy})}
      }else{
        const antes=posFinal.get(c.id);
        if(antes&&Math.abs(antes.x-abs.x)<0.5&&Math.abs(antes.y-abs.y)<0.5)continue;
        depois.set(c.id,abs);
      }
    }
    if(!depois.size)return;
    executar({antes:posAntes(depois.keys()),depois});
    if(onNodeMove)for(const [id,p] of depois)onNodeMove(id,p);
  };
  const escolhidos=()=>nosVivos.filter(n=>n.selected&&!n.hidden).map(n=>n.id);
  const alinhaveis=()=>escolhidos().filter(id=>caixas.has(id)&&!abertos.has(id));
  const semFixos=(r:Map<string,Ponto>)=>{for(const id of [...r.keys()])if(fixos.has(id))r.delete(id);return r};
  const acoes=React.useRef<Acoes>(null as unknown as Acoes);
  acoes.current={
    desfazer(){const p=pilha.current;if(!p.ponteiro)return;const c=p.lista[--p.ponteiro];setVersaoDaPilha(v=>v+1);aplicar(c.antes,c.fixosAntes)},
    refazer(){const p=pilha.current;if(p.ponteiro>=p.lista.length)return;const c=p.lista[p.ponteiro++];setVersaoDaPilha(v=>v+1);aplicar(c.depois,c.fixosDepois)},
    alinhar(b){const ids=alinhaveis();if(ids.length<2)return;const r=semFixos(alinhar(new Map(ids.map(id=>[id,caixas.get(id)!])),b));executar({antes:posAntes(r.keys()),depois:r})},
    distribuir(e){const ids=alinhaveis();if(ids.length<3)return;const r=semFixos(distribuir(new Map(ids.map(id=>[id,caixas.get(id)!])),e));executar({antes:posAntes(r.keys()),depois:r})},
    fixar(){
      const ids=escolhidos();if(!ids.length)return;
      const todos=ids.every(id=>fixos.has(id));
      executar({antes:new Map(),depois:new Map(),fixosAntes:new Map(ids.map(id=>[id,fixos.has(id)])),fixosDepois:new Map(ids.map(id=>[id,!todos]))});
    },
    // REORGANIZAR (MNT-13.4): todos voltam à arrumação automática, MENOS os fixos. O arrumador em camadas
    // não tem alfinete por nó (pesquisado), então quem cairia em cima de um fixo é empurrado para o lado,
    // na direção das camadas — e a linha que passar por ele desvia.
    reorganizar(){
      const presos=folhas.filter(n=>fixos.has(n.id)).map(n=>caixas.get(n.id)!);
      const encosta=(a:Caixa,b:Caixa)=>a.x<b.x+b.larg+VAO_Y&&b.x<a.x+a.larg+VAO_Y&&a.y<b.y+b.alt+VAO_Y&&b.y<a.y+a.alt+VAO_Y;
      const depois=new Map<string,Ponto>();
      for(const n of folhas){
        if(fixos.has(n.id))continue;
        const t=tamanho(n.id),p={...autoDe(n.id)};
        for(let k=0;k<=presos.length;k++){
          const c=presos.find(c=>encosta({...p,...t},c));
          if(!c)break;
          if(vertical)p.x=c.x+c.larg+VAO_Y;else p.y=c.y+c.alt+VAO_Y;
        }
        const antes=posFinal.get(n.id);
        if(!antes||Math.abs(antes.x-p.x)>=0.5||Math.abs(antes.y-p.y)>=0.5)depois.set(n.id,p);
      }
      executar({antes:posAntes(depois.keys()),depois});
      setPedidoDeCaber(x=>x+1);
    },
    escolherTodos(){setNosVivos(ns=>ns.map(n=>n.selectable&&!n.hidden?{...n,selected:true}:n))},
    arrumacao:()=>arrumacao(),
  };
  alternar.current=id=>{const novo=!fechados.has(id);setFechadoMao(x=>new Map(x).set(id,novo));onCollapseChange?.(id,novo)};
  const escolhaMudou=React.useRef<(ids:string[])=>void>(()=>{});
  escolhaMudou.current=ids=>{onSelectionChange?.(ids);if(ids.length===1)onSelect?.(ids[0])};
  const aoMudarEscolha=React.useCallback(({nodes:sel}:{nodes:Node[]})=>escolhaMudou.current(sel.map(n=>n.id)),[]);
  // ── DESMARCAR (MNT-35) ─────────────────────────────────────────────────────────────────────────
  // Com um nó escolhido, o clique na área vazia do desenho e o Esc dentro do mapa chamam `onSelect(null)`,
  // nos dois modos. A referência faz assim numa lista (o Esc limpa a escolha, e o "nada" vai pelo MESMO
  // aviso da escolha); o motor faz assim no clique no fundo. Arrastar para andar pelo mapa não conta: o
  // motor só chama o clique do fundo sem movimento. No modo de arrumar, a escolha do motor também se apaga.
  // O Esc que desmarcou para aqui (não fecha a janela em volta); sem nada escolhido, ele segue.
  const [aviso,setAviso]=React.useState("");
  React.useEffect(()=>{if(selectedId!=null)setAviso("")},[selectedId]);
  const desmarcar=React.useRef<()=>boolean>(()=>false);
  desmarcar.current=()=>{
    const doApp=selectedId!=null&&!!onSelect,doMotor=editavel&&escolhidos().length>0;
    if(!doApp&&!doMotor)return false;
    if(doMotor)setNosVivos(ns=>ns.map(n=>n.selected?{...n,selected:false}:n));
    if(doApp)onSelect?.(null);
    setAviso(s.graphSelectionCleared);
    return true;
  };
  const aoClicarNoFundo=React.useCallback(()=>{desmarcar.current()},[]);
  const aoTeclarNoMapa=(e:React.KeyboardEvent<HTMLDivElement>)=>{
    onKeyDown?.(e);
    if(e.defaultPrevented||e.key!=="Escape"||e.nativeEvent.isComposing)return;
    if((e.target as HTMLElement).closest("input,textarea,select,[contenteditable]:not([contenteditable='false'])"))return;
    if(desmarcar.current()){e.preventDefault();e.stopPropagation()}
  };
  const barra:Barra={podeDesfazer:pilha.current.ponteiro>0,podeRefazer:pilha.current.ponteiro<pilha.current.lista.length,
    alinhaveis:alinhaveis().length,escolhidos:escolhidos().length,todosFixos:escolhidos().length>0&&escolhidos().every(id=>fixos.has(id))};

  // ── AS ROTAS (MNT-12.1 a 12.3) ─────────────────────────────────────────────────────────────
  // Cada linha em degrau tem, nesta ordem: a rota do ARRUMADOR, se os dois nós continuam onde ele os pôs
  // e nenhum nó entrou no caminho; o DESVIO já calculado, se as pontas não mudaram e o caminho segue
  // livre; o DEGRAU SIMPLES, se ele não atravessa nó nenhum; e, se nada disso serve, ela vai para a fila
  // do desvio — até a resposta, fica o degrau do motor. Na arrumação radial a linha é RETA, de borda a
  // borda, na direção do outro centro. Durante o arraste, a linha de quem se move segue o motor ao vivo.
  const chaveMovendo=React.useMemo(()=>nosVivos.filter(n=>n.dragging).map(n=>n.id).sort().join("|"),[nosVivos]);
  const movendo=React.useMemo(()=>{
    const base=chaveMovendo?chaveMovendo.split("|"):[],out=new Set(base);
    for(const g of base)if(abertos.has(g))for(const f of descendentes(g))out.add(f);
    return out;
  },[chaveMovendo,abertos,descendentes]);
  const [desvios,setDesvios]=React.useState<ReadonlyMap<string,{chave:string;pontos:Ponto[];cruzava:boolean}>>(()=>new Map());
  const tracados=React.useMemo(()=>{
    const mapa=new Map<string,Ponto[]>();
    const pendentes:{id:string;de:string;para:string;s:Ponto;t:Ponto;ls:Position;lt:Position;chave:string}[]=[];
    const obstaculos=[...caixas].filter(([id])=>!abertos.has(id)&&!ocultos.has(id));
    const menos=(a:string,b?:string)=>obstaculos.filter(([id])=>id!==a&&id!==b).map(([,c])=>c);
    const todos=obstaculos.map(([,c])=>c);
    const alcaDe=(id:string,porta:string|undefined,tipo:"source"|"target")=>{
      const n=porId.get(id),c=caixas.get(id)!;
      const lista=alcasDoNo(abertos.has(id)||contemFilhos.has(id)?{...n!,ports:undefined}:n!,orientation,{larg:c.larg,alt:c.alt});
      return (porta&&lista.find(a=>a.id===porta&&a.type===tipo))||lista.find(a=>!a.id&&a.type===tipo)!;
    };
    desenhadas.forEach(({item:e},i)=>{
      const id=ident[i].id;
      if(ocultos.has(e.from)||ocultos.has(e.to)||movendo.has(e.from)||movendo.has(e.to))return;
      const cs=caixas.get(e.from),ct=caixas.get(e.to);
      if(!cs||!ct||!porId.has(e.from)||!porId.has(e.to))return;
      if(layout==="radial"){mapa.set(id,[bordaNaDirecao(cs,centroDe(ct)),bordaNaDirecao(ct,centroDe(cs))]);return}
      if(edgeShape!=="step")return;
      const doElk=elkVisto?.rotas.get(id);
      const noLugar=(no:string)=>{const a=elkVisto?.posicoes.get(no),c=caixas.get(no);return !!a&&!!c&&Math.abs(a.x-c.x)<0.5&&Math.abs(a.y-c.y)<0.5};
      if(doElk&&noLugar(e.from)&&noLugar(e.to)&&naBorda(doElk[0],cs)&&naBorda(doElk[doElk.length-1],ct)&&!rotaCruza(doElk,menos(e.from,e.to))){mapa.set(id,doElk);return}
      const as=alcaDe(e.from,e.fromPort,"source"),at=alcaDe(e.to,e.toPort,"target");
      const desl=ident[i].deslocamento,ddx=vertical?desl:0,ddy=vertical?0:desl;
      const ps=pontoDaAlca(cs,as),pt=pontoDaAlca(ct,at);
      const sp={x:ps.x+ddx,y:ps.y+ddy},tp={x:pt.x+ddx,y:pt.y+ddy};
      const chave=`${sp.x},${sp.y},${tp.x},${tp.y}`;
      const salvo=desvios.get(id);
      // O desvio vale enquanto as pontas não mudam e nenhum nó ENTROU no caminho. O que já nasceu cruzando —
      // a ponta largada em cima de outro nó, e não há caminho livre — vale até as pontas mudarem: sem
      // isto, a linha voltava ao degrau do motor e pedia o mesmo desvio impossível de novo.
      if(salvo&&salvo.chave===chave&&(salvo.cruzava||!rotaCruza(salvo.pontos,menos(e.from,e.to)))){mapa.set(id,salvo.pontos);return}
      const degrau=esqueleto(sp,as.position,tp,at.position);
      if(degrau&&!rotaCruza(degrau,todos)){mapa.set(id,degrau);return}
      pendentes.push({id,de:e.from,para:e.to,s:sp,t:tp,ls:as.position,lt:at.position,chave});
    });
    return {mapa,pendentes,obstaculos};
  },[desenhadas,ident,caixas,abertos,ocultos,movendo,porId,contemFilhos,orientation,layout,edgeShape,elkVisto,desvios,vertical]);
  const chavePendentes=tracados.pendentes.map(p=>`${p.id}@${p.chave}`).join("|");
  React.useEffect(()=>{
    if(!tracados.pendentes.length||movendo.size)return;
    let vivo=true;
    (async()=>{
      const se=await desviador();
      if(!se||!vivo)return;
      const nosObstaculo=tracados.obstaculos.map(([id,c])=>({id,position:{x:c.x,y:c.y},measured:{width:c.larg,height:c.alt},data:{}}));
      const novos=new Map<string,{chave:string;pontos:Ponto[];cruzava:boolean}>(),lote=tracados.pendentes;
      const caixasDe=(a:string,b:string)=>tracados.obstaculos.filter(([id])=>id!==a&&id!==b).map(([,c])=>c);
      for(let i=0;i<lote.length;i+=LOTE_DO_DESVIO){
        const parte=lote.slice(i,i+LOTE_DO_DESVIO);
        const r=se.routeSmartEdgeBatch(nosObstaculo,parte.map(p=>({id:p.id,source:p.de,target:p.para,sourceX:p.s.x,sourceY:p.s.y,targetX:p.t.x,targetY:p.t.y,
          sourcePosition:p.ls,targetPosition:p.lt,preset:"step" as const,options:{nodePadding:FOLGA_DO_DESVIO,gridRatio:MALHA_DO_DESVIO}})));
        for(const p of parte){
          const x=r[p.id];
          if(x?.kind!=="routed")continue;
          const pontos=simplificar([p.s,...x.points.map(([a,b])=>({x:a,y:b})),p.t]);
          novos.set(p.id,{chave:p.chave,pontos,cruzava:rotaCruza(pontos,caixasDe(p.de,p.para))});
        }
        if(i+LOTE_DO_DESVIO<lote.length){await new Promise(ok=>setTimeout(ok,0));if(!vivo)return}
      }
      if(vivo&&novos.size)setDesvios(d=>{const b=new Map(d);for(const [k,v] of novos)b.set(k,v);return b});
    })();
    return ()=>{vivo=false};
  // A fila muda junto com o traçado; a chave é o que diz se ela mudou DE VERDADE.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[chavePendentes,movendo.size]);
  // As PONTES (MNT-12.3): a linha de depois salta sobre as de antes, na ordem da lista do app.
  const saltos=React.useMemo(()=>pontes(ident.filter(x=>tracados.mapa.has(x.id)).map(x=>({id:x.id,pontos:tracados.mapa.get(x.id)!})),RAIO_DA_PONTE,CANTO_DO_DEGRAU),[ident,tracados]);

  // `selectable:false` na PRÓPRIA aresta, e não só no `elementsSelectable` do `<ReactFlow>`:
  // medido em 29/08/2026, a prop do fluxo não tira a classe `.selectable` da aresta, que é onde
  // o `base.css` do motor põe `cursor:pointer`. A mão de ponteiro prometia um clique que a API
  // da Aurea não atende — `onSelect` é do NÓ, e quem o atende é o <button> do corpo dele.
  // (10/10/2026) Com `onEdgeSelect` a aresta passa a ser alvo de verdade, e aí a mão é honesta.
  // (Rodada 2) E só aí ela recebe o Tab: medido na bancada da rodada 1, TODA linha recebia o Tab, com
  // o nome do motor em inglês ("Edge from internet to fw") e a instrução de apagar com Delete. Agora o
  // nome é nosso ("Ligação: Internet – Firewall") e o Enter escolhe a linha.
  const nomeDe=React.useCallback((id:string)=>porId.get(id)?.label??id,[porId]);
  const arestasDoMotor=React.useMemo<Edge[]>(()=>desenhadas.map(({item:e,grupo},i)=>{
    const id=ident[i].id,rota=tracados.mapa.get(id),sl=saltos.get(id);
    return {id,type:"aurea",source:e.from,target:e.to,sourceHandle:e.fromPort,targetHandle:e.toPort,
      // O grupo FECHADO é a linha de todos: o nome da primeira enganaria ("WAN 1" valendo pelas 10).
      label:grupo&&!grupo.aberto?undefined:e.label,animated:e.animated,selectable:!!onEdgeSelect,focusable:!!onEdgeSelect,
      ariaLabel:`${s.graphEdge}: ${nomeDe(e.from)} – ${nomeDe(e.to)}${e.label?` (${e.label})`:""}`,
      ...(onEdgeSelect?{domAttributes:{onKeyDown:(ev:React.KeyboardEvent)=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();onEdgeSelect(id)}}}}:{}),
      hidden:ocultos.has(e.from)||ocultos.has(e.to),
      data:{deslocamento:rota?0:ident[i].deslocamento,vertical,forma:edgeShape,padrao:e.pattern,peso:e.weight,tom:e.status?.tone,marca:e.mark,marcaDoEstado:e.status?.mark,contagem:e.count,
            origem:e.sourceLabel,destino:e.targetLabel,apagada:aceso?.arestas?!aceso.arestas.has(e.id??id):aceso?.nos?!(aceso.nos.has(e.from)&&aceso.nos.has(e.to)):false,
            grupo:grupo?{n:grupo.n,aberto:grupo.aberto,alternar:()=>alternarGrupo(grupo.chave),mostrar:s.graphShow,juntar:s.graphJoin,conexoes:s.graphConnections}:undefined,
            rota,saltos:sl?[...sl]:undefined,prioridade:e.priority,ordem:i} satisfies DadosDaAresta,
    };
  }),[desenhadas,ident,tracados,saltos,vertical,edgeShape,onEdgeSelect,ocultos,aceso,alternarGrupo,s,nomeDe]);

  // A LEGENDA se monta com as linhas, em DUAS PARTES (decisão do Victor, 12/10/2026, depois da pesquisa
  // nas referências de mapa dele): o TIPO da ligação (`legend`, pelo desenho, SEM cor) e o ESTADO
  // (`status`, pela cor). Nenhuma das referências de mapa junta as duas coisas numa lista: uma legenda só
  // o tipo, pelo desenho; as outras pintam o estado. Cada amostra mostra o que TODAS as linhas do grupo têm em comum
  // — a espessura da velocidade varia dentro da "Fibra" e não é dela. A marca de cada parte é a SUA: o
  // `mark` da linha na do tipo (o cadeado da VPN), o `status.mark` na do estado (o × do "Caído"). Com uma
  // linha só não dá para adivinhar de quem é a marca — por isso o app diz.
  const legenda=React.useMemo(()=>{
    const comum=<T,>(xs:T[])=>xs.every(x=>x===xs[0])?xs[0]:undefined;
    const agrupar=(nome:(e:GraphEdgeItem)=>string|undefined)=>{
      const m=new Map<string,GraphEdgeItem[]>();
      for(const e of edges){const k=nome(e);if(k)m.set(k,[...(m.get(k)??[]),e])}
      return [...m.entries()];
    };
    const estados=agrupar(e=>e.status?.label).map(([nome,es])=>({nome,tom:comum(es.map(e=>e.status?.tone)),marca:comum(es.map(e=>e.status?.mark))}));
    const tipos=agrupar(e=>e.legend).map(([nome,es])=>
      ({nome,padrao:comum(es.map(e=>e.pattern)),peso:comum(es.map(e=>e.weight)),marca:comum(es.map(e=>e.mark))}));
    return {tipos,estados};
  },[edges]);
  const idDaLegenda=React.useId();
  // MNT-31: a legenda e o minimapa cobriam os nós dos cantos de baixo. A legenda ganha o botão de
  // esconder no próprio canto — o botão fica parado e a lista sobe acima dele —, e o minimapa, o dele
  // junto dos botões de zoom (a L1 e a M2 da bancada, escolha do Victor de 21/10/2026).
  const [legendaAberta,setLegendaAberta]=React.useState(defaultLegendOpen);
  const [minimapaAberto,setMinimapaAberto]=React.useState(defaultMinimapOpen);
  const idDoMinimapa=React.useId();
  const temLegenda=!!legend&&(legenda.tipos.length>0||legenda.estados.length>0);
  const mostraMinimapa=!!minimap&&(!minimapToggle||minimapaAberto);
  const listasDaLegenda=<>
    {/* Com as duas partes, cada uma tem o título à vista, que dá nome à lista; com uma só, a legenda
        é a lista de antes, sem título. */}
    {legenda.tipos.length>0&&<div className="graph-legend-part">
      {legenda.estados.length>0&&<p className="graph-legend-title" id={`${idDaLegenda}-tipo`}>{s.graphLegendKind}</p>}
      <ul aria-labelledby={legenda.estados.length>0?`${idDaLegenda}-tipo`:undefined}>
        {legenda.tipos.map(t=><li key={t.nome}><AmostraDaLinha padrao={t.padrao} peso={t.peso} marca={t.marca}/><span>{t.nome}</span></li>)}
      </ul>
    </div>}
    {legenda.estados.length>0&&<div className="graph-legend-part">
      {legenda.tipos.length>0&&<p className="graph-legend-title" id={`${idDaLegenda}-estado`}>{s.graphLegendStatus}</p>}
      <ul aria-labelledby={legenda.tipos.length>0?`${idDaLegenda}-estado`:undefined}>
        {legenda.estados.map(e=><li key={e.nome}><AmostraDaLinha tom={e.tom} marca={e.marca}/><span>{e.nome}</span></li>)}
      </ul>
    </div>}
  </>;
  // O texto que o MOTOR põe na tela (descrição do nó para o leitor de tela, aviso de "movido", nome das
  // alças e do minimapa) sai na língua da Aurea — o padrão dele é inglês.
  const rotulosDoMotor=React.useMemo<Partial<AriaLabelConfig>>(()=>({
    "node.a11yDescription.default":s.graphNodeHelp,"node.a11yDescription.keyboardDisabled":s.graphNodeHelp,
    "node.a11yDescription.ariaLiveMessage":({x,y})=>`${s.graphMoved}: x ${x}, y ${y}`,
    "edge.a11yDescription.default":s.graphEdgeHelp,"controls.ariaLabel":s.graphLabel,"controls.zoomIn.ariaLabel":s.graphZoomIn,
    "controls.zoomOut.ariaLabel":s.graphZoomOut,"controls.fitView.ariaLabel":s.graphFit,"controls.interactive.ariaLabel":s.graphArrange,
    "minimap.ariaLabel":s.graphOverview,"handle.ariaLabel":s.graphHandle}),[s]);
  const linhas=React.useMemo(()=>desenhadas.map(({item},i)=>({item,rota:tracados.mapa.get(ident[i].id)})),[desenhadas,tracados,ident]);
  const raiz=React.useRef<HTMLDivElement>(null);
  // MNT-21 (opção "A" do Victor, 12/10/2026): O MAPA DE LEITURA É UMA PARADA DE TAB. O app mediu 87
  // paradas, as 59 linhas antes de qualquer nó (o motor desenha as linhas antes dos nós). Agora só o nó
  // atual (o último visitado; no começo, o primeiro) fica na ordem do Tab; as setas andam de nó em nó;
  // com o nó em foco, o Tab passa pelo botão de fechar dele e pelas linhas dele, e depois sai do mapa.
  // Numa linha em foco, as setas levam às pontas dela. O link de crédito do motor sai do Tab (continua à
  // vista). No modo de arrumar quem manda é o motor, e nada disto liga.
  const linhasDoNo=React.useMemo(()=>{
    const porNo=new Map<string,string[]>(),pontas=new Map<string,{de:string;para:string}>();
    desenhadas.forEach(({item},i)=>{
      const id=ident[i].id;pontas.set(id,{de:item.from,para:item.to});
      for(const n of [item.from,item.to]){const l=porNo.get(n)??[];if(!l.includes(id))l.push(id);porNo.set(n,l)}
    });
    const pai=new Map(nodes.filter(n=>n.parentId).map(n=>[n.id,n.parentId!]));
    return {porNo,pontas,pai};
  },[desenhadas,ident,nodes]);
  const linhasRef=React.useRef(linhasDoNo);linhasRef.current=linhasDoNo;
  React.useEffect(()=>{
    const el=raiz.current;
    if(!el||editavel)return;
    let atual:string|null=null,quadro=0;
    const sequencia=(id:string)=>{
      const no=el.querySelector<HTMLElement>(`.react-flow__node[data-id="${escapar(id)}"]`);
      if(!no)return [];
      const ancora=ancoraDoNo(el,id);
      const seq=ancora?[ancora,...[...no.querySelectorAll<HTMLElement>("button.graph-node-toggle, button.graph-group-toggle")].filter(b=>b!==ancora)]:[];
      // O nó dentro de um contêiner aberto leva também o "Fechar" dele: o contêiner aberto não é alvo das
      // setas (o centro dele é o meio da caixa grande), e o botão dele não pode ficar fora de alcance.
      const pai=linhasRef.current.pai.get(id);
      const fecharPai=pai?el.querySelector<HTMLElement>(`.react-flow__node[data-id="${escapar(pai)}"] button.graph-group-toggle`):null;
      if(fecharPai&&!seq.includes(fecharPai))seq.push(fecharPai);
      for(const l of linhasRef.current.porNo.get(id)??[]){
        const linha=el.querySelector<HTMLElement>(`.react-flow__edge[data-id="${escapar(l)}"]`);
        if(linha&&linha.hasAttribute("tabindex"))seq.push(linha);
        const grupo=el.querySelector<HTMLElement>(`[data-edge-group="${escapar(l)}"]`);
        if(grupo)seq.push(grupo);
      }
      return seq;
    };
    const aplicar=()=>{
      const todos=[...el.querySelectorAll<HTMLElement>(".react-flow__node button, .react-flow__edge[tabindex], .graph-edge-group, .react-flow__attribution a")];
      if(!atual||!ancoraDoNo(el,atual)){
        const ids=[...el.querySelectorAll<HTMLElement>(".react-flow__node")].map(n=>n.dataset.id!);
        atual=ids.find(id=>el.querySelector(`.react-flow__node[data-id="${escapar(id)}"] button.graph-node-body`))
          ??ids.find(id=>ancoraDoNo(el,id))??null;
      }
      const ancora=atual?ancoraDoNo(el,atual):null;
      for(const t of todos)t.tabIndex=t===ancora?0:-1;
    };
    const depois=()=>{cancelAnimationFrame(quadro);quadro=requestAnimationFrame(aplicar)};
    const aoFocar=(e:FocusEvent)=>{
      const no=(e.target as HTMLElement).closest<HTMLElement>(".react-flow__node");
      if(no?.dataset.id&&no.dataset.id!==atual){atual=no.dataset.id;aplicar()}
    };
    const aoTeclar=(e:KeyboardEvent)=>{
      const alvo=e.target as HTMLElement;
      if(!atual)return;
      const seq=sequencia(atual),i=seq.indexOf(alvo);
      if(i<0)return;
      if(e.key==="Tab"){
        if(e.shiftKey?i>0:i<seq.length-1){e.preventDefault();seq[e.shiftKey?i-1:i+1].focus({preventScroll:true});return}
        // A última da sequência: o Tab do navegador segue para depois do mapa. A âncora sai da ordem por
        // um instante — ela vem DEPOIS das linhas no documento, e o Tab voltaria a ela.
        if(!e.shiftKey){const a=seq[0];a.tabIndex=-1;setTimeout(aplicar,0)}
        return;
      }
      if(!SETAS.has(e.key))return;
      const linha=alvo.closest<HTMLElement>(".react-flow__edge")?.dataset.id??alvo.dataset.edgeGroup;
      if(linha){
        // Numa linha, as setas levam às pontas: para cima ou para a esquerda, a de onde ela sai.
        const pt=linhasRef.current.pontas.get(linha);if(!pt)return;
        e.preventDefault();
        ancoraDoNo(el,e.key==="ArrowUp"||e.key==="ArrowLeft"?pt.de:pt.para)?.focus({preventScroll:true});
        return;
      }
      // O botão do nó já anda pelas setas; o de fechar anda igual.
      if(!alvo.matches("button.graph-node-body")){e.preventDefault();teclado.current?.(atual,e.key)}
    };
    aplicar();
    const obs=new MutationObserver(depois);
    obs.observe(el,{childList:true,subtree:true});
    el.addEventListener("focusin",aoFocar);
    el.addEventListener("keydown",aoTeclar);
    return ()=>{obs.disconnect();cancelAnimationFrame(quadro);el.removeEventListener("focusin",aoFocar);el.removeEventListener("keydown",aoTeclar)};
  },[editavel]);
  // `initialWidth`/`initialHeight` no provider é o par do de cima, um nível acima: é o viewport
  // que o `fitView` usa ENQUANTO ninguém mediu. Com o prefixo `initial`, o navegador sobrescreve
  // na primeira medição — passar `width`/`height` direto no ReactFlow fixaria o tamanho e mataria
  // a fluidez. O valor é a extensão do próprio layout, então no servidor o grafo cabe exato.
  const estilo={...style,...(height?{blockSize:height}:null),"--graph-node-w":`${m.larg}px`} as React.CSSProperties;
  return <div ref={raiz} className={cx("dependency-graph",className)} style={estilo}
              data-text={textSize==="md"?undefined:textSize} data-contrast={highContrast?"high":undefined} data-editable={editavel||undefined}
              role="group" aria-label={label??s.graphLabel} {...props} onKeyDown={aoTeclarNoMapa}>
    <span className="sr-only" role="status" aria-live="polite">{aviso}</span>
    <ReactFlowProvider initialNodes={nosDoMotor} initialEdges={arestasDoMotor} fitView initialFitViewOptions={{minZoom:ESCALA_DO_ALVO}}
                       initialWidth={automatico.extensao.larg} initialHeight={automatico.extensao.alt}>
    {/* `elementsSelectable` fica FALSO no mapa de leitura: ele acende a seleção do MOTOR nas arestas
        também, e com ela o `cursor:pointer` que o `base.css` deles põe — uma promessa de clique que a
        API da Aurea não atende, porque `onSelect` é do NÓ e quem o atende é o <button> do corpo do nó.
        Medido em 29/08/2026 pelo gate `alvo-clicavel`, em `dependencygraph.html`. No modo de ARRUMAR
        (rodada 2) escolher é o trabalho, e ele liga. O `Delete` do motor fica DESLIGADO nos dois: quem
        apaga nó é o app, que é o dono dos dados. */}
    <ReactFlow nodes={nosVivos} onNodesChange={aoMudarNos} edges={arestasDoMotor} nodeTypes={TIPOS} edgeTypes={TIPOS_DE_ARESTA}
               fitView fitViewOptions={{minZoom:ESCALA_DO_ALVO}} proOptions={{hideAttribution:false}} minZoom={ESCALA_MINIMA}
               nodesDraggable={editavel||!!onNodeMove} nodesConnectable={!!connectable}
               elementsSelectable={editavel} nodesFocusable={editavel} edgesFocusable={!!onEdgeSelect} disableKeyboardA11y={!editavel}
               selectionOnDrag={editavel} panOnDrag={editavel?BOTOES_DE_ARRASTAR:true} selectionMode={SelectionMode.Partial}
               multiSelectionKeyCode={TECLAS_DE_SOMAR} deleteKeyCode={null}
               snapToGrid={editavel&&grid} snapGrid={[GRADE,GRADE]}
               onlyRenderVisibleElements={!!visibleOnly} ariaLabelConfig={rotulosDoMotor}
               onSelectionChange={editavel?aoMudarEscolha:undefined} onPaneClick={aoClicarNoFundo}
               onNodeMouseEnter={onNodeHover?(_,no)=>onNodeHover(no.id):undefined}
               onNodeMouseLeave={onNodeHover?()=>onNodeHover(null):undefined}
               onNodeContextMenu={onNodeContextMenu?(ev,no)=>{ev.preventDefault();onNodeContextMenu(no.id,{x:ev.clientX,y:ev.clientY})}:undefined}
               onEdgeClick={onEdgeSelect?(_,a)=>onEdgeSelect(a.id):undefined}
               onConnect={onConnect?c=>{if(c.source&&c.target)onConnect({from:c.source,to:c.target,fromPort:c.sourceHandle??undefined,toPort:c.targetHandle??undefined})}:undefined}>
      {/* O `<Background/>` fica: a regra dele (`--xy-background-pattern-color`) mora no
          `init.css`, que o `base.css` importa, então ele obedece ao nosso token. No modo de arrumar
          com grade, os pontos ficam no passo da grade: o que se vê é onde o nó encaixa.
          O `<Controls/>` do motor NÃO fica, e é decisão de pele: os botões dele só ganham cor no
          `style.css`, que é a identidade deles e não entra. Os botões de zoom (`controls`) são
          `IconButton` da Aurea, num `Panel` do motor (que só posiciona). */}
      <Background gap={editavel&&grid?GRADE:undefined}/>
      {guias.length>0&&<ViewportPortal>
        {guias.map(g=><div key={`${g.eixo}${g.em}`} className={g.eixo==="x"?"graph-guide graph-guide-x":"graph-guide graph-guide-y"} aria-hidden="true"
          style={g.eixo==="x"?{transform:`translate(${g.em}px, ${g.de}px)`,blockSize:g.ate-g.de}:{transform:`translate(${g.de}px, ${g.em}px)`,inlineSize:g.ate-g.de}}/>)}
      </ViewportPortal>}
      <Comandos raiz={raiz} teclado={teclado} focusId={focusId} pedidoDeCaber={pedidoDeCaber} controls={!!controls}
                minimapa={minimap&&minimapToggle?{aberto:minimapaAberto,alternar:()=>setMinimapaAberto(a=>!a),id:idDoMinimapa}:undefined}
                apiRef={apiRef} linhas={linhas} forma={edgeShape} titulo={label??s.graphLabel} desenho={tracados}
                editavel={editavel} barra={barra} acoes={acoes}/>
      {/* O MINIMAPA. Com o botão junto do zoom (MNT-31), ele fica onde sempre ficou e só aparece e some.
          O motor não repassa o `id` ao minimapa: quem tem o nome que o botão aponta é a caixa em volta,
          que não posiciona nada — o painel do motor se posiciona pelo mapa. */}
      {mostraMinimapa&&(minimapToggle?<div id={idDoMinimapa}><MiniMap pannable zoomable ariaLabel={s.graphOverview} className="graph-minimap"/></div>
        :<MiniMap pannable zoomable ariaLabel={s.graphOverview} className="graph-minimap"/>)}
      {/* A LEGENDA por cima do desenho, no canto de baixo à esquerda. A que fecha (MNT-31) é uma doca:
          o botão "Legenda" fica parado no canto, e a lista sobe acima dele. */}
      {temLegenda&&(legendCollapsible
        ?<Panel position="bottom-left" className="graph-dock">
          {legendaAberta&&<div className="graph-legend" id={`${idDaLegenda}-lista`} role="group" aria-label={s.graphLegend}>{listasDaLegenda}</div>}
          <div className="graph-controls">
            <Button variant="ghost" leadingIcon="list-bullets" trailingIcon={legendaAberta?"caret-down":"caret-up"} aria-expanded={legendaAberta}
                    aria-controls={legendaAberta?`${idDaLegenda}-lista`:undefined} onClick={()=>setLegendaAberta(a=>!a)}>{s.graphLegend}</Button>
          </div>
        </Panel>
        :<Panel position="bottom-left">
          <div className="graph-legend" role="group" aria-label={s.graphLegend}>{listasDaLegenda}</div>
        </Panel>)}
    </ReactFlow>
    </ReactFlowProvider>
  </div>;
}

/** O primeiro alvo de Tab de um nó no mapa de leitura: o botão dele; sem ele, o de fechar. */
function ancoraDoNo(raiz:HTMLElement|null,id:string){
  const no=raiz?.querySelector<HTMLElement>(`.react-flow__node[data-id="${escapar(id)}"]`);
  return no?.querySelector<HTMLElement>("button.graph-node-body")??no?.querySelector<HTMLElement>("button.graph-node-toggle, button.graph-group-toggle")??null;
}
// `CSS.escape` existe no navegador; fora dele (o teste em jsdom), as aspas bastam.
const escapar=(id:string)=>typeof CSS!=="undefined"&&typeof CSS.escape==="function"?CSS.escape(id):id.replace(/[\x22\\]/g,"\\$&");
/**
 * OS RÓTULOS QUE SE ENCOSTAM (MNT-12.5): mede cada rótulo na tela e esconde, pela prioridade, o que
 * cobre outro rótulo ou um nó. Medir na tela vale para qualquer escala — o rótulo e o nó crescem
 * juntos com o zoom. O atributo é posto à mão, fora do React, e tirado antes de cada nova conta.
 */
function esconderRotulos(el:HTMLElement|null){
  if(!el)return;
  const caixa=(e:Element):Caixa=>{const b=e.getBoundingClientRect();return {x:b.left,y:b.top,larg:b.width,alt:b.height}};
  const rotulos=[...el.querySelectorAll<Element>("[data-edge-label]")];
  for(const r of rotulos)r.removeAttribute("data-crowded");
  const medidos=rotulos.map(r=>({id:r.getAttribute("data-edge-label")!,caixa:caixa(r),prioridade:Number(r.getAttribute("data-priority"))||0,
    ordem:Number(r.getAttribute("data-order"))||0,el:r})).filter(r=>r.caixa.larg>0).sort((a,b)=>a.ordem-b.ordem);
  const somem=rotulosQueSomem(medidos,[...el.querySelectorAll(".graph-node")].map(caixa));
  for(const r of medidos)if(somem.has(r.id))r.el.setAttribute("data-crowded","");
}

/**
 * O lado de DENTRO do provedor: o que precisa do motor — caber na tela depois da arrumação, o "ir
 * até", as setas de nó em nó, os botões de zoom, a barra do modo de arrumar, os rótulos que somem e
 * o `apiRef`.
 */
function Comandos({raiz,teclado,focusId,pedidoDeCaber,controls,minimapa,apiRef,linhas,forma,titulo,desenho,editavel,barra,acoes}:{
  raiz:React.RefObject<HTMLDivElement|null>;teclado:React.RefObject<((id:string,tecla:string)=>void)|undefined>;
  focusId?:string|null;pedidoDeCaber:number;controls:boolean;
  /** O botão do minimapa junto dos de zoom (`minimapToggle`, MNT-31). */
  minimapa?:{aberto:boolean;alternar:()=>void;id:string};
  apiRef?:React.Ref<DependencyGraphApi>;linhas:{item:GraphEdgeItem;rota?:Ponto[]}[];forma:GraphEdgeShape;titulo:string;
  desenho:unknown;editavel:boolean;barra:Barra;acoes:React.RefObject<Acoes>}){
  const rf=useReactFlow();
  const s=useAureaStrings();
  // Quem pediu menos movimento não vê a tela deslizar: o "ir até" e o caber na tela pulam direto.
  const duracao=()=>typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches?0:300;
  // O centro de um nó NO MAPA: o filho de um contêiner tem posição RELATIVA ao pai, e o motor guarda a absoluta.
  const centro=React.useCallback((id:string)=>{
    const n=rf.getInternalNode(id);
    if(!n)return null;
    const w=n.measured?.width??n.width??n.initialWidth??LARGURA,h=n.measured?.height??n.height??n.initialHeight??ALTURA;
    return {x:n.internals.positionAbsolute.x+w/2,y:n.internals.positionAbsolute.y+h/2};
  },[rf]);
  const centralizar=React.useCallback((id:string)=>{
    const c=centro(id);
    if(c)rf.setCenter(c.x,c.y,{zoom:Math.max(rf.getZoom(),1),duration:duracao()});
  },[rf,centro]);
  // MNT-24 (12/10/2026): A BARRA DO MODO DE ARRUMAR COBRIA O TOPO DO MAPA — o nó de cima ficava atrás
  // dela até a pessoa rolar (medido pelo app). Os botões de zoom, no outro canto de cima, fazem o mesmo.
  // O "caber na tela" passa a reservar em cima a altura do mais alto dos dois, com a margem que o motor
  // dá a eles (`offsetTop`) dos dois lados; os outros lados ficam com a margem do motor (0,1, o padrão
  // dele). A reserva é MEDIDA: a barra quebra em mais linhas na tela estreita.
  const barraRef=React.useRef<HTMLDivElement>(null);
  const zoomRef=React.useRef<HTMLDivElement>(null);
  const [reserva,setReserva]=React.useState(0);
  React.useLayoutEffect(()=>{
    const medir=()=>{
      const alturas=[barraRef.current,zoomRef.current].filter((e):e is HTMLDivElement=>!!e).map(e=>e.offsetTop*2+e.offsetHeight);
      setReserva(alturas.length?Math.max(...alturas):0);
    };
    medir();
    if(typeof ResizeObserver==="undefined")return;
    const ro=new ResizeObserver(medir);
    for(const e of [barraRef.current,zoomRef.current])if(e)ro.observe(e);
    return ()=>ro.disconnect();
  },[editavel,controls]);
  const margem=React.useMemo(()=>reserva?{top:`${reserva}px` as const,right:MARGEM_DO_MOTOR,bottom:MARGEM_DO_MOTOR,left:MARGEM_DO_MOTOR}:MARGEM_DO_MOTOR,[reserva]);
  const caber=React.useCallback((duration=duracao())=>void rf.fitView({padding:margem,duration,minZoom:ESCALA_DO_ALVO}),[rf,margem]);
  // O primeiro "caber" é o do motor, antes de a reserva existir: quando os nós estão medidos e a reserva
  // chega, ele cabe de novo, uma vez. Depois disso, a barra que aparece ou some (ligar o modo de arrumar)
  // DESCE o mapa o tanto dela, sem mexer no zoom que a pessoa escolheu.
  const medidos=useNodesInitialized();
  const reservaAnterior=React.useRef<number|null>(null);
  React.useEffect(()=>{
    if(!medidos)return;
    const antes=reservaAnterior.current;
    reservaAnterior.current=reserva;
    if(antes===null){if(reserva)requestAnimationFrame(()=>caber(0));return;}
    if(reserva!==antes){const v=rf.getViewport();void rf.setViewport({...v,y:v.y+reserva-antes});}
  },[medidos,reserva,caber,rf]);
  // A arrumação chegou (ou a pessoa pediu "Reorganizar"): o mapa cabe de novo na tela.
  React.useEffect(()=>{if(pedidoDeCaber)requestAnimationFrame(()=>caber())},[pedidoDeCaber,caber]);
  React.useEffect(()=>{if(focusId)centralizar(focusId)},[focusId,centralizar]);
  // AS SETAS (MNT-19.4): o nó mais perto na direção da seta, dentro de um cone de 45°. O foco vai
  // para o botão dele; se ele estiver fora da tela, a tela vai até ele. (Rodada 2) Com `visibleOnly`
  // o nó de fora da tela nem existe ainda: a tela vai até ele primeiro, e o foco vem no quadro seguinte.
  React.useEffect(()=>{teclado.current=(id,tecla)=>{
    const a=centro(id);if(!a)return;
    let melhor:{id:string;d:number}|null=null;
    const nos=rf.getNodes();
    for(const n of nos){
      if(n.id===id||n.hidden)continue;
      // O contêiner FECHADO é alvo das setas — fechado, ele é uma caixa só, e o botão dele abre. O aberto
      // não: o centro dele é o meio da caixa grande, e a seta pularia os nós de dentro.
      if(n.type==="aureaGrupo"?nos.some(f=>f.parentId===n.id&&!f.hidden):n.type!=="aurea")continue;
      const b=centro(n.id);if(!b)continue;
      const dx=b.x-a.x,dy=b.y-a.y;
      const naDirecao=tecla==="ArrowRight"?dx>0&&Math.abs(dy)<=dx:tecla==="ArrowLeft"?dx<0&&Math.abs(dy)<=-dx
        :tecla==="ArrowDown"?dy>0&&Math.abs(dx)<=dy:dy<0&&Math.abs(dx)<=-dy;
      if(!naDirecao)continue;
      const d=dx*dx+dy*dy;
      if(!melhor||d<melhor.d)melhor={id:n.id,d};
    }
    if(!melhor)return;
    const alvo=()=>ancoraDoNo(raiz.current,melhor!.id);
    const botao=alvo();
    if(!botao){centralizar(melhor.id);requestAnimationFrame(()=>alvo()?.focus({preventScroll:true}));return}
    botao.focus({preventScroll:true});
    const caixa=raiz.current?.getBoundingClientRect(),noCaixa=botao.getBoundingClientRect();
    if(caixa&&(noCaixa.left<caixa.left||noCaixa.right>caixa.right||noCaixa.top<caixa.top||noCaixa.bottom>caixa.bottom))centralizar(melhor.id);
  }},[rf,raiz,teclado,centralizar,centro]);
  // MNT-12.5 e 19.1: longe, o texto das linhas some (o atributo é da raiz, e a regra mora no core).
  const longe=useStore(st=>st.transform[2]<ESCALA_DOS_ROTULOS);
  React.useEffect(()=>{const el=raiz.current;if(!el)return;if(longe)el.setAttribute("data-far","");else el.removeAttribute("data-far")},[longe,raiz]);
  // E o rótulo que encosta noutro some — depois de cada desenho novo e de cada parada da câmera
  // (com `visibleOnly`, o rótulo que entra na tela só existe depois de ela andar).
  const [vista,setVista]=React.useState(0);
  useOnViewportChange({onEnd:()=>setVista(v=>v+1)});
  React.useEffect(()=>{const q=requestAnimationFrame(()=>esconderRotulos(raiz.current));return ()=>cancelAnimationFrame(q)},[desenho,vista,raiz]);
  // OS ATALHOS do modo de arrumar, como no draw.io: Ctrl+Z desfaz; Ctrl+Shift+Z ou Ctrl+Y refaz; Ctrl+A
  // escolhe todos. (Cmd no Mac.) Só com o foco dentro do mapa.
  React.useEffect(()=>{
    const el=raiz.current;
    if(!editavel||!el)return;
    const atalho=(ev:KeyboardEvent)=>{
      if(!(ev.ctrlKey||ev.metaKey)||ev.altKey)return;
      const t=ev.target as HTMLElement|null;
      if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
      const k=ev.key.toLowerCase();
      if(k==="z"&&!ev.shiftKey){ev.preventDefault();acoes.current.desfazer()}
      else if((k==="z"&&ev.shiftKey)||k==="y"){ev.preventDefault();acoes.current.refazer()}
      else if(k==="a"){ev.preventDefault();acoes.current.escolherTodos()}
    };
    el.addEventListener("keydown",atalho);
    return ()=>el.removeEventListener("keydown",atalho);
  },[editavel,raiz,acoes]);
  React.useImperativeHandle(apiRef,()=>({
    fitView:()=>caber(),
    zoomIn:()=>{void rf.zoomIn({duration:duracao()})},
    zoomOut:()=>{void rf.zoomOut({duration:duracao()})},
    focus:centralizar,
    toDrawio:()=>paraDrawio(rf.getNodes(),linhas,forma,titulo),
    toPng:()=>foto(raiz.current,"png"),
    toSvg:()=>foto(raiz.current,"svg"),
    undo:()=>acoes.current.desfazer(),redo:()=>acoes.current.refazer(),
    align:b=>acoes.current.alinhar(b),distribute:e=>acoes.current.distribuir(e),
    relayout:()=>acoes.current.reorganizar(),getLayout:()=>acoes.current.arrumacao(),
  }),[rf,centralizar,linhas,forma,titulo,raiz,acoes,caber]);
  const a=acoes.current;
  return <>
    {/* A BARRA DO MODO DE ARRUMAR (MNT-13): desfazer e refazer; alinhar (dois ou mais escolhidos);
        distribuir (três ou mais); fixar; reorganizar. É a `Toolbar` da Aurea — as setas andam entre os
        botões e o Tab entra e sai dela —, num `Panel` do motor, que só posiciona. */}
    {editavel&&<Panel ref={barraRef} position="top-left" className="graph-toolbar">
      <Toolbar label={s.graphArrange}>
        <ToolbarButton className="btn-icon" aria-label={s.graphUndo} disabled={!barra.podeDesfazer} onClick={()=>a.desfazer()}><Icon name="arrow-u-up-left"/></ToolbarButton>
        <ToolbarButton className="btn-icon" aria-label={s.graphRedo} disabled={!barra.podeRefazer} onClick={()=>a.refazer()}><Icon name="arrow-u-up-right"/></ToolbarButton>
        <ToolbarSeparator/>
        <ToolbarButton className="btn-icon" aria-label={s.graphAlignLeft} disabled={barra.alinhaveis<2} onClick={()=>a.alinhar("left")}><Icon name="align-left"/></ToolbarButton>
        <ToolbarButton className="btn-icon" aria-label={s.graphAlignCenter} disabled={barra.alinhaveis<2} onClick={()=>a.alinhar("center")}><Icon name="align-center-horizontal"/></ToolbarButton>
        <ToolbarButton className="btn-icon" aria-label={s.graphAlignRight} disabled={barra.alinhaveis<2} onClick={()=>a.alinhar("right")}><Icon name="align-right"/></ToolbarButton>
        <ToolbarButton className="btn-icon" aria-label={s.graphAlignTop} disabled={barra.alinhaveis<2} onClick={()=>a.alinhar("top")}><Icon name="align-top"/></ToolbarButton>
        <ToolbarButton className="btn-icon" aria-label={s.graphAlignMiddle} disabled={barra.alinhaveis<2} onClick={()=>a.alinhar("middle")}><Icon name="align-center-vertical"/></ToolbarButton>
        <ToolbarButton className="btn-icon" aria-label={s.graphAlignBottom} disabled={barra.alinhaveis<2} onClick={()=>a.alinhar("bottom")}><Icon name="align-bottom"/></ToolbarButton>
        <ToolbarSeparator/>
        <ToolbarButton className="btn-icon" aria-label={s.graphDistributeH} disabled={barra.alinhaveis<3} onClick={()=>a.distribuir("horizontal")}><Icon name="arrows-out-line-horizontal"/></ToolbarButton>
        <ToolbarButton className="btn-icon" aria-label={s.graphDistributeV} disabled={barra.alinhaveis<3} onClick={()=>a.distribuir("vertical")}><Icon name="arrows-out-line-vertical"/></ToolbarButton>
        <ToolbarSeparator/>
        <ToolbarButton className="btn-icon" aria-label={s.graphPin} disabled={!barra.escolhidos} onClick={()=>a.fixar()} aria-pressed={barra.todosFixos}><Icon name="push-pin"/></ToolbarButton>
        <ToolbarButton className="btn-icon" aria-label={s.graphRelayout} disabled={false} onClick={()=>a.reorganizar()}><Icon name="tree-structure"/></ToolbarButton>
      </Toolbar>
    </Panel>}
    {(controls||minimapa)&&<Panel ref={zoomRef} position="top-right" className="graph-controls">
      {controls&&<>
        <IconButton icon="magnifying-glass-plus" label={s.graphZoomIn} onClick={()=>void rf.zoomIn({duration:duracao()})}/>
        <IconButton icon="magnifying-glass-minus" label={s.graphZoomOut} onClick={()=>void rf.zoomOut({duration:duracao()})}/>
        <IconButton icon="corners-out" label={s.graphFit} onClick={()=>caber()}/>
      </>}
      {minimapa&&<IconButton icon="map-trifold" label={s.graphOverview} aria-expanded={minimapa.aberto}
                             aria-controls={minimapa.aberto?minimapa.id:undefined} onClick={minimapa.alternar}/>}
    </Panel>}
  </>;
}


/**
 * A FOTO do mapa (MNT-19.2), pelo `modern-screenshot` (peer OPCIONAL, MIT), carregado só aqui. Sai
 * o desenho, sem os botões, o minimapa e a legenda flutuante — que são da tela, não do mapa —, no
 * fundo do próprio cartão.
 */
async function foto(el:HTMLElement|null,tipo:"png"|"svg"):Promise<string>{
  if(!el)throw new Error("DependencyGraph: o mapa ainda não está na tela.");
  let ms:typeof import("modern-screenshot");
  try{ms=await import("modern-screenshot")}
  catch{throw new Error("DependencyGraph: toPng/toSvg precisam do pacote `modern-screenshot` (peer opcional).")}
  const opcoes={backgroundColor:getComputedStyle(el).backgroundColor,scale:tipo==="png"?2:1,
    filter:(n:globalThis.Node)=>!(n instanceof HTMLElement&&n.classList.contains("react-flow__panel"))};
  return tipo==="png"?ms.domToPng(el,opcoes):ms.domToSvg(el,opcoes);
}
