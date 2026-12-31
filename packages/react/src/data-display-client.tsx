"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, {type HTMLAttributes, type RefAttributes, type ReactNode} from "react";
import {cx, useAureaStrings, useReorder} from "./internal.js";
import {Icon} from "./system.js";
import {useLinhasQueDeslizam} from "./vida-dados-client.js";
import {useColunaEmDestaque, useNumerosQueRolam, useVistosQueEntram} from "./vida-graficos-client.js";
// GAR-12 e GAR-13 (08/10/2026): a TABELA DE COMPARAÇÃO é esta `Table` com quatro chaves a mais, e
// não uma peça nova (regra do Victor: peça nova entra como variação; e *"uma chave para cada
// coisa"*, escolha dele). A referência principal só tem o cabeçalho preso, feito à mão dentro de
// uma caixa de altura fixa; o resto veio do mercado, escolhido pelo Victor:
//   • `stickyHeader` — o MESMO nome e o mesmo mecanismo do `DataGrid`: a caixa da tabela ganha
//     teto (`--table-max-h`) e rola por dentro, e o cabeçalho gruda no topo DELA. Não gruda no
//     topo da página: a caixa rola de lado, e um elemento grudento só gruda no contêiner de
//     rolagem mais próximo.
//   • `stickyFirstColumn` — a primeira coluna (o nome de cada linha) fica parada ao rolar de lado.
//   • `fit` — sem o mínimo de 720: é o que deixa a comparação de DOIS itens caber num celular de
//     360 sem rolar de lado (a escolha do Victor para o celular; quais dois, o site decide).
//   • `differencesOnly` — o "Só diferenças": esconde as linhas que o site marcou como iguais
//     (`<tr data-same>`). O botão que liga é do site.
// O resto é HTML, com pele da Aurea: a faixa de grupo é `<th scope="rowgroup" colSpan>`, o nome
// da linha é `<th scope="row">`, e o melhor valor é `<td data-best>` (negrito; o selo "Melhor",
// em texto, é um `Badge` que o site põe na célula — cor sozinha não basta, WCAG 1.4.1).
export interface TableProps extends HTMLAttributes<HTMLTableElement>, RefAttributes<HTMLTableElement>{
  /** Um `<caption>` de verdade; se for texto, vira também o nome da região que rola. */
  caption?:ReactNode;
  /** GAR-13: o cabeçalho fica preso no topo da caixa da tabela, que ganha teto (`--table-max-h`, 60vh) e rola por dentro. */
  stickyHeader?:boolean;
  /** GAR-12: a primeira coluna fica parada ao rolar de lado. */
  stickyFirstColumn?:boolean;
  /** Desde o item 30 a tabela já cabe na caixa por padrão, e só rola de lado quando não cabe. O `fit` fica por compatibilidade (e vence um
   *  mínimo que o app tenha posto na `.table`). */
  fit?:boolean;
  /** `rows` (o site B, 0.54.0 — a lista de membros da página inicial, aprovada pela bancada em 01/11/2026, o D-7.6): sem a
   *  caixa, cada linha é uma CÁPSULA de 54, 4 entre elas; com o mouse, o `--fill-1`; a linha com `data-selected`, o amarelo
   *  a 14%. O cabeçalho em mono maiúsculo, apagado. Cabe na largura (sem o mínimo de 720). */
  variant?:"default"|"rows";
  /** GAR-12: esconde as linhas marcadas como iguais (`<tr data-same>`) — o "Só diferenças". */
  differencesOnly?:boolean;
  /** As linhas ímpares do corpo com fundo (o site B, 02/11/2026, a "B" na imagem): a 1ª, a 3ª… — o olho segue a linha
   *  numa tabela larga. Nos dois arranjos (`default` e `rows`). */
  striped?:boolean;
  /** MNT-38: uma linha clara entre as fileiras do corpo, menos depois da última (a forma "A", aprovada em 05/11/2026). Uma
   *  exceção nomeada ao sem linha (ADR-0072): só aparece quando o app escolhe. Sem efeito no arranjo `rows` e na Ember. */
  dividers?:boolean;
  /** A coluna em destaque (o lote 151; a tabela de planos): as células da coluna, contada de 0 e da esquerda (na escrita da
   *  esquerda para a direita), ganham o fundo do destaque — o amarelo a 10% sobre o fundo da célula. Quando ela muda, o
   *  destaque desliza da coluna de antes até a nova, com a mola firme. É só a cor: diga também em texto qual é a escolhida
   *  (um `Badge` no cabeçalho), porque a cor sozinha não chega a quem não vê (WCAG 1.4.1). A faixa de grupo fica de fora. */
  highlightColumn?:number;
}
export function Table({caption,stickyHeader,stickyFirstColumn,fit,differencesOnly,striped,dividers,highlightColumn,variant="default",children,className,...props}:TableProps){const s=useAureaStrings();const regiao=React.useRef<HTMLDivElement>(null);useLinhasQueDeslizam(regiao,":scope > table > tbody > tr");useColunaEmDestaque(regiao,highlightColumn);useVistosQueEntram(regiao);const rolos=useNumerosQueRolam(regiao);return <div ref={regiao} className={cx("table-region",stickyHeader&&"table-sticky-header",stickyFirstColumn&&"table-sticky-first",variant==="rows"&&"table-region-rows")} role="region" aria-label={typeof caption==="string"?caption:s.tableLabel} tabIndex={0}><table className={cx("table",fit&&"table-fit",differencesOnly&&"table-differences-only",variant==="rows"&&"table-rows",striped&&"table-striped",dividers&&"table-dividers",className)} {...props}>{caption&&<caption>{caption}</caption>}{children}</table>{rolos}</div>}

// A `Prose` MORAVA AQUI e foi para o `markup.tsx` no item O1. O comentario dela dizia, em
// 15/08/2026: "e exatamente o caso que o item O1 do plano vai medir: quem e de cliente so por
// causa da vizinhanca". Foi medido, e era: uma <div> custando 123,5 KB ao consumidor.

// ── SortableList (PLANO-1.0, item L3) ────────────────────────────────────────────────────────
// A TRAVA É DE ACESSIBILIDADE, NÃO DE MOTOR — está escrita no próprio item, e o precedente é o
// I8: arrastar precisa de alternativa sem arrastar. Por isso o caminho por TECLADO não é um
// extra deste componente; é a razão pela qual ele pode existir.
//
// SEM DEPENDÊNCIA NOVA, e a alternativa foi medida: a lista de uma das referências é feita sobre uma
// biblioteca de arrastar e soltar de terceiro, e o quadro kanban de lá é o mesmo
// motor. Trazer essa biblioteca resolveria isto e obrigaria TODO consumidor a baixá-la — e o
// `BUILDING.md` §3.3 manda parar e chamar o Victor antes de somar dependência. Aqui não fez
// falta: o protocolo de teclado é uma máquina de três estados, e o ponteiro é PointerEvent.
//
// PONTEIRO E NÃO DRAG-AND-DROP DO HTML5, e a razão é medida, não estética: o DnD nativo NÃO
// dispara em toque nenhum — um consumidor no celular ficaria sem reordenar. `setPointerCapture`
// cobre mouse, toque e caneta com o mesmo código, e é o que `touch-action:none` na alça
// completa.
//
// O TECLADO segue a convenção que o mercado consolidou (é a das bibliotecas de arrastar e soltar, e a que os guias de
// arrasto acessível descrevem): Espaço pega, setas movem, Espaço solta, Esc devolve ao lugar de
// onde saiu. Cada passo é ANUNCIADO numa região viva — sem isso quem não vê a lista move o item
// e não recebe confirmação nenhuma, que é o defeito que a reprovação de um design system público descreve no item
// L6 (sair de um erro fica difícil por falta de retorno).
//
// A LISTA É CONTROLADA: `items` e `onReorder(de, para)`. O componente não guarda ordem — quem
// guarda é o consumidor, como no `selected` da `Gallery` e no `value` das `Tabs`. Mover no
// teclado e mover no ponteiro chamam o MESMO `onReorder`, então não há dois caminhos de dado.
export interface SortableItem{id:string;label:ReactNode}
export interface SortableListProps extends Omit<HTMLAttributes<HTMLUListElement>,"onReorder">,RefAttributes<HTMLUListElement>{items:SortableItem[];onReorder:(from:number,to:number)=>void;label?:string}
// O protocolo de teclado e de ponteiro saiu daqui para o `useReorder` do `internal` no item N1,
// quando o `BlockEditor` virou o segundo dono dele. A DOM abaixo não mudou uma vírgula na
// extração — é o que o gate de pixel e o `skin.spec` continuam medindo.
export function SortableList({items,onReorder,label,className,...props}:SortableListProps){
  const s=useAureaStrings();
  const bid=React.useId();
  const r=useReorder<HTMLUListElement>({count:items.length,order:items,onReorder,
    rowSelector:".sortable-item",handleSelector:".sortable-handle"});
  return <>
    <ul ref={r.ref} className={cx("sortable-list",className)} aria-label={label??s.sortableLabel} {...props}>
      {items.map((it,i)=>{
        const lid=`${bid}l${i}`,hid=`${bid}h${i}`;
        return <li key={it.id} className="sortable-item" data-grabbed={r.grabbed===i||undefined}>
          {/* `aria-labelledby` aponta para a própria alça E para o rótulo da linha: sai
              "Reordenar, Segundo item, botão" sem obrigar o consumidor a mandar o texto duas
              vezes. O rótulo é ReactNode — extrair string dele seria adivinhar. */}
          <button type="button" id={hid} className="sortable-handle" aria-labelledby={`${hid} ${lid}`}
            aria-describedby={`${bid}ajuda`} aria-pressed={r.grabbed===i}
            onKeyDown={e=>r.onHandleKeyDown(e,i)} onPointerDown={e=>r.onHandlePointerDown(e,i)}
            onPointerMove={r.onPointerMove} onPointerUp={r.onPointerUp} onPointerCancel={r.onPointerUp}>
            <Icon name="dots-six"/><span className="sr-only">{s.sortableHandle}</span>
          </button>
          <span id={lid} className="sortable-label">{it.label}</span>
        </li>;
      })}
    </ul>
    <span id={`${bid}ajuda`} className="sr-only">{s.sortableHelp}</span>
    {/* A região viva é `polite` e não `assertive`: mover item não é emergência, e interromper a
        leitura a cada seta seria pior que não anunciar. */}
    <div role="status" aria-live="polite" className="sr-only">{r.announcement}</div>
  </>;
}
