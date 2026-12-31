"use client";
// Lote 3 do BUILDING.md (01/08/2026). SUBPATH PRÓPRIO, como ./data-grid e ./qrcode: o único
// componente que precisa do `recharts`, que é peer OPCIONAL. Se morasse em data-display.tsx,
// quem importa Table baixaria um motor de gráfico inteiro — que é o achado A5 visto de perto.
//
// NÃO ESCREVEMOS MOTOR DE GRÁFICO. Duas das quatro referências
// envelopam o MESMO motor, o Recharts, e nenhuma das quatro desenha eixo à mão. O que é nosso
// aqui é só a pele: a caixa, o tooltip e a legenda. Escala, eixo, curva e interação são dele.
//
// O QUE FICOU DE FORA, e por quê (BUILDING.md passo 5 — escopo menor que o da referência):
//   • o `ChartConfig` de uma delas (mapa dataKey → {label, color, theme}). MEDIDO em 01/08/2026: o
//     payload que o Recharts entrega ao `content` já traz `name` (do prop `name` da série) e
//     `color` resolvido. O objeto de configuração é indireção para reconstruir o que já chega.
//     E o eixo `theme:{light,dark}` não existe aqui: `var(--chart-2)` já troca com o data-theme.
//   • o par `ChartTooltip`/`ChartTooltipContent`. No Recharts 2 o filho tinha de ser o
//     componente DELES, o que forçava essa referência a reexportar o primitivo e pôr a pele no
//     `content`. MEDIDO no 3.10.1: um componente NOSSO como filho é reconhecido. Então é uma
//     peça só, não duas.
//   • prop de altura. Dimensão não é número (check 23): a caixa mede pelo CSS (`.chart`), e
//     quem quer outra altura escreve uma classe. Sem prop, sem pixel cru no consumidor.
import React, {type ReactElement} from "react";
import {ResponsiveContainer, Tooltip, Legend, Bar, Line, Area, Pie, Radar, RadialBar, Scatter, Funnel, Treemap, ReferenceLine, Sankey, XAxis, type LegendProps} from "recharts";
import {cx, useAureaStrings} from "./internal.js";
import {MOLAS} from "./molas.js";
import {curvaDaMola} from "./vida-dados-client.js";
import {NumeroQueRola} from "./vida-client.js";
import {LinhaQueAnda, FitaQueCresce, NoQueCresce, ParticulasDoFluxo} from "./vida-graficos-client.js";

// OS TEMPOS DA AUREA NAS MARCAS (o lote 138b, o 1.0-G, a onda 3). O motor anima sozinho a barra que cresce, a linha que se
// desenha e a fatia que abre — com o tempo e a curva DELE (1,5 s na linha, 0,4 s na barra, a curva "ease"). Aqui cada
// marca que o app não acertou recebe a mola suave da Aurea: o mesmo tempo (`MOLAS.smooth.duration`) e a mesma curva (a
// `linear()` do token, lida como função — o motor não lê a folha). Com menos movimento, o próprio motor não anima (a
// escolha `"auto"` dele pergunta ao sistema). O que o app passou (`animationDuration`, `animationEasing`) vence.
const MARCAS:ReadonlySet<unknown>=new Set([Bar,Line,Area,Pie,Radar,RadialBar,Scatter,Funnel,Treemap]);
const CURVA=curvaDaMola("smooth");
type TempoDaMarca={animationDuration?:number;animationEasing?:unknown;children?:React.ReactNode};
function comOsTempos(no:React.ReactNode,deitado=false,topo=topoDasPilhas(no)):React.ReactNode{
  return React.Children.map(no,(f)=>{
    if(!React.isValidElement<TempoDaMarca>(f))return f;
    if(f.type===React.Fragment)return React.cloneElement(f,undefined,comOsTempos(f.props.children,deitado,topo));
    // A LINHA DA MÉDIA QUE ANDA (o lote 151): a linha de referência que o app não desenhou à mão anda com a mola suave
    // quando os dados a mudam de lugar (o motor a redesenha no lugar novo, de uma vez).
    if(f.type===ReferenceLine&&(f.props as {shape?:unknown}).shape==null)return React.cloneElement(f as React.ReactElement<{shape?:unknown}>,{shape:linhaQueAnda});
    // AS DUAS PONTAS DO EIXO APARECEM (item 26 da leva 7): sem o eixo de valores, o primeiro nome saía meio para fora e o
    // motor o escondia ("Jan" sumia). Com `preserveStartEnd`, ele puxa o primeiro e o último para dentro. O do app vence.
    if(f.type===XAxis&&(f.props as {interval?:unknown}).interval==null)return React.cloneElement(f as React.ReactElement<{interval?:string}>,{interval:"preserveStartEnd"});
    const extra={...temposQueFaltam(f),...pontaQueFalta(f,deitado,topo)};
    return Object.keys(extra).length?React.cloneElement(f,extra):f;
  });
}
// A PONTA DA BARRA É ARREDONDADA, como no celular (o item 32): a ponta do dado, e a base reta. Os mesmos 4 do celular.
// Numa pilha, só a barra de cima (a última da pilha); a do app (`radius`) vence.
const PONTA=4;
type DaBarra={radius?:unknown;stackId?:string|number};
function topoDasPilhas(no:React.ReactNode,mapa:Map<string|number,unknown>=new Map()):Map<string|number,unknown>{
  React.Children.forEach(no,(f)=>{
    if(!React.isValidElement<DaBarra&{children?:React.ReactNode}>(f))return;
    if(f.type===React.Fragment)topoDasPilhas(f.props.children,mapa);
    else if(f.type===Bar&&f.props.stackId!=null)mapa.set(f.props.stackId,f.props);
  });
  return mapa;
}
function pontaQueFalta(f:React.ReactElement<TempoDaMarca>,deitado:boolean,topo:Map<string|number,unknown>):{radius?:readonly number[]}{
  if(f.type!==Bar)return {};
  const p=f.props as DaBarra;
  if(p.radius!=null||(p.stackId!=null&&topo.get(p.stackId)!==p))return {};
  return {radius:deitado?[0,PONTA,PONTA,0]:[PONTA,PONTA,0,0]};
}
// O que falta a uma marca: o tempo e a curva que o app não passou (nada, se não é marca ou se ele passou os dois).
function temposQueFaltam(f:React.ReactElement<TempoDaMarca>):TempoDaMarca|null{
  if(!MARCAS.has(f.type))return null;
  const extra:TempoDaMarca={};
  if(f.props.animationDuration==null)extra.animationDuration=MOLAS.smooth.duration;
  if(f.props.animationEasing==null)extra.animationEasing=CURVA;
  return Object.keys(extra).length?extra:null;
}

type Serie = {name?: string | number; value?: unknown; color?: string; dataKey?: string | number};
const linhaQueAnda=(p:React.SVGProps<SVGLineElement>)=><LinhaQueAnda {...p}/>;
// O FLUXO (o `Sankey`) com a pele e o tempo da Aurea (o lote 151): o motor não o anima e o desenha com cores dele. Quando o
// app não passou o desenho das fitas (`link`) e dos nós (`node`), entram os nossos: na cor da rampa, crescendo do centro
// ao aparecer e mudando de forma com a mola suave quando os dados mudam.
const fitaQueCresce=(p:React.ComponentProps<typeof FitaQueCresce>)=><FitaQueCresce {...p}/>;
const noQueCresce=(p:React.ComponentProps<typeof NoQueCresce>)=><NoQueCresce {...p}/>;

// Chart: a caixa. Dá ao Recharts o pai com altura definida que o ResponsiveContainer exige, e
// dá ao leitor de tela um nome para o conjunto — o <svg> interno é role="application" (é assim
// que o motor liga a navegação por seta entre os pontos) e um `application` sem nome à volta
// não diz o que ele está lendo. `group` e não `region`: gráfico não é marco de página, e três
// deles numa tela virariam três landmarks disputando o mesmo nome.
export interface ChartProps {children: ReactElement; label?: string; className?: string;
  /** As partículas que correm nas fitas do fluxo (o `Sankey`), sempre na mesma velocidade (o lote 151). Param quando o
   *  gráfico sai da tela, e não existem com menos movimento nem no alto contraste. Só valem para o `Sankey`. */
  particles?: boolean}
export function Chart({children, label, className, particles}: ChartProps) {
  const s = useAureaStrings();
  const nome = label ?? s.chartLabel;
  // O nome vai para os DOIS: o grupo (que também abriga legenda e tooltip, que ficam FORA do
  // <svg>) e o desenho. Medido em 01/08/2026: o motor emite `<title></title>` vazio, e o <svg>
  // é role="application" com tabindex=0 — quem chega nele pelo Tab ouviria "application" e mais
  // nada. `title` é prop do gráfico do motor, não da caixa, então o repasse é aqui. Se o
  // consumidor já passou o seu, o dele vence.
  // e, dentro dele, as marcas com os tempos da Aurea (o `Treemap` é marca e gráfico ao mesmo tempo)
  const fluxo = React.isValidElement<{link?: unknown; node?: unknown}>(children) && children.type === Sankey;
  const doFluxo = fluxo ? {
    ...((children.props as {link?: unknown}).link == null ? {link: fitaQueCresce} : {}),
    ...((children.props as {node?: unknown}).node == null ? {node: noQueCresce} : {}),
  } : {};
  const desenho = React.isValidElement<{title?: string; children?: React.ReactNode} & TempoDaMarca>(children)
    ? React.cloneElement(children, {...(children.props.title == null ? {title: nome} : {}), ...temposQueFaltam(children), ...doFluxo}, comOsTempos(children.props.children, (children.props as {layout?: string}).layout === "vertical"))
    : children;
  return <div className={cx("chart", className)} role="group" aria-label={nome} data-particles={fluxo && particles ? "" : undefined}>
    <ResponsiveContainer width="100%" height="100%">{desenho}</ResponsiveContainer>
    {fluxo && particles ? <ParticulasDoFluxo/> : null}
  </div>;
}

// ChartTooltip: reusa `.tooltip`, a mesma superfície do Tooltip da Aurea — o valor sob o cursor
// é um rótulo, não um card. O quadradinho de cor vem do `color` do payload (é DADO: a cor da
// série), então é o único `style` inline do arquivo.
// ponytail: sem formatador de valor. `tickFormatter` do eixo já é do motor, e nenhum consumidor
// pediu o do tooltip — entra quando pedir.
// O ARRASTAR (o lote 151): o balão anda até o ponto novo com a mola firme da Aurea (o motor o move com a curva dele, em
// 400 ms), o cursor também (`.chart-cursor`, no CSS) e o número rola. Com menos movimento, o motor não move o balão.
const CURVA_FIRME = MOLAS.firm.easing as unknown as React.ComponentProps<typeof Tooltip>["animationEasing"];
export function ChartTooltip(props: React.ComponentProps<typeof Tooltip>) {
  return <Tooltip
    cursor={{className: "chart-cursor"}}
    animationDuration={MOLAS.firm.duration}
    animationEasing={CURVA_FIRME}
    {...props}
    content={({active, payload, label}) => {
      if (!active || !payload?.length) return null;
      return <div className="tooltip chart-tooltip">
        {label != null && label !== "" && <strong>{String(label)}</strong>}
        {(payload as readonly Serie[]).map((p, i) => <span key={p.dataKey ?? i} className="chart-key">
          <i style={{background: p.color}}/>{p.name}<b><NumeroQueRola>{String(p.value)}</NumeroQueRola></b>
        </span>)}
      </div>;
    }}/>;
}

// ChartLegend: lista de séries. `value` do payload é o nome legível da série (o prop `name`),
// não o valor do dado — é o nome do campo no Recharts e não dá para renomear.
export function ChartLegend(props: LegendProps) {
  // `itemSorter={null}`: a legenda sai na ORDEM DAS SÉRIES (o motor a punha em ordem alfabética, ao contrário das barras).
  return <Legend
    verticalAlign="bottom"
    itemSorter={null}
    {...props}
    content={({payload}) => <ul className="chart-legend">
      {(payload ?? []).map((p, i) => <li key={p.value ?? i} className="chart-key">
        <i style={{background: p.color}}/>{p.value}
      </li>)}
    </ul>}/>;
}
