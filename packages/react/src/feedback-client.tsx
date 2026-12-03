"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
import {juntarToque, peleDoEixo, proprio, type Responsive} from "./pure.js";
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, {type HTMLAttributes, type RefAttributes, type ReactNode} from "react";
import {Popover as BasePopover} from "@base-ui/react/popover";
import {cx, useAureaStrings, usePortalContainer, stateSeverity, type UniversalState} from "./internal.js";
import {Icon, type IconName} from "./system.js";
import {Button, IconButton, CloseButton} from "./actions.js";
// NotificationCenter aceita `side`: o tipo é do módulo que define overlay, não uma cópia.
import {Dialog, type OverlaySide} from "./overlays.js";
import {abrirAltura, fecharAltura, jaMexeu, podeAnimar, tempoDaFolha, useAlturaComMola, useSobeQuandoMuda, balancarSino, NumeroQueRola} from "./vida-client.js";

// `oracle` saiu daqui (achado M9, 26/07/2026): estava no tipo e no CSS, e NÃO estava na
// ficha — ou seja, era superfície pública que o contrato não declarava. E é vocabulário do
// app de origem (papel de agente), não do sistema, como as classes de domínio que o achado
// A6 mapeou. As classes `.badge-oracle`/`.btn-oracle` seguem no core porque o
// `apps/docs/index.html` escrito à mão as usa; saem junto com ele, na Fase 4 do plano.
// `.btn-oracle` nunca foi alcançável pelo React — `ButtonVariant` não tem `oracle`.
import {Skeleton, Badge, Switch, type BadgeVariant} from "./markup.js";
export type StatusVariant="neutral"|"online"|"offline"|"busy"|"away"|"running"|"success"|"warning"|"danger"|"info";
// Status (DIRECTION §3.6): condição OPERACIONAL — ponto + rótulo. Não é Badge: Badge é
// metadado curto num pill; Status diz em que estado a coisa está. Reusa o .status-dot que
// já existia solto. A variante colore só o PONTO (currentColor); o rótulo fica legível em
// --foreground. Cor não é o único sinal — quem diz o estado é o texto (WCAG 1.4.1); o
// ponto é decorativo e sai do leitor de tela. ponytail: rótulo é do consumidor (sem i18n
// nova) — a variante é só a cor.
// `state` (Parte J) é EIXO À PARTE de `variant`, e os dois convivem: a variante é a cor do
// ponto, o estado é a condição universal. Quem passa `state` e não passa `variant` recebe a
// cor derivada — `offline` fica com o ponto vazado que ele já tinha desde sempre, os outros
// seis caem na gravidade. Quem passa os dois manda, porque só o consumidor sabe se aquele
// "esperando" dele é grave. E o rótulo é o do consumidor, como sempre foi: a string universal
// entra só quando não há filho, para o componente não passar a inventar texto.
export function Status({variant,state,children,className,...props}:HTMLAttributes<HTMLSpanElement>&RefAttributes<HTMLSpanElement>&{variant?:StatusVariant;state?:UniversalState}){const s=useAureaStrings();const v=variant??(state?(state==="offline"?"offline":stateSeverity(state)):"neutral");return <span className={cx("status",v!=="neutral"&&`status-${v}`,className)} data-state={state} {...props}><i className="status-dot" aria-hidden="true"/><span className="status-label">{children??(state?proprio(s.universalState,state):null)}</span></span>}

// 0.32.0: `accent`, o "acento" da referência — na Aurea, a cor de link (o amarelo como letra). O `info`
// continua (é o azul de informação, que ela não separa do acento).
// 0.71.0 (o D3): `neutral`, o "default" da referência — o ícone e o título na cor do texto. É o padrão sem `variant` nem
// `state` (era o `info`).
export type AlertVariant="neutral"|"info"|"success"|"warning"|"danger"|"accent";
// O ícone é FUNÇÃO da variante, como o `role` já era. A referência congelada desenha o alerta
// com ele em toda variante, e um sistema que faz o consumidor lembrar qual glifo significa
// "perigo" acaba com quatro respostas diferentes para a mesma pergunta. `icon` sobrepõe quando o
// caso é específico. O Banner NÃO ganha o mesmo padrão de propósito: ele não existe na
// referência e o aviso de largura de página nem sempre quer glifo — a assimetria é decidida,
// não herdada.
const ICONE_DA_VARIANTE:Record<AlertVariant,IconName>={neutral:"info",info:"info",
success:"check-circle",warning:"warning",danger:"x-circle",accent:"info"};
// A grade do `.alert` tem TRÊS trilhas (auto 1fr auto): ícone, corpo, ação. Uma versão anterior
// emitia o título solto na trilha 1 — a do ícone — e o corpo como item anônimo. Medido no
// navegador em 21/08/2026: o título ocupava a coluna do ícone e crescia com o próprio texto,
// enquanto a referência dá 300px de trilha ao ícone e 544px ao corpo. Título e corpo vão JUNTOS
// na trilha 2, dentro de um <div>, que é o que a referência faz.
// `<strong>` e não `<h4>`: um alerta aparece em qualquer profundidade da página e um h4 fixo
// quebra a ordem de cabeçalhos onde ele cair (é a razão de o EmptyState ter `titleAs`).
//
// A anatomia das três trilhas voltou em 29/08/2026: o merge das duas linhagens ficou com a
// versão sem ícone, e os oito testes do `grade-do-core.test.tsx` foram o que pegou. `state` é da
// outra linhagem e fica: é EIXO À PARTE de `variant` — a variante é a cor, o estado é a condição
// universal. Quem passa só `state` recebe a cor derivada da gravidade e o rótulo universal
// quando não há filho; quem passa os dois manda, porque só o consumidor sabe se aquele
// "esperando" dele é grave.
// `action` (15/10/2026, o "Upgrade" da referência): o botão do aviso, depois do texto e antes do X; no celular ele desce
// para baixo do texto, na mesma coluna (a referência repete o botão; aqui ele só muda de lugar).
// `appearance="soft"` (o site B, 02/11/2026, a "B" na imagem): o fundo da cor do estado a 14%, sem sombra, e o texto a 16
// na cor do texto. Sem ele (`"card"`), o cartão de sempre.
export function Alert({variant,state,title,icon,onDismiss,action,appearance,children,className,...props}:HTMLAttributes<HTMLDivElement>&RefAttributes<HTMLDivElement>&{variant?:AlertVariant;state?:UniversalState;title?:ReactNode;icon?:IconName;onDismiss?:()=>void;
  /** A pele: `card` (o cartão, o padrão) ou `soft` (o fundo da cor do estado, sem sombra, o texto maior). */
  appearance?:"card"|"soft";
  /** O botão do aviso ("Atualizar", "Desfazer"): depois do texto, antes do X. No celular, embaixo do texto. */
  action?:ReactNode}){const s=useAureaStrings();const v=variant??(state?stateSeverity(state):"neutral");
  const {ref:deFora,...resto}=props;const mov=useAvisoQueSeMove(deFora,v);
  return <div ref={mov.ref} className={cx("alert",`alert-${v}`,appearance==="soft"&&"alert-soft",action!=null&&"alert-has-action",className)} role={v==="danger"?"alert":"status"} data-state={state} {...resto}><Icon name={icon??proprio(ICONE_DA_VARIANTE,v)??"info"} weight={icon?undefined:"fill"}/><div>{title&&<strong>{title}</strong>}{children??(state?proprio(s.universalState,state):null)}</div>{action!=null&&<div className="alert-action">{action}</div>}{onDismiss?<CloseButton onClick={mov.dispensar(onDismiss)}/>:<span/>}</div>}
// O AVISO QUE SE MOVE (o lote 132, o 1.0-G, a onda 3). Três movimentos, cada um explicando uma mudança:
//   • ao APARECER, a altura abre com a mola suave — só depois que a pessoa mexeu na página (o que já está na tela ao
//     carregar não "aparece");
//   • ao ser DISPENSADO (o X), a altura fecha com a mola firme, e só no fim o `onDismiss` avisa o app;
//   • ao TROCAR DE TOM (o aviso que vira "salvo"), o ícone novo cresce do borrão e o texto sobe.
// O `Banner` usa os dois primeiros. Com menos movimento, ou sem a folha da Aurea, nada se move e o `onDismiss` é na hora.
function useAvisoQueSeMove(deFora:React.Ref<HTMLDivElement>|undefined,tom:string){
  const el=React.useRef<HTMLDivElement|null>(null);
  const ref=React.useCallback((n:HTMLDivElement|null)=>{el.current=n;
    if(typeof deFora==="function")deFora(n);else if(deFora)(deFora as React.RefObject<HTMLDivElement|null>).current=n},[deFora]);
  React.useLayoutEffect(()=>jaMexeu()?abrirAltura(el.current):undefined,[]);
  const tomAntes=React.useRef(tom);
  React.useLayoutEffect(()=>{
    if(tomAntes.current===tom)return;tomAntes.current=tom;
    const a=el.current;if(!podeAnimar(a))return;
    const tempo=tempoDaFolha(a,"slow","emphasized");if(!tempo)return;
    a.querySelector(":scope > .icon")?.animate([{scale:.5,opacity:0,filter:"blur(5px)"},{scale:1,opacity:1,filter:"blur(0)"}],tempo);
    a.querySelector(":scope > .icon + div")?.animate([{translate:"0 .4em",opacity:0},{translate:"0 0",opacity:1}],tempo);
  },[tom]);
  return {ref,dispensar:(aoFim:()=>void)=>()=>fecharAltura(el.current,aoFim)};
}
// 0.32.0 (o Alert da referência): o X de dispensar é o `CloseButton` (HER-12), e a pele mudou no core —
// fundo de cartão, sem borda, sombra, 12/16, o ícone de 16 numa caixa de 24 e o título na cor do estado.
// Banner: aviso de largura de página, opcionalmente dispensável. Os <span/> vazios
// preservam as 3 colunas do grid quando não há ícone ou botão de dispensar.
// O Banner NÃO ganhou o `accent` do Alert (0.32.0): ele não existe na referência, e a lista dele fica.
export type BannerVariant="info"|"success"|"warning"|"danger"|"consent";
/** Uma categoria de cookies do aviso de consentimento (GAR-19): a chave, o nome, para que serve e se é necessária. */
export interface ConsentCategory{
  /** A chave da categoria na escolha que o `onConsent` devolve. */
  id:string;
  label:ReactNode;
  /** Para que serve: o que a pessoa ganha ou perde ligando. */
  description?:ReactNode;
  /** Necessária para o site funcionar: sempre ligada, sem chave para desligar. */
  required?:boolean;
}
/** A escolha: a chave de cada categoria, ligada ou não. As necessárias vêm sempre ligadas. */
export type ConsentChoice=Record<string,boolean>;
/** Como a pessoa escolheu: aceitou tudo, rejeitou o que não é necessário, ou escolheu na janela. */
export type ConsentAction="accept-all"|"reject"|"custom";
export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>,"title">, RefAttributes<HTMLDivElement>{
  variant?:BannerVariant;
  state?:UniversalState;
  title?:ReactNode;
  icon?:IconName;
  /** Desenha o X. No `consent`, é o botão "Ocultar esta mensagem" da confirmação; sem ele, o aviso some sozinho. */
  onDismiss?:()=>void;
  /** Só no `consent`: as categorias da janela de preferências, na ordem em que aparecem. */
  categories?:ConsentCategory[];
  /** Só no `consent`: a escolha que já está guardada — para a pessoa voltar e mudar. Sem ela, só as necessárias ligadas. */
  value?:ConsentChoice;
  /** Só no `consent`: a escolha feita, para o app guardar e obedecer. As necessárias vêm sempre `true`. */
  onConsent?:(choice:ConsentChoice,action:ConsentAction)=>void;
}
export function Banner(props:BannerProps){
  // O hook ANTES do `return` do `consent` (auditoria externa, 05/11/2026): trocar a variante entre renderizações mudava a
  // ordem dos hooks.
  const s=useAureaStrings();
  if(props.variant==="consent")return <BannerConsent {...props}/>;
  const {variant,state,title,icon,onDismiss,children,className,categories:_c,value:_v,onConsent:_o,...rest}=props;
  const v=variant??(state?stateSeverity(state):"info");return <BannerSimples v={v} state={state} title={title} icon={icon} onDismiss={onDismiss} className={className} closeLabel={s.close} rest={rest}>{children??(state?proprio(s.universalState,state):null)}</BannerSimples>}
// O hook do movimento mora aqui, e não no `Banner`: o `consent` sai antes, e a ordem dos hooks não pode mudar com a variante.
// O X é o `CloseButton` (o lote 132, pedido do Victor na bancada de 01/12/2026: "quero que o x do fechar desse componente
// tenha borda como de cima"): o mesmo círculo do `Alert`. Era o `IconButton` fantasma pequeno, sem o círculo.
function BannerSimples({v,state,title,icon,onDismiss,className,closeLabel,rest,children}:{v:string;state?:UniversalState;title?:ReactNode;icon?:IconName;
  onDismiss?:()=>void;className?:string;closeLabel:string;rest:Omit<BannerProps,"variant"|"state"|"title"|"icon"|"onDismiss"|"children"|"className"|"categories"|"value"|"onConsent">;children?:ReactNode}){
  const {ref:deFora,...outros}=rest;const mov=useAvisoQueSeMove(deFora,v);
  return <div ref={mov.ref} className={cx("banner",`banner-${v}`,className)} role={v==="danger"?"alert":"status"} data-state={state} {...outros}>{icon?<Icon name={icon}/>:<span/>}<div>{title&&<strong>{title}</strong>}{children}</div>{onDismiss?<CloseButton label={closeLabel} onClick={mov.dispensar(onDismiss)}/>:<span/>}</div>}
// GAR-19 (lote U, 19/10/2026): o aviso de cookies é uma VARIAÇÃO do Banner (decisão do Victor). Nenhuma referência da fila
// tem a peça aberta; as regras vêm de duas fontes primárias, lidas em 19/10/2026:
// - o guia de cookies da ANPD (págs. 30–33): no primeiro nível, o botão de rejeitar os não necessários, tão fácil de ver
//   quanto o de aceitar (nada de destaque só no aceite); categoria não necessária DESLIGADA por padrão; um segundo nível
//   com as categorias; e um jeito direto de mudar a escolha depois. Os três botões são os do exemplo do guia.
// - o aviso de cookies do governo britânico: no alto da página, sem `position:fixed` (que cobriria o foco — WCAG 2.4.11),
//   uma região com nome e título h2, e a confirmação depois da escolha com `role="alert"`, que recebe o foco.
// O app guarda a escolha (`onConsent`) e deixa de desenhar o aviso; para mudar depois, desenha de novo, com `value`.
function BannerConsent({title,icon:_icon,state:_state,variant:_variant,onDismiss,categories=[],value,onConsent,children,className,...props}:BannerProps){
  const s=useAureaStrings();
  const tituloId=React.useId();
  const inicial=React.useCallback(()=>Object.fromEntries(categories.map(c=>[c.id,c.required?true:value?.[c.id]===true])),[categories,value]);
  const [escolha,setEscolha]=React.useState<ConsentChoice>(inicial);
  const [aberta,setAberta]=React.useState(false);
  const [feito,setFeito]=React.useState<ConsentAction|null>(null);
  const [oculto,setOculto]=React.useState(false);
  const aviso=React.useRef<HTMLDivElement>(null);
  // A confirmação recebe o foco quando aparece: o botão que a pessoa apertou some com a pergunta.
  React.useEffect(()=>{if(feito)aviso.current?.focus()},[feito]);
  const escolher=(acao:ConsentAction,custom?:ConsentChoice)=>{
    const final=Object.fromEntries(categories.map(c=>[c.id,c.required?true:acao==="accept-all"?true:acao==="reject"?false:custom?.[c.id]===true]));
    setEscolha(final);setAberta(false);setFeito(acao);onConsent?.(final,acao);
  };
  if(oculto)return null;
  const confirmacao=feito==="accept-all"?s.consentAccepted:feito==="reject"?s.consentRejected:s.consentSaved;
  return <div role="region" aria-labelledby={tituloId} className={cx("banner","banner-consent",className)} {...props}>
    <h2 id={tituloId} className="banner-consent-title">{title??s.consentTitle}</h2>
    {feito
      ?<>
        <div ref={aviso} role="alert" tabIndex={-1} className="banner-consent-message">{confirmacao}</div>
        <div className="banner-consent-actions"><Button variant="secondary" onClick={()=>{onDismiss?onDismiss():setOculto(true)}}>{s.consentHide}</Button></div>
      </>
      :<>
        <div className="banner-consent-text">{children}</div>
        <div className="banner-consent-actions">
          <Button variant="secondary" onClick={()=>escolher("reject")}>{s.consentReject}</Button>
          <Button variant="secondary" onClick={()=>escolher("accept-all")}>{s.consentAccept}</Button>
          <Button variant="tertiary" onClick={()=>{setEscolha(inicial());setAberta(true)}}>{s.consentChoose}</Button>
        </div>
      </>}
    <Dialog open={aberta} title={s.consentPreferences} onClose={()=>setAberta(false)} footer={<>
      <Button variant="secondary" onClick={()=>escolher("reject")}>{s.consentReject}</Button>
      <Button variant="secondary" onClick={()=>escolher("accept-all")}>{s.consentAccept}</Button>
      <Button variant="primary" onClick={()=>escolher("custom",escolha)}>{s.consentSave}</Button>
    </>}>
      <div className="banner-consent-categories">
        {categories.map(c=>c.required
          ?<div key={c.id} className="banner-consent-required">
            <div className="banner-consent-required-head"><strong>{c.label}</strong><Badge>{s.consentRequired}</Badge></div>
            {c.description!=null&&<p>{c.description}</p>}
          </div>
          :<Switch key={c.id} label={c.label} description={c.description} checked={escolha[c.id]===true}
            onChange={(e)=>{const ligado=e.currentTarget.checked;setEscolha(atual=>({...atual,[c.id]:ligado}))}}/>)}
      </div>
    </Dialog>
  </div>;
}
// A barra grampeava 0..100 e o `aria-valuenow` NÃO — medido ao publicar o contrato de API na
// Parte E: com value=150 o desenho parava em 100% e o leitor de tela anunciava "150 de 100".
// A causa é a de sempre: o grampo existia num lugar só. Agora é UMA expressão que serve os dois,
// então não há como divergirem de novo.
// SÓ DETERMINADA, de propósito: não há modo indeterminado nem `.progress` para ele no core. A
// ficha dizia que havia e era falso — corrigido junto, porque contrato que promete o que não
// existe custa mais que ausência.
// O DEGRAU RESPONSIVO volta (merge de 28/08/2026): a ficha declara `responsive.size` e o
// componente tinha perdido a capacidade quando este arquivo entrou da `main`. Mesma perda
// silenciosa do `Input`, do `Tabs` e do `NumberField` — a ficha documentava, o código não fazia.
// 0.32.0: a escala da referência — sm 16, md 24, lg 32, xl 40 — e o PADRÃO do componente passa a ser o
// `md`, 24, o dela (era o `sm`, 16). O glifo cru (`.spinner` sem classe, o de dentro do botão e do aviso)
// continua com 16: é a casa dele, ao lado de texto.
export type SpinnerSize="sm"|"md"|"lg"|"xl";
export function Spinner({size="md",label,decorative,className,...props}:HTMLAttributes<HTMLSpanElement>&RefAttributes<HTMLSpanElement>&{size?:Responsive<SpinnerSize>;label?:string;decorative?:boolean}){const s=useAureaStrings();return <span className={cx("spinner",peleDoEixo("spinner",size,"sm","spinner"),className)} {...(decorative?{"aria-hidden":true}:{role:"status","aria-label":label??s.loading})} {...props}/>}
// titleAs: o nível do título é do DOCUMENTO, não do componente. Fixo em h3, um empty state
// no alto de uma página vira h1→h3 e a hierarquia quebra (axe heading-order). Default h3
// para não mexer em quem já consome; quem sabe o contexto passa o nível certo.
// `state` aqui NÃO deriva cor nenhuma — o vazio já é neutro e um empty state colorido seria
// alarme onde há ausência. O que ele faz é o marcador no DOM e a descrição padrão, para
// "sem conexão" e "resultado parcial" não serem sete frases diferentes em sete telas.
// DataState (M3): a mesma tela tem quatro caras — carregando, deu erro, não veio nada, e veio.
// Ligar isso na mão é o que TODA tela reescreve, e o que se erra é sempre a mesma coisa: sumir
// com o conteúdo quando o dado só está VELHO.
//
// PESQUISADO antes de escrever (13/08/2026), e não só olhado na pasta — as cinco referências
// locais não têm isto porque nenhuma delas é dona do dado. O padrão existe: é o "query handler"
// / casamento de padrão sobre o status do TanStack Query, e o caminho alternativo do
// Suspense + ErrorBoundary, em que carregar é do Suspense e falhar é do boundary. O que se
// extraiu foi a LISTA de casos, não a API deles: quem tem `data` também precisa de `empty`,
// porque "veio vazio" não é "deu erro" nem "está carregando".
//
// O DESENHO segue o que o `DataGrid` já decidiu neste repositório, e não uma invenção nova:
// `stale`, `partial` e `degraded` NÃO escondem o conteúdo — mantêm na tela e rotulam, porque
// mostrar dado velho sem dizer é pior que não mostrar. Por isso o `state` aqui é o mesmo
// vocabulário do `UniversalState` (Parte J) mais os três de ciclo de vida do dado.
//
// ACESSIBILIDADE, e esta parte é onde as fontes de mercado silenciam: enquanto carrega, a
// região vai com `aria-busy="true"` — é o que manda a tecnologia assistiva ESPERAR em vez de
// anunciar meia atualização (MDN/WAI). Sem isso, o esqueleto vira ruído. O `Skeleton` já nasce
// `aria-hidden`, então o que se anuncia é a região, não os retângulos.
export type DataStateValue="loading"|"error"|"empty"|UniversalState;
// `children` como FUNÇÃO é de propósito para o caso `loading`: assim o consumidor não paga o
// render do conteúdo enquanto ele não existe. Aceita nó também, porque a maioria das telas já
// tem o conteúdo pronto e obrigar função seria cerimônia.
// MNT-25 (passo 10, 0.32.0): A BARREIRA DE ERRO, como variação do `DataState` (escolha do Victor,
// 12/10/2026: escrita na Aurea, sem dependência nova; variação, e não peça nova). Um erro de desenho no app
// de rede deixou a tela inteira em branco. Com `catchErrors`, o que quebra DENTRO do `DataState` vira a
// cara de erro dele (a mensagem e "Tentar de novo"), e o resto da tela fica. O React só pega erro de
// desenho com um componente de CLASSE (não há gancho para isso) — é o jeito que ele manda, e o único.
// `onCatch`, e não `onError`: `onError` já é o evento do HTML que o `DataState` repassa ao `<div>`.
// O que a barreira NÃO pega (é do React, não daqui): erro em evento de clique, em código assíncrono e no
// desenho no servidor.
class BarreiraDeErro extends React.Component<{onCatch?:(error:unknown,info:React.ErrorInfo)=>void;falha:(tentar:()=>void)=>ReactNode;children?:ReactNode},{quebrou:boolean}>{
  state={quebrou:false};
  static getDerivedStateFromError(){return {quebrou:true}}
  componentDidCatch(erro:unknown,info:React.ErrorInfo){this.props.onCatch?.(erro,info)}
  tentar=()=>this.setState({quebrou:false});
  render(){return this.state.quebrou?this.props.falha(this.tentar):this.props.children}
}
// O `children` pode ser uma FUNÇÃO (o conteúdo só se monta no estado pronto); o `children` do HTML sai antes do cruzamento,
// senão o cruzamento o reduz a `ReactNode` e a função — que o corpo já aceita — não compila (achado da trava 1, 23/10/2026).
export type DataStateProps=Omit<HTMLAttributes<HTMLDivElement>,"children">&RefAttributes<HTMLDivElement>&{state?:DataStateValue;message?:ReactNode;skeleton?:ReactNode;emptyTitle?:ReactNode;emptyIcon?:IconName;action?:ReactNode;children:ReactNode|(()=>ReactNode);
  /** A barreira de erro (MNT-25): o que quebrar ao desenhar o conteúdo vira a cara de erro, com "Tentar de novo". */
  catchErrors?:boolean;
  /** Recebe o erro que a barreira pegou — para o app registrar. */
  onCatch?:(error:unknown,info:React.ErrorInfo)=>void};
export function DataState({catchErrors,onCatch,...props}:DataStateProps){
  const s=useAureaStrings();
  if(!catchErrors)return <CorpoDoDataState {...props}/>;
  return <BarreiraDeErro onCatch={onCatch} falha={tentar=>
    <div className={cx("data-state",props.className)} data-state="error">
      <Alert variant="danger">{props.message??s.dataCrashed}</Alert>
      <div><Button variant="tertiary" size="sm" onClick={tentar}>{s.dataRetry}</Button></div>
    </div>}><CorpoDoDataState {...props}/></BarreiraDeErro>;
}
function CorpoDoDataState({state,message,skeleton,emptyTitle,emptyIcon,action,children,className,...props}:Omit<HTMLAttributes<HTMLDivElement>,"children">&RefAttributes<HTMLDivElement>&{state?:DataStateValue;message?:ReactNode;skeleton?:ReactNode;emptyTitle?:ReactNode;emptyIcon?:IconName;action?:ReactNode;children:ReactNode|(()=>ReactNode)}){
  const s=useAureaStrings();
  const conteudo=()=>typeof children==="function"?children():children;
  const caixa=(inner:ReactNode,ocupado?:boolean)=>
    <div className={cx("data-state",className)} aria-busy={ocupado||undefined} data-state={state} {...props}>{inner}</div>;
  if(state==="loading")return caixa(skeleton??<Skeleton style={{height:"var(--space-8)"}}/>,true);
  if(state==="error")return caixa(<Alert variant="danger">{message??s.dataError}</Alert>);
  // `titleAs="p"` e não o `h3` padrão do EmptyState: aqui o vazio é estado de uma REGIÃO, não
  // seção do documento. Injetar um h3 no meio do conteúdo do consumidor salta nível de título —
  // o gate de hierarquia pegou (`salto h1 → h3`) e o axe repetiu como `heading-order`.
  if(state==="empty")return caixa(<EmptyState icon={emptyIcon} titleAs="p" title={emptyTitle??s.dataEmpty} description={message} action={action}/>);
  // Os universais NÃO substituem o conteúdo: eles o acompanham. É a regra do DataGrid, e o
  // motivo é o mesmo — a pessoa precisa do dado E do aviso, não de um no lugar do outro.
  if(state)return caixa(<><Alert variant={stateSeverity(state)} state={state}>{message}</Alert>{conteudo()}</>);
  return caixa(conteudo());
}
// `framed` (o site B, aprovado pela bancada em 01/11/2026): o ícone dentro da moldura redonda, a mesma do nativo (R-15).
// Variação: sem ele, o ícone continua solto, como sempre.
// O lote 137 (o 1.0-G): quando o estado troca (o título ou o texto mudam), eles sobem do borrão no lugar e a altura da caixa
// acompanha com a mola suave, em vez de pular; o ícone novo se transforma (o `Icon`). Parado, a marcação é a de antes.
export function EmptyState({icon="file",title,titleAs:TitleTag="h3",description,action,state,framed}:{icon?:IconName;title:ReactNode;titleAs?:"h2"|"h3"|"h4"|"p";description?:ReactNode;action?:ReactNode;state?:UniversalState;framed?:boolean}){const s=useAureaStrings();const desc=description??(state?proprio(s.universalState,state):null);
  const caixa=React.useRef<HTMLDivElement>(null),tit=React.useRef<HTMLElement>(null),txt=React.useRef<HTMLParagraphElement>(null);
  const chave=typeof title==="string"||typeof title==="number"?`${title}|${typeof desc==="string"?desc:""}`:null;
  useAlturaComMola(caixa,chave,chave!==null);useSobeQuandoMuda(tit,title);useSobeQuandoMuda(txt,desc);
  const glifo=<Icon name={icon} size="xl"/>;return <div ref={caixa} className="empty-state" data-state={state}>{framed?<span className="empty-state-frame">{glifo}</span>:glifo}<TitleTag ref={tit as React.Ref<never>} className="empty-title">{title}</TitleTag>{desc&&<p ref={txt} className="muted">{desc}</p>}{action}</div>}



// NotificationCenter (Fase 4): compõe Popover + lista, sem CSS de comportamento
// novo. Presentational — o consumidor é dono do estado lido/não-lido e passa os
// itens já agrupados por tempo (group opcional, agrupado na ordem de 1ª aparição;
// não reordena). O painel NÃO é live region: o padrão de feed manda anunciar a
// CHEGADA num aria-live à parte (fora do popover, sempre montado), não reler o
// painel inteiro — que o usuário revisita no próprio ritmo. A chegada é detectada
// por diff de ids desde a montagem; a montagem inicial não anuncia (senão despeja
// o feed todo de uma vez). O count no gatilho é decorativo (aria-hidden); o nome
// acessível do botão traz o número e cada item não lido é prefixado por sr-only.
export interface NotificationItem{id:string;title:ReactNode;description?:ReactNode;time?:ReactNode;icon?:IconName;read?:boolean;group?:string;/** O toque (DOC-11): o mesmo nome do nativo. O `onClick` continua valendo, como apelido; com os dois, rodam os dois. */onPress?:()=>void;onClick?:()=>void}
function groupNotifications(items:NotificationItem[]):Array<{label?:string;items:NotificationItem[]}>{
  const out:Array<{label?:string;items:NotificationItem[]}>=[];
  for(const it of items){
    const last=out[out.length-1];
    if(last&&last.label===it.group)last.items.push(it);else out.push({label:it.group,items:[it]});
  }
  return out;
}
// A linha que chega com o painel aberto abre a altura com a mola suave (o lote 137); as que já estavam, não.
function LinhaDoAviso({nova,children}:{nova:boolean;children:ReactNode}){
  const ref=React.useRef<HTMLLIElement>(null);
  React.useLayoutEffect(()=>{if(nova)return abrirAltura(ref.current)},[]);
  return <li ref={ref}>{children}</li>;
}
export function NotificationCenter({items,onItemClick,onMarkAllRead,label,icon="bell",side="bottom"}:{items:NotificationItem[];onItemClick?:(item:NotificationItem)=>void;onMarkAllRead?:()=>void;label?:string;icon?:IconName;side?:OverlaySide}){
  const s=useAureaStrings();
  const portal=usePortalContainer();
  const title=label??s.notificationsLabel;
  const unread=items.filter(i=>!i.read).length;
  const groups=groupNotifications(items);
  const baseId=React.useId();
  const seen=React.useRef<Set<string>|undefined>(undefined);
  const [announce,setAnnounce]=React.useState("");
  // O lote 137 (o 1.0-G): ao abrir, o sino balança, pendurado no alto; a contagem rola quando muda.
  const gatilho=React.useRef<HTMLSpanElement>(null);
  React.useEffect(()=>{
    const ids=new Set(items.map(i=>i.id));
    if(seen.current===undefined){seen.current=ids;return}
    const fresh=items.filter(i=>!seen.current!.has(i.id)).length;
    seen.current=ids;
    // Texto idêntico duas vezes seguidas não muta o DOM e o leitor silencia a 2ª
    // chegada (auditoria 18/07/2026, MÉDIO 4). Um NBSP alternado no fim força a
    // mutação sem mudar o que se ouve.
    if(fresh)setAnnounce(prev=>{const text=`${fresh} ${s.notificationNew}`;return prev===text?text+" ":text});
  },[items,s.notificationNew]);
  const renderRow=(it:NotificationItem)=>{
    const body=<>
      <span className="notification-dot" aria-hidden="true"/>
      <span className="notification-item-title">{it.icon&&<Icon name={it.icon} size="sm"/>}{!it.read&&<span className="sr-only">{s.notificationUnread} </span>}{it.title}</span>
      {it.time&&<span className="notification-time">{it.time}</span>}
      {it.description&&<span className="notification-item-desc">{it.description}</span>}
    </>;
    return it.onPress||it.onClick||onItemClick
      ?<button type="button" className="notification-item" data-read={it.read||undefined} onClick={()=>{it.onPress?.();it.onClick?.();onItemClick?.(it)}}>{body}</button>
      :<div className="notification-item" data-read={it.read||undefined}>{body}</div>;
  };
  return <BasePopover.Root onOpenChange={(o)=>{if(o)balancarSino(gatilho.current?.querySelector(".icon"))}}>
    <span ref={gatilho} className="notification-trigger">
      <BasePopover.Trigger render={<IconButton variant="ghost" icon={icon} label={unread?`${title} (${unread})`:title}/>}/>
      {unread>0&&<span className="notification-count" aria-hidden="true"><NumeroQueRola>{unread>99?"99+":String(unread)}</NumeroQueRola></span>}
    </span>
    <BasePopover.Portal container={portal}><BasePopover.Positioner className="positioner" side={side} sideOffset={8}>
      <BasePopover.Popup className="popover notification-panel" aria-label={title}>
        <div className="notification-head">
          <BasePopover.Title render={<strong/>}>{title}</BasePopover.Title>
          {unread>0&&onMarkAllRead&&<Button variant="ghost" size="sm" onClick={onMarkAllRead}>{s.notificationMarkAll}</Button>}
        </div>
        {items.length
          ?<div className="notification-list">
            {groups.map((g,gi)=>{const gid=baseId+gi;return <React.Fragment key={gi}>
              {g.label&&<p className="notification-group-label" id={gid}>{g.label}</p>}
              <ul className="notification-sublist" aria-labelledby={g.label?gid:undefined}>
                {g.items.map(it=><LinhaDoAviso key={it.id} nova={!!seen.current&&!seen.current.has(it.id)}>{renderRow(it)}</LinhaDoAviso>)}
              </ul>
            </React.Fragment>})}
          </div>
          :<p className="notification-empty">{s.notificationEmpty}</p>}
      </BasePopover.Popup>
    </BasePopover.Positioner></BasePopover.Portal>
    <span className="sr-only" role="status" aria-live="polite">{announce}</span>
  </BasePopover.Root>;
}
