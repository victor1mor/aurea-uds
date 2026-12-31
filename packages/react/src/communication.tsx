"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, {type ReactNode} from "react";
import {cx, useAureaStrings} from "./internal.js";
import {InputGroup, InputGroupAddon} from "./inputs.js";
import {Icon, type IconName} from "./system.js";
import {IconButton} from "./actions.js";
import {abrirAltura, jaMexeu, molaDoToken, podeAnimar, NumeroQueRola} from "./vida-client.js";
// O lote 152: o texto que chega em pedaços e os detalhes que abrem com mola (a mesma base das peças de agente).
import {TextoQueChega, useDetalhesQueAbrem} from "./vida-agentes-client.js";
import {Avatar} from "./identity.js";
import {Badge, Spinner, type BadgeVariant} from "./feedback.js";
import {formatSize, matchesAccept} from "./file-input.js";
// A AN-02 põe álbum na mensagem com a `Gallery` que já existe. `media` mora no "resto" do DAG,
// como este módulo, e não importa `communication` — não há ciclo.
import {Gallery} from "./media.js";


// Chat/colaboração (Fase 5 etapa 4): primitives que só COMPÕEM o que já existe —
// .message/.message-bubble + Avatar + Badge + .status-dot no log, .input-group +
// .input no composer. Presentational: transporte e estado (mensagens, envio) são
// do consumidor, mesma linha do NotificationCenter. Sem CSS novo (só estilo inline
// no elemento, precedente das etapas 1-3) e sem dependência nova.
// A11y do log de conversa (pesquisado 07/2026: W3C ARIA23 + MDN "log role"): o
// container das mensagens É a live region — role="log" aria-live="polite". O role
// já implica polite, mas o aria-live vai explícito por robustez entre leitores
// (idioma do LogStream). Isto DIFERE do NotificationCenter, cujo painel NÃO é live
// region e usa um anunciador à parte: um chat se lê na ordem em que chega; um feed
// de notificações se revisita no próprio ritmo. Mensagens novas (mutações após a
// montagem) são anunciadas nativamente — sem o diff manual do feed; a lista inicial
// não dispara, pois a região só anuncia o que muda DEPOIS de existir no DOM.
//
// AN-02 (Lote H, 04/10/2026) — A CONVERSA LONGA, só acrescentando. Um consumidor mostra conversas
// com centenas de milhares de mensagens. A referência principal não tem conversa;
// a anatomia é a de outra das referências (mensagem com alinhamento, balão, anexo e rolagem de mensagens), com nomes da casa:
//   • `direction` ("incoming" | "outgoing"): a minha vai para o fim da linha, sem avatar, com o
//     canto pequeno do lado dela e o fundo tingido da marca (o mesmo tom do nó escolhido do
//     `TreeView`). Quem declara o lado também ganha a folga do lado oposto, do tamanho do avatar.
//   • `forwardedFrom`, `replyTo` (a citação do `MessageComposer`, `.message-quote`), `attachments`
//     (foto e vídeo viram ÁLBUM na `Gallery`, com ampliar; arquivo vira a linha do `FileInput`) e
//     `edited` ("editada" ao lado da hora).
//   • `day`: quando muda de uma mensagem para a seguinte, entra o separador com o texto dela. O
//     texto é do app (ele sabe dizer "Hoje" na língua dele).
//   • A JANELA DESLIZANTE (decisão do Victor, 04/10/2026: nossa, sem biblioteca de virtualização).
//     Medido no Chromium: mil mensagens na tela abrem em 0,3 s; 50 mil, em 10,7 s, com a rolagem
//     travando. Então o app guarda um pedaço (umas mil) e troca pelas pontas: `hasMoreBefore` +
//     `onReachStart` em cima, `hasMoreAfter` + `onReachEnd` embaixo, com `loadingBefore` e
//     `loadingAfter`. A linha de cada ponta é a do "carregar mais" da tabela da referência, como na `Gallery`.
//     O que é nosso é NÃO PULAR: a mensagem que estava no alto da tela continua no mesmo lugar
//     quando entram antigas em cima ou saem recentes embaixo — guarda-se a posição dela a cada
//     rolagem e, depois da troca, rola-se a diferença. Quem está no fim acompanha a que chega.
//     Com a janela ligada, a lista abre no fim, como toda conversa.
//     E o LEITOR DE TELA: `role="log"` anuncia tudo o que entra, inclusive as cinquenta antigas
//     carregadas em cima. Com a janela, a lista deixa de ser região viva (`aria-live="off"`), e
//     um anunciador à parte lê só a mensagem que CHEGA no fim — o idioma do `NotificationCenter`.
// Sem as props novas, nada muda: a lista não rola nada e continua anunciando como antes.
export type ChatDirection="incoming"|"outgoing";
export interface MessageAttachment{id:string;kind:"image"|"video"|"file";src?:string;alt?:string;name?:string;bytes?:number;duration?:number;href?:string}
/** Uma reação a uma mensagem (o lote 152): o desenho (um emoji, em geral), quantas pessoas reagiram e se a pessoa que lê é uma delas. */
export interface ChatReaction{id:string;emoji:ReactNode;count:number;label?:string;selected?:boolean}
export interface ChatMessage{id:string;body:ReactNode;author?:ReactNode;time?:ReactNode;avatar?:{src?:string;fallback?:ReactNode};status?:{label:ReactNode;variant?:BadgeVariant};direction?:ChatDirection;attachments?:MessageAttachment[];replyTo?:{id:string;author?:ReactNode;body:ReactNode};forwardedFrom?:ReactNode;edited?:boolean;day?:string;
  /** O lote 152: a resposta ainda está chegando. Com o texto como `body`, cada pedaço novo esmaece ao entrar; o que já
   *  estava fica parado. Ao terminar (`false`), o texto volta a ser um só. */
  streaming?:boolean;
  /** O lote 152: o "pensando" com o brilho de trabalhando, antes do texto. `true` diz "Thinking"; um texto diz o dele. */
  thinking?:boolean|ReactNode;
  /** O lote 152: as reações, embaixo do balão. Entram crescendo, e a contagem rola. */
  reactions?:ChatReaction[]}
export interface MessageListProps{messages:ChatMessage[];label?:string;className?:string;hasMoreBefore?:boolean;hasMoreAfter?:boolean;loadingBefore?:boolean;loadingAfter?:boolean;
  /** O começo da conversa apareceu: traga o que vem antes. */
  onStartReached?:()=>void;
  /** O fim apareceu: traga o que vem depois. O mesmo nome do `Combobox`. */
  onEndReached?:()=>void;
  /** @deprecated Use `onStartReached`. Continua valendo; com os dois, rodam os dois. */
  onReachStart?:()=>void;
  /** @deprecated Use `onEndReached`. Continua valendo; com os dois, rodam os dois. */
  onReachEnd?:()=>void;onOpenAttachment?:(message:ChatMessage,attachment:MessageAttachment)=>void;
  /** O lote 152: a pessoa apertou uma reação. Sem ele, as reações só se mostram. */
  onReact?:(message:ChatMessage,reaction:ChatReaction)=>void}
// O contêiner que rola é o ancestral com `overflow` de rolagem, ou a página.
function rolador(el:HTMLElement):HTMLElement{
  for(let p=el.parentElement;p;p=p.parentElement){const o=getComputedStyle(p).overflowY;if(o==="auto"||o==="scroll"||o==="overlay")return p}
  return (document.scrollingElement as HTMLElement|null)??document.documentElement;
}
const ehPagina=(sc:HTMLElement)=>sc===document.scrollingElement||sc===document.documentElement;
// O topo da caixa que rola, na tela (0 quando quem rola é a página). A âncora se mede A PARTIR DELE (o lote 145, 04/12/2026
// — o Victor, na bancada: "Bancada Aprovada"): medida na tela, a conta errava quando a caixa andava na tela entre a medida e
// a correção (no banco estreito, a rodinha que entra fora da caixa a empurra 48, e a conversa saía do lugar dentro dela).
const topoDaCaixa=(sc:HTMLElement)=>ehPagina(sc)?0:sc.getBoundingClientRect().top;
function useVigia(alvo:React.RefObject<HTMLDivElement|null>,ligado:boolean,avisar:(()=>void)|undefined,deps:unknown[]){
  const cb=React.useRef(avisar);
  cb.current=avisar;
  React.useEffect(()=>{
    const el=alvo.current;
    if(!el||!ligado||typeof IntersectionObserver==="undefined")return;
    const sc=rolador(el);
    const obs=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))cb.current?.()},{root:ehPagina(sc)?null:sc});
    obs.observe(el);
    return ()=>obs.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[ligado,...deps]);
}
export function MessageList({messages,label,className,hasMoreBefore,hasMoreAfter,loadingBefore,loadingAfter,onStartReached,onEndReached,onReachStart,onReachEnd,onOpenAttachment,onReact}:MessageListProps){
  const s=useAureaStrings();
  const avisoDoComeco=onStartReached||onReachStart?()=>{onStartReached?.();onReachStart?.()}:undefined;
  const avisoDoFim=onEndReached||onReachEnd?()=>{onEndReached?.();onReachEnd?.()}:undefined;
  const janela=!!avisoDoComeco||!!avisoDoFim;
  const raiz=React.useRef<HTMLDivElement>(null);
  const topo=React.useRef<HTMLDivElement>(null);
  const fim=React.useRef<HTMLDivElement>(null);
  const ancora=React.useRef<{id:string;top:number}|null>(null);
  const noFim=React.useRef(true);
  const ultimoTopo=React.useRef(0);
  const ultimoAntes=React.useRef<string|undefined>(undefined);
  const montou=React.useRef(false);
  const [anuncio,setAnuncio]=React.useState("");
  const hasMoreAfterRef=React.useRef(hasMoreAfter);
  hasMoreAfterRef.current=hasMoreAfter;
  // A posição de quem está no alto da tela, e se a última está à vista. Lida a cada rolagem e
  // depois de cada troca: entre uma troca e outra, só a rolagem move as mensagens.
  const medir=React.useCallback(()=>{
    const el=raiz.current;if(!el)return;
    const sc=rolador(el),pag=ehPagina(sc);
    const alto=pag?0:sc.getBoundingClientRect().top,baixo=pag?window.innerHeight:sc.getBoundingClientRect().bottom;
    const itens=el.querySelectorAll<HTMLElement>("[data-message-id]");
    // A âncora é a primeira que COMEÇA dentro da tela, e não a primeira que aparece: medido no banco
    // em 04/10/2026, um álbum cortado no alto cresceu 480 px quando as fotos chegaram — para baixo
    // dele —, o topo dele não andou, e a conversa inteira desceu sem a conta perceber. Se nenhuma
    // começa na tela (uma mensagem maior que ela), vale a que está à vista.
    ancora.current=null;
    let vista:HTMLElement|undefined;
    for(const it of Array.from(itens)){const r=it.getBoundingClientRect();if(r.bottom<=alto)continue;vista??=it;if(r.top>=alto){ancora.current={id:it.dataset.messageId!,top:r.top-alto};break}}
    if(!ancora.current&&vista)ancora.current={id:vista.dataset.messageId!,top:vista.getBoundingClientRect().top-alto};
    const ultimo=itens[itens.length-1];
    noFim.current=!ultimo||ultimo.getBoundingClientRect().bottom<=baixo+1;
    ultimoTopo.current=sc.scrollTop;
  },[]);
  // QUEM ESTÁ NO FIM SÓ SAI DO FIM SUBINDO (lote 141, 03/12/2026). O aviso de rolagem chega um quadro DEPOIS da rolagem; se
  // nesse meio a lista cresceu de novo (a segunda foto do álbum termina de carregar logo depois da primeira), a medida via
  // a última mensagem abaixo da tela e concluía "saiu do fim" — e o crescimento seguinte não acompanhava: a conversa
  // abria 360 px acima da última. Medido no banco do Lote H com dois crescimentos seguidos: ficava a 372 do fim no
  // Chromium e no WebKit. Crescer não rola; quem tira do fim é a pessoa subindo (o topo da rolagem diminui).
  const aoRolar=React.useCallback(()=>{
    const el=raiz.current;if(!el)return;
    const sc=rolador(el),subiu=sc.scrollTop<ultimoTopo.current-1,estava=noFim.current;
    medir();
    if(estava&&!subiu)noFim.current=true;
  },[medir]);
  React.useEffect(()=>{
    if(!janela||!raiz.current)return;
    const sc=rolador(raiz.current),alvo:HTMLElement|Window=ehPagina(sc)?window:sc;
    alvo.addEventListener("scroll",aoRolar,{passive:true});
    return ()=>alvo.removeEventListener("scroll",aoRolar);
  },[janela,aoRolar]);
  const ultimoId=messages[messages.length-1]?.id;
  React.useLayoutEffect(()=>{
    const el=raiz.current;
    if(!janela||!el){ultimoAntes.current=ultimoId;return}
    const sc=rolador(el);
    const irAoFim=()=>{sc.scrollTop=sc.scrollHeight};
    const antes=ultimoAntes.current;
    // Chegou mensagem no fim: a última de antes continua na lista, e não é mais a última.
    const ia=antes===undefined?-1:messages.findIndex(m=>m.id===antes);
    const chegou=montou.current&&ia>=0&&ia<messages.length-1;
    if(!montou.current){irAoFim();montou.current=true}
    else if(chegou&&noFim.current&&!hasMoreAfter){const de=sc.scrollTop;irAoFim();deslizarPelaAltura(el,sc.scrollTop-de,idsAntes.current)}
    else if(ancora.current){
      const it=el.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(ancora.current.id)}"]`);
      if(it)sc.scrollTop+=it.getBoundingClientRect().top-topoDaCaixa(sc)-ancora.current.top;
    }
    if(chegou){const novo=el.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(ultimoId!)}"]`);setAnuncio(novo?.textContent??"")}
    ultimoAntes.current=ultimoId;
    medir();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[messages]);
  // Quem estava no fim continua no fim; quem não estava mantém a mensagem do alto onde ela estava.
  const segurar=React.useCallback(()=>{
    const el=raiz.current;if(!el)return;
    const sc=rolador(el);
    if(noFim.current&&!hasMoreAfterRef.current)sc.scrollTop=sc.scrollHeight;
    else if(ancora.current){const it=el.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(ancora.current.id)}"]`);if(it)sc.scrollTop+=it.getBoundingClientRect().top-topoDaCaixa(sc)-ancora.current.top}
    medir();
  },[medir]);
  // AS FAIXAS DAS PONTAS MUDAM DE ALTURA NA MESMA TROCA (lote 141, 03/12/2026). Ao pedir as antigas, a faixa de cima ganha a
  // rodinha de "carregando" e cresce de 24 para 48, em cima de todas as mensagens; a posição só voltava no quadro seguinte,
  // pelo vigia de tamanho, e quem lesse a página nesse meio via a conversa 24 px abaixo (a prova da AN-02, num computador
  // carregado). Agora a posição se segura na mesma troca, como quando entram mensagens.
  React.useLayoutEffect(()=>{
    if(janela&&montou.current)segurar();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[loadingBefore,loadingAfter,hasMoreBefore,hasMoreAfter]);
  // A ALTURA MUDA DEPOIS DE MONTAR — a fonte chega, a foto decodifica, o app troca um texto — e
  // nenhuma rolagem acontece para avisar. Medido no banco em 04/10/2026: a conversa abria na #4992
  // e não na última. Então se observa o tamanho da lista.
  React.useEffect(()=>{
    const el=raiz.current;
    if(!janela||!el||typeof ResizeObserver==="undefined")return;
    const ro=new ResizeObserver(segurar);
    ro.observe(el);
    return ()=>ro.disconnect();
  },[janela,segurar]);
  // O BOTÃO "IR PARA A ÚLTIMA" (o lote 117, 27/11/2026 — o Victor: "aprovo todos"; a única referência com conversa o tem):
  // redondo, no pé da conversa, e só quando a última mensagem saiu da tela por baixo. Vale quando a conversa rola dentro
  // de uma caixa (a lista de mensagens de um app); com a página inteira rolando não aparece, porque flutuaria sobre a
  // página toda. Ele não ocupa lugar (a caixa dele tem altura zero e fica presa ao pé da área que rola), então aparecer
  // e sumir não mexe a conversa. Rolar até o fim é suave, e na hora para quem pede menos movimento.
  const [longe,setLonge]=React.useState(false);
  React.useEffect(()=>{
    const el=raiz.current;
    const itens=el?.querySelectorAll<HTMLElement>("[data-message-id]");
    const ultimo=itens?.[itens.length-1];
    if(!el||!ultimo||typeof IntersectionObserver==="undefined"){setLonge(false);return}
    const sc=rolador(el);
    if(ehPagina(sc)){setLonge(false);return}
    const obs=new IntersectionObserver(es=>{const e=es[es.length-1];if(!e)return;
      setLonge(!e.isIntersecting&&!!e.rootBounds&&e.boundingClientRect.top>=e.rootBounds.bottom)},{root:sc});
    obs.observe(ultimo);
    return ()=>obs.disconnect();
  },[messages]);
  const irParaAUltima=()=>{
    const el=raiz.current;if(!el)return;
    const sc=rolador(el);
    const menos=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    sc.scrollTo({top:sc.scrollHeight,behavior:menos?"auto":"smooth"});
    // O botão some quando a última chega à tela; o foco não fica perdido: vai para a conversa.
    el.focus({preventScroll:true});
  };
  // A MENSAGEM NOVA SOBE DO SEU LADO (o lote 138a, o 1.0-G): a que chega no fim da conversa, depois de montada, sobe 8 e
  // cresce de 0,96 a partir do canto de baixo do lado dela (a sua, da direita; a dos outros, da esquerda), com a mola suave.
  // Só o BALÃO se move: a caixa da mensagem (`[data-message-id]`) não, porque é por ela que a conversa sabe se está no fim
  // e onde está a mensagem do alto (a conta da conversa longa, a AN-02, lê o lugar dela).
  const idsAntes=React.useRef<Set<string>|null>(null);
  React.useLayoutEffect(()=>{
    const antes=idsAntes.current;idsAntes.current=new Set(messages.map(m=>m.id));
    const el=raiz.current;if(!antes||!el||!podeAnimar(el))return;
    const t=molaDoToken(el,"smooth");if(!t)return;
    // só as que chegaram DEPOIS da última que já existia (as de cima, que a janela carrega, não sobem)
    let i=messages.length;while(i>0&&!antes.has(messages[i-1]!.id))i--;
    if(i===0)return;
    for(const m of messages.slice(i)){
      const b=el.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(m.id)}"] .message-bubble`);
      b?.animate([{translate:"0 var(--space-2)",scale:".96",opacity:0},{translate:"0 0",scale:"1",opacity:1}],t);
    }
  },[messages]);
  // AS PARTES QUE DOBRAM (o lote 152): o `<details>` dentro de uma mensagem (o raciocínio, o detalhe de uma ferramenta)
  // abre pela altura com a mola suave, como os detalhes das peças de agente.
  useDetalhesQueAbrem(raiz);
  useVigia(topo,janela&&!!hasMoreBefore&&!loadingBefore,avisoDoComeco,[messages.length]);
  useVigia(fim,janela&&!!hasMoreAfter&&!loadingAfter,avisoDoFim,[messages.length]);
  return <>
    <div ref={raiz} className={cx("stack",className)} tabIndex={-1} role="log" aria-live={janela?"off":"polite"} aria-busy={(janela&&(loadingBefore||loadingAfter))||undefined} aria-label={label??s.chatLabel}>
      {janela&&hasMoreBefore&&<div ref={topo} className="message-more">{loadingBefore&&<Spinner/>}</div>}
      {messages.map((m,i)=>{
        const lado=m.direction;
        const midia=(m.attachments??[]).filter(a=>a.kind!=="file"&&a.src);
        const arquivos=(m.attachments??[]).filter(a=>a.kind==="file");
        const dia=m.day!=null&&m.day!==messages[i-1]?.day;
        return <React.Fragment key={m.id}>
          {dia&&<div className="message-day"><Badge>{m.day}</Badge></div>}
          <div className={cx("message",lado==="outgoing"&&"message-out",lado==="incoming"&&"message-in")} data-message-id={m.id}>
            {lado==="outgoing"?null:m.avatar?<Avatar src={m.avatar.src} fallback={m.avatar.fallback}/>:<span/>}
            <div className="message-bubble">
              {(m.author||m.time||m.edited)&&<div className="label"><span>{m.author}</span>{(m.time||m.edited)&&<span className="hint">{m.edited&&<>{s.chatEdited}{m.time!=null&&" · "}</>}{m.time}</span>}</div>}
              {m.forwardedFrom!=null&&<div className="message-forwarded"><Icon name="share-fat" size="sm"/><span>{s.chatForwardedFrom} {m.forwardedFrom}</span></div>}
              {m.replyTo&&<div className="message-quote"><span className="message-quote-text"><span className="message-quote-title">{m.replyTo.author}</span><span className="message-quote-body">{m.replyTo.body}</span></span></div>}
              {midia.length>0&&<Gallery className="message-album" label={s.chatAttachments} zoom={!onOpenAttachment} ratio={midia.length===1?"4/3":"1/1"}
                items={midia.map(a=>({id:a.id,src:a.src!,alt:a.alt??a.name??"",kind:a.kind==="video"?"video" as const:"image" as const,duration:a.duration}))}
                onSelect={onOpenAttachment?(id=>{const a=midia.find(x=>x.id===id);if(a)onOpenAttachment(m,a)}):undefined}/>}
              {arquivos.length>0&&<ul className="file-list" aria-label={s.chatAttachments}>{arquivos.map(a=><li key={a.id} className="file-item">
                <Icon name="file-text"/>
                {a.href?<a className="file-name" href={a.href} download={a.name??true}>{a.name??a.href}</a>:<span className="file-name">{a.name}</span>}
                {a.bytes!=null&&<span className="file-size">{formatSize(a.bytes)}</span>}
              </li>)}</ul>}
              {m.thinking!=null&&m.thinking!==false&&<div className="message-thinking"><span className="text-shimmer" aria-busy="true">{m.thinking===true?s.agentState.thinking:m.thinking}</span></div>}
              {typeof m.body==="string"&&m.streaming!=null?<TextoQueChega texto={m.body} ativo={m.streaming}/>:m.body}
              {!!m.reactions?.length&&<div className="message-reactions" role="group" aria-label={s.chatReactions}>
                {m.reactions.map(r=><Reacao key={r.id} reacao={r} aoApertar={onReact?()=>onReact(m,r):undefined}/>)}
              </div>}
              {m.status&&<div className="message-status"><Badge variant={m.status.variant}><i className="status-dot"/>{m.status.label}</Badge></div>}
            </div>
          </div>
        </React.Fragment>;
      })}
      {janela&&hasMoreAfter&&<div ref={fim} className="message-more">{loadingAfter&&<Spinner/>}</div>}
    </div>
    {longe&&<div className="message-jump"><IconButton icon="arrow-down" label={s.chatJumpToLatest} variant="secondary" onPress={irParaAUltima}/></div>}
    {janela&&<span className="sr-only" role="status" aria-live="polite">{anuncio}</span>}
  </>;
}
// A LISTA DESLIZA PELA ALTURA NOVA (o lote 152): quem está no fim e recebe uma mensagem vê a conversa rolar até ela de uma
// vez; agora as mensagens que já estavam à vista começam onde estavam e sobem a altura nova com a mola suave. Só o que está
// DENTRO de cada mensagem se move (o balão, o retrato): a caixa da mensagem (`[data-message-id]`) não, porque é por ela que
// a conversa longa sabe se está no fim e onde está a mensagem do alto.
function deslizarPelaAltura(el:HTMLElement,d:number,antes:Set<string>|null){
  if(d<1||!antes||!podeAnimar(el))return;
  const t=molaDoToken(el,"smooth");if(!t)return;
  const sc=rolador(el),pag=ehPagina(sc);
  const alto=pag?0:sc.getBoundingClientRect().top,baixo=pag?window.innerHeight:sc.getBoundingClientRect().bottom;
  for(const it of Array.from(el.querySelectorAll<HTMLElement>(":scope > [data-message-id], :scope > .message-day"))){
    const id=it.dataset.messageId;
    if(id!=null&&!antes.has(id))continue;
    const r=it.getBoundingClientRect();
    if(r.bottom<alto||r.top>baixo+d)continue;
    for(const f of Array.from(it.children))(f as HTMLElement).animate([{translate:`0 ${d}px`},{translate:"0 0"}],t);
  }
}
// A REAÇÃO (o lote 152): uma pílula com o desenho e a contagem. A que chega cresce, saindo de 0,6; a contagem rola para o lado
// em que andou. Com `onReact`, é um botão de ligar (`aria-pressed` diz se a pessoa reagiu); sem ele, só se mostra.
function Reacao({reacao:r,aoApertar}:{reacao:ChatReaction;aoApertar?:()=>void}){
  const el=React.useRef<HTMLElement|null>(null);
  React.useLayoutEffect(()=>{
    // a que nasce depois de a lista existir cresce; as que já estavam ao montar ficam paradas
    if(!jaMexeu()||!podeAnimar(el.current))return;
    const t=molaDoToken(el.current,"firm");
    if(t)el.current.animate([{scale:".6",opacity:0},{scale:"1",opacity:1}],t);
  },[]);
  const nome=`${r.label??(typeof r.emoji==="string"?r.emoji:"")} ${r.count}`.trim();
  const miolo=<><span className="message-reaction-emoji" aria-hidden="true">{r.emoji}</span><NumeroQueRola className="message-reaction-count">{String(r.count)}</NumeroQueRola></>;
  return aoApertar
    ?<button ref={el as React.Ref<HTMLButtonElement>} type="button" className="message-reaction" data-selected={r.selected||undefined} aria-pressed={!!r.selected} aria-label={nome} onClick={aoApertar}>{miolo}</button>
    :<span ref={el as React.Ref<HTMLSpanElement>} className="message-reaction" data-selected={r.selected||undefined} role="img" aria-label={nome}>{miolo}</span>;
}
// Composer: <form> sobre InputGroup + .input; Enter envia (submit nativo) e limpa.
// Texto é estado interno (não controlado — controlar de fora só com demanda real,
// precedente MediaPlayer/FileInput). Não envia texto vazio/só-espaço; o botão de
// envio desabilita enquanto vazio. O input sempre tem nome acessível (aria-label),
// pois placeholder não serve de nome. ponytail: input de uma linha; textarea +
// Shift+Enter quando surgir demanda de multilinha.
//
// AN-03 (Lote H, 04/10/2026) — ANEXAR, RESPONDER E EDITAR, só acrescentando. A referência
// principal não tem compositor; um exemplo de outra das referências põe a bandeja de anexos num adorno EM BLOCO acima do
// campo, que só existe quando tem conteúdo, e anuncia cada remoção numa região viva. A Aurea já
// tinha o adorno em bloco (`side="start"` + `layout="block"`, G-AXIS-01); a faixa entra nele.
//   • ANEXAR (`attach`) reaproveita o `FileInput` por dentro, e não a zona grande de soltar, que não
//     cabe numa conversa: o mesmo filtro (`matchesAccept` + `maxSize`), as mesmas mensagens de
//     recusa e de aviso, o mesmo tamanho (`formatSize`) e a mesma linha de arquivo (`.file-item`,
//     com a miniatura `.file-thumb` para imagem). O clipe fica dentro do campo, no fim. O envio é do
//     app: os arquivos saem no segundo argumento do `onSend` (que só existe quando uma prop nova está
//     em uso). Com anexo, texto vazio pode ir.
//   • RESPONDER (`replyTo`) mostra de quem e o começo da mensagem, com o X de cancelar; EDITAR
//     (`editing`) põe o texto antigo no campo e troca o enviar por salvar. Os dois são do app (ele
//     diz quando começam e acaba com eles), e Esc no campo cancela, como nos apps de conversa.
//     Editando, não se anexa.
// A faixa é `<div>` com as classes do adorno em bloco, e não `InputGroupAddon`: o adorno é `<span>`,
// e lista dentro de `<span>` é HTML inválido. O `InputGroup` deixa no meio, na ordem escrita, o que
// não é adorno — então ela cai antes do campo.
export interface ComposerReply{id:string;author?:ReactNode;body:ReactNode}
export interface ComposerEdit{id:string;body:string}
export interface ComposerAttach{accept?:string;maxSize?:number;multiple?:boolean}
export interface MessageSendDetails{files:File[];replyToId?:string;editingId?:string}
type Anexo={id:string;file:File;url?:string};
export function MessageComposer({onSend,placeholder,label,icon,sendLabel,disabled,className,attach,replyTo,onCancelReply,editing,onCancelEdit,generating,onStop}:{onSend:(text:string,details?:MessageSendDetails)=>void;placeholder?:string;label?:string;icon?:IconName;sendLabel?:string;disabled?:boolean;className?:string;attach?:boolean|ComposerAttach;replyTo?:ComposerReply|null;onCancelReply?:()=>void;editing?:ComposerEdit|null;onCancelEdit?:()=>void;
  /** O lote 152: a resposta está sendo gerada. Com `onStop`, o botão de enviar vira o de parar. */
  generating?:boolean;
  /** O lote 152: a pessoa pediu para parar a resposta. */
  onStop?:()=>void}){
  const s=useAureaStrings();
  const [text,setText]=React.useState("");
  const [anexos,setAnexos]=React.useState<Anexo[]>([]);
  const [recusados,setRecusados]=React.useState<Array<{name:string;reason:string}>>([]);
  const [aviso,setAviso]=React.useState("");
  const campo=React.useRef<HTMLInputElement>(null);
  const seletor=React.useRef<HTMLInputElement>(null);
  const seq=React.useRef(0);
  const opcoes:ComposerAttach|undefined=attach===true?{}:attach||undefined;
  const editandoId=editing?.id;
  const respondendoId=replyTo?.id;
  // O texto antigo entra quando a edição COMEÇA (muda o id), e sai quando ela acaba — sem isso o
  // texto da mensagem editada ficava no campo como rascunho de mensagem nova.
  const editouAntes=React.useRef<string|undefined>(undefined);
  React.useEffect(()=>{
    if(editandoId!==undefined){setText(editing?.body??"");campo.current?.focus()}
    else if(editouAntes.current!==undefined)setText("");
    editouAntes.current=editandoId;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[editandoId]);
  React.useEffect(()=>{if(respondendoId!==undefined)campo.current?.focus()},[respondendoId]);
  // As URLs das miniaturas vivem enquanto o anexo vive; desmontar solta todas (o FileInput faz igual).
  const anexosRef=React.useRef(anexos);
  anexosRef.current=anexos;
  React.useEffect(()=>()=>anexosRef.current.forEach(a=>a.url&&URL.revokeObjectURL(a.url)),[]);
  const soltar=(lista:Anexo[])=>lista.forEach(a=>a.url&&URL.revokeObjectURL(a.url));
  const escolher=(lista:FileList|null)=>{
    if(!lista)return;
    const novos:Anexo[]=[],fora:Array<{name:string;reason:string}>=[];
    for(const file of Array.from(lista)){
      if(!matchesAccept(file,opcoes?.accept))fora.push({name:file.name,reason:s.fileWrongType});
      else if(opcoes?.maxSize!=null&&file.size>opcoes.maxSize)fora.push({name:file.name,reason:s.fileTooLarge});
      else novos.push({id:`a${seq.current++}`,file,url:file.type.startsWith("image/")&&typeof URL.createObjectURL==="function"?URL.createObjectURL(file):undefined});
    }
    setRecusados(fora);
    if(novos.length){
      if(opcoes?.multiple===false){soltar(anexos);setAnexos(novos.slice(0,1))}else setAnexos(prev=>[...prev,...novos]);
      setAviso(`${s.fileAdded}: ${novos.map(a=>a.file.name).join(", ")}`);
    }
    if(seletor.current)seletor.current.value="";
  };
  const remover=(a:Anexo)=>{soltar([a]);setAnexos(prev=>prev.filter(x=>x.id!==a.id));setAviso(`${s.fileRemoved}: ${a.file.name}`);campo.current?.focus()};
  const podeAnexar=!!opcoes&&editandoId===undefined;
  const vazio=!text.trim()&&!(podeAnexar&&anexos.length);
  const submit=(e:React.FormEvent)=>{
    e.preventDefault();
    if(vazio)return;
    const t=text.trim();
    // O segundo argumento só vai quando o app usa uma prop nova: quem chamava `onSend(texto)` e
    // conferia a chamada exata continua recebendo exatamente isso.
    if(!opcoes&&replyTo==null&&editing==null)onSend(t);
    else onSend(t,{files:podeAnexar?anexos.map(a=>a.file):[],replyToId:editandoId===undefined?respondendoId:undefined,editingId:editandoId});
    setText("");soltar(anexos);setAnexos([]);setRecusados([]);
    // A SETA SOBE E UMA NOVA ENTRA (o lote 152): a cada envio, a seta do botão sai para cima e a próxima sobe de baixo.
    const seta=envio.current?.querySelector<HTMLElement>(".icon");
    if(podeAnimar(seta)){const t=molaDoToken(seta,"firm");if(t)seta.animate([{translate:"0 0",opacity:1},{translate:"0 calc(var(--space-4) * -1)",opacity:0,offset:.4},{translate:"0 var(--space-4)",opacity:0,offset:.41},{translate:"0 0",opacity:1}],t)}
  };
  const aoTeclar=(e:React.KeyboardEvent<HTMLInputElement>)=>{
    if(e.key!=="Escape")return;
    if(editandoId!==undefined&&onCancelEdit){e.preventDefault();onCancelEdit()}
    else if(respondendoId!==undefined&&onCancelReply){e.preventDefault();onCancelReply()}
  };
  // A FAIXA QUE APARECE (o lote 138a, o 1.0-G): a citação de responder ou editar, e os anexos, abrem a altura com a mola
  // suave quando aparecem depois de a pessoa mexer (a mesma `abrirAltura` do aviso). Fechar é na hora: quem tira a faixa
  // é o app, e ele já foi para outra coisa.
  const faixa=React.useRef<HTMLDivElement>(null);
  const tinhaFaixa=React.useRef(false);
  const pararFaixa=React.useRef<(()=>void)|null>(null);
  React.useLayoutEffect(()=>{
    const tem=!!faixa.current,antes=tinhaFaixa.current;tinhaFaixa.current=tem;
    if(!tem){pararFaixa.current=null;return}
    if(!antes&&jaMexeu())pararFaixa.current=abrirAltura(faixa.current);
  });
  React.useEffect(()=>()=>pararFaixa.current?.(),[]);
  const citacao=editing
    ?<div className="message-quote">
      <Icon name="pencil-simple" size="sm"/>
      <span className="message-quote-text"><span className="message-quote-title">{s.chatEditing}</span><span className="message-quote-body">{editing.body}</span></span>
      {onCancelEdit&&<IconButton variant="ghost" size="sm" icon="x" label={s.chatEditCancel} onClick={onCancelEdit}/>}
    </div>
    :replyTo
      ?<div className="message-quote">
        <Icon name="arrow-bend-up-left" size="sm"/>
        <span className="message-quote-text"><span className="message-quote-title">{s.chatReplyTo}{replyTo.author!=null&&<> {replyTo.author}</>}</span><span className="message-quote-body">{replyTo.body}</span></span>
        {onCancelReply&&<IconButton variant="ghost" size="sm" icon="x" label={s.chatReplyCancel} onClick={onCancelReply}/>}
      </div>
      :null;
  // ENVIAR VIRA PARAR (o lote 152): enquanto a resposta é gerada, o botão é o de parar (o quadrado). A troca do desenho é a
  // do ícone que se transforma, que o `IconButton` já faz (a forma velha sai e a nova entra crescendo). É o mesmo botão: o
  // foco não se perde na troca.
  const envio=React.useRef<HTMLButtonElement|null>(null);
  const parando=!!generating&&!!onStop;
  // PARAR NUNCA ENVIA: um aperto vale pelo que a pessoa VIA quando ele começou — o botão já pintado, quando o dedo ou a tecla
  // desceu —, e não pelo que o botão virou no meio. (1) Trocou debaixo do dedo (a resposta acabou): nada. (2) O Enviar que está
  // na tela há menos de meio segundo, no lugar do Parar: quem aperta ainda mirava o Parar, e não envia. (3) A segunda batida, a
  // menos de meio segundo de um aperto que valeu, não para: o clique duplo em Enviar não derruba a resposta que acabou de
  // pedir, nem o de Parar a seguinte. Fora disso, Parar para sempre. As horas são todas do mesmo relógio (o `timeStamp` do evento
  // conta da janela onde o botão está, que pode ser outra).
  const visto=React.useRef({parando,desde:-Infinity});
  const aperto=React.useRef<{parando:boolean;cedo:boolean;hora:number;tecla:boolean}|null>(null);
  const valeu=React.useRef(-Infinity);
  const parouNaTecla=React.useRef(-Infinity);
  const peloPonteiro=React.useRef(false);
  const enterNoCampo=React.useRef(false);
  // A hora em que o dedo ou a tecla DESCEU: com a página ocupada, o toque só é tratado depois. A idade do evento sai do relógio da
  // janela onde o botão está; idade impossível (o relógio de mentira de um teste, a máquina que dormiu) não conta.
  const horaDe=(e?:{timeStamp:number})=>{const idade=e?(envio.current?.ownerDocument.defaultView?.performance.now()??0)-e.timeStamp:0;return performance.now()-(idade>0&&idade<5000?idade:0)};
  const comecar=(tecla:boolean,e?:{timeStamp:number})=>{const hora=horaDe(e);return aperto.current={parando:visto.current.parando,cedo:hora-visto.current.desde<500,hora,tecla}};
  React.useLayoutEffect(()=>{
    const b=envio.current,janela=b?.ownerDocument.defaultView;
    if(!janela||visto.current.parando===parando)return;
    const id=janela.requestAnimationFrame(()=>{visto.current={parando,desde:performance.now()}});
    return()=>janela.cancelAnimationFrame(id);
  },[parando]);
  // O botão se apaga com o foco nele (parou ou enviou pelo teclado, ou a resposta acabou, e o campo está vazio): o foco vai ao
  // campo, em vez de se perder. Pelo dedo ou pelo mouse, não: no celular, abriria o teclado.
  const apagado=!parando&&(!!disabled||vazio);
  React.useLayoutEffect(()=>{
    const b=envio.current;
    if(apagado&&b&&!peloPonteiro.current&&(b.getRootNode() as Document|ShadowRoot).activeElement===b)campo.current?.focus({preventScroll:true});
  },[apagado]);
  const apertar=(e:React.MouseEvent<HTMLButtonElement>)=>{
    const comecou=aperto.current;aperto.current=null;
    // O Enter no CAMPO: o navegador o entrega a este botão como um clique. Ele é um envio, e passa.
    const doCampo=enterNoCampo.current&&e.detail===0&&!comecou;enterNoCampo.current=false;
    if(doCampo&&!parando)return;
    const valido=!!comecou&&comecou.tecla===(e.detail===0);const a=valido?comecou:comecar(false);aperto.current=null;
    if((a.parando!==parando&&(valido||!parando))||(!parando&&a.cedo)){e.preventDefault();return}
    if(!parando){valeu.current=a.hora;return}
    // O app pode desligar o `generating` dentro do próprio clique, e o botão já seria `type="submit"` quando o navegador
    // terminasse o clique. Vem antes do `onStop`, para valer mesmo se ele lançar um erro.
    e.preventDefault();
    if(a.hora-valeu.current<500)return;
    valeu.current=a.hora;
    if(a.tecla)parouNaTecla.current=a.hora;
    onStop?.();
  };
  const noBotao=(e:{target:EventTarget})=>!!envio.current?.contains(e.target as Node);
  const teclar=(e:React.KeyboardEvent)=>{
    // A repetição do Enter segurado não envia nem aperta nada, esteja o foco onde estiver (o foco pode mudar com a tecla
    // embaixo: uma edição que começa, o X de um anexo).
    if(e.repeat){if(e.key==="Enter")e.preventDefault();return}
    // Outra tecla no meio: já não é a segunda batida.
    if(e.key!=="Enter"&&e.key!==" "){parouNaTecla.current=-Infinity;return}
    if(noBotao(e)){peloPonteiro.current=false;comecar(true,e)}
    else if(e.target===campo.current){
      // Um aperto no botão que não virou clique (arrastado para fora, ou o foco saiu com o Espaço apertado) não vale mais.
      aperto.current=null;
      // A segunda batida em Parar que cai no campo (o foco foi para ele) não envia nem escreve.
      if(horaDe(e)-parouNaTecla.current<500&&(e.key==="Enter"||!text))e.preventDefault();
      else enterNoCampo.current=e.key==="Enter";
    }
  };
  const temFaixa=!!citacao||(podeAnexar&&(anexos.length>0||recusados.length>0));
  return <form className={cx("message-composer",className)} onSubmit={submit} onKeyDown={teclar} onKeyUp={()=>{enterNoCampo.current=false}}
    onPointerDown={e=>{if(noBotao(e)){peloPonteiro.current=true;comecar(false,e)}}} onBlur={e=>{if(noBotao(e))peloPonteiro.current=false}}>
    {/* No `.input-wrap` o vão de 40px antes do texto era INCONDICIONAL, e o ícone aqui é
        opcional — então um composer sem ícone abria um buraco. Com o grupo não existe vão sem
        adorno, porque o adorno é um item de flex e não um glifo posicionado por cima. */}
    <InputGroup>
      {icon&&<InputGroupAddon><Icon name={icon}/></InputGroupAddon>}
      {temFaixa&&<div ref={faixa} className="input-group-addon input-group-addon-start input-group-addon-block message-composer-context">
        {citacao}
        {podeAnexar&&anexos.length>0&&<ul className="file-list" aria-label={s.chatAttachments}>
          {anexos.map(a=><li key={a.id} className="file-item">
            {a.url?<img className="file-thumb" src={a.url} alt=""/>:<Icon name="file-text"/>}
            <span className="file-name">{a.file.name}</span>
            <span className="file-size">{formatSize(a.file.size)}</span>
            <IconButton variant="ghost" size="sm" icon="x" label={`${s.fileRemove} ${a.file.name}`} onClick={()=>remover(a)}/>
          </li>)}
        </ul>}
        {podeAnexar&&recusados.map((r,n)=><span key={n} className="field-error">{r.reason}: {r.name}</span>)}
      </div>}
      <input ref={campo} className="input" value={text} disabled={disabled} placeholder={placeholder} aria-label={label??s.chatMessage} onChange={e=>{parouNaTecla.current=-Infinity;setText(e.target.value)}} onKeyDown={aoTeclar}/>
      {podeAnexar&&<InputGroupAddon side="end"><IconButton variant="ghost" size="sm" icon="paperclip" label={s.chatAttach} disabled={disabled} onClick={()=>seletor.current?.click()}/></InputGroupAddon>}
    </InputGroup>
    {podeAnexar&&<input ref={seletor} type="file" hidden accept={opcoes?.accept} multiple={opcoes?.multiple!==false} onChange={e=>escolher(e.target.files)}/>}
    <IconButton ref={envio} type={parando?"button":"submit"} variant="primary"
      icon={parando?"stop":editing?"check":"paper-plane-tilt"} label={parando?s.chatStop:editing?s.chatSave:(sendLabel??s.chatSend)}
      disabled={apagado} onPress={apertar}/>
    {podeAnexar&&<span className="sr-only" role="status" aria-live="polite">{aviso}</span>}
  </form>;
}
