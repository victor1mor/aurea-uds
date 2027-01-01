// Aurea nativo — os primitivos de layout: `Stack`, `Cluster`, `Grid`, `Card`.
//
// Medidos no core da web antes de escrever (passo 1 do BUILDING.md), e o que eles são lá:
//
//   .stack   { display:flex; flex-direction:column; gap:var(--space-4) }
//   .cluster { display:flex; align-items:center; flex-wrap:wrap; gap:var(--space-3) }
//   .grid    { display:grid; grid-template-columns:repeat(auto-fill,
//              minmax(min(var(--grid-min,15rem),100%),1fr)); gap:var(--space-4) }
//
// **A decisão de API que atravessa inteira, e é a mais importante:** não há prop `gap`. A ficha
// do `Stack` na web escreve o porquê — *"um primitivo de layout que aceita qualquer espaçamento é
// como um sistema deixa de ter espaçamento"*. Reabrir isso no nativo criaria dois sistemas.
import * as React from "react";
import {Animated, Pressable, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle} from "react-native";
import {driverNativo, useReduceMotion} from "./movimento.js";
// `ref` chega por PROPS, sem `forwardRef` — e' o padrao do React 19, e e' o que o
// `@aurea-uds/react` ja' faz (o `Stack` da web e' `HTMLAttributes & RefAttributes`, sem
// envelope). O `ViewProps`/`TextProps` do RN 0.87 ja' declaram `ref`, entao ele viaja no
// `...rest` sem nada a mais.
import {canto, comOpacidade, criarFolha, peleDoCartao, peleDoCartaoEscolhido, REACAO_AO_TOQUE, estadoAcessivel} from "./estilos.js";
import {FundoEmVolta, NaSuperficie} from "./superficie.js";
import {Text} from "./text.js";
import {useAltoContraste, useAureaTheme, useAureaTokens, SobreAMarca, TemaDentro} from "./theme.js";
import type {AureaTokens} from "./tokens.js";

const folha = criarFolha((t: AureaTokens) => ({
  // A LINHA DO SISTEMA, e os números são os mesmos do `.separator` da web (`aurea.css`): cor de
  // `border` e espessura de UM pixel. ⚠ Um pixel não sai de `--space-*` de propósito — a linha
  // do sistema é de um pixel, e um pixel não é espaçamento. A mesma frase está no CSS.
  separador: {backgroundColor: t.color.border},
  separadorH: {height: t.size.borderWidth, width: "100%"},
  separadorV: {width: t.size.borderWidth, alignSelf: "stretch", minHeight: t.size.space5},
  // A linha COM texto no meio: duas linhas que esticam e o rótulo entre elas, sem encolher.
  separadorRotulado: {flexDirection: "row", alignItems: "center", gap: t.size.space3, width: "100%"},
  separadorPedaco: {flex: 1, height: t.size.borderWidth, backgroundColor: t.color.border},
  // `gap` no RN existe desde a 0.71 e é o mesmo conceito do flex gap do CSS — medido no contrato
  // do `react-native` 0.86/0.87 que o pacote declara como peer (>=0.76).
  stack: {flexDirection: "column", gap: t.size.space4},
  cluster: {flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: t.size.space3},
  clusterSemQuebra: {flexWrap: "nowrap"},
  grid: {flexDirection: "row", flexWrap: "wrap", gap: t.size.space4},
  // O raio 22 e a sombra vêm de token, e os dois são identidade declarada INTOCÁVEL no CLAUDE.md.
  // `boxShadow` é do RN 0.76+, e a Etapa 2 mediu que ele é 1:1 com o CSS — inclusive `spread`,
  // que o par `shadowRadius`/`elevation` perdia. Provado em aparelho no smoke do Lote 0.
  // A pele mora em `estilos.ts` desde 06/10/2026: o cartão de escolha (CHK-01) usa a mesma.
  cardBase: peleDoCartao(t),
  // A SOMBRA FINA (o lote 138a, 03/12/2026 — o Victor, na bancada: "Sim, sombra em todos"): o cartão ganha a `shadowSm`,
  // a mesma do campo e a da referência, como a web. Ficam sem ela o `inset` (o painel DENTRO do cartão), o `outline` (o
  // cartão da cor de onde está) e o amarelo da marca; o `raised` continua com a grande.
  card_base: {boxShadow: [...t.shadowLayers.shadowSm]},
  card_raised: {boxShadow: [...t.shadowLayers.shadowLg]},
  card_interactive: {borderColor: "transparent", boxShadow: [...t.shadowLayers.shadowSm]},
  // `inset` recessa em vez de flutuar — é o painel DENTRO de um card, e a ficha da web diz isso.
  // Item 63: a cor da web (`.card-inset`, `--secondary`); no escuro, o `surfaceInset` sumia.
  card_inset: {backgroundColor: t.color.secondary, borderColor: "transparent"},
  // 0.32.0: `outline` é o cartão da cor de onde ele está, só com a linha em volta — o mesmo nome da
  // web. Sem fundo; a borda, o raio e o recheio continuam os do `cardBase`.
  // Sem linha (ADR-0072): a ÚNICA linha que fica — clara, o texto a 10% (a "B" da caixa da vitrine, o Victor, 16/10).
  card_outline: {backgroundColor: "transparent", borderColor: comOpacidade(t.color.foreground, 0.1)},
  card_selected: {...peleDoCartaoEscolhido(t), boxShadow: [...t.shadowLayers.shadowSm]},
  card_danger: {borderColor: "transparent", backgroundColor: t.color.dangerBg, boxShadow: [...t.shadowLayers.shadowSm]},
  // O amarelo é o DE PREENCHER — `primary`, o mesmo do botão sólido. A borda some: uma superfície
  // cheia não precisa de contorno, e um contorno sobre o amarelo mede 2,43 no claro (invisível).
  card_brand: {backgroundColor: t.color.primary, borderColor: "transparent"},
  // MT-01 (ADR-0063): o `contrast` é pintado DENTRO do tema escuro (`TemaDentro`), então o fundo do
  // `cardBase` já é o cartão do escuro. No claro, sem linha em volta (13,3:1 contra a tela); no
  // escuro, o amarelo, com a borda de sempre.
  card_contrast: {borderColor: "transparent", boxShadow: [...t.shadowLayers.shadowSm]},
  contrasteNoEscuro: {borderColor: "transparent"},
  // MT-02 (ADR-0063): o traço no topo. Uma borda mais grossa só em cima, com o canto 22, desenha
  // errado no Android (react-native#51926, fechada sem conserto em 24/03/2026: a borda sai do
  // contorno e deixa vão). Então o traço mora numa camada que se recorta no canto do cartão, por cima
  // da borda de 1. A camada cobre a CAIXA DA BORDA (deslocada de `borderWidth` para fora), e o recheio
  // de cima cresce o que o traço come, para o conteúdo ficar onde fica na web.
  // PV-12 (o Victor, 14/11/2026, *"A, nativo igual à web"*): o traço é o ARCO da web — a sombra por dentro
  // (`box-shadow: inset 0 4px`) desce pela curva do canto e afina até sumir nos lados. Antes, aqui, era
  // uma faixa reta cortada pela curva. O arco sai de um ARO de borda UNIFORME (o Android desenha certo
  // a borda de largura igual; o defeito é só a de larguras diferentes): a borda de dentro do aro é o
  // contorno do próprio cartão deslocado `accentWidth` para baixo (canto de dentro = canto de fora −
  // largura = `radiusCard`), e a camada recorta o resto. Não depende do fundo do cartão — vale no
  // `outline`, que é transparente.
  comTraco: {paddingTop: t.size.cardPad + t.size.accentWidth - t.size.borderWidth},
  tracoCamada: {
    position: "absolute", top: -t.size.borderWidth, left: -t.size.borderWidth,
    right: -t.size.borderWidth, bottom: -t.size.borderWidth,
    ...canto(t.size.radiusCard), overflow: "hidden",
  },
  traco: {
    position: "absolute", top: t.size.accentWidth - t.size.radiusCard, left: -t.size.radiusCard,
    right: -t.size.radiusCard, bottom: -t.size.radiusCard * 2,
    borderWidth: t.size.radiusCard, ...canto(t.size.radiusCard * 2),
  },
  // A ação fica embaixo, separada pelo mesmo respiro que o resto da casa usa entre blocos.
  acaoDaMarca: {marginTop: t.size.space3},
}));

/** Eixo cruzado do `Stack` — os MESMOS valores do `Stack` da web (B-01). */
export type AureaStackAlign = "start" | "center" | "end" | "stretch";

export interface StackProps extends ViewProps {
  children?: React.ReactNode;
  /**
   * Eixo cruzado (o horizontal). Padrão `stretch`: os filhos ocupam a largura, como sempre e como
   * na web. E2, 25/09/2026: desde que o `Button` passou a obedecer o pai (como na referência e
   * na web), é aqui que se diz "botão do tamanho do texto" (`start`) ou "no meio" (`center`).
   */
  align?: AureaStackAlign;
  /**
   * O espaço entre os filhos, com os mesmos nomes da web: `tight` (`--space-2`), `normal` (o de sempre de cada peça),
   * `loose` (`--space-6`) ou um passo da escala, de `"05"` a `"24"` (o `"4"` é o `--space-4`).
   */
  gap?: Gap;
  /**
   * Eixo principal (o vertical): onde a coluna põe o que sobra de altura — `start` (o padrão de sempre), `center`, `end` ou
   * `between` (espalhado entre os itens). O mesmo nome e os mesmos valores da web e do `Cluster` — o AUD-1, grupo 2
   * (27/11/2026). Só se vê quando a coluna é mais alta que o conteúdo.
   */
  justify?: AureaStackJustify;
}

/** Os valores do `gap`: os três nomes e os passos da escala, como o `gap` da `Stack` da web. */
type Gap = "tight" | "normal" | "loose" | "05" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "10" | "12" | "16" | "20" | "24";

/** O `gap` escolhido, ou nada — sem ele (ou com `normal`) fica o vão de sempre de cada peça. */
function vaoDoGap(gap: Gap | undefined, medidas: AureaTokens["size"]): {gap: number} | false {
  if (gap == null || gap === "normal") return false;
  const medida = gap === "tight" ? medidas.space2 : gap === "loose" ? medidas.space6 : medidas[`space${gap}`];
  return medida != null && {gap: medida};
}

/** O eixo principal da `Stack` — os mesmos nomes do `justify` do `Cluster` e da `Stack` da web. */
export type AureaStackJustify = "start" | "center" | "end" | "between";

const ALINHAR_COLUNA = {start: "flex-start", center: "center", end: "flex-end", stretch: "stretch"} as const;
const JUSTIFICAR_COLUNA = {start: "flex-start", center: "center", end: "flex-end", between: "space-between"} as const;

/** Coluna com `--space-4` entre os filhos; `gap` muda o vão pelos nomes da escala. */
export function Stack({align, justify, gap, style, ...rest}: StackProps) {
  const t = useAureaTokens();
  const s = folha(t);
  return <View style={[s.stack, vaoDoGap(gap, t.size), align != null && {alignItems: ALINHAR_COLUNA[align]},
    justify != null && {justifyContent: JUSTIFICAR_COLUNA[justify]}, style]} {...rest} />;
}

export type AureaClusterAlign = "start" | "center" | "end" | "baseline";
export type AureaClusterJustify = "start" | "center" | "end" | "between";

export interface ClusterProps extends Omit<StackProps, "align" | "justify"> {
  /** Eixo cruzado (o vertical). Padrão `center`, o `align-items:center` do `.cluster`. */
  align?: AureaClusterAlign;
  /** Eixo principal (o horizontal). Padrão `start`. `between` espalha o que sobrar entre os itens. */
  justify?: AureaClusterJustify;
  /** Padrão `true`: a fila quebra linha, como o `.cluster`. `false` mantém tudo numa linha só. */
  wrap?: boolean;
}

const ALINHAR = {start: "flex-start", center: "center", end: "flex-end", baseline: "baseline"} as const;
const JUSTIFICAR = {start: "flex-start", center: "center", end: "flex-end", between: "space-between"} as const;

/**
 * Linha que QUEBRA, alinhada no eixo cruzado, com `--space-3`. É a fila de chips e botões.
 *
 * ✅ **`align`, `justify` e `wrap` — R-09, 24/09/2026.** O app centralizava três filas passando
 * `style`, e a regra "só Aurea" dele barra isso. Os nomes são os que o documento dos consumidores
 * propõe para a web na B-01, de propósito: quando a web ganhar os mesmos, os dois alvos dizem a
 * mesma coisa com a mesma palavra. O espaço entre os itens muda pelo `gap`, como na `Stack`.
 * Sem nenhuma das quatro, nada muda.
 */
export function Cluster({align, justify, wrap, gap, style, ...rest}: ClusterProps) {
  const t = useAureaTokens();
  const s = folha(t);
  return (
    <View
      style={[
        s.cluster,
        vaoDoGap(gap, t.size),
        align != null && {alignItems: ALINHAR[align]},
        justify != null && {justifyContent: JUSTIFICAR[justify]},
        wrap === false && s.clusterSemQuebra,
        style,
      ]}
      {...rest} />
  );
}

/**
 * A largura mínima da coluna, por nome — AN-08 (03/10/2026), os mesmos quatro da web (`.grid-min-*`
 * no `aurea.css`): `xs` 8rem, `sm` 12rem, `md` 15rem (o padrão) e `lg` 20rem. Em rem, porque é rem
 * na web; o `remInDp` do token faz a conta.
 */
export type AureaGridMin = "xs" | "sm" | "md" | "lg";
const REM_DA_COLUNA: Readonly<Record<AureaGridMin, number>> = {xs: 8, sm: 12, md: 15, lg: 20};

export interface GridProps extends ViewProps {
  /**
   * Largura mínima de cada coluna, em dp, ou por nome (`xs`, `sm`, `md`, `lg` — AN-08). O
   * equivalente do `--grid-min` da web, cujo padrão é `15rem` — e `1rem = 16dp`, medido, então
   * **240**.
   */
  minColumnWidth?: number | AureaGridMin;
  /** Quantas colunas, sempre iguais, como na web. Com `columns`, o `minColumnWidth` não vale. */
  columns?: number;
  /** O vão entre as colunas e entre as linhas, com os nomes do `gap` da `Stack`. */
  gap?: Gap;
  children?: React.ReactNode;
}

/**
 * Colunas que se acomodam sem breakpoint.
 *
 * ⚠ **NÃO É O MESMO MECANISMO DA WEB, e a diferença é da plataforma.** Lá o `.grid` usa
 * `repeat(auto-fill, minmax(min(--grid-min,100%), 1fr))` — CSS Grid resolve a contagem de colunas
 * sozinho e ESTICA a última linha. **No React Native não existe CSS Grid**: o layout é flexbox e
 * nada mais (medido no contrato do `react-native`; não há `display:grid`).
 *
 * ~~O que se faz aqui é o mais próximo honesto: `flexWrap` com uma largura mínima por filho. A
 * diferença visível é uma só (…) os itens da última linha não esticam para preencher a sobra.~~
 * **E11 (0.12.1):** a diferença era maior do que a declarada — nenhuma linha repartia a sobra.
 * Com `minColumnWidth={150}` numa linha de 372 ficavam duas colunas de 150 e 56 vazios (medido no
 * Yoga). Agora a grade mede a própria largura (`onLayout`) e faz a conta do `auto-fill` da web:
 * cabem `⌊(largura + vão) / (mínimo + vão)⌋` colunas, e a sobra se reparte entre elas. Na última
 * linha a célula continua do tamanho de UMA coluna, como na web. Antes da medida (o primeiro
 * quadro), vale a largura mínima de sempre.
 *
 * O `min(…, 100%)` da web tem par aqui: `maxWidth: "100%"` no filho, para a coluna não estourar o
 * contêiner quando o texto cresce — a mesma lição que a Fase 11 registrou no CSS.
 */
export function Grid({minColumnWidth: pedido = 240, columns, gap, style, children, onLayout, ...rest}: GridProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const minColumnWidth = typeof pedido === "number" ? pedido : REM_DA_COLUNA[pedido] * t.remInDp;
  const [largura, setLargura] = React.useState<number | null>(null);
  const vaoPedido = vaoDoGap(gap, t.size);
  const plano = (StyleSheet.flatten([s.grid, vaoPedido, style]) ?? {}) as Record<string, unknown>;
  const vao = numero(plano.columnGap) ?? numero(plano.gap) ?? t.size.space4;
  // A largura por dentro: o `onLayout` dá a de fora, e o recuo e a borda do `style` saem dela.
  const recuo = (numero(plano.paddingLeft) ?? numero(plano.paddingHorizontal) ?? numero(plano.padding) ?? 0)
    + (numero(plano.paddingRight) ?? numero(plano.paddingHorizontal) ?? numero(plano.padding) ?? 0)
    + (numero(plano.borderLeftWidth) ?? numero(plano.borderWidth) ?? 0)
    + (numero(plano.borderRightWidth) ?? numero(plano.borderWidth) ?? 0);
  const celula = React.useMemo(() => {
    const fixas = columns != null && columns > 0 ? Math.max(1, Math.floor(columns)) : null;
    if (largura == null || largura <= 0) {
      // Antes da medida, as colunas fixas já saem lado a lado, em porcentagem (a folga é para o vão).
      if (fixas) return {flexGrow: 1, flexShrink: 1, flexBasis: `${Math.floor(90 / fixas)}%` as const, maxWidth: `${100 / fixas}%` as const, minWidth: 0};
      return {flexGrow: 0, flexShrink: 1, flexBasis: minColumnWidth, minWidth: minColumnWidth, maxWidth: "100%" as const};
    }
    // `repeat(auto-fill, minmax(min(mínimo, 100%), 1fr))` da web, em conta.
    const colunas = fixas ?? Math.max(1, Math.floor((largura + vao) / (minColumnWidth + vao)));
    const coluna = (largura - vao * (colunas - 1)) / colunas;
    // ⚠ A base vai ARREDONDADA PARA BAIXO e o teto é o número exato: o motor arredonda cada
    // largura ao pixel do aparelho, e duas colunas exatas podiam somar um fio a mais que a linha
    // e cair uma para a linha de baixo. Com a base menor elas sempre cabem, e o `flexGrow` as
    // leva até o teto — a linha cheia fecha certo, e a célula sozinha da última linha para no
    // tamanho de uma coluna.
    return {flexGrow: 1, flexShrink: 1, flexBasis: Math.floor(coluna), maxWidth: coluna, minWidth: 0};
  }, [largura, minColumnWidth, columns, vao]);
  return (
    <View style={[s.grid, vaoPedido, style]} {...rest}
      onLayout={(e) => { setLargura(e.nativeEvent.layout.width - recuo); onLayout?.(e); }}>
      {React.Children.map(children, (filho) => {
        if (!React.isValidElement(filho)) return filho;
        // 🔴 O `flexGrow: 1` É O ITEM C14, e ele existe porque a célula NÃO basta.
        //
        // A célula já tem a altura certa: a grade é `flexWrap: "wrap"`, e o padrão do Yoga é
        // `alignItems: Stretch` — medido no fonte do motor, `Style.h:907` —, então cada célula
        // estica até a mais alta da LINHA. O que não acontecia é o filho preencher a célula: numa
        // coluna, um filho sem `flexGrow` mede o próprio conteúdo, e dois `KPI` lado a lado, um
        // com duas linhas de texto e outro com uma, saíam de alturas diferentes.
        //
        // ⚠ **Na web isto é de graça e por isso não tinha sido notado:** o `.grid`
        // (`aurea.css:54`) é `display: grid`, e ali o cartão é o PRÓPRIO item da grade —
        // `align-items` vale `stretch` por padrão e ele preenche a linha. Aqui existe uma célula
        // no meio, e é ela que corta a herança de altura.
        //
        // ⚠ **O estilo vai ANTES do que o filho já tinha**, para um `style` do consumidor
        // continuar vencendo. E um filho que não aceite `style` simplesmente não estica — fica
        // como estava, nunca pior.
        const proprio = (filho.props as {style?: StyleProp<ViewStyle>}).style;
        const estica = React.cloneElement(
          filho as React.ReactElement<{style?: StyleProp<ViewStyle>}>,
          {style: [{flexGrow: 1}, proprio] as StyleProp<ViewStyle>});
        return <View style={celula}>{estica}</View>;
      })}
    </View>
  );
}

/** O número de um estilo, ou nada — porcentagem e `"auto"` não entram na conta da grade. */
const numero = (v: unknown): number | undefined => (typeof v === "number" ? v : undefined);

/** Qual superfície o cartão é. Mesmos seis nomes da ficha da web. */
export interface SeparatorProps extends ViewProps {
  orientation?: "horizontal" | "vertical";
  /**
   * Um texto NO MEIO da linha — "ou entre com", numa tela de entrar.
   *
   * ⚠ **Isto NÃO existe na web, e a divergência fica declarada em vez de escondida.** Lá o
   * `.separator` é só a linha, e um rótulo no meio nunca foi pedido. Aqui foi: o app mediu essa
   * lacuna na tela de entrar, e a demanda manda no nativo desde o Lote 7. **Com `label`, a
   * orientação é sempre horizontal** — texto no meio de uma linha vertical não é a mesma peça.
   */
  label?: React.ReactNode;
  /** O respiro em volta, como na web: em cima e embaixo (na vertical, dos lados). `tight` 8, `normal` 16, `loose` 24. */
  spacing?: "none" | "tight" | "normal" | "loose";
}

/** O respiro do `spacing`, nos passos da web (`space2`, `space4`, `space6`). */
const respiroDoSeparador = (t: AureaTokens, spacing: SeparatorProps["spacing"], vertical: boolean) => {
  if (!spacing || spacing === "none") return null;
  const v = spacing === "tight" ? t.size.space2 : spacing === "loose" ? t.size.space6 : t.size.space4;
  return vertical ? {marginHorizontal: v} : {marginVertical: v};
};

/**
 * A linha de divisão do sistema. Mesma cor e mesma espessura do `.separator` da web.
 *
 * ⚠ **Ela NÃO recebe papel de acessibilidade, e isso é escolha medida, não esquecimento.** O
 * `<hr>` da web traz o papel `separator` de graça; no React Native esse papel **não existe na
 * lista** — inventar o mais parecido diria uma coisa errada ao leitor de tela, que é exatamente
 * a armadilha que o Lote 5 e a `Table` do Lote 6 já pagaram. Uma linha decorativa calada é o
 * comportamento certo.
 */
export function Separator({orientation = "horizontal", label, spacing = "none", style, ...rest}: SeparatorProps) {
  const t = useAureaTokens();
  const s = folha(t);

  if (label != null) {
    return (
      <View style={[s.separadorRotulado, respiroDoSeparador(t, spacing, false), style]} {...rest}>
        <View style={s.separadorPedaco} />
        {typeof label === "string"
          ? <Text size="sm" tone="muted">{label}</Text>
          : label}
        <View style={s.separadorPedaco} />
      </View>
    );
  }

  return (
    <View
      style={[s.separador, orientation === "vertical" ? s.separadorV : s.separadorH, respiroDoSeparador(t, spacing, orientation === "vertical"), style]}
      {...rest}
    />
  );
}

export type AureaCardVariant =
  "base" | "raised" | "interactive" | "inset" | "outline" | "selected" | "danger" | "brand" | "contrast";

/** O tom do traço no topo (`accent`, MT-02, ADR-0063) — os MESMOS cinco da web. */
export type AureaCardAccent = "brand" | "success" | "info" | "warning" | "danger";

interface CardBase extends ViewProps {
  children?: React.ReactNode;
  /**
   * O traço de cor no topo (MT-02, ADR-0063, 10/10/2026): `--accent-width` (4), na cor CHEIA do
   * tom, igual nos dois temas. É enfeite — o nome da caixa diz o assunto —, e por isso a ADR-0063
   * abriu a exceção na ADR-0061 (borda com a cor de fundo). Funciona com `onPress`, com
   * `accessible` e dentro da `Grid`.
   */
  accent?: AureaCardAccent;
}

/**
 * 🔴 **O `brand` EXIGE `action`, e isso é de propósito — a regra é do TIPO, não de documento.**
 *
 * O cartão na cor da marca entrou em 17/09/2026 e é a **primeira superfície grande preenchida
 * com o amarelo** neste sistema. Até aqui ele só pintava coisa pequena: o ponto do contador, a
 * pílula do passo atual, o link de pular para o conteúdo. Um cartão amarelo é precedente, e
 * precedente sem trava vira decoração — outras telas pedem o mesmo e o amarelo deixa de
 * significar "aja aqui".
 *
 * A regra combinada foi *"o cartão amarelo é só para pedir uma ação da pessoa"*. **Escrita num
 * documento, ela apagaria** — este repositório tem registro disso em cada arquivo, e a §"Afirmação
 * velha" do `CLAUDE.md` existe por causa desse desgaste. Então ela mora no tipo: sem `action`, o
 * `brand` não compila. É a mesma escolha que faz o `label` do `IconButton` ser obrigatório.
 */
interface CardDaMarca extends CardBase {
  variant: "brand";
  /** O que a pessoa faz aqui — um `Button`, um `IconButton`, um campo. Sem isto não compila. */
  action: React.ReactNode;
}

interface CardComum extends CardBase {
  variant?: Exclude<AureaCardVariant, "brand">;
  action?: never;
  onPress?: undefined;
}

/**
 * 🔴 **O cartão que É um alvo — R-04, 24/09/2026.** Até aqui a documentação mandava a tela
 * embrulhar o cartão num `Pressable`, e o consumidor que segue a regra "só Aurea" ficava sem
 * caminho. Agora o toque é do `Card`, e **as duas obrigações que a nota antiga deixava com a tela
 * passam a ser do TIPO:** com `onPress` o nome para o leitor de tela é obrigatório, e o papel de
 * botão vem de dentro. Mesma escolha do `action` do `brand` e do `label` do `IconButton`.
 *
 * ⚠ **E o `brand` NÃO aceita `onPress`, de propósito.** Ele exige `action`, e `action` é um botão
 * DENTRO do cartão — botão dentro de botão, o defeito que o `check 43` barra. No iPhone o de
 * dentro some para o VoiceOver.
 */
interface CardTocavel extends CardBase {
  variant?: Exclude<AureaCardVariant, "brand">;
  action?: never;
  /** O que acontece ao tocar no cartão. Com isto o cartão inteiro vira UM botão. */
  onPress: () => void;
  /** O nome do cartão para o leitor de tela. Obrigatório com `onPress`: é o que ele anuncia. */
  accessibilityLabel: string;
  disabled?: boolean;
  /**
   * O cartão que SOBE ao tocar (o lote 138a, o par do `lift` da web, que sobe ao passar o mouse): com o dedo em cima,
   * ele sobe 4 com a mola firme e ganha a sombra média, no lugar de encolher. Com menos movimento, só a sombra.
   */
  lift?: boolean;
}

export type CardProps = CardDaMarca | CardComum | CardTocavel;

/**
 * Superfície flutuante, raio 22 (`--radius-card`) — identidade declarada INTOCÁVEL.
 *
 * ✅ **O cartão responde ao toque com `onPress`** (R-04, 24/09/2026):
 *
 * ```tsx
 * <Card onPress={abrir} accessibilityLabel="Relatório de março">…</Card>
 * ```
 *
 * Com `onPress` a variante padrão passa a ser `interactive` — a pele de um cartão que é alvo — e
 * o toque dá a MESMA reação do `Button` (`REACAO_AO_TOQUE`). Sem `onPress`, nada muda: `interactive`
 * continua sendo só a pele.
 *
 * 🔴 **Um cartão com `onPress` NÃO PODE ter coisa tocável dentro** — nem `Button`, nem `Switch`,
 * nem link. O cartão vira UM elemento para o leitor de tela, e no iPhone quem é elemento **não
 * expõe os filhos**: o botão de dentro existiria na tela e não existiria para o VoiceOver. É o
 * defeito que o `check 43` guarda no nosso código, e aqui ele não alcança, porque o conteúdo é
 * do app. ⚠ **O exemplo da biblioteca de referência faz exatamente isso** (uma superfície tocável em
 * volta de um `Card` com `Button` dentro) — é o ponto em que a referência não serve.
 * Cartão com duas ações não tem `onPress`: cada ação é um botão dentro de um cartão comum.
 */
export function Card(props: CardProps) {
  // ADR-0078 (0.40.1): o cartão é superfície branca, e o campo de dentro volta ao cinza. O de contorno
  // (transparente) e o `inset` (cinza) não são: HERDAM o que está em volta, como na web (eles não entram na
  // lista de superfícies do `aurea.css`) — numa tela, o campo de dentro fica branco; dentro de outro cartão,
  // cinza.
  // MT-01 (ADR-0063, 10/10/2026): o `contrast` é o tema escuro DENTRO do cartão, então TODO filho
  // se ajusta — texto, selo, botão, campo —, e não só a lista declarada do `brand`. A marca não
  // atravessa: dentro de um cartão amarelo, o `contrast` não é amarelo, e a tinta dele não vale.
  if (props.variant === "contrast") {
    return (
      <NaSuperficie.Provider value>
        <FundoEmVolta.Provider value="cartao">
          <TemaDentro tema="dark">
            <SobreAMarca.Provider value={null}><CorpoDoCartao {...props}/></SobreAMarca.Provider>
          </TemaDentro>
        </FundoEmVolta.Provider>
      </NaSuperficie.Provider>
    );
  }
  if (props.variant === "outline") return <CorpoDoCartao {...props}/>;
  if (props.variant === "inset") return <FundoEmVolta.Provider value="inset"><CorpoDoCartao {...props}/></FundoEmVolta.Provider>;
  const fundo = props.variant === "danger" ? "erro" : props.variant === "selected" || props.variant === "brand" ? "outro" : "cartao";
  return (
    <NaSuperficie.Provider value>
      <FundoEmVolta.Provider value={fundo}><CorpoDoCartao {...props}/></FundoEmVolta.Provider>
    </NaSuperficie.Provider>
  );
}

// O pressionável ANIMADO do cartão que levanta, criado no primeiro desenho (como o do `PressableFeedback`): importar o
// pacote não pode depender de uma função de animação existir.
const criarPressionavel = () => Animated.createAnimatedComponent(Pressable);
let pressionavelAnimado: ReturnType<typeof criarPressionavel> | null = null;

/** A cor CHEIA de cada tom do traço — a mesma nos dois temas (ADR-0063, exceção à ADR-0061). */
const COR_DO_TRACO = {
  brand: "primary", success: "success", info: "info", warning: "warning", danger: "destructive",
} as const satisfies Record<AureaCardAccent, string>;

// O cartão de contorno é a ÚNICA peça com linha (ADR-0072). No navegador (`react-native-web`), a marca `data-aurea-card`
// diz isso à varredura "nenhuma peça desenha linha" do site, como a classe `.card-outline` diz na web; no aparelho a prop
// `dataSet` não existe e é ignorada (bloco 1, 23/10/2026). A marca sai de `marcaDoCartao`, abaixo.
// As duas linhas do cartão que a 0.70.0 trouxe, aprovadas pelo Victor (14/11/2026), com a marca do navegador que a
// varredura do site reconhece: o traço do `accent` (um aro na curva do canto) e o contorno do alto contraste.
const MARCA_DO_TRACO = {dataSet: {aureaAccent: "true"}} as unknown as ViewProps;
function marcaDoCartao(outline: boolean, alto: boolean): ViewProps | null {
  if (!outline && !alto) return null;
  return {dataSet: {...(outline ? {aureaCard: "outline"} : null), ...(alto ? {aureaContrast: "high"} : null)}} as unknown as ViewProps;
}

function CorpoDoCartao({variant, accent, style, ...rest}: CardProps) {
  const t = useAureaTokens();
  const {theme: temaDoApp} = useAureaTheme();
  const s = folha(t);
  const {action, children, onPress, disabled, lift, ...resto} = rest as {
    action?: React.ReactNode; children?: React.ReactNode; onPress?: () => void; disabled?: boolean; lift?: boolean;
  };
  // O LEVANTAR (o lote 138a): a subida anda pelo motor do aparelho (`transform`); a sombra entra junto, sem animar.
  const levanta = !!lift && onPress != null && !disabled;
  const reduzir = useReduceMotion();
  const [levantado, setLevantado] = React.useState(false);
  const sobe = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (!levanta) return;
    if (reduzir !== false) { sobe.setValue(0); return; }
    const a = Animated.spring(sobe, {toValue: levantado ? 1 : 0, ...t.spring.springFirm, useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [levantado, levanta, reduzir]);
  // O contorno do `contrast` olha o tema do APP: dentro do cartão os tokens já são os do escuro.
  const contorno = variant === "contrast" && temaDoApp === "dark" ? s.contrasteNoEscuro : null;
  // O ALTO CONTRASTE do app (0-D, ADR-0090, a forma "C"): o contorno de 3:1 no cartão, como a web (`[data-contrast="high"] .card`).
  const altoContraste = useAltoContraste() ? {borderColor: t.color.inputStrong} : null;
  const traco = accent == null ? null : (
    <View pointerEvents="none" collapsable={false} style={s.tracoCamada}>
      <View style={[s.traco, {borderColor: t.color[COR_DO_TRACO[accent]]}]} {...MARCA_DO_TRACO}/>
    </View>
  );

  if (onPress != null && levanta) {
    const pele = variant ?? "interactive";
    const Raiz = (pressionavelAnimado ??= criarPressionavel());
    return (
      <Raiz
        onPress={onPress}
        onPressIn={() => setLevantado(true)}
        onPressOut={() => setLevantado(false)}
        accessibilityRole="button"
        {...estadoAcessivel({disabled: false})}
        style={[
          s.cardBase, s[`card_${pele}`], contorno, altoContraste, traco != null && s.comTraco,
          levantado && {boxShadow: [...t.shadowLayers.shadowMd]},
          {transform: [{translateY: sobe.interpolate({inputRange: [0, 1], outputRange: [0, -t.size.space1]})}]},
          style,
        ]}
        {...marcaDoCartao(pele === "outline", altoContraste != null)}
        {...resto}>
        {traco}
        {children}
      </Raiz>
    );
  }
  if (onPress != null) {
    const pele = variant ?? "interactive";
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        {...estadoAcessivel({disabled: !!disabled})}
        style={({pressed: tocando}) => [
          s.cardBase, s[`card_${pele}`], contorno, altoContraste, traco != null && s.comTraco,
          tocando && REACAO_AO_TOQUE.pressionado, disabled && REACAO_AO_TOQUE.inerte,
          style,
        ]}
        {...marcaDoCartao(pele === "outline", altoContraste != null)}
        {...resto}>
        {traco}
        {children}
      </Pressable>
    );
  }

  const corpo = (
    <>
      {traco}
      {children}
      {action != null && <View style={s.acaoDaMarca}>{action}</View>}
    </>
  );

  const pele = (
    <View style={[s.cardBase, s[`card_${variant ?? "base"}`], contorno, altoContraste, traco != null && s.comTraco, style]}
      {...marcaDoCartao(variant === "outline", altoContraste != null)} {...resto}>
      {corpo}
    </View>
  );

  // 🔴 SOBRE O AMARELO A COR DO TEXTO NÃO É ESCOLHA, É OBRIGAÇÃO — e os números decidiram isto.
  // Medido nos dois temas, texto contra o `primary`:
  //     texto comum ........ 10,34 no claro  ·  **1,83 no escuro**  🔴 ilegível
  //     texto esmaecido .....  4,24 no claro  ·  **1,35 no escuro**  🔴 ilegível
  //     primary-foreground ..  4,54 nos DOIS                          ✅ único que serve
  // Sem forçar, o cartão da marca sairia quebrado no tema escuro **sem ninguém ver no claro**.
  // ⚠ **E no RN não há cascata de cor**: `color` num `View` não desce para o `Text` de dentro.
  // A saída é CONTEXTO — a mesma decisão que o `Field` do Lote 4 tomou para empurrar nome e dica.
  //
  // ⚠ **Consequência declarada: sobre o amarelo existe UMA cor de texto, não duas.** O tom
  // `muted` mede 1,35 no escuro, então ele não pode sobreviver aqui. A hierarquia dentro deste
  // cartão sai de PESO e TAMANHO, não de cor — e isso é restrição do contraste, não gosto.
  //
  // 🔴 **E ISTO NASCEU PELA METADE — o consumidor achou em UM DIA, 17/09/2026.** O parágrafo
  // acima fala só de TEXTO, e foi só o texto que passou a ler o contexto. Medido depois, dentro
  // deste mesmo cartão: contorno de campo **2,43/2,24**, fundo de campo **1,61** no claro, glifo
  // de botão sem fundo **1,83** no escuro — e as QUATRO aparências do `action` que este tipo
  // EXIGE, todas invisíveis (1,61 · 1,00 · 1,38 · 1,83).
  // **A mesma frase valia para linha e glifo desde o primeiro dia, e eu parei no texto.**
  // ✅ Hoje o contexto carrega o par (tinta, fundo), e quem lê está listado no `useSobreAMarca`.
  return variant === "brand"
    ? <SobreAMarca.Provider value={{tinta: t.color.primaryForeground, fundo: t.color.primary}}>{pele}</SobreAMarca.Provider>
    : pele;
}
