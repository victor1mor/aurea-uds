"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, {useRef, forwardRef, cloneElement, type ButtonHTMLAttributes, type HTMLAttributes, type ReactElement, type RefAttributes} from "react";
import {molaDoToken, podeAnimar, useDestaqueQueDesliza, useIconesQueTrocam, useLarguraComMola, useSegurar, useTomQueMuda, TextoQueTroca} from "./vida-client.js";
import {classesResponsivas, ehResponsivo, juntarToque, peleDoEixo, soOValor, valorBase, type Orientation, type Responsive} from "./pure.js";
import {useResponsiveValue} from "./responsivo-runtime.js";
import {Toolbar as BaseToolbar} from "@base-ui/react/toolbar";
import {Menu as BaseMenu} from "@base-ui/react/menu";
import {Toggle as BaseToggle} from "@base-ui/react/toggle";
import {ToggleGroup as BaseToggleGroup} from "@base-ui/react/toggle-group";
import {cx, useAureaStrings, useDeslize, usePortalContainer, DentroDoProviderContext, avisosAncorados, type AureaStrings} from "./internal.js";
import {Kbd} from "./markup.js";
import {Icon, useAureaTheme, type IconName, type AureaIcon} from "./system.js";

// A ordem do nome segue a FAMÍLIA, e a inconsistência é herdada: em `outline`/`ghost` o tom vem
// primeiro (`danger-outline`, `primary-outline`); em `link` vem depois (`link-danger`), porque ali
// `link` é a base e o tom modifica. Que este enum seja o produto cartesiano de dois eixos
// achatados num só é o achado `G-API-01`, e a partir daqui ele é ATALHO, não a API: os treze
// nomes continuam valendo, continuam saindo com a mesma classe e continuam desenhando o mesmo
// pixel — quem quiser os dois eixos usa `appearance` + `tone`.
// 0.32.0 (decisão do Victor, 11/10/2026, "A"): os dois de fundo neutro da referência — `secondary`
// com a letra da marca e `tertiary` com a letra normal. O `tertiary` é o `secondary` de até a 0.31.0 e
// era o PADRÃO até a 0.70.0.
// 0.71.0 (o D3, aprovado pelo Victor em 19/10/2026 — *"Aceito todas as recomendações do plano, de D1 a D20"*): o padrão é
// o da referência, o `primary`. Vale só quando NADA é pedido (nem `variant`, nem `appearance`, nem `tone`); quem passa um
// dos eixos continua com o outro no neutro/cheio de antes (o `tertiary`), para `appearance="ghost"` sozinho não virar
// amarelo.
export type ButtonVariant="primary"|"secondary"|"tertiary"|"outline"|"ghost"|"primary-outline"|"primary-ghost"|"danger"|"danger-outline"|"danger-ghost"|"link"|"link-primary"|"link-danger"|"nav"|"danger-soft";
// APARÊNCIA: quanto peso a caixa tem. `nav` é aparência própria (item de navegação, cor
// esmaecida em repouso), não um tom — por isso mora aqui e não ali.
// `soft` (15/10/2026, o "danger-soft" da referência): o fundo clarinho do tom e a letra do tom.
export type ButtonAppearance="solid"|"outline"|"ghost"|"link"|"nav"|"soft";
// TOM: o que a cor SIGNIFICA. Os cinco tons semânticos mais o neutro, e TODOS funcionam em
// TODAS as aparências — inclusive preenchido. `warning` entrou em 21/08/2026, quando o token de
// aviso deixou de resolver para a cor da marca no tema escuro (`G-TOKEN-02`).
export type ButtonTone="neutral"|"brand"|"danger"|"success"|"warning"|"info";
export type ComponentSize="xs"|"sm"|"md"|"lg"|"xl";

// O dicionário que desachata o enum. É a ÚNICA fonte da correspondência: o gate do
// `validate.py` lê daqui para provar que todo par ou tem regra no core ou está declarado
// ausente com motivo, e a ficha do registry declara os mesmos dois eixos.
// O `secondary` não tem célula própria nos dois eixos (a letra da marca no fundo neutro não é nenhum
// par aparência × tom): os eixos dele são os do `tertiary`, que valem só quando quem chama troca a
// aparência ou o tom — aí sai a célula pedida, como em todo atalho.
const EIXOS:Record<ButtonVariant,readonly [ButtonAppearance,ButtonTone]>={
  primary:["solid","brand"],secondary:["solid","neutral"],tertiary:["solid","neutral"],
  outline:["outline","neutral"],ghost:["ghost","neutral"],
  "primary-outline":["outline","brand"],"primary-ghost":["ghost","brand"],
  danger:["solid","danger"],"danger-outline":["outline","danger"],"danger-ghost":["ghost","danger"],
  link:["link","neutral"],"link-primary":["link","brand"],"link-danger":["link","danger"],
  nav:["nav","neutral"],"danger-soft":["soft","danger"]};
// Atalhos que NÃO têm classe própria (15/10/2026): saem como os dois eixos (`btn-soft btn-tone-danger`), e herdam as
// regras de cor do tom nos dois temas em vez de repeti-las numa classe nova.
const SO_EIXOS=new Set<ButtonVariant>(["danger-soft"]);
// caminho de volta: par → nome antigo. Existir aqui significa "o core já pinta esta célula com
// uma classe própria", e é o que garante que NENHUMA baseline se mexe: `appearance="outline"`
// + `tone="danger"` emite `.btn-danger-outline`, o mesmo DOM de sempre.
const CLASSE_ANTIGA=new Map<string,ButtonVariant>(
  (Object.entries(EIXOS) as [ButtonVariant,readonly [ButtonAppearance,ButtonTone]][])
    .filter(([v])=>v!=="secondary"&&!SO_EIXOS.has(v)).map(([v,[a,t]])=>[`${a}/${t}`,v] as const));
/** Resolve os dois eixos (ou o atalho) na classe que o core pinta. Exportada porque o teste
 *  cobra a matriz inteira, e porque quem monta um botão à mão precisa da mesma conta.
 *
 *  Não há degradação: toda célula dos dois eixos tem regra própria no core. A versão de
 *  21/08 rebaixava `solid` de success/info para `outline` porque faltava o par de token — o
 *  Victor recusou a degradação silenciosa e mandou consertar a infraestrutura, que é o que
 *  `--success`/`--success-foreground` e os irmãos são. `outline` voltou a ser só uma aparência
 *  que se pede, nunca o que sobra quando a nossa paleta não dá conta. */
export function buttonSkin(variant?:ButtonVariant,appearance?:ButtonAppearance,tone?:ButtonTone):string{
  // A variação sem eixo pedido é a própria classe — é o caminho do `secondary`, que não tem célula.
  if(variant===undefined&&appearance===undefined&&tone===undefined)return "btn-primary";
  if(appearance===undefined&&tone===undefined&&!(variant&&SO_EIXOS.has(variant)))return `btn-${variant??"tertiary"}`;
  const [a0,t0]=EIXOS[variant??"tertiary"];
  const a=appearance??a0, t=tone??t0;
  const antiga=CLASSE_ANTIGA.get(`${a}/${t}`);
  return antiga?`btn-${antiga}`:cx(`btn-${a}`,`btn-tone-${t}`);
}
// href: um botão que NAVEGA é um link, e link é <a>. A pele é a mesma (.btn), a semântica
// não: leitor de tela anuncia link, o meio-clique abre em nova aba, o Enter funciona sem JS.
// Desabilitado + href = <a> SEM href e com aria-disabled: link não tem estado disabled.
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>,RefAttributes<HTMLButtonElement>{variant?:ButtonVariant;appearance?:ButtonAppearance;tone?:ButtonTone;size?:Responsive<ComponentSize>;loading?:boolean;leadingIcon?:AureaIcon;trailingIcon?:AureaIcon;href?:string;fullWidth?:boolean;
  /** O lote 152: o botão nunca fica mais estreito do que já foi — o texto troca (Assinar → Assinado) e a largura fica; o
   *  formulário em volta não anda. Se o texto novo for mais largo, ele cresce com a mola. */
  keepWidth?:boolean;
  /** Menos peso (15/10/2026): a letra apagada e um degrau menor (12 no `sm`) — o botão de ferramenta de um topo de
   *  site, como o "Theme" da referência. A caixa e o fundo são os da aparência escolhida. */
  quiet?:boolean;
  /** O lote 137 (a paridade com o nativo, o mesmo nome): o encaixe LIVRE antes do texto — o logo de um serviço ("Entrar com
   *  …"), uma imagem do app. Vem antes do `leadingIcon`. A Aurea não tinge o que entra: a marca de terceiro tem cor própria. */
  leading?:React.ReactNode;
  /** O mesmo encaixe, depois do texto (depois do `trailingIcon`). */
  trailing?:React.ReactNode;
  /** C-03 (24/09/2026): numa fila (`Cluster`), divide o espaço em partes iguais com os outros botões
   *  que também têm `grow`. O `fullWidth` não serve ali: ele pede a linha inteira. */
  grow?:boolean;
  /** M-01 (25/09/2026): o elemento que o botão desenha no lugar do `<button>`/`<a>` — o link do
   *  roteador do app, por exemplo: `render={<Link href="/relatorios" />}`. O elemento recebe a pele,
   *  o conteúdo (ícones, texto, atalho) e os atributos do botão; o destino é dele. Desativado ou
   *  carregando, o clique é BARRADO também nele, como no link desativado (AUD-0004). */
  render?:ReactElement;
  /** C-13 (24/09/2026): atributos de LINK, que só valem com `href` — sem ele são ignorados. Antes
   *  chegavam ao `<a>` em tempo de execução, mas o tipo não os aceitava, e `target="_blank"` não
   *  compilava. */
  target?:React.HTMLAttributeAnchorTarget;rel?:string;download?:boolean|string;
  /** O atalho, à mostra e anunciado. Texto: uma caixinha só ("⌘K"). LISTA (15/10/2026): uma caixinha por tecla, como
   *  a busca da referência (`["Ctrl", "K"]`), e o leitor de tela recebe a combinação (`Control+K`). */
  kbd?:string|readonly string[];
  /** DOC-11 (16/11/2026): o toque, com o mesmo nome do nativo e da referência. O `onClick` continua valendo, como apelido;
   *  com os dois, rodam os dois, o `onPress` primeiro. O evento é o do clique (também pelo Enter e pelo Espaço). */
  onPress?:(e:React.MouseEvent<HTMLButtonElement>)=>void;
  /**
   * GAR-14 (0.28.0): o botão COMPARTILHA. Ele pergunta ao navegador se sabe compartilhar este link
   * (`navigator.canShare`) — detectar o recurso, e não adivinhar o aparelho, é o padrão da web. Sabe
   * (celular; Chrome, Edge e Safari no computador): abre a janela do aparelho, e cancelar não é erro.
   * Não sabe: copia o link e mostra "Link copiado" preso ao botão, com a medida dele. A cópia falhou:
   * avisa e mostra o link selecionado. O aviso fala com o leitor de tela nos dois casos.
   * Sem `url`, é o endereço da página. O aviso precisa do `AureaProvider` (ou do `aurea.js` na página).
   * Só vale no `<button>`: com `href` ou `render`, é ignorado.
   */
  share?:ButtonShareData;
  /** O brilho (ADR-0086, 28/10/2026): no botão principal (`primary`), uma sombra difusa embaixo, na cor dele a 40%. É
   *  acabamento que o app escolhe; o foco continua o anel. Escreve `data-glow` — o mesmo atributo num contêiner vale para
   *  os botões de dentro, e `glow={false}` tira um deles. Nos outros botões, não desenha nada. */
  glow?:boolean;
  /** O fio (ADR-0086): em volta do botão de fundo suave (`soft` e de contorno), o tom a 30%, por dentro. É linha — a
   *  exceção nomeada à ADR-0072, só quando o app escolhe. Escreve `data-ring`, com a mesma regra do contêiner. */
  ring?:boolean;
  /** SEGURAR PARA CONFIRMAR (o lote 124): o botão só age depois de segurado — mouse, dedo, Espaço ou Enter. Ele enche
   *  enquanto a pessoa segura; soltar antes volta e balança. No fim, chama esta função (o clique, sozinho, não faz nada).
   *  O texto depois de confirmar é do app: troque o `children` (e o `leadingIcon` para `check`, que se desenha). */
  onHoldConfirm?:()=>void;
  /** Quanto tempo segurar, em ms. Padrão: 1200. */
  holdDuration?:number;
  /** O estado confirmado, controlado: `false` esvazia o botão de novo. Sem ele, o botão confirma uma vez só. */
  holdConfirmed?:boolean;
  /** O TEXTO DO OCUPADO (o lote 149), o mesmo do nativo. Sem ele, o texto fica, como sempre. Com um texto, ele toma o lugar
   *  do `children` enquanto o botão está ocupado ("Salvando…"): só as letras que mudam sobem, e a largura acompanha com a
   *  mola. `false`: o texto sai e o botão VIRA UM CÍRCULO, só com a rodinha (a largura vai à altura, com a mola); o leitor de
   *  tela continua ouvindo o nome do botão. Sem efeito com `fullWidth` e `grow`, que pedem a largura. */
  loadingText?:string|false}
/** O que o `Button share` compartilha (GAR-14). Os nomes são os do `navigator.share` da web. */
export interface ButtonShareData{url?:string;title?:string;text?:string}
// GAR-14 (0.28.0) · o compartilhar do `Button`, a contraparte React do `share` do `aurea.js` — a mesma
// regra nos dois: detectar o recurso; `AbortError` (a pessoa cancelou) não diz nada; sem o recurso,
// copiar e avisar preso ao botão; a cópia falhou, avisar e mostrar o link. Fora do `AureaProvider`, o
// aviso é do `aurea.js`, quando ele está na página; sem nenhum dos dois, o botão ainda compartilha e
// copia, mas não tem como avisar — e diz isso uma vez no console, em vez de ficar mudo.
let avisouSemProvider=false;
async function compartilhar(botao:HTMLElement,dados:ButtonShareData,s:AureaStrings,dentroDoProvider:boolean){
  const url=dados.url??window.location.href;
  const pacote:ShareData={url,...(dados.title?{title:dados.title}:null),...(dados.text?{text:dados.text}:null)};
  const vanilla=(window as unknown as {Aurea?:{share?:(gatilho:Element)=>unknown}}).Aurea;
  if(!dentroDoProvider&&vanilla?.share){vanilla.share(botao);return}
  const avisar=(falhou:boolean)=>{
    if(!dentroDoProvider){
      if(!avisouSemProvider){avisouSemProvider=true;console.error("Aurea: o <Button share> copiou o link, mas não tem como avisar — ponha o <AureaProvider> em volta do app (ou carregue o aurea.js na página).")}
      return;
    }
    // A distância do botão é a mesma do `Tooltip` e do `Popover` (8 = `--space-2`). O "Link copiado" fica 2 s (o lote 132;
    // era 1,5): a mesma conta do "copiado" do `CodeBlock` — 3 das 4 referências que dizem o número ficam 2 s.
    avisosAncorados.add({title:falhou?s.linkCopyFailed:s.linkCopied,type:falhou?"danger":"success",
      timeout:falhou?0:2000,data:{url:falhou?url:undefined},
      positionerProps:{anchor:botao,side:"bottom",align:"start",sideOffset:8}});
  };
  const sabeCompartilhar=typeof navigator.share==="function"&&(typeof navigator.canShare!=="function"||navigator.canShare(pacote));
  if(sabeCompartilhar){
    try{await navigator.share(pacote);return}
    catch(e){if((e as {name?:string}|null)?.name==="AbortError")return}
  }
  try{
    if(typeof navigator.clipboard?.writeText!=="function")throw new Error("sem área de transferência");
    await navigator.clipboard.writeText(url);
    avisar(false);
  }catch{avisar(true)}
}
// O GRUPO passa o desenho aos botões de dentro (0.32.0), como o `ButtonGroup` da referência: `variant`,
// `size` e desligado valem para todos, e cada botão pode trocar o seu. Fora de um grupo, nada muda.
interface GrupoDeBotoes{variant?:ButtonVariant;size?:Responsive<ComponentSize>;disabled?:boolean}
const GrupoDeBotoesContext=React.createContext<GrupoDeBotoes|null>(null);
// OCUPADO OU INERTE: O BOTÃO FICA NO FOCO, E NADA QUE O ACIONE PASSA (item 15b, 28/12/2026). O `disabled` do HTML barrava
// tudo de graça, mas tirava o foco; o `aria-disabled` não barra nada, quem barra é a peça. Vale para o que o app pôs e para o
// que outra peça pôs (o gatilho de um menu abre no `mousedown` e nas setas, não no clique). O foco, o passar o mouse (a dica
// que explica) e as teclas de sair e de andar continuam passando.
const barrar=(e:React.SyntheticEvent)=>{e.preventDefault();e.stopPropagation()};
// Acionam: Enter e Espaço (o clique), as setas de cima e de baixo (abrem o menu e a lista) e as letras (escolhem na lista
// fechada). Tab, Esc, as setas dos lados e os atalhos com Ctrl, Alt ou ⌘ passam.
const aciona=(e:React.KeyboardEvent)=>e.key==="Enter"||e.key===" "||e.key==="ArrowUp"||e.key==="ArrowDown"
  ||(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey);
function inertes(p:object):ButtonHTMLAttributes<HTMLButtonElement>{
  const d=p as ButtonHTMLAttributes<HTMLButtonElement>;
  const tecla=(deApp?:React.KeyboardEventHandler<HTMLButtonElement>)=>(e:React.KeyboardEvent<HTMLButtonElement>)=>{
    if(!aciona(e)){deApp?.(e);return}
    // Enter e Espaço: sem a ação do navegador (o clique, o envio do formulário) e sem subir para a linha em volta.
    if(e.key==="Enter"||e.key===" ")barrar(e);
  };
  return {onClick:barrar,onClickCapture:barrar,onDoubleClick:undefined,onDoubleClickCapture:undefined,onAuxClick:undefined,
    onAuxClickCapture:undefined,onMouseDown:undefined,onMouseDownCapture:undefined,onMouseUp:undefined,onMouseUpCapture:undefined,
    onPointerDown:undefined,onPointerDownCapture:undefined,onPointerUp:undefined,onPointerUpCapture:undefined,
    onTouchStart:undefined,onTouchStartCapture:undefined,onTouchEnd:undefined,onTouchEndCapture:undefined,onKeyPress:undefined,
    onKeyDown:tecla(d.onKeyDown),onKeyDownCapture:d.onKeyDownCapture&&tecla(d.onKeyDownCapture),
    onKeyUp:tecla(d.onKeyUp),onKeyUpCapture:d.onKeyUpCapture&&tecla(d.onKeyUpCapture)};
}
const semAviso=()=>()=>{};
// type="button" por default: o default do HTML é submit, e um "Cancelar"/"Remover"
// dentro de <form> dispararia a ação principal (auditoria 18/07/2026, ALTO 1).
// Quem quer submeter passa type="submit" explícito (como o MessageComposer faz).
// O nome da combinação para o `aria-keyshortcuts`: as teclas juntas por "+", com os nomes da especificação (o ESPAÇO
// separa atalhos ALTERNATIVOS — "Ctrl K" quer dizer "Ctrl" ou "K"). O texto solto passa como veio, como antes.
const NOME_DA_TECLA:Record<string,string>={ctrl:"Control",control:"Control","⌃":"Control",cmd:"Meta",command:"Meta","⌘":"Meta",meta:"Meta",
  shift:"Shift","⇧":"Shift",alt:"Alt",option:"Alt","⌥":"Alt",enter:"Enter","↵":"Enter",esc:"Escape",escape:"Escape"};
const atalhoAnunciado=(kbd:string|readonly string[]|undefined)=>typeof kbd==="string"?(kbd||undefined)
  :kbd&&kbd.length>0?kbd.map(k=>NOME_DA_TECLA[k.toLowerCase()]??k).join("+"):undefined;
export const Button=/*@__PURE__*/forwardRef<HTMLButtonElement,ButtonProps>(function Button({variant:variantPedida,appearance,tone,size:sizePedido,quiet,loading,leadingIcon,trailingIcon,leading,trailing,className,children,disabled:disabledPedido,type="button",href,fullWidth,grow,target,rel,download,kbd,onPress,onClick:onClickPedido,onClickCapture,"aria-disabled":ariaDisabled,render,share,glow,ring,onHoldConfirm,holdDuration=1200,holdConfirmed,loadingText,keepWidth,...props},ref){
const grupo=React.useContext(GrupoDeBotoesContext);
const onClick=juntarToque(onPress,onClickPedido);
// O `pressed` saiu do Button no 1.0-A (0.76.0): o botão que fica ligado é o `Toggle`, que guarda o estado.
const variant=variantPedida??grupo?.variant;
const size=sizePedido??grupo?.size??"md";
const disabled=disabledPedido??grupo?.disabled;
// G-AXIS-04 — `size` aceita valor simples, responsivo por viewport ou adaptativo por container.
// SOMATIVO por construção: valor simples continua emitindo `btn-sm`, byte por byte a mesma classe
// de antes, e por isso nenhuma baseline se mexe. Só o valor responsivo entra pela camada genérica
// (`size-*` + `vp-*:`/`ct-*:`), que existe uma vez no core para todo o sistema.
// Quem decide é o CSS: nada aqui observa largura, e o HTML do servidor já sai correto.
const responsivo=ehResponsivo(size);
const base=valorBase(size)??"md";
// Ocupado com `loadingText` (o lote 149): o texto troca pelo dele; com `false`, sai (fica só para o leitor de tela) e o botão
// vira círculo — a não ser que peça a largura (`fullWidth`, `grow`).
const trocaOcupado=!!loading&&loadingText!==undefined;
const circulo=trocaOcupado&&loadingText===false&&!fullWidth&&!grow;
const pele=buttonSkin(variant,appearance,tone);
const cls=cx("btn",pele,
  responsivo?classesResponsivas("size",size):(base!=="md"&&`btn-${base}`),
  fullWidth&&"btn-block",grow&&"btn-grow",quiet&&"btn-quiet",circulo&&"btn-loading-circle",className);
// kbd dentro do botão: mostra o atalho E o anuncia (aria-keyshortcuts), senão é enfeite.
// 🔴 OCUPADO TROCA, NÃO ACRESCENTA (01/10/2026, achado pelo Victor no aureauds.dev): a rodinha
// entrava ANTES do ícone, e no `IconButton` — 36 de largura fixa — rodinha e glifo não cabiam:
// medido no catálogo, a rodinha começava 4px FORA do botão, à esquerda, com o disquete ainda ao
// lado. A referência troca (no exemplo de estado ocupado da doc do botão dela, a rodinha
// entra no lugar do ícone). Aqui também: ocupado, a rodinha toma o lugar do ícone
// da frente; e sem conteúdo (o `IconButton` ocupado) o invólucro vazio some, senão o `gap` dele
// empurraria a rodinha para fora do centro. Fora do estado ocupado o HTML é o mesmo de antes.
const temConteudo=children!=null&&children!==false;
// O BOTÃO QUE SE TRANSFORMA (o lote 124, ADR-0096): o texto de uma palavra só (string ou número) troca pelo
// `TextoQueTroca` — só as letras que mudam sobem do borrão —, a largura acompanha com a mola suave e os ícones entram e
// saem (`useIconesQueTrocam`). Em repouso o HTML é o de antes: o `TextoQueTroca` É o `<span>` do texto.
const textoPedido=typeof children==="string"||typeof children==="number"?String(children):null;
const texto=trocaOcupado?(loadingText===false?null:loadingText):textoPedido;
const raiz=useRef<HTMLElement|null>(null);
const juntarRef=React.useCallback((n:HTMLElement|null)=>{raiz.current=n;if(typeof ref==="function")ref(n as HTMLButtonElement);else if(ref)(ref as React.RefObject<HTMLElement|null>).current=n},[ref]);
const chaveDaForma=`${texto??""}|${loading?1:0}|${circulo?1:0}|${String(leadingIcon??"")}|${String(trailingIcon??"")}`;
// A LARGURA QUE FICA (o lote 152, `keepWidth`): a cada troca, o mínimo é a maior largura que o botão já teve. Antes do
// `useLarguraComMola`, para ele ler a largura nova já com o mínimo: mais estreito, nada anda; mais largo, anda com a mola.
const maiorLargura=useRef(0);
React.useLayoutEffect(()=>{
  const el=raiz.current;if(!keepWidth||!el)return;
  el.style.removeProperty("min-inline-size");
  maiorLargura.current=Math.max(maiorLargura.current,el.getBoundingClientRect().width);
  el.style.minInlineSize=`${maiorLargura.current}px`;
},[chaveDaForma,keepWidth]);
useLarguraComMola(raiz,chaveDaForma,!fullWidth&&!grow);
useIconesQueTrocam(raiz,chaveDaForma);
// o tom muda na mesma mola (o lote 149): a pele nova chega com a mola suave
useTomQueMuda(raiz,pele);
// SEGURAR PARA CONFIRMAR (o lote 124): com `onHoldConfirm`, o clique não age — a ação só vem depois de segurar
// `holdDuration` ms. O cheio é uma cópia do conteúdo, na cor cheia, recortada até onde o tempo chegou (`--hold`).
const segurar=useSegurar(raiz,{ativo:!!onHoldConfirm&&!disabled&&!loading&&!(ariaDisabled===true||ariaDisabled==="true"),duracao:holdDuration,aoConfirmar:onHoldConfirm,confirmado:holdConfirmed});
const idDaDica=React.useId();
// No círculo, só a rodinha (os ícones, o atalho e os encaixes saem; o nome fica para o leitor de tela).
const inner=circulo?<><span className="spinner"/><span className="sr-only">{children}</span></>:<>{leading}{loading?<span className="spinner"/>:leadingIcon&&<Icon name={leadingIcon}/>}{(temConteudo||!loading||trocaOcupado)&&(texto!==null?<TextoQueTroca>{texto}</TextoQueTroca>:<span>{children}</span>)}{typeof kbd==="string"?(kbd&&<Kbd className="btn-kbd">{kbd}</Kbd>):kbd&&kbd.length>0&&<span className="btn-kbds">{kbd.map((k,i)=><Kbd key={i} className="btn-kbd">{k}</Kbd>)}</span>}{trailingIcon&&<Icon name={trailingIcon}/>}{trailing}</>;
// INERTE ≠ DESABILITADO, e a diferença é medida (M4, 13/08/2026): `disabled` tira o botão da
// ordem de foco, então quem navega por teclado nunca alcança a explicação de POR QUE não dá — e
// "não dá porque você não tem permissão" é justamente o caso em que a explicação é tudo. O
// embrulho de <span> que uma das referências documenta resolve o ponteiro e não resolve o teclado (span nasce
// com tabIndex -1, medido). Com `aria-disabled` o botão continua focável e anunciado como
// desabilitado, e é ESTE componente que tem de barrar a ativação — o atributo é só semântica.
// Mesmo remendo do AUD-0004, que já barrava o link desabilitado; aqui ele alcança o <button>.
// OCUPADO é o mesmo caso (item 15b): com `disabled`, o botão em foco jogava o foco no corpo da página, e não o trazia de
// volta. Por isso o ocupado é `aria-disabled`, e não `disabled`. Antes de o React ligar os avisos (a página pronta do
// servidor) ele continua `disabled`: ali não há quem barre o clique, e um `submit` enviaria o formulário.
const inerte=ariaDisabled===true||ariaDisabled==="true";
const off=disabled||loading;
const hidratado=React.useSyncExternalStore(semAviso,()=>true,()=>false);
const ocupado=!!loading&&!disabled;
const preso=!disabled&&(!!loading||inerte);
// A TECLA QUE ATRAVESSA O OCUPADO NÃO AGE DE NOVO: o Enter segurado repete o clique, e o botão que volta a tempo de receber a
// repetição salvaria outra vez. Só vale para quem usa `loading`.
const atravessou=useRef(false);
React.useLayoutEffect(()=>{if(loading)atravessou.current=true},[loading]);
const umaVezPorTecla=loading===undefined?undefined:(e:React.KeyboardEvent<HTMLButtonElement>)=>{
  if(e.key==="Enter"){if(!e.repeat)atravessou.current=false;else if(atravessou.current){e.preventDefault();return}}
  props.onKeyDown?.(e);
};
const shared={"aria-keyshortcuts":atalhoAnunciado(kbd),"aria-busy":loading||undefined,
  "data-glow":glow===undefined?undefined:String(glow),"data-ring":ring===undefined?undefined:String(ring)};
// GAR-14: o `share` emite a mesma marcação que o `aurea.js` lê ([data-aurea-share]) — o catálogo
// estático não hidrata, e é ela que faz o botão funcionar lá. Os textos vão junto, na língua do app.
const s=useAureaStrings();
const dentroDoProvider=React.useContext(DentroDoProviderContext);
const marcaDoShare=share?{"data-aurea-share":"","data-aurea-share-url":share.url,"data-aurea-share-title":share.title,
  "data-aurea-share-text":share.text,"data-aurea-share-copied":s.linkCopied,"data-aurea-share-failed":s.linkCopyFailed}:undefined;
// O clique do app roda primeiro; se ele cancelar (`preventDefault`), o botão não compartilha. O
// `preventDefault` daqui avisa o `aurea.js` de que o clique já foi atendido.
const aoClicarNoShare=share?(e:React.MouseEvent<HTMLButtonElement>)=>{onClick?.(e);if(e.defaultPrevented)return;e.preventDefault();
  void compartilhar(e.currentTarget,share,s,dentroDoProvider)}:onClick;
// AUD-0004 (12/08/2026): o ramo de LINK desabilitado tirava o `href` e punha `aria-disabled`, e
// deixava o `onClick` passar intacto — então um link "desabilitado" continuava executando a ação
// ao ser clicado, e o `loading` também. Não há `disabled` em `<a>`: quem tem de barrar a ativação
// é este componente. O ramo de `<button>` nunca teve o defeito, porque `disabled` no elemento
// nativo já barra o evento — por isso a correção mora só aqui.
// Os dois handlers de click saem de `props`: no React, onClickCapture roda antes do onClick e
// também precisa ser barrado. `stopPropagation` evita o handler de bolha em um ancestral.
const eventos=(off||inerte)?inertes(props) as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>:{onClick:onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>,onClickCapture:onClickCapture as unknown as React.MouseEventHandler<HTMLAnchorElement>};
// M-01: com `render`, o elemento de quem chama é o botão. Os atributos dele vêm por cima dos nossos
// (como no `fundirRender`), a classe soma, o conteúdo é o do botão — e, desativado ou carregando,
// o bloqueio vem POR ÚLTIMO: nenhum `onClick` do elemento passa.
if(render){const dele=(render.props??{}) as Record<string,unknown>;return cloneElement(render as ReactElement<Record<string,unknown>>,{ref:juntarRef,...shared,...props,...dele,className:cx(cls,dele.className as string|undefined),...((off||inerte)?{"aria-disabled":true,...inertes({...props,...dele})}:{onClick:dele.onClick??onClick,onClickCapture:dele.onClickCapture??onClickCapture,...(umaVezPorTecla&&!dele.onKeyDown&&{onKeyDown:umaVezPorTecla})}),children:inner})}
if(href!==undefined)return <a ref={juntarRef as unknown as React.Ref<HTMLAnchorElement>} className={cls} target={target} rel={rel} download={download} {...shared} {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>&RefAttributes<HTMLAnchorElement>)} {...(off?{"aria-disabled":true}:{href})} {...eventos}>{inner}</a>;
// A dica ("pressione e segure") fica FORA do botão: dentro, ela entraria no nome dele.
const estado={disabled:disabled||(!!loading&&!hidratado),"aria-disabled":inerte||ocupado||undefined};
if(onHoldConfirm)return <><button ref={juntarRef} type={type} className={cx(cls,"btn-hold")} {...estado}
  aria-describedby={cx(idDaDica,props["aria-describedby"])} {...shared} {...props} {...(preso?inertes(props):segurar)}
  onClick={preso?barrar:(e)=>e.preventDefault()}>{inner}
  <span className="btn-hold-fill" aria-hidden="true">{inner}</span></button>
  <span id={idDaDica} className="sr-only">{s.holdToConfirm}</span></>;
return <button ref={juntarRef} type={type} className={cls} {...estado} {...shared} {...marcaDoShare} onClick={aoClicarNoShare} onClickCapture={onClickCapture}
  {...props} {...(preso?inertes(props):umaVezPorTecla&&{onKeyDown:umaVezPorTecla})}>{inner}</button>});

// Toggle (Lote 1 do BUILDING.md). NÃO era o `pressed` do Button (que saiu no 1.0-A, 0.76.0): aquele só ANUNCIAVA o estado e
// quem controla é o consumidor; este é o controle de dois estados de verdade — o Base UI
// mantém o estado, entrega `data-pressed` e o `aria-pressed` correto, e suporta não-controlado.
// A pele reusa o idioma que a Aurea já tem para "isto está selecionado": o mesmo par de tokens
// de `.segmented button.active`. Um toggle solto e um segmento aceso não podem parecer coisas
// diferentes na mesma tela.
// Props declaradas uma a uma, e não `ButtonHTMLAttributes` inteiro: o tipo do Base UI aceita
// `className` e `children` como FUNÇÃO do estado, e espalhar a superfície do <button> em cima
// disso colide. É o mesmo caminho que Dialog, Popover e Combobox já seguem aqui.
// AUD-0003 (12/08/2026): `label` era OPCIONAL e o contrato dizia que ele é obrigatório sem texto
// visível. `<Toggle icon="check"/>` compilava e produzia um `<button>` focável sem `children`,
// sem `aria-label` e sem nome acessível nenhum — operável pelo mouse, inexistente para leitor de
// tela. O tipo passa a cobrar a regra em vez de descrevê-la: ou há `children`, ou há `label`.
interface ToggleBase{pressed?:boolean;defaultPressed?:boolean;onPressedChange?:(pressed:boolean)=>void;/** O que identifica este toggle DENTRO de um ToggleGroup — sem ele o grupo não sabe qual botão
 *  mudou, e a composição fica bonita e morta. Solto, não faz diferença nenhuma. */
value?:string;icon?:IconName;
/** `xl` (o site B, 0.54.0 — as marcas do menu do celular, aprovado pela bancada em 01/11/2026): o botão de 50, o `xl` do `Button`. */
size?:Responsive<Extract<ComponentSize,"sm"|"md"|"lg"|"xl">>;disabled?:boolean;id?:string;className?:string;
/** 0.32.0, o `ToggleButton` da referência: `default` com o fundo neutro (o padrão), `ghost` sem fundo
 *  (o desenho de até a 0.31.0). O ligado é o idioma "selecionado" da Aurea nos dois. */
variant?:ToggleVariant;
/** A cor do LIGADO (ADR-0084, 27/10/2026): `brand` — o amarelo do botão primário, o padrão —, `neutral` (o cinza) ou
 *  `contrast` (o grafite, invertido). Dentro de um `ToggleGroup` ou de um `Toolbar` com `pressedStyle`, o do botão vale. */
pressedStyle?:TogglePressedStyle;
/** A ÁREA (o site B, 0.54.0 — aprovada pela bancada em 01/11/2026): o toggle em volta de um bloco (uma miniatura, um ícone
 *  com o nome). `true` ocupa a largura; `"pill"` fica do tamanho do conteúdo, em cápsula. Com `variant="ghost"`, sem fundo;
 *  com o `default`, o fundo cinza e, ligada, o amarelo cheio. */
area?:boolean|"pill"}
export type ToggleVariant="default"|"ghost";
/** As três cores do ligado aprovadas pelo Victor em 26/10/2026 (A cinza, B grafite, C amarelo — o padrão). */
export type TogglePressedStyle="neutral"|"contrast"|"brand";
type ToggleChildren=Exclude<React.ReactNode,boolean|null|undefined>;
export type ToggleProps=ToggleBase&({children:ToggleChildren;label?:string}|{children?:never;label:string});
// O ReactNode inclui false/null/undefined, mas nenhum deles nomeia um botão. Estes tipos somem
// do JS emitido e fazem o próprio tsc reprovar a volta do ícone sem rótulo.
type ToggleNameInvariant<T extends true>=T;
type _ToggleBareIconIsRejected=ToggleNameInvariant<(ToggleBase&{icon:IconName}) extends ToggleProps?false:true>;
type _ToggleFalsyChildIsRejected=ToggleNameInvariant<(ToggleBase&{icon:IconName;children:false}) extends ToggleProps?false:true>;
function temConteudoVisivel(children:React.ReactNode):boolean{
const itens=React.Children.toArray(children);
return itens.some(item=>{
  if(typeof item==="string")return item.trim().length>0;
  if(typeof item==="number"||typeof item==="bigint")return true;
  if(!React.isValidElement(item))return false;
  const p=item.props as {children?:React.ReactNode;alt?:unknown;"aria-label"?:unknown;"aria-hidden"?:unknown};
  if(p["aria-hidden"]===true||p["aria-hidden"]==="true")return false;
  if(typeof p["aria-label"]==="string"&&p["aria-label"].trim())return true;
  if(typeof p.alt==="string"&&p.alt.trim())return true;
  // Inspecionar `children` também cobre Fragment e elementos formatadores. Componente arbitrário
  // sem conteúdo inspecionável é tratado de modo conservador: precisa fornecer `label`.
  return temConteudoVisivel(p.children);
});
}
// ESTE é o toggle da Aurea. O `pressed` do `Button` foi DEPRECIADO em favor dele (0.4.0) e saiu no 1.0-A (0.76.0,
// sai na 1.0): as doze referências pesquisadas em 18/08/2026 têm componente separado, e
// nenhuma põe o estado no botão comum.
// E a REGRA QUE FALTAVA ESTAR ESCRITA AQUI, de uma das referências e do APG: **o rótulo não muda
// entre os estados**. Se o texto vira "Mute"/"Unmute" ou "Play"/"Pause", não é toggle — é
// botão de ação, porque quem lê tela ouve o rótulo NOVO e o estado ao mesmo tempo e não sabe
// se o botão descreve o que é ou o que fará.
export function Toggle({pressed,defaultPressed,onPressedChange,value,icon,label,size:sizePedido,disabled,id,className,children,variant="default",pressedStyle,area}:ToggleProps){
const grupo=React.useContext(GrupoDeBotoesContext);
const size=sizePedido??(grupo?.size as ToggleProps["size"]);
// O tipo barra o consumidor TypeScript; este aviso barra o de JavaScript, que não tem tipo nenhum.
// Sem gate por NODE_ENV de propósito: o `dist` é saída de `tsc`, então `process` não existe no
// navegador e a referência quebraria o render — e um controle sem nome merece aparecer em produção
// também. Segue o idioma do próprio motor, que usa `console.error` para invariante violada.
// O tipo barra false/null/undefined diretos. Runtime ainda precisa cobrir os vazios que o tipo não
// consegue expressar: string em branco, array/Fragment vazio e elemento só decorativo.
const textoVisivel=temConteudoVisivel(children);
const rotuloVisivel=typeof label==="string"&&label.trim().length>0;
if(!textoVisivel&&!rotuloVisivel)console.error("Aurea: <Toggle> sem `children` visível e sem `label` não tem nome acessível — quem usa leitor de tela encontra um botão anônimo. Passe `label` quando o toggle for só ícone.");
// O tamanho pela MESMA conta do `Button` (0.32.0): até a 0.31.0 era `size!=="md"&&\`btn-${size}\``, e
// sem `size` saía a classe `btn-undefined` (medido no catálogo, nos três botões do `ToggleGroup`); com
// valor responsivo sairia `btn-[object Object]`.
const tamanho=ehResponsivo(size)?classesResponsivas("size",size):((valorBase(size)??"md")!=="md"&&`btn-${valorBase(size)}`);
return <BaseToggle id={id} value={value} disabled={disabled} pressed={pressed} defaultPressed={defaultPressed} onPressedChange={soOValor(onPressedChange)} aria-label={textoVisivel?undefined:(rotuloVisivel?label:undefined)} data-pressed-style={pressedStyle} className={cx("btn",variant==="ghost"?"btn-ghost":"btn-tertiary",!area&&tamanho,!textoVisivel&&!area&&"btn-icon","toggle",area&&"toggle-area",area==="pill"&&"toggle-area-pill",className)}>{icon&&<Icon name={icon}/>}{children}</BaseToggle>}

// O ícone do `IconButton` aceita também o DESENHO do app (15/10/2026), como o `Icon` (MNT-02, 0.30.0) e o
// `IconButton` do nativo (R-11): a marca de um serviço, um glifo que o Phosphor não tem.
// O segurar (o lote 124) é do `Button` de texto: o botão só de ícone, e quem herda dele, não o tem.
// Sem `keepWidth` (auditoria Codex, lote C, grupo W2 — o Victor, 11/12/2026: "Aprovo tudo", tirar do tipo): o botão só de
// ícone é redondo e não tem texto que troca, então a largura que fica não fazia nada. Vale também para o `ThemeToggle`.
export interface IconButtonProps extends Omit<ButtonProps,"children"|"onHoldConfirm"|"holdDuration"|"holdConfirmed"|"loadingText"|"leading"|"trailing"|"keepWidth">{label:string;icon:AureaIcon}
// default ghost (não secondary): um ícone-ação solto — hambúrguer, tema, fechar — é sem
// caixa por convenção (pedido do Victor: hambúrguer sem borda). Quem quer a caixa passa
// variant. Alinha o React ao HTML dos docs, onde .btn-icon já é transparente.
// Ocupado, o glifo SAI e a rodinha fica sozinha no centro — ver o `inner` do `Button`.
// Dentro de um grupo com `variant`, o do grupo vale (0.32.0); solto, o padrão continua o fantasma.
export const IconButton=/*@__PURE__*/forwardRef<HTMLButtonElement,IconButtonProps>(function IconButton({label,icon,variant,className,loading,...props},ref){const grupo=React.useContext(GrupoDeBotoesContext);return <Button ref={ref} variant={variant??(grupo?.variant?undefined:"ghost")} className={cx("btn-icon",className)} aria-label={label} loading={loading} {...props}>{loading?null:<Icon name={icon}/>}</Button>});
// CloseButton (HER-12, 0.32.0) — o botão de fechar da referência, quase idêntico: um círculo de 24
// no cinza neutro, o X de 16 esmaecido no traço Bold (decisão do Victor, *"1 bold"*), que escurece
// com o mouse e encolhe ao apertar. O canto é o nosso (círculo cheio, e não o quadrado arredondado
// dela). O nome acessível vem sozinho ("Close"/"Fechar"), e quem fecha outra coisa diz o quê
// (`label="Fechar aviso"`). No toque, a área continua de 44 (`--target-min`) sem o círculo crescer.
// Fechado como o dela: sem cor, tamanho nem ícone de fora — `children` troca o X, como lá.
export interface CloseButtonProps extends Omit<ButtonProps,"onHoldConfirm"|"holdDuration"|"holdConfirmed"|"loadingText"|"quiet"|"variant"|"appearance"|"tone"|"size"|"loading"|"leadingIcon"|"trailingIcon"|"leading"|"trailing"|"href"|"target"|"rel"|"download"|"render"|"kbd"|"fullWidth"|"grow"|"share"|"glow"|"ring"|"keepWidth">{
  /** O nome que o leitor de tela anuncia. Padrão: a frase `close` ("Close"/"Fechar"). */
  label?:string}
export const CloseButton=/*@__PURE__*/forwardRef<HTMLButtonElement,CloseButtonProps>(function CloseButton({label,className,children,...props},ref){
  const s=useAureaStrings();
  return <Button ref={ref} variant="tertiary" className={cx("close-button",className)} aria-label={label??s.close} {...props}>{children??<Icon name="x" weight="bold"/>}</Button>});
// ThemeToggle (25/09/2026, pedido do Victor): o botão de claro e escuro, com cor no ícone. É peça
// EXCLUSIVA da Aurea — a referência não tem troca de tema —, então nasce
// pensando como ela criaria: um só-ícone (o `IconButton`, redondo pela ADR-0052), fechado, sem opção de cor solta.
// Mostra o tema para onde se VAI: no claro a LUA, escura; no escuro o SOL, amarelo. As duas
// combinações se enxergam (tinta escura sobre o claro, o amarelo da marca sobre o escuro), e é por
// isso que não existe a combinação inversa. Quem troca é o `useAureaTheme`, com ou sem provider.
// Fechado como a referência faria: tamanho e desligado. Sem cor (variant, appearance, tone) — a cor é a
// do glifo, e é a razão de a peça existir —, sem link, sem atalho e sem ícone extra. Sem `grow` também (auditoria Codex,
// lote C, grupo W2, 11/12/2026): crescer fazia do botão redondo uma área larga e vazia, com o glifo no meio.
export interface ThemeToggleProps extends Omit<IconButtonProps,"quiet"|"icon"|"label"|"onClick"|"onPress"|"variant"|"appearance"|"tone"|"href"|"target"|"rel"|"download"|"render"|"kbd"|"loading"|"leadingIcon"|"trailingIcon"|"leading"|"trailing"|"fullWidth"|"grow"|"share"|"glow"|"ring">{
  /** `"light-dark"` (o padrão): o botão que alterna. `"light-dark-system"` (15/10/2026): a chave de três posições do
   *  topo da referência — claro, escuro e sistema (seguir o do computador, e mudar junto). */
  mode?:"light-dark"|"light-dark-system";
  /** A TROCA QUE ATRAVESSA A TELA (o lote 124): `"reveal"` (o padrão) — o tema novo nasce do botão e se abre em círculo
   *  pela página inteira; `"eclipse"` — ele atravessa a tela da esquerda para a direita, como a lua passando na frente do
   *  sol; `"none"` — troca de uma vez, como antes. Usa a transição de página do navegador; onde ela não existe, ou com
   *  menos movimento, a troca é de uma vez. Só no botão que alterna. */
  transition?:"reveal"|"eclipse"|"none"}
// O tema novo atravessa a tela pela TRANSIÇÃO DE PÁGINA do navegador (`document.startViewTransition`, Baseline desde
// 10/2025: Chrome 111, Safari 18, Firefox 144). O navegador fotografa a página velha, a troca acontece por baixo, e a
// página nova aparece recortada por um círculo que cresce. A troca do tema é do provedor (ou do `<html>`), e a foto nova
// espera o `data-theme` mudar — ou 150 ms, se ele já estava certo.
type ComTransicao=Document&{startViewTransition?:(cb:()=>Promise<void>|void)=>{ready:Promise<void>;finished:Promise<void>}};
function trocarTemaAtravessando(botao:HTMLElement,modo:"reveal"|"eclipse",trocar:()=>void){
  const doc=document as ComTransicao,html=document.documentElement;
  const mola=molaDoToken(html,"smooth");
  if(!doc.startViewTransition||reduzMovimentoDaPagina()||!mola){trocar();return}
  const r=botao.getBoundingClientRect(),W=innerWidth,H=innerHeight,cx0=r.left+r.width/2,cy0=r.top+r.height/2;
  html.setAttribute("data-aurea-theme-transition","");
  const vt=doc.startViewTransition(()=>new Promise<void>(pronto=>{
    const obs=new MutationObserver(()=>{obs.disconnect();pronto()});
    obs.observe(html,{attributes:true,attributeFilter:["data-theme"]});
    trocar();setTimeout(()=>{obs.disconnect();pronto()},150);
  }));
  // a revelação dura o dobro da mola suave até o círculo cobrir a tela; o eclipse, um pouco mais (ele anda mais)
  const tempo={duration:mola.duration*1.1,easing:mola.easing};
  vt.ready.then(()=>{
    if(modo==="eclipse"){
      const R=Math.hypot(W,H);
      html.animate({clipPath:[`circle(${R}px at ${-R}px ${H/2}px)`,`circle(${R}px at ${W/2}px ${H/2}px)`]},{...tempo,duration:tempo.duration*1.25,pseudoElement:"::view-transition-new(root)"});
      html.animate({filter:["brightness(1)","brightness(.55)"]},{...tempo,duration:tempo.duration*1.25,pseudoElement:"::view-transition-old(root)"});
    }else{
      const raio=Math.hypot(Math.max(cx0,W-cx0),Math.max(cy0,H-cy0));
      html.animate({clipPath:[`circle(0px at ${cx0}px ${cy0}px)`,`circle(${raio}px at ${cx0}px ${cy0}px)`]},{...tempo,pseudoElement:"::view-transition-new(root)"});
    }
  },()=>{});
  vt.finished.then(()=>html.removeAttribute("data-aurea-theme-transition"),()=>html.removeAttribute("data-aurea-theme-transition"));
}
const SEM_CHAVE:React.RefObject<HTMLElement|null>={current:null};
const reduzMovimentoDaPagina=()=>typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
export const ThemeToggle=/*@__PURE__*/forwardRef<HTMLButtonElement,ThemeToggleProps>(function ThemeToggle({className,mode="light-dark",transition="reveal",...props},ref){
  const {theme,preference,toggleTheme,setTheme}=useAureaTheme();const s=useAureaStrings();const escuro=theme==="dark";
  // O SOL E A LUA TROCAM GIRANDO (o lote 124): o ícone novo entra de um quarto de volta, pequeno e borrado, com a mola
  // firme. A primeira pintura não gira (o tema que chega ao abrir a página não é uma troca).
  const icone=useRef<HTMLButtonElement|null>(null);const temaDeAntes=useRef(theme);
  const juntarRef=React.useCallback((n:HTMLButtonElement|null)=>{icone.current=n;if(typeof ref==="function")ref(n);else if(ref)ref.current=n},[ref]);
  React.useLayoutEffect(()=>{
    const antes=temaDeAntes.current;temaDeAntes.current=theme;
    const el=icone.current?.querySelector("svg");
    if(antes===undefined||antes===theme||!el||!podeAnimar(icone.current))return;
    const mola=molaDoToken(el,"firm");if(!mola)return;
    // O ÍCONE EMPURRA PARA O LADO ESCOLHIDO (o lote 149): ele chega andando `--space-1` no sentido do tema escolhido — para o
    // fim da linha ao ir ao escuro (o segundo, na ordem claro, escuro), para o começo ao voltar ao claro. Na escrita da
    // direita para a esquerda, o fim da linha é a esquerda.
    const sentido=(theme==="dark"?1:-1)*(getComputedStyle(el).direction==="rtl"?-1:1);
    el.animate([{transform:`translateX(calc(var(--space-1) * ${-sentido})) rotate(-90deg) scale(.5)`,filter:"blur(4px)",opacity:0},{transform:"none",filter:"blur(0)",opacity:1}],mola);
  },[theme]);
  const nome=React.useId();
  // A CHAVE DE TRÊS POSIÇÕES COM MOVIMENTO (o lote 149): o fundo da escolhida desliza da de antes à nova com a mola firme (o
  // `useDeslize` do segmento), e o glifo dela chega empurrado no sentido da escolha. No alto contraste do Windows nada desliza.
  const chave3=useRef<HTMLDivElement|null>(null);
  const forcadas=typeof matchMedia==="function"&&matchMedia("(forced-colors: active)").matches;
  // A escolhida fica branca desde o clique (decisão de 05/12/2026): o fundo que anda passa por trás dela.
  useDeslize(mode==="light-dark-system"&&!forcadas?chave3:SEM_CHAVE,".theme-switch-option:has(:checked)",preference,{manterFundo:true});
  const preferenciaDeAntes=useRef(preference);
  React.useLayoutEffect(()=>{
    const antes=preferenciaDeAntes.current;preferenciaDeAntes.current=preference;
    const raiz=chave3.current;if(mode!=="light-dark-system"||!raiz||antes===preference||!podeAnimar(raiz))return;
    const ordem=["light","dark","system"],de=ordem.indexOf(antes??""),para=ordem.indexOf(preference??"");if(de<0||para<0)return;
    const glifo=raiz.querySelector<SVGElement>(".theme-switch-option:has(:checked) .icon");const mola=molaDoToken(raiz,"firm");if(!glifo||!mola)return;
    const sentido=Math.sign(para-de)*(getComputedStyle(raiz).direction==="rtl"?-1:1);
    glifo.animate([{transform:`translateX(calc(var(--space-1) * ${-sentido}))`},{transform:"none"}],mola);
  },[preference]);
  // A CHAVE DE TRÊS POSIÇÕES (15/10/2026, o Victor: "A, B, C, pode"): a do topo da referência, medida nela — a
  // cápsula de 34 com as três opções de 26 e o glifo de 16. São botões de opção NATIVOS, como as amostras do
  // `ColorSwatch`: a escolha única e as setas são do navegador. A escolhida tem o glifo cheio (ADR-0053) e a pele da
  // aba escolhida (ADR-0059). Quem escolhe é o provider (`"system"` segue o sistema).
  if(mode==="light-dark-system"){
    const opcoes=[["light","sun",s.themeLight],["dark","moon",s.themeDark],["system","monitor",s.themeSystem]] as const;
    return <div ref={chave3} role="radiogroup" aria-label={s.themeChoice} className={cx("theme-switch",className)}>
      {opcoes.map(([v,icone,rotulo])=>{const marcada=preference===v;return <label key={v} className="theme-switch-option">
        <input type="radio" className="theme-switch-input" name={nome} value={v} checked={marcada} disabled={props.disabled}
          aria-label={rotulo} onChange={()=>setTheme(v)}/>
        <Icon name={icone} size="sm" weight={marcada?"fill":"regular"}/></label>;})}
    </div>;
  }
  // O corpo do `IconButton`, escrito aqui só para o glifo sair na forma CHEIA (ADR-0053: a lua e o
  // sol cheios, como os do conjunto de ícones anterior, aprovados pela imagem em 25/09/2026). O `IconButton` público não
  // tem peso de ícone.
  return <Button ref={juntarRef} variant="ghost" className={cx("btn-icon",escuro?"theme-toggle-sun":"theme-toggle-moon",className)}
    aria-label={escuro?s.themeToLight:s.themeToDark}
    onClick={(e)=>{if(transition==="none")toggleTheme();else trocarTemaAtravessando(e.currentTarget,transition,toggleTheme)}} {...props}>
    <Icon name={escuro?"sun":"moon"} weight="fill"/></Button>});
// ButtonGroup: agrupamento semântico. Sem roving tabindex — cada botão continua tabulável (use Toolbar para roving).
// `orientation` (G-AXIS-01) muda só o EIXO do layout, não a semântica: `role="group"` não tem
// noção de direção, e por isso — ao contrário do `Toolbar` e do `ToggleGroup`, que navegam por
// seta e precisam saber para que lado a seta anda — aqui não há `aria-orientation`. Anunciar
// orientação num grupo que não navega seria prometer teclado que não existe.
// 0.32.0 — o `ButtonGroup` da referência: COLADO numa cápsula, e o desenho dos botões vem do grupo.
// `detached` (o `isDetached` do grupo de alternáveis dela) é o grupo de até a 0.31.0: cápsulas soltas
// com vão de 4, que quebram linha.
export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement>,RefAttributes<HTMLDivElement>{
  label?:string;orientation?:Responsive<Orientation>;
  /** O desenho de todos os botões de dentro; cada um pode trocar o seu. */
  variant?:ButtonVariant;
  /** O tamanho de todos os botões de dentro; cada um pode trocar o seu. */
  size?:Responsive<ComponentSize>;
  /** Ocupa a largura do pai, e os botões repartem em partes iguais. */
  fullWidth?:boolean;
  /** Desliga todos os botões de dentro. */
  disabled?:boolean;
  /** Botões soltos (cápsulas com vão de 4), em vez de colados. */
  detached?:boolean}
export function ButtonGroup({label,orientation,variant,size,fullWidth,disabled,detached,className,ref:deFora,onPointerOver,onPointerLeave,...props}:ButtonGroupProps){const s=useAureaStrings();
  const grupo=React.useMemo(()=>({variant,size,disabled}),[variant,size,disabled]);
  const raiz=useRef<HTMLDivElement|null>(null);
  const juntarRef=React.useCallback((n:HTMLDivElement|null)=>{raiz.current=n;if(typeof deFora==="function")deFora(n);else if(deFora)(deFora as React.RefObject<HTMLDivElement|null>).current=n},[deFora]);
  const segue=useDestaqueQueSegue(raiz);
  return <GrupoDeBotoesContext.Provider value={grupo}><div ref={juntarRef} role="group" aria-label={label??s.optionsLabel} className={cx("btn-group",peleDoEixo("btn-group",orientation,"horizontal","btn-group"),detached&&"btn-group-detached",fullWidth&&"btn-group-full",className)}
    onPointerOver={e=>{onPointerOver?.(e);segue.sobre(e)}} onPointerLeave={e=>{onPointerLeave?.(e);segue.sai()}} {...props}/></GrupoDeBotoesContext.Provider>}
// O DESTAQUE QUE SEGUE O MOUSE (o lote 132, o 1.0-G, a onda 3). Num grupo de botões SEM FUNDO (os fantasmas), o fundo do
// botão sob o mouse desliza de um botão ao outro com a mola firme, em vez de sumir num e acender no outro. É o mesmo
// `useDeslize` do `SegmentedControl` e do `Tabs`: ele copia a pintura do botão novo e a leva da posição do de antes.
// Num grupo de botões COM fundo, não: a peça de passagem anda atrás dos botões, e o fundo dos vizinhos a cobriria. Só o
// mouse (o toque não tem "passar por cima"); pelo teclado, o foco aparece na hora. Em repouso nada muda: as duas marcas
// (`data-hover-follow` no grupo, `data-hover-follow-at` no botão) só existem com o mouse dentro do grupo.
function useDestaqueQueSegue(raiz:React.RefObject<HTMLDivElement|null>){
  const [chave,setChave]=React.useState(0);
  useDeslize(raiz,":scope > [data-hover-follow-at]",chave);
  const marcado=()=>raiz.current?.querySelector<HTMLElement>(":scope > [data-hover-follow-at]")??null;
  return {
    sobre(e:React.PointerEvent<HTMLDivElement>){
      const g=raiz.current;if(e.pointerType!=="mouse"||!g||coresForcadas())return;
      const b=(e.target as Element|null)?.closest?.(".btn");
      if(!b||b.parentElement!==g||b.matches(":disabled,[aria-disabled=true]")||b.hasAttribute("data-hover-follow-at"))return;
      if(!g.hasAttribute("data-hover-follow")){
        const outro=[...g.children].find(c=>c!==b&&c.classList.contains("btn"));
        if(!outro||!semFundo(getComputedStyle(outro).backgroundColor))return;
        g.setAttribute("data-hover-follow","");
      }
      marcado()?.removeAttribute("data-hover-follow-at");
      b.setAttribute("data-hover-follow-at","");setChave(c=>c+1);
    },
    sai(){
      const g=raiz.current;if(!g?.hasAttribute("data-hover-follow"))return;
      marcado()?.removeAttribute("data-hover-follow-at");g.removeAttribute("data-hover-follow");setChave(c=>c+1);
    },
  };
}
// NO ALTO CONTRASTE DO WINDOWS NADA DESLIZA: o sistema troca a cor da peça de passagem pela do fundo, e o escolhido (que
// fica sem fundo durante a passagem) sumia por um instante — a varredura das cores forçadas pegou, no pedido #191. Lá, o
// escolhido troca na hora, como antes.
const coresForcadas=()=>typeof matchMedia==="function"&&matchMedia("(forced-colors: active)").matches;
const semFundo=(cor:string)=>{const c=cor.split(" ").join("");return c==="transparent"||c.endsWith(",0)")||c.endsWith("/0)")};
// Toolbar: roving tabindex (setas navegam, Tab entra/sai) via Base UI.
// G-AXIS-06 — o valor responsivo RESOLVIDO é a única fonte de verdade: ele vai para o motor, o
// motor publica `data-orientation`/`aria-orientation` e ajusta o teclado, e a pele reage ao
// atributo publicado. Nada de o CSS decidir a orientação por breakpoint enquanto o atributo
// diz outra coisa — seriam duas fontes de verdade e uma janela em que visual e comportamento
// divergem. Ver `decisions/0047-css-first-para-apresentacao-runtime-para-semantica.md`.
// `pressedStyle` (ADR-0084): a cor do ligado de todos os botões de dentro; cada um pode trocar a sua.
// `tone="brand"` (o site B — a barra de seleção da página inicial, aprovada pela bancada em 01/11/2026, o D-7.7, a forma B):
// a barra AMARELA, de 52, o texto na tinta, 600, e os botões de dentro BRANCOS com a tinta. Sem `tone`, a barra de sempre.
// A BARRA QUE NÃO CABE (a auditoria da Codex, lote C, 11/12/2026 — o Victor, olhando a bancada: *"O menu Mais"*). A barra
// deitada fica SEMPRE numa linha só, na cápsula. O que não cabe sai dela e vai para o botão de três pontinhos no fim
// ("More"), que abre o menu da Aurea com o ícone e o nome de cada um; com mais espaço, os botões voltam. Antes ela quebrava
// a linha DENTRO da cápsula, que virava uma caixa alta com o resto embaixo (o mapa da página do `DependencyGraph`, a barra
// amarela de seleção, as vitrines das páginas). É o que fazem as referências que tratam o "não cabe" (Primer, React
// Spectrum, Fluent, Carbon); a principal e a nº 1 nunca quebram a linha.
// Quem não cabe continua na página, escondido (`data-overflowing`): o motor pula nas setas o que não está à vista, e o item
// do menu aperta o botão de verdade — a ação, o desligado e o ligado (`aria-pressed`) são os do botão.
// O ESPAÇO da barra: ela nunca passa da borda de dentro da caixa mais próxima que corta ou rola (a moldura de um exemplo,
// o mapa) — sem caixa, a página. Sem isso, a barra de uma linha empurraria o pai que cresce com ela (a coluna centrada de
// um exemplo), e a caixa de fora rolaria.
// O `aurea.js` faz o mesmo cálculo na marcação pura (a barra sem a marca `data-overflow`, como as vitrines do site).
const ITENS_DA_BARRA="button:not(.toolbar-more),a[href]";
function caixaQueLimita(tb:HTMLElement):HTMLElement{
  const doc=tb.ownerDocument,win=doc.defaultView;
  for(let c=tb.parentElement;c&&c!==doc.body&&c!==doc.documentElement;c=c.parentElement){
    if(win&&win.getComputedStyle(c).overflowX!=="visible")return c}
  return doc.documentElement;
}
// O separador e o grupo que ficaram sem nada à vista depois deles saem junto.
function arrumarSobras(tb:HTMLElement,mais:HTMLElement){
  for(const g of tb.querySelectorAll<HTMLElement>(".toolbar-group")){
    if([...g.querySelectorAll(ITENS_DA_BARRA)].some(b=>!b.hasAttribute("data-overflowing")))g.removeAttribute("data-overflowing");
    else g.setAttribute("data-overflowing","")}
  let depois=false;const filhos=[...tb.children].filter(c=>c!==mais);
  for(let i=filhos.length-1;i>=0;i--){const c=filhos[i];
    if(c.classList.contains("toolbar-sep")){if(depois)c.removeAttribute("data-overflowing");else c.setAttribute("data-overflowing","");continue}
    if(!c.hasAttribute("data-overflowing"))depois=true}
}
/** Quantos botões foram para o menu "More" (zero: todos cabem). Sem o botão "More" na página ainda (ele só existe quando
 *  algum botão sai), devolve 1 quando não cabe: o componente o desenha e mede de novo, já com ele. */
function medirTransbordo(tb:HTMLElement,mais:HTMLElement|null):number{
  for(const el of tb.querySelectorAll("[data-overflowing]"))el.removeAttribute("data-overflowing");
  if(mais)mais.hidden=true;tb.style.maxInlineSize="";
  const caixa=caixaQueLimita(tb),win=tb.ownerDocument.defaultView;
  if(win){const cs=win.getComputedStyle(caixa),r=caixa.getBoundingClientRect();
    const raiz=caixa===tb.ownerDocument.documentElement;
    const esquerda=raiz?0:r.left+caixa.clientLeft+parseFloat(cs.paddingLeft);
    const dentro=caixa.clientWidth-(raiz?0:parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight));
    const t=tb.getBoundingClientRect();
    if(t.right>esquerda+dentro+0.5||t.left<esquerda-0.5)tb.style.maxInlineSize=`${Math.max(0,Math.floor(dentro-Math.max(0,t.left-esquerda)))}px`}
  if(tb.scrollWidth<=tb.clientWidth+1)return 0;
  if(!mais)return 1;
  mais.hidden=false;
  const itens=[...tb.querySelectorAll<HTMLElement>(ITENS_DA_BARRA)];let n=0;
  for(let i=itens.length-1;i>=0&&tb.scrollWidth>tb.clientWidth+1;i--){itens[i].setAttribute("data-overflowing","");n++;arrumarSobras(tb,mais)}
  return n;
}
interface ItemFora{el:HTMLElement;nome:string;icone:Element|null;desligado:boolean;ligado:boolean|null}
function lerFora(tb:HTMLElement):ItemFora[]{
  return [...tb.querySelectorAll<HTMLElement>(ITENS_DA_BARRA)].filter(el=>el.hasAttribute("data-overflowing")).map(el=>{
    const p=el.getAttribute("aria-pressed");
    return {el,nome:el.getAttribute("aria-label")||el.textContent?.trim()||"",icone:el.querySelector("svg"),
      desligado:(el as HTMLButtonElement).disabled||el.getAttribute("aria-disabled")==="true",ligado:p==null?null:p==="true"}});
}
// O ícone do botão de verdade, copiado para o item do menu (o nó, nunca o texto do HTML).
function IconeDoBotao({icone}:{icone:Element|null}){
  return icone?<span className="toolbar-more-icon" aria-hidden="true" ref={el=>{if(el&&!el.firstChild)el.appendChild(icone.cloneNode(true))}}/>:null;
}
function PopupDoMais({label,children}:{label:string;children:React.ReactNode}){
  const ref=useRef<HTMLDivElement>(null);useDestaqueQueDesliza(ref);
  return <BaseMenu.Popup ref={ref} className="menu" aria-label={label} data-menu-vida="">{children}</BaseMenu.Popup>;
}
const BotaoMais=/*@__PURE__*/forwardRef<HTMLButtonElement,{barra:React.RefObject<HTMLDivElement|null>;label:string}>(function BotaoMais({barra,label},ref){
  const portal=usePortalContainer();
  const [itens,setItens]=React.useState<ItemFora[]>([]);
  const reler=()=>{if(barra.current)setItens(lerFora(barra.current))};
  return <BaseMenu.Root onOpenChange={aberto=>{if(aberto)reler()}}>
    <BaseToolbar.Button ref={ref}
      render={<BaseMenu.Trigger render={<Button variant="ghost" className="btn-icon toolbar-more" aria-label={label}/>}/>}>
      <Icon name="dots-three"/></BaseToolbar.Button>
    <BaseMenu.Portal container={portal}><BaseMenu.Positioner className="positioner" side="bottom" align="end" sideOffset={6}>
      <PopupDoMais label={label}>{itens.map((x,i)=>x.ligado==null
        ?<BaseMenu.Item key={i} className="menu-item" disabled={x.desligado} onClick={()=>x.el.click()}><IconeDoBotao icone={x.icone}/>{x.nome}</BaseMenu.Item>
        // O botão de ligar (negrito, itálico) vira o item de marcar, com o visto; o menu fica aberto, como no menu da Aurea.
        :<BaseMenu.CheckboxItem key={i} className="menu-item" disabled={x.desligado} checked={x.ligado}
          onCheckedChange={()=>{x.el.click();requestAnimationFrame(reler)}}>
          <span className="menu-mark" aria-hidden="true"><BaseMenu.CheckboxItemIndicator><Icon name="check" size="sm"/></BaseMenu.CheckboxItemIndicator></span>
          <IconeDoBotao icone={x.icone}/>{x.nome}</BaseMenu.CheckboxItem>)}</PopupDoMais>
    </BaseMenu.Positioner></BaseMenu.Portal></BaseMenu.Root>;
});
export function Toolbar({orientation,label,className,pressedStyle,tone="default",children,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>&{orientation?:Responsive<Orientation>;label?:string;pressedStyle?:TogglePressedStyle;
  /** `brand`: a barra amarela da seleção em lote ("3 selected", "Clear", "Remove"), com os botões brancos. */
  tone?:"default"|"brand"}){
const s=useAureaStrings();
const ancora=useRef<HTMLDivElement|null>(null);
const resolvida=useResponsiveValue(orientation,"horizontal",ancora);
const deitada=resolvida!=="vertical";
const mais=useRef<HTMLButtonElement|null>(null);
const [fora,setFora]=React.useState(0);
React.useLayoutEffect(()=>{
  const tb=ancora.current;
  if(!tb||!deitada)return;
  const win=tb.ownerDocument.defaultView;if(!win)return;
  tb.setAttribute("data-overflow","menu");
  let quadro=0,adiada=false;
  const medir=()=>setFora(medirTransbordo(tb,mais.current));
  // Com o foco no "More" ou o menu aberto, a medida ESPERA: ela esconde o botão por um instante para ver se tudo cabe, e
  // um botão escondido perde o foco — o Esc que fecha o menu devolveria o foco a nada. Ela roda quando o foco sai.
  const ocupado=()=>{const m=mais.current;return !!m&&(m===tb.ownerDocument.activeElement||m.getAttribute("aria-expanded")==="true")};
  const refazer=()=>{win.cancelAnimationFrame(quadro);quadro=win.requestAnimationFrame(()=>{if(ocupado()){adiada=true;return}medir()})};
  const saiu=()=>{if(adiada){adiada=false;refazer()}};
  tb.addEventListener("focusout",saiu);
  medir();
  // Mede de novo quando muda o espaço (a caixa, a janela), o que está dentro (um botão que entra, um texto que muda), o
  // tamanho da letra e a densidade (atributos da raiz) e quando a fonte termina de chegar.
  const ro=typeof ResizeObserver==="function"?new ResizeObserver(refazer):null;
  ro?.observe(caixaQueLimita(tb));
  const mo=new MutationObserver(refazer);mo.observe(tb,{childList:true,subtree:true,characterData:true});
  const raiz=new MutationObserver(refazer);raiz.observe(tb.ownerDocument.documentElement,{attributes:true,attributeFilter:["data-text","data-contrast","data-density","data-brand","class","style"]});
  win.addEventListener("resize",refazer);
  const fontes=tb.ownerDocument.fonts;fontes?.addEventListener?.("loadingdone",refazer);
  return ()=>{win.cancelAnimationFrame(quadro);tb.removeEventListener("focusout",saiu);ro?.disconnect();mo.disconnect();raiz.disconnect();win.removeEventListener("resize",refazer);
    fontes?.removeEventListener?.("loadingdone",refazer);
    tb.removeAttribute("data-overflow");tb.style.maxInlineSize="";
    for(const el of tb.querySelectorAll("[data-overflowing]"))el.removeAttribute("data-overflowing");setFora(0)};
},[deitada]);
// O "More" só existe quando algum botão saiu. Quando ele aparece, a barra mede de novo, já com ele, antes de pintar.
const comMais=deitada&&fora>0;
React.useLayoutEffect(()=>{const tb=ancora.current;if(comMais&&tb&&mais.current)setFora(medirTransbordo(tb,mais.current))},[comMais]);
// `data-more-label`: o nome do "More" no idioma do app, para o `aurea.js` usar na barra que sai do servidor e não acende.
return <BaseToolbar.Root ref={ancora} orientation={resolvida} aria-label={label??s.toolbarLabel} data-pressed-style={pressedStyle} data-more-label={deitada?s.toolbarMore:undefined} className={cx("toolbar",tone==="brand"&&"toolbar-brand",className)} {...props}>
  {children}{comMais&&<BotaoMais ref={mais} barra={ancora} label={s.toolbarMore}/>}</BaseToolbar.Root>}
export function ToolbarGroup({label,className,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>&{label?:string}){return <BaseToolbar.Group aria-label={label} className={cx("toolbar-group",className)} {...props}/>}
export function ToolbarSeparator({className,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>){return <BaseToolbar.Separator className={cx("toolbar-sep",className)} {...props}/>}
// Sem `share` (GAR-14): o caminho pelo motor da barra não foi provado — entra quando for medido.
// Interface com nome (e não o `Omit` solto no tipo): é o que o gerador da superfície da API lê.
export interface ToolbarButtonProps extends Omit<ButtonProps,"share"|"onHoldConfirm"|"holdDuration"|"holdConfirmed"|"leading"|"trailing">{
  /** Ligado ou desligado, anunciado como `aria-pressed`: o botão de uma barra de formatação (negrito, itálico). Era o
   *  `pressed` do `Button`, que saiu no 1.0-A (0.76.0); aqui ele continua, igual. */
  pressed?:boolean;
  /** A cor do ligado (ADR-0084): `brand` (o padrão), `neutral` ou `contrast`. Vale quando o botão está ligado (`aria-pressed`). */
  pressedStyle?:TogglePressedStyle}
export const ToolbarButton=/*@__PURE__*/forwardRef<HTMLButtonElement,ToolbarButtonProps>(function ToolbarButton({variant="ghost",pressedStyle,pressed,...props},ref){return <BaseToolbar.Button ref={ref} disabled={props.disabled} render={<Button variant={variant} data-pressed-style={pressedStyle} aria-pressed={pressed} {...props}/>}/>});

// TOGGLE GROUP — vários Toggle com estado compartilhado e navegação por seta entre eles.
//
// Não é o SegmentedControl, e confundir os dois constrói a coisa errada com o nome certo: o
// `SegmentedControl` é escolha ÚNICA e obrigatória entre alternativas de uma mesma dimensão
// ("dia / semana / mês") e se parece com uma cápsula; aqui cada botão liga e desliga por conta
// própria, `multiple` permite vários ao mesmo tempo, e zero selecionado é estado legítimo. É a
// barra de formatação de um editor, não um filtro de período.
//
// O motor dá o roving tabindex, o `loopFocus` e o contrato de pressionado; a pele é a do
// `.btn-group`, porque um grupo de botões é o que isto é.
// 0.32.0 — o `ToggleButtonGroup` da referência: COLADO, com `size` e `fullWidth` para todos e o
// `detached` dela (soltos, com vão de 4 — o grupo de até a 0.31.0).
export interface ToggleGroupProps{value?:string[];defaultValue?:string[];onValueChange?:(value:string[])=>void;multiple?:boolean;orientation?:Responsive<Orientation>;disabled?:boolean;label?:string;className?:string;children:React.ReactNode;
  /** O tamanho de todos os botões de dentro; cada um pode trocar o seu (valor simples, como o dela). */
  size?:Extract<ComponentSize,"sm"|"md"|"lg"|"xl">;
  /** Ocupa a largura do pai, e os botões repartem em partes iguais. */
  fullWidth?:boolean;
  /** Botões soltos (vão de 4), em vez de colados. */
  detached?:boolean;
  /** A cor do ligado de todos os botões de dentro (ADR-0084): `brand` (o padrão), `neutral` ou `contrast`; cada um pode
   *  trocar a sua. */
  pressedStyle?:TogglePressedStyle}
// O TRILHO CINZA DURANTE O DESLIZE (o lote 132). A peça que anda mora ATRÁS dos botões, e o cinza de cada vizinho a
// esconderia: durante a passagem os botões ficam sem fundo (a regra no `aurea.css`) e o cinza é desenhado por esta peça, do
// tamanho EXATO dos botões, do primeiro ao último. Não é o grupo que pinta: o grupo pode estar esticado pela coluna em volta
// (o Victor viu o cinza crescer até a borda e sumir de uma vez, na bancada de 01/12/2026). A peça só existe enquanto a de
// passagem existe — em repouso, nada muda.
function useTrilhoDoDeslize(raiz:React.RefObject<HTMLElement|null>,chave:unknown){
  React.useLayoutEffect(()=>{
    const g=raiz.current;
    if(!g||!g.querySelector(":scope > .selection-indicator")||!g.querySelector(":scope > .btn-tertiary"))return;
    const botoes=[...g.querySelectorAll<HTMLElement>(":scope > .toggle")];if(!botoes.length)return;
    g.querySelector(":scope > .toggle-group-track")?.remove();
    const rr=g.getBoundingClientRect(),a=botoes[0].getBoundingClientRect(),z=botoes[botoes.length-1].getBoundingClientRect();
    const x0=Math.min(a.left,z.left),y0=Math.min(a.top,z.top),x1=Math.max(a.right,z.right),y1=Math.max(a.bottom,z.bottom);
    const trilho=document.createElement("span");trilho.className="toggle-group-track";trilho.setAttribute("aria-hidden","true");
    Object.assign(trilho.style,{left:`${x0-rr.left-g.clientLeft}px`,top:`${y0-rr.top-g.clientTop}px`,width:`${x1-x0}px`,height:`${y1-y0}px`});
    g.prepend(trilho);
    // sai junto com a peça de passagem
    const vigia=new MutationObserver(()=>{if(!g.querySelector(":scope > .selection-indicator")){trilho.remove();vigia.disconnect()}});
    vigia.observe(g,{childList:true});
    return ()=>{vigia.disconnect();trilho.remove()};
  },[chave]);
}
// O ESCOLHIDO DESLIZA (o lote 132, o 1.0-G, a onda 3): na escolha de UM SÓ (sem `multiple`) e com os botões colados, o
// fundo do ligado anda do botão de antes ao novo com a mola firme, como o `SegmentedControl` (o mesmo `useDeslize`). Na
// escolha de vários, cada botão acende no lugar, como sempre. Durante a passagem o grupo pinta o fundo dos botões
// (a regra no `aurea.css`), para a peça que anda por trás não sumir atrás dos vizinhos.
export function ToggleGroup({value,defaultValue,onValueChange,multiple,orientation,disabled,label,className,children,size,fullWidth,detached,pressedStyle}:ToggleGroupProps){
  const ancora=useRef<HTMLDivElement|null>(null);
  const resolvida=useResponsiveValue(orientation,"horizontal",ancora);
  const grupo=React.useMemo(()=>({size}),[size]);
  const [escolha,setEscolha]=React.useState(defaultValue);
  const desliza=!multiple&&!detached&&!coresForcadas();
  const chave=desliza?(value??escolha)?.join(","):undefined;
  useDeslize(ancora,desliza?":scope > .toggle[data-pressed]":":scope > [data-aurea-nunca]",chave);
  useTrilhoDoDeslize(ancora,chave);
  return <GrupoDeBotoesContext.Provider value={grupo}><BaseToggleGroup ref={ancora} value={value} defaultValue={defaultValue} onValueChange={(v:string[])=>{setEscolha(v);onValueChange?.(v)}} multiple={multiple} orientation={resolvida} disabled={disabled} aria-label={label} data-pressed-style={pressedStyle} className={cx("toggle-group",detached&&"toggle-group-detached",fullWidth&&"toggle-group-full",className)}>{children}</BaseToggleGroup></GrupoDeBotoesContext.Provider>;
}
