// Aurea nativo — o NÚMERO: `NumberField`, e o formatador que a ADR-0024 delegava ao motor.
//
// Lote 7 do `NATIVE.md` §8, segunda das três lacunas medidas pelo consumidor. O `Input` do Lote 4
// tem `keyboardType` e o comentário dele já cita a demanda (`inputs.tsx:232-235`: *"o plano do
// consumidor pede `numeric` nos campos de medida e moeda"*) — mas teclado numérico é a metade
// fácil. **A que faltava é o FORMATO**: moeda, medida decimal e contador.
//
// ── A ADR-0024 ATRAVESSA, E FOI CONFERIDA ANTES DE SE AFIRMAR ISSO ───────────────────────────
// A decisão da web é *"a Aurea entrega o MOMENTO, não o formato"*: formatar no **blur**, nunca
// enquanto se digita. As três medições que a sustentam (a máscara de entrada de um design system público, publicada com
// reprovação WCAG registrada, o abandono da máscara por uma das bibliotecas de referência, a
// prática de acessibilidade)
// são sobre COMPORTAMENTO HUMANO, não sobre plataforma — então elas valem igual aqui, e não há
// evidência nova que reabra a decisão (`decisions/README.md`).
//
// **A dúvida que a demanda levantou era outra, e estava errada:** *"no nativo não há blur
// equivalente garantido"*. Há. O `TextInput` do RN tem `onBlur` e `onFocus`, o `Input` do Lote 4
// já os expõe (`inputs.tsx:239-240`) e já os liga (`inputs.tsx:278-279`). O blur dispara ao
// perder foco, ao fechar o teclado e ao sair da tela.
//
// **O que MUDA de verdade é quem formata.** Na web, `NumberFieldRoot` do `@base-ui/react` recebe
// `format`/`locale` e chama o `Intl`. **Não há Base UI aqui.** Então a chamada ao `Intl` passa a
// ser nossa — e com ela a volta, que na web ninguém escreveu: **converter de volta o que a pessoa
// digitou**. Isto é o que o arquivo faz.
//
// ── O `Intl` NO MOTOR JS DO RN: o que foi lido, e o que dele NÃO se usa ──────────────────────
// Medido no `doc/IntlAPIs.md` do próprio motor (a fonte, não um blog), em 11/09/2026:
//
//   • `Intl.NumberFormat` com `format` e `resolvedOptions` existe **nos dois sistemas**, e a
//     implementação delega à plataforma — ICU no Android, `NSFormatter` no iOS. Moeda e decimal,
//     que é a demanda, estão cobertos;
//   • `formatToParts` é **só Android**. Por isso este arquivo NÃO o usa para descobrir os
//     separadores — ele os deriva formatando um número-sonda, que funciona onde `format` funciona;
//   • o resultado **varia com a versão do Android**, porque varia o ICU do aparelho. É o preço de
//     não embutir ICU no bundle, e o motor o declara;
//   • abaixo do Android 21 o locale cai para inglês. Fora do alvo deste pacote.
//
// **Três defeitos conhecidos, e a biblioteca fica longe dos três:**
//   `notation: "compact"`   quebrado nos dois (motor#768, motor#1035). **Recusado com aviso em `__DEV__`**;
//   `signDisplay: "always"` com moeda, some o símbolo nos positivos no Android (motor#789);
//   `format()` com STRING   não é lido como decimal (motor#1418). Aqui só entra `number`, nunca texto.
//
// ⚠ **E há a possibilidade de não haver `Intl` nenhum** — o consumidor pode compilar o motor sem
// ele, ou trocar de motor. A queda é declarada e visível (o número cru, com o separador do
// locale), nunca um `R$` inventado à mão: uma moeda formatada errado é pior que uma não
// formatada, porque parece certa.
import * as React from "react";
import {Animated, PanResponder, Platform, Text as TextoRN, TextInput, View, type LayoutRectangle, type StyleProp, type ViewStyle} from "react-native";
import {IconButton} from "./actions.js";
// Só o TIPO (some na compilação): a lista gerada do A-04, a mesma que o `Icon` confere.
import {Icon, type AureaIcon} from "./icon.js";
import {canto, criarFolha, estadoAcessivel, fundoDeCampo, bordaDeFoco, semAnelDaWeb, contornoDeErro, preenchimento} from "./estilos.js";
import {useNaSuperficie} from "./superficie.js";
import {useMaisContraste} from "./contraste.js";
import {useAvisoDeMudanca, useCampo, type AureaFieldSize, recuoDoBotaoNaPonta} from "./inputs.js";
import {useReduceMotion, driverNativo} from "./movimento.js";
import {NumeroQueRola} from "./vida.js";
import {useAureaStrings, useAureaTokens, usePeleSobreAMarca} from "./theme.js";
import type {AureaTokens} from "./tokens.js";

/**
 * Os tamanhos do `NumberField`: os três do campo e mais o `display` (R-16, 01/10/2026), o número
 * grande de destaque. Nenhuma referência da fila tem esse tamanho (o `NumberField` da principal,
 * na web, só tem `variant`; no telefone ela nem tem a peça; a segunda também não), então ele é
 * peça nossa —
 * e as medidas saem de escalas que JÁ existem, nenhuma nova:
 *   letra    `text3xl` (30) em seminegrito — o título 2 (`h2` do B-02). Escolha do Victor.
 *   altura   o degrau acima do `lg` na escala de toque (`touchControlHLg + space2`, 64 no
 *            confortável; até a 0.31.0 era o `controlHXl`, 50), como o `Button xl`.
 *   largura  `space24` (96): o `space16` (64) do campo comum não cabe "1.234" em 30.
 *   botões   os do `lg`, o maior do `IconButton`.
 */
export type AureaNumberFieldSize = AureaFieldSize | "display";

// 0.32.0: o campo comum na altura de TOQUE, como o `Input` (40 · 48 · 56; era 32 · 36 · 40). O
// `display` (peça nossa, sem medida na referência) sobe para o degrau acima do `lg` que o `Button xl`
// também usa: `touchControlHLg + space2` = 64 (era o `controlHXl`, 50, que com a escala nova ficaria
// MAIS BAIXO que o `lg`).
const alturaDoTamanho = (t: AureaTokens, s: AureaNumberFieldSize) =>
  s === "sm" ? t.size.touchControlHSm : s === "lg" ? t.size.touchControlHLg
    : s === "display" ? t.size.touchControlHLg + t.size.space2 : t.size.touchControlHMd;
const fonteDoTamanho = (t: AureaTokens, s: AureaNumberFieldSize) =>
  s === "sm" ? t.size.textSm : s === "lg" ? t.size.textLg
    : s === "display" ? t.size.text3xl : t.size.textBase;  // ADR-0050: um degrau acima da web

const folha = criarFolha((t: AureaTokens) => ({
  // 🔴 ELE ESTICAVA, E NÃO DEVIA — achado em 12/09/2026, olhando a primeira imagem da vitrine.
  //
  // O `.number-field` da web é `inline-flex` (`aurea.css:704`) e o `.number-field-group` também
  // (`:705`): os dois **ABRAÇAM o conteúdo**. A primeira versão daqui punha `flex: 1` no campo,
  // que PREENCHE — e o resultado é um campo enorme com o `−` e o `+` jogados nas pontas. Era
  // divergência do nosso próprio CSS, entregue sem declarar, e ela só apareceu quando houve
  // imagem para olhar.
  //
  // ⚠ **A saída é o eixo da referência, e não uma invenção minha:** o campo numérico dela publica
  // um eixo de largura cheia, ligado e desligado (no inventário da referência, medido em 22/08/2026).
  // Esticar ou abraçar é DECISÃO DE USO, então vira prop — com o padrão em abraçar, que é o que
  // o nosso CSS já dizia.
  // ⚠ LOTE 131 (01/12/2026) — o padrão passa a ESTICAR, como a web: nenhuma das referências fixa a largura do número
  // (8 de 9 deixam o campo ocupar a largura). Os 64 viram o MÍNIMO. O `fullWidth` continua aceito, e agora é o padrão.
  grupo: {flexDirection: "row", alignItems: "center", gap: t.size.space1,
          alignSelf: "stretch"},
  grupoLargo: {alignSelf: "stretch"},
  campo: {
    flex: 1, minWidth: t.size.space16, textAlign: "center",
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusControl),
    // A mesma correção de Android do `Input` do Lote 4 — ver `inputs.tsx:280-296`.
    paddingVertical: 0, textAlignVertical: "center",
  },
  campoLargo: {width: undefined, flex: 1, minWidth: t.size.space16},
  campoDisplay: {minWidth: t.size.space24},
  invalido: contornoDeErro(t),
  desabilitado: {opacity: t.size.opacityDisabled},
  // Item 70 (30/12/2026): o − e o + moram DENTRO da cápsula do campo, um em cada ponta, como na web
  // (`.number-field-group`). A ordem na árvore continua − , número, + (é a do leitor de tela); o `zIndex` os põe por cima
  // do campo para o toque chegar neles.
  noCampo: {position: "absolute", top: 0, bottom: 0, justifyContent: "center", zIndex: 1},
  // A alça (`.number-field-scrub` da web): um controle pequeno, cápsula, com o realce de quem está arrastando.
  alca: {width: t.size.controlHSm, height: t.size.controlHSm, ...canto(t.size.radiusControl),
         alignItems: "center", justifyContent: "center"},
  alcaArrastando: {backgroundColor: preenchimento(t, 2)},
}));

// ─────────────────────────────────────────────────────────────────────────────────────────────
// O formatador, e a volta que a web não precisou escrever
// ─────────────────────────────────────────────────────────────────────────────────────────────

const TEM_INTL = (() => {
  try { return typeof Intl !== "undefined" && typeof Intl.NumberFormat === "function"; }
  catch { return false; }
})();

/** Os separadores de um locale, derivados de um número-sonda. */
export type AureaSeparators = {decimal: string; group: string};
/** @deprecated Nome antigo do `AureaSeparators` (item 82, 30/12/2026), com o campo `grupo`. Continua valendo. */
export type AureaSeparadores = {decimal: string; grupo: string};

// A sonda é `12345.6`: ela tem separador de grupo E casa decimal, então a saída carrega os dois
// em posições conhecidas — o PRIMEIRO não-dígito é o de grupo, o ÚLTIMO é o decimal.
//
//     pt-BR  -> "12.345,6"   grupo "."   decimal ","
//     en-US  -> "12,345.6"   grupo ","   decimal "."
//     fr-FR  -> "12 345,6"   grupo U+202F (espaço estreito), decimal ","
//
// É por isso que a derivação é por SONDA e não por tabela: o espaço estreito do francês é o tipo
// de detalhe que uma tabela escrita à mão erra, e que o `formatToParts` resolveria — se ele
// existisse no iOS.
const SONDA = 12345.6;
const cacheDeSeparadores = new Map<string, AureaSeparators>();

/** Descobre o separador decimal e o de milhar do locale. Memoizado por locale. */
export function localeSeparators(locale?: string): AureaSeparators {
  const chave = locale ?? "";
  const guardado = cacheDeSeparadores.get(chave);
  if (guardado) return guardado;

  let achado: AureaSeparators = {decimal: ".", group: ","};
  if (TEM_INTL) {
    try {
      const amostra = new Intl.NumberFormat(locale).format(SONDA);
      const naoDigitos = amostra.replace(/\p{Nd}/gu, "");
      if (naoDigitos.length >= 1) {
        achado = {
          decimal: naoDigitos.slice(-1),
          group: naoDigitos.length >= 2 ? naoDigitos.slice(0, 1) : "",
        };
      }
    } catch {
      // Locale inválido, ou `Intl` presente e capenga. O padrão acima é o do `Number.prototype`,
      // que é o que a queda inteira usa.
    }
  }
  cacheDeSeparadores.set(chave, achado);
  return achado;
}

// O nome antigo devolve o mesmo objeto de antes, com o campo `grupo` e sem o `group`: quem comparava o resultado inteiro
// continua igual. Um por locale, como o outro.
const cacheDosAntigos = new WeakMap<AureaSeparators, AureaSeparadores>();

/** @deprecated Nome antigo do `localeSeparators` (item 82, 30/12/2026), com o campo `grupo`. Continua valendo. */
export function separadoresDoLocale(locale?: string): AureaSeparadores {
  const novo = localeSeparators(locale);
  let antigo = cacheDosAntigos.get(novo);
  if (!antigo) cacheDosAntigos.set(novo, antigo = {decimal: novo.decimal, grupo: novo.group});
  return antigo;
}

const cacheDeFormatos = new Map<string, Intl.NumberFormat>();

/**
 * Formata um número para EXIBIÇÃO. Nunca para o valor que o app guarda.
 *
 * ⚠ Sem `Intl`, devolve o número cru com o separador decimal do locale — **não** uma moeda
 * montada à mão. Ver a nota no topo do módulo.
 */
export function formatNumber(
  n: number, locale?: string, format?: Intl.NumberFormatOptions,
): string {
  if (TEM_INTL) {
    const chave = `${locale ?? ""}|${format ? JSON.stringify(format) : ""}`;
    try {
      let f = cacheDeFormatos.get(chave);
      if (!f) { f = new Intl.NumberFormat(locale, format); cacheDeFormatos.set(chave, f); }
      // ⚠ Sempre `number`, nunca `String(n)`: o motor não lê string como decimal (motor#1418).
      return f.format(n);
    } catch {
      // Opção que este motor não conhece. Cai para o cru em vez de derrubar a tela.
    }
  }
  const {decimal} = localeSeparators(locale);
  return String(n).replace(".", decimal);
}

/** @deprecated Nome antigo do `formatNumber` (item 82, 30/12/2026). Continua valendo. */
export const formatarNumero = formatNumber;

/**
 * Lê de volta o que a pessoa digitou. **Devolve `null` quando não há número** — e `null` não é
 * zero: um campo vazio e um campo com `0` são coisas diferentes num lançamento.
 *
 * Aceita o que a pessoa realmente digita ou cola: `R$ 1.234,50`, `1 234,50`, `-12,4`, `12.4`.
 * A regra é simples e por isso previsível — **tudo que não é dígito, sinal ou o separador
 * decimal DO LOCALE é lixo** e sai fora, inclusive o separador de milhar.
 */
export function parseNumber(texto: string, locale?: string): number | null {
  const {decimal} = localeSeparators(locale);
  const negativo = /-/.test(texto);
  // `\p{Nd}` e não `[0-9]`: o teclado de alguns locales entrega dígitos que não são ASCII, e um
  // filtro ASCII os jogaria fora em silêncio — devolvendo `null` para um número que a pessoa vê
  // na tela.
  let cru = "";
  for (const c of texto) {
    if (/\p{Nd}/u.test(c)) cru += c;
    else if (c === decimal) cru += ".";
  }
  // Duas casas decimais digitadas por engano ("1.2.3") não viram número — melhor devolver `null`
  // e deixar o campo mostrar o que era antes do que adivinhar qual ponto a pessoa quis.
  if (cru === "" || cru === ".") return null;
  if (cru.indexOf(".") !== cru.lastIndexOf(".")) return null;
  const n = Number(cru);
  if (!Number.isFinite(n)) return null;
  return negativo ? -n : n;
}

/** @deprecated Nome antigo do `parseNumber` (item 82, 30/12/2026). Continua valendo. */
export const lerNumero = parseNumber;

const prender = (n: number, min?: number, max?: number) => {
  let v = n;
  if (min != null && v < min) v = min;
  if (max != null && v > max) v = max;
  return v;
};

// O texto que o campo mostra ENQUANTO SE EDITA: o número sem grupo e sem símbolo, com o separador
// decimal do locale. É o oposto do que se mostra em repouso, e é a decisão da ADR-0024 — editar
// "R$ 1.234,50" com o cursor no meio é o defeito que uma das bibliotecas de referência filmou.
const paraEdicao = (n: number | null, locale?: string): string => {
  if (n == null) return "";
  const {decimal} = localeSeparators(locale);
  return String(n).replace(".", decimal);
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
// NumberField
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface NumberFieldProps {
  /** Controlado. `null` é **vazio**, e é diferente de `0`. */
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (v: number | null) => void;
  min?: number;
  max?: number;
  /** Quanto os botões somam e tiram. Padrão **1**. */
  step?: number;
  /**
   * As opções do `Intl.NumberFormat`. **Mesma prop, mesmo tipo e mesmo significado da web** —
   * lá elas iam para o Base UI, aqui vão para o `Intl` direto.
   *
   *     moeda    {style: "currency", currency: "BRL"}          com locale "pt-BR"
   *     medida   {maximumFractionDigits: 1}                    12,4
   *     contador nenhuma — o padrão já é o inteiro agrupado
   *
   * ⚠ **`notation: "compact"` não é aceito**, e a recusa é medida: está quebrado no motor nos
   * dois sistemas (motor#768, motor#1035). Em `__DEV__` sai aviso; em produção a opção é
   * ignorada, porque um "1,2 mi" errado numa tela de lançamento é pior que "1.234.567".
   */
  format?: Intl.NumberFormatOptions;
  /** O locale do `Intl`. Sem ele, o do aparelho. */
  locale?: string;
  disabled?: boolean;
  /** Mostra o valor e não deixa editar — os botões também somem. */
  readOnly?: boolean;
  /**
   * `sm` · `md` · `lg`, como os outros campos, e `display`: o número grande de destaque, com a
   * letra do título 2 (30). Ver `AureaNumberFieldSize`.
   */
  size?: AureaNumberFieldSize;
  /**
   * Ocupa a largura disponível. Desde o lote 131 é o que o campo já faz sem ela (como a web e as
   * referências: nenhuma fixa a largura do número); continua aceita, para quem já a passa.
   */
  fullWidth?: boolean;
  /** O nome para o leitor de tela quando não há `Field` em volta. */
  label?: string;
  placeholder?: string;
  /**
   * O teclado. Sem ele a escolha é derivada: **`decimal-pad`**, ou o teclado com sinal quando
   * `min` é negativo — porque o `decimal-pad` do iOS **não tem tecla de menos**, e um campo que
   * aceita −5 e não deixa digitá-lo é um campo quebrado.
   */
  keyboardType?: "numeric" | "decimal-pad" | "number-pad" | "numbers-and-punctuation";
  /**
   * Uma alça que muda o número arrastando, como na web — um atalho do dedo; os botões e a digitação continuam. Ela não é
   * para o leitor de tela. Registre o `dots-six-vertical`.
   */
  scrubbable?: boolean;
  /** A direção do arrasto: para a direita soma (`horizontal`, o padrão), ou para cima (`vertical`). */
  scrubDirection?: "horizontal" | "vertical";
  /** Os glifos dos botões. Registre-os, ou passe `false` para tirar os dois. */
  icons?: {increment: AureaIcon; decrement: AureaIcon} | false;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}


/**
 * O número que se digita OU se empurra de um em um.
 *
 * ```tsx
 * <Field label="Valor">
 *   <NumberField value={valor} onValueChange={setValor}
 *                format={{style: "currency", currency: "BRL"}} locale="pt-BR" />
 * </Field>
 *
 * <Field label="Horas">
 *   <NumberField value={horas} onValueChange={setHoras}
 *                format={{maximumFractionDigits: 1}} locale="pt-BR" min={0} />
 * </Field>
 *
 * <Field label="Quantidade">
 *   <NumberField value={qtd} onValueChange={setQtd} min={0} step={1} />
 * </Field>
 * ```
 *
 * ⚠ **O que sai por `onValueChange` é o número CRU, sempre.** `1234.5`, nunca `"R$ 1.234,50"`.
 * É a mesma trava da ADR-0024 — lá o motor renderiza um input escondido com o valor cru; aqui não
 * há formulário nativo para esconder nada, então o contrato É a assinatura da função.
 *
 * ⚠ **Formata no blur, e só no blur.** Enquanto o campo tem foco, ele mostra exatamente o que foi
 * digitado — essa é a decisão inteira da ADR-0024, e o teste que a cobra está no lote.
 *
 * ⚠ **`onValueChange` dispara a CADA TECLA**, com o número lido pelas regras do `locale` — "12,"
 * em pt-BR entrega `12`, "1.234,5" entrega `1234.5`, apagar tudo entrega `null`. Texto que ainda
 * não é número (só "," ou só "-") não dispara nada. **`min`/`max` NÃO prendem durante a
 * digitação**, só no blur — e se prender mudar o número, ele é emitido de novo.
 *
 * ⚠ **Com FOCO, quem manda é quem digita.** Se o pai trocar o `value` por outro número enquanto o
 * campo está sendo editado, o texto na tela **não muda** — inclusive quando o pai só devolve o
 * mesmo número que acabou de receber, que é o caso comum de um `useState` controlado. Sem foco, o
 * campo obedece ao `value` e mostra o número novo formatado, que é o que faz um campo calculado a
 * partir de outros dois funcionar.
 */
/** SEGURAR ACELERA (o lote 147, o mesmo da web): 400 ms de espera e então passos cada vez mais juntos — 150 ms, × 0,86 a cada
 *  um, até 40. */
const SEGURAR = {espera: 400, primeiro: 150, fator: 0.86, maisRapido: 40};
/** O pico da mola (em unidades) para cada unidade de velocidade de partida — para o número forçar exatamente o que se quer. */
function picoDaMola({stiffness: k, damping: c, mass: m}: {stiffness: number; damping: number; mass: number}) {
  const w0 = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)), wd = w0 * Math.sqrt(Math.max(1e-6, 1 - z * z));
  const tp = Math.atan(wd / (z * w0)) / wd;
  return Math.exp(-z * w0 * tp) * Math.sin(wd * tp) / wd;
}

export function NumberField({
  value, defaultValue, onValueChange, min, max, step = 1, format, locale,
  disabled, readOnly, size, fullWidth = false, label, placeholder, keyboardType,
  icons = {increment: "plus", decrement: "minus"}, scrubbable, scrubDirection = "horizontal", style, testID,
}: NumberFieldProps) {
  const t = useAureaTokens();
  // ADR-0078: dentro de uma superfície branca o campo volta ao cinza.
  const naSuperficie = useNaSuperficie();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  const peleDaMarca = usePeleSobreAMarca();
  const strings = useAureaStrings();
  const campo = useCampo();
  const tam: AureaNumberFieldSize = size ?? campo?.size ?? "md";
  const tamDoBotao: AureaFieldSize = tam === "display" ? "lg" : tam;
  const inativo = disabled ?? campo?.disabled;

  const [interno, setInterno] = React.useState<number | null>(defaultValue ?? null);
  const numero = value !== undefined ? value : interno;

  // `null` = o campo está em repouso e mostra o FORMATADO. Uma string = está sendo editado, e a
  // string é literalmente o que foi digitado. Os dois estados não se misturam, e é isso que faz
  // "digitar não é interrompido" ser verdade em vez de intenção.
  const [emEdicao, setEmEdicao] = React.useState<string | null>(null);

  if (__DEV__ && format && (format as {notation?: string}).notation === "compact") {
    console.warn(
      "Aurea NumberField: `notation: \"compact\"` está quebrado no motor nos dois sistemas " +
      "(motor#768, motor#1035) e por isso é ignorado. Formate o número no app se precisar de " +
      "\"1,2 mi\" — e teste em aparelho, não no simulador.");
  }
  const formatoSeguro = React.useMemo(() => {
    if (!format || (format as {notation?: string}).notation !== "compact") return format;
    const {notation: _fora, compactDisplay: _fora2, ...resto} = format as Intl.NumberFormatOptions
      & {notation?: string; compactDisplay?: string};
    return resto as Intl.NumberFormatOptions;
  }, [format]);

  // Com `Form errors`, mudar o valor limpa a frase do campo (o `Field name`).
  const mexeu = useAvisoDeMudanca(value);
  const emitir = React.useCallback((n: number | null) => {
    if (value === undefined) setInterno(n);
    if (n !== numero) mexeu();
    onValueChange?.(n);
  }, [value, numero, mexeu, onValueChange]);

  const mostrar = emEdicao != null
    ? emEdicao
    : numero == null ? "" : formatarNumero(numero, locale, formatoSeguro);

  const confirmar = React.useCallback(() => {
    if (emEdicao == null) return;
    const lido = lerNumero(emEdicao, locale);
    setEmEdicao(null);
    // Texto ilegível devolve o valor de antes — o campo volta a mostrar o formatado, e nada se
    // perde. Apagar tudo, que é diferente, devolve `null`.
    if (lido == null) { if (emEdicao.trim() === "") emitir(null); return; }
    // ⚠ **Só aqui é que `min`/`max` prendem**, e é no blur de propósito — ver `digitar` abaixo.
    // Se prender mudou o número, o pai recebe o preso: quem ouviu "1" durante a digitação precisa
    // ouvir o "10" final, senão fica com um valor que o campo não mostra mais.
    emitir(prender(lido, min, max));
  }, [emEdicao, locale, emitir, min, max]);

  // 🔴 CADA TECLA ENTREGA O NÚMERO — e isto é conserto de defeito que GRAVA DADO ERRADO, não
  // refinamento. Achado pelo consumidor em aparelho, 19/09/2026.
  //
  // Antes, `onChangeText` só guardava o texto aqui dentro e o pai só era avisado no blur. Num
  // cartão com o campo e o botão de confirmar lado a lado, o `Screen` tem
  // `keyboardShouldPersistTaps="handled"` (`screen.tsx:154`) — então o toque no botão CHEGA ao
  // botão sem passar pelo blur. O `onPress` roda com o valor ANTIGO.
  //
  // ⚠ **A cara disso na tela é "o campo está vazio"**, e o dano real é maior e mudo: num
  // formulário que corrige um número já salvo, tocar em Salvar com o teclado aberto regrava o
  // número velho, sem erro e sem aviso.
  //
  // O que NÃO muda com isto, e é a ADR-0024 inteira: o campo continua mostrando o que foi
  // digitado enquanto tem foco (`emEdicao` é quem manda em `mostrar`), e continua formatando só
  // no blur. **Digitar nunca é interrompido** — nem pelo formato, nem pelo eco do pai: enquanto
  // `emEdicao` não é `null`, nada que venha por `value` reescreve o texto.
  const digitar = React.useCallback((texto: string) => {
    setEmEdicao(texto);
    const lido = lerNumero(texto, locale);
    // Apagar tudo é VAZIO, que é diferente de ilegível: o vazio é uma intenção e vira `null`.
    if (lido == null) { if (texto.trim() === "") emitir(null); return; }
    // ⚠ **NÃO prende aqui.** Com `min={10}`, prender durante a digitação faria o "1" virar 10 na
    // cara de quem ainda ia digitar o "5" de 15 — o campo escreveria por cima da pessoa. Prender
    // é do blur, e só.
    emitir(lido);
  }, [locale, emitir]);

  // OS ALGARISMOS ROLAM (o lote 135): quando os botões mudam o número com o campo SEM foco, uma camada por cima do campo
  // desenha o rolo (o `NumeroQueRola`), com a mesma letra, e o texto do campo fica transparente só durante o rolo. Digitar
  // nunca rola. O leitor de tela ouve o campo, que não muda. Com "menos movimento", nada rola.
  const reduzir = useReduceMotion();
  const [rolo, setRolo] = React.useState<string | null>(null);
  const pedido = React.useRef<string | null>(null);
  const caixaDoCampo = React.useRef<LayoutRectangle | null>(null);

  const empurrar = React.useCallback((direcao: 1 | -1) => {
    // Se o campo está sendo editado, o que vale é o que está escrito — empurrar por cima do valor
    // antigo descartaria a digitação em silêncio.
    const base = emEdicao != null ? (lerNumero(emEdicao, locale) ?? 0) : (numero ?? 0);
    if (emEdicao == null && reduzir === false && caixaDoCampo.current) pedido.current = rolo ?? mostrar;
    setEmEdicao(null);
    emitir(prender(base + direcao * step, min, max));
  }, [emEdicao, numero, locale, emitir, step, min, max, reduzir, rolo, mostrar]);
  React.useLayoutEffect(() => {
    const de = pedido.current; pedido.current = null;
    if (de == null) return;
    if (rolo != null) { if (mostrar !== rolo) setRolo(mostrar); return; }
    if (!de || !mostrar || de === mostrar) return;
    // o rolo nasce com o texto de antes e, no quadro seguinte, recebe o novo: é a troca que ele anima
    setRolo(de);
    requestAnimationFrame(() => setRolo((r) => (r == null ? r : mostrar)));
  }, [mostrar]);

  const tecladoPadrao: NumberFieldProps["keyboardType"] =
    min != null && min < 0
      ? (Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric")
      : "decimal-pad";

  const noLimite = (direcao: 1 | -1) => {
    const base = numero ?? 0;
    return direcao === 1 ? (max != null && base >= max) : (min != null && base <= min);
  };

  // O NÚMERO FORÇA NO LIMITE (o lote 147, o mesmo da web): o segurar que chega ao limite empurra o número um `space1` para o
  // lado do toque — o + para cima, o − para baixo — e ele volta com a mola firme; empurrões seguidos (até 0,7 s um do
  // outro) vão um pouco mais longe, até o dobro. Por cima do campo, a mesma camada do rolo (o texto do campo fica
  // transparente só nesse instante). O botão do limite continua desligado: o toque não chega nele. Menos movimento: nada.
  const deslocar = React.useRef(new Animated.Value(0)).current;
  const [forcando, setForcando] = React.useState(false);
  const empurroes = React.useRef({lado: 0, quando: 0, n: 0});
  const forcar = (lado: 1 | -1) => {
    if (reduzir !== false || !caixaDoCampo.current) return;
    const agora = Date.now(), e = empurroes.current;
    e.n = e.lado === lado && agora - e.quando < 700 ? e.n + 1 : 1; e.lado = lado; e.quando = agora;
    const alvo = t.size.space1 * Math.min(2, 1 + (e.n - 1) * 0.25);
    setForcando(true);
    deslocar.stopAnimation(); deslocar.setValue(0);
    Animated.spring(deslocar, {toValue: 0, velocity: -lado * alvo / picoDaMola(t.spring.springFirm), ...t.spring.springFirm,
      restDisplacementThreshold: 0.01, restSpeedThreshold: 0.05, useNativeDriver: driverNativo()})
      .start(({finished}) => { if (finished) setForcando(false); });
  };

  // SEGURAR ACELERA (o lote 147): o toque rápido continua um passo só (no soltar, como sempre); segurando, depois da espera
  // os passos se repetem cada vez mais juntos. Quem repete é o relógio, que lê o número de AGORA (as referências abaixo):
  // chegando ao limite, o número força e o relógio para.
  const segurar = React.useRef<{relogio: ReturnType<typeof setTimeout> | null; n: number; repetiu: boolean}>({relogio: null, n: 0, repetiu: false});
  const agora = React.useRef({empurrar, noLimite, forcar}); agora.current = {empurrar, noLimite, forcar};
  const pararDeSegurar = () => { const g = segurar.current; if (g.relogio != null) clearTimeout(g.relogio); g.relogio = null; };
  React.useEffect(() => pararDeSegurar, []);
  const comecarASegurar = (lado: 1 | -1) => {
    pararDeSegurar();
    const g = segurar.current; g.n = 0; g.repetiu = false;
    const proximo = (espera: number) => {
      g.relogio = setTimeout(() => {
        if (agora.current.noLimite(lado)) { if (g.repetiu) agora.current.forcar(lado); pararDeSegurar(); return; }
        g.repetiu = true; agora.current.empurrar(lado);
        proximo(Math.max(SEGURAR.maisRapido, SEGURAR.primeiro * SEGURAR.fator ** g.n++));
      }, espera);
    };
    proximo(SEGURAR.espera);
  };
  const tocar = (lado: 1 | -1) => { if (segurar.current.repetiu) { segurar.current.repetiu = false; return; } empurrar(lado); };

  // A ALÇA DE ARRASTO (leva 9, a da web): o mesmo passo do motor da web — a cada 2 de dedo, o número anda o tanto que o
  // dedo andou. O número de AGORA mora numa referência: dois movimentos podem chegar antes de a tela se redesenhar.
  const comAlca = !!scrubbable && !readOnly;
  const [arrastando, setArrastando] = React.useState(false);
  const arraste = React.useRef({valor: 0, antes: 0, soma: 0});
  const doArraste = React.useRef({base: 0, emitir, step, min, max, inativo, vertical: false});
  doArraste.current = {base: emEdicao != null ? (lerNumero(emEdicao, locale) ?? 0) : (numero ?? 0), emitir, step, min, max,
    inativo: !!inativo, vertical: scrubDirection === "vertical"};
  const gesto = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !doArraste.current.inativo,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => {
      arraste.current = {valor: doArraste.current.base, antes: 0, soma: 0};
      setEmEdicao(null);
      setArrastando(true);
    },
    onPanResponderMove: (_, g) => {
      const d = doArraste.current, a = arraste.current;
      const ate = d.vertical ? -g.dy : g.dx;
      const andou = ate - a.antes;
      a.antes = ate; a.soma += andou;
      if (Math.abs(a.soma) < 2) return;
      const passos = Math.round(andou) || Math.sign(a.soma);
      a.soma = 0;
      const n = prender(a.valor + passos * d.step, d.min, d.max);
      if (n === a.valor) return;
      a.valor = n;
      d.emitir(n);
    },
    onPanResponderRelease: () => setArrastando(false),
    onPanResponderTerminate: () => setArrastando(false),
  }), []);

  const mostrarBotoes = icons !== false && !readOnly;
  // Item 70: quanto cada ponta ocupa — o botão (a área de toque dele, pelo menos 44) mais a folga da ponta. Item 71: a
  // folga é a que põe o ícone do − e do + a 16 da borda, como o ícone da ponta nos outros campos.
  const ladoDoBotao = Math.max(alturaDoTamanho(t, tamDoBotao), t.size.targetMin);
  const folgaDaPonta = recuoDoBotaoNaPonta(t, 0);
  const ponta = ladoDoBotao + folgaDaPonta;
  // A alça fica antes do −, como na web. O desenho é o do controle pequeno; o toque passa dele até o mínimo.
  const ladoDaAlca = comAlca ? t.size.controlHSm : 0;
  const alemDaAlca = Math.max(0, (t.size.targetMin - t.size.controlHSm) / 2);

  // 🔴 ACHADO PELA REFERÊNCIA, e não por mim — 12/09/2026. O inventário da referência que já
  // morava no repositório (medido em 22/08 sobre o pacote dela) lista os estados
  // do campo numérico dela:
  //
  //     disabled · focus-visible · FOCUS-WITHIN · hovered · invalid · pressed
  //
  // Este componente nasceu **sem estado de foco nenhum** — e era o ÚNICO campo de texto do pacote
  // sem ele: o `Input` do Lote 4 marca (`inputs.tsx:344`), o `Textarea` herda, o `SearchField`
  // marca (`busca.tsx:520`). Inconsistência dentro da própria biblioteca, e invisível em teste
  // até alguém comparar com uma referência.
  //
  // ⚠ A borda (foco, erro) vai no CAMPO, e é ele a cápsula inteira: desde o item 70 (30/12/2026) os dois botões moram
  // dentro dele, por cima, como na web (`.number-field-group`, que hoje é a cápsula) — ~~com os dois botões FORA dela~~.
  const [focado, setFocado] = React.useState(false);

  return (
    <View testID={testID}
          style={[s.grupo, fullWidth && s.grupoLargo, inativo && s.desabilitado, style]}>
      {comAlca && (
        <View style={[s.noCampo, {start: folgaDaPonta}]} pointerEvents="box-none">
          <View {...gesto.panHandlers} hitSlop={alemDaAlca}
                testID={testID ? `${testID}-alca` : undefined}
                accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
                style={[s.alca, arrastando && s.alcaArrastando, inativo && s.desabilitado]}>
            <Icon name="dots-six-vertical" size="sm" color={peleDaMarca?.color ?? t.color.mutedForeground} />
          </View>
        </View>
      )}
      {mostrarBotoes && (
        <View style={[s.noCampo, {start: folgaDaPonta + ladoDaAlca}]}>
          <IconButton
            name={icons.decrement} label={strings.decrement} appearance="ghost" size={tamDoBotao}
            disabled={inativo || noLimite(-1)}
            onPressIn={() => comecarASegurar(-1)} onPressOut={pararDeSegurar}
            onPress={() => tocar(-1)}
            testID={testID ? `${testID}-menos` : undefined} />
        </View>
      )}
      <TextInput
        testID={testID ? `${testID}-campo` : undefined}
        value={mostrar}
        onChangeText={digitar}
        onFocus={() => { setRolo(null); setFocado(true); setEmEdicao(paraEdicao(numero, locale)); }}
        onLayout={(e) => { caixaDoCampo.current = e.nativeEvent.layout; }}
        onBlur={() => { setFocado(false); confirmar(); }}
        editable={!inativo && !readOnly}
        placeholder={placeholder}
        placeholderTextColor={peleDaMarca?.color ?? t.color.subtleForeground}
        keyboardType={keyboardType ?? tecladoPadrao}
        // O nome vem do `Field`, como em todo controle deste pacote — e `label` cobre quem usa o
        // campo solto. Sem um dos dois, é um nó anônimo para o leitor de tela.
        accessibilityLabel={label ?? campo?.label}
        accessibilityHint={campo?.hint}
        {...estadoAcessivel({disabled: !!inativo})}
        aria-invalid={campo?.invalido}
        style={[
          s.campo,
          fundoDeCampo(t, naSuperficie, maisContraste),
          tam === "display" && s.campoDisplay,
          fullWidth && s.campoLargo,
          // Item 70: o número fica entre os dois botões; o mínimo de sempre continua valendo para o NÚMERO.
          mostrarBotoes && {paddingHorizontal: ponta,
            minWidth: (tam === "display" ? t.size.space24 : t.size.space16) + 2 * ponta},
          comAlca && {paddingStart: (mostrarBotoes ? ponta : folgaDaPonta) + ladoDaAlca},
          {height: alturaDoTamanho(t, tam), fontSize: fonteDoTamanho(t, tam),
           fontFamily: t.font.ui[tam === "display" ? 600 : 400], color: t.color.foreground},
          campo?.invalido && s.invalido,
          // A ORDEM IMPORTA e é a mesma do `Input` do Lote 4: o inválido vem antes, o foco
          // depois. Um campo inválido que está sendo corrigido tem de mostrar que está ativo —
          // invertendo, a pessoa digita sem pista nenhuma de onde o teclado está batendo.
          focado && bordaDeFoco(t, maisContraste),
          focado && campo?.invalido && s.invalido,  // ADR-0094: focado, o erro continua vermelho (como o anel vermelho da web).
          // 🔴 E DENTRO DO CARTÃO DA MARCA A TINTA VENCE OS DOIS — `usePeleSobreAMarca` tem os
          // números: sobre o amarelo o inválido mede 1,86 e o foco do tema escuro mede 1,00.
          // O foco continua existindo, por espessura.
          peleDaMarca,
          peleDaMarca && focado && {borderWidth: t.size.borderWidth * 2},
          // No navegador o foco é a borda: o anel da web sairia por fora, com duas linhas (0.55.0).
          semAnelDaWeb(),
          (rolo != null || forcando) && {color: "transparent"},
        ]}
      />
      {(rolo != null || forcando) && caixaDoCampo.current && (() => {
        const c = caixaDoCampo.current!;
        const fonte = fonteDoTamanho(t, tam);
        const linha = Math.round(fonte * t.size.leadingNormal);
        const letra = (x: string) => <TextoRN style={{fontSize: fonte, lineHeight: linha, fontFamily: t.font.ui[tam === "display" ? 600 : 400],
          color: peleDaMarca?.color ?? t.color.foreground}}>{x}</TextoRN>;
        return (
          <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
                style={{position: "absolute", left: c.x, top: c.y, width: c.width, height: c.height, alignItems: "center", justifyContent: "center", overflow: "hidden"}}>
            <Animated.View style={{transform: [{translateY: deslocar}]}}>
              {rolo != null ? <NumeroQueRola linha={linha} aoTerminar={() => setRolo(null)} render={letra}>{rolo}</NumeroQueRola> : letra(mostrar)}
            </Animated.View>
          </View>
        );
      })()}
      {mostrarBotoes && (
        <View style={[s.noCampo, {end: folgaDaPonta}]}>
          <IconButton
            name={icons.increment} label={strings.increment} appearance="ghost" size={tamDoBotao}
            disabled={inativo || noLimite(1)}
            onPressIn={() => comecarASegurar(1)} onPressOut={pararDeSegurar}
            onPress={() => tocar(1)}
            testID={testID ? `${testID}-mais` : undefined} />
        </View>
      )}
    </View>
  );
}
