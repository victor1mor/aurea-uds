"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, {type ReactNode} from "react";
import {Toast as BaseToast} from "@base-ui/react/toast";
import {Tooltip as BaseTooltip} from "@base-ui/react/tooltip";
import {DirectionProvider,useDirection} from "@base-ui/react/direction-provider";
import {peleDoEixo, proprio, type Responsive} from "./pure.js";
import {cx, StringsContext, SpriteContext, PortalContext, ThemeContext, DensityContext, DentroDoProviderContext, avisosAncorados, usePortalContainer, defaultStrings, defaultSpriteUrl, useSpriteUrl, useAureaStrings, type AureaStrings, type AureaTheme, type AureaThemePreference, type AureaDensity} from "./internal.js";
import type {AureaBrand} from "./pure.js";

// `theme` e `density` seguem a convenção controlado/não-controlado do resto da biblioteca
// (`Toggle`, `ToggleGroup`): passe `theme` para mandar, `defaultTheme` para semear, e ouça por
// `onThemeChange`. Sem nenhum dos dois, o provider ADOTA o que o documento já trouxer no
// `<html>` — e essa é a parte que importa: o `data-theme` do markup existe para não haver
// piscada de tema no carregamento, e um provider que o sobrescrevesse na primeira pintura
// reintroduziria exatamente a piscada que ele evita.
// `portalContainer` (achado B7, Parte C do PLANO-1.0): onde TODO popup da biblioteca é montado.
// Configuração de aplicação, então entra aqui uma vez — o mesmo raciocínio do `spriteUrl`, e
// pela mesma razão medida: com prop por componente seriam nove sítios repassando a mesma coisa
// à mão, que é o achado A4 de novo.
// Sem ela nada muda: o Base UI monta no `document.body`, que é o que permite empilhar e
// posicionar sem herdar `overflow` nem `transform`. Com ela, o consumidor aponta para um nó
// dentro do landmark dele e o conteúdo do popup deixa de ficar fora de qualquer marco.
export function AureaProvider({children,strings,direction:direcaoPedida,spriteUrl:spritePedido,portalContainer:portalPedido,
  theme,defaultTheme,onThemeChange,onThemePreferenceChange,density,defaultDensity,onDensityChange,toastPlacement="bottom",brand}:{children:ReactNode;strings?:Partial<AureaStrings>;direction?:"ltr"|"rtl";spriteUrl?:string;portalContainer?:HTMLElement|null;theme?:AureaThemePreference;defaultTheme?:AureaThemePreference;onThemeChange?:(theme:AureaTheme)=>void;onThemePreferenceChange?:(preference:AureaThemePreference)=>void;density?:AureaDensity;defaultDensity?:AureaDensity;onDensityChange?:(density:AureaDensity)=>void;toastPlacement?:ToastPlacement;
  /**
   * A marca (o AUD-1, grupo 2 — 27/11/2026, o Victor: *"Aprovo as quatro"*): `"ember"` ou uma das 11 da paleta da 1.0. O
   * mesmo nome e os mesmos valores do `brand` do `AureaProvider` do nativo. O provedor escreve o `data-brand` no `<html>`;
   * ausente, ele não toca no documento — e o `data-brand` escrito à mão continua valendo, como sempre. A marca muda só cor.
   *
   *     <AureaProvider brand="cobalt">
   */
  brand?:AureaBrand}){
  // UM PROVEDOR DENTRO DE OUTRO guarda o que não diz (31/12/2026, o par do nativo): as frases, a direção, o endereço dos ícones
  // e o lugar das janelas são os do de fora. Na raiz, os contextos já trazem os padrões de sempre (`ltr`, as frases em inglês).
  const frasesDeFora=React.useContext(StringsContext),spriteDeFora=React.useContext(SpriteContext);
  const portalDeFora=React.useContext(PortalContext),direcaoDeFora=useDirection();
  const direction=direcaoPedida??direcaoDeFora,spriteUrl=spritePedido??spriteDeFora;
  const portalContainer=portalPedido===undefined?portalDeFora:portalPedido;
  const value=React.useMemo(()=>strings?{...frasesDeFora,...strings}:frasesDeFora,[strings,frasesDeFora]);
  useMarcaDoDocumento(brand);
  // "SYSTEM" (15/10/2026, a chave de três posições da referência): a PREFERÊNCIA pode ser `"system"`, e aí o tema na
  // tela é o do sistema (`prefers-color-scheme`), e muda junto com ele. O documento recebe sempre o tema RESOLVIDO —
  // o CSS só conhece `dark` e `light`. Sem preferência, o provider continua adotando o que o documento trouxer.
  const [prefInterna,setPrefInterna]=React.useState<AureaThemePreference|undefined>(defaultTheme);
  const preferencia=theme??prefInterna;
  // Só quem SEGUE o sistema pergunta a ele: o provider sem `"system"` não abre `matchMedia` nenhum (o custo por
  // aplicação é cobrado em `custo-responsivo` e `ssr-responsivo`, que pegaram a primeira versão, 15/10/2026).
  const segue=preferencia==="system";
  const assina=React.useCallback((cb:()=>void)=>segue?assinaEsquema(cb):()=>{},[segue]);
  const sistemaEscuro=React.useSyncExternalStore(assina,segue?leEsquemaEscuro:semEsquema,semEsquema);
  const resolvido:AureaTheme|undefined=preferencia==="system"?(sistemaEscuro?"dark":"light"):preferencia;
  const temaCtx=useEixoDoDocumento<AureaTheme>("theme",resolvido,undefined,undefined);
  const escolher=React.useCallback((p:AureaThemePreference)=>{
    if(theme===undefined)setPrefInterna(p);
    onThemePreferenceChange?.(p);
    onThemeChange?.(p==="system"?(leEsquemaEscuro()?"dark":"light"):p);
  },[theme,onThemeChange,onThemePreferenceChange]);
  const densCtx=useEixoDoDocumento("density",density,defaultDensity,onDensityChange);
  const tema=React.useMemo(()=>({theme:temaCtx.valor,preference:preferencia??temaCtx.valor,setTheme:escolher,
    // `toggleTheme` existe porque é o gesto real: um botão de tema não escolhe entre dois
    // valores, ele inverte o atual. Deixar isso para o consumidor é como o catálogo e os docs
    // acabaram com duas implementações divergentes da mesma coisa.
    // 🔴 ERA `valor==="light"?"dark":"light"`, e o caso "ninguém escolheu ainda" saía INVERTIDO:
    // com `valor` indefinido aquilo dava `light`, então quem está no claro do sistema clicava e
    // NÃO VIA NADA ACONTECER — exatamente o defeito contra o qual o comentário do `useAureaTheme`
    // avisa, 90 linhas abaixo, e que um teste de lá já cobrava. Os dois `toggleTheme` da
    // biblioteca discordavam no mesmo caso de borda.
    // ⚠ Achado em 09/09/2026 SÓ porque o `useAureaTheme` passou a delegar para cá: a divergência
    // existia desde sempre e nenhum teste a pegava, porque cada metade era testada sozinha.
    // Agora a regra é uma: desconhecido resolve para claro e alterna para ESCURO.
    // O D16 (0.72.0): sem tema escolhido, a página está no tema do SISTEMA (o CSS segue o `prefers-color-scheme`), então
    // alternar parte dele — no escuro do sistema, o primeiro clique leva ao claro.
    toggleTheme:()=>escolher((temaCtx.valor??(leEsquemaEscuro()?"dark":"light"))==="dark"?"light":"dark")}),[temaCtx,preferencia,escolher]);
  const dens=React.useMemo(()=>({density:densCtx.valor,setDensity:densCtx.set}),[densCtx]);
  // GAR-14: os avisos presos a um botão vivem num gerenciador do MÓDULO (ver `avisosAncorados`), então
  // só o provedor de FORA monta o hospedeiro deles — com dois, cada aviso apareceria duas vezes.
  const deFora=!React.useContext(DentroDoProviderContext);
  // 2-C (a), 0.63.0: a REGIÃO DE AVISOS também é só do provedor de fora. Com um provedor dentro de outro, cada um montava
  // a sua — duas regiões "Notifications" na página (o `landmark-unique` do axe). O de dentro não abre gerenciador nem
  // região: o `useToast()` dele cai no gerenciador de fora, e o aviso aparece na pilha de fora (o `toastPlacement` do de
  // dentro não vale).
  const miolo=<BaseTooltip.Provider>{children}{deFora&&<AureaToastViewport placement={toastPlacement}/>}{deFora&&<BaseToast.Provider toastManager={avisosAncorados}><AvisosAncorados/></BaseToast.Provider>}</BaseTooltip.Provider>;
  return <DentroDoProviderContext.Provider value={true}><StringsContext.Provider value={value}><SpriteContext.Provider value={spriteUrl}><PortalContext.Provider value={portalContainer}><ThemeContext.Provider value={tema}><DensityContext.Provider value={dens}><DirectionProvider direction={direction}>{deFora?<BaseToast.Provider timeout={TEMPO_DO_AVISO}>{miolo}</BaseToast.Provider>:miolo}</DirectionProvider></DensityContext.Provider></ThemeContext.Provider></PortalContext.Provider></SpriteContext.Provider></StringsContext.Provider></DentroDoProviderContext.Provider>;
}

// A MARCA NO DOCUMENTO (o AUD-1, grupo 2): com `brand`, o `<html>` recebe o `data-brand`; ao trocar ou sair, volta o que o
// documento tinha antes (o `data-brand` escrito à mão, ou nenhum). Sem `brand`, nada se toca. Efeito, e não leitura no
// desenho: no servidor não existe `document` (a regra do `useEixoDoDocumento`, logo abaixo).
function useMarcaDoDocumento(brand:AureaBrand|undefined){
  React.useEffect(()=>{
    if(brand===undefined)return;
    const raiz=document.documentElement;
    const antes=raiz.getAttribute("data-brand");
    raiz.setAttribute("data-brand",brand);
    return ()=>{if(antes==null)raiz.removeAttribute("data-brand");else raiz.setAttribute("data-brand",antes)};
  },[brand]);
}

// O esquema do sistema, para a preferência `"system"`. Sem `matchMedia` (servidor, jsdom), claro.
const ESQUEMA_ESCURO="(prefers-color-scheme: dark)";
const assinaEsquema=(cb:()=>void)=>{
  if(typeof matchMedia!=="function")return ()=>{};
  const m=matchMedia(ESQUEMA_ESCURO);m.addEventListener("change",cb);return ()=>m.removeEventListener("change",cb);
};
const leEsquemaEscuro=()=>typeof matchMedia==="function"&&matchMedia(ESQUEMA_ESCURO).matches;
const semEsquema=()=>false;

/** Um eixo de apresentação que vive no `<html>`: tema ou densidade. A conta é a mesma para os
 *  dois, e escrevê-la duas vezes seria o defeito do §21 cometido dentro do próprio conserto
 *  dele. */
function useEixoDoDocumento<T extends string>(attr:"theme"|"density",controlado:T|undefined,
  semente:T|undefined,aviso:((v:T)=>void)|undefined){
  // Nada de ler `document` durante o render: em SSR ele não existe, e o valor lido no cliente
  // divergiria do renderizado no servidor (erro de hidratação). O estado nasce da semente, e o
  // efeito abaixo adota o que o documento já traz.
  const [interno,setInterno]=React.useState<T|undefined>(semente);
  const valor=controlado??interno;
  React.useEffect(()=>{
    const raiz=document.documentElement;
    if(valor===undefined){
      const doDoc=raiz.dataset[attr] as T|undefined;
      if(doDoc)setInterno(doDoc);       // adota o markup em vez de sobrescrevê-lo
      return;
    }
    if(raiz.dataset[attr]!==valor)raiz.dataset[attr]=valor;
  },[attr,valor]);
  const set=React.useCallback((v:T)=>{
    if(controlado===undefined)setInterno(v);
    aviso?.(v);
  },[controlado,aviso]);
  return React.useMemo(()=>({valor,set}),[valor,set]);
}
// Toast: use useToast() dentro do AureaProvider e chame add({title,description,type}).
export type AureaToastType="info"|"success"|"warning"|"danger";
// O gerente é o do motor, com o `type` fechado (item 79, 30/12/2026): no motor ele é `string`, e um tipo escrito errado
// compilava. `loading` e `error` são os nomes do `promise()`, que a pele também desenha.
type TipoDoAviso=AureaToastType|"loading"|"error";
type ComTipo<O>=Omit<O,"type">&{type?:TipoDoAviso};
type Motor=ReturnType<typeof BaseToast.useToastManager>;
type Aviso=ComTipo<Motor["toasts"][number]>;
// `duration` é o nome do nativo para o `timeout` do motor (item 74): os dois em milissegundos, e 0 não fecha sozinho. O
// nome do nativo vence quando os dois vêm.
type ComDuracao<O>=O&{duration?:number};
const comTempo=<O extends object>({duration,...aviso}:ComDuracao<O>)=>(duration===undefined?aviso:{...aviso,timeout:duration}) as O;
type Novo=ComDuracao<ComTipo<Parameters<Motor["add"]>[0]>>;
type Mudanca=ComTipo<Exclude<Parameters<Motor["update"]>[1],Function>>;
interface Gerente{
  toasts:Aviso[];
  add:(options:Novo)=>string;
  close:(toastId?:string)=>void;
  update:(toastId:string,options:ComDuracao<Mudanca>|((prevToast:Aviso)=>ComDuracao<Mudanca>))=>void;
  promise:<Value>(promise:Promise<Value>,options:{
    loading:string|ComDuracao<Mudanca>;
    success:string|ComDuracao<Mudanca>|((result:Value)=>string|ComDuracao<Mudanca>);
    error:string|ComDuracao<Mudanca>|((error:any)=>string|ComDuracao<Mudanca>);
  })=>Promise<Value>;
}
// Uma opção do `promise()`: texto, objeto ou função do resultado. Só o objeto tem tempo para trocar de nome.
const comTempoNaOpcao=(opcao:unknown):any=>typeof opcao==="function"?(valor:unknown)=>comTempoNaOpcao(opcao(valor)):typeof opcao==="object"&&opcao?comTempo(opcao as ComDuracao<object>):opcao;
// CADA FUNÇÃO PRESA À DO MOTOR: as do motor não mudam, só o objeto, que leva os `toasts`. Presas a ele, `add` e `update`
// nasciam de novo a cada aviso, e um `useEffect(…, [add])` que avisa entrava em laço.
export const useToast=():Gerente=>{
  const motor=BaseToast.useToastManager();
  const {add:adicionar,update:atualizar,promise:prometer}=motor;
  const add=React.useCallback((aviso:Novo)=>adicionar(comTempo<Parameters<Motor["add"]>[0]>(aviso as ComDuracao<Parameters<Motor["add"]>[0]>)),[adicionar]);
  const update=React.useCallback((id:string,mudanca:Parameters<Gerente["update"]>[1])=>{
    type M=Exclude<Parameters<Motor["update"]>[1],Function>;
    atualizar(id,typeof mudanca==="function"?((antes:Motor["toasts"][number])=>comTempo<M>(mudanca(antes as Aviso) as ComDuracao<M>)):comTempo<M>(mudanca as ComDuracao<M>));
  },[atualizar]);
  const promise=React.useCallback(<Value,>(valor:Promise<Value>,opcoes:Parameters<Gerente["promise"]>[1])=>prometer(valor,{
    loading:comTempoNaOpcao(opcoes.loading),success:comTempoNaOpcao(opcoes.success),error:comTempoNaOpcao(opcoes.error),
  }),[prometer]);
  return React.useMemo(()=>({...motor,add,update,promise}),[motor,add,update,promise]) as Gerente;
};

// useAureaTheme (M7): ler e trocar os DOIS eixos que a Aurea põe no <html> — `data-theme` e
// `data-density`. Até aqui só existia `window.Aurea.setTheme` no `aurea.js`, que é vanilla: em
// React não havia como saber o tema atual sem enfiar a mão no DOM, e um botão de tema não sabia
// que ícone desenhar.
//
// O QUE ESTE HOOK NÃO FAZ, e é a parte mais importante dele — pesquisado em 13/08/2026, não
// suposto. O `next-themes` já resolve persistência, preferência do sistema, sincronia entre abas
// e o script embutido que evita o flash, e ele escreve **`data-theme` no <html>**, que é
// exatamente o atributo que a Aurea lê. Ou seja: os dois já se encaixam sem código nosso.
// Reescrever isso aqui seria trocar uma biblioteca mantida por uma cópia pior — e guardar
// preferência de usuário é decisão da APLICAÇÃO, não da biblioteca de interface (é o mesmo
// motivo pelo qual a persistência de tema do catálogo mora no catálogo).
// O que ele faz é o que biblioteca nenhuma faz: **densidade**, que é eixo da Aurea e não existe
// no `next-themes` nem em ninguém.
//
// `useSyncExternalStore` e não `useState`: o valor mora no DOM, e quem o troca pode ser outro —
// o `next-themes`, um script no <head>, ou o `window.Aurea` de sempre. Assinar a mutação do
// atributo é o que mantém o React em dia com quem manda de verdade.
//
// E `getServerSnapshot` devolve `null` de propósito. A armadilha está documentada no próprio
// `next-themes`: no servidor o tema é **desconhecido**, e fingir um valor produz erro de
// hidratação. Por isso o retorno é `theme: string|null` — enquanto for `null`, não desenhe UI que
// dependa do tema. É a mesma regra do "delay rendering until mounted", só que sem um `mounted`
// solto para o consumidor esquecer de checar.
const assinaHtml=(cb:()=>void)=>{
  if(typeof MutationObserver==="undefined")return ()=>{};
  const obs=new MutationObserver(cb);
  obs.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","data-density"]});
  return ()=>obs.disconnect();
};
const leAtributo=(nome:string)=>()=>typeof document==="undefined"?null:document.documentElement.getAttribute(nome);
// O D16 (0.72.0): sem `data-theme` no `<html>`, a página está no tema do SISTEMA — o CSS segue o `prefers-color-scheme`,
// e o claro quando ele não diz escuro. O tema "na tela" é esse, e o hook o devolve (no servidor continua `null`).
const assinaTema=(cb:()=>void)=>{const html=assinaHtml(cb),sistema=assinaEsquema(cb);return ()=>{html();sistema()}};
const leTema=()=>typeof document==="undefined"?null
  :document.documentElement.getAttribute("data-theme")??(leEsquemaEscuro()?"dark":"light");
const semServidor=()=>null;
export type AureaThemeName="dark"|"light";
// O tipo tem UMA casa — `pure.js` —, e aqui ele é reexportado para quem já o importava daqui.
// Duas declarações idênticas com o mesmo nome é como as duas metades de um sistema passam a
// divergir sem que nada acuse.
export type {AureaDensity};
export function useAureaTheme(){
  const theme=React.useSyncExternalStore(assinaTema,leTema,semServidor) as AureaThemeName|null;
  const density=React.useSyncExternalStore(assinaHtml,leAtributo("data-density"),semServidor) as AureaDensity|null;
  // 🔴 QUEM ESCREVE MUDA CONFORME HAJA PROVIDER — conserto de 09/09/2026, com o defeito medido
  // em `tests/unit/tema-fonte-unica.test.tsx`. Escrever o atributo direto DENTRO de um
  // `AureaProvider` faz o CSS mudar e o contexto ficar para trás: o efeito do provider só
  // reescreve o atributo quando o valor DELE muda, e ele não mudou. Delegar resolve na origem —
  // o provider vira o único que escreve, e o atributo continua saindo dele.
  // ⚠ E a LEITURA continua vindo do DOM nos dois casos, de propósito: o provider escreve o
  // atributo, então o DOM é o denominador comum, e é ele que o CSS obedece.
  const dentroDeProvider=React.useContext(DentroDoProviderContext);
  const ctxTema=React.useContext(ThemeContext);
  const ctxDens=React.useContext(DensityContext);
  return React.useMemo(()=>({
    theme,density,
    /** O que foi escolhido (15/10/2026): pode ser `"system"`. Fora de um provider, o tema na tela. */
    preference:(dentroDeProvider?ctxTema.preference:theme)??theme,
    setTheme:(t:AureaThemePreference)=>{
      if(dentroDeProvider){ctxTema.setTheme(t);return;}
      // Fora de provider, `"system"` escreve o tema do sistema AGORA; seguir as mudanças dele é do provider.
      document.documentElement.dataset.theme=t==="system"?(leEsquemaEscuro()?"dark":"light"):t;
    },
    setDensity:(d:AureaDensity)=>{
      if(dentroDeProvider){ctxDens.setDensity(d);return;}
      document.documentElement.dataset.density=d;
    },
    // Alternar é sobre o que está NA TELA: sem atributo, o `theme` já é o do sistema (o D16), e `null` (servidor)
    // resolve para claro e vira escuro.
    toggleTheme:()=>{
      if(dentroDeProvider){ctxTema.toggleTheme();return;}
      document.documentElement.dataset.theme=theme==="dark"?"light":"dark";
    },
  }),[theme,density,dentroDeProvider,ctxTema,ctxDens]);
}
// O AVISO DA REFERÊNCIA (0.32.0), lido no CSS e no código publicados dela:
//   • a PILHA: os avisos se empilham no mesmo lugar, o da frente inteiro e os de trás espiando 12
//     acima, cada um 5% menor; passar o mouse (ou o foco) abre a pilha com 12 entre eles. Três à
//     vista, como lá (o `limit` do motor), e cada um some sozinho em 4 s (o dela; o motor dá 5).
//   • o LUGAR: embaixo, no meio (o padrão dela), com 460 de largura de 640 para cima e a tela menos
//     16 de cada lado no celular. `toastPlacement` no `AureaProvider` escolhe um dos seis lugares.
//   • a CARA: o fundo de cartão (não mais tingido pelo tipo — era a borda e o fundo de estado), o
//     ícone de 16 numa caixa de 24 e o título de 14/20, peso médio, os dois na cor do tipo (o par
//     `-400` da ADR-0061); a descrição de 14 esmaecida; a ação (`actionProps`) como botão pequeno
//     terciário; e o X — o `CloseButton`, de 20 com o X de 12 — na quina, que aparece com o mouse
//     ou o foco. No toque ele fica sempre à vista: lá ele só aparece com o mouse, e quem não tem
//     mouse só fecharia arrastando, que não se descobre (característica de baixa visão da Aurea).
//   • o aviso do `promise()` do motor: `loading` gira, e o `error` dele é o `danger` da Aurea.
// O X é a MARCAÇÃO do `CloseButton`, escrita aqui porque o `actions.tsx` vem depois deste arquivo na
// ordem dos módulos; um teste compara as duas, para elas não se separarem.
export type ToastPlacement="top"|"top-start"|"top-end"|"bottom"|"bottom-start"|"bottom-end";
const TEMPO_DO_AVISO=4000;
const ICONE_DO_AVISO:Record<string,IconName>={info:"info",success:"check-circle",warning:"warning",danger:"x-circle"};
function AureaToastList({placement}:{placement:ToastPlacement}){
  const {toasts}=BaseToast.useToastManager();
  const s=useAureaStrings();
  const arrasto:("up"|"down"|"left"|"right")[]=[placement.startsWith("top")?"up":"down","right"];
  return <>{toasts.map(t=>{
    const tipo=t.type==="error"?"danger":t.type;
    return <BaseToast.Root key={t.id} toast={t} swipeDirection={arrasto} className={cx("toast",tipo&&`toast-${tipo}`)}>
      <BaseToast.Content className="toast-content">
        <span className="toast-indicator" aria-hidden="true">{tipo==="loading"?<span className="spinner"/>:<Icon name={proprio(ICONE_DO_AVISO,tipo)??"info"}/>}</span>
        <div className="toast-text"><BaseToast.Title className="toast-title" render={<strong/>}/>{t.description?<BaseToast.Description className="toast-description"/>:null}</div>
        {t.actionProps?<BaseToast.Action className="btn btn-tertiary btn-sm toast-action"/>:null}
      </BaseToast.Content>
      <BaseToast.Close className="btn btn-tertiary close-button toast-close" aria-label={s.dismissNotification}><span><Icon name="x" weight="bold"/></span></BaseToast.Close>
    </BaseToast.Root>})}</>;
}
function AureaToastViewport({placement}:{placement:ToastPlacement}){
  const portal=usePortalContainer();
  return <BaseToast.Portal container={portal}><BaseToast.Viewport className={cx("toast-stack",`toast-stack-${placement}`)}><AureaToastList placement={placement}/></BaseToast.Viewport></BaseToast.Portal>;
}

// GAR-14 (0.28.0) · OS AVISOS PRESOS A UM BOTÃO ("Link copiado", do `Button share`). A documentação do
// motor manda o aviso ancorado viver num gerenciador SEPARADO do da pilha — senão ele entra na conta
// da pilha do canto — e é o que este é: um do módulo, criado com `createToastManager` (mora no
// `internal.tsx`, para não virar API pública), que o botão chama direto sem precisar de hook. O hospedeiro dele é montado uma vez,
// pelo `AureaProvider` de fora. A posição é do motor (`Toast.Positioner`, ancorado no botão); a pele é
// a `.toast-anchored`, com a medida do botão. O anúncio ao leitor de tela é o da região do motor.
function AvisosAncorados(){
  const {toasts}=BaseToast.useToastManager();
  const portal=usePortalContainer();
  // Região VIVA simples, sem papel e sem nome — o modelo clássico do "copiado" (WCAG 4.1.3). A padrão
  // do motor é uma região com o nome "Notifications": a página ficava com DUAS (a pilha e esta), e o
  // axe reprova (`landmark-unique`). Com `role="status"`, quem procura o status da página (o leitor de
  // tela, e os testes de quem usa a Aurea) passava a achar dois. Sem papel, ela não é nenhum dos dois
  // e continua anunciando: `aria-live` é atributo global. Os dois `undefined` tiram o padrão do motor.
  return <BaseToast.Portal container={portal}><BaseToast.Viewport role={undefined} aria-label={undefined}>{toasts.map(t=>{
    const falhou=t.type==="danger";
    const url=(t.data as {url?:string}|undefined)?.url;
    const ancora=(t.positionerProps as {anchor?:Element|null}|undefined)?.anchor;
    const fechar=(devolverFoco:boolean)=>{avisosAncorados.close(t.id);if(devolverFoco&&ancora instanceof HTMLElement)ancora.focus()};
    const aviso=<div className={cx("toast-anchored",falhou&&"toast-anchored-danger")}><span className="toast-anchored-icon" aria-hidden="true"/><BaseToast.Title render={<span/>}/></div>;
    return <BaseToast.Positioner key={t.id} toast={t} className="toast-anchored-positioner">
      {falhou
        // O erro fica até a pessoa resolver: o link vem selecionado, para o Ctrl+C; Esc devolve o
        // foco ao botão, e sair do campo fecha.
        ?<BaseToast.Root toast={t} className="toast-anchored-stack">{aviso}
          <input className="input toast-anchored-link" readOnly value={url??""} aria-label={typeof t.title==="string"?t.title:undefined}
            ref={el=>{if(el){el.focus();el.select()}}}
            onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();fechar(true)}}} onBlur={()=>fechar(false)}/></BaseToast.Root>
        :<BaseToast.Root toast={t} className="toast-anchored"><span className="toast-anchored-icon" aria-hidden="true"/><BaseToast.Title render={<span/>}/></BaseToast.Root>}
    </BaseToast.Positioner>})}</BaseToast.Viewport></BaseToast.Portal>;
}

// A-04: o nome é checado pelo TypeScript. A lista é GERADA do mesmo @phosphor-icons/core que monta
// o sprite (`packages/icons/build-icons.mjs`, ADR-0053); nome próprio do app entra por `AureaIconNames`.
export type {IconName,PhosphorIconName,AureaIconNames,IconWeight} from "./icon-names.js";
import {NOMES_PHOSPHOR,NOMES_BOLD,type IconName,type IconWeight} from "./icon-names.js";
import {useMomentoDoIcone, useTrocaDoIcone} from "./vida-client.js";
// A escala de GLIFO é própria (`--icon-*`) e começa em `sm`: não existe `--icon-xs`. Emitir um
// degrau `xs` aqui seria desenhar por simetria com o botão, e a medição de 22/08 mostrou que as
// duas escalas nem sequer reagem à densidade do mesmo jeito.
export type IconSize="sm"|"md"|"lg"|"xl";
/**
 * O DESENHO do próprio app, como no nativo (`AureaIcon`, R-11) — MNT-02, ADR-0064, 10/10/2026. Um
 * componente que devolve o `<svg>` dele; recebe a classe e o tamanho da Aurea, e herda a cor
 * (`currentColor`). Serve ao glifo que o Phosphor não tem (o roteador de um mapa de rede) e ao
 * logotipo do app, sem sprite próprio nem `declare module`. Não tem forma cheia.
 */
export type AureaIconComponent=(props:React.SVGAttributes<SVGSVGElement>)=>React.ReactElement;
/** Um ícone: o NOME de um glifo do sprite, ou o DESENHO do app. */
export type AureaIcon=IconName|AureaIconComponent;
export interface IconProps extends Omit<React.SVGAttributes<SVGSVGElement>,"name">{name:AureaIcon;spriteUrl?:string;size?:Responsive<IconSize>;
  /** `fill` desenha a forma cheia — a do item escolhido (ADR-0053). `bold`, o traço grosso, só nos
   *  nomes que o têm (hoje, o `x`); os outros, e o nome próprio do app, ficam no `regular`. */
  weight?:IconWeight;
  /** A cor do desenho (o lote 130, 01/12/2026 — o mesmo nome do nativo). Sem ela, a cor do texto em volta (`currentColor`). */
  color?:string;
  /** O nome para o leitor de tela (o lote 130 — o mesmo nome do nativo). Sem ele o ícone é decorativo e some da árvore de
   *  acessibilidade, que é o certo quando há texto ao lado dizendo a mesma coisa. Com ele, é uma imagem com esse nome. */
  label?:string}
// spriteUrl aqui é OVERRIDE local (dois sprites na mesma página, por exemplo). O normal é
// não passar nada e deixar o AureaProvider dizer de onde vêm os glifos.
// A forma cheia é o símbolo `i-<nome>-fill` do sprite. Só os nomes do Phosphor a têm: um nome
// próprio do app pedido em `fill` desenha o regular, em vez de um `<use>` vazio. O `bold` (0.32.0)
// segue a mesma regra, com a lista curta do `NOMES_BOLD`.
const idDoIcone=(name:string,weight:IconWeight="regular")=>weight==="fill"&&NOMES_PHOSPHOR.has(name)?`i-${name}-fill`
  :weight==="bold"&&NOMES_BOLD.has(name)?`i-${name}-bold`:`i-${name}`;
// `color` vai no `style` (e não no atributo `color` do SVG, que qualquer regra de CSS vence): o desenho pinta com `currentColor`.
// O ÍCONE QUE SE TRANSFORMA (o lote 137, o 1.0-G): quando o nome muda, as duas formas moram no mesmo `<svg>` por um
// instante — a velha sai girando e encolhendo, a nova entra crescendo do borrão (o CSS, `.icon-in`/`.icon-out`). Parado, é
// um `<use>` só, como sempre. Com menos movimento, sem a folha ou dentro de um `Button` comum (que anima os ícones dele), a
// troca é de uma vez.
export function Icon({name,spriteUrl,size,weight,color,label,className,style,...props}:IconProps){const base=useSpriteUrl();
  const sprite=spriteUrl??base;
  const id=typeof name==="function"?null:idDoIcone(name,weight);
  const {ref,troca,fim}=useTrocaDoIcone(id,typeof name==="string"?name:null);
  // o sino toca e o coração estoura quando passam à forma cheia (o lote 149)
  useMomentoDoIcone(ref,typeof name==="string"?name:null,weight);
  const nome=label?{role:"img",["aria-label"]:label}:{["aria-hidden"]:true as const};
  const pele={className:cx("icon",peleDoEixo("icon",size),className),style:color?{color,...style}:style};
  if(typeof name==="function"){const Desenho=name;return <Desenho {...nome} {...pele} {...props}/>}
  return <svg ref={ref} {...nome} {...pele} {...props}>{troca?<>
    <use key={`o${troca.n}`} className="icon-out" href={`${sprite}#${troca.de}`}/>
    <use key={`i${troca.n}`} className="icon-in" href={`${sprite}#${id}`} onAnimationEnd={fim}/></>
    :<use href={`${sprite}#${id}`}/>}</svg>}

// "nav" = item de navegação; marque o atual com aria-current="page" (texto amarelo +
// traço embaixo, e o leitor de tela anuncia a página atual). Ver .btn-nav no core.
// Eixos do DIRECTION.md §5: aparência (solid/outline/ghost/link) × tom (neutro/marca/
// destrutivo). Os nomes históricos (primary/secondary) continuam; os novos dizem tom+aparência.
