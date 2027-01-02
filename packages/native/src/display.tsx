// Aurea nativo — o que MOSTRA dado: `Badge`, `Status`, `Avatar` e `KPI`.
//
// Lote 2 do `NATIVE.md` §5.5. O consumidor medido (§5.1) pede, nesta categoria, três coisas
// concretas: **métricas** no painel (`KPI`, e o `Progress` do módulo de feedback ao lado dele),
// um **contador de não lidos** na navegação inferior (`Badge` ancorado) e **avisos** com estado
// (`Status`). O `Avatar` entra pelo cadastro.
//
// Medido antes de escrito, com a linha:
//
//   .badge        aurea.css:976   pílula, minH space-6, padding 3/9, borda 1, textXs, weightMedium
//   .badge-xs/sm/lg  :983-985     as três medidas alternativas
//   .badge-dot    aurea.css:988   space-2 quadrado, redondo, cor corrente
//   .badge-*(tom) :1040-1043      cor X-400, fundo X-bg, borda misturada
//   .badge-solid/outline :1053-4  as duas ênfases além do `soft`
//   .status       aurea.css:1060  linha, gap space-2, mutedForeground, textSm
//   .status-dot   aurea.css:1055  8 quadrado, redondo, halo de 3 na cor corrente a 14%
//   .avatar       aurea.css:1196  ~~quadrado da altura de controle~~, redondo, borda borderStrong
//                                 (0.32.0: o lado e a letra são os do avatar nativo da referência)
//   .kpi          aurea.css:1207  coluna com gap 5 — **dentro de um Card**
//
// ⚠ **O `.kpi` do CSS mente sozinho, e o fonte corrige:** `markup.tsx:105` mostra que o `KPI` é
// `<Card className="kpi">`. Quem lesse só o CSS faria uma coluna sem superfície — e a peça
// perderia o cartão, que é metade do que ela é.
import * as React from "react";
import {Animated, Easing, Image, Pressable, View, type ImageSourcePropType, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle} from "react-native";
import {IconButton, folgaDoToque, type AureaButtonSize} from "./actions.js";
import {canto, cantosDaBarra, acentoDoTom, comOpacidade, criarFolha, estadoAcessivel, fioDoAcabamento, fundoDoTom, misturaNoOklab, misturaOpaca, preenchimento, preenchimentoDoTom, dentroDaBorda, type TomDeCor} from "./estilos.js";
import {useFundoEmVolta} from "./superficie.js";
import {Card} from "./layout.js";
import {gravidadeDoEstado, type AureaUniversalState} from "./strings.js";
import {Icon} from "./icon.js";
import {Text} from "./text.js";
import {animarMola, estiloQueAssenta, NumeroQueRola, TextoQueTroca} from "./vida.js";
import {driverNativo, useReduceMotion} from "./movimento.js";
import {SobreAMarca, useAureaStrings, useAureaTokens} from "./theme.js";
import {useTendenciaQueEntra} from "./vida-dados.js";
import {useContagemQueComeca} from "./vida-graficos.js";
import type {AureaTokens} from "./tokens.js";

const folha = criarFolha((t: AureaTokens) => ({
  // ── Badge ──────────────────────────────────────────────────────────────────────────────────
  // 🔴 AS MEDIDAS SÃO AS DO CHIP DA REFERÊNCIA — ordem do Victor de
  // 25/09/2026: "se [a referência] já tem, vamos usar as [dela]". Recheio, letra, linha e vão:
  //     sm  8 × 2  · letra 12 · linha 16        md  12 × 4 · letra 14 · linha 20
  //     lg  16 × 6 · letra 16 · linha 24        vão 4 entre ponto, texto e adornos
  // Até a 0.10.1 eram `3px 9px` e `gap:6` crus, e o texto saía com entrelinha 1,0: no Android a
  // perna do g e do p era cortada (a mesma causa do E1 no `Button`). A linha da referência é ≥ 1,33 ×
  // a letra, e a letra precisa de 1,3 (a IBM Plex e a Atkinson Hyperlegible da ADR-0053, medidas
  // na tabela `hhea`). Desde a ADR-0077 (0.40.1), menos: a Inter 1,21, a Sora 1,26, a IBM Plex Mono 1,3. O raio continua a cápsula da Aurea (identidade) e a
  // borda continua nossa.
  // ⚠ O `xs` NÃO existe na referência (é o contador sobre ícone): fica a medida nossa, 16 de altura,
  // agora com letra 12 e linha 16 para caber a letra inteira.
  selo: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: t.size.space1,
    paddingVertical: dentroDaBorda(t, t.size.space1), paddingHorizontal: dentroDaBorda(t, t.size.space3),
    borderWidth: t.size.borderWidth, ...canto(t.size.radiusControl),
    backgroundColor: t.color.secondary, borderColor: "transparent",
  },
  selo_xs: {minHeight: t.size.space4, paddingVertical: 0, paddingHorizontal: t.size.space1, borderWidth: 0},
  selo_sm: {paddingVertical: dentroDaBorda(t, t.size.space05), paddingHorizontal: dentroDaBorda(t, t.size.space2)},
  selo_md: {},
  // 6 de recheio vertical: na referência é 1,5 vez a unidade de espaço dela, e essa unidade é o `space1`.
  selo_lg: {paddingVertical: dentroDaBorda(t, t.size.space1 * 1.5), paddingHorizontal: dentroDaBorda(t, t.size.space4)},
  ponto: {width: t.size.space2, height: t.size.space2, ...canto(t.size.radiusFull)},
  // A miniatura do `image` (o `.badge-image` da web: 16, redonda, cortada para caber).
  miniatura: {width: t.size.space4, height: t.size.space4, ...canto(t.size.radiusFull), resizeMode: "cover"},
  // `fit="content"` (R-01): o mesmo `alignSelf` que a âncora abaixo já usa para não esticar.
  justo: {alignSelf: "flex-start"},
  // A âncora é `position:relative` na web; aqui o filho absoluto já se posiciona por ela.
  ancora: {position: "relative", alignSelf: "flex-start"},
  // R-24 (08/10/2026): o selo PRESO segue a referência principal. O nativo dela não tem selo, então
  // vale a web dela (o `badge.css` da 3.2.6, lido no pacote): no mínimo um quadrado do tamanho do
  // selo (`MINIMO_PRESO`, abaixo), que vira círculo com um dígito; sem recheio vertical e meia
  // unidade dos lados; e um fio de 1 da cor do FUNDO em volta, que separa o número do que está
  // atrás. Antes sobrava o recheio vertical do tamanho — o "1" do `sm` media 14,9 × 22, esticado —
  // e o anel era uma sombra de 2.
  sobreposto: {position: "absolute", zIndex: 1, paddingVertical: 0, paddingHorizontal: t.size.space05,
               borderWidth: t.size.borderWidth, borderColor: "transparent"},

  // ── Status ─────────────────────────────────────────────────────────────────────────────────
  estado: {flexDirection: "row", alignItems: "center", gap: t.size.space2},
  // O halo é `box-shadow 0 0 0 3px` da cor corrente a 14% (aurea.css:1055). Sem `color-mix` no
  // RN, o mesmo efeito sai com opacidade no próprio anel.
  pontoDeEstado: {width: t.size.space2, height: t.size.space2, ...canto(t.size.radiusFull)},

  // ── Avatar ─────────────────────────────────────────────────────────────────────────────────
  // 0.32.0 (ADR-0066): as medidas do avatar NATIVO da referência, lidas no pacote dela — 40 · 48 · 64,
  // com as iniciais em 12 · 14 · 16 e peso médio. O lado sai no componente (`LADO_DO_AVATAR`).
  avatar: {
    alignItems: "center", justifyContent: "center", overflow: "hidden",
    ...canto(t.size.radiusFull), backgroundColor: misturaOpaca(t.color.foreground, t.color.background, 0.2),
    borderWidth: t.size.borderWidth, borderColor: "transparent",
  },
  imagem: {width: "100%", height: "100%"},

  // ── KPI ────────────────────────────────────────────────────────────────────────────────────
  kpi: {gap: t.size.space1},
  // A seta fica na PRIMEIRA linha (quando a tendência quebra, `center` a deixava entre as duas):
  // a caixa dela tem a altura de uma linha do texto `sm` (que no telefone é o `textBase`, ADR-0050).
  tendencia: {flexDirection: "row", alignItems: "flex-start", gap: t.size.space1},
  seta: {height: t.size.textBase * t.size.leadingNormal, justifyContent: "center"},
  // o `KPI` amarelo (o par de `.kpi.kpi-brand`): o fundo do botão principal, a sombra média e o recheio 20 / 20 / 16
  kpiMarca: {backgroundColor: t.color.primary, borderColor: "transparent", boxShadow: [...t.shadowLayers.shadowMd],
    paddingTop: t.size.space5, paddingHorizontal: t.size.space5, paddingBottom: t.size.space4},
  // as barras (o par de `.kpi-bars-wrap`): a leitura no alto (24 de folga), as barras e os nomes
  barrasCaixa: {marginTop: t.size.space3, paddingTop: t.size.space6, gap: t.size.space1},
  leitura: {position: "absolute", top: 0, left: 0},
  barras: {flexDirection: "row", alignItems: "flex-end", gap: t.size.space2},
  barra: {flex: 1, height: "100%", justifyContent: "flex-end", alignItems: "center", ...canto(t.size.radiusXs)},
  // os cantos de cima redondos e os de baixo no `radiusXs` (o par de `.kpi-bar-fill`)
  barraCheia: {width: "100%", maxWidth: t.size.space8, ...cantosDaBarra(t.size.radiusFull, t.size.radiusXs)},
  barrasNomes: {flexDirection: "row", gap: t.size.space2},
  barraNome: {flex: 1, alignItems: "center"},
}));

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Badge
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * GAR-07 (ADR-0060, 09/10/2026): as oito cores de CATEGORIA — marcam grupo, não estado ("Planos",
 * "Equipes"). As mesmas da web, com os mesmos nomes; o amarelo fica de fora porque é da marca.
 */
export type AureaBadgeCategory = "red" | "orange" | "green" | "teal" | "cyan" | "blue" | "violet" | "pink";
// `brand` é o amarelo, com o nome do `Button`; `primary` continua valendo, como apelido.
// Os estados de trabalho (leva 9, os mesmos da web): `running` é o azul de informação, `paused` o de aviso, `review` o
// violeta e `offline` o cinza apagado.
export type AureaBadgeState = "running" | "paused" | "offline" | "review";
export type AureaBadgeTone = TomDeCor | "brand" | AureaBadgeCategory;
/** `flat` é o `soft` sem contorno, como na web — e, sem linha em peça nenhuma, os dois são iguais. */
export type AureaBadgeEmphasis = "soft" | "outline" | "solid" | "flat";
export type AureaBadgeSize = "xs" | "sm" | "md" | "lg";
export type AureaBadgeAnchor = "top-end" | "top-start" | "bottom-end" | "bottom-start";
/** `auto` segue o recipiente (numa coluna, estica); `content` fica do tamanho do texto. */
export type AureaBadgeFit = "auto" | "content";

/** `count > max ? `${max}+` : String(count)` — a mesma linha do `markup.tsx:140`. */
export const formatBadgeCount = (count: number, max = 99): string =>
  count > max ? `${max}+` : String(count);

/** @deprecated Nome antigo do `formatBadgeCount` (item 82, 30/12/2026). Continua valendo. */
export const formatarContagem = formatBadgeCount;

export interface BadgeProps extends ViewProps {
  /**
   * O tom. Chama-se `tone` e não `variant`, como no `Button` do Lote 1 — o vocabulário de cor
   * com significado é `tone` em todo o alvo nativo (ADR-0044 é quem separa os dois na web).
   */
  /** Também os estados de trabalho: `running`, `paused`, `review` e `offline`. */
  tone?: AureaBadgeTone | AureaBadgeState;
  emphasis?: AureaBadgeEmphasis;
  size?: AureaBadgeSize;
  /** Um ponto antes do texto. Sozinho (sem conteúdo), o selo VIRA o ponto. */
  dot?: boolean;
  /**
   * Conteúdo antes do texto — na prática, um glifo (`<Icon name="check" size="sm" />`).
   *
   * ⚠ **É NÓ e não nome de ícone, e a razão é a mesma da web** (`markup.tsx:126`): o `Icon` vive
   * noutro módulo, e receber o nome obrigaria este arquivo a importá-lo — trazendo o registro de
   * ícones ao grafo de todo app que só quer um selo. É a cláusula 4 da ADR-0038, e é o mesmo
   * desenho que o `Button` ganhou na `0.8.3`.
   *
   * ⚠ **O slot NÃO tinge o que recebe.** Quem passa o glifo escolhe a cor dele.
   */
  leading?: React.ReactNode;
  /** O mesmo, depois do texto. */
  trailing?: React.ReactNode;
  count?: number;
  /** Acima disto o selo mostra `99+`. */
  max?: number;
  /** Por padrão `count === 0` some — caixa zerada não merece um "0" no canto. */
  showZero?: boolean;
  /**
   * `content` põe o selo do tamanho do texto mesmo numa coluna — R-01, 24/09/2026.
   *
   * ⚠ **Não é o padrão, e a razão foi MEDIDA:** numa coluna o selo estica, e na web também —
   * `.stack` não declara `align-items`, então o `.badge` vira item de flex e estica (300 px numa
   * coluna de 300, contra 55 px solto num bloco). Os dois alvos já concordavam; o que faltava era
   * como pedir o contrário.
   *
   * ⚠ **Serve para COLUNA.** Aqui ele vira `alignSelf: "flex-start"`, e numa fila o eixo cruzado
   * é o vertical: o selo subiria para o topo em vez de ficar no meio. Numa fila o selo já tem o
   * tamanho do texto, então não passe `fit` ali.
   */
  fit?: AureaBadgeFit;
  /** Ancora o selo no canto de `children`, em vez de desenhá-lo em linha. */
  anchor?: AureaBadgeAnchor;
  /**
   * A forma do alvo de `anchor`, como na web. `circle` (retrato redondo) põe o selo com o centro em cima da borda do
   * círculo; sem ele (`square`, o padrão), o selo encosta no canto, como sempre.
   */
  anchorShape?: "square" | "circle";
  /** O que o selo mostra quando `anchor` está em uso (aí `children` é o que ele decora). */
  badgeContent?: React.ReactNode;
  invisible?: boolean;
  /**
   * O fio (ADR-0086, 28/10/2026), o mesmo da web: em volta do selo que não é cheio, o tom a 30%, por dentro — a sombra
   * por dentro do `aroDoEstilo`, que não muda a medida. No `solid`, não desenha nada.
   */
  ring?: boolean;
  /** A miniatura redonda antes do texto (o retrato de quem faz, o logo de um produto). Endereço ou `require()`. */
  image?: ImageSourcePropType | string;
  /** O que a miniatura mostra, para o leitor de tela. Vazio = decorativa (o texto do selo já diz). */
  imageAlt?: string;
  children?: React.ReactNode;
}

/**
 * A pílula pequena — rótulo, contagem ou ponto.
 *
 * ⚠ **Ancorado, o número é DECORATIVO para o leitor de tela.** Ele some da árvore, e quem carrega
 * a informação é o rótulo de quem foi decorado. Sem isso o leitor anuncia *"sino, 8"* e a pessoa
 * não sabe o que é o 8 — regra lida em três fontes de acessibilidade em 17/08/2026 e registrada
 * no fonte da web. **Quem usa contagem ancorada escreve o rótulo do alvo**, sempre:
 *
 *     <Badge count={8} anchor="top-end">
 *       <IconButton name="bell" label="Avisos, 8 não lidos" onPress={abrir} />
 *     </Badge>
 *
 * `image`/`imageAlt` (leva 9): a miniatura redonda de 16 antes do texto, como na web.
 */
/** A letra e a linha do selo, do chip da referência (ver a folha). O token direto, e não o
 *  `size` do `Text`, que no telefone sobe um degrau (ADR-0050) — a referência não sobe no chip. */
// Exportada para o selo do `SegmentedControl` que rola (o lote 148): o rolo desenha cada algarismo com a letra do selo.
export const LETRA_DO_SELO = (t: AureaTokens, size: string) =>
  size === "lg" ? {fontSize: t.size.textBase, lineHeight: t.size.space6}
  : size === "md" ? {fontSize: t.size.textSm, lineHeight: t.size.space5}
  : {fontSize: t.size.textXs, lineHeight: t.size.space4};

export function Badge({
  tone: tomPedido = "neutral", emphasis = "soft", size = "md", dot, count, max = 99, showZero,
  leading, trailing, fit = "auto", anchor, anchorShape = "square", badgeContent, invisible, ring, image, imageAlt = "", children, style, ...rest
}: BadgeProps) {
  // Os estados de trabalho pintam como os tons que já existem; o `offline` é o cinza apagado, mais abaixo.
  const tone = tomPedido === "brand" ? "primary" : tomPedido === "running" ? "info" : tomPedido === "paused" ? "warning"
    : tomPedido === "review" ? "violet" : tomPedido;
  const offline = tone === "offline";
  const suave = emphasis === "soft" || emphasis === "flat";
  const t = useAureaTokens();
  const s = folha(t);

  const categoria = ehCategoria(tone) ? coresDaCategoria(t)[tone] : null;
  const acento = categoria ? categoria[0] : offline ? t.color.subtleForeground : acentoDoTom(t, tone as TomDeCor);
  const fundo = categoria ? categoria[1] : offline ? preenchimento(t, 1) : fundoDoTom(t, tone as TomDeCor);

  // O selo da cor do fundo sumia (item 28, o par da web): o neutro no cartão `inset`, o de erro no cartão de erro.
  const fundoEmVolta = useFundoEmVolta();
  const erroNoErro = fundoEmVolta === "erro" && tone === "danger" && suave;
  const semFundo = (fundoEmVolta === "inset" && tone === "neutral" && suave) || erroNoErro;
  // O selo cheio de ESTADO é o botão cheio do mesmo tom (a cor funda e a letra dele); categoria,
  // marca e neutro enchem com o acento, como antes.
  // Cheio, o `offline` é a tinta apagada com a letra na cor do fundo (a web).
  const cheio = categoria ? undefined : offline ? [t.color.mutedForeground, t.color.background] as const : preenchimentoDoTom(t, tone as TomDeCor);
  const pele: ViewStyle = emphasis === "solid"
    ? {backgroundColor: cheio ? cheio[0] : acento, borderColor: "transparent"}
    : emphasis === "outline"
      ? {backgroundColor: comOpacidade(acento, 0.16), borderColor: "transparent"}
      : tone === "neutral"
        ? {}
        : {backgroundColor: fundo, borderColor: "transparent"};
  const peleNoFundo = semFundo ? {backgroundColor: preenchimento(t, 2), borderColor: "transparent"} : pele;
  // Sem linha (16/10/2026): a letra do selo de CONTORNO vai 20% para a cor do texto, nos dois temas — sobre o acento a 16%,
  // a de sempre caía abaixo de 4,5:1 (o verde do claro, o `success` do escuro). O par da web é o `.badge-outline`.
  const letra = tone === "neutral" ? t.color.secondaryForeground : acento;
  const corDoTexto = erroNoErro ? misturaNoOklab(acento, t.color.foreground, 0.6)
    : emphasis === "solid" ? (cheio ? cheio[1] : t.color.background)
    // Menos o primário (ADR-0073, "A", 18/10/2026): a letra é o próprio acento, a mesma do suave (o amarelo no escuro; o
    // azul no claro, desde a ADR-0076) — misturado ao texto, o amarelo virava mostarda só nesta peça. O nativo não tem
    // marca (`data-brand`), então vale sempre.
    : emphasis === "outline" && tone !== "primary" ? misturaOpaca(letra, t.color.foreground, 0.8) : letra;

  // O fio (ADR-0086): o tom cheio a 30% — a categoria, que não tem tom de estado, usa a cor da letra dela.
  const fio = ring && emphasis !== "solid"
    ? {boxShadow: [fioDoAcabamento(t, categoria || offline ? "neutral" : tone as TomDeCor, letra)]} : null;
  const marcaDoFio: object = ring !== undefined ? {dataSet: {ring: String(ring)}} : {};
  const numero = count != null ? formatarContagem(count, max) : undefined;
  const miolo = anchor ? (numero ?? badgeContent) : (numero ?? children);
  // Ponto puro: `dot` sem nada para mostrar. Aí o selo não tem conteúdo e ganha medida própria.
  const soPonto = !!dot && miolo == null;

  // R-24: preso, o selo se prende ao DESENHO do alvo. O `IconButton` tem área de toque maior que o
  // círculo (44 contra 36 no `md`); preso a ela, o selo ficava 4 para fora. A folga sai do próprio
  // `IconButton` (`folgaDoToque`), e não de um número escrito aqui.
  const folga = anchor && React.isValidElement(children) && children.type === IconButton
    ? folgaDoToque(t, (children.props as {size?: AureaButtonSize}).size) : 0;
  // O ponto tem 8 de cor (a medida da Aurea, nos dois alvos) mais o fio de 1 do anel de cada lado.
  // Item 63: solto, o ponto tem 8 (como o da web); preso, ganha o fio de 1 de cada lado.
  const ladoDoPonto = anchor ? t.size.space2 + 2 * t.size.borderWidth : t.size.space2;
  const minimo = soPonto ? ladoDoPonto : MINIMO_PRESO(t, size);
  // O deslocamento de 25% é do TAMANHO DO SELO, que só se sabe depois de desenhar. Até a primeira
  // medida vale o mínimo — o tamanho exato do selo de um dígito, o caso comum —, então o primeiro
  // quadro já sai certo para ele, e o de "99+" se acerta na medida seguinte. Sem `translate` em
  // porcentagem de propósito: ele só existe na Nova Arquitetura, e o pacote aceita RN desde 0.76.
  const [medida, setMedida] = React.useState<{w: number; h: number} | null>(null);
  const aoMedir = anchor ? (e: LayoutChangeEvent) => {
    const {width: w, height: h} = e.nativeEvent.layout;
    if (!medida || medida.w !== w || medida.h !== h) setMedida({w, h});
  } : undefined;

  // Item 70 (30/12/2026): o alvo redondo. O retrato só tem borda no círculo, não no canto da caixa: a medida do alvo
  // vem do `onLayout` dele (o do app, se houver, continua sendo chamado).
  const [alvo, setAlvo] = React.useState<{w: number; h: number} | null>(null);
  const redondo = anchor && anchorShape === "circle";
  const aoMedirOAlvo = redondo ? (e: LayoutChangeEvent) => {
    const {width: w, height: h} = e.nativeEvent.layout;
    if (!alvo || alvo.w !== w || alvo.h !== h) setAlvo({w, h});
    rest.onLayout?.(e);
  } : rest.onLayout;

  // O SELO COM VIDA (o lote 138a, ADR-0096): o texto novo sobe (só as letras que mudam, o `TextoQueTroca`), o número
  // rola (o `NumeroQueRola`, o do `KPI`) e a largura acompanha com a mola suave (a cópia invisível mede a nova). Em
  // repouso, o `Text` de sempre; na primeira vez e com menos movimento, nada se move. A largura só anda quando o selo tem
  // a largura do conteúdo: numa coluna ele estica (ver o `fit`), e aí fica parado, como na web.
  const ehTexto = typeof miolo === "string" || typeof miolo === "number";
  const linhaDaLetra = anchor ? Math.min(LETRA_DO_SELO(t, size).lineHeight, minimo - 2 * t.size.borderWidth) : LETRA_DO_SELO(t, size).lineHeight;
  const letraDoSelo = (x: React.ReactNode) => <Text weight={500} style={[LETRA_DO_SELO(t, size),
    // Preso, a linha cabe no mínimo menos o fio: a letra fica no meio do círculo de 16.
    anchor && {lineHeight: linhaDaLetra},
    {color: corDoTexto}]}>{x}</Text>;
  const rola = numero != null || typeof miolo === "number";
  const texto = ehTexto ? String(miolo) : "";
  const largura = useLarguraDoSelo(texto, ehTexto, rola);
  const conteudo = (vivo: boolean, texto: string) => <>
    {dot && !soPonto && <View style={[s.ponto, {backgroundColor: corDoTexto}]} />}
    {/* ⚠ Os dois slots ficam FORA do ponto e dentro do selo, na ordem da web: ponto, antes,
        texto, depois. Com `soPonto` o selo não tem miolo, então eles também não entram. */}
    {!soPonto && image != null && image !== ""
      ? <Image source={typeof image === "string" ? {uri: image} : image} accessible={!!imageAlt} accessibilityLabel={imageAlt || undefined}
          style={s.miniatura} />
      : null}
    {!soPonto && leading}
    {ehTexto
      ? (!vivo ? letraDoSelo(texto)
        : rola ? <NumeroQueRola linha={linhaDaLetra} render={(x) => letraDoSelo(x)} aoTerminar={largura.soltar}>{texto}</NumeroQueRola>
        : <TextoQueTroca render={(x) => letraDoSelo(x)}>{texto}</TextoQueTroca>)
      : miolo}
    {!soPonto && trailing}
  </>;

  // O SELO PRESO QUE ENTRA E SAI: aparece crescendo do canto com a mola firme; some encolhendo no tempo curto (sai mais
  // rápido do que entra) e só então deixa a tela. Pelo motor do aparelho (`scale`). Montado já com o selo, nada se move.
  const reduzir = useReduceMotion();
  const escondido = !!anchor && (invisible || (count === 0 && !showZero) || (miolo == null && !dot));
  const entrada = React.useRef(new Animated.Value(1)).current;
  const tinha = React.useRef(!escondido);
  const ultimo = React.useRef<React.ReactElement | null>(null);
  const [saindo, setSaindo] = React.useState<React.ReactElement | null>(null);
  React.useLayoutEffect(() => {
    const antes = tinha.current; tinha.current = !escondido;
    if (!anchor || antes === !escondido) return;
    if (!escondido) {
      setSaindo(null);
      if (reduzir !== false) { entrada.setValue(1); return; }
      entrada.setValue(0);
      const a = Animated.spring(entrada, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo()});
      a.start();
      return () => a.stop();
    }
    if (reduzir === false && ultimo.current) setSaindo(ultimo.current);
  }, [escondido]);
  React.useEffect(() => {
    if (!saindo) return;
    const a = Animated.timing(entrada, {toValue: 0, duration: t.size.durationFast,
      easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo()});
    a.start(({finished}) => { if (finished) { setSaindo(null); entrada.setValue(1); } });
    return () => a.stop();
  }, [saindo]);

  const Caixa = (anchor ? Animated.View : View) as typeof View;
  const posicao = anchor ? posicaoDaAncora(anchor, folga, medida?.w ?? minimo, medida?.h ?? minimo,
    redondo ? alvo : null) : null;
  const selo = (
    <Caixa
      onLayout={(e: LayoutChangeEvent) => { aoMedir?.(e); largura.aoMedir(e); }}
      style={[
        s.selo, s[`selo_${size}`], peleNoFundo,
        fit === "content" && !anchor && s.justo,
        anchor && s.sobreposto,
        anchor && {minWidth: minimo, minHeight: minimo},
        posicao && {...posicao, transform: [...(posicao.transform as object[]), {scale: entrada}]} as ViewStyle,
        // Item 63: sem o mínimo de altura do selo (saía oval, 10 × 16), e o cheio na mesma cor do contador (no escuro
        // saía rosa).
        soPonto && {width: ladoDoPonto, height: ladoDoPonto, minHeight: 0, minWidth: 0, paddingHorizontal: 0, paddingVertical: 0,
                    backgroundColor: emphasis === "solid" && cheio ? cheio[0] : acento,
                    borderWidth: anchor ? t.size.borderWidth : 0},
        fio,
        style,
        largura.estilo,
      ]}
      {...marcaDoFio}
      {...(anchor ? {accessibilityElementsHidden: true,
                     importantForAccessibility: "no-hide-descendants" as const} : rest)}>
      {conteudo(true, texto)}
      {largura.medir
        // As duas cópias invisíveis: o texto de antes (diz se o selo tinha a largura do conteúdo) e o de agora (a largura
        // nova). Cada uma do tamanho do conteúdo, numa faixa larga que não aperta.
        ? <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
            style={{position: "absolute", left: 0, top: 0, width: 10000, opacity: 0, flexDirection: "row"}}>
            {(["de", "para"] as const).map((k) => (
              <View key={k} onLayout={k === "de" ? largura.aoMedirDe : largura.aoMedirPara}
                style={[s.selo, s[`selo_${size}`], anchor && s.sobreposto,
                  anchor && {position: "relative", minWidth: minimo, minHeight: minimo}, {alignSelf: "flex-start"}]}>
                {conteudo(false, largura.medir![k])}
              </View>))}
          </View>
        : null}
    </Caixa>
  );

  if (!anchor) return selo;
  if (!escondido) ultimo.current = selo;
  return <View style={s.ancora} {...rest} onLayout={aoMedirOAlvo}>{children}{escondido ? saindo : selo}</View>;
}
/**
 * A LARGURA DO SELO, COM MOLA (o lote 138a). O par do `useLarguraComMola` da web, que lê a largura nova depois de trocar.
 * Aqui a caixa fica na largura de antes, duas cópias invisíveis medem o conteúdo de antes e o de agora, e a mola vai de
 * uma à outra — só se a caixa de antes TINHA a largura do conteúdo de antes. Esticado numa coluna, nada anda. Pelo relógio
 * da tela (`animarMola`): a largura não anda no motor do aparelho.
 */
function useLarguraDoSelo(chave: string, ativo: boolean, segura: boolean) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const natural = React.useRef<number | null>(null);
  const atual = React.useRef<number | null>(null);
  const andando = React.useRef(false);
  const anterior = React.useRef(chave);
  const medidas = React.useRef<{de?: number; para?: number}>({});
  const parar = React.useRef<(() => void) | null>(null);
  // O número que rola: os rolos ocupam a largura do algarismo mais largo, e a caixa ficaria maior até o rolo parar. A
  // largura fica PRESA na nova até o `NumeroQueRola` avisar que parou (`soltar`).
  const preso = React.useRef(false);
  const [fixa, setFixa] = React.useState<number | null>(null);
  const [medir, setMedir] = React.useState<{de: string; para: string} | null>(null);
  React.useEffect(() => () => parar.current?.(), []);
  React.useLayoutEffect(() => {
    const de = anterior.current; anterior.current = chave;
    if (de === chave || !ativo || reduzir !== false || natural.current == null) return;
    andando.current = parar.current != null;
    parar.current?.(); parar.current = null;
    const w = atual.current ?? natural.current;
    atual.current = w; setFixa(w); medidas.current = {}; setMedir({de, para: chave});
    preso.current = segura;
  }, [chave]);
  const fim = (para: number | null) => { atual.current = null; parar.current = null; setFixa(preso.current ? para : null); };
  const decidir = () => {
    const {de, para} = medidas.current;
    if (de == null || para == null) return;
    setMedir(null);
    const w0 = atual.current;
    const esticado = !andando.current && w0 != null && Math.abs(w0 - de) > 0.5;
    if (w0 == null || esticado) { preso.current = false; fim(null); return; }
    if (Math.abs(para - w0) < 0.5) { fim(para); return; }
    parar.current = animarMola(w0, para, t.spring.springSmooth, (x) => { atual.current = x; setFixa(x); },
      {eps: 0.2, aoFim: () => fim(para)});
  };
  return {
    estilo: fixa != null ? {width: fixa, overflow: "hidden" as const} : null,
    aoMedir: (e: LayoutChangeEvent) => { if (fixa == null) natural.current = e.nativeEvent.layout.width; },
    medir,
    aoMedirDe: (e: LayoutChangeEvent) => { medidas.current.de = e.nativeEvent.layout.width; decidir(); },
    aoMedirPara: (e: LayoutChangeEvent) => { medidas.current.para = e.nativeEvent.layout.width; decidir(); },
    soltar: () => { preso.current = false; if (parar.current == null && atual.current == null) setFixa(null); },
  };
}

/** `Chip` é outro nome do `Badge` (GAR-20, 19/10/2026): o nome que a referência dá à mesma peça. Igual em tudo. */
export type ChipProps = BadgeProps;
/** `Chip` é outro nome do `Badge` (GAR-20, 19/10/2026): o nome que a referência dá à mesma peça. Igual em tudo. */
export function Chip(props: BadgeProps) {
  return <Badge {...props} />;
}

const CATEGORIAS: ReadonlySet<string> = new Set<AureaBadgeCategory>(
  ["red", "orange", "green", "teal", "cyan", "blue", "violet", "pink"]);
const ehCategoria = (tom: string): tom is AureaBadgeCategory => CATEGORIAS.has(tom);
/**
 * O acento e o fundo suave de cada categoria — os tokens `--category-*` e `--category-*-bg`, os
 * mesmos da web. Ficam AQUI, e não no `acentoDoTom`, de propósito: a moldura do ícone (R-15, R-18)
 * usa aquele mapa, e as categorias são do selo; levá-las para lá abriria a `Timeline` a cores que
 * a da web não tem.
 */
export const coresDaCategoria = (t: AureaTokens): Record<AureaBadgeCategory, [string, string]> => ({
  red: [t.color.categoryRed, t.color.categoryRedBg],
  orange: [t.color.categoryOrange, t.color.categoryOrangeBg],
  green: [t.color.categoryGreen, t.color.categoryGreenBg],
  teal: [t.color.categoryTeal, t.color.categoryTealBg],
  cyan: [t.color.categoryCyan, t.color.categoryCyanBg],
  blue: [t.color.categoryBlue, t.color.categoryBlueBg],
  violet: [t.color.categoryViolet, t.color.categoryVioletBg],
  pink: [t.color.categoryPink, t.color.categoryPinkBg],
});

/** O mínimo do selo preso, da referência principal: 16 no `xs` e no `sm`, 28 no `md`, 32 no `lg`. */
const MINIMO_PRESO = (t: AureaTokens, size: string) =>
  size === "lg" ? t.size.space8 : size === "md" ? t.size.space7 : t.size.space4;

/**
 * O canto, do jeito da referência principal (R-24, 08/10/2026): o selo encosta no canto do alvo e
 * sai 25% do PRÓPRIO tamanho para fora — três quartos dele ficam por cima do alvo. A regra é a mesma
 * para alvo redondo e quadrado, como lá.
 *
 * Antes era um `-8` fixo, sem token, a partir do canto da ÁREA DE TOQUE: o selo do sino caía 4,5
 * para fora do círculo (medido no `react-native-web`). A web da Aurea centra o selo no canto e o
 * puxa 14% para dentro em alvo redondo (`anchorShape="circle"`, que o nativo ganhou no item 70); no sino de 36, as duas contas caem a cerca de 1 ponto uma
 * da outra. `folga` é o quanto a área de toque passa do desenho (0 fora do `IconButton`).
 */
function posicaoDaAncora(anchor: AureaBadgeAnchor, folga: number, w: number, h: number,
                         redondo: {w: number; h: number} | null): ViewStyle {
  // No alvo redondo, a conta da web (`.badge-on-circle` mais o `translate(50%)`): o centro do selo a 14% do canto, que é
  // onde passa a borda do círculo (o canto dele a 45° fica a 14,6%).
  const fora = redondo ? 0.5 : 0.25;
  const dentro = 0.14;
  const emCima = anchor === "top-end" || anchor === "top-start";
  const noFim = anchor === "top-end" || anchor === "bottom-end";
  const emX = folga + (redondo ? (redondo.w - 2 * folga) * dentro : 0);
  const emY = folga + (redondo ? (redondo.h - 2 * folga) * dentro : 0);
  return {
    ...(emCima ? {top: emY} : {bottom: emY}),
    ...(noFim ? {right: emX} : {left: emX}),
    transform: [{translateX: (noFim ? 1 : -1) * w * fora}, {translateY: (emCima ? -1 : 1) * h * fora}],
  };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Status
// ─────────────────────────────────────────────────────────────────────────────────────────────

export type AureaStatusVariant =
  | "neutral" | "online" | "offline" | "busy" | "away" | "running"
  | "success" | "warning" | "danger" | "info";

export interface StatusProps extends ViewProps {
  /** A cor do ponto. O mesmo nome das outras peças, e o da web. */
  tone?: AureaStatusVariant;
  /** @deprecated Use `tone`. Continua valendo; com os dois, vale o `tone`. */
  variant?: AureaStatusVariant;
  /** Um estado universal escolhe a variante E escreve o texto, como na web. */
  state?: AureaUniversalState;
  children?: React.ReactNode;
}

/**
 * Um ponto e uma palavra.
 *
 * ⚠ **`offline` não é uma cor a menos — é um ponto DIFERENTE.** No CSS ele é vazado: fundo
 * transparente com anel interno (`aurea.css:1071`). É o que separa "está fora" de "está bem",
 * para quem não distingue as duas cores.
 */
export function Status({variant: variantAntigo, tone, state, children, style, ...rest}: StatusProps) {
  const variant = tone ?? variantAntigo;
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  // Mesma linha do `feedback-client.tsx:34`: `offline` é ele mesmo; o resto vira a gravidade.
  const v: AureaStatusVariant = variant
    ?? (state ? (state === "offline" ? "offline" : gravidadeDoEstado(state)) : "neutral");

  const cor = v === "online" || v === "success" ? (t.color.success400 ?? t.color.success)
    : v === "away" || v === "warning" ? (t.color.warning400 ?? t.color.warning)
    : v === "busy" || v === "danger" ? (t.color.danger400 ?? t.color.destructive)
    : v === "info" || v === "running" ? (t.color.info400 ?? t.color.info)
    : v === "offline" ? t.color.subtleForeground
    : t.color.mutedForeground;

  const rotulo = children ?? (state ? strings.universalState[state] : null);
  return (
    <View style={[s.estado, style]} {...rest}>
      <View style={[
        s.pontoDeEstado,
        v === "offline"
          // Sem linha (16/10/2026): era vazado (um anel de 2). Agora é a bolinha cheia, apagada,
          // como a da web.
          ? {backgroundColor: comOpacidade(cor, 0.4)}
          : {backgroundColor: cor},
      ]} />
      {typeof rotulo === "string"
        ? <Text size="sm">{rotulo}</Text>
        : rotulo}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Avatar
// ─────────────────────────────────────────────────────────────────────────────────────────────

export type AureaAvatarSize = "sm" | "md" | "lg";

/**
 * O lado do avatar, do pacote nativo da referência: 40 · 48 · 64 (0.32.0). Até a 0.31.0 era a altura
 * de controle da WEB (`controlHSm/Md/Lg`, 32 · 36 · 40 no confortável), pequena para o polegar.
 * Na escala de ESPAÇO, e não na de toque: o avatar não é controle e não anda com a densidade — é o
 * que o `.avatar` da web já faz (`--space-8/10/12`). O 64 é o mesmo `space16` das molduras de 64
 * da casa (a tela vazia, a miniatura do `PhotoInput`).
 */
const LADO_DO_AVATAR = (t: AureaTokens, size: AureaAvatarSize) =>
  size === "sm" ? t.size.space10 : size === "lg" ? t.size.space16 : t.size.space12;

export interface AvatarProps {
  /** URL ou `require()` de um asset local — as duas formas do `Image` do RN. */
  source?: ImageSourcePropType | string;
  /** O endereço da foto, o nome da web. Com os dois, vale o `source`. */
  src?: string;
  /** Descrição para o leitor de tela. Vazio = decorativo. */
  alt?: string;
  /** O que aparece sem imagem, ou quando ela falha. Iniciais, em geral. */
  fallback?: React.ReactNode;
  size?: AureaAvatarSize;
  /**
   * A cor da letra de reserva: o que ela significa. Os MESMOS seis nomes da web (o lote 128,
   * 01/12/2026, a paridade): a letra no par de letra do estado (`-400`; na marca, o destaque).
   * O ícone que o app passa no `fallback` leva a cor dele — no nativo a cor não se herda.
   */
  tone?: AureaAvatarTone;
  /** `soft`: o fundo clarinho do tom (o `-bg` do estado; na marca, o amarelo a 14%), como na web. */
  emphasis?: "default" | "soft";
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** O tom do avatar — os mesmos nomes da web (`identity-client.tsx`). */
export type AureaAvatarTone = "neutral" | "brand" | "danger" | "success" | "warning" | "info";
const TOM_DO_AVATAR: Record<Exclude<AureaAvatarTone, "neutral">, TomDeCor> = {
  brand: "primary", danger: "danger", success: "success", warning: "warning", info: "info",
};

/**
 * O fundo e a letra do avatar com tom, a conta do `.avatar-tone-*` da web (`aurea.css`): o neutro
 * fica como sempre; com tom, a letra no acento do tom e o fundo no `--surface-3` (`surface3`: na Ember escura ele não é o `secondary`);
 * no `soft`, o fundo suave do tom — o `-bg` dos quatro estados, e a marca a 14% (a marca não tem
 * `-bg`). O neutro `soft` fica no fundo do neutro: na web a regra do neutro vem depois e vence.
 */
const peleDoAvatar = (t: AureaTokens, tone: AureaAvatarTone, soft: boolean):
  {fundo?: string; letra?: string} => {
  if (tone === "neutral") return {};
  const tom = TOM_DO_AVATAR[tone];
  const fundo = soft ? fundoDoTom(t, tom) ?? comOpacidade(t.color.primary, 0.14) : t.color.surface3;
  return {fundo, letra: acentoDoTom(t, tom)};
};

// O ENDEREÇO DE UMA FOTO (27/12/2026): o conteúdo da `source`, e não o objeto — `source={{uri}}` escrito na tela é um objeto
// novo a cada desenho, e quem seguia o objeto recomeçava sem nada ter mudado. Entra tudo o que muda o pedido (o endereço, os
// cabeçalhos), comparado valor a valor: juntar num texto só copiaria a foto inteira (em base64) a cada desenho.
// Do `Avatar` e da `Image`; nada disto sai pelo barril.
const mesmaFoto = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const chaves = Object.keys(a);
  return chaves.length === Object.keys(b).length
    && chaves.every((k) => mesmaFoto((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
};
/** `""`, `{uri: ""}` e `{uri: undefined}` são não ter foto. O `require()` (um número) e a lista de fontes contam. */
export const temFoto = (source: unknown): boolean =>
  typeof source === "string" ? source !== ""
    : typeof source === "number" || Array.isArray(source) || !!(source as {uri?: string} | null | undefined)?.uri;
/**
 * A marca de foto que falhou vale para o ENDEREÇO que falhou; com outro, recomeça no mesmo desenho. Ficar sem endereço não é
 * endereço novo: o substituto continua. O terceiro valor conta os endereços, e serve de `key` sem copiar a foto.
 */
export function useFalhaDaFoto(source: unknown): [boolean, () => void, number] {
  const [falha, setFalha] = React.useState({source, falhou: false, vez: 0});
  const outra = temFoto(source) && !mesmaFoto(source, falha.source);
  const vez = outra ? falha.vez + 1 : falha.vez;
  if (outra) setFalha({source, falhou: false, vez});
  return [!outra && falha.falhou, () => setFalha({source, falhou: true, vez}), vez];
}

/**
 * O retrato redondo.
 *
 * ⚠ **A queda para o `fallback` é a parte que importa, e ela é a mesma da web:** se a imagem
 * falhar em carregar, o componente troca para o conteúdo alternativo — e volta a tentar quando o
 * endereço da `source` muda. Sem isso, uma URL quebrada deixa um buraco cinza permanente na lista.
 */
export function Avatar({source: fonteDoRn, src, alt, fallback, size = "md", tone = "neutral", emphasis = "default", style, testID}: AvatarProps) {
  const source = fonteDoRn ?? src;
  const t = useAureaTokens();
  const s = folha(t);
  // O endereço novo merece uma tentativa nova — é o `useEffect([src])` do `identity-client.tsx`.
  const [falhou, falhar, vez] = useFalhaDaFoto(source);
  const tem = temFoto(source);
  // A FOTO QUE SURGE (o lote 138a, ADR-0096): a foto que demora a chegar aparece de transparente para inteira, no tempo e
  // na curva de quem abre (`durationSlow`, `easeEmphasized`). A que chega na hora (a do cache, antes do tempo curto)
  // aparece de uma vez, como antes. Sem o borrão da web: o iPhone não tem desfoque (ver o `vida.tsx`). Com menos
  // movimento, ou enquanto o sistema não respondeu, a foto fica sempre inteira.
  const reduzir = useReduceMotion();
  const surge = React.useRef(new Animated.Value(1)).current;
  const pedida = React.useRef(0);
  const carregou = React.useRef(false);
  React.useLayoutEffect(() => {
    pedida.current = Date.now(); carregou.current = false;
    surge.setValue(reduzir === false && tem ? 0 : 1);
  }, [vez, tem]);
  // Na montagem o sistema ainda não respondeu: a foto que ainda não chegou se esconde quando ele responde "pode mover".
  React.useLayoutEffect(() => { if (reduzir === false && tem && !carregou.current) surge.setValue(0); }, [reduzir]);
  const chegou = () => {
    carregou.current = true;
    if (reduzir !== false || Date.now() - pedida.current < t.size.durationFast) { surge.setValue(1); return; }
    Animated.timing(surge, {toValue: 1, duration: t.size.durationSlow, easing: Easing.bezier(...t.easing.easeEmphasized),
      useNativeDriver: driverNativo()}).start();
  };

  const lado = LADO_DO_AVATAR(t, size);
  const fonte = !tem ? undefined : typeof source === "string" ? {uri: source} : source;
  const pele = peleDoAvatar(t, tone, emphasis === "soft");

  return (
    <View
      testID={testID}
      accessible={!!alt}
      accessibilityRole={alt ? "image" : undefined}
      accessibilityLabel={alt || undefined}
      style={[s.avatar, {width: lado, height: lado}, pele.fundo ? {backgroundColor: pele.fundo} : null, style]}>
      {fonte && !falhou
        // Um elemento por endereço: a foto escondida só volta pelo `onLoad`, e um elemento novo sempre o manda.
        ? <Animated.Image key={vez} source={fonte} style={[s.imagem, {opacity: surge}]} fadeDuration={0} onLoad={chegou}
            onError={() => { surge.setValue(1); falhar(); }} />
        : typeof fallback === "string"
          // As iniciais da referência: 12 · 14 · 16 em peso médio (eram 14 ou 16, em negrito), com
          // as linhas de 16 · 20 · 24 — a mesma escada da letra do selo, e pela mesma razão: o token
          // direto, porque o `size` do `Text` sobe um degrau no telefone (ADR-0050) e a referência não.
          ? <Text weight={500} style={[LETRA_DO_SELO(t, size), pele.letra ? {color: pele.letra} : null]}>{fallback}</Text>
          : fallback}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// KPI
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** GAR-09 (ADR-0060, 09/10/2026): para onde a métrica foi. Os mesmos nomes da web. */
export type AureaKPIDirection = "up" | "down" | "flat";
export type AureaKPITone = "success" | "danger" | "neutral";
export type AureaKPIVariant = "card" | "plain" | "brand";
/** Uma barra do `KPI` (o par da web): o nome curto ("Jun"), o valor dito na leitura ("$48.2k") e o número que dá a altura. */
export interface AureaKPIBar {label: string; value: React.ReactNode; amount: number}
const TOM_DA_DIRECAO: Record<AureaKPIDirection, AureaKPITone> = {up: "success", down: "danger", flat: "neutral"};
const PALAVRA_DA_DIRECAO: Record<AureaKPIDirection, string> = {up: "Up", down: "Down", flat: "No change"};
const GLIFO_DA_DIRECAO = {up: "trend-up", down: "trend-down", flat: "minus"} as const;

export interface KPIProps extends ViewProps {
  label: React.ReactNode;
  value: React.ReactNode;
  trend?: React.ReactNode;
  /**
   * Para onde foi. Desenha a seta (`trend-up`, `trend-down`, `minus` — o app registra os três, como
   * todo glifo do nativo), pinta a tendência e põe a palavra no nome que o leitor de tela ouve.
   */
  direction?: AureaKPIDirection;
  /** A cor da tendência. Padrão: alta = `success`, baixa = `danger`, estável = `neutral`. */
  tone?: AureaKPITone;
  /** A palavra do leitor de tela. Padrão em inglês, como na web: "Up", "Down", "No change". */
  directionLabel?: string;
  /** `plain` tira o cartão: o número dentro de um cartão que já existe (MNT-04). `brand` é o cartão amarelo (o par da web,
   *  o lote 138b): o fundo `primary`, a tinta sobre ele, a sombra média. */
  variant?: AureaKPIVariant;
  /** As barras embaixo do número (o par da web, o lote 138b): cada uma é um botão de opção; a escolhida fica na cor do
   *  texto (branca no `brand`) e a leitura em cima diz o nome e o valor dela. */
  bars?: readonly AureaKPIBar[];
  /** A barra que começa escolhida (o índice). Padrão: a última. */
  defaultBar?: number;
  /**
   * Contar do zero ao aparecer (o lote 151, a faixa de números): o número nasce com os algarismos em zero e rola até o
   * valor, subindo `space2` aparecendo. Só com o valor em texto ou número; com menos movimento, o valor direto. O leitor de
   * tela ouve sempre o valor.
   */
  countUp?: boolean;
}

const comoTexto = (n: React.ReactNode): string | null =>
  typeof n === "string" || typeof n === "number" ? String(n) : null;

/**
 * Um número com nome. **É um `Card`** — medido em `markup.tsx:105`, e não no CSS, que só mostra
 * a coluna. Com `variant="plain"`, é só a coluna.
 *
 * A ficha da web declara `role="group"`, e **o React Native não tem esse papel** — medido na lista
 * de `accessibilityRole`, que vai de `button` a `toolbar` e não inclui `group`. O que ele tem é
 * `accessible`, e ele faz exatamente o que se queria do `group`: o nó inteiro vira UM elemento de
 * acessibilidade, e o leitor anuncia as três linhas juntas em vez de como três textos soltos.
 *
 * Inventar `accessibilityRole="summary"` porque o nome parece próximo seria pior que não ter papel:
 * `summary` tem significado próprio (o resumo de um bloco expansível) e diria uma coisa errada.
 *
 * Com `direction`, o nome do nó é escrito aqui (rótulo, número, palavra e tendência), porque a seta
 * é desenho e não tem texto para o leitor juntar — a web resolve com o `.sr-only`, que o nativo não
 * tem. Só quando as partes são texto; com nó próprio, o app dá o `accessibilityLabel`.
 *
 * O número em `3xl` e a tendência em `sm` desde a `0.26.0`: os mesmos da web (`0.24.1`).
 */
export function KPI({label, value, trend, direction, tone, directionLabel, variant = "card", bars, defaultBar, countUp, style, ...rest}: KPIProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const marca = variant === "brand";
  const tinta = t.color.primaryForeground;
  const tom = direction ? (tone ?? TOM_DA_DIRECAO[direction]) : undefined;
  // no cartão amarelo a variação fica na tinta dele, como na web (`.kpi-brand` herda a cor)
  const cor = marca ? tinta : tom === "success" ? (t.color.success400 ?? t.color.success)
    : tom === "danger" ? (t.color.danger400 ?? t.color.destructive)
    : t.color.mutedForeground;
  const palavra = direction ? (directionLabel ?? PALAVRA_DA_DIRECAO[direction]) : undefined;
  const temTendencia = trend != null && trend !== false && trend !== "";
  const textoDaTendencia = typeof trend === "string" || typeof trend === "number"
    ? <Text size="sm" tone={direction || marca ? undefined : "muted"} style={direction || marca ? {color: cor} : undefined}>{trend}</Text>
    : trend;
  const partes = [comoTexto(label), comoTexto(value), palavra ?? "", temTendencia ? comoTexto(trend) : ""];
  // com `countUp`, o nome é escrito também sem `direction`: durante a contagem o texto na tela é o dos zeros
  const nome = (direction || countUp) && partes.every((p) => p !== null) ? partes.filter(Boolean).join(", ") : undefined;
  // O NÚMERO QUE CONTA DO ZERO (o lote 151)
  const contagem = useContagemQueComeca(comoTexto(value), !!countUp && comoTexto(value) != null);
  // A VARIAÇÃO QUE ENTRA DO LADO DO NÚMERO (o lote 138b): quando ela muda, chega de baixo se subiu, de cima se desceu.
  const entrada = useTendenciaQueEntra(`${direction ?? ""}|${comoTexto(trend) ?? ""}`, direction);
  // O RÓTULO QUE ENTRA (o lote 152, o par da web): quando o rótulo muda, chega do lado em que o número andou — de baixo, se
  // subiu; de cima, se desceu (sem número, de baixo).
  const valorDeAntes = React.useRef(value);
  const rotuloDeAntes = React.useRef(label);
  const sentido = React.useRef<"up" | "down">("up");
  if (rotuloDeAntes.current !== label) {
    sentido.current = sentidoDoNumero(valorDeAntes.current, value) === -1 ? "down" : "up";
    rotuloDeAntes.current = label;
  }
  valorDeAntes.current = value;
  const entradaDoRotulo = useTendenciaQueEntra(typeof label === "string" || typeof label === "number" ? String(label) : "", sentido.current);
  const temBarras = !!bars && bars.length > 0;
  const miolo = (
    <>
      {typeof label === "string"
        ? <Animated.View style={entradaDoRotulo}><Text size="sm" tone={marca ? undefined : "muted"} weight={marca ? 600 : undefined}>{label}</Text></Animated.View>
        : label}
      {/* OS NÚMEROS QUE ROLAM (o lote 124): o valor de texto ou número rola quando muda. Em repouso, o texto de sempre. */}
      {typeof value === "string" || typeof value === "number"
        ? <Animated.View style={countUp ? estiloQueAssenta(contagem.entrada, {sobe: t.size.space2}) : undefined}>
            <NumeroQueRola linha={t.size.text3xl * t.size.leadingNormal}
              render={(x) => <Text size="3xl" weight={700} numeric>{x}</Text>}>{contagem.texto ?? String(value)}</NumeroQueRola>
          </Animated.View>
        : value}
      {direction
        ? <Animated.View style={[s.tendencia, entrada]}>
            <View style={s.seta}><Icon name={GLIFO_DA_DIRECAO[direction]} size="sm" color={cor} /></View>
            {temTendencia && textoDaTendencia}
          </Animated.View>
        : temTendencia && <Animated.View style={entrada}>{textoDaTendencia}</Animated.View>}
    </>
  );
  // Com barras, o cartão NÃO é um elemento só (as barras são tocáveis, e no iPhone o que está dentro de um elemento some
  // para o VoiceOver): o número com o nome vira o elemento, e as barras são as paradas seguintes.
  const corpo = temBarras
    ? <><View style={s.kpi} accessible accessibilityLabel={nome}>{miolo}</View><BarrasDoKPI bars={bars} defaultBar={defaultBar} marca={marca} label={comoTexto(label)} /></>
    : miolo;
  const acessivel = temBarras ? {} : {accessible: true, accessibilityLabel: nome};
  if (marca) {
    // o cartão amarelo: o `Card` comum com o fundo do botão principal e a sombra média; a tinta desce pelo contexto da
    // marca, como no `Card variant="brand"` (o `brand` do `Card` exige uma ação; o do `KPI` não tem)
    return (
      <SobreAMarca.Provider value={{tinta, fundo: t.color.primary}}>
        <Card style={[s.kpi, s.kpiMarca, style]} {...acessivel} {...rest}>{corpo}</Card>
      </SobreAMarca.Provider>
    );
  }
  const Caixa = variant === "plain" ? View : Card;
  return <Caixa style={[s.kpi, style]} {...acessivel} {...rest}>{corpo}</Caixa>;
}

/**
 * AS BARRAS DO `KPI` (o par da web, o lote 138b): um grupo de botões de opção. A escolhida fica na cor do texto — branca
 * no amarelo —, as outras no cinza de 20% (na tinta, no amarelo); a leitura da escolhida fica em cima, à esquerda, e os
 * nomes embaixo de cada uma. A altura de cada barra é a parte dela do maior valor, dentro de `2 × space16`.
 */
function BarrasDoKPI({bars, defaultBar, marca, label}: {bars: readonly AureaKPIBar[]; defaultBar?: number; marca: boolean; label: string | null}) {
  const t = useAureaTokens();
  const s = folha(t);
  const ultima = bars.length - 1;
  const [escolhida, setEscolhida] = React.useState(() => Math.min(Math.max(defaultBar ?? ultima, 0), ultima));
  const maior = Math.max(...bars.map((b) => b.amount), 1);
  const alto = 2 * t.size.space16;
  const corDaEscolhida = marca ? t.color.controlThumb : t.color.foreground;
  // Nas marcas de letra branca a escolhida (branca) ficava igual às outras: ali as outras vão pela metade, como na web.
  const letraBranca = t.color.primaryForeground.toLowerCase() === t.color.controlThumb.toLowerCase();
  const corDasOutras = !marca ? preenchimento(t, 3)
    : letraBranca ? comOpacidade(t.color.primaryForeground, 0.5) : t.color.primaryForeground;
  const leituraDe = (b: AureaKPIBar) => `${b.label} · ${comoTexto(b.value) ?? ""}`;
  const atual = bars[escolhida];
  return (
    <View style={s.barrasCaixa}>
      <View style={s.leitura} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text size="sm" weight={600} numeric>{atual ? leituraDe(atual) : ""}</Text>
      </View>
      <View style={[s.barras, {height: alto}]} accessibilityRole="radiogroup" accessibilityLabel={label ?? undefined}>
        {bars.map((barra, i) => (
          <Pressable key={i} style={s.barra} onPress={() => setEscolhida(i)}
            accessibilityRole="radio" accessibilityLabel={leituraDe(barra)} {...estadoAcessivel({checked: i === escolhida})}>
            {/* a marca `dataSet` só existe no navegador (vira `data-aurea-kpi-bar`): o alto contraste do Windows a lê no CSS */}
            <View style={[s.barraCheia, {height: `${Math.round((barra.amount / maior) * 100)}%`, backgroundColor: i === escolhida ? corDaEscolhida : corDasOutras}]}
              {...({dataSet: {aureaKpiBar: i === escolhida ? "chosen" : "other"}} as object)} />
          </Pressable>
        ))}
      </View>
      <View style={s.barrasNomes} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {bars.map((barra, i) => <View key={i} style={s.barraNome}><Text size="xs" numeric>{barra.label}</Text></View>)}
      </View>
    </View>
  );
}

/** O sentido em que o número do `KPI` andou (1 subiu, -1 desceu, 0 não se sabe), pelos algarismos do texto (o lote 152). */
function sentidoDoNumero(de: unknown, para: unknown): 1 | -1 | 0 {
  const n = (v: unknown) => typeof v === "number" ? v
    : typeof v === "string" && /\d/.test(v) ? parseFloat((/-\s*\d/.test(v) ? "-" : "") + v.replace(/[^\d.]/g, "")) : NaN;
  const a = n(de), b = n(para);
  return Number.isFinite(a) && Number.isFinite(b) && a !== b ? (b > a ? 1 : -1) : 0;
}
