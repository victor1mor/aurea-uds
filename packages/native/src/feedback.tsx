// Aurea nativo — a categoria **Feedback**: `Spinner`, `Skeleton`, `Progress`, `Alert`,
// `EmptyState` e `DataState`.
//
// Lote 2 do `NATIVE.md` §5.5 — *"o dashboard, que é só leitura"*. O consumidor medido pede uma
// **tela de leitura densa: métricas, histórico, avisos** (§5.1), e é essa tela que decide o
// escopo de cada API aqui — não a ficha da web, que serve 124 componentes e um catálogo.
//
// Tudo abaixo foi medido antes de escrito, e cada número traz a linha:
//
//   .spinner      aurea.css:668   borda 2 currentColor, direita transparente, redondo, .7s linear
//   .skeleton     aurea.css:1111  raio 7, fundo surface-3, pulso de opacidade .55 em 1.35s
//   .progress     aurea.css:1105  altura 8, raio 999, trilho surface-3, preenchimento primary
//   .alert        aurea.css:1088  grade auto/1fr/auto, ~~gap 12, padding 14 16, raio lg, borda 1~~
//                                 → 0.32.0: medidas do nativo da referência, pintura da web (`Alert`)
//   .empty-state  aurea.css:1823  coluna centrada, gap space-3, padding space-10 space-6
//   .data-state   aurea.css:1110  grade com gap space-3 e NADA de superfície própria
//
// E a semântica veio do FONTE, não do CSS — `feedback-client.tsx` e `markup.tsx`. Foi de lá que
// saíram as três coisas que o CSS não conta: o `Alert` é `role=alert` só no `danger`, o
// `DataState` **acompanha** o conteúdo nos estados universais em vez de substituí-lo, e o vazio
// de uma REGIÃO não emite título de documento.
import * as React from "react";
import {Animated, Easing, View, type StyleProp, type ViewProps, type ViewStyle} from "react-native";
import {Button, CloseButton} from "./actions.js";
import {canto, comOpacidade, criarFolha, estadoAcessivel, letraDoToken, misturaNoOklab, preenchimento as textoNoFundo} from "./estilos.js";
import {useFundoEmVolta} from "./superficie.js";
import {Icon, type IconName, type AureaIcon} from "./icon.js";
import {IconeEmMoldura} from "./moldura.js";
import {AnelQueGira} from "./giro.js";
import {useReduceMotion, driverNativo, jaNaTela, textoDeNo, useAnuncioNoIPhone} from "./movimento.js";
import {animarMola, NumeroQueRola, useAlturaQueSegue, useCaixaQueAbre, useCaixaQueFecha, useSobeQuandoMuda} from "./vida.js";
import {gravidadeDoEstado, type AureaUniversalState} from "./strings.js";
import {Text} from "./text.js";
import {useAureaStrings, useAureaTokens} from "./theme.js";
import type {AureaTokens} from "./tokens.js";

// O item 31: na Ember escura o `surface3` é mais escuro que o cartão, e o "carregando" e o trilho sumiam. Vale o
// `secondaryHover`, um cinza que ela já tem (como na web). Nas outras marcas e no claro, o `surface3` de sempre.
const cinzaDeCarga = (t: AureaTokens) => (t.brand === "ember" && t.theme === "dark" ? t.color.secondaryHover : t.color.surface3);

const folha = criarFolha((t: AureaTokens) => ({
  // ── Spinner ────────────────────────────────────────────────────────────────────────────────
  // Um ANEL, e não o `ActivityIndicator` do React Native: o `ActivityIndicator` desenha a rosquinha do sistema no Android e
  // a coroa do iOS — duas aparências que não são a Aurea. O anel mora no `giro.tsx` (0.80.0).
  // ── Skeleton ───────────────────────────────────────────────────────────────────────────────
  // O raio 7 é cru no CSS (`aurea.css:1111`) e entra aqui **como está**: inventar um token para
  // ele faria o nativo e a web desenharem cantos diferentes para a mesma peça.
  esqueleto: {...canto(7), backgroundColor: cinzaDeCarga(t)},

  // ── Progress ───────────────────────────────────────────────────────────────────────────────
  trilho: {height: t.size.space2, ...canto(t.size.radiusFull), backgroundColor: cinzaDeCarga(t), overflow: "hidden"},
  preenchimento: {height: "100%", ...canto(t.size.radiusFull), backgroundColor: t.color.primary},
  // AN-07: a caixa com o texto de apoio em cima — a grade da referência, o vão `space1` até o trilho, a saída
  // à direita em algarismos de largura igual.
  campoProgresso: {gap: t.size.space1},
  apoioProgresso: {alignSelf: "flex-end"},
  // `showLabel` (leva 9, a grade da web): o nome no alto à esquerda e o apoio à direita, na mesma linha.
  cabecaProgresso: {flexDirection: "row", alignItems: "flex-end", gap: t.size.space1},
  nomeProgresso: {flex: 1, minWidth: 0},
  apoioNaLinha: {marginLeft: "auto"},
  trilho_sm: {height: t.size.space1}, trilho_md: {}, trilho_lg: {height: t.size.space3},
  algarismos: {fontVariant: ["tabular-nums"]},

  // ── Alert ──────────────────────────────────────────────────────────────────────────────────
  // A web usa GRADE de três trilhas (ícone, corpo, ação). Aqui é linha de flex com o corpo
  // `flex:1` — mesmo resultado, e `display:grid` não existe no RN (a mesma nota do `Grid`).
  // `alignItems:"flex-start"` porque o ícone acompanha a PRIMEIRA linha do texto, não o centro
  // de um parágrafo de três linhas.
  // 0.32.0: as medidas do nativo da referência — 12 de recheio em volta e 12 entre as partes (era
  // 14 em cima e embaixo e 16 dos lados). A pintura é a da web desta versão (`.alert`): fundo de
  // CARTÃO, sem borda, com a sombra de superfície (`shadowSm` inteira); a cor do estado fica só no
  // ícone e no título. Até a 0.31.0 o estado tingia o fundo e a borda.
  alerta: {
    flexDirection: "row", alignItems: "flex-start", gap: t.size.space3,
    padding: t.size.space3,
    // HER-02 (06/10/2026): era `radiusLg` (16). Painel é 22 na identidade da Aurea (`CLAUDE.md`
    // §5), como o `Popover`, o `Dialog` e o `Banner`; a referência usa 24 na web e no nativo.
    ...canto(t.size.radiusCard),
    backgroundColor: t.color.card, boxShadow: [...t.shadowLayers.shadowSm],
  },
  // O GRUPO de leitura: ícone + texto, lidos como uma coisa só. Ele existe porque a moldura
  // deixou de ser `accessible` (ver o comentário no componente) — e sem um grupo o título e o
  // corpo virariam duas paradas separadas do leitor de tela.
  // Nenhuma medida nova: `flex`, `minWidth` e o MESMO `gap` da moldura. O "X" fica de fora.
  grupoDoAlerta: {
    flex: 1, minWidth: 0,
    flexDirection: "row", alignItems: "flex-start", gap: t.size.space3,
  },
  corpoDoAlerta: {flex: 1, gap: 2},
  // `appearance="soft"` (o lote 115, 27/11/2026 — a pele da web desde a 0.54.0): sem a sombra do cartão; o fundo é a cor do
  // estado a 14%, pintado no componente (depende do tom).
  alertaSuave: {backgroundColor: "transparent", boxShadow: []},
  // Com `action`, a moldura quebra a linha: o botão desce para baixo do texto, na coluna dele (o recuo é o ícone + o vão),
  // como a web no celular. Ele fica FORA do grupo de leitura — coisa tocável dentro de um elemento `accessible` some para
  // o VoiceOver (o check 43).
  alertaComAcao: {flexWrap: "wrap"},
  acaoDoAlerta: {
    width: "100%", flexDirection: "row", alignItems: "center", gap: t.size.space2,
    paddingLeft: t.size.iconMd + t.size.space3,
  },

  // ── EmptyState ─────────────────────────────────────────────────────────────────────────────
  vazio: {
    alignItems: "center", gap: t.size.space3,
    paddingVertical: t.size.space10, paddingHorizontal: t.size.space6,
  },
  // O lote 137: o título e o texto juntos numa caixa (para subirem e a altura acompanhar), com o mesmo vão de fora.
  vazioTextos: {alignItems: "center", gap: t.size.space3},

  // ── DataState ──────────────────────────────────────────────────────────────────────────────
  // Sem fundo e sem borda, e o comentário do CSS (`aurea.css:1107`) diz por quê: se ele ganhar
  // superfície, viram DUAS superfícies para a mesma coisa.
  regiao: {gap: t.size.space3},
}));

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Spinner
// ─────────────────────────────────────────────────────────────────────────────────────────────

export type AureaSpinnerSize = "sm" | "md" | "lg" | "xl";

export interface SpinnerProps {
  /**
   * 16 · 24 · 32 · 40 (o `xl` é o da web), e o padrão é o `md` (24) — a escala do pacote nativo da referência (0.32.0).
   * Até a 0.31.0 era 16 · 20 · 24, com o `sm` de padrão, como a web.
   */
  size?: AureaSpinnerSize;
  /** O que o leitor de tela anuncia. Sem ele, a frase `loading` do provider. */
  label?: string;
  /** Decorativo: some da árvore de acessibilidade. Use quando há texto ao lado dizendo o mesmo. */
  decorative?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * O anel que gira. **700 ms, linear** — o mesmo `.7s linear` do `aurea.css:670`.
 *
 * ⚠ **Com menos movimento ele gira devagar, a um terço (2,1 s a volta)** — desde a 0.81.0; até a 0.80.0 parava. Como na
 * web. O giro mora no `AnelQueGira` (`giro.tsx`).
 */
export function Spinner({size = "md", label, decorative, style, testID}: SpinnerProps) {
  const t = useAureaTokens();
  const strings = useAureaStrings();
  const lado = size === "xl" ? t.size.space10 : size === "lg" ? t.size.iconXl : size === "md" ? t.size.iconLg : t.size.iconSm;
  const acessibilidade = decorative
    ? {accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" as const}
    : {accessible: true, accessibilityRole: "progressbar" as const,
       accessibilityLabel: label ?? strings.loading};
  // O desenho e o giro moram no `giro.tsx` desde a 0.80.0 (o `Button` com `loading` usa o mesmo anel, na cor dele).
  return <AnelQueGira lado={lado} cor={t.color.foreground} acessibilidade={acessibilidade} style={style} testID={testID} />;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Skeleton
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** O pulso (`"pulse"`, o padrão) ou a caixa parada (`"none"`) — os nomes da web (0.32.0). O brilho que
 *  corre da referência ("shimmer") é degradê, e degradê a Aurea não tem. */
export type AureaSkeletonAnimation = "pulse" | "none";

export interface SkeletonProps {
  /** Padrão: ocupa a largura disponível. */
  width?: number | `${number}%`;
  /** Padrão: a altura de uma linha de texto (`--space-4`). */
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /**
   * 0.32.0: `false` troca a caixa pelo conteúdo de verdade (`children`) — o `isLoading` da referência.
   * Padrão: `true`, a caixa de sempre. Dentro de um `SkeletonGroup`, sem este, vale o do grupo. O mesmo nome do `Button`.
   */
  loading?: boolean;
  /** @deprecated Use `loading`. Continua valendo; com os dois, vale o `loading`. */
  isLoading?: boolean;
  /** O conteúdo que aparece no lugar da caixa quando `isLoading` é `false`. */
  children?: React.ReactNode;
  /** `"none"` deixa a caixa parada, como na web. Dentro de um `SkeletonGroup`, sem este, vale o do grupo. */
  animation?: AureaSkeletonAnimation;
}

/**
 * O que o `SkeletonGroup` manda para os esqueletos de dentro: o `isLoading` e a `animation` do grupo,
 * e o PULSO — um valor só, e por isso todos sobem e descem juntos, em vez de cada um no seu tempo.
 *
 * Mora aqui, ao lado do `Skeleton`, porque é ele quem lê. O grupo (`exibicao.tsx`) importa daqui;
 * o contrário fecharia um ciclo de importação entre os dois arquivos. Ferramenta de dentro: não sai
 * pela porta da frente do pacote.
 */
export interface GrupoDeEsqueletoValor {
  isLoading: boolean;
  animation: AureaSkeletonAnimation;
  /**
   * O RELÓGIO da onda (o lote 150): um laço só, de 0 a 1 em 2 s, linear. Cada caixa lê a SUA fase (`ondaDoEsqueleto`):
   * a de baixo pulsa um pouco depois da de cima, como a web.
   */
  fase: Animated.Value;
  /** A vez de cada caixa na onda, na ordem em que aparecem (zerada a cada desenho do grupo). */
  vez: () => number;
}
export const GrupoDeEsqueleto = React.createContext<GrupoDeEsqueletoValor | null>(null);

/**
 * O pulso do esqueleto: liga só quando `ativo`, e só depois de o sistema dizer que pode mexer.
 * Desligado, a opacidade volta a 1 — um laço parado no meio deixaria a caixa meio apagada.
 * O `SkeletonGroup` usa o mesmo, uma vez para o grupo inteiro.
 */
export function usePulsoDoEsqueleto(ativo: boolean): Animated.Value {
  const reduzir = useReduceMotion();
  const opacidade = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (!ativo || reduzir !== false) { opacidade.setValue(1); return; }
    // ~~1,35 s no total~~ → 2 s (o lote 137: o pulso mais calmo, como na web), com o vale em .55 na METADE — o
    // `@keyframes skeleton-pulse` do `aurea.css`: 1 s para descer e 1 s para voltar. É um laço: tem o tempo próprio.
    const laco = Animated.loop(Animated.sequence([
      Animated.timing(opacidade, {toValue: 0.55, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: driverNativo()}),
      Animated.timing(opacidade, {toValue: 1, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: driverNativo()}),
    ]));
    laco.start();
    return () => laco.stop();
  }, [ativo, opacidade, reduzir]);

  return opacidade;
}

/**
 * O relógio da onda do grupo (o lote 150): de 0 a 1 em 2 s (o laço do pulso, com o tempo próprio), linear — a curva fica em
 * cada caixa. Ligado só quando `ativo` e depois de o sistema dizer que pode mexer; parado, volta a 0 (a caixa inteira).
 */
export function useFaseDoEsqueleto(ativo: boolean): Animated.Value {
  const reduzir = useReduceMotion();
  const fase = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (!ativo || reduzir !== false) { fase.setValue(0); return; }
    const laco = Animated.loop(Animated.timing(fase, {toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: driverNativo()}));
    laco.start();
    return () => laco.stop();
  }, [ativo, fase, reduzir]);
  return fase;
}

/**
 * A ONDA (o lote 150, o par do `.skeleton:nth-child(n)` da web): a caixa `vez` lê o relógio do grupo `passo` atrasada por
 * vez (até a sexta), e desenha o pulso — de 1 a .55 na metade e de volta, na curva de entrar e sair. Um relógio só para o
 * grupo inteiro, no motor do aparelho.
 */
export function ondaDoEsqueleto(fase: Animated.Value, vez: number, passo: number) {
  const atrasada = Animated.modulo(Animated.add(fase, 1 - Math.min(vez, 5) * passo), 1);
  return atrasada.interpolate({inputRange: [0, 0.5, 1], outputRange: [1, 0.55, 1], easing: Easing.inOut(Easing.ease)});
}

/**
 * A caixa cinza que pulsa enquanto o dado não chega.
 *
 * ⚠ **A API é DIFERENTE da web, e a plataforma obriga.** Lá o `Skeleton` recebe `className` e
 * `style` e a página decide o tamanho no CSS. No React Native não há classe: se o componente não
 * aceitar medida, todo consumidor escreve o mesmo `style` inline. Então `width`/`height`/`radius`
 * são props — e continuam aceitando `style` para o resto.
 *
 * Ele é **invisível para o leitor de tela** (`aria-hidden` na web, `accessibilityElementsHidden`
 * aqui): anunciar "caixa" três vezes enquanto a tela carrega não ajuda ninguém.
 *
 * 0.32.0: o `isLoading` e os `children` da referência. Com `isLoading={false}` a caixa sai e o
 * conteúdo entra, num esmaecer da duração lenta da Aurea (a referência usa o esmaecer padrão do
 * motor dela); com "menos movimento", ou no primeiro desenho, ele entra sem esmaecer. Sem as props
 * novas, nada muda: é a caixa de sempre.
 */
export function Skeleton({width, height, radius, style, testID, loading, isLoading: isLoadingAntigo, children, animation}: SkeletonProps) {
  const isLoading = loading ?? isLoadingAntigo;
  const t = useAureaTokens();
  const s = folha(t);
  const reduzir = useReduceMotion();
  const grupo = React.useContext(GrupoDeEsqueleto);
  const carregando = isLoading ?? grupo?.isLoading ?? true;
  const pulsa = (animation ?? grupo?.animation ?? "pulse") === "pulse";
  // No grupo que pulsa, o pulso é o dele — em ONDA (o lote 150): cada caixa um pouco depois da de cima. O próprio só liga
  // fora de um grupo — ou quando este pede o pulso e o grupo não.
  const vez = React.useRef<number | null>(null);
  if (vez.current === null && grupo) vez.current = grupo.vez();
  const fase = pulsa && grupo?.animation === "pulse" ? grupo.fase : null;
  const passo = t.size.durationBase / 2000;
  const doGrupo = React.useMemo(() => fase ? ondaDoEsqueleto(fase, vez.current ?? 0, passo) : null, [fase, passo]);
  const proprio = usePulsoDoEsqueleto(carregando && pulsa && !doGrupo);

  // O esmaecer do conteúdo que chega. Um valor NOVO a cada troca, que já nasce em 0 quando vai
  // esmaecer: zerar depois, num efeito, deixaria passar um quadro com o conteúdo cheio antes do
  // esmaecer começar. No primeiro desenho ele nasce em 1 — nada está chegando, já estava lá.
  // As dependências são só a TROCA de estado (e, abaixo, o valor novo), de propósito: a resposta do
  // "menos movimento" chegando depois não pode fazer o conteúdo esmaecer de novo.
  const montado = React.useRef(false);
  const entrada = React.useMemo(
    () => new Animated.Value(montado.current && reduzir === false ? 0 : 1), [carregando]);
  React.useEffect(() => { montado.current = true; }, []);
  // O lote 150 (o 1.0-G): o conteúdo que chega SOBE 4 (`space1`) aparecendo, com a mola suave (era só o esmaecer), e a
  // altura vai da caixa ao conteúdo, também com a mola suave (`useAlturaQueSegue`). Só com `isLoading` dito: a caixa solta,
  // sem ele, continua como sempre.
  React.useEffect(() => {
    if (carregando || reduzir !== false) { entrada.setValue(1); return; }
    const a = Animated.spring(entrada, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [entrada]);
  const comTroca = isLoading !== undefined || grupo != null;
  const altura = useAlturaQueSegue(carregando);

  if (!carregando) {
    const chegando = <Animated.View style={{opacity: entrada, transform: [{translateY: entrada.interpolate({inputRange: [0, 1], outputRange: [t.size.space1, 0]})}]}}>{children}</Animated.View>;
    return comTroca ? <View style={altura.estilo}><View onLayout={altura.aoMedir}>{chegando}</View></View> : chegando;
  }

  // A caixa diz a altura dela ao `useAlturaQueSegue` sem embrulho nenhum: em repouso, a caixa é a de sempre.
  const caixa = (
    <Animated.View
      testID={testID}
      onLayout={comTroca ? altura.aoMedir : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        s.esqueleto,
        {width: width ?? "100%", height: height ?? t.size.space4},
        radius != null && {...canto(radius)},
        {opacity: doGrupo ?? proprio},
        style,
      ]}
    />
  );
  return caixa;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Progress
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** O tom da barra: a mesma lista fechada do `tone` do `Button`. Pausado é `neutral`; falha é `danger`. */
export type AureaProgressTone = "brand" | "neutral" | "success" | "warning" | "danger" | "info";

export interface ProgressProps {
  /**
   * 0 a 100. Fora disso é grampeado, como na web (`Math.max(0, Math.min(100, value))`).
   * **Sem `value`, a barra é indeterminada** (AN-07): o total ainda não se sabe, e um pedaço corre
   * pelo trilho, no lugar de um 0% que parece parado.
   */
  value?: number;
  label?: string;
  /**
   * O texto de apoio, no alto à direita — a saída de texto da barra de progresso da referência: velocidade, tempo que
   * falta, bytes. Em texto, ele vai junto no `accessibilityValue`. É texto: a barra é um elemento
   * só para o leitor de tela, e coisa tocável dentro dela some no iPhone (`check 43`).
   */
  detail?: React.ReactNode;
  tone?: AureaProgressTone;
  /** Mostra o `label` em cima da barra, como na web. O leitor de tela continua ouvindo o nome uma vez só. */
  showLabel?: boolean;
  /** Mostra a porcentagem no alto à direita, quando não há `detail`. */
  showValue?: boolean;
  /** A altura da barra: 4 · 8 · 12, como na web. Padrão `md`. */
  size?: "sm" | "md" | "lg";
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const COR_DO_TOM: Readonly<Record<AureaProgressTone, string>> = {
  brand: "primary", neutral: "mutedForeground", success: "success",
  warning: "warning", danger: "destructive", info: "info",
};

/**
 * A barra de progresso — determinada, ou indeterminada quando não há `value` (AN-07, 03/10/2026).
 *
 * O papel é `progressbar` e o valor vai no `accessibilityValue`: sem isso o leitor de tela
 * anuncia que existe uma barra e não diz em quanto ela está, que é a única informação que ela tem.
 * Sem total, não há `now` — a barra não finge um 0%.
 *
 * Sem total, um pedaço de 2/5 corre de -100% a 350% da própria largura em 1,5 s, na curva da
 * barra de progresso da referência — os mesmos números da web. Quando a pessoa pede menos movimento
 * ele não corre: a barra inteira, apagada, e nunca um pedaço parado, que leria como 40% feito.
 */
export function Progress({value, label, detail, tone = "brand", showLabel = false, showValue = false, size = "md", style, testID}: ProgressProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const reduzir = useReduceMotion();
  const semTotal = value == null || Number.isNaN(value);
  const pct = semTotal ? undefined : Math.max(0, Math.min(100, value));
  // ADR-0061: a barra é desenho sobre a trilha, como a letra — usa o par `-400`, como a web
  // (`.progress-tone-*`). Na 0.27.0 ela ficou com a cor de fundo cheio; achado na 0.28.0.
  const cor = letraDoToken(t, COR_DO_TOM[tone]);
  // No cartão `inset` o trilho era da cor dele (item 28, o par da web).
  const noInset = useFundoEmVolta() === "inset" && {backgroundColor: textoNoFundo(t, 2)};
  // O lote 137: quando o valor muda, a barra ANDA até ele com a mola firme (era um salto). A largura é desenhada quadro a
  // quadro (o motor do aparelho não move largura — a ADR-0096 permite a largura que é a informação). Parada, é o
  // `${pct}%` de sempre. Na primeira vez e com menos movimento, o valor aparece direto.
  const [mostrado, setMostrado] = React.useState(pct);
  const atual = React.useRef(pct);
  React.useEffect(() => {
    const de = atual.current;
    if (pct == null || de == null || reduzir !== false || Math.abs(de - pct) < 0.01) {
      atual.current = pct; setMostrado(pct); return;
    }
    return animarMola(de, pct, t.spring.springFirm, (x) => { atual.current = x; setMostrado(x); }, {eps: 0.05});
  }, [pct, reduzir, t.spring.springFirm]);
  const largo = mostrado == null ? pct : Math.round(mostrado * 100) / 100;
  const temApoio = detail != null && detail !== false && detail !== "";
  const emTexto = temApoio && (typeof detail === "string" || typeof detail === "number") ? String(detail) : undefined;
  const nome = showLabel && !!label;
  // Como na web: a porcentagem só sem `detail`, e só quando há total.
  const porCento = showValue && !temApoio && pct != null ? `${Math.round(pct)}%` : undefined;
  const trilho = [s.trilho, s[`trilho_${size}`], noInset];

  // A largura do trilho, para o pedaço saber quanto andar. O `translateX` do RN não aceita
  // porcentagem, e a do CSS é da própria peça — aqui ela vira conta: 2/5 do trilho.
  const [largura, setLargura] = React.useState(0);
  const corrida = React.useRef(new Animated.Value(0)).current;
  const corre = semTotal && reduzir === false && largura > 0;
  React.useEffect(() => {
    // `reduzir === false`, e não `!reduzir`: enquanto é `null` o sistema ainda não respondeu.
    if (!corre) return;
    corrida.setValue(0);
    const laco = Animated.loop(Animated.timing(corrida, {
      toValue: 1, duration: 1500, easing: Easing.bezier(0.65, 0, 0.35, 1), useNativeDriver: driverNativo(),
    }));
    laco.start();
    return () => laco.stop();
  }, [corrida, corre, largura]);

  const pedaco = largura * 0.4;
  const preenchimento = !semTotal
    ? <View style={[s.preenchimento, {width: `${largo}%`, backgroundColor: cor}]} />
    : corre
      ? <Animated.View style={[s.preenchimento, {width: pedaco, backgroundColor: cor},
          {transform: [{translateX: corrida.interpolate({inputRange: [0, 1], outputRange: [-pedaco, pedaco * 3.5]})}]}]} />
      : <View style={[s.preenchimento, {width: "100%", backgroundColor: cor, opacity: t.size.opacityDisabled}]} />;

  const valor = semTotal
    ? (emTexto != null ? {text: emTexto} : undefined)
    : {min: 0, max: 100, now: pct, ...(emTexto != null && {text: `${pct}%, ${emTexto}`})};
  const papel = {
    testID, accessible: true, accessibilityRole: "progressbar" as const,
    accessibilityLabel: label, accessibilityValue: valor,
  };
  const medir = semTotal ? (e: {nativeEvent: {layout: {width: number}}}) => setLargura(e.nativeEvent.layout.width) : undefined;

  if (!temApoio && !nome && porCento == null) {
    return <View {...papel} onLayout={medir} style={[...trilho, style]}>{preenchimento}</View>;
  }
  const letraDoApoio = (x: React.ReactNode, noLugar: object) =>
    <Text type="body-sm" weight={500} tone="muted" style={[noLugar, s.algarismos]}>{x}</Text>;
  const noLugar = nome ? s.apoioNaLinha : s.apoioProgresso;
  const apoio = emTexto != null ? letraDoApoio(emTexto, noLugar)
    : temApoio ? <View style={noLugar}>{detail}</View>
    : porCento != null
      // O número mostrado rola junto com a barra, como na web.
      ? <View style={noLugar}><NumeroQueRola linha={t.size.textSm * t.size.leadingNormal} render={(x) => letraDoApoio(x, {})}>{porCento}</NumeroQueRola></View>
      : null;
  return (
    <View {...papel} style={[s.campoProgresso, style]}>
      {nome
        ? <View style={s.cabecaProgresso}>
            <Text type="body-sm" weight={500} style={s.nomeProgresso}>{label}</Text>
            {apoio}
          </View>
        : apoio}
      <View onLayout={medir} style={trilho}>{preenchimento}</View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Alert
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** `neutral` (0.71.0, o D3, como a web e a referência): o ícone na cor do texto. É o padrão sem `variant` nem `state`.
 *  `brand` (leva 9, o nome da web): o ícone e o título na cor de link — o amarelo no escuro. */
export type AureaAlertVariant = "neutral" | "info" | "success" | "warning" | "danger" | "brand";

/** Mesmos quatro glifos do `feedback-client.tsx:43`. */
export const ALERT_ICONS: Readonly<Record<AureaAlertVariant, IconName>> = {
  neutral: "info",
  brand: "info",
  info: "info",
  success: "check-circle",
  warning: "warning",
  danger: "x-circle",
};

/** @deprecated Nome antigo do `ALERT_ICONS` (item 82, 30/12/2026). Continua valendo. */
export const ICONE_DA_VARIANTE = ALERT_ICONS;

export interface AlertProps extends ViewProps {
  /** A cor do aviso. O mesmo nome das outras peças, e o da web. */
  tone?: AureaAlertVariant;
  /** @deprecated Use `tone`. Continua valendo; com os dois, vale o `tone`. */
  variant?: AureaAlertVariant;
  /** Um dos sete estados universais. Ele **escolhe a variante** e escreve o texto padrão. */
  state?: AureaUniversalState;
  title?: React.ReactNode;
  icon?: AureaIcon;
  onDismiss?: () => void;
  /**
   * A pele (o lote 115, 27/11/2026, a mesma da web desde a 0.54.0): `card` (o cartão, o padrão) ou `soft` (o fundo da cor
   * do estado a 14%, sem sombra, o título em negrito e o texto a 16 na cor do texto). Na marca `ember`, o cartão de sempre
   * — como na web (a decisão do Victor de 02/11/2026: "Ember no cartão").
   */
  appearance?: "card" | "soft";
  /** O botão do aviso ("Atualizar", "Desfazer"): embaixo do texto, na coluna dele, antes do X. Como na web. */
  action?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * O aviso em linha.
 *
 * ⚠ **`danger` é `role="alert"`; o resto é `status`.** Vem do fonte da web
 * (`feedback-client.tsx:59`), e a diferença importa: `alert` interrompe o leitor de tela, `status`
 * espera a vez. Um aviso informativo que interrompe é um aviso que ensina a pessoa a ignorar
 * avisos.
 *
 * ⚠ **O ícone precisa estar no registro.** Os quatro glifos de variante não são importados por
 * este módulo — seria trazer ícone ao grafo do bundler pelas costas do consumidor, que é a
 * cláusula 4 da ADR-0038. Registre-os:
 *
 *     import InformationFilled from "@aurea-uds/native/icons/info";
 *     const ICONES = criarRegistroDeIcones({"info": InformationFilled, …});
 */
export function Alert({
  variant, tone, state, title, icon, onDismiss, appearance, action, children, style,
  // 🔴 ESTES DOIS SAEM DO RESTO DE PROPÓSITO, e é consequência do conserto abaixo: a moldura
  // deixou de ser elemento de acessibilidade, e rótulo em quem não é elemento **não faz nada no
  // iOS**. Eles pousam no GRUPO, que é quem o leitor de tela alcança.
  accessibilityLabel, accessibilityHint,
  ...rest
}: AlertProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  const v: AureaAlertVariant = tone ?? variant ?? (state ? gravidadeDoEstado(state) : "neutral");
  const corDoIcone = v === "success" ? (t.color.success400 ?? t.color.success)
    : v === "warning" ? (t.color.warning400 ?? t.color.warning)
    : v === "danger" ? (t.color.danger400 ?? t.color.destructive)
    : v === "neutral" ? t.color.foreground
    : v === "brand" ? t.color.link
    : (t.color.info400 ?? t.color.info);
  // A pele suave (a regra `.alert.alert-soft` da web): o tom a 14% no fundo; o título com 25% da cor do texto (puro, o
  // azul no claro media 4,07:1 no fundo do tom); o corpo na cor do texto, a 16. Fora da Ember.
  const suave = appearance === "soft" && t.brand !== "ember";
  const corDoTituloSuave = suave && v !== "neutral" ? misturaNoOklab(corDoIcone, t.color.foreground, 0.75) : undefined;
  // Dentro do cartão, da janela e da folha o aviso era da cor deles: ganha o texto
  // a 6% (item 28, o par da web; a 10% o título colorido ficava abaixo de 4,5:1 no claro).
  const fundoEmVolta = useFundoEmVolta();
  // No iPhone a região viva não fala (item 65): o VoiceOver ouve o erro que aparece e todo aviso que CHEGA depois da
  // primeira tela ou muda de texto; o que já estava lá quando a tela abriu (e não é erro) espera a leitura da pessoa.
  const [chegouDepois] = React.useState(jaNaTela);
  useAnuncioNoIPhone(accessibilityLabel
    ?? [textoDeNo(title), textoDeNo(children ?? (state ? strings.universalState[state] : null))].filter(Boolean).join(". "),
    {urgente: v === "danger", aoNascer: v === "danger" || chegouDepois});
  // O AVISO QUE SE MOVE (o lote 132, o par do da web): dispensado, a altura fecha com a mola firme e só então o
  // `onDismiss` avisa o app; trocando de tom, o ícone novo cresce e aparece, e o texto sobe. Sem desfoque (o aparelho não
  // tem). Com menos movimento, nada se move e o `onDismiss` é na hora.
  const caixa = useCaixaQueFecha();
  // O lote 150: o aviso que CHEGA depois da primeira tela abre a altura com a mola suave (o par da web).
  const abre = useCaixaQueAbre();
  const fracao = caixa.fracao ?? abre.fracao;
  const reduzir = useReduceMotion();
  const troca = React.useRef(new Animated.Value(1)).current;
  const tomAntes = React.useRef(v);
  React.useEffect(() => {
    if (tomAntes.current === v) return;
    tomAntes.current = v;
    if (reduzir !== false) return;
    troca.setValue(0);
    const a = Animated.timing(troca, {toValue: 1, duration: t.size.durationSlow, easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [v]);
  const descida = t.size.space1 + t.size.space05;

  return (
    // 🔴 A MOLDURA NÃO É MAIS `accessible` — defeito achado em 17/09/2026 varrendo o pacote
    // inteiro atrás da forma do defeito do `Combobox`, e este é o MESMO: o `IconButton` de fechar
    // morava dentro de um recipiente marcado `accessible`, e **no iOS isso o apagava**.
    //
    // A doc do próprio React Native diz a razão em uma linha: *"VoiceOver disallowing nested
    // accessibility elements"*. A do iOS diz o outro lado: *"An individual view does not contain
    // any other views that need to be accessible"* e *"you need to make sure that the container
    // view itself is not accessible"*.
    //
    // ⚠ **No Android nunca apareceu** (lá `accessible` só liga `isFocusable`), e é por isso que o
    // aviso rodou em vidro em 10/09/2026 com este defeito dentro e passou.
    //
    // O que fica: a moldura é só layout; o GRUPO abaixo é a unidade de leitura (ícone + texto),
    // e o "X" é IRMÃO dele. Mesma forma do `Combobox` e dos quatro fundos tocáveis.
    <View
      // Android: a região viva é o que faz o leitor falar sem foco, e ela cobre a moldura
      // inteira de propósito — o que muda é o conteúdo, e o "X" some junto quando o aviso fecha.
      accessibilityLiveRegion={v === "danger" ? "assertive" : "polite"}
      style={[s.alerta, !suave && fundoEmVolta === "cartao" && {backgroundColor: textoNoFundo(t, 1)}, suave && [s.alertaSuave, {backgroundColor: comOpacidade(corDoIcone, 0.14)}],
        action != null && s.alertaComAcao, style, abre.estilo, caixa.estilo,
        fracao != null && {paddingVertical: t.size.space3 * fracao}]}
      {...rest}
      onLayout={(e) => { abre.aoMedir(e); caixa.aoMedir(e); rest.onLayout?.(e); }}>
      <View
        accessible
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        // 🔴 **ERA `accessibilityRole="status"`, E ISSO DERRUBAVA O APP.** Medido no aparelho em
      // 09/09/2026: *"Invalid accessibility role value: status"* — tela vermelha, não aviso.
      //
      // ⚠ **E o comentário que estava aqui dizia o contrário**: *"`alert` e `status` existem os
      // dois no `accessibilityRole` do RN — não é adaptação."* **Nunca foi medido.** O
      // `AccessibilityRole` tem 40 valores e `status` não é um deles; `alert` é.
      //
      // ⚠ **1336 testes passaram por cima disso**, porque o dublê aceita qualquer string. É a
      // terceira forma da mesma armadilha, e a pior: o Lote 5 achou papéis que o tipo aceita e a
      // plataforma ignora; este é um papel que o tipo aceita e a plataforma **REJEITA**.
      //
      // O que fica: `danger` é `alert`, que existe. O resto **não tem papel** — e não perde nada,
      // porque quem faz o leitor de tela falar no Android é a REGIÃO VIVA abaixo, não o papel.
      // Mesma decisão do `Topbar`, do `Chart` e da `Table`: inventar um papel "parecido" diria
      // uma coisa errada, e aqui diria uma que quebra.
        {...(v === "danger" ? {accessibilityRole: "alert"} : null)}
        style={s.grupoDoAlerta}>
        <Animated.View style={{opacity: troca, transform: [{scale: troca.interpolate({inputRange: [0, 1], outputRange: [0.5, 1]})}]}}>
          <Icon name={icon ?? ICONE_DA_VARIANTE[v]} size="md" color={corDoIcone} weight={icon ? undefined : "fill"} />
        </Animated.View>
        <Animated.View style={[s.corpoDoAlerta, {opacity: troca, transform: [{translateY: troca.interpolate({inputRange: [0, 1], outputRange: [descida, 0]})}]}]}>
          {/* 0.32.0: o título é 16 em peso médio, na entrelinha do token (24), e na cor do estado
              (o mesmo par `-400` do ícone); a descrição é 14 (o `xs` do nativo). Era 16 em
              seminegrito, na cor do texto, e a descrição também 16. */}
          {title != null && (suave
            ? <Text size="base" weight={700} style={corDoTituloSuave ? {color: corDoTituloSuave} : undefined}>{title}</Text>
            // A marca pinta só a cor (`link`), sem a pele de link que o tom de texto teria.
            : <Text size="base" weight={500} tone={v === "neutral" || v === "brand" ? undefined : v}
                style={v === "brand" ? {color: corDoIcone} : undefined}>{title}</Text>)}
          {children != null
            ? (typeof children === "string" ? <Text size={suave ? "base" : "xs"} tone={suave ? undefined : "muted"}>{children}</Text> : children)
            : state ? <Text size={suave ? "base" : "xs"} tone={suave ? undefined : "muted"}>{strings.universalState[state]}</Text> : null}
        </Animated.View>
      </View>
      {/* ⚠ Era `label="Close"` literal, e ficava em inglês num app em português — a tabela de
          frases não tinha `close` até o Lote 5 criá-la para o `Dialog`. Corrigido junto.
          0.32.0: o X é o `CloseButton` (o círculo neutro de 40), como no aviso da referência. */}
      {onDismiss ? <CloseButton label={strings.close} onPress={() => caixa.fechar(onDismiss)} /> : null}
      {action != null ? <View style={s.acaoDoAlerta}>{action}</View> : null}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// EmptyState
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface EmptyStateProps {
  /**
   * O glifo, dentro de uma moldura redonda — R-15, 02/10/2026, escolhida pelo Victor na prancha
   * (*"1 c"*). Moldura de 64 (o `Avatar` `lg` da referência) e glifo de 32, o de antes. O desenho
   * do próprio app entra aqui também (`icon={Logo}`, R-11).
   */
  icon?: AureaIcon;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  state?: AureaUniversalState;
  /**
   * A moldura redonda do ícone (o lote 137, o nome da web). Padrão: `true` — no celular ela sempre existiu (R-15). Com
   * `false`, o ícone fica solto, como o padrão da web.
   */
  framed?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * O nada, dito com jeito.
 *
 * ⚠ **Não há `titleAs`, e a razão é a plataforma, não um corte.** Na web ele existe para escolher
 * entre `h2`/`h3`/`h4`/`p` e não saltar nível de título no documento — um problema que o
 * `heading-order` do axe pega. **No React Native não há hierarquia de títulos**: um `Text` é um
 * `Text`. A prop não teria efeito, e prop sem efeito é promessa falsa.
 */
export function EmptyState({
  icon = "file", title, description, action, state, framed = true, style, testID,
}: EmptyStateProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  const desc = description ?? (state ? strings.universalState[state] : null);
  // O lote 137: quando o título ou o texto (em texto) mudam, eles sobem no lugar e a altura acompanha, com a mola suave.
  const chave = typeof title === "string" && (desc == null || typeof desc === "string") ? `${title}\u0000${desc ?? ""}` : null;
  const sobe = useSobeQuandoMuda(chave);
  const altura = useAlturaQueSegue(chave);
  const textos = (
    <>
      {typeof title === "string"
        ? <Text size="base" weight={600} font="heading" leading="tight" align="center">{title}</Text>
        : title}
      {desc != null && (typeof desc === "string"
        ? <Text size="sm" tone="muted" align="center">{desc}</Text>
        : desc)}
    </>
  );
  return (
    <View testID={testID} style={[s.vazio, style]}>
      {framed
        ? <IconeEmMoldura icon={icon} moldura={t.size.space16} glifo={t.size.iconXl} />
        : <Icon name={icon} size={t.size.iconXl} color={t.color.mutedForeground} />}
      {chave == null ? textos : (
        <View style={altura.estilo}>
          <Animated.View key={chave} onLayout={altura.aoMedir} style={[s.vazioTextos, sobe]}>{textos}</Animated.View>
        </View>
      )}
      {action}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// DataState
// ─────────────────────────────────────────────────────────────────────────────────────────────

export type AureaDataStateValue = "loading" | "error" | "empty" | AureaUniversalState;

// `Omit<…, "children">` porque `children` aqui aceita FUNÇÃO, e o `ViewProps` do RN não.
export interface DataStateProps extends Omit<ViewProps, "children"> {
  state?: AureaDataStateValue;
  message?: React.ReactNode;
  /** Substitui o esqueleto padrão de `loading`. */
  skeleton?: React.ReactNode;
  emptyTitle?: React.ReactNode;
  emptyIcon?: AureaIcon;
  action?: React.ReactNode;
  /** Função para o conteúdo caro não ser construído enquanto o estado o esconde. */
  children: React.ReactNode | (() => React.ReactNode);
  /** A barreira de erro (MNT-25): o que quebrar ao desenhar o conteúdo vira a cara de erro, com "Tentar de novo". */
  catchErrors?: boolean;
  /** Recebe o erro que a barreira pegou — para o app registrar. */
  onCatch?: (error: unknown, info: React.ErrorInfo) => void;
}

/**
 * MNT-25 (0.32.0): a barreira de erro, a mesma da web — o que quebra DENTRO do `DataState` vira a cara de
 * erro dele, e o resto da tela fica. Só um componente de CLASSE pega erro de desenho no React.
 */
class BarreiraDeErro extends React.Component<
  {onCatch?: (error: unknown, info: React.ErrorInfo) => void; falha: (tentar: () => void) => React.ReactNode; children?: React.ReactNode},
  {quebrou: boolean}> {
  state = {quebrou: false};
  static getDerivedStateFromError() { return {quebrou: true}; }
  componentDidCatch(erro: unknown, info: React.ErrorInfo) { this.props.onCatch?.(erro, info); }
  tentar = () => this.setState({quebrou: false});
  render() { return this.state.quebrou ? this.props.falha(this.tentar) : this.props.children; }
}

/**
 * A região que troca de cara. **Ela não desenha nada próprio** — empilha o que já existe.
 *
 * ⚠ **A regra que não está no CSS e é a mais importante:** os sete estados universais
 * **acompanham** o conteúdo, não o substituem. `stale`, `partial`, `offline` querem dizer que o
 * dado está aí e tem ressalva — esconder o dado seria trocar informação parcial por informação
 * nenhuma. Só `loading`, `error` e `empty` tomam o lugar.
 */
export function DataState({catchErrors, onCatch, ...props}: DataStateProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  if (!catchErrors) return <CorpoDoDataState {...props} />;
  return (
    <BarreiraDeErro onCatch={onCatch} falha={(tentar) => (
      <View style={[s.regiao, props.style]}>
        <Alert variant="danger">{props.message ?? strings.dataCrashed}</Alert>
        <View style={{alignSelf: "flex-start"}}><Button tone="neutral" size="sm" onPress={tentar}>{strings.dataRetry}</Button></View>
      </View>
    )}>
      <CorpoDoDataState {...props} />
    </BarreiraDeErro>
  );
}

function CorpoDoDataState({
  state, message, skeleton, emptyTitle, emptyIcon, action, children, style, ...rest
}: Omit<DataStateProps, "catchErrors" | "onCatch">) {
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  const conteudo = () => (typeof children === "function" ? children() : children);
  const caixa = (dentro: React.ReactNode, ocupado?: boolean) => (
    <View {...estadoAcessivel(ocupado ? {busy: true} : undefined)} style={[s.regiao, style]} {...rest}>
      {dentro}
    </View>
  );

  if (state === "loading") return caixa(skeleton ?? <Skeleton height={t.size.space8} />, true);
  if (state === "error") {
    return caixa(
      <Alert variant="danger">
        {message ?? strings.dataError}
      </Alert>);
  }
  if (state === "empty") {
    return caixa(
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle ?? strings.dataEmpty}
        description={message}
        action={action} />);
  }
  if (state) {
    return caixa(
      <>
        <Alert variant={gravidadeDoEstado(state)} state={state}>{message}</Alert>
        {conteudo()}
      </>);
  }
  return caixa(conteudo());
}
