// Aurea nativo — três peças de ESCOLHER (0.32.0, passo 9b): `Slider`, `OTPField` e `TagGroup`.
//
// Mesmo nome e mesma API da web (`inputs-client.tsx`): as mesmas props, com os mesmos tipos de
// valor. Saem as que só existem no navegador (`className`, `id`, `name`, o `largeStep` do teclado,
// o `required` de formulário); entram `style` e `testID`, como no resto do pacote.
//
// O desenho, o comportamento e as medidas são os do pacote nativo da referência, lidos no código
// publicado dela e escritos com os tokens que dão o mesmo número. A cor, o canto, a fonte e os
// ícones são os da Aurea. Sem dependência nova: o gesto é o `PanResponder`, a animação é o
// `Animated` e o campo do código é um `TextInput`, todos do próprio React Native — a mesma escolha
// do `BottomSheet` (`overlays.tsx`).
import * as React from "react";
import {
  Animated, Easing, PanResponder, Platform, Pressable, TextInput, View,
  type AccessibilityActionEvent, type GestureResponderEvent, type LayoutChangeEvent,
  type PanResponderGestureState, type StyleProp, type TextStyle, type ViewStyle,
} from "react-native";
import {canto, criarFolha, estadoAcessivel, fundoDeCampo, focoDoCampo, marcaDoControle, contornoDeErro, preenchimento} from "./estilos.js";
import {useFundoEmVolta, useNaSuperficie} from "./superficie.js";
import {useMaisContraste} from "./contraste.js";
import {marcaHC, useRegraDoAltoContraste} from "./altocontraste.js";
import {Icon, type AureaIcon, type AureaIconRegistry} from "./icon.js";
import {Label, useAvisoDeMudanca, useCampo} from "./inputs.js";
import Svg, {Defs, LinearGradient, Pattern, Rect, Stop} from "react-native-svg";
import {channelRange, colorName, corToHex, formatChannel, getChannel, hsbToRgb, parseColor, pureHue, setChannel, spaceOf, trackColors,
  type ColorChannel, type ColorSpace, type Cor} from "./cor.js";
import {driverNativo, useReduceMotion} from "./movimento.js";
import {formatarNumero} from "./numero.js";
import {animarMola, useEntradaNova, useLugarQueDesliza, useMarcaQueEntra, useForcaQueVolta, NumeroQueRola} from "./vida.js";
import {Text} from "./text.js";
import {useAureaStrings, useAureaTokens, usePeleSobreAMarca, useDirecaoRtl} from "./theme.js";
import type {AureaTokens} from "./tokens.js";

const folha = criarFolha((t: AureaTokens) => ({
  desabilitado: {opacity: t.size.opacityDisabled},

  // ── Slider ──────────────────────────────────────────────────────────────────────────────────
  // A referência: 8 entre as partes; o trilho de 20, a alça em cápsula de 28 × 20 com a bolinha de
  // dentro a 2 da borda. O canto é a cápsula da Aurea (lá é o `radius-xl`, 12, que no trilho de 20
  // já quase fecha a cápsula).
  deslizante: {gap: t.size.space2},
  // Na vertical a referência ocupa a altura do pai e centraliza; a ordem das partes é a da web
  // (valor em cima, trilho, rótulo embaixo).
  deslizanteVertical: {height: "100%", alignItems: "center"},
  // A linha de cima: o rótulo e o valor nas pontas, no meio da altura um do outro.
  cabeca: {alignItems: "center"},
  soValor: {flexDirection: "row", justifyContent: "flex-end"},
  trilho: {width: "100%", height: t.size.space5, justifyContent: "center",
           ...canto(t.size.radiusFull), backgroundColor: t.color.secondary},
  // ⚠ Sem altura no pai, a vertical da referência some (altura zero). Aqui ela nunca fica menor que
  // a da web: o `--range-vertical-size` de lá é `10rem`.
  trilhoVertical: {width: t.size.space5, height: undefined, flex: 1, minHeight: 10 * t.remInDp,
                   justifyContent: "flex-start", alignItems: "center"},
  preenchimento: {position: "absolute", ...canto(t.size.radiusFull), backgroundColor: t.color.controlSelected},
  preenchimentoDeitado: {top: 0, bottom: 0},
  preenchimentoEmPe: {left: 0, right: 0},
  alca: {position: "absolute", padding: t.size.space05, ...canto(t.size.radiusFull),
         backgroundColor: t.color.controlSelected},
  alcaDeitada: {width: t.size.space7, height: t.size.space5},
  alcaEmPe: {width: t.size.space5, height: t.size.space7},
  // A trilha de cor: o gradiente é o fundo; o disco de 16, branco, com a cor escolhida no miolo (`.slider-color .slider-thumb`).
  trilhoDeCor: {backgroundColor: "transparent"},
  alcaDeCor: {width: t.size.space6, height: t.size.space5, padding: 0, backgroundColor: "transparent", alignItems: "center", justifyContent: "center"},
  disco: {width: t.size.space4, height: t.size.space4, padding: 3 * t.size.borderWidth, ...canto(t.size.radiusFull),
          backgroundColor: "#ffffff", boxShadow: [...t.shadowLayers.shadowMd]},
  miolo: {flex: 1, overflow: "hidden", ...canto(t.size.radiusFull), backgroundColor: "#ffffff"},
  quadro: {position: "absolute", width: "50%", height: "50%", backgroundColor: "#c8c8c8"},
  miolinho: {position: "absolute", top: 0, right: 0, bottom: 0, left: 0},
  bolinha: {flex: 1, ...canto(t.size.radiusFull), backgroundColor: t.color.controlThumb,
            boxShadow: [...t.shadowLayers.shadowSm]},

  // ── OTPField ────────────────────────────────────────────────────────────────────────────────
  // A casa é um círculo do tamanho da altura do campo (`touchControlHMd`, a escala de 48 do `Input`), com 8 entre
  // elas, como na web. Quando a fila não cabe (6 casas numa tela de 320), cada uma encolhe e continua redonda: a
  // altura sai da largura, por isso não é escrita. A pele é a do `Input` — borda, fundo e a cápsula.
  codigo: {alignSelf: "flex-start", maxWidth: "100%"},
  casas: {flexDirection: "row", alignItems: "center", gap: t.size.space2},
  // O tracinho entre os grupos (`.otp-separator` da web): 6 × 2, ponta arredondada.
  traco: {width: t.size.space1 + t.size.space05, height: t.size.space05, ...canto(t.size.radiusSm), backgroundColor: t.color.borderStrong},
  casa: {
    width: t.size.touchControlHMd, aspectRatio: 1, flexShrink: 1, minWidth: 0,
    alignItems: "center", justifyContent: "center",
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusControl),
  },
  // A casa ativa: a borda da cor do foco (`focoDoCampo`, na hora de pintar: o amarelo, ou o grafite com "aumentar
  // contraste" — ADR-0083), com a espessura do anel (o contorno de 2 da referência).
  casaAtiva: {borderWidth: t.size.focusWidth},
  casaInvalida: contornoDeErro(t),
  // O dígito da referência: 18 em seminegrito, na linha de 28 do `text-lg`.
  digito: {fontSize: t.size.textLg, lineHeight: t.size.textLg * t.size.textLgLeading,
           fontFamily: t.font.ui[600], color: t.color.foreground},
  // O ponto da máscara: o mesmo ponto de 10 do `RadioGroup`.
  ponto: {width: t.size.space2 + t.size.space05, height: t.size.space2 + t.size.space05,
          ...canto(t.size.radiusFull), backgroundColor: t.color.foreground},
  // O cursor da referência: 2 de largura, da altura da letra.
  cursor: {width: t.size.space05, height: t.size.textLg, ...canto(t.size.radiusFull),
           backgroundColor: t.color.mutedForeground},
  campoEscondido: {position: "absolute", top: 0, right: 0, bottom: 0, left: 0},

  // ── TagGroup ────────────────────────────────────────────────────────────────────────────────
  // A referência: 12 entre rótulo, lista e descrição; 8 entre as etiquetas, numa fila que quebra.
  grupo: {gap: t.size.space3},
  lista: {width: "100%", flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: t.size.space2},
  etiqueta: {flexDirection: "row", alignItems: "center", ...canto(t.size.radiusFull)},
  // A parte principal fica POR CIMA do X: a área de toque estendida do X não pode roubar o toque de
  // quem quer escolher a etiqueta (ver o `TagGroup`).
  principal: {flexDirection: "row", alignItems: "center", zIndex: 1},
  remover: {alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull)},
}));

/** Prende `v` entre `a` e `b`. */
const limitar = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

/** Quantas casas decimais um número tem — para o passo de 0,1 não virar 0,30000000000000004. */
function casasDecimais(n: number): number {
  const s = String(n);
  const exp = /e-(\d+)$/.exec(s);
  if (exp) return Number(exp[1]);
  const i = s.indexOf(".");
  return i < 0 ? 0 : s.length - i - 1;
}

/** O valor no passo mais perto, contado a partir do `min` (como na referência e no motor da web). */
function noPasso(v: number, min: number, max: number, passo: number): number {
  if (!(passo > 0)) return limitar(v, min, max);
  const bruto = min + Math.round((v - min) / passo) * passo;
  return limitar(Number(bruto.toFixed(Math.max(casasDecimais(passo), casasDecimais(min)))), min, max);
}

const ehLista = (v: unknown): v is readonly number[] => Array.isArray(v);
// O IMPULSO (o lote 148), os mesmos números da web: abaixo de 900 dp/s é ajuste, não jogada; e 0,12 s da velocidade vira
// caminho a mais.
const IMPULSO_MINIMO = 900;
const IMPULSO_TEMPO = 0.12;

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Slider
// ─────────────────────────────────────────────────────────────────────────────────────────────

export type AureaSliderOrientation = "horizontal" | "vertical";

/** A trilha de cor, a variação do mesmo `Slider` (os nomes da web): com `channel`, o valor é a cor. */
export interface SliderColorProps {
  label: React.ReactNode;
  labelHidden?: boolean;
  /** O canal: `hue`, `saturation`, `brightness`, `lightness`, `red`, `green`, `blue` ou `alpha`. */
  channel: ColorChannel;
  /** O espaço de `hue` e `saturation` (`hsb`, o padrão, ou `hsl`). */
  colorSpace?: ColorSpace;
  /** A cor, em hex ou `rgb()`/`hsl()`/`hsb()`. */
  value?: string;
  defaultValue?: string;
  /** A cada passo, com o hex (`#rrggbb`, ou `#rrggbbaa` com transparência). */
  onValueChange?: (value: string) => void;
  /** Ao soltar — o momento de salvar. */
  onValueCommitted?: (value: string) => void;
  orientation?: AureaSliderOrientation;
  disabled?: boolean;
  /** Mostrar o valor do canal ao lado do rótulo. Padrão: sim. */
  showValue?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface SliderProps<V extends number | readonly number[] = number | readonly number[]> {
  /** O rótulo. Obrigatório: é o nome das alças. `labelHidden` o tira da tela e deixa para o leitor de tela. */
  label: React.ReactNode;
  labelHidden?: boolean;
  /** Um número, ou uma lista de dois para a faixa (duas alças). */
  value?: V;
  defaultValue?: V;
  /** Chamado a cada passo, com o número (ou a lista, na faixa). */
  onValueChange?: (value: V) => void;
  /** Chamado ao soltar a alça, ao tocar no trilho e a cada passo do leitor de tela — o momento de salvar. */
  onValueCommitted?: (value: V) => void;
  /** Padrões da web: 0, 100 e 1. */
  min?: number;
  max?: number;
  step?: number;
  orientation?: AureaSliderOrientation;
  disabled?: boolean;
  /** As opções do `Intl.NumberFormat` do valor. Mesma prop da web e do `NumberField`. */
  format?: Intl.NumberFormatOptions;
  /** O locale do `Intl`. Sem ele, o do aparelho. */
  locale?: string;
  /** Mostrar o valor ao lado do rótulo. Padrão: sim. */
  showValue?: boolean;
  /** Com dois valores, o nome de cada alça, na ordem ("Mínimo", "Máximo"). */
  thumbLabels?: readonly string[];
  channel?: undefined;
  /** O SLIDER ELÁSTICO (o lote 124), o mesmo da web: puxar além da ponta estica o trilho como borracha, e ele volta com
   *  a força do dedo; a alça incha na mão; a etiqueta do valor sobe sobre a alça e balança com a velocidade. Um valor só,
   *  deitado. Com menos movimento, nada estica nem balança. */
  elastic?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** O que as alças e o trilho chamam. Mora num `ref`: os gestos são criados uma vez e leem sempre o atual. */
interface ControleDoDeslizante {
  inativo: boolean;
  pegar: (i: number) => void;
  pegarNoTrilho: (e: GestureResponderEvent) => void;
  mover: (g: PanResponderGestureState) => void;
  soltar: (vx?: number, vy?: number) => void;
  passo: (i: number, sentido: 1 | -1) => void;
}

/**
 * O controle deslizante da referência: o trilho, o preenchimento e a alça em cápsula, com o rótulo
 * e o valor na linha de cima.
 *
 *     <Slider label="Volume" defaultValue={30} />
 *     <Slider label="Preço" value={faixa} onValueChange={setFaixa} min={0} max={1000} step={10}
 *             format={{style: "currency", currency: "BRL"}} locale="pt-BR" thumbLabels={["Mínimo", "Máximo"]} />
 *
 * Arrastar a alça move a partir de onde ela está; tocar no trilho leva a alça mais perto até ali (e
 * continua arrastando, como na web). Na faixa, uma alça não passa da outra — para nela, como na
 * referência. Cada alça é um elemento `adjustable`: o leitor de tela anuncia o valor formatado e
 * desliza um passo para cima ou para baixo (`increment`/`decrement`).
 */
export function Slider<V extends number | readonly number[]>(props: SliderProps<V> | SliderColorProps) {
  return props.channel
    ? <SliderDeCor {...(props as SliderColorProps)} />
    : <SliderDeNumero {...(props as SliderProps<V>)} />;
}

/** A cor de um texto; texto inválido fica na anterior. O cinza e o preto guardam o matiz de antes (o hex o perde). */
function corDoTexto(texto: string | undefined, anterior?: Cor): Cor {
  const nova = texto ? parseColor(texto) : null;
  if (!nova) return anterior ?? {h: 0, s: 0, b: 1, a: 1};
  if (anterior && (nova.s === 0 || nova.b === 0) && !/^\s*hs[lb]/i.test(texto!)) return {...nova, h: anterior.h, s: nova.b === 0 ? anterior.s : nova.s};
  return nova;
}

/** A TRILHA DE COR (ADR-0069), variação do mesmo `Slider`: anda num canal, e o valor é a COR (hex), como na web. */
function SliderDeCor({channel, colorSpace, value, defaultValue, onValueChange, onValueCommitted, ...resto}: SliderColorProps) {
  const strings = useAureaStrings();
  const [interno, setInterno] = React.useState<Cor>(() => corDoTexto(defaultValue));
  const ultima = React.useRef<Cor>(interno);
  let cor = interno;
  if (value !== undefined) {
    const chegou = parseColor(value);
    const mesma = chegou !== null && corToHex(chegou) === corToHex(ultima.current);
    cor = mesma ? ultima.current : corDoTexto(value, ultima.current);
  }
  ultima.current = cor;
  const space = spaceOf(channel, colorSpace);
  const {min, max, step} = channelRange(channel);
  const mudarCor = (n: number) => {
    ultima.current = setChannel(ultima.current, channel, n, space);
    // sempre: no cinza o hex não muda com o matiz, e é este estado que redesenha
    setInterno(ultima.current);
    onValueChange?.(corToHex(ultima.current));
  };
  const falado = (n: number) => {
    const base = `${strings.colorChannel[channel]} ${formatChannel(channel, n)}`;
    if (channel === "alpha") return base;
    return `${base}, ${colorName(hsbToRgb(channel === "hue" ? {h: n, s: 1, b: 1} : setChannel(cor, channel, n, space)), strings)}`;
  };
  const v = getChannel(cor, channel, space);
  return (
    <SliderDeNumero<number> {...resto} min={min} max={max} step={step} value={v}
      onValueChange={mudarCor} onValueCommitted={() => onValueCommitted?.(corToHex(ultima.current))}
      cor={{
        doApp: value,
        paradas: trackColors(cor, channel, space),
        xadrez: channel === "alpha",
        pino: channel === "hue" ? pureHue(v) : corToHex(channel === "alpha" ? cor : {...cor, a: 1}),
        escrito: (n) => formatChannel(channel, n),
        falado,
      }} />
  );
}

/** O que a trilha de cor troca no deslizante de número. */
interface TrilhaDeCor {
  doApp: string | undefined;
  paradas: {cor: string; alfa: number}[];
  xadrez: boolean;
  pino: string;
  escrito: (v: number) => string;
  falado: (v: number) => string;
}

function SliderDeNumero<V extends number | readonly number[]>({
  label, labelHidden, value, defaultValue, onValueChange, onValueCommitted,
  min = 0, max = 100, step = 1, orientation = "horizontal", disabled, format, locale,
  showValue = true, thumbLabels, elastic, style, testID, cor,
}: SliderProps<V> & {cor?: TrilhaDeCor}) {
  const t = useAureaTokens();
  const reduzirMovimento = useReduceMotion();
  const s = folha(t);
  // No cartão `inset` o trilho era da cor dele (item 28, o par da web).
  const noInset = useFundoEmVolta() === "inset" && {backgroundColor: preenchimento(t, 2)};
  const strings = useAureaStrings();
  const campo = useCampo();
  const inativo = disabled ?? campo?.disabled ?? false;
  const vertical = orientation === "vertical";
  // A faixa é decidida pela forma do valor, como na web: lista entra, lista sai.
  const faixa = ehLista(value ?? defaultValue);
  const paraLista = (v: V | undefined): number[] =>
    (v === undefined ? [min] : ehLista(v) ? [...v] : [v as number]).map((n) => limitar(n, min, max));

  const [proprio, setProprio] = React.useState<number[]>(() => paraLista(defaultValue));
  const valores = value !== undefined ? paraLista(value) : proprio;
  const [trilho, setTrilho] = React.useState(0);
  const [arrastando, setArrastando] = React.useState<number | null>(null);
  // O ELÁSTICO (o lote 124): `sobra` é quanto o dedo passou da ponta, já com a resistência da borracha (em dp; negativo
  // no começo do trilho); `inclinacao` é o ângulo da etiqueta, que pende para o lado contrário da velocidade.
  const elastico = !!elastic && !faixa && !vertical && !cor;
  // Com `Form errors`, mudar o valor limpa a frase do campo (na cor, o que conta é o hex do app).
  const mexeu = useAvisoDeMudanca(cor ? cor.doApp : value);
  const rtl = useDirecaoRtl();
  const [sobra, setSobra] = React.useState(0);
  const inclinacao = React.useRef(new Animated.Value(0)).current;
  const pararVolta = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => pararVolta.current?.(), []);
  const LIMITE = 56;
  const borracha = (d: number) => (1 - 1 / ((d * 0.55) / LIMITE + 1)) * LIMITE;
  // ── O SLIDER COM VIDA (o lote 148, como a web): o IMPULSO — ao soltar jogando (o gesto rápido, não o ajuste), a alça ainda
  // anda um pouco, com a mola suave, até o passo mais perto; a FORÇA — com a alça na ponta, o passo do leitor de tela que a
  // mandaria além a empurra e ela volta; a BOLHA do valor sobre a alça na mão; e os números do valor rolam quando ele muda
  // de uma vez (no arrasto e no impulso, acompanham sem rolo). O elástico tem os efeitos dele (o lote 124).
  const [andando, setAndando] = React.useState(false);
  const pararImpulso = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => pararImpulso.current?.(), []);
  const [forca, setForca] = React.useState<{i: number; lado: number; vez: number}>({i: 0, lado: 0, vez: 0});

  // A alça mede 28 no eixo do movimento; o curso dela é o trilho menos ela — a alça nunca sai do
  // trilho (a conta da referência).
  // na trilha de cor a alça é o disco de 16 numa área de 24, e a folga das pontas (a do gradiente) é a metade dela
  const alca = cor ? t.size.space6 : t.size.space7;
  const curso = Math.max(0, trilho - alca);
  const fracao = (v: number) => (max === min ? 0 : (v - min) / (max - min));
  const texto = (v: number) => (cor ? cor.escrito(v) : formatarNumero(v, locale, format));

  // O valor vivo do gesto. Entre dois movimentos o React pode não ter desenhado ainda, então quem
  // arrasta lê e escreve aqui; a cada desenho ele volta a ser o que a tela mostra.
  const vivos = React.useRef(valores);
  vivos.current = valores;
  const gesto = React.useRef<{i: number; inicio: number; decidir: boolean} | null>(null);
  const saida = (lista: number[]) => (faixa ? lista : lista[0]) as unknown as V;

  const mudar = (i: number, bruto: number) => {
    const lista = [...vivos.current];
    // A alça para na vizinha (a referência não deixa uma passar da outra).
    const piso = i > 0 ? lista[i - 1] : min;
    const teto = i < lista.length - 1 ? lista[i + 1] : max;
    const v = limitar(noPasso(bruto, min, max, step), piso, teto);
    if (v === lista[i]) return;
    lista[i] = v;
    vivos.current = lista;
    if (value === undefined) setProprio(lista);
    mexeu();
    onValueChange?.(saida(lista));
  };
  const comprometer = () => onValueCommitted?.(saida(vivos.current));

  const sobraViva = React.useRef(0);
  sobraViva.current = sobra;
  const ctl = React.useRef<ControleDoDeslizante>(null as unknown as ControleDoDeslizante);
  ctl.current = {
    inativo,
    pegar: (i) => {
      pararImpulso.current?.(); pararImpulso.current = null; setAndando(false);
      const atual = vivos.current;
      // Duas alças no mesmo ponto: quem anda é decidido pelo primeiro movimento (para a esquerda, a
      // de baixo; para a direita, a de cima). Sem isso a alça de cima, que é a que recebe o toque,
      // ficaria presa na de baixo e a faixa não abriria para trás.
      gesto.current = {i, inicio: atual[i], decidir: atual.filter((v) => v === atual[i]).length > 1};
      setArrastando(i);
    },
    pegarNoTrilho: (e) => {
      pararImpulso.current?.(); pararImpulso.current = null; setAndando(false);
      if (curso <= 0) return;
      const bruto = vertical ? e.nativeEvent.locationY : e.nativeEvent.locationX;
      // A distância desde o começo do trilho — na vertical, o começo é embaixo.
      const p = vertical ? trilho - bruto : bruto;
      const alvo = min + limitar((p - alca / 2) / curso, 0, 1) * (max - min);
      // A alça mais perto do toque; no empate, a que fica do lado do toque.
      let i = 0;
      let melhor = Infinity;
      vivos.current.forEach((v, k) => {
        const d = Math.abs(v - alvo);
        if (d < melhor || (d === melhor && alvo > v)) { melhor = d; i = k; }
      });
      gesto.current = {i, inicio: alvo, decidir: false};
      setArrastando(i);
      mudar(i, alvo);
    },
    mover: (g) => {
      const ag = gesto.current;
      if (!ag || curso <= 0) return;
      const delta = vertical ? -g.dy : g.dx;
      if (elastico && reduzirMovimento === false) {
        // onde o dedo está, em dp desde o começo do curso: além das pontas, a borracha
        const px = fracao(ag.inicio) * curso + delta;
        setSobra(px < 0 ? -borracha(-px) : px > curso ? borracha(px - curso) : 0);
        Animated.spring(inclinacao, {toValue: Math.max(-24, Math.min(24, -g.vx * 18)), ...t.spring.springElastic, useNativeDriver: driverNativo()}).start();
      }
      if (ag.decidir && delta !== 0) {
        const iguais = vivos.current.flatMap((v, k) => (v === vivos.current[ag.i] ? [k] : []));
        ag.i = delta < 0 ? iguais[0] : iguais[iguais.length - 1];
        ag.decidir = false;
        setArrastando(ag.i);
      }
      mudar(ag.i, ag.inicio + (delta / curso) * (max - min));
    },
    soltar: (vx = 0, vy = 0) => {
      if (!gesto.current) return;
      const i = gesto.current.i;
      gesto.current = null;
      setArrastando(null);
      // O impulso: a velocidade do dedo (dp por ms, no eixo; na vertical, para cima é mais) vira caminho a mais.
      const v = (vertical ? -vy : vx) * 1000;
      if (!faixa && !elastico && reduzirMovimento === false && curso > 0 && Math.abs(v) >= IMPULSO_MINIMO) {
        const de = vivos.current[i];
        const alvo = noPasso(de + (v * IMPULSO_TEMPO / curso) * (max - min), min, max, step);
        if (alvo !== de) {
          pararImpulso.current?.(); setAndando(true);
          pararImpulso.current = animarMola(de, alvo, t.spring.springSmooth, (x) => mudar(i, x), {eps: step / 20, aoFim: () => {
            pararImpulso.current = null; setAndando(false); mudar(i, alvo); comprometer();
          }});
          return;
        }
      }
      comprometer();
      if (elastico) {
        Animated.spring(inclinacao, {toValue: 0, ...t.spring.springElastic, useNativeDriver: driverNativo()}).start();
        if (sobraViva.current !== 0) {
          pararVolta.current?.();
          pararVolta.current = animarMola(sobraViva.current, 0, t.spring.springElastic, (o) => setSobra(o), {v: vx * 1000 * 0.25, eps: 0.05});
        }
      }
    },
    passo: (i, sentido) => {
      if (inativo) return;
      const antes = vivos.current[i];
      mudar(i, antes + sentido * step);
      if (vivos.current[i] !== antes) comprometer();
      // na ponta, o passo que a mandaria além a faz forçar e voltar (não no elástico)
      else if (!elastico && ((sentido > 0 && antes >= max) || (sentido < 0 && antes <= min))) setForca((f) => ({i, lado: sentido, vez: f.vez + 1}));
    },
  };

  // O toque no trilho. A alça tem o gesto dela (abaixo) e ganha o toque quando o dedo cai nela; o
  // preenchimento não recebe toque, então a posição do dedo é sempre contada a partir do trilho.
  const gestoDoTrilho = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !ctl.current.inativo,
    onMoveShouldSetPanResponder: () => !ctl.current.inativo,
    // Arrastando, a rolagem da tela não toma o dedo.
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => ctl.current.pegarNoTrilho(e),
    onPanResponderMove: (_e, g) => ctl.current.mover(g),
    onPanResponderRelease: (_e, g) => ctl.current.soltar(g.vx, g.vy),
    onPanResponderTerminate: () => ctl.current.soltar(),
  }), []);

  const inicioF = valores.length > 1 ? fracao(valores[0]) : 0;
  const fimF = fracao(valores[valores.length - 1]);
  // O preenchimento cobre a alça inteira (a conta da referência): começa no começo da primeira alça
  // (ou do trilho) e acaba no fim da última.
  const extensao = Math.max(alca, (fimF - inicioF) * curso + alca);
  const preenchido = vertical
    ? {bottom: inicioF * curso, height: extensao}
    : {left: inicioF * curso, width: extensao};
  // A área de toque chega aos 44 no eixo de fora (o trilho tem 20).
  const folga = (t.size.targetMin - t.size.space5) / 2;
  const nomeDoGrupo = typeof label === "string" ? label : campo?.label;

  // ADR-0077: o valor do `Slider` fica na fonte do texto, com algarismos de mesma largura (o `.slider-output` da
  // web); o `numeric` sozinho seria a IBM Plex Mono, que é do app e do `KPI`.
  const textoDoValor = valores.map(texto).join(" – ");
  const letraDoValor = (x: string) => <Text size="xs" weight={500} numeric font="ui">{x}</Text>;
  const valorEscrito = showValue ? (arrastando === null && !andando
    ? <NumeroQueRola linha={t.size.textSm * t.size.leadingNormal} render={letraDoValor}>{textoDoValor}</NumeroQueRola>
    : letraDoValor(textoDoValor)) : null;

  // O trilho esticado: escala no eixo (a ponta presa é a do outro lado), um pouco mais fino quanto mais estica. A alça
  // recebe a escala inversa, para não deformar.
  const sx = trilho > 0 ? (trilho + Math.abs(sobra)) / trilho : 1;
  const sy = 1 - Math.min(0.4, (Math.abs(sobra) / LIMITE) * 0.4);
  const esticado: ViewStyle | null = sobra !== 0
    ? {transformOrigin: sobra < 0 ? "right" : "left", transform: [{scaleX: sx}, {scaleY: sy}]} : null;
  const trilhoDesenhado = (
    <View
      {...gestoDoTrilho.panHandlers}
      onLayout={(e: LayoutChangeEvent) => {
        const {width, height} = e.nativeEvent.layout;
        setTrilho(vertical ? height : width);
      }}
      hitSlop={vertical ? {left: folga, right: folga} : {top: folga, bottom: folga}}
      testID={testID ? `${testID}-trilho` : undefined}
      style={[s.trilho, noInset, vertical && s.trilhoVertical, esticado, cor && s.trilhoDeCor]}>
      {cor
        ? <FundoDeCor cor={cor} comprimento={trilho} folga={alca / 2} vertical={vertical} rtl={rtl} />
        : <View pointerEvents="none" style={[s.preenchimento, vertical ? s.preenchimentoEmPe : s.preenchimentoDeitado, preenchido]} />}
      {valores.map((v, i) => (
        <AlcaDoDeslizante
          key={i}
          indice={i}
          ctl={ctl}
          vertical={vertical}
          deslocamento={fracao(v) * curso}
          arrastando={arrastando === i}
          inativo={inativo}
          nome={thumbLabels?.[i] ?? nomeDoGrupo}
          valorEscrito={texto(v)}
          falado={cor?.falado(v)}
          pino={cor?.pino}
          porcento={Math.round(fracao(v) * 100)}
          elastico={elastico}
          contraEscala={sobra !== 0 ? [1 / sx, 1 / sy] : null}
          inclinacao={inclinacao}
          forca={forca.i === i ? forca : null}
          rotulosDasAcoes={[strings.increment, strings.decrement]}
          testID={testID ? `${testID}-alca-${i}` : undefined}
        />
      ))}
    </View>
  );

  return (
    <View testID={testID} style={[s.deslizante, vertical && s.deslizanteVertical, inativo && s.desabilitado, style]}>
      {vertical ? (
        <>
          {valorEscrito}
          {trilhoDesenhado}
          {!labelHidden && (typeof label === "string" ? <Text size="sm" weight={500}>{label}</Text> : label)}
        </>
      ) : (
        <>
          {!labelHidden
            ? <Label trailing={valorEscrito} style={s.cabeca}>{label}</Label>
            : valorEscrito && <View style={s.soValor}>{valorEscrito}</View>}
          {trilhoDesenhado}
        </>
      )}
    </View>
  );
}

function AlcaDoDeslizante({
  indice, ctl, vertical, deslocamento, arrastando, inativo, nome, valorEscrito, porcento,
  rotulosDasAcoes, testID, elastico = false, contraEscala = null, inclinacao, forca = null, falado, pino,
}: {
  /** Na trilha de cor: o que o leitor ouve e a cor do disco. */
  falado?: string;
  pino?: string;
  forca?: {lado: number; vez: number} | null;
  elastico?: boolean;
  contraEscala?: [number, number] | null;
  inclinacao?: Animated.Value;
  indice: number;
  ctl: React.RefObject<ControleDoDeslizante>;
  vertical: boolean;
  deslocamento: number;
  arrastando: boolean;
  inativo: boolean;
  nome?: string;
  valorEscrito: string;
  porcento: number;
  rotulosDasAcoes: [string, string];
  testID?: string;
}) {
  const t = useAureaTokens();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  const reduzir = useReduceMotion();
  // A bolinha encolhe a 90% enquanto o dedo arrasta — a referência e o `.slider-thumb` da web. Com
  // "menos movimento" ela salta, sem deslizar.
  const escala = React.useRef(new Animated.Value(1)).current;
  React.useEffect(() => {
    // O elástico (o lote 124): a alça INCHA na mão (1,28, a mola firme), como a da web.
    const destino = arrastando ? (elastico ? 1.28 : 0.9) : 1;
    if (reduzir !== false) { escala.setValue(destino); return; }
    const a = elastico
      ? Animated.spring(escala, {toValue: destino, ...t.spring.springFirm, useNativeDriver: driverNativo()})
      : Animated.timing(escala, {toValue: destino, duration: t.size.durationFast, useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [arrastando, reduzir, escala, t.size.durationFast, elastico, t.spring.springFirm]);

  const gesto = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !ctl.current.inativo,
    onMoveShouldSetPanResponder: () => !ctl.current.inativo,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => ctl.current.pegar(indice),
    onPanResponderMove: (_e, g) => ctl.current.mover(g),
    onPanResponderRelease: (_e, g) => ctl.current.soltar(g.vx, g.vy),
    onPanResponderTerminate: () => ctl.current.soltar(),
  }), [ctl, indice]);
  // A FORÇA (o lote 148): o empurrão para o lado da ponta, que volta com a mola elástica. Na vertical, para cima é menos.
  const empurrao = useForcaQueVolta(forca?.vez ?? 0, (forca?.lado ?? 0) * (vertical ? -1 : 1));

  // A área de toque da alça chega aos 44 nos dois eixos (ela tem 28 × 20).
  const noEixo = (t.size.targetMin - t.size.space7) / 2;
  const fora = (t.size.targetMin - t.size.space5) / 2;

  return (
    <View
      {...gesto.panHandlers}
      testID={testID}
      hitSlop={vertical ? {top: noEixo, bottom: noEixo, left: fora, right: fora}
                        : {top: fora, bottom: fora, left: noEixo, right: noEixo}}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={nome}
      // O motor do aparelho converte min, max e now para INTEIRO, e um valor fracionário (0,75)
      // derruba a ponte — por isso a escala de 0 a 100, como na referência; quem fala o valor é o
      // `text`, já formatado.
      accessibilityValue={{min: 0, max: 100, now: porcento, text: falado ?? valorEscrito}}
      // O `react-native-web` 0.21 lê só os `aria-value*` (o `accessibilityValue` em objeto ficou para trás): sem eles, o
      // `role="slider"` saía sem valor no navegador. O aparelho junta os dois com o mesmo número (bloco 1, 24/10/2026).
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={porcento} aria-valuetext={falado ?? valorEscrito}
      accessibilityActions={[{name: "increment", label: rotulosDasAcoes[0]}, {name: "decrement", label: rotulosDasAcoes[1]}]}
      onAccessibilityAction={(e: AccessibilityActionEvent) => {
        const nomeDaAcao = e.nativeEvent.actionName;
        if (nomeDaAcao === "increment") ctl.current.passo(indice, 1);
        else if (nomeDaAcao === "decrement") ctl.current.passo(indice, -1);
      }}
      {...estadoAcessivel({disabled: inativo})}
      style={[s.alca, vertical ? s.alcaEmPe : s.alcaDeitada, pino != null && s.alcaDeCor, vertical ? {bottom: deslocamento} : {left: deslocamento},
        {transform: [vertical ? {translateY: empurrao} : {translateX: empurrao},
          ...(contraEscala ? [{scaleX: contraEscala[0]}, {scaleY: contraEscala[1]}] : [])]}]}>
      {/* A BOLHA (o lote 148, como a web): sobre a alça na mão, crescendo com a mola firme. Só desenho. Vem ANTES da bolinha
          na árvore (ela fica fora da alça, por cima; a bolinha continua sendo a última peça da alça). */}
      {!elastico && pino == null && <BolhaDoValor ligado={arrastando} texto={valorEscrito} vertical={vertical} />}
      {pino != null
        ? (
          <View testID={testID ? `${testID}-disco` : undefined} style={s.disco}>
            {/* o xadrez aparece através da cor transparente, como na web */}
            <View style={s.miolo}>
              <View style={[s.quadro, {top: 0, left: 0}]} /><View style={[s.quadro, {bottom: 0, right: 0}]} />
              <View style={[s.miolinho, {backgroundColor: pino}]} />
            </View>
          </View>
        )
        : <Animated.View style={[s.bolinha, maisContraste && {backgroundColor: marcaDoControle(t, t.color.controlThumb, true)},
          {transform: [{scale: escala}]}]} />}
      {/* A etiqueta do valor (o elástico, o lote 124): sobre a alça, presa embaixo, inclina com a velocidade. Desenho só:
          quem diz o valor é a própria alça (`accessibilityValue`). */}
      {elastico && arrastando && inclinacao
        ? <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
            style={{position: "absolute", bottom: "100%", marginBottom: t.size.space3, alignSelf: "center", minWidth: t.size.space10,
              alignItems: "center", paddingHorizontal: t.size.space3, paddingVertical: t.size.space1, ...canto(t.size.radiusControl),
              backgroundColor: t.color.foreground, transformOrigin: "bottom",
              transform: [{rotate: inclinacao.interpolate({inputRange: [-24, 24], outputRange: ["-24deg", "24deg"]})}]}}>
            <Text size="sm" weight={600} numeric style={{color: t.color.background}}>{valorEscrito}</Text>
          </Animated.View>
        : null}
    </View>
  );
}

/**
 * O fundo da trilha de cor (`.slider-color .slider-track` da web): o gradiente do canal de ponta a ponta, com as paradas
 * começando e acabando na folga do disco, e, no alfa, o xadrez embaixo. Desenhado com o `react-native-svg`, que o pacote
 * já pede. Na escrita da direita para a esquerda o começo é a direita.
 */
function FundoDeCor({cor, comprimento, folga, vertical, rtl}: {cor: TrilhaDeCor; comprimento: number; folga: number; vertical: boolean; rtl: boolean}) {
  const t = useAureaTokens();
  const id = React.useId().replace(/[^A-Za-z0-9]/g, "");
  const n = cor.paradas.length - 1;
  const onde = (i: number) => (comprimento > 2 * folga ? (folga + (comprimento - 2 * folga) * (i / n)) / comprimento : i / n);
  const quadro = t.size.space1;
  const raio = t.size.space5 / 2;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{position: "absolute", top: 0, right: 0, bottom: 0, left: 0}}>
      <Svg width="100%" height="100%">
        <Defs>
          {cor.xadrez && (
            <Pattern id={`${id}x`} width={quadro * 2} height={quadro * 2} patternUnits="userSpaceOnUse">
              <Rect x={0} y={0} width={quadro * 2} height={quadro * 2} fill="#ffffff" />
              <Rect x={0} y={0} width={quadro} height={quadro} fill="#c8c8c8" />
              <Rect x={quadro} y={quadro} width={quadro} height={quadro} fill="#c8c8c8" />
            </Pattern>
          )}
          <LinearGradient id={`${id}g`} x1={vertical ? "0" : rtl ? "1" : "0"} y1={vertical ? "1" : "0"}
                          x2={vertical ? "0" : rtl ? "0" : "1"} y2="0">
            {cor.paradas.map((p, i) => <Stop key={i} offset={onde(i)} stopColor={p.cor} stopOpacity={p.alfa} />)}
          </LinearGradient>
        </Defs>
        {cor.xadrez && <Rect x={0} y={0} width="100%" height="100%" rx={raio} fill={`url(#${id}x)`} />}
        <Rect x={0} y={0} width="100%" height="100%" rx={raio} fill={`url(#${id}g)`} />
      </Svg>
    </View>
  );
}

/** A BOLHA DO VALOR (o lote 148): a etiqueta do elástico, sem o balanço, sobre a alça (em pé, ao lado); cresce de 0 com a
 *  mola firme quando a mão pega a alça, e some de uma vez ao soltar. Escondida do leitor de tela (quem diz o valor é a alça). */
function BolhaDoValor({ligado, texto, vertical}: {ligado: boolean; texto: string; vertical: boolean}) {
  const t = useAureaTokens();
  const v = useMarcaQueEntra(ligado);
  if (!ligado) return null;
  return (
    <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[{position: "absolute", minWidth: t.size.space10, alignItems: "center", paddingHorizontal: t.size.space3, paddingVertical: t.size.space1,
        ...canto(t.size.radiusControl), backgroundColor: t.color.foreground, transform: [{scale: v}]},
        vertical ? {left: "100%", marginLeft: t.size.space2, transformOrigin: "left"} : {bottom: "100%", marginBottom: t.size.space3, alignSelf: "center", transformOrigin: "bottom"}]}>
      <Text size="sm" weight={600} numeric style={{color: t.color.background}}>{texto}</Text>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// OTPField
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface OTPFieldProps {
  /** Quantas casas. Obrigatório, como na web: sem ele o campo não sabe quando está completo. */
  length: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Esconde os dígitos atrás de um ponto. */
  mask?: boolean;
  /** O tracinho entre os grupos: a cada `groupSize` casas (3 num código de 6), como na web. */
  groupSize?: number;
  /** `secondary`: o cinza do `Input` secundário, sem a sombra, para pôr sobre um cartão. O padrão, `primary`. */
  variant?: "primary" | "secondary";
  disabled?: boolean;
  /** O nome do campo para o leitor de tela. Dentro de um `Field`, vale o rótulo dele. */
  label?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const soDigitos = (s: string) => s.replace(/\D/g, "");

/**
 * O próximo valor a partir do texto do campo escondido. Só dígitos (o `numeric` da web), cortado
 * no tamanho. Quando chegam vários dígitos de uma vez — colar, ou o código do SMS que o sistema
 * preenche — e eles formam um código inteiro, o código colado vence o que já estava escrito.
 */
function proximoCodigo(anterior: string, texto: string, tamanho: number): string {
  const novo = soDigitos(texto);
  if (novo.length > anterior.length + 1) {
    const colado = texto.startsWith(anterior) ? soDigitos(texto.slice(anterior.length)) : novo;
    if (colado.length >= tamanho) return colado.slice(0, tamanho);
  }
  return novo.slice(0, tamanho);
}

/**
 * O dígito que acabou de entrar SOBE na casa dele (o lote 135): de 6 abaixo e apagado até o lugar, no tempo e na curva de
 * quem abre (`durationSlow`, `easeEmphasized`); vários de uma vez (colar, o código do SMS) sobem em onda, 40 entre um e o
 * outro. Sem desfoque (o aparelho não desenha borrão barato). A caixa só existe durante a subida: em repouso, a casa é a
 * de sempre.
 */
function DigitoQueSobe({ordem, aoFim, children}: {ordem: number; aoFim: () => void; children: React.ReactNode}) {
  const t = useAureaTokens();
  const v = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    const a = Animated.timing(v, {toValue: 1, duration: t.size.durationSlow, delay: Math.min(ordem, 8) * 40,
      easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo()});
    a.start(() => aoFim());
    return () => a.stop();
  }, []);
  return <Animated.View style={{opacity: v, transform: [{translateY: v.interpolate({inputRange: [0, 1], outputRange: [t.size.space1 + t.size.space05, 0]})}]}}>{children}</Animated.View>;
}

/**
 * Os dígitos que mudaram desde a última vez e o balanço quando o erro APARECE (o lote 135). Com "menos movimento" — ou
 * enquanto o sistema não respondeu —, nada sobe e nada balança.
 */
function useCasasComVida(valor: string, mask: boolean | undefined, invalido: boolean) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const antes = React.useRef(valor);
  const [subindo, setSubindo] = React.useState<Record<number, {ordem: number; vez: number}>>({});
  const vez = React.useRef(0);
  React.useEffect(() => {
    const de = antes.current; antes.current = valor;
    if (mask || de === valor || reduzir !== false) return;
    const novos: Record<number, {ordem: number; vez: number}> = {};
    let ordem = 0;
    for (let i = 0; i < valor.length; i++) if (valor[i] !== de[i]) novos[i] = {ordem: ordem++, vez: ++vez.current};
    if (ordem) setSubindo((s) => ({...s, ...novos}));
  }, [valor]);
  const terminou = (i: number, n: number) => setSubindo((s) => {
    if (s[i]?.vez !== n) return s;
    const {[i]: _, ...resto} = s; return resto;
  });
  const balanco = React.useRef(new Animated.Value(0)).current;
  const [balancando, setBalancando] = React.useState(false);
  const eraInvalido = React.useRef(invalido);
  React.useEffect(() => {
    const era = eraInvalido.current; eraInvalido.current = invalido;
    if (!invalido || era || reduzir !== false) return;
    // um balanço só, de 6 que diminui, no tempo de quem abre; o fim é o lugar de sempre
    setBalancando(true);
    const a = Animated.sequence([-6, 5, -3, 2, 0].map((x) => Animated.timing(balanco, {toValue: x, duration: t.size.durationSlow / 5,
      easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo()})));
    a.start(() => setBalancando(false));
    return () => a.stop();
  }, [invalido]);
  return {subindo, terminou, balanco: balancando ? {transform: [{translateX: balanco}]} : null};
}

/**
 * O campo de código de uso único — a anatomia da referência: UM campo de texto invisível por cima
 * das casas, que só desenham. É ele que recebe o teclado, o colar e o código do SMS
 * (`textContentType="oneTimeCode"` no iPhone, `autoComplete="sms-otp"` no Android).
 *
 *     <Field label="Código enviado por SMS"><OTPField length={6} value={codigo} onValueChange={setCodigo} /></Field>
 *
 * A casa da vez ganha a borda do foco e o cursor que pisca (parado com "menos movimento"). Só
 * dígitos entram, como na web. Para o leitor de tela é um campo só, com o nome do `label` (ou do
 * `Field`); as casas ficam fora da árvore, para ele não ler cada dígito duas vezes.
 */
export function OTPField({length, value, defaultValue, onValueChange, mask, disabled, label, groupSize, variant, style, testID}: OTPFieldProps) {
  const t = useAureaTokens();
  // ADR-0078: dentro de uma superfície branca o campo volta ao cinza.
  const naSuperficie = useNaSuperficie();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  const strings = useAureaStrings();
  const campo = useCampo();
  const pele = usePeleSobreAMarca();
  const inativo = disabled ?? campo?.disabled ?? false;
  const invalido = campo?.invalido ?? false;
  const [proprio, setProprio] = React.useState(() => soDigitos(defaultValue ?? "").slice(0, length));
  const valor = value !== undefined ? soDigitos(value).slice(0, length) : proprio;
  const [focado, setFocado] = React.useState(false);
  const campoRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const vida = useCasasComVida(valor, mask, invalido);
  // O lote 147: o anel do foco DESLIZA de uma casa para a outra (a da vez anda quando se digita ou se apaga). Durante o
  // deslize, a casa nova não pinta a própria borda: quem a desenha é o anel que chega.
  const daVez = focado && valor.length < length ? valor.length : -1;
  const lugares = React.useRef<Array<{x: number; y: number; w: number; h: number}>>([]);
  const anel = useAnelQueDesliza(daVez);

  // Com `Form errors`, mudar o código limpa a frase do campo (o `Field name`).
  const mexeu = useAvisoDeMudanca(value);
  const aoDigitar = (texto: string) => {
    const novo = proximoCodigo(valor, texto, length);
    // Letra rejeitada: o valor não muda, e o campo controlado volta sozinho ao que era.
    if (novo === valor) return;
    mexeu();
    if (value === undefined) setProprio(novo);
    onValueChange?.(novo);
  };

  return (
    <Pressable
      onPress={() => campoRef.current?.focus()}
      disabled={inativo}
      accessible={false}
      testID={testID}
      style={[s.codigo, inativo && s.desabilitado, style]}>
      {/* o balanço do erro vai numa caixa por fora: a fila continua a `View` de sempre */}
      <Animated.View style={vida.balanco}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={s.casas}>
        {Array.from({length}, (_, i) => {
          const digito = valor[i];
          // A da vez é a primeira vazia, só com o campo em foco; cheio, nenhuma (a referência).
          const ativa = focado && i === valor.length;
          const anelChegando = anel.indo != null && anel.indo.para === i;
          const traco = !!groupSize && groupSize > 0 && (i + 1) % groupSize === 0 && i < length - 1;
          return (
            <React.Fragment key={i}>
            <View
              testID={testID ? `${testID}-casa-${i}` : undefined}
              onLayout={(e) => { const l = e.nativeEvent.layout; lugares.current[i] = {x: l.x, y: l.y, w: l.width, h: l.height}; }}
              style={[
                s.casa,
                fundoDeCampo(t, naSuperficie, maisContraste),
                // o cinza do `.input-secondary` da web, sem a sombra do campo branco
                variant === "secondary" && {backgroundColor: t.color.secondary, boxShadow: []},
                ativa && s.casaAtiva,
                ativa && !anelChegando && {borderColor: focoDoCampo(t, maisContraste)},
                ativa && anelChegando && {borderColor: "transparent"},
                invalido && s.casaInvalida,
                // Sobre a marca vale a tinta, inclusive no lugar do vermelho — a regra do `Input`.
                pele && {borderColor: "transparent", backgroundColor: pele.backgroundColor},
              ]}>
              {digito != null
                ? (mask
                  ? <View style={[s.ponto, pele && {backgroundColor: pele.color}]} />
                  : vida.subindo[i]
                    ? <DigitoQueSobe key={vida.subindo[i].vez} ordem={vida.subindo[i].ordem} aoFim={() => vida.terminou(i, vida.subindo[i]!.vez)}>
                        <Text style={[s.digito, pele && {color: pele.color}]}>{digito}</Text>
                      </DigitoQueSobe>
                    : <Text style={[s.digito, pele && {color: pele.color}]}>{digito}</Text>)
                : ativa ? <CursorDoCodigo cor={pele?.color} /> : null}
            </View>
            {traco && <View testID={testID ? `${testID}-traco-${i}` : undefined}
                            style={[s.traco, pele && {backgroundColor: pele.color}]} />}
            </React.Fragment>
          );
        })}
        {anel.indo && lugares.current[anel.indo.de] && lugares.current[anel.indo.para] && (() => {
          const de = lugares.current[anel.indo.de], para = lugares.current[anel.indo.para];
          return <Animated.View pointerEvents="none" style={{position: "absolute", left: de.x, top: de.y, width: de.w, height: de.h,
            borderWidth: t.size.focusWidth, ...(pele ? {borderColor: "transparent"} : {borderColor: focoDoCampo(t, maisContraste)}), ...canto(t.size.radiusControl),
            transform: [{translateX: anel.x.interpolate({inputRange: [0, 1], outputRange: [0, para.x - de.x]})}]}} />;
        })()}
      </View>
      </Animated.View>
      <TextInput
        ref={campoRef}
        testID={testID ? `${testID}-campo` : undefined}
        value={valor}
        onChangeText={aoDigitar}
        onFocus={() => setFocado(true)}
        onBlur={() => setFocado(false)}
        editable={!inativo}
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === "android" ? "sms-otp" : "one-time-code"}
        autoCorrect={false}
        autoCapitalize="none"
        // Sem `maxLength`: um limite no campo cortaria o texto colado ANTES de a Aurea achar o
        // código dentro dele ("Seu código é 123456").
        // No iPhone, com opacidade zero o campo não aceita colar — então 0,02 e a letra
        // transparente, e o cursor do sistema escondido (o desenhado é o da casa).
        caretHidden={Platform.OS === "ios"}
        accessibilityLabel={label ?? campo?.label}
        accessibilityHint={campo?.hint}
        accessibilityValue={{text: `${valor.length} ${strings.positionOf} ${length}`}}
        {...estadoAcessivel({disabled: inativo})}
        aria-invalid={invalido || undefined}
        style={[s.campoEscondido, Platform.select<TextStyle>({ios: {opacity: 0.02, color: "transparent"}, default: {opacity: 0}})]}
      />
    </Pressable>
  );
}

/** O ANEL QUE DESLIZA (o lote 147): quando a casa da vez muda com o campo em foco (de uma casa para outra, as duas
 *  existindo), `indo` diz de onde para onde e `x` anda de 0 a 1 com a mola firme; no fim, `indo` volta a `null`. Com menos
 *  movimento, nada. */
function useAnelQueDesliza(daVez: number): {indo: {de: number; para: number} | null; x: Animated.Value} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const x = React.useRef(new Animated.Value(0)).current;
  const [indo, setIndo] = React.useState<{de: number; para: number} | null>(null);
  const antes = React.useRef(daVez);
  React.useLayoutEffect(() => {
    const era = antes.current; antes.current = daVez;
    if (era < 0 || daVez < 0 || era === daVez || reduzir !== false) { setIndo(null); return; }
    setIndo({de: era, para: daVez});
  }, [daVez]);
  React.useEffect(() => {
    if (!indo) return;
    x.setValue(0);
    const a = Animated.spring(x, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo()});
    a.start(({finished}) => { if (finished) setIndo(null); });
    return () => a.stop();
  }, [indo]);
  return {indo, x};
}

function CursorDoCodigo({cor}: {cor?: string}) {
  const t = useAureaTokens();
  const s = folha(t);
  const reduzir = useReduceMotion();
  const opacidade = React.useRef(new Animated.Value(1)).current;
  React.useEffect(() => {
    // Parado e aceso com "menos movimento" (e enquanto o sistema não respondeu).
    if (reduzir !== false) { opacidade.setValue(1); return; }
    // O piscar da referência: 500 ms para apagar, 500 para acender.
    const laco = Animated.loop(Animated.sequence([
      Animated.timing(opacidade, {toValue: 0, duration: 500, useNativeDriver: driverNativo()}),
      Animated.timing(opacidade, {toValue: 1, duration: 500, useNativeDriver: driverNativo()}),
    ]));
    laco.start();
    return () => laco.stop();
  }, [opacidade, reduzir]);
  return <Animated.View pointerEvents="none" style={[s.cursor, cor != null && {backgroundColor: cor}, {opacity: opacidade}]} />;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// TagGroup
// ─────────────────────────────────────────────────────────────────────────────────────────────

export type AureaTagGroupSelectionMode = "none" | "single" | "multiple";
export type AureaTagSize = "sm" | "md" | "lg";
export type AureaTagVariant = "default" | "surface";

export interface AureaTagItem {
  id: string;
  label: React.ReactNode;
  /** O texto do nome do X ("Remover Design"), quando o `label` não é texto. */
  textValue?: string;
  /** O nome de um glifo do registro, ou o próprio desenho (R-11). */
  icon?: AureaIcon;
  disabled?: boolean;
}

export interface TagGroupProps {
  /** O nome do grupo. `labelHidden` o tira da tela e deixa para o leitor de tela. */
  label: React.ReactNode;
  labelHidden?: boolean;
  description?: React.ReactNode;
  /** A frase de erro. O mesmo nome do `Field`, e o da web. */
  error?: React.ReactNode;
  /** @deprecated Use `error`. Continua valendo; com os dois, vale o `error`. */
  errorMessage?: React.ReactNode;
  items: readonly AureaTagItem[];
  selectionMode?: AureaTagGroupSelectionMode;
  selectedKeys?: readonly string[];
  defaultSelectedKeys?: readonly string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Com ele, cada etiqueta ganha o X. */
  onRemove?: (ids: string[]) => void;
  size?: AureaTagSize;
  variant?: AureaTagVariant;
  /** Registro local de ícones (o `x` e os das etiquetas), quando não há um em contexto. */
  icons?: AureaIconRegistry;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * As medidas de cada tamanho, as da referência: em cima e embaixo 2 · 4 · 6, dos lados 8 · 10 · 12,
 * vão 4 · 4 · 6, letra 12 · 14 · 16 na linha de 16 · 20 · 24.
 */
const medidasDaEtiqueta = (t: AureaTokens, tamanho: AureaTagSize) =>
  tamanho === "sm"
    ? {vertical: t.size.space05, lados: t.size.space2, vao: t.size.space1, letra: t.size.textXs, linha: t.size.space4}
    : tamanho === "lg"
      ? {vertical: t.size.space1 + t.size.space05, lados: t.size.space3, vao: t.size.space1 + t.size.space05,
         letra: t.size.textBase, linha: t.size.space6}
      : {vertical: t.size.space1, lados: t.size.space2 + t.size.space05, vao: t.size.space1, letra: t.size.textSm,
         linha: t.size.space5};

/**
 * A mistura de duas cores opacas, `pct` da primeira — o `color-mix()` da web, que o React Native
 * não tem. ⚠ A conta é em sRGB; a web mistura em OKLab. Com 10% a diferença não passa de um ponto
 * por canal. Cor que não for hex de seis cai na segunda, para nunca entregar uma cor que o motor
 * descarte.
 */
function misturar(a: string, b: string, pct: number): string {
  const hex = /^#[0-9a-fA-F]{6}$/;
  if (!hex.test(a) || !hex.test(b)) return b;
  const ca = parseInt(a.slice(1), 16);
  const cb = parseInt(b.slice(1), 16);
  return "#" + [16, 8, 0]
    .map((d) => Math.round(((ca >> d) & 255) * pct + ((cb >> d) & 255) * (1 - pct)).toString(16).padStart(2, "0"))
    .join("");
}

const textoDaEtiqueta = (it: AureaTagItem) => it.textValue ?? (typeof it.label === "string" ? it.label : "");

/**
 * O grupo de etiquetas da referência: as etiquetas numa fila que quebra, com rótulo, descrição e
 * erro; escolha de nenhuma, uma ou várias; e o X de tirar.
 *
 *     <TagGroup label="Assuntos" selectionMode="multiple" items={assuntos}
 *               selectedKeys={escolhidos} onSelectionChange={setEscolhidos} onRemove={tirar} />
 *
 * ⚠ **O X é IRMÃO da etiqueta, e não filho**, ao contrário da referência (lá o botão de tirar mora
 * dentro do item tocável). No iPhone, um tocável dentro de outro some para o VoiceOver (`check
 * 43`); aqui a etiqueta é uma moldura com duas partes lado a lado — a que escolhe e a que tira —,
 * como o `.tag-main` e o `.tag-remove` da web.
 *
 * Com escolha, cada etiqueta é um botão com o estado `selected`; sem escolha, é só texto. A
 * escolhida ganha o fundo com 10% da marca e a letra no destaque (`primaryEmphasis`), a pintura
 * da web.
 */
/**
 * A ETIQUETA QUE CHEGA (o lote 139, o 1.0-G): a que entra DEPOIS da primeira montagem cresce de 0,6 aparecendo, com a mola
 * firme — o mesmo da web. A que já estava na tela não se move; com menos movimento, nada se move.
 */
// O lote 148: e as que ficam DESLIZAM até o lugar novo quando uma entra ou sai (o `onLayout` diz o lugar; a mola firme
// leva), e cada uma diz onde está, para a que sai encolher no lugar dela.
type MedivelNaFila = {measureLayout?: (outro: unknown, ok: (x: number, y: number, w: number, h: number) => void, falhou?: () => void) => void};
function EtiquetaQueChega({nova, aoMedir, vez, fila, children}: {nova: boolean; aoMedir?: (c: {x: number; y: number; width: number; height: number}) => void;
  /** Muda quando a fila muda (uma entrou, saiu ou foi escolhida): a etiqueta se mede de novo contra a `fila`. */
  vez: string; fila: React.RefObject<unknown>; children: React.ReactNode}) {
  const v = useEntradaNova(nova);
  const lugar = useLugarQueDesliza(aoMedir);
  const eu = React.useRef<MedivelNaFila | null>(null);
  React.useLayoutEffect(() => {
    const no = eu.current, raiz = fila.current;
    if (no?.measureLayout && raiz) no.measureLayout(raiz, (x, y, width, height) => lugar.mover({x, y, width, height}), () => {});
  }, [vez]);
  const transform = nova ? [...lugar.transform, {scale: v.interpolate({inputRange: [0, 1], outputRange: [0.6, 1]})}] : lugar.transform;
  return <Animated.View ref={eu as never} onLayout={lugar.aoMedir} style={{opacity: nova ? v : 1, transform}}>{children}</Animated.View>;
}

/** A ETIQUETA QUE SAI (o lote 148): uma cópia só de desenho, no lugar onde a tirada estava, que encolhe de 1 a 0,6 e some no
 *  tempo curto; no fim, `aoFim`. Escondida do leitor de tela e do toque. */
function EtiquetaQueSai({caixa, aoFim, children}: {caixa: {x: number; y: number; width: number; height: number}; aoFim: () => void; children: React.ReactNode}) {
  const t = useAureaTokens();
  const v = React.useRef(new Animated.Value(1)).current;
  React.useEffect(() => {
    const a = Animated.timing(v, {toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo()});
    a.start(() => aoFim());
    return () => a.stop();
  }, []);
  return (
    <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{position: "absolute", left: caixa.x, top: caixa.y, width: caixa.width, height: caixa.height,
        opacity: v, transform: [{scale: v.interpolate({inputRange: [0, 1], outputRange: [0.6, 1]})}]}}>
      {children}
    </Animated.View>
  );
}

/** O VISTO DA ESCOLHIDA (o lote 148, como a web): cresce de 0 com a mola firme quando a etiqueta passa a escolhida; some de
 *  uma vez ao desmarcar. Na primeira montagem, nada se move. */
function VistoDaEtiqueta({ligado, cor, icons}: {ligado: boolean; cor: string; icons?: AureaIconRegistry}) {
  const t = useAureaTokens();
  const v = useMarcaQueEntra(ligado);
  if (!ligado) return null;
  return <Animated.View style={{transform: [{scale: v}]}}><Icon name="check" weight="bold" size={t.size.space3} color={cor} icons={icons} /></Animated.View>;
}

export function TagGroup({
  label, labelHidden, description, error, errorMessage: errorMessageAntigo, items, selectionMode = "none", selectedKeys,
  defaultSelectedKeys, onSelectionChange, onRemove, size = "md", variant = "default", icons, style, testID,
}: TagGroupProps) {
  const errorMessage = error ?? errorMessageAntigo;
  const t = useAureaTokens();
  useRegraDoAltoContraste();
  const s = folha(t);
  const strings = useAureaStrings();
  const [proprio, setProprio] = React.useState<readonly string[]>(defaultSelectedKeys ?? []);
  const escolhidos = selectedKeys ?? proprio;
  const escolhe = selectionMode !== "none";
  const m = medidasDaEtiqueta(t, size);
  // O lote 139: o que estava na PRIMEIRA montagem não anima; o que chega depois, sim.
  const montado = React.useRef(false);
  React.useEffect(() => { montado.current = true; }, []);
  // O lote 148: a tirada ENCOLHE onde estava. O lugar de cada uma (o último `onLayout`) e a lista de antes ficam guardados;
  // quando um id some da lista, a cópia dele entra em `saindo`, até o fim do encolher. Com menos movimento, some de uma vez.
  const reduzir = useReduceMotion();
  const lugares = React.useRef(new Map<string, {x: number; y: number; width: number; height: number}>());
  const antes = React.useRef(items);
  const [saindo, setSaindo] = React.useState<Array<{it: AureaTagItem; caixa: {x: number; y: number; width: number; height: number}; escolhida: boolean}>>([]);
  const fila = React.useRef<unknown>(null);
  const vez = `${items.map((it) => it.id).join(" ")}|${escolhidos.join(" ")}`;
  React.useLayoutEffect(() => {
    const velhas = antes.current; antes.current = items;
    if (velhas === items || reduzir !== false) return;
    const ficam = new Set(items.map((it) => it.id));
    const sairam = velhas.flatMap((it) => {
      const caixa = lugares.current.get(it.id);
      return !ficam.has(it.id) && caixa ? [{it, caixa, escolhida: escolhe && escolhidos.includes(it.id)}] : [];
    });
    if (sairam.length) setSaindo((sa) => [...sa, ...sairam]);
  }, [items]);

  const escolher = (it: AureaTagItem) => {
    if (!escolhe || it.disabled) return;
    const ja = escolhidos.includes(it.id);
    const novo = selectionMode === "multiple"
      ? (ja ? escolhidos.filter((x) => x !== it.id) : [...escolhidos, it.id])
      : (ja ? [] : [it.id]);
    if (selectedKeys === undefined) setProprio(novo);
    onSelectionChange?.(novo);
  };

  // As áreas de toque chegam aos 44: a parte que escolhe, pela altura da linha; o X (12), pelos
  // quatro lados — e o pedaço do X que cai em cima do texto fica com o texto (`principal`, acima).
  const folgaDoTexto = Math.max(0, (t.size.targetMin - m.linha) / 2);
  const folgaDoX = (t.size.targetMin - t.size.space3) / 2;
  // No cartão `inset` a etiqueta era da cor dele (item 28, o par da web).
  const noInset = useFundoEmVolta() === "inset";
  const fundo = variant === "surface" ? t.color.card : noInset ? preenchimento(t, 2) : t.color.secondary;
  const letra = variant === "surface" ? t.color.cardForeground : t.color.secondaryForeground;

  return (
    <View testID={testID} style={[s.grupo, style]}>
      {/* Item 63 (ADR-0094): com erro, o nome do grupo fica vermelho, como o rótulo do `Field`. */}
      {!labelHidden && <Label>{errorMessage != null && errorMessage !== false && typeof label === "string"
        ? <Text size="sm" weight={500} tone="danger">{label}</Text> : label}</Label>}
      <View
        ref={fila as never}
        accessibilityRole="list"
        accessibilityLabel={typeof label === "string" ? label : undefined}
        style={s.lista}>
        {items.map((it) => {
          const escolhida = escolhe && escolhidos.includes(it.id);
          const cor = escolhida ? t.color.primaryEmphasis : letra;
          const conteudo = (
            <>
              {escolhe && <VistoDaEtiqueta ligado={escolhida} cor={cor} icons={icons} />}
              {it.icon != null && <Icon name={it.icon} size="sm" color={cor} icons={icons} />}
              <Text weight={500} numberOfLines={1}
                    style={{fontSize: m.letra, lineHeight: m.linha, color: cor}}>{it.label}</Text>
            </>
          );
          const estiloPrincipal = [s.principal, {gap: m.vao}];
          return (
            <EtiquetaQueChega key={it.id} nova={montado.current} vez={vez} fila={fila} aoMedir={(c) => { lugares.current.set(it.id, c); }}>
            <View
              role="listitem"
              {...marcaHC(escolhida ? "escolhida" : "desligada")}
              testID={testID ? `${testID}-${it.id}` : undefined}
              style={[
                s.etiqueta,
                {gap: m.vao, paddingVertical: m.vertical, paddingHorizontal: m.lados,
                 // O fundo existe desde a montagem; escolher só troca a cor (a regra do raio no Android).
                 backgroundColor: escolhida ? misturar(t.color.primary, t.color.secondary, 0.1) : fundo},
                it.disabled && s.desabilitado,
              ]}>
              {escolhe ? (
                <Pressable
                  onPress={it.disabled ? undefined : () => escolher(it)}
                  disabled={it.disabled}
                  accessibilityRole="button"
                  accessibilityLabel={textoDaEtiqueta(it) || undefined}
                  {...estadoAcessivel({selected: escolhida, disabled: !!it.disabled}, "button")}
                  hitSlop={{top: folgaDoTexto, bottom: folgaDoTexto, left: m.lados, right: onRemove ? 0 : m.lados}}
                  testID={testID ? `${testID}-${it.id}-escolher` : undefined}
                  style={estiloPrincipal}>
                  {conteudo}
                </Pressable>
              ) : (
                <View style={estiloPrincipal}>{conteudo}</View>
              )}
              {onRemove && (
                <Pressable
                  onPress={it.disabled ? undefined : () => onRemove([it.id])}
                  disabled={it.disabled}
                  accessibilityRole="button"
                  accessibilityLabel={`${strings.fileRemove} ${textoDaEtiqueta(it)}`.trim()}
                  {...estadoAcessivel({disabled: !!it.disabled})}
                  hitSlop={folgaDoX}
                  testID={testID ? `${testID}-${it.id}-remover` : undefined}
                  style={s.remover}>
                  <Icon name="x" weight="bold" size={t.size.space3} color={cor} icons={icons} />
                </Pressable>
              )}
            </View>
            </EtiquetaQueChega>
          );
        })}
        {saindo.map(({it, caixa, escolhida}) => {
          const cor = escolhida ? t.color.primaryEmphasis : letra;
          return (
            <EtiquetaQueSai key={`saindo-${it.id}`} caixa={caixa}
              aoFim={() => setSaindo((sa) => sa.filter((x) => x.it.id !== it.id))}>
              <View style={[s.etiqueta, {gap: m.vao, paddingVertical: m.vertical, paddingHorizontal: m.lados,
                backgroundColor: escolhida ? misturar(t.color.primary, t.color.secondary, 0.1) : fundo}]}>
                <View style={[s.principal, {gap: m.vao}]}>
                  {escolhida && <Icon name="check" weight="bold" size={t.size.space3} color={cor} icons={icons} />}
                  {it.icon != null && <Icon name={it.icon} size="sm" color={cor} icons={icons} />}
                  <Text weight={500} numberOfLines={1} style={{fontSize: m.letra, lineHeight: m.linha, color: cor}}>{it.label}</Text>
                </View>
                {onRemove && <View style={s.remover}><Icon name="x" weight="bold" size={t.size.space3} color={cor} icons={icons} /></View>}
              </View>
            </EtiquetaQueSai>
          );
        })}
      </View>
      {description != null && (typeof description === "string"
        ? <Text size="xs" tone="muted">{description}</Text> : description)}
      {errorMessage != null && (typeof errorMessage === "string"
        ? <Text size="xs" tone="danger">{errorMessage}</Text> : errorMessage)}
    </View>
  );
}
