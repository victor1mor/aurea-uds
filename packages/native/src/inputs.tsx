// Aurea nativo — a categoria **Inputs**: `Field`, `Label`, `Input`, `Textarea`, `Select`,
// `Switch`, `Checkbox`, `Radio`, `SegmentedControl` e `Form`.
//
// Lote 4 do `NATIVE.md` §5.5 — o coração do app do consumidor: *dois formulários curtos, um
// diário e um periódico*, com **teclado numérico automático** nos campos de medida e moeda (§5.1).
//
// ── UMA CORREÇÃO ANTES DE TUDO, E ELA MUDA O TAMANHO DESTE LOTE ──────────────────────────────
// O `NATIVE.md` §5.5 diz *"sete destes são Base UI na web — este é o lote caro"*, e o `CLAUDE.md`
// repetiu. **Medido em 08/09/2026, são DOIS de dez:**
//
//     Form              -> @base-ui/react
//     SegmentedControl  -> @base-ui/react/radio-group
//     os outros oito    -> engine: null
//
// De onde veio o sete: a §5.2.4 lista a **família de campo** do Base UI inteira — Form, Field,
// Combobox, NumberField, OTPField, RadioGroup, SegmentedControl. Quatro daqueles **não estão
// neste lote**, e o `Field` da Aurea não declara motor. O número certo era da família, não do
// lote, e a frase misturou os dois.
//
// Isso não torna o lote fácil — só torna caro por outro motivo, que é o de verdade: **a ligação
// rótulo↔controle da web não existe aqui.** Ver o `Field`, abaixo.
//
// ── O QUE FOI MEDIDO, COM A LINHA ────────────────────────────────────────────────────────────
//   .field         aurea.css:672   coluna, gap 7
//   .label         :683            linha, space-between, gap 12, textSm, weightSemibold
//   .input/.select :685            altura de controle, padding-inline 13, borda borderStrong
//   .textarea      :694            minH 104, padding-block space-3, raio LG (não o de controle)
//   .select        :696            seta desenhada como imagem de fundo, padding-end 38
//   as três medidas:831-832        sm -> controlHSm/textXs/space-3 · lg -> controlHLg/textBase/space-4
//   .form          :861            grade com gap space-5
//   .field-error   :862            danger-400, textXs
//   .checkbox/.radio :863          linha, alinhada no TOPO, gap 9
//   .control-mark  :871            METADE da altura de controle, borda borderStrong, fundo fieldBg
//   o visto        :877            8×4 com borda esquerda+baixo, girado -45°
//   o ponto        :878            8×8 redondo
//   .switch-track  :882            largura h×7/6, altura h×2/3, raio 999, fundo muted
//   o polegar      :894            inset 3, lado = 100% − space-1 − space-05, redondo
//   .segmented     :922            linha, gap 3, padding 3, minH controlHMd, fundo muted
//
// ── 0.32.0: A ESCALA DE TOQUE (aprovada pelo Victor: "sim, aprovo a escala de 48 no nativo") ────
// Os campos e controles deste arquivo deixam a altura da web (32 · 36 · 40) e passam à do pacote
// nativo da referência: `touchControlH*`, 40 · 48 · 56 no confortável. As medidas de cada peça
// estão ao lado dela. O `SegmentedControl` fica na escala da web — não é desta frente.
import * as React from "react";
import {
  Animated, Easing, KeyboardAvoidingView as KeyboardAvoidingViewRN, Modal, Platform, Pressable,
  ScrollView, TextInput, View,
  type KeyboardTypeOptions, type LayoutChangeEvent, type PressableProps, type StyleProp, type TextInputProps, type TextStyle,
  type ViewProps, type ViewStyle,
} from "react-native";
import Svg, {Path} from "react-native-svg";
import {larguraPedida, type AureaWidth, juntarAvisos, canto, cantosDeCima, criarFolha, estadoAcessivel, peleDoCartao, peleDoCartaoEscolhido, preenchimento, fundoDeCampo, bordaDeFoco, dentroDaBorda, semAnelDaWeb, marcaDoControle, aroDoEstilo, peleDoSegmento, marcaDoEstilo, contornoDeErro, acentoDoTom} from "./estilos.js";
import {useFundoEmVolta, useNaSuperficie} from "./superficie.js";
import {useMaisContraste} from "./contraste.js";
import {marcaHC, useRegraDoAltoContraste} from "./altocontraste.js";
import {FilaRolante, type AureaFilaJustify} from "./rolagem.js";
import {IconButton} from "./actions.js";
import {Badge, LETRA_DO_SELO} from "./display.js";
import {Icon, type AureaIconRegistry, type AureaIcon} from "./icon.js";
import {useReduceMotion, driverNativo} from "./movimento.js";
import {useAlturaQueAbre, useMarcaQueEntra, useMarcaQueSai, useSobeQuandoEscolhido, NumeroQueRola, animarMola} from "./vida.js";
import {IndicadorQueDesliza, useFilaQueDesliza} from "./deslize.js";
import {RecuoDaFolha} from "./screen.js";
import {Text} from "./text.js";
import {useAureaStrings, useAureaTokens, useTokensDoApp, usePeleSobreAMarca, ForaDaMarca} from "./theme.js";
import type {AureaTokens} from "./tokens.js";

export type AureaFieldSize = "sm" | "md" | "lg";

// `alturaDoTamanho` e `respiroDoTamanho` saem do arquivo (não do pacote) desde 02/10/2026: o
// `FileInput` (R-21) desenha um gatilho com a medida do campo, e copiar os números para lá é o
// defeito que o `CLAUDE.md` nomeia.
// 0.32.0: a altura é a de TOQUE (40 · 48 · 56; a do campo da referência é 48), e anda com a
// densidade como a da web andava.
export const alturaDoTamanho = (t: AureaTokens, s: AureaFieldSize) =>
  s === "sm" ? t.size.touchControlHSm : s === "lg" ? t.size.touchControlHLg : t.size.touchControlHMd;
const fonteDoTamanho = (t: AureaTokens, s: AureaFieldSize) =>
  s === "sm" ? t.size.textSm : s === "lg" ? t.size.textLg : t.size.textBase;  // ADR-0050: um degrau acima da web
// 0.32.0: o `md` é o 12 do campo da referência (`space3`). Era 13, o `padding-inline` cru do
// `.input` da web, que não tinha token.
export const respiroDoTamanho = (t: AureaTokens, s: AureaFieldSize) =>
  s === "lg" ? t.size.space4 : t.size.space3;
// Item 71 (30/12/2026): o texto começa no mesmo lugar em TODO campo (o `respiroDoTamanho`: 12, e 16 no `lg`, como na web;
// o `Select` e o `Combobox` começavam a 16 no `md`), e o ícone da ponta fica a 16 em todos — onde o botão redondo de toque
// (44, com o ícone 14 para dentro dele) fica quase por igual em cima, embaixo e na ponta.
export const PONTA_DO_ICONE = (t: AureaTokens) => t.size.space4;
/** O recheio do lado em que o campo termina num botão redondo (olho, limpar, remover): o ícone dele cai nos 16. */
export const recuoDoBotaoNaPonta = (t: AureaTokens, borda: number) =>
  PONTA_DO_ICONE(t) - (t.size.targetMin - t.size.iconSm) / 2 - borda;

const folha = criarFolha((t: AureaTokens) => ({
  // Lote 131 (01/12/2026): do rótulo ao campo, 8 — era 7, sem token; o mesmo da web.
  campo: {gap: t.size.space2},
  rotulo: {flexDirection: "row", justifyContent: "space-between", gap: t.size.space3},
  nomeObrigatorio: {flexDirection: "row", alignItems: "flex-start", flexShrink: 1, columnGap: t.size.space05},
  nomeQueQuebra: {flexShrink: 1},
  caixa: {
    width: "100%", minWidth: 0,
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusControl),
    color: t.color.foreground,
  },
  // O `.textarea` é o único da família com raio LG em vez do de controle: uma caixa alta em
  // pílula viraria uma cápsula, e o CSS já decidiu isso (`aurea.css:694`).
  // 0.32.0: a caixa alta da referência — 128 de altura (era 104) e 8 em cima e embaixo (era 12).
  areaDeTexto: {minHeight: t.size.space24 + t.size.space8, paddingVertical: dentroDaBorda(t, t.size.space2),
                ...canto(t.size.radiusLg)},
  invalido: contornoDeErro(t),
  desabilitado: {opacity: t.size.opacityDisabled},

  // O GRUPO é a mesma caixa do campo virada em LINHA, e os números são os mesmos: mesma borda,
  // mesmo raio de controle, mesmo fundo. A altura e o respiro horizontal entram por tamanho, como
  // no `Input`, porque é o grupo que passa a desenhar a caixa quando existe um.
  grupo: {
    flexDirection: "row", alignItems: "center", width: "100%", minWidth: 0,
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusControl),
    // Item 63: do ícone (ou do texto do adorno) ao que se escreve, 12, como na web.
    gap: t.size.space3,
  },
  // Dentro do grupo o campo perde a caixa e vira só o texto — a borda passou a ser do grupo.
  // ⚠ As DUAS últimas linhas continuam obrigatórias: são o conserto de Android de 09/09/2026
  // (`paddingVertical: 0` desliga a injeção do tema, `textAlignVertical` tira o texto do topo).
  // É o mesmo par que o `campoDeTexto` do `busca.tsx` carrega pela mesma razão.
  campoNoGrupo: {flex: 1, minWidth: 0, paddingVertical: 0, textAlignVertical: "center"},
  encaixe: {flexDirection: "row", alignItems: "center", flexShrink: 0, gap: t.size.space1},

  marcaBase: {
    alignItems: "center", justifyContent: "center",
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    backgroundColor: preenchimento(t, 3),
  },
  // E5: a marca no MEIO da altura do texto, como a referência. Era `flex-start` com um
  // `marginTop: 1` fixo, e a bolinha ficava presa no topo do rótulo.
  // 0.32.0: 12 entre a marca e o texto, o vão do campo de controle da referência (era 9).
  linhaDeControle: {flexDirection: "row", alignItems: "center", gap: t.size.space3},
  // CHK-01: o item do `RadioGroup variant="card"` — a pele do `Card` (`estilos.ts`), com a marca
  // no alto, na linha do título.
  itemCartao: {...peleDoCartao(t), alignItems: "flex-start"},
  itemCartaoEscolhido: peleDoCartaoEscolhido(t),
  linhaNoTopo: {alignItems: "flex-start"},

  trilho: {...canto(t.size.radiusFull), backgroundColor: preenchimento(t, 3),
           borderWidth: t.size.borderWidth, borderColor: "transparent", justifyContent: "center"},
  // 0.32.0: a 2 da borda de FORA, como a bolinha da referência — o `left` conta de dentro da borda
  // do trilho, então é `space05 − borderWidth` (1), a mesma conta do `.switch-track:after` da web.
  polegar: {position: "absolute", left: t.size.space05 - t.size.borderWidth, ...canto(t.size.radiusFull)},

  segmentada: {
    flexDirection: "row", alignSelf: "flex-start", gap: 3, padding: dentroDaBorda(t, t.size.space1),
    minHeight: t.size.controlHMd, ...canto(t.size.radiusControl),
    backgroundColor: t.color.muted, borderWidth: t.size.borderWidth, borderColor: "transparent",
  },
  // 🔴 A5 (06/10/2026): ERA `flex: 1`, E NO NAVEGADOR ISSO QUEBRAVA O RÓTULO EM DUAS LINHAS.
  // O `react-native-web` passa `flex: 1` cru para o CSS, que é `1 1 0%`: a largura do texto é
  // repartida em partes IGUAIS, e o rótulo maior não cabe na parte dele ("3.000 km" com 77). No
  // aparelho não quebrava — medido no Yoga oficial, com e sem `flex: 1`, o segmento fica do
  // tamanho do texto —, mas lá o `flex` também não fazia nada: a cápsula ficava com 245 de 343.
  // Agora o segmento é do tamanho do rótulo, como a aba do `Tabs` e o `.segmented button` da web.
  // Ocupar a linha é pedido explícito: `fullWidth`, abaixo.
  segmento: {alignItems: "center", justifyContent: "center",
             paddingHorizontal: 14, ...canto(t.size.radiusControl)},
  // `fullWidth`: o segmento CRESCE a partir do rótulo (base `auto`) e nunca encolhe abaixo dele.
  // É como o grupo de botões alternáveis da referência ocupa a linha, com uma diferença declarada: lá é
  // `flex: 1`, e o CSS segura o mínimo do texto sozinho (`min-width: auto`). O Yoga não tem esse
  // mínimo, e base zero repartiria igual de novo — o defeito acima. Com base `auto`, os segmentos
  // ficam de larguras parecidas, não iguais. Simulado no Yoga: 343 de 343, sem quebrar.
  segmentoCheio: {flexGrow: 1, flexShrink: 0, flexBasis: "auto"},
  // Deitada (o lote 145): o fundo cinza como o das abas em cápsula — sem borda, 4 dos lados e nada em cima e embaixo; a
  // folga do toque está DENTRO de cada opção (ver o componente).
  segmentadaDeToque: {borderWidth: 0, paddingVertical: 0, paddingHorizontal: t.size.space1},
  segmentadaCheia: {flexGrow: 1},
  // A CÁPSULA ESCOLHIDA é o AMARELO DA MARCA, como o botão primário (decisão do Victor, 24/10/2026, vendo as duas formas
  // desenhadas: *"O amarelo por trás, como o botão, na barra de baixo e na aba escolhida."*) — o nome vai na tinta do botão
  // (`primaryForeground`), e saem a sombra e o fio amarelo de baixo, que no amarelo não se veriam. ~~Era o `segment` com a
  // sombra pequena (ADR-0059) e o fio amarelo, com o nome na mistura marrom da web.~~ É um `Pressable`, que existe desde a
  // montagem: a regra do canto no Android (`native-capsula-android.test.tsx`) não o pega.
  segmentoAtivo: {backgroundColor: t.color.primary},
  // O `dot` (ADR-0084): o ponto de 6 (`space1` + `space05`) antes do nome, a 8 dele (`space2`) — na web a proposta dizia 7.
  segmentoComPonto: {flexDirection: "row", alignItems: "center", gap: t.size.space2},
  pontoDoSegmento: {width: t.size.space1 + t.size.space05, height: t.size.space1 + t.size.space05,
                    ...canto(t.size.radiusFull), backgroundColor: "transparent"},

  // Lote 131 (01/12/2026): de um campo ao outro, 16 (era 20) — o mesmo da web.
  formulario: {gap: t.size.space4},

  // A folha do `Select`: no RN não existe `<select>`, então a lista é um `Modal` — que é
  // exatamente o "motor novo sobre `Modal`" que a §5.2.4 previu.
  fundoDaLista: {flex: 1, justifyContent: "flex-end", backgroundColor: "#00000080"},
  fundoDeToque: {position: "absolute", top: 0, right: 0, bottom: 0, left: 0},
  lista: {
    maxHeight: "60%", paddingVertical: dentroDaBorda(t, t.size.space2),
    // HER-03 (ADR-0058): a folha que sobe de baixo tem 32, como a `BottomSheet`.
    ...cantosDeCima(t.size.radiusSheet),
    backgroundColor: t.color.popover, borderWidth: t.size.borderWidth, borderColor: "transparent",
  },
  // 0.32.0: a opção da lista da referência — 12 em cima e embaixo, 8 dos lados, 8 entre o rótulo e
  // o indicador. Com a linha de 24 do rótulo dá 48, a altura de toque (era `controlHLg`, 40).
  // Item 63: o texto a 16 da borda, como na lista da web (a borda transparente da folha conta 1).
  opcao: {minHeight: t.size.touchControlHMd, flexDirection: "row", alignItems: "center",
          gap: t.size.space2, paddingVertical: t.size.space3, paddingHorizontal: dentroDaBorda(t, t.size.space4)},
  // O indicador da escolhida: a caixa de 20 (`iconMd`) com o `check` de 16 no meio, como o da
  // referência e a coluna `.combobox-check` da web.
  indicador: {width: t.size.iconMd, height: t.size.iconMd, alignItems: "center", justifyContent: "center"},
}));

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Field — e a tradução que decidiu o lote
//
// ⚠ **A MAIOR PARTE DO `Field` DA WEB NÃO ATRAVESSA, e o motivo não é escolha.** Lá ele existe
// para resolver UM problema: ligar o `<label>` ao controle por `htmlFor`/`id`. O fonte tem
// `useId`, detecção de elemento rotulável, três casos de "não dono" achados por gate, e a queda
// para `role="group"` quando o filho não pode receber a ligação.
//
// **No React Native não há `id`, não há `htmlFor` e não há `<label>`.** O nome de um controle é
// uma STRING nele mesmo (`accessibilityLabel`), e não uma referência a outro nó.
//
// Então o `Field` daqui faz o que sobra, e é bastante: desenha rótulo, dica e erro na ordem
// certa, e **empurra o nome, a dica e o estado de inválido para o controle lá dentro** por
// contexto. Sem isso, cada campo do app repetiria `accessibilityLabel` à mão — e é assim que
// metade dos formulários fica sem nome para quem usa leitor de tela.
// ─────────────────────────────────────────────────────────────────────────────────────────────

type ContextoDeCampo = {
  label?: string;
  hint?: string;
  invalid: boolean;
  /** @deprecated Nome antigo do `invalid` (item 82, 30/12/2026). Continua valendo. */
  invalido: boolean;
  disabled?: boolean;
  size: AureaFieldSize;
};
const CampoCtx = React.createContext<ContextoDeCampo | null>(null);

// ─────────────────────────────────────────────────────────────────────────────────────────────
// OS ERROS DO `Form` (a leva 9, 01/01/2027) — o `errors` e o `name` da web, sem o envio dela.
//
// O `Form errors` guarda a frase de cada `name`; o `Field name` a mostra. Como na web, a frase SOME quando a pessoa muda o
// valor daquele campo, e volta quando o app manda um objeto `errors` novo — o motor da web também compara o objeto.
// Nada envia o formulário no telefone: `onSubmit` ficou de fora, e o `name` dos controles também (não há envio para ele).
// ─────────────────────────────────────────────────────────────────────────────────────────────
type ErrosDoForm = Record<string, string | string[]>;
const ErrosDoFormCtx = React.createContext<{frases: (nome: string) => string[]; errors?: ErrosDoForm;
  limpar: (de: ErrosDoForm | undefined, nome: string) => void} | null>(null);
/** O que o `Field name` entrega aos controles de dentro. Fora do tipo público do `useField`, de propósito. */
const AvisoDoCampoCtx = React.createContext<{errors?: ErrosDoForm; temFrase: boolean;
  limpar: (de: ErrosDoForm | undefined) => void} | null>(null);
const SEM_FRASE: string[] = [];

/**
 * INTERNO (não sai no `index.ts`): o controle avisa o `Field name` de que o valor mudou, para a frase que veio do
 * `Form errors` sumir. Com `value` (controlado), basta chamar o hook: a mudança se vê pelo conteúdo. Sem ele, chame o
 * retorno onde a PESSOA muda o valor. Se `errors` mudou no mesmo desenho que o valor, a frase nova fica (é o app que
 * conferiu o valor novo).
 */
export function useAvisoDeMudanca(value: unknown): () => void {
  const aviso = React.useContext(AvisoDoCampoCtx);
  const chave = aviso && value !== undefined ? JSON.stringify(value) : undefined;
  const antes = React.useRef({chave, errors: aviso?.errors});
  // o retorno é sempre a MESMA função (entra no contexto do grupo sem redesenhar os itens)
  const atual = React.useRef({solto: value === undefined, aviso});
  React.useLayoutEffect(() => {
    atual.current = {solto: value === undefined, aviso};
    const a = antes.current;
    antes.current = {chave, errors: aviso?.errors};
    if (a.chave !== chave) aviso?.limpar(a.errors);
  });
  return React.useCallback(() => {
    const {solto, aviso: agora} = atual.current;
    if (solto) agora?.limpar(agora.errors);
  }, []);
}

/** O que os controles leem do `Field` acima deles. Público porque um controle novo vai precisar. */
export function useField(): ContextoDeCampo | null {
  return React.useContext(CampoCtx);
}

/** @deprecated Nome antigo do `useField` (item 82, 30/12/2026). Continua valendo. */
export const useCampo = useField;

// ─────────────────────────────────────────────────────────────────────────────────────────────
// O GRUPO DE CAMPO — a caixa que aceita um glifo na frente e um botão atrás.
//
// ⚠ **Ele nasceu de "quem mais tem esse problema?", e a resposta era DOIS.** O `SearchField`
// (Lote 7) já montava esta mesma linha à mão — caixa com borda, glifo, campo, botão de limpar —
// e o `PasswordField` seria o segundo a montá-la. Na web isso aconteceu literalmente assim: o
// `.input-wrap` para o glifo da busca e o `.input-wrap-end` para o botão da senha, duas soluções
// locais, e o `InputGroup` é a terceira virando uma (`inputs-client.tsx:206-210`).
//
// A ordem é a do JSX numa linha do Yoga: quem põe o encaixe antes do campo, põe na frente; depois, atrás. `side` e
// `layout` (os nomes da web, a leva 9) mandam quando escritos: `side` leva o encaixe para a ponta pedida, e `layout="block"`
// dá a ele uma linha inteira, em cima (`start`) ou embaixo (`end`) do campo.
interface ContextoDeGrupo {
  size: AureaFieldSize;
  disabled: boolean;
  /** O campo avisa o grupo quando ganha e perde o foco — no RN não existe `:focus-within`. */
  onFocusChange: (v: boolean) => void;
  /** @deprecated Nome antigo do `onFocusChange` (item 82, 30/12/2026). Continua valendo. */
  aoFocar: (v: boolean) => void;
}
const GrupoDeCampo = React.createContext<ContextoDeGrupo | null>(null);

/** O grupo em volta do campo, quando existe um. `null` quando o campo está sozinho. */
export function useInputGroup(): ContextoDeGrupo | null {
  return React.useContext(GrupoDeCampo);
}

/** @deprecated Nome antigo do `useInputGroup` (item 82, 30/12/2026). Continua valendo. */
export const useGrupoDeCampo = useInputGroup;

export interface FieldProps extends ViewProps {
  label?: string;
  hint?: React.ReactNode;
  /** Texto de erro. **Presente = o campo está inválido**, e o controle sabe disso pelo contexto. */
  error?: React.ReactNode;
  disabled?: boolean;
  size?: AureaFieldSize;
  /**
   * Obrigatório (14/11/2026, o "Input do nativo (b)" — a web já tinha): o asterisco no rótulo, na cor da frase de erro,
   * como na web. ⚠ O asterisco é desenho: no aparelho não existe o estado "obrigatório" para o leitor de tela (o
   * React Native não tem o `aria-required` nem um `accessibilityState` para isso), como na referência do celular.
   */
  required?: boolean;
  /**
   * A chave deste campo no `Form errors` (o mesmo nome da web): a frase que o app puser nela aparece embaixo do controle,
   * o marca como inválido e é lida pelo leitor de tela; some quando a pessoa muda o valor.
   */
  name?: string;
  /** Ajuda numa frase, embaixo do controle (o mesmo nome da web); o `hint` é a nota curta do rótulo. */
  description?: React.ReactNode;
  /**
   * `horizontal` (o mesmo nome da web): o rótulo e o `hint` numa coluna à esquerda, o controle à direita; a descrição e o
   * erro embaixo do controle. Num telefone estreito, dê um `labelWidth` curto. Padrão: `vertical`.
   */
  orientation?: "vertical" | "horizontal";
  /**
   * A largura da coluna do rótulo, com `orientation="horizontal"`: pontos, `"12rem"`, `"40%"` ou `"auto"` (do tamanho do rótulo). Sem
   * ela, 192 (os 12rem da web), que num telefone deixa pouco ao controle.
   */
  labelWidth?: AureaWidth;
  children?: React.ReactNode;
}

/**
 * A FRASE QUE TROCA (o lote 135): quando a frase de ajuda ou de erro muda, só as PALAVRAS novas (comparadas na mesma
 * posição) sobem 6 e aparecem, uma depois da outra (30 entre elas), no tempo e na curva de quem abre. As palavras quebram
 * a linha como o texto quebraria. Em repouso, o `Text` de sempre.
 */
function FraseQueTroca({children, tone, onLayout}: {children: string; tone: "muted" | "danger"; onLayout?: (e: LayoutChangeEvent) => void}) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const anterior = React.useRef(children);
  const [troca, setTroca] = React.useState<{de: string; para: string; n: number} | null>(null);
  // O lote 147: a palavra COM NÚMERO que muda ("8 caracteres" → "12 caracteres") rola algarismo por algarismo, em vez de
  // subir. Ela nasce com o número de antes e, no quadro seguinte (`rolar`), recebe o novo — é a troca que o rolo anima.
  const [rolar, setRolar] = React.useState(false);
  const aoRolar = React.useRef<() => void>(() => {});
  React.useLayoutEffect(() => {
    const de = anterior.current; anterior.current = children;
    if (de === children || !de || reduzir !== false) { if (troca) setTroca(null); return; }
    setRolar(false);
    setTroca((x) => ({de, para: children, n: (x?.n ?? 0) + 1}));
  }, [children, reduzir]);
  const palavras = troca ? troca.para.split(" ") : [];
  const velhas = troca ? troca.de.split(" ") : [];
  const rola = (i: number) => velhas[i] !== undefined && velhas[i] !== palavras[i] && TEM_NUMERO.test(palavras[i]) && TEM_NUMERO.test(velhas[i]);
  const valores = React.useMemo(() => palavras.map(() => new Animated.Value(0)), [troca]);
  React.useEffect(() => {
    if (!troca) return;
    let ordem = 0, rolos = 0;
    const anims = palavras.flatMap((p, i) => {
      if (velhas[i] === p) { valores[i].setValue(1); return []; }
      if (rola(i)) { valores[i].setValue(1); rolos++; return []; }
      return [Animated.timing(valores[i], {toValue: 1, duration: t.size.durationSlow, delay: Math.min(ordem++, 8) * 30,
        easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo()})];
    });
    // a troca acaba quando as palavras pararam de subir E os números pararam de rolar
    let vivo = true, faltam = rolos + (anims.length ? 1 : 0);
    const um = () => { if (vivo && --faltam <= 0) { setTroca(null); setRolar(false); } };
    aoRolar.current = um;
    if (faltam === 0) { setTroca(null); return; }
    const a = Animated.parallel(anims);
    if (anims.length) a.start(({finished}) => { if (finished) um(); });
    const quadro = rolos ? requestAnimationFrame(() => { if (vivo) setRolar(true); }) : 0;
    return () => { vivo = false; cancelAnimationFrame(quadro); a.stop(); };
  }, [troca]);
  if (!troca) return <Text size="xs" tone={tone} onLayout={onLayout}>{children}</Text>;
  const linha = t.size.textSm * t.size.leadingNormal;
  // o leitor de tela ouve a frase inteira, uma vez; os pedaços são só desenho
  return (
    <View accessible accessibilityLabel={children} onLayout={onLayout} style={{flexDirection: "row", flexWrap: "wrap"}}>
      {palavras.map((p, i) => {
        const fim = i < palavras.length - 1 ? " " : "";
        if (rola(i)) return (
          <View key={`${troca.n}-${i}`} style={{flexDirection: "row"}}>
            <NumeroQueRola linha={linha} aoTerminar={() => aoRolar.current()}
              render={(x) => <Text size="xs" tone={tone}>{x}</Text>}>{rolar ? p : velhas[i]}</NumeroQueRola>
            {fim ? <Text size="xs" tone={tone}>{fim}</Text> : null}
          </View>
        );
        return (
          <Animated.View key={`${troca.n}-${i}`} style={{opacity: valores[i], transform: [{translateY: valores[i].interpolate({inputRange: [0, 1], outputRange: [t.size.space1 + t.size.space05, 0]})}]}}>
            <Text size="xs" tone={tone}>{p + fim}</Text>
          </Animated.View>
        );
      })}
    </View>
  );
}
const TEM_NUMERO = /\d/;

/**
 * A LINHA DE AJUDA OU DE ERRO DO `Field` (o lote 135). ABRE a altura com a mola suave quando aparece (o erro que já estava
 * na primeira tela não "aparece"), FECHA com a firme quando some — o texto de antes fica desenhado durante o fechar,
 * escondido do leitor de tela —, e o vão do `Field` acima dela abre e fecha junto. Com menos movimento, na hora.
 */
function LinhaDoCampo({children, tone, vao, recuo}: {children: React.ReactNode; tone: "muted" | "danger";
  /** O vão que o `Field` põe acima da linha, para fechar junto com ela. Sem ele, o do campo em pé. */
  vao?: number;
  /** No `Field` deitado, a linha começa na coluna do controle. A caixa só existe com a linha, sem sobrar vão. */
  recuo?: number}) {
  const t = useAureaTokens();
  const tem = children != null && children !== false && children !== "";
  const ultimo = React.useRef<React.ReactNode>(children);
  if (tem) ultimo.current = children;
  const a = useAlturaQueAbre(tem);
  if (!a.montado) return null;
  const mostrar = tem ? children : ultimo.current;
  const f = a.conteudo ? Number(a.conteudo.opacity ?? 1) : 1;
  const naColuna = (linha: React.ReactElement) => recuo != null ? <View style={{paddingStart: recuo}}>{linha}</View> : linha;
  // Parada, a linha é o texto de antes, sem caixa em volta (o desenho de antes do lote 135); a medida vem do próprio texto
  if (!a.caixa && !a.conteudo && typeof mostrar === "string") return naColuna(<FraseQueTroca tone={tone} onLayout={a.aoMedir}>{mostrar}</FraseQueTroca>);
  return naColuna(
    <View style={[a.caixa, f < 1 && {marginTop: -(vao ?? t.size.space2) * (1 - f)}]}
          accessibilityElementsHidden={!tem} importantForAccessibility={tem ? "auto" : "no-hide-descendants"}>
      <View onLayout={a.aoMedir} style={a.conteudo}>
        {typeof mostrar === "string" ? <FraseQueTroca tone={tone}>{mostrar}</FraseQueTroca> : mostrar}
      </View>
    </View>
  );
}

/**
 * Rótulo, controle, dica e erro — na ordem, com o respiro do CSS.
 *
 * ```tsx
 * <Field label="Consumo" hint="Só números" error={erro}>
 *   <Input keyboardType="numeric" value={valor} onChangeText={setValor} />
 * </Field>
 * ```
 *
 * ⚠ **O `error` não é só um texto vermelho:** ele marca o controle como inválido para o leitor de
 * tela e vira a dica que ele anuncia. Um campo que fica vermelho e não diz nada é um campo que só
 * quem enxerga sabe que está errado.
 *
 * `orientation="horizontal"` (a leva 9) é a da web: a grade de rótulo e controle, com `labelWidth`.
 */
export function Field({
  label, hint, error, disabled, size = "md", required, name, description, orientation = "vertical", labelWidth,
  children, style, ...rest
}: FieldProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const form = React.useContext(ErrosDoFormCtx);
  const doForm = name != null && form ? form.frases(name) : SEM_FRASE;
  const erroDaProp = error != null && error !== false;
  const invalido = erroDaProp || doForm.length > 0;
  const fraseDoForm = doForm.join(". ");
  const aviso = React.useMemo(() => name != null && form
    ? {errors: form.errors, temFrase: fraseDoForm !== "", limpar: (de: ErrosDoForm | undefined) => form.limpar(de, name)}
    : null, [name, form, fraseDoForm]);
  const ctx = React.useMemo<ContextoDeCampo>(() => ({
    label,
    // A dica que o leitor anuncia é o ERRO quando há erro — é a informação que importa naquele
    // momento, e é o que o `aria-describedby` da web acaba fazendo na prática.
    // Lote 131: a dica continua na tela com o erro, e o leitor ouve as duas, o erro primeiro (a web lê as duas também).
    // Na ordem da web: o erro primeiro (lote 131), a nota do rótulo e a descrição.
    hint: [erroDaProp && typeof error === "string" ? error : undefined, fraseDoForm, typeof hint === "string" ? hint : undefined,
      typeof description === "string" ? description : undefined].filter(Boolean).join(". ") || undefined,
    invalid: invalido, invalido, disabled, size,
  }), [label, hint, description, error, erroDaProp, fraseDoForm, invalido, disabled, size]);

  const deitado = orientation === "horizontal";
  // A coluna do rótulo: 12rem da web (192), um número, uma porcentagem ou o tamanho do rótulo; o recuo das linhas de baixo
  // é o dela, medido.
  const largura = labelWidth != null ? larguraPedida(t, labelWidth) : t.size.space24 * 2;
  const [coluna, setColuna] = React.useState(typeof largura === "number" ? largura : 0);
  const vao = deitado ? t.size.space1 : t.size.space2;

  // ADR-0094: com erro, o rótulo do campo fica vermelho (o `danger400` da frase de erro), como na web.
  // Com a CHAVE dentro, não: ela não tem inválido, e o rótulo dela também não muda (o desenho B aprovado).
  const rotulo = label != null && (() => {
    const nome = invalido && typeof label === "string" && !(React.isValidElement(children) && children.type === Switch)
      ? <Text size="sm" weight={500} tone="danger">{label}</Text> : label;
    // Deitado, o `Label` vira coluna: numa linha, o texto longo não quebra.
    const emColuna = deitado ? {flexDirection: "column" as const} : undefined;
    if (!required) return <Label style={emColuna}>{nome}</Label>;
    // o asterisco da web (`.label-required`): na cor da frase de erro, a `space05` do NOME (item 63: estava na outra
    // ponta da linha), fora da leitura
    return (
      <Label style={emColuna}>
        <View style={s.nomeObrigatorio}>
          {typeof nome === "string" ? <Text size="sm" weight={500} style={s.nomeQueQuebra}>{nome}</Text> : nome}
          <Text size="sm" weight={500} tone="danger"
                accessibilityElementsHidden importantForAccessibility="no-hide-descendants">*</Text>
        </View>
      </Label>
    );
  })();

  // Lote 131 (01/12/2026): com erro, a dica CONTINUA (era escondida) — como na web e em 6 de 10 referências, e na
  // referência do celular. Lote 135: as linhas abrem e fecham a altura, e a frase que muda troca só as palavras novas.
  const recuo = deitado ? coluna + t.size.space4 : undefined;
  const linhas = (
    <>
      {!deitado && <LinhaDoCampo tone="muted">{hint}</LinhaDoCampo>}
      <LinhaDoCampo tone="muted" vao={vao} recuo={recuo}>{description}</LinhaDoCampo>
      <LinhaDoCampo tone="danger" vao={vao} recuo={recuo}>{erroDaProp ? error : null}</LinhaDoCampo>
      {/* A frase do `Form errors`, depois da do `error`, como na web; várias são uma lista, uma por linha. */}
      {aviso && (
        <LinhaDoCampo tone="danger" vao={vao} recuo={recuo}>
          {doForm.length > 1
            ? <View>{doForm.map((f) => <Text key={f} size="xs" tone="danger">{`• ${f}`}</Text>)}</View>
            : doForm[0] ?? null}
        </LinhaDoCampo>
      )}
    </>
  );

  return (
    <CampoCtx.Provider value={ctx}>
      <AvisoDoCampoCtx.Provider value={aviso}>
      <View style={[s.campo, deitado && {gap: t.size.space1}, style]} {...rest}>
        {deitado ? (
          // A grade da web: a primeira fileira é o rótulo (com o `hint`) e o controle, no meio um do outro; as outras
          // ficam na coluna do controle.
          <View style={{flexDirection: "row", alignItems: "center", gap: t.size.space4}}>
            <View onLayout={(e: LayoutChangeEvent) => setColuna(e.nativeEvent.layout.width)}
                  style={[{gap: t.size.space05, minWidth: 0, flexShrink: 1}, largura !== "auto" && {width: largura}]}>
              {rotulo}
              {hint != null && hint !== false && (typeof hint === "string"
                ? <Text size="xs" tone="muted">{hint}</Text> : hint)}
            </View>
            <View style={{flex: 1, minWidth: 0}}>{children}</View>
          </View>
        ) : <>{rotulo}{children}</>}
        {linhas}
      </View>
      </AvisoDoCampoCtx.Provider>
    </CampoCtx.Provider>
  );
}

export interface LabelProps extends ViewProps {
  children?: React.ReactNode;
  /** O que vai à direita — contagem de caracteres, "opcional". */
  trailing?: React.ReactNode;
}

/**
 * O rótulo.
 *
 * ⚠ **Ele NÃO nomeia o controle sozinho**, ao contrário do `<label for>` da web — no RN um texto
 * ao lado é só um texto. Quem nomeia é o `accessibilityLabel` do controle, e é o `Field` que o
 * entrega. Um `Label` solto é decoração; use-o dentro de um `Field`.
 */
export function Label({children, trailing, style, ...rest}: LabelProps) {
  const s = folha(useAureaTokens());
  return (
    <View style={[s.rotulo, style]} {...rest}>
      {/* 0.32.0: o rótulo da referência — 16 (o `sm` do telefone) em peso MÉDIO; era 600. */}
      {typeof children === "string"
        ? <Text size="sm" weight={500}>{children}</Text> : children}
      {trailing}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Input e Textarea
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * ⚠ **O `Input` HERDA do `TextInput`, e isso é conserto de defeito publicado na `0.8.2`.**
 *
 * Até ali a interface listava catorze props e o componente desestruturava as catorze **sem
 * `...rest`**: tudo o que não estivesse na lista era **descartado em silêncio**. O app achou na
 * tela de entrar, e o efeito não aparece na tela — aparece no uso: sem `autoComplete` e
 * `textContentType` o gerenciador de senhas não reconhece os campos; sem `autoCorrect` o teclado
 * "corrige" o e-mail; sem `returnKeyType`/`onSubmitEditing` o botão "próximo" não pula para a
 * senha; e sem `ref` não há como focar o campo por código.
 *
 * ⚠ **Era pior do que parece:** o `PasswordField` repassa `...rest` ao `Input` — e o `Input`
 * jogava fora. Duas camadas concordando em perder a prop.
 *
 * O que continua sendo da Aurea está no `Omit` abaixo, e a razão de cada um está ao lado.
 */
export interface InputProps extends Omit<TextInputProps,
  // o respiro, a altura e a fonte saem do degrau e do tema — quem passar `style` SOMA, não troca
  | "style"
  // o componente calcula: vem de `disabled` e do `Field` em volta
  | "editable"
  // cor de token, não do consumidor
  | "placeholderTextColor"
  // a Aurea entrega `() => void`; o evento do RN não atravessa, e mudar isso quebraria a API
  | "onBlur" | "onFocus"
  // o nome e a dica vêm do `Field` por contexto — ver o bloco sobre `id`/`htmlFor` acima
  | "accessibilityLabel" | "accessibilityHint" | "accessibilityState"
> {
  /**
   * O nó do `TextInput` lá dentro — para focar por código (`ref.current?.focus()`), que é como
   * o "próximo" do teclado pula de um campo para o outro.
   *
   * Chega por PROPS e atravessa no `...rest`: é o padrão do React 19, sem `forwardRef`, o mesmo
   * que o `layout.tsx` já documenta. **Faltava na `0.8.2`** — não havia como focar campo nenhum.
   */
  ref?: React.Ref<React.ComponentRef<typeof TextInput>>;
  value?: string;
  defaultValue?: string;
  onChangeText?: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  size?: AureaFieldSize;
  /**
   * O teclado que sobe. **O plano do consumidor pede `numeric` nos campos de medida e moeda**, e
   * é a prop que faz a diferença entre digitar 12,4 em dois toques ou em oito.
   *
   * ⚠ **Teclado não é formato, e esta prop resolve só a metade fácil** — foi a segunda lacuna
   * que o consumidor mediu. Moeda, medida decimal e contador são o `NumberField` (Lote 7,
   * `numero.tsx`), que formata no blur e devolve `number`. Este campo continua devolvendo texto.
   */
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  /**
   * Normaliza o texto **quando o foco sai** — placa, documento, telefone.
   *
   * ⚠ **A Aurea entrega o MOMENTO, não o formato**, e isso é a [ADR-0024] inteira: formatar
   * enquanto se digita é o defeito que um design system público publicou com reprovação WCAG registrada e que uma
   * das bibliotecas de referência abandonou. O formato é conhecimento de DOMÍNIO — a Aurea não sabe o que é um
   * documento válido em lugar nenhum, e uma tabela de formatos por país dentro de uma biblioteca
   * de interface envelhece sem ninguém perceber.
   *
   *     <Input value={placa} onChangeText={setPlaca} formatOnBlur={(v) => v.toUpperCase()} />
   *
   * ⚠ **Exige o campo CONTROLADO** (`value` + `onChangeText`), e a diferença com a web é honesta:
   * lá o componente escreve em `e.currentTarget.value` e o `<input>` não controlado obedece. Aqui
   * o texto do `TextInput` não controlado vive dentro do nó nativo, e escrevê-lo de fora exigiria
   * `setNativeProps` — API que a Nova Arquitetura desencoraja. Então o que sai daqui é o valor
   * formatado por `onChangeText`; quem guarda o estado desenha.
   *
   * Para MOEDA e MEDIDA não use isto: use o `NumberField`, que já faz a conta e devolve `number`.
   */
  formatOnBlur?: (value: string) => string;
  onBlur?: () => void;
  onFocus?: () => void;
  /**
   * O nome para o leitor de tela quando o campo não tem rótulo à vista (GAR-23, item 69), como no `NumberField`. Não
   * aparece na tela. Sem a prop, vale o rótulo do `Field` em volta.
   */
  label?: string;
  /** Várias linhas. É o que o `Textarea` liga — raramente se põe à mão. */
  multiline?: boolean;
  /**
   * O jeito do campo (14/11/2026, o "Input do nativo (a)" — o mesmo nome e os mesmos valores da web): `secondary` é o
   * campo no cinza do `secondary`, sem a sombra, para pôr sobre um cartão. O padrão, `primary`, não muda (e continua
   * escolhendo sozinho o fundo pela superfície, ADR-0078).
   */
  variant?: "primary" | "secondary";
  /**
   * Inválido no próprio campo (14/11/2026, o "Input do nativo (c)"): `false` desmente o `Field` com erro em volta (o
   * campo que está certo dentro de um grupo com erro); `true` marca sem `Field`. Sem a prop, vale o do `Field`.
   */
  invalid?: boolean;
  style?: StyleProp<TextStyle>;
  testID?: string;
}

/**
 * O campo de uma linha.
 *
 * ⚠ **`:hover` não atravessa, e não é lacuna.** A web clareia a borda no ponteiro
 * (`aurea.css:686`); **não há ponteiro no telefone**. O foco continua existindo e é o que marca o
 * campo ativo.
 */
export function Input({
  value, defaultValue, onChangeText, placeholder, disabled, size,
  keyboardType, secureTextEntry, autoCapitalize, formatOnBlur, onBlur, onFocus, multiline, variant, invalid,
  style, testID, label,
  // ⚠ O `...rest` NÃO é enfeite: sem ele, toda prop do `TextInput` que a lista acima não nomeia
  // era descartada em silêncio — `autoComplete`, `textContentType`, `autoCorrect`,
  // `returnKeyType`, `onSubmitEditing`, `maxLength`. Defeito publicado na `0.8.2`.
  ...rest
}: InputProps) {
  const t = useAureaTokens();
  // ADR-0078: dentro de uma superfície branca o campo volta ao cinza.
  const naSuperficie = useNaSuperficie();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  const peleDaMarca = usePeleSobreAMarca();
  const campo = useCampo();
  const grupo = useGrupoDeCampo();
  const tam = size ?? grupo?.size ?? campo?.size ?? "md";
  const inativo = disabled ?? grupo?.disabled ?? campo?.disabled;
  const invalido = invalid ?? campo?.invalido;
  const [focado, setFocado] = React.useState(false);
  const mexeu = useAvisoDeMudanca(value);

  return (
    <TextInput
      // O resto vem PRIMEIRO de propósito: o que a Aurea calcula (respiro, cor, nome do `Field`,
      // `editable`) tem de vencer, e as props que ela redefine estão no `Omit` da interface —
      // então não chegam por aqui e não há o que sobrescrever por acidente.
      {...rest}
      testID={testID}
      value={value}
      defaultValue={defaultValue}
      onChangeText={(v) => { mexeu(); onChangeText?.(v); }}
      placeholder={placeholder}
      placeholderTextColor={peleDaMarca?.color ?? t.color.subtleForeground}
      editable={!inativo}
      keyboardType={keyboardType}
      secureTextEntry={secureTextEntry}
      autoCapitalize={autoCapitalize}
      multiline={multiline}
      onFocus={() => { setFocado(true); grupo?.aoFocar(true); onFocus?.(); }}
      onBlur={() => {
        setFocado(false);
        grupo?.aoFocar(false);
        // Só avisa quando o texto MUDOU: emitir o mesmo valor a cada saída de foco faria o app
        // re-renderizar sem motivo, e num formulário de dez campos isso é dez renders por
        // preenchimento. Mesma guarda da web (`inputs-client.tsx:194`).
        if (formatOnBlur && value != null) {
          const formatado = formatOnBlur(value);
          if (formatado !== value) onChangeText?.(formatado);
        }
        onBlur?.();
      }}
      // O nome e a dica vêm do `Field` — ver o bloco acima sobre por que a ligação da web não
      // atravessa. Sem isto, o campo é um nó anônimo para o leitor de tela.
      accessibilityLabel={label ?? campo?.label}
      accessibilityHint={campo?.hint}
      {...estadoAcessivel({disabled: !!inativo})}
      aria-invalid={invalido}
      // A cor do texto escolhido (14/11/2026, o "Input do nativo (d)"): a mesma do `::selection` da web.
      selectionColor={t.color.selection}
      style={[
        // DENTRO DE UM GRUPO o campo não desenha caixa nenhuma: borda, fundo, altura, respiro,
        // inválido, foco e desabilitado passam a ser do grupo. Manter qualquer um dos dois
        // desenhando daria borda dentro de borda — que é exatamente o defeito que o `.input-group
        // > .input` da web zera à mão (`aurea.css:751`).
        grupo ? s.campoNoGrupo : s.caixa,
        !grupo && fundoDeCampo(t, naSuperficie, maisContraste),
        // `secondary`: o cinza do `.input-secondary` da web, sem a sombra do campo branco.
        !grupo && variant === "secondary" && {backgroundColor: t.color.secondary, boxShadow: []},
        grupo
          ? {fontSize: fonteDoTamanho(t, tam), fontFamily: t.font.ui[400], color: t.color.foreground}
          : {height: alturaDoTamanho(t, tam), paddingHorizontal: dentroDaBorda(t, respiroDoTamanho(t, tam)),
         fontSize: fonteDoTamanho(t, tam), fontFamily: t.font.ui[400], color: t.color.foreground,
         // ⚠ AS DUAS LINHAS ABAIXO NÃO SÃO ENFEITE — sem elas o texto sobe e é CORTADO no
         // Android, e foi assim que este campo chegou ao vidro em 09/09/2026.
         //
         // `padding-block:0` é LITERAL na web (`aurea.css:685`) e não atravessou. No RN a falta
         // dele não é "sem padding": o `AndroidTextInputComponentDescriptor.h:101-107` INJETA o
         // padding do tema do Android no nó do Yoga sempre que as props não trazem `padding`,
         // `paddingTop`/`paddingBottom` nem `paddingVertical` — e o `hasPaddingVertical` é
         // exatamente o que desliga a injeção. Com `height` fixa, esse padding come a altura por
         // dentro e a caixa de texto fica menor que a linha: daí o corte.
         //
         // O `textAlignVertical` é o outro lado da mesma conta. Na web, um campo com
         // `block-size` centraliza a linha sozinho; no Android o `setTextAlignVertical` do
         // `ReactTextInputManager.kt:571` traduz `null`/`auto` para `Gravity.NO_GRAVITY`, que
         // deixa o `EditText` no topo. `center` é o que reproduz a web — e o `Textarea` o
         // sobrescreve para `top`, que é o que uma caixa alta faz nos dois lados.
         paddingVertical: 0, textAlignVertical: "center"},
        !grupo && invalido && s.invalido,
        // O foco é o único estado que sobra do trio da web (hover/focus/active), e ele importa
        // mais aqui: no telefone é a única pista de qual campo o teclado está alimentando.
        // Com 2 de espessura, como o anel da web (0.55.0); o recheio desconta o pixel a mais — `bordaDeFoco`.
        !grupo && focado && bordaDeFoco(t, maisContraste, respiroDoTamanho(t, tam)),
        !grupo && focado && invalido && s.invalido,  // ADR-0094: focado, o erro continua vermelho (como o anel vermelho da web).
        // 🔴 DENTRO DO CARTÃO DA MARCA A TINTA VENCE TUDO — inclusive inválido e foco, e isso é
        // medição, não preferência (os números estão no `usePeleSobreAMarca`): sobre o amarelo a
        // borda de inválido mede **1,86** e o `focusStrong` do tema ESCURO mede **1,00**, porque
        // lá ele É o amarelo. Deixá-los vencer apagaria o campo justamente quando ele mais
        // precisa ser achado.
        peleDaMarca && {color: peleDaMarca.color},
        !grupo && peleDaMarca,
        // E o foco continua existindo, por ESPESSURA em vez de cor — a única pista que sobra
        // quando só há uma tinta. O dobro da borda do token, não número novo.
        !grupo && peleDaMarca && focado && {borderWidth: t.size.borderWidth * 2},
        !grupo && inativo && s.desabilitado,
        // No navegador, o foco é a borda (a dele ou a do grupo): o anel da web sairia por fora, com duas linhas.
        semAnelDaWeb(),
        style,
      ]}
    />
  );
}

// Sem as props de uma linha só (a auditoria da Codex; o Victor, 10/12/2026: "Tirar do tipo nos dois"): a caixa alta é sempre
// de várias linhas (`multiline` era ignorado aqui) e não esconde o texto como senha (`secureTextEntry`).
export interface TextareaProps extends Omit<InputProps, "multiline" | "secureTextEntry"> {
  /** Linhas visíveis. Vira altura mínima, porque no RN não há `rows`. */
  rows?: number;
}

/** A caixa alta. Mesmo campo, `multiline`, raio LG e altura mínima de 128 (a da referência, 0.32.0). */
export function Textarea({rows, size, style, ...rest}: TextareaProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const campo = useCampo();
  const tam = size ?? campo?.size ?? "md";
  return (
    <Input
      {...rest}
      size={tam}
      style={[
        s.areaDeTexto,
        // `rows` não existe no RN; a conta é a do CSS para os tamanhos alternativos
        // (`aurea.css:836`: `min-block-size: calc(--step-h * 3)`).
        rows != null && {minHeight: alturaDoTamanho(t, tam) * rows},
        {height: undefined, textAlignVertical: "top"},
        style,
      ]}
      multiline
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Checkbox e Radio — o mesmo desenho, duas semânticas
// ─────────────────────────────────────────────────────────────────────────────────────────────

interface ControleProps {
  label?: React.ReactNode;
  description?: React.ReactNode;
  checked?: boolean;
  onChange?: (v: boolean) => void;
  disabled?: boolean;
  size?: AureaFieldSize;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /**
   * Onde a marca fica na altura do texto — E5, 25/09/2026. `start` (o padrão desde o lote 139) põe o meio da marca no meio
   * da PRIMEIRA linha do rótulo, como a web; `center` a põe no meio do bloco inteiro. Só muda com texto de mais de uma
   * linha. Era `center` por padrão; o Victor escolheu olhando a bancada, pela maioria das referências (no alto: a caixa em
   * 9 de 13, o rádio em 8 de 13, a chave em 8 de 11) — *"No alto, nos dois"*, 03/12/2026.
   */
  align?: "center" | "start";
  /**
   * O nome para quem usa leitor de tela, quando ele NÃO deve aparecer escrito no controle.
   *
   * É o caso de uma linha de `NavList`: o nome já está na linha, então repeti-lo no `label` o
   * escreveria duas vezes — e omitir os dois deixaria o controle **MUDO** para o leitor de tela.
   * Ele vence o `label` quando os dois vêm.
   */
  accessibilityLabel?: string;
  /**
   * O mesmo aviso do `onChange` (verdadeiro/falso), com o nome que a web também tem (no `Switch` desde a 0.81.0, DOC-11; na
   * caixa e no rádio desde a leva 9). Com os dois, os dois rodam, o `onCheckedChange` primeiro.
   */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * O nome sai da tela e continua para o leitor de tela (o mesmo nome da web): a fileira de controles sem texto. A
   * `description` some junto e é lida como dica. Com `label` que não é texto, passe o `accessibilityLabel`.
   */
  labelHidden?: boolean;
}

export interface InputGroupProps extends ViewProps {
  /** O degrau do sistema. Cai no `Field` em volta quando não vem, como no `Input`. */
  size?: AureaFieldSize;
  /** A largura do grupo, como na web: `"20rem"` (também `%`, `px` ou pontos) ou `"auto"`. Sem ela, ocupa a linha inteira. */
  width?: AureaWidth;
  disabled?: boolean;
  testID?: string;
}

/**
 * A caixa de campo que aceita coisas dentro — glifo na frente, botão atrás, os dois.
 *
 *     <InputGroup>
 *       <InputGroupAddon><Icon name="envelope-simple" size="sm" /></InputGroupAddon>
 *       <Input value={email} onChangeText={setEmail} keyboardType="email-address" />
 *     </InputGroup>
 *
 * ⚠ **O `Input` lá dentro para de desenhar a própria caixa** — quem desenha borda, fundo, altura,
 * foco e inválido passa a ser o grupo. Isso é automático: o campo enxerga o grupo por contexto.
 */
export function InputGroup({size, width, disabled, children, style, testID, ...rest}: InputGroupProps) {
  const t = useAureaTokens();
  // ADR-0078: dentro de uma superfície branca o campo volta ao cinza.
  const naSuperficie = useNaSuperficie();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  const peleDaMarca = usePeleSobreAMarca();
  const campo = useCampo();
  const tam = size ?? campo?.size ?? "md";
  const inativo = disabled ?? campo?.disabled ?? false;
  const [focado, setFocado] = React.useState(false);
  // Item 71: a ponta que termina num botão redondo (um `InputGroupAddon` com `IconButton`) troca o recheio do campo pelo
  // do botão. O embrulho é procurado porque o olho da senha mora dentro de um provedor.
  const temBotaoRedondo = (no: React.ReactNode): boolean =>
    React.isValidElement<{children?: React.ReactNode}>(no) && (no.type === IconButton || temBotaoRedondo(no.props.children));
  // `side` e `layout` dos encaixes: sem nenhum dos dois, os filhos saem como vieram, na ordem do JSX.
  const todas = React.Children.toArray(children);
  const encaixe = (no: React.ReactNode) => React.isValidElement<InputGroupAddonProps>(no) && no.type === InputGroupAddon ? no.props : null;
  const arruma = todas.some((no) => { const e = encaixe(no); return !!e && (e.side != null || e.layout === "block"); });
  const meio = todas.findIndex((no) => !encaixe(no));
  const lado = (no: React.ReactNode, i: number): "start" | "end" | null => {
    const e = encaixe(no);
    return e ? e.side ?? (meio < 0 || i < meio ? "start" : "end") : null;
  };
  const emBloco = (no: React.ReactNode) => encaixe(no)?.layout === "block";
  const linhaDe = (l: "start" | "end") => todas.filter((no, i) => lado(no, i) === l && !emBloco(no));
  const pecas = arruma ? [...linhaDe("start"), ...todas.filter((no) => !encaixe(no)), ...linhaDe("end")] : todas;
  const emCima = todas.filter((no, i) => emBloco(no) && lado(no, i) === "start");
  const embaixo = todas.filter((no, i) => emBloco(no) && lado(no, i) === "end");
  const blocos = emCima.length + embaixo.length > 0;
  const botaoNoInicio = temBotaoRedondo(pecas[0]);
  const botaoNoFim = pecas.length > 1 && temBotaoRedondo(pecas[pecas.length - 1]);
  const borda = focado ? t.size.focusWidth : t.size.borderWidth;
  const recheio = (botao: boolean) => botao ? recuoDoBotaoNaPonta(t, borda) : respiroDoTamanho(t, tam) - borda;

  // O contexto muda de identidade a cada render se for objeto literal, e isso re-renderiza todo
  // campo de todo formulário a cada tecla. Mesma memoização do `Field`.
  const ctx = React.useMemo<ContextoDeGrupo>(
    () => ({size: tam, disabled: inativo, onFocusChange: setFocado, aoFocar: setFocado}),
    [tam, inativo],
  );

  return (
    <View
      testID={testID}
      style={[
        s.grupo,
        fundoDeCampo(t, naSuperficie, maisContraste),
        {paddingHorizontal: dentroDaBorda(t, respiroDoTamanho(t, tam))},
        // Com encaixe em bloco a altura NÃO entra: um `height: undefined` por cima não a apaga no `react-native-web`, e o
        // bloco saía para fora da caixa (visto na foto).
        !blocos && {height: alturaDoTamanho(t, tam)},
        width != null && {width: larguraPedida(t, width), flexGrow: 0, flexShrink: 0, maxWidth: "100%" as const},
        // Com encaixe em bloco, o grupo vira coluna e cresce com ele, no canto do cartão, como na web. O recheio de cima e de
        // baixo desconta a borda, que engrossa no foco: a altura não muda ao focar.
        blocos && {flexDirection: "column" as const, alignItems: "stretch" as const, gap: 0,
          ...canto(t.size.radiusCard), paddingTop: (emCima.length ? t.size.space2 : t.size.focusWidth) - borda,
          paddingBottom: (embaixo.length ? t.size.space2 : t.size.focusWidth) - borda},
        campo?.invalido && s.invalido,
        // O foco vem do campo lá dentro, por contexto: no React Native não existe `:focus-within`,
        // e sem isto a única pista de qual campo o teclado alimenta sumiria ao entrar num grupo.
        focado && bordaDeFoco(t, maisContraste, respiroDoTamanho(t, tam)),
        focado && campo?.invalido && s.invalido,  // ADR-0094: focado, o erro continua vermelho (como o anel vermelho da web).
        // Sobre a marca a tinta vence inválido e foco — ver `usePeleSobreAMarca`.
        peleDaMarca,
        peleDaMarca && focado && {borderWidth: t.size.borderWidth * 2},
        (botaoNoInicio || botaoNoFim)
          && {paddingHorizontal: undefined, paddingStart: recheio(botaoNoInicio), paddingEnd: recheio(botaoNoFim)},
        inativo && s.desabilitado,
        style,
      ]}
      {...rest}>
      <GrupoDeCampo.Provider value={ctx}>
        {blocos ? (
          <>
            {emCima}
            <View style={{flexDirection: "row", alignItems: "center", gap: t.size.space3,
              minHeight: alturaDoTamanho(t, tam) - 2 * t.size.focusWidth}}>
              {pecas.filter((no) => !emBloco(no))}
            </View>
            {embaixo}
          </>
        ) : arruma ? pecas : children}
      </GrupoDeCampo.Provider>
    </View>
  );
}

export interface InputGroupAddonProps extends ViewProps {
  testID?: string;
  /** A ponta do campo (o mesmo nome da web). Sem ele, vale a ordem do JSX. */
  side?: "start" | "end";
  /** `block` dá ao encaixe uma linha inteira, em cima do campo (`start`) ou embaixo (`end`); o mesmo nome da web. */
  layout?: "inline" | "block";
}

/**
 * Um encaixe dentro do `InputGroup`. Sem `side`, **a posição é a do JSX** — antes do campo fica na frente, depois fica
 * atrás. `side` e `layout` são lidos pelo grupo (o bloco lá em cima).
 */
export function InputGroupAddon({children, style, testID, side, layout, ...rest}: InputGroupAddonProps) {
  const t = useAureaTokens();
  const s = folha(t);
  return <View testID={testID} style={[s.encaixe, layout === "block" && {alignSelf: "stretch" as const}, style]} {...rest}>{children}</View>;
}

/**
 * O campo de senha, com o botão que mostra e esconde.
 *
 *     <Field label="Senha"><PasswordField value={senha} onChangeText={setSenha} /></Field>
 *
 * ⚠ **`secureTextEntry` não entra**: um campo de senha que aceitasse essa prop deixaria de ser
 * um. É a mesma razão pela qual o `type` não atravessa no `PasswordField` da web.
 *
 * ⚠ **O rótulo do botão é o anúncio do estado** — ele troca entre "Mostrar senha" e "Ocultar
 * senha". Não há estado de pressionado junto, e isso é decisão copiada da web: com os dois, o
 * leitor de tela lê a mesma informação duas vezes.
 *
 * ⚠ **`autoCapitalize` nasce em `none`.** No Android o teclado maiúsculiza a primeira letra por
 * padrão, e numa senha isso é o erro de digitação mais caro que existe: o campo está escondido,
 * então ninguém vê o que deu errado.
 */
// `variant` e `invalid` (14/11/2026) ficam de fora: o campo da senha mora num `InputGroup`, e dentro do grupo quem desenha
// o fundo e o erro é o grupo — as duas props não fariam nada aqui.
export interface PasswordFieldProps extends Omit<InputProps, "secureTextEntry" | "multiline" | "keyboardType" | "variant" | "invalid"> {
  /** Começa visível. Padrão: escondida. */
  defaultVisible?: boolean;
  /**
   * Controlado: a senha à vista (`true`) ou escondida. Quando presente, manda, e o olho só chama `onVisibleChange` — o
   * "mostrar as duas" que abre a senha e a confirmação juntas. O mesmo nome e o mesmo jeito da web (o AUD-1, grupo 6 —
   * 27/11/2026). Sem ele, o `defaultVisible` semeia como sempre.
   */
  visible?: boolean;
  /** Chamado com o novo valor quando a pessoa toca no olho — nos dois modos. */
  onVisibleChange?: (visible: boolean) => void;
  /**
   * Um desenho na FRENTE do campo — o cadeado, quase sempre.
   *
   * ⚠ **Faltava na `0.8.2`, e a falta era de desenho meu:** o `PasswordField` monta o grupo por
   * dentro, então não havia onde encaixar nada antes do campo. Quem quisesse um cadeado teria de
   * desmontar a peça e remontar à mão, perdendo o olho, o rótulo que anuncia o estado e o
   * `autoCapitalize` que nasce em `none`.
   *
   *     <PasswordField leading={<Icon name="lock" size="sm" />} … />
   */
  leading?: React.ReactNode;
  /**
   * O registro de glifos, quando o do `AureaProvider` não tem o que este componente usa.
   *
   * 🔴 **ELE PRECISA DO ÍCONE `eye`, e isto não estava escrito em lugar nenhum — defeito da
   * `0.8.2`:** se faltar no registro, **o botão fica invisível** e o aviso sai só em
   * desenvolvimento: em produção a pessoa simplesmente não consegue ver a senha que digitou, sem
   * nada na tela explicando. Desde a 0.99.0 (o lote 135) o risco do "esconder" é desenhado pela
   * Aurea por cima do olho; o `eye-slash` não é mais usado.
   *
   *     import Olho from "@aurea-uds/native/icons/eye";
   *     const ICONES = criarRegistroDeIcones({eye: Olho});
   *     // no provider, junto dos outros — ou aqui: <PasswordField icons={ICONES} />
   */
  icons?: AureaIconRegistry;
}
/** O olho da senha e o estado dele, para o desenho abaixo (que o `IconButton` monta sem saber de nada). */
const RiscoDoOlho = React.createContext<{riscado: boolean; icons?: AureaIconRegistry}>({riscado: false});

/**
 * O OLHO COM O RISCO (o lote 135): o MESMO olho nos dois estados, e um RISCO que se desenha por cima dele, da ponta de
 * cima até a de baixo, quando a senha fica à vista — com a mola suave; ao esconder, ele se apaga mais rápido
 * (`durationFast`). O risco é o do `eye-slash` do Phosphor (de 4,5 · 3,75 a 19,5 · 20,25, traço de 1,5, numa caixa de 24),
 * e anda só por `transform`, no motor do aparelho. Com "menos movimento", troca na hora. Precisa só do `eye` no registro.
 */
function OlhoComRisco({size = 24, color}: {size?: number; color?: string}) {
  const t = useAureaTokens();
  const {riscado, icons} = React.useContext(RiscoDoOlho);
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(riscado ? 1 : 0)).current;
  const primeira = React.useRef(true);
  React.useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (reduzir !== false) { v.setValue(riscado ? 1 : 0); return; }
    const a = riscado
      ? Animated.spring(v, {toValue: 1, ...t.spring.springSmooth, restDisplacementThreshold: 0.002, restSpeedThreshold: 0.02, useNativeDriver: driverNativo()})
      : Animated.timing(v, {toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [riscado]);
  const k = size / 24;
  const comprimento = Math.hypot(15, 16.5) * k, traco = 1.5 * k;
  const angulo = `${Math.atan2(16.5, 15) * 180 / Math.PI}deg`;
  const cor = color ?? t.color.foreground;
  return (
    <View style={{width: size, height: size}}>
      <Icon name="eye" size={size} color={cor} icons={icons} />
      <Animated.View pointerEvents="none" style={{
        position: "absolute", left: 12 * k - comprimento / 2, top: 12 * k - traco / 2, width: comprimento, height: traco,
        ...canto(traco / 2), backgroundColor: cor, opacity: v.interpolate({inputRange: [0, 0.01, 1], outputRange: [0, 1, 1]}),
        // da ponta de cima: gira, e o traço cresce a partir da ponta da esquerda
        transform: [{rotate: angulo}, {translateX: v.interpolate({inputRange: [0, 1], outputRange: [-comprimento / 2, 0]})}, {scaleX: v}],
      }} />
    </View>
  );
}

export function PasswordField({
  defaultVisible = false, visible, onVisibleChange, size, disabled, autoCapitalize = "none", leading, icons, testID, style,
  ...rest
}: PasswordFieldProps) {
  const strings = useAureaStrings();
  const campo = useCampo();
  const [interno, setInterno] = React.useState(defaultVisible);
  const visivel = visible ?? interno;
  const trocar = () => {
    const novo = !visivel;
    if (visible === undefined) setInterno(novo);
    onVisibleChange?.(novo);
  };
  const tam = size ?? campo?.size ?? "md";
  const inativo = disabled ?? campo?.disabled;
  // O lote 147: a cada troca (depois de a pessoa tocar no olho, nunca ao abrir), o texto do campo aparece de 0,35, no tempo
  // da mola suave (o borrão da web o aparelho não tem). O fundo é do grupo: só a letra se mexe. Com menos movimento, nada.
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const [opacidade, setOpacidade] = React.useState(1);
  const eraVisivel = React.useRef(visivel);
  React.useEffect(() => {
    const era = eraVisivel.current; eraVisivel.current = visivel;
    if (era === visivel || reduzir !== false) return;
    // a mola suave, quadro a quadro (a opacidade do campo de texto não anda pelo motor do aparelho)
    setOpacidade(0.35);
    const parar = animarMola(0.35, 1, t.spring.springSmooth, (x) => setOpacidade(Math.min(1, x)), {eps: 0.005, aoFim: () => setOpacidade(1)});
    return () => { parar(); setOpacidade(1); };
  }, [visivel]);

  return (
    <InputGroup size={tam} disabled={inativo} testID={testID}>
      {leading ? <InputGroupAddon>{leading}</InputGroupAddon> : null}
      <Input
        {...rest}
        size={tam}
        disabled={inativo}
        autoCapitalize={autoCapitalize}
        secureTextEntry={!visivel}
        style={opacidade < 1 ? [style, {opacity: opacidade}] : style}
        testID={testID ? `${testID}-campo` : undefined}
      />
      <InputGroupAddon>
        {/* Lote 135: o mesmo olho, e o risco que se desenha por cima (era trocar o ícone pelo `eye-slash`). */}
        <RiscoDoOlho.Provider value={{riscado: visivel, icons}}>
        <IconButton
          name={OlhoComRisco}
          label={visivel ? strings.passwordHide : strings.passwordShow}
          appearance="ghost"
          size={tam === "lg" ? "md" : "sm"}
          disabled={inativo}
          icons={icons}
          onPress={trocar}
          testID={testID ? `${testID}-olho` : undefined}
        />
        </RiscoDoOlho.Provider>
      </InputGroupAddon>
    </InputGroup>
  );
}

export type CheckboxProps = ControleProps & {
  /**
   * `pill` (o lote 139 — o mesmo nome da web, o site B): a cápsula em volta é o alvo inteiro — 44 com a caixa de 24, ou,
   * com `size` `sm`/`md`, 36 com a caixa de 20; o fundo `--fill-2` (sem linha) e o nome em 600. Sem ela, a caixa de sempre.
   */
  variant?: "default" | "pill";
  /** `success` (só com `pill`, como na web): a marcada é "feito" — a cápsula no fundo do selo de sucesso (`successBg`), a letra e a caixa no verde. */
  tone?: "success";
  /** O meio-marcado (o mesmo nome da web): o "selecionar todos" com só parte escolhida. Desenha o tracinho e o leitor de tela
   *  diz "misto". O app controla: o toque chama o `onChange`, e o app decide se ele continua meio-marcado. */
  indeterminate?: boolean;
};

// O `hitSlop` padrão da caixa e do rádio do nativo da referência: 6, a soma de dois tokens (4 + 2).
const FOLGA_DO_TOQUE = (t: AureaTokens) => t.size.space1 + t.size.space05;
export type RadioProps = ControleProps;

function ControleMarcado({
  papel, label, description, checked, onChange, disabled, size, style, testID, accessibilityLabel,
  align = "start", variant, tone, indeterminate, onCheckedChange, labelHidden,
}: ControleProps & {papel: "checkbox" | "radio"; variant?: "default" | "pill"; tone?: "success"; indeterminate?: boolean}) {
  const t = useAureaTokens();
  useRegraDoAltoContraste();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  const campo = useCampo();
  const tam = size ?? campo?.size ?? "md";
  const inativo = disabled ?? campo?.disabled;
  // ADR-0094: o erro do `Field` chega à caixa e ao rádio. Vazios, o contorno vermelho; a caixa MARCADA fica vermelha cheia
  // com o visto branco, e o rádio marcado guarda o amarelo com o contorno — o desenho da referência.
  const erro = !!campo?.invalido;
  const mexeu = useAvisoDeMudanca(checked);
  // Mesma conta do `Switch`, pela mesma razão: sem texto, a coluna vazia com `flex: 1` tomaria a
  // largura que sobra dentro de uma fileira e apagaria o que estivesse ao lado.
  const temTexto = !labelHidden && (label != null || description != null);
  // O meio-marcado é da caixa; ele manda no desenho, por cima do marcado, como o `:indeterminate` da web.
  const misto = papel === "checkbox" && !!indeterminate;
  const marcada = !!checked || misto;
  // A marca é METADE da altura do controle — `aurea.css:871`, e é o que faz ela crescer junto
  // com a densidade sem token próprio. 0.32.0: da altura de TOQUE, então o `md` dá os 24 da caixa
  // da referência (era 18).
  // A CÁPSULA (o lote 139, o mesmo desenho da web): a altura 44 (ou 36 com `size` sm/md), a caixa 24 (ou 20) e o recheio
  // e o vão da conta (altura − caixa) / 2.
  const capsula = papel === "checkbox" && variant === "pill";
  const alturaDaCapsula = size === "sm" || size === "md" ? t.size.controlHMd : t.size.targetMin;
  const lado = capsula ? (size === "sm" || size === "md" ? t.size.space5 : t.size.space6) : alturaDoTamanho(t, tam) / 2;
  const vaoDaCapsula = (alturaDaCapsula - lado) / 2;
  const feito = capsula && tone === "success" && !!checked;
  // A caixa fica verde também meio-marcada; a cápsula e o nome, só marcada — como na web.
  const caixaVerde = capsula && tone === "success" && marcada;
  const verde = t.color.success400 ?? t.color.success;
  // `start`: o meio da marca no meio da PRIMEIRA linha do rótulo. A linha é a do `Text size="sm"`
  // do rótulo (entrelinha normal), então a conta sai dos mesmos tokens que desenham o texto.
  const linha = t.size.textBase * t.size.leadingNormal;
  // A cápsula tem o meio dela (a linha é uma só): o `start` não vale nela. Quando a marca é mais alta que a linha (o `lg`),
  // quem desce é o TEXTO — o meio da primeira linha no meio da marca, como o `margin-top` negativo da web, sem sair da caixa.
  const noAlto = align === "start" && !capsula;
  const noTopo = noAlto ? {marginTop: Math.max(0, (linha - lado) / 2)} : null;
  const textoNoTopo = noAlto && lado > linha ? {marginTop: (lado - linha) / 2} : null;
  // O lote 139 (o 1.0-G, ADR-0096): ao marcar, o ponto do rádio entra com a mola firme, e o visto da caixa se DESENHA da
  // esquerda para a direita (o recorte que abre) e cresce de 0,6 — o mesmo da web. Desmarcar some de uma vez. O recorte é
  // largura, que o motor do aparelho não move: a caixa anda pelo relógio da tela; o rádio, pelo motor.
  const entra = useMarcaQueEntra(marcada, {nativo: papel === "radio"});
  const dentro = lado - 2 * t.size.borderWidth;
  // O lote 147 (o que o 139 previa): ao marcar a CAIXA, o fundo cresce de 0,6 com a mola firme, por trás do visto que se
  // desenha. Só durante a entrada o fundo mora numa camada que cresce (a caixa fica transparente); parada, a caixa é a de
  // sempre, pintada.
  const fundo = useFundoQueEntra(papel === "checkbox" && marcada);
  const corDoFundo = erro && papel === "checkbox" ? t.color.destructive : caixaVerde ? verde : t.color.controlSelected;
  // O lote 148: o rádio que DEIXA de ser o escolhido não apaga de uma vez — a marca cheia encolhe até sumir, no tempo curto.
  const sai = useMarcaQueSai(papel === "radio" && !!checked);

  return (
    <Pressable
      testID={testID}
      // Item 66: tocar no rádio JÁ escolhido não o desmarca, como o `<input type="radio">` da web.
      onPress={inativo ? undefined : () => { if (papel === "radio" && checked) return; mexeu(); onCheckedChange?.(!checked); onChange?.(!checked); }}
      disabled={inativo}
      accessibilityRole={papel}
      {...estadoAcessivel({checked: misto ? "mixed" : !!checked, disabled: !!inativo})}
      // ⚠ O `accessibilityLabel` de fora vence o `label` escrito, e existe para o caso em que o
      // nome JÁ está na tela ao lado — uma linha de `NavList`, por exemplo. Sem ele, ou o nome
      // aparece escrito duas vezes, ou o controle sobe MUDO para quem usa leitor de tela.
      accessibilityLabel={accessibilityLabel ?? (typeof label === "string" ? label : campo?.label)}
      accessibilityHint={typeof description === "string" ? description : campo?.hint}
      // O TOQUE A MAIS DA REFERÊNCIA: 6 em volta, invisível, o `hitSlop` padrão da caixa e do rádio do nativo dela —
      // decisão do Victor, 24/10/2026, depois de ver a bancada do celular: *"Fica igual à referência: o desenho de antes e
      // o mesmo toque a mais invisível que ela usa (6 em volta)"*. Substitui a linha com altura de 44, do mesmo dia, que
      // afastava a lista. O desenho e a medida da linha não mudam. ⚠ O leitor de tela do Android não enxerga essa folga
      // (ver "O ALVO DE TOQUE", no `actions.tsx`); a referência aceita isso, e a Aurea segue a referência aqui.
      hitSlop={capsula ? undefined : FOLGA_DO_TOQUE(t)}
      style={[s.linhaDeControle, noAlto && s.linhaNoTopo,
        capsula && {alignItems: "center", gap: vaoDaCapsula, minHeight: alturaDaCapsula, paddingLeft: vaoDaCapsula,
          paddingRight: size === "sm" || size === "md" ? t.size.space3 : t.size.space4, ...canto(t.size.radiusFull),
          backgroundColor: feito ? t.color.successBg : preenchimento(t, 2)},
        inativo && s.desabilitado, style]}>
      <View {...marcaHC(papel === "checkbox" ? "caixa" : checked ? "ligada" : "desligada")} style={[
        s.marcaBase, noTopo,
        // 0.66.0: o canto da caixa é o `radiusSm` (8) — o da caixa do CELULAR da referência (24 com `radius-lg`, 8). Era
        // o `radiusXs` (6) desde a 0.32.0, copiado da web: lá a caixa tem 16, e o mesmo 6 numa caixa de 24 a deixava
        // quadrada (o Victor, comparando com a web: "o web ta correto nativo não"; escolheu olhando: "Canto de 8, como a
        // referência").
        {width: lado, height: lado,
         ...canto(papel === "radio" ? t.size.radiusFull : t.size.radiusSm)},
        marcada && {backgroundColor: caixaVerde ? verde : t.color.controlSelected, borderColor: "transparent"},
        erro && (marcada && papel === "checkbox"
          ? {backgroundColor: t.color.destructive, borderColor: "transparent"} : contornoDeErro(t)),
        fundo.entrando && marcada && {backgroundColor: "transparent"},
      ]}>
        {fundo.entrando && marcada && (
          <Animated.View pointerEvents="none" style={{position: "absolute", top: -t.size.borderWidth, left: -t.size.borderWidth,
            width: lado, height: lado, ...canto(t.size.radiusSm), backgroundColor: corDoFundo,
            opacity: fundo.v.interpolate({inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: "clamp"}),
            transform: [{scale: fundo.v.interpolate({inputRange: [0, 1], outputRange: [0.6, 1]})}]}} />
        )}
        {!checked && sai.saindo && papel === "radio" && (
          <Animated.View pointerEvents="none" style={{width: dentro, height: dentro, ...canto(t.size.radiusFull),
            backgroundColor: t.color.controlSelected, transform: [{scale: sai.v}]}} />
        )}
        {marcada && (papel === "radio"
          // O ponto do rádio é branco, sobre a marca já pintada (decisão do Victor, 17/10/2026).
          // 0.32.0: 10, o ponto da referência e o do `RadioGroup` (`space2 + space05`); era 8.
          ? <Animated.View {...marcaHC("miolo")} style={{width: t.size.space2 + t.size.space05, height: t.size.space2 + t.size.space05,
                          ...canto(t.size.radiusFull), backgroundColor: marcaDoControle(t, t.color.controlSelectedDot, maisContraste),
                          transform: [{scale: entra}]}} />
          // O visto. Era desenhado com DUAS BORDAS de um retângulo girado; sem linha (16/10/2026), ele é
          // um glifo, o mesmo da web (a máscara do `.checkbox` no `aurea.css`), sobre o `react-native-svg`
          // que o pacote já usa — sem depender do registro de ícones do app.
          : <Animated.View style={{alignSelf: "flex-start", width: entra.interpolate({inputRange: [0, 1], outputRange: [0, dentro]}),
                                   height: dentro, overflow: "hidden"}}>
              <Animated.View style={{width: dentro, height: dentro,
                                     transform: [{scale: entra.interpolate({inputRange: [0, 1], outputRange: [0.6, 1]})}]}}>
                <Svg width="100%" height="100%" viewBox="0 0 16 16">
                  {/* Meio-marcada, o tracinho da web no lugar do visto. */}
                  <Path d={misto ? "M4 8h8" : "M3.5 8.5l3 3 6-7"} fill="none" stroke={erro ? t.color.destructiveForeground : caixaVerde ? t.color.background : marcaDoControle(t, t.color.controlSelectedForeground, maisContraste)}
                        strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
              </Animated.View>
            </Animated.View>)}
      </View>
      {temTexto && (capsula
        ? (typeof label === "string"
          ? <Text size="sm" weight={600} numberOfLines={1} style={feito ? {color: verde} : undefined}>{label}</Text> : label)
        : <View style={[{flex: 1}, textoNoTopo]}>
          {typeof label === "string" ? <Text size="sm">{label}</Text> : label}
          {description != null && (typeof description === "string"
            ? <Text size="xs" tone="muted">{description}</Text> : description)}
        </View>
      )}
    </Pressable>
  );
}

/** O FUNDO DA CAIXA QUE ENTRA (o lote 147): de 0 a 1 com a mola firme, quando a caixa passa a marcada depois da primeira
 *  montagem. `entrando` diz quando o fundo mora na camada que cresce. Com menos movimento (ou sem a resposta ainda), nada. */
function useFundoQueEntra(ligado: boolean): {v: Animated.Value; entrando: boolean} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(1)).current;
  const [entrando, setEntrando] = React.useState(false);
  const antes = React.useRef(ligado);
  React.useLayoutEffect(() => {
    const era = antes.current; antes.current = ligado;
    if (!ligado) { setEntrando(false); return; }
    if (era || reduzir !== false) return;
    v.setValue(0); setEntrando(true);
    const a = Animated.spring(v, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo()});
    a.start(({finished}) => { if (finished) setEntrando(false); });
    return () => { a.stop(); v.setValue(1); };
  }, [ligado]);
  return {v, entrando};
}

/** A caixa que marca. `accessibilityRole="checkbox"` + `state.checked`. */
export function Checkbox(p: CheckboxProps) { return <ControleMarcado {...p} papel="checkbox" />; }

/**
 * O círculo que escolhe **um de vários**.
 *
 * ⚠ **Não há prop `name`.** Na web ela agrupa os rádios pelo DOM; aqui o agrupamento é do
 * estado do app — quem sabe qual está escolhido é o `useState` da tela, e `checked` sai dele.
 */
export function Radio(p: RadioProps) { return <ControleMarcado {...p} papel="radio" />; }

// ─────────────────────────────────────────────────────────────────────────────────────────────
// RadioGroup (01/10/2026, pedido do Victor)
// ─────────────────────────────────────────────────────────────────────────────────────────────
//
// O grupo de rádio da referência, com a aparência da Aurea. A anatomia é a dela: o grupo guarda a
// escolha, e cada `RadioGroup.Item` é a linha inteira tocável — o texto à esquerda, a marca à
// direita (`justify-content: space-between`). O que muda é só a forma de escrever o texto: lá o
// item recebe o rótulo e a descrição como componentes filhos; aqui são as props `label` e `description`,
// como no `Radio` que já existe neste pacote.
//
// As medidas são as da referência, nos tokens que dão o mesmo número: vão de 12 entre as linhas e
// entre o texto e a marca (3 unidades de espaço da referência → `space3`); marca de 24 (6 → `space6`);
// ponto de 10 (2,5 → `space2 + space05`); rótulo `text-base` médio, descrição `text-sm`
// apagada. A cor é nossa: a marca escolhida é a da seleção (`controlSelected`), como o `Radio`.
// ⚠ A marca do `Radio` solto continua do tamanho dele (metade da altura do controle): o grupo é
// peça nova, e as medidas da peça nova vêm da referência.

/** De que lado da linha a marca fica: `end` (padrão, como o exemplo da referência) ou `start`. `none` (o lote 139 — o mesmo
 *  nome da web) tira a marca, só no `card`, em que o cartão inteiro já mostra a escolha; na lista, vale o `end`. */
export type AureaRadioIndicatorPlacement = "start" | "end" | "none";

/** Junta as marcas do navegador (`dataSet`) de duas origens num objeto só. No aparelho as duas são vazias. */
const juntarMarcas = (a: object, b: object): object => {
  const da = (a as {dataSet?: object}).dataSet, db = (b as {dataSet?: object}).dataSet;
  return da || db ? {dataSet: {...da, ...db}} : {};
};

/**
 * O jeito dos itens (CHK-01, 06/10/2026): `list` (padrão) é a linha de sempre; `card` faz de cada
 * item um CARTÃO inteiro tocável — o cartão de escolha.
 */
export type AureaRadioGroupVariant = "list" | "card";

interface ContextoDoGrupo {
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  /** A frase do `error` do grupo, para a dica de cada opção. */
  erro?: string;
  indicatorPlacement?: AureaRadioIndicatorPlacement;
  variant?: AureaRadioGroupVariant;
  /** O lote 148: o item diz onde está, dentro do grupo, para o destaque ir até ele. */
  medir?: (value: string, caixa: {x: number; y: number; width: number; height: number}) => void;
  grupo?: React.RefObject<unknown>;
}
/** O que o React Native deixa medir contra outro nó (o grupo): a caixa do item dentro dele. */
type MedivelNoGrupo = {measureLayout?: (outro: unknown, ok: (x: number, y: number, w: number, h: number) => void, falhou?: () => void) => void};
const GrupoDeRadio = React.createContext<ContextoDoGrupo | null>(null);

export interface RadioGroupProps extends ViewProps {
  /** O valor do item escolhido. Controlado: quem guarda é a tela. Sem ele, use o `defaultValue`. */
  value?: string;
  /** A opção que começa escolhida, quando quem guarda a escolha é o grupo (o mesmo nome da web). */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** A frase de ajuda embaixo do nome do grupo, em cima das opções. */
  description?: React.ReactNode;
  /** A frase de erro embaixo das opções: pinta o grupo de inválido e o leitor de tela a lê em cada opção. */
  error?: React.ReactNode;
  /** Escolha obrigatória: o asterisco no nome do grupo, como na web. Quem cobra a escolha é o app. */
  required?: boolean;
  /** Desliga o grupo inteiro. */
  disabled?: boolean;
  /** Pinta o grupo de erro (marca e rótulo na cor de perigo), como o estado inválido da referência. */
  invalid?: boolean;
  /**
   * O nome do grupo ("Forma de entrega"). Desde o item 70 (30/12/2026) ele aparece na tela em cima das opções, como na
   * web — antes só o leitor de tela o ouvia.
   */
  label?: string;
  /** Esconde o nome da tela, e o leitor de tela continua a ouvi-lo — o mesmo nome do `labelHidden` da web. */
  labelHidden?: boolean;
  /** `vertical` (padrão) ou `horizontal`, como a referência. */
  orientation?: "vertical" | "horizontal";
  /**
   * De que lado fica a marca, em todos os itens: `end` (padrão) ou `start`. A referência decide isso
   * pela ORDEM dos filhos do item (`<Radio />` antes ou depois do texto); aqui o texto é prop, então
   * o lado vira uma lista fechada de duas opções, com o nome que a referência usa para posição.
   */
  indicatorPlacement?: AureaRadioIndicatorPlacement;
  /**
   * `card` faz de cada item um cartão de escolha (CHK-01, 06/10/2026): o cartão INTEIRO é a opção,
   * com o papel de rádio para o leitor de tela. A pele é a do `Card` — o cartão comum, e o cartão
   * escolhido (`variant="selected"`) no item marcado. É como a referência monta essa peça (o exemplo
   * de `RadioGroup.Item` com uma superfície dentro); outra referência tem uma peça própria para isso.
   */
  variant?: AureaRadioGroupVariant;
  children?: React.ReactNode;
}

export interface RadioGroupItemProps extends Omit<PressableProps, "children" | "style" | "disabled"> {
  /** O valor que este item escreve no grupo quando é tocado. */
  value: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  /** Desliga só este item. */
  disabled?: boolean;
  /** Erro só neste item. */
  invalid?: boolean;
  /** O lado da marca só neste item; sem ele, vale o do grupo. */
  indicatorPlacement?: AureaRadioIndicatorPlacement;
  /**
   * Um ícone antes do texto (R-19, 01/10/2026). A referência não tem esta prop: no `RadioGroup.Item`
   * dela o ícone entra como mais um filho, e a Aurea traduz filho livre em nome de ícone, como em
   * todo o resto. Tamanho `iconLg` (24, o mesmo da marca; a referência usa 22 nos ícones de lista, que
   * não existe aqui — escolha do Victor), vão de 12 até o texto. Na opção escolhida sai a forma
   * cheia (ADR-0053), se o registro a tiver.
   */
  icon?: AureaIcon;
  /**
   * Conteúdo a mais, embaixo da descrição (CHK-01) — no cartão de escolha, o preço e a lista do
   * que o plano inclui. É texto para LER: o item inteiro já é o alvo do toque, e um botão aqui
   * dentro sumiria para o VoiceOver (a regra do `check 43`). O leitor de tela lê o `label` e a
   * `description`; o que este conteúdo diz de essencial vai no `accessibilityLabel` do item.
   */
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

function RaizDoGrupoDeRadio({
  value, defaultValue, onValueChange, description, error, required, disabled, invalid, label, labelHidden,
  orientation = "vertical", indicatorPlacement, variant = "list", style, children, ...rest
}: RadioGroupProps) {
  const t = useAureaTokens();
  // O DESTAQUE QUE DESLIZA (o lote 148, como a web): na lista, a linha escolhida tem o fundo suave (o texto a 6%), que sai
  // 12 dos lados, com o canto do cartão; na troca, ele anda até a nova com a mola firme (o `IndicadorQueDesliza`). Cada
  // item diz onde está DENTRO do grupo (medido contra o grupo, valendo também com um `Separator` ou uma caixa no meio).
  const lista = variant === "list";
  const grupo = React.useRef<unknown>(null);
  const [caixas, setCaixas] = React.useState<Record<string, {x: number; y: number; width: number; height: number}>>({});
  const medir = React.useCallback((v: string, c: {x: number; y: number; width: number; height: number}) => {
    setCaixas((cs) => {
      const a = cs[v];
      return a && a.x === c.x && a.y === c.y && a.width === c.width && a.height === c.height ? cs : {...cs, [v]: c};
    });
  }, []);
  const [, setPronto] = React.useState(false);
  // O grupo só guarda a escolha quando o app deu o `defaultValue`: sem ele e sem `value`, tudo como antes.
  const [guarda] = React.useState(defaultValue !== undefined);
  const [proprio, setProprio] = React.useState(defaultValue);
  const escolhido = value ?? proprio;
  const caixa = lista && escolhido != null ? caixas[escolhido] : undefined;
  // Item 63: o destaque sai 8 em cima e embaixo, como o da web (`inset: -space2 -space3`); o texto não encosta na borda.
  const alvo = caixa ? {x: caixa.x - t.size.space3, y: caixa.y - t.size.space2, width: caixa.width + 2 * t.size.space3,
    height: caixa.height + 2 * t.size.space2} : null;
  const mexeu = useAvisoDeMudanca(value);
  const escolher = (v: string) => { mexeu(); if (value === undefined && guarda) setProprio(v); onValueChange?.(v); };
  // A frase do `Form errors` no `Field name` em volta pinta as marcas de erro, como na web (o `error` do `Field`, não).
  const comFraseDoForm = !!React.useContext(AvisoDoCampoCtx)?.temFrase;
  const comErro = error != null && error !== false && error !== "";
  const invalido = invalid || comErro || comFraseDoForm;
  const frase = typeof error === "string" && error !== "" ? error : undefined;
  const contexto = React.useMemo(() => ({value: escolhido, onValueChange: escolher, disabled, invalid: invalido, erro: frase,
    indicatorPlacement, variant, medir: lista ? medir : undefined, grupo}),
    [escolhido, value, onValueChange, disabled, invalido, frase, indicatorPlacement, variant, lista, medir, mexeu]);
  // O nome na tela (item 70), como na web: em cima, a 16 das opções; com erro, vermelho (ADR-0094).
  const nomeNaTela = !labelHidden && !!label;
  const deitado = orientation === "horizontal";
  const vao = lista ? t.size.space4 : t.size.space3;
  const comDescricao = description != null && description !== false && description !== "";
  const s = folha(t);
  // O nome, com o asterisco da web quando a escolha é obrigatória, na cor da frase de erro e fora da leitura.
  const nome = nomeNaTela && (() => {
    const texto = invalido ? <Text size="sm" weight={500} tone="danger">{label}</Text> : label;
    if (!required) return texto;
    return (
      <View style={s.nomeObrigatorio}>
        {typeof texto === "string" ? <Text size="sm" weight={500} style={s.nomeQueQuebra}>{texto}</Text> : texto}
        <Text size="sm" weight={500} tone="danger"
              accessibilityElementsHidden importantForAccessibility="no-hide-descendants">*</Text>
      </View>
    );
  })();
  return (
    <GrupoDeRadio.Provider value={contexto}>
      <View
        ref={grupo as never}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        {...estadoAcessivel({disabled: !!disabled})}
        // o vão da web entre os itens (16); no cartão de escolha, 12, como os cartões dela
        style={[{gap: vao, flexDirection: deitado ? "row" : "column"},
          (nomeNaTela || comDescricao || comErro) && deitado && {flexWrap: "wrap"}, style]}
        {...rest}>
        {lista && <IndicadorQueDesliza alvo={alvo} aoFicarPronto={setPronto}
          style={{backgroundColor: preenchimento(t, 1), ...canto(t.size.radiusCard)}} />}
        {(nomeNaTela || comDescricao) && (() => {
          // Deitado, o nome toma a linha inteira e as opções vão para a de baixo. No cartão, o vão do grupo é 12: mais 4.
          const solto = [deitado && {width: "100%" as const}, !lista && {marginBottom: t.size.space1}];
          if (!comDescricao) return <Label style={solto}>{nome}</Label>;
          // A descrição encosta no nome, como na web: os dois numa caixa só.
          return (
            <View style={solto}>
              {nomeNaTela && <Label>{nome}</Label>}
              {typeof description === "string" ? <Text size="xs" tone="muted">{description}</Text> : description}
            </View>
          );
        })()}
        {children}
        {comErro && (
          // A 8 das opções, como na web.
          <View style={[{marginTop: t.size.space2 - vao}, deitado && {width: "100%"}]}>
            {typeof error === "string" ? <Text size="xs" tone="danger">{error}</Text> : error}
          </View>
        )}
      </View>
    </GrupoDeRadio.Provider>
  );
}

function ItemDoGrupoDeRadio({
  value, label, description, disabled, invalid, indicatorPlacement, icon, style, accessibilityLabel,
  children, ...rest
}: RadioGroupItemProps) {
  const t = useAureaTokens();
  useRegraDoAltoContraste();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  const grupo = React.useContext(GrupoDeRadio);
  if (__DEV__ && !grupo) console.warn("Aurea: RadioGroup.Item fora de um RadioGroup não escolhe nada.");
  const escolhido = grupo?.value === value;
  const inativo = disabled ?? grupo?.disabled;
  const erro = invalid ?? grupo?.invalid;
  const marca = t.size.space6;
  const ponto = t.size.space2 + t.size.space05;
  const lado = indicatorPlacement ?? grupo?.indicatorPlacement ?? "end";
  const noInicio = lado === "start";
  const cartao = grupo?.variant === "card";
  const semMarca = cartao && lado === "none";
  // O lote 139: o ponto entra com a mola firme, como o do `Radio` solto. O lote 148: o que sai encolhe (a marca cheia), e o
  // cartão escolhido SOBE 4 com a mola firme, como o da web (deixou de ser: desce no tempo curto).
  const entra = useMarcaQueEntra(escolhido);
  const sai = useMarcaQueSai(escolhido);
  const sobe = useSobeQuandoEscolhido(cartao && escolhido);
  const proprio = React.useRef<MedivelNoGrupo | null>(null);
  const aoMedir = grupo?.medir ? () => {
    const no = proprio.current, raiz = grupo.grupo?.current;
    if (!no?.measureLayout || !raiz) return;
    no.measureLayout(raiz, (x, y, width, height) => grupo.medir?.(value, {x, y, width, height}), () => {});
  } : undefined;
  const texto = (label != null || description != null || children != null) && (
    <View key="texto" style={{flex: 1, minWidth: 0}}>
      {typeof label === "string"
        ? <Text size="base" weight={500}>{label}</Text> : label}
      {/* 🔴 Era `size="sm"`, que no telefone é **16** (o mapa da ADR-0050 sobe um degrau) — e o
          comentário do topo sempre disse `text-sm`, o 14 da descrição da referência. Medido
          na vitrine de 01/10/2026: rótulo e descrição saíam do mesmo tamanho. `xs` é o 14, o
          mesmo do `Checkbox` e do `Switch`. */}
      {description != null && (typeof description === "string"
        ? <Text size="xs" tone="muted">{description}</Text> : description)}
      {/* CHK-01: o conteúdo a mais (preço, lista) desce com o vão da casa entre blocos. */}
      {children != null && <View style={{marginTop: t.size.space3}}>{children}</View>}
    </View>
  );
  const marcaDesenhada = (
    <View key="marca" {...marcaHC(escolhido ? "ligada" : "desligada")} style={[
      s.marcaBase,
      {width: marca, height: marca, ...canto(t.size.radiusFull)},
      escolhido && {backgroundColor: t.color.controlSelected, borderColor: "transparent"},
      erro && contornoDeErro(t),
    ]}>
      {!escolhido && sai.saindo && <Animated.View pointerEvents="none" style={{width: marca - 2 * t.size.borderWidth, height: marca - 2 * t.size.borderWidth,
                                  ...canto(t.size.radiusFull), backgroundColor: t.color.controlSelected, transform: [{scale: sai.v}]}} />}
      {escolhido && <Animated.View {...marcaHC("miolo")} style={{width: ponto, height: ponto, ...canto(t.size.radiusFull),
                                  backgroundColor: marcaDoControle(t, t.color.controlSelectedDot, maisContraste),
                                  transform: [{scale: entra}]}} />}
    </View>
  );
  // O ícone é decorativo: o rótulo já diz o que a opção é, e o `Icon` sem `label` sai da árvore
  // de acessibilidade. ADR-0094: no erro, o nome e o ícone da OPÇÃO ficam na cor do texto (como na web); quem fica
  // vermelho é o contorno da marca e o rótulo do campo.
  const glifo = icon != null && (
    <Icon key="icone" name={icon} size="lg" weight={escolhido ? "fill" : "regular"}
          color={t.color.foreground} />
  );
  return (
    <PressavelQueSobe
      ref={proprio as never}
      onLayout={aoMedir}
      onPress={inativo || escolhido ? undefined : () => grupo?.onValueChange?.(value)}
      disabled={inativo}
      accessibilityRole="radio"
      {...estadoAcessivel({checked: escolhido, disabled: !!inativo})}
      accessibilityLabel={accessibilityLabel ?? (typeof label === "string" ? label : undefined)}
      accessibilityHint={[grupo?.erro, typeof description === "string" ? description : undefined].filter(Boolean).join(". ") || undefined}
      style={[
        {flexDirection: "row", alignItems: "center", justifyContent: "space-between",
         gap: t.size.space3, minHeight: t.size.targetMin},
        // CHK-01: no cartão a marca sobe para a altura do título (o cartão pode ser alto — preço,
        // lista —, e uma marca no meio dele não diz de quem é). A pele é a do `Card`, e ela existe
        // DESDE A MONTAGEM, com fundo e borda: escolher só troca as cores. É a regra que a `0.19.1`
        // pagou no Android — caixa que ganha a pintura depois de montada perde o raio.
        cartao && s.itemCartao,
        cartao && escolhido && s.itemCartaoEscolhido,
        cartao && erro && contornoDeErro(t),
        cartao && {transform: [{translateY: sobe.interpolate({inputRange: [0, 1], outputRange: [0, -t.size.space1]})}]},
        inativo && s.desabilitado, style,
      ]}
      // ADR-0094: o erro do grupo não chega ao navegador por `aria-invalid` (o papel `radio` não o tem), e o `invalid` do
      // grupo não precisa de frase. A marca `data-aurea-invalid` (só no `react-native-web`; no aparelho é ignorada, como a
      // do cartão de contorno) é o que a varredura do site lê para aceitar o contorno vermelho.
      // O cartão escolhido SEM a marca (`indicatorPlacement="none"`): no alto contraste do Windows o fundo dele some, e
      // nada mais diz qual é o escolhido — ele leva a marca "escolhida" (o destaque do sistema), como o cartão da web
      // (`.radio-group-cards > .radio:has(input:checked)`). As duas marcas vão num `dataSet` só: dois espalhados, o
      // segundo apagaria o primeiro.
      {...juntarMarcas(marcaDoEstilo("aureaInvalid", erro ? "true" : undefined), semMarca && escolhido ? marcaHC("escolhida") : {})}
      {...rest}>
      {/* A ordem é a da referência: o lado da marca sai da ordem dos filhos. Com a marca no início,
          o vão de 12 continua entre ela e o texto, e o texto ocupa o resto da linha. O ícone
          fica sempre colado ANTES do texto, como o prefixo de item de lista dela. */}
      {semMarca ? [glifo, texto] : noInicio ? [marcaDesenhada, glifo, texto] : [glifo, texto, marcaDesenhada]}
    </PressavelQueSobe>
  );
}
// O item do grupo anda (o cartão que sobe, o lote 148): o `Pressable` de sempre, que aceita estilo animado.
const PressavelQueSobe = Animated.createAnimatedComponent(Pressable);

/**
 * Um conjunto de opções em que só uma fica escolhida — o `RadioGroup` da referência.
 *
 *     <RadioGroup label="Forma de entrega" value={entrega} onValueChange={setEntrega}>
 *       <RadioGroup.Item value="normal" label="Normal" description="Em 5 a 7 dias úteis" />
 *       <Separator />
 *       <RadioGroup.Item value="expressa" label="Expressa" description="Em 2 a 3 dias úteis" />
 *     </RadioGroup>
 *
 * Os filhos são livres: entre os itens cabe um `Separator`, e o grupo inteiro cabe num `Card`,
 * como no exemplo da referência. Tocar no item já escolhido não muda nada. Com
 * `indicatorPlacement="start"` a marca vai para o início da linha.
 */
export const RadioGroup = Object.assign(RaizDoGrupoDeRadio, {Item: ItemDoGrupoDeRadio});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Switch
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * ⚠ **Ele TIRAVA a `description`, e passou a aceitá-la em 17/09/2026** — pedido do consumidor
 * (uma linha de explicação embaixo de "Desbloqueio por digital", no Perfil).
 *
 * ⚠ **E isto é uma frente em que o nativo vai ADIANTE da web, não atrás — declarado, não
 * escondido.** Medido em `packages/react/src/markup.tsx`: lá o `Checkbox` tem `description`, o
 * `Radio` **não**, e o `Switch` **não**. Aqui os três têm. A dívida passa a ser da web, e quem
 * mexer nela deve fechar a diferença em vez de reabrir esta.
 */
export interface SwitchProps extends ControleProps {
  /** `end` (o mesmo nome da web): o nome e a descrição na frente, a chave no fim da linha. Padrão: `start`. */
  indicatorPlacement?: "start" | "end";
}

/**
 * O interruptor.
 *
 * ⚠ **NÃO é o `Switch` do React Native**, pela mesma razão que o `Spinner` não é o
 * `ActivityIndicator`: aquele desenha o interruptor do sistema no Android e o do iOS no iOS —
 * duas aparências que o `CLAUDE.md` proíbe em voz alta. As medidas são as do interruptor da
 * referência (0.32.0): trilho de 48 × 24 e bolinha em cápsula de 28 × 20, a 2 da borda.
 *
 * ⚠ **E ele respeita "menos movimento"**: com a preferência ligada, o polegar salta em vez de
 * deslizar. O estado continua o mesmo — o que some é a animação, não a informação.
 */
export function Switch({
  label, description, checked, onChange, onCheckedChange, disabled, size, style, testID, accessibilityLabel,
  align = "start", labelHidden, indicatorPlacement = "start",
}: SwitchProps) {
  const t = useAureaTokens();
  useRegraDoAltoContraste();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  const campo = useCampo();
  const tam = size ?? campo?.size ?? "md";
  const inativo = disabled ?? campo?.disabled;
  const reduzir = useReduceMotion();
  const temTexto = !labelHidden && (label != null || description != null);
  const mexeu = useAvisoDeMudanca(checked);
  const noFim = indicatorPlacement === "end";

  // 0.32.0: o interruptor da referência — trilho 48 × 24 e bolinha em CÁPSULA de 28 × 20, a 2 da
  // borda de fora (era trilho 42 × 24 e bolinha redonda de 18). Na altura de toque: o trilho é a
  // altura do controle por METADE dela (a largura é o dobro da altura, como na web); a bolinha é a
  // altura do trilho menos 4 e 8 mais larga que alta. sm 40 × 20 / 24 × 16 · lg 56 × 28 / 32 × 24.
  const h = alturaDoTamanho(t, tam);
  const larguraDoTrilho = h;
  const alturaDoTrilho = h / 2;
  const alturaDoPolegar = alturaDoTrilho - 2 * t.size.space05;
  const larguraDoPolegar = alturaDoPolegar + t.size.space2;
  // O curso deixa os mesmos 2 da borda de fora na outra ponta (a conta do `--switch-x` da web).
  const curso = larguraDoTrilho - larguraDoPolegar - 2 * t.size.space05;
  // O `align` (bloco 1, 24/10/2026): o tipo vem do `ControleProps` e o `Switch` não lia — com `start`, o trilho ficava no
  // meio do bloco do rótulo longo. A mesma conta do `ControleMarcado`: o meio do trilho no meio da PRIMEIRA linha.
  const linha = t.size.textBase * t.size.leadingNormal;
  // O padrão é o `start` desde o lote 139 (*"No alto, nos dois"*, 03/12/2026): com o trilho mais alto que a linha, desce o texto.
  const noTopo = align === "start" ? {marginTop: Math.max(0, (linha - alturaDoTrilho) / 2)} : null;
  const textoNoTopo = align === "start" && alturaDoTrilho > linha ? {marginTop: (alturaDoTrilho - linha) / 2} : null;

  const pos = React.useRef(new Animated.Value(checked ? 1 : 0)).current;
  React.useEffect(() => {
    const destino = checked ? 1 : 0;
    if (reduzir === true) { pos.setValue(destino); return; }
    if (reduzir === null) return;
    // O lote 139 (o 1.0-G, ADR-0096): a bolinha viaja com a MOLA FIRME, a mesma da web (`.switch-track:after`,
    // `--spring-firm`) — sai rápido, passa de leve e assenta. Era o tempo e a curva comuns (o lote 121, `durationBase` e
    // `easeStandard`), e antes `duration: 160` escrito à mão. A chave apertada continua como é (22/11/2026).
    const a = Animated.spring(pos, {toValue: destino, ...t.spring.springFirm, useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [checked, pos, reduzir, t.spring.springFirm]);

  // Em variável para a ordem trocar com `indicatorPlacement="end"`.
  const trilho = (
    <View {...marcaHC(checked ? "ligada" : "desligada")} style={[
      s.trilho, noTopo,
      {width: larguraDoTrilho, height: alturaDoTrilho},
      checked && {backgroundColor: t.color.controlSelected, borderColor: "transparent"},
    ]}>
      <Animated.View {...marcaHC("miolo")} style={[
        s.polegar,
        {width: larguraDoPolegar, height: alturaDoPolegar,
         backgroundColor: checked ? marcaDoControle(t, t.color.controlThumb, maisContraste) : t.color.mutedForeground,
         transform: [{translateX: pos.interpolate({inputRange: [0, 1], outputRange: [0, curso]})}]},
      ]} />
    </View>
  );

  return (
    <Pressable
      testID={testID}
      onPress={inativo ? undefined : () => { mexeu(); onCheckedChange?.(!checked); onChange?.(!checked); }}
      disabled={inativo}
      accessibilityRole="switch"
      {...estadoAcessivel({checked: !!checked, disabled: !!inativo})}
      // O `accessibilityLabel` de fora vence o `label` escrito — ver a prop, em `ControleProps`.
      accessibilityLabel={accessibilityLabel ?? (typeof label === "string" ? label : campo?.label)}
      // Mesma regra do `ControleMarcado`: a descrição vira DICA quando é texto. Sem isto ela
      // desenha na tela e não existe para quem usa leitor de tela.
      accessibilityHint={typeof description === "string" ? description : campo?.hint}
      // 🔴 SEM RÓTULO E SEM DESCRIÇÃO, A RAIZ É O TRILHO E MAIS NADA — e isto é conserto de um
      // defeito que só aparece no ANDROID, achado pelo consumidor em 19/09/2026.
      //
      // A coluna de texto abaixo tem `flex: 1` e existia mesmo vazia. Dentro de uma fileira — uma
      // linha de `NavList`, onde o valor-componente é IRMÃO do miolo (`navigation.tsx:248`) — esse
      // `flex: 1` faz a raiz do `Switch` tomar toda a largura que sobra. O miolo, que também tem
      // `flex: 1`, encolhe até restar só o ícone, e o NOME DA LINHA SOME.
      //
      // ⚠ **No navegador o defeito não aparece**, porque lá a divisão de espaço entre dois
      // irmãos com `flex:1` parte da largura do conteúdo. É a mesma família do `padding-block` do
      // `Input`: o que a cascata resolve de graça, aqui é conta explícita.
      style={[
        // Sem toque a mais: o interruptor do nativo da referência não tem `hitSlop` (a caixa e o rádio têm 6).
        {flexDirection: "row", alignItems: align === "start" ? "flex-start" : "center"},
        // 0.32.0: 12 até o texto, o vão do campo de controle da referência e o do `Checkbox` (era 10).
        temTexto && {gap: t.size.space3},
        inativo && s.desabilitado, style,
      ]}>
      {noFim ? null : trilho}
      {/* O MESMO desenho do `ControleMarcado` acima — coluna com rótulo e, embaixo, a linha
          esmaecida. Copiar a forma e não inventar outra é o que faz os três controles lerem
          igual; `flex: 1` para o texto usar o que sobra da largura.
          ⚠ E ela só existe QUANDO HÁ TEXTO — ver o comentário grande na raiz. */}
      {temTexto && (
        <View style={[{flex: 1}, textoNoTopo]}>
          {typeof label === "string" ? <Text size="sm">{label}</Text> : label}
          {description != null && (typeof description === "string"
            ? <Text size="xs" tone="muted">{description}</Text> : description)}
        </View>
      )}
      {noFim ? trilho : null}
    </Pressable>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// SegmentedControl
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface SegmentedControlProps extends ViewProps {
  /**
   * `disabled` no item (o AUD-1, parte 4 — 22/11/2026): só aquele segmento fica indisponível, apagado e sem escolha, e o leitor
   * de tela o ouve como indisponível — como a aba do `Tabs` e o segmento da web. O `disabled` do controle continua apagando todos.
   */
  items: Array<{value: string; label: React.ReactNode; disabled?: boolean;
    /** O desenho antes do nome (o lote 139 — o mesmo nome da web): 16, a 8 do nome; o escolhido troca para a forma cheia. */
    icon?: AureaIcon;
    /** O SELO depois do nome (o lote 148 — a chave de plano: "Economize 20%"), o mesmo nome da web. Escolhido, o selo ganha o
     *  tom de sucesso e o texto troca para o `selectedBadge`, só nas letras que mudam. */
    badge?: string;
    /** O texto do selo com o segmento escolhido ("Você economiza R$ 48"). Sem ele, o mesmo `badge`. */
    selectedBadge?: string;
    /** O PREÇO QUE ROLA (o lote 148, o mesmo nome da web): os algarismos do selo giram até o valor novo quando o texto dele
     *  muda — o rolo do número do `KPI`, em vez de as letras trocarem. Com menos movimento, de uma vez. */
    rollingBadge?: boolean}>;
  value?: string;
  /** Chamado com o segmento escolhido. O mesmo nome das outras escolhas, e o da web. */
  onValueChange?: (v: string) => void;
  /** @deprecated Use `onValueChange`. Continua valendo; com os dois, rodam os dois. */
  onChange?: (v: string) => void;
  /** Nome do grupo para o leitor de tela. */
  label?: string;
  /**
   * A altura (o lote 139 — os nomes e a conta da web): a cápsula na altura do controle do degrau — `sm`, `md` (o padrão),
   * `lg`, `xl` — e `2xl`, o segmento de 48 com o ícone de 20 e a letra 16.
   */
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  /** A chave QUEBRA a linha quando não cabe (o lote 139 — o nome da web), em vez de rolar; o trilho ganha o canto do cartão. */
  wrap?: boolean;
  /** `vertical` (o lote 139 — o nome da web): em pé, cada segmento na largura toda, com o canto do cartão. */
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  /** Onde o controle fica quando cabe na linha: `start` (padrão), `center` ou `end` (E3). */
  justify?: AureaFilaJustify;
  /**
   * Ocupa a linha inteira, repartindo a sobra entre os segmentos — como na referência (A5,
   * 06/10/2026). Nenhum segmento fica menor que o rótulo: quando as opções não cabem, o controle
   * rola, como sem a prop. Com `fullWidth`, o `justify` não tem efeito.
   */
  fullWidth?: boolean;
  /**
   * A cor do segmento aceso (ADR-0084, 27/10/2026), em seis estilos aprovados pelo Victor em 26/10/2026, os mesmos da web:
   * `current` (a cápsula amarela de sempre — o padrão), `neutral` (a cápsula branca com sombra), `contrast` (o grafite),
   * `brand` (o amarelo), `ring` (a cápsula neutra com o aro amarelo) e `dot` (a cápsula neutra com o ponto amarelo antes
   * do nome — o lugar do ponto fica reservado em todos, para a largura não pular quando a escolha muda). E `emphasis` (o
   * site B, 02/11/2026): a cápsula branca com sombra e a letra do destaque — o amarelo no escuro, o texto no claro.
   */
  selectedStyle?: AureaSegmentedControlSelectedStyle;
}
/** Os seis estilos do segmento aceso (ADR-0084). */
export type AureaSegmentedControlSelectedStyle = "current" | "neutral" | "contrast" | "brand" | "ring" | "dot" | "emphasis";

/**
 * Um de poucos, lado a lado.
 *
 * É um dos **dois** componentes deste lote que declaram motor Base UI na web
 * (`@base-ui/react/radio-group`), e o que o motor entrega lá são as **setas do teclado**. **Não
 * há teclado aqui**, então o que resta é o que já se faz à mão: papel de grupo de rádio, um
 * `radio` por segmento, e o estado `selected` em quem está escolhido.
 */
export function SegmentedControl({
  items, value, onValueChange, onChange: onChangeAntigo, label, disabled, justify, fullWidth, selectedStyle, size = "md", wrap, orientation = "horizontal",
  style, ...rest
}: SegmentedControlProps) {
  const onChange = juntarAvisos(onValueChange, onChangeAntigo);
  const t = useAureaTokens();
  const s = folha(t);
  const pele = peleDoSegmento(t, selectedStyle);
  // No cartão `inset` o trilho era da cor dele; com a letra apagada em cima, 6% (item 28, o par da web).
  const noInset = useFundoEmVolta() === "inset" && {backgroundColor: preenchimento(t, 1)};
  const campo = useCampo();
  const inativo = disabled ?? campo?.disabled;
  // S-04 (05/11/2026): o escolhido DESLIZA de um segmento ao outro (`deslize.tsx`). A pintura do indicador é a mesma do
  // segmento aceso; enquanto ele não está no lugar, o segmento se pinta sozinho, como sempre.
  const emPe = orientation === "vertical";
  const quebra = !!wrap && !emPe;
  // O TOQUE DE 44 (o lote 145, 04/12/2026 — o Victor, na bancada: "Bancada Aprovada", a forma "igual às abas em cápsula"):
  // deitado e numa linha só, a opção que se toca tem o recheio transparente em cima e embaixo, e a cápsula que se pinta vai
  // DENTRO dela, na altura do controle. É a conta das abas em cápsula do `Tabs` (o lote 121): o fundo cinza com 44, a
  // cápsula com 36. Não é `hitSlop`: o TalkBack não o enxerga. Em pé e com quebra, como era.
  const deitada = !emPe && !quebra;
  // A altura do degrau (o lote 139): a cápsula na altura do controle dele; o `2xl` é o segmento de 48 com o recheio de 4
  // em volta, a conta da web (`.segmented-2xl`).
  const altura = size === "sm" ? t.size.controlHSm : size === "lg" ? t.size.controlHLg : size === "xl" ? t.size.controlHXl
    : size === "2xl" ? t.size.space12 + 2 * t.size.space1 : t.size.controlHMd;
  const grande = size === "2xl";
  const folga = deitada ? Math.max(t.size.space1, ((t.size.targetMin ?? 44) - altura) / 2) : 0;
  const fila = useFilaQueDesliza(value, folga);
  const pinturaDoAceso = [s.segmentoAtivo, pele && {backgroundColor: pele.fundo,
    boxShadow: [...(pele.aro ? [aroDoEstilo(t, pele.aro)] : []), ...(pele.sombra ? t.shadowLayers.shadowSm : [])]}];
  // Deitada, a cápsula que se pinta é um `View` DENTRO da opção que se toca (o lote 145). `collapsable={false}`: caixa só
  // com canto que ganha cor depois de montada sai QUADRADA no Android (react-native#52415, `native-capsula-android.test.tsx`).
  const embrulhar = (conteudo: React.ReactElement<{children?: React.ReactNode}>, ativo: boolean, comPonto: boolean) =>
    !deitada ? conteudo.props.children : (
    <View collapsable={false} style={[s.segmento, {minHeight: altura}, ativo && !fila.pronto && pinturaDoAceso,
      comPonto && s.segmentoComPonto]}>
      {conteudo}
    </View>
  );
  const trilho = (
    // 🔴 ELE NÃO ROLAVA, E ISSO NÃO ERA ESCOLHA — ERA TRADUÇÃO QUE FALTOU.
    // O consumidor mediu em 17/09/2026: seis tipos de manutenção não cabem numa tela de 360dp, e
    // o filtro por projeto cresce sem limite. **A web já resolvia isso**, e a linha está lá:
    //     aurea.css:2127, em tela de até 640px:
    //     .tabs,.pagination,.segmented { max-width:100%; overflow-x:auto; }
    // ⚠ **A primeira resposta que eu ia dar era criar um componente de "chips"** — e abrir a
    // referência máxima desmontou isso: o chip de lá é um RÓTULO, sem estado de escolha. Um
    // terceiro jeito de escolher seria inventar o que já existe.
    // O sinal de "tem mais" e a razão de não usar borda esmaecida estão no `rolagem.tsx`.
    // ⚠ A opacidade de desabilitado fica SÓ na cápsula. Pô-la aqui também multiplicaria
    // 0,5 por 0,5 — o controle sumiria em vez de esmaecer.
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label ?? campo?.label}
        style={[s.segmentada, noInset, deitada ? s.segmentadaDeToque : {minHeight: altura}, fullWidth && s.segmentadaCheia,
          quebra && {flexWrap: "wrap", ...canto(t.size.radiusCard)},
          emPe && {flexDirection: "column", alignSelf: "stretch", ...canto(t.size.radiusCard)},
          inativo && s.desabilitado, style]}
        {...marcaDoEstilo("segmentStyle", selectedStyle)}
        {...rest}>
        <IndicadorQueDesliza alvo={fila.alvo} aoFicarPronto={fila.aoFicarPronto} style={[canto(t.size.radiusControl), pinturaDoAceso]} />
        {items.map((it) => {
          const ativo = it.value === value;
          // Indisponível sozinho (o item) ou com o grupo (o controle). Com o controle, o apagado já vem da fila inteira.
          const fora = inativo || it.disabled;
          return (
            <Pressable
              key={it.value}
              onLayout={fila.medir(it.value)}
              onPress={fora ? undefined : () => onChange?.(it.value)}
              disabled={fora}
              accessibilityRole="radio"
              {...estadoAcessivel({checked: ativo, disabled: !!fora})}
              accessibilityLabel={typeof it.label === "string" ? it.label : undefined}
              style={deitada
                ? [{paddingVertical: folga, justifyContent: "center"}, fullWidth && s.segmentoCheio,
                  it.disabled && !inativo && {opacity: t.size.opacityDisabled}]
                : [s.segmento, fullWidth && s.segmentoCheio, ativo && !fila.pronto && pinturaDoAceso,
                  (pele?.ponto || it.icon != null || it.badge != null) && s.segmentoComPonto,
                  quebra && {minHeight: altura - 2 * t.size.space1},
                  emPe && {alignSelf: "stretch", paddingVertical: t.size.space2},
                  it.disabled && !inativo && {opacity: t.size.opacityDisabled}]}>
            {embrulhar(<>
            {/* O ponto do `dot`: o lugar existe em todos os segmentos, e só o aceso o pinta. `collapsable={false}`: caixa
                só com raio que ganha cor depois de montada sai QUADRADA no Android (react-native#52415, a regra do
                `native-capsula-android.test.tsx`). */}
            {pele?.ponto && <View collapsable={false} style={[s.pontoDoSegmento, ativo && {backgroundColor: t.color.primary}]} />}
            {it.icon != null && <Icon name={it.icon} size={grande ? "md" : "sm"} weight={ativo ? "fill" : "regular"}
              color={ativo ? (pele?.letra ?? t.color.primaryForeground) : t.color.mutedForeground} />}
            {typeof it.label === "string"
              ? <Text size={grande ? "base" : "sm"} weight={ativo ? 600 : 400}
                      // 🔴 ERA `foreground`, E ISSO QUEBRAVA A LINGUAGEM DE SELECIONADO.
                      // Achado pelo consumidor em 17/09/2026. A web pinta o escolhido com a
                      // MARCA (`aurea.css:937-938`), e o comentário de cima daquela regra diz
                      // que nav ativo, aba ativa, item de lista e botão ligado mostram o mesmo
                      // sinal — ordem do Victor, 24/07. O `SegmentedControl` daqui discordava
                      // da web **e do `BottomNav` deste mesmo pacote**, que já usa este token.
                      //
                      // ⚠ **`primaryEmphasis` e NÃO `primary`, e a razão está no CSS:** *"sem
                      // fundo, a marca vira TEXTO, e o amarelo puro"* não se lê no claro
                      // (`aurea.css:358`). É a mesma lição que a `0.8.3` pagou no `Button`.
                      // No escuro os dois valem o mesmo amarelo; no claro este aprofunda.
                      //
                      // ~~⚠ Uma divergência declarada: o token, e não a mistura da web.~~ → A COR
                      // DA WEB (bloco 1, 23/10/2026): desde a ADR-0076 o token é o AZUL no claro,
                      // e o Victor viu a aba "Mês" azul no app (*"pq ficou azul se na web não é
                      // azul?"*). ~~A aba escolhida é a mistura da web, `corDoEscolhido`.~~ → Desde
                      // 24/10/2026 a cápsula escolhida é o amarelo do botão (ver `segmentoAtivo`), e
                      // o nome vai na tinta do botão.
                      style={{color: ativo ? (pele?.letra ?? t.color.primaryForeground) : t.color.mutedForeground}}>
                  {it.label}
                </Text>
              : it.label}
            {it.badge != null && <Badge size="sm" tone={ativo ? "success" : "neutral"}
                // O selo neutro era da cor do trilho (item 28, o par da web).
                style={ativo ? undefined : {backgroundColor: preenchimento(t, 2)}}>
              {it.rollingBadge
                ? <NumeroQueRola linha={LETRA_DO_SELO(t, "sm").lineHeight}
                    render={(x) => <Text weight={500} style={[LETRA_DO_SELO(t, "sm"), {color: ativo ? acentoDoTom(t, "success") : t.color.secondaryForeground}]}>{x}</Text>}>
                    {ativo ? it.selectedBadge ?? it.badge : it.badge}</NumeroQueRola>
                : ativo ? it.selectedBadge ?? it.badge : it.badge}</Badge>}
            </>, ativo, !!(pele?.ponto || it.icon != null || it.badge != null))}
          </Pressable>
          );
        })}
      </View>
  );
  // Em pé ou quebrando a linha, a chave não rola: ela cabe por desenho.
  return quebra || emPe ? trilho : <FilaRolante justify={justify} fill={fullWidth}>{trilho}</FilaRolante>;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Select — o "motor novo sobre `Modal`" que a §5.2.4 previu
// ─────────────────────────────────────────────────────────────────────────────────────────────

// O lote 140 (as listas com vida): o nome que chega no gatilho e a cascata das opções ao abrir (a do menu, lote 137).
// Import aqui, perto de quem usa, e não no topo: o topo do arquivo é mexido por outros lotes ao mesmo tempo.
import {useValorQueChega as useNomeQueChega, useEntradaQueAssenta as useEntradaDaFolha, estiloDaCascata as cascataDaOpcao} from "./vida.js";

/**
 * O indicador da opção escolhida, nas listas do `Select` e do `Combobox` (0.32.0): o da referência
 * — a caixa de 20 com o `check` de 16 — e o mesmo glifo da coluna `.combobox-check` da web. A cor
 * é a do destaque (`primaryEmphasis`): o amarelo no escuro e, desde a ADR-0076, o azul no claro. Sai do
 * arquivo, não do pacote — e é função, não componente, para não contar como peça nova. ⚠ Pede o
 * `check` no registro de ícones do app; sem ele, o aviso de desenvolvimento do `Icon` diz o import.
 */
export const indicadorDaEscolhida = (t: AureaTokens) => (
  <View style={folha(t).indicador}>
    {/* A cor do visto da web (`.combobox-check`): a marca, nos dois temas — o destaque era o azul no claro (23/10/2026). */}
    {/* D4 (aprovado em 19/10/2026 e visto na imagem em 14/11/2026, *"pode"*): cinza, como a marca da web e da referência. */}
    <Icon name="check" size="sm" color={t.color.mutedForeground} />
  </View>
);

export interface SelectProps {
  items: Array<{value: string; label: string; disabled?: boolean}>;
  value?: string;
  /** A opção que começa escolhida, quando quem guarda a escolha é o `Select` (o mesmo nome da web). */
  defaultValue?: string;
  /** Chamado com o item escolhido. O mesmo nome das outras escolhas, e o da web. */
  onValueChange?: (v: string) => void;
  /** @deprecated Use `onValueChange`. Continua valendo; com os dois, rodam os dois. */
  onChange?: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  size?: AureaFieldSize;
  /** O glifo da seta. Registre-o, ou passe `false`. */
  chevron?: AureaIcon | false;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * A escolha de um de muitos.
 *
 * ⚠ **Não existe `<select>` no React Native**, e é aqui que a §5.2.4 acertou a previsão: *"decisão
 * de motor nova, componente a componente, sobre `Modal`/`Pressable`/`AccessibilityInfo` do próprio
 * RN"*. O gatilho parece o `.input` da web (mesma altura, mesma borda, a mesma seta à direita); a
 * lista é uma folha que sobe de baixo, que é o idioma do telefone — um menu suspenso do tamanho de
 * um `<select>` de desktop seria intocável com o polegar.
 *
 * ⚠ **O papel é `button` e não `combobox`.** `combobox` promete um campo em que se DIGITA para
 * filtrar; isto só abre uma lista. Prometer o que não se faz é o mesmo defeito do `tablist` no
 * Lote 3.
 *
 * ⚠ **Quem DIGITA para filtrar é o `Combobox`** (Lote 7, `busca.tsx`), e ele nasceu desta
 * lacuna — o consumidor bateu nela no cadastro. **A escolha entre os dois é de tamanho de
 * lista, e a linha é dura:** este monta todos os itens num `ScrollView` (abaixo), o que serve
 * para unidades, estados e tipos; um catálogo de milhares de linhas aqui não fica lento, trava.
 * O `Combobox` usa `FlatList` e aceita busca remota.
 */
export function Select({
  items, value, defaultValue, onValueChange, onChange: onChangeAntigo, placeholder, disabled, size, chevron = "caret-down", style, testID,
}: SelectProps) {
  const onChange = juntarAvisos(onValueChange, onChangeAntigo);
  const t = useAureaTokens();
  // ADR-0078: dentro de uma superfície branca o campo volta ao cinza.
  const naSuperficie = useNaSuperficie();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  // A folha sai do fluxo: pinta com os tokens do APP (ADR-0063 — ver `useTokensDoApp`).
  const tf = useTokensDoApp();
  const sf = folha(tf);
  const peleDaMarca = usePeleSobreAMarca();
  const campo = useCampo();
  const tam = size ?? campo?.size ?? "md";
  const inativo = disabled ?? campo?.disabled;
  const [aberto, setAberto] = React.useState(false);
  const mexeu = useAvisoDeMudanca(value);
  // O `Select` só guarda a escolha quando o app deu o `defaultValue`: sem ele e sem `value`, tudo como antes.
  const [guarda] = React.useState(defaultValue !== undefined);
  const [proprio, setProprio] = React.useState(defaultValue);
  const escolhida = value ?? proprio;
  const escolhido = items.find((i) => i.value === escolhida);
  // O lote 140: o nome novo chega de baixo (a opção vem depois da de antes) ou de cima; as opções entram uma depois da
  // outra quando a folha abre. Com menos movimento, nada se move.
  const chega = useNomeQueChega(escolhida, items.map((i) => i.value));
  const entrada = useEntradaDaFolha(aberto);

  return (
    <>
      <Pressable
        testID={testID}
        onPress={inativo ? undefined : () => setAberto(true)}
        disabled={inativo}
        accessibilityRole="button"
        accessibilityLabel={campo?.label}
        accessibilityHint={campo?.hint}
        accessibilityValue={{text: escolhido?.label}}
        {...estadoAcessivel({disabled: !!inativo, expanded: aberto})}
        style={[
          s.caixa,
          fundoDeCampo(t, naSuperficie, maisContraste),
          // 0.32.0: o gatilho da referência — 16 dos lados (era 13) e 12 entre o valor e a seta.
          // Os 12 de cima e de baixo dela são a altura de toque: 48 menos a linha de 24 do valor.
          {flexDirection: "row", alignItems: "center", justifyContent: "space-between",
           gap: t.size.space3, height: alturaDoTamanho(t, tam),
           paddingStart: dentroDaBorda(t, respiroDoTamanho(t, tam)), paddingEnd: dentroDaBorda(t, PONTA_DO_ICONE(t))},
          campo?.invalido && s.invalido,
          // Sobre a marca a tinta vence inválido — ver `usePeleSobreAMarca`.
          peleDaMarca,
          inativo && s.desabilitado,
          style,
        ]}>
        <Animated.View style={[{flexShrink: 1, minWidth: 0}, chega]}>
          <Text size={tam === "sm" ? "xs" : tam === "lg" ? "lg" : "md"}
                tone={escolhido ? "default" : "subtle"} numberOfLines={1}>
            {escolhido?.label ?? placeholder ?? ""}
          </Text>
        </Animated.View>
        {chevron && <Icon name={chevron} size="sm" color={peleDaMarca?.color ?? t.color.subtleForeground} />}
      </Pressable>

      <ForaDaMarca>
      <Modal visible={aberto} transparent animationType="slide" statusBarTranslucent
             navigationBarTranslucent onRequestClose={() => setAberto(false)}>
        {/* O toque fora fecha — é o que a pessoa espera de uma folha, e o `onRequestClose` acima
            é o BOTÃO VOLTAR do Android, que sem isso deixaria a folha presa. */}
        <View style={sf.fundoDaLista}>
          {/* 🔴 O FUNDO TOCÁVEL É IRMÃO, NÃO ANCESTRAL — ver o comentário abaixo. */}
          <Pressable style={sf.fundoDeToque} onPress={() => setAberto(false)} accessible={false} />
          {/* E4 (25/09/2026): a lista NÃO reivindica mais o toque. O `onStartShouldSetResponder`
              que morava aqui (conserto de 09/09) ficou redundante em 10/09, quando o fundo tocável
              virou IRMÃO da folha — o toque na lista não tem o fundo no caminho, por construção.
              E ele era o suspeito de a lista não rolar no Android: um `View` que vira dono do
              toque pelo JavaScript passa a INTERCEPTAR os movimentos seguintes no Android
              (`JSResponderHandler.onInterceptTouchEvent`), e o `ScrollView` de dentro não os
              recebe. Suspeita do app, não confirmada no aparelho: o aceite é o bloco E4 do
              `apps/native-smoke` (50 itens, rolar até o último).
              E10: a borda de baixo é o `RecuoDaFolha` (`screen.tsx`), igual nas três folhas. O
              `SafeAreaView` da 0.11.0 não recuava dentro do `Modal` — a razão está lá. */}
          {/* Item 65: o gesto de sair do VoiceOver (o Z de dois dedos) — o iPhone não tem botão voltar. */}
          <View style={sf.lista} onAccessibilityEscape={() => setAberto(false)}>
            <ScrollView keyboardShouldPersistTaps="handled">
              {items.map((it, i) => (
                <Animated.View key={it.value} style={cascataDaOpcao(entrada, i, tf.size.space1)}>
                <Pressable
                  disabled={it.disabled}
                  onPress={() => { mexeu(); if (value === undefined && guarda) setProprio(it.value); onChange?.(it.value); setAberto(false); }}
                  accessibilityRole="menuitem"
                  {...estadoAcessivel({selected: it.value === escolhida, disabled: !!it.disabled})}
                  style={[sf.opcao, it.disabled && sf.desabilitado]}>
                  {/* 0.32.0: o rótulo da opção da referência, 16 em peso médio em todas (a escolhida
                      era 600 e as outras 400); quem marca a escolhida é o indicador. */}
                  <Text size="md" weight={500} style={{flex: 1, minWidth: 0}}>{it.label}</Text>
                  {it.value === escolhida && indicadorDaEscolhida(tf)}
                </Pressable>
                </Animated.View>
              ))}
            </ScrollView>
            <RecuoDaFolha />
          </View>
        </View>
      </Modal>
      </ForaDaMarca>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Form
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface FormProps extends ViewProps {
  /**
   * As frases de erro por `name`, como na web: as que o servidor devolveu, ou as do esquema de validação do app. Cada
   * `Field name` mostra a sua. Guarde o objeto no estado: a frase que a pessoa já respondeu (mudando o valor) volta quando
   * chega um objeto novo.
   */
  errors?: Record<string, string | string[]>;
  children?: React.ReactNode;
}

/**
 * A pilha de campos, com o respiro do `--space-5`, e os erros por nome (`errors`).
 *
 * ⚠ **Não há `onSubmit`, e é de propósito.** Na web ele é o envio do `<form>`; **no React Native não há `<form>`, não há
 * `submit` nem validação de plataforma** — o botão do app chama a função do app, que já tem os valores.
 */
export function Form({errors, children, style, ...rest}: FormProps) {
  const s = folha(useAureaTokens());
  // O que a pessoa já respondeu, preso ao objeto `errors` em que aconteceu: um objeto novo traz as frases de volta.
  const [respondidas, setRespondidas] = React.useState<{de: ErrosDoForm; nomes: string[]} | null>(null);
  const limpar = React.useCallback((de: ErrosDoForm | undefined, nome: string) => {
    if (!de || !Object.prototype.hasOwnProperty.call(de, nome)) return;
    setRespondidas((r) => r?.de !== de ? {de, nomes: [nome]} : r.nomes.includes(nome) ? r : {de, nomes: [...r.nomes, nome]});
  }, []);
  const valor = React.useMemo(() => ({
    errors, limpar,
    frases: (nome: string) => {
      if (!errors || !Object.prototype.hasOwnProperty.call(errors, nome)) return SEM_FRASE;
      if (respondidas?.de === errors && respondidas.nomes.includes(nome)) return SEM_FRASE;
      return [errors[nome]].flat().filter(Boolean);
    },
  }), [errors, limpar, respondidas]);
  return (
    <ErrosDoFormCtx.Provider value={valor}>
      <View style={[s.formulario, style]} {...rest}>{children}</View>
    </ErrosDoFormCtx.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// KeyboardAvoidingView
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface KeyboardAvoidingProps extends ViewProps {
  children?: React.ReactNode;
  /** Deslocamento extra no topo — a altura de um `Topbar`, por exemplo. */
  offset?: number;
}

/**
 * A casca que levanta o formulário quando o teclado sobe.
 *
 * ⚠ **É a peça mais chata deste lote, e a razão é que o comportamento certo DIFERE por
 * plataforma** — está na documentação do próprio React Native e é medido, não folclore:
 *
 *     iOS      -> `padding`  · a janela não encolhe; é preciso empurrar o conteúdo
 *     Android  -> `height`   · o sistema já redimensiona a janela com `adjustResize`
 *
 * Um `behavior` só nos dois lados deixa metade dos aparelhos com o botão de salvar embaixo do
 * teclado — e é exatamente o formulário de uma tela do consumidor (§5.1), com teclado numérico
 * aberto, que morde primeiro.
 *
 * ⚠ **Não é dependência nova:** o `KeyboardAvoidingView` é do próprio React Native. O que a Aurea
 * acrescenta é a escolha de `behavior` por plataforma, para o app não ter de saber disso.
 */
export function KeyboardAvoiding({children, offset, style, ...rest}: KeyboardAvoidingProps) {
  return (
    <KeyboardAvoidingViewRN
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={offset}
      style={[{flex: 1}, style]}
      {...rest}>
      {children}
    </KeyboardAvoidingViewRN>
  );
}
