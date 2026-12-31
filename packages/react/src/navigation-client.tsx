"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, {useRef, type HTMLAttributes, type RefAttributes, type ReactNode, type ReactElement} from "react";
import {Tabs as BaseTabs} from "@base-ui/react/tabs";
import {useDirection} from "@base-ui/react/direction-provider";
import {Autocomplete as BaseAutocomplete} from "@base-ui/react/autocomplete";
import {Dialog as BaseDialog} from "@base-ui/react/dialog";
import {Popover as BasePopover} from "@base-ui/react/popover";
import {useResponsiveValue} from "./responsivo-runtime.js";
import {juntarToque, type Responsive} from "./pure.js";
import {cx, fundirRender, useAureaStrings, usePortalContainer, useDeslize} from "./internal.js";
import {Kbd, ProgressCircle} from "./markup.js";
import {Icon, type IconName, type AureaIcon} from "./system.js";
import {Button, IconButton, type IconButtonProps} from "./actions.js";
import {Badge, Spinner} from "./feedback.js";
import {SearchField} from "./inputs.js";
import {useAlturaComMola, entrarDeLado, entrarDoBorrao, molaDoToken, tempoDaFolha, podeAnimar, useDestaqueQueDesliza, useLinhasQueDeslizam, abrirAltura, fecharAltura, useSobeQuandoMuda, NumeroQueRola, subirDoBorrao, animarMola, pxDoToken} from "./vida-client.js";
import {refDaPasta} from "./vida-dados-client.js";
import {useEscolhidoQueViaja} from "./vida-graficos-client.js";
// `overlays` PASSOU A VIR ANTES de `navigation` no DAG (18/08/2026, MAP.md §DAG). Ele só
// importa `internal`, `system` e `actions` — todos anteriores —, então não há ciclo: o que
// mudou foi a ORDEM documentada, que colocava overlays no "resto" sem motivo medido.
import {Tooltip} from "./overlays.js";
import {Avatar} from "./identity-client.js";

// Stepper (Lote 2 do BUILDING.md). Registro honesto da pesquisa: das QUATRO referências locais,
// NENHUMA tem stepper — nem o Base UI, nem as outras três. A única fonte é uma quinta
// referência, e a própria página dela diz que o sistema de desenho em que ela se baseia parou de
// documentar o padrão. Ou
// seja: isto é menos padrão de mercado do que parece, e o que existe aqui é CSS órfão herdado
// do kit de origem (`.step`, `.step-dot`) mais a página de docs manual que o usa.
// Construído mesmo assim porque a pele já estava no core sem dono, e componente público sem
// dono é o achado A13 esperando para acontecer de novo.
//
// `items` e não `<Step>` como filho: é o idioma da casa (Timeline, DataList, Breadcrumb,
// SegmentedControl), e resolve de graça a numeração — a posição vem do índice, não de uma prop
// que o consumidor teria de manter em sincronia.
//
// Não existe padrão APG para stepper. A prática adotada é `role="list"` com `aria-current="step"`
// na etapa atual, que é o que aquela quinta referência também faz.
export type StepState="default"|"active"|"done"|"error";
// `href` (o site B, 02/11/2026): a etapa é um LINK — na barra em partes, cada parte leva à seção do passo.
export interface StepItem{label:ReactNode;state?:StepState;optional?:ReactNode;/** O toque (DOC-11): o mesmo nome do nativo. O `onClick` continua valendo, como apelido; com os dois, rodam os dois. */onPress?:()=>void;onClick?:()=>void;href?:string;
  /** A etapa que ainda não se pode abrir (o AUD-1, grupos 7 e 8 — 27/11/2026, o Victor: *"Aprovo"*): apagada, com o cursor de
   *  proibido, e o toque não age. A que tem toque ou destino vira `<button aria-disabled>` (link desabilitado não existe em
   *  HTML) e continua no Tab, como a linha indisponível da `NavList` e a aba. O mesmo nome no nativo. */
  disabled?:boolean}
// `variant` (o site B, aprovado pela bancada em 01/11/2026): `path` é o caminho que escolhe (o Roadmap, o item 5) e `bar` a
// barra em partes (o "Your setup" do Quick Start, o D-1). `startContent` e `endContent`: no `path`, as pontas que não
// clicam ("0.x", "1.0"); no `bar`, o nome antes da barra e a contagem depois. Sem `variant`, o `Stepper` de sempre.
export type StepperVariant="default"|"path"|"bar";
// `orientation` (PV-08, 14/11/2026): `"vertical"` põe uma etapa embaixo da outra, para a coluna estreita. Só no `default`
// (o `path` e o `bar` têm o desenho deles); o padrão, `"horizontal"`, não muda.
// `doneIcon` e `errorIcon` (o lote 130, 01/12/2026 — a paridade com o nativo): o desenho da etapa feita e da etapa com erro —
// um nome do sprite, o desenho do app, ou `false` para ficar o número. Os padrões são os de sempre (`check` e `x-circle`).
// AS ETAPAS COM VIDA (o lote 136, o 1.0-G): quando uma etapa acende (vira a atual ou a feita), a linha que chega a ela ENCHE no
// sentido da leitura (de cima para baixo, em pé), com a mola suave; se várias acendem de uma vez, uma depois da outra; a
// bolinha da etapa atual cresce de 0,8 com a mola firme (o anel cresce com ela); e o visto da etapa feita se DESENHA (o recorte
// que abre, o mesmo do botão). Na primeira vez, nada se move; com menos movimento, nada se move; o HTML parado é o de antes.
const acesa=(st:StepState|undefined)=>st==="done"||st==="active";
function useEtapasVivas(lista:React.RefObject<HTMLElement|null>,estados:StepState[],emPe:boolean,linhas:boolean,rtl:boolean){
  const antes=useRef<StepState[]|null>(null);
  const chave=estados.join(",");
  React.useLayoutEffect(()=>{
    const velhos=antes.current;antes.current=estados;
    const raiz=lista.current;if(!velhos||!raiz||!podeAnimar(raiz))return;
    const encher=molaDoToken(raiz,"smooth"),firme=molaDoToken(raiz,"firm"),desenha=tempoDaFolha(raiz,"slow","emphasized"),vez=tempoDaFolha(raiz,"fast","standard");
    if(!encher||!firme||!desenha||!vez)return;
    const passos=[...raiz.querySelectorAll<HTMLElement>(":scope > .step")];
    const origem=emPe?"top":rtl?"right":"left";
    let k=0;
    estados.forEach((st,n)=>{
      const era=velhos[n];if(era===st)return;
      const el=passos[n];if(!el)return;
      const atraso=acesa(st)&&!acesa(era)?(k++)*vez.duration:0;
      if(linhas&&acesa(st)&&!acesa(era)&&n>0){
        const dono=emPe?passos[n-1]:el;
        dono?.animate([{transform:emPe?"scaleY(0)":"scaleX(0)",transformOrigin:origem},{transform:"none",transformOrigin:origem}],
          {...encher,delay:atraso,fill:"backwards",pseudoElement:emPe?"::after":"::before"});
      }
      const bolinha=el.querySelector<HTMLElement>(".step-dot");
      if(st==="active"&&bolinha)bolinha.animate([{transform:"scale(.8)"},{transform:"none"}],{...firme,delay:atraso,fill:"backwards"});
      const visto=st==="done"?bolinha?.querySelector(".icon"):null;
      if(visto)visto.animate([{clipPath:rtl?"inset(0 0 0 100%)":"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],
        {...desenha,duration:desenha.duration*1.4,delay:atraso,fill:"backwards"});
    });
  },[chave]);
}
export function Stepper({items,label,variant="default",orientation="horizontal",leading,trailing,startContent:inicioAntigo,endContent:fimAntigo,doneIcon,errorIcon,className,children}:{items:StepItem[];label?:string;variant?:StepperVariant;orientation?:"horizontal"|"vertical";
  /** O que vem antes das etapas. O mesmo nome do `Button` e do `Badge`. */
  leading?:ReactNode;
  /** O que vem depois das etapas. */
  trailing?:ReactNode;
  /** @deprecated Use `leading`. Continua valendo; com os dois, vale o `leading`. */
  startContent?:ReactNode;
  /** @deprecated Use `trailing`. Continua valendo; com os dois, vale o `trailing`. */
  endContent?:ReactNode;
  /** O desenho da etapa feita. `false`: o número. O mesmo nome do nativo. */
  doneIcon?:AureaIcon|false;
  /** O desenho da etapa com erro. `false`: o número. O mesmo nome do nativo. */
  errorIcon?:AureaIcon|false;className?:string;
  /** O CONTEÚDO DA ETAPA ATUAL (o lote 149 — o formulário de várias etapas), o mesmo do nativo: vai embaixo dos passos, num
   *  quadro que, quando a etapa atual muda, recebe o conteúdo novo entrando `--space-2` do lado para onde se anda e vai da
   *  altura de antes à nova com a mola suave. Só no `default`. */
  children?:ReactNode}){
const s=useAureaStrings();
const startContent=leading??inicioAntigo,endContent=trailing??fimAntigo;
const comPontas=variant==="path";
const raizDaLista=useRef<HTMLDivElement|null>(null);
const emPe=variant==="default"&&orientation==="vertical";
const rtlDoPasso=useDirection()==="rtl";
useEtapasVivas(raizDaLista,items.map(it=>it.state??"default"),emPe,variant==="default",rtlDoPasso);
// A NOTA QUE MUDA SOBE (o lote 149): a nota de uma etapa (`optional`) que troca de texto sobe do borrão, e a lista vai da
// altura de antes à nova com a mola suave. Na primeira vez, nada se move.
const notas=items.map(it=>typeof it.optional==="string"||typeof it.optional==="number"?String(it.optional):"").join("\u0000");
useAlturaComMola(raizDaLista,notas);
const notasDeAntes=useRef(notas);
React.useLayoutEffect(()=>{
  const de=notasDeAntes.current.split("\u0000");notasDeAntes.current=notas;
  const raiz=raizDaLista.current;if(!raiz||de.join("\u0000")===notas)return;
  const passos=[...raiz.querySelectorAll<HTMLElement>(":scope > .step")];
  notas.split("\u0000").forEach((n,i)=>{if(n&&n!==de[i])subirDoBorrao(passos[i]?.querySelector(".step-optional"))});
},[notas]);
// O QUADRO DA ETAPA (o lote 149): o conteúdo novo entra de lado (adiante, do fim da linha; voltando, do começo) e a altura
// segue, com a mola suave — o painel das `Tabs`.
const quadro=useRef<HTMLDivElement|null>(null);
const atual=items.findIndex(it=>it.state==="active");
useAlturaComMola(quadro,atual);
const atualDeAntes=useRef(atual);
React.useLayoutEffect(()=>{
  const de=atualDeAntes.current;atualDeAntes.current=atual;
  const el=quadro.current;if(!el||de===atual||de<0||atual<0)return;
  const sentido=(atual>de?1:-1)*(rtlDoPasso?-1:1);
  for(const filho of el.children)entrarDeLado(filho as HTMLElement,sentido,0);
},[atual]);
const lista=<div ref={raizDaLista} role="list" aria-label={label??s.stepperLabel} className={cx("stepper",variant==="default"&&orientation==="vertical"&&"stepper-vertical",variant==="default"&&className)}
  style={comPontas?{"--stepper-cols":items.length+(startContent!=null?1:0)+(endContent!=null?1:0)} as React.CSSProperties:undefined}>
{comPontas&&startContent!=null&&<div role="listitem" className="step-end step-end-start">{startContent}</div>}
{items.map((it,n)=>{const st=it.state??"default";
const marca=st==="done"&&variant!=="path"&&doneIcon!==false?<Icon name={doneIcon??"check"}/>:st==="error"&&errorIcon!==false?<Icon name={errorIcon??"x-circle"}/>:n+1;
const miolo=variant==="bar"?<span className="sr-only">{it.label}</span>:<><span className="step-dot">{marca}</span><strong>{it.label}</strong>{it.optional&&<small className="step-optional">{it.optional}</small>}</>;
const toque=juntarToque(it.onPress,it.onClick);
return <div key={n} role="listitem" className={cx("step",st!=="default"&&`step-${st}`,it.disabled&&"step-disabled")} aria-current={st==="active"?"step":undefined}>
{it.disabled?(it.href||toque||variant==="bar"?<button type="button" className="step-trigger" aria-disabled="true">{miolo}</button>:miolo)
:it.href?<a className="step-trigger" href={it.href} onClick={toque}>{miolo}</a>:toque||variant==="bar"?<button type="button" className="step-trigger" onClick={toque}>{miolo}</button>:miolo}
</div>})}
{comPontas&&endContent!=null&&<div role="listitem" className="step-end">{endContent}</div>}
</div>;
if(variant==="path")return <div className={cx("stepper-path",className)}>{lista}</div>;
if(variant==="bar")return <div className={cx("stepper-bar",className)}>{startContent!=null&&<span className="stepper-bar-label">{startContent}</span>}{lista}{endContent!=null&&<span className="stepper-bar-count" role="status">{endContent}</span>}</div>;
if(children!=null)return <div className="stepper-with-panel">{lista}<div ref={quadro} className="stepper-panel">{children}</div></div>;
return lista}

// M-01 (25/09/2026): `render` no item de navegação — o link do roteador do app (`<Link href/>`)
// recebe a pele e o conteúdo do item, pelo `fundirRender` que o `Card` já usa. Com `render`, quem
// traz o destino é o elemento, e o `href` do item fica sem uso. Decisão do Victor: `render` só no
// `Button`, no `IconButton` e nos itens de navegação — onde o app precisa do roteador.
export interface BreadcrumbItem{label:ReactNode;href?:string;render?:ReactElement}
// Na escrita da direita para a esquerda a seta aponta para a esquerda, para onde se lê (como a referência, que gira o
// separador 180°): o ícone sai pela direção do provedor, como no grupo que dobra da `Sidebar` — e não por `:dir()`,
// que o empacotador do app reescreve (13/11/2026).
// A MIGALHA NOVA ENTRA (o lote 136, o 1.0-G): quando a trilha muda (o app andou para outra página), cada migalha que não estava
// ali — e a seta antes dela — entra 8 do lado de onde se vem, saindo do borrão, com a mola suave. As que ficaram não se
// mexem; na primeira vez que a trilha aparece, nada se move. A migalha se reconhece pelo texto e pelo endereço, na posição.
const assinaturaDaMigalha=(i:BreadcrumbItem)=>`${typeof i.label==="string"||typeof i.label==="number"?i.label:"·"}|${i.href??""}`;
// AS VIZINHAS DESLIZAM (o lote 149): a migalha que já estava na trilha e mudou de lugar (outra entrou ou saiu antes dela, ou
// a de antes mudou de largura) não pula — ela e a seta dela andam do lugar de antes ao novo com a mola suave. O lugar de
// antes se lê no desenho velho, na hora da troca (é o único momento em que ele existe).
const pecasDaMigalha=(filhos:Element[],n:number)=>n===0?[filhos[0]]:[filhos[2*n-1],filhos[2*n]];
function useMigalhasNovas(nav:React.RefObject<HTMLElement|null>,items:BreadcrumbItem[],rtl:boolean){
  const antes=useRef<string[]|null>(null);
  const agora=items.map(assinaturaDaMigalha);
  const chave=agora.join("\u0000");
  const ultima=useRef(chave);
  const lugares=useRef<Map<string,DOMRect>|null>(null);
  if(chave!==ultima.current){ultima.current=chave;const el=nav.current,velhas=antes.current;
    if(el&&velhas){const filhos=[...el.children],m=new Map<string,DOMRect>();
      velhas.forEach((sig,n)=>{const a=filhos[n===0?0:2*n];if(a&&!m.has(sig))m.set(sig,a.getBoundingClientRect())});lugares.current=m}}
  React.useLayoutEffect(()=>{
    const velhas=antes.current;antes.current=agora;
    const de=lugares.current;lugares.current=null;
    const el=nav.current;if(!velhas||!el)return;
    // os filhos do <nav>: a migalha 0, e depois, para cada uma, a seta e a migalha (o espaço entre elas é texto)
    const filhos=[...el.children];
    const t=podeAnimar(el)?molaDoToken(el,"smooth"):null;
    for(let n=0;n<agora.length;n++){
      const r0=de?.get(agora[n]);
      if(r0===undefined){if(velhas[n]!==agora[n])for(const a of pecasDaMigalha(filhos,n))entrarDoBorrao(a,rtl?1:-1);continue}
      const migalha=filhos[n===0?0:2*n];if(!migalha||!t)continue;
      const r1=migalha.getBoundingClientRect(),dx=r0.left-r1.left,dy=r0.top-r1.top;
      if(Math.abs(dx)>.5||Math.abs(dy)>.5)for(const a of pecasDaMigalha(filhos,n))a?.animate([{translate:`${dx}px ${dy}px`},{translate:"0 0"}],t);
    }
  },[chave]);
}
export function Breadcrumb({items,label}:{items:BreadcrumbItem[];label?:string}){const s=useAureaStrings();const rtl=useDirection()==="rtl";const nav=useRef<HTMLElement|null>(null);useMigalhasNovas(nav,items,rtl);return <nav ref={nav} className="breadcrumb" aria-label={label??s.breadcrumbLabel}>{items.map((i,n)=><React.Fragment key={n}>{n>0&&<Icon name={rtl?"caret-left":"caret-right"} size="sm"/>} {i.render?fundirRender(i.render,{children:i.label},"a"):i.href?<a href={i.href}>{i.label}</a>:<strong aria-current="page">{i.label}</strong>}</React.Fragment>)}</nav>}
// ── REPORTADO no merge de 28/08/2026 ────────────────────────────────────────────────────────
// `orientation`, `activateOnFocus` e `loopFocus` estavam na outra linhagem e sumiram quando este
// arquivo entrou inteiro da `main` — ele não existia lá e por isso não deu conflito nenhum. A
// perda foi SILENCIOSA: a conferência de "o que ficou para trás" comparou NOMES de componente, e
// `Tabs` existe nos dois lados. O que mudou foi o corpo.
//
// ATIVAÇÃO AUTOMÁTICA × MANUAL: o motor sempre teve `activateOnFocus` e aqui ele estava FIXO em
// `true`. A APG nomeia os dois padrões — automática quando o painel é barato, MANUAL quando
// trocar de aba custa uma ida à rede, senão atravessar cinco abas por teclado dispara cinco
// carregamentos. O default segue `true`: quem não pede nada não vê diferença.
// `loopFocus` vem junto por ser a mesma prop da mesma lista, tapada pelo mesmo motivo.
//
// `orientation` é resolvido em runtime e entregue ao MOTOR, que publica `data-orientation` e
// ajusta as setas — a pele reage ao atributo, e não há CSS decidindo por um lado e JS por outro.
export type TabsOrientation="horizontal"|"vertical";
// `panel` (MNT-05 e C9, 06/10/2026): `card` (padrão) é o painel de sempre, um cartão `inset`;
// `plain` tira a caixa, como o painel da referência (sem borda nem fundo). É o
// caso de `Table` e `DataGrid`, que já têm moldura: dentro de um painel-cartão, caixa dentro de
// caixa. O mesmo nome e os mesmos dois valores no nativo.
export type TabsPanel="card"|"plain";
// `variant` (0.32.0): `primary` é a cápsula de sempre; `secondary` é a aba secundária da referência —
// sem trilho, um fio embaixo da lista, e a escolhida marcada pelo fio da casa (o mesmo do item
// escolhido e do `Tabs variant="secondary"` do nativo, R-12). Era a peça que o nativo tinha e a web não.
export type TabsVariant="primary"|"secondary";
// `justify` (o lote 130, 01/12/2026 — a paridade com o nativo, E3): onde a fila de abas fica quando cabe na linha, `start` (o
// padrão, como sempre), `center` ou `end`. Os mesmos nomes e valores do nativo (`AureaFilaJustify`). Só na fila deitada da
// `primary`: a `secondary` enche a linha (o 2-C b) e, como no nativo, cheia ela não tem onde ficar.
export type TabsJustify="start"|"center"|"end";
// O painel da aba escolhida: o que ela controla (`aria-controls`). No primeiro quadro da troca, o velho ainda está na tela.
function painelAberto(raiz:HTMLElement){
  const id=raiz.querySelector(':scope > [role=tablist] [role=tab][aria-selected="true"]')?.getAttribute("aria-controls");
  const porId=id?raiz.ownerDocument.getElementById(id):null;
  if(porId&&porId.parentElement===raiz)return porId as HTMLElement;
  const visiveis=raiz.querySelectorAll<HTMLElement>(":scope > [role=tabpanel]:not([hidden])");
  return visiveis[visiveis.length-1]??null;
}
export function Tabs({tabs,value,onValueChange,onChange,label,orientation,activateOnFocus=true,loopFocus,panel="card",variant="primary",justify="start"}:{tabs:Array<{id:string;label:ReactNode;content:ReactNode;
  /** A aba indisponível (o AUD-1, parte 4 — 22/11/2026): apagada, não escolhe, e continua alcançável pelas setas (o motor a
   *  mantém focável), como no nativo. O mesmo nome do `AureaTabItem` do nativo. */
  disabled?:boolean}>;value:string;
  /** Chamado com a aba escolhida. O mesmo nome das outras escolhas. */
  onValueChange?:(id:string)=>void;
  /** @deprecated Use `onValueChange`. Continua valendo; com os dois, rodam os dois. */
  onChange?:(id:string)=>void;label?:string;orientation?:Responsive<TabsOrientation>;activateOnFocus?:boolean;loopFocus?:boolean;panel?:TabsPanel;variant?:TabsVariant;
  /** Onde a fila fica quando cabe: `start` (padrão), `center` ou `end`. O mesmo nome do nativo. */
  justify?:TabsJustify}){const s=useAureaStrings();const ancora=useRef<HTMLDivElement|null>(null);const resolvida=useResponsiveValue(orientation,"horizontal",ancora);const lista=useRef<HTMLDivElement|null>(null);useDeslize(lista,".tab[data-active]",value);
  // O PAINEL QUE CHEGA E A ALTURA QUE ACOMPANHA (o lote 136, o 1.0-G): o painel novo entra 8 do lado da aba escolhida (de
  // baixo ou de cima, em pé; virado na escrita da direita para a esquerda) e a altura vai da do painel de antes à do novo,
  // com a mola suave. Em repouso, o HTML é o de sempre; com menos movimento, a troca é de uma vez.
  const rtl=useDirection()==="rtl";
  useAlturaComMola(ancora,value,true,(raiz)=>{
    // No primeiro quadro, o motor ainda mostra o painel velho junto do novo: a altura nova é a de agora menos ele (com o vão).
    const aberto=painelAberto(raiz),vao=parseFloat(getComputedStyle(raiz).rowGap)||0;
    return [...raiz.querySelectorAll<HTMLElement>(":scope > [role=tabpanel]:not([hidden])")].filter(p=>p!==aberto)
      .reduce((h,p)=>{const e=getComputedStyle(p);return h-p.getBoundingClientRect().height-vao-(parseFloat(e.marginBlockStart)||0)-(parseFloat(e.marginBlockEnd)||0)},
        raiz.getBoundingClientRect().height)});
  const abaAntes=useRef(value);
  React.useLayoutEffect(()=>{
    const de=abaAntes.current;abaAntes.current=value;if(de===value)return;
    const i0=tabs.findIndex(t=>t.id===de),i1=tabs.findIndex(t=>t.id===value);if(i0<0||i1<0)return;
    const painel=ancora.current?painelAberto(ancora.current):null;if(!painel)return;
    const lado=i1>i0?1:-1;
    if(resolvida==="vertical")entrarDeLado(painel,0,lado);else entrarDeLado(painel,rtl?-lado:lado,0);
  },[value]);
  // `data-aurea-managed`: a lista é do motor, e o `aurea.js` do core não mexe nela — sem a marca, ele dava a volta na seta
  // mesmo com `loopFocus={false}` e marcava a aba desligada como escolhida no clique (a auditoria da Codex, lote C2, 11/12/2026).
  return <BaseTabs.Root ref={ancora} value={value} onValueChange={v=>juntarToque(onValueChange,onChange)?.(String(v))} orientation={resolvida} className="tabs-root"><BaseTabs.List ref={lista} data-aurea-managed="" className={cx("tabs",variant==="secondary"&&"tabs-secondary",variant!=="secondary"&&resolvida!=="vertical"&&justify!=="start"&&`tabs-justify-${justify}`)} aria-label={label??s.tabsLabel} activateOnFocus={activateOnFocus} loopFocus={loopFocus}>{tabs.map(t=><BaseTabs.Tab key={t.id} value={t.id} className="tab" disabled={t.disabled}>{t.label}</BaseTabs.Tab>)}</BaseTabs.List>{tabs.map(t=><BaseTabs.Panel key={t.id} value={t.id} className={panel==="plain"?"tabs-panel":"card card-inset"} tabIndex={0}>{t.content}</BaseTabs.Panel>)}</BaseTabs.Root>}
// PAGINATION (0.32.0) — a da referência: os NÚMEROS das páginas (32, em cápsula, peso médio), as
// reticências quando são muitas, "anterior" e "próxima" com a seta, e o resumo opcional à esquerda
// ("1 a 5 de 50"). A página atual leva o "clarinho" da Aurea — a receita do selo suave (decisão do
// Victor, 11/10/2026: *"quero o selecionado clarinho como nosso e não cor sólida"*).
//   • `variant="simple"`: só anterior e próxima, o exemplo "Simple" dela (era o pedido WEB-10);
//   • `variant="compact"`: o desenho de até a 0.31.0 ("Anterior · 3 / 12 · Próxima") — fica, porque
//     componente da Aurea não perde variação.
// `href` (GAR-18): com ele, cada página é um LINK de verdade (`<a href>`), que o buscador segue e que
// abre em outra aba; sem ele, botões que chamam `onPageChange`. Os dois podem andar juntos (o app
// intercepta o clique e ainda tem o endereço).
// Quantas páginas aparecem: a primeira, a última, a atual e `siblings` de cada lado dela (1); o
// buraco vira reticências. Até 7 páginas, todas.
export type PaginationVariant="numbers"|"simple"|"compact";
export interface PaginationProps{page:number;total:number;onPageChange?:(p:number)=>void;
  variant?:PaginationVariant;
  /** O resumo à esquerda — "1 a 5 de 50 pedidos". */
  summary?:ReactNode;
  /** O endereço de cada página. Com ele, as páginas são links. */
  href?:(page:number)=>string;
  /** Quantas páginas aparecem de cada lado da atual. Padrão: 1. */
  siblings?:number;
  /** O nome do marco de navegação. Padrão: a frase `paginationLabel`. Com duas paginações na mesma
   *  página, cada uma diz de quê ("Páginas dos pedidos"), senão o leitor de tela ouve dois marcos iguais. */
  label?:string;className?:string}
function paginasVisiveis(page:number,total:number,siblings:number):Array<number|"..."> {
  if(total<=5+siblings*2)return Array.from({length:total},(_,i)=>i+1);
  const ini=Math.max(2,page-siblings),fim=Math.min(total-1,page+siblings);
  const meio=Array.from({length:fim-ini+1},(_,i)=>ini+i);
  return [1,...(ini>2?["..." as const]:[]),...meio,...(fim<total-1?["..." as const]:[]),total];
}
// A MARCA QUE ANDA (o lote 136, o 1.0-G): a página atual não troca de lugar de uma vez — a marca dela (o "clarinho") anda até a
// nova com a mola firme, pelo mesmo `useDeslize` das abas e do segmento, sem mudar nada nele. No alto contraste do Windows
// nada desliza (a peça de passagem copiaria a cor do sistema e a atual sumiria durante a troca), como no grupo de botões.
const coresForcadas=()=>typeof matchMedia==="function"&&matchMedia("(forced-colors: active)").matches;
const SEM_RAIZ:React.RefObject<HTMLElement|null>={current:null};
export function Pagination({page,total,onPageChange,variant="numbers",summary,href,siblings=1,label,className}:PaginationProps){
  const s=useAureaStrings();
  const numeros=useRef<HTMLUListElement|null>(null);
  useDeslize(coresForcadas()?SEM_RAIZ:numeros,".pagination-link.active",page);
  // OS NÚMEROS COMO ESTEIRA (o lote 149): quando a janela de números anda (da página 5 à 6, o 4 sai e o 7 entra), os números
  // que ficam DESLIZAM de casa, quantas casas a janela andou, e o que chega vem da ponta de onde a janela anda, com a mola
  // firme — junto com a marca da página atual, que anda pelo `useDeslize`. O passo é a largura de uma casa (o número e o vão).
  const paginaDeAntes=useRef(page);const sentido=Math.sign(page-paginaDeAntes.current);
  React.useLayoutEffect(()=>{paginaDeAntes.current=page},[page]);
  const lista=numeros.current,casa=lista?.querySelector<HTMLElement>(":scope > li:nth-child(2)");
  const passo=lista&&casa?(casa.offsetWidth+(parseFloat(getComputedStyle(lista).columnGap)||0))*(getComputedStyle(lista).direction==="rtl"?-1:1):0;
  useLinhasQueDeslizam(coresForcadas()?SEM_RAIZ:numeros,page,":scope > li",{entra:{x:sentido*passo,y:0}});
  if(variant==="compact")return <nav className={cx("pagination",className)} aria-label={label??s.paginationLabel}><Button variant="ghost" size="sm" disabled={page<=1} onClick={()=>onPageChange?.(page-1)}>{s.previous}</Button><Badge variant="primary">{page} / {total}</Badge><Button variant="ghost" size="sm" disabled={page>=total} onClick={()=>onPageChange?.(page+1)}>{s.next}</Button></nav>;
  // Um item: link (com `href`) ou botão. Desligado (a primeira página no "anterior"), sem endereço.
  const item=(alvo:number,conteudo:ReactNode,{atual=false,nav,rotulo}:{atual?:boolean;nav?:"prev"|"next";rotulo?:string}={})=>{
    const fora=alvo<1||alvo>total;
    const cls=cx("pagination-link",nav&&"pagination-link-nav",atual&&"active");
    const comuns={className:cls,"aria-label":rotulo,"aria-current":atual?("page" as const):undefined};
    if(href)return fora?<a {...comuns} aria-disabled="true">{conteudo}</a>
      :<a {...comuns} href={href(alvo)} onClick={onPageChange?(e:React.MouseEvent)=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0){e.preventDefault();onPageChange(alvo)}}:undefined}>{conteudo}</a>;
    return <button type="button" {...comuns} disabled={fora} onClick={()=>onPageChange?.(alvo)}>{conteudo}</button>;
  };
  // Na escrita da direita para a esquerda a seta aponta para onde se lê: o ícone sai pela direção do provedor, como no
  // `Breadcrumb` e no grupo que dobra da `Sidebar` — e não por `:dir()`, que o empacotador do app reescreve (13/11/2026).
  const rtl=useDirection()==="rtl";
  const anterior=item(page-1,<><Icon name={rtl?"caret-right":"caret-left"} className="pagination-nav-icon"/><span>{s.previous}</span></>,{nav:"prev"});
  const proxima=item(page+1,<><span>{s.next}</span><Icon name={rtl?"caret-left":"caret-right"} className="pagination-nav-icon"/></>,{nav:"next"});
  return <nav className={cx("pagination",className)} aria-label={label??s.paginationLabel}>
    {summary!=null&&<span className="pagination-summary">{summary}</span>}
    <ul ref={numeros} className="pagination-content">
      <li>{anterior}</li>
      {variant==="numbers"&&paginasVisiveis(page,total,siblings).map((p,i)=>p==="..."
        ?<li key={`e${i}`}><span className="pagination-ellipsis" aria-hidden="true">…</span></li>
        :<li key={p}>{item(p,p,{atual:p===page,rotulo:`${s.paginationPage} ${p}`})}</li>)}
      <li>{proxima}</li>
    </ul>
  </nav>;
}


// TableOfContents — o "On this page". Recebe os itens prontos (quem sabe quais seções existem é
// a página) e marca a seção EM VISTA com aria-current.
//
// Até 21/08/2026 ele não marcava nada: `current` entrava por prop e o componente não observava.
// A ficha, porém, dizia "marks the section in view" — e o `build-catalog.mjs` nunca passava
// `current` em nenhuma das cinco chamadas. O comportamento existia duas vezes em vanilla (no
// `aurea.js` e, com outro `rootMargin`, no `apps/docs/index.html`) e zero vezes em React: quem
// instalava o pacote sozinho recebia um índice que nunca marcava nada. `G-CAP-25`.
//
// `current` continua existindo e continua VENCENDO — quem controla, controla. O que mudou é o
// que acontece quando ninguém controla: antes era nada, agora é a observação.
//
// Isto voltou em 29/08/2026: o merge das duas linhagens ficou com a versão que não observa, e os
// seis testes do `toc-spy.test.tsx` foram o que pegou.
export interface TocItem{id:string;label:string;sub?:boolean}
//
// O SITE B (30/10/2026, protótipo): `progress` troca o ícone do nome pelo ANEL DE LEITURA — quanto da página já rolou, no
// anel (o `ProgressCircle`) e em número, na ponta da linha. É enfeite de leitura: o anel e o número ficam fora do leitor
// de tela (o que importa a ele é a seção atual, que o `aria-current` já diz).
export function TableOfContents({items,current,label,progress,indicator="line",className,...props}:HTMLAttributes<HTMLElement>&RefAttributes<HTMLElement>&{items:TocItem[];current?:string;label?:string;
  /** O anel de leitura no lugar do ícone do nome: quanto da página já rolou, em anel e em número. */
  progress?:boolean;
  /** O desenho do item atual: `"line"` (o padrão, o traço do lado), `"segment"` (a cápsula levantada, como a da `Sidebar`) ou
   *  `"track"` (o lote 149): a linha da leitura — um trilho ao lado dos títulos, que DOBRA onde o título é de dentro (`sub`),
   *  e enche conforme se lê, com a ponta marcada; a parte de cada seção enche do título dela ao próximo. Segue a rolagem com
   *  a mola suave; com menos movimento, segue direto. Fica fora do leitor de tela (quem diz a seção é o `aria-current`). */
  indicator?:"line"|"segment"|"track"}){
const s=useAureaStrings();
const meu=React.useRef<HTMLElement|null>(null);
const observado=useSecaoEmVista(items,current===undefined,meu);
const atual=current??observado;
// O ATUAL ANDA (o lote 136, o 1.0-G): quando a seção em vista muda, a marca do item atual anda até o novo com a mola firme —
// a cápsula do `segment` pelo `useDeslize` (como está), e o traço do `line` pelo próprio traço (o `::before`), que sai de
// onde estava e assenta no novo. No alto contraste do Windows, nada desliza. Na primeira marcação, nada se move.
useDeslize(indicator==="segment"&&!coresForcadas()?meu:SEM_RAIZ,"a[aria-current]",atual);
useTracoQueAnda(meu,indicator==="line"?atual:undefined);
const trilho=useRef<SVGSVGElement|null>(null);
useLinhaDaLeitura(meu,trilho,indicator==="track"?items:null);
const [lido,setLido]=React.useState(0);
const Rotulo=progress?"div":"p";
React.useEffect(()=>{
  if(!progress||typeof window==="undefined")return;
  const ler=()=>{const alto=document.documentElement.scrollHeight-window.innerHeight;
    setLido(alto>0?Math.round(Math.min(1,Math.max(0,window.scrollY/alto))*100):100)};
  ler();window.addEventListener("scroll",ler,{passive:true});window.addEventListener("resize",ler);
  return ()=>{window.removeEventListener("scroll",ler);window.removeEventListener("resize",ler)};
},[progress]);
// O `ref` do consumidor continua chegando: em React 19 ele é prop comum, então espalhá-lo por
// `...props` depois do nosso o sobrescreveria em silêncio. Os dois são atendidos aqui.
const refDele=(props as {ref?:React.Ref<HTMLElement>}).ref;
const {ref:_ignorado,...resto}=props as {ref?:React.Ref<HTMLElement>}&HTMLAttributes<HTMLElement>;
return <nav ref={n=>{meu.current=n;if(typeof refDele==="function")refDele(n);else if(refDele)(refDele as React.RefObject<HTMLElement|null>).current=n;}}
  className={cx("toc",indicator==="segment"&&"toc-segment",indicator==="track"&&"toc-track",className)} aria-label={label??s.tocLabel} {...resto}>
{indicator==="track"&&<svg ref={trilho} className="toc-track-line" aria-hidden="true"><path className="toc-track-base"/><path className="toc-track-fill"/><circle className="toc-track-tip"/></svg>}
{/* Com o anel, a linha do nome é um <div>: o anel é um <div> (o `ProgressCircle`), e um <div> dentro de <p> faz o
    navegador fechar o <p> antes dele (medido: o anel e o nome saíam da linha). */}
<Rotulo className={cx("toc-label",progress&&"toc-label-progress")}>{progress
  ?<span className="toc-progress" aria-hidden="true"><ProgressCircle value={lido} size="lg" label={label??s.tocLabel}/></span>
  :<span className="toc-label-icon" aria-hidden="true"/>}{label??s.tocLabel}{progress&&<span className="toc-progress-value" aria-hidden="true">{lido}%</span>}</Rotulo>
{items.map(i=><a key={i.id} href={`#${i.id}`} className={cx(i.sub&&"toc-sub")} {...(i.id===atual?{"aria-current":"true" as const}:{})}>{i.label}</a>)}
</nav>
}

/**
 * A LINHA DA LEITURA (`indicator="track"`, o lote 149). O desenho: um trilho que passa ao lado de cada título, na linha onde o
 * texto dele começa menos `--space-3` — o de dentro (`sub`) é recuado, e o trilho DOBRA na passagem (um degrau em diagonal de
 * `--space-1` para cima e para baixo). A leitura: a posição é o índice da seção mais a fração dela que já passou da linha de
 * leitura (a quarta parte de cima da janela, a mesma do índice que marca a seção em vista) — da altura do título dela à do
 * próximo; no fim da página, tudo cheio. A parte cheia vai até lá pelo comprimento do trilho, com a ponta marcada, seguindo
 * a rolagem com a mola suave (com menos movimento, direto). Nada disso entra no leitor de tela.
 */
function useLinhaDaLeitura(nav:React.RefObject<HTMLElement|null>,svg:React.RefObject<SVGSVGElement|null>,items:TocItem[]|null){
  const ids=items?items.map(i=>i.id).join(" "):null;
  React.useLayoutEffect(()=>{
    const raiz=nav.current,desenho=svg.current;if(ids===null||!raiz||!desenho||typeof window==="undefined")return;
    const [base,cheio,ponta]=[...desenho.children] as [SVGPathElement,SVGPathElement,SVGCircleElement];
    const lista=ids?ids.split(" "):[];
    let marcos:number[]=[],total=0,p=0,parar:(()=>void)|null=null,quadro=0;
    const token=(n:string)=>pxDoToken(raiz,n);
    const pintar=(q:number)=>{p=q;if(!total)return;
      const i=Math.min(marcos.length-2,Math.max(0,Math.floor(q))),f=Math.min(1,Math.max(0,q-i));
      const L=q<=0?0:marcos[i]+f*(marcos[i+1]-marcos[i]);
      cheio.style.strokeDasharray=`${L} ${total+1}`;
      const pt=typeof cheio.getPointAtLength==="function"?cheio.getPointAtLength(L):null;
      if(pt){ponta.setAttribute("cx",String(pt.x));ponta.setAttribute("cy",String(pt.y))}
      ponta.style.opacity=L>0?"1":"0";
    };
    const medir=()=>{
      const links=[...raiz.querySelectorAll<HTMLElement>(":scope > a")];if(!links.length)return;
      const recuo=token("--space-3"),degrau=token("--space-1"),grossura=token("--space-05");
      const rtl=getComputedStyle(raiz).direction==="rtl";
      const xs=links.map(a=>{const ini=(parseFloat(getComputedStyle(a).paddingInlineStart)||0)-recuo+grossura/2;
        return rtl?a.offsetLeft+a.offsetWidth-ini:a.offsetLeft+ini});
      let x=xs[0],y=links[0].offsetTop,len=0,d=`M${x} ${y}`;marcos=[0];
      links.forEach((a,i)=>{
        const fim=a.offsetTop+a.offsetHeight,prox=xs[i+1],dobra=prox!==undefined&&Math.abs(prox-xs[i])>.5;
        const ate=dobra?fim-degrau:fim;len+=Math.max(0,ate-y);y=ate;d+=` L${x} ${y}`;
        if(dobra){const y2=links[i+1].offsetTop+degrau;len+=Math.hypot(prox-x,y2-y);x=prox;y=y2;d+=` L${x} ${y}`}
        else if(prox!==undefined){const y2=links[i+1].offsetTop;len+=Math.max(0,y2-y);y=y2;d+=` L${x} ${y}`}
        marcos.push(len);
      });
      total=len;base.setAttribute("d",d);cheio.setAttribute("d",d);
      // o desenho tem a largura de dentro do índice e a altura até o fim do último título: não cria rolagem própria
      const ultimo=links[links.length-1];
      desenho.setAttribute("width",String(raiz.clientWidth));desenho.setAttribute("height",String(ultimo.offsetTop+ultimo.offsetHeight));
      pintar(p);
    };
    const alvo=()=>{
      const titulos=lista.map(id=>document.getElementById(id));if(!titulos.length)return 0;
      const linha=innerHeight/4,maximo=document.documentElement.scrollHeight-innerHeight;
      if(maximo>0&&scrollY>=maximo-1)return titulos.length;
      const topos=titulos.map(t=>t?t.getBoundingClientRect().top:Infinity);
      let i=-1;topos.forEach((t,k)=>{if(t<=linha)i=k});if(i<0)return 0;
      const prox=topos[i+1]??(document.documentElement.scrollHeight-scrollY);
      return i+Math.min(1,Math.max(0,(linha-topos[i])/Math.max(1,prox-topos[i])));
    };
    const seguir=()=>{quadro=0;const q=alvo();if(Math.abs(q-p)<.001)return;parar?.();parar=animarMola(p,q,"smooth",x=>pintar(x),{eps:.001})};
    const aoRolar=()=>{if(!quadro)quadro=requestAnimationFrame(seguir)};
    medir();p=alvo();pintar(p);
    const obs=typeof ResizeObserver==="function"?new ResizeObserver(()=>medir()):null;obs?.observe(raiz);
    addEventListener("scroll",aoRolar,{passive:true});addEventListener("resize",aoRolar);
    return ()=>{parar?.();cancelAnimationFrame(quadro);obs?.disconnect();removeEventListener("scroll",aoRolar);removeEventListener("resize",aoRolar)};
  },[ids]);
}
/** O traço do item atual (o `::before` do `line`) sai da altura e do lugar do traço de antes e assenta no novo. */
function useTracoQueAnda(nav:React.RefObject<HTMLElement|null>,atual:string|undefined){
  const antes=useRef<{el:HTMLElement;topo:number;alto:number}|null>(null);
  React.useLayoutEffect(()=>{
    const raiz=nav.current;if(!raiz)return;
    const novo=atual===undefined?null:raiz.querySelector<HTMLElement>("a[aria-current]");
    const velho=antes.current;
    antes.current=novo?{el:novo,topo:novo.offsetTop,alto:novo.offsetHeight}:null;
    if(!novo||!velho||velho.el===novo||coresForcadas()||!podeAnimar(novo))return;
    const t=molaDoToken(novo,"firm");if(!t||!antes.current)return;
    const {topo,alto}=antes.current;if(!alto)return;
    novo.animate([{transform:`translateY(${velho.topo-topo}px) scaleY(${velho.alto/alto})`,transformOrigin:"top"},
      {transform:"none",transformOrigin:"top"}],{...t,pseudoElement:"::before"});
  },[atual]);
}

/** Qual dos `items` está na faixa de leitura, observando o documento. Devolve `undefined` até o
 *  primeiro cálculo — e em SSR, onde não há documento para observar.
 *
 *  A afinação NÃO é escolha nova: é a mesma do `tocSpy` do `aurea.js`, que já estava provada em
 *  produção. Uma faixa estreita no alto da janela (`-75%` embaixo), e vence o ÚLTIMO que a cruza,
 *  não o primeiro — seção e subseção cruzam juntas, e o específico é o que interessa. Nada
 *  cruzando quer dizer topo da página, e aí o atual é o primeiro item. Reimplementar com outra
 *  régua seria criar a terceira versão divergente do mesmo comportamento, que é o defeito que
 *  este componente existe para encerrar. */
function useSecaoEmVista(items:TocItem[],ligado:boolean,nav:React.RefObject<HTMLElement|null>){
  const [atual,setAtual]=React.useState<string|undefined>(undefined);
  // os ids como string estável: sem isto o efeito re-roda a cada render, porque `items` é um
  // array novo toda vez que o pai renderiza.
  const ids=items.map(i=>i.id).join(" ");
  React.useEffect(()=>{
    if(!ligado)return;
    if(typeof IntersectionObserver==="undefined")return;   // navegador antigo: fica lista de links
    const lista=ids?ids.split(" "):[];
    const alvos=lista.map(id=>document.getElementById(id)).filter((e):e is HTMLElement=>e!==null);
    if(!alvos.length)return;
    // O acordo com o runtime vanilla, e ele mora no EFEITO e não no render por um motivo medido:
    // o catálogo é gerado ESTÁTICO a partir deste mesmo componente. Marcar no render poria o
    // atributo nas páginas todas, onde não há React vivo para observar — e o `tocSpy` do
    // `aurea.js`, que é quem de fato marca lá, se afastaria de um substituto inexistente. Efeito
    // só roda onde há React de verdade, que é exatamente o que a marca precisa afirmar.
    nav.current?.setAttribute("data-toc-spy","react");
    setAtual(alvos[0].id);
    const visivel=new Map<string,boolean>();
    const obs=new IntersectionObserver(entradas=>{
      for(const e of entradas)visivel.set((e.target as HTMLElement).id,e.isIntersecting);
      let achado=alvos[0].id;
      for(const alvo of alvos)if(visivel.get(alvo.id))achado=alvo.id;
      setAtual(achado);
    },{rootMargin:"0px 0px -75% 0px"});
    for(const alvo of alvos)obs.observe(alvo);
    return ()=>obs.disconnect();
  },[ids,ligado]);
  return ligado?atual:undefined;
}


// TreeView (Fase 4): árvore expansível com teclado. Base UI 1.6 não tem tree
// primitive (35 componentes, nenhum é árvore) — então é headless próprio mínimo:
// role=tree/treeitem/group + roving tabindex (só o nó ativo é tabulável). As
// setas horizontais respeitam dir: em RTL, ArrowLeft expande e ArrowRight colapsa.
// O nome acessível de cada nó vem de aria-labelledby (só o rótulo da linha) para
// não engolir os filhos aninhados; o grupo fica DENTRO do treeitem (posse por
// contenção, sem aria-owns).
//
// AN-06 (Lote H, 04/10/2026) — CARGA AO ABRIR E SELEÇÃO CONTROLADA, só acrescentando. Um consumidor
// tem dois casos em que os filhos só se sabem ao abrir o nó (os tópicos de um grupo, as pastas do
// servidor ao escolher um destino). A referência não tem árvore; o motor dela tem um marcador
// para isso — "tem filhos, mesmo que ainda não carregados" — e outra das referências marca o item
// como pasta e pergunta se ele está carregando. Aqui: `hasChildren` diz que o nó abre antes de ter filhos;
// `onExpand` é chamado a cada abertura e, se devolver promessa e o nó ainda não tiver filhos, o nó
// mostra a rodinha no lugar da seta e fica `aria-busy` até ela terminar. Os filhos chegam pelo
// próprio `items` (o dado é do consumidor). Promessa recusada FECHA o nó: abrir de novo tenta de
// novo. `selectedId` controla o escolhido, como no `DependencyGraph`; sem ele, nada muda.
export interface TreeNode{id:string;label:ReactNode;icon?:IconName;children?:TreeNode[];hasChildren?:boolean;
  /** O item indisponível (o AUD-1, grupo 4 — 27/11/2026, o Victor: *"Aprovo as duas"*): apagado, com o cursor de proibido e
   *  sem fundo ao passar o mouse; não se escolhe nem abre ou fecha. Continua no caminho das setas (`aria-disabled`), como a
   *  linha indisponível da `NavList` e a aba — quem usa teclado sabe que ele existe. */
  disabled?:boolean}
type FlatNode={node:TreeNode;level:number;parentId?:string};
const temFilhos=(node:TreeNode)=>!!node.children?.length||!!node.hasChildren;
function flattenVisible(nodes:TreeNode[],expanded:Set<string>,level=1,parentId?:string,acc:FlatNode[]=[]):FlatNode[]{
  for(const node of nodes){
    acc.push({node,level,parentId});
    if(node.children?.length&&expanded.has(node.id))flattenVisible(node.children,expanded,level+1,node.id,acc);
  }
  return acc;
}
export function TreeView({items,defaultExpandedIds,onSelect,onExpand,selectedId,label,className}:{items:TreeNode[];defaultExpandedIds?:string[];onSelect?:(node:TreeNode)=>void;onExpand?:(node:TreeNode)=>void|Promise<unknown>;selectedId?:string|null;label?:string;className?:string}){
  const s=useAureaStrings();
  const baseId=React.useId();
  const [expanded,setExpanded]=React.useState(()=>new Set(defaultExpandedIds));
  const [selectedInterno,setSelected]=React.useState<string|undefined>();
  const selected=selectedId!==undefined?(selectedId??undefined):selectedInterno;
  const [carregando,setCarregando]=React.useState<ReadonlySet<string>>(()=>new Set());
  const [active,setActive]=React.useState<string|undefined>(()=>items[0]?.id);
  const rootRef=React.useRef<HTMLUListElement>(null);
  const rtl=useDirection()==="rtl";
  // o fundo do escolhido desliza da linha de antes até a nova (o lote 151)
  useEscolhidoQueViaja(rootRef,selected,(r,id)=>r.querySelector<HTMLElement>(`[data-tree-id="${CSS.escape(id)}"] > .tree-node`));
  const visible=flattenVisible(items,expanded);
  // Roving tab stop derivado: se o nó ativo saiu do conjunto visível (dados
  // trocados, nó removido), o primeiro visível volta a ser tabulável — senão a
  // árvore inteira fica tabIndex=-1 e some da ordem do Tab (auditoria, MÉDIO 1).
  const effectiveActive=active!==undefined&&visible.some(v=>v.node.id===active)?active:visible[0]?.node.id;
  const focusId=(id:string)=>{setActive(id);(rootRef.current?.querySelector(`[data-tree-id="${CSS.escape(id)}"]`) as HTMLElement|null)?.focus()};
  const marcar=(id:string,open:boolean)=>setExpanded(prev=>{const n=new Set(prev);if(open)n.add(id);else n.delete(id);return n});
  const tirarDaCarga=(id:string)=>setCarregando(prev=>{const n=new Set(prev);n.delete(id);return n});
  const toggle=(node:TreeNode,open:boolean)=>{
    marcar(node.id,open);
    if(!open||!onExpand)return;
    const r=onExpand(node);
    if(node.children?.length||!r||typeof (r as Promise<unknown>).then!=="function")return;
    setCarregando(prev=>new Set(prev).add(node.id));
    (r as Promise<unknown>).then(()=>tirarDaCarga(node.id),()=>{tirarDaCarga(node.id);marcar(node.id,false)});
  };
  const select=(node:TreeNode)=>{if(selectedId===undefined)setSelected(node.id);onSelect?.(node)};
  const onKeyDown=(e:React.KeyboardEvent<HTMLUListElement>)=>{
    const idx=visible.findIndex(v=>v.node.id===effectiveActive);
    if(idx<0)return;
    const cur=visible[idx],hasChildren=temFilhos(cur.node),isOpen=expanded.has(cur.node.id),inerte=!!cur.node.disabled;
    const rtlDom=getComputedStyle(e.currentTarget).direction==="rtl";
    const expandKey=rtlDom?"ArrowLeft":"ArrowRight",collapseKey=rtlDom?"ArrowRight":"ArrowLeft";
    switch(e.key){
      case "ArrowDown":e.preventDefault();if(idx<visible.length-1)focusId(visible[idx+1].node.id);break;
      case "ArrowUp":e.preventDefault();if(idx>0)focusId(visible[idx-1].node.id);break;
      case expandKey:e.preventDefault();if(hasChildren&&!isOpen){if(!inerte)toggle(cur.node,true)}else if(isOpen&&cur.node.children?.length)focusId(cur.node.children[0].id);break;
      case collapseKey:e.preventDefault();if(hasChildren&&isOpen&&!inerte)toggle(cur.node,false);else if(cur.parentId)focusId(cur.parentId);break;
      case "Home":e.preventDefault();focusId(visible[0].node.id);break;
      case "End":e.preventDefault();focusId(visible[visible.length-1].node.id);break;
      case "Enter":case " ":e.preventDefault();if(inerte)break;select(cur.node);if(hasChildren)toggle(cur.node,!isOpen);break;
    }
  };
  const renderNodes=(nodes:TreeNode[],level:number):ReactElement=>(
    <ul ref={level===1?rootRef:refDaPasta} className={cx(level===1?"tree":"tree-group",level===1&&className)} role={level===1?"tree":"group"} aria-label={level===1?(label??s.treeLabel):undefined} onKeyDown={level===1?onKeyDown:undefined}>
      {nodes.map(node=>{
        const hasChildren=temFilhos(node),isOpen=expanded.has(node.id),isSelected=selected===node.id,isLoading=isOpen&&carregando.has(node.id),labelId=baseId+node.id;
        return <li key={node.id} className="tree-item" role="treeitem" data-tree-id={node.id} aria-level={level} aria-expanded={hasChildren?isOpen:undefined} aria-selected={isSelected} aria-busy={isLoading||undefined} aria-disabled={node.disabled||undefined} aria-labelledby={labelId} tabIndex={node.id===effectiveActive?0:-1}>
          <span className="tree-node" data-selected={isSelected||undefined} style={{paddingInlineStart:`calc(var(--space-3) + ${level-1} * var(--space-4))`}}
            onClick={()=>{focusId(node.id);if(node.disabled)return;select(node);if(hasChildren)toggle(node,!isOpen)}}>
            {/* Carregando, a rodinha ocupa o lugar da seta, do mesmo tamanho (`--icon-sm`): a linha
                não anda quando os filhos chegam. Ela é decorativa — quem anuncia é o `aria-busy`
                do nó, e o leitor de tela já está nele. */}
            {isLoading?<Spinner decorative className="tree-twist"/>:hasChildren?<Icon name="caret-right" size="sm" className={cx("tree-twist",rtl&&"tree-twist-rtl")}/>:<span className="tree-indent" aria-hidden="true"/>}
            {node.icon&&<Icon name={node.icon} size="sm"/>}
            <span id={labelId} className="tree-label">{node.label}</span>
          </span>
          {isOpen&&!!node.children?.length&&renderNodes(node.children,level+1)}
        </li>;
      })}
    </ul>
  );
  return renderNodes(items,1);
}


// Sidebar/Topbar: eram <aside>/<header> soltos DENTRO do AppShell; agora são componentes
// nomeados que o AppShell COMPÕE (dogfooding, AUREA.md §2.4 — "se o catálogo mostra uma
// Sidebar, a sidebar dele É a Sidebar da Aurea"). O landmark vem do elemento nativo
// (<aside>=complementary, <header>=banner); o <nav> de navegação é do consumidor, passado
// como children — por isso não embutimos <nav> aqui (aninharia landmark).
//
// PLANO-1.0 Parte B, item B1 (06/08/2026) — a lateral saiu de `Draft`.
// O defeito que ela tinha era de ESCOPO, não de bug: `<aside>{children}</aside>` obriga todo
// consumidor a reescrever item, grupo, aninhamento e marca de item atual. Quem já tinha esse
// desenho pronto era o CHROME do catálogo (`.doc-nav`), que mora no core como dívida (achado
// A6) e nunca foi API pública. Ou seja: a peça existia e não era da biblioteca.
//
// UM SÓ FORMATO para grupo e para aninhamento, que é onde as referências divergem sem ganho:
//   • item com `items` e SEM `href`/`onClick` → GRUPO (o rótulo é cabeçalho, não é clicável);
//   • item com `href`/`onClick` e `items`     → item PAI com sublista.
// `items` e não `<SidebarItem>` como filho é o idioma da casa (Timeline, DataList, Breadcrumb,
// Stepper, TreeView) e evita três fichas novas para desenhar uma lista.
//
// `children` CONTINUA valendo, e não é retrocompatibilidade decorativa: o catálogo e a página
// manual passam a navegação pronta, e o `<nav>` deles é deles. Com `items` o `<nav>` é nosso,
// porque aí a lista também é.
//
// TECLADO: não há padrão APG para navegação de site — o que existe é link em `<nav>`, ordem de
// Tab nativa e `aria-current="page"` no atual. Roving tabindex aqui seria copiar o TreeView
// para um lugar onde ele atrapalha: numa lateral o usuário ESPERA tabular item a item.
export interface SidebarItem{id:string;label:ReactNode;href?:string;icon?:IconName;badge?:ReactNode;/** O toque (DOC-11): o mesmo nome do nativo. O `onClick` continua valendo, como apelido; com os dois, rodam os dois. */onPress?:()=>void;onClick?:()=>void;items?:SidebarEntry[];
  /** O link do roteador do app (M-01): `<Link href="/relatorios" />`. Recebe a pele, o estado de página atual e o conteúdo do item. */
  render?:ReactElement;
  /** A foto ou o logotipo do item (4-E — o time, a pessoa): toma o lugar do `icon`, no mesmo formato da `NavList`. Recolhida, ele
   *  fica na trilha, e não um vão. */
  avatar?:{src?:string;fallback?:ReactNode};
  /** A ação do item ou do grupo (4-D — o "⋯", o "+"): um `IconButton` pequeno. Mora AO LADO do item, nunca dentro do link (botão
   *  dentro de link não é HTML válido, e o leitor de tela perde um dos dois). Recolhida, some, como na referência. */
  action?:ReactNode;
  /** Só no GRUPO (item com `items` e sem destino): o nome vira um botão que dobra a lista (4-D). */
  collapsible?:boolean;
  /** Com `collapsible`: o grupo começa aberto. Padrão: aberto. */
  defaultOpen?:boolean;
  /** O item indisponível (o AUD-1, parte 4 — 22/11/2026): apagado, não navega nem chama o toque. Como a linha indisponível do
   *  `NavList`, vira `<button aria-disabled>` — link desabilitado não existe em HTML, e o `aria-disabled` o deixa no Tab, para
   *  quem usa teclado saber que ele existe. */
  disabled?:boolean}
/** A lista da lateral: os itens e, entre eles, `"separator"` — a divisória entre seções (4-E). Sem linha (ADR-0072): é um vão.
 *  A lista se parte nela em duas, como os grupos da referência, que se separam fora da lista. */
export type SidebarEntry=SidebarItem|"separator";
type SidebarCtx={current?:string;collapsed?:boolean};
// A DIVISÓRIA PARTE A LISTA (4-E, 25/10/2026). Na referência ela mora ENTRE grupos, fora das listas — então aqui cada trecho
// entre duas divisórias é uma lista própria, e a divisória é um vão entre elas. Um `<li>` vazio de papel apagado no meio da
// lista confundiria a conta de itens do leitor de tela ("3 de 9").
function sidebarList(entradas:SidebarEntry[],ctx:SidebarCtx,sub?:boolean,labelledBy?:string):ReactElement{
const trechos:SidebarItem[][]=[[]];
for(const e of entradas)e==="separator"?trechos.push([]):trechos[trechos.length-1].push(e);
const listas=trechos.filter(t=>t.length>0);
const ul=(itens:SidebarItem[],k:number)=><ul key={k} className={cx("sidebar-list",sub&&"sidebar-sub")} aria-labelledby={labelledBy}>
{itens.map(it=><SidebarRow key={it.id} it={it} ctx={ctx}/>)}
</ul>;
return listas.length<2?ul(listas[0]??[],0):<>{listas.map((t,k)=><React.Fragment key={k}>{k>0&&<div className="sidebar-separator" aria-hidden="true"/>}{ul(t,k)}</React.Fragment>)}</>;
}
// Uma linha da lateral. O `id` do HTML (o que dá nome à sublista e ao grupo) é gerado aqui, e não sai do `id` do app: um `id`
// com espaço virava duas referências quebradas, e a lista ficava sem nome.
function SidebarRow({it,ctx}:{it:SidebarItem;ctx:SidebarCtx}):ReactElement{
const lid=React.useId();
const filhos=it.items?.length?it.items:undefined;
// Rótulo escondido vira `.sr-only` em vez de sumir do DOM: na lateral recolhida o item
// continua tendo nome para quem usa leitor de tela. Ícone sozinho não nomeia nada.
const oculto=(no:ReactNode)=>ctx.collapsed?<span className="sr-only">{no}</span>:no;
if(filhos&&!it.href&&!juntarToque(it.onPress,it.onClick)&&!it.render)return <SidebarGroup item={it} filhos={filhos} lid={lid} ctx={ctx}/>;
const ativo=it.id===ctx.current;
// O item escolhido desenha o ícone CHEIO (ADR-0053). Com `avatar`, a foto toma o lugar do ícone (4-E).
// A CONTAGEM QUE ROLA (o lote 149): o `badge` que é só um número ("4", 12) é a contagem do item — os não lidos —, e ela rola
// algarismo por algarismo quando muda, sem o app precisar de um `Badge`. Parada, é o número, na letra apagada.
const contagem=typeof it.badge==="number"||(typeof it.badge==="string"&&/^\d+$/.test(it.badge));
const miolo=<>{it.avatar?<Avatar src={it.avatar.src} fallback={it.avatar.fallback} className="sidebar-avatar"/>:it.icon&&<Icon name={it.icon} weight={ativo?"fill":undefined}/>}<span className={cx("sidebar-label",ctx.collapsed&&"sr-only")}>{it.label}</span>{it.badge!=null&&oculto(contagem?<NumeroQueRola className="sidebar-count">{String(it.badge)}</NumeroQueRola>:it.badge)}</>;
const alvo=it.disabled
?<button id={lid} type="button" className="sidebar-item" aria-disabled="true">{miolo}</button>
:it.render
?fundirRender(it.render,{id:lid,className:"sidebar-item","aria-current":ativo?"page":undefined,onClick:juntarToque(it.onPress,it.onClick),children:miolo},"a")
:it.href
?<a id={lid} href={it.href} className="sidebar-item" aria-current={ativo?"page":undefined} onClick={juntarToque(it.onPress,it.onClick)}>{miolo}</a>
:<button id={lid} type="button" className="sidebar-item" aria-current={ativo?"page":undefined} onClick={juntarToque(it.onPress,it.onClick)}>{miolo}</button>;
// NO TRILHO O NOME SÓ EXISTE NO TOOLTIP. Recolhida, a lateral manda o rótulo para `.sr-only`: quem
// usa leitor de tela continua ouvindo, e quem ENXERGA fica com um ícone mudo. A referência resolve
// isso com tooltip no botão de navegação dela, e é o que falta para um trilho de ícone não virar adivinhação.
// Só quando recolhida: com o rótulo visível ao lado, o tooltip repetiria o que já está na tela.
// `side="right"` porque a lateral encosta na borda esquerda — para cima o balão sairia do trilho.
// A SUBLISTA SOME NA TRILHA (2-A, o achado 13 do item 106): recolhido, o subitem sem ícone virava um botão vazio. A
// referência esconde a sublista quando a lateral recolhe; o item pai continua, com o nome na dica.
const acao=it.action!=null&&!ctx.collapsed;
return <li className={cx(acao&&"sidebar-item-with-action")}>
{ctx.collapsed?<Tooltip content={it.label} side="right">{alvo}</Tooltip>:alvo}
{acao&&<span className="sidebar-item-action">{it.action}</span>}
{filhos&&!ctx.collapsed&&sidebarList(filhos,ctx,true,lid)}
</li>;
}
// O GRUPO QUE DOBRA (4-D, 25/10/2026). O nome do grupo vira o botão de abrir e fechar — o padrão de divulgação (o mesmo
// do `Collapsible`): `aria-expanded` no botão e `aria-controls` na lista, que fica no DOM com `hidden` quando fechada. A
// seta aponta para baixo aberto e para o fim da linha fechado, como a do grupo que dobra da referência principal. A ação do grupo (o "+") fica ao lado do nome. Recolhida, o
// nome vai para o leitor de tela e a lista aparece inteira, como o grupo de sempre: na trilha não há onde dobrar.
// O GRUPO ABRE PELA ALTURA (o lote 149): abrir não pula — a lista abre a altura com a mola suave; fechar a fecha com a firme
// (sai mais rápido do que entra), e só no fim ela fica escondida (`hidden`). Com menos movimento, de uma vez.
function SidebarGroup({item,filhos,lid,ctx}:{item:SidebarItem;filhos:SidebarEntry[];lid:string;ctx:SidebarCtx}){
const [aberto,setAberto]=React.useState(item.defaultOpen??true);
const caixa=useRef<HTMLDivElement|null>(null);
const vaiAbrir=useRef(false);const pararDeAbrir=useRef<(()=>void)|null>(null);
React.useLayoutEffect(()=>{if(!aberto||!vaiAbrir.current)return;vaiAbrir.current=false;
  // reabrir logo depois de fechar: a caixa ainda tem a altura zero do fechar — sai antes de medir a altura natural
  const el=caixa.current;if(el){el.removeAttribute("data-closing");el.removeAttribute("style")}
  pararDeAbrir.current=abrirAltura(el)},[aberto]);
React.useLayoutEffect(()=>()=>pararDeAbrir.current?.(),[]);
const alternar=()=>{
  if(!aberto){vaiAbrir.current=true;setAberto(true);return}
  pararDeAbrir.current?.();pararDeAbrir.current=null;
  fecharAltura(caixa.current,()=>setAberto(false));
};
const direita=useDirection()==="rtl";
const dobra=!!item.collapsible&&!ctx.collapsed;
const acao=item.action!=null&&!ctx.collapsed;
const nome=dobra
?<button id={lid} type="button" className="sidebar-group-label sidebar-group-toggle" aria-expanded={aberto} aria-controls={lid+"-lista"} onClick={alternar}><span>{item.label}</span><Icon name={aberto?"caret-down":direita?"caret-left":"caret-right"} size="sm" className="sidebar-group-caret"/></button>
:<p id={lid} className={cx("sidebar-group-label",ctx.collapsed&&"sr-only")}>{item.label}</p>;
const lista=sidebarList(filhos,ctx,false,lid);
return <li>
{acao||dobra?<div className="sidebar-group-head">{nome}{acao&&<span className="sidebar-group-action">{item.action}</span>}</div>:nome}
{dobra?<div ref={caixa} id={lid+"-lista"} className="sidebar-group-list" hidden={!aberto}>{lista}</div>:lista}
</li>}
// `variant` entrou em 18/08/2026, e nasceu com o PADRÃO TROCADO: a lateral virou rente para todo
// mundo. O Victor separou as duas coisas em 20/08/2026 — a exceção que ele abriu é para a lateral
// PODER ser rente, não para a Aurea deixar de flutuar: "o nosso vai ser tudo flutuante mas isso
// não impede da gente ter outras variações para as pessoas que nos acharem no npm usarem".
// Então `floating` é o padrão (o desenho da `0.3.0`, que segue publicado sem quebra) e `flush` é a
// variante — a ÚNICA exceção à caixa flutuante desta casa, medida em quatro aplicativos que rodam
// na mão, um deles o painel da própria referência de desenho. Ver ADR-0034.
// `plain` (0.32.0): a lateral SEM CAIXA — sem fundo, sem linha, sem sombra —, com o lugar e a altura da
// flutuante. É a coluna "On this page" da documentação da referência, os itens soltos na página.
export type SidebarVariant="floating"|"flush"|"plain";
// `scrollbar` (0.32.0): `hover`, o padrão, é a barra da documentação da referência — clara, invisível
// parada, e de volta com o ponteiro em cima, com o foco dentro, e sempre em tela de toque (o Victor,
// 13/10/2026: "pode alterar o atual para ser claro e sumir a rolagem"). `visible` é o desenho de
// antes, a barra sempre à vista, para quem precisa dela o tempo todo.
export type SidebarScrollbar="hover"|"visible";
// A GAVETA FECHA AO ESCOLHER (A-06, 23/09/2026). Abaixo de lg a lateral do `AppShell` é popover,
// e a biblioteca a abria e NUNCA a fechava por código: `hidePopover` tinha zero ocorrências. O
// usuário tocava "Relatórios", a página trocava por baixo e a gaveta ficava na frente dela. Duas das
// referências de desenho e o guia de gaveta do iOS fecham ao escolher. O fechamento mora NA LATERAL, e não no
// item, para valer também para a navegação que o consumidor escreve e passa como `children` — o
// catálogo é um desses. Fora do popover (desktop, lateral solta) o teste de `:popover-open` falha e
// nada acontece. O `try` é porque `:popover-open` é seletor desconhecido em motor antigo, e lá o
// `matches` lança em vez de devolver falso.
function fecharGavetaAoEscolher(e:React.MouseEvent<HTMLElement>){
  if(e.defaultPrevented)return;
  const gaveta=e.currentTarget;
  const alvo=(e.target as Element|null)?.closest?.("a[href], .sidebar-item");
  if(!alvo||!gaveta.contains(alvo))return;
  try{if(gaveta.matches(":popover-open"))gaveta.hidePopover()}catch{/* motor sem popover: não há gaveta */}
}
// `placement` (0.32.0, DOC-01): de que lado da tela a lateral mora — `left` (o padrão) ou `right`, o
// nome de uma das referências da fila (a principal não tem moldura de página). Na direita, o fio da
// lateral encostada passa para o outro lado. É a coluna "Nesta página" do `AppShell` (`aside`).
export type SidebarPlacement="left"|"right";
// O TOPO E O PÉ FIXOS (4-C, o item 107 — as quinze laterais aprovadas pelo Victor em 21/10/2026, e o PV-15 de um
// segundo app). `header` e `footer` ficam presos; só o meio (a lista e o que vier em `children`) rola. Sem eles, a
// lateral continua a caixa de sempre — o mesmo HTML. As partes que moram neles (`Sidebar.Brand`, `Sidebar.User`,
// `Sidebar.Nav`, `Sidebar.Show`) sabem se a lateral está recolhida por este contexto, interno: o estado de recolher
// com gancho, para o app, é o 4-B.
const SidebarContext=React.createContext<{collapsed:boolean;current?:string}>({collapsed:false});
// DENTRO DE UMA LATERAL (o lote 156): a `Sidebar` liga para os filhos. A de dentro (a que o app põe na `navigation` do shell)
// não entra no estado do provedor — nem o `id`, nem o recolhido. Antes, ela pegava o `aurea-shell-nav` (dois no documento) e
// recolhia junto. (A coluna da direita do `AppShell` caía no mesmo defeito; o shell passa a ela o `id` e o `collapsed`.)
const DentroDeUmaLateral=React.createContext(false);
// OS JEITOS DE RECOLHER (4-A, as quinze laterais). `icon`, o padrão: a trilha de ícones de sempre. `capsule`: a trilha com o
// canto de cápsula (as 3, 5, 9, 10 e 14 das quinze). `offcanvas`: recolhida, a lateral sai da tela no computador (as 2 e 4) —
// o nome da referência, que tem os mesmos `icon` e `offcanvas`.
export type SidebarCollapsible="icon"|"capsule"|"offcanvas";
// O ITEM ATUAL (4-H, o item 101 — o Victor, 21/10/2026: "Manter 1, e criar tambem 2, 3, 4, 5 como alternativas"). `brand`, o
// padrão de hoje: no claro, o botão primário; no escuro, a cápsula com a letra amarela e o fio. `segment`: a cápsula da aba
// escolhida (`--segment` + `--shadow-sm`, ADR-0059), a letra na cor do texto, sem fio — o item atual da documentação da
// referência. `segment-dot` e `segment-line`: a mesma, com o ponto amarelo antes do nome ou o fio amarelo embaixo. `subtle`:
// só o cinza, sem cor de marca.
export type SidebarIndicator="brand"|"segment"|"segment-dot"|"segment-line"|"subtle";
// O ESTADO DA LATERAL FORA DO `AppShell` (4-B, 25/10/2026). A referência põe o estado num provedor (aberta ou recolhida,
// controlado ou não), com um gancho e o atalho Ctrl+B (Cmd+B no Mac). Aqui é a parte `Sidebar.Provider`, e o `AppShell` a
// usa por dentro: o `Sidebar.Toggle` e o `useSidebar` funcionam nos dois.
export interface SidebarState{
  /** Recolhida agora. */
  collapsed:boolean;
  setCollapsed:(collapsed:boolean)=>void;
  toggle:()=>void;
  /** O jeito de recolher que o provedor passa à lateral. */
  collapsible:SidebarCollapsible;
  /** O `id` da lateral: o botão de recolher aponta para ela (`aria-controls`). */
  id:string}
const SidebarStateContext=React.createContext<SidebarState|null>(null);
/** O estado da lateral: dentro de um `Sidebar.Provider` ou de um `AppShell` com `sidebarCollapsible`. Fora deles, `null`. */
export function useSidebar():SidebarState|null{return React.useContext(SidebarStateContext)}
// O ATALHO, como o da referência: Ctrl+B, e Cmd+B no Mac. A DIVERGÊNCIA, com o motivo: na referência ele vale até dentro de um
// campo, e rouba o negrito de quem escreve num editor; aqui ele não age onde se digita.
const ONDE_SE_DIGITA="input,textarea,select,[contenteditable]:not([contenteditable=false])";
function SidebarProvider({collapsed,defaultCollapsed=false,onCollapsedChange,collapsible="icon",shortcut=true,id,children}:{
  /** Recolhida (controlado). */
  collapsed?:boolean;defaultCollapsed?:boolean;onCollapsedChange?:(collapsed:boolean)=>void;
  /** O jeito de recolher (4-A). Padrão: `icon`, a trilha. */
  collapsible?:SidebarCollapsible;
  /** O atalho Ctrl+B (Cmd+B no Mac). Padrão: ligado, como na referência. */
  shortcut?:boolean;
  /** O `id` da lateral. Sem ele, um gerado. */
  id?:string;children?:ReactNode}){
const [interno,setInterno]=React.useState(defaultCollapsed);
const controlado=collapsed!==undefined;
const valor=controlado?!!collapsed:interno;
const gerado=React.useId();
const aviso=useRef(onCollapsedChange);aviso.current=onCollapsedChange;
const setCollapsed=React.useCallback((v:boolean)=>{if(!controlado)setInterno(v);aviso.current?.(v)},[controlado]);
const toggle=React.useCallback(()=>setCollapsed(!valor),[setCollapsed,valor]);
const alternar=useRef(toggle);alternar.current=toggle;
React.useEffect(()=>{
  if(!shortcut||typeof window==="undefined")return;
  const f=(e:KeyboardEvent)=>{
    if(e.defaultPrevented||e.altKey||e.shiftKey||!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=="b")return;
    if((e.target as Element|null)?.closest?.(ONDE_SE_DIGITA))return;
    e.preventDefault();alternar.current();
  };
  window.addEventListener("keydown",f);
  return()=>window.removeEventListener("keydown",f);
},[shortcut]);
const estado=React.useMemo(()=>({collapsed:valor,setCollapsed,toggle,collapsible,id:id??"aurea-sidebar"+gerado.replace(/:/g,"")}),[valor,setCollapsed,toggle,collapsible,id,gerado]);
return <SidebarStateContext.Provider value={estado}>{children}</SidebarStateContext.Provider>}
// O BOTÃO DE RECOLHER EM QUALQUER LUGAR (4-B). `icon`: o botão de ícone das quinze (o desenho de lateral, sem fundo) — ao lado
// do título (1 e 12) ou dentro da lateral, ao lado da marca (13 a 15). `item`: uma linha da lista, "Recolher o menu", no pé da
// lateral (a 11). Fora de um provedor, não desenha nada.
// O `variant` aqui é o jeito do botão ("icon" ou "item"); a aparência é sempre a do botão fantasma, como o das quinze.
// O que o botão de recolher NÃO aceita (a auditoria da Codex; o Victor, 10/12/2026: "Tirar do tipo nos dois"): ele é um botão
// que recolhe a lateral — não é link (`href`, `target`, `rel`, `download`), não ocupa a largura nem cresce na fileira
// (`fullWidth`, `grow`, `keepWidth`) e não fica ocupado (`loading`). O `AppShell.SidebarToggle` usa a mesma lista.
type ForaDoBotaoDeRecolher="href"|"target"|"rel"|"download"|"fullWidth"|"grow"|"keepWidth"|"loading";
function SidebarToggle({variant="icon",className,onClick,...props}:Omit<IconButtonProps,"icon"|"label"|"variant"|"children"|ForaDoBotaoDeRecolher>&{variant?:"icon"|"item"}){
const estado=React.useContext(SidebarStateContext);
const {collapsed}=React.useContext(SidebarContext);
const s=useAureaStrings();
if(!estado)return null;
const rotulo=estado.collapsed?s.sidebarExpand:s.sidebarCollapse;
const comum={"aria-expanded":!estado.collapsed,"aria-controls":estado.id,onClick:(e:React.MouseEvent<HTMLButtonElement>)=>{onClick?.(e);if(!e.defaultPrevented)estado.toggle()}};
if(variant==="item"){
  // A linha é um botão do HTML: o que só o `IconButton` entende (tamanho, aparência, ocupado) não passa para ele.
  const {size:_t,appearance:_a,tone:_o,leadingIcon:_li,trailingIcon:_ti,quiet:_q,render:_r,share:_s,kbd:_k,...html}=props;
  const linha=<button type="button" {...html} {...comum} className={cx("sidebar-item","sidebar-toggle-item",className)}><Icon name="sidebar-simple"/><span className={cx("sidebar-label",collapsed&&"sr-only")}>{rotulo}</span></button>;
  return collapsed?<Tooltip content={rotulo} side="right">{linha}</Tooltip>:linha;
}
return <IconButton {...props} {...comum} className={cx("sidebar-collapse-trigger",className)} icon="sidebar-simple" label={rotulo}/>}
// A TRILHA DAS SEÇÕES E O PAINEL (4-F e 4-G, 25/10/2026 — as 6 e 7 das quinze). Com `panel`, os itens do primeiro nível são
// SEÇÕES: a trilha mostra o ícone de cada uma, e a lista da seção mora num painel. `docked` (a 6): o painel fica ao lado da
// trilha, e recolher a lateral esconde só o painel. `overlay` (a 7): o painel abre POR CIMA, ao lado do ícone, numa janelinha
// que segura o foco e fecha com o Esc ou com um clique fora (a janelinha da Aurea, o motor dela). A referência faz a 6 com duas
// laterais lado a lado (a trilha que escolhe e a lista da escolhida); a 7 não tem nela — vem da bancada das quinze.
// A seção da página atual leva `aria-current="true"` (a "atual de um conjunto"), e não `page`: ela não é a página.
const contem=(it:SidebarItem,id?:string):boolean=>!!id&&(it.id===id||!!it.items?.some(f=>f!=="separator"&&contem(f,id)));
function SidebarSectionButton({sec,ctx,aberta,painelId,onEscolher,recolhida}:{sec:SidebarItem;ctx:SidebarCtx;aberta:boolean;painelId:string;onEscolher:()=>void;recolhida:boolean}){
return <Tooltip content={sec.label} side="right"><button type="button" className="sidebar-item" aria-current={contem(sec,ctx.current)?"true":undefined} aria-expanded={!recolhida&&aberta} aria-controls={painelId} onClick={onEscolher}>
{sec.avatar?<Avatar src={sec.avatar.src} fallback={sec.avatar.fallback} className="sidebar-avatar"/>:sec.icon&&<Icon name={sec.icon} weight={contem(sec,ctx.current)?"fill":undefined}/>}<span className="sidebar-label sr-only">{sec.label}</span></button></Tooltip>}
function SidebarSectionFlyout({sec,ctx}:{sec:SidebarItem;ctx:SidebarCtx}){
const portal=usePortalContainer();
const atual=contem(sec,ctx.current);
const tituloId=React.useId();
return <BasePopover.Root>
<Tooltip content={sec.label} side="right"><BasePopover.Trigger render={<button type="button" className="sidebar-item" aria-current={atual?"true":undefined}/>}>
{sec.avatar?<Avatar src={sec.avatar.src} fallback={sec.avatar.fallback} className="sidebar-avatar"/>:sec.icon&&<Icon name={sec.icon} weight={atual?"fill":undefined}/>}<span className="sidebar-label sr-only">{sec.label}</span></BasePopover.Trigger></Tooltip>
<BasePopover.Portal container={portal}><BasePopover.Positioner className="positioner" side="right" align="start" sideOffset={8}><BasePopover.Popup className="popover sidebar-flyout" aria-labelledby={tituloId}>
<p id={tituloId} className="sidebar-panel-title">{sec.label}</p>
<nav className="sidebar-nav" aria-labelledby={tituloId}>{sidebarList(sec.items??[],{...ctx,collapsed:false})}</nav>
</BasePopover.Popup></BasePopover.Positioner></BasePopover.Portal>
</BasePopover.Root>}
// A LATERAL DOBRA COM MOLA (o lote 136, o 1.0-G): recolher e abrir não pulam — a largura anda da de antes à nova com a mola
// suave. Dentro do `AppShell` quem anda é a coluna da grade (o conteúdo ao lado acompanha); solta, a própria lateral. Durante
// a troca, o que passa da borda da lateral fica escondido (o recorte do lado de dentro), e a sombra continua. A forma
// `offcanvas` sai da tela de uma vez (ela some, não dobra). Na primeira vez, e com menos movimento, nada se move.
function useLateralQueDobra(aside:React.RefObject<HTMLElement|null>,recolhida:boolean,ativo:boolean,direita:boolean){
  const antes=useRef<{w:number;grade:string|null}|null>(null);
  const ultima=useRef(recolhida);
  if(recolhida!==ultima.current){ultima.current=recolhida;const el=aside.current;
    const pai=el?.parentElement?.classList.contains("app-shell")?el.parentElement:null;
    antes.current=el?{w:el.getBoundingClientRect().width,grade:pai?getComputedStyle(pai).gridTemplateColumns:null}:null}
  React.useLayoutEffect(()=>{
    const velho=antes.current;antes.current=null;
    const el=aside.current;if(!velho||!el||!ativo||!velho.w||!podeAnimar(el))return;
    const t=molaDoToken(el,"smooth");if(!t)return;
    const w=el.getBoundingClientRect().width;if(!w||Math.abs(w-velho.w)<0.5)return;
    const pai=el.parentElement?.classList.contains("app-shell")?el.parentElement:null;
    const folga="calc(var(--space-4) * -1)";
    el.style.clipPath=direita?`inset(${folga} ${folga} ${folga} 0)`:`inset(${folga} 0 ${folga} ${folga})`;
    const a=pai&&velho.grade?pai.animate([{gridTemplateColumns:velho.grade},{gridTemplateColumns:getComputedStyle(pai).gridTemplateColumns}],t)
      :el.animate([{inlineSize:`${velho.w}px`},{inlineSize:`${w}px`}],t);
    const fim=()=>{el.style.removeProperty("clip-path");if(!el.getAttribute("style"))el.removeAttribute("style")};
    a.finished.then(fim,fim);
    return ()=>a.cancel();
  },[recolhida]);
}
// A LARGURA DA BARRA DO MEIO (09/12/2026, o Victor: "pode, conserte os três"). Com o topo e o pé fixos, quando o meio
// (`.sidebar-body`) rola, a barra tira lugar dele, e a lista acabava antes da caixa da pessoa. A lateral mede o que a barra
// ocupa (a largura do meio menos a de dentro) e escreve em `--sidebar-scrollbar`; o CSS recua o topo e o pé o mesmo tanto.
// Sem rolar (ou recolhida, onde a barra não ocupa lugar), a medida é 0 e a propriedade sai.
function useBarraDoMeio(aside:React.RefObject<HTMLElement|null>,ligado:boolean){
  React.useEffect(()=>{
    const el=aside.current;if(!ligado||!el||typeof ResizeObserver==="undefined")return;
    const meio=el.querySelector<HTMLElement>(":scope > .sidebar-body");if(!meio)return;
    const medir=()=>{const w=meio.offsetWidth-meio.clientWidth;
      if(w>0)el.style.setProperty("--sidebar-scrollbar",`${w}px`);else el.style.removeProperty("--sidebar-scrollbar")};
    const ro=new ResizeObserver(medir);ro.observe(meio);medir();
    return()=>{ro.disconnect();el.style.removeProperty("--sidebar-scrollbar")};
  },[ligado]);
}
/** A ordem dos itens da lateral, numa linha (os ids, os de dentro também): muda quando o app reordena, tira ou põe um item. */
const ordemDosItens=(items:SidebarEntry[]|undefined):string=>(items??[]).map(e=>e==="separator"?"|":`${e.id}(${ordemDosItens(e.items)})`).join(",");
export function Sidebar({items,current,collapsed,collapsible,indicator="brand",panel,contrast=false,variant="floating",side,placement:placementAntigo,scrollbar="hover",label,header,footer,children,className,onClick,id,...props}:HTMLAttributes<HTMLElement>&RefAttributes<HTMLElement>&{items?:SidebarEntry[];current?:string;collapsed?:boolean;variant?:SidebarVariant;
  /** De que lado da tela a lateral mora: `left` (o padrão) ou `right`. O mesmo nome do `Drawer`. */
  side?:SidebarPlacement;
  /** @deprecated Use `side`. Continua valendo; com os dois, vale o `side`. */
  placement?:SidebarPlacement;scrollbar?:SidebarScrollbar;label?:string;
  /** O jeito de recolher (4-A): `icon` (a trilha, o padrão), `capsule` (a trilha em cápsula) ou `offcanvas` (sai da tela).
   *  Dentro de um `Sidebar.Provider`, vem dele. */
  collapsible?:SidebarCollapsible;
  /** O desenho do item atual (4-H): `brand` (o de hoje), `segment`, `segment-dot`, `segment-line` ou `subtle`. */
  indicator?:SidebarIndicator;
  /** A trilha das seções com o painel (4-F e 4-G): os itens do primeiro nível viram seções, e a lista da seção mora num
   *  painel — `docked`, ao lado da trilha (recolher esconde só o painel), ou `overlay`, por cima, ao lado do ícone. */
  panel?:"docked"|"overlay";
  /** A lateral de contraste (MNT-36): escura nas duas telas. Leva o tema escuro por dentro, como o `Card variant="contrast"`;
   *  numa página clara, o fundo é o cartão do escuro; numa página escura, mais escuro que a página. */
  contrast?:boolean;
  /** O topo fixo (4-C): a marca do app (`Sidebar.Brand`), a busca. Não rola com a lista. */
  header?:ReactNode;
  /** O pé fixo (4-C): a pessoa e o sair (`Sidebar.User`), a lista curta (`Sidebar.Nav`), o cartão de destaque. Não rola com a lista. */
  footer?:ReactNode}){
const s=useAureaStrings();
const baseId=React.useId();
// Dentro de um provedor, a lateral segue o estado dele; a prop escrita ganha (quem escreveu as duas quis a prop). A de dentro de
// outra lateral fica fora dele (o lote 156). A da direita segue o provedor como qualquer outra — uma lateral só, à direita, é a
// principal do app; a coluna da direita do `AppShell` é que diz `collapsed={false}` e o `id` dela.
const doProvedor=React.useContext(SidebarStateContext);
const aninhada=React.useContext(DentroDeUmaLateral);
const estado=aninhada?null:doProvedor;
const recolhida=collapsed??estado?.collapsed??false;
const forma=collapsible??estado?.collapsible??"icon";
const meu=useRef<HTMLElement|null>(null);
const placement=side??placementAntigo??"left";
useLateralQueDobra(meu,recolhida,forma!=="offcanvas",placement==="right");
// O `ref` do app continua chegando (em React 19 ele é prop comum, e o `...props` o traria por cima do nosso): os dois são
// atendidos aqui, como no `TableOfContents`.
const refDele=(props as {ref?:React.Ref<HTMLElement>}).ref;
const juntarRef=(n:HTMLElement|null)=>{meu.current=n;if(typeof refDele==="function")refDele(n);else if(refDele)(refDele as React.RefObject<HTMLElement|null>).current=n};
const lista=items&&items.length>0&&<nav className="sidebar-nav" aria-label={label??s.sidebarLabel}>{sidebarList(items,{current,collapsed:recolhida})}</nav>;
const partes=header!=null||footer!=null;
const contexto=React.useMemo(()=>({collapsed:recolhida,current}),[recolhida,current]);
const secoes=panel?(items??[]).filter((it):it is SidebarItem=>it!=="separator"):[];
const [escolhida,setEscolhida]=React.useState<string|undefined>(()=>secoes.find(x=>contem(x,current))?.id??secoes[0]?.id);
const naTrilha=React.useMemo(()=>({collapsed:true,current}),[current]);
// O TÍTULO SOBE PARA O NOME DA SEÇÃO (o lote 149): no painel ao lado da trilha, trocar de seção faz o título novo subir do
// borrão, com a mola suave, em vez de trocar parado.
const tituloDoPainel=useRef<HTMLParagraphElement|null>(null);
useSobeQuandoMuda(tituloDoPainel,panel?(secoes.find(x=>x.id===escolhida)??secoes[0])?.id:undefined);
// OS ITENS REORDENAM COM MOVIMENTO (o lote 149: os favoritos que o app reordena, o item que entra): quando a lista muda, cada
// item que ficou anda do lugar de antes ao novo com a mola firme, e o que chega aparece no lugar.
useLinhasQueDeslizam(meu,ordemDosItens(items),".sidebar-list > li");
useBarraDoMeio(meu,partes&&!panel);
if(panel){
  const secao=secoes.find(x=>x.id===escolhida)??secoes[0];
  const painelId=baseId.replace(/:/g,"")+"-painel";
  const ctxTrilha={current,collapsed:true};
  const trilha=<nav className="sidebar-nav" aria-label={label??s.sidebarLabel}><ul className="sidebar-list">{secoes.map(sec=><li key={sec.id}>{panel==="overlay"
    ?<SidebarSectionFlyout sec={sec} ctx={ctxTrilha}/>
    :<SidebarSectionButton sec={sec} ctx={ctxTrilha} aberta={sec.id===secao?.id} painelId={painelId} recolhida={recolhida} onEscolher={()=>{setEscolhida(sec.id);if(recolhida)estado?.setCollapsed(false)}}/>}</li>)}</ul></nav>;
  return <aside id={id??estado?.id} className={cx("sidebar",variant!=="floating"&&`sidebar-${variant}`,`sidebar-panel-${panel}`,contrast&&"sidebar-contrast",recolhida&&"sidebar-collapsed",indicator!=="brand"&&`sidebar-indicator-${indicator}`,placement==="right"&&"sidebar-right",scrollbar==="visible"&&"sidebar-scrollbar-visible",className)} data-placement={placement} {...(contrast?{"data-theme":"dark"}:null)} onClick={e=>{onClick?.(e);fecharGavetaAoEscolher(e)}} {...props} ref={juntarRef}>
  <div className="sidebar-rail-box"><DentroDeUmaLateral.Provider value={true}><SidebarContext.Provider value={naTrilha}>{header!=null&&<div className="sidebar-header">{header}</div>}<div className="sidebar-body">{trilha}{children}</div>{footer!=null&&<div className="sidebar-footer">{footer}</div>}</SidebarContext.Provider></DentroDeUmaLateral.Provider></div>
  {panel==="docked"&&secao&&<div className="sidebar-panel" id={painelId} hidden={recolhida}><p ref={tituloDoPainel} className="sidebar-panel-title" id={painelId+"-titulo"}>{secao.label}</p><nav className="sidebar-nav" aria-labelledby={painelId+"-titulo"}>{sidebarList(secao.items??[],{current,collapsed:false})}</nav></div>}
  </aside>;
}
return <aside id={id??estado?.id} className={cx("sidebar",variant!=="floating"&&`sidebar-${variant}`,contrast&&"sidebar-contrast",recolhida&&"sidebar-collapsed",forma!=="icon"&&`sidebar-collapse-${forma}`,indicator!=="brand"&&`sidebar-indicator-${indicator}`,placement==="right"&&"sidebar-right",scrollbar==="visible"&&"sidebar-scrollbar-visible",partes&&"sidebar-with-parts",className)} data-placement={placement} {...(contrast?{"data-theme":"dark"}:null)} onClick={e=>{onClick?.(e);fecharGavetaAoEscolher(e)}} {...props} ref={juntarRef}>
<DentroDeUmaLateral.Provider value={true}><SidebarContext.Provider value={contexto}>
{partes
?<>{header!=null&&<div className="sidebar-header">{header}</div>}<div className="sidebar-body">{lista}{children}</div>{footer!=null&&<div className="sidebar-footer">{footer}</div>}</>
:<>{lista}{children}</>}
</SidebarContext.Provider></DentroDeUmaLateral.Provider>
</aside>}
// As partes moram LOGO DEPOIS da lateral (as funções sobem no módulo): assim a leitura do check 46 alcança, a partir da
// `Sidebar`, os ícones fixos delas — o `sidebar-simple` do `Sidebar.Toggle` ficava sem ficha que o alcançasse.
Sidebar.Brand=SidebarBrand;
Sidebar.User=SidebarUser;
Sidebar.Nav=SidebarNav;
Sidebar.Show=SidebarShow;
Sidebar.Provider=SidebarProvider;
Sidebar.Toggle=SidebarToggle;
/** A marca do app no topo da lateral: o `logo` (a letra, o desenho, a imagem), o nome e o subtítulo. `variant="tile"` (o
 *  padrão, a 11 das quinze) põe o logo num quadrinho na cor primária; `plain` (da 8 à 10) é o desenho solto e o nome
 *  grande. Recolhida, fica só o logo. */
// `action` (o bloco 2, 0.44.0): o botão de recolher ao lado da marca, dentro da lateral (as 13, 14 e 15 das quinze) — o mesmo
// lugar que a `Sidebar.User` dá ao "sair". Recolhida, ele desce para baixo do logo.
function SidebarBrand({logo,name,description,variant="tile",action,className,...props}:Omit<HTMLAttributes<HTMLDivElement>,"children">&{logo:ReactNode;name:ReactNode;description?:ReactNode;variant?:"tile"|"plain";
  /** Uma ação ao lado da marca: o `Sidebar.Toggle`. Recolhida, ela desce para baixo do logo. */
  action?:ReactNode}){
const {collapsed}=React.useContext(SidebarContext);
return <div className={cx("sidebar-brand",variant==="plain"&&"sidebar-brand-plain",action!=null&&"sidebar-brand-with-action",className)} {...props}>
<span className="sidebar-brand-logo" aria-hidden="true">{logo}</span>
<span className={cx("sidebar-brand-text",collapsed&&"sr-only")}><strong className="sidebar-brand-name">{name}</strong>{description!=null&&<span className="sidebar-brand-description">{description}</span>}</span>
{action}
</div>}
/** A pessoa no pé da lateral, numa caixinha: a foto (`avatar`), o nome, o papel e a ação (o sair). Recolhida, a foto e a ação, empilhadas. */
function SidebarUser({avatar,name,description,action,className,...props}:Omit<HTMLAttributes<HTMLDivElement>,"children">&{avatar:ReactNode;name:ReactNode;description?:ReactNode;action?:ReactNode}){
const {collapsed}=React.useContext(SidebarContext);
return <div className={cx("sidebar-user",className)} {...props}>
{avatar}
<span className={cx("sidebar-user-text",collapsed&&"sr-only")}><strong className="sidebar-user-name">{name}</strong>{description!=null&&<span className="sidebar-user-description">{description}</span>}</span>
{action}
</div>}
/** Uma segunda lista com a pele da lateral (a do pé: Suporte, Ajustes). `label` é obrigatório: duas listas com o mesmo nome confundem o leitor de tela. */
function SidebarNav({items,current,label,className,...props}:Omit<HTMLAttributes<HTMLElement>,"children">&{items:SidebarEntry[];current?:string;label:string}){
const ctx=React.useContext(SidebarContext);
return <nav className={cx("sidebar-nav",className)} aria-label={label} {...props}>{sidebarList(items,{current:current??ctx.current,collapsed:ctx.collapsed})}</nav>}
/** O que só aparece com a lateral aberta (`when="expanded"`: a busca, o cartão de destaque) ou só recolhida (`when="collapsed"`: o botão da lupa). */
function SidebarShow({when,children}:{when:"expanded"|"collapsed";children?:ReactNode}){
const {collapsed}=React.useContext(SidebarContext);
return (when==="collapsed")===collapsed?<>{children}</>:null}
// ── NAVEGAÇÃO INFERIOR ────────────────────────────────────────────────────────────────
// A lacuna ESTRUTURAL medida no `CONSUMIDOR-1.md` §4.1: `Topbar` e `Sidebar` são
// vocabulário de DESKTOP, e aplicativo não navega assim.
//
// `SidebarItem` DE NOVO, e não um tipo novo: a MESMA lista alimenta a lateral no desktop e
// a barra no telefone. Um `BottomNavItem` obrigaria o consumidor a manter duas listas do
// mesmo menu, e listas gêmeas divergem — é o defeito, não a conveniência. Sublista (`items`)
// é IGNORADA aqui: barra inferior é plana, e nível dois dentro de um alvo de toque não
// existe em referência nenhuma.
//
// NÃO É `Tabs`, e a distinção é a decisão: aba troca PAINEL dentro da página, barra inferior
// troca de PÁGINA. Dar `role="tablist"` a um menu faz o leitor de tela prometer setas que não
// levam a lugar nenhum. Foi o que uma das referências evita por baixo (a dela é `<div>` de botões) e o que
// outra escreve por cima: o contêiner é landmark `<nav>`, o item é link.
// TECLADO: o mesmo do `Sidebar`, pela mesma razão — não há padrão APG para navegação de
// site. Link em `<nav>`, ordem de Tab nativa, `aria-current="page"` no atual.
// A GRAMÁTICA, reescrita em 20/08/2026 pela auditoria de UI/UX que o Victor encomendou.
//
// O achado dela é ESTRUTURAL, não estético: `flat`, `surface`, `pill` e `dock` não derivavam de
// uma gramática só. Cada uma dizia "esta é a página atual" com uma linguagem diferente — cor,
// cápsula cinza, bloco amarelo, círculo — e duas escondiam o rótulo. Trocar de variante trocava
// o modelo mental do componente, não a forma dele.
//
// Agora são DOIS EIXOS que se combinam, e cada um responde uma pergunta só:
//   `variant`   — onde a BARRA fica: `floating` (pílula solta) ou `edge` (encostada, fio em cima).
//   `indicator` — que FORMA marca o item atual. A semântica é sempre a mesma: ouro.
//
// Os sete indicadores são as sete telas que o Victor desenhou em 20/08/2026, e a `edge` com
// `indicator="none"` é a que ele marcou como **Recommended**.
//
// O RÓTULO NÃO SOME MAIS EM NENHUM DOS SETE. Era o achado 6/7 da auditoria e é o que as sete
// telas mostram: rótulo em todo item, sempre. `dock` escondia todos e `pill` escondia os
// inativos — ícone sozinho só serve quando o símbolo é inequívoco, e `Tasks`/`Reports`/`Team`
// não são. Quem quiser barra só de ícone hoje passa `label` com `.sr-only` no próprio conteúdo;
// não é o componente que decide apagar o nome do destino.
//
// OS QUATRO NOMES ANTIGOS CONTINUAM ACEITOS e mapeiam para o par novo, como o `pressed` do
// Button na ADR-0032: quebrar assinatura publicada sem aviso é o defeito, não a limpeza.
//   flat -> edge/none · surface -> floating/circle · pill -> floating/pill · dock -> floating/circle
export type BottomNavVariant="floating"|"edge";
// `capsule` e `expand` entraram em 03/10/2026, da bancada do Victor: a cápsula amarela só atrás do
// ícone (o modelo de uma das referências de desenho) e o item escolhido que vira cápsula com o nome ao lado.
export type BottomNavIndicator="none"|"subtle"|"pill"|"circle"|"circle-raised"|"circle-bold"|"circle-outline"|"capsule"|"expand";
// A LARGURA É UM TERCEIRO EIXO, e não um nome de variant — R-08, 24/09/2026 (*"ficou super
// largo"*). `content` põe a pílula do tamanho das abas, no centro. Vale só quando a barra flutua:
// a `edge` encosta na borda e continua da largura da tela.
export type BottomNavWidth="full"|"content";
// A COR DO ITEM ATUAL é o quarto eixo (ADR-0084, 27/10/2026): o `indicator` escolhe a FORMA, o `currentStyle` a COR.
// Treze estilos aprovados pelo Victor em 26/10/2026, todos na barra flutuante e na fixa: `current` (o de sempre, o padrão),
// `neutral`, `contrast`, `brand`, `ring`, `plain`; com amarelo e branco, `brand-white` (reprova a WCAG: o branco no amarelo
// mede 1,91:1 — aprovado sabendo disso), `white-ring` e `brand-gradient` (o degradê); e a
// barra inteira amarela, `bar-ink`, `bar-ring`, `bar-plain` e `bar-light`. Vai como `data-current-style`.
export type BottomNavCurrentStyle="current"|"neutral"|"contrast"|"brand"|"ring"|"plain"|"brand-white"|"white-ring"|"brand-gradient"|"bar-ink"|"bar-ring"|"bar-plain"|"bar-light";
/** @deprecated Os quatro nomes de 17/08/2026. Use `variant` + `indicator`. */
export type BottomNavVariantLegacy="flat"|"surface"|"pill"|"dock";
// UM nome para a união dos dois, e não é cosmética: o extrator da superfície resolve alias em
// CADEIA e não uma UNIÃO de dois aliases, então `BottomNavVariant|BottomNavVariantLegacy` na prop
// saía como "nenhuma união literal" e o check 14 não tinha o que comparar com a ficha. Com um
// nome só, os seis valores aparecem — e o alias diz, por si, que o conjunto é atual + legado.
export type BottomNavVariantAny=BottomNavVariant|BottomNavVariantLegacy;
const LEGADO:Record<BottomNavVariantLegacy,[BottomNavVariant,BottomNavIndicator]>={
flat:["edge","none"],surface:["floating","circle"],pill:["floating","pill"],dock:["floating","circle"]};
export function BottomNav({items,current,variant="floating",indicator="none",width="full",label,currentStyle,className,...props}:HTMLAttributes<HTMLElement>&RefAttributes<HTMLElement>&{items:SidebarEntry[];current?:string;variant?:BottomNavVariantAny;indicator?:BottomNavIndicator;width?:BottomNavWidth;label?:string;currentStyle?:BottomNavCurrentStyle}){
const s=useAureaStrings();
const [layout,marca0]=variant in LEGADO?LEGADO[variant as BottomNavVariantLegacy]:[variant as BottomNavVariant,indicator];
// O indicador explícito ganha do que o nome legado implica: quem escreveu os dois quis os dois.
const ind=indicator!=="none"?indicator:marca0;
return <nav className={cx("bottom-nav",layout==="edge"&&"bottom-nav-edge",layout!=="edge"&&width==="content"&&"bottom-nav-content",`bottom-nav-ind-${ind}`,className)} data-current-style={currentStyle} aria-label={label??s.bottomNavLabel} {...props}>
{/* A divisória da lateral (4-E) não existe na barra de baixo: a mesma lista serve às duas, e aqui ela é ignorada,
 como a sublista. */}
{items.filter((it):it is SidebarItem=>it!=="separator").map(it=>{
const ativo=it.id===current;
// O CONTADOR PENDURA NO ÍCONE, e é por isso que existe esta caixa. Pendurado no ITEM (a
// primeira versão), `50%` cai no meio do RÓTULO quando o item é linha — o Victor viu o número
// cobrir o nome inteiro em 17/08/2026. A pesquisa (uma das referências de desenho e os guias de
// barra de abas do iOS) diz a mesma coisa: canto superior do ÍCONE, encostando na borda dele, nunca sobre o
// texto. A caixa é o que dá ao contador um canto para se ancorar — e nos quatro indicadores
// redondos é ela que VIRA o círculo, com o rótulo embaixo, fora dele.
// `size="lg"` porque a proporção contra o contador foi medida: 24 para 16, razão 0,67.
// O item escolhido desenha o ícone CHEIO (ADR-0053).
const marca=<span className="bottom-nav-mark">
{it.icon&&<Icon name={it.icon} size="lg" weight={ativo?"fill":undefined}/>}
{it.badge!=null&&<span className="bottom-nav-badge">{it.badge}</span>}
</span>;
// O DISCO DO `circle-bold` é uma caixa DENTRO do item, em todos os itens (03/10/2026): quando o
// disco ERA o item escolhido, ele media 56 e os outros o conteúdo, e trocar de aba mudava a
// largura da barra. Agora o item mede o mesmo escolhido ou não; só a pintura muda.
// No `expand` o nome dos não escolhidos sai da TELA e fica para o leitor de tela: a `.sr-only`.
const corpo=<>{marca}<span className={cx("bottom-nav-label",ind==="expand"&&!ativo&&"sr-only")}>{it.label}</span></>;
const miolo=ind==="circle-bold"?<span className="bottom-nav-disc">{corpo}</span>:corpo;
// O ITEM INDISPONÍVEL (o AUD-1, grupo 2 — 27/11/2026, o Victor: *"Aprovo as quatro"*): o tipo sempre aceitou `disabled` e
// a barra o ignorava — o item ficava igual aos outros e navegava. Agora ele é a linha indisponível da `NavList` e da
// `Sidebar`: `<button aria-disabled>` (link desabilitado não existe em HTML), sem o toque, e continua no Tab, para quem usa
// teclado saber que ele existe. Apagado e com o cursor de proibido pelo CSS (`.bottom-nav-item[aria-disabled]`).
return it.disabled
?<button key={it.id} type="button" className="bottom-nav-item" aria-current={ativo?"page":undefined} aria-disabled="true">{miolo}</button>
:it.render
?<React.Fragment key={it.id}>{fundirRender(it.render,{className:"bottom-nav-item","aria-current":ativo?"page":undefined,onClick:juntarToque(it.onPress,it.onClick),children:miolo},"a")}</React.Fragment>
:it.href
?<a key={it.id} href={it.href} className="bottom-nav-item" aria-current={ativo?"page":undefined} onClick={juntarToque(it.onPress,it.onClick)}>{miolo}</a>
:<button key={it.id} type="button" className="bottom-nav-item" aria-current={ativo?"page":undefined} onClick={juntarToque(it.onPress,it.onClick)}>{miolo}</button>;
})}
</nav>}

// A LINHA DE LISTA TOCÁVEL — o §4.3 do `CONSUMIDOR-1.md`, a última lacuna do consumidor
// real. Ícone, rótulo, segunda linha opcional, valor opcional, e a seta que diz "isto abre".
//
// NÃO É `Sidebar` NEM `BottomNav`, e a distinção decidiu o desenho — sem ela isto seria o
// terceiro padrão paralelo de navegação, que o protocolo proíbe. Aqueles dois são CHROME de
// aplicativo: moram num `<nav>` e marcam a seção corrente com `aria-current="page"`. Este é
// CONTEÚDO dentro da página — a lista de destinos em que se ENTRA (a tela de ajustes). Por isso
// é um `<ul>` e NÃO um landmark: um terceiro `<nav>` na mesma tela só acrescenta ruído para quem
// navega por landmark, e numa lista em que se entra e se volta não há o que "estar corrente".
//
// E não é `DataList` (que é `<dl>`, termo e valor, e não se toca) nem `Table` (grade de dados) —
// a `DIRECTION.md` §3.2 separa os dois pelo comportamento, não pela aparência.
//
// A SEGUNDA LINHA veio da REFERÊNCIA, não da minha cabeça: o texto de item de lista de uma das referências
// tem um texto principal e um secundário, e tela de ajustes real usa as duas ("Notifications" / "Push, email").
// Das nove pastas de `Referencia/`, essa é a única com o componente maduro — o `base-ui`, que é o motor
// que já usamos, só tem `useCompositeListItem`, que é navegação de MENU por teclado e não isto.
//
// O QUE NÃO ENTROU dessa referência, pelo passo 5 do `BUILDING.md`: as props de densidade, de margem
// lateral, de alinhamento, de desligar a tipografia, de recuo, de foco automático e a do elemento
// polimórfico. As sete existem por causa do sistema de estilo e de densidade DELA; aqui a densidade é global e o
// elemento sai do `href`.
//
// A SETA SÓ APARECE EM LINHA QUE TEM DESTINO (`href`), e isto foi achado OLHANDO a página do
// catálogo em 18/08/2026: a linha "Sign out" saiu com seta, e seta promete que a linha ABRE algo —
// sair da conta não abre nada. O §4.3 do `CONSUMIDOR-1.md` pede "a seta que NAVEGA", e a
// única coisa que este componente sabe sobre navegar é o `href`. Linha de ação fica sem seta, que
// é o que tela de ajustes real faz. Sem prop para escolher: quem decide é o dado que já existe.
// Ela é decorativa e não precisa de `aria-hidden` escrito aqui — o `Icon` já emite o atributo no
// `<svg>`. E nunca é o alvo: o alvo é a linha INTEIRA, que é o que 2.5.8 mede.
//
// `disabled` deriva o ELEMENTO, e a forma NÃO é `disabled`: link desabilitado não existe em HTML,
// então linha indisponível é `<button>`. E o `<button>` leva `aria-disabled`, não o atributo —
// porque a medição de 13/08/2026 já está escrita no core (ao lado de `.btn:disabled`): `:disabled`
// TIRA o controle da ordem de foco e quem usa teclado nunca descobre que a linha existe.
// `aria-disabled` mantém focável e inerte, e o manipulador é que não é passado.
//
// AN-04 (03/10/2026): a foto e os sinais. Um consumidor monta com o `NavList` a lista de conversas
// (`description` = a última mensagem, `value` = as não lidas), e faltavam a foto de quem fala e os
// sinais de fixada e silenciada. Só acrescenta: sem `avatar` nem `indicators`, a linha é a de antes.
export interface NavListIndicator{icon:IconName;
  /** O que o sinal quer dizer ("Fixada"). Sai da tela e fica para o leitor de tela. */
  label:string}
export interface NavListItem{id:string;label:ReactNode;description?:ReactNode;value?:ReactNode;icon?:IconName;href?:string;/** O toque (DOC-11): o mesmo nome do nativo. O `onClick` continua valendo, como apelido; com os dois, rodam os dois. */onPress?:()=>void;onClick?:()=>void;disabled?:boolean;
  /** O link do roteador do app (M-01). Linha com `render` é linha com destino: leva a seta, como a com `href`. */
  render?:ReactElement;
  /** A foto da linha (AN-04) — o mesmo formato do `ChatMessage.avatar`. Toma o lugar do `icon`. */
  avatar?:{src?:string;
    /** O endereço com o nome do nativo (item 74): o mesmo que `src`, e vence quando os dois vêm. */
    source?:string;fallback?:ReactNode};
  /** Os sinais ao lado do `value` (AN-04): fixada, silenciada. Pequenos e apagados, cada um com nome. */
  indicators?:NavListIndicator[];
  /** A cor de categoria do círculo do ícone, no `size="lg"` (as cores do `Badge`). */
  tone?:BadgeCategory;
  /** A linha da página em que se está: `aria-current="page"`, o fundo, e o selo `currentLabel` no lugar da seta. */
  current?:boolean}
// `size="lg"` (o site B — o menu do celular, aprovado pela bancada em 01/11/2026, o item 10): a linha de 56 em cápsula (o
// ícone de 40 + 8 em cima e embaixo), o ícone num círculo de 40 tingido (`tone`), a letra 18 seminegrito. `current` marca a
// linha atual (o fundo `--fill-2`), e `currentLabel` é o selo que ela leva no lugar da seta ("You are here"). Sem `lg`, a
// lista de sempre; `current` vale nos dois tamanhos.
// `chevron` (o lote 130, 01/12/2026 — a paridade com o nativo): o desenho de "isto abre", no fim da linha com destino — um nome
// do sprite, o desenho do app, ou `false` para não ter seta. Sem ele, a seta de sempre, que vira na escrita da direita para a
// esquerda; o desenho que o app passa fica como veio, como no nativo.
export function NavList({items,size="md",currentLabel,chevron,className,...props}:HTMLAttributes<HTMLUListElement>&RefAttributes<HTMLUListElement>&{items:NavListItem[];
  size?:"md"|"lg";
  /** A seta da linha com destino. `false` tira. O mesmo nome do nativo. */
  chevron?:AureaIcon|false;
  /** O texto do selo da linha atual (só aparece com `current` num item). */
  currentLabel?:ReactNode}){
const grande=size==="lg";
const rtl=useDirection()==="rtl";
return <ul className={cx("nav-list",grande&&"nav-list-lg",className)} {...props}>
{items.map(it=>{
const icone=it.icon&&(grande?<span className="nav-list-tile" data-tone={it.tone}><Icon name={it.icon}/></span>:<Icon name={it.icon}/>);
const miolo=<>
{it.avatar?<Avatar src={it.avatar.source??it.avatar.src} fallback={it.avatar.fallback}/>:icone}
<span className="nav-list-text">
<span className="nav-list-label">{it.label}</span>
{it.description!=null&&<span className="nav-list-description">{it.description}</span>}
</span>
{it.indicators&&it.indicators.length>0&&<span className="nav-list-indicators">{it.indicators.map(x=>
  <span key={x.label}><Icon name={x.icon} size="sm"/><span className="sr-only">{x.label}</span></span>)}</span>}
{it.value!=null&&<span className="nav-list-value">{it.value}</span>}
{it.current&&currentLabel!=null?<Badge variant="primary" emphasis="solid" className="nav-list-here">{currentLabel}</Badge>
  :(it.href||it.render)&&chevron!==false&&<Icon name={chevron??(rtl?"caret-left":"caret-right")} size="sm" className="nav-list-chevron"/>}
</>;
const atual=it.current?"page" as const:undefined;
return <li key={it.id}>{it.render&&!it.disabled
?fundirRender(it.render,{className:"nav-list-row",onClick:juntarToque(it.onPress,it.onClick),"aria-current":atual,children:miolo},"a")
:it.href&&!it.disabled
?<a href={it.href} className="nav-list-row" aria-current={atual} onClick={juntarToque(it.onPress,it.onClick)}>{miolo}</a>
:<button type="button" className="nav-list-row" aria-current={atual} aria-disabled={it.disabled||undefined} onClick={it.disabled?undefined:juntarToque(it.onPress,it.onClick)}>{miolo}</button>}</li>;
})}
</ul>}

// A MARCA mora no topo (decisão do Victor, 23/07/2026): o topo atravessa toda a largura
// e a lateral começa abaixo dele. Por isso o Topbar é sempre renderizado pelo AppShell —
// ele carrega a marca, então não é mais opcional; opcional é o CONTEÚDO dele.
import type {TopbarVariant, BadgeCategory} from "./markup.js";
export interface CommandItem{id:string;label:string;icon?:IconName;kbd?:string;run:()=>void;
  /** 0.32.0 (DOC-06): o grupo do item ("Componentes", "Páginas"). Itens com o mesmo grupo saem juntos,
   *  sob o título dele, na ordem em que o grupo aparece primeiro. */
  group?:string;
  /** A linha de baixo do item, apagada e cortada (no `size="lg"`). */
  description?:string;
  /** A cor de categoria do círculo do ícone (no `size="lg"`), como as do `Badge`. Sem ela, o círculo neutro. */
  tone?:BadgeCategory;
  /** O item à vista que não se escolhe (o lote 117, 27/11/2026 — o Victor: "Aprovo o desativado"): apagado, com o cursor
   *  de proibido; nem o clique nem o Enter o executam. As setas param nele, como no item indisponível da `NavList` e na
   *  opção desativada do `Combobox` (é o motor que decide). A aparência é a do item desativado de todo menu
   *  (`.menu-item[data-disabled]`). */
  disabled?:boolean;
  /** Palavras a mais que a busca lê e que não aparecem na tela ("modal" para uma janela). O item que as traz é procurado
   *  no nome, na descrição e nelas, nesta ordem; sem elas, só no nome. `[]` liga a descrição sem palavra nenhuma. */
  keywords?:string[]}
interface GrupoDeComandos{value:string;items:CommandItem[]}
// A BUSCA NAS PALAVRAS (item 53). Onde a consulta acha o item: 0 no nome, 1 na descrição, 2 nas palavras a mais, -1 em
// lugar nenhum. O item sem `keywords` só se procura pelo nome, como sempre.
function ondeAcha(item:CommandItem,consulta:string,contem:(texto:string,consulta:string)=>boolean){
  if(contem(item.label,consulta))return 0;
  if(!item.keywords)return -1;
  if(item.description&&contem(item.description,consulta))return 1;
  return item.keywords.some(k=>contem(k,consulta))?2:-1;
}
// Os itens que a consulta acha, o do nome primeiro, depois o da descrição, depois o das palavras; empate fica como estava.
// Com grupos, a mesma ordem vale dentro de cada um e entre eles (o grupo do melhor achado sobe).
function buscaAmpliada(itens:CommandItem[]|GrupoDeComandos[],consulta:string,contem:(texto:string,consulta:string)=>boolean){
  const ordena=(lista:CommandItem[])=>lista.map(item=>({item,onde:ondeAcha(item,consulta,contem)}))
    .filter(x=>x.onde>=0).sort((a,b)=>a.onde-b.onde);
  if(!(itens[0]&&"items" in itens[0]))return ordena(itens as CommandItem[]).map(x=>x.item);
  return (itens as GrupoDeComandos[]).map(g=>({value:g.value,achados:ordena(g.items)})).filter(g=>g.achados.length>0)
    .sort((a,b)=>a.achados[0]!.onde-b.achados[0]!.onde).map(g=>({value:g.value,items:g.achados.map(x=>x.item)}));
}
// A RAIZ DO MOTOR, COM A CONSULTA DELA. A consulta mora aqui, e não na paleta, porque esta peça nasce e morre junto com o
// campo: reabrindo a janela no meio da saída, o texto que ficou no campo e a lista continuam de acordo. Sem `keywords` em
// item nenhum, `filteredItems` não vai e o motor filtra pelo nome, como sempre.
function RaizDaBusca({itens,onConsulta,onItemHighlighted,children}:{itens:CommandItem[]|GrupoDeComandos[];
  onConsulta:(consulta:string)=>void;onItemHighlighted?:(item:CommandItem|undefined)=>void;children:ReactNode}){
  const [consulta,setConsulta]=React.useState("");
  const {contains}=BaseAutocomplete.useFilter();
  const temPalavras=(i:CommandItem)=>i.keywords!==undefined;
  const amplia=itens.some(x=>"items" in x?x.items.some(temPalavras):temPalavras(x));
  const achados=React.useMemo(()=>amplia?buscaAmpliada(itens,consulta.trim(),contains):undefined,[amplia,itens,consulta,contains]);
  // O `as` é sobre TIPO: o motor aceita os grupos em execução (é o exemplo de paleta dele), mas o genérico do `Root` fica
  // preso em `CommandItem` pelo `itemToStringValue`. O teste de grupo (`lote-q-navegacao.test.tsx`) prova que filtra
  // DENTRO dos grupos.
  return <BaseAutocomplete.Root items={itens as unknown as CommandItem[]} filteredItems={achados as unknown as CommandItem[]|undefined}
    itemToStringValue={(i:CommandItem)=>i.label} mode="list" open inline autoHighlight="always" keepHighlight
    onItemHighlighted={onItemHighlighted} onValueChange={v=>{setConsulta(v);onConsulta(v)}}>{children}</BaseAutocomplete.Root>;
}
// O destaque que anda (o lote 149) liga quando a lista EXISTE — ela só nasce com a janela aberta, depois da paleta. Por isso
// ele mora numa peça que nasce junto com ela (não desenha nada).
function DestaqueDaBusca({lista}:{lista:React.RefObject<HTMLDivElement|null>}){useDestaqueQueDesliza(lista);return null}
// `size="lg"` (o site B — a busca nova, aprovada pela bancada em 01/11/2026, o item 2 e o D-2): a janela da largura `lg`
// (1024), o campo de 52 (era 64 na 0.54.0; o Victor, 03/11/2026, como a referência) com a lupa e o "Esc" dentro, o encaixe `filters` embaixo dele, o título do grupo em mono maiúsculo
// com a contagem, o item de 50 com o ícone num círculo de 40 tingido (`tone`), o título e a descrição cortada, o "↵" na
// linha ativa, a prévia (`preview`) do item ativo ao lado da lista — some abaixo de 1240 — e o encaixe `footer` no pé,
// ao lado das teclas. Sem `size="lg"`, a paleta de sempre; os encaixes só valem no `lg`.
export function CommandPalette({open,onClose,items,placeholder,label,shortcuts=true,size="md",filters,preview,footer}:{open:boolean;onClose:()=>void;items:CommandItem[];placeholder?:string;label?:string;
  /** 0.32.0 (DOC-07): a linha que ensina as teclas, embaixo — ↑ ↓ mover, Enter abrir, Esc fechar. */
  shortcuts?:boolean;
  size?:"md"|"lg";
  /** No `lg`: o que vai embaixo do campo — os filtros que o app desenha (um `ToggleGroup`, por exemplo). */
  filters?:ReactNode;
  /** No `lg`: a prévia do item ativo, ao lado da lista. Some quando a janela é estreita. */
  preview?:(item:CommandItem)=>ReactNode;
  /** No `lg`: o que vai no pé, ao lado da linha das teclas. */
  footer?:ReactNode}){
  const grande=size==="lg";
  const [ativo,setAtivo]=React.useState<CommandItem|undefined>(undefined);
  // A LISTA ACOMPANHA O FILTRO (o lote 136, o 1.0-G): a cada letra, a altura da lista vai da de antes à nova com a mola suave,
  // em vez de pular. Quem diz que o filtro mudou é o próprio motor (`onValueChange`); o texto continua com ele.
  const [consulta,setConsulta]=React.useState("");
  const caixaDaLista=useRef<HTMLDivElement|null>(null);
  useAlturaComMola(caixaDaLista,consulta);
  // AS LINHAS DESLIZAM E O DESTAQUE ANDA (o lote 149): a cada letra, as linhas que ficam andam ao lugar novo (o passo curto;
  // o longo vai de uma vez), e o fundo da linha ativa anda de linha em linha com a mola firme — pelo mouse e pelas setas (o
  // destaque do menu, o mesmo do `DropdownMenu`).
  useLinhasQueDeslizam(caixaDaLista,consulta,".command-item",{longe:true});
  // ao abrir de novo, o campo volta vazio: o filtro também (senão a primeira letra igual à de antes não mexeria a lista)
  React.useEffect(()=>{if(open)setConsulta("")},[open]);
  const s=useAureaStrings();
  const idAtalhos=React.useId();
  // GRUPOS (0.32.0, DOC-06). Em 13/08/2026 a Aurea ficou SEM grupo, e a medição decidiu: dar a cada
  // `Group` a sua fatia de itens passava POR CIMA do filtro do motor (digitar "the" devolvia os três).
  // O caminho certo é o da documentação do motor (1.6.0, a paleta de exemplo dele): `items` agrupados
  // (`{value, items}`), e a lista recebe os grupos JÁ FILTRADOS. Sem `group` em nenhum item, a lista é
  // a de sempre.
  const grupos=React.useMemo(()=>{
    if(!items.some(i=>i.group))return null;
    const mapa=new Map<string,CommandItem[]>();
    for(const i of items){const g=i.group??"";if(!mapa.has(g))mapa.set(g,[]);mapa.get(g)!.push(i)}
    return [...mapa].map(([value,itens]):GrupoDeComandos=>({value,items:itens}));
  },[items]);
  const portal=usePortalContainer();
  const campo=useRef<HTMLInputElement>(null);
  const executa=(item:CommandItem)=>{onClose();item.run()};
  // O DESATIVADO NÃO REAGE AO MOUSE (o lote 117 — a decisão do Victor de 27/11/2026 diz "não reage ao mouse"): o motor acende
  // o item que o mouse cruza (o `onMouseMove` da navegação da lista), também o desativado, e o fundo do acendido aparecia.
  // Aqui o item desativado impede esse passo do motor (`preventBaseUIHandler`, o caminho que o próprio motor oferece). O
  // teclado continua chegando nele, com o fundo — é por onde quem usa o teclado vê onde está —, e nem o Enter nem o
  // clique o executam.
  const semRealceDoMouse=(e:React.MouseEvent&{preventBaseUIHandler?:()=>void})=>e.preventBaseUIHandler?.();
  const linha=(item:CommandItem)=>grande
  ?<BaseAutocomplete.Item key={item.id} value={item} className="menu-item command-item" disabled={item.disabled} onClick={item.disabled?undefined:()=>executa(item)} onMouseMove={item.disabled?semRealceDoMouse:undefined}>
    <span className="command-item-tile" data-tone={item.tone}>{item.icon&&<Icon name={item.icon}/>}</span>
    <span className="command-item-text"><span className="command-item-label">{item.label}</span>
      {item.description&&<span className="command-item-description">{item.description}</span>}</span>
    {item.kbd?<Kbd>{item.kbd}</Kbd>:<Kbd className="command-item-enter" aria-hidden="true">↵</Kbd>}
  </BaseAutocomplete.Item>
  :<BaseAutocomplete.Item key={item.id} value={item} className="menu-item command-item" disabled={item.disabled} onClick={item.disabled?undefined:()=>executa(item)} onMouseMove={item.disabled?semRealceDoMouse:undefined}>
    {item.icon&&<Icon name={item.icon}/>}
    <span className="command-item-label">{item.label}</span>
    {item.kbd&&<Kbd>{item.kbd}</Kbd>}
  </BaseAutocomplete.Item>;
  // A JANELA É A DO MOTOR (14/10/2026), como na paleta de exemplo dele (1.6.0): `Dialog` por fora,
  // `Autocomplete` `inline` por dentro. Até aqui a moldura era uma `div` feita à mão, e o Victor achou no site
  // publicado: o clique no fundo não fechava, e depois dele o foco ia para a página — o Esc, que era escutado
  // dentro da caixa, não chegava mais. A janela do motor fecha pelos dois caminhos, prende o Tab, trava a
  // rolagem de trás e devolve o foco a quem abriu. O `open` continua do consumidor: o motor só AVISA
  // (`onOpenChange`), e quem fecha é o `onClose` — mesma regra do Dialog e do Drawer daqui. Os nomes de classe
  // ficaram: a moldura (`Viewport`) é a `.command-overlay`, a caixa (`Popup`) é a `.command-palette`.
  return <BaseDialog.Root open={open} onOpenChange={o=>{if(!o)onClose()}}>
    <BaseDialog.Portal container={portal}>
    <BaseDialog.Viewport className="command-overlay">
    {/* O campo recebe o foco pelo `initialFocus` da janela, e não por `autoFocus`: o `autoFocus` focava o campo
        ANTES de o motor anotar quem tinha o foco, e ao fechar o foco não voltava ao botão que abriu (medido). */}
    <BaseDialog.Popup className={cx("command-palette",grande&&"command-palette-lg")} aria-label={label??s.commandLabel} initialFocus={campo}>
      {/* 0.32.0: a lista mora DENTRO da caixa da paleta (`inline`), como a paleta de exemplo do motor
          e como a prancha aprovada — e a linha de atalhos vem embaixo dela. Até a 0.31.0 a lista
          era um popup posicionado abaixo do campo (Portal > Positioner > Popup): em 14/08/2026, sem
          essas peças, o axe acusava o `combobox` sem `aria-controls`; no modo `inline` do 1.6.0 é o
          próprio motor que liga o campo à lista. */}
      <RaizDaBusca itens={grupos??items} onConsulta={setConsulta}
        onItemHighlighted={grande&&preview?v=>{if(v)setAtivo(v)}:undefined}>
        {/* `aria-expanded` à mão (0.32.0): no `inline` o motor 1.6.0 publica o papel `combobox` SEM ele, e o
            atributo é obrigatório (o axe acusou `aria-required-attr`). A lista está sempre à vista. O Esc não
            se trata mais aqui: é a janela que fecha, de onde quer que o foco esteja dentro dela. */}
        {grande
          ?<div className="command-field"><Icon name="magnifying-glass"/>
            <BaseAutocomplete.Input ref={campo} className="command-input" aria-label={placeholder??s.commandPlaceholder} placeholder={placeholder??s.commandPlaceholder}
              aria-expanded={true} aria-describedby={shortcuts?idAtalhos:undefined}/><Kbd>Esc</Kbd></div>
          :<BaseAutocomplete.Input ref={campo} className="input" aria-label={placeholder??s.commandPlaceholder} placeholder={placeholder??s.commandPlaceholder}
            aria-expanded={true} aria-describedby={shortcuts?idAtalhos:undefined}/>}
        {grande&&filters!=null&&<div className="command-filters">{filters}</div>}
        <div className={grande&&preview?"command-body":"command-body-plain"}>
        <div ref={caixaDaLista} className="menu command-list">
          <BaseAutocomplete.Empty className="combobox-empty">{s.comboboxEmpty}</BaseAutocomplete.Empty>
          <BaseAutocomplete.List>
            {grupos
              ?(g:GrupoDeComandos)=><BaseAutocomplete.Group key={g.value} items={g.items} className="command-group">
                  {g.value&&<BaseAutocomplete.GroupLabel className="command-group-label">{g.value}{grande&&<span className="command-group-count">{g.items.length}</span>}</BaseAutocomplete.GroupLabel>}
                  <BaseAutocomplete.Collection>{linha}</BaseAutocomplete.Collection>
                </BaseAutocomplete.Group>
              :<BaseAutocomplete.Collection>{linha}</BaseAutocomplete.Collection>}
          </BaseAutocomplete.List>
        </div>
        <DestaqueDaBusca lista={caixaDaLista}/>
        {grande&&preview&&ativo&&<div className="command-preview">{preview(ativo)}</div>}
        </div>
      </RaizDaBusca>
      {(shortcuts||(grande&&footer!=null))&&<div className={grande?"command-foot":"command-foot-plain"}>
      {shortcuts&&<p className="command-shortcuts" id={idAtalhos}>
        <span><Kbd>↑</Kbd><Kbd>↓</Kbd> {s.commandHintMove}</span>
        <span><Kbd>Enter</Kbd> {s.commandHintSelect}</span>
        <span><Kbd>Esc</Kbd> {s.commandHintClose}</span>
      </p>}
      {grande&&footer}</div>}
    </BaseDialog.Popup>
    </BaseDialog.Viewport>
    </BaseDialog.Portal>
  </BaseDialog.Root>;
}
// A CASCA (15/10/2026, o Victor: "C sim"): a mesma janela do motor da `CommandPalette` acima. Até aqui era uma `div`
// feita à mão — o mesmo defeito que a busca do site teve: o clique fora e o Esc não fechavam, e o Tab saía da caixa.
// Agora o motor avisa pelos dois caminhos (`onClose`, novo), prende o Tab e devolve o foco a quem abriu. Sem `onClose`,
// a janela fica aberta até o `open` do consumidor mudar — como antes. O campo recebe o foco pelo `initialFocus`.
export function CommandPaletteShell({open,query,onQueryChange,onClose,label,children}:{open:boolean;query:string;onQueryChange:(v:string)=>void;
  /** Quem fecha: a janela avisa pelo Esc e pelo clique fora. */
  onClose?:()=>void;
  /** O nome da janela (o padrão é o da paleta, "Command palette"). */
  label?:string;children?:ReactNode}){
  const s=useAureaStrings();
  const portal=usePortalContainer();
  const campo=useRef<HTMLInputElement>(null);
  // A ALTURA ACOMPANHA (o lote 149): o que o app põe embaixo do campo muda com a busca, e a janela vai da altura de antes à
  // nova com a mola suave, como a lista da `CommandPalette`. Quem anda é a própria janela: nenhuma caixa nova em volta.
  const janela=useRef<HTMLDivElement|null>(null);
  useAlturaComMola(janela,query);
  return <BaseDialog.Root open={open} onOpenChange={o=>{if(!o)onClose?.()}}>
    <BaseDialog.Portal container={portal}>
    <BaseDialog.Viewport className="command-overlay">
    <BaseDialog.Popup ref={janela} className="command-palette" aria-label={label??s.commandLabel} initialFocus={campo}>
      <SearchField ref={campo} aria-label={s.commandPlaceholder} value={query} onChange={e=>onQueryChange(e.target.value)} placeholder={s.commandPlaceholder}/>
      {children}
    </BaseDialog.Popup>
    </BaseDialog.Viewport>
    </BaseDialog.Portal>
  </BaseDialog.Root>;
}
