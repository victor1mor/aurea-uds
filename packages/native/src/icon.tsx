// Aurea nativo — `Icon`, e a razão de ele existir apesar de `icons/<nome>` já desenhar.
//
// A **cláusula 4 da ADR-0038** manda: *"`<Icon name>` continua existindo, para a paridade de API
// com a web — mas como REGISTRO QUE O APP MONTA com o que usa, nunca como mapa dos 2856, que
// anularia tudo acima"*. "Tudo acima" é a cláusula 1: o caminho profundo
// (`@aurea-uds/native/icons/plus`) não depende do tree-shaking do Metro, que é experimental.
//
// Então este arquivo **não importa ícone nenhum**. Ele recebe os que o app já importou.
//
//     import Plus from "@aurea-uds/native/icons/plus";
//     import CaretDown from "@aurea-uds/native/icons/caret-down";
//
//     const ICONES = criarRegistroDeIcones({plus: Plus, "caret-down": CaretDown});
//     <AureaProvider icons={ICONES}>          // ou <Icon icons={ICONES} name="plus" />
//
// **Por que ter `<Icon name>` se o caminho profundo já funciona?** Porque as fichas da Aurea
// falam em nome de ícone (`leadingIcon: IconName`), e um `Button` que recebe `"plus"` precisa de
// alguém que saiba desenhá-lo. Sem o registro, cada componente que aceita ícone teria de receber
// um componente — o que empurra a decisão para a tela, uma prop de cada vez.
import * as React from "react";
import {Animated, Easing, View} from "react-native";
import {driverNativo, useReduceMotion} from "./movimento.js";
import Svg, {Circle, Path, Rect} from "react-native-svg";
import {useAureaTokens} from "./theme.js";

/** O que cada módulo de `icons/*` exporta por padrão. */
export type AureaIconComponent = (props: {size?: number; color?: string}) => React.ReactElement;

/**
 * Um ícone: o NOME de um glifo do registro (`"truck"`) ou o próprio DESENHO (`Logo`) — R-11,
 * 02/10/2026. É o jeito da referência: lá nenhuma peça recebe nome de ícone, o app põe o componente
 * dele dentro. Aqui os dois valem em toda prop de ícone, e o desenho dispensa registro e
 * `declare module`: o logotipo do app entra como `icon={Logo}`, com o `Logo` de `criarGlifo` ou o
 * `default` de um `icons/*`. Ele recebe o `size` e a `color` que a peça pedir.
 *
 * ⚠ O desenho passado direto não tem forma cheia: no item escolhido ele sai igual (a forma cheia
 * mora no registro, como `<nome>-fill`).
 */
export type AureaIcon = IconName | AureaIconComponent;
// A-04: nome do glifo, no vocabulário do Phosphor (ADR-0053) — o MESMO do sprite da web (check
// 38) —, checado pelo TypeScript. A lista é GERADA por `build-icons-native.mjs`; o glifo próprio
// do app (`criarGlifo`) entra declarando o nome em `AureaIconNames`.
export type {IconName, PhosphorIconName, AureaIconNames, IconWeight} from "./icon-names.js";
import type {BoldIconName, IconName, IconWeight, PhosphorIconName} from "./icon-names.js";
/**
 * Parcial: o app registra só os que usa, e uma chave com erro de digitação reprova. A forma cheia
 * (o item escolhido, ADR-0053) entra com o sufixo `-fill`, como o arquivo:
 * `{"house": House, "house-fill": HouseFill}`. O traço grosso (0.32.0), com `-bold`, só para os
 * nomes que o têm — hoje o `x` do `CloseButton`: `{"x-bold": XBold}`.
 */
export type AureaIconRegistry =
  Readonly<Partial<Record<IconName | `${PhosphorIconName}-fill` | `${BoldIconName}-bold`, AureaIconComponent>>>;

/**
 * Declara o registro. É uma função de identidade tipada, e ela existe por um motivo prático:
 * escrita como constante no módulo do app, a referência é estável — e um registro recriado a cada
 * render invalidaria o `useMemo` de todo componente que o recebe.
 */
export const createIconRegistry = <T extends AureaIconRegistry>(r: T): T => r;

/** @deprecated Nome antigo do `createIconRegistry` (item 82, 30/12/2026). Continua valendo. */
export const criarRegistroDeIcones = createIconRegistry;

/**
 * A tinta de uma forma. Sem `fill`, ela pinta com a cor que o `Icon` passar (a do tema, por
 * padrão). Os nomes são os do SVG, para quem copia de um arquivo `.svg` copiar sem traduzir.
 *
 * **`"currentColor"`** em `fill` ou `stroke` quer dizer "a cor do `Icon`", como na web — e é o que
 * faz um desenho a traço trocar de cor com o tema.
 */
interface Pintura {
  /** Cor fixa desta forma, `"currentColor"`, ou `"none"` para não pintar. Sem isto, segue o `color`. */
  fill?: string;
  /**
   * Cor do TRAÇO. Sem isto não há traço. Desenho só de traço leva `fill: "none"`, como no SVG.
   * R-05, a metade que faltava.
   */
  stroke?: string;
  /** Espessura do traço, na unidade do `viewBox`: cresce e encolhe junto com o glifo. */
  strokeWidth?: number;
  strokeLinecap?: "butt" | "round" | "square";
  strokeLinejoin?: "miter" | "round" | "bevel";
}
export interface AureaGlyphPath extends Pintura { d: string; fillRule?: "nonzero" | "evenodd" }
export interface AureaGlyphCircle extends Pintura { cx: number; cy: number; r: number }
export interface AureaGlyphRect extends Pintura {
  x: number; y: number; width: number; height: number; rx?: number;
}
/** @deprecated Nome antigo do `AureaGlyphPath` (item 82, 30/12/2026). Continua valendo. */
export type AureaGlifoCaminho = AureaGlyphPath;
/** @deprecated Nome antigo do `AureaGlyphCircle` (item 82, 30/12/2026). Continua valendo. */
export type AureaGlifoCirculo = AureaGlyphCircle;
/** @deprecated Nome antigo do `AureaGlyphRect` (item 82, 30/12/2026). Continua valendo. */
export type AureaGlifoRetangulo = AureaGlyphRect;
/**
 * A tinta declarada aqui vale para TODAS as formas, como os atributos no `<svg>` raiz de um
 * arquivo. A tinta de cada forma vence a do desenho.
 */
export interface AureaGlyphDrawing extends Pintura {
  /** Padrão `"0 0 256 256"`, a caixa dos ícones da Aurea (item 85). No `criarGlifo`, o nome antigo, continua
   *  `"0 0 32 32"`, para o desenho que já existe não encolher. */
  viewBox?: string;
  rects?: readonly AureaGlyphRect[];
  circles?: readonly AureaGlyphCircle[];
  /** Um caminho SVG por item — a string solta vale por `{d}`. */
  paths?: readonly (string | AureaGlyphPath)[];
}
/** @deprecated Nome antigo do `AureaGlyphDrawing` (item 82, 30/12/2026). Continua valendo. */
export type AureaGlifoDesenho = AureaGlyphDrawing;

/** `"currentColor"` vira a cor do `Icon`; o resto passa como veio. */
const tinta = (v: string | undefined, color: string) => (v === "currentColor" ? color : v);

/** A tinta final de uma forma: a dela, senão a do desenho, senão a cor do `Icon` no `fill`. */
function pintar(forma: Pintura, desenho: Pintura, color: string) {
  const stroke = tinta(forma.stroke ?? desenho.stroke, color);
  return {
    fill: tinta(forma.fill ?? desenho.fill, color) ?? color,
    ...(stroke !== undefined && {
      stroke,
      strokeWidth: forma.strokeWidth ?? desenho.strokeWidth,
      strokeLinecap: forma.strokeLinecap ?? desenho.strokeLinecap,
      strokeLinejoin: forma.strokeLinejoin ?? desenho.strokeLinejoin,
    }),
  };
}

/**
 * Um glifo PRÓPRIO do app — um logotipo, por exemplo — desenhado pela Aurea a partir dos dados
 * do desenho. R-05, 24/09/2026.
 *
 * ```tsx
 * const Marca = criarGlifo({viewBox: "0 0 64 64", circles: [{cx: 32, cy: 32, r: 30}], paths: ["M…"]});
 * // a traço: a tinta no desenho inteiro, como no `<svg>` raiz
 * const Logo = criarGlifo({fill: "none", stroke: "currentColor", strokeWidth: 2,
 *                          strokeLinecap: "round", paths: ["M…"]});
 * // o caminho curto (R-11, 02/10/2026): o desenho entra direto em qualquer prop de ícone
 * <Icon name={Marca} size="xl" />
 * <BottomNav items={[{id: "inicio", label: "Início", icon: Marca}]} />
 * // o caminho do registro, para usar por NOME (pede `AureaIconNames`)
 * const ICONES = criarRegistroDeIcones({...OS_DO_APP, marca: Marca});
 * <Icon name="marca" size="xl" />
 * ```
 *
 * **Por que existe:** o registro já aceitava qualquer componente, mas para ESCREVER esse
 * componente o app precisava importar o `react-native-svg` — o motor que a Aurea usa por dentro,
 * e que a regra "só Aurea" do app barra. Agora o app passa só números e caminhos.
 *
 * ⚠ **A ordem de pintura é fixa:** retângulos, depois círculos, depois caminhos — o de baixo
 * primeiro. Um desenho que precise de outra ordem passa tudo como `paths`, que respeitam a ordem
 * da lista.
 *
 * ⚠ **Não traz peso novo:** o `react-native-svg` já é dependência obrigatória, e o `Chart` o usa
 * pela mesma porta.
 */
export function createGlyph(desenho: AureaGlyphDrawing): AureaIconComponent {
  const {viewBox = "0 0 256 256", rects = [], circles = [], paths = []} = desenho;
  const Glifo = ({size = 32, color = "#000000"}: {size?: number; color?: string}) => (
    <Svg width={size} height={size} viewBox={viewBox}>
      {rects.map((r, i) => <Rect key={`r${i}`} {...r} {...pintar(r, desenho, color)} />)}
      {circles.map((c, i) => <Circle key={`c${i}`} {...c} {...pintar(c, desenho, color)} />)}
      {paths.map((p, i) => {
        const c = typeof p === "string" ? {d: p} : p;
        return <Path key={`p${i}`} {...c} {...pintar(c, desenho, color)} />;
      })}
    </Svg>
  );
  return Glifo;
}

/** @deprecated Nome antigo do `createGlyph` (item 82, 30/12/2026). Continua valendo, com a caixa 32 de antes (item 85). */
export const criarGlifo = (desenho: AureaGlyphDrawing): AureaIconComponent =>
  createGlyph({...desenho, viewBox: desenho.viewBox ?? "0 0 32 32"});

const Contexto = React.createContext<AureaIconRegistry | null>(null);

/** Põe o registro em contexto. O `AureaProvider` já faz isto quando recebe `icons`. */
export function IconRegistryProvider(
  {registry, children}: {registry: AureaIconRegistry; children: React.ReactNode},
) {
  return <Contexto.Provider value={registry}>{children}</Contexto.Provider>;
}

/** A escala de glifo dos tokens. Começa em `sm`: **não existe `--icon-xs`** — como na web. */
export type AureaIconSize = "sm" | "md" | "lg" | "xl";

export interface IconProps {
  /** O nome de um glifo do registro, ou o próprio desenho (`AureaIcon`, R-11). */
  name: AureaIcon;
  size?: AureaIconSize | number;
  /** Padrão: a cor de texto do tema. Ver a nota sobre herança abaixo. */
  color?: string;
  /** Registro local, quando não há um em contexto — ou para sobrepor o do provider. */
  icons?: AureaIconRegistry;
  /**
   * `fill` desenha a forma cheia — a do item escolhido (ADR-0053). Ela é a chave `<nome>-fill`
   * do registro; se o app não a registrou, sai o glifo regular, em vez de nada. `bold` (0.32.0) é
   * a chave `<nome>-bold`, pela mesma regra.
   */
  weight?: IconWeight;
  /**
   * Rótulo para leitor de tela. **Sem ele o ícone é decorativo** e some da árvore de
   * acessibilidade, que é o correto quando há texto ao lado dizendo a mesma coisa.
   */
  label?: string;
}

const ESCALA: Record<AureaIconSize, string> = {
  sm: "iconSm", md: "iconMd", lg: "iconLg", xl: "iconXl",
};

/**
 * Ligado por quem já anima o próprio glifo (a chave de tema, que gira o sol e a lua — o lote 124): aí o `Icon` não faz a
 * troca dele, para não girar duas vezes. Ferramenta de dentro: não sai pela porta da frente do pacote.
 */
export const GlifoParado = React.createContext(false);

/**
 * O ÍCONE QUE SE TRANSFORMA (o lote 137, o par do `Icon` da web): quando o NOME muda (o menu vira o X, o copiar vira o
 * visto), o desenho velho sai girando um quarto de volta e encolhendo, no tempo rápido, e o novo entra do outro quarto,
 * crescendo de 0,5, com a mola firme. Sem o borrão da web (o iPhone não tem). A forma cheia (o peso) troca na hora, como
 * sempre; a primeira vez não anima; com menos movimento, a troca é de uma vez.
 */
function useTrocaDoGlifo(nome: string | null) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const parado = React.useContext(GlifoParado);
  const visto = React.useRef(nome);
  const [fase, setFase] = React.useState<{velho: string | null; n: number} | null>(null);
  const entra = React.useRef(new Animated.Value(1)).current;
  const sai = React.useRef(new Animated.Value(1)).current;
  React.useLayoutEffect(() => {
    const de = visto.current; visto.current = nome;
    if (de == null || nome == null || de === nome || parado || reduzir !== false) { setFase(null); entra.setValue(1); return; }
    setFase((f) => ({velho: de, n: (f?.n ?? 0) + 1}));
    entra.setValue(0); sai.setValue(0);
    const a = Animated.spring(entra, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo()});
    const b = Animated.timing(sai, {toValue: 1, duration: t.size.durationFast, useNativeDriver: driverNativo(),
      easing: Easing.bezier(...t.easing.easeStandard)});
    b.start((r?: {finished?: boolean}) => { if (r?.finished) setFase((f) => (f ? {...f, velho: null} : f)); });
    a.start((r?: {finished?: boolean}) => { if (r?.finished) setFase(null); });
    return () => { a.stop(); b.stop(); };
  }, [nome]);
  const estilos = React.useMemo(() => ({
    entra: {
      opacity: entra.interpolate({inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: "clamp"}),
      transform: [
        {rotate: entra.interpolate({inputRange: [0, 1], outputRange: ["-90deg", "0deg"]})},
        {scale: entra.interpolate({inputRange: [0, 1], outputRange: [0.5, 1]})},
      ],
    },
    sai: {
      position: "absolute" as const, top: 0, left: 0,
      opacity: sai.interpolate({inputRange: [0, 1], outputRange: [1, 0]}),
      transform: [
        {rotate: sai.interpolate({inputRange: [0, 1], outputRange: ["0deg", "90deg"]})},
        {scale: sai.interpolate({inputRange: [0, 1], outputRange: [1, 0.5]})},
      ],
    },
  }), [entra, sai]);
  return {fase, estilos};
}

/**
 * O SINO TOCA E O CORAÇÃO ESTOURA (o lote 149, o par do `Icon` da web): quando o sino (`bell…`) ou o coração (`heart…`) passa
 * à forma cheia (`weight="fill"`, o "ligado" da Aurea), o momento toca uma vez — o sino balança pendurado no alto, com a mola
 * suave; o coração cresce de 0,6 com a mola elástica, que passa do tamanho e volta. A cada vez que liga, de novo. Na primeira
 * vez, ao desligar e com menos movimento, nada se move. Devolve o estilo do momento (só enquanto ele toca) ou `null`.
 */
function useMomentoDoGlifo(nome: string | null, peso: IconWeight | undefined) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const antes = React.useRef(peso);
  const v = React.useRef(new Animated.Value(1)).current;
  const [tipo, setTipo] = React.useState<"sino" | "coracao" | null>(null);
  React.useLayoutEffect(() => {
    const era = antes.current; antes.current = peso;
    const qual = nome && /^bell\b/.test(nome) ? "sino" : nome && /^heart\b/.test(nome) ? "coracao" : null;
    if (peso !== "fill" || era === "fill" || !qual || reduzir !== false) return;
    setTipo(qual); v.setValue(0);
    const a = Animated.spring(v, {toValue: 1, ...(qual === "sino" ? t.spring.springSmooth : t.spring.springElastic), useNativeDriver: driverNativo()});
    a.start(() => setTipo(null));
    return () => { a.stop(); v.setValue(1); };
  }, [peso]);
  return React.useMemo(() => tipo === "sino"
    ? {transformOrigin: "top" as const, transform: [{rotate: v.interpolate({inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
        outputRange: ["0deg", "-14deg", "10deg", "-6deg", "3deg", "0deg"]})}]}
    : tipo === "coracao" ? {transform: [{scale: v.interpolate({inputRange: [0, 1], outputRange: [0.6, 1]})}]} : null, [tipo, v]);
}

/**
 * Desenha um glifo do registro.
 *
 * ⚠ **A cor não herda**, e isso não é omissão: `currentColor` não existe no React Native e não há
 * cascata. O padrão aqui é `color.foreground` do tema — a mesma cor que o texto teria —, o que
 * recria a herança da web no único lugar onde ela pode ser recriada: no valor, não na cascata.
 *
 * ⚠ **Nome ausente do registro não desenha nada, e é decisão.** Um losango de erro ou um quadrado
 * vazio pareceria um glifo de verdade numa tela cheia, e passaria por revisão. Em `__DEV__` sai
 * um aviso nomeando o ícone e o caminho do import que resolve.
 */
export function Icon({name, size = "md", color, icons, label, weight}: IconProps) {
  const t = useAureaTokens();
  const doContexto = React.useContext(Contexto);
  // Lido como mapa de texto: a chave `-fill` não é um `IconName`, e o tipo do registro já a aceita.
  const registro = (icons ?? doContexto) as Readonly<Record<string, AureaIconComponent | undefined>> | null;
  // O desenho passado direto (R-11) não consulta o registro.
  const glifoDe = (n: string) => (weight === "fill" || weight === "bold" ? registro?.[`${n}-${weight}`] : undefined) ?? registro?.[n];
  const Glifo = typeof name === "function" ? name : glifoDe(name);
  const {fase, estilos} = useTrocaDoGlifo(typeof name === "string" ? name : null);
  const momento = useMomentoDoGlifo(typeof name === "string" ? name : null, weight);

  if (!Glifo) {
    if (__DEV__) {
      console.warn(
        `Aurea Icon: "${name}" não está no registro. Importe-o pelo caminho profundo e ` +
        `acrescente ao registro:\n` +
        `  import Glifo from "@aurea-uds/native/icons/${name}";\n` +
        `  criarRegistroDeIcones({"${name}": Glifo, …})\n` +
        `O barril "@aurea-uds/native/icons" existe mas NÃO é a forma documentada: ele traz ` +
        `todos os ícones ao grafo do bundler (ADR-0038, cláusula 1).`);
    }
    return null;
  }

  const lado = typeof size === "number" ? size : (t.size[ESCALA[size]] ?? t.size.iconMd);
  const pinta = color ?? t.color.foreground;
  const Velho = fase?.velho ? glifoDe(fase.velho) : undefined;
  // Parado, o desenho de sempre; durante a troca, o novo por cima do lugar e o velho saindo, no mesmo quadrado.
  const desenho = fase
    ? (
      <View style={{width: lado, height: lado}}>
        {Velho ? <Animated.View key={`o${fase.n}`} style={estilos.sai}><Velho size={lado} color={pinta} /></Animated.View> : null}
        <Animated.View key={`i${fase.n}`} style={estilos.entra}><Glifo size={lado} color={pinta} /></Animated.View>
      </View>
    )
    : <Glifo size={lado} color={pinta} />;
  const glifo = momento ? <Animated.View style={momento}>{desenho}</Animated.View> : desenho;

  // Sem rótulo o ícone é decorativo e sai da árvore de acessibilidade — se ele repete um texto
  // que já está ao lado, anunciá-lo duas vezes é pior do que não anunciar.
  return label
    ? <View accessible accessibilityRole="image" accessibilityLabel={label}>{glifo}</View>
    : <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{glifo}</View>;
}
