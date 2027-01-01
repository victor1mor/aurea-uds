// Aurea nativo — a fábrica de folhas de estilo, memoizada por (tema, densidade).
//
// EXISTE POR UMA MEDIÇÃO, não por gosto. O smoke test do Lote 0 rodou num Android em 03/09/2026
// e a troca de tema custou **182 ms** e **161 ms** sobre 40 linhas. Passou o critério de 200 ms,
// mas passou perto — e três coisas inflavam o número, uma delas de propósito: **o app chamava
// `StyleSheet.create` a cada render**, para medir o pior caso.
//
// A ADR-0037 registrou a lição em uma frase: *"os componentes do Lote 1 não têm essa desculpa"*.
// Este arquivo é essa frase virando código.
//
// COMO FUNCIONA, e por que não é só um `useMemo`: os estilos dependem do par (tema, densidade),
// que tem **seis** combinações e muda raramente. Um `useMemo` por componente recalcularia a folha
// uma vez por INSTÂNCIA; aqui a folha é calculada uma vez por COMBINAÇÃO e compartilhada por
// todas as instâncias daquele componente. Vinte botões na tela produzem uma folha, não vinte.
//
// O cache não tem limite de tamanho, e isso é seguro por construção: a chave é
// `${tema}:${densidade}`, então ele tem **teto de seis entradas por componente**. Não é cache de
// dados do usuário; é uma tabela de seis linhas.
import {Platform, StyleSheet, type ImageStyle, type TextStyle, type ViewStyle} from "react-native";
import type {AureaTokens} from "./tokens.js";
import {base} from "@aurea-uds/tokens/native";

/**
 * Recebe a função que descreve os estilos a partir dos tokens e devolve um leitor memoizado.
 *
 *     const folha = criarFolha((t) => ({caixa: {backgroundColor: t.color.card}}));
 *     // dentro do componente:
 *     const s = folha(tokens);   // mesma referência enquanto o par (tema, densidade) não mudar
 *
 * A identidade estável importa duas vezes: o `StyleSheet.create` não roda de novo, e o objeto de
 * estilo que chega ao `View` é o mesmo por referência — o que deixa a comparação de props do
 * React resolver no atalho em vez de descer na árvore.
 */
// ⚠ A assinatura repete a forma do próprio `StyleSheet.create`, e isso NÃO é enfeite: sem o
// `& NamedStyles` o TypeScript infere `flexDirection: string` em vez do literal `"row"`, e todo
// estilo do pacote reprova. Medido em 03/09/2026, ao compilar o Lote 1 pela primeira vez.
//
// O tipo é DECLARADO AQUI e não importado de `StyleSheet.NamedStyles`: aquele mora dentro do
// namespace e não é exportado (medido nos tipos do react-native 0.87.1). `ViewStyle`, `TextStyle`
// e `ImageStyle` são públicos, e é deles que ele se compõe — sem depender de detalhe interno.
type NamedStyles<T> = {[P in keyof T]: ViewStyle | TextStyle | ImageStyle};

export function createStyles<T extends NamedStyles<T> | NamedStyles<Record<string, unknown>>>(
  descrever: (t: AureaTokens) => T & NamedStyles<Record<string, unknown>>,
): (t: AureaTokens) => T {
  const cache = new Map<string, T>();
  return (t) => {
    // A MARCA entra na chave (passo C, 28/10/2026): ela muda a cor sem mudar o par (tema, densidade), e a chave antiga
    // devolveria a folha da marca de antes. São 2 temas × 3 densidades × 13 marcas: teto de 78 entradas por componente.
    const chave = `${t.theme}:${t.density}:${t.brand ?? ""}`;
    let folha = cache.get(chave);
    if (!folha) {
      folha = StyleSheet.create(descrever(t));
      cache.set(chave, folha);
    }
    return folha;
  };
}

/** @deprecated Nome antigo do `createStyles` (item 82, 30/12/2026). Continua valendo. */
export const criarFolha = createStyles;

/**
 * O `color-mix(in srgb, X 12%, transparent)` do CSS, traduzido.
 *
 * **Não há `color-mix` no React Native** — medido no interpretador de cor, o mesmo que a ADR-0027
 * já tinha atravessado a pé. O que existe é hex de OITO dígitos, e `#RRGGBBAA` com o alfa certo
 * dá o mesmo pixel sobre um fundo opaco. Cai para a cor crua se ela não for hex de seis, para
 * nunca produzir uma string que o RN descarte em silêncio.
 *
 * ⚠ **Ele morava dentro do `navigation.tsx` e mudou de casa em 17/09/2026**, quando o
 * `SegmentedControl` passou a precisar do mesmo cálculo para o fio do escolhido. Copiar a função
 * para o segundo arquivo é exatamente o defeito que o `CLAUDE.md` nomeia — *correção local é
 * proibida sem responder "quem mais tem esse problema?"*.
 *
 * ✅ **Sai pela porta da frente do pacote desde 24/09/2026 (R-07).** Até ali era ferramenta de
 * dentro, e o app que precisava de um fundo translúcido sobre a cor do tema (o círculo atrás de
 * um ícone) não tinha como escrevê-lo sem número à mão. O `check 39` cobra o teste dele.
 */
export const withOpacity = (cor: string, pct: number): string =>
  /^#[0-9a-fA-F]{6}$/.test(cor)
    ? cor + Math.round(Math.max(0, Math.min(1, pct)) * 255).toString(16).padStart(2, "0")
    : cor;

/** @deprecated Nome antigo do `withOpacity` (item 82, 30/12/2026). Continua valendo. */
export const comOpacidade = withOpacity;

/**
 * SEM LINHA (16/10/2026), a sugestão: o fundo TRANSLÚCIDO da cor do texto, que se separa de qualquer fundo atrás —
 * como o trilho desligado do switch da referência (o texto a 20%). Uma cor fixa acaba igual a alguma superfície, e foi
 * assim que as peças sumiram quando a linha saiu. Nível 1 = 6% (superfície de dentro), 2 = 10% (campo, botão de
 * contorno), 3 = 20% (marca do checkbox e do rádio, trilho do switch).
 */
export const preenchimento = (t: AureaTokens, nivel: 1 | 2 | 3): string =>
  comOpacidade(t.color.foreground, nivel === 1 ? 0.06 : nivel === 2 ? 0.1 : 0.2);

/**
 * O fundo do CAMPO. No CLARO, a cor do cartão com a sombra leve (`shadowSm`, a mesma da referência) — EM TODO LUGAR,
 * também dentro de uma superfície branca (ADR-0083, 26/10/2026: o Victor, "campos brancos e sem borda, na página e
 * dentro dos cartões"; dentro do cartão branco, quem separa o campo é a sombra). No ESCURO, o cinza de sempre
 * (`preenchimento(t, 2)`), sem sombra. Era o cinza dentro da superfície (ADR-0078): o `naSuperficie` continua no sinal
 * (o `Card`, a janela e a folha ainda ligam o contexto de `superficie.tsx`), sem mudar a cor.
 * Com "aumentar contraste" no sistema (`useMaisContraste`, em `contraste.ts`), o campo ganha o contorno de 3:1
 * (`inputStrong`): a única linha que essa preferência acende, como na web (ADR-0083). Quem chama põe este estilo logo
 * depois da pele do campo, antes dos estados (inválido, foco, desativado), que continuam vencendo.
 */
export const fundoDeCampo = (t: AureaTokens, _naSuperficie: boolean, maisContraste = false): ViewStyle => ({
  ...(t.theme === "light"
    ? {backgroundColor: t.color.card, boxShadow: [...t.shadowLayers.shadowSm]}
    : {backgroundColor: preenchimento(t, 2)}),
  // Na Ember, o contorno é o laranja dela (`primary`), como na web — a Rodada 1 das decisões em bloco, 23/11/2026 (o Victor:
  // "No laranja da Ember"). Só o campo: o cartão e o botão continuam no `inputStrong`.
  ...(maisContraste ? {borderColor: t.brand === "ember" ? t.color.primary : t.color.inputStrong} : null),
});

/**
 * O CAMPO COM ERRO (ADR-0094, 11/11/2026 — o Victor: "B como a referencia e Ember entra"): o fundo do campo NÃO muda; a
 * borda que já existe (transparente) fica vermelha, o `danger400` da frase de erro. É a única cor de borda de erro do
 * nativo, e a exceção nomeada ao "sem linha" (`sem-linha.test.tsx`). Quem chama põe depois do `fundoDeCampo` e do foco:
 * com o campo focado, a borda continua vermelha, como o anel vermelho da web.
 */
export const contornoDeErro = (t: AureaTokens): ViewStyle => ({borderColor: t.color.danger400 ?? t.color.destructive});

/**
 * A cor do FOCO do campo (no nativo, o foco é a borda): o amarelo da marca, nos dois temas — uma linha só, como na web
 * (ADR-0083, 26/10/2026). Com "aumentar contraste" no sistema, volta ao `focusStrong` (o grafite no claro).
 */
export const focoDoCampo = (t: AureaTokens, maisContraste = false): string =>
  // A Ember fica fora do amarelo dos campos, como na web (a regra do foco do campo a exclui, e ela usa o `--focus-strong`
  // dela — o laranja escuro no claro, o laranja do botão no escuro). O nativo usava o primário e, na Ember clara, saía
  // diferente da web (o Victor, 04/11/2026: "Sim, segue a web").
  maisContraste || t.brand === "ember" ? t.color.focusStrong : t.color.primary;

/**
 * A BORDA DE FOCO do campo (0.55.0 — o Victor, 04/11/2026, olhando o campo do nativo no site com duas linhas: "B, 2
 * pixels"): a cor do foco na espessura do `focusWidth` — o token do anel de foco da web, o mesmo que a casa ativa do
 * `OTPField` já usava. Quem tem recheio lateral passa o `respiro` dele, e recebe o recheio descontado do que a borda
 * engrossou: o texto não anda quando o campo ganha o foco. O texto no centro (o número) não precisa.
 */
export const bordaDeFoco = (t: AureaTokens, maisContraste = false, respiro?: number): ViewStyle => ({
  borderColor: focoDoCampo(t, maisContraste),
  borderWidth: t.size.focusWidth,
  // O recheio desconta a borda de foco INTEIRA (lote 126): o texto fica no `respiro`, com foco e sem foco.
  ...(respiro != null ? {paddingHorizontal: respiro - t.size.focusWidth} : null),
});

/**
 * A BORDA NÃO EMPURRA (lote 126, 30/11/2026, o mesmo conserto da web): a borda transparente do "sem linha" (ADR-0072)
 * fica — o foco e o erro pintam nela —, mas a espessura dela sai do recheio, e o que está dentro começa a `distancia` da
 * beirada, como o token diz (o campo a 12, como a referência), e não 1 depois.
 */
export const dentroDaBorda = (t: AureaTokens, distancia: number) => distancia - t.size.borderWidth;

/**
 * No navegador (`react-native-web`), o campo de texto ganha também o anel de foco da web, por fora da borda — e o foco
 * sai com DUAS linhas (o Victor viu no site, 04/11/2026). No nativo o foco É a borda (`bordaDeFoco`): o anel sai. Só
 * entra no `TextInput` de uma peça que pinta a borda de foco, e SÓ no navegador: no telefone a Nova Arquitetura também
 * conhece `outlineStyle`, e lá não há anel nenhum para tirar.
 */
export const semAnelDaWeb = (): TextStyle => (Platform.OS === "web" ? {outlineStyle: "none"} : {}) as unknown as TextStyle;

/**
 * A marca DENTRO de um controle ligado — a bolinha do `Switch`, a alça do `Slider`, o visto do `Checkbox` e o ponto do
 * rádio: branca (ADR-0083, 26/10/2026, o Victor: "como na referência"); com "aumentar contraste" no sistema, a tinta.
 */
export const marcaDoControle = (t: AureaTokens, branca: string, maisContraste = false): string =>
  maisContraste ? t.color.brandYellowInk : branca;

/**
 * A mesma mistura, OPACA: a cor da frente a `pct` sobre a do fundo. Para o que tem algo passando POR TRÁS (o traço dos
 * passos) ou cobre outra peça (as fotos sobrepostas) — translúcido, o que está atrás aparece. Hex de seis, como o
 * `comOpacidade`; fora disso devolve a cor da frente.
 */
export const misturaOpaca = (frente: string, fundo: string, pct: number): string => {
  const hex = /^#([0-9a-fA-F]{6})$/;
  const a = hex.exec(frente), b = hex.exec(fundo);
  if (!a || !b) return frente;
  const canal = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  return "#" + [0, 2, 4].map((i) => Math.round(canal(a[1], i) * pct + canal(b[1], i) * (1 - pct))
    .toString(16).padStart(2, "0")).join("");
};

// A mistura no OKLAB, a do `color-mix(in oklab, …)` da web (bloco 1, 23/10/2026). O `misturaOpaca` acima mistura canal
// a canal, e a cor do meio sai outra: para a cor do escolhido, `#806314` por canal contra `#79602f` no oklab — este o mais
// perto do que o navegador pinta na web (medido). Hex de seis; fora disso devolve a cor da frente.
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const tela = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const paraOklab = (hex: string): [number, number, number] => {
  const [r, g, b] = [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const doOklab = ([L, a, b]: [number, number, number]): string => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return "#" + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((c) => Math.round(Math.min(1, Math.max(0, tela(c))) * 255).toString(16).padStart(2, "0")).join("");
};
export const misturaNoOklab = (frente: string, fundo: string, pct: number): string => {
  const hex = /^#[0-9a-fA-F]{6}$/;
  if (!hex.test(frente) || !hex.test(fundo)) return frente;
  const a = paraOklab(frente), b = paraOklab(fundo);
  return doOklab([0, 1, 2].map((i) => a[i] * pct + b[i] * (1 - pct)) as [number, number, number]);
};

/**
 * A COR DO ESCOLHIDO, a mesma da web: no claro, o GRAFITE do texto (ADR-0083, 26/10/2026 — o amarelo não vira letra no
 * claro; o fio amarelo de baixo marca o escolhido); no escuro, o destaque (o amarelo). Era a marca a 45% sobre o texto
 * (o "marrom", bloco 1, 23/10/2026), e antes o azul.
 */
export const corDoEscolhido = (t: AureaTokens): string =>
  t.theme === "light" ? t.color.foreground : t.color.primaryEmphasis;

/**
 * A LETRA DO AMARELO, a do texto com `tone="primary"`: o destaque (`primaryEmphasis`) — no claro, o grafite do texto; no
 * escuro, o amarelo da marca, que já se lê (ADR-0083, 26/10/2026). Era, no claro, o amarelo misturado com o texto do
 * jeito da referência (80/150, decisão de 24/10/2026), que dava um marrom.
 */
// A Ember lê o destaque nos dois temas, como a `.typography-tone-primary` da web: no escuro, `--primary-emphasis` é o
// laranja claro, e não o do botão (auditoria da leva 9, 01/01/2027). As outras marcas ficam como estavam.
export const letraDoAmarelo = (t: AureaTokens): string =>
  t.theme === "light" || t.brand === "ember" ? t.color.primaryEmphasis : t.color.primary;

// ── AS CORES, passo B — os estilos novos (ADR-0084, 27/10/2026) ──────────────────────────────────────────────────────
// Os mesmos estilos da web (`aurea.css`, a seção do passo B), escritos com os tokens: as cores saem do tema, e não de hex
// na mão. Cada função devolve a pele de um estilo, ou `null` no padrão (a peça desenha o que sempre desenhou).

/**
 * O ARO dos estilos de aro (o segmento `ring`, o item `ring`, o `white-ring` e o `bar-ring` da barra de baixo, e o ponto
 * `ring` da linha do tempo): 1,5 da largura de borda (2 no ponto), na cor pedida — uma SOMBRA POR DENTRO, como o
 * `inset 0 0 0 …` da web, e não borda: no React Native a borda ocupa lugar e a peça mudaria de medida ao ser escolhida. A
 * sombra por dentro existe desde a 0.76 (a versão mínima do pacote é a 0.82, desde o lote 146), e o `react-native-web` a traduz.
 * É linha, e por isso exceção nomeada à ADR-0072 (pela ADR-0084): o aro é o desenho que dá nome ao estilo, e só existe
 * quando o app o escolhe. Quem cobra que ele não escape daqui: `sem-linha.test.tsx`.
 */
export const aroDoEstilo = (t: AureaTokens, cor: string, vezes = 1.5) =>
  ({offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: vezes * t.size.borderWidth, color: cor, inset: true} as const);

/**
 * OS ACABAMENTOS (ADR-0086, 28/10/2026), os mesmos da web — só quando o app escolhe.
 * O FIO (`ring`): em volta do fundo suave, o tom CHEIO a 30%, por dentro — uma largura de borda, pelo `aroDoEstilo`. Sem
 * tom (o neutro), a cor da letra, como o `currentColor` da web.
 */
export const fioDoAcabamento = (t: AureaTokens, tom: TomDeCor | "brand", corDaLetra: string) => aroDoEstilo(t, comOpacidade(
  tom === "primary" || tom === "brand" ? t.color.primary : tom === "success" ? t.color.success
    : tom === "danger" ? t.color.destructive : tom === "info" ? t.color.info : tom === "warning" ? t.color.warning
    : corDaLetra, 0.3), 1);
/** O BRILHO (`glow`): embaixo do botão principal, a cor dele a 40%, difusa — 4 para baixo e 14 de desfoque (12 + 2). */
export const brilhoDoBotao = (t: AureaTokens) =>
  ({offsetX: 0, offsetY: t.size.space1, blurRadius: t.size.space3 + t.size.space05, spreadDistance: 0,
    color: comOpacidade(t.color.primary, 0.4)} as const);

/**
 * A MARCA do estilo escolhido, para o navegador (`react-native-web`): o `dataSet` vira o mesmo atributo da web
 * (`data-current-style`, `data-segment-style`, `data-timeline-style`), e a varredura do site reconhece o estilo de aro como
 * na web. No aparelho o `dataSet` não existe e é ignorado — como a marca do cartão de contorno (`layout.tsx`).
 */
export const marcaDoEstilo = (nome: string, valor: string | undefined): object =>
  valor ? {dataSet: {[nome]: valor}} : {};

/** O segmento aceso em seis estilos (2.9). `current`: a cápsula amarela de sempre no nativo (24/10/2026). */
export type PeleDoSegmento = {fundo: string; letra: string; sombra: boolean; aro: string | null; ponto: boolean};
export const peleDoSegmento = (t: AureaTokens, estilo: string | undefined): PeleDoSegmento | null => {
  const neutra = {fundo: t.color.segment, letra: t.color.foreground, sombra: true, aro: null, ponto: false};
  switch (estilo) {
    case "neutral": return neutra;
    case "contrast": return {fundo: t.color.foreground, letra: t.color.background, sombra: false, aro: null, ponto: false};
    case "brand": return {fundo: t.color.primary, letra: t.color.primaryForeground, sombra: false, aro: null, ponto: false};
    case "ring": return {...neutra, aro: t.color.primary};
    case "dot": return {...neutra, ponto: true};
    case "emphasis": return {...neutra, letra: corDoEscolhido(t)};
    default: return null;
  }
};

/**
 * O item atual da barra de baixo em treze estilos (2.11, 2.11b e 2.13). `fundo` é o do formato (o item, a moldura do
 * ícone ou o disco); `degrade`, a ponta do `brand-gradient` (o fundo sólido fica por baixo, para o RN sem degradê);
 * `barra`, a barra inteira amarela. O `brand-white` REPROVA a WCAG (o branco no amarelo, 1,91:1) — aprovado pelo Victor
 * sabendo disso.
 */
export type PeleDoAtual = {fundo: string; letra: string; aro: string | null; degrade: string | null; negrito: boolean; barra: boolean};
export const peleDoAtual = (t: AureaTokens, estilo: string | undefined): PeleDoAtual | null => {
  const p = (fundo: string, letra: string, extra: Partial<PeleDoAtual> = {}): PeleDoAtual =>
    ({fundo, letra, aro: null, degrade: null, negrito: false, barra: false, ...extra});
  const nada = "transparent";
  switch (estilo) {
    case "neutral": return p(t.color.secondary, t.color.foreground);
    case "contrast": return p(t.color.foreground, t.color.background);
    case "brand": return p(t.color.primary, t.color.primaryForeground);
    case "ring": return p(nada, t.color.foreground, {aro: t.color.primary});
    case "plain": return p(nada, t.color.foreground, {negrito: true});
    case "brand-white": return p(t.color.primary, t.color.white);
    case "white-ring": return p(t.color.white, t.color.brandYellowInk, {aro: t.color.primary});
    case "brand-gradient": return p(t.color.primary, t.color.primaryForeground,
      {degrade: misturaNoOklab(t.color.primary, t.color.white, 0.3)});
    case "bar-ink": return p(t.color.primaryForeground, t.color.primary, {barra: true});
    case "bar-ring": return p(nada, t.color.primaryForeground, {aro: t.color.primaryForeground, barra: true});
    case "bar-plain": return p(nada, t.color.primaryForeground, {negrito: true, barra: true});
    case "bar-light": return p(misturaNoOklab(t.color.primary, t.color.white, 0.45), t.color.brandYellowInk, {barra: true});
    default: return null;
  }
};

/**
 * O fundo de uma pele: a cor sólida e, no `brand-gradient`, o degradê por cima — `backgroundImage` no RN que já o tem
 * estável e `experimental_backgroundImage` nas versões de 0.76 em diante; onde nenhum existe, fica o amarelo cheio.
 * A SEGUNDA exceção à ADR-0007 (pela ADR-0084): só aqui, e só neste estilo.
 */
export const fundoDaPele = (pele: {fundo: string; degrade?: string | null}): ViewStyle => {
  if (!pele.degrade) return {backgroundColor: pele.fundo};
  const degrade = `linear-gradient(135deg, ${pele.fundo} 20%, ${pele.degrade})`;
  return {backgroundColor: pele.fundo, backgroundImage: degrade, experimental_backgroundImage: degrade} as ViewStyle;
};

/** A linha do tempo em cinco estilos (2.12): a cor do ponto, o aro do `ring` e o halo do último no `latest`. */
export type PeleDoPonto = {fundo: string; aro: string | null; halo: string | null};
export const peleDoPonto = (t: AureaTokens, estilo: string | undefined, ultimo: boolean): PeleDoPonto | null => {
  switch (estilo) {
    case "ring": return {fundo: "transparent", aro: t.color.primary, halo: null};
    case "latest": return ultimo
      ? {fundo: t.color.primary, aro: null, halo: comOpacidade(t.color.primary, 0.28)}
      : {fundo: t.color.mutedForeground, aro: null, halo: null};
    case "contrast": return {fundo: t.color.foreground, aro: null, halo: null};
    default: return null;
  }
};

/**
 * 🍎 O CANTO DO iOS — HER-01, 06/10/2026: todo canto arredondado do nativo passa por aqui.
 *
 * `borderCurve: "continuous"` é o canto do iPhone: a curva entra no lado aos poucos, em vez de
 * começar de repente como um quarto de círculo. A referência o põe em 24 peças; a
 * Aurea, até aqui, em nenhuma. Pela doc do React Native (tipos do 0.87.1), ele só vale no **iOS
 * 13+**: o Android ignora, e o navegador também — o `react-native-web` 0.21 passa a propriedade
 * adiante e o CSS não a conhece, sem erro. **No Android do Victor nada muda; no iPhone, muda.**
 *
 * ⚠ **Raio escrito fora daqui é defeito.** O `native-canto-continuo.test.tsx` lê o fonte do pacote
 * e reprova `borderRadius` (ou um dos quatro cantos) escrito à mão — a regra *"quem mais tem esse
 * problema?"* virando trava, para a próxima peça não nascer com o canto do Android no iPhone.
 */
export const canto = (raio: number, curva: "continuous" | "circular" = "continuous") =>
  ({borderRadius: raio, borderCurve: curva}) as const;

/** Os dois cantos de CIMA — a folha que sobe de baixo (`BottomSheet`, a lista do `Select`). */
export const cantosDeCima = (raio: number) =>
  ({borderTopLeftRadius: raio, borderTopRightRadius: raio, borderCurve: "continuous"}) as const;

/** A BARRA DO GRÁFICO (a barra cheia do `KPI`): os dois cantos de cima em `raio` e os dois de baixo em `baixo`. */
export const cantosDaBarra = (raio: number, baixo: number) =>
  ({borderTopLeftRadius: raio, borderTopRightRadius: raio, borderBottomLeftRadius: baixo, borderBottomRightRadius: baixo, borderCurve: "continuous"}) as const;

/**
 * A PELE DO CARTÃO — o raio 22, o recheio, o fundo e a borda do `Card`; e a do cartão ESCOLHIDO
 * (`variant="selected"`): a borda do contorno da marca sobre o fundo `surface2`.
 *
 * ⚠ **Moravam dentro do `layout.tsx` e mudaram de casa em 06/10/2026**, quando o cartão de escolha
 * (CHK-01, `RadioGroup variant="card"`) passou a precisar da mesma pele: um cartão escolhido tem de
 * parecer o cartão escolhido que o app já usa, e não um parecido. Duas cópias dos números é o
 * defeito que o `CLAUDE.md` nomeia.
 */
export const peleDoCartao = (t: AureaTokens) => ({
  ...canto(t.size.radiusCard),
  padding: dentroDaBorda(t, t.size.cardPad),
  backgroundColor: t.color.card,
  borderWidth: t.size.borderWidth,
  borderColor: "transparent",
}) satisfies ViewStyle;

// Sem linha (16/10/2026): o escolhido era a linha da marca sobre o fundo de cima; sem linha, o aviso é o FUNDO, na cor
// da marca a 12% — o mesmo da web (`.card-selected`).
export const peleDoCartaoEscolhido = (t: AureaTokens) =>
  ({borderColor: "transparent", backgroundColor: comOpacidade(t.color.primary, 0.12)}) satisfies ViewStyle;

/** O tom de cor com significado — o vocabulário do `Badge` (`AureaBadgeTone`). */
export type TomDeCor = "neutral" | "primary" | "info" | "success" | "warning" | "danger";

/** Os dois nomes do mesmo aviso (item 84): o novo e o antigo, e rodam os dois, o novo primeiro. Sem nenhum, `undefined`. */
export function juntarAvisos<A extends unknown[]>(
  novo: ((...a: A) => void) | undefined, antigo: ((...a: A) => void) | undefined): ((...a: A) => void) | undefined {
  if (!novo) return antigo;
  if (!antigo) return novo;
  return (...a: A) => { novo(...a); antigo(...a); };
}

/**
 * A cor FORTE de um tom: o texto do selo, o ícone da moldura.
 *
 * ⚠ **Morava dentro do `Badge` e mudou de casa em 02/10/2026**, quando a moldura do ícone (R-15 e
 * R-18) passou a precisar da mesma cor por tom. Duas cópias do mapa é o defeito que o `CLAUDE.md`
 * nomeia — e o dia em que um tom novo entra numa só.
 */
export const acentoDoTom = (t: AureaTokens, tom: TomDeCor): string =>
  tom === "primary" ? t.color.primaryEmphasis
    : tom === "info" ? t.color.info400 ?? t.color.info
    : tom === "success" ? t.color.success400 ?? t.color.success
    : tom === "warning" ? t.color.warning400 ?? t.color.warning
    : tom === "danger" ? t.color.danger400 ?? t.color.destructive
    : t.color.secondaryForeground;

/**
 * A cor de LETRA (e de desenho sobre a tela) de um token de cor — ADR-0061. Os quatro tokens de
 * estado (`success`, `info`, `warning`, `destructive`) são o FUNDO cheio; quem escreve ou desenha
 * sobre a tela usa o par `-400` de cada tema. Qualquer outro token passa como está — e é por isso
 * que a lista é FECHADA: um `primary400` que nascesse amanhã não pode mudar o texto amarelo sem
 * ninguém pedir. Achado na 0.28.0: o `Text` com tom e a barra do `Progress` tinham ficado de fora.
 */
const PAR_DE_LETRA: Readonly<Record<string, string>> = {
  success: "success400", info: "info400", warning: "warning400", destructive: "danger400",
};
export const letraDoToken = (t: AureaTokens, token: string): string | undefined =>
  (PAR_DE_LETRA[token] ? t.color[PAR_DE_LETRA[token]] : undefined) ?? t.color[token];

/**
 * O FUNDO CHEIO de um tom de estado e a letra em cima dele — o par do botão cheio (ADR-0061, 0.27.0):
 * o selo cheio é o botão cheio do mesmo tom. O `primary` enche com o PRIMÁRIO (o amarelo) e escreve com a
 * letra do botão amarelo (`primaryForeground`, a tinta cinza-escura). Até a ADR-0076 enchia com o acento,
 * que era o próprio amarelo nos dois temas; desde ela o acento do claro é o azul, e a tinta cinza no azul
 * mediria 1,99:1. O `neutral` não tem o par: `undefined`, e quem chama enche com o acento, como antes.
 */
export const preenchimentoDoTom = (t: AureaTokens, tom: TomDeCor): [string, string] | undefined =>
  tom === "primary" ? [t.color.primary, t.color.primaryForeground]
    : tom === "success" ? [t.color.success, t.color.successForeground]
    : tom === "warning" ? [t.color.warning, t.color.warningForeground]
    : tom === "info" ? [t.color.info, t.color.infoForeground]
    : tom === "danger" ? [t.color.destructive, t.color.destructiveForeground]
    : undefined;

/** O fundo SUAVE de um tom (`--<tom>-bg`). `primary` e `neutral` não têm token: `undefined`. */
export const fundoDoTom = (t: AureaTokens, tom: TomDeCor): string | undefined =>
  tom === "info" ? t.color.infoBg
    : tom === "success" ? t.color.successBg
    : tom === "warning" ? t.color.warningBg
    : tom === "danger" ? t.color.dangerBg
    : undefined;

/**
 * 🔴 O FIO AMARELO DO ESCOLHIDO — o sinal único da casa para "este é o escolhido".
 *
 * O `aurea.css:1037-1039` põe este fio em TODOS os selecionados (`.is-selected`, botão alternado,
 * `.segmented button.active`, item ativo da lateral), e o comentário de lá diz por quê: *"Um
 * usuário aprende uma vez e reconhece em todo lugar (pedido do Victor, 24/07)."* Os três números
 * saem daquela linha, não daqui: altura 2 (fração de pixel borra), o recuo (abaixo), e o amarelo a
 * 75% (cheio ele grita mais que o próprio rótulo).
 *
 * ⚠ **Morava dentro do `SegmentedControl` e mudou de casa em 01/10/2026**, quando a aba de
 * `<Tabs variant="secondary">` (R-12) passou a precisar do mesmo fio. Copiar os números para o
 * segundo arquivo é o defeito que o `CLAUDE.md` nomeia. Quem desenha o fio, desenha este.
 *
 * ⚠ **0.75.0 (o achado 2 do 2-D, o Victor, 19/11/2026: *"Aprovo as três"*):** o recuo de 15 era um número escrito à
 * mão. Hoje só a aba `secondary` usa este fio, e a aba dela é QUADRADA: o fio vai de ponta a ponta (0), como na web
 * (`.tabs-secondary:not([data-orientation="vertical"]) .tab[data-active]::after { inset-inline:0 }`) e em 9 de 12
 * referências. Na cápsula da web, o recuo é o 16 (`--space-4`), junto com o texto.
 */
export const fioDoEscolhido = (t: AureaTokens): ViewStyle => ({
  position: "absolute", left: 0, right: 0, bottom: 0, height: 2,
  ...canto(t.size.radiusFull), backgroundColor: comOpacidade(t.color.primary, 0.75),
});

/**
 * A reação ao TOQUE de tudo que é alvo inteiro — hoje o `Button`, o `IconButton` e o `Card` com
 * `onPress`. Os números são os do core: `.btn:active { transform:scale(.97); opacity:.9 }` e
 * `.btn:disabled { opacity:var(--opacity-disabled) }` (0,5 desde o lote 134; era .45).
 *
 * ⚠ **Mora aqui desde 24/09/2026 (R-04)**, quando o `Card` passou a responder ao toque e a
 * decisão foi *"a mesma reação do `Button`"*. Copiar os três números para o `layout.tsx` faria
 * duas peças dizerem a mesma coisa em dois lugares — e a primeira que mudasse deixaria a outra
 * para trás. Mesma razão do `comOpacidade` acima, e pelo mesmo motivo **não sai pela porta da
 * frente do pacote**.
 *
 * ⚠ **Não é animação:** não há transição, o alvo SALTA para 0,97 enquanto o dedo está em cima.
 * Por isso ele não consulta `useReduceMotion` — não há movimento para parar.
 */
export const REACAO_AO_TOQUE = {
  pressionado: {opacity: 0.9, transform: [{scale: 0.97}]},
  // Lote 134 (01/12/2026): o desligado no token de desligado, 0,5 — era 0,45 escrito à mão, como o `.btn:disabled` da
  // web, que mudou junto (pela maioria das referências que apagam pela transparência, 3 de 3). O token é o mesmo em
  // todo tema e marca, então vem direto dos tokens de base.
  inerte: {opacity: base.opacityDisabled as number},
} as const satisfies Record<string, ViewStyle>;

/** O estado que o leitor de tela anuncia. Mesmas chaves do `accessibilityState` do React Native. */
export type EstadoAcessivel = {
  checked?: boolean | "mixed";
  selected?: boolean;
  disabled?: boolean;
  expanded?: boolean;
  busy?: boolean;
  /** O botão que liga e desliga. No aparelho vira `checked`; na web vira `aria-pressed`. */
  pressed?: boolean;
};

/**
 * O estado para o leitor de tela, dito **duas vezes**: em `accessibilityState` (o aparelho) e em
 * `aria-*` (a web).
 *
 * EXISTE POR UMA MEDIÇÃO (R-20, 01/10/2026). O `react-native-web` 0.21.3 **não lê**
 * `accessibilityState`: o `createDOMProps` dele só conhece `aria-checked`, `aria-selected`,
 * `aria-disabled`, `aria-expanded` e `aria-busy` (e os `accessibilityChecked` e afins, que estão
 * para sair). Com só o `accessibilityState`, o `RadioGroup` aberto no navegador saía sem
 * `aria-checked`, e o leitor de tela não dizia qual opção estava marcada.
 *
 * O React Native 0.87 aceita as mesmas `aria-*` e as junta ao `accessibilityState` com o mesmo
 * valor, então o aparelho não muda.
 *
 * ⚠ `pressed` (o botão de ligar e desligar) é a exceção: no aparelho continua `checked`, como
 * sempre foi; na web vira `aria-pressed`, porque `aria-checked` num `button` o leitor ignora. Os
 * tipos do React Native não têm `aria-pressed`; o aparelho descarta a propriedade que não conhece.
 *
 * Uso: `<Pressable {...estadoAcessivel({checked, disabled})} />`. Ferramenta de dentro: **não
 * sai pela porta da frente do pacote.**
 */
/**
 * `papel` (bloco 1, 24/10/2026): o "escolhido" na web depende de QUEM é escolhido. O `aria-selected` só vale em aba,
 * opção, linha e célula — num link ou num botão o axe o recusa e o leitor de tela o ignora (o site, rodando o nativo no
 * navegador, mediu 112 no `BottomNav`, 30 no `TagGroup`, 16 na `Gallery`, 32 no `Stepper`, 75 no `Chart`). Então, só na
 * web: link escolhido é `aria-current="page"` (o par que a ficha do `BottomNav` já escreve), botão escolhido é
 * `aria-pressed`, passo atual é `aria-current="step"`. No aparelho, o `accessibilityState` continua com o `selected`.
 */
export type PapelDoEscolhido = "link" | "button" | "step";
export function estadoAcessivel(estado: EstadoAcessivel | undefined, papel?: PapelDoEscolhido) {
  if (!estado) return {accessibilityState: undefined};
  const {pressed, ...resto} = estado;
  const doAparelho = pressed === undefined ? resto : {...resto, checked: pressed};
  const escolhido = resto.selected;
  return {
    accessibilityState: doAparelho,
    "aria-checked": resto.checked,
    "aria-selected": papel ? undefined : escolhido,
    "aria-current": escolhido ? (papel === "link" ? "page" : papel === "step" ? "step" : undefined) : undefined,
    "aria-disabled": resto.disabled,
    "aria-expanded": resto.expanded,
    "aria-busy": resto.busy,
    "aria-pressed": pressed ?? (papel === "button" ? escolhido : undefined),
  };
}

/** Uma largura pedida pelo app, escrita como na web (`"20rem"`, `"50%"`, `"320px"`, `"auto"`) ou em pontos. */
export type AureaWidth = number | `${number}rem` | `${number}%` | `${number}px` | "auto";
/** A largura da web no telefone: `rem` e `px` viram pontos; número, `%` e `auto` ficam. */
export function larguraPedida(t: AureaTokens, largura: AureaWidth): number | `${number}%` | "auto" {
  if (typeof largura === "number" || largura === "auto") return largura;
  const n = parseFloat(largura);
  return largura.endsWith("rem") ? n * t.remInDp : largura.endsWith("px") ? n : largura as `${number}%`;
}
