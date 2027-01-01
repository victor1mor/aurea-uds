// Aurea nativo — `Button` e `IconButton`, sobre `Pressable`.
//
// ── A API: DOIS EIXOS, e o atalho da web NÃO atravessa ───────────────────────────────────────
// Medida a ficha da web antes de escrever (passo 1 do BUILDING.md). Lá existem TRÊS props que
// pintam a mesma coisa, e a própria ficha diz qual é qual: *"`variant` é atalho para o par
// (appearance, tone). Os treze nomes continuam valendo e pintam exatamente o mesmo; a API de dois
// eixos é appearance + tone"* — a ADR-0044.
//
// ~~O nativo nasceu sem o atalho.~~ → Desde a leva 9 (01/01/2027, o Victor: tudo o que só a web tem vai ao celular antes da
// 1.0) o `variant` existe aqui também, com os mesmos nomes e o mesmo par da web: quem troca de alvo não troca de escrita.
//
// ── O que ficou de fora, com o motivo (passo 5: escopo menor que a referência) ───────────────
//   ~~`href`~~  — entrou na leva 9: abre pelo `Linking` do React Native;
//   `type`      — `submit`/`reset` são de `<form>`, que não existe;
//   `kbd`       — atalho de teclado impresso no botão não faz sentido no toque;
//   ~~`loading`~~ — entrou na 0.80.0 (o Victor, 24/11/2026: *"Igual à web"*), com o anel do `Spinner` (`giro.tsx`);
//   ~~`appearance:"nav"`~~ — entrou na leva 9, com `link` e `soft`. ⚠ A marca do item ATUAL (o `aria-current` da web) não
//                 tem par aqui: o celular não tem essa propriedade.
import * as React from "react";
import {AccessibilityInfo, Animated, Platform, Pressable, Share, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type PressableProps} from "react-native";
import {aroDoEstilo, brilhoDoBotao, canto, comOpacidade, criarFolha, fioDoAcabamento, misturaOpaca, preenchimento, REACAO_AO_TOQUE, estadoAcessivel, dentroDaBorda} from "./estilos.js";
import {AnelQueGira} from "./giro.js";
import {abrirEndereco} from "./endereco.js";
import {IndicadorQueDesliza, useFilaQueDesliza} from "./deslize.js";
import {driverNativo, useReduceMotion} from "./movimento.js";
import {TextoQueTroca, useCorQueMuda, useIconeQueTroca, useLarguraQueAcompanha, useSegurar} from "./vida.js";
import {GlifoParado, Icon, type AureaIconRegistry, type AureaIcon, type IconWeight} from "./icon.js";
import {Text} from "./text.js";
import {AvisosContext, useAltoContraste, useDirecaoRtl, useAureaStrings, useAureaTheme, useAureaTokens, useSobreAMarca, type SobreAMarcaValor} from "./theme.js";
import type {AureaStrings} from "./strings.js";
import type {AureaToastManager} from "./toast.js";
import type {AureaTokens} from "./tokens.js";

/** Quanto peso a caixa tem. Os mesmos da web: `link` é o botão que se lê como link, `nav` o item de navegação (a letra
 *  apagada) e `soft` o fundo claro do tom com a letra do tom. */
export type AureaButtonAppearance = "solid" | "outline" | "ghost" | "link" | "nav" | "soft";
/** O atalho da web para o par (`appearance`, `tone`). `appearance` e `tone`, quando vêm, vencem. */
export type AureaButtonVariant =
  "primary" | "secondary" | "tertiary" | "outline" | "ghost" | "primary-outline" | "primary-ghost" | "danger"
  | "danger-outline" | "danger-ghost" | "link" | "link-primary" | "link-danger" | "nav" | "danger-soft";
/** O que a cor significa. Mesmos nomes da web (ADR-0044). */
export type AureaButtonTone = "neutral" | "brand" | "danger" | "success" | "warning" | "info";
/** As cinco alturas de controle, todas de token de densidade. */
export type AureaButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

// 0.32.0 (ADR-0066, "sim, aprovo a escala de 48 no nativo"): a escala de TOQUE do pacote nativo da
// referência. sm 40 · md 48 · lg 56 de altura, 14 · 16 · 20 dos lados, 6 · 8 · 10 de vão, letra
// 14 · 16 · 18 em peso médio. Até a 0.31.0 eram os números do `.btn-*` da web (32 · 36 · 40 de
// altura, 12 · 15 · 20 dos lados), pequenos para o dedo.
// O `xs` e o `xl` são SÓ DA AUREA (a referência tem três tamanhos): o `xs` fica no `controlHSm`
// (32) com o recheio e a letra do `sm` de antes; o `xl` é um passo além do `lg`, `touchControlHLg
// + space2` (64), com 24 dos lados, 10 de vão e letra 18.
type Medida = {altura: number; recheio: number; vao: number};
const MEDIDA: Record<AureaButtonSize, (s: AureaTokens["size"]) => Medida> = {
  xs: (s) => ({altura: s.controlHSm, recheio: s.space3, vao: s.space1 + s.space05}),
  sm: (s) => ({altura: s.touchControlHSm, recheio: s.space3 + s.space05, vao: s.space1 + s.space05}),
  md: (s) => ({altura: s.touchControlHMd, recheio: s.space4, vao: s.space2}),
  lg: (s) => ({altura: s.touchControlHLg, recheio: s.space5, vao: s.space2 + s.space05}),
  xl: (s) => ({altura: s.touchControlHLg + s.space2, recheio: s.space6, vao: s.space2 + s.space05}),
};
// O degrau do `Text` do nativo, que sobe um em relação à web (ADR-0050): `xs` é 14, `base` é 16 e
// `lg` é 18.
const FONTE: Record<AureaButtonSize, "xs" | "base" | "lg"> = {
  xs: "xs", sm: "xs", md: "base", lg: "lg", xl: "lg",
};
// O ícone acompanha a altura nova: 16 até o `sm` (40), 20 no `md` (48), 24 do `lg` (56) para cima.
// Era 16 até o `md` e 20 no `lg` e no `xl`, quando o `md` tinha 36.
const ICONE: Record<AureaButtonSize, "sm" | "md" | "lg"> = {
  xs: "sm", sm: "sm", md: "md", lg: "lg", xl: "lg",
};

// O lado do ícone em cada degrau — o mesmo da escala do `Icon` —, para a rodinha do ocupado ter o tamanho do ícone.
const LADO_DO_ICONE: Record<"sm" | "md" | "lg", (t: AureaTokens) => number> = {
  sm: (t) => t.size.iconSm, md: (t) => t.size.iconMd, lg: (t) => t.size.iconLg,
};

/** Par (fundo, texto, borda) por tom, para cada aparência. Tudo de token, nada cru. */
function pintar(t: AureaTokens, tone: AureaButtonTone) {
  const m: Record<AureaButtonTone, {solido: string; texto: string; sobre: string}> = {
    neutral: {solido: t.color.secondary, texto: t.color.secondaryForeground, sobre: t.color.foreground},
    // ⚠ O TOM DA MARCA TEM DUAS CORES, e confundi-las foi defeito publicado na `0.8.2`.
    //
    // `solido` é o amarelo da marca, que é FUNDO: o texto por cima é escuro e lê bem.
    // `sobre` é o mesmo amarelo virando TEXTO — e aí ele some. Medido sobre o fundo do tema
    // claro: **1,73:1**, contra os 4,5:1 que a WCAG exige para texto normal. No escuro dá 10,34.
    //
    // O token certo existe desde sempre e é o `link`: mesmo matiz (86.047), mais escuro,
    // **5,02:1** no claro — e no escuro ele É o amarelo da marca, então nada muda lá. A
    // identidade não foi tocada: o amarelo de preencher continua invariável, como manda o
    // `CLAUDE.md`. O que mudou é qual dos dois se usa para ESCREVER.
    //
    // ⚠ Achado pelo app na tela de entrar, não por teste nosso — os 1430 passavam por cima.
    // Na Ember a letra é a do destaque, como o `.btn-tone-brand` da web (`--primary-emphasis`); a cor de link dela é o laranja
    // vivo do botão (auditoria da leva 9, 01/01/2027). As outras marcas ficam como estavam.
    brand: {solido: t.color.primary, texto: t.color.primaryForeground, sobre: t.brand === "ember" ? t.color.primaryEmphasis : t.color.link},
    // ⚠ MESMO DEFEITO DO TOM DA MARCA, achado por medir os outros tons em vez de parar no
    // primeiro: `destructive` escrito sobre o tema claro dá **4,30:1** — reprova por pouco, mas
    // reprova. O `danger400` passa nos DOIS temas (6,86 no claro, 7,47 no escuro), e não é
    // invenção: o `Input` já usa esse token para a borda de inválido.
    // O `solido` continua no `destructive`, porque ali ele é FUNDO e o texto por cima é claro.
    danger: {solido: t.color.destructive, texto: t.color.destructiveForeground, sobre: t.color.danger400 ?? t.color.destructive},
    // `sobre` é a LETRA do tom em cima da superfície (contorno, fantasma): o par `-400`. Desde a
    // 0.27.0 (ADR-0061) o `success`/`warning`/`info` é o fundo cheio, fundo demais para letra no escuro.
    success: {solido: t.color.success, texto: t.color.successForeground, sobre: t.color.success400 ?? t.color.success},
    warning: {solido: t.color.warning, texto: t.color.warningForeground, sobre: t.color.warning400 ?? t.color.warning},
    info: {solido: t.color.info, texto: t.color.infoForeground, sobre: t.color.info400 ?? t.color.info},
  };
  return m[tone];
}

// O par de cada atalho, o mesmo mapa da web. O `secondary` não tem célula própria (a letra de destaque no fundo neutro não é
// nenhum par): o par dele vale quando quem chama troca a aparência ou o tom, como lá.
const EIXOS: Record<AureaButtonVariant, readonly [AureaButtonAppearance, AureaButtonTone]> = {
  primary: ["solid", "brand"], secondary: ["solid", "neutral"], tertiary: ["solid", "neutral"],
  outline: ["outline", "neutral"], ghost: ["ghost", "neutral"],
  "primary-outline": ["outline", "brand"], "primary-ghost": ["ghost", "brand"],
  danger: ["solid", "danger"], "danger-outline": ["outline", "danger"], "danger-ghost": ["ghost", "danger"],
  link: ["link", "neutral"], "link-primary": ["link", "brand"], "link-danger": ["link", "danger"],
  nav: ["nav", "neutral"], "danger-soft": ["soft", "danger"],
};

/**
 * O fundo e a letra de cada aparência, num lugar só para o `Button` e o `IconButton` não divergirem. `cor` já veio
 * corrigida para o cartão da marca; ali, o que não é cheio escreve na tinta do cartão.
 */
function peleDoBotao(
  t: AureaTokens, appearance: AureaButtonAppearance, tone: AureaButtonTone, marca: SobreAMarcaValor | null,
  cor: {solido: string; texto: string; sobre: string}, secundario: boolean,
): {fundo: string; letra: string} {
  if (secundario && !marca) return {fundo: t.color.secondary, letra: t.color.primaryEmphasis};
  if (appearance === "solid") return {fundo: cor.solido, letra: cor.texto};
  // Dentro do cartão da marca, a mesma tinta escura do campo (a 14%): o branco a 10% clareava o amarelo e sumia.
  const naMarca = marca ? comOpacidade(marca.tinta, 0.14) : null;
  // A letra do tom nas aparências novas, como na web: a marca no amarelo de letra, os estados no par `-400`.
  const doTom = marca ? cor.sobre
    : tone === "neutral" ? t.color.foreground
    : tone === "brand" ? t.color.primaryEmphasis
    : cor.sobre;
  if (appearance === "link") return {fundo: "transparent", letra: doTom};
  if (appearance === "nav") return {fundo: "transparent", letra: marca ? cor.sobre : t.color.mutedForeground};
  if (appearance === "soft") {
    const fundo = naMarca ?? (tone === "neutral" ? t.color.muted
      : tone === "brand" ? comOpacidade(t.color.primary, 0.14)
      : tone === "danger" ? t.color.dangerBg
      : tone === "success" ? t.color.successBg
      : tone === "warning" ? t.color.warningBg : t.color.infoBg);
    return {fundo, letra: doTom};
  }
  const letra = corDaLetra(t, tone, appearance, marca, cor.sobre);
  // Sem linha (16/10/2026): o de CONTORNO, sem a linha, ganha o fundo — o tom a 16%, o neutro a 10%.
  if (appearance === "outline") return {fundo: naMarca ?? (tone !== "neutral" ? comOpacidade(cor.solido, 0.16) : preenchimento(t, 2)), letra};
  return {fundo: "transparent", letra};
}

/**
 * No navegador, o `disabled` do `react-native-web` põe `disabled` no `<button>`, e o foco do teclado cai no corpo da
 * página. Ocupado, o botão fica no foco e não age, como na web: `aria-disabled` escrito no elemento (as props do
 * `react-native-web` não deixam um sem o outro). No aparelho, nada muda. O `ref` do app continua chegando ao botão.
 */
function useOcupadoNoNavegador(ocupado: boolean, refDoApp: React.Ref<React.ComponentRef<typeof View>> | undefined) {
  const botao = React.useRef<React.ComponentRef<typeof View> | null>(null);
  const guardar = React.useCallback((no: React.ComponentRef<typeof View> | null) => {
    botao.current = no;
    if (typeof refDoApp === "function") refDoApp(no);
    else if (refDoApp) (refDoApp as React.RefObject<unknown>).current = no;
  }, [refDoApp]);
  React.useLayoutEffect(() => {
    if (!ocupado) return;
    const elemento = botao.current as unknown as {setAttribute: (nome: string, valor: string) => void; removeAttribute: (nome: string) => void} | null;
    elemento?.setAttribute("aria-disabled", "true");
    return () => elemento?.removeAttribute("aria-disabled");
  }, [ocupado]);
  return guardar;
}

/**
 * O mesmo par, corrigido quando a peça está DENTRO de um `Card variant="brand"`.
 *
 * 🔴 **Sem isto o botão não existe sobre o amarelo — medido nas quatro aparências, 17/09/2026:**
 * cheio neutro **1,61** no claro · cheio da marca **1,00** (amarelo no amarelo) · contornado
 * **1,38** no claro · só-texto **1,83** no escuro. O `Card variant="brand"` EXIGE `action` no
 * tipo, então o cartão obrigava a ter um botão e não dava a ele nenhuma forma de aparecer.
 *
 * A saída não é paleta nova: **uma única cor do sistema passa de 3:1 contra o amarelo nos dois
 * temas**, e é a tinta que o cartão já manda para dentro (4,54). Então aqui:
 *
 * - **cheio** — o fundo vira a TINTA e a letra vira o amarelo do cartão. O botão fica escuro
 *   sobre o amarelo, que é o único desenho que se enxerga nos dois temas;
 * - **contornado e sem fundo** — contorno e letra viram a tinta.
 *
 * ~~⚠ **O tom pedido é IGNORADO aqui**~~ — **E7, 25/09/2026: no botão CHEIO com tom, ele vale.**
 * O Victor quis as cores (confirmar em verde, "agora não" em vermelho). Medido antes, nos dois
 * temas: a letra sobre o próprio fundo do botão passa sempre (sucesso 6,3 e 9,39; perigo 4,57 e
 * 6,32), mas o FUNDO do botão contra o amarelo não se distingue (sucesso no escuro **1,00**,
 * perigo 1,51, aviso 1,36; no claro perigo 2,50) — o formato sumiria. Então o botão cheio com tom
 * mantém a cor dele e ganha **contorno na tinta do cartão** (4,54 contra o amarelo): a cor diz o
 * que ele faz, o contorno diz onde ele está.
 *
 * ⚠ **No contornado e no sem fundo o tom continua ignorado**: ali a letra colorida fica direto
 * sobre o amarelo, e nenhum tom passa de 4,5 — obedecer entregaria um botão ilegível. O neutro e
 * o da marca também seguem na tinta (neutro 1,61; marca é amarelo no amarelo, 1,00).
 */
const TONS_COM_COR = new Set<AureaButtonTone>(["success", "danger", "warning", "info"]);
/**
 * SEM LINHA (16/10/2026), a "C" da bancada, escolhida pelo Victor: no tema CLARO, a letra do botão de CONTORNO com tom de
 * estado vai 20% para a cor do texto. O fundo é o tom a 16%, e o azul do claro, que já fica perto do limite contra a
 * página branca, caía a 4,02:1 sobre ele (o mínimo é 4,5). Fora disso, a letra de sempre. O par da web está no fim do
 * `aurea.css` (`[data-theme="light"] .btn-outline.btn-tone-*`).
 */
function corDaLetra(
  t: AureaTokens, tone: AureaButtonTone, appearance: AureaButtonAppearance, marca: SobreAMarcaValor | null, sobre: string,
): string {
  const deEstado = tone === "info" || tone === "success" || tone === "warning" || tone === "danger";
  return appearance === "outline" && !marca && deEstado && t.theme === "light" ? misturaOpaca(sobre, t.color.foreground, 0.8) : sobre;
}

function pintarSobreAMarca(
  base: {solido: string; texto: string; sobre: string},
  marca: SobreAMarcaValor | null,
  tone: AureaButtonTone,
  appearance: AureaButtonAppearance,
): {solido: string; texto: string; sobre: string; contorno?: string} {
  if (marca == null) return base;
  if (appearance === "solid" && TONS_COM_COR.has(tone)) return {...base, contorno: marca.tinta};
  return {solido: marca.tinta, texto: marca.fundo, sobre: marca.tinta};
}

const folha = criarFolha((t: AureaTokens) => ({
  // ⚠ O ALVO DE TOQUE, e é a decisão mais importante deste arquivo.
  //
  // Medido em 03/09/2026: `targetMin` da Aurea é **44 dp**, e a escala de controle é
  // xs=26 · sm=30 · md=36 · lg=42 · xl=50. **Três das cinco alturas são menores que o alvo
  // mínimo** — e a altura vem de token de densidade, que é identidade e não se mexe.
  //
  // A saída óbvia seria `hitSlop`, e ela está ERRADA. Pesquisado em 03/09/2026: o `hitSlop`
  // expande a área do DEDO e **não é levado em conta pelo TalkBack** — o retângulo que o leitor
  // de tela explora continua o visual. Quem usa leitor ficaria com o alvo pequeno, que é
  // exatamente quem mais precisa do alvo grande. A recomendação corrente é `minHeight`/padding
  // explícito, e é o que está aqui.
  //
  // Como isto NÃO mexe no desenho: o `Pressable` tem `minHeight: targetMin` e centraliza; quem
  // pinta fundo, borda e raio é a `caixa` interna, com a altura do token. O botão continua com
  // 36 dp de desenho e passa a ter 44 de alvo — e o leitor de tela enxerga os 44, porque o
  // elemento acessível é o `Pressable`, não um retângulo invisível ao lado dele.
  // 0.32.0: com a escala de toque, o `md` (48) e o `lg` (56) já passam do alvo sozinhos; o `sm`
  // (40) e o `xs` (32) continuam ganhando os 44 por aqui.
  // E2 (25/09/2026): SEM `alignSelf`. O botão obedece o pai, como na referência (a folha do botão dela
  // não fixa alinhamento) e como o `.btn` da web num `.stack`. Era `alignSelf: "flex-start"`, e ele
  // vencia o `alignItems: "center"` do pai: o botão do `EmptyState` ficava à esquerda com o resto
  // no meio. ⚠ A consequência, decidida pelo Victor: numa coluna sem alinhamento o botão ESTICA,
  // como na web. "Do tamanho do texto" se diz no pai — `Stack align="start"`.
  alvo: {minHeight: t.size.targetMin, justifyContent: "center"},
  alvoLargura: {alignSelf: "stretch"},
  caixa: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    ...canto(t.size.radiusControl),           // 999 — pill, identidade INTOCÁVEL
    borderWidth: t.size.borderWidth,
  },
  // `.btn:active` e `.btn:disabled` do core — os números moram no `estilos.ts` desde que o
  // `Card` com `onPress` passou a reagir igual (R-04, 24/09/2026).
  ...REACAO_AO_TOQUE,
  cresce: {flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0},
  sublinhado: {textDecorationLine: "underline"},
}));

export interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  children?: React.ReactNode;
  /** O atalho da web para a aparência e o tom de uma vez (`"secondary"`, `"danger-soft"`, `"link-primary"`…). */
  variant?: AureaButtonVariant;
  appearance?: AureaButtonAppearance;
  tone?: AureaButtonTone;
  size?: AureaButtonSize;
  leadingIcon?: AureaIcon;
  trailingIcon?: AureaIcon;
  /**
   * Um desenho QUALQUER na frente do texto, para quando a marca não pode ser um ícone nosso.
   *
   * ⚠ **Ele existe por causa de MARCA REGISTRADA, não por conveniência.** Os botões de entrar com
   * a conta de outras empresas exigem o desenho oficial de cada uma, e nenhum deles pode
   * viver dentro desta biblioteca: uma delas proíbe redesenhar e manda usar o arquivo do pacote
   * dela; outra proíbe usar o logo sem licença escrita. **Então a marca entra pelo app**, e o
   * que a Aurea dá é a cápsula em volta.
   *
   *     <Button appearance="outline" leading={<RNImage source={logoDoServico} style={{width: 18, height: 18}} />}>
   *       Entrar com a conta do serviço
   *     </Button>
   *
   * ⚠ **A cor do texto NÃO atravessa para cá** — o que entra desenha a própria cor, e é assim
   * que tem de ser: a marca da empresa tem cor fixa, e tingi-la seria justamente o que a regra
   * dela proíbe. Um `leadingIcon` nosso continua herdando a cor do botão.
   */
  leading?: React.ReactNode;
  /** O mesmo, do outro lado. */
  trailing?: React.ReactNode;
  /** Registro de ícones, quando não há um em contexto. Ver `criarRegistroDeIcones`. */
  icons?: AureaIconRegistry;
  fullWidth?: boolean;
  /**
   * O botão é um LINK (o `href` da web): o toque abre o endereço pelo `Linking` do React Native, depois do `onPress`, e o
   * leitor de tela anuncia "link". Só `https:`, `mailto:` e `tel:`, como no menu; para outro, use o `onPress`. Desativado ou
   * ocupado, não abre.
   */
  href?: string;
  /** Menos peso, como na web: a letra apagada e um degrau menor. Para o botão de ferramenta de um topo. */
  quiet?: boolean;
  /** Numa fila (`Cluster`), divide o espaço em partes iguais com os outros botões que também têm `grow`. */
  grow?: boolean;
  /** O botão nunca fica mais estreito do que já foi: o texto troca (Assinar → Assinado) e a largura fica. */
  keepWidth?: boolean;
  /**
   * OCUPADO (0.80.0, o mesmo da web — o Victor, 24/11/2026: *"Igual à web"*): a rodinha do `Spinner` toma o lugar do
   * ícone da frente, o texto FICA, o toque é travado e o leitor de tela ouve "ocupado" (`busy`). A rodinha tem a cor e o
   * tamanho do ícone do botão. É o jeito da maioria das referências do celular que têm a prop (a rodinha no lugar do
   * ícone, o texto fica), e trava o toque como a web.
   */
  loading?: boolean;
  /**
   * O TEXTO DO OCUPADO (o lote 149), o mesmo da web. Sem ele, o texto fica, como sempre. Com um texto, ele toma o lugar do
   * `children` enquanto o botão está ocupado ("Salvando…"): só as letras que mudam sobem, e a largura acompanha com a mola.
   * `false`: o texto sai e o botão VIRA UM CÍRCULO, só com a rodinha (a largura vai à altura, com a mola); o leitor de tela
   * continua ouvindo o nome do botão.
   */
  loadingText?: string | false;
  /** Estado de alternância, anunciado ao leitor de tela como `checked`. */
  pressed?: boolean;
  /** SEGURAR PARA CONFIRMAR (o lote 124), o mesmo da web: o botão só age depois de segurado. Ele enche enquanto o dedo
   *  segura; soltar antes volta e balança; no fim, chama esta função (o toque, sozinho, não faz nada) e vibra. */
  onHoldConfirm?: () => void;
  /** Quanto tempo segurar, em ms. Padrão: 1200. */
  holdDuration?: number;
  /** O estado confirmado, controlado: `false` esvazia o botão de novo. Sem ele, o botão confirma uma vez só. */
  holdConfirmed?: boolean;
  /**
   * GAR-14 (0.28.0): o botão COMPARTILHA — os mesmos nomes da web. No aparelho, abre o compartilhar do
   * sistema (`Share` do React Native); o link vai DENTRO da mensagem no Android, que descarta o `url`.
   * No navegador (`react-native-web`), a regra da web: detectar o recurso; sem ele, copiar e avisar
   * "Link copiado" pelo `ToastHost`, e dizer ao leitor de tela.
   */
  share?: AureaShareData;
  /**
   * O brilho (ADR-0086, 28/10/2026), o mesmo da web: no botão principal (`appearance="solid" tone="brand"`), uma
   * sombra difusa embaixo, na cor dele a 40%. É acabamento que o app escolhe. Nos outros botões, não desenha nada.
   */
  glow?: boolean;
  /**
   * O fio (ADR-0086), o mesmo da web: em volta do botão de fundo suave (`outline`, que no "sem linha" é o tom a 16%, e
   * `soft`), o tom a 30%, por dentro — a sombra por dentro do `aroDoEstilo`, que não muda a medida. Nos outros, não desenha nada.
   */
  ring?: boolean;
}

/** O que o `Button share` compartilha (GAR-14). Os nomes são os da web. */
export interface AureaShareData {url?: string; title?: string; text?: string}

type DadosWeb = {url: string; title?: string; text?: string};
type NavegadorWeb = {
  share?: (d: DadosWeb) => Promise<void>;
  canShare?: (d: DadosWeb) => boolean;
  clipboard?: {writeText?: (t: string) => Promise<void>};
};

// GAR-14 · o compartilhar do nativo. Ver a prop `share`.
async function compartilhar(dados: AureaShareData, avisos: AureaToastManager | null, strings: AureaStrings) {
  if (Platform.OS !== "web") {
    // O iOS manda o `url` como link de verdade e o `message` como texto; o Android só lê o `message`.
    const mensagem = [dados.text, dados.url].filter(Boolean).join(" ");
    try {
      await Share.share(Platform.OS === "ios" && dados.url
        ? {url: dados.url, message: dados.text, title: dados.title}
        : {message: mensagem, title: dados.title});
    } catch { /* a pessoa fechou, ou o sistema recusou: não há o que dizer */ }
    return;
  }
  // O alvo nativo não tem os tipos do navegador: só o pedaço que se usa aqui (como no E16).
  const g = globalThis as unknown as {navigator?: NavegadorWeb; location?: {href?: string}};
  const nav = g.navigator;
  const url = dados.url ?? g.location?.href ?? "";
  const pacote: DadosWeb = {url, ...(dados.title ? {title: dados.title} : null), ...(dados.text ? {text: dados.text} : null)};
  if (typeof nav?.share === "function" && (typeof nav.canShare !== "function" || nav.canShare(pacote))) {
    try { await nav.share(pacote); return; } catch (e) { if ((e as {name?: string} | null)?.name === "AbortError") return; }
  }
  const avisar = (falhou: boolean) => {
    const texto = falhou ? strings.linkCopyFailed : strings.linkCopied;
    // O "Link copiado" fica 2 s (o lote 132; era 1,5), como na web e como o "copiado" do bloco de código.
    avisos?.add(falhou ? {title: texto, description: url, type: "danger", duration: 0} : {title: texto, type: "success", duration: 2000});
    AccessibilityInfo.announceForAccessibility(texto);
  };
  try {
    if (typeof nav?.clipboard?.writeText !== "function") throw new Error("sem área de transferência");
    await nav.clipboard.writeText(url);
    avisar(false);
  } catch { avisar(true); }
}

/** O toque do botão com o `share`: o `onPress` do app primeiro, depois o compartilhar. O `Button` e
 *  o `IconButton` usam o mesmo — com um só, os dois não divergem. */
function useToqueComShare(share: AureaShareData | undefined, onPress: PressableProps["onPress"]) {
  const avisos = React.useContext(AvisosContext);
  const strings = useAureaStrings();
  if (!share) return onPress;
  return (e: GestureResponderEvent) => { onPress?.(e); void compartilhar(share, avisos, strings); };
}

/**
 * Botão. `Pressable` do RN, alvo ≥ `--target-min`, pele de token.
 *
 * ⚠ **`disabled` no RN não tira da ordem de foco como o `:disabled` do HTML** — ele bloqueia o
 * toque e marca `accessibilityState.disabled`, e o leitor de tela ainda alcança e anuncia
 * "desativado". Isso é MELHOR do que o `:disabled` da web para o caso que a ficha do `Button`
 * descreve: lá, um botão desabilitado some da ordem de foco e a explicação pendurada nele não é
 * lida por ninguém. Aqui não há o dilema, então não há o par `aria-disabled` — um só basta.
 */
export function Button(props: ButtonProps) {
  return <CorpoDoBotao {...props} />;
}

/** Os acabamentos (ADR-0086) do `Button` e do `IconButton`: o brilho só no principal, o fio só no de fundo suave. A marca
 *  no navegador (`dataSet`) é a mesma da web (`data-glow`, `data-ring`), e a varredura do site reconhece o fio. */
function acabamentoDoBotao(t: AureaTokens, glow: boolean | undefined, ring: boolean | undefined,
  appearance: AureaButtonAppearance, tone: AureaButtonTone, disabled: boolean | null | undefined, corDoTexto: string,
  alto = false) {
  const comBrilho = !!glow && appearance === "solid" && tone === "brand" && !disabled;
  const comFio = !!ring && (appearance === "outline" || appearance === "soft");
  // O ALTO CONTRASTE do app (0-D, ADR-0090, a forma "C"): o contorno do botão POR DENTRO (o aro, nunca borda) — o
  // `primaryForeground` no principal, o `inputStrong` nos outros, como a web (`[data-contrast="high"] .btn`).
  const anel = alto ? aroDoEstilo(t, appearance === "solid" && tone === "brand" ? t.color.primaryForeground : t.color.inputStrong, 1) : null;
  const acabamento = comBrilho || comFio || anel
    ? {boxShadow: [...(comBrilho ? [brilhoDoBotao(t)] : []), ...(comFio ? [fioDoAcabamento(t, tone, corDoTexto)] : []), ...(anel ? [anel] : [])]}
    : null;
  // `aureaContrast`: a marca do aro do alto contraste no navegador, que a varredura do site reconhece (0.70.0).
  const marcaDoAcabamento: object = glow !== undefined || ring !== undefined || anel
    ? {dataSet: {...(glow !== undefined ? {glow: String(glow)} : null), ...(ring !== undefined ? {ring: String(ring)} : null),
        ...(anel ? {aureaContrast: "high"} : null)}}
    : {};
  return {acabamento, marcaDoAcabamento};
}

/** O corpo do `Button`. `semRecuo` é só do `LinkButton`: sem recuo, sem borda e sem altura. */
function CorpoDoBotao({
  children, variant, appearance: aparenciaPedida, tone: tomPedido, size = "md",
  href, quiet = false, grow = false, keepWidth = false,
  leadingIcon, trailingIcon, leading, trailing, icons, fullWidth = false, pressed,
  disabled: desativadoPedido, loading = false, loadingText, accessibilityLabel, semRecuo = false, share, glow, ring, onPress,
  onHoldConfirm, holdDuration = 1200, holdConfirmed, ...rest
}: ButtonProps & {semRecuo?: boolean}) {
  // Ocupado trava o toque como desativado, igual à web (`off = disabled || loading`), e o leitor ouve os dois.
  const disabled = !!desativadoPedido || loading;
  // Ocupado no navegador: o botão fica no foco e não age (ver `useOcupadoNoNavegador`).
  const ocupadoNoNavegador = Platform.OS === "web" && loading && !desativadoPedido;
  const guardar = useOcupadoNoNavegador(ocupadoNoNavegador, (rest as {ref?: React.Ref<React.ComponentRef<typeof View>>}).ref);
  // 0.71.0 (o D3, como a web e a referência): sem `appearance` nem `tone`, o botão é o principal (cheio, na marca). Quem
  // pede um dos eixos continua com o outro no de antes (cheio, neutro) — `appearance="ghost"` sozinho não vira amarelo.
  const par = variant ? EIXOS[variant] : undefined;
  const appearance: AureaButtonAppearance = aparenciaPedida ?? par?.[0] ?? "solid";
  // O botão de ligar (`pressed`) sem tom continua neutro, como na web: o estado não pinta o botão aqui, e o principal
  // ligado e desligado seriam iguais.
  const tone: AureaButtonTone = tomPedido ?? par?.[1] ?? (aparenciaPedida === undefined && pressed === undefined ? "brand" : "neutral");
  const secundario = variant === "secondary" && aparenciaPedida === undefined && tomPedido === undefined;
  const link = appearance === "link" && !semRecuo;
  const t = useAureaTokens();
  const strings = useAureaStrings();
  const comShare = useToqueComShare(share, onPress);
  // O `href` vem DEPOIS do `onPress` (e do compartilhar), pelo mesmo toque: o `LinkButton` usa este mesmo caminho.
  const aoTocar = href && !disabled
    ? (e: GestureResponderEvent) => { comShare?.(e); abrirEndereco(href); }
    : comShare;
  const s = folha(t);
  const marca = useSobreAMarca();
  const cor = pintarSobreAMarca(pintar(t, tone), marca, tone, appearance);
  const pele = peleDoBotao(t, appearance, tone, marca, cor, secundario);

  const medida = MEDIDA[size](t.size);
  const caixa = React.useMemo(() => ({
    height: medida.altura,
    // Lote 145: o recheio desconta a borda transparente (a borda não empurra o texto, como o campo da 0.91.0).
    paddingHorizontal: dentroDaBorda(t, medida.recheio),
    gap: medida.vao,
    // O fundo de cada aparência (`peleDoBotao`). A letra do tom de estado no de contorno, no claro, vai 20% para a cor do
    // texto (`corDaLetra`): a "C" da bancada.
    backgroundColor: pele.fundo,
    borderColor: "transparent",
    // E18 (29/10/2026): o de largura inteira NÃO leva `flex: 1`. Dentro do alvo (uma coluna com o mínimo de 44), ele zerava
    // a base e a caixa ficava com a altura do alvo — 44 em todo tamanho. Como na referência, a altura é a do tamanho, e quem
    // estica de lado é o `alignSelf: "stretch"` do alvo (`alvoLargura`).
    // A regra do botão-link da referência: `height: auto; padding: 0`, e a do botão dela já
    // tem `border-width: 0`. A borda transparente de 1 empurraria o texto 1 para dentro.
    ...(semRecuo ? {height: undefined, paddingHorizontal: 0, borderWidth: 0} : null),
    // O de aparência `link`, como o da web: a altura do texto (no mínimo 24), sem recuo e com o canto pequeno. O toque
    // continua nos 44 do alvo.
    ...(link ? {height: undefined, minHeight: t.size.space6, paddingHorizontal: 0, borderWidth: 0,
      gap: t.size.space1 + t.size.space05, ...canto(t.size.radiusSm)} : null),
  }), [medida.altura, medida.recheio, medida.vao, pele.fundo, semRecuo, link, t]);

  // O `quiet` apaga a letra, menos no cheio de sucesso, aviso e informação, que guardam a deles (como na web).
  const corDoTexto = quiet && !marca && !(appearance === "solid" && (tone === "success" || tone === "warning" || tone === "info"))
    ? t.color.mutedForeground : pele.letra;
  // Ocupado com `loadingText`: o texto troca pelo dele; com `false`, sai, e o botão vira círculo (só sem largura inteira).
  const vaiTrocar = loading && loadingText !== undefined;
  const conteudo: React.ReactNode = vaiTrocar ? (loadingText === false ? null : loadingText) : children;
  const circulo = vaiTrocar && loadingText === false && !fullWidth && !semRecuo;
  const formaDoCirculo = circulo ? {width: medida.altura, paddingHorizontal: 0} : null;
  // A LARGURA QUE FICA (`keepWidth`): o mínimo é a maior que o botão já teve. Esticado pelo pai não precisa, e numa
  // janela que muda de largura (girar o telefone) a conta recomeça.
  const janela = useWindowDimensions().width;
  const [maior, setMaior] = React.useState({janela, largura: 0});
  const guardaLargura = keepWidth && !fullWidth && !grow;
  const larguraMinima = guardaLargura && maior.janela === janela && maior.largura > 0 ? {minWidth: maior.largura} : null;
  const nomeDoCirculo = circulo && accessibilityLabel == null && typeof children === "string" ? children : accessibilityLabel;
  const alto = useAltoContraste();
  const {acabamento, marcaDoAcabamento} = acabamentoDoBotao(t, glow, ring, appearance, tone, disabled, corDoTexto, alto && !semRecuo);

  // O BOTÃO QUE SE TRANSFORMA (o lote 124, ADR-0096): o texto troca pelo `TextoQueTroca` (só as letras que mudam sobem)
  // e a largura acompanha com a mola suave (`useLarguraQueAcompanha`). O conteúdo é uma função da cor, porque o cheio do
  // "segurar" desenha o mesmo conteúdo em outra cor.
  // OS ÍCONES QUE TROCAM (o lote 149 — a ADR-0096 já dizia que o nativo tinha, e o código não tinha): o ícone de cada encaixe
  // que muda sai no lugar dele (a seta para a frente; o resto encolhendo) e o novo entra; o visto se desenha. O `Icon` de
  // dentro não faz a troca dele (`GlifoParado`), como na chave de tema: quem anima aqui é o botão. Ocupado, o ícone da frente
  // sai (a rodinha toma o lugar dele).
  const trocaDaFrente = useIconeQueTroca(loading ? undefined : leadingIcon);
  const trocaDeTras = useIconeQueTroca(circulo ? undefined : trailingIcon);
  const ladoDoIcone = LADO_DO_ICONE[ICONE[size]](t);
  const desenhoDoIcone = (nome: AureaIcon, cor: string) =>
    <GlifoParado.Provider value><Icon name={nome} size={ICONE[size]} color={cor} icons={icons} /></GlifoParado.Provider>;
  const encaixe = (troca: ReturnType<typeof useIconeQueTroca> | null, nome: AureaIcon, cor: string) => !troca
    ? desenhoDoIcone(nome, cor)
    : <Animated.View onLayout={troca.aoMedir} style={troca.estiloDeQuemEntra}>
        {troca.recorte
          ? <View style={{width: ladoDoIcone, height: ladoDoIcone}}>
              <Animated.View style={{position: "absolute", left: 0, top: 0, bottom: 0, overflow: "hidden",
                width: troca.recorte.interpolate({inputRange: [0, 1], outputRange: [0, ladoDoIcone]})}}>
                <View style={{width: ladoDoIcone}}>{desenhoDoIcone(nome, cor)}</View>
              </Animated.View>
            </View>
          : desenhoDoIcone(nome, cor)}
      </Animated.View>;
  const fantasmas = [trocaDaFrente, trocaDeTras].map((troca, i) => troca.fantasma && troca.estiloDoFantasma
    ? <Animated.View key={`f${i}-${troca.fantasma.n}`} pointerEvents="none" accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants" style={troca.estiloDoFantasma}>
        {desenhoDoIcone(troca.fantasma.nome as AureaIcon, corDoTexto)}
      </Animated.View>
    : null);
  // `quiet`: um degrau menor na escala do telefone (o `xs` fica, como na web).
  const escrita = !quiet || size === "xs" ? {size: FONTE[size]}
    : size === "sm" ? {type: "body-xs" as const} : {size: size === "md" ? "xs" as const : "base" as const};
  const textoDoBotao = (cor: string, letra: React.ReactNode) =>
    <Text {...escrita} weight={500} leading="normal" style={[{color: cor}, link && s.sublinhado]}>{letra}</Text>;
  const linha = (cor: string, vivo: boolean) => <>
    {/* Ocupado, a rodinha toma o lugar do que vem na frente (o ícone, ou o desenho do app) — troca, não acrescenta,
        como a web. Ela é decorativa: quem diz "ocupado" é o botão. */}
    {loading
      ? <AnelQueGira lado={LADO_DO_ICONE[ICONE[size]](t)} cor={cor}
          acessibilidade={{accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants"}} />
      : <>
        {leading ?? null}
        {leadingIcon ? encaixe(vivo ? trocaDaFrente : null, leadingIcon, cor) : null}
      </>}
    {typeof conteudo === "string"
      // E1 (25/09/2026): entrelinha NORMAL (1,5), como o rótulo do botão da referência. A Inter pede 1,21, a Sora 1,26 e
      // a IBM Plex Mono 1,3 (medido na `hhea`, 22/10/2026) — todas cabem nesta linha; no Android o RN corta o que passa
      // da linha, e a perna do g, do p e do ç sumia.
      ? (vivo ? <TextoQueTroca render={(x) => textoDoBotao(cor, x)}>{conteudo}</TextoQueTroca> : textoDoBotao(cor, conteudo))
      : conteudo}
    {trailingIcon && !circulo ? encaixe(vivo ? trocaDeTras : null, trailingIcon, cor) : null}
    {circulo ? null : trailing ?? null}
  </>;
  const chaveDaForma = `${quiet ? 1 : 0}|${typeof conteudo === "string" ? conteudo : ""}|${loading ? 1 : 0}|${circulo ? 1 : 0}|${String(leadingIcon ?? "")}|${String(trailingIcon ?? "")}`;
  const largura = useLarguraQueAcompanha(chaveDaForma, !fullWidth && !semRecuo, linha(corDoTexto, false));
  const [larguraDaCaixa, setLarguraDaCaixa] = React.useState(0);
  // SEGURAR PARA CONFIRMAR: o cheio é uma cópia do conteúdo, na cor cheia do tom (o vermelho, no perigo; o principal,
  // fora dele), com a largura do tempo que passou.
  const segurar = useSegurar({ativo: !!onHoldConfirm && !disabled, duracao: holdDuration, aoConfirmar: onHoldConfirm, confirmado: holdConfirmed});
  // A caixa é a `View` de sempre; só o botão de segurar, que balança, usa a caixa animada. O fundo muda de tom com a mola (o
  // lote 149) pela cor, quadro a quadro, sem trocar a caixa.
  const CaixaDoBotao = (segurar ? Animated.View : View) as typeof View;
  const fundoQueMuda = useCorQueMuda(String(caixa.backgroundColor));
  const corDoCheio = tone === "danger" ? {fundo: t.color.destructive, texto: t.color.destructiveForeground} : {fundo: t.color.primary, texto: t.color.primaryForeground};

  return (
    <Pressable
      disabled={disabled && !ocupadoNoNavegador}
      onPress={segurar ? undefined : aoTocar}
      onPressIn={segurar?.onPressIn}
      onPressOut={segurar?.onPressOut}
      delayLongPress={segurar ? holdDuration * 4 : undefined}
      accessibilityRole={href ? "link" : "button"}
      accessibilityLabel={nomeDoCirculo}
      {...estadoAcessivel({disabled: ocupadoNoNavegador ? undefined : !!disabled, pressed, ...(loading ? {busy: true} : null)})}
      style={({pressed: tocando}) => [
        s.alvo, fullWidth && s.alvoLargura,
        // Numa coluna, a base zero do `grow` não pode achatar o alvo abaixo da altura do botão.
        grow && [s.cresce, {minHeight: Math.max(t.size.targetMin, medida.altura)}],
        tocando && !disabled && s.pressionado, disabled && s.inerte,
      ]}
      {...rest}
      {...(ocupadoNoNavegador ? {onPress: undefined, onPressIn: undefined, onPressOut: undefined, onLongPress: undefined} : null)}
      ref={guardar}
      // Item 65: sem a dica, o leitor de tela dizia só "Delete, botão", e o toque não fazia nada. A frase do app fica na frente.
      {...(segurar ? {accessibilityHint: [rest.accessibilityHint?.replace(/\.$/, ""), strings.holdToConfirm].filter(Boolean).join(". ")} : null)}>
      {/* A caixa é a `View` de sempre; só o botão de segurar, que balança, usa a caixa animada. */}
      <CaixaDoBotao
        onLayout={(e: LayoutChangeEvent) => {
          const medido = e.nativeEvent.layout.width;
          largura.aoMedir(e); setLarguraDaCaixa(medido);
          if (guardaLargura) setMaior((m) => (m.janela === janela && m.largura >= medido ? m : {janela, largura: medido}));
        }}
        style={[s.caixa, caixa, fundoQueMuda !== caixa.backgroundColor ? {backgroundColor: fundoQueMuda} : null, formaDoCirculo, larguraMinima, acabamento, largura.estilo, segurar && {overflow: "hidden", transform: [{translateX: segurar.balanco}]}]}
        {...marcaDoAcabamento}>
        {linha(corDoTexto, true)}
        {fantasmas}
        {segurar
          // A janela do cheio tem a largura do botão e CORRE da esquerda (−largura) até o lugar (0); o conteúdo dentro
          // dela anda ao contrário, e por isso fica parado na tela. Só `transform`: anda no motor do aparelho.
          // `aria-hidden` (o AUR-026): no navegador as duas props do aparelho não escondem, e o nome do botão saía em dobro
          // ("Hold to delete Hold to delete") — a cópia do cheio entrava na conta. No aparelho, o mesmo que as duas.
          ? <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
              style={{position: "absolute", left: 0, top: 0, bottom: 0, width: larguraDaCaixa, overflow: "hidden", backgroundColor: corDoCheio.fundo,
                transform: [{translateX: segurar.progresso.interpolate({inputRange: [0, 1], outputRange: [-larguraDaCaixa, 0]})}]}}>
              <Animated.View style={[s.caixa, caixa, {width: larguraDaCaixa, backgroundColor: "transparent",
                transform: [{translateX: segurar.progresso.interpolate({inputRange: [0, 1], outputRange: [larguraDaCaixa, 0]})}]}]}>
                {linha(corDoCheio.texto, false)}
              </Animated.View>
            </Animated.View>
          : null}
        {largura.copia
          ? <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
              style={{position: "absolute", left: 0, top: 0, width: 10000, opacity: 0, flexDirection: "row"}}>
              <View onLayout={largura.aoMedirCopia} style={[s.caixa, caixa, formaDoCirculo, {alignSelf: "flex-start"}]}>{largura.copia}</View>
            </View>
          : null}
      </CaixaDoBotao>
    </Pressable>
  );
}

// ── LinkButton (E9, 0.12.1) ──────────────────────────────────────────────────────────────────
// O botão-texto que encosta na margem: "Escolher pela marca", "Não encontrei. Cadastrar à mão". É
// o `LinkButton` da referência (o componente e a folha de estilo dele): o `Button` sem
// fundo, com `height: auto; padding: 0`, e a variante travada — quem quer caixa usa o `Button`.
// ⚠ A área de toque não encolhe: o alvo continua com `targetMin` (44) de altura, e só o desenho
// perde o recuo. ⚠ Como todo `Button`, ele obedece o pai (E2): numa coluna que estica, o texto vai
// para o meio; encostado na margem é `Stack align="start"`.

export interface LinkButtonProps extends Omit<ButtonProps, "variant" | "appearance" | "fullWidth" | "glow" | "ring" | "loading" | "loadingText" | "keepWidth"> {}

/** Botão-texto sem recuo nem caixa, alinhado com o texto em volta. O `LinkButton` da referência. */
export function LinkButton(props: LinkButtonProps) {
  return <CorpoDoBotao {...props} appearance="ghost" semRecuo />;
}

// Sem `leading` e `trailing` (bloco 1, 24/10/2026): o botão só de ícone não tem onde pôr peça antes ou depois do glifo, e as
// duas props chegavam pelo `ButtonProps`, apareciam na ficha e não desenhavam nada. O desenho próprio do app vai no `name`
// (R-11: toda prop de ícone aceita o `AureaIcon`). O `ThemeToggle` herda daqui.
// `loading` (leva 9): o anel do `Spinner` no lugar do glifo, como na web.
// Sem o SEGURAR PARA CONFIRMAR (auditoria Codex, lote C — o Victor, 11/12/2026: "Tirar do tipo"): o `onHoldConfirm`, o
// `holdDuration` e o `holdConfirmed` chegavam pelo `ButtonProps` e o botão redondo não os usava — segurar não enchia, e o
// toque agia na hora. Como na web (`IconButtonProps` já os omite). O `ThemeToggle` herda daqui.
export interface IconButtonBase extends Omit<ButtonProps, "children" | "leadingIcon" | "trailingIcon" | "leading" | "trailing" | "loadingText" | "onHoldConfirm" | "holdDuration" | "holdConfirmed" | "keepWidth"> {
  /** **Obrigatório**: um botão que só tem glifo não tem texto para o leitor de tela anunciar. */
  label: string;
}
/** O ícone vem em `name` ou em `icon` — os dois nomes valem, e um deles é obrigatório. `icon` é o nome da WEB (a D2 da
 *  auditoria externa, decisão do Victor de 06/11/2026: "mesmo nome de prop nos dois alvos", CLAUDE.md §11); `name` fica
 *  para quem já usa, e nada quebra. */
export type IconButtonProps = IconButtonBase & ({name: AureaIcon; icon?: undefined} | {icon: AureaIcon; name?: undefined});

/**
 * Botão REDONDO, só glifo.
 *
 * O raio é o da cápsula (`radiusControl`, 999) num quadrado, e um quadrado com raio 999 é um
 * círculo — o mesmo que o `.btn-icon` do core faz. Decisão do Victor, 25/09/2026 (ADR-0052): era
 * `--radius-md`/`--radius-sm`, e a referência faz o botão só de ícone redondo.
 *
 * ⚠ **`label` é obrigatório no tipo**, e é a única prop deste pacote que obriga texto. Um ícone
 * sozinho não diz nada a quem não o vê, e deixar isso opcional é o mesmo que deixá-lo vazio.
 */
export function IconButton({icon, name, ...props}: IconButtonProps) {
  return <BotaoDeIcone {...props} name={(name ?? icon)!} />;
}

/**
 * Quanto a ÁREA DE TOQUE do `IconButton` passa do círculo desenhado, de cada lado — R-24
 * (08/10/2026). O alvo é o maior entre o desenho e o `targetMin` (44), centrado; o círculo de
 * `md` tinha 36, e sobravam 4 de cada lado. O `Badge` preso usa isto para se prender ao CÍRCULO,
 * e não ao canto da área de toque — medido: preso à área de toque, o selo ficava 4 para fora.
 * 0.32.0: com a escala de toque o `md` tem 48 e a folga é 0; sobra no `sm` (40: 2) e no `xs`.
 */
export function folgaDoToque(t: AureaTokens, size: AureaButtonSize = "md"): number {
  const lado = MEDIDA[size](t.size).altura;
  return Math.max(0, (Math.max(lado, t.size.targetMin) - lado) / 2);
}

/** O corpo do `IconButton`. A cor própria do ícone (`corDoIcone`) é só do `ThemeToggle`: o
 *  `IconButton` público não tem cor solta, e dentro do cartão da marca ela não vale (a tinta vence). */
function BotaoDeIcone({
  name, label, variant, appearance: aparenciaPedida, tone: tomPedido, size = "md",
  fullWidth = false, loading = false, href, quiet = false, grow = false,
  icons, pressed, disabled: desativadoPedido, corDoIcone, pesoDoIcone, giroDoIcone, empurraoDoIcone = 0, share, glow, ring, onPress, ...comSobras
}: IconButtonBase & {name: AureaIcon; corDoIcone?: string; pesoDoIcone?: IconWeight; giroDoIcone?: boolean; empurraoDoIcone?: number}) {
  // Quem chama de JavaScript, sem o tipo, ainda pode mandar `leading`/`trailing`: elas não descem ao `Pressable`.
  const {leading: _antes, trailing: _depois, ...rest} = comSobras as typeof comSobras & {leading?: unknown; trailing?: unknown};
  const t = useAureaTokens();
  const par = variant ? EIXOS[variant] : undefined;
  const appearance: AureaButtonAppearance = aparenciaPedida ?? par?.[0] ?? "ghost";
  const tone: AureaButtonTone = tomPedido ?? par?.[1] ?? "neutral";
  const disabled = !!desativadoPedido || loading;
  const ocupadoNoNavegador = Platform.OS === "web" && loading && !desativadoPedido;
  const guardar = useOcupadoNoNavegador(ocupadoNoNavegador, (rest as {ref?: React.Ref<React.ComponentRef<typeof View>>}).ref);
  const comShare = useToqueComShare(share, onPress);
  const aoTocar = href && !disabled
    ? (e: GestureResponderEvent) => { comShare?.(e); abrirEndereco(href); }
    : comShare;
  const s = folha(t);
  const marca = useSobreAMarca();
  const cor = pintarSobreAMarca(pintar(t, tone), marca, tone, appearance);
  const pele = peleDoBotao(t, appearance, tone, marca, cor, variant === "secondary" && aparenciaPedida === undefined && tomPedido === undefined);
  // O círculo tem a altura do botão do mesmo tamanho (o só-ícone da referência: `aspect-ratio: 1`).
  const lado = MEDIDA[size](t.size).altura;
  // Esticado (`fullWidth` ou `grow`, como na web), o círculo vira a cápsula da largura que sobrar.
  const estica = fullWidth || grow;
  const corDaLetraDoIcone = corDoIcone && !marca ? corDoIcone
    : quiet && !marca && !(appearance === "solid" && (tone === "success" || tone === "warning" || tone === "info")) ? t.color.mutedForeground
    : pele.letra;
  const alto = useAltoContraste();
  const {acabamento, marcaDoAcabamento} = acabamentoDoBotao(t, glow, ring, appearance, tone, disabled, corDaLetraDoIcone, alto);
  // O SOL E A LUA TROCAM GIRANDO (o lote 124, só o `ThemeToggle`): o glifo novo entra de um quarto de volta, pequeno, com
  // a mola firme. O primeiro desenho não gira, e quem pediu menos movimento vê a troca de uma vez.
  const reduzir = useReduceMotion();
  const rtl = useDirecaoRtl();
  const giro = React.useRef(new Animated.Value(1)).current;
  const nomeDeAntes = React.useRef(name);
  React.useEffect(() => {
    const antes = nomeDeAntes.current; nomeDeAntes.current = name;
    if (!giroDoIcone || antes === name || reduzir !== false) return;
    giro.setValue(0);
    const a = Animated.spring(giro, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [name, giroDoIcone, reduzir, giro, t.spring.springFirm]);

  const caixa = React.useMemo(() => ({
    height: lado, width: estica ? "100%" as const : lado, paddingHorizontal: 0,
    ...canto(t.size.radiusControl),
    backgroundColor: pele.fundo,
    borderColor: "transparent",
  }), [t, lado, estica, pele.fundo]);

  return (
    <Pressable
      disabled={disabled && !ocupadoNoNavegador}
      onPress={aoTocar}
      accessibilityRole={href ? "link" : "button"}
      accessibilityLabel={label}
      {...estadoAcessivel({disabled: ocupadoNoNavegador ? undefined : disabled, pressed, ...(loading ? {busy: true} : null)})}
      style={({pressed: tocando}) => [
        // Sem `fullWidth` nem `grow`, a largura é FIXA, como o só-ícone da referência: não estica numa coluna sem
        // alinhamento. O alvo é o maior entre o desenho e o `targetMin`.
        s.alvo, estica ? null : {width: Math.max(lado, t.size.targetMin), alignItems: "center"},
        fullWidth && s.alvoLargura, grow && [s.cresce, {minHeight: Math.max(t.size.targetMin, lado)}],
        tocando && !disabled && s.pressionado, disabled && s.inerte,
      ]}
      {...rest}
      {...(ocupadoNoNavegador ? {onPress: undefined, onPressIn: undefined, onPressOut: undefined, onLongPress: undefined} : null)}
      ref={guardar}>
      <View style={[s.caixa, caixa, acabamento]} {...marcaDoAcabamento}>
        {loading ? <AnelQueGira lado={LADO_DO_ICONE[ICONE[size]](t)} cor={corDaLetraDoIcone}
          acessibilidade={{accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants"}} />
        : <Animated.View style={giroDoIcone ? {opacity: giro, transform: [
          // o ícone EMPURRA PARA O LADO ESCOLHIDO (o lote 149): chega andando `space1` no sentido do tema escolhido
          {translateX: giro.interpolate({inputRange: [0, 1], outputRange: [-empurraoDoIcone * (rtl ? -1 : 1) * t.size.space1, 0]})},
          {rotate: giro.interpolate({inputRange: [0, 1], outputRange: ["-90deg", "0deg"]})},
          {scale: giro.interpolate({inputRange: [0, 1], outputRange: [0.5, 1]})}]} : null}>
          {/* A chave de tema gira o glifo dela: o `Icon` não faz a troca dele por cima (o lote 137). */}
          <GlifoParado.Provider value={!!giroDoIcone}>
            <Icon name={name} size={ICONE[size]} icons={icons} weight={pesoDoIcone}
                  color={corDaLetraDoIcone} />
          </GlifoParado.Provider>
        </Animated.View>}
      </View>
    </Pressable>
  );
}

// ThemeToggle (25/09/2026, pedido do Victor): o botão de claro e escuro, com cor no ícone — o
// irmão do da web. Peça EXCLUSIVA da Aurea (a referência não tem troca de tema), pensada como
// ela faria: um só-ícone, sem cor solta. Mostra o tema para onde se VAI: no claro a LUA, na tinta
// do texto; no escuro o SOL, no amarelo da marca. ⚠ Os glifos `moon` e `sun` (na forma cheia, `moon-fill` e `sun-fill`) saem do registro do
// app, como os do `Alert`: sem eles o ícone não desenha, e o `Icon` avisa no desenvolvimento.
/** Fechado: sem `appearance` e sem `tone`, porque a cor é a do glifo. */
export interface ThemeToggleProps extends Omit<IconButtonBase, "label" | "onPress" | "variant" | "appearance" | "tone" | "share" | "glow" | "ring" | "href" | "loading" | "quiet" | "grow" | "fullWidth"> {
  /** `"light-dark"` (o padrão): o botão que alterna. `"light-dark-system"`, como na web: a chave de três posições — claro,
   *  escuro e sistema (seguir o do aparelho, e mudar junto). Ela tem um tamanho só, e pede também o glifo `monitor`. */
  mode?: "light-dark" | "light-dark-system";
}
export function ThemeToggle({mode = "light-dark", ...props}: ThemeToggleProps) {
  return mode === "light-dark-system"
    ? <ChaveDeTema disabled={!!props.disabled} icons={props.icons} testID={props.testID} />
    : <BotaoDeTema {...props} />;
}

/**
 * A CHAVE DE TRÊS POSIÇÕES (a da web, 15/10/2026): a cápsula neutra com as três opções redondas, no tamanho do toque (44, o
 * que a web faz na tela de toque). A escolhida fica branca com o glifo cheio na tinta; o sol dela é o amarelo da marca. O
 * fundo desliza até a escolhida, e o glifo chega empurrado no sentido da escolha.
 */
function ChaveDeTema({disabled, icons, testID}: {disabled: boolean; icons?: AureaIconRegistry; testID?: string}) {
  const {preference, setTheme} = useAureaTheme();
  const t = useAureaTokens();
  const f = useAureaStrings();
  const fila = useFilaQueDesliza(preference);
  const opcoes = [["light", "sun", f.themeLight], ["dark", "moon", f.themeDark], ["system", "monitor", f.themeSystem]] as const;
  const escolhida = {...canto(t.size.radiusFull), backgroundColor: t.color.white, boxShadow: [...t.shadowLayers.shadowSm]};
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={f.themeChoice} testID={testID}
      style={{flexDirection: "row", alignSelf: "flex-start", padding: t.size.space1, ...canto(t.size.radiusControl), backgroundColor: t.color.muted}}>
      <IndicadorQueDesliza alvo={fila.alvo} aoFicarPronto={fila.aoFicarPronto} style={escolhida} />
      {opcoes.map(([v, icone, nome], n) => {
        const marcada = preference === v;
        return (
          <Pressable key={v} disabled={disabled} onLayout={fila.medir(v)} testID={testID ? `${testID}-${v}` : undefined}
            onPress={() => { if (!marcada) setTheme(v); }}
            accessibilityRole="radio" accessibilityLabel={nome} {...estadoAcessivel({checked: marcada, disabled})}
            style={[{width: t.size.targetMin, height: t.size.targetMin, alignItems: "center", justifyContent: "center"},
              marcada && !fila.pronto && escolhida, disabled && REACAO_AO_TOQUE.inerte]}>
            <GlifoEmpurrado lugar={marcada ? n : null} escolhido={opcoes.findIndex(([x]) => x === preference)}>
              <Icon name={icone} size="sm" icons={icons} weight={marcada ? "fill" : undefined}
                color={!marcada ? t.color.mutedForeground : v === "light" ? t.color.brandYellow : t.color.black} />
            </GlifoEmpurrado>
          </Pressable>
        );
      })}
    </View>
  );
}

/** O glifo que acabou de ser escolhido chega andando `space1` no sentido da escolha; os outros ficam parados. */
function GlifoEmpurrado({lugar, escolhido, children}: {lugar: number | null; escolhido: number; children: React.ReactNode}) {
  const t = useAureaTokens();
  const rtl = useDirecaoRtl();
  const reduzir = useReduceMotion();
  const anda = React.useRef(new Animated.Value(0)).current;
  const antes = React.useRef(escolhido);
  React.useEffect(() => {
    const de = antes.current;
    antes.current = escolhido;
    if (lugar == null || de === escolhido || reduzir !== false) return;
    anda.setValue(-Math.sign(escolhido - de) * (rtl ? -1 : 1) * t.size.space1);
    const a = Animated.spring(anda, {toValue: 0, ...t.spring.springFirm, useNativeDriver: driverNativo()});
    a.start();
    return () => { a.stop(); anda.setValue(0); };
  }, [escolhido]);
  return <Animated.View style={{transform: [{translateX: anda}]}}>{children}</Animated.View>;
}

function BotaoDeTema(props: Omit<ThemeToggleProps, "mode">) {
  const {theme, toggleTheme} = useAureaTheme();
  const t = useAureaTokens();
  const s = useAureaStrings();
  const escuro = theme === "dark";
  return (
    <BotaoDeIcone {...props} name={escuro ? "sun" : "moon"}
      label={escuro ? s.themeToLight : s.themeToDark}
      corDoIcone={escuro ? t.color.brandYellow : t.color.foreground} pesoDoIcone="fill" giroDoIcone empurraoDoIcone={escuro ? 1 : -1}
      onPress={toggleTheme} />
  );
}

// ── CloseButton (HER-12, 0.32.0) ─────────────────────────────────────────────────────────────
// O botão de fechar da referência, irmão do da web. No nativo dela ele é o próprio botão `sm` só
// de ícone com fundo neutro: um círculo de 40 (o `touchControlHSm`, a escala de toque da
// ADR-0066), o X esmaecido e a área de toque estendida em 12 de cada lado (`space3`, o `hitSlop`
// dela). O X é o do traço Bold (decisão do Victor, *"1 bold"*): a chave `x-bold` do registro do app
// (`@aurea-uds/native/icons/x-bold`); sem ela, sai o `x`. ⚠ O X dela tem 18; aqui é o `iconMd`
// (20), porque a escala de ícone não tem 18 — decisão do Victor na bancada (*"mantém 20"*).
// Fechado como o dela: sem cor nem tamanho; `children` troca o X.
export interface CloseButtonProps {
  /** O nome que o leitor de tela anuncia. Padrão: a frase `close` ("Close"/"Fechar"). */
  label?: string;
  onPress?: PressableProps["onPress"];
  disabled?: boolean;
  /** Registro local de ícones, quando não há um em contexto. */
  icons?: AureaIconRegistry;
  /** Troca o X. */
  children?: React.ReactNode;
  testID?: string;
}

/** O botão de fechar: círculo neutro com o X, que já se chama "Close"/"Fechar". */
export function CloseButton({label, onPress, disabled, icons, children, testID}: CloseButtonProps) {
  const t = useAureaTokens();
  const s = useAureaStrings();
  const lado = t.size.touchControlHSm;
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label ?? s.close}
      {...estadoAcessivel({disabled: !!disabled})}
      hitSlop={t.size.space3}
      testID={testID}
      style={({pressed: tocando}) => [
        {width: lado, height: lado, alignItems: "center", justifyContent: "center",
         ...canto(t.size.radiusFull), backgroundColor: t.color.secondary},
        // Encolhe a 93%, como o da referência (o botão comum da Aurea vai a 97%).
        tocando && {opacity: REACAO_AO_TOQUE.pressionado.opacity, transform: [{scale: 0.93}]},
        disabled && REACAO_AO_TOQUE.inerte,
      ]}>
      {children ?? <Icon name="x" weight="bold" size="md" icons={icons} color={t.color.mutedForeground} />}
    </Pressable>
  );
}
