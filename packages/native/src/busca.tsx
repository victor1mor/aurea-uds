// Aurea nativo — a BUSCA: `Combobox` e `SearchField`.
//
// Lote 7 do `NATIVE.md` §8 — o primeiro lote que nasce de DEMANDA MEDIDA e não do plano: o alvo
// nativo fechou em 46 componentes em 11/09/2026, e o consumidor bateu em três lacunas na primeira
// tela que a pessoa toca. Esta é a primeira delas, e é a que bloqueia o cadastro.
//
// ── O QUE FALTAVA, LITERALMENTE ──────────────────────────────────────────────────────────────
// O `Select` (`inputs.tsx:576`) escreve a própria lacuna: *"O papel é `button` e não `combobox`.
// `combobox` promete um campo em que se DIGITA para filtrar; isto só abre uma lista."* Era
// honesto, e continua sendo — o `Select` não mudou. O que faltava era o componente que CUMPRE a
// promessa, e é este.
//
// E havia um agravante que a demanda não citava, medido aqui: a folha do `Select` usa
// `ScrollView` (`inputs.tsx:632`), que **monta todos os itens**. Um catálogo de milhares de
// linhas ali não fica lento — ele trava. Este usa `FlatList`, como o `DataList` do Lote 6 já
// fazia (`data.tsx:191`).
//
// ── A DIVERGÊNCIA DA WEB, E ELA É DELIBERADA ─────────────────────────────────────────────────
// **A demanda é busca REMOTA de seleção única, e essa combinação não existe na web.** Medido em
// `inputs-client.tsx`:
//
//     Combobox (seleção única)   -> `items` e filtro do Base UI, do lado do cliente. Sem `onInputChange`.
//     MultiCombobox (múltipla)   -> tem `onInputChange` + `loading`, e desliga o filtro (`filter={null}`)
//
// Ou seja: quem quer buscar no servidor E escolher UM item não tem componente na web. Copiar o
// contrato de lá deixaria o consumidor com um filtro de cliente sobre milhares de linhas que ele
// nem baixou.
//
// Então este componente soma `onSearchChange` + `loading` + `onEndReached` ao contrato de seleção
// única, e **a regra é uma só e vale para os dois lados**: se `onSearchChange` existe, a Aurea
// NÃO filtra — a lista que chega é a lista que aparece, e quem busca é o app. Sem ele, a Aurea
// filtra o que recebeu. É a mesma chave do `filter={null}` do `MultiCombobox`, escrita como
// presença de prop em vez de configuração de motor.
//
// É a mesma classe de divergência que a `Table` do Lote 6 assumiu (`columns`+`rows` em vez de
// `children`): quando a plataforma muda o problema, o contrato muda com ele — declarado, não
// escondido.
//
// ── ONDE SE DIGITA, E POR QUE NÃO É NO GATILHO ───────────────────────────────────────────────
// Na web o `<input>` É o combobox: digita-se nele e a lista desce ancorada. Aqui **o gatilho
// continua sendo um botão, e o campo de digitar mora DENTRO da folha**. Três razões medidas, não
// preferidas:
//
//   1. o teclado do telefone ocupa metade da tela. Um campo ancorado no meio de um formulário
//      abre o teclado por cima da própria lista — a folha sobe do rodapé e fica acima dele;
//   2. o gatilho precisa mostrar o ESCOLHIDO com a geometria do `.input` (mesma altura, mesma
//      borda, a mesma seta) — é o que faz o campo parecer um campo no formulário. Um campo de
//      texto ali mostraria o que se digitou, não o que se escolheu;
//   3. é o idioma dos seletores do próprio sistema, nos dois lados.
//
// ── A ACESSIBILIDADE, MEDIDA NO FONTE DO RN 0.87.1 (e não presumida) ─────────────────────────
// O Lote 5 ensinou que o RN ACEITA papel que não mapeia (`dialog` compila e vira `null`). Então
// os dois papéis daqui foram conferidos no fonte do `react-native@0.87.1` antes de usados:
//
//   `role="search"`   -> `accessibilityPropsConversions.h:64-65` traduz para
//                        `AccessibilityTraits::SearchField`, que o `RCTConversions.h:120-121`
//                        vira `UIAccessibilityTraitSearchField` no iOS; no Android o
//                        `ReactAccessibilityDelegate.kt:461` dá a `className`
//                        `android.widget.EditText`. **Mapeia nos dois.**
//   `role="combobox"` -> no Android o `ReactAccessibilityDelegate.kt:680-682` põe
//                        `roleDescription` de `R.string.combobox_description` (o TalkBack diz
//                        "caixa de combinação"); **no iOS não há trait equivalente** — não está
//                        na tabela do `RCTConversions.h`. Mapeia em UM lado.
//
// Por isso o gatilho é `button` com `expanded`, como o do `Select`: ele abre uma folha e não
// aceita digitação, então `button` é o que ele É nos dois sistemas. Quem digita é o campo da
// folha, e ele leva `search` — que mapeia nos dois.
import * as React from "react";
import {
  Animated, Easing, FlatList, Modal, PanResponder, Platform, Pressable, TextInput, View, useWindowDimensions, type TextInputProps,
  type StyleProp, type ViewStyle,
} from "react-native";
import {IconButton} from "./actions.js";
import {canto, cantosDeCima, criarFolha, estadoAcessivel, preenchimento, fundoDeCampo, bordaDeFoco, dentroDaBorda, semAnelDaWeb, contornoDeErro} from "./estilos.js";
import {useNaSuperficie} from "./superficie.js";
import {useMaisContraste} from "./contraste.js";
import {Spinner} from "./feedback.js";
import {Icon, type AureaIcon} from "./icon.js";
import {
  KeyboardAvoiding, alturaDoTamanho, indicadorDaEscolhida, respiroDoTamanho, PONTA_DO_ICONE, recuoDoBotaoNaPonta, useCampo,
  type AureaFieldSize, Label, useAvisoDeMudanca,
} from "./inputs.js";
import {useReduceMotion, driverNativo} from "./movimento.js";
import {useSobeQuandoMuda, useEntradaQueAssenta, estiloDaCascata, useMarcaQueEntra} from "./vida.js";
import {RecuoDaFolha} from "./screen.js";
import {Text} from "./text.js";
import {useAureaStrings, useAureaTokens, useTokensDoApp, ForaDaMarca, usePeleSobreAMarca} from "./theme.js";
import type {AureaTokens} from "./tokens.js";

// A altura e o respiro do campo vêm do `inputs.tsx` (0.32.0). Eram repetidos aqui, de propósito,
// para não tornar pública uma conta interna de lá — mas desde 02/10/2026 o `inputs.tsx` já os
// exporta ao `FileInput`, e a escala de toque mostrou o custo da cópia: duas contas para mudar
// juntas. Saem do arquivo, não do pacote.
const fonteDoTamanho = (t: AureaTokens, s: AureaFieldSize) =>
  s === "sm" ? t.size.textSm : s === "lg" ? t.size.textLg : t.size.textBase;  // ADR-0050: um degrau acima da web

// ── AS DUAS CONSTANTES DE INTERAÇÃO, e elas NÃO são geometria ────────────────────────────────
// Ficam nomeadas e no topo porque número solto no meio do componente é o que o `CLAUDE.md`
// passou a proibir em 12/09/2026. **Nenhuma das duas tem linha de `aurea.css` atrás, e não
// deveria ter:** uma é tempo de digitação, a outra é fração de viewport do motor de lista.
//
// 250 ms é o intervalo entre teclas de quem digita corrido. Abaixo disso a espera não junta
// letra nenhuma e cada tecla vira uma ida ao servidor; muito acima, a lista demora a reagir e a
// pessoa acha que o campo travou. `searchDelay` existe para o app discordar.
const ESPERA_PADRAO = 250;
// Fração da altura visível que sobra abaixo antes de pedir a próxima página. Meia tela de
// antecedência: menos que isso e a lista chega ao fim antes da resposta; mais, e o app pagina
// páginas que ninguém vai ver. É prop do `FlatList`, não medida de desenho.
const ANTECEDENCIA_DE_PAGINA = 0.5;

const folha = criarFolha((t: AureaTokens) => ({
  // O gatilho é o `.input` da web (`aurea.css:685`), igual ao do `Select` — mesma altura, mesma
  // borda, o mesmo raio de controle.
  caixa: {
    width: "100%", minWidth: 0,
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusControl),
    flexDirection: "row", alignItems: "center",
  },
  invalido: contornoDeErro(t),
  desabilitado: {opacity: t.size.opacityDisabled},
  // As ações do gatilho — limpar e a seta. O `.combobox-actions` da web (`aurea.css:1673`) é
  // absoluto sobre o campo; aqui é um irmão na linha, porque não há campo por baixo.
  // `space05` mede 2 — o mesmo valor, agora com nome. O `.combobox-actions` da web
  // (`aurea.css:1673`) usa `gap:2px` literal; aqui o token existe, então é ele que entra.
  acoes: {flexDirection: "row", alignItems: "center", gap: t.size.space05},

  // 🔴 O GATILHO É IRMÃO DO X, NÃO ANCESTRAL — defeito achado pelo consumidor em 16/09/2026.
  // O `IconButton` de limpar vivia DENTRO deste `Pressable`, e um `Pressable` nasce `accessible`
  // (`Pressable.js:274`). No iOS esse `accessible` vira `isAccessibilityElement`
  // (`RCTViewComponentView.mm:398`), e quem é elemento de acessibilidade NÃO expõe os filhos —
  // então o X existia na tela e não existia para o VoiceOver.
  // ⚠ **No Android não sumia**, e é por isso que o defeito atravessou o smoke inteiro: lá
  // `accessible` só liga `isFocusable` (`ReactViewManager.kt:96`) e o `ReactViewGroup.kt:1048`
  // continua entregando os filhos à árvore. Um aparelho só nunca responderia esta pergunta.
  // ⚠ É a MESMA forma dos dois consertos que este pacote já carrega (`busca.tsx` fundo da folha,
  // `inputs.tsx:909`): **num sistema de toque, o irmão resolve o que o ancestral quebra.**
  // Nenhuma distância nova: `flex`, `minWidth` e `100%` são relações, não medidas.
  gatilho: {flex: 1, minWidth: 0, height: "100%", flexDirection: "row", alignItems: "center"},
  // A seta deixou de ser enfeite dentro do gatilho e virou toque próprio — é onde a pessoa toca
  // para abrir. `accessible={false}` no JSX porque o gatilho JÁ anuncia tudo: um segundo botão
  // aqui seria a mesma informação duas vezes. O `Icon` sem rótulo já se esconde sozinho
  // (`icon.tsx:104`), então não sobra nada para o leitor de tela tropeçar.
  // E8 (25/09/2026): a seta tem a MESMA caixa de toque do X — `targetMin` (44) de altura mínima,
  // conteúdo no meio —, e duas caixas iguais numa fila centralizada têm o mesmo centro, com ou
  // sem o X. Era `height: "100%"`, e a fila `acoes` não tem altura: medido no Yoga 3 (o motor do
  // RN), com a errata de compatibilidade (`Errata.All`) o 100% se resolvia errado — a seta ficava
  // com 25 de altura e o centro dela 5 abaixo do centro do X e do campo, que é o que o app viu no
  // Android. Nos outros modos o defeito some. Com a caixa igual, os três centros coincidem nas 18
  // combinações medidas (3 erratas × campo de 32/36/40 × com e sem X), e o toque da seta sobe de
  // 16 para 44 de altura.
  setaToque: {minHeight: t.size.targetMin, justifyContent: "center"},

  // A folha, com a mesma anatomia da do `Select` (`inputs.tsx:98-113`) — e é de propósito que
  // sejam iguais: são o mesmo gesto, e duas folhas diferentes para o mesmo gesto é como uma
  // biblioteca deixa de ter linguagem.
  fundoDaLista: {flex: 1, justifyContent: "flex-end", backgroundColor: "#00000080"},
  fundoDeToque: {position: "absolute", top: 0, right: 0, bottom: 0, left: 0},
  // 🔴 OS 85% E OS 45% ERAM INVENTADOS, e saíram em 12/09/2026. **A casa já tinha a medida:**
  // o `folhaBaixo` do `BottomSheet` do Lote 5 (`overlays.tsx:104`) usa `maxHeight: "90%"`, e
  // duas folhas que sobem do rodapé com alturas diferentes é como uma biblioteca deixa de ter
  // linguagem. O `minHeight` sumiu: folha abraça o conteúdo, e uma altura mínima só servia para
  // desenhar vazio.
  lista: {
    maxHeight: "90%",
    // HER-03 (ADR-0058): a folha que sobe de baixo tem 32, como a `BottomSheet`.
    ...cantosDeCima(t.size.radiusSheet),
    backgroundColor: t.color.popover, borderWidth: t.size.borderWidth, borderColor: "transparent",
  },
  // O puxador, copiado do `BottomSheet` (`overlays.tsx:111-112`) — mesma medida, mesmo token.
  puxadorArea: {alignItems: "center", paddingVertical: t.size.space2},
  puxador: {width: t.size.space10, height: t.size.space1, ...canto(t.size.radiusFull),
            backgroundColor: t.color.borderStrong},
  // O campo de digitar, no topo da folha. É o `.input-group` da web (`aurea.css:741`): a borda
  // mora no GRUPO e o campo dentro dele é transparente e sem borda.
  grupo: {
    flexDirection: "row", alignItems: "center", gap: t.size.space2,
    margin: t.size.space3,
    paddingHorizontal: dentroDaBorda(t, t.size.space3),
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusControl), backgroundColor: preenchimento(t, 2),
  },
  // ⚠ `paddingVertical: 0` e `textAlignVertical: "center"` — a MESMA correção que o `Input` do
  // Lote 4 levou depois do vidro (`inputs.tsx:280-296`): sem elas o Android injeta o padding do
  // tema dele no nó do Yoga e o texto sai cortado dentro de uma caixa de altura fixa. A regra do
  // `CLAUDE.md` ("correção local é proibida sem responder quem mais tem esse problema") é o que
  // traz as duas linhas para cá, e este campo é exatamente "quem mais".
  campoDeTexto: {flex: 1, minWidth: 0, paddingVertical: 0, textAlignVertical: "center"},
  // 0.32.0: a opção da lista do `Select` (`inputs.tsx`), que é a da referência — 12 em cima e
  // embaixo, 8 dos lados, 8 até o indicador, 48 de toque no mínimo. Era `controlHLg` (40), 16 dos
  // lados e 8 em cima e embaixo. As duas folhas continuam iguais, que é o combinado acima.
  opcao: {
    minHeight: t.size.touchControlHMd, flexDirection: "row", alignItems: "center", gap: t.size.space2,
    paddingHorizontal: dentroDaBorda(t, t.size.space4), paddingVertical: t.size.space3,
  },
  textoDaOpcao: {flex: 1, minWidth: 0},
  opcaoEscolhida: {backgroundColor: t.color.surface3 ?? t.color.muted},
  vazio: {paddingHorizontal: t.size.space4, paddingVertical: t.size.space5, alignItems: "center"},
  carregando: {paddingVertical: t.size.space4, alignItems: "center"},
}));

/** Uma linha do catálogo. **Mesma forma da web** (`ComboboxOption`), mais o `disabled` que o `Select` daqui já tinha. */
export interface AureaComboboxItem {
  value: string;
  label: string;
  /**
   * Uma segunda linha embaixo do rótulo, apagada ("Pacote de 1 kg") — R-14, 01/10/2026. É a
   * descrição de item do `Select` da referência (na folha de estilo do `Select` dela): letra
   * `text-sm` (14), cor apagada. A busca continua olhando só o `label`.
   */
  description?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  /**
   * O que a folha mostra. **Com `onSearchChange`, é a lista JÁ BUSCADA** — a Aurea não filtra e
   * não guarda; ela desenha o que chegou.
   */
  items: AureaComboboxItem[];
  /**
   * O escolhido, como ITEM inteiro e não como `value` — mesma escolha da web, e ela tem razão
   * prática aqui: numa busca remota o item escolhido pode não estar mais em `items` (a pessoa
   * digitou outra coisa depois de escolher), e o gatilho ainda precisa saber que rótulo mostrar.
   * Guardar só o `value` deixaria o campo em branco no instante seguinte à escolha.
   */
  value?: AureaComboboxItem | null;
  /** A escolha do começo, sem estado no app (como na web). Com ela o campo guarda a escolha; com `value`, manda o `value`. */
  defaultValue?: AureaComboboxItem | null;
  /** O rótulo escrito em cima do campo (como na web). Dentro de um `Field`, o nome é o do `Field`. */
  label?: React.ReactNode;
  onValueChange?: (v: AureaComboboxItem | null) => void;
  /**
   * O que foi digitado, já com espera. **A presença desta prop DESLIGA o filtro da Aurea** — é a
   * chave entre catálogo remoto e lista na mão, e é presença, não configuração.
   */
  onSearchChange?: (query: string) => void;
  /**
   * A espera antes de chamar `onSearchChange`, em ms. Padrão **250**.
   *
   * Não é enfeite de performance: sem ela, "cadeira" são sete chamadas ao servidor e seis
   * respostas descartadas — e a última a chegar pode não ser a última pedida. `0` desliga.
   */
  searchDelay?: number;
  /** Mostra o anel no lugar da lista. Use enquanto a busca remota não voltou. */
  loading?: boolean;
  /** Fim da lista alcançado — é por aqui que o catálogo remoto pagina. */
  onEndReached?: () => void;
  /** O que o gatilho mostra sem escolha. */
  placeholder?: string;
  /** O que o campo da folha mostra vazio. Sem ele, a frase `comboboxSearch` do provider. */
  searchPlaceholder?: string;
  /** O que a folha mostra sem resultado. Sem ele, a frase `comboboxEmpty` do provider. */
  empty?: React.ReactNode;
  /** Mostra o botão de limpar no gatilho quando há escolha. Padrão **true**. */
  clearable?: boolean;
  /**
   * Arrastar o cabeçalho da folha para baixo fecha. Ligado.
   *
   * ⚠ **É a ÚNICA saída por gesto no iOS** — lá não há botão VOLTAR, então sem isto restaria só
   * tocar no fundo. Mesmo gesto, mesmo limiar e mesma curva do `BottomSheet` do Lote 5.
   */
  draggable?: boolean;
  disabled?: boolean;
  size?: AureaFieldSize;
  /** O glifo da seta. Registre-o, ou passe `false`. */
  chevron?: AureaIcon | false;
  /** O glifo da lupa no campo da folha. Registre-o, ou passe `false`. */
  searchIcon?: AureaIcon | false;
  /**
   * O teclado do campo de busca da folha — E6, 25/09/2026. Para buscar um ANO ou um código, passe
   * `"number-pad"`: sem isto abre o teclado de letras. É o `keyboardType` do `TextInput`, com o
   * mesmo prefixo `search` do `searchPlaceholder` e do `searchIcon`, que também são do campo da
   * folha e não do gatilho. Padrão: o teclado de texto.
   */
  searchKeyboardType?: TextInputProps["keyboardType"];
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * O campo em que se DIGITA para achar um item.
 *
 * ```tsx
 * // catálogo remoto — a Aurea não filtra, o app busca
 * <Field label="Item">
 *   <Combobox
 *     items={resultados}
 *     value={escolhido}
 *     onValueChange={setEscolhido}
 *     onSearchChange={buscarNoServidor}
 *     loading={buscando}
 *     onEndReached={proximaPagina}
 *   />
 * </Field>
 *
 * // lista na mão — a Aurea filtra
 * <Combobox items={unidades} value={unidade} onValueChange={setUnidade} />
 * ```
 *
 * ⚠ **O gatilho é `button`, não `combobox`** — e desta vez a razão é medida, não herdada do
 * `Select`: `role="combobox"` mapeia no Android (`roleDescription`) e **não mapeia no iOS**; e o
 * gatilho, de qualquer forma, não aceita digitação. Quem digita é o campo da folha, que leva
 * `role="search"` — esse mapeia nos dois. A tabela com arquivo e linha está no topo deste módulo.
 *
 * ⚠ **Ele não guarda o texto buscado, e a escolha só com `defaultValue`.** Sem ela, `value` e o que
 * se digita são do app, pela razão do achado I1 da auditoria: um componente com a sua própria cópia
 * do estado é a segunda fonte de verdade que ninguém sabe que existe.
 */
export function Combobox({
  items, value: doApp, defaultValue, label, onValueChange, onSearchChange, searchDelay = ESPERA_PADRAO, loading,
  onEndReached, placeholder, searchPlaceholder, empty, clearable = true, draggable = true,
  disabled, size, chevron = "caret-down", searchIcon = "magnifying-glass", searchKeyboardType, style, testID,
}: ComboboxProps) {
  const t = useAureaTokens();
  // ADR-0078: dentro de uma superfície branca o campo volta ao cinza.
  const naSuperficie = useNaSuperficie();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  // A folha sai do fluxo: pinta com os tokens do APP (ADR-0063 — ver `useTokensDoApp`).
  const tf = useTokensDoApp();
  const sf = folha(tf);
  const altoDaTela = useWindowDimensions().height;
  const peleDaMarca = usePeleSobreAMarca();
  const strings = useAureaStrings();
  const campo = useCampo();
  const tam = size ?? campo?.size ?? "md";
  const inativo = disabled ?? campo?.disabled;

  // Sem `value` e sem `defaultValue` nada muda: o campo só mostra o que o app passa.
  const [interno, setInterno] = React.useState<AureaComboboxItem | null>(defaultValue ?? null);
  const value = doApp !== undefined ? doApp : defaultValue !== undefined ? interno : undefined;
  // Com `Form errors`, escolher ou limpar apaga a frase do campo.
  const mexeu = useAvisoDeMudanca(doApp);
  const escolher = (v: AureaComboboxItem | null) => {
    if (doApp === undefined) setInterno(v);
    mexeu();
    onValueChange?.(v);
  };
  const rotulo = campo?.label ?? (typeof label === "string" ? label : undefined);

  const [aberto, setAberto] = React.useState(false);
  const [texto, setTexto] = React.useState("");
  const reduzir = useReduceMotion();
  // O lote 140 (as listas com vida): o escolhido sobe ao campo; as opções entram uma depois da outra quando a folha abre
  // (a cascata do menu, lote 137). Com menos movimento, nada se move.
  const sobe = useSobeQuandoMuda(value?.label ?? null);
  // O x de limpar entra crescendo de 0,5 com a mola firme, como o da web (a marca que entra, do lote 139); sai de uma vez.
  const comX = clearable && value != null && !inativo;
  const x = useMarcaQueEntra(!!comX);
  const entrada = useEntradaQueAssenta(aberto);

  // ── A ESPERA ────────────────────────────────────────────────────────────────────────────────
  // O timer vive num `ref` e é limpo em três lugares: à digitação seguinte, ao fechar a folha e
  // ao desmontar. O terceiro é o que importa e o que mais se esquece — sem ele, sair da tela com
  // uma busca pendente dispara `onSearchChange` sobre um componente que já não existe, e o app
  // leva um `setState` em árvore desmontada.
  const relogio = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelar = React.useCallback(() => {
    if (relogio.current != null) { clearTimeout(relogio.current); relogio.current = null; }
  }, []);
  React.useEffect(() => cancelar, [cancelar]);

  // A referência mais recente da função de busca, para o timer não disparar a de um render
  // anterior. É o padrão de `ref` para callback — e existe porque o app costuma passar uma
  // arrow nova a cada render.
  const buscaAtual = React.useRef(onSearchChange);
  React.useEffect(() => { buscaAtual.current = onSearchChange; }, [onSearchChange]);

  const digitar = React.useCallback((v: string) => {
    setTexto(v);
    if (!buscaAtual.current) return;
    cancelar();
    if (searchDelay <= 0) { buscaAtual.current(v); return; }
    relogio.current = setTimeout(() => {
      relogio.current = null;
      buscaAtual.current?.(v);
    }, searchDelay);
  }, [cancelar, searchDelay]);

  const fechar = React.useCallback(() => {
    cancelar();
    setAberto(false);
    setTexto("");
  }, [cancelar]);

  // ── O ARRASTO, copiado do `BottomSheet` do Lote 5 (`overlays.tsx:427-451`) ──────────────────
  // Os números são os DE LÁ, não novos: 6dp para reivindicar, limiar de 80dp ou um terço da
  // altura, velocidade 1.2. Copiar em vez de reinventar é o que mantém as duas folhas com o
  // mesmo tato — e é a regra do `BUILDING.md` sobre não criar escala nova no meio de um
  // componente.
  const arrasto = React.useRef(new Animated.Value(0)).current;
  const altura = React.useRef(0);
  React.useEffect(() => { if (!aberto) arrasto.setValue(0); }, [aberto, arrasto]);
  // A FOLHA ACOMPANHA O FILTRO (o lote 148, como a lista da web): a folha está presa embaixo, e quando o filtro muda a altura
  // dela, a borda de cima pularia. Ela passa a DESLIZAR: começa onde estava (um deslocamento do tamanho da diferença) e vai
  // ao lugar novo com a mola suave, pelo motor do aparelho. Embaixo dela, um avental da mesma cor cobre o vão quando ela
  // encolhe. A primeira medida de cada abertura não anda; com menos movimento, nada anda.
  const ajuste = React.useRef(new Animated.Value(0)).current;
  const alturaVista = React.useRef<number | null>(null);
  React.useEffect(() => { if (!aberto) { alturaVista.current = null; ajuste.setValue(0); } }, [aberto, ajuste]);
  const aoMedirFolha = (h: number) => {
    altura.current = h;
    const antes = alturaVista.current; alturaVista.current = h;
    if (antes == null || reduzir !== false || Math.abs(h - antes) < 0.5) return;
    ajuste.stopAnimation();
    ajuste.setValue(h - antes);
    Animated.spring(ajuste, {toValue: 0, ...t.spring.springSmooth, useNativeDriver: driverNativo()}).start();
  };

  const gestos = React.useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_e, g) => draggable && g.dy > 6,
    onPanResponderMove: (_e, g) => { if (g.dy > 0) arrasto.setValue(g.dy); },
    onPanResponderRelease: (_e, g) => {
      const limiar = Math.max(80, altura.current / 3);
      if (g.dy > limiar || g.vy > 1.2) { fechar(); return; }
      if (reduzir !== false) { arrasto.setValue(0); return; }
      Animated.timing(arrasto, {
        toValue: 0, duration: t.size.durationSlow, useNativeDriver: driverNativo(),
        easing: Easing.bezier(...t.easing.easeEmphasized),
      }).start();
    },
  }), [draggable, fechar, arrasto, reduzir, t.size.durationSlow, t.easing.easeEmphasized]);

  // ── O FILTRO, QUANDO ELE É NOSSO ────────────────────────────────────────────────────────────
  const filtrados = React.useMemo(() => {
    if (onSearchChange) return items;          // busca remota: a lista que chegou é a lista.
    const alvo = dobrar(texto.trim());
    if (!alvo) return items;
    return items.filter((i) => dobrar(i.label).includes(alvo));
  }, [items, texto, onSearchChange]);

  const nada = !loading && filtrados.length === 0;

  // Com `label`, o rótulo e a caixa são uma peça só, e o `style` vai para ela (como o `className` da web).
  const comRotulo = (caixa: React.ReactNode) => label == null ? caixa : (
    <View style={[{gap: t.size.space2}, style]}>
      {typeof label === "string" ? <Label>{label}</Label> : label}
      {caixa}
    </View>
  );

  return (
    <>
      {/* A CÁPSULA É SÓ A MOLDURA. Ela não toca em nada — quem toca são os dois irmãos abaixo.
          A razão está no comentário de `gatilho`, na folha de estilo. */}
      {comRotulo(
        <View
          style={[
            s.caixa,
            fundoDeCampo(t, naSuperficie, maisContraste),
            // 0.32.0: o gatilho do `Select` — altura de toque e 12 entre o texto e as ações (era 13 e nada). Item 71: o texto
            // começa onde começa no `Input`, e a seta fica a 16.
            {height: alturaDoTamanho(t, tam), gap: t.size.space3,
             paddingStart: dentroDaBorda(t, respiroDoTamanho(t, tam)), paddingEnd: dentroDaBorda(t, PONTA_DO_ICONE(t))},
            campo?.invalido && s.invalido,
            // Sobre a marca a tinta vence inválido — ver `usePeleSobreAMarca`.
            peleDaMarca,
            inativo && s.desabilitado,
            label == null && style,
          ]}>
          <Pressable
            testID={testID}
            onPress={inativo ? undefined : () => setAberto(true)}
            disabled={inativo}
            accessibilityRole="button"
            accessibilityLabel={rotulo}
            accessibilityHint={campo?.hint}
            accessibilityValue={{text: value?.label}}
            {...estadoAcessivel({disabled: !!inativo, expanded: aberto})}
            style={s.gatilho}>
            <Animated.View style={[{flex: 1, minWidth: 0}, sobe]}>
              <Text size={tam === "sm" ? "xs" : tam === "lg" ? "lg" : "md"}
                    tone={value ? "default" : "subtle"} numberOfLines={1}>
                {value?.label ?? placeholder ?? ""}
              </Text>
            </Animated.View>
          </Pressable>
          <View style={s.acoes}>
            {comX && (
              <Animated.View style={{opacity: x.interpolate({inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: "clamp"}),
                                     transform: [{scale: x.interpolate({inputRange: [0, 1], outputRange: [0.5, 1]})}]}}>
                <IconButton name="x" label={strings.comboboxClear} appearance="ghost" size="sm"
                            onPress={() => escolher(null)}
                            testID={testID ? `${testID}-limpar` : undefined} />
              </Animated.View>
            )}
            {chevron && (
              // No aparelho, quem fala é o campo (a setinha é só área de toque); no navegador ela é uma parada de Tab, e sem
              // papel nem nome era um alvo mudo — lá ela é o botão "abrir a lista", como o da web (ADR-0081, 24/10/2026).
              <Pressable accessible={Platform.OS === "web"}
                         role={Platform.OS === "web" ? "button" : undefined}
                         accessibilityLabel={Platform.OS === "web" ? strings.comboboxOpen : undefined}
                         disabled={inativo} style={s.setaToque}
                         onPress={inativo ? undefined : () => setAberto(true)}
                         testID={testID ? `${testID}-seta` : undefined}>
                <Icon name={chevron} size="sm" color={t.color.subtleForeground} />
              </Pressable>
            )}
          </View>
        </View>
      )}

      {/* ⚠ `statusBarTranslucent` e `navigationBarTranslucent` são **props de ANDROID** — inertes
          no iOS. Ficam porque o `BottomSheet` do Lote 5 (`overlays.tsx:455`) as usa, e duas
          folhas do mesmo sistema não podem tratar a barra do sistema de jeitos diferentes.
          ⚠ `onRequestClose` também é do Android: é o botão VOLTAR. **No iOS ele nunca dispara**,
          e por isso a saída de lá são as DUAS abaixo — o fundo e o arrasto. */}
      <ForaDaMarca>
      <Modal visible={aberto} transparent animationType={reduzir !== false ? "none" : "slide"}
             statusBarTranslucent navigationBarTranslucent onRequestClose={fechar}>
        {/* 🔴 O CONSERTO DE iOS DE 12/09/2026, e ele corrige uma análise ERRADA minha.
            A versão anterior dispensava o `KeyboardAvoidingView` dizendo que "dentro de um
            `Modal` ele não recebe as métricas do teclado **no Android**". O raciocínio inteiro
            olhou o sistema errado: o `KeyboardAvoiding` do Lote 4 documenta, em
            `inputs.tsx:732-733`, que **o Android já redimensiona a janela sozinho
            (`adjustResize`) e é o iOS que NÃO encolhe** e precisa ser empurrado.
            Sem isto, uma folha de 90% com o teclado aberto no iOS deixa a lista inteira ATRÁS
            do teclado: a pessoa digita e não vê resultado nenhum. É a peça que bloqueia o
            cadastro, no sistema em que ninguém deste projeto testou. */}
        <KeyboardAvoiding style={sf.fundoDaLista}>
          {/* O fundo tocável é IRMÃO, não ancestral: é isso que impede que tocar no corpo da folha
              a feche (correção de 10/09/2026 do `Select`). Aqui o defeito seria pior: tocar para
              posicionar o cursor no campo de busca fecharia a folha. */}
          <Pressable style={sf.fundoDeToque} onPress={fechar} accessible={false}
                     testID={testID ? `${testID}-fundo` : undefined} />
          {/* E4: a folha NÃO reivindica mais o toque — ver o `Select` (`inputs.tsx`), mesma causa
              suspeita e mesma razão de ser seguro: o fundo é irmão. */}
          {/* Item 65: o gesto de sair do VoiceOver (o Z de dois dedos) — o iPhone não tem botão voltar. */}
          <Animated.View style={[sf.lista, {transform: [{translateY: Animated.add(arrasto, ajuste)}]}]}
                         onAccessibilityEscape={fechar}
                         onLayout={(e) => aoMedirFolha(e.nativeEvent.layout.height)}>
            {/* O avental (o lote 148): só desenho, embaixo da folha, para a folha que encolhe não deixar o vão à mostra. */}
            <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
                  style={{position: "absolute", left: 0, right: 0, top: "100%", height: altoDaTela, backgroundColor: tf.color.popover}} />
            {/* 🔴 O PUXADOR E O ARRASTO SÃO A SAÍDA DO iOS, e eles são cópia deliberada do
                `BottomSheet` (`overlays.tsx:433-470`) — mesma medida, mesmo limiar, mesma curva.
                ⚠ **O gesto mora SÓ no cabeçalho, e essa é a diferença em relação ao Lote 5.**
                Lá a folha inteira arrasta porque o corpo é um `ScrollView` curto; aqui o corpo é
                um `FlatList` de milhares de linhas, e reivindicar o gesto sobre ele roubaria a
                rolagem da lista — que é a única coisa que este componente existe para fazer. */}
            <View style={sf.puxadorArea} {...(draggable ? gestos.panHandlers : null)}
                  accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <View style={sf.puxador} />
            </View>
            <View style={[sf.grupo, {height: alturaDoTamanho(t, tam)}]}
                  {...(draggable ? gestos.panHandlers : null)}>
              {searchIcon && <Icon name={searchIcon} size="sm" color={tf.color.subtleForeground} />}
              <TextInput
                testID={testID ? `${testID}-busca` : undefined}
                value={texto}
                onChangeText={digitar}
                placeholder={searchPlaceholder ?? strings.comboboxSearch}
                placeholderTextColor={tf.color.subtleForeground}
                // ⚠ `autoFocus` é o que faz a folha valer a pena: abrir um campo de busca e
                // exigir um segundo toque para o teclado subir é um toque a mais em cada
                // cadastro. O foco entra com a folha; o teclado vem junto.
                autoFocus
                autoCorrect={false}
                autoCapitalize="none"
                // Mapeia nos dois sistemas — conferido no fonte do RN, tabela no topo do módulo. No navegador, `search` num
                // `<input>` não vale (é papel de região); o campo é `searchbox` (bloco 1, 24/10/2026).
                accessibilityRole="search"
                role={Platform.OS === "web" ? "searchbox" : undefined}
                accessibilityLabel={searchPlaceholder ?? strings.comboboxSearch}
                // `returnKeyType="search"` troca o "enter" do teclado pela lupa. É pista de
                // plataforma, não decoração: diz à pessoa que aquele campo é de busca antes de
                // ela digitar a primeira letra.
                returnKeyType="search"
                keyboardType={searchKeyboardType}
                style={[
                  sf.campoDeTexto,
                  {fontSize: fonteDoTamanho(t, tam), fontFamily: tf.font.ui[400],
                   color: tf.color.foreground},
                ]}
              />
              {texto.length > 0 && (
                <IconButton name="x" label={strings.searchClear} appearance="ghost" size="sm"
                            onPress={() => digitar("")}
                            testID={testID ? `${testID}-busca-limpar` : undefined} />
              )}
            </View>

            {loading && (
              <View style={sf.carregando}>
                {/* 0.32.0: o `Spinner` nasce no `md` (24); dentro da lista do campo ele fica no `sm` (16), o de sempre. */}
                <Spinner size="sm" label={strings.comboboxLoading} />
              </View>
            )}

            {nada && (
              <View style={sf.vazio}>
                {typeof empty === "string" || empty == null
                  ? <Text size="sm" tone="muted">{(empty as string) ?? strings.comboboxEmpty}</Text>
                  : empty}
              </View>
            )}

            {/* ⚠ `FlatList` e não `ScrollView`, e é a diferença entre funcionar e travar: o
                `Select` monta todos os itens (`inputs.tsx:632`), o que serve para uma lista de
                unidades e não para um catálogo. Aqui só o que está na tela existe.
                A lista é o rolador da folha — não a ponha dentro de outro, pelo mesmo aviso que
                o `DataList` do Lote 6 documenta (`data.tsx:123`). */}
            <FlatList
              data={filtrados}
              keyExtractor={(i: AureaComboboxItem) => i.value}
              keyboardShouldPersistTaps="handled"
              onEndReached={onEndReached}
              onEndReachedThreshold={ANTECEDENCIA_DE_PAGINA}
              renderItem={({item, index}: {item: AureaComboboxItem; index: number}) => (
                <Animated.View style={estiloDaCascata(entrada, index, tf.size.space1)}>
                <Pressable
                  disabled={item.disabled}
                  onPress={() => { escolher(item); fechar(); }}
                  accessibilityRole="menuitem"
                  {...estadoAcessivel({
                    selected: item.value === value?.value, disabled: !!item.disabled,
                  })}
                  accessibilityHint={item.description}
                  style={[
                    sf.opcao,
                    item.value === value?.value && sf.opcaoEscolhida,
                    item.disabled && sf.desabilitado,
                  ]}>
                  <View style={sf.textoDaOpcao}>
                    {/* 0.32.0: 16 em peso médio em todas, como o `Select` (a escolhida era 600 e
                        as outras 400); quem marca a escolhida é o fundo e o indicador. */}
                    <Text size="md" weight={500}>{item.label}</Text>
                    {/* `xs` é o 14 no telefone (o mapa da ADR-0050 sobe um degrau): o `text-sm`
                        da referência, o mesmo da descrição do `Checkbox` e do `RadioGroup`. */}
                    {item.description != null && (
                      <Text size="xs" tone="muted">{item.description}</Text>
                    )}
                  </View>
                  {item.value === value?.value && indicadorDaEscolhida(tf)}
                </Pressable>
                </Animated.View>
              )}
            />
            {/* E10: o recuo da barra do sistema (`RecuoDaFolha`, `screen.tsx`). Com o teclado
                aberto a folha sobe, deixa de ficar atrás da barra, e o recuo vai a zero. */}
            <RecuoDaFolha comTeclado />
          </Animated.View>
        </KeyboardAvoiding>
      </Modal>
      </ForaDaMarca>
    </>
  );
}

// ── A DOBRA DE ACENTO, e por que ela é sondada em vez de presumida ───────────────────────────
// Buscar "acucar" tem de achar "açúcar" — num catálogo em português, exigir o acento certo é
// exigir que a pessoa saiba escrever o que está procurando. A dobra é `NFD` + remoção dos
// diacríticos combinantes, que é a forma padrão.
//
// **A sonda existe porque o motor é o motor, não um navegador.** `String.prototype.normalize` é
// ES2015 e está no motor, mas este pacote roda em qualquer motor que o consumidor escolha — e
// um `normalize` ausente derrubaria a busca inteira com `TypeError` em vez de degradá-la. A
// sonda roda UMA vez, no carregamento do módulo, e custa uma string de dois caracteres.
const TEM_NORMALIZE = (() => {
  try { return "é".normalize("NFD").length === 2; } catch { return false; }
})();

const dobrar = (v: string): string => {
  const minusculo = v.toLowerCase();
  return TEM_NORMALIZE
    ? minusculo.normalize("NFD").replace(/[̀-ͯ]/g, "")
    : minusculo;
};

/** O `width` da web no telefone: `rem` e `px` viram pontos, `%` fica, `auto` é o tamanho do conteúdo (numa coluna que
 *  estica, a linha inteira, como na web). O campo não encolhe, como o `flex: none` de lá. */
function larguraPedida(t: ReturnType<typeof useAureaTokens>, width: NonNullable<SearchFieldProps["width"]>): ViewStyle {
  const n = parseFloat(width);
  const largura = width === "auto" ? "auto" : width.endsWith("rem") ? n * t.remInDp : width.endsWith("px") ? n : (width as `${number}%`);
  return {width: largura, flexGrow: 0, flexShrink: 0};
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// SearchField — o campo que filtra o que JÁ ESTÁ na tela
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface SearchFieldProps {
  value?: string;
  onChangeText?: (v: string) => void;
  /** A largura do campo, como na web: `"20rem"` (também `%` ou `px`) ou `"auto"`, do tamanho do conteúdo numa linha. Sem
   *  ela, 100% da linha. O `size` muda altura e letra, nunca a largura. */
  width?: `${number}rem` | `${number}%` | `${number}px` | "auto";
  /** Chamado com o texto já esperado. Mesma espera do `Combobox`, e mesmo padrão de 250 ms. */
  onSearchChange?: (query: string) => void;
  searchDelay?: number;
  placeholder?: string;
  disabled?: boolean;
  size?: AureaFieldSize;
  /** O glifo da lupa. Padrão `search`; `false` tira. */
  icon?: AureaIcon | false;
  /** Mostra o botão de limpar quando há texto. Padrão **true**. */
  clearable?: boolean;
  onSubmit?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * A lupa + o campo, numa peça só.
 *
 * ⚠ **Não é o mesmo papel do `Combobox`, e confundir os dois é o erro comum:** o `Combobox`
 * ESCOLHE um item de um catálogo e devolve a escolha; este FILTRA o que já está na tela e devolve
 * texto. Um cadastro pede o primeiro; uma lista com muitas linhas pede o segundo.
 *
 * ⚠ **`role="search"`, e ele mapeia nos dois sistemas** — conferido no fonte do RN 0.87.1, com
 * arquivo e linha no topo deste módulo. É a diferença entre este componente e o `Combobox`, cujo
 * gatilho não pôde levar `combobox` porque o iOS não tem o trait.
 *
 * ⚠ **A borda mora no GRUPO, não no campo** — é o `.input-group` da web (`aurea.css:741`), e é o
 * que deixa lupa, campo e botão de limpar dentro de uma caixa só em vez de três.
 */
export function SearchField({
  value, onChangeText, onSearchChange, searchDelay = ESPERA_PADRAO, placeholder, disabled, size,
  icon = "magnifying-glass", clearable = true, onSubmit, width, style, testID,
}: SearchFieldProps) {
  const t = useAureaTokens();
  // ADR-0078: dentro de uma superfície branca o campo volta ao cinza.
  const naSuperficie = useNaSuperficie();
  const maisContraste = useMaisContraste();
  const s = folha(t);
  const peleDaMarca = usePeleSobreAMarca();
  const strings = useAureaStrings();
  const campo = useCampo();
  const tam = size ?? campo?.size ?? "md";
  const inativo = disabled ?? campo?.disabled;
  const [focado, setFocado] = React.useState(false);

  // O campo pode ser controlado (`value`) ou não; o texto interno cobre o segundo caso, e é o que
  // o botão de limpar precisa para saber se tem o que limpar.
  const [interno, setInterno] = React.useState("");
  const texto = value ?? interno;
  const mexeu = useAvisoDeMudanca(value);
  // O lote 147: o x de limpar entra crescendo de 0,5 com a mola firme, como o x do `Combobox` (a marca que entra, do lote
  // 139); sai de uma vez. O que já estava na tela ao abrir não entra. Com menos movimento, nada se move.
  const comX = clearable && texto.length > 0 && !inativo;
  const x = useMarcaQueEntra(comX);

  const relogio = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelar = React.useCallback(() => {
    if (relogio.current != null) { clearTimeout(relogio.current); relogio.current = null; }
  }, []);
  React.useEffect(() => cancelar, [cancelar]);

  const buscaAtual = React.useRef(onSearchChange);
  React.useEffect(() => { buscaAtual.current = onSearchChange; }, [onSearchChange]);

  const digitar = React.useCallback((v: string) => {
    setInterno(v);
    mexeu();
    onChangeText?.(v);
    if (!buscaAtual.current) return;
    cancelar();
    if (searchDelay <= 0) { buscaAtual.current(v); return; }
    relogio.current = setTimeout(() => {
      relogio.current = null;
      buscaAtual.current?.(v);
    }, searchDelay);
  }, [cancelar, mexeu, onChangeText, searchDelay]);

  return (
    <View
      testID={testID}
      style={[
        s.caixa,
        fundoDeCampo(t, naSuperficie, maisContraste),
        {height: alturaDoTamanho(t, tam), paddingHorizontal: dentroDaBorda(t, respiroDoTamanho(t, tam)),
         gap: t.size.space2},
        campo?.invalido && s.invalido,
        // O foco é a única pista de campo ativo que sobra no telefone — mesma decisão do `Input`
        // do Lote 4, e ela vale igual aqui.
        focado && bordaDeFoco(t, maisContraste, respiroDoTamanho(t, tam)),
        focado && campo?.invalido && s.invalido,  // ADR-0094: focado, o erro continua vermelho (como o anel vermelho da web).
        // Sobre a marca a tinta vence inválido e foco; o foco vira ESPESSURA — `usePeleSobreAMarca`.
        peleDaMarca,
        peleDaMarca && focado && {borderWidth: t.size.borderWidth * 2},
        // Item 71: com o X na ponta, o ícone dele fica a 16, como a seta das listas.
        comX && {paddingHorizontal: undefined,
          paddingStart: respiroDoTamanho(t, tam) - (focado ? t.size.focusWidth : t.size.borderWidth),
          paddingEnd: recuoDoBotaoNaPonta(t, focado ? t.size.focusWidth : t.size.borderWidth)},
        inativo && s.desabilitado,
        width != null && larguraPedida(t, width),
        style,
      ]}>
      {icon && <Icon name={icon} size="sm" color={peleDaMarca?.color ?? t.color.subtleForeground} />}
      <TextInput
        testID={testID ? `${testID}-campo` : undefined}
        // O texto interno também comanda o campo (bloco 1, 24/10/2026): com `value={value}`, sem `value` o campo era livre
        // e o X apagava o texto interno — o X sumia e o que estava escrito ficava.
        value={texto}
        onChangeText={digitar}
        placeholder={placeholder}
        placeholderTextColor={peleDaMarca?.color ?? t.color.subtleForeground}
        editable={!inativo}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        onFocus={() => setFocado(true)}
        onBlur={() => setFocado(false)}
        accessibilityRole="search"
        role={Platform.OS === "web" ? "searchbox" : undefined}
        accessibilityLabel={campo?.label ?? placeholder}
        accessibilityHint={campo?.hint}
        {...estadoAcessivel({disabled: !!inativo})}
        style={[
          s.campoDeTexto,
          {fontSize: fonteDoTamanho(t, tam), fontFamily: t.font.ui[400],
           color: t.color.foreground},
          // `width="auto"`: o campo tem a própria largura (numa linha não há de onde esticar).
          width === "auto" && {flexGrow: 0, flexShrink: 1, flexBasis: 10 * t.remInDp},
          // No navegador o foco é a borda da caixa: o anel da web sairia por dentro dela (0.55.0).
          semAnelDaWeb(),
        ]}
      />
      {comX && (
        <Animated.View style={{opacity: x.interpolate({inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: "clamp"}),
                               transform: [{scale: x.interpolate({inputRange: [0, 1], outputRange: [0.5, 1]})}]}}>
          <IconButton name="x" label={strings.searchClear} appearance="ghost" size="sm"
                      onPress={() => digitar("")}
                      testID={testID ? `${testID}-limpar` : undefined} />
        </Animated.View>
      )}
    </View>
  );
}
