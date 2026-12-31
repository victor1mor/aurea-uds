"use client";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import {flushSync} from "react-dom";
import React, {forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, type RefAttributes, type ReactNode, type ReactElement} from "react";
import {juntarToque, valorBase, peleDoEixo, type Responsive} from "./pure.js";
import {Combobox as BaseCombobox} from "@base-ui/react/combobox";
import {Select as BaseSelect} from "@base-ui/react/select";
import {Form as BaseForm} from "@base-ui/react/form";
import {Field as BaseField} from "@base-ui/react/field";
import {NumberField as BaseNumberField} from "@base-ui/react/number-field";
import {OTPField as BaseOTPField} from "@base-ui/react/otp-field";
import {Slider as BaseSlider} from "@base-ui/react/slider";
import {RadioGroup as BaseRadioGroup} from "@base-ui/react/radio-group";
import {Radio as BaseRadio} from "@base-ui/react/radio";
import {useDirection} from "@base-ui/react/direction-provider";
import {useSliderElastico, useFilaQueAnda, molaDoToken, abrirAltura, fecharAltura, jaMexeu, podeAnimar, tempoDaFolha, NumeroQueRola, animarMola} from "./vida-client.js";
import {MOLAS} from "./molas.js";
import {cx, useAureaStrings, useSpriteUrl, usePortalContainer, useReorder, useDeslize, controlesRotulaveis, controlesQueRecebemOErro} from "./internal.js";
import {COLOR_CHANNELS, areaBackground, channelRange, colorName, corToHex, formatChannel, getChannel, hsbToRgb, parseColor, pureHue, setChannel, spaceOf, trackBackground, type ColorChannel, type ColorSpace, type Cor} from "./color.js";
import {Popover as BasePopover} from "@base-ui/react/popover";
// Os seis controles abaixo saíram deste arquivo no item O1 e moram no `markup.tsx`, sem a
// diretiva — são marcação, e quem escuta `onChange` é o consumidor. Voltam IMPORTADOS e não só
// reexportados porque o `ehControle` do `Field` compara por IDENTIDADE de referência: dois
// objetos diferentes com o mesmo nome quebrariam o rótulo do campo em silêncio.
import {Textarea, Checkbox, Radio, Switch, Range, InputGroup, InputGroupAddon, ColorSwatch, Kbd, Badge, Stack, Cluster, Grid, Container, Card, type ColorSwatchOption, type FieldSize, type FieldVariant} from "./markup.js";
import {Icon, type IconName, type AureaIcon} from "./system.js";
import {IconButton, Toggle} from "./actions.js";
// O lote 140 (as listas com vida): a entrada e o destaque do menu (o lote 137), a altura que acompanha, o nome que chega,
// o escolhido que sobe ao campo e o visto que se desenha.
import {useDestaqueQueDesliza, useAlturaComMola, useValorQueChega, useVistoQueSeDesenha, subirAoCampo, useDestaqueAcompanhaALargura} from "./vida-client.js";
import {SeloQueTroca} from "./vida-conteudo-client.js";
import {useDestaqueDoRadio, crescerDoGatilho, useSaltoComMola, useForcaNoLimite, useImpulso, useLarguraComMola} from "./vida-client.js";
// A FAMÍLIA DE COR (0.32.0, ADR-0069) — as peças INTERNAS moram aqui, no topo, antes do primeiro export (auxiliar
// entre exports entra na fatia de outro componente — regra do check 22). As públicas (`ColorArea`, `Slider` com
// `channel`, `ColorField`, `ColorPicker`) ficam com as irmãs delas, lá embaixo.
//
// A COR DE DENTRO é HSB com alfa (`Cor`, do `color.ts`), e não hex: o hex perde o matiz no cinza e no preto —
// puxar a saturação a 0 não pode trocar a cor do fundo da área. Os três espaços (RGB, HSL, HSB) e o alfa entram por
// ela, com as faixas de cada canal iguais às da biblioteca de acessibilidade em que a referência se apoia.
//
// A ÁREA (`AreaDeCor`) é o DESENHO acessível da referência, lido no código da biblioteca dela: um grupo com DOIS
// `input type="range"` escondidos, um por eixo, anunciados como controle 2D, e o valor dito com o NOME da cor. Só um
// dos dois fica na ordem do Tab (o do eixo que mexeu por último); o outro sai da árvore até a pessoa mexer nele pelo
// teclado. As teclas são as dela: setas (Shift: o salto do canal), Page Up/Down no eixo de cima, Home/End no de
// lado, invertidas na escrita da direita para a esquerda.
const no01=(n:number)=>Math.min(1,Math.max(0,n));
// COMO A PESSOA CHEGOU AQUI: a última interação foi teclado ou ponteiro? O anel de foco da área é só do teclado, e o
// foco que chega por código (a janela do `ColorPicker` o põe na área ao abrir; o arrasto o põe no `range`) não diz
// nada por si. É o jeito da biblioteca de acessibilidade em que a referência se apoia: ouvir o documento inteiro, uma
// vez, e lembrar a última modalidade. Medido em 13/10/2026: abrindo o seletor com o mouse, o anel acendia.
let modalidade:"teclado"|"ponteiro"="teclado";
let ouvindoModalidade=false;
function ouvirModalidade(){
  if(ouvindoModalidade||typeof document==="undefined")return;
  ouvindoModalidade=true;
  document.addEventListener("keydown",(e)=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey)modalidade="teclado";},true);
  document.addEventListener("pointerdown",()=>{modalidade="ponteiro";},true);
}

/** O texto de entrada → a cor de dentro. Hex e `rgb()` não dizem o matiz do cinza: aí vale o matiz (e a saturação)
 *  da cor de antes. `hsl()`/`hsb()` dizem, e o que veio no texto vale. */
function corDoTexto(texto:string|undefined,anterior?:Cor):Cor{
  const nova=texto?parseColor(texto):null;
  if(!nova)return anterior??{h:0,s:0,b:1,a:1};
  if(anterior&&(nova.s===0||nova.b===0)&&!/^\s*hs[lb]/i.test(texto!))return {...nova,h:anterior.h,s:nova.b===0?anterior.s:nova.s};
  return nova;
}

/** A cor que o `ColorPicker` reparte com as peças de dentro, quando o conteúdo da janela é montado por quem usa
 *  ("com campos", "com trilhas" — os exemplos da referência). */
const CorDoSeletor=React.createContext<{cor:Cor;mudar:(c:Cor,fim:boolean)=>void}|null>(null);

/** Como a peça diz ao `Form` que a pessoa mudou o valor. Os eventos do navegador não bastam: o arrasto, o impulso do
 *  `Slider` e a escolha do `Select` ao soltar o mouse não passam por tecla, clique nem digitação. */
const MudouNaTela=React.createContext<(()=>void)|null>(null);

/** O estado de cor das peças: a cor de dentro por dentro, hex por fora. Controlado, se o hex que chega é o que a peça
 *  acabou de mandar, a cor de dentro vale (com o matiz); se é outro, vira cor guardando o matiz de antes no cinza.
 *  Dentro de um `ColorPicker`, a peça sem valor próprio usa a cor DELE. */
function useCor(value:string|undefined,defaultValue:string|undefined,onValueChange?:(v:string)=>void,onValueCommitted?:(v:string)=>void):[Cor,(novo:Cor,fim:boolean)=>void]{
  const doSeletor=React.useContext(CorDoSeletor);
  const [interno,setInterno]=React.useState<Cor>(()=>corDoTexto(defaultValue));
  const ultimo=React.useRef<Cor>(interno);
  let cor=interno;
  if(value!==undefined){
    const chegou=parseColor(value);
    const mesmo=chegou!==null&&corToHex(chegou)===corToHex(ultimo.current);
    cor=mesmo?ultimo.current:corDoTexto(value,ultimo.current);
  }
  ultimo.current=cor;
  const mexeu=React.useContext(MudouNaTela);
  const avisar=(novo:Cor,fim:boolean)=>{const h=corToHex(novo);mexeu?.();onValueChange?.(h);if(fim)onValueCommitted?.(h);};
  if(doSeletor&&value===undefined&&defaultValue===undefined)return [doSeletor.cor,(novo,fim)=>{doSeletor.mudar(novo,fim);avisar(novo,fim);}];
  const mudar=(novo:Cor,fim:boolean)=>{
    ultimo.current=novo;
    // SEMPRE, e não só sem controle: no cinza o hex não muda com o matiz, o app devolve o MESMO valor e nada
    // redesenharia — a trilha mexia e a área não (o teste do `ColorPicker` pegou). Este estado é o que redesenha;
    // com controle, quem decide continua sendo o `value` (acima).
    setInterno(novo);
    avisar(novo,fim);
  };
  return [cor,mudar];
}

/** O espaço de uma peça de cor: o pedido, ou o que os canais exigem (vermelho/verde/azul no RGB, luminosidade no
 *  HSL, brilho no HSB). */
function espacoDosCanais(pedido:ColorSpace|undefined,...canais:ColorChannel[]):ColorSpace{
  if(pedido)return pedido;
  for(const ch of canais){const e=spaceOf(ch);if(e!=="hsb"||ch==="brightness")return e;}
  return "hsb";
}

interface AreaDeCorProps{cor:Cor;onCor:(c:Cor,fim:boolean)=>void;space:ColorSpace;x:ColorChannel;y:ColorChannel;showDots?:boolean;
  disabled?:boolean;name?:string;id?:string;className?:string;"aria-label"?:string;"aria-labelledby"?:string;"aria-describedby"?:string}
function AreaDeCor({cor,onCor,space,x:canalX,y:canalY,showDots,disabled,name,id,className,"aria-label":ariaLabel,"aria-labelledby":ariaLabelledby,"aria-describedby":ariaDescribedby}:AreaDeCorProps){
  const s=useAureaStrings();
  const rtl=useDirection()==="rtl";
  const caixa=React.useRef<HTMLDivElement>(null);
  const inX=React.useRef<HTMLInputElement>(null),inY=React.useRef<HTMLInputElement>(null);
  const [arrastando,setArrastando]=React.useState(false);
  const [focado,setFocado]=React.useState<"x"|"y"|null>(null);
  const [pelaTecla,setPelaTecla]=React.useState(false);
  // O anel de foco é do TECLADO, como na referência: o foco que o arrasto põe no `range` não acende o anel.
  const [peloPonteiro,setPeloPonteiro]=React.useState(false);
  React.useEffect(ouvirModalidade,[]);
  const fx=channelRange(canalX),fy=channelRange(canalY);
  const canalZ=COLOR_CHANNELS[space].find((ch)=>ch!==canalX&&ch!==canalY)!;
  const vx=getChannel(cor,canalX,space),vy=getChannel(cor,canalY,space);
  const px=(vx-fx.min)/(fx.max-fx.min),py=(vy-fy.min)/(fy.max-fy.min);
  const hex=corToHex({...cor,a:1}),nome=colorName(hsbToRgb(cor),s);
  // Antes de mexer, o leitor de tela ouve os três canais e o nome; depois de mexer pelo teclado, só o canal que
  // mudou e o nome — como na referência (o resto ele já ouviu).
  const fala=(ch:ColorChannel,v:number)=>`${s.colorChannel[ch]} ${formatChannel(ch,v)}`;
  const textoDo=(eixo:"x"|"y")=>{
    const a=fala(canalX,vx),b=fala(canalY,vy),c=fala(canalZ,getChannel(cor,canalZ,space));
    const partes=pelaTecla?[eixo==="x"?a:b]:eixo==="x"?[a,b,c]:[b,a,c];
    return `${partes.join(", ")}, ${nome}`;
  };
  const rotulo=ariaLabel?`${ariaLabel}, ${s.colorPicker}`:ariaLabelledby?undefined:s.colorPicker;
  // Na grade do passo do canal: somar passos em ponto flutuante acumula erro.
  const naGrade=(v:number,f:{min:number;max:number;step:number})=>Math.round(Math.min(f.max,Math.max(f.min,v))/f.step)*f.step;
  const com=(nx:number,ny:number)=>setChannel(setChannel(cor,canalX,nx,space),canalY,ny,space);
  const pelaPosicao=(cx:number,cy:number,fim:boolean)=>{
    const r=caixa.current!.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const x=no01((cx-r.left)/r.width),y=no01((cy-r.top)/r.height);
    onCor(com(fx.min+(rtl?1-x:x)*(fx.max-fx.min),fy.min+(1-y)*(fy.max-fy.min)),fim);
  };
  const focar=(eixo:"x"|"y")=>{(eixo==="x"?inX:inY).current?.focus({preventScroll:true});setFocado(eixo);};
  const aoApertar=(e:React.PointerEvent<HTMLDivElement>)=>{
    if(disabled||e.button!==0)return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setArrastando(true);setPelaTecla(false);setPeloPonteiro(true);focar("x");
    saltoDe.current=bolinha.current?.getBoundingClientRect()??null;
    pelaPosicao(e.clientX,e.clientY,false);
  };
  // O lote 139: no CLIQUE, a bolinha vai de onde estava até o ponto com a mola firme (a técnica de "primeiro, último,
  // inverte, toca": ela já está no lugar novo, e um deslocamento que zera a leva até lá). Só o primeiro passo do aperto
  // anda assim; o arrasto que segue fica colado no dedo. Com menos movimento, ela salta.
  const bolinha=React.useRef<HTMLDivElement>(null);
  const saltoDe=React.useRef<DOMRect|null>(null);
  React.useLayoutEffect(()=>{
    const de=saltoDe.current,el=bolinha.current;saltoDe.current=null;
    if(!de||!el||!podeAnimar(el))return;
    const t=molaDoToken(el,"firm"),para=el.getBoundingClientRect();if(!t)return;
    const dx=de.left-para.left,dy=de.top-para.top;
    if(Math.abs(dx)>.5||Math.abs(dy)>.5)el.animate([{translate:`${dx}px ${dy}px`},{translate:"0 0"}],t);
  },[px,py]);
  const aoMover=(e:React.PointerEvent<HTMLDivElement>)=>{if(arrastando)pelaPosicao(e.clientX,e.clientY,false);};
  const aoSoltar=(e:React.PointerEvent<HTMLDivElement>)=>{if(!arrastando)return;setArrastando(false);pelaPosicao(e.clientX,e.clientY,true);};
  const aoTeclar=(e:React.KeyboardEvent<HTMLDivElement>)=>{
    if(disabled)return;
    const frente=rtl?-1:1,sx=e.shiftKey?fx.page:fx.step,sy=e.shiftKey?fy.page:fy.step;
    let nx=vx,ny=vy,eixo:"x"|"y";
    switch(e.key){
      case "ArrowRight":nx+=sx*frente;eixo="x";break;
      case "ArrowLeft":nx-=sx*frente;eixo="x";break;
      case "ArrowUp":ny+=sy;eixo="y";break;
      case "ArrowDown":ny-=sy;eixo="y";break;
      case "PageUp":ny+=fy.page;eixo="y";break;
      case "PageDown":ny-=fy.page;eixo="y";break;
      case "Home":nx-=fx.page*frente;eixo="x";break;
      case "End":nx+=fx.page*frente;eixo="x";break;
      default:return;
    }
    e.preventDefault();
    setPelaTecla(true);setPeloPonteiro(false);focar(eixo);
    onCor(com(naGrade(nx,fx),naGrade(ny,fy)),true);
  };
  // O motor do navegador também muda o `range` (o leitor de tela pede "aumentar"): o valor chega pelo `onChange`.
  const aoMudar=(eixo:"x"|"y")=>(e:React.ChangeEvent<HTMLInputElement>)=>{
    setPelaTecla(true);
    onCor(setChannel(cor,eixo==="x"?canalX:canalY,Number(e.target.value),space),true);
  };
  const escondido=(eixo:"x"|"y")=>focado===null?eixo==="y":focado!==eixo;
  const fundo=areaBackground(cor,space,canalX,canalY,rtl);
  return <div ref={caixa} role="group" id={id} aria-label={ariaLabel?rotulo:undefined} aria-labelledby={ariaLabelledby}
    aria-disabled={disabled||undefined} data-disabled={disabled?"":undefined} data-dragging={arrastando?"":undefined}
    className={cx("color-area",showDots&&"color-area-dots",className)}
    style={{"--color-area-fill":fundo.background,"--color-area-blend":fundo.blend??"normal","--color-area-thumb":hex} as React.CSSProperties}
    onPointerDown={aoApertar} onPointerMove={aoMover} onPointerUp={aoSoltar} onPointerCancel={aoSoltar} onKeyDown={aoTeclar}>
    <div ref={bolinha} className="color-area-thumb" data-focus-visible={focado&&!peloPonteiro?"":undefined} style={{insetInlineStart:`${px*100}%`,insetBlockStart:`${(1-py)*100}%`}}>
      {(["x","y"] as const).map((eixo)=>{
        const f=eixo==="x"?fx:fy;
        return <input key={eixo} ref={eixo==="x"?inX:inY} type="range" className="color-area-input"
          min={f.min} max={f.max} step={f.step} value={naGrade(eixo==="x"?vx:vy,f)} disabled={disabled}
          aria-label={rotulo} aria-labelledby={rotulo?undefined:ariaLabelledby} aria-describedby={ariaDescribedby}
          aria-roledescription={s.colorArea2D} aria-valuetext={textoDo(eixo)} aria-orientation={eixo==="x"?"horizontal":"vertical"}
          tabIndex={escondido(eixo)?-1:undefined} aria-hidden={escondido(eixo)&&!pelaTecla?true:undefined}
          onChange={aoMudar(eixo)} onFocus={()=>{setFocado(eixo);setPeloPonteiro(modalidade==="ponteiro");}}
          onBlur={(e)=>{if(!caixa.current?.contains(e.relatedTarget as Node|null)){setFocado(null);setPeloPonteiro(false);}}}/>;
      })}
    </div>
    {name&&<input type="hidden" name={name} value={corToHex(cor)} disabled={disabled}/>}
  </div>;
}

// A TRILHA DE COR (`TrilhaDeCor`) — o `Slider` da Aurea (o motor dele, Base UI) andando num canal da cor. O valor de
// fora é a COR, como na referência (várias trilhas repartem a mesma); por dentro o motor anda no número do canal, na
// faixa dele. A trilha pinta o canal de ponta a ponta (a cor chapada nas folgas, pelas paradas); o alfa ganha o
// xadrez embaixo. O leitor de tela ouve o canal e o nome da cor (no matiz, o nome do matiz puro; no alfa, só o
// número — como na referência).
interface TrilhaDeCorProps{cor:Cor;onCor:(c:Cor,fim:boolean)=>void;channel:ColorChannel;colorSpace?:ColorSpace;label:ReactNode;labelHidden?:boolean;
  showValue?:boolean;orientation?:SliderOrientation;disabled?:boolean;name?:string;className?:string;id?:string}
function TrilhaDeCor({cor,onCor,channel,colorSpace,label,labelHidden,showValue=true,orientation="horizontal",disabled,name,className,id}:TrilhaDeCorProps){
  const s=useAureaStrings();
  const rtl=useDirection()==="rtl";
  const space=spaceOf(channel,colorSpace);
  const {min,max,step,page}=channelRange(channel);
  const v=getChannel(cor,channel,space);
  const idDoRotulo=React.useId();
  // O lote 148: no clique, a alça vai até lá com a mola firme (a mesma do `Slider` e da área de cor).
  const raiz=React.useRef<HTMLDivElement|null>(null);
  useSaltoComMola(raiz,!disabled);
  const fundo=trackBackground(cor,channel,space,orientation==="vertical"?"to top":rtl?"to left":"to right");
  const pino=channel==="hue"?pureHue(v):channel==="alpha"?corToHex(cor):corToHex({...cor,a:1});
  const falado=(n:number)=>{
    const base=`${s.colorChannel[channel]} ${formatChannel(channel,n)}`;
    if(channel==="alpha")return base;
    return `${base}, ${colorName(hsbToRgb(channel==="hue"?{h:n,s:1,b:1}:setChannel(cor,channel,n,space)),s)}`;
  };
  return <BaseSlider.Root ref={raiz} id={id} aria-labelledby={idDoRotulo} aria-disabled={disabled||undefined} value={v}
    onValueChange={(n:number)=>onCor(setChannel(cor,channel,n,space),false)} onValueCommitted={(n:number)=>onCor(setChannel(cor,channel,n,space),true)}
    min={min} max={max} step={step} largeStep={page} orientation={orientation} disabled={disabled}
    className={cx("slider","slider-color",channel==="alpha"&&"slider-alpha",className)}
    style={{"--slider-track-fill":fundo,"--slider-thumb-color":pino} as React.CSSProperties}>
    <div id={idDoRotulo} className={labelHidden?"sr-only":"slider-label"}>{label}</div>
    {/* O valor é escrito AQUI, e não pelo `Intl` do motor: ele formata na língua do ambiente, e o servidor (Node em
        pt-BR: "210 °") e o navegador (en: "210°") escreveriam diferente — a hidratação cairia. */}
    {showValue&&<BaseSlider.Value className="slider-output">{(_:readonly string[],valores:readonly number[])=>formatChannel(channel,valores[0]??v)}</BaseSlider.Value>}
    <BaseSlider.Control className="slider-control">
      <BaseSlider.Track className="slider-track">
        <BaseSlider.Thumb className="slider-thumb" aria-labelledby={idDoRotulo} getAriaValueText={(_f:string,n:number)=>falado(n)}/>
      </BaseSlider.Track>
    </BaseSlider.Control>
    {name&&<input type="hidden" name={name} value={corToHex(cor)} disabled={disabled}/>}
  </BaseSlider.Root>;
}

// ── OS CAMPOS DE TEXTO COM VIDA (o lote 135 — o 1.0-G, a onda 3, o grupo Campos) ───────────────────────────────────
// As peças internas que o `Field`, o `NumberField`, o `OTPField` e o `PasswordField` usam. Tudo pela regra de movimento
// (ADR-0096): tempo e curva só dos tokens; com menos movimento, nada se move; sai mais rápido do que entra; e em REPOUSO
// o HTML é o de antes — a linha, o número e a casa só se partem em pedaços DURANTE a troca.

/** A linha de ajuda ou de erro do `Field`. ABRE a altura com a mola suave quando aparece (depois de a pessoa mexer na
 *  página — o erro que já veio no carregamento não "aparece"), FECHA com a firme quando some (o texto de antes fica
 *  desenhado durante o fechar, escondido do leitor de tela, que já não o ouve), e, quando a frase MUDA, só as palavras
 *  novas sobem do borrão. Em repouso: `<span class id>texto</span>`, como sempre. */
const TEM_NUMERO=/\d/;
function LinhaDoCampo({className,id,children}:{className:string;id?:string;children:ReactNode}){
  const ref=React.useRef<HTMLSpanElement|null>(null);
  const tem=children!=null&&children!==false&&children!=="";
  const ultimo=React.useRef<ReactNode>(children);
  const montada=React.useRef(false);
  const [tinha,setTinha]=React.useState(tem);
  const [saindo,setSaindo]=React.useState<ReactNode>(null);
  const [troca,setTroca]=React.useState<{de:string;para:string}|null>(null);
  // O lote 147: a palavra COM NÚMERO que muda ("8 caracteres" → "12 caracteres") rola algarismo por algarismo, em vez de
  // subir. Ela nasce com o número de antes e, no quadro seguinte (`rolar`), recebe o novo — é a troca que o rolo anima.
  const [rolar,setRolar]=React.useState(false);
  const aoRolar=React.useRef<()=>void>(()=>{});
  // a troca de estado é lida NA RENDERIZAÇÃO (o estado derivado do React): o texto de antes precisa estar na tela no
  // mesmo quadro em que o `error` sai das props
  if(tem!==tinha){setTinha(tem);if(!tem&&typeof window!=="undefined")setSaindo(ultimo.current);else if(tem)setSaindo(null)}
  const de=ultimo.current;
  if(tem)ultimo.current=children;
  React.useLayoutEffect(()=>{if(saindo!=null&&!tem)fecharAltura(ref.current,()=>setSaindo(null))},[saindo,tem]);
  React.useLayoutEffect(()=>{
    if(!montada.current){montada.current=true;return}
    if(tem&&jaMexeu())return abrirAltura(ref.current);
  },[tem]);
  // a frase que muda: só as palavras novas (comparadas na mesma posição) sobem
  React.useLayoutEffect(()=>{
    if(!tem||typeof children!=="string"||typeof de!=="string"||de===children||!de)return;
    if(podeAnimar(ref.current)&&jaMexeu()){setRolar(false);setTroca({de,para:children})}
  },[children]);
  React.useLayoutEffect(()=>{
    const el=ref.current;if(!troca||!el)return;
    const tempo=tempoDaFolha(el,"slow","emphasized");
    if(!tempo){setTroca(null);return}
    const velhas=troca.de.split(" ");
    let ordem=0;const animacoes:Animation[]=[];
    el.querySelectorAll<HTMLElement>("[data-palavra]").forEach((p,i)=>{
      if(velhas[i]===p.textContent||p.hasAttribute("data-rola"))return;
      animacoes.push(p.animate([{opacity:0,transform:"translateY(.4em)",filter:"blur(5px)"},{opacity:1,transform:"none",filter:"blur(0)"}],
        {...tempo,delay:Math.min(ordem++,8)*30,fill:"backwards"}));
    });
    const rolos=el.querySelectorAll("[data-rola]").length;
    if(!animacoes.length&&!rolos){setTroca(null);return}
    // a troca acaba quando as palavras pararam de subir E os números pararam de rolar
    let vivo=true,faltam=rolos+(animacoes.length?1:0);
    const um=()=>{if(vivo&&--faltam<=0){setTroca(null);setRolar(false)}};
    aoRolar.current=um;
    if(animacoes.length)Promise.all(animacoes.map(a=>a.finished)).then(um,()=>{});
    const quadro=rolos?requestAnimationFrame(()=>{if(vivo)setRolar(true)}):0;
    return ()=>{vivo=false;cancelAnimationFrame(quadro);animacoes.forEach(a=>a.cancel())};
  },[troca]);
  if(!tem&&saindo==null)return null;
  if(!tem)return <span ref={ref} className={className} aria-hidden="true">{saindo}</span>;
  if(troca&&troca.para===children){
    const velhas=troca.de.split(" ");
    return <span ref={ref} className={className} id={id}>
    {troca.para.split(" ").map((p,i)=>{
      const v=velhas[i];
      const rola=v!==undefined&&v!==p&&TEM_NUMERO.test(p)&&TEM_NUMERO.test(v);
      return <React.Fragment key={i}>{i>0?" ":null}{rola
        ?<span data-palavra="" data-rola=""><NumeroQueRola aoTerminar={()=>aoRolar.current()}>{rolar?p:v}</NumeroQueRola></span>
        :<span data-palavra="" className="text-swap-letter">{p}</span>}</React.Fragment>;
    })}
  </span>;
  }
  return <span ref={ref} className={className} id={id}>{children}</span>;
}

/** Os algarismos do `NumberField` ROLAM quando o número muda pelos botões, pelas setas, pela roda ou pelo arrasto — nunca
 *  enquanto se digita. Uma camada por cima do campo desenha o rolo (o `NumeroQueRola`), com a mesma letra dele, e o texto
 *  do campo fica transparente só durante o rolo; no fim a camada sai. O leitor de tela ouve o campo, que nunca muda. */
const MOTIVOS_QUE_ROLAM=new Set(["increment-press","decrement-press","keyboard","wheel","scrub"]);
function useNumeroQueRolaNoCampo(grupo:React.RefObject<HTMLDivElement|null>){
  const [rolo,setRolo]=React.useState<{texto:string;caixa:React.CSSProperties}|null>(null);
  const pedido=React.useRef<{de:string}|null>(null);
  const [vez,setVez]=React.useState(0);
  const entrada=()=>grupo.current?.querySelector<HTMLInputElement>(".number-field-input")??null;
  const aoMudar=(motivo:string|undefined)=>{
    const campo=entrada();
    if(!motivo||!MOTIVOS_QUE_ROLAM.has(motivo)||!campo||!podeAnimar(grupo.current)){if(rolo)setRolo(null);return}
    pedido.current={de:pedido.current?.de??campo.value};setVez(v=>v+1);
  };
  React.useLayoutEffect(()=>{
    const campo=entrada(),p=pedido.current;pedido.current=null;
    if(!campo||!p)return;
    const para=campo.value;
    if(rolo){if(para!==rolo.texto)setRolo({...rolo,texto:para});return}
    if(p.de===para||!p.de||!para)return;
    const cs=getComputedStyle(campo);
    // a posição se mede PELA TELA, e não por `offsetLeft`/`offsetTop`: na hora da medida o grupo ainda não é a referência
    // da camada (o `position:relative` só chega com o `data-rolling`), e o `offsetTop` vinha do pai de cima — a camada
    // nascia fora da vista e o número sumia durante o rolo (o Victor achou na bancada, 02/12/2026)
    const g=grupo.current!,rg=g.getBoundingClientRect(),rc=campo.getBoundingClientRect();
    const caixa:React.CSSProperties={left:rc.left-rg.left-g.clientLeft,top:rc.top-rg.top-g.clientTop,inlineSize:rc.width,blockSize:rc.height,
      font:cs.font,letterSpacing:cs.letterSpacing,color:cs.color};
    setRolo({texto:p.de,caixa});
    // o rolo nasce com o texto de antes e, no quadro seguinte, recebe o novo: é a troca que ele anima
    requestAnimationFrame(()=>setRolo(r=>r&&{...r,texto:para}));
  },[vez]);
  const camada=rolo?<span className="number-field-roll" aria-hidden="true" style={rolo.caixa}>
    <NumeroQueRola aoTerminar={()=>setRolo(null)}>{rolo.texto}</NumeroQueRola></span>:null;
  return {aoMudar,rolando:!!rolo,camada,parar:()=>{if(rolo)setRolo(null)}};
}

/** O NÚMERO FORÇA NO LIMITE (o lote 147): o toque que pediria passar do limite (no botão do limite, na seta do teclado ou no
 *  segurar que chega lá) empurra o número um `--space-1` para o lado do toque — o + para cima, o − para baixo — e ele volta
 *  com a mola firme. Toques seguidos (até 0,7 s um do outro) empurram um pouco mais, até o dobro. O número que rola, se
 *  estiver rolando, vai junto. Com menos movimento, nada se move. Devolve `forcar(lado)`. */
const PICO_DA_FIRME=(()=>{const {stiffness:k,damping:c,mass:m}=MOLAS.firm;const w0=Math.sqrt(k/m),z=c/(2*Math.sqrt(k*m)),wd=w0*Math.sqrt(Math.max(1e-6,1-z*z));
  const tp=Math.atan(wd/(z*w0))/wd;return Math.exp(-z*w0*tp)*Math.sin(wd*tp)/wd})();
function useNumeroQueForca(grupo:React.RefObject<HTMLDivElement|null>){
  const empurroes=React.useRef({lado:0,quando:0,n:0});
  const parar=React.useRef<()=>void>(()=>{});
  React.useEffect(()=>()=>parar.current(),[]);
  return (lado:1|-1)=>{
    const g=grupo.current;
    if(!g||!podeAnimar(g))return;
    const agora=performance.now(),e=empurroes.current;
    e.n=e.lado===lado&&agora-e.quando<700?e.n+1:1;e.lado=lado;e.quando=agora;
    const alvo=Math.min(2,1+(e.n-1)*.25);
    parar.current();
    const pecas=()=>g.querySelectorAll<HTMLElement>(".number-field-input,.number-field-roll");
    parar.current=animarMola(0,0,"firm",x=>pecas().forEach(p=>{p.style.translate=`0 calc(var(--space-1) * ${x.toFixed(3)})`}),
      {v:-lado*alvo/PICO_DA_FIRME,eps:.002,aoFim:()=>pecas().forEach(p=>{p.style.translate=""})});
  };
}

/** SEGURAR ACELERA (o lote 147): o motor repete o botão num ritmo fixo (400 ms, depois de 60 em 60). Aqui o segurar é nosso:
 *  um passo ao apertar, 400 ms de espera e então passos cada vez mais juntos (150 ms, × 0,86 a cada um, até 40). Cada passo
 *  é o CLIQUE do próprio botão (o caminho do motor, o mesmo motivo e o mesmo arredondamento). No toque do celular, como no
 *  motor: espera 50 ms para saber se o dedo está rolando a página (andou mais de 8, não conta), e o toque rápido dá um
 *  passo só. O botão do limite (o motor o deixa alcançável, `aria-disabled`) não anda: o número força (`forcar`). */
const SEGURAR={espera:400,primeiro:150,fator:.86,maisRapido:40,toque:50,rolagem:8};
function useSegurarQueAcelera(forcar:(lado:1|-1)=>void){
  const parar=React.useRef<()=>void>(()=>{});
  React.useEffect(()=>()=>parar.current(),[]);
  return (lado:1|-1)=>(ev:React.PointerEvent<HTMLButtonElement>)=>{
    const b=ev.currentTarget,raiz=b.closest(".number-field");
    if(ev.button||!raiz||raiz.hasAttribute("data-disabled")||raiz.hasAttribute("data-readonly")||b.hasAttribute("data-disabled"))return;
    // o segurar do motor sai; o clique dele (a cada passo) fica
    (ev as unknown as {preventBaseUIHandler?:()=>void}).preventBaseUIHandler?.();
    parar.current();
    const toque=ev.pointerType==="touch"||ev.pointerType==="pen";
    const x0=ev.clientX,y0=ev.clientY,win=b.ownerDocument.defaultView??window;
    let vivo=true,andou=false,deu=false,n=0,relogio=0;
    const passo=()=>{
      if(!vivo)return false;
      if(b.hasAttribute("data-disabled")){forcar(lado);parar.current();return false}
      b.click();deu=true;return true;
    };
    const proximo=(espera:number)=>{relogio=win.setTimeout(()=>{if(passo())proximo(Math.max(SEGURAR.maisRapido,SEGURAR.primeiro*SEGURAR.fator**n++))},espera)};
    const soltou=()=>{if(toque&&!deu&&!andou&&vivo)b.click();parar.current()};
    const moveu=(m:PointerEvent)=>{if(toque&&Math.hypot(m.clientX-x0,m.clientY-y0)>SEGURAR.rolagem){andou=true;parar.current()}};
    const semMenu=(m:Event)=>m.preventDefault();
    win.addEventListener("pointerup",soltou);win.addEventListener("pointercancel",soltou);
    win.addEventListener("contextmenu",semMenu);b.addEventListener("pointermove",moveu);
    parar.current=()=>{vivo=false;win.clearTimeout(relogio);win.removeEventListener("pointerup",soltou);win.removeEventListener("pointercancel",soltou);
      win.removeEventListener("contextmenu",semMenu);b.removeEventListener("pointermove",moveu)};
    if(toque){relogio=win.setTimeout(()=>{if(!andou&&passo())proximo(SEGURAR.espera)},SEGURAR.toque);return}
    // o mouse não tira o foco do campo, como no motor
    ev.preventDefault();
    raiz.querySelector<HTMLInputElement>(".number-field-input")?.focus({preventScroll:true});
    if(passo())proximo(SEGURAR.espera);
  };
}

/** O ANEL QUE DESLIZA (o `OTPField`, o lote 147): quando o foco anda de uma casa para outra do mesmo código (digitando, com as
 *  setas ou com o clique), um anel com o foco da casa nova sai da casa velha e DESLIZA até a nova, com a mola firme; a casa
 *  nova esconde o próprio anel só durante o deslize. Parado, o foco é o de sempre, desenhado pela casa. */
function useAnelQueDesliza(raiz:React.RefObject<HTMLDivElement|null>){
  React.useEffect(()=>{
    const el=raiz.current;if(!el)return;
    let acabar:()=>void=()=>{};
    const aoFocar=(e:FocusEvent)=>{
      const nova=e.target as HTMLElement,velha=e.relatedTarget as HTMLElement|null;
      acabar();
      if(!nova.matches?.(".otp-slot")||!velha?.matches?.(".otp-slot")||!el.contains(velha)||!nova.matches(":focus-visible"))return;
      const mola=podeAnimar(el)?molaDoToken(el,"firm"):null;if(!mola)return;
      const cs=getComputedStyle(nova),re=el.getBoundingClientRect(),rv=velha.getBoundingClientRect(),rn=nova.getBoundingClientRect();
      const anel=document.createElement("span");anel.className="otp-ring selection-indicator";anel.setAttribute("aria-hidden","true");
      Object.assign(anel.style,{left:`${rv.left-re.left-el.clientLeft}px`,top:`${rv.top-re.top-el.clientTop}px`,inlineSize:`${rv.width}px`,blockSize:`${rv.height}px`,
        borderRadius:cs.borderRadius,outline:`${cs.outlineWidth} solid ${cs.outlineColor}`,outlineOffset:cs.outlineOffset});
      el.append(anel);nova.setAttribute("data-sliding","");
      const a=anel.animate([{transform:"none"},{transform:`translate(${rn.left-rv.left}px,${rn.top-rv.top}px)`}],mola);
      acabar=()=>{a.cancel();anel.remove();nova.removeAttribute("data-sliding");acabar=()=>{}};
      a.finished.then(()=>acabar(),()=>{});
    };
    const aoSair=(e:FocusEvent)=>{if(!el.contains(e.relatedTarget as Node|null))acabar()};
    el.addEventListener("focusin",aoFocar);el.addEventListener("focusout",aoSair);
    return ()=>{el.removeEventListener("focusin",aoFocar);el.removeEventListener("focusout",aoSair);acabar()};
  },[]);
}

/** A casa do `OTPField` que recebe uma letra: a letra SOBE do borrão (uma camada por cima da casa, com a mesma letra; o
 *  texto da casa fica transparente só durante a subida). Colar enche várias casas: elas sobem em onda, da esquerda para a
 *  direita. E quando o erro APARECE, a fila balança uma vez. Com `mask`, a casa mostra a bolinha do navegador, e a
 *  camada não saberia desenhá-la igual: nada sobe, só o balanço. */
function useCasasComVida(raiz:React.RefObject<HTMLDivElement|null>,valor:string,mask:boolean|undefined,invalido:boolean){
  const antes=React.useRef(valor);
  React.useLayoutEffect(()=>{
    const de=antes.current;antes.current=valor;
    const el=raiz.current;
    if(mask||de===valor||!el||!podeAnimar(el)||!jaMexeu())return;
    const tempo=tempoDaFolha(el,"slow","emphasized");if(!tempo)return;
    const casas=[...el.querySelectorAll<HTMLInputElement>(".otp-slot")];
    let ordem=0;
    casas.forEach((casa,i)=>{
      const letra=valor[i];
      if(!letra||letra===de[i])return;
      const f=document.createElement("span");f.className="otp-slot-rise";f.setAttribute("aria-hidden","true");f.textContent=letra;
      const cs=getComputedStyle(casa);
      // pela tela, como o rolo do `NumberField`: a fila só vira a referência depois que a camada entra
      const rr=el.getBoundingClientRect(),rc=casa.getBoundingClientRect();
      Object.assign(f.style,{left:`${rc.left-rr.left-el.clientLeft}px`,top:`${rc.top-rr.top-el.clientTop}px`,inlineSize:`${rc.width}px`,blockSize:`${rc.height}px`,font:cs.font,color:cs.color});
      casa.setAttribute("data-rising","");el.append(f);
      const a=f.animate([{opacity:0,transform:"translateY(.4em)",filter:"blur(5px)"},{opacity:1,transform:"none",filter:"blur(0)"}],
        {...tempo,delay:Math.min(ordem++,8)*40,fill:"backwards"});
      const fim=()=>{f.remove();casa.removeAttribute("data-rising")};
      a.finished.then(fim,fim);
    });
  },[valor]);
  const eraInvalido=React.useRef(invalido);
  React.useLayoutEffect(()=>{
    const era=eraInvalido.current;eraInvalido.current=invalido;
    const el=raiz.current;
    if(!invalido||era||!el||!podeAnimar(el)||!jaMexeu())return;
    // um balanço só, de 6 que diminui, no tempo de quem abre; o fim é o lugar de sempre
    const tempo=tempoDaFolha(el,"slow","standard");if(!tempo)return;
    const a=el.animate([{transform:"none"},{transform:"translateX(-6px)"},{transform:"translateX(5px)"},{transform:"translateX(-3px)"},{transform:"translateX(2px)"},{transform:"none"}],tempo);
    return ()=>a.cancel();
  },[invalido]);
}

/** O olho do `PasswordField` (o lote 135): o MESMO olho nos dois estados, e um RISCO que se desenha por cima dele quando a
 *  senha fica à vista — o olho por baixo se recorta junto com o risco (a mesma máscara anda com ele). Ao esconder, o risco
 *  se apaga mais rápido. O desenho é um `AureaIcon` (o `Icon` aceita o desenho do app), com o olho do sprite por dentro; é
 *  UM componente só (trocar de componente montaria outro desenho, e nada andaria): quem diz se o risco aparece é o
 *  `data-password-visible` da ponta do campo, no CSS. */
/** O glifo do sprite que o olho desenha (a ficha lista ele em `dependencies.icons`). */
const OLHO:IconName="eye";
const OLHO_COM_RISCO:AureaIcon=function OlhoComRisco(props:React.SVGAttributes<SVGSVGElement>){
    const base=useSpriteUrl();const id=React.useId();
    return <svg viewBox="0 0 24 24" {...props}>
      <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff"/>
        <line className="password-eye-slash" x1="4.5" y1="3.75" x2="19.5" y2="20.25" pathLength={1} stroke="#000" strokeWidth="4.5" strokeLinecap="round"/>
      </mask>
      <use href={`${base}#i-${OLHO}`} width="24" height="24" mask={`url(#${id}-m)`}/>
      <line className="password-eye-slash" x1="4.5" y1="3.75" x2="19.5" y2="20.25" pathLength={1} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>;
};

// FileInput mora em arquivo próprio (132 linhas — upload real, aborto, progresso) e é público
// por aqui: a categoria dele é Inputs.
export {FileInput, matchesAccept, type FileRejection, type UploadContext, type UploadFn} from "./file-input.js";

// `id`, quando vem, é o id do CONTROLE — não deste contêiner. É o que um consumidor quer dizer
// ao passá-lo, e é o que faz `htmlFor` apontar para o lugar certo. O `htmlFor` que este tipo
// declarava saiu: o contêiner deixou de ser `<label>`, então não havia mais o que ele nomeasse.
// `orientation` (G-AXIS-01): a linha do formulário de configurações — rótulo à esquerda, controle
// à direita — só saía da Aurea com CSS avulso. A pele (`.field-horizontal`) veio no core pelo
// merge; a prop faltava. É visual puro: não muda ordem, semântica nem teclado, então resolve por
// classe, como manda a ADR-0047.
export type FieldOrientation="vertical"|"horizontal";
// `labelWidth` (C-10, 24/09/2026): no `horizontal` a coluna do rótulo é o token
// `--field-label-width` (12rem, 192px), e não havia prop para ele. "Ordenar" (60px) deixava 130px
// vazios, e num telefone a 375px o campo ficava com 85px — 13 de respiro e 70 dos botões, ZERO para
// o texto: o valor escolhido sumia. Medido num app real com a 0.8.8. `"auto"` faz a coluna do
// tamanho do rótulo; uma medida CSS ("8rem") fixa outra. Sem a prop, os 192px de sempre. A prop só
// escreve o token que o core já lê — nenhuma regra nova de CSS.
export type FieldLabelWidth="auto"|(string&{});
export interface FieldProps extends HTMLAttributes<HTMLDivElement>,RefAttributes<HTMLDivElement>{label:string;hint?:ReactNode;error?:ReactNode;
  /** B-12 (24/09/2026): texto de ajuda que precisa de uma FRASE — mora embaixo do controle, onde
   *  cabe, e não divide a linha do rótulo. O `hint` continua o que é: nota curta ao lado do rótulo
   *  ("opcional", "em MB"). É o lugar da descrição da referência e da `description` que o
   *  `Checkbox` desta casa já tem. Entra no `aria-describedby` na ordem da tela: hint, descrição,
   *  erro. */
  description?:ReactNode;name?:string;orientation?:Responsive<FieldOrientation>;labelWidth?:FieldLabelWidth;
  /** 0.32.0, como o `isRequired` da referência: o asterisco vermelho depois do rótulo (escondido do
   *  leitor de tela) e o `required` no controle — é ele que anuncia "obrigatório". */
  required?:boolean;
  /** O lote 135 (a paridade com o nativo): o campo de dentro indisponível. Chega ao controle (e ao `InputGroup`, que o passa
   *  ao campo e aos botões dele); o `disabled` que o controle já tem vence. */
  disabled?:boolean;
  /** O lote 135 (a paridade com o nativo): o degrau do campo de dentro (`sm`, `md`, `lg`). O `size` do controle vence. */
  size?:Responsive<FieldSize>}
// hint e error são DESCRIÇÃO (aria-describedby), nunca parte do NOME. Nome é o que o campo É;
// hint e erro são sobre o VALOR.
//
// ISTO JÁ ESTAVA ESCRITO AQUI E ERA MENTIRA — reaberto como AUD-0001 em 12/08/2026, e o achado
// A12 volta com ele. O comentário anterior dizia "medido em 30/07/2026, corrigido", e a marcação
// logo abaixo mantinha `hint` e `error` DENTRO do `<label>` externo. Nome acessível medido:
// "E-mail Usamos para entrar Endereço inválido" — os três grudados —, e a descrição repetindo o
// que já estava no nome. Quinta vez neste repositório que comentário passou por código; a
// diferença é que aqui ele passou por CORREÇÃO. O teste que devia pegar aceitava `/E-mail/`, que
// casa com a frase inteira: regex frouxa é gate que dorme.
//
// O contêiner é `<div>` e não `<label>`, e isso resolve três coisas de uma vez: hint e erro saem
// da árvore de nome; `Checkbox`/`Radio`/`Switch`, que trazem `<label>` próprio, param de produzir
// `<label>` dentro de `<label>` (HTML inválido); e a ligação passa a ser explícita.
//
// DUAS FORMAS, e a regra que escolhe entre elas é UMA: o Field só é dono do NOME quando há um
// filho único que não se nomeia sozinho.
//   • dono do nome  → `<label htmlFor>`, e o filho recebe `id`/`aria-describedby`/`aria-invalid`;
//   • não dono      → `role="group"` + `aria-labelledby`, sem `htmlFor`.
// Os dois casos de "não dono" foram medidos, não imaginados:
//   1. VÁRIOS FILHOS — o catálogo já faz isso (um grupo de rádios sob um rótulo). Aqui `htmlFor`
//      apontaria para um id que não existe, o que é pior que não ligar.
//   2. FILHO COM RÓTULO PRÓPRIO — `Switch`, `Checkbox`, `Radio` trazem `<label>` deles. Somar um
//      `<label for>` daria DOIS rótulos ao mesmo controle, e o nome acessível vira a concatenação
//      dos dois ("Notificações Ativo"). A detecção é a prop `label` do filho: é prop NOSSA, não
//      é farejar tipo — todo controle que se nomeia declara ela.
// O `role="group"` não é invenção: é o que a ficha do Field sempre declarou.
//
// LIMITE DECLARADO, e é o que faz o clone falhar em silêncio: componente que destrincha uma
// lista fixa de props DESCARTA o que for injetado. `Input`, `Select`, `Textarea`, `Range` e
// `Switch` espalham `...props` e recebem tudo. `Combobox` e `MultiCombobox` não espalhavam, e
// por isso ganharam `aria-describedby`/`aria-invalid` explícitos abaixo. O `NumberField`, o `OTPField`, o `InputGroup`
// e o `FileInput` não recebem `<label for>`: o `Field` liga rótulo e frase ao campo de dentro (`ligavel`, na função).
// `SegmentedControl`, `Toggle`, `ListBox`, `TagGroup` e `ColorArea` não são controles de `Field` — a ficha diz quais são.
// As tags que o HTML permite associar a um `<label>`. Fora desta lista (e fora dos nossos
// componentes), o filho é layout e o Field vira grupo — ver o comentário dentro da função.
const TAGS_ROTULAVEIS=new Set(["input","select","textarea","button","meter","output","progress"]);
function filhoUnico(children:ReactNode):ReactElement<Record<string,unknown>>|null{
  const filhos=React.Children.toArray(children);
  if(filhos.length!==1||!React.isValidElement(filhos[0]))return null;
  const filho=filhos[0] as ReactElement<Record<string,unknown>>;
  return filho.type===React.Fragment?filhoUnico(filho.props.children as ReactNode):filho;
}
function elementoRotulavel(tipo:ReactElement["type"]):boolean{
  if(typeof tipo==="string")return TAGS_ROTULAVEIS.has(tipo);
  // Componente React arbitrário pode consumir as props no wrapper e nunca entregá-las ao nó
  // focal. Só os controles Aurea cujo encaminhamento é parte do contrato entram aqui.
  // `PasswordField` entrou em 29/08/2026, e entrou medido: `<Field label="Senha"><PasswordField/></Field>`
  // reprovava no axe com "Form elements must have labels". Fora desta lista o Field vira GRUPO e
  // não pendura `htmlFor`, então o <input> de dentro ficava sem nome. Ele qualifica pela mesma
  // regra que os outros: recebe `id` e espalha `...props` no `Input`, que é o nó focal.
  return ([Input,Select,Textarea,SearchField,PasswordField,Checkbox,Radio,Switch,Range,Combobox,MultiCombobox,ColorField] as unknown[]).includes(tipo)
    // os que moram fora do pacote principal e se registraram (o `DatePicker`, 0.32.0)
    ||(typeof tipo==="function"&&controlesRotulaveis.has(tipo));
}
// ── ONDE ESTÁ O CONTROLE (item 8b, 29/12/2026) ─────────────────────────────────────────────────────────────────────
// O `Field` com um só controle liga o nó que recebe o foco, onde quer que ele esteja dentro dele. Ver o controle é que muda:
// direto; numa página de SERVIDOR, onde a peça de cliente chega com o tipo preguiçoso e a de marcação pura já chega
// desenhada; dentro de uma caixa de leiaute; e embrulhado por um componente do app, que só o DOM mostra. Daí para a frente
// é o mesmo caminho. Até aqui o `Field` só via o filho direto pela identidade do tipo, e numa página de servidor saía um
// campo sem nome, sem dica e sem erro (medido em 27/12/2026 num Next de verdade).
const PREGUICOSO=Symbol.for("react.lazy");
type Elemento=ReactElement<Record<string,unknown>>;
type Preguicoso={$$typeof?:symbol;_init:(p:unknown)=>unknown;_payload:unknown};
// O protocolo com que o React desenha um `lazy` (o motor da Aurea o usa também, para o `render`); ainda carregando, isto
// suspende, como desenhar a peça suspenderia.
function abrir(no:unknown):unknown{let n=no as Preguicoso|null|undefined;
  while(n&&typeof n==="object"&&n.$$typeof===PREGUICOSO)n=n._init(n._payload) as Preguicoso;
  return n}
/** O elemento com o tipo de verdade, para as comparações por identidade do `Field` e do envio. */
function abrirTipo(el:Elemento):Elemento{
  const tipo=abrir(el.type) as Elemento["type"];
  return tipo===el.type?el:React.createElement(tipo as React.ElementType,{...el.props,key:el.key??undefined}) as Elemento;
}
/** O único elemento de uma lista de filhos (sem contar o vazio), como ele está escrito e já aberto; `fechado`, sem abrir. */
function unicoNoLugar(filhos:unknown,fechado:boolean):{escrito:unknown;elemento:Elemento}|null{
  const achados:{escrito:unknown;no:unknown}[]=[];
  const ver=(f:unknown)=>{if(Array.isArray(f))return f.forEach(ver);
    if(f===null||f===undefined||typeof f==="boolean"||f==="")return;achados.push({escrito:f,no:fechado?f:abrir(f)})};
  ver(filhos);
  const [a,...resto]=achados;
  return a&&!resto.length&&React.isValidElement(a.no)?{escrito:a.escrito,elemento:fechado?a.no as Elemento:abrirTipo(a.no as Elemento)}:null;
}
const trocarNoLugar=(filhos:unknown,de:unknown,para:unknown):unknown=>
  filhos===de?para:Array.isArray(filhos)?filhos.map(f=>trocarNoLugar(f,de,para)):filhos;
const temClasse=(el:Elemento,classe:string)=>String(el.props.className??"").split(" ").includes(classe);
/** Os componentes que são campo (o resto é caixa, peça que não é campo ou componente do app). */
function ehCampoDaCasa(tipo:unknown):boolean{
  if(typeof tipo!=="function"&&typeof tipo!=="object")return false;
  return elementoRotulavel(tipo as Elemento["type"])||controlesQueRecebemOErro.has(tipo as object)
    ||([NumberField,OTPField,InputGroup,Slider,ColorPicker,RadioGroup,CheckboxGroup] as unknown[]).includes(tipo);
}
/** Um componente que o `Field` não conhece: pode ser o embrulho do app em volta de um controle. */
const ehDoApp=(tipo:unknown)=>(typeof tipo==="function"||typeof tipo==="object")&&!ehCampoDaCasa(tipo)
  &&!([ColorArea,SegmentedControl,ListBox,TagGroup,Toggle] as unknown[]).includes(tipo);
/** Caixa de arranjo: o `Field` olha dentro. Uma caixa com nome ou papel próprios é um grupo dela, e um cartão que se clica
 *  é uma peça. */
function ehCaixa(el:Elemento):boolean{
  const tipo=el.type as unknown,p=el.props;
  if(typeof tipo==="symbol")return true; // `Fragment`, `Suspense`, `StrictMode`
  const marca=(tipo as Preguicoso|null)?.$$typeof?.description; // o provedor de contexto
  if(marca==="react.context"||marca==="react.provider")return true;
  if(p.role!==undefined||p["aria-label"]!==undefined||p["aria-labelledby"]!==undefined)return false;
  if(p.href!==undefined||p.onClick!==undefined||p.onPress!==undefined)return false;
  return (["div","span","p","section",Stack,Cluster,Grid,(Grid as {Item?:unknown}).Item,Container,Card] as unknown[]).includes(tipo);
}
type Achado={alvo:Elemento;refazer:(novo:ReactNode)=>ReactNode;
  /** A caixa, o rádio e a chave já desenhados: o rótulo deles os nomeia. */
  comRotulo?:boolean;naCaixa?:boolean;
  /** Atrás de um limite do app: só se liga depois de desenhado. */
  depois?:boolean};
const comoVeio=(n:ReactNode)=>n;
// As caixas sem marcação que não seguram o que carrega. As outras (`Suspense`, `Activity`) são LIMITES do app.
const TRANSPARENTES:unknown[]=[React.Fragment,React.StrictMode,React.Profiler];
function acharDentro(el:Elemento,atras=false):Achado|null{
  // Através de um limite o `Field` não abre nada: quem carrega e falha é a peça, ali dentro (se o `Field` a abrisse, quem
  // suspendia era ele, e o `fallback` de fora tomava a tela), e o servidor e o navegador desenham o mesmo. O controle se
  // liga depois, pelo DOM, como o embrulho do app.
  const depois=atras||(typeof el.type==="symbol"&&!TRANSPARENTES.includes(el.type));
  // Marcação pura numa página de servidor: chega o `<label>` pronto da caixa, do rádio ou da chave.
  if(el.type==="label"&&["checkbox","switch","radio"].some(c=>temClasse(el,c))){
    const filhos=React.Children.toArray(el.props.children as ReactNode);
    const campo=filhos.find(f=>React.isValidElement(f)&&f.type==="input") as Elemento|undefined;
    return campo?{alvo:campo,comRotulo:true,depois,refazer:novo=>React.cloneElement(el,undefined,...filhos.map(f=>f===campo?novo:f))}:null;
  }
  // E o `InputGroup`, que também é marcação pura: o grupo pronto volta a ser a peça, para receber o que a da página de
  // cliente recebe.
  if(el.type==="div"&&temClasse(el,"input-group")){
    const {className,...props}=el.props;
    const resto=String(className).split(" ").filter(c=>c!=="input-group").join(" ")||undefined;
    return {alvo:React.createElement(InputGroup,{...props,className:resto,key:el.key??undefined}) as unknown as Elemento,depois,refazer:comoVeio};
  }
  if(!ehCaixa(el))return (typeof el.type==="string"?["input","textarea","select"].includes(el.type)&&el.props.type!=="hidden"
    :ehCampoDaCasa(el.type)||ehDoApp(el.type))?{alvo:el,depois,refazer:comoVeio}:null;
  const filho=unicoNoLugar(el.props.children,depois);
  const dentro=filho&&acharDentro(filho.elemento,depois);
  if(!filho||!dentro)return null;
  return {...dentro,naCaixa:dentro.naCaixa||typeof el.type!=="symbol",refazer:novo=>{
    const filhos=trocarNoLugar(el.props.children,filho.escrito,dentro.refazer(novo));
    return React.cloneElement(el,undefined,...(Array.isArray(filhos)?filhos:[filhos]) as ReactNode[]);
  }};
}
function acharControle(children:ReactNode):Achado|null{
  const filho=filhoUnico(children);
  if(!filho)return null;
  const el=abrirTipo(filho);
  return acharDentro(el)??{alvo:el,refazer:comoVeio};
}

// O EMBRULHO DO APP: o tipo não diz o que há dentro, e o DOM diz. Só um controle da Aurea (ou campo nativo) conta; dois ou
// mais, e o `Field` continua grupo com nome, sem `id` repetido.
const UNIDADES='.radio-group,.checkbox-group,.slider,.color-picker-trigger,.input-group,.number-field,.otp-field,.file-input,.date-field,'
  +'.combobox-group,.combobox-chips,.select-trigger,label.checkbox,label.switch,label.radio,textarea,'
  +'select:not([aria-hidden="true"]),input:not([type="hidden"]):not([aria-hidden="true"])';
type Visto={tipo:"grupo"|"rotulo"|"campo";
  /** O que o `Field` passou chegou a um nó: sem isso ele continua grupo, como antes. */
  chegou:boolean;
  /** O `id` está num nó que um `<label for>` alcança. */
  rotulavel:boolean};
function olharDentro(raiz:HTMLElement,id:string,idRotulo:string,antes:Visto|null):Visto|null{
  const area=[...raiz.children].filter(c=>!c.matches(".label,.field-description,.field-error"));
  const todos=area.flatMap(c=>[...(c.matches(UNIDADES)?[c]:[]),...c.querySelectorAll(UNIDADES)]);
  const fora=todos.filter(e=>!todos.some(o=>o!==e&&o.contains(e)));
  if(fora.length>1)return null;
  // some (o embrulho mostra um texto enquanto está desligado): fica a resposta anterior, senão o `Field` tiraria o que
  // passou, o campo voltaria e a conta não acabaria
  if(!fora.length)return antes;
  const unidade=fora[0]!;
  const no=unidade.matches("input,textarea,select")?unidade:unidade.querySelector(":is(.input-group,.combobox-group,.number-field-group) input");
  const nomeDele=!!no&&!!(no.getAttribute("aria-label")||(no.getAttribute("aria-labelledby")??idRotulo).split(" ").indexOf(idRotulo)<0);
  const tipo=unidade.matches(".radio-group,.checkbox-group,.slider,.color-picker-trigger")?"grupo" as const
    :nomeDele||unidade.matches("label")?"rotulo" as const:"campo" as const;
  const comId=area.flatMap(c=>[c,...c.querySelectorAll("[id]")]).find(e=>e.id===id);
  return {tipo,chegou:!!comId||area.some(c=>[c,...c.querySelectorAll("[aria-labelledby]")].some(e=>e.getAttribute("aria-labelledby")?.split(" ").includes(idRotulo))),
    rotulavel:!!comId?.matches('input:not([type="hidden"]),select,textarea,button')};
}
function useControleEmbrulhado(raiz:React.RefObject<HTMLDivElement|null>,ligado:boolean,id:string,idRotulo:string,atrasDeLimite:boolean):Visto|null{
  const [visto,setVisto]=React.useState<Visto|null>(null);
  React.useLayoutEffect(()=>{
    const no=raiz.current;if(!ligado||!no)return;
    const guardar=()=>setVisto(antes=>{const agora=olharDentro(no,id,idRotulo,antes);
      return agora&&antes&&agora.tipo===antes.tipo&&agora.chegou===antes.chegou&&agora.rotulavel===antes.rotulavel?antes:agora});
    // Atrás de um limite, em transição: o `Suspense` que o servidor mandou pronto ainda pode estar por hidratar, e uma
    // atualização comum nele faz o React jogar fora o HTML e avisar. Só ali: as transições esperam umas pelas outras.
    const olhar=atrasDeLimite?()=>React.startTransition(guardar):guardar;
    olhar();
    const Vigia=no.ownerDocument.defaultView?.MutationObserver??MutationObserver;
    const vigia=new Vigia(olhar); // o controle que aparece depois (a lista que ainda carregava)
    vigia.observe(no,{subtree:true,childList:true,attributes:true,attributeFilter:["id","aria-labelledby"]});
    return ()=>vigia.disconnect();
  },[raiz,ligado,id,idRotulo,atrasDeLimite]);
  return ligado?visto:null;
}

// ── O ENVIO COM `name` (item 8 da verificação de 27/12/2026 e a auditoria dele) ────────────────────────────────────
// Com `name`, o controle do `Field` se liga ao motor (`Field.Control`), que é o que lhe entrega o erro do servidor. Mas o
// motor só sabe ler o `.value` de um campo de texto. Por isso o `Form`, antes de entregar, pergunta a cada `Field` o que
// está no NÓ (`valorNoNo`) — no nó, e não pelo nome da peça, para o controle embrulhado pelo app dar o mesmo resultado.
type Leitor={nome:string;ler:()=>unknown;temFrase:()=>boolean};
const LeitoresDoForm=React.createContext<Set<Leitor>|null>(null);
const FORA_DO_ENVIO=Symbol(); // controle desligado não vai, como no HTML
const SEM_CORRECAO=Symbol();  // fica o valor que o motor já leu
const juntarIds=(...ids:unknown[])=>[...new Set(ids.filter(Boolean).join(" ").split(" ").filter(Boolean))].join(" ")||undefined;
type CampoNativo=HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement;
// pelo nome da tag, e não por `instanceof`: o nó de um `iframe` ou de uma janela solta é de outra classe
const ehCampoNativo=(n:unknown):n is CampoNativo=>!!n&&/^(INPUT|TEXTAREA|SELECT)$/.test((n as Element).nodeName);
const porNaRef=(ref:unknown,n:unknown):unknown=>typeof ref==="function"?ref(n):ref?void((ref as {current:unknown}).current=n):undefined;

/** A `ref` de quem usa junto com a da peça; a que devolve a limpeza (React 19) continua devolvendo. */
const comRef=<T,>(daPeca:(n:T|null)=>void,deFora:unknown)=>(n:T|null)=>{daPeca(n);const limpar=porNaRef(deFora,n);
  if(typeof limpar==="function")return ()=>{daPeca(null);limpar()}};

/** O que o envio leva deste `Field`. `doMotor`: o valor é o estado do motor (`Select`, combobox, código), não o nó. */
function valorNoNo(raiz:HTMLElement,desligado:boolean,ordem:readonly string[],nome:string,daRef:CampoNativo|null,caixaDeTexto:boolean):unknown{
  const todos=[...raiz.querySelectorAll<HTMLInputElement>("input,textarea,select")];
  const comNome=todos.filter(e=>e.name===nome&&!e.closest(".input-group-addon")); // no adorno mora a unidade, não o valor
  const meio=caixaDeTexto||!comNome.length?raiz.querySelector<HTMLInputElement>('.input-group > :is(input,textarea):not([type="hidden"]):not([aria-hidden="true"])'):null;
  const campos=daRef&&raiz.contains(daRef)?[daRef as HTMLInputElement]:meio?[meio]:comNome.length?comNome:todos.filter(e=>!raiz.contains(e.closest(".label")));
  if(desligado||(campos.length>0&&campos.every(e=>e.matches(":disabled"))))return FORA_DO_ENVIO;
  const marcavel=(e:HTMLInputElement)=>e.checked&&!e.matches(":disabled");
  if(raiz.querySelector(".checkbox-group")){ // na ordem em que se escolheu; o marcado fora dela entra no fim
    const marcadas=campos.filter(e=>e.type==="checkbox"&&marcavel(e)).map(e=>e.value);
    return [...ordem.filter(v=>marcadas.includes(v)),...marcadas.filter(v=>!ordem.includes(v))];
  }
  if(campos.some(e=>e.type==="radio"))return campos.find(e=>e.type==="radio"&&marcavel(e))?.value??null;
  if(campos.length===1&&campos[0]!.type==="checkbox")return campos[0]!.checked;
  const numero=campos.find(e=>e.matches('.number-field ~ input[type="number"]')); // o motor o põe ao lado
  if(numero)return numero.value===""?null:Number(numero.value);
  const alcas=campos.filter(e=>e.matches('.slider input[type="range"],input.range'));
  if(alcas.length)return alcas.length===1?Number(alcas[0]!.value):alcas.map(a=>Number(a.value));
  // O combobox e o código embrulhados pelo app: o motor escreve o valor em campos escondidos com o nome do `Field`.
  if(raiz.querySelector(".combobox-chips"))return campos.filter(e=>e.type==="hidden"&&e.name).map(e=>e.value);
  const doMotorEscondido=campos.find(e=>e.type==="text"&&e.name&&e.getAttribute("aria-hidden")==="true");
  if(doMotorEscondido)return doMotorEscondido.value;
  const texto=campos.filter(e=>!["hidden","file","checkbox","radio","range"].includes(e.type)&&e.getAttribute("aria-hidden")!=="true");
  if(texto.length===1)return texto[0]!.value;
  // a data, a hora e o seletor de cor não têm campo visível: o valor é o do campo escondido
  const escondido=campos.find(e=>e.type==="hidden");
  return escondido&&!texto.length?escondido.value:SEM_CORRECAO;
}

/** Liga o controle do `Field` com `name` ao motor e ao envio do `Form`. Sem `name`, devolve o controle como veio. */
function useEnvioDoCampo({name,unico,controle,vestido,refazer,daCasa,disabled,descritoFinal,ref}:{name:string|undefined;
  unico:ReactElement<Record<string,unknown>>|null;
  /** O que aparece quando o `name` não embrulha nada. */
  controle:ReactNode;
  /** O controle já clonado, sem as caixas em volta; `refazer` as devolve. */
  vestido:ReactNode;refazer:(novo:ReactNode)=>ReactNode;
  /** Controle da Aurea (ou tag nativa) que o `Field` já conhece e já clonou. */
  daCasa:boolean;disabled:boolean|undefined;descritoFinal:string;ref:React.Ref<HTMLDivElement>|undefined}){
  const leitores=React.useContext(LeitoresDoForm);
  const raiz=React.useRef<HTMLDivElement|null>(null);
  const ler=React.useRef<(raiz:HTMLElement)=>unknown>(()=>SEM_CORRECAO);
  const ordem=React.useRef<readonly string[]|null>(null);
  // Para o erro do servidor sumir, o motor precisa saber que o campo MUDOU: a pessoa mexeu nele e o que ele avisa é
  // diferente do que tinha avisado. Só o aviso não basta: o componente do app que o faz ao montar, ou a cada desenho,
  // apagava a frase sozinho ou entrava em laço. E é NA HORA do aviso, antes de o app redesenhar: um instante depois, o
  // apagamento vinha por cima do erro que o app acabara de mandar de novo.
  const [mudancas,setMudancas]=React.useState(0);
  const mexida=React.useRef(false);
  const aviso=React.useRef<string|undefined>(undefined);
  const mexeu=React.useContext(MudouNaTela);
  const mudou=(...args:unknown[])=>{
    if(args.length){const a=args[0] as {target?:{value?:unknown;checked?:unknown}}|null;
      let agora:string|undefined;
      try{agora=JSON.stringify(a&&typeof a==="object"&&"target" in a?[a.target?.value,a.target?.checked]:a,
        (_,v)=>v&&typeof v==="object"&&"lastModified" in v?[v.name,v.size,v.lastModified]:v)}
      catch{agora=`${Math.random()}`} // o aviso do app que não vira texto conta como mudança
      const era=aviso.current;aviso.current=agora;
      if(agora===era)return}
    if(mexida.current){mexeu?.();setMudancas(n=>n+1)}
  };
  const avisar=React.useRef(mudou);avisar.current=mudou;
  // a mesma função em todo desenho: o componente do app que a põe na lista de um efeito não dispara de novo por ela
  const doFilho=React.useRef<((...a:unknown[])=>void)|undefined>(undefined);doFilho.current=unico?.props.onChange as ((...a:unknown[])=>void)|undefined;
  const aoMudar=React.useCallback((...args:unknown[])=>{doFilho.current?.(...args);avisar.current(...args)},[]);
  // o que a pessoa faz dentro da caixa do `Field` (os eventos das janelas que ele abre também sobem até aqui)
  const naRaiz=(deFora:HTMLAttributes<HTMLDivElement>):HTMLAttributes<HTMLDivElement>=>{
    const pessoa=<E,>(doApp?:(e:E)=>void)=>(e:E)=>{mexida.current=true;doApp?.(e)};
    return {onPointerDownCapture:pessoa(deFora.onPointerDownCapture),onKeyDownCapture:pessoa(deFora.onKeyDownCapture),
      onInputCapture:pessoa(deFora.onInputCapture),onDropCapture:pessoa(deFora.onDropCapture),
      onChange:e=>{mexida.current=true;deFora.onChange?.(e);avisar.current()}};
  };
  const frase=React.useRef<HTMLDivElement|null>(null); // a frase de erro, quando está na tela
  const juntarRaiz=React.useMemo(()=>comRef<HTMLDivElement>(n=>{raiz.current=n},ref),[ref]);
  // A `ref` do motor só recebe campo nativo: com um `<div>` na mão ele lia `validity` de um `<div>` e quebrava.
  const refDoMotor=React.useRef<unknown>(null);
  const refDoFilho=unico?.props.ref;
  const noDaRef=React.useRef<CampoNativo|null>(null);
  const ligarNo=React.useCallback((n:unknown)=>{
    noDaRef.current=ehCampoNativo(n)?n:null;
    porNaRef(refDoMotor.current,n===null||ehCampoNativo(n)?n:null);
    const limpar=porNaRef(refDoFilho,n);
    if(typeof limpar==="function")return ()=>{porNaRef(refDoMotor.current,null);limpar()};
  },[refDoFilho]);
  React.useLayoutEffect(()=>{
    if(!name||!leitores)return;
    const leitor:Leitor={nome:name,ler:()=>raiz.current?ler.current(raiz.current):SEM_CORRECAO,temFrase:()=>!!frase.current};
    leitores.add(leitor);
    return ()=>{leitores.delete(leitor)};
  },[name,leitores]);

  const tipo=unico?.type;
  // UM controle: uma tag de formulário ou um componente que não seja das peças que não são campo. Com dois filhos, nenhum,
  // uma caixa de leiaute ou uma dessas peças, o `name` não embrulha nada.
  const umControle=!!unico&&typeof tipo!=="symbol"&&(typeof tipo==="string"?["input","textarea","select"].includes(tipo)
    :!([ColorArea,SegmentedControl,ListBox,TagGroup,Toggle,Stack,Cluster,Grid,Container,Card] as unknown[]).includes(tipo));
  if(!name||!umControle){ler.current=()=>SEM_CORRECAO;return {controleFinal:controle,refDaRaiz:name?juntarRaiz:ref,frase,naRaiz:undefined}}

  ler.current=(no)=>valorNoNo(no,!!(daCasa?unico!.props.disabled??disabled:unico!.props.disabled),
    ([unico!.props.value,ordem.current,unico!.props.defaultValue].find(Array.isArray)??[]) as readonly string[],
    (unico!.props.name as string|undefined)??name,noDaRef.current,tipo===InputGroup);
  const filho=(daCasa?vestido:unico) as ReactElement<Record<string,unknown>>;
  // o `Select` se registra sozinho no motor; só falta o `name`, que também vai no evento do `onChange` dele
  if(tipo===Select)return {controleFinal:refazer(React.cloneElement(filho,{name:filho.props.name??name})),refDaRaiz:juntarRaiz,frase,naRaiz:undefined};

  // Os campos de texto, a caixa, a chave e os controles do motor recebem o motor inteiro, como o HTML deles aguenta.
  if(typeof tipo==="string"||([Input,Textarea,PasswordField,SearchField,Range,NumberField,OTPField,Slider,Combobox,MultiCombobox,Checkbox,Switch] as unknown[]).includes(tipo)){
    // O `aria-describedby` vai pelo `Field.Control`, e não no elemento: no elemento ele apagava o id da frase que o motor
    // soma, e com `hint` ou `description` o erro do servidor ficava na tela e fora do leitor de tela.
    const pelaRegra=daCasa&&!!descritoFinal;
    let elemento=filho;
    if(pelaRegra){
      const semDescricao:Record<string,unknown>={...filho.props,key:filho.key};
      delete semDescricao["aria-describedby"];
      elemento=React.createElement(filho.type as React.ElementType,semDescricao);
    }
    return {controleFinal:refazer(<BaseField.Control {...(pelaRegra?{"aria-describedby":descritoFinal}:null)} render={elemento}/>),
      refDaRaiz:juntarRaiz,frase,naRaiz:undefined};
  }

  // O resto (data, hora, arquivo, grupos, rádio, cor, `InputGroup` e o controle embrulhado pelo app) recebe do motor só o
  // inválido e a frase. O `onChange` do motor não: ele lê o evento de um campo de texto. Quem avisa a mudança, para o
  // erro do servidor sumir, é o `value` do `Field.Control` (ver `mudou`, acima).
  const doApp=filho.props.onValueChange as ((v:unknown)=>void)|undefined;
  return {refDaRaiz:juntarRaiz,frase,naRaiz,controleFinal:refazer(<BaseField.Control value={mudancas?String(mudancas):""} render={(recebido)=>{
    const p=recebido as unknown as Record<string,unknown>;
    refDoMotor.current=p.ref;
    const invalido=filho.props["aria-invalid"]??p["aria-invalid"];
    const descrito=juntarIds(filho.props["aria-describedby"],p["aria-describedby"]);
    return React.cloneElement(filho,{
      id:filho.props.id??p.id,name:filho.props.name??name,ref:ligarNo,
      ...(invalido!==undefined?{"aria-invalid":invalido}:null),...(descrito?{"aria-describedby":descrito}:null),
      onChange:aoMudar,
      ...(([CheckboxGroup,ColorField,ColorPicker] as unknown[]).includes(tipo)
        ?{onValueChange:(v:unknown)=>{if(tipo===CheckboxGroup)ordem.current=v as string[];doApp?.(v);mudou(v)}}:null)});
  }}/>)};
}
export function Field({label,hint,description,error,children,className,id,name,orientation,labelWidth,style,required,disabled,size,ref,...props}:FieldProps){
  const auto=React.useId();
  // Fragment não cria nó no DOM. Um Fragment com um só controle é só sintaxe; com vários,
  // Field precisa voltar para grupo em vez de pendurar `htmlFor` num id que nunca existirá.
  // Numa caixa de leiaute, o controle é o de dentro, e `refazer` devolve as caixas (ver `acharControle`, acima).
  const achado=acharControle(children);
  const unico=achado?.alvo??null;
  const refazer=achado?.refazer??comoVeio;
  // e o TERCEIRO caso de "não dono", que o gate achou e eu não tinha previsto: o filho único pode
  // ser um `<div>` de LAYOUT com os controles dentro — o catálogo faz isso no `Range` ("With the
  // number": um slider e um campo numérico lado a lado). `htmlFor` apontando para um `<div>` não
  // nomeia nada, e o `catalog-sweep` reprovou `range.html` com duas violações de `label` no axe.
  // A leitura é do TIPO do elemento JSX, que é API estável do React. Para tag nativa vale a lista
  // do HTML; para componente vale a lista explícita dos controles Aurea que repassam a ligação ao
  // nó focal. Componente arbitrário vira grupo — presumir forwarding recria o id sem alvo.
  const depois=!!achado?.depois;
  const porTipo=!depois&&!!unico&&(!!achado!.comRotulo||elementoRotulavel(unico.type));
  // o id que o filho já declara VENCE: sobrescrevê-lo quebraria uma ligação que o consumidor fez.
  const idControle=(unico?.props.id as string|undefined)??id??`${auto}-control`;
  const idRotulo=`${auto}-label`;
  // As quatro peças sem `<label for>` (ver `ligacao`, mais abaixo).
  const ligavel=!depois&&!porTipo&&!!unico&&
    (([NumberField,OTPField,InputGroup] as unknown[]).includes(unico.type)||(typeof unico.type==="function"&&controlesQueRecebemOErro.has(unico.type)));
  // O embrulho do app: o que há dentro só se sabe depois de desenhado.
  const doApp=!!unico&&(depois||(!porTipo&&!ligavel&&ehDoApp(unico.type)));
  const minhaRaiz=React.useRef<HTMLDivElement|null>(null);
  const comMinhaRaiz=React.useMemo(()=>comRef<HTMLDivElement>(n=>{minhaRaiz.current=n},ref),[ref]);
  const visto=useControleEmbrulhado(minhaRaiz,doApp,idControle,idRotulo,depois);
  const dentro=visto&&visto.tipo!=="grupo"?visto:null;
  const rotulavel=porTipo||!!dentro;
  // `label` é a API dos controles compostos; aria-label/labelledby são a API universal. Se uma
  // delas já nomeia o filho, acrescentar `<label for>` daria dois donos para o mesmo nome.
  const nomeProprio=porTipo?(!!achado!.comRotulo||unico!.props.label!==undefined||[unico!.props["aria-label"],unico!.props["aria-labelledby"]].some(v=>typeof v==="string"&&v.trim().length>0))
    :dentro?.tipo==="rotulo";
  const nomeAqui=rotulavel&&!nomeProprio&&(porTipo||dentro!.rotulavel);
  const idHint=hint?`${auto}-hint`:undefined;
  const idDescricao=description?`${auto}-description`:undefined;
  const idErro=error?`${auto}-error`:undefined;
  const descrito=[idHint,idDescricao,idErro].filter(Boolean).join(" ")||undefined;
  // As chaves de aria só entram quando têm VALOR. Passar `undefined` explícito não é o mesmo que
  // não passar: quando o filho vira `Field.Control` do motor (ramo do `name`), a prop explícita
  // do elemento vence a mesclagem, e o `aria-invalid` que o motor calculou a partir do erro
  // externo era apagado por um `undefined` nosso. Medido em 13/08/2026: o input saía com
  // `data-invalid` e SEM `aria-invalid`, ou seja, vermelho na tela e válido para o leitor de
  // tela — que é o pior dos dois mundos.
  const injecao:Record<string,unknown>={id:idControle};
  // o `Combobox` e o `MultiCombobox` recebem o rótulo também por `aria-labelledby`: com a lista aberta o motor esconde o
  // `<label for>` do leitor de tela (item 9 da verificação de 27/12/2026)
  if(nomeAqui&&(unico!.type===Combobox||unico!.type===MultiCombobox))injecao["aria-labelledby"]=idRotulo;
  if(dentro&&!nomeProprio)injecao["aria-labelledby"]=idRotulo; // o embrulho pode não dar um nó a um `<label for>`
  const descritoFinal=[unico?.props["aria-describedby"],descrito].filter(Boolean).join(" ");
  if(descritoFinal)injecao["aria-describedby"]=descritoFinal;
  const invalidoFinal=error?true:unico?.props["aria-invalid"];
  if(invalidoFinal!==undefined)injecao["aria-invalid"]=invalidoFinal;
  // o `required` do controle é o que anuncia; o do filho, se ele já disse, vence
  if(required&&unico?.props.required===undefined)injecao.required=true;
  // o lote 135: o `disabled` e o `size` do campo, como no nativo (lá pelo contexto; aqui no controle único) — o do controle vence
  const doCampo:Record<string,unknown>={};
  if(disabled!==undefined&&unico?.props.disabled===undefined)doCampo.disabled=disabled;
  if(size!==undefined&&unico?.props.size===undefined&&unico?.type!==Range)doCampo.size=size; // o `Range` não tem degrau
  const asterisco=required?<span className="label-required" aria-hidden="true">*</span>:null;
  // O `NumberField`, o `OTPField` e o `FileInput` têm o próprio rótulo, e o `InputGroup` é uma caixa — nenhum deles recebe o
  // `<label for>`. Até a 0.66.0 também não recebiam o ERRO (a 0.67.0 deu o `aria-invalid`); e até a 0.67.0 o campo onde se
  // digita não tinha nem o NOME nem a frase de erro: o `Field` virava grupo e punha o rótulo e a frase no grupo (medido em
  // 13/11/2026 na árvore de acessibilidade do Chromium — o `NumberField` e o `InputGroup` sem nome, os quatro sem a frase).
  // Agora o `Field` os LIGA ao campo, como a referência, onde o rótulo nomeia o campo sozinho: `aria-labelledby` para o
  // rótulo (quando a peça não tem nome próprio), `aria-describedby` para a dica e a frase, e o `aria-invalid`. Cada peça
  // repassa ao nó focal; o `OTPField` e o `FileInput` SOMAM o rótulo ao nome que já tinham ("Digit 1", o texto da área).
  const nomeProprioLigavel=ligavel&&(unico!.props.label!==undefined||[unico!.props["aria-label"],unico!.props["aria-labelledby"]].some(v=>typeof v==="string"&&v.trim().length>0));
  const nomeLigado=(ligavel&&!nomeProprioLigavel)||(!!dentro&&!nomeProprio&&!nomeAqui&&dentro.chegou);
  const ligacao:Record<string,unknown>={};
  if(nomeLigado)ligacao["aria-labelledby"]=idRotulo;
  if(descritoFinal)ligacao["aria-describedby"]=descritoFinal;
  if(invalidoFinal!==undefined)ligacao["aria-invalid"]=invalidoFinal;
  // (só nos controles da Aurea que o `Field` já conhece: componente qualquer espalharia `size` no HTML)
  const vestido=rotulavel?React.cloneElement(unico!,{...doCampo,...injecao}):ligavel?React.cloneElement(unico!,{...doCampo,...ligacao}):null;
  // sem nada a passar, sai como veio; o embrulho do app sai sempre pelo mesmo caminho, para não remontar quando se ligar
  const controle=vestido?refazer(vestido):doApp?refazer(unico):children;
  // a descrição mora no nó FOCAL quando existe um; sem filho único, no grupo — que é o que sobra
  // para anunciar. Nos dois lugares seria anunciar duas vezes.
  // Com `name`, o erro que o `Form` recebe de fora tem de chegar ao nó focal (`aria-invalid` e a frase): só o `Field.Root`
  // com a frase na tela deixava o campo vermelho e válido para o leitor de tela (medido em 13/08/2026). Quem faz essa
  // ligação, por tipo de controle, e quem diz o valor no envio é o `useEnvioDoCampo`, antes do `Field`.
  // numa caixa, o `name` só embrulha o componente do app depois de o DOM mostrar um controle nele
  const {controleFinal,refDaRaiz,frase,naRaiz}=useEnvioDoCampo({name,unico:doApp&&achado!.naCaixa&&!dentro?null:unico,
    controle,vestido,refazer,daCasa:rotulavel||ligavel,disabled,descritoFinal,ref:comMinhaRaiz});
  const estilo=labelWidth?{...style,"--field-label-width":labelWidth==="auto"?"max-content":labelWidth} as React.CSSProperties:style;
  const corpo=<div ref={refDaRaiz} className={cx("field",peleDoEixo("field",orientation,"vertical","field"),className)} {...(nomeAqui||nomeLigado?{}:{role:"group","aria-labelledby":idRotulo,...(porTipo||ligavel||dentro?.chegou?{}:{"aria-describedby":descrito})})} style={estilo} {...props}
    {...naRaiz?.(props)}>
    <span className="label">
      {/* O `<label>` tem `for` E `id` (0.32.0, como o rótulo da biblioteca de acessibilidade do mercado): o `id`
          deixa outra parte do controle apontar para ele — a janela do `DatePicker` se chama pelo rótulo. */}
      {nomeAqui?<label htmlFor={idControle} id={idRotulo}>{label}{asterisco}</label>:<span id={idRotulo}>{label}{asterisco}</span>}
      {hint&&<span className="hint" id={idHint}>{hint}</span>}
    </span>
    {controleFinal}
    {/* o lote 135: as duas linhas ABREM e FECHAM a altura com mola, e a frase que muda troca só as palavras novas
        (`LinhaDoCampo`, no topo do arquivo). Em repouso, o `<span>` de sempre. */}
    <LinhaDoCampo className="field-description" id={idDescricao}>{description}</LinhaDoCampo>
    <LinhaDoCampo className="field-error" id={idErro}>{error}</LinhaDoCampo>
    {/* O erro que veio DE FORA (servidor, action, schema) — o `Form` o entrega por `name`, e é
        este nó que o motor preenche. Sem `name` ele não existe, e o `Field` continua sendo o de
        antes byte a byte: a mudança é aditiva de propósito, porque a semântica deste componente
        foi paga com auditoria (AUD-0001) e não se mexe nela para acrescentar recurso. */}
    {name&&<BaseField.Error ref={frase} className="field-error"/>}
  </div>;
  // `Field.Root` do motor entra SÓ quando há `name`: é ele que liga o campo à chave de `errors`
  // do formulário. Ele não desenha nada — é contexto — então a pele não muda.
  return name?<BaseField.Root name={name} invalid={error?true:undefined} render={corpo}/>:corpo;
}

// Form (M1): o formulário que EXIBE erro, e não o que decide o que é erro.
//
// A divisão saiu de pesquisa e da medição dos consumidores (13/08/2026). O padrão de mercado é
// uma biblioteca de formulário com uma de esquema, e é o que uma das referências embrulha — mas embrulhar isso aqui obrigaria TODO
// projeto que usa a Aurea a usar essa biblioteca de formulário, inclusive os que já validam de outro jeito (um
// consumidor real valida com a biblioteca de esquema em server action, sem biblioteca de formulário no cliente).
// Dependência nova também é decisão do Victor pelo BUILDING.md §3.3, e ela não foi necessária:
// o `Form` do Base UI — motor que a Aurea JÁ paga desde a Fase 2 — declara no próprio tipo que
// `errors` são "validation errors returned externally, typically after submission by a server or
// a form action". Ou seja, a divisão que eu ia propor já é a do motor.
//
// O que a Aurea entrega: a pele, o `name` ligando campo a erro, e o envio com os valores já
// coletados. O que ela NÃO entrega, e não vai: schema, regra, resolver, estado de campo.
/** O foco vai ao primeiro campo com a frase ou inválido, na ordem da tela, como o motor faz. */
function focarRecusa(form:HTMLFormElement){
  const serve=(e:Element)=>e.matches('input:not([type="hidden"]),select,textarea,button,[tabindex]')&&!e.matches('[aria-hidden="true"],[tabindex="-1"],:disabled');
  const dentro=(no:Element)=>[no,...no.querySelectorAll<HTMLElement>("*")].find(serve) as HTMLElement|undefined;
  for(const no of form.querySelectorAll('.field,[aria-invalid="true"]')){
    const campo=no.classList.contains("field");
    if(campo&&!no.querySelector(":scope>.field-error"))continue;
    const invalido=campo?no.querySelector('[aria-invalid="true"]'):no;
    const alvo=(invalido&&dentro(invalido))||(campo?dentro(no):undefined);
    if(!alvo)continue;
    alvo.focus();
    if(alvo.tagName==="INPUT")(alvo as HTMLInputElement).select();
    return;
  }
}
type Pedido={valores?:Record<string,unknown>};
export function Form({errors,onSubmit,children,className,...props}:Omit<React.FormHTMLAttributes<HTMLFormElement>,"onSubmit">&RefAttributes<HTMLFormElement>&{errors?:Record<string,string|string[]>;onSubmit?:(values:Record<string,unknown>)=>void}){
  // Os valores que o motor não sabe ler: ver `valorNoNo`, antes do `Field`. Dois `Field` com o mesmo nome: o desligado
  // nunca apaga o valor do ligado.
  const [leitores]=React.useState(()=>new Set<Leitor>());
  const enviar=onSubmit?(v:Record<string,unknown>)=>{
    const lidos=new Map<string,unknown>();
    leitores.forEach(l=>{const lido=l.ler();if(lido!==FORA_DO_ENVIO||!lidos.has(l.nome))lidos.set(l.nome,lido)});
    const valores={...v};
    lidos.forEach((lido,nome)=>{
      if(lido===FORA_DO_ENVIO)delete valores[nome];else if(lido!==SEM_CORRECAO)valores[nome]=lido;
    });
    // o envio que se adiou (no `onSubmitCapture`): o app é chamado na segunda passagem
    if(conta.pedido){conta.pedido.valores=valores;return}
    onSubmit(valores);
  }:undefined;
  // O ERRO QUE VEIO DE UM ENVIO NÃO SEGURA O PRÓXIMO. O motor segura o envio enquanto houver erro de fora, e com `errors={{…}}`
  // escrito na linha (um objeto novo a cada desenho) ele nunca mais passava. Quem sabe se o valor novo serve é o app: ao
  // enviar de novo, a resposta do envio anterior sai da frente, o app é chamado, e a frase que ainda estava na tela volta, com
  // o foco no campo, até ele dizer outra coisa. O erro que o app mostra enquanto a pessoa MEXE (a conferência dele) segura,
  // como sempre. E a frase segue sempre o app: aqui não se compara texto para escondê-la, só para saber de onde ela veio.
  const conta=React.useRef({textos:{} as Record<string,string>,respostas:new Set<string>(),passou:false,mexendo:false,quadro:0,espera:0,
    enviado:false,reenviando:false,pedido:undefined as Pedido|undefined,aguarda:undefined as HTMLFormElement|undefined,focar:undefined as HTMLFormElement|undefined,voltam:undefined as typeof errors}).current;
  const [soltos,setSoltos]=React.useState<{de:typeof errors;ficam:typeof errors}>();
  React.useLayoutEffect(()=>{
    const textos:Record<string,string>={};
    for(const [nome,erro] of Object.entries(errors??{})){
      const texto=[erro].flat().join("\n");
      if(!texto)continue;
      textos[nome]=texto;
      if(texto===conta.textos[nome])continue;
      // só é resposta a frase que apareceu DEPOIS de um envio que passou; a que já estava lá segura o envio, como sempre
      if(conta.passou&&!conta.mexendo){
        conta.respostas.add(nome);
        // a primeira recusa que chega depois do envio: o foco é daqui, porque o motor não tem o nó do grupo, da data, da hora,
        // do arquivo nem do campo com prefixo (ia ao segundo erro, ou ficava no botão)
        if(conta.aguarda){conta.focar=conta.aguarda;conta.aguarda=undefined}
      }else conta.respostas.delete(nome);
    }
    conta.respostas.forEach(nome=>{if(!Object.hasOwn(textos,nome))conta.respostas.delete(nome)});
    conta.textos=textos;
  },[errors,conta]);
  const osQue=(fica:(nome:string)=>boolean)=>Object.fromEntries(Object.entries(errors??{}).filter(([nome])=>fica(nome)));
  // `mexendo` só acaba depois do próximo quadro, e não no primeiro desenho: a conferência do app num efeito vem no desenho
  // seguinte, e a do arrasto o React desenha depois do evento. Quem liga é o evento do navegador E a peça da Aurea que
  // mudou de valor (`MudouNaTela`): arrastar, o impulso e soltar um arquivo não têm tecla nem clique.
  const mexeu=React.useCallback(()=>{
    conta.mexendo=true;cancelAnimationFrame(conta.quadro);
    conta.quadro=requestAnimationFrame(()=>setTimeout(()=>{conta.mexendo=false}));
  },[conta]);
  const mexendo=(aviso:"onInputCapture"|"onChangeCapture"|"onBlurCapture"|"onClickCapture"|"onKeyDownCapture"|"onDropCapture")=>({[aviso]:(e:never)=>{
    mexeu();(props[aviso] as ((e:never)=>void)|undefined)?.(e)}});
  // O motor leva o foco à recusa que chega depois do envio, na primeira vez que `errors` muda. Quando a frase volta a ele
  // no próprio envio (abaixo), essa volta gasta a vez, e quem leva o foco é daqui, com a mesma regra.
  React.useEffect(()=>{
    const form=conta.focar;
    conta.focar=undefined;
    if(!form||!Object.keys(conta.textos).length)return;
    // O motor só troca as frases num desenho depois deste, e quanto depois depende da máquina: no passo seguinte a frase velha às
    // vezes ainda estava na tela, e o foco ia ao campo dela (medido em 28/12/2026: 5 em 12). Espera-se cada campo mostrar o que
    // o app disse, por até um terço de segundo; se nesse meio-tempo a pessoa levou o foco a outro lugar, ele fica com ela.
    let estava:Element|null|undefined; // lido no primeiro passo: o motor já levou o foco dele, se ia levar
    const tentar=(faltam:number)=>{conta.espera=window.setTimeout(()=>{
      if(estava===undefined)estava=form.ownerDocument.activeElement;
      if(form.ownerDocument.activeElement!==estava)return;
      const prontos=[...leitores].every(l=>l.temFrase()===Object.hasOwn(conta.textos,l.nome));
      if(prontos||!faltam)focarRecusa(form);else tentar(faltam-1);
    },faltam===20?0:16)};
    clearTimeout(conta.espera);
    tentar(20);
  },[errors,conta,leitores]);
  React.useEffect(()=>()=>clearTimeout(conta.espera),[conta]);
  return <LeitoresDoForm.Provider value={leitores}><MudouNaTela.Provider value={mexeu}>
    <BaseForm errors={soltos&&soltos.de===errors?soltos.ficam:errors} onFormSubmit={enviar} className={cx("form",className)} {...props}
      {...mexendo("onInputCapture")} {...mexendo("onChangeCapture")} {...mexendo("onBlurCapture")} {...mexendo("onClickCapture")} {...mexendo("onKeyDownCapture")}
      {...mexendo("onDropCapture")}
      onSubmitCapture={(e:React.FormEvent<HTMLFormElement>)=>{
        // O FILTRO QUE ENVIA AO ESCOLHER (`requestSubmit` dentro do `onValueChange`): a peça avisa ANTES de guardar a escolha, e o
        // envio levava a anterior. O envio sem botão que chega no meio de uma mudança sai de novo depois do desenho dela. Esta
        // passagem não chega ao app; os valores dela só valem se, até lá, o app tirar o formulário da tela.
        conta.pedido=undefined;
        if(!conta.reenviando&&conta.mexendo&&(e.nativeEvent as SubmitEvent).submitter===null){
          const form=e.currentTarget,pedido:Pedido={};
          conta.pedido=pedido;
          if(!onSubmit)e.preventDefault(); // `action` do app: o navegador não envia o valor velho
          setTimeout(()=>{
            if(!form.isConnected){if(pedido.valores)onSubmit?.(pedido.valores);return}
            conta.reenviando=true;try{form.requestSubmit()}finally{conta.reenviando=false}
          });
        }
        conta.mexendo=!!conta.pedido;conta.voltam=undefined;conta.enviado=false;conta.focar=undefined;conta.aguarda=undefined;clearTimeout(conta.espera);
        if(conta.respostas.size){
          // o que a pessoa já apagou mexendo no campo não volta
          const nomes=[...leitores];
          const apagado=(nome:string)=>nomes.some(l=>l.nome===nome)&&!nomes.some(l=>l.nome===nome&&l.temFrase());
          const voltam=osQue(nome=>!apagado(nome));
          conta.voltam=voltam;
          flushSync(()=>setSoltos({de:errors,ficam:osQue(nome=>!apagado(nome)&&!conta.respostas.has(nome))}));
          // O formulário segurou o envio (outro campo): o app não foi chamado, e a tela volta ao que era. A janela é a
          // última a ouvir o envio, depois do motor.
          e.currentTarget.ownerDocument.defaultView?.addEventListener("submit",()=>{
            if(!conta.enviado)setSoltos({de:errors,ficam:voltam});
          },{once:true});
        }
        if(!conta.pedido)props.onSubmitCapture?.(e as never)}}
      onSubmit={(e:React.FormEvent<HTMLFormElement>)=>{
        conta.passou=true;conta.enviado=true;
        conta.aguarda=e.currentTarget;
        if(conta.voltam){conta.focar=e.currentTarget;setSoltos({de:errors,ficam:conta.voltam})}
      }}>{children}</BaseForm>
  </MudouNaTela.Provider></LeitoresDoForm.Provider>;
}
// `formatOnBlur` é a metade de TEXTO do item L6 (máscara no campo), e a decisão de NÃO mascarar
// enquanto se digita é pesquisada, não preferida — três medições independentes, em 15/08/2026:
//   • a máscara de entrada de um **design system público** é publicada com
//     reprovação registrada em WCAG 2.1 AA: sair de um erro fica difícil por falta de
//     retorno. Não é que ninguém tenha feito; é que quem fez, publicou o defeito junto;
//   • uma das **referências** ABANDONOU máscara nos campos de data e escreveu por quê: o texto vaza
//     para as seções anteriores ao editar o meio do valor. Há até um vídeo no repositório deles
//     mostrando a máscara como experiência ruim — foi a referência que o item mandava ler;
//   • a prática corrente diz o mesmo: máscara ao vivo descasa o que o leitor de tela ANUNCIA (o
//     que foi digitado) do que o campo MOSTRA (o que a máscara deixou), e a recomendação é deixar
//     digitar e colar à vontade, formatando DEPOIS que o foco sai.
//
// Então a Aurea entrega o MOMENTO, que é a decisão de acessibilidade, e não o formato — placa,
// documento e telefone são regra de país, conhecimento do consumidor, não do design system.
//
// A TRAVA DO ITEM ESTÁ SATISFEITA POR CONSTRUÇÃO: o valor formatado é o `value` do elemento, no
// DOM. Nada é pintado por cima, nada mora só na tela — é o que o teste cobra.
//
// O `onChange` é chamado DEPOIS de o valor do elemento já ter mudado, e é isso que faz o campo
// controlado funcionar: o consumidor lê `e.target.value` e recebe o texto formatado. O evento é
// de blur, e isso está declarado — quem ramifica por `e.type` precisa saber.
// O DEGRAU DE TAMANHO (merge de 28/08/2026): a página deste componente já PROMETIA que `size` é
// o degrau do sistema (sm/md/lg) e não a contagem de caracteres do HTML — e o componente passava
// o atributo nativo adiante, então os três campos de exemplo saíam do mesmo tamanho. Promessa na
// documentação e nada no código. `Omit<…,"size">` faz o que a documentação já dizia.
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>,"size">,RefAttributes<HTMLInputElement>{formatOnBlur?:(value:string)=>string;size?:Responsive<FieldSize>;
  /** 0.32.0, a da referência: `secondary` é o fundo neutro, para o campo dentro de um cartão. */
  variant?:FieldVariant}
export const Input=/*@__PURE__*/forwardRef<HTMLInputElement,InputProps>(function Input({className,formatOnBlur,size,variant,onBlur,onChange,...props},ref){
return <input ref={ref} className={cx("input",peleDoEixo("input",size),variant==="secondary"&&"input-secondary",className)} onChange={onChange} onBlur={e=>{
  if(formatOnBlur){
    const formatado=formatOnBlur(e.currentTarget.value);
    if(formatado!==e.currentTarget.value){
      e.currentTarget.value=formatado;
      onChange?.(e as unknown as React.ChangeEvent<HTMLInputElement>);
    }
  }
  onBlur?.(e);
}} {...props}/>});


// O mesmo degrau do `Input`, porque ele É um `Input` por dentro: sem o `Omit` o tipo nativo
// (`size: number`) chega ao componente que hoje espera o degrau, e o compilador reprova — foi
// exatamente assim que este sítio apareceu.
export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>,"size"|"width"|"onSubmit">,RefAttributes<HTMLInputElement>{icon?:IconName;size?:Responsive<FieldSize>;
  /** A-08 (24/09/2026): a largura do campo — `"20rem"` ou `"auto"`. Sem ela, 100% da linha, como
   *  sempre. O `size` muda altura e letra, nunca largura. */
  width?:string;
  /** O lote 144 (a paridade com o nativo, o mesmo nome): chamado com o texto depois da espera (`searchDelay`) — para buscar
   *  no servidor sem uma chamada a cada letra. Limpar (o "x" ou o Esc) também chama, com `""`. O `onChange` continua a cada
   *  letra, como sempre. */
  onSearchChange?:(query:string)=>void;
  /** A espera, em ms, antes de chamar `onSearchChange` (padrão 250, como no nativo e no `Combobox`; `0` chama a cada letra). */
  searchDelay?:number;
  /** O botão de limpar quando há texto (padrão `true`, como no nativo). Com `false`, ele não aparece; o Esc continua limpando. */
  clearable?:boolean;
  /** O Enter (o "buscar" do teclado), com o texto do campo — o mesmo nome do nativo. Com ele, o Enter não envia o formulário
   *  em volta: quem envia é o app. */
  onSubmit?:(query:string)=>void}
// O glifo entra por `InputGroup`/`InputGroupAddon`, e não pelo `.input-wrap`: o mesmo problema
// tinha sido resolvido DUAS vezes localmente aqui — `.input-wrap` para o glifo do SearchField e
// `.input-wrap-end` para o botão do PasswordField —, e o grupo é a terceira vez virando uma. O
// merge das duas linhagens tinha trazido de volta a versão com `.input-wrap`, contra um core
// que já não a pinta.
// `search-field` (15/10/2026): a busca tem a medida própria da referência — 12, a lupa, 8 (ver o core).
// O "x" DE LIMPAR (lote 134, 01/12/2026): era o do navegador — no Firefox não existia, e no Chrome e no Safari cada um
// desenhava o seu. Agora o "x" é o da Aurea, igual nos três: o mesmo `IconButton` fantasma pequeno do `Combobox`, só
// com texto no campo (como o nativo, `clearable`, e a referência). O do navegador fica escondido no core. Fora do Tab,
// como na referência: pelo teclado limpa o Esc. Limpar passa pelo `onChange` do app (o campo controlado também esvazia)
// e devolve o foco ao campo.
// A ESPERA E O ENTER (o lote 144, a paridade com o nativo): `onSearchChange` depois de `searchDelay` (o relógio é limpo à
// letra seguinte e ao desmontar, como no `Combobox`), `clearable` e `onSubmit`. Sem as props, nada muda.
// O ESC NUMA JANELA (29/12/2026, o item 15a): o aperto que limpa fica no campo — a janela em volta não fecha junto —, e a
// tecla segurada também. O aperto seguinte é da janela, mesmo que o app não tenha deixado limpar (ou ainda não tenha
// respondido), para ninguém ficar preso. Digitar, ou sair do campo, faz o Esc voltar a limpar.
export function SearchField({icon="magnifying-glass",className,size,width,onChange,onKeyDown,onBlur,onSearchChange,searchDelay=250,clearable=true,onSubmit,ref,...props}:SearchFieldProps){
  const s=useAureaStrings();
  const relogio=React.useRef<ReturnType<typeof setTimeout>|null>(null);
  const busca=React.useRef(onSearchChange);busca.current=onSearchChange;
  React.useEffect(()=>()=>{if(relogio.current!=null)clearTimeout(relogio.current)},[]);
  const esperar=(v:string)=>{
    if(!busca.current)return;
    if(relogio.current!=null)clearTimeout(relogio.current);
    if(searchDelay<=0){busca.current(v);return}
    relogio.current=setTimeout(()=>{relogio.current=null;busca.current?.(v)},searchDelay);
  };
  const campo=React.useRef<HTMLInputElement|null>(null);
  const escLimpou=React.useRef<string|null>(null); // o texto que o último Esc mandou limpar
  const [temTexto,setTemTexto]=React.useState(()=>String(props.defaultValue??"")!=="");
  const cheio=props.value!==undefined?String(props.value??"")!=="":temTexto;
  const ligarRef=comRef<HTMLInputElement>(el=>{campo.current=el},ref);
  const limpar=()=>{const el=campo.current;if(!el)return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")?.set?.call(el,"");
    el.dispatchEvent(new Event("input",{bubbles:true}));el.focus();};
  // O lote 147: o "x" ENTRA crescendo de 0,5 com a mola firme e saindo de um borrão de `--space-05` (o mesmo do "x" do
  // `Combobox`), quando passa a existir — o que já estava na tela ao carregar não entra; e SAI encolhendo, no tempo curto,
  // escondido do leitor de tela e do clique enquanto sai. Com menos movimento, aparece e some na hora.
  const comX=!!(clearable&&cheio&&!props.disabled&&!props.readOnly);
  const [xSaindo,setXSaindo]=React.useState(false);
  const xRef=React.useRef<HTMLSpanElement|null>(null);
  // a saída é decidida NA RENDERIZAÇÃO (o estado derivado do React): o "x" que sai continua na tela no mesmo quadro
  const [xAntes,setXAntes]=React.useState(comX);
  if(xAntes!==comX){setXAntes(comX);setXSaindo(!comX)}
  const tinhaX=React.useRef(comX);
  React.useLayoutEffect(()=>{
    const era=tinhaX.current;tinhaX.current=comX;
    if(era===comX||!comX)return;
    const b=xRef.current?.querySelector<HTMLElement>(".btn");
    if(!podeAnimar(b)||!jaMexeu())return;
    const firme=molaDoToken(b,"firm"),curto=tempoDaFolha(b,"fast","standard");if(!firme||!curto)return;
    b.animate([{scale:".5"},{scale:"1"}],firme);
    b.animate([{opacity:0,filter:"blur(var(--space-05))"},{opacity:1,filter:"blur(0)"}],curto);
  },[comX]);
  React.useLayoutEffect(()=>{
    if(!xSaindo)return;
    const b=xRef.current?.querySelector<HTMLElement>(".btn");
    const curto=b&&podeAnimar(b)?tempoDaFolha(b,"fast","standard"):null;
    if(!b||!curto){setXSaindo(false);return}
    const a=b.animate([{scale:"1",opacity:1,filter:"blur(0)"},{scale:".5",opacity:0,filter:"blur(var(--space-05))"}],{...curto,fill:"forwards"});
    let vivo=true;a.finished.then(()=>{if(vivo)setXSaindo(false)},()=>{});
    return ()=>{vivo=false;a.cancel()};
  },[xSaindo]);
  return <InputGroup className={cx("search-field",className)} width={width}><InputGroupAddon><Icon name={icon} size={valorBase(size)==="sm"?"sm":undefined}/></InputGroupAddon>
    <Input type="search" size={size} ref={ligarRef} {...props}
      onChange={e=>{escLimpou.current=null;setTemTexto(e.currentTarget.value!=="");onChange?.(e);esperar(e.currentTarget.value);}}
      onBlur={e=>{escLimpou.current=null;onBlur?.(e)}}
      onKeyDown={e=>{onKeyDown?.(e);if(e.defaultPrevented)return;
        // só leitura não se limpa (também não tem o "x"): o Esc segue para quem está em volta
        if(e.key==="Escape"&&!e.currentTarget.readOnly){const texto=e.currentTarget.value,limpa=texto!==""&&texto!==escLimpou.current;
          if(limpa||e.repeat){e.preventDefault();e.stopPropagation();}
          if(limpa){limpar();escLimpou.current=texto;}}
        else if(e.key==="Enter"&&onSubmit&&!e.nativeEvent.isComposing){e.preventDefault();onSubmit(e.currentTarget.value);}}}/>
    {(comX||xSaindo)&&<InputGroupAddon side="end" ref={xRef} {...(!comX?{"aria-hidden":true,inert:true}:{})}><IconButton variant="ghost" size="sm" icon="x" label={s.searchClear} tabIndex={-1} onClick={limpar}/></InputGroupAddon>}
  </InputGroup>}
// labelHidden: coluna de seleção de tabela precisa do rótulo POR LINHA para o leitor de
// tela ("Select Analyst"), mas mostrá-lo engorda a coluna. O rótulo continua no DOM, só
// sai da tela (.sr-only) — nunca trocar por aria-label solto num <label> visível vazio.





// NumberField (Lote 1 do BUILDING.md). Um `<input type="number">` cru tem três problemas que
// este resolve, e todos vieram do motor, não de nós: as setas nativas são alvos minúsculos e
// somem no Safari; a roda do mouse altera o valor por acidente sobre o campo focado; e o valor
// digitado não é formatado por locale. O Base UI trata os três.
// A anatomia (menos · campo · mais numa peça só) é a que as referências convergem.
// Fora de propósito: o ScrubArea do Base UI — arrastar o rótulo para variar o número. É gesto
// que ninguém descobre sozinho e que não tem equivalente por teclado.
// `format`/`locale`/`name` são a metade de MOEDA do item L6, e não custaram componente nenhum: o
// comentário acima já dizia que o motor formata por locale, e a nossa casca simplesmente não
// repassava a opção. Medido no `@base-ui/react@1.6.0`: `NumberFieldRoot` aceita
// `format?: Intl.NumberFormatOptions` e `locale?`, e formata no BLUR — que é exatamente o momento
// que a pesquisa de acessibilidade recomenda, e o oposto da máscara ao vivo.
// Com isso, `<NumberField format={{style:"currency",currency:"BRL"}} locale="pt-BR"/>` substitui a
// biblioteca de moeda que um consumidor carrega só para isso. Quem formata é o `Intl` da
// plataforma; a Aurea não escreve formatador de dinheiro, e nem deveria.
// `name` entra junto porque é ele que faz o motor renderizar o input escondido com o valor CRU —
// é a trava do item ("o valor mascarado continua no DOM") entregue pelo motor, e o teste a cobra.
export function NumberField({value,defaultValue,onValueChange,min,max,step,disabled,readOnly,required,label,id,name,format,locale,className,scrubbable,scrubDirection,size,"aria-invalid":invalido,"aria-labelledby":rotuladoPor,"aria-describedby":descritoPor}:{value?:number|null;defaultValue?:number;onValueChange?:(v:number|null)=>void;min?:number;max?:number;step?:number;disabled?:boolean;readOnly?:boolean;required?:boolean;label?:string;id?:string;name?:string;format?:Intl.NumberFormatOptions;locale?:string;className?:string;scrubbable?:boolean;scrubDirection?:"horizontal"|"vertical";
  /** O inválido (0.67.0): o grupo fica vermelho como os outros campos e o leitor de tela ouve "inválido". Dentro de um
   *  `Field` com `error`, chega sozinho. Vai para o campo de texto do meio. */
  "aria-invalid"?:boolean|"true"|"false";
  /** A ligação ao rótulo e à frase de fora (0.68.0): dentro de um `Field`, chega sozinha. Vai para o campo de texto do meio. */
  "aria-labelledby"?:string;"aria-describedby"?:string;
  /** O lote 135 (a paridade com o nativo): o degrau do campo — `sm`, `md` (o padrão) ou `lg`, a altura e a letra dos outros
   *  campos. Dentro de um `Field` com `size`, chega sozinho. (O `display` do nativo, o número grande, não tem par na web.) */
  size?:Responsive<FieldSize>;
}){
const s=useAureaStrings();
// o lote 135: os algarismos rolam quando o número muda pelos botões, pelas setas, pela roda ou pelo arrasto
const grupo=React.useRef<HTMLDivElement|null>(null);
const rolo=useNumeroQueRolaNoCampo(grupo);
// o lote 147: segurar o botão acelera, e o toque que passaria do limite faz o número forçar e voltar
const forcar=useNumeroQueForca(grupo);
const apertar=useSegurarQueAcelera(forcar);
const noLimite=(lado:1|-1)=>!!grupo.current?.querySelector(lado>0?".number-field-increment":".number-field-decrement")?.hasAttribute("data-disabled");
const mexeu=React.useContext(MudouNaTela);
return <BaseNumberField.Root id={id} name={name} value={value} defaultValue={defaultValue} onValueChange={(v:number|null,d:{reason?:string})=>{rolo.aoMudar(d?.reason);mexeu?.();onValueChange?.(v)}} min={min} max={max} step={step} format={format} locale={locale} disabled={disabled} readOnly={readOnly} required={required} className={cx("number-field",className)}>
{/* o degrau vai no GRUPO (o lote 135): a altura é dele, e as variáveis do degrau não passam de pai para filho */}
<BaseNumberField.Group ref={grupo} className={cx("number-field-group",peleDoEixo("number-field",size))} data-rolling={rolo.rolando||undefined}
  // o botão do limite: o motor o deixa `disabled` (o React não entrega o toque a ele), e o toque sobe até aqui — o número força
  onPointerDown={e=>{const b=(e.target as Element).closest?.(".number-field-button");
    if(e.button||!b||!b.hasAttribute("data-disabled")||disabled||readOnly)return;
    forcar(b.classList.contains("number-field-increment")?1:-1)}}>
{/* ── REPORTADA no merge de 28/08/2026 ─────────────────────────────────────────────────────
    A alça de arrasto vivia na outra linhagem e sumiu quando este arquivo entrou inteiro da
    `main`. A perda foi SILENCIOSA — a conferência comparou NOMES de componente, e
    `NumberField` existe nos dois lados; o que mudou foi o corpo. Quem denunciou foi o gate da
    fronteira do core: `.number-field-scrub` ficou no CSS sem ninguém a emitir.

    `scrubbable` é OPT-IN e SOMA em vez de substituir: os dois botões, as setas e Home/End continuam intactos. O
    arrasto é atalho de PONTEIRO por cima de um caminho que já existe inteiro.
    `aria-hidden` na alça porque ela não é operável por teclado nem por leitor de tela, e
    anunciar um alvo que a tecnologia assistiva não alcança é pior que não anunciar.
    O eixo sai como CLASSE porque o motor não publica atributo para ele — a regra da casa é
    atributo quando o motor publica, classe quando não.
    E o cursor virtual PRECISA de conteúdo: o Pointer Lock esconde o ponteiro do sistema e
    desenha este elemento no lugar; vazio, o arraste fica sem cursor nenhum. */}
{scrubbable&&<BaseNumberField.ScrubArea className={cx("number-field-scrub",scrubDirection==="vertical"&&"number-field-scrub-vertical")} direction={scrubDirection} aria-hidden="true">
  <Icon name="dots-six-vertical" aria-hidden={true}/>
  <BaseNumberField.ScrubAreaCursor className="number-field-scrub-cursor"><Icon name="dots-six-vertical" aria-hidden={true}/></BaseNumberField.ScrubAreaCursor>
</BaseNumberField.ScrubArea>}
{/* 0.32.0: os botões DENTRO do grupo, como o da referência (ver o `.number-field-group`) */}
<BaseNumberField.Decrement className="number-field-button number-field-decrement" aria-label={s.decrement} onPointerDown={apertar(-1)}><Icon name="minus"/></BaseNumberField.Decrement>
<BaseNumberField.Input className="input number-field-input" aria-label={label} aria-labelledby={rotuladoPor} aria-describedby={descritoPor} aria-invalid={invalido}
  onKeyDown={e=>{const lado=e.key==="ArrowUp"||e.key==="PageUp"?1:e.key==="ArrowDown"||e.key==="PageDown"?-1:0;
    if(lado&&!disabled&&!readOnly&&noLimite(lado))forcar(lado)}}/>
<BaseNumberField.Increment className="number-field-button number-field-increment" aria-label={s.increment} onPointerDown={apertar(1)}><Icon name="plus"/></BaseNumberField.Increment>
{rolo.camada}
</BaseNumberField.Group></BaseNumberField.Root>}

// AS OPÇÕES QUE AS PROPS NÃO ALCANÇAM (29/12/2026, o item 15a). Os dois grupos passam `checked`, `name` e o resto aos
// filhos DIRETOS. Com um `Fragment`, um `Stack` ou um componente do app em volta, a opção ficava de fora: nada marcado, o
// app sem aviso, e os dois rádios marcados. O `Radio` e o `Checkbox` são marcação de servidor, sem hook (o contexto não
// serve): o grupo acha o `<input>` no DOM e põe nele a mesma coisa, e ouve o `change` que sobe até ele. Os filhos diretos
// continuam recebendo as props, e o HTML do servidor é o de sempre.
const DA_OPCAO=["name","disabled","required","aria-invalid","aria-describedby"] as const;
/** O que o input tem por conta própria (sem o grupo); `antes`: mexido pela pessoa antes de o React ligar; `nova`: acabou de
 *  aparecer. */
type Proprio=Record<typeof DA_OPCAO[number],string|null>&{antes?:boolean;nova?:boolean};
interface ComoVestir{marcado:(v:string)=>boolean;name?:string;desligado?:boolean;
  /** As opções que disseram `disabled={false}`: o desligado do grupo não as alcança. */
  livres:ReadonlySet<string>;exigido?:boolean;invalido?:boolean;descrito?:string}
function useOpcoesDoGrupo(raiz:React.RefObject<HTMLDivElement|null>,tipo:"radio"|"checkbox",como:ComoVestir,aoEscolher:(v:string,ligado:boolean)=>void){
  const [guarda]=React.useState(()=>({proprios:new WeakMap<Element,Proprio>(),tratados:new WeakSet<Event>(),
    vigia:null as MutationObserver|null,como:null as ComoVestir|null,
    daqui(el:Element){return el.matches(`.${tipo}>input[type="${tipo}"][value]`)
      &&el.closest(tipo==="radio"?'.radio-group,[role="radiogroup"]':".checkbox-group")===raiz.current},
    vestir(mexeu?:boolean,registros:MutationRecord[]=[]){
      const no=raiz.current,como=guarda.como;if(!no||!como)return;
      // o que mudou sem ser por aqui é o que o input tem por conta própria (o app redesenhou a opção)
      for(const r of [...registros,...(guarda.vigia?.takeRecords()??[])]){const p=guarda.proprios.get(r.target as Element),a=r.attributeName as typeof DA_OPCAO[number];
        if(p&&DA_OPCAO.includes(a))p[a]=(r.target as Element).getAttribute(a)}
      const opcoes=[...no.querySelectorAll<HTMLInputElement>("input")].filter(el=>guarda.daqui(el)).map(el=>{
        let p=guarda.proprios.get(el);
        if(!p){p=Object.fromEntries(DA_OPCAO.map(a=>[a,el.getAttribute(a)])) as unknown as Proprio;
          if(el.checked!==el.defaultChecked)p.antes=como.marcado(el.value);
          p.nova=true;
          guarda.proprios.set(el,p)}
        const quer:Record<typeof DA_OPCAO[number],string|null>={name:como.name??p.name,
          disabled:como.desligado&&!como.livres.has(el.value)?"":p.disabled,required:como.exigido?"":p.required,
          "aria-invalid":como.invalido?"true":p["aria-invalid"],"aria-describedby":como.descrito?juntarIds(p["aria-describedby"],como.descrito)??null:p["aria-describedby"]};
        for(const a of DA_OPCAO){const v=quer[a];if(v===null)el.removeAttribute(a);else if(el.getAttribute(a)!==v)el.setAttribute(a,v)}
        return [el,p] as const;
      });
      // só depois de todos os nomes: dar nome a um rádio marcado desmarca os outros do mesmo nome. E escreve mesmo quando já
      // está assim: é pela escrita que o React fica sabendo (o navegador desmarca o rádio vizinho sem passar por ele, e o
      // clique seguinte nele não avisava ninguém)
      for(const [el,p] of opcoes){const quer=como.marcado(el.value);
        // o `reset` do formulário volta ao que a opção mostrava quando apareceu, como o React faz numa opção direta
        if(p.nova){delete p.nova;el.defaultChecked=quer}
        if(!mexeu&&p.antes===quer)continue;
        delete p.antes;el.checked=quer}
      guarda.vigia?.takeRecords();
    },
    depois(e:React.SyntheticEvent){guarda.tratados.add(e.nativeEvent);queueMicrotask(()=>guarda.vestir(true))},
  }));
  React.useLayoutEffect(()=>{
    const no=raiz.current;if(!no)return;
    const Vigia=no.ownerDocument.defaultView?.MutationObserver??MutationObserver;
    const vigia=guarda.vigia=new Vigia(r=>guarda.vestir(false,r));
    vigia.observe(no,{subtree:true,childList:true,attributes:true,attributeFilter:[...DA_OPCAO,"value"]});
    return ()=>{vigia.disconnect();guarda.vigia=null};
  },[guarda,raiz]);
  React.useLayoutEffect(()=>{guarda.como=como;guarda.vestir()});
  return {
    /** A opção direta já avisou o grupo pela prop injetada. */
    jaAvisou:guarda.depois,
    /** O `change` que sobe até o grupo: é daqui o das opções que as props não alcançam. */
    aoMudar(e:React.FormEvent<HTMLDivElement>){const el=e.target as HTMLInputElement;
      if(guarda.tratados.has(e.nativeEvent)||!guarda.daqui(el))return;
      aoEscolher(el.value,el.checked);guarda.depois(e)},
  };
}

// CHECKBOXGROUP (0.32.0) — o grupo de caixas da referência: o rótulo do grupo, a descrição, as caixas
// (16 de espaço antes de cada uma) e o erro no fim. O grupo GUARDA a lista do que está marcado:
// cada `Checkbox` de dentro diz o seu `value`, e o grupo passa a ele o `checked` e o clique — o mesmo
// caminho do `Field`, que injeta no filho em vez de exigir um `Checkbox` especial. O `Checkbox` solto
// continua igual. O grupo é `role="group"` com o nome do rótulo; a descrição e o erro entram no
// `aria-describedby`. Inválido (com `error`), cada caixa recebe `aria-invalid`.
export interface CheckboxGroupProps extends Omit<HTMLAttributes<HTMLDivElement>,"defaultValue"|"onChange">,RefAttributes<HTMLDivElement>{
  label:ReactNode;description?:ReactNode;error?:ReactNode;
  value?:readonly string[];defaultValue?:readonly string[];onValueChange?:(value:string[])=>void;
  /** O `name` de todas as caixas, para o formulário. */
  name?:string;disabled?:boolean;
  /** O asterisco no rótulo, como o `Field`. */
  required?:boolean}
export function CheckboxGroup({label,description,error,value,defaultValue,onValueChange,name,disabled,required,children,className,ref,"aria-describedby":descritoDeFora,...props}:CheckboxGroupProps){
  const auto=React.useId();
  const [proprio,setProprio]=React.useState<readonly string[]>(defaultValue??[]);
  const marcados=value??proprio;
  const trocar=(v:string,ligado:boolean)=>{
    const novo=ligado?[...marcados.filter(x=>x!==v),v]:marcados.filter(x=>x!==v);
    if(value===undefined)setProprio(novo);
    onValueChange?.(novo);
  };
  const idRotulo=`${auto}-label`,idDescricao=description?`${auto}-description`:undefined,idErro=error?`${auto}-error`:undefined;
  const grupo=React.useRef<HTMLDivElement|null>(null);
  const juntar=React.useMemo(()=>comRef<HTMLDivElement>(n=>{grupo.current=n},ref),[ref]);
  const livres=new Set<string>();
  const opcoes=useOpcoesDoGrupo(grupo,"checkbox",{marcado:v=>marcados.includes(v),name,desligado:disabled,livres,invalido:!!error,
    descrito:props["aria-invalid"]?descritoDeFora:undefined},trocar);
  const caixas=React.Children.map(children,filho=>{
    if(!React.isValidElement(filho))return filho;
    const p=filho.props as {value?:unknown;onChange?:(e:React.ChangeEvent<HTMLInputElement>)=>void;disabled?:boolean};
    if(typeof p.value!=="string")return filho;
    const v=p.value;
    if(p.disabled===false)livres.add(v);
    return React.cloneElement(filho as ReactElement<Record<string,unknown>>,{checked:marcados.includes(v),name:name??(filho.props as {name?:string}).name,
      disabled:p.disabled??disabled,...(error?{"aria-invalid":true}:null),
      // o erro que veio do `Form` (o inválido de fora): a frase também é lida na opção que recebe o foco
      ...(props["aria-invalid"]&&descritoDeFora?{"aria-describedby":juntarIds((p as {"aria-describedby"?:string})["aria-describedby"],descritoDeFora)}:null),
      onChange:(e:React.ChangeEvent<HTMLInputElement>)=>{opcoes.jaAvisou(e);p.onChange?.(e);trocar(v,e.currentTarget.checked)}});
  });
  return <div ref={juntar} role="group" aria-labelledby={idRotulo} aria-describedby={juntarIds(idDescricao,idErro,descritoDeFora)}
    className={cx("checkbox-group",className)} {...props} onChange={e=>{opcoes.aoMudar(e);(props as HTMLAttributes<HTMLDivElement>).onChange?.(e)}}>
    <span className="label" id={idRotulo}><span>{label}{required?<span className="label-required" aria-hidden="true">*</span>:null}</span></span>
    {description&&<span className="field-description" id={idDescricao}>{description}</span>}
    {caixas}
    {error&&<span className="field-error" id={idErro}>{error}</span>}
  </div>;
}

// RADIOGROUP (15/10/2026, o Victor: "A, B, C, pode") — o grupo de opções da referência, na web. O nativo já tinha
// `RadioGroup` e `RadioGroup.Item`; aqui os mesmos nomes de prop (`value`, `onValueChange`, `orientation`, `disabled`,
// `invalid`), e o molde do `CheckboxGroup` da casa: o rótulo do grupo, a descrição, as opções (16 antes de cada uma, ou
// 16 entre elas na horizontal) e o erro no fim. As opções são o `Radio` de sempre (`RadioGroup.Item` é ele): botões de
// opção NATIVOS com o mesmo `name`, então o Tab entra na escolhida e as setas andam e escolhem — do navegador. O grupo
// é `role="radiogroup"` com o nome do rótulo; a descrição e o erro entram no `aria-describedby`.
export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLDivElement>,"defaultValue"|"onChange">,RefAttributes<HTMLDivElement>{
  label:ReactNode;
  /** O nome sai da tela e fica para o leitor de tela, como no `Checkbox` (a fileira de controles da vitrine da referência). */
  labelHidden?:boolean;description?:ReactNode;error?:ReactNode;
  value?:string;defaultValue?:string;onValueChange?:(value:string)=>void;
  /** O `name` de todas as opções, para o formulário. Sem ele, um nome próprio do grupo. */
  name?:string;disabled?:boolean;
  /** Pinta todas as opções de erro, como o `invalid` do nativo. Com `error`, já vale. */
  invalid?:boolean;
  /** `vertical` (o padrão) ou `horizontal`, como a referência e o nativo. */
  orientation?:"vertical"|"horizontal";
  /** O asterisco no rótulo, como o `Field`. */
  required?:boolean;
  /** `card` faz de cada opção um cartão inteiro — o cartão de escolha, o mesmo nome do nativo (CHK-01). O escolhido sobe com
   *  sombra. O site B (aprovado pela bancada em 01/11/2026). */
  variant?:"list"|"card";
  /** Onde fica a bolinha: `start` (o padrão) ou `end`, no fim da linha (o lote 130, 01/12/2026 — o valor do nativo). `none`
   *  tira a bolinha — só no `card`, em que o cartão inteiro já mostra a escolha. */
  indicatorPlacement?:"start"|"end"|"none"}
export function RadioGroup({label,labelHidden,description,error,value,defaultValue,onValueChange,name,disabled,invalid,orientation="vertical",required,variant="list",indicatorPlacement="start",children,className,ref,"aria-describedby":descritoDeFora,...props}:RadioGroupProps){
  const auto=React.useId();
  const [proprio,setProprio]=React.useState<string|undefined>(defaultValue);
  const escolhido=value??proprio;
  const escolher=(v:string,ligado:boolean)=>{if(!ligado)return;if(value===undefined)setProprio(v);onValueChange?.(v)};
  // O lote 148: na lista, a linha escolhida tem o destaque (o fundo suave, do CSS), e ele DESLIZA até a nova com a mola
  // firme. O cartão de escolha não usa: ele sobe (o lote 139).
  const grupo=React.useRef<HTMLDivElement|null>(null);
  // antes do destaque: ele procura o rádio marcado, também o que só o grupo marca no DOM
  const livres=new Set<string>();
  const doDom=useOpcoesDoGrupo(grupo,"radio",{marcado:v=>escolhido===v,name:name??auto,desligado:disabled,livres,exigido:required,
    invalido:!!(error||invalid),descrito:props["aria-invalid"]?descritoDeFora:undefined},escolher);
  useDestaqueDoRadio(grupo,escolhido,variant!=="card");
  const juntar=React.useMemo(()=>comRef<HTMLDivElement>(n=>{grupo.current=n},ref),[ref]);
  const idRotulo=`${auto}-label`,idDescricao=description?`${auto}-description`:undefined,idErro=error?`${auto}-error`:undefined;
  const opcoes=React.Children.map(children,filho=>{
    if(!React.isValidElement(filho))return filho;
    const p=filho.props as {value?:unknown;onChange?:(e:React.ChangeEvent<HTMLInputElement>)=>void;disabled?:boolean};
    if(typeof p.value!=="string")return filho;
    const v=p.value;
    if(p.disabled===false)livres.add(v);
    return React.cloneElement(filho as ReactElement<Record<string,unknown>>,{checked:escolhido===v,name:name??auto,required,
      disabled:p.disabled??disabled,...(error||invalid?{"aria-invalid":true}:null),
      // o erro que veio do `Form`: a frase também é lida na opção que recebe o foco
      ...(props["aria-invalid"]&&descritoDeFora?{"aria-describedby":juntarIds((p as {"aria-describedby"?:string})["aria-describedby"],descritoDeFora)}:null),
      onChange:(e:React.ChangeEvent<HTMLInputElement>)=>{doDom.jaAvisou(e);p.onChange?.(e);escolher(v,e.currentTarget.checked)}});
  });
  return <ValorDoGrupoDeRadio.Provider value={escolhido}><div ref={juntar} role="radiogroup" aria-labelledby={idRotulo} aria-describedby={juntarIds(idDescricao,idErro,descritoDeFora)}
    aria-orientation={orientation} aria-required={required||undefined} aria-invalid={error||invalid?true:undefined}
    className={cx("radio-group",orientation==="horizontal"&&"radio-group-horizontal",labelHidden&&"radio-group-bare",
      variant==="card"&&indicatorPlacement==="none"&&"radio-group-indicator-none",indicatorPlacement==="end"&&"radio-group-indicator-end",className)} {...props}
    onChange={e=>{doDom.aoMudar(e);(props as HTMLAttributes<HTMLDivElement>).onChange?.(e)}}>
    <span className={cx("label",labelHidden&&"sr-only")} id={idRotulo}><span>{label}{required?<span className="label-required" aria-hidden="true">*</span>:null}</span></span>
    {description&&<span className="field-description" id={idDescricao}>{description}</span>}
    {variant==="card"?<div className="radio-group-cards">{opcoes}</div>:orientation==="horizontal"?<div className="radio-group-items">{opcoes}</div>:opcoes}
    {error&&<span className="field-error" id={idErro}>{error}</span>}
  </div></ValorDoGrupoDeRadio.Provider>;
}
/** O escolhido, para o `RadioGroup.Item` embrulhado: sem ele, o ícone não enchia. */
const ValorDoGrupoDeRadio=React.createContext<string|undefined>(undefined);
/** A opção do grupo: o `Radio`, como o `RadioGroup.Item` do nativo. Com `icon` (o lote 139, 03/12/2026 — o mesmo nome do
 *  nativo), o desenho vem colado ANTES do nome, decorativo (o nome já diz o que a opção é), na forma cheia quando a opção
 *  está escolhida (ADR-0053). Sem `icon`, é o `Radio` de sempre. */
export type RadioGroupItemProps=React.ComponentProps<typeof Radio>&{
  /** O desenho antes do nome, como o prefixo do item de lista. Cheio quando escolhido. */
  icon?:AureaIcon};
function ItemDoGrupoDeRadio({icon,label,...props}:RadioGroupItemProps){
  const escolhido=React.useContext(ValorDoGrupoDeRadio);
  if(icon==null)return <Radio label={label} {...props}/>;
  const marcado=props.checked??(escolhido!==undefined&&props.value===escolhido);
  return <Radio label={<span className="radio-icon-label"><Icon name={icon} size="lg" weight={marcado?"fill":"regular"}/>{label}</span>} {...props}/>;
}
RadioGroup.Item=ItemDoGrupoDeRadio;

// LISTBOX (0.32.0) — a lista de opções da referência, solta (não dentro de um Select): itens com
// rótulo, descrição e ícone, SEÇÕES com título, e escolha de nenhum, um ou vários. O motor da Aurea só
// tem a lista DENTRO do Select, do Combobox e do Menu, então o teclado é nosso, pelo padrão do APG
// para listbox: um ponto de Tab só (o item ativo), setas para cima e para baixo, Home e End, Espaço e
// Enter escolhem (em `multiple`, ligam e desligam), e a primeira letra pula para o item que começa com
// ela. Item desligado é pulado pelas setas e não escolhe. Sem escolha (`selectionMode="none"`), Enter
// e clique chamam `onAction` — é a lista de ações.
// A pele é a dela: recheio de 4, 4 entre itens, item de 36 com 8 dos lados e 6 em cima e embaixo,
// vão 12, o visto de 16 no fim do escolhido; o canto é o nosso — o item é cápsula.
export interface ListBoxItem{id:string;label:ReactNode;
  /** O texto que a busca pela letra lê, quando o `label` não é texto. */
  textValue?:string;description?:ReactNode;icon?:IconName;disabled?:boolean;
  /** O item de perigo ("Excluir"), na cor de perigo. O mesmo nome do menu. */
  destructive?:boolean;
  /** @deprecated Use `destructive`. Continua valendo; com os dois, vale o `destructive`. */
  danger?:boolean;
  /** O atalho do item ("⌘N"), à direita, como na lista da referência (15/10/2026). Só mostra: quem liga a tecla é o app. */
  kbd?:string}
export interface ListBoxSection{title:ReactNode;items:readonly ListBoxItem[]}
export type ListBoxSelectionMode="none"|"single"|"multiple";
export interface ListBoxProps extends Omit<HTMLAttributes<HTMLDivElement>,"defaultValue"|"onChange">{
  /** O nome da lista para o leitor de tela. */
  label:string;
  items:readonly (ListBoxItem|ListBoxSection)[];
  selectionMode?:ListBoxSelectionMode;
  value?:readonly string[];defaultValue?:readonly string[];onValueChange?:(value:string[])=>void;
  /** Sem escolha: o item foi ativado (Enter, Espaço ou clique). */
  onAction?:(id:string)=>void}
const ehSecao=(x:ListBoxItem|ListBoxSection):x is ListBoxSection=>"items" in x;
const textoDoItem=(it:ListBoxItem)=>it.textValue??(typeof it.label==="string"?it.label:"");
export function ListBox({label,items,selectionMode="single",value,defaultValue,onValueChange,onAction,className,...props}:ListBoxProps){
  const auto=React.useId();
  const [proprio,setProprio]=React.useState<readonly string[]>(defaultValue??[]);
  const escolhidos=value??proprio;
  const todos=React.useMemo(()=>items.flatMap(x=>ehSecao(x)?x.items:[x]),[items]);
  const habilitados=todos.filter(it=>!it.disabled);
  const [ativo,setAtivo]=React.useState<string|undefined>(undefined);
  // O item que recebe o Tab: o ativo, se AINDA está na lista e ligado (o app tira itens, a busca filtra); senão o primeiro
  // escolhido; senão o primeiro habilitado.
  const alvo=(habilitados.some(it=>it.id===ativo)?ativo:undefined)??habilitados.find(it=>escolhidos.includes(it.id))?.id??habilitados[0]?.id;
  const refs=React.useRef(new Map<string,HTMLDivElement>());
  // O lote 140: o visto da opção que PASSA a escolhida se desenha (não ao carregar).
  const raiz=React.useRef<HTMLDivElement>(null);useVistoQueSeDesenha(raiz,".list-box-item-indicator");
  // O item COM o foco que some da lista (excluído, ou movido pelo app) deixaria o foco no corpo da página, e o Tab
  // seguinte pularia a lista: o foco volta a ele, ou vai ao item do Tab, sem rolar a página. Só se ninguém mais o tem.
  const comFocoAqui=React.useRef<string|null>(null);
  React.useLayoutEffect(()=>{
    const id=comFocoAqui.current,lista=raiz.current;if(id===null||!lista)return;
    const dono=(lista.getRootNode() as Document|ShadowRoot).activeElement;
    if(dono&&dono!==lista.ownerDocument.body)return;
    comFocoAqui.current=null;
    (refs.current.get(id)??(alvo===undefined?undefined:refs.current.get(alvo)))?.focus({preventScroll:true});
  });
  const focar=(id:string|undefined)=>{if(!id)return;setAtivo(id);refs.current.get(id)?.focus()};
  const escolher=(it:ListBoxItem)=>{
    if(it.disabled)return;
    if(selectionMode==="none"){onAction?.(it.id);return}
    const ja=escolhidos.includes(it.id);
    const novo=selectionMode==="multiple"?(ja?escolhidos.filter(x=>x!==it.id):[...escolhidos,it.id]):[it.id];
    if(value===undefined)setProprio(novo);
    onValueChange?.(novo);
    onAction?.(it.id);
  };
  const aoTeclar=(e:React.KeyboardEvent<HTMLDivElement>,it:ListBoxItem)=>{
    const i=habilitados.findIndex(x=>x.id===it.id);
    if(e.key==="ArrowDown"){e.preventDefault();focar(habilitados[Math.min(i+1,habilitados.length-1)]?.id)}
    else if(e.key==="ArrowUp"){e.preventDefault();focar(habilitados[Math.max(i-1,0)]?.id)}
    else if(e.key==="Home"){e.preventDefault();focar(habilitados[0]?.id)}
    else if(e.key==="End"){e.preventDefault();focar(habilitados[habilitados.length-1]?.id)}
    else if(e.key===" "||e.key==="Enter"){e.preventDefault();escolher(it)}
    else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      // a primeira letra: o próximo item, depois do atual, que começa com ela (e dá a volta)
      const letra=e.key.toLocaleLowerCase();
      const ordem=[...habilitados.slice(i+1),...habilitados.slice(0,i+1)];
      const achou=ordem.find(x=>textoDoItem(x).toLocaleLowerCase().startsWith(letra));
      if(achou){e.preventDefault();focar(achou.id)}
    }
  };
  // O `id` do HTML é pela POSIÇÃO, e não pelo `id` do app: com um espaço ("Plano anual"), o `aria-describedby` virava dois
  // nomes que não existem, e a opção perdia a explicação.
  let posicao=0;
  const item=(it:ListBoxItem)=>{
    const escolhido=selectionMode!=="none"&&escolhidos.includes(it.id);
    const idDesc=it.description?`${auto}-d${posicao++}`:undefined;
    return <div key={it.id} ref={n=>{if(n)refs.current.set(it.id,n);else refs.current.delete(it.id)}}
      role="option" aria-selected={selectionMode==="none"?undefined:escolhido} aria-disabled={it.disabled||undefined} aria-describedby={idDesc}
      tabIndex={it.id===alvo?0:-1} className={cx("list-box-item",(it.destructive??it.danger)&&"list-box-item-danger")}
      onClick={()=>{if(!it.disabled){setAtivo(it.id);escolher(it)}}} onKeyDown={e=>aoTeclar(e,it)}
      onFocus={()=>{comFocoAqui.current=it.id;setAtivo(it.id)}} onBlur={()=>{comFocoAqui.current=null}}>
      {it.icon&&<Icon name={it.icon}/>}
      <span className="list-box-item-text"><span className="list-box-item-label">{it.label}</span>
        {it.description&&<span className="list-box-item-description" id={idDesc}>{it.description}</span>}</span>
      {it.kbd&&<Kbd className="list-box-item-kbd">{it.kbd}</Kbd>}
      {escolhido&&<Icon name="check" className="list-box-item-indicator"/>}
    </div>;
  };
  return <div ref={raiz} role="listbox" aria-label={label} aria-multiselectable={selectionMode==="multiple"||undefined} className={cx("list-box",className)} {...props}>
    {items.map((x,i)=>ehSecao(x)
      ?<div key={`s${i}`} role="group" aria-labelledby={`${auto}-s${i}`} className="list-box-section">
        <span className="list-box-section-title" id={`${auto}-s${i}`} role="presentation">{x.title}</span>
        {x.items.map(item)}</div>
      :item(x))}
  </div>;
}

// TAGGROUP (0.32.0) — o grupo de etiquetas da referência: as etiquetas numa fila que quebra, com rótulo,
// descrição e erro; escolha de nenhuma, uma ou várias; e o X de tirar. O motor da Aurea não tem
// etiqueta, então o teclado é nosso, no desenho dela: um ponto de Tab só para o grupo (a etiqueta
// ativa), as setas andam entre as etiquetas, Home e End vão às pontas, e Delete ou Backspace tiram a
// etiqueta ativa (o X é para o mouse e não entra no Tab). Com escolha, cada etiqueta é um botão que
// liga e desliga (`aria-pressed`) num `group`; sem escolha, é uma lista, e o foco anda pelos X.
// A pele é a dela — 24 de altura (sm 20, lg 32), 8 dos lados, letra de 12 peso médio, 6 entre as
// etiquetas, a escolhida no clarinho —; o canto é o nosso, a cápsula.
export type TagGroupSelectionMode="none"|"single"|"multiple";
export type TagSize="sm"|"md"|"lg";
export type TagVariant="default"|"surface";
export interface TagItem{id:string;label:ReactNode;
  /** O texto do nome do X ("Remover Design"), quando o `label` não é texto. */
  textValue?:string;icon?:IconName;disabled?:boolean}
export interface TagGroupProps{
  /** O nome do grupo. `labelHidden` o tira da tela e deixa para o leitor de tela. */
  label:ReactNode;labelHidden?:boolean;description?:ReactNode;
  /** A frase de erro. O mesmo nome do `Field` e do `RadioGroup`. */
  error?:ReactNode;
  /** @deprecated Use `error`. Continua valendo; com os dois, vale o `error`. */
  errorMessage?:ReactNode;
  items:readonly TagItem[];
  selectionMode?:TagGroupSelectionMode;
  selectedKeys?:readonly string[];defaultSelectedKeys?:readonly string[];onSelectionChange?:(keys:string[])=>void;
  /** Com ele, cada etiqueta ganha o X, e Delete/Backspace tiram a ativa. */
  onRemove?:(ids:string[])=>void;
  size?:TagSize;variant?:TagVariant;className?:string;id?:string}
const textoDaEtiqueta=(it:TagItem)=>it.textValue??(typeof it.label==="string"?it.label:"");
export function TagGroup({label,labelHidden,description,error,errorMessage:errorMessageAntigo,items,selectionMode="none",selectedKeys,defaultSelectedKeys,onSelectionChange,onRemove,size="md",variant="default",className,id}:TagGroupProps){
  const errorMessage=error??errorMessageAntigo;
  const s=useAureaStrings();
  const auto=React.useId();
  const [proprio,setProprio]=React.useState<readonly string[]>(defaultSelectedKeys??[]);
  const escolhidos=selectedKeys??proprio;
  const escolhe=selectionMode!=="none";
  const habilitadas=items.filter(it=>!it.disabled);
  const [ativa,setAtiva]=React.useState<string|undefined>(undefined);
  const alvo=(ativa&&habilitadas.some(it=>it.id===ativa)?ativa:undefined)??habilitadas[0]?.id;
  const refs=React.useRef(new Map<string,HTMLButtonElement>());
  const focar=(id:string|undefined)=>{if(!id)return;setAtiva(id);refs.current.get(id)?.focus()};
  const escolher=(it:TagItem)=>{
    if(!escolhe||it.disabled)return;
    const ja=escolhidos.includes(it.id);
    const novo=selectionMode==="multiple"?(ja?escolhidos.filter(x=>x!==it.id):[...escolhidos,it.id]):(ja?[]:[it.id]);
    if(selectedKeys===undefined)setProprio(novo);
    onSelectionChange?.(novo);
  };
  const tirar=(it:TagItem)=>{
    if(!onRemove||it.disabled)return;
    // o foco vai para a vizinha (a seguinte; na última, a anterior), e não se perde no documento
    const i=habilitadas.findIndex(x=>x.id===it.id);
    const vizinha=habilitadas[i+1]??habilitadas[i-1];
    onRemove([it.id]);
    if(vizinha)requestAnimationFrame(()=>focar(vizinha.id));
  };
  const aoTeclar=(e:React.KeyboardEvent<HTMLButtonElement>,it:TagItem)=>{
    const i=habilitadas.findIndex(x=>x.id===it.id);
    const rtl=getComputedStyle(e.currentTarget).direction==="rtl";
    const frente=rtl?"ArrowLeft":"ArrowRight", tras=rtl?"ArrowRight":"ArrowLeft";
    if(e.key===frente||e.key==="ArrowDown"){e.preventDefault();focar(habilitadas[Math.min(i+1,habilitadas.length-1)]?.id)}
    else if(e.key===tras||e.key==="ArrowUp"){e.preventDefault();focar(habilitadas[Math.max(i-1,0)]?.id)}
    else if(e.key==="Home"){e.preventDefault();focar(habilitadas[0]?.id)}
    else if(e.key==="End"){e.preventDefault();focar(habilitadas[habilitadas.length-1]?.id)}
    else if((e.key==="Delete"||e.key==="Backspace")&&onRemove){e.preventDefault();tirar(it)}
  };
  const guardar=(itId:string)=>(n:HTMLButtonElement|null)=>{if(n)refs.current.set(itId,n);else refs.current.delete(itId)};
  const idRotulo=`${auto}-l`, idDesc=description?`${auto}-d`:undefined, idErro=errorMessage?`${auto}-e`:undefined;
  // O lote 139: a etiqueta nova cresce e as que ficam deslizam, quando a lista muda (`useFilaQueAnda`). O lote 148: a nova
  // chega do borrão, de 0,9 (a mesma entrada das etiquetas do `MultiCombobox`), e a tirada ENCOLHE onde estava.
  const fila=React.useRef<HTMLDivElement|null>(null);
  useFilaQueAnda(fila,items.map(it=>it.id).join(""),ENTRADA_DA_ETIQUETA,{saida:true});
  return <div className={cx("tag-group",className)} id={id}>
    <span className={labelHidden?"sr-only":"label"} id={idRotulo}>{label}</span>
    <div role={escolhe?"group":"list"} aria-labelledby={idRotulo} aria-describedby={[idDesc,idErro].filter(Boolean).join(" ")||undefined}
      className="tag-group-list" ref={fila}>
      {items.map(it=>{
        const escolhida=escolhe&&escolhidos.includes(it.id);
        const conteudo=<>{it.icon&&<Icon name={it.icon}/>}<span className="tag-label">{it.label}</span></>;
        const x=onRemove&&<button type="button" className="tag-remove" disabled={it.disabled}
          tabIndex={escolhe?-1:it.id===alvo?0:-1} ref={escolhe?undefined:guardar(it.id)}
          aria-label={`${s.comboboxRemove} ${textoDaEtiqueta(it)}`.trim()}
          onClick={()=>tirar(it)} onKeyDown={escolhe?undefined:e=>aoTeclar(e,it)} onFocus={escolhe?undefined:()=>setAtiva(it.id)}>
          <Icon name="x" weight="bold"/></button>;
        return <EtiquetaDoGrupo key={it.id} id={it.id} role={escolhe?undefined:"listitem"} escolhida={escolhida}
          className={cx("tag",size!=="md"&&`tag-${size}`,variant!=="default"&&`tag-${variant}`)} disabled={it.disabled}>
          {escolhe
            ?<button type="button" className="tag-main" ref={guardar(it.id)} aria-pressed={escolhida} disabled={it.disabled}
              tabIndex={it.id===alvo?0:-1} onClick={()=>{setAtiva(it.id);escolher(it)}} onKeyDown={e=>aoTeclar(e,it)} onFocus={()=>setAtiva(it.id)}>
              {escolhida&&<Icon name="check" weight="bold" className="tag-check"/>}{conteudo}</button>
            :<span className="tag-main">{conteudo}</span>}
          {x}
        </EtiquetaDoGrupo>;
      })}
    </div>
    {description&&<span className="field-description" id={idDesc}>{description}</span>}
    {errorMessage&&<span className="field-error" id={idErro}>{errorMessage}</span>}
  </div>;
}

/** A ETIQUETA (o lote 148): ESCOLHER faz o visto crescer (desenha da esquerda para a direita e cresce de 0,6, como o visto da
 *  lista) e a largura acompanhar com a mola suave — as vizinhas deslizam junto, porque a fila anda com a largura. Desmarcar:
 *  o visto some na hora e a largura volta com a mesma mola. Na primeira montagem, nada se move. */
function EtiquetaDoGrupo({id,role,escolhida,className,disabled,children}:{id:string;role?:"listitem";escolhida:boolean;className:string;disabled?:boolean;children:ReactNode}){
  const ref=React.useRef<HTMLSpanElement|null>(null);
  useLarguraComMola(ref,escolhida);
  const antes=React.useRef(escolhida);
  React.useLayoutEffect(()=>{
    const era=antes.current;antes.current=escolhida;
    const el=ref.current;
    if(!escolhida||era||!jaMexeu()||!podeAnimar(el))return;
    const visto=el.querySelector<SVGElement>(".tag-check");if(!visto)return;
    const abre=tempoDaFolha(el,"slow","emphasized"),firme=molaDoToken(el,"firm");if(!abre||!firme)return;
    visto.animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],abre);
    visto.animate([{scale:".6"},{scale:"1"}],firme);
  },[escolhida]);
  return <span ref={ref} data-fila={id} role={role} className={className} data-selected={escolhida||undefined} data-disabled={disabled||undefined}>{children}</span>;
}

// SLIDER (HER-05, 0.32.0) — o controle deslizante DESENHADO da referência, com o nome e as partes
// dela: rótulo e valor na linha de cima, o trilho com o preenchimento, a alça. Um valor ou DOIS (a
// faixa: passe uma lista), na horizontal ou na vertical, com o número formatado pelo `Intl`
// (`format`/`locale`, como o `NumberField`). Quem faz o comportamento — arrastar, setas, Page
// Up/Down, Home/End, o papel `slider` em cada alça — é o motor que a Aurea já usa; não entra
// dependência nova.
// O `Range` continua: é o do navegador, com o `onChange` de evento (decisão do Victor, 11/10/2026,
// "Slider novo"). Este fala NÚMERO: `onValueChange(valor)`.
// O NOME: o rótulo visível nomeia as alças sozinho (desde a varredura do passo 4, por um id nosso,
// já na marcação — ver abaixo). Com dois valores,
// cada alça precisa do próprio nome ("Mínimo", "Máximo") — `thumbLabels`.
export type SliderOrientation="horizontal"|"vertical";
/** O que os dois modos do Slider têm em comum (o número e a cor). É a base que o leitor da API segue em
 *  `base & (a | b)` — com a união sozinha, ele não acha prop nenhuma (medido no `ColorSwatch`, 13/10/2026). */
export interface SliderBase{
  /** O rótulo. Obrigatório: é o nome das alças. `labelHidden` o tira da tela e deixa para o leitor de tela. */
  label:ReactNode;labelHidden?:boolean;
  orientation?:SliderOrientation;disabled?:boolean;name?:string;
  /** Mostrar o valor ao lado do rótulo. Padrão: sim. */
  showValue?:boolean;
  className?:string;id?:string}
export interface SliderProps<V extends number|readonly number[]=number|readonly number[]> extends SliderBase{
  value?:V;defaultValue?:V;
  /** Chamado a cada passo, com o número (ou a lista, na faixa). */
  onValueChange?:(value:V)=>void;
  /** Chamado ao soltar a alça — o momento de salvar. */
  onValueCommitted?:(value:V)=>void;
  min?:number;max?:number;step?:number;
  /** O passo do Page Up/Down e do Shift + seta. */
  largeStep?:number;
  format?:Intl.NumberFormatOptions;locale?:string;
  /** Com dois valores, o nome de cada alça, na ordem ("Mínimo", "Máximo"). */
  thumbLabels?:readonly string[];
  /** O SLIDER ELÁSTICO (o lote 124): puxar além da ponta estica o trilho como borracha, e ele volta com a força da mão;
   *  a alça incha na mão; a etiqueta do valor sobe sobre a alça e balança com a velocidade. Um valor só, deitado. Com
   *  menos movimento, nada estica nem balança. */
  elastic?:boolean;
  channel?:undefined}
/** A TRILHA DE COR (0.32.0, ADR-0069), variação deste mesmo Slider: com `channel`, ele anda num canal da cor — e o
 *  valor passa a ser a COR (hex), como na referência, para várias trilhas repartirem a mesma. */
export interface SliderColorProps extends SliderBase{
  /** O canal: `hue`, `saturation`, `brightness`, `lightness`, `red`, `green`, `blue` ou `alpha`. */
  channel:ColorChannel;
  /** O espaço de `hue` e `saturation` (`hsb` ou `hsl`); os outros canais já dizem o deles. Padrão: `hsb`. */
  colorSpace?:ColorSpace;
  /** A cor, em hex ou `rgb()`/`hsl()`/`hsb()`. Controlado. */
  value?:string;defaultValue?:string;
  /** Chamado a cada passo, com o hex (`#rrggbb`, ou `#rrggbbaa` com transparência). */
  onValueChange?:(value:string)=>void;
  /** Chamado ao soltar — o momento de salvar. */
  onValueCommitted?:(value:string)=>void}
export function Slider<V extends number|readonly number[]>(props:SliderBase&(SliderProps<V>|SliderColorProps)){
  return props.channel?<SliderDeCor {...props as SliderColorProps}/>:<SliderDeNumero {...props as SliderProps<V>}/>;
}
function SliderDeCor({value,defaultValue,onValueChange,onValueCommitted,...resto}:SliderColorProps){
  const [cor,mudar]=useCor(value,defaultValue,onValueChange,onValueCommitted);
  return <TrilhaDeCor {...resto} cor={cor} onCor={mudar}/>;
}
function SliderDeNumero<V extends number|readonly number[]>({label,labelHidden,value,defaultValue,onValueChange,onValueCommitted,min,max,step,largeStep,orientation="horizontal",disabled,name,format,locale,showValue=true,thumbLabels,elastic,className,id}:SliderProps<V>){
  // Quantas alças: tantas quantos valores houver (a faixa é uma lista).
  const atual=value??defaultValue;
  const alcas=Array.isArray(atual)?atual.length:1;
  // O NOME DA ALÇA SAI NA MARCAÇÃO. O motor liga o `<input>` de cada alça ao rótulo por um id que ele
  // só conhece DEPOIS de montar — no HTML do servidor (e no catálogo, que é HTML parado) as alças saíam
  // sem nome, e o axe do catálogo acusou as cinco. O `Slider.Label` do motor não aceita id, então o
  // rótulo é um `<div>` nosso, com id, que nomeia o grupo e cada alça — o nome já vem no HTML. E o desligado vai também para o grupo (`aria-disabled`): o motor só marca o `<input>`, e a
  // letra esmaecida do rótulo e do valor era lida como texto de contraste baixo, e não como peça desligada.
  const idDoRotulo=React.useId();
  const elastico=!!elastic&&alcas===1&&orientation==="horizontal"&&!disabled;
  const raiz=React.useRef<HTMLDivElement|null>(null);
  useSliderElastico(raiz,elastico);
  // ── O SLIDER COM VIDA (o lote 148, o kit): no clique no trilho a alça vai até lá com a mola; com a alça na ponta, a tecla
  // que a mandaria além a faz forçar e voltar; a bolha do valor sobe sobre a alça na mão ou no foco do teclado; os números
  // do valor rolam quando ele muda de uma vez (tecla, clique) — no arrasto, o número acompanha o dedo, sem rolo; e, ao
  // SOLTAR jogando (o gesto rápido, não o ajuste), a alça ainda anda um pouco, com a mola suave, até o passo mais perto.
  // O elástico tem os efeitos dele (o lote 124) e não usa o impulso, a força e a bolha.
  useSaltoComMola(raiz,!disabled);
  useForcaNoLimite(raiz,!elastico&&!disabled);
  // O valor guardado AQUI quando o app não o controla: o impulso precisa movê-lo depois de a mão sair.
  const controlado=value!==undefined;
  // O de partida é o do motor: `defaultValue`, ou o mínimo (o `min`, que no motor nasce 0).
  const [interno,setInterno]=React.useState<number|readonly number[]>(()=>(defaultValue as number|readonly number[]|undefined)??min??0);
  const atualV=(controlado?value:interno) as number|readonly number[]|undefined;
  const vivo=React.useRef(atualV);vivo.current=atualV;
  const mexeu=React.useContext(MudouNaTela);
  const mudar=(v:number|readonly number[])=>{if(!controlado)setInterno(v);mexeu?.();onValueChange?.(v as V)};
  const [arrastando,setArrastando]=React.useState(false);
  const [andando,setAndando]=React.useState(false);
  const segurar=React.useRef(false);
  const pararImpulso=React.useRef<(()=>void)|null>(null);
  React.useEffect(()=>()=>pararImpulso.current?.(),[]);
  useImpulso(raiz,alcas===1&&!elastico&&!disabled,(fracao)=>{
    const lo=min??0,hi=max??100,passo=step??1;
    const casas=(String(passo).split(".")[1]??"").length;
    const noPasso=(x:number)=>Math.min(hi,Math.max(lo,Number((lo+Math.round((x-lo)/passo)*passo).toFixed(casas))));
    const de=Number(Array.isArray(vivo.current)?vivo.current[0]:vivo.current??lo);
    const alvo=noPasso(de+fracao*(hi-lo));
    if(!Number.isFinite(de)||alvo===de)return;
    // o motor confirma o valor de quando a mão saiu; quem confirma agora é o fim do impulso
    segurar.current=true;setTimeout(()=>{segurar.current=false},0);
    pararImpulso.current?.();setAndando(true);
    let ultimo=de;
    pararImpulso.current=animarMola(de,alvo,"smooth",(x)=>{const n=noPasso(x);if(n!==ultimo){ultimo=n;mudar(n)}},
      {eps:passo/20,aoFim:()=>{pararImpulso.current=null;setAndando(false);if(ultimo!==alvo)mudar(alvo);mexeu?.();onValueCommitted?.(alvo as V)}});
  });
  const aoApertar=()=>{
    pararImpulso.current?.();pararImpulso.current=null;setAndando(false);setArrastando(true);
    const solta=()=>{setArrastando(false);document.removeEventListener("pointerup",solta);document.removeEventListener("pointercancel",solta)};
    document.addEventListener("pointerup",solta);document.addEventListener("pointercancel",solta);
  };
  const rolar=!arrastando&&!andando;
  return <BaseSlider.Root ref={raiz} id={id} name={name} aria-labelledby={idDoRotulo} aria-disabled={disabled||undefined} value={atualV} defaultValue={undefined}
    onValueChange={(v:unknown)=>mudar(v as number|readonly number[])} onValueCommitted={(v:unknown)=>{if(segurar.current){segurar.current=false;return}mexeu?.();onValueCommitted?.(v as V)}}
    onPointerDown={aoApertar}
    min={min} max={max} step={step} largeStep={largeStep} orientation={orientation} disabled={disabled} format={format} locale={locale}
    className={cx("slider",elastico&&"slider-elastic",className)}>
    <div id={idDoRotulo} className={labelHidden?"sr-only":"slider-label"}>{label}</div>
    {showValue&&<BaseSlider.Value className="slider-output">{(f:readonly string[])=>{const t=f.join(" – ");return rolar?<NumeroQueRola>{t}</NumeroQueRola>:t}}</BaseSlider.Value>}
    <BaseSlider.Control className="slider-control">
      <BaseSlider.Track className="slider-track">
        <BaseSlider.Indicator className="slider-fill"/>
        {Array.from({length:alcas},(_,i)=><BaseSlider.Thumb key={i} index={i} className="slider-thumb" getAriaLabel={thumbLabels?()=>thumbLabels[i]??"":undefined} aria-labelledby={thumbLabels?undefined:idDoRotulo}>
          {/* A BOLHA do valor (o lote 148): só desenho, escondida do leitor de tela — quem diz o valor é a alça. */}
          {!elastico&&<BaseSlider.Value className="slider-bubble" aria-hidden="true">{(f:readonly string[])=>f[i]??""}</BaseSlider.Value>}
        </BaseSlider.Thumb>)}
      </BaseSlider.Track>
      {elastico&&<BaseSlider.Value className="slider-tag" aria-hidden="true"/>}
    </BaseSlider.Control>
  </BaseSlider.Root>;
}

// ColorArea (0.32.0, ADR-0069): a peça interna `AreaDeCor` mora no TOPO do arquivo, antes do primeiro export —
// auxiliar entre exports entra na fatia de outro componente (regra do check 22).
export interface ColorAreaProps{
  /** A cor, em hex ou `rgb()`/`hsl()`/`hsb()`. Controlado. */
  value?:string;
  /** A cor de partida quando você não controla. Padrão: branco. */
  defaultValue?:string;
  /** Chamado a cada passo, com o hex (`#rrggbb`, ou `#rrggbbaa` com transparência). */
  onValueChange?:(value:string)=>void;
  /** Chamado ao soltar o ponteiro e a cada tecla — o momento de salvar. */
  onValueCommitted?:(value:string)=>void;
  /** O espaço de cor da área: `hsb` (o padrão), `hsl` ou `rgb`. */
  colorSpace?:ColorSpace;
  /** O canal do eixo de lado. Padrão: saturação (HSB e HSL) ou vermelho (RGB). A área não tem alfa. */
  xChannel?:Exclude<ColorChannel,"alpha">;
  /** O canal do eixo de cima. Padrão: brilho (HSB), luminosidade (HSL) ou verde (RGB). */
  yChannel?:Exclude<ColorChannel,"alpha">;
  /** Pontinhos por cima da área, como na referência — ajudam a ver a posição. */
  showDots?:boolean;
  disabled?:boolean;
  /** Vai no formulário como hex. */
  name?:string;
  id?:string;className?:string;
  "aria-label"?:string;"aria-labelledby"?:string;"aria-describedby"?:string}
const EIXOS_PADRAO:Record<ColorSpace,[ColorChannel,ColorChannel]>={hsb:["saturation","brightness"],hsl:["saturation","lightness"],rgb:["red","green"]};
export function ColorArea({value,defaultValue,onValueChange,onValueCommitted,colorSpace,xChannel,yChannel,...resto}:ColorAreaProps){
  const [cor,mudar]=useCor(value,defaultValue,onValueChange,onValueCommitted);
  const space=espacoDosCanais(colorSpace,...[xChannel,yChannel].filter((c):c is Exclude<ColorChannel,"alpha">=>!!c));
  const [x,y]=[xChannel??EIXOS_PADRAO[space][0],yChannel??EIXOS_PADRAO[space][1]];
  return <AreaDeCor {...resto} cor={cor} onCor={mudar} space={space} x={x} y={y}/>;
}

// ColorField (0.32.0, ADR-0069 — o Victor, 14/10/2026: "Pode, componente novo") — o campo de cor da referência: o
// `InputGroup` com a amostra na frente e o `Input` da Aurea (as mesmas peles: `size`, `variant`), como o
// `SearchField`. Dentro do `Field`, o rótulo, a descrição e o erro são os dele. Dois modos, como na referência:
//   • o CÓDIGO (o padrão): aceita hex, `rgb()`, `hsl()` e `hsb()`; vale no Enter ou ao sair do campo (como o
//     código do `ColorPicker`); texto que não é cor VOLTA ao de antes; texto vazio LIMPA (avisa com "").
//   • UM CANAL (`channel`): o número do canal, na faixa dele, com as setas, Page Up/Down e Home/End — anunciado
//     como campo numérico (`spinbutton`), com o valor escrito ("208°", "80%").
// Dentro de um `ColorPicker`, sem valor próprio, ele reparte a cor do seletor.
export interface ColorFieldProps{
  /** A cor, em hex ou `rgb()`/`hsl()`/`hsb()`; `""` é o campo vazio. Controlado. */
  value?:string;
  /** A cor de partida quando você não controla. Sem ela, o campo começa vazio. */
  defaultValue?:string;
  /** Chamado ao confirmar (Enter ou sair do campo) e a cada tecla no canal, com o hex — ou `""`, ao limpar. */
  onValueChange?:(value:string)=>void;
  /** Chamado junto do `onValueChange` — o momento de salvar. */
  onValueCommitted?:(value:string)=>void;
  /** Um canal só, no lugar do código: `hue`, `saturation`, `brightness`, `lightness`, `red`, `green`, `blue`, `alpha`. */
  channel?:ColorChannel;
  /** O espaço de `hue` e `saturation` no modo canal (`hsb` ou `hsl`). Padrão: `hsb`. */
  colorSpace?:ColorSpace;
  /** A amostra na frente. Padrão: sim no código, não no canal. */
  swatch?:boolean;
  size?:Responsive<FieldSize>;
  /** `secondary` é o fundo neutro, para o campo dentro de um cartão (o mesmo do `Input`). */
  variant?:FieldVariant;
  /** A largura do campo — `"20rem"` ou `"auto"`. Sem ela, 100% da linha, como os outros campos. */
  width?:string;
  disabled?:boolean;readOnly?:boolean;required?:boolean;
  /** Vai no formulário como hex. */
  name?:string;
  placeholder?:string;
  id?:string;className?:string;
  "aria-label"?:string;"aria-labelledby"?:string;"aria-describedby"?:string;"aria-invalid"?:boolean|"true"|"false"}
export function ColorField({value,defaultValue,onValueChange,onValueCommitted,channel,colorSpace,swatch,size,variant,width,disabled,readOnly,required,name,placeholder,id,className,...aria}:ColorFieldProps){
  const s=useAureaStrings();
  const doSeletor=React.useContext(CorDoSeletor);
  const [cor,mudar]=useCor(value===""?undefined:value,defaultValue,onValueChange,onValueCommitted);
  // Vazio: o valor "" de fora, ou sem valor nenhum e ainda não escrito (o campo da referência começa vazio).
  const [escrito,setEscrito]=React.useState(defaultValue!==undefined);
  const vazio=!doSeletor&&(value!==undefined?value==="":!escrito);
  const [rascunho,setRascunho]=React.useState<string|null>(null);
  const canal=channel;
  const space=canal?spaceOf(canal,colorSpace):"hsb";
  const faixa=canal?channelRange(canal):null;
  const v=canal?getChannel(cor,canal,space):0;
  const mostrado=vazio?"":canal?formatChannel(canal,v):corToHex(cor);
  const confirmar=()=>{
    if(rascunho===null)return;
    const t=rascunho.trim();
    setRascunho(null);
    if(t===""){
      if(canal)return;
      setEscrito(false);onValueChange?.("");onValueCommitted?.("");return;
    }
    if(canal){
      const n=Number(t.replace(/[°%\s]/g,"").replace(",","."));
      if(!Number.isFinite(n))return;
      mudar(setChannel(cor,canal,canal==="alpha"&&(n>1||/%/.test(t))?n/100:n,space),true);
      return;
    }
    const nova=parseColor(t);
    if(!nova)return;
    setEscrito(true);
    mudar(corDoTexto(t,cor),true);
  };
  const aoTeclar=(e:React.KeyboardEvent<HTMLInputElement>)=>{
    if(e.key==="Enter"){e.preventDefault();confirmar();return;}
    if(!canal||!faixa||disabled||readOnly)return;
    const passo=e.key==="ArrowUp"?faixa.step:e.key==="ArrowDown"?-faixa.step:e.key==="PageUp"?faixa.page:e.key==="PageDown"?-faixa.page:0;
    const alvo=e.key==="Home"?faixa.min:e.key==="End"?faixa.max:passo?v+passo:null;
    if(alvo===null)return;
    e.preventDefault();
    setRascunho(null);
    mudar(setChannel(cor,canal,Math.round(alvo/faixa.step)*faixa.step,space),true);
  };
  const comAmostra=swatch??!canal;
  return <InputGroup className={className} width={width}>
    {comAmostra&&<InputGroupAddon><ColorSwatch color={vazio?"transparent":corToHex(cor)} size="sm" aria-hidden="true"/></InputGroupAddon>}
    <Input id={id} size={size} variant={variant} value={rascunho??mostrado} placeholder={placeholder} disabled={disabled} readOnly={readOnly}
      required={required} spellCheck={false} autoComplete="off" inputMode={canal?"decimal":undefined}
      role={canal?"spinbutton":undefined} aria-valuenow={canal?v:undefined} aria-valuemin={faixa?.min} aria-valuemax={faixa?.max}
      aria-valuetext={canal?`${formatChannel(canal,v)}, ${colorName(hsbToRgb(cor),s)}`:undefined}
      {...aria} onChange={(e)=>setRascunho(e.target.value)} onBlur={confirmar} onKeyDown={aoTeclar}/>
    {name&&<input type="hidden" name={name} value={vazio?"":corToHex(cor)} disabled={disabled}/>}
  </InputGroup>;
}

// ColorPicker (0.32.0, ADR-0069 — o Victor: "ColorPicker componente") — o seletor de cor da referência: o gatilho
// é a amostra com o nome; a janela traz a área, a trilha do matiz e o CAMPO DO CÓDIGO, que está sempre lá (o
// Victor: "sempre com campo do código e teclado" — baixa visão). Com `swatches`, as amostras também. A variação
// `variant="swatches"` é a "C": a paleta fechada — só as amostras e o código, sem a área e a trilha.
// O CONTEÚDO PODE SER MONTADO (`children`), como na referência ("com campos", "com trilhas"): as peças de cor de
// dentro — `ColorArea`, `Slider` com `channel`, `ColorField` — sem valor próprio repartem a cor do seletor.
// As peças são as da Aurea: a área e a trilha pelas internas (a cor de dentro direto, para o matiz não se perder no
// cinza), o `ColorSwatch` com `options` (com o nome de cada cor na língua do app) e o `InputGroup`.
// O código só vale ao confirmar (Enter ou sair do campo); texto que não é cor volta ao valor de antes.
export interface ColorPickerProps{
  /** O nome, ao lado da amostra no gatilho ("Cor da marca"). Nomeia o gatilho e a janela. */
  label:string;
  /** A cor, em hex ou `rgb()`/`hsl()`/`hsb()`. Controlado. */
  value?:string;
  /** A cor de partida quando você não controla. Padrão: branco. */
  defaultValue?:string;
  /** Chamado a cada passo, com o hex (`#rrggbb`, ou `#rrggbbaa` com transparência). */
  onValueChange?:(value:string)=>void;
  /** Chamado ao soltar, a cada tecla, ao escolher uma amostra e ao confirmar o código — o momento de salvar. */
  onValueCommitted?:(value:string)=>void;
  /** Cores prontas, embaixo da trilha; com `variant="swatches"`, no lugar da área. Hex ou `{color, label}`. */
  swatches?:readonly (string|ColorSwatchOption)[];
  /** `"swatches"`: a paleta fechada — só as amostras e o campo do código. Padrão: `"full"`. */
  variant?:"full"|"swatches";
  /** O conteúdo da janela, montado por quem usa (no lugar do padrão): `ColorArea`, `Slider` com `channel`,
   *  `ColorField` e o que mais couber. As peças de cor sem valor próprio usam a cor do seletor. */
  children?:ReactNode;
  disabled?:boolean;
  /** Vai no formulário como hex. */
  name?:string;
  id?:string;className?:string}
export function ColorPicker({label,value,defaultValue,onValueChange,onValueCommitted,swatches,variant="full",children,disabled,name,id,className,...resto}:ColorPickerProps){
  // a frase de erro, mandada pelo `Field` com `name`; o `aria-invalid` fica de fora: pintaria o rótulo do campo
  const s=useAureaStrings();
  const portal=usePortalContainer();
  const idGrupo=React.useId();
  const [cor,mudar]=useCor(value,defaultValue,onValueChange,onValueCommitted);
  const hex=corToHex(cor),nome=colorName(hsbToRgb(cor),s);
  const amostras=swatches?.map((o)=>{
    const op=typeof o==="string"?{color:o}:o;
    const c=parseColor(op.color);
    return {color:op.color,label:op.label??(c?colorName(hsbToRgb(c),s):op.color)};
  });
  const escolhida=amostras?.find((o)=>{const c=parseColor(o.color);return c!==null&&corToHex(c)===hex;})?.color??"";
  const contexto=React.useMemo(()=>({cor,mudar}),[cor,mudar]);
  // O seletor escuta o teclado e o ponteiro desde que MONTA: a área só monta ao abrir, DEPOIS do clique que abriu, e
  // a primeira abertura com o mouse acendia o anel (medido na bancada em 14/10/2026; o teste abria pelo teclado antes).
  React.useEffect(ouvirModalidade,[]);
  // A JANELA CRESCE DA AMOSTRA (o lote 148, o kit): ao abrir, ela se revela por um recorte que nasce no gatilho, com a mola
  // suave. Com menos movimento, abre como sempre.
  // A janela só existe depois de o motor montá-la (um desenho depois de abrir): quem começa o recorte é o `ref` dela, quando
  // ela entra na página (e o que ele devolve desfaz, quando ela sai).
  const gatilho=React.useRef<HTMLButtonElement>(null);
  const janela=React.useCallback((el:HTMLDivElement|null)=>el?crescerDoGatilho(el,gatilho.current):undefined,[]);
  // O foco fica PRESO na janela (`trap-focus`), como na referência: com quatro peças dentro, o Tab que saía depois
  // do código fechava a janela (medido no navegador). O motor pede um botão de fechar dentro, para o leitor de tela
  // por toque sair; ele fica invisível e fora do Tab — quem usa teclado tem o Esc, e o foco nunca some na tela.
  return <BasePopover.Root modal="trap-focus">
    {/* O nome inteiro no `aria-label`, começando pelo texto que se vê (WCAG 2.5.3): com a cor num texto escondido,
        os navegadores punham um espaço antes da vírgula ("Brand colour , vivid blue") — medido nos três. */}
    <BasePopover.Trigger ref={gatilho} disabled={disabled} id={id} aria-label={`${label}, ${nome}`} aria-describedby={(resto as {"aria-describedby"?:string})["aria-describedby"]} className={cx("color-picker-trigger",className)}>
      <ColorSwatch color={hex} aria-hidden="true"/>
      <span>{label}</span>
    </BasePopover.Trigger>
    {name&&<input type="hidden" name={name} value={hex} disabled={disabled}/>}
    <BasePopover.Portal container={portal}>
      <BasePopover.Positioner className="positioner" side="bottom" align="start" sideOffset={6}>
        <BasePopover.Popup ref={janela} className="popover color-picker-popover" aria-label={label}>
          <CorDoSeletor.Provider value={contexto}>
            {children??<>
              {variant!=="swatches"&&<>
                <AreaDeCor cor={cor} onCor={mudar} space="hsb" x="saturation" y="brightness" aria-label={label}/>
                <TrilhaDeCor cor={cor} onCor={mudar} channel="hue" label={s.colorChannel.hue} labelHidden showValue={false}/>
              </>}
              {amostras&&<ColorSwatch options={amostras} name={`${idGrupo}-amostras`} label={s.colorSwatches} value={escolhida}
                onChange={(e:React.ChangeEvent<HTMLInputElement>)=>mudar(corDoTexto(e.target.value,cor),true)}/>}
              <ColorField aria-label={s.colorHex}/>
            </>}
          </CorDoSeletor.Provider>
          <BasePopover.Close className="sr-only" tabIndex={-1}>{s.close}</BasePopover.Close>
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  </BasePopover.Root>;
}

// OTPField (Lote 1 do BUILDING.md). Um campo por dígito, com o comportamento que ninguém acerta
// à mão: colar o código inteiro distribui pelos campos, Backspace volta um, e o
// `autocomplete="one-time-code"` deixa o iOS oferecer o código do SMS. Tudo do motor.
// Uma referência resolve isto com um pacote npm separado; aqui não entra dependência nova —
// o `@base-ui/react`, que já é a única dependência de runtime da biblioteca, tem `otp-field`.
// `length` é obrigatório de propósito: sem ele o campo não sabe quando está completo.
// CADA caixa leva nome próprio, e não só o grupo. O `catalog-sweep` pegou isto no primeiro
// lote: com `aria-label` só na raiz, o axe acusou `label` em todas as seis — seis campos de
// formulário anônimos. Um leitor de tela anunciaria "editar texto" seis vezes seguidas sem
// dizer qual é qual. O grupo continua nomeado (`role="group"`), que é o que diz para que serve
// o código; o nome de cada caixa é o que diz onde você está.
// 15/10/2026 (o Victor: "A, B, C, pode"), como o campo de código da referência: `groupSize` põe o TRACINHO a cada N
// caixas (o 3 + 3 da vitrine dela; o `Separator` do motor, de 6 × 2), e `variant="secondary"` dá às caixas o fundo
// neutro do `Input` secundário. Sem os dois, a marcação é a de antes.
export function OTPField({length,value,defaultValue,onValueChange,mask,disabled,required,label,id,className,groupSize,variant,"aria-invalid":invalido,"aria-labelledby":rotuladoPor,"aria-describedby":descritoPor}:{length:number;value?:string;defaultValue?:string;onValueChange?:(v:string)=>void;mask?:boolean;disabled?:boolean;required?:boolean;label?:string;id?:string;className?:string;
  /** O tracinho entre os grupos: a cada `groupSize` caixas (3 num código de 6). */
  groupSize?:number;
  /** `secondary`: o fundo neutro do `Input` secundário, para o campo dentro de um cartão. */
  variant?:"primary"|"secondary";
  /** O inválido (0.67.0): cada casa fica vermelha, como na referência, e o leitor de tela ouve "inválido" em cada uma.
   *  Dentro de um `Field` com `error`, chega sozinho. */
  "aria-invalid"?:boolean|"true"|"false";
  /** A ligação ao rótulo e à frase de fora (0.68.0): dentro de um `Field`, chega sozinha. Cada casa SOMA o rótulo ao próprio nome ("Verification code Digit 1"). */
  "aria-labelledby"?:string;"aria-describedby"?:string;
}){
const s=useAureaStrings();
// o id de cada casa: a ligação soma o rótulo de fora ao "Digit n" da própria casa (o `aria-labelledby` lê o `aria-label`
// de quem ele aponta, e o campo pode apontar para si mesmo)
const idCasa=React.useId();
// o lote 135: a letra sobe do borrão na casa dela, colar entra em onda, e o erro que aparece balança a fila uma vez
const raiz=React.useRef<HTMLDivElement|null>(null);
const [atual,setAtual]=React.useState(value??defaultValue??"");
useCasasComVida(raiz,value??atual,mask,invalido===true||invalido==="true");
// o lote 147: o anel do foco desliza de uma casa para a outra
useAnelQueDesliza(raiz);
return <BaseOTPField.Root ref={raiz} id={id} length={length} value={value} defaultValue={defaultValue} onValueChange={(v:string)=>{setAtual(v);onValueChange?.(v)}} mask={mask} disabled={disabled} required={required} role="group" aria-label={label} className={cx("otp-field",className)}>
{/* Duas coisas medidas no Base UI 1.6.0, e as duas custaram uma volta:
    1. O índice de cada campo é do MOTOR, pela ordem no DOM — `index` não é prop.
    2. `aria-label` passado direto no `Input` é DESCARTADO no PRIMEIRO campo (só nele), com ou
       sem rótulo na raiz. Medido: o axe acusou `label` justamente nele. Pelo `render` o
       atributo sobrevive, e todos os outros que o motor injeta (autocomplete=one-time-code,
       pattern, enterKeyHint, tabindex) continuam intactos — conferido no markup emitido. */}
{Array.from({length},(_,i)=><React.Fragment key={i}><BaseOTPField.Input render={<input id={`${idCasa}-${i}`} aria-label={`${s.otpDigit} ${i+1}`} aria-labelledby={rotuladoPor?`${rotuladoPor} ${idCasa}-${i}`:undefined} aria-describedby={descritoPor} aria-invalid={invalido}/>} className={cx("input otp-slot",variant==="secondary"&&"input-secondary")}/>
  {groupSize&&groupSize>0&&(i+1)%groupSize===0&&i<length-1?<BaseOTPField.Separator className="otp-separator"/>:null}</React.Fragment>)}
</BaseOTPField.Root>}
// SegmentedControl — achado M20, fechado na Parte C do PLANO-1.0 em 07/08/2026.
//
// O DEFEITO: era `role="group"` com N botões de `aria-pressed`. Isso descreve N alternâncias
// INDEPENDENTES — cada botão anuncia "pressionado/não pressionado", nada diz que só um pode
// valer, e nunca se ouve "1 de 2". Para escolha única entre poucas opções o padrão APG é
// `radiogroup`, e a diferença é o que o leitor de tela consegue prometer.
// A troca mudou a semântica de um componente publicado, então foi registrada: ADR-0016.
//
// O MOTOR ENTREGA, ENTÃO NÃO ESCREVEMOS (BUILDING.md §1). O `RadioGroup` do Base UI 1.6 traz o
// padrão inteiro: roving tabindex, setas que movem E selecionam, Home/End, e `aria-checked`.
// Escrever isso à mão seria reimplementar um composite que já está testado.
//
// `render={<button type="button"/>}` não é enfeite, e a medição de 07/08 é que disse: o
// `Radio.Root` renderiza um `<span>` por padrão, e a pele da Aurea é `.segmented button`. Sem
// isso o componente perderia a pele inteira — e o check 18 não veria, porque ele olha CLASSE.
// O motor também emite um `<input type="radio">` escondido por item (para envio de formulário);
// ele é `position:fixed` e `aria-hidden`, então não entra no flex nem na árvore de acessibilidade.
//
// E `nativeButton` é o par obrigatório do `render` acima — medido em 11/08/2026. O `Radio.Root`
// declara `nativeButton = false` por padrão (é o valor certo para o `<span>` que ele renderiza
// sozinho), e o `useButton` do motor CONFERE isso no DOM montado, dentro de um efeito: sem esta
// palavra sai um `console.error` do Base UI a cada montagem de CLIENTE. Não no catálogo, que é
// HTML estático — no console de quem INSTALA.
// O DOM foi medido nos dois lados antes da troca. O `role="button"` que a mensagem ameaça NÃO
// aparecia (o `role="radio"` do motor já vencia a fusão); o que muda de fato é o `<input>`
// escondido perder o `id`, que migra para este botão — e migra para o lado certo, porque o botão
// é o rádio e o input é `aria-hidden`. Comportamento idêntico: Enter não seleciona, Espaço
// seleciona, a seta move E seleciona. O que sai é a camada sintética que o motor punha por cima
// da ativação nativa do `<button>`.
//
// `fullWidth` (A5, 06/10/2026): o mesmo nome e o mesmo desenho do nativo — o controle ocupa a
// linha e cada segmento CRESCE a partir do rótulo, sem encolher abaixo dele. É como o grupo
// de botões alternáveis da referência ocupa a linha.
// NAVEGAÇÃO (bloco 1, o 5-A — 23/10/2026): com `href` em TODOS os itens, a cápsula é um <nav> de links — o atual leva
// `aria-current="page"` —, e não um grupo de escolha: ir para outra página é navegação, e o leitor de tela tem de ouvir
// "link", não "opção". É a chave Web | Native do site. `size="sm"`: a cápsula baixa da referência (abas de 24).
// `size="lg"` (44) e `size="xl"` (48) (0.52.1, variação nova aprovada pela imagem em 01/11/2026): as duas chaves do site B.
// `selectedStyle` (ADR-0084, 27/10/2026): a cor do segmento aceso, em seis estilos aprovados pelo Victor em 26/10/2026 —
// `current` (o de sempre, o padrão), `neutral`, `contrast`, `brand`, `ring` e `dot`. Vai como `data-segment-style` na
// cápsula; o mesmo atributo num contêiner (ou no `<html>`) vale para todos os de dentro. O sétimo, `emphasis` (o site B,
// 02/11/2026, a "C" na imagem): a cápsula erguida com a letra do destaque e sem o fio.
export type SegmentedControlSelectedStyle="current"|"neutral"|"contrast"|"brand"|"ring"|"dot"|"emphasis";
// O SITE B (aprovado pela bancada em 01/11/2026, os itens 3 e 8): `items[].icon` (o escolhido troca sozinho para a forma
// cheia), `size="2xl"` (segmento de 48), `wrap` (quebra linha, o trilho com canto 22) e `orientation="vertical"` (em pé).
// `justify` e `disabled` (o lote 130, 01/12/2026 — a paridade com o nativo, E3): onde o controle fica quando cabe na linha
// (`start`, o padrão; `center`; `end`) e o controle inteiro indisponível. Os mesmos nomes do nativo. Com `fullWidth` ele ocupa
// a linha, e o `justify` não tem efeito — como lá.
export type SegmentedControlJustify="start"|"center"|"end";
export function SegmentedControl({items,value,onValueChange,onChange,label,fullWidth,size="md",selectedStyle,wrap,orientation="horizontal",justify="start",disabled,className}:{items:Array<{value:string;label:ReactNode;href?:string;icon?:IconName;
  /** O SELO depois do nome (o lote 148 — a chave de plano do kit: "Economize 20%"). Quando o segmento é o escolhido, o selo
   *  ganha o tom de sucesso e o texto troca para o `selectedBadge` (se houver), só nas letras que mudam. O mesmo nome do
   *  nativo. */
  badge?:string;
  /** O texto do selo quando o segmento está escolhido ("Você economiza R$ 48"). Sem ele, o mesmo `badge`. */
  selectedBadge?:string;
  /** O PREÇO QUE ROLA (o lote 148, a chave de plano): os algarismos do selo GIRAM até o valor novo quando o texto dele muda
   *  ("R$ 708" → "R$ 564"), o mesmo rolo do número do `KPI` — em vez de as letras trocarem. Com menos movimento, de uma vez. */
  rollingBadge?:boolean;
  /** O segmento indisponível (o AUD-1, parte 4 — 22/11/2026): apagado e sem escolha; as setas o pulam, como em todo grupo de
   *  rádio. Com `href`, vira `<button aria-disabled>`, como a linha indisponível do `NavList`. O mesmo nome do nativo. */
  disabled?:boolean}>;value:string;
  /** Chamado com o segmento escolhido. O mesmo nome das outras escolhas. */
  onValueChange?:(v:string)=>void;
  /** @deprecated Use `onValueChange`. Continua valendo; com os dois, rodam os dois. */
  onChange?:(v:string)=>void;label?:string;fullWidth?:boolean;size?:"sm"|"md"|"lg"|"xl"|"2xl";selectedStyle?:SegmentedControlSelectedStyle;wrap?:boolean;orientation?:"horizontal"|"vertical";
  /** Onde o controle fica quando cabe na linha. O mesmo nome do nativo. */
  justify?:SegmentedControlJustify;
  /** Todos os segmentos indisponíveis: apagados e sem escolha. O mesmo nome do nativo. */
  disabled?:boolean;className?:string}){
const s=useAureaStrings();
// S-04 (05/11/2026): o escolhido DESLIZA de um segmento ao outro, em vez de pular (`useDeslize`, no `internal`). Só na
// escolha: com `href` a troca é de página, e a página nova já nasce com o escolhido no lugar.
const fila=React.useRef<HTMLDivElement|null>(null);
useDeslize(fila,".active",value);
const classe=cx("segmented",fullWidth&&"segmented-full",size==="sm"&&"segmented-sm",size==="lg"&&"segmented-lg",size==="xl"&&"segmented-xl",size==="2xl"&&"segmented-2xl",
  wrap&&orientation!=="vertical"&&"segmented-wrap",orientation==="vertical"&&"segmented-vertical",!fullWidth&&justify!=="start"&&`segmented-justify-${justify}`,className);
const selo=(i:{value:string;badge?:string;selectedBadge?:string;rollingBadge?:boolean})=>{
  if(i.badge==null)return null;
  const texto=i.value===value?i.selectedBadge??i.badge:i.badge;
  // o rolo é o do selo (o `SeloQueTroca` com `rola`: o número do `KPI`, e a largura que acompanha)
  return <Badge size="sm" variant={i.value===value?"success":"neutral"} className="segmented-badge">{i.rollingBadge?<SeloQueTroca rola>{texto}</SeloQueTroca>:texto}</Badge>;
};
const miolo=(i:{value:string;label:ReactNode;icon?:IconName;badge?:string;selectedBadge?:string;rollingBadge?:boolean})=>i.icon||i.badge!=null?<>{i.icon&&<Icon name={i.icon} weight={i.value===value?"fill":"regular"}/>}{i.label}{selo(i)}</>:i.label;
if(items.length>0&&items.every(i=>i.href!=null))return <nav className={classe} data-segment-style={selectedStyle} aria-label={label??s.optionsLabel}>{items.map(i=>i.disabled||disabled?<button key={i.value} type="button" aria-disabled="true">{miolo(i)}</button>:<a key={i.value} href={i.href} className={i.value===value?"active":undefined} aria-current={i.value===value?"page":undefined}>{miolo(i)}</a>)}</nav>;
return <BaseRadioGroup ref={fila} className={classe} data-segment-style={selectedStyle} aria-label={label??s.optionsLabel} aria-orientation={orientation==="vertical"?"vertical":undefined} value={value} disabled={disabled} onValueChange={v=>juntarToque(onValueChange,onChange)?.(String(v))}>
{items.map(i=><BaseRadio.Root key={i.value} value={i.value} className={i.value===value?"active":undefined} disabled={i.disabled} nativeButton render={<button type="button"/>}>{miolo(i)}</BaseRadio.Root>)}
</BaseRadioGroup>}


// Combobox básico: input + lista filtrável de item único. O filtro é do Base UI
// (via items + itemToStringLabel). Multi-seleção/async ficam para a Fase 4.
// `description` e `disabled` (o lote 115, 27/11/2026 — a paridade com o nativo, a regra do Victor de 24/11/2026): a segunda
// linha embaixo do rótulo, na letra pequena e na cor de apoio (a do item de menu com explicação, `.menu-item-description`),
// e a opção que não se escolhe. A busca continua olhando só o `label`, como no nativo (`busca.tsx`, R-14).
export interface ComboboxOption{value:string;label:string;
  /** Uma segunda linha embaixo do rótulo, apagada ("Pacote de 1 kg"). O leitor de tela a lê como descrição da opção. */
  description?:string;
  /** A opção aparece apagada e não se escolhe. */
  disabled?:boolean}
// ── AGRUPAMENTO, REPORTADO no merge de 28/08/2026 ───────────────────────────────────────────
// O `Combobox` de seleção única agrupava na outra linhagem e voltou a não agrupar quando este
// arquivo entrou inteiro da `main`. A perda foi silenciosa pelo mesmo motivo do `Tabs` e do
// `NumberField`: a conferência comparou NOMES, e `Combobox` existe nos dois lados.
//
// COMO O MOTOR RECEBE ITEM AGRUPADO — medido lendo o `AriaCombobox` do Base UI 1.6.0, não
// presumido. É a MESMA prop `items`: o tipo é `readonly any[] | readonly Group<any>[]`, e `Group`
// é só `{items: Item[]}` com o resto das chaves livre, então `{label, items}` serve sem
// adaptador. O motor achata para resolver rótulo e seleção, e filtra DENTRO de cada grupo,
// descartando o que ficou vazio e devolvendo `{...grupo, items: filtrados}`. Por isso o que chega
// ao `List` já vem filtrado, e no caso agrupado o que chega é o GRUPO.
//
// O PREDICADO É O DO MOTOR, letra por letra. Havia dois — o dele, que decide o FILTRO, e um
// local, que decidia a MARCAÇÃO — e bastava discordarem para a lista sair com marcação de grupo
// e conteúdo plano. O `typeof === "object" && != null` não é zelo: `"items" in x` LANÇA
// TypeError em primitivo, onde o do motor devolve `false`.
export interface ComboboxOptGroup{label:string;items:ComboboxOption[]}
const ehAgrupado=(items:ComboboxOption[]|ComboboxOptGroup[]):items is ComboboxOptGroup[]=>
  items!=null&&items.length>0&&typeof items[0]==="object"&&items[0]!=null&&"items" in items[0];
// UM renderizador e UMA lista para os dois combobox: duas cópias da mesma árvore é como a
// segunda fica para trás na mudança seguinte.
// A COLUNA DO CHECK EXISTE SEMPRE (A-01, 23/09/2026). O `ItemIndicator` do Base UI não põe
// NADA no DOM quando o item não está escolhido; com um filho só, o texto caía na primeira coluna
// da grade — a de 16px — e quebrava em duas ou três linhas. O invólucro fica montado sempre, como
// o `.menu-mark` do `Menu` já faz, e o indicador aparece e some DENTRO dele.
// Com `description`, o item é o do menu com explicação (`overlays.tsx`): o nome e a explicação em `.menu-item-text`, o nome
// ligado por `aria-labelledby` e a explicação por `aria-describedby` — sem isso o nome da opção seria as duas linhas coladas.
// O DESATIVADO NÃO REAGE AO MOUSE (o mesmo conserto do item da `CommandPalette`, lote 117): o motor acende o item que o
// mouse cruza (o `onMouseMove` da navegação da lista), também o desativado, e o fundo do acendido aparecia. O item desativado
// impede esse passo do motor (`preventBaseUIHandler`, o caminho que o próprio motor oferece). O teclado continua chegando
// nele, e ele não se escolhe.
const semRealceDoMouse=(e:React.MouseEvent&{preventBaseUIHandler?:()=>void})=>e.preventBaseUIHandler?.();
function ComboboxItemComDescricao({item}:{item:ComboboxOption&{description:string}}){const id=React.useId();
  return <BaseCombobox.Item value={item} disabled={item.disabled} onMouseMove={item.disabled?semRealceDoMouse:undefined} className="menu-item combobox-item" aria-labelledby={`${id}-l`} aria-describedby={`${id}-d`}>
  <span className="combobox-check" aria-hidden="true"><BaseCombobox.ItemIndicator><Icon name="check" size="sm"/></BaseCombobox.ItemIndicator></span>
  <span className="menu-item-text"><span id={`${id}-l`}>{item.label}</span><span id={`${id}-d`} className="menu-item-description">{item.description}</span></span>
</BaseCombobox.Item>}
const renderComboboxItem=(item:ComboboxOption)=>item.description!=null&&item.description!==""
  ?<ComboboxItemComDescricao key={item.value} item={item as ComboboxOption&{description:string}}/>
  :<BaseCombobox.Item key={item.value} value={item} disabled={item.disabled} onMouseMove={item.disabled?semRealceDoMouse:undefined} className="menu-item combobox-item">
  <span className="combobox-check" aria-hidden="true"><BaseCombobox.ItemIndicator><Icon name="check" size="sm"/></BaseCombobox.ItemIndicator></span>
  <span>{item.label}</span>
</BaseCombobox.Item>;
const listaCombobox=(items:ComboboxOption[]|ComboboxOptGroup[])=><BaseCombobox.List>
  {ehAgrupado(items)
    ?(group:ComboboxOptGroup)=><BaseCombobox.Group key={group.label} items={group.items} className="combobox-section">
        <BaseCombobox.GroupLabel className="combobox-group-label">{group.label}</BaseCombobox.GroupLabel>
        <BaseCombobox.Collection>{renderComboboxItem}</BaseCombobox.Collection>
      </BaseCombobox.Group>
    :renderComboboxItem}
</BaseCombobox.List>;
// A LISTA COM VIDA (o lote 140, o 1.0-G): a lista do `Combobox` e do `MultiCombobox` usa o que o menu ganhou no lote 137 —
// a marca `data-menu-vida` (a lista cresce de perto do campo com a mola e as opções entram uma depois da outra) e o fundo
// que desliza de opção em opção com o mouse (`useDestaqueQueDesliza`; pelo teclado, pula). E mais duas, só da lista: a
// altura acompanha o filtro com a mola suave (`useAlturaComMola`, pela chave do texto digitado), e o visto da opção que
// passa a escolhida se desenha. O fim da lista (`onEndReached`) mora aqui também: a lista é quem rola.
// A antecedência do fim é a do nativo (`ANTECEDENCIA_DE_PAGINA` do `busca.tsx`, 0,5): meia altura visível antes do fim.
const FIM_DA_LISTA=0.5;
function PopupDoCombobox({texto,quantos,carregando,onEndReached,children}:{texto:string;quantos:number;carregando?:boolean;onEndReached?:()=>void;children:ReactNode}){
  const ref=React.useRef<HTMLDivElement>(null);
  // a altura anda quando o filtro muda, e também quando a resposta da busca do app chega (a lista e o "carregando" mudam)
  useDestaqueQueDesliza(ref);useDestaqueAcompanhaALargura(ref);useVistoQueSeDesenha(ref,".combobox-check > *");
  useAlturaComMola(ref,`${texto}|${quantos}|${carregando?1:0}`);
  // avisa uma vez por fim: só volta a avisar quando a lista cresceu (a página nova chegou)
  const avisado=React.useRef(-1);
  const conferirFim=React.useCallback(()=>{
    const el=ref.current;if(!el||!onEndReached||carregando)return;   // enquanto a busca do app não volta, não pede a próxima página
    if(el.scrollHeight-el.scrollTop-el.clientHeight>el.clientHeight*FIM_DA_LISTA||avisado.current===el.scrollHeight)return;
    avisado.current=el.scrollHeight;onEndReached();
  },[onEndReached,carregando]);
  // como o `FlatList` do nativo: a lista que não enche a altura também chegou ao fim
  React.useLayoutEffect(()=>{if(quantos>0)conferirFim()},[quantos,conferirFim]);
  return <BaseCombobox.Popup ref={ref} className="menu combobox-popup" data-menu-vida="" onScroll={onEndReached?conferirFim:undefined}>{children}</BaseCombobox.Popup>;
}
const quantasOpcoes=(items:ComboboxOption[]|ComboboxOptGroup[])=>ehAgrupado(items)?items.reduce((n,g)=>n+g.items.length,0):items.length;
// A OPÇÃO SE RECONHECE PELO `value`, e não pelo objeto (item 9 da verificação de 27/12/2026): a lista recriada a cada
// desenho, a resposta da busca e a escolha salva são objetos novos da MESMA opção. Sem isto nada aparecia marcado e, no
// `MultiCombobox`, clicar duas vezes punha duas etiquetas iguais.
const mesmaOpcao=(opcao:ComboboxOption,escolhida:ComboboxOption)=>opcao.value===escolhida.value;
// E a escolha escrita na própria linha (`value={{value,label}}`) é um objeto novo a cada desenho, que o motor lia como
// troca: o texto que a pessoa digitava na busca voltava ao rótulo. Enquanto o conteúdo for o mesmo, vale o objeto de
// antes. No `Combobox`, depois de a pessoa escolher ou limpar pelo "x" (`vez`), vale o que o app mandar, para o que ele
// recusou voltar à tela; esvaziar o campo digitando não conta, ou a resposta da busca apagava o que se digita em seguida.
const mesmoConteudo=(a:unknown,b:unknown):boolean=>Object.is(a,b)||(!!a&&!!b&&typeof a==="object"&&typeof b==="object"
  &&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.is((a as Record<string,unknown>)[k],(b as Record<string,unknown>)[k])));
function useMesmaEscolha<T>(valor:T,vez=0):T{
  const [guardada,setGuardada]=React.useState(()=>({valor,vez}));
  const igual=guardada.vez===vez&&(Array.isArray(valor)&&Array.isArray(guardada.valor)
    ?valor.length===guardada.valor.length&&valor.every((v,i)=>mesmoConteudo(v,(guardada.valor as unknown[])[i]))
    :mesmoConteudo(valor,guardada.valor));
  if(igual)return guardada.valor;
  setGuardada({valor,vez});
  return valor;
}
// O NOME DO CAMPO COM A LISTA ABERTA: o motor põe `aria-hidden` em tudo o que está fora dela, também no `<label for>`, e o
// campo ficava sem nome. O `aria-labelledby` vale mesmo apontando para o escondido. O nome que o app deu continua ganhando,
// e sem nada a apontar o atributo nem vai (um `undefined` escrito apagaria o que o motor liga).
const nomeDoCampo=(deFora:string|undefined,aria:string|undefined,doRotulo:string|undefined)=>{
  const ids=deFora??(aria?undefined:doRotulo);
  return ids?{"aria-labelledby":ids}:null;
};
// `aria-describedby` e `aria-invalid` são explícitos e não caem em `...props` por acidente: este
// componente destrincha uma lista fixa, então o que não está aqui é DESCARTADO em silêncio — e era
// exatamente isso que fazia o `Field` não alcançar o input do Combobox (AUD-0001, 12/08/2026).
// Vão para o `Input`, que é o nó focal: no contêiner eles não seriam anunciados.
// `disabled` vai na ROOT, não no Input: `Input`, `Trigger`, `Clear` e `ChipRemove` leem todos o
// mesmo `selectors.disabled` do store do Base UI (@base-ui/react 1.6.0). Desabilitar o Input
// deixaria os dois botões vivos — abrir a lista de um campo desabilitado é o defeito, não o texto.
export function Combobox({items,value,defaultValue,onValueChange,name,required,placeholder,label,empty,disabled,size,id,className,"aria-describedby":descrito,"aria-invalid":invalido,"aria-label":rotulo,"aria-labelledby":rotuladoPor,
  onSearchChange,searchDelay=250,loading,onEndReached,searchPlaceholder,clearable=true}:{items:ComboboxOption[]|ComboboxOptGroup[];empty?:ReactNode;value?:ComboboxOption|null;defaultValue?:ComboboxOption|null;onValueChange?:(v:ComboboxOption|null)=>void;
  /** O que a pessoa digitou, depois da espera (`searchDelay`) — o mesmo nome do nativo (o lote 140, a paridade). **Com esta
   *  prop, a Aurea não filtra**: `items` é a lista que o app já buscou (o catálogo remoto). */
  onSearchChange?:(query:string)=>void;
  /** A espera, em ms, antes de chamar `onSearchChange` (padrão 250, como no nativo; `0` chama a cada letra). */
  searchDelay?:number;
  /** A busca do app ainda não voltou: a lista diz "Carregando…" no lugar de "nada encontrado". */
  loading?:boolean;
  /** A lista rolou até perto do fim (ou não enche a altura) — é por aqui que o catálogo remoto traz a página seguinte. */
  onEndReached?:()=>void;
  /** O texto do campo vazio enquanto a lista está aberta (o campo vira a busca); fechada, vale o `placeholder`. */
  searchPlaceholder?:string;
  /** O botão de limpar ("x") quando há escolha. Padrão `true`. */
  clearable?:boolean;
  /** O formulário (0.81.0; um defeito medido em 24/11/2026: num `<form>` comum o que a pessoa escolheu não ia junto).
   *  `name` cria o campo escondido do motor com o `value` da opção; `required` não deixa enviar vazio (e o leitor de
   *  tela ouve "obrigatório"); `defaultValue` é a opção do começo, sem estado no app. */
  name?:string;required?:boolean;placeholder?:string;label?:ReactNode;disabled?:boolean;size?:Responsive<FieldSize>;id?:string;className?:string;"aria-describedby"?:string;"aria-invalid"?:boolean|"true"|"false";
  /** C-01 (24/09/2026): nome para o leitor de tela quando não há `label` visível — um filtro numa
   *  grade sem rótulos. Vai direto para o campo. Com `label`, prefira o `label`. */
  "aria-label"?:string;
  /** O nome que já está escrito na tela, pelo `id` dele; ganha do `label` e do `aria-label`. */
  "aria-labelledby"?:string}){
  const s=useAureaStrings();
  const portal=usePortalContainer();
  const autoId=React.useId();
  const inputId=id??autoId;
  const idDoRotulo=label?`${autoId}-rotulo`:undefined;
  const vez=React.useRef(0);
  const escolhida=useMesmaEscolha(value,vez.current);
  const campo=React.useRef<HTMLInputElement>(null);
  const [texto,setTexto]=React.useState("");
  const [aberto,setAberto]=React.useState(false);
  // A ESPERA da busca (a mesma do nativo): o relógio é limpo à letra seguinte e ao desmontar — sem isso, sair da tela com
  // uma busca pendente chamaria o app depois.
  const relogio=React.useRef<ReturnType<typeof setTimeout>|null>(null);
  const busca=React.useRef(onSearchChange);busca.current=onSearchChange;
  React.useEffect(()=>()=>{if(relogio.current!=null)clearTimeout(relogio.current)},[]);
  const aoDigitar=(v:string,d:{reason:string})=>{
    setTexto(v);
    // só o que a PESSOA escreveu (digitar, colar, apagar); escolher uma opção também troca o texto, e isso não é busca
    if(!busca.current||!d.reason.startsWith("input-")||d.reason==="input-blur")return;
    if(relogio.current!=null)clearTimeout(relogio.current);
    if(searchDelay<=0){busca.current(v);return}
    relogio.current=setTimeout(()=>{relogio.current=null;busca.current?.(v)},searchDelay);
  };
  // O lote 140: o escolhido sobe ao campo, saindo do borrão (só quando a pessoa escolhe uma opção).
  const mexeu=React.useContext(MudouNaTela);
  const aoEscolher=(v:ComboboxOption|null,d:{reason:string})=>{
    if(v&&d.reason==="item-press")subirAoCampo(campo.current,v.label);
    if(d.reason!=="input-clear")vez.current++;
    mexeu?.();onValueChange?.(v);
  };
  return <BaseCombobox.Root items={items} value={escolhida} defaultValue={defaultValue} onValueChange={aoEscolher} name={name} required={required} disabled={disabled} itemToStringLabel={(i:ComboboxOption)=>i.label} itemToStringValue={(i:ComboboxOption)=>i.value} isItemEqualToValue={mesmaOpcao}
    filter={onSearchChange?null:undefined} onInputValueChange={aoDigitar} onOpenChange={(o:boolean)=>setAberto(o)}>
    <div className={cx("field",className)}>
      {/* <label> nativo, não Combobox.Label: este associa ao TRIGGER, deixando o
          input sem nome acessível e sobrescrevendo o aria-label do botão. */}
      {label&&<label className="label" id={idDoRotulo} htmlFor={inputId}>{label}</label>}
      <BaseCombobox.InputGroup className="combobox-group">
        <BaseCombobox.Input ref={campo} id={inputId} placeholder={aberto&&searchPlaceholder!=null?searchPlaceholder:placeholder} className={cx("input",peleDoEixo("input",size))} aria-describedby={descrito} aria-invalid={invalido} aria-label={rotulo} {...nomeDoCampo(rotuladoPor,rotulo,idDoRotulo)}/>
        <span className="combobox-actions">
          {clearable&&<BaseCombobox.Clear render={<IconButton variant="ghost" size="sm" icon="x" label={s.comboboxClear} className="combobox-clear"/>}/>}
          <BaseCombobox.Trigger render={<IconButton variant="ghost" size="sm" icon="caret-down" label={s.comboboxOpen}/>}/>
        </span>
      </BaseCombobox.InputGroup>
    </div>
    <BaseCombobox.Portal container={portal}><BaseCombobox.Positioner className="positioner" sideOffset={6}>
      <PopupDoCombobox texto={texto} quantos={quantasOpcoes(items)} carregando={loading} onEndReached={onEndReached}>
        <BaseCombobox.Empty className="combobox-empty">{loading?s.comboboxLoading:(empty??s.comboboxEmpty)}</BaseCombobox.Empty>
        {/* como no nativo: com a resposta de antes na tela, o "carregando" fica em cima da lista (o lote 140) */}
        {loading&&quantasOpcoes(items)>0&&<div className="combobox-empty" role="status">{s.comboboxLoading}</div>}
        {listaCombobox(items)}
      </PopupDoCombobox>
    </BaseCombobox.Positioner></BaseCombobox.Portal>
  </BaseCombobox.Root>;
}
// MultiCombobox (Fase 4): multi-seleção com chips, opções agrupadas e filtro
// externo (async). Reusa .combobox-popup/-item/-empty do básico.
// - Agrupar: passar ComboboxOptGroup[] em items (label + items). Detecção pela
//   presença de .items no 1º elemento — não misturar plano com agrupado.
// - Async: passar onInputChange; o filtro interno do Base UI desliga
//   (filter={null}) e o consumidor troca os items conforme a busca retorna.
//   loading só troca o texto do vazio para não piscar "Nenhum resultado".

// O lote 140: a etiqueta nova cresce de 0,9 saindo do borrão e as que ficam deslizam (a fila do lote 139, `useFilaQueAnda`).
// Mora num filho de render (dentro do `Combobox.Value`) para ler as posições de antes no mesmo desenho em que as etiquetas
// mudam. Não desenha nada.
const ENTRADA_DA_ETIQUETA:Keyframe[]=[{scale:".9",opacity:0,filter:"blur(5px)"},{scale:"1",opacity:1,filter:"blur(0)"}];
function FilaDeEtiquetas({raiz,chave}:{raiz:React.RefObject<HTMLElement|null>;chave:string}){useFilaQueAnda(raiz,chave,ENTRADA_DA_ETIQUETA);return null}
export function MultiCombobox({items,value,defaultValue,onValueChange,name,required,onInputChange,loading,placeholder,label,empty,disabled,id,className,"aria-describedby":descrito,"aria-invalid":invalido,"aria-label":rotulo,"aria-labelledby":rotuladoPor}:{items:ComboboxOption[]|ComboboxOptGroup[];empty?:ReactNode;value?:ComboboxOption[];defaultValue?:ComboboxOption[];onValueChange?:(v:ComboboxOption[])=>void;
  /** O formulário (0.81.0; um defeito medido em 24/11/2026: num `<form>` comum o que a pessoa escolheu não ia junto).
   *  `name` cria, pelo motor, um campo escondido por opção escolhida, cada um com o `value` dela; `required` não deixa
   *  enviar sem nenhuma (e o leitor de tela ouve "obrigatório"); `defaultValue` são as opções do começo, sem estado no app. */
  name?:string;required?:boolean;onInputChange?:(query:string)=>void;loading?:boolean;placeholder?:string;label?:ReactNode;disabled?:boolean;id?:string;className?:string;"aria-describedby"?:string;"aria-invalid"?:boolean|"true"|"false";
  /** C-01 (24/09/2026): nome para o leitor de tela quando não há `label` visível — um filtro numa
   *  grade sem rótulos. Vai direto para o campo. Com `label`, prefira o `label`. */
  "aria-label"?:string;
  /** O nome que já está escrito na tela, pelo `id` dele; ganha do `label` e do `aria-label`. */
  "aria-labelledby"?:string}){
  const s=useAureaStrings();
  const portal=usePortalContainer();
  const autoId=React.useId();
  const inputId=id??autoId;
  const idDoRotulo=label?`${autoId}-rotulo`:undefined;
  const escolhidas=useMesmaEscolha(value);
  const [texto,setTexto]=React.useState("");
  const [aberta,setAberta]=React.useState(false);
  const campo=React.useRef<HTMLInputElement>(null);
  const etiquetas=React.useRef<HTMLDivElement>(null);
  const mexeu=React.useContext(MudouNaTela);
  // Esc com a lista FECHADA: o motor apagaria todas as escolhas (no seletor de colunas da `DataGrid`, o segundo Esc
  // escondia todas). Aqui não se apaga, e a tecla segue para quem está em volta (o `Dialog` fecha). Com a lista aberta o
  // Esc nem passa por aqui: ele só a fecha.
  const aoEscolher=(v:ComboboxOption[],d:{reason:string;cancel():void;allowPropagation():void})=>{
    if(d.reason==="escape-key"){d.cancel();d.allowPropagation();return}
    mexeu?.();onValueChange?.(v);
  };
  // O TEXTO DA ETIQUETA ABRE A LISTA. O motor procura em volta um ancestral com `tabindex` e, achando o painel das `Tabs`,
  // a `Table` ou a célula da `DataGrid`, toma o clique por de outro controle — e nada acontecia. Só a etiqueta é tratada
  // aqui; o "x" dela, o campo, o resto da caixa e o botão direito continuam do motor.
  const apertarEtiqueta=(e:React.MouseEvent&{preventBaseUIHandler():void})=>{
    const alvo=e.target as Element;
    if(e.button!==0||alvo===e.currentTarget||alvo.closest("button,input"))return;
    e.preventBaseUIHandler();e.preventDefault();
    if(disabled)return;
    campo.current?.focus({preventScroll:true});setAberta(true);
  };
  return <BaseCombobox.Root multiple items={items} value={escolhidas} defaultValue={defaultValue} onValueChange={aoEscolher} open={aberta} onOpenChange={(o:boolean)=>setAberta(o)} name={name} required={required} disabled={disabled} itemToStringLabel={(i:ComboboxOption)=>i.label} itemToStringValue={(i:ComboboxOption)=>i.value} isItemEqualToValue={mesmaOpcao} filter={onInputChange?null:undefined} onInputValueChange={(v:string,d:{reason:string})=>{setTexto(v);if(onInputChange&&d.reason!=="item-press")onInputChange(v)}}>
    <div className={cx("field",className)}>
      {label&&<label className="label" id={idDoRotulo} htmlFor={inputId}>{label}</label>}
      <BaseCombobox.InputGroup className="combobox-multi">
        <BaseCombobox.Chips ref={etiquetas} className="combobox-chips" onMouseDown={apertarEtiqueta}>
          <BaseCombobox.Value>
            {(selected:ComboboxOption[])=><>
              <FilaDeEtiquetas raiz={etiquetas} chave={selected.map((i)=>i.value).join("\u0000")}/>
              {selected.map((item:ComboboxOption)=><BaseCombobox.Chip key={item.value} data-fila={item.value} className="combobox-chip">
                {item.label}
                <BaseCombobox.ChipRemove className="combobox-chip-remove" aria-label={`${s.comboboxRemove} ${item.label}`}><Icon name="x" size="sm"/></BaseCombobox.ChipRemove>
              </BaseCombobox.Chip>)}
              <BaseCombobox.Input ref={campo} id={inputId} placeholder={selected.length?undefined:placeholder} className="combobox-chip-input" aria-describedby={descrito} aria-invalid={invalido} aria-label={rotulo} {...nomeDoCampo(rotuladoPor,rotulo,idDoRotulo)}/>
            </>}
          </BaseCombobox.Value>
        </BaseCombobox.Chips>
        <span className="combobox-actions">
          <BaseCombobox.Clear render={<IconButton variant="ghost" size="sm" icon="x" label={s.comboboxClear} className="combobox-clear"/>}/>
          <BaseCombobox.Trigger render={<IconButton variant="ghost" size="sm" icon="caret-down" label={s.comboboxOpen}/>}/>
        </span>
      </BaseCombobox.InputGroup>
    </div>
    <BaseCombobox.Portal container={portal}><BaseCombobox.Positioner className="positioner" sideOffset={6}>
      <PopupDoCombobox texto={texto} quantos={quantasOpcoes(items)}>
        <BaseCombobox.Empty className="combobox-empty">{loading?s.comboboxLoading:(empty??s.comboboxEmpty)}</BaseCombobox.Empty>
        {listaCombobox(items)}
      </PopupDoCombobox>
    </BaseCombobox.Positioner></BaseCombobox.Portal>
  </BaseCombobox.Root>;
}

// ── Select (A-02 e B-08, 24/09/2026) ────────────────────────────────────────────────────────
// A LISTA É DA AUREA, NÃO DO SISTEMA OPERACIONAL. Até a 0.8.9 o `Select` era o `<select>` nativo, e
// a lista que ele abre é desenhada pelo navegador: canto reto, azul do Windows, fonte do sistema —
// CSS de autor não a alcança. Sem outra escolha fechada com a pele da casa, um app real pôs cinco
// resoluções e seis ordenações atrás do `Combobox`, que é sempre um campo de BUSCA. O Victor viu a
// busca numa lista de cinco e decidiu: o `Select` passa a ser o padrão Aurea, sem componente novo.
//
// A FORMA DE ESCREVER NÃO MUDA. `<option>` e `<optgroup>` dentro, `value`/`defaultValue` em string,
// `onChange` lendo `e.target.value`, `name`, `disabled`, `size` — o que funcionava continua
// funcionando. Por baixo é o `Select` do Base UI, a MESMA base do `Combobox`: o gatilho veste a pele
// `.select` (a cápsula e a seta de sempre) e a lista veste a pele da lista do `Combobox` (painel,
// raio de 18px, coluna do check). `items` é a forma nova, para quem monta a lista a partir de dados.
//
// O QUE MUDOU DE VERDADE, e é por isso que está escrito: o nó é um <button> (papel `combobox`), não
// um <select>. O `ref` aponta para ele. E sem `value`, `defaultValue` nem `placeholder` o primeiro
// item vem escolhido — é o que o <select> nativo fazia, e quem dependia disso não percebe a troca.
// `alignItemWithTrigger={false}`: o padrão do motor abre a lista POR CIMA do gatilho (jeito do macOS);
// nesta casa as listas abrem embaixo, e duas maneiras de abrir o mesmo desenho seria o defeito.
export interface SelectOption{value:string;label:ReactNode;disabled?:boolean}
export interface SelectOptGroup{label:ReactNode;items:SelectOption[]}
type SelectChange={target:{value:string;name?:string};currentTarget:{value:string;name?:string}};
export interface SelectProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>,"value"|"defaultValue"|"onChange"|"name">,RefAttributes<HTMLButtonElement>{
  items?:SelectOption[]|SelectOptGroup[];value?:string;defaultValue?:string;onChange?:(e:SelectChange)=>void;
  onValueChange?:(value:string)=>void;placeholder?:ReactNode;name?:string;required?:boolean;size?:Responsive<FieldSize>;
  /** A seta do gatilho (o lote 130, 01/12/2026 — o mesmo nome do nativo): um nome do sprite ou o desenho do app no lugar da
   *  seta de sempre, ou `false` para não ter seta. Sem ele, a seta de sempre. */
  chevron?:AureaIcon|false}
const ehGrupoDoSelect=(i:SelectOption|SelectOptGroup):i is SelectOptGroup=>typeof i==="object"&&i!=null&&"items" in i;
// Lê `<option>`/`<optgroup>` como o navegador lê: `value` ausente vale o TEXTO da opção.
function opcoesDosFilhos(children:ReactNode):(SelectOption|SelectOptGroup)[]{
  const lista:(SelectOption|SelectOptGroup)[]=[];
  React.Children.forEach(children,filho=>{
    if(!React.isValidElement(filho))return;
    const pr=filho.props as {value?:unknown;children?:ReactNode;disabled?:boolean;label?:ReactNode};
    if(filho.type==="option")lista.push({value:String(pr.value??React.Children.toArray(pr.children).join("")),label:pr.children,disabled:pr.disabled});
    else if(filho.type==="optgroup")lista.push({label:pr.label,items:opcoesDosFilhos(pr.children) as SelectOption[]});
    else if(filho.type===React.Fragment)lista.push(...opcoesDosFilhos(pr.children));
  });
  return lista;
}
// A LISTA DO `Select` COM VIDA (o lote 140): a mesma da lista do `Combobox`, sem o filtro.
function PopupDoSelect({children}:{children:ReactNode}){
  const ref=React.useRef<HTMLDivElement>(null);
  useDestaqueQueDesliza(ref);useDestaqueAcompanhaALargura(ref);useVistoQueSeDesenha(ref,".combobox-check > *");
  return <BaseSelect.Popup ref={ref} className="menu combobox-popup" data-menu-vida="">{children}</BaseSelect.Popup>;
}
const itemDoSelect=(o:SelectOption)=><BaseSelect.Item key={o.value} value={o.value} disabled={o.disabled} className="menu-item combobox-item">
  <span className="combobox-check" aria-hidden="true"><BaseSelect.ItemIndicator><Icon name="check" size="sm"/></BaseSelect.ItemIndicator></span>
  <BaseSelect.ItemText>{o.label}</BaseSelect.ItemText>
</BaseSelect.Item>;
export const Select=/*@__PURE__*/forwardRef<HTMLButtonElement,SelectProps>(function Select({items,children,value,defaultValue,onChange,onValueChange,placeholder,name,required,disabled,size,chevron,className,...props},ref){
  const portal=usePortalContainer();
  const lista=items??opcoesDosFilhos(children);
  const planas=lista.flatMap(i=>ehGrupoDoSelect(i)?i.items:[i]);
  const inicial=value===undefined&&defaultValue===undefined&&placeholder===undefined?planas.find(o=>!o.disabled)?.value:defaultValue;
  // O lote 140: o nome novo chega no gatilho — de baixo se a opção vem DEPOIS da de antes, de cima se vem antes.
  const [interno,setInterno]=React.useState<string|null|undefined>(inicial);
  const nome=React.useRef<HTMLSpanElement>(null);
  useValorQueChega(nome,value!==undefined?value:interno,planas.map(o=>o.value));
  const mexeu=React.useContext(MudouNaTela);
  const mudar=(v:string|null)=>{
    setInterno(v);
    const valor=v??"";
    mexeu?.();
    onValueChange?.(valor);
    onChange?.({target:{value:valor,name},currentTarget:{value:valor,name}});
  };
  return <BaseSelect.Root items={planas.map(o=>({value:o.value,label:o.label}))} {...(value!==undefined?{value}:{defaultValue:inicial})}
    onValueChange={v=>mudar(v as string|null)} name={name} required={required} disabled={disabled}>
    <BaseSelect.Trigger ref={ref} className={cx("select","select-trigger",peleDoEixo("select",size),chevron!==undefined&&"select-chevron-own",className)} {...props}>
      <BaseSelect.Value ref={nome} placeholder={placeholder} className="select-value"/>
      {chevron&&<Icon name={chevron} size="sm" className="select-chevron"/>}
    </BaseSelect.Trigger>
    <BaseSelect.Portal container={portal}><BaseSelect.Positioner className="positioner" sideOffset={6} alignItemWithTrigger={false}>
      <PopupDoSelect>
        <BaseSelect.List>
          {lista.map((i,n)=>ehGrupoDoSelect(i)
            ?<BaseSelect.Group key={n} className="combobox-section">
                <BaseSelect.GroupLabel className="combobox-group-label">{i.label}</BaseSelect.GroupLabel>
                {i.items.map(itemDoSelect)}
              </BaseSelect.Group>
            :itemDoSelect(i))}
        </BaseSelect.List>
      </PopupDoSelect>
    </BaseSelect.Positioner></BaseSelect.Portal>
  </BaseSelect.Root>;
});

// ── BlockEditor (PLANO-1.0, item N1) ─────────────────────────────────────────────────────────
// A DECISÃO QUE O ITEM MANDAVA TOMAR ANTES DE ESCREVER está na
// [ADR-0025](../../../decisions/0025-editor-por-blocos-sem-motor.md): a Aurea entrega a PELE DOS
// BLOCOS e o motor de texto rico fica com o consumidor. Não é preferência — é o que a medição
// devolveu, em quatro partes:
//
// 1. A REFERÊNCIA NÃO É O MESMO COMPONENTE, e essa é a primeira pergunta do `BUILDING.md` §2
//    passo 2. O `editor` de uma das referências (na pasta `Referencia/`) tem 39 exports e é feito sobre um
//    motor de texto rico de terceiro, com 17 dependências no `package.json` — e é um editor de DOCUMENTO ÚNICO:
//    negrito, itálico, tabelas, menu-bolha. Ele não tem lista de blocos, não tem reordenação e
//    não tem bloco de imagem com legenda. Anatomia de bloco, ali, não existe para copiar.
// 2. EMBRULHAR O MOTOR CUSTARIA A TODO CONSUMIDOR. É a conta que o `Chart` e o `Calendar` já
//    pagaram de propósito em subpath próprio — mas lá o motor ERA o componente. Aqui o que o
//    item descreve ("texto, imagem com legenda") é moldura, e moldura não justifica um motor de texto rico
//    no pacote de quem só quer um artigo.
// 3. O QUE FALTAVA JÁ ESTAVA QUASE TODO AQUI, medido no passo 1: `Prose` (L5) desenha a saída,
//    `Image` (L4) é o bloco de imagem, `Textarea` e `Field` são a entrada, `Toolbar` é a barra.
//    O buraco era a MOLDURA — ordem, alça, remoção, e o lugar onde o editor do consumidor entra.
// 4. SEGURANÇA, e esta é a razão que fecha a porta. Editor que é dono do texto rico é dono da
//    colagem, e o navegador NÃO sanitiza HTML colado: quem cola vira XSS. A pesquisa de 15/08
//    confirma que os motores de texto rico de mercado tratam o `contenteditable` como ALVO de renderização e
//    nunca como fonte da verdade, justamente por isso. A Aurea não pode decidir o que é seguro
//    renderizar no domínio do consumidor — é a mesma frase que a ficha do `Prose` já diz em voz
//    alta. Entregando a moldura, a superfície de colagem continua com quem tem o contexto.
//
// O QUE ESTE COMPONENTE NÃO TEM, declarado: nada de negrito/itálico (é do motor do consumidor),
// nada de menu-bolha, nada de barra de formatação, e nada de `onInsert`. O último é YAGNI
// medido, não esquecimento: acrescentar bloco é APENDAR na coleção do consumidor, e a
// reordenação daqui leva o novo bloco a qualquer posição. Uma costura de inserção entre blocos
// seria uma segunda forma de fazer a mesma coisa.
//
// CONTROLADO, como a `SortableList`, a `Gallery` e as `Tabs`: `blocks` e os dois callbacks. O
// componente não guarda ordem nem conteúdo.
export interface EditorBlock{id:string;kind?:ReactNode;children:ReactNode}
export interface BlockEditorProps extends Omit<HTMLAttributes<HTMLOListElement>,"onReorder">,RefAttributes<HTMLOListElement>{
  blocks:EditorBlock[];onReorder:(from:number,to:number)=>void;onRemove?:(index:number)=>void;label?:string;
}
export function BlockEditor({blocks,onReorder,onRemove,label,className,...props}:BlockEditorProps){
  const s=useAureaStrings();
  const bid=React.useId();
  const n=blocks.length;
  // O protocolo de arrasto acessível é o MESMO da `SortableList` — extraído para o `internal` em
  // vez de copiado, porque duas cópias garantem que a próxima correção entre em uma só.
  const r=useReorder<HTMLOListElement>({count:n,order:blocks,onReorder,
    rowSelector:".block-item",handleSelector:".block-handle"});
  return <>
    <ol ref={r.ref} className={cx("block-editor",className)} aria-label={label??s.blockEditorLabel} {...props}>
      {blocks.map((b,i)=>{
        const kid=`${bid}k${i}`,hid=`${bid}h${i}`,rid=`${bid}r${i}`;
        return <li key={b.id} className="block-item" data-grabbed={r.grabbed===i||undefined}>
          {/* O conteúdo do bloco é do consumidor e é conteúdo de FLUXO — figura, legenda, campo.
              Por isso ele mora num `<div>` dentro do `<li>`, e não no `<span>` que a
              `SortableList` usa: `<span>` só aceita conteúdo de frase, e uma `<figure>` ali
              dentro é marcação inválida que o navegador reescreve. Foi o motivo medido de este
              componente existir em vez de virar uma prop da `SortableList`. */}
          <div className="block-rail">
            {/* Os dois botões são nomeados pelo próprio texto MAIS o rótulo do bloco: sai
                "Reordenar, Imagem 2 de 5, botão", sem o consumidor mandar o texto duas vezes. */}
            <button type="button" id={hid} className="block-handle" aria-labelledby={`${hid} ${kid}`}
              aria-describedby={`${bid}ajuda`} aria-pressed={r.grabbed===i}
              onKeyDown={e=>r.onHandleKeyDown(e,i)} onPointerDown={e=>r.onHandlePointerDown(e,i)}
              onPointerMove={r.onPointerMove} onPointerUp={r.onPointerUp} onPointerCancel={r.onPointerUp}>
              <Icon name="dots-six"/><span className="sr-only">{s.sortableHandle}</span>
            </button>
            {onRemove&&<button type="button" id={rid} className="block-remove" aria-labelledby={`${rid} ${kid}`}
              onClick={()=>onRemove(i)}>
              <Icon name="trash"/><span className="sr-only">{s.blockRemove}</span>
            </button>}
          </div>
          <div className="block-body">{b.children}</div>
          {/* A posição vai no NOME dos controles e não numa região viva: aqui ela é permanente
              ("Imagem 2 de 5"), enquanto a região viva abaixo é o que MUDOU agora. */}
          <span id={kid} className="sr-only">{b.kind??s.blockLabel} {i+1} {s.positionOf} {n}</span>
        </li>;
      })}
    </ol>
    <span id={`${bid}ajuda`} className="sr-only">{s.sortableHelp}</span>
    <div role="status" aria-live="polite" className="sr-only">{r.announcement}</div>
  </>;
}

// ── PORTADO da linhagem da ATIVIDADE-2 no merge de 28/08/2026 ───────────────────────────────
// Não existia na `main`. Fica no módulo de CLIENTE porque guarda estado (`useState` do
// mostrar/ocultar); a moldura (`InputGroup`) vem do `markup`, que é servidor.
// CAMPO DE SENHA com mostrar/ocultar. Duas das nove referências têm (com nomes diferentes
// em cada uma) e as duas convergem na anatomia: o campo, um botão ao FIM dele,
// `aria-controls` apontando para o campo, e o rótulo do botão mudando com o estado.
//
// O rótulo que muda é o anúncio — não há `aria-pressed`. Com os dois, o leitor de tela diz duas
// vezes a mesma coisa ("Mostrar senha, não pressionado"), e nenhuma das duas referências faz isso.
//
// O `type` é do componente e não passa: um campo de senha que aceitasse `type` deixaria de ser um.
// `visible` + `onVisibleChange` (o AUD-1, grupo 6 — 27/11/2026, o Victor: *"Aprovo"*): mostrar a senha controlado DE FORA —
// um "mostrar as duas" que abre a senha e a confirmação juntas. O idioma da casa (o `Toggle`): com `visible`, ele manda, e o
// olho só avisa; sem ele, o `defaultVisible` semeia como sempre. O mesmo nome e o mesmo jeito no nativo.
export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>,"size"|"type">,RefAttributes<HTMLInputElement>{size?:Responsive<FieldSize>;defaultVisible?:boolean;
  /** O lote 135 (a paridade com o nativo): o que vai no começo do campo — um ícone de cadeado, por exemplo. */
  leading?:ReactNode;
  /** O lote 135 (a paridade com o nativo): o texto arrumado quando o foco sai, como no `Input`. */
  formatOnBlur?:(value:string)=>string;
  /** Controlado: a senha à vista (`true`) ou escondida. Quando presente, manda, e o olho só chama `onVisibleChange`. */
  visible?:boolean;
  /** Chamado com o novo valor quando a pessoa toca no olho — nos dois modos. */
  onVisibleChange?:(visible:boolean)=>void}
export function PasswordField({className,size,defaultVisible=false,visible,onVisibleChange,id,leading,disabled,...props}:PasswordFieldProps){
  const s=useAureaStrings();
  const [interno,setInterno]=React.useState(defaultVisible);
  const visivel=visible??interno;
  const trocar=()=>{const novo=!visivel;if(visible===undefined)setInterno(novo);onVisibleChange?.(novo)};
  const auto=React.useId();
  const campoId=id??auto;
  // O lote 147: a cada troca (depois de a pessoa tocar no olho, nunca ao carregar), o texto do campo aparece do borrão —
  // de 0,35 e um borrão de `--space-05`, no tempo de quem abre. O fundo é do grupo: só a letra se mexe.
  const campo=React.useRef<HTMLInputElement|null>(null);
  const eraVisivel=React.useRef(visivel);
  React.useLayoutEffect(()=>{
    const era=eraVisivel.current;eraVisivel.current=visivel;
    const el=campo.current;
    if(era===visivel||!podeAnimar(el))return;
    const tempo=tempoDaFolha(el,"base","emphasized");if(!tempo)return;
    const a=el.animate([{opacity:.35,filter:"blur(var(--space-05))"},{opacity:1,filter:"blur(0)"}],tempo);
    return ()=>a.cancel();
  },[visivel]);
  const {ref:refDeFora,...resto}=props as typeof props&{ref?:React.Ref<HTMLInputElement>};
  const ligar=comRef<HTMLInputElement>(el=>{campo.current=el},refDeFora);
  return <InputGroup className={className}>
    {leading!=null&&<InputGroupAddon>{leading}</InputGroupAddon>}
    {/* O DEGRAU SAI COMO CLASSE, e não pela prop `size` do `Input`. Hoje os dois dariam no
        mesmo — o `size` do `Input` é o degrau do sistema desde 28/08/2026 —, mas emitir a
        classe aqui deixa o caminho explícito e sobrevive a `Input` mudar de ideia. É a mesma
        classe que o core pinta (`peleDoEixo`). */}
    <Input id={campoId} type={visivel?"text":"password"} className={peleDoEixo("input",size)||undefined} autoComplete="current-password" disabled={disabled} {...resto} ref={ligar}/>
    <InputGroupAddon side="end" layout="inline" data-password-visible={visivel||undefined}>
      <IconButton variant="ghost" size={valorBase(size)==="lg"?"md":"sm"}
        // o lote 135: o MESMO olho, e o risco que se desenha por cima quando a senha fica à vista (era trocar o
        // `eye` pelo `eye-slash`). O olho fica indisponível com o campo (antes ele continuava apertável).
        icon={OLHO_COM_RISCO} label={visivel?s.passwordHide:s.passwordShow}
        aria-controls={campoId} onClick={trocar} disabled={disabled}/>
    </InputGroupAddon>
  </InputGroup>;
}
