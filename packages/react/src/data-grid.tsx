"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
// SUBPATH PRÓPRIO (ver ./qrcode): é o único componente que precisa do @tanstack/react-table,
// que é peer OPCIONAL. Table, DataList, KPI e Timeline ficam em /data-display sem essa conta.
import React, {type InputHTMLAttributes, type RefAttributes} from "react";
import {useTable, tableFeatures, rowSortingFeature, columnFilteringFeature, globalFilteringFeature, columnFacetingFeature, rowPaginationFeature, rowSelectionFeature, columnVisibilityFeature, columnSizingFeature, columnResizingFeature, createSortedRowModel, createFilteredRowModel, createPaginatedRowModel, createFacetedRowModel, createFacetedUniqueValues, filterFns, sortFns, flexRender, type Column, type ColumnDef as ColumnDefDoMotor, type CreatedFilterFn, type CreatedSortFn, type RowModel, type Table as TabelaDoMotor, type TableFeature, type TableFeatures, type FilterFn, type RowData, type SortingState, type RowSelectionState, type ColumnFiltersState, type ColumnVisibilityState, type ColumnSizingState, type PaginationState, type Updater} from "@tanstack/react-table";
import {cx, useAureaStrings, stateSeverity, type UniversalState} from "./internal.js";
import {useDirection} from "@base-ui/react/direction-provider";
import {proprio} from "./pure.js";
import {Icon, type IconName} from "./system.js";
import {Button, Toolbar, ToolbarButton, ToolbarSeparator} from "./actions.js";
import {Input, SearchField, MultiCombobox} from "./inputs.js";
import {Pagination} from "./navigation.js";
import {Cluster} from "./layout.js";
import {Alert, Skeleton} from "./feedback.js";
import {IconButton} from "./actions.js";
import {useLinhasQueDeslizam} from "./vida-dados-client.js";
import {useSelecaoQueSalta} from "./vida-graficos-client.js";

// Reexportados pelo mesmo motivo que ColumnDef: quem controla o estado de fora
// precisa TIPAR esse estado, e não deve ter de instalar o motor para isso.
export type {SortingState, RowSelectionState, ColumnFiltersState, ColumnSizingState} from "@tanstack/react-table";
// A 9 chama este de `ColumnVisibilityState`; o nome que a Aurea publicou fica, com a mesma forma (`Record<string, boolean>`).
export type VisibilityState=ColumnVisibilityState;

// O TIPO ESCRITO (14/12/2026, a reauditoria): sem ele, o `tsc` escrevia no `data-grid.d.ts` o tipo inferido, com um
// `import("…")` por item — e o nome do módulo em cada um saía do jeito que as pastas estavam instaladas: na instalação
// padrão do pnpm, `@tanstack/react-table`; com o armazém virtual fora do projeto, `@tanstack/table-core`, um pacote que
// quem instala a Aurea não tem direto. O tipo é o mesmo que o motor devolve (o `tableFeatures` confere a atribuição);
// escrito com os nomes do `@tanstack/react-table`, a declaração publicada sai igual em qualquer instalação.
type ModeloDaGrade=(table:TabelaDoMotor<any,any>)=>()=>RowModel<any,any>;
type FiltrosDaGrade={[K in "arrIncludes"|"arrIncludesAll"|"arrHas"|"arrIncludesSome"|"between"|"betweenInclusive"|"empty"|"endsWith"|
  "equals"|"equalsString"|"equalsStringSensitive"|"inDateRange"|"inNumberRange"|"includesString"|"includesStringSensitive"|
  "notEmpty"|"startsWith"|"weakEquals"]:CreatedFilterFn<any,any>};
type OrdensDaGrade={[K in "alphanumeric"|"alphanumericCaseSensitive"|"basic"|"datetime"|"text"|"textCaseSensitive"]:CreatedSortFn<any,any>};
type RecursosDaGrade={
  columnFilteringFeature:TableFeature;globalFilteringFeature:TableFeature;columnFacetingFeature:TableFeature;
  rowSortingFeature:TableFeature;rowPaginationFeature:TableFeature;rowSelectionFeature:TableFeature;
  columnVisibilityFeature:TableFeature;columnSizingFeature:TableFeature;columnResizingFeature:TableFeature;
  filteredRowModel:ModeloDaGrade;sortedRowModel:ModeloDaGrade;paginatedRowModel:ModeloDaGrade;
  facetedRowModel:(table:TabelaDoMotor<any,any>,columnId:string)=>()=>RowModel<any,any>;
  facetedUniqueValues:(table:TabelaDoMotor<TableFeatures,any>,columnId:string)=>()=>Map<any,number>;
  filterFns:FiltrosDaGrade;sortFns:OrdensDaGrade;
};
// C-14 (o lote 111, 26/11/2026): o motor passou da TanStack Table 8 para a 9 (9.3.1), antes da 1.0, porque o `ColumnDef`
// dele é fronteira pública da grade. Na 9 cada tabela diz QUAIS recursos usa (`tableFeatures`), e os tipos levam esse
// conjunto como primeiro parâmetro (`ColumnDef<TFeatures, TData, TValue>`). O conjunto da grade é UM só e fixo — é o que
// ela usava na 8, recurso por recurso —, e o `ColumnDef` que a Aurea entrega já vem com ele: o app continua escrevendo
// `ColumnDef<Linha>`. Os registros inteiros de `filterFns` e `sortFns` entram porque, na 9, uma função escolhida pelo
// NOME só existe se estiver registrada: o `"auto"` do filtro de coluna (medido: sem o registro, o filtro de texto não
// deixa passar nada) e todo nome que o app escreve na coluna (`filterFn: "equals"`, `sortFn: "alphanumeric"`).
//
// A paginação e as facetas ficam SEMPRE registradas: o conjunto não pode mudar entre uma renderização e outra. Sem
// `pageSize`, a grade diz ao motor `manualPagination` (ele devolve as linhas sem cortar), que é o que a 8 fazia sem o
// `getPaginationRowModel`. A faceta só varre os dados quando uma coluna pede a contagem.
const recursosDaGrade:RecursosDaGrade=tableFeatures({
  columnFilteringFeature,globalFilteringFeature,columnFacetingFeature,rowSortingFeature,rowPaginationFeature,
  rowSelectionFeature,columnVisibilityFeature,columnSizingFeature,columnResizingFeature,
  filteredRowModel:createFilteredRowModel(),sortedRowModel:createSortedRowModel(),paginatedRowModel:createPaginatedRowModel(),
  facetedRowModel:createFacetedRowModel(),facetedUniqueValues:createFacetedUniqueValues(),
  filterFns,sortFns,
});
/** O conjunto de recursos do motor que a `DataGrid` registra — para quem tipa colunas com o `createColumnHelper` do motor. */
export type DataGridFeatures=typeof recursosDaGrade;
/** A definição de coluna da `DataGrid`: o `ColumnDef` da TanStack Table 9 com os recursos da grade já escolhidos. */
export type ColumnDef<TData extends RowData,TValue=any>=ColumnDefDoMotor<DataGridFeatures,TData,TValue>;

// DataGrid (Fase 4): TanStack Table headless (a 8.21.3 até a 0.82; a 9.3.1 desde a 0.83.0, o lote 111) + pele Aurea — sort,
// filtro global, paginação e seleção por checkbox. A pele reusa .table-wrap/th/td.
//
// PLANO-1.0 Parte F, itens F1 e F2 (08/08/2026): o estado deixou de ser SÓ interno.
// Cada eixo aceita valor + callback de fora, e o interno segue sendo o default —
// nenhuma chamada existente muda. E os quatro `manual*` dizem ao motor que quem
// ordena/filtra/pagina é o servidor, não ele.
//
// Por que os nomes `manualSorting`/`manualFiltering`/`manualPagination` são os DO
// MOTOR e não inventados aqui: as três referências de tabela foram medidas em
// 08/08/2026 e NENHUMA expõe API controlada — uma guarda tudo em useState
// dentro do exemplo, outra põe a ordenação num átomo de estado global e a terceira
// é apresentação. Não havia anatomia para copiar; o vocabulário veio do contrato
// do motor, que é o que o consumidor já lê na documentação dele.
//
// LIMITE de `manualPagination`: `data` passa a ser UMA página, então `rowCount`
// (total no servidor) é obrigatório — sem ele o motor devolve pageCount -1 e a
// paginação some da tela. E `onSelectionChange` emite as linhas da página atual,
// porque é só o que existe em memória; para seleção que atravessa páginas, use
// `rowSelection`/`onRowSelectionChange`, que são ids.
// A11y: aria-sort fica SÓ no th ordenado (padrão APG) e o cabeçalho ordenável é
// um <button> de verdade. A paginação reusa o componente Pagination.
//
// G-A11Y-07 — ELE É UM `grid`, E ATÉ 28/08/2026 SÓ DIZIA QUE ERA.
//
// A ficha declarava `role: "grid"`, `apg: "grid"` e quatro setas. Medido no navegador em
// 27/08, as quatro eram INERTES: `<table>` puro, nenhum `onKeyDown`, nenhum `tabIndex` em
// célula. Prometer acessibilidade que não existe é pior que não ter — quem lê o contrato para
// decidir se adota confia nele. A ficha foi corrigida naquele dia para o que se media
// (`role: "table"`); hoje o componente passa a merecer o que prometia.
//
// POR QUE `grid` E NÃO `table`, agora de verdade: a APG manda usar `grid` quando as células
// contêm widgets operáveis, e as deste contêm — cabeçalho ordenável é `<button>`, seleção é
// `<input type=checkbox>`. E vem de brinde a correção de uma limitação que o comentário antigo
// deste arquivo registrava como fato da vida: **`aria-selected` é inválido em `role=table`, e é
// VÁLIDO em `role=grid`**. A seleção deixou de ser só `data-selected` (estilo) e passou a ser
// estado ACESSÍVEL na linha, que é o que o leitor de tela anuncia.
//
// O MODELO DE FOCO é o da APG: um tab stop para a grade inteira (roving tabindex pelas
// CÉLULAS, cabeçalho incluído), setas navegam, `Enter`/`F2` entram no widget da célula e
// `Escape` volta para a célula. Duas teclas para marcar um checkbox é o preço de a grade ter
// navegação — e é exatamente o que o exemplo "Data Grid" da APG faz.
//
// A conta de posição é feita contra o DOM (`table.rows[r].cells[c]`), não contra os dados: a
// linha de "vazio" tem uma célula só com `colSpan`, e qualquer aritmética baseada no número de
// colunas dos dados sairia da caixa ali. Quem sabe quantas células a linha tem é a linha.
function GridCheck({label,indeterminate,...props}:InputHTMLAttributes<HTMLInputElement>&RefAttributes<HTMLInputElement>&{label:string;indeterminate?:boolean}){
  // `tabIndex={-1}`: numa grade APG a parada de Tab é UMA, a grade inteira. O checkbox continua
  // focável por programa — é o que o `Enter`/`F2` da célula faz —, e o `Space` marca dali.
  const caixa=React.useRef<HTMLInputElement>(null);
  const traco=React.useRef(!!indeterminate);
  React.useLayoutEffect(()=>{
    const el=caixa.current!;
    el.indeterminate=traco.current=!!indeterminate;
    // A caixa que se desliga com o foco devolve o foco à célula, e não ao corpo da página.
    if(el.disabled&&(el.getRootNode() as Document|ShadowRoot).activeElement===el)el.closest<HTMLElement>("th,td")?.focus({preventScroll:true});
  });
  // O clique apaga o `indeterminate` no próprio navegador. Se o app recusa ou ignora o aviso, nada se redesenha, e o
  // tracinho sumia com as linhas ainda marcadas: ele volta logo depois do toque.
  const {onChange}=props;
  return <label className="checkbox"><input type="checkbox" tabIndex={-1} {...props} ref={caixa} onChange={e=>{
    const el=e.currentTarget;
    onChange?.(e);
    queueMicrotask(()=>{el.indeterminate=traco.current});
  }}/><span className="control-mark"/><span className="sr-only">{label}</span></label>;
}
// O que recebe o foco dentro de uma célula ou do painel. `[tabindex="0"]`: a caixinha, a chave e o rádio do motor, usados
// direto pelo app, não são `button` nem `input`.
const FOCAVEIS='button:not([disabled]),a[href],input:not([disabled]):not([type=hidden]):not([aria-hidden=true]),select:not([disabled]):not([aria-hidden=true]),textarea:not([disabled]),[tabindex="0"]:not([data-disabled])';
// A ordem, a busca e os filtros em texto, para saber se MUDARAM: o app que escreve a lista na própria linha entrega outro
// objeto a cada desenho, com o mesmo conteúdo.
function comoTexto(valor:unknown):string{
  try{return JSON.stringify(valor,(_,v)=>v instanceof Set||v instanceof Map?[...v]:typeof v==="bigint"||typeof v==="function"?String(v):v)}
  catch{return String(valor)}
}
// F3 (08/08/2026): filtro POR COLUNA, numa linha do próprio cabeçalho — cada
// controle nasce alinhado com a sua coluna sem uma linha de layout, porque quem
// alinha é a tabela. A alternativa era uma barra acima com os controles soltos,
// que é o que uma das referências faz no exemplo dela e que reinventa o alinhamento à mão.
//
// A faceta é um `MultiCombobox`, não um popover novo: escolher vários valores de
// uma lista É esse componente, e ele já traz teclado, ARIA, portal e pele
// gateados. O que essa referência desenha com popover, menu de comando, selo e divisória
// (147 linhas) aqui é reuso.
//
// A contagem por opção vem de `getFacetedUniqueValues()` e entra no RÓTULO —
// "Active (12)". O mapa do motor é chaveado pelo valor CRU da célula, então é
// normalizado para texto aqui; sem isso uma coluna numérica não acha a contagem.
export interface GridFilterSpec{column:string;label:string;facet?:boolean;options?:Array<{value:string;label:string}>}
// A faceta guarda um ARRAY de valores e a célula é ESCALAR — e nenhum filterFn de
// fábrica faz "valor da célula ∈ selecionados": `arrIncludes`/`arrIncludesSome`
// esperam a célula array (medido em filterFns.ts:45,67). É uma linha, e mora aqui
// para o consumidor não repeti-la em cada coluna, que é o que a referência obriga.
const facetFilterFn:FilterFn<DataGridFeatures,any>=(row,columnId,value)=>!Array.isArray(value)||!value.length||value.includes(String(row.getValue(columnId)));
// O ID QUE O MOTOR VAI DAR À COLUNA, calculado como ele calcula: o `id`; senão o `accessorKey` com o ponto trocado por
// `_`; senão o `header` em texto.
function idDaColuna(coluna:object):string|undefined{
  const {id,accessorKey,header}=coluna as {id?:string;accessorKey?:string|number;header?:unknown};
  return id??(accessorKey!=null?String(accessorKey).split(".").join("_"):typeof header==="string"?header:undefined);
}
function GridFilter<T extends RowData>({col,spec,name}:{col:Column<DataGridFeatures,T,unknown>;spec:GridFilterSpec;name:string}){
  if(!spec.facet)return <Input value={(col.getFilterValue() as string)??""} onChange={e=>col.setFilterValue(e.target.value||undefined)} aria-label={name}/>;
  const counts=new Map([...col.getFacetedUniqueValues()].map(([k,n])=>[String(k),n]));
  // `options` explícitas mantêm na lista um valor que NENHUMA linha tem agora —
  // é a diferença entre "não há nenhum cancelado" e "cancelado não existe".
  const base=spec.options??[...counts.keys()].filter(v=>v!==""&&v!=="null"&&v!=="undefined").sort();
  const items=(typeof base[0]==="string"?(base as string[]).map(v=>({value:v,label:v})):base as Array<{value:string;label:string}>)
    .map(o=>({value:o.value,label:counts.has(o.value)?`${o.label} (${counts.get(o.value)})`:o.label}));
  const picked=(col.getFilterValue() as string[]|undefined)??[];
  return <MultiCombobox items={items} value={items.filter(i=>picked.includes(i.value))} onValueChange={v=>col.setFilterValue(v.length?v.map(i=>i.value):undefined)} label={<span className="sr-only">{name}</span>}/>;
}
// O NOME DA COLUNA, onde a tela ou o leitor de tela precisam de texto (a lista de colunas e a alça de largura): o
// `header`, quando é texto; senão o `meta.label` que o app der; senão o `id`. O `header` em função — ou a coluna sem
// `header`, em que o motor põe uma função dele — virava o código da função (item 14, 27/12/2026). As duas colunas que a
// grade cria (a de seleção e a de detalhes) trazem o `meta.label` delas.
function nomeDaColuna<T extends RowData>(col:Column<DataGridFeatures,T,unknown>):string{
  const {header,meta}=col.columnDef;
  if(typeof header==="string"&&header)return header;
  const rotulo=(meta as {label?:unknown}|undefined)?.label;
  return typeof rotulo==="string"&&rotulo?rotulo:col.id;
}
// Nos botões que abrem e fecham o painel, o `Enter` SEGURADO não repete: ele abria e fechava sem parar.
const semRepetir=(e:React.KeyboardEvent)=>{if(e.key==="Enter"&&e.repeat)e.preventDefault()};
// F1: um só lugar decide entre "o valor vem de fora" e "eu guardo". Escrever o
// ternário em cada eixo é como se erra em um — e o erro típico (esquecer o
// onChange no modo controlado) trava a tela do consumidor, não a nossa.
function useMaybe<S>(outer:S|undefined,onChange:((v:S)=>void)|undefined,initial:S):[S,(u:Updater<S>)=>void]{
  const [inner,setInner]=React.useState(initial);
  const controlled=outer!==undefined;
  const value=controlled?outer:inner;
  return [value,u=>{const next=typeof u==="function"?(u as (old:S)=>S)(value):u;if(!controlled)setInner(next);onChange?.(next)}];
}
/** O que fica parado no topo da página na coluna da grade: o fundo da pilha de elementos no alto da tela, subindo até o
 *  primeiro ancestral `fixed` ou `sticky` que não é da própria grade. Devolve onde ele termina (0 se não houver).
 *  Barra do topo é baixa e fica ao lado da grade: o que contém a grade (a janela em que ela está) e o que ocupa meia tela
 *  ou mais (a camada atrás de uma janela ou de uma lista aberta) não contam. */
function topoParado(caixa:HTMLElement):number{
  const r=caixa.getBoundingClientRect();
  const x=Math.min(Math.max(r.left+r.width/2,0),innerWidth-1);
  let fundo=0;
  // Sem `elementsFromPoint` (um ambiente sem desenho), não há o que medir: o cabeçalho fica onde está.
  for(const el of document.elementsFromPoint?.(x,0)??[]){
    if(caixa.contains(el))continue;
    for(let a:Element|null=el;a&&a!==document.documentElement;a=a.parentElement){
      const pos=getComputedStyle(a).position;
      if(pos==="fixed"||pos==="sticky"){
        const barra=a.getBoundingClientRect();
        if(!a.contains(caixa)&&barra.height<innerHeight/2)fundo=Math.max(fundo,barra.bottom);
        break;
      }
    }
  }
  // S-12 (14/11/2026): no painel do `AppShell` com a barra rente, uma faixa presa (o `::before` do `.content`) pinta o vão
  // logo abaixo da barra. Ela não entra na conta acima (é pseudo e não recebe toque); o cabeçalho para abaixo dela. O vão
  // sai da margem dela, que é −(vão + recheio + borda) do painel.
  const painel=fundo>0?caixa.closest<HTMLElement>(".content"):null;
  if(painel){
    const faixa=getComputedStyle(painel,"::before");
    if(faixa.position==="sticky"){
      const p=getComputedStyle(painel);
      const vao=-(parseFloat(faixa.marginTop)||0)-(parseFloat(p.paddingTop)||0)-(parseFloat(p.borderTopWidth)||0);
      if(vao>0)fundo+=vao;
    }
  }
  return fundo;
}
/** S-10: o cabeçalho da grade anda com a página. Cada `th` do `thead` ganha um `translate` — a caixa continua rolando de
 *  lado, e o cabeçalho, que está dentro dela, vai junto. Para no fim da caixa, com a última fileira ainda à vista. */
function usePresoNaPagina(ligado:boolean,grade:React.RefObject<HTMLTableElement|null>,montagem:unknown){
  React.useLayoutEffect(()=>{
    const tabela=grade.current;
    if(!tabela)return;
    // Desligou: o cabeçalho volta ao lugar. Só aqui, e nunca entre uma medida e outra: o Firefox segura a rolagem pelo que está
    // no alto da tela, que é este cabeçalho, e tirá-lo do lugar por um instante fazia a PÁGINA pular a distância inteira.
    if(!ligado){for(const th of tabela.querySelectorAll<HTMLElement>("thead th"))if(th.style.translate)th.style.translate="";return}
    const caixa=tabela.closest<HTMLElement>(".table-wrap");
    if(!caixa)return;
    let quadro=0;
    const medir=()=>{
      quadro=0;
      const cab=tabela.tHead;
      if(!cab)return;
      const r=caixa.getBoundingClientRect();
      const ultima=tabela.tBodies[0]?.rows[tabela.tBodies[0].rows.length-1]?.offsetHeight??0;
      const y=Math.round(Math.max(0,Math.min(topoParado(caixa)-r.top,r.height-cab.offsetHeight-ultima)));
      for(const th of cab.querySelectorAll<HTMLElement>(":scope > tr > th"))th.style.translate=y?`0 ${y}px`:"";
    };
    const pedir=()=>{if(!quadro)quadro=requestAnimationFrame(medir);};
    medir();
    addEventListener("scroll",pedir,{passive:true,capture:true});
    addEventListener("resize",pedir);
    const vigia=typeof ResizeObserver==="undefined"?null:new ResizeObserver(pedir);vigia?.observe(tabela);
    // O título que chega ou muda de lugar (coluna mostrada, trocada, a das caixinhas) vai para o topo no mesmo quadro.
    const titulos=typeof MutationObserver==="undefined"?null:new MutationObserver(pedir);
    if(tabela.tHead)titulos?.observe(tabela.tHead,{childList:true,subtree:true});
    return()=>{cancelAnimationFrame(quadro);removeEventListener("scroll",pedir,{capture:true});removeEventListener("resize",pedir);vigia?.disconnect();titulos?.disconnect();};
  // `montagem`: o que muda o desenho da tabela de uma vez (o painel de detalhe que abre) e pede uma medida nova.
  },[ligado,grade,montagem]);
}
export function DataGrid<T extends RowData>({data,columns,label,filterable,pageSize,selectable,isRowSelectable,onSelectionChange,getRowId,className,sorting:sortingProp,onSortingChange,globalFilter:globalFilterProp,onGlobalFilterChange,page,onPageChange,rowSelection:rowSelectionProp,onRowSelectionChange,manualSorting,manualFiltering,manualPagination,rowCount,filters,columnFilters:columnFiltersProp,onColumnFiltersChange,bulkActions,stickyHeader,dividers,fit,hideableColumns,columnVisibility:columnVisibilityProp,onColumnVisibilityChange,resizableColumns,columnSizing:columnSizingProp,onColumnSizingChange,state,stateMessage,renderDetail,detailRowId:detailRowIdProp,onDetailRowIdChange,onExport}:{data:T[];columns:Array<ColumnDef<T,any>>;label?:string;filterable?:boolean;pageSize?:number;selectable?:boolean;isRowSelectable?:(row:T)=>boolean;onSelectionChange?:(rows:T[])=>void;getRowId?:(row:T,index:number)=>string;className?:string;sorting?:SortingState;onSortingChange?:(sorting:SortingState)=>void;globalFilter?:string;onGlobalFilterChange?:(filter:string)=>void;page?:number;onPageChange?:(page:number)=>void;rowSelection?:RowSelectionState;onRowSelectionChange?:(selection:RowSelectionState)=>void;manualSorting?:boolean;manualFiltering?:boolean;manualPagination?:boolean;rowCount?:number;filters?:GridFilterSpec[];columnFilters?:ColumnFiltersState;onColumnFiltersChange?:(filters:ColumnFiltersState)=>void;bulkActions?:Array<{id:string;label:string;icon?:IconName;onAction:(rows:T[],clear:()=>void)=>void}>;stickyHeader?:boolean|"page";dividers?:boolean;fit?:boolean;hideableColumns?:boolean;columnVisibility?:VisibilityState;onColumnVisibilityChange?:(v:VisibilityState)=>void;resizableColumns?:boolean;columnSizing?:ColumnSizingState;onColumnSizingChange?:(s:ColumnSizingState)=>void;state?:"loading"|"error"|UniversalState;stateMessage?:string;renderDetail?:(row:T)=>React.ReactNode;detailRowId?:string|null;onDetailRowIdChange?:(id:string|null)=>void;onExport?:(rows:T[],scope:{count:number;filtered:boolean;selected:boolean})=>void}){
  const s=useAureaStrings();
  // O botão do detalhe aponta para o lado onde o detalhe abre, que na escrita da direita para a esquerda é a esquerda
  // (a direção do provedor, como o `Breadcrumb` — 13/11/2026). Pela mesma direção andam as setas entre as células e a
  // alça de largura, no arrasto e no teclado (item 14, 27/12/2026).
  const rtl=useDirection()==="rtl";
  const [sorting,setSorting]=useMaybe<SortingState>(sortingProp,onSortingChange,[]);
  const [globalFilter,setGlobalFilter]=useMaybe<string>(globalFilterProp,onGlobalFilterChange,"");
  const [columnFilters,setColumnFilters]=useMaybe<ColumnFiltersState>(columnFiltersProp,onColumnFiltersChange,[]);
  // F7: os dois são MAPAS serializáveis — é isso que torna a escolha persistível,
  // e por isso a persistência não é nossa: quem decide entre localStorage, perfil
  // do usuário ou URL é o consumidor, exatamente como no F4.
  const [columnVisibility,setColumnVisibility]=useMaybe<VisibilityState>(columnVisibilityProp,onColumnVisibilityChange,{});
  const [columnSizing,setColumnSizing]=useMaybe<ColumnSizingState>(columnSizingProp,onColumnSizingChange,{});
  const [detailRowId,setDetailRowId]=useMaybe<string|null>(detailRowIdProp,onDetailRowIdChange,null);
  const [rowSelection,setRowSelection]=useMaybe<RowSelectionState>(rowSelectionProp,onRowSelectionChange,{});
  // `page` é 1-based porque o nosso Pagination é 1-based e é ele que aparece na
  // tela; o motor é 0-based. A conversão fica AQUI, uma vez. Só o índice é
  // estado: o tamanho vem sempre da prop, então mudar `pageSize` não deixa um
  // valor velho preso em useState.
  const paginated=pageSize!=null;
  const [innerIndex,setInnerIndex]=React.useState(0);
  const pageIndex=page!==undefined?page-1:innerIndex;
  const pagination=React.useMemo<PaginationState>(()=>({pageIndex,pageSize:pageSize??10}),[pageIndex,pageSize]);
  const setPagination=(u:Updater<PaginationState>)=>{const next=typeof u==="function"?u(pagination):u;if(page===undefined)setInnerIndex(next.pageIndex);onPageChange?.(next.pageIndex+1)};
  // Sem getRowId a seleção do TanStack é por ÍNDICE: trocar/reordenar data faria o
  // checkbox "seguir" a posição e marcar OUTRO registro (auditoria 18/07/2026,
  // ALTO 3). Sem id estável a seleção não sobrevive à mudança de dados — limpa.
  // Com getRowId ela persiste corretamente; prefira passá-lo quando selectable.
  const prevData=React.useRef(data);
  React.useEffect(()=>{
    const antes=prevData.current;
    if(antes===data)return;
    prevData.current=data;
    // A lista escrita na própria linha (`data={itens.filter(…)}`) é outro array com as mesmas linhas: nada mudou.
    if(antes.length===data.length&&data.every((linha,i)=>linha===antes[i]))return;
    if(!getRowId&&Object.keys(rowSelection).length){setRowSelection({});onSelectionChange?.([])}
  },[data]);
  // O que o último toque no "selecionar todos" mandou marcar. Se no toque seguinte só falta isso (o app recusou, ignorou
  // ou gravou e depois desfez), não há mais o que marcar: ele desmarca. Mexer numa linha apaga a lembrança.
  const pedido=React.useRef<Set<string>|null>(null);
  const facetIds=React.useMemo(()=>new Set((filters??[]).filter(f=>f.facet).map(f=>f.column)),[filters]);
  // AS DUAS COLUNAS QUE A GRADE CRIA SÃO AS MESMAS ENTRE UM DESENHO E OUTRO (item 14, 27/12/2026). O `header` e o `cell`
  // em função são montados como componentes: função nova é peça nova, e a caixinha ou o botão com o foco morriam. Era o
  // que acontecia com o app que escreve `columns={[…]}` na própria linha. Por isso elas dependem só das frases (texto).
  const colunaDeSelecao=React.useMemo<ColumnDef<T,any>>(()=>({
    id:"select",enableSorting:false,meta:{label:s.dataGridSelectRow},
    // A conta do alto é só das linhas que a pessoa pode marcar, entre as que o filtro deixa. A do motor não serve: com
    // todas travadas e uma já marcada, ela dizia "todas".
    header:({table})=>{
      const alvo=table.getFilteredRowModel().flatRows.filter(r=>r.getCanSelect());
      const linhas=table.getPreFilteredRowModel().flatRows;
      const todas=alvo.length>0&&alvo.every(r=>r.getIsSelected());
      const nadaAFazer=linhas.length>0&&!alvo.length&&!linhas.some(r=>r.getCanSelect()&&r.getIsSelected());
      return <GridCheck label={s.dataGridSelectAll} checked={todas} disabled={nadaAFazer}
        // O tracinho é "alguma, mas não todas". Na 9, `getIsSomeRowsSelected` quer dizer "pelo menos uma".
        indeterminate={!todas&&table.getIsSomeRowsSelected()}
        onChange={()=>{
          // Nenhuma à vista para marcar: desmarca o que houver, menos o que está travado.
          if(!alvo.length){
            table.setRowSelection(Object.fromEntries(linhas.filter(r=>!r.getCanSelect()&&r.getIsSelected()).map(r=>[r.id,true])));
            return;
          }
          const faltam=alvo.filter(r=>!r.getIsSelected()).map(r=>r.id);
          const desmarca=!faltam.length||(table.getIsSomeRowsSelected()&&!!pedido.current&&faltam.every(id=>pedido.current!.has(id)));
          pedido.current=desmarca?null:new Set(faltam);
          table.toggleAllRowsSelected(!desmarca);
        }}/>;
    },
    cell:({row})=><GridCheck label={s.dataGridSelectRow} checked={row.getIsSelected()} disabled={!row.getCanSelect()} onChange={e=>{pedido.current=null;row.getToggleSelectedHandler()(e)}}/>,
  }),[s.dataGridSelectRow,s.dataGridSelectAll]);
  // A regra da faceta vai a TODA coluna com faceta, também dentro de um grupo: sem ela o motor filtrava por "contém". O
  // `filterFn` que o app escreveu na coluna vale; no primeiro nível, com o id escrito (`id` ou `accessorKey`), a grade
  // já passava por cima dele, e continua.
  const allColumns=React.useMemo<Array<ColumnDef<T,any>>>(()=>{
    const comFiltro=(c:ColumnDef<T,any>,dentroDeGrupo:boolean):ColumnDef<T,any>=>{
      const d=c as {id?:string;accessorKey?:string;filterFn?:unknown;columns?:Array<ColumnDef<T,any>>};
      if(d.columns)return {...c,columns:d.columns.map(x=>comFiltro(x,true))} as ColumnDef<T,any>;
      const id=idDaColuna(c);
      if(!id||!facetIds.has(id))return c;
      const escrito=d.id??d.accessorKey;
      const sempreFoi=!dentroDeGrupo&&escrito!=null&&facetIds.has(escrito);
      return sempreFoi||!d.filterFn?{...c,filterFn:facetFilterFn}:c;
    };
    const comFn=columns.map(c=>comFiltro(c,false));
    return selectable?[colunaDeSelecao,...comFn]:comFn;
  },[selectable,columns,facetIds,colunaDeSelecao]);
  // F9: o gatilho do detalhe é uma COLUNA com botão por linha, no molde da coluna de
  // seleção — e não um <tr> clicável. Linha não é foco de teclado, e transformá-la em
  // alvo exige inventar papel, tabindex e tecla; um <button> já é tudo isso. Ele sai do Tab, como as caixinhas: quem o
  // alcança é o `Enter` na célula. A linha aberta chega por uma referência, para a coluna não nascer de novo a cada toque.
  const detalhe=React.useRef({aberta:detailRowId,abrir:setDetailRowId});
  detalhe.current={aberta:detailRowId,abrir:setDetailRowId};
  const colunaDeDetalhe=React.useMemo<ColumnDef<T,any>>(()=>({
    id:"detail",enableSorting:false,enableHiding:false,header:()=>null,meta:{label:s.dataGridDetails},
    cell:({row})=>{const {aberta,abrir}=detalhe.current;
      return <IconButton tabIndex={-1} icon={rtl?"caret-left":"caret-right"} label={s.dataGridDetails} size="sm" variant="ghost"
        aria-expanded={aberta===row.id} onClick={()=>abrir(aberta===row.id?null:row.id)} onKeyDown={semRepetir}/>},
  }),[s.dataGridDetails,rtl]);
  const comDetalhe=!!renderDetail;
  const colunas=React.useMemo<Array<ColumnDef<T,any>>>(()=>comDetalhe?[...allColumns,colunaDeDetalhe]:allColumns,
    [allColumns,comDetalhe,colunaDeDetalhe]);
  // A função acima precisa da tabela, e a tabela é o que esta chamada devolve: a referência fecha o
  // círculo. Ela é lida só quando o motor filtra, que é sempre depois da primeira montagem.
  const tabelaRef=React.useRef<ReturnType<typeof useTable<DataGridFeatures,T>>|null>(null);
  // Um nome de coluna que vem de fora (o link, `?sort=constructor`) e é nome do `Object.prototype` derrubava o motor, que
  // procura a coluna num objeto comum (31/10/2026, a auditoria de segurança). Do estado que o motor recebe sai só o que
  // é um desses nomes E não é coluna declarada; o nome que não existe continua com o aviso do próprio motor.
  const idsDeclarados=React.useMemo(()=>{
    const ids=new Set<string>();
    const ver=(cs:ReadonlyArray<ColumnDef<T,any>>)=>{for(const c of cs){
      const d=c as {columns?:Array<ColumnDef<T,any>>};
      const id=idDaColuna(c);
      if(id)ids.add(id);if(d.columns)ver(d.columns);
    }};
    ver(colunas);return ids;
  },[colunas]);
  const sortingDoMotor=React.useMemo(()=>sorting.filter(o=>idsDeclarados.has(o.id)||!(o.id in Object.prototype)),[sorting,idsDeclarados]);
  const filtrosDoMotor=React.useMemo(()=>columnFilters.filter(f=>idsDeclarados.has(f.id)||!(f.id in Object.prototype)),[columnFilters,idsDeclarados]);
  const table=useTable({
    features:recursosDaGrade,data,columns:colunas,getRowId,
    state:{sorting:sortingDoMotor,globalFilter,rowSelection,columnFilters:filtrosDoMotor,columnVisibility,columnSizing,...(paginated?{pagination}:{})},
    onSortingChange:setSorting,
    onGlobalFilterChange:setGlobalFilter,
    onColumnFiltersChange:setColumnFilters,
    onColumnVisibilityChange:setColumnVisibility,
    onColumnSizingChange:setColumnSizing,
    enableColumnResizing:!!resizableColumns,columnResizeMode:"onChange",columnResizeDirection:rtl?"rtl":"ltr",
    onPaginationChange:setPagination,
    // F2: os três curto-circuitam o modelo de linha correspondente dentro do
    // motor — medido no fonte instalado da 8 (RowSorting.ts:535, ColumnFiltering.ts:408,
    // RowPagination.ts:376), e a 9 faz o mesmo. Por isso os modelos de linha seguem
    // registrados sem condição: sob `manual` o motor simplesmente não os chama.
    // Sem `pageSize` a paginação é sempre `manual`: ver `recursosDaGrade`, acima.
    manualSorting,manualFiltering,manualPagination:paginated?manualPagination:true,rowCount,
    // emite as linhas ORIGINAIS já aqui (não em effect): getPreFilteredRowModel
    // ignora filtro/página, então a seleção sobrevive a ambos.
    onRowSelectionChange:updater=>{
      const next=typeof updater==="function"?updater(rowSelection):updater;
      setRowSelection(next);
      onSelectionChange?.(table.getPreFilteredRowModel().flatRows.filter(r=>next[r.id]).map(r=>r.original));
    },
    // A BUSCA NÃO DEPENDE DE QUEM VEM PRIMEIRO (A-11, 23/09/2026). A regra do motor (TanStack v8,
    // `GlobalFiltering.js`, `getColumnCanGlobalFilter`) olha SÓ a primeira linha: se o valor dela
    // não for texto nem número, a coluna sai da busca. Medido num app com 298 endereços: o primeiro
    // não tinha fabricante, e procurar "Hikvision" dava zero onde havia 17. A regra daqui é a mesma
    // pergunta — "esta coluna guarda texto ou número?" — respondida pelo primeiro valor PRESENTE,
    // não pela primeira linha. `enableGlobalFilter:false` na coluna continua mandando: o motor
    // confere essa chave antes de chamar esta função.
    getColumnCanGlobalFilter:coluna=>{
      for(const linha of tabelaRef.current?.getCoreRowModel().flatRows??[]){
        const v=linha.getValue(coluna.id);
        if(v==null||v==="")continue;
        return typeof v==="string"||typeof v==="number";
      }
      return false;
    },
    enableRowSelection:selectable&&isRowSelectable?linha=>isRowSelectable(linha.original):!!selectable,
    // A página não volta à primeira só porque a lista foi redesenhada: quem decide quando ela muda é o efeito abaixo.
    autoResetPageIndex:false,
    // O Shift+clique na caixa de uma linha: na 9 o motor passou a marcar a FAIXA desde a última linha clicada (na 8,
    // marcava só a linha). Fica como na 8 — decisão do Victor na bancada do lote 111 (26/11/2026, "como hoje"), o mesmo
    // que faz a referência nº 1 (a caixa marca só a linha dela).
    enableRowRangeSelection:false,
  });
  tabelaRef.current=table;
  const rows=table.getRowModel().rows;
  // A PÁGINA (com `pageSize` e sem o servidor paginando). Volta à primeira quando a ordem, a busca ou um filtro mudam; se a
  // lista encolhe e a página deixa de existir, vai à última. A `page` que o app manda continua mandando: ele é avisado.
  const paginaAqui=paginated&&!manualPagination;
  const criterio=paginaAqui?comoTexto([sortingDoMotor,globalFilter,filtrosDoMotor]):"";
  const paginas=paginaAqui?table.getPageCount():0;
  const antesDaPagina=React.useRef({criterio,page,paginas});
  React.useLayoutEffect(()=>{
    // Carregando, a lista ainda não é a de verdade: a conta fica para quando ela chegar.
    if(!paginaAqui||state==="loading")return;
    const antes=antesDaPagina.current;
    antesDaPagina.current={criterio,page,paginas};
    if(antes.criterio!==criterio&&antes.page===page){
      if(pageIndex!==0)setPagination({...pagination,pageIndex:0});
    }else if(antes.paginas!==paginas&&paginas>0&&pageIndex>=paginas)setPagination({...pagination,pageIndex:paginas-1});
  },[criterio,page,paginas,state]);
  // O TAB STOP ROVING, e o `clamp` não é zelo: filtrar, ordenar ou paginar troca as linhas sob
  // o foco. Sem ele a grade inteira ficaria `tabIndex=-1` e sumiria da ordem do Tab — é o mesmo
  // defeito que o `TreeView` pagou (MÉDIO 1 da auditoria) e resolve com `effectiveActive`.
  const grade=React.useRef<HTMLTableElement>(null);
  // a linha cujo detalhe está no painel
  const linhaAberta=detailRowId!=null?rows.find(x=>x.id===detailRowId):undefined;
  // AS LINHAS DESLIZAM quando a ordem muda (o lote 138b): ordenar e filtrar levam cada linha que fica ao lugar novo.
  // O painel que abre ou fecha muda a largura da tabela e, com ela, a altura das linhas: aí nada desliza.
  useLinhasQueDeslizam(grade,":scope > tbody > tr",!!(linhaAberta&&renderDetail));
  // a seleção salta de faixa em faixa com a mola firme (o lote 151)
  useSelecaoQueSalta(grade,Object.keys(rowSelection).filter(k=>rowSelection[k]).sort().join(","));
  const [foco,setFoco]=React.useState({r:0,c:0});
  const nColunas=table.getVisibleLeafColumns().length;
  // A LINHA DE "VAZIO" CONTA, e conta com UMA coluna só.
  //
  // O defeito que isto corrige foi MEDIDO, e não é o que eu tinha escrito aqui na primeira
  // versão. Eu havia afirmado que sem o clamp a grade "sumia da ordem do Tab"; a medição
  // desmentiu — ela continua alcançável. O que quebra é mais sutil e mais chato: com o `clamp`
  // de linha dizendo "só existe o cabeçalho" enquanto o DOM tem a linha do vazio, **a parada de
  // Tab fica numa célula e o foco em outra**. Filtrando até não sobrar nada e descendo para a
  // linha do vazio, o DOM ficava assim:
  //
  //     sem o clamp   TH:0  TH:-1  TD:-1   ← foco no TD, parada de Tab no TH
  //     com o clamp   TH:-1 TH:-1  TD:0    ← a parada acompanha o foco
  //
  // Ou seja: sair da grade e voltar devolvia a pessoa ao cabeçalho, e não a onde ela estava. É
  // a invariante do roving tabindex — a célula focada É a parada — e o teste que a cobra assere
  // exatamente isso, porque contar quantas células têm `tabindex=0` passava verde com o defeito.
  // E O CABEÇALHO SÃO QUANTAS LINHAS ELE TIVER (item 14, 27/12/2026): uma por nível de grupo de colunas, mais a dos
  // filtros. A conta dizia "uma": com filtros a seta não descia e a parada de Tab ficava uma linha adiante do foco; com
  // grupos, cada linha do cabeçalho tinha a sua parada. Carregando sem linha nenhuma, o corpo são esqueletos, sem parada.
  const grupos=table.getHeaderGroups();
  const nCab=grupos.length+(filters?.length?1:0);
  const nLinhas=nCab+(rows.length||(state==="loading"?0:1));
  const r=Math.min(foco.r,nLinhas-1);
  const colunasNaLinha=r<grupos.length?grupos[r].headers.length:r>=nCab&&!rows.length?1:nColunas;
  const eff={r,c:Math.min(foco.c,colunasNaLinha-1)};
  // NA VERTICAL, A COLUNA É A QUE SE VÊ, e não a posição da célula na linha: num cabeçalho agrupado uma célula cobre
  // várias colunas. A coluna fica lembrada enquanto a célula do foco a cobre — subir ao grupo e descer volta à mesma.
  const coluna=React.useRef(0);
  // Conferido na chegada do foco E na hora da tecla: as colunas podem mudar com o foco parado, e uma tecla que não
  // andou não leva a coluna com ela.
  const lembrar=(celula:HTMLTableCellElement)=>{
    let inicio=0;
    for(const antes of Array.from((celula.parentElement as HTMLTableRowElement).cells).slice(0,celula.cellIndex))inicio+=antes.colSpan;
    if(coluna.current<inicio||coluna.current>=inicio+celula.colSpan)coluna.current=inicio;
  };
  const naColuna=(r:number)=>{
    const linhas=grade.current!.rows;
    const celulas=linhas[Math.max(0,Math.min(r,linhas.length-1))].cells;
    let i=0,ate=0;
    while(i<celulas.length-1&&(ate+=celulas[i].colSpan)<=coluna.current)i++;
    return i;
  };
  // A CÉLULA DESTA GRADE que contém o elemento: numa grade dentro da célula de outra, a `th`/`td` mais perto é a de
  // dentro, e cada grade só mexe nas suas.
  const celulaDaGrade=(el:Element|null|undefined):HTMLTableCellElement|null=>{
    let celula=el?.closest<HTMLTableCellElement>("th,td")??null;
    while(celula&&celula.closest("table")!==grade.current)celula=celula.parentElement?.closest<HTMLTableCellElement>("th,td")??null;
    return celula;
  };
  // Quem tem o foco no documento DA GRADE, que pode ser o de uma janela à parte ou um shadow root.
  const comFoco=()=>(grade.current?.getRootNode() as Document|ShadowRoot|undefined)?.activeElement??null;
  // Mover é reposicionar NO DOM e focar. `setFoco` só existe para o `tabIndex` da próxima
  // renderização; quem devolve o foco de verdade é o `.focus()` aqui. Devolve se o foco ANDOU.
  const irPara=(r:number,c:number,opcoes?:FocusOptions)=>{
    const linhas=grade.current?.rows;
    if(!linhas?.length)return false;
    const nr=Math.max(0,Math.min(r,linhas.length-1));
    const nc=Math.max(0,Math.min(c,linhas[nr].cells.length-1));
    const alvo=linhas[nr].cells[nc];
    // a célula de esqueleto não recebe o foco (e a parada fica onde está); sem coluna à vista, a linha não tem célula
    if(!alvo?.hasAttribute("tabindex"))return false;
    const andou=comFoco()!==alvo;
    setFoco({r:nr,c:nc});
    alvo.focus(opcoes);
    return andou;
  };
  // A PARADA DE TAB É A CÉLULA DO FOCO, também depois de um desenho: ligar os filtros ou os grupos, ordenar ou tirar linhas
  // de cima muda a célula do foco de lugar sem o foco "chegar" de novo.
  React.useLayoutEffect(()=>{
    const celula=celulaDaGrade(comFoco());
    if(!celula)return;
    const r=(celula.parentElement as HTMLTableRowElement).rowIndex,c=celula.cellIndex;
    if(r!==foco.r||c!==foco.c)setFoco({r,c});
  });
  // O ESC NUM CAMPO DE LISTA FECHADO, NA LINHA DOS FILTROS, é da grade: o motor do campo apagaria o valor escolhido. Com a
  // lista aberta, é dele. No corpo, o campo é do app, e o Esc chega a ele.
  const escDoFiltro=(e:React.KeyboardEvent<HTMLTableElement>)=>{
    const alvo=e.target as HTMLElement;
    if(e.key!=="Escape"||alvo.getAttribute("role")!=="combobox"||alvo.getAttribute("aria-expanded")==="true")return;
    const celula=celulaDaGrade(alvo);
    if(!celula||celula===alvo||!celula.parentElement?.classList.contains("datagrid-filters"))return;
    e.preventDefault();e.stopPropagation();
    irPara((celula.parentElement as HTMLTableRowElement).rowIndex,celula.cellIndex);
  };
  // O TOQUE NUM CONTROLE DENTRO DA CÉLULA QUE É A PARADA DE TAB: o motor dos campos trata tudo o que está dentro de um
  // `tabindex` diferente de -1 como já clicável, e a etiqueta do filtro deixava de abrir a lista. Enquanto o toque passa,
  // a célula fica em -1 (continua focável) e volta logo depois.
  const apertou=(e:React.MouseEvent<HTMLTableElement>)=>{
    const celula=celulaDaGrade(e.target as Element);
    if(!celula||celula===e.target||celula.tabIndex!==0)return;
    celula.tabIndex=-1;
    setTimeout(()=>{if(!grade.current?.querySelector(':scope > * > tr > [tabindex="0"]'))celula.tabIndex=0});
  };
  // O PAINEL FECHADO PELO X: o foco volta à célula de onde ele abriu, mas só DEPOIS de o painel sair de verdade (o app pode
  // perguntar antes, ou responder tarde) e só se ficou SEM LUGAR: no corpo da página, ou na caixa em volta da grade (a
  // janela que a contém). Se o app o pôs noutro lugar, é lá que ele fica.
  const voltarA=React.useRef<string|null>(null);
  const semLugar=()=>{
    const tabela=grade.current!;
    let ativo=tabela.ownerDocument.activeElement;
    while(ativo?.shadowRoot?.activeElement)ativo=ativo.shadowRoot.activeElement;
    return !ativo||ativo===tabela.ownerDocument.body||ativo.contains(tabela);
  };
  // OUTRA LINHA, OUTRO PAINEL: o conteúdo nasce de novo (abaixo), e o foco que estava dentro dele ia para o corpo da
  // página. Ele volta ao controle que está no mesmo lugar no painel novo; se não houver, ao botão de fechar. A posição é
  // lida agora, no desenho, com o painel anterior ainda na tela.
  const painel=React.useRef<HTMLElement>(null);
  const noPainel=painel.current?Array.from(painel.current.querySelectorAll(FOCAVEIS)).indexOf(comFoco() as Element):-1;
  React.useLayoutEffect(()=>{
    const el=painel.current;
    if(!el||noPainel<0||!semLugar())return;
    const controles=el.querySelectorAll<HTMLElement>(FOCAVEIS);
    (controles[noPainel]??controles[0])?.focus({preventScroll:true});
  },[linhaAberta?.id]);
  React.useEffect(()=>{
    const id=voltarA.current,tabela=grade.current;
    if(id==null||!tabela)return;
    if(linhaAberta){if(linhaAberta.id!==id)voltarA.current=null;return}
    voltarA.current=null;
    const voltar=()=>{
      const ri=rows.findIndex(x=>x.id===id),linha=tabela.tBodies[0]?.rows[ri];
      if(linha)irPara(nCab+ri,linha.cells.length-1,{preventScroll:true});
    };
    if(semLugar()){voltar();return}
    // O painel saiu com a pergunta do app ainda na tela (um `ConfirmDialog`): o foco só se solta quando ela fecha.
    const janela=(comFoco() as Element|null)?.closest('[role="alertdialog"],[role="dialog"]');
    if(!janela||janela.contains(tabela))return;
    let espera:ReturnType<typeof setTimeout>|undefined;
    const saiu=()=>{espera=setTimeout(()=>{
      if(janela.contains(tabela.ownerDocument.activeElement))return;
      parar();
      if(semLugar())voltar();
    })};
    // Sair da página com o foco dentro só avisa (`focusout`) no Chromium; no Firefox e no Safari o foco cai no corpo calado.
    // Por isso a saída da janela também se vigia.
    const vigia=new MutationObserver(()=>{if(!janela.isConnected)saiu()});
    const parar=()=>{clearTimeout(espera);janela.removeEventListener("focusout",saiu);vigia.disconnect()};
    janela.addEventListener("focusout",saiu);
    vigia.observe(janela.getRootNode(),{childList:true,subtree:true});
    return parar;
  },[linhaAberta?.id]);
  // Em janela estreita o painel aperta a tabela, e o botão com o foco saía da vista. Só quando o foco está NA LINHA que
  // abriu: um painel que o app abre por conta própria não faz a página rolar.
  React.useEffect(()=>{
    const ativo=comFoco(),linha=linhaAberta&&grade.current?.tBodies[0]?.rows[rows.indexOf(linhaAberta)];
    if(ativo&&linha?.contains(ativo))ativo.scrollIntoView?.({block:"nearest",inline:"nearest"});
  },[linhaAberta?.id]);
  const teclado=(e:React.KeyboardEvent<HTMLTableElement>)=>{
    const alvo=e.target as HTMLElement;
    const celula=celulaDaGrade(alvo);
    if(!celula)return;
    const r=(celula.parentElement as HTMLTableRowElement).rowIndex,c=celula.cellIndex;
    // DENTRO de um widget da célula, o teclado é DELE. Interceptar as setas aqui quebraria o
    // campo de texto que um dia entre numa célula, e é o defeito que o probe de teclado pegou
    // no `Space` dos bancos com <input> (`digitaTexto`).
    const dentro=alvo!==celula;
    if(dentro){
      // O Esc que a grade usa não sobe: num `Dialog` ou `Drawer`, ele fechava a janela junto.
      if(e.key==="Escape"){e.preventDefault();e.stopPropagation();irPara(r,c)}
      return;
    }
    lembrar(celula);
    // O SALTO DE PÁGINA é de 10 linhas e é ARBITRÁRIO com aval: a APG diz "um número de linhas
    // definido pelo autor". 10 é o que cabe numa tela sem passar do fim na maioria das grades.
    const salto=10;
    // Da direita para a esquerda, a célula seguinte está à esquerda.
    const adiante=rtl?-1:1;
    const vertical=(nr:number)=>irPara(nr,naColuna(nr));
    switch(e.key){
      case "ArrowRight":e.preventDefault();irPara(r,c+adiante);break;
      case "ArrowLeft":e.preventDefault();irPara(r,c-adiante);break;
      case "ArrowDown":e.preventDefault();vertical(r+1);break;
      case "ArrowUp":e.preventDefault();vertical(r-1);break;
      case "PageDown":e.preventDefault();vertical(r+salto);break;
      case "PageUp":e.preventDefault();vertical(r-salto);break;
      // a coluna só é anotada se o foco andou: no próprio grupo, ou carregando, a tecla não leva a coluna com ela
      case "Home":e.preventDefault();if(irPara(e.ctrlKey?0:r,0))coluna.current=0;break;
      case "End":e.preventDefault();if(irPara(e.ctrlKey?(grade.current!.rows.length-1):r,nColunas-1))coluna.current=nColunas-1;break;
      // ENTRAR NA CÉLULA. Se ela não tem widget, não há o que fazer e a tecla segue seu caminho
      // (um `Enter` numa célula de texto não deve engolir nada).
      case "Enter":case "F2":{
        // o `Enter` segurado não entra: ele abria e fechava o painel sem parar
        if(e.repeat)break;
        const todos=Array.from(celula.querySelectorAll<HTMLElement>(FOCAVEIS));
        // Um valor escolhido no filtro de lista tem o botão de tirar ANTES do campo: o `Enter` vai para o campo, e não
        // para o botão, onde o `Enter` seguinte apagava o filtro. E os controles de verdade vêm antes: a caixa focável em
        // volta de um botão (o menu de contexto, a dica de um botão desativado) não toma o lugar dele.
        const fora=todos.filter(x=>!x.closest(".combobox-chip"));
        const w=fora.find(x=>x.matches("button,a[href],input,select,textarea"))??fora[0]??todos[0];
        if(w){e.preventDefault();w.focus()}
        break;
      }
    }
  };
  // O FOCO QUE CHEGA POR CLIQUE OU POR TAB também reposiciona o roving. Sem isto, sair da grade
  // e voltar devolveria o foco à célula ANTIGA, e clicar numa célula deixaria o tab stop noutra.
  const focoEntrou=(e:React.FocusEvent<HTMLTableElement>)=>{
    const celula=celulaDaGrade(e.target as Element);
    if(celula){
      setFoco({r:(celula.parentElement as HTMLTableRowElement).rowIndex,c:celula.cellIndex});
      lembrar(celula);
    }
  };
  // A ALÇA NO TECLADO faz o que o arrasto faz: reparte o passo pelas colunas que o cabeçalho cobre, na proporção delas, e
  // cada uma para no menor e no maior tamanho que ela tem. O `id` de um grupo não vai para o app.
  const redimensionar=(h:ReturnType<typeof table.getHeaderGroups>[number]["headers"][number],passo:number)=>{
    const total=h.getSize();
    const parte=total?Math.max(passo/total,-.999999):0;
    const tamanhos:ColumnSizingState={...columnSizing};
    for(const folha of h.getLeafHeaders().filter(l=>!l.subHeaders.length)){
      const {minSize=20,maxSize=Number.MAX_SAFE_INTEGER}=folha.column.columnDef;
      const t=folha.column.getSize();
      tamanhos[folha.column.id]=Math.round(Math.min(Math.max(t+t*parte,minSize),maxSize)*100)/100;
    }
    setColumnSizing(tamanhos);
  };
  const rove=(r:number,c:number)=>eff.r===r&&eff.c===c?0:-1;
  const sortIcon=(dir:false|"asc"|"desc")=>dir==="asc"?"caret-up":dir==="desc"?"caret-down":"caret-up-down";
  // F5: a barra de lote. Duas referências independentes chegam
  // à MESMA anatomia — contagem, divisória, ações, e um jeito de limpar —, então é
  // ela que entra. O que não entra é o resto das duas: barra `position:fixed` sobre a
  // janela inteira (decisão da APLICAÇÃO, não de um componente que o consumidor põe
  // onde quer, e briga de z-index de graça) e animação por biblioteca de movimento.
  //
  // E ela não tem CSS NENHUM: é `Toolbar` + `ToolbarButton` + `ToolbarSeparator`, que
  // já são superfície flutuante com pele e teclado de setas do Base UI, mais `.hint`
  // para a contagem. A referência desenha a mesma barra à mão em 57 linhas.
  //
  // As linhas vão como as ORIGINAIS e de antes do filtro, igual ao onSelectionChange —
  // agir em lote sobre o que o filtro escondeu é o que o consumidor pediu ao marcar.
  const emLote=bulkActions?.length?table.getPreFilteredRowModel().flatRows.filter(r=>rowSelection[r.id]).map(r=>r.original):[];
  const limparSelecao=()=>table.resetRowSelection();
  // F10: o botão DIZ o escopo, e é essa a exigência do item — "exportar" sozinho
  // esconde a pergunta que importa: exportar o quê, tudo ou o que está na tela?
  // A precedência é a que a pessoa acabou de fazer: se marcou, é o marcado; se
  // filtrou, é o filtrado; senão é tudo.
  //
  // FRONTEIRA, e ela não se move: a grade não gera arquivo nem baixa nada. Formato,
  // codificação e transporte são do consumidor — é a mesma linha que a Parte G traça
  // para o envio de arquivo. O que entra é a peça de interface e o escopo certo.
  const selecionadasExp=onExport?table.getPreFilteredRowModel().flatRows.filter(r=>rowSelection[r.id]).map(r=>r.original):[];
  const filtradas=onExport?table.getFilteredRowModel().rows.map(r=>r.original):[];
  const escopo=selecionadasExp.length?{linhas:selecionadasExp,filtered:false,selected:true,sufixo:s.dataGridExportSelected}
    :filtradas.length!==data.length?{linhas:filtradas,filtered:true,selected:false,sufixo:s.dataGridExportFiltered}
    :{linhas:filtradas,filtered:false,selected:false,sufixo:s.dataGridExportRows};
  const exportar=onExport?<Button variant="secondary" leadingIcon="download" onClick={()=>onExport(escopo.linhas,{count:escopo.linhas.length,filtered:escopo.filtered,selected:escopo.selected})}>
    {`${s.dataGridExport} ${escopo.linhas.length} ${escopo.sufixo}`}</Button>:null;
  const busca=filterable?<SearchField value={globalFilter} onChange={e=>setGlobalFilter(e.target.value)} placeholder={s.dataGridFilter} aria-label={s.dataGridFilter}/>:null;
  // F7: esconder coluna é escolher várias de uma lista — o mesmo `MultiCombobox` da
  // faceta do F3. Terceira peça desta parte que entra por reuso em vez de construção.
  const ocultaveis=hideableColumns?table.getAllLeafColumns().filter(c=>c.getCanHide()&&c.id!=="select"):[];
  const itensColuna=ocultaveis.map(c=>({value:c.id,label:nomeDaColuna(c)}));
  const seletorColunasEl=hideableColumns?<MultiCombobox items={itensColuna} value={itensColuna.filter(i=>table.getColumn(i.value)?.getIsVisible())}
    onValueChange={v=>setColumnVisibility(Object.fromEntries(ocultaveis.map(c=>[c.id,v.some(i=>i.value===c.id)])))}
    label={<span className="sr-only">{s.dataGridColumns}</span>} placeholder={s.dataGridColumns}/>:null;
  // O Cluster só entra com DOIS ou mais controles: sozinho, cada um continua item de
  // grade e ocupa a largura toda, como antes desta parte. Medido no F7.
  const controles=[busca,seletorColunasEl,exportar].filter(Boolean).map((c,i)=><React.Fragment key={i}>{c}</React.Fragment>);
  // F8: dado velho sem aviso é pior que tela vazia — então o aviso é TEXTO, e não uma
  // cor. `Alert` já resolve os dois lados: `danger` vira role="alert" (interrompe),
  // os outros viram role="status" (entra na próxima pausa do leitor de tela).
  //
  // `loading` NÃO apaga o que já está na tela: recarregar não é motivo para o
  // consumidor perder o que estava lendo. Só quando não há linha nenhuma é que
  // entram os esqueletos. O `aria-busy` diz o resto.
  //
  // Os nomes daqui são os DESTA grade. A Parte J é que vai nomear os estados
  // universais uma vez só — antecipá-la aqui criaria o segundo vocabulário que ela
  // existe para impedir.
  //
  // A Parte J (09/08/2026) nomeou os estados universais, e este `state` passou a ACEITÁ-LOS —
  // era a previsão escrita no parágrafo acima e ela se cumpriu sem renomear nada: `stale` e
  // `partial` já se chamavam assim. `loading` e `error` continuam sendo DESTA grade e de
  // propósito: nos sete universais a tela AINDA SERVE, e sem linha nenhuma ela não serve.
  //
  // As três frases da grade ficam, e não é apego — elas falam de LINHAS ("algumas linhas não
  // puderam ser carregadas") onde a universal fala do genérico ("parte disto"). Mais específico
  // ganha de mais geral; o universal entra para os quatro estados que a grade não tinha.
  const carregando=state==="loading";
  const universal=state&&state!=="loading"&&state!=="error"?state:null;
  const recado=state&&!carregando?(stateMessage??(state==="stale"?s.dataGridStale:state==="partial"?s.dataGridPartial:state==="error"?s.dataGridError:proprio(s.universalState,state))):null;
  // O marcador vai na GRADE, não no recado: quem está obsoleto é a tabela, e o `Alert` é só
  // como ela conta isso. Achado pelo check 30 na primeira execução dele — eu tinha marcado o
  // recado, e com `state="loading"` não há recado nenhum, então o estado não chegava ao DOM.
  // S-10 (o MNT-40, aprovado em 05/11/2026 como valor novo): com `stickyHeader="page"` a caixa não ganha teto nem rolagem
  // de cima para baixo, e o cabeçalho anda com a PÁGINA até encostar embaixo do que fica parado no topo dela (a barra do
  // `AppShell`, o cabeçalho do site). Só com CSS não dá: a caixa rola de lado, e um elemento grudento gruda no contêiner de
  // rolagem mais próximo — a caixa, não a página. Então o deslocamento é medido aqui, a cada rolagem.
  // O painel de detalhe muda a largura da tabela, e a coluna de detalhes que chega traz um cabeçalho novo: medir de novo.
  usePresoNaPagina(stickyHeader==="page",grade,`${detailRowId}|${comDetalhe}`);
  return <div className={cx("datagrid",stickyHeader===true&&"datagrid-sticky",stickyHeader==="page"&&"datagrid-sticky-page",dividers&&"datagrid-dividers",fit&&"datagrid-fit",className)} data-state={state}>
    {emLote.length>0&&<Toolbar label={s.dataGridBulkLabel}>
      <span className="hint">{emLote.length} {s.dataGridSelected}</span>
      <ToolbarSeparator/>
      {bulkActions?.map(a=><ToolbarButton key={a.id} size="sm" leadingIcon={a.icon} onClick={()=>a.onAction(emLote,limparSelecao)}>{a.label}</ToolbarButton>)}
      <ToolbarButton size="sm" onClick={limparSelecao}>{s.dataGridClearSelection}</ToolbarButton>
    </Toolbar>}
    {/* A busca sozinha continua sendo item de GRADE, ocupando a largura toda, como
        antes do F7 — medido: dentro de um Cluster ela cairia de 900px para 207px, e
        isso seria mudança de aparência para quem já usa `filterable` e não pediu nada.
        O Cluster só entra quando há um segundo controle para ficar ao lado dele. */}
    {controles.length>1?<Cluster>{controles}</Cluster>:controles[0]??null}
    {recado&&<Alert variant={state==="error"?"danger":universal?stateSeverity(universal):"warning"}>{recado}</Alert>}
    {/* F9: as duas colunas só existem COM o painel aberto. É a lição do F7: não mudar o desenho de quem não pediu nada.
        A largura do painel é `--datagrid-detail-w`, e a decisão de caber é pela largura da JANELA (ver `.datagrid-split`
        na folha). O EMBRULHO existe sempre, mesmo sem `renderDetail` (fechado, ele não tem caixa: `.datagrid-frame`):
        trocá-lo montava a tabela de novo, e o foco, a rolagem e o que se digitava iam junto (item 14). */}
    <div className={linhaAberta&&renderDetail?"datagrid-split":"datagrid-frame"}>
    {/* A REGIÃO DE ROLAGEM PERDEU O `tabIndex={0}` que o `Table` mantém, e a diferença é o motivo de a regra existir:
        `scrollable-region-focusable` do axe cobra que um contêiner rolável tenha COMO ser alcançado pelo teclado, e a
        grade agora tem células focáveis dentro — inclusive a de "vazio". Manter o `tabIndex` daria uma parada de Tab a
        mais ANTES da grade, e a APG pede que a grade inteira seja UMA parada. */}
    <div className="table-wrap" role="region" aria-label={label??s.tableLabel} aria-busy={carregando||undefined}>
      {/* `aria-rowcount`/`aria-colcount` só aparecem quando há PAGINAÇÃO, e é aí que eles
          significam alguma coisa: o DOM tem uma página, o conjunto tem mais. Sem paginação, o
          que está no DOM é o total, e declarar o óbvio é ruído para o leitor de tela.
          A conta soma TODAS as linhas do cabeçalho (grupos, títulos e filtros), como a especificação manda. */}
      <table ref={grade} role="grid" aria-label={label??s.tableLabel} onKeyDown={teclado} onKeyDownCapture={escDoFiltro}
        onFocus={focoEntrou} onMouseDownCapture={apertou}
        aria-rowcount={pageSize==null?undefined:rowCount==null?table.getPreFilteredRowModel().rows.length+nCab:rowCount<0?-1:rowCount+nCab}
        aria-colcount={pageSize!=null?nColunas:undefined}>
        <thead>{grupos.map((hg,hi)=><tr key={hg.id}>{hg.headers.map((h,ci)=>{
          const dir=h.column.getIsSorted();
          return <th key={h.id} colSpan={h.colSpan} tabIndex={rove(hi,ci)} className={cx(h.column.id==="select"&&"datagrid-selcol",resizableColumns&&h.isPlaceholder&&h.column.getCanResize()&&"datagrid-nohandle")||undefined} aria-sort={dir==="asc"?"ascending":dir==="desc"?"descending":undefined} style={resizableColumns?{width:h.getSize()}:undefined}>
            {h.isPlaceholder?null:h.column.getCanSort()
              ?<button type="button" tabIndex={-1} className="datagrid-sort" onClick={h.column.getToggleSortingHandler()}>{flexRender(h.column.columnDef.header,h.getContext())}<Icon name={sortIcon(dir)} size="sm" className="datagrid-sort-icon"/></button>
              :flexRender(h.column.columnDef.header,h.getContext())}
            {/* A alça é um <button> e não um <div>: arrastar com o mouse é o que o motor
                entrega, e teclado é o que ele NÃO entrega. Coluna que só se redimensiona
                com mouse é funcionalidade que exclui — as setas movem 16px por toque. */}
            {resizableColumns&&!h.isPlaceholder&&h.column.getCanResize()&&<button type="button" className="datagrid-resizer"
              aria-label={`${s.dataGridResize}: ${nomeDaColuna(h.column)}`}
              onMouseDown={h.getResizeHandler()} onTouchStart={h.getResizeHandler()}
              onKeyDown={e=>{const d=(e.key==="ArrowLeft"?-16:e.key==="ArrowRight"?16:0)*(rtl?-1:1);if(!d)return;e.preventDefault();
                redimensionar(h,d)}}/>}
          </th>;
        })}</tr>)}
        {!!filters?.length&&<tr className="datagrid-filters">{table.getVisibleLeafColumns().map((col,ci)=>{
          const spec=filters.find(f=>f.column===col.id);
          return <th key={col.id} tabIndex={rove(grupos.length,ci)} className={col.id==="select"?"datagrid-selcol":undefined}>{spec?<GridFilter col={col as Column<DataGridFeatures,T,unknown>} spec={spec} name={`${s.dataGridFilter} ${spec.label}`}/>:null}</th>;
        })}</tr>}</thead>
        <tbody>
          {/* `aria-selected` na LINHA só existe quando a grade é selecionável: numa grade sem
              seleção, dizer `aria-selected="false"` em toda linha anuncia um estado que não
              existe. E ele só é válido aqui porque o papel é `grid` — em `table` seria inválido.
              O esqueleto de carregamento vem da MAIN e é irmão disto, não alternativa: ele
              responde "ainda não chegou", e o `aria-selected` responde "esta linha está
              escolhida". */
          }
          {carregando&&!rows.length
            ? Array.from({length:pageSize??3},(_,i)=><tr key={`sk${i}`}>{table.getVisibleLeafColumns().map(c=><td key={c.id}><Skeleton className="datagrid-skeleton"/></td>)}</tr>)
            : rows.length?rows.map((row,ri)=><tr key={row.id} aria-selected={selectable&&(row.getCanSelect()||row.getIsSelected())?row.getIsSelected():undefined} data-selected={row.getIsSelected()||undefined}>{row.getVisibleCells().map((cell,ci)=><td key={cell.id} tabIndex={rove(nCab+ri,ci)} className={cell.column.id==="select"?"datagrid-selcol":undefined}>{flexRender(cell.column.columnDef.cell,cell.getContext())}</td>)}</tr>)
            :<tr><td colSpan={nColunas} tabIndex={rove(nCab,0)} className="datagrid-empty">{s.dataGridEmpty}</td></tr>}
        </tbody>
      </table>
    </div>
    {linhaAberta&&renderDetail&&<aside ref={painel} className="datagrid-detail" aria-label={s.dataGridDetailPanel}>
      <div className="datagrid-detail-head">
        <IconButton icon="x" label={s.close} size="sm" variant="ghost" onKeyDown={semRepetir}
          onClick={()=>{voltarA.current=linhaAberta.id;setDetailRowId(null)}}/>
      </div>
      {/* A chave é a linha: o que se digitou no painel de uma não aparece no da outra. */}
      <React.Fragment key={linhaAberta.id}>{renderDetail(linhaAberta.original)}</React.Fragment>
    </aside>}
    </div>
    {paginated&&table.getPageCount()>1&&<Pagination page={pageIndex+1} total={table.getPageCount()} onPageChange={p=>table.setPageIndex(p-1)}/>}
  </div>;
}
