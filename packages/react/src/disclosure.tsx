"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, {type ReactNode} from "react";
import {Collapsible as BaseCollapsible} from "@base-ui/react/collapsible";
import {cx} from "./internal.js";
import {soOValor} from "./pure.js";
import {Icon} from "./system.js";

// ACCORDION (0.32.0) — o da referência, com o realce em CÁPSULA (decisão do Victor, 11/10/2026: *"quero
// como o deles as medidas e tudo apenas com uma alteração a seleção é quadrada deles quero nossa como
// capsula"*). Sem caixa em volta; um fio entre os itens (nenhum depois do último); a pergunta com 16 de
// todos os lados, 14 peso médio; a seta de 16 no fim, esmaecida, que vira ao abrir; a resposta 14
// esmaecida, com 16 dos lados e embaixo; o realce do mouse só no fechado. `variant="surface"` põe tudo
// num cartão, com o fio a 94% e o realce no cinza neutro.
// Continua sobre `<details>`: abre sem JavaScript. UM DE CADA VEZ, como o dela por padrão — o HTML faz
// sozinho com o mesmo `name` em todos os `<details>`; `multiple` deixa abrir vários.
// A PERGUNTA É UM TÍTULO (o lote 142, decidido pelo Victor em 24/11/2026, *"Sim, antes da 1.0"*): o texto do gatilho mora
// num `<h3>` dentro do `<summary>`, e quem usa leitor de tela acha as perguntas na lista de títulos da página. Nível 3, o
// mesmo do nativo (`accessibilityRole="header"` com `aria-level` 3, `exibicao.tsx`). Na tela nada muda: o `h3` herda a
// letra do gatilho (a regra `.accordion-item > summary > h3.accordion-title`, no `aurea.css`).
export type AccordionVariant="default"|"surface";
export interface AccordionItem{id:string;title:ReactNode;content:ReactNode;
  /** O item que não abre: anunciado como desligado e fora do Tab. */
  disabled?:boolean}
// O SITE B (30/10/2026, protótipo): `indicator="plus"` troca a setinha pelo "+" numa bolinha, que gira e vira o "×"
// amarelo quando abre; `size="lg"` é a linha de 60 com a letra do texto (16), a das perguntas do desenho aprovado.
// `orientation="horizontal"` (o site B — a página inicial, aprovada pela bancada em 01/11/2026, o D-7.1): o acordeão DE LADO.
// Cada item é um cartão (canto 22) em pé, fechado com 104 de largura; o aberto toma o resto da linha. Um aberto de cada vez,
// e o aberto não fecha pelo clique (sempre há um à vista). Num contêiner estreito (até 47.5rem) vira o de pé. A altura é
// a do pai. Sem `horizontal`, o acordeão de sempre.
// CONTROLADO (o lote 128, 01/12/2026, a paridade com o nativo — `exibicao.tsx`): `value` e `onValueChange`, os mesmos nomes
// e a mesma conta. Com `value`, quem abre e fecha é quem usa: o clique não mexe no `<details>` (`preventDefault`) e só avisa
// a lista nova; o `open` sai do `value`. Sem `value`, o `<details>` continua dono do estado (abre sem JavaScript), e o
// `onValueChange`, se vier, ouve a lista nova a cada clique, como no nativo.
export function Accordion({items,variant="default",multiple=false,defaultValue,value,onValueChange,indicator="chevron",size="md",orientation="vertical",className}:{items:AccordionItem[];variant?:AccordionVariant;
  /** `horizontal`: o acordeão de lado — os itens em pé, o aberto toma o resto da linha. */
  orientation?:"vertical"|"horizontal";
  /** O desenho de abrir: `"chevron"` (o padrão, a setinha) ou `"plus"` (o "+" numa bolinha, que vira "×" quando abre). */
  indicator?:"chevron"|"plus";
  /** A altura da linha: `"md"` (o padrão) ou `"lg"` (60, com a letra do texto). */
  size?:"md"|"lg";
  /** Deixa vários itens abertos ao mesmo tempo. Sem isto, abrir um fecha o outro. */
  multiple?:boolean;
  /** Os itens que começam abertos (o `id` de cada um). */
  defaultValue?:string[];
  /** Os itens abertos, do lado de quem usa (o `id` de cada um). Com ele, quem abre e fecha é o `onValueChange`. */
  value?:string[];
  /** Chamado com a lista nova de abertos a cada clique. */
  onValueChange?:(value:string[])=>void;className?:string}){
  const grupo=React.useId();
  const deLado=orientation==="horizontal";
  const controlado=value!==undefined;
  // DE LADO, SEMPRE HÁ UM À VISTA também na abertura (06/11/2026, a D4 da auditoria externa — decisão do Victor, "Abrir o
  // primeiro"): sem `defaultValue`, o horizontal nascia com tudo fechado, só as tiras em pé e nenhuma área de conteúdo. Agora
  // nasce com o primeiro item que não está desligado. A referência não tem o horizontal; o de pé continua como o dela,
  // fechado.
  const abertos=controlado?value:defaultValue??(deLado?[items.find(i=>!i.disabled)?.id].filter(Boolean) as string[]:undefined);
  // A lista nova, a mesma conta do nativo: vários → tira ou põe; um só → só ele ou nenhum. Sem `value`, os abertos de agora
  // se leem nos `<details>` (o estado é deles).
  const alternar=(e:React.MouseEvent<HTMLElement>,id:string)=>{
    const item=e.currentTarget.parentElement as HTMLDetailsElement;
    if(deLado&&item.open){e.preventDefault();return}
    if(!controlado&&!onValueChange)return;
    const agora=controlado?value:items.filter((_,n)=>(item.parentElement?.children[n] as HTMLDetailsElement|undefined)?.open).map(i=>i.id);
    const aberto=agora.includes(id);
    const novo=multiple&&!deLado?(aberto?agora.filter(x=>x!==id):[...agora,id]):(aberto?[]:[id]);
    if(controlado)e.preventDefault();
    onValueChange?.(novo);
  };
  const lista=<div className={cx("accordion",variant==="surface"&&"accordion-surface",indicator==="plus"&&"accordion-plus",size==="lg"&&"accordion-lg",deLado&&"accordion-horizontal",!deLado&&className)}>{items.map(i=>
    <details key={i.id} className="accordion-item" name={multiple&&!deLado?undefined:grupo} open={abertos?.includes(i.id)||undefined}
      onAnimationEnd={e=>{if(e.animationName==="aurea-desce")e.currentTarget.removeAttribute("data-opening")}}>
      <summary aria-disabled={i.disabled||undefined} tabIndex={i.disabled?-1:undefined}
        onClick={i.disabled?(e:React.MouseEvent)=>e.preventDefault()
          :(e:React.MouseEvent<HTMLElement>)=>{marcarAbrindo(e.currentTarget.parentElement,deLado);if(deLado||controlado||onValueChange)alternar(e,i.id)}}>
        <h3 className="accordion-title">{i.title}</h3><span className="accordion-chevron" aria-hidden="true"/>
      </summary>
      <div className="accordion-content">{i.content}</div>
    </details>)}</div>;
  return deLado?<div className={cx("accordion-horizontal-frame",className)}>{lista}</div>:lista;
}

// A RESPOSTA DESCE DO BORRÃO (o lote 132, o 1.0-G, a onda 3). O item que a PESSOA abre (o clique, ou Enter e Espaço no
// título) ganha `data-opening` por um instante, e a resposta desce 6 saindo do borrão (a regra no `aurea.css`); no fim
// da animação a marca sai. O item que já nasce aberto não "abre" — sem a marca, nada se move. A altura que abre com mola
// é só do CSS (`::details-content`), onde o navegador sabe animar até a altura do conteúdo.
function marcarAbrindo(item:HTMLElement|null,deLado:boolean){
  if(deLado||!(item instanceof HTMLDetailsElement))return;
  if(item.open){item.removeAttribute("data-opening");return}
  item.setAttribute("data-opening","");
}

// COLLAPSIBLE — uma seção que abre e fecha, com o estado do lado de quem usa.
//
// Não é um Accordion de um item só, e a diferença é o motivo de existir: o `Accordion` é um
// CONJUNTO de seções sobre `<details>` nativo, que abre sem JS e guarda o próprio estado. Aqui a
// aplicação é a dona do estado — um grupo da lateral que lembra se estava aberto, um painel de
// filtros que abre por ação de outro lugar, um "mostrar mais" que fecha ao trocar de página.
// `<details>` controlado é possível e desconfortável; e cinco das nove referências tratam os dois
// como componentes distintos.
//
// A API é a daqui: `trigger` é dado, o conteúdo são os filhos. Não é a API composta da referência
// (Root/Trigger/Panel) — quem quiser compor esse nível usa o motor direto.
export function Collapsible({trigger,children,open,defaultOpen,onOpenChange,disabled,className}:{trigger:ReactNode;children:ReactNode;open?:boolean;defaultOpen?:boolean;onOpenChange?:(open:boolean)=>void;disabled?:boolean;className?:string}){
  return <BaseCollapsible.Root open={open} defaultOpen={defaultOpen} onOpenChange={soOValor(onOpenChange)} data-disabled={disabled?"":undefined} className={cx("collapsible",className)}>
    {/* DESATIVADO CONTINUA NO TAB (a ficha: "the trigger stays focusable and inert"). Desde a Base UI 1.9.0 o motor põe o
        `disabled` nativo no botão, que sai do Tab e não recebe foco — medido no lote 112 (27/11/2026). Na 1.10.0 (01/01/2027) o
        `disabled` da raiz passou a vencer o do gatilho. Por isso o motor não fica sabendo: a Aurea faz o inerte ela mesma, com
        `data-disabled`, `aria-disabled` e o clique barrado antes do motor (`preventBaseUIHandler`). */}
    <BaseCollapsible.Trigger className="collapsible-trigger" data-disabled={disabled?"":undefined} aria-disabled={disabled||undefined}
      onClick={disabled?(e:React.MouseEvent<HTMLButtonElement>&{preventBaseUIHandler?:()=>void})=>{e.preventDefault();e.preventBaseUIHandler?.()}:undefined}><Icon name="caret-down" size="sm" className="collapsible-chevron"/>{trigger}</BaseCollapsible.Trigger>
    <BaseCollapsible.Panel className="collapsible-panel">{children}</BaseCollapsible.Panel>
  </BaseCollapsible.Root>;
}
