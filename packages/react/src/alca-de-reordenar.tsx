"use client";
// A ALÇA DE REORDENAR, da `SortableList` e do `BlockEditor` (o item 62): além de arrastar e do teclado, um TOQUE (ou clique)
// sem arrastar abre "subir" e "descer". Quem não consegue arrastar reordena com o dedo (o critério 2.5.7 da WCAG 2.2). O
// teclado e o arrasto continuam os do `useReorder`, sem mudança: o Espaço e o Enter pegam e soltam (o `preventDefault` deles
// não deixa o clique acontecer), e o arrasto que andou não abre nada. O leitor de tela do celular, que ativa o botão sem
// ponteiro, também abre o menu. Peça interna: não sai pelo pacote.
import React from "react";
import {Menu as BaseMenu} from "@base-ui/react/menu";
import {moverPelaMao, useAureaStrings, usePortalContainer, type ReorderState} from "./internal.js";
import {Icon} from "./system.js";

// Até aqui, o dedo que tremeu ainda é um toque.
const TOQUE=6;

export function AlcaDeReordenar<E extends HTMLElement>({r,indice,total,children,...botao}:
  {r:ReorderState<E>;indice:number;total:number}&React.ButtonHTMLAttributes<HTMLButtonElement>){
  const s=useAureaStrings();
  const portal=usePortalContainer();
  const [aberto,setAberto]=React.useState(false);
  const alca=React.useRef<HTMLButtonElement|null>(null);
  const toque=React.useRef<{x:number;y:number;arrastou:boolean}|null>(null);
  const mover=(para:number)=>(r as ReorderState<E>&{[moverPelaMao]:(de:number,para:number)=>void})[moverPelaMao](indice,para);
  return <>
    <button ref={alca} type="button" {...botao} aria-pressed={r.grabbed===indice}
      onKeyDown={e=>r.onHandleKeyDown(e,indice)}
      onPointerDown={e=>{toque.current={x:e.clientX,y:e.clientY,arrastou:false};r.onHandlePointerDown(e,indice)}}
      onPointerMove={e=>{const t=toque.current;if(t&&Math.hypot(e.clientX-t.x,e.clientY-t.y)>TOQUE)t.arrastou=true;r.onPointerMove(e)}}
      onPointerUp={r.onPointerUp} onPointerCancel={()=>{toque.current=null;r.onPointerUp()}}
      onClick={()=>{const t=toque.current;toque.current=null;if(!t?.arrastou&&total>1)setAberto(true)}}>
      {children}
    </button>
    <BaseMenu.Root open={aberto} onOpenChange={setAberto}>
      <BaseMenu.Portal container={portal}>
        <BaseMenu.Positioner className="positioner" anchor={alca} side="bottom" align="start" sideOffset={6}>
          <BaseMenu.Popup className="menu" aria-label={s.sortableHandle} finalFocus={alca} data-menu-vida="">
            <BaseMenu.Item className="menu-item" disabled={indice===0} onClick={()=>mover(indice-1)}>
              <Icon name="arrow-up"/>{s.sortableMoveUp}
            </BaseMenu.Item>
            <BaseMenu.Item className="menu-item" disabled={indice===total-1} onClick={()=>mover(indice+1)}>
              <Icon name="arrow-down"/>{s.sortableMoveDown}
            </BaseMenu.Item>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  </>;
}
