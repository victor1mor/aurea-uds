// Aurea nativo — a categoria **Overlays**: `Dialog`, `ConfirmDialog`, `Drawer` e `BottomSheet`.
//
// Lote 5 do `NATIVE.md` §5.5 — *confirmar e avisar*. Os três primeiros são Base UI na web
// (medido no `dependencies.engine` das fichas, e desta vez o documento estava CERTO); o quarto
// não existe na web e nasce aqui.
//
// ── O ACHADO QUE MUDOU ESTE LOTE, E ELE É SOBRE ACESSIBILIDADE ───────────────────────────────
//
// O React Native ACEITA `role="dialog"` e `role="alertdialog"`. Compila, passa o TypeScript,
// atravessa o C++ do Fabric — e **não faz nada em nenhuma das duas plataformas.** Medido em
// 08/09/2026, nas duas pontas, no fonte do `react-native@0.87.1`:
//
//   Android  ReactAccessibilityDelegate.kt:515 `fromRole()`  ->  `else -> null`
//            com o comentário do próprio RN: "No mapping from ARIA role to AccessibilityRole"
//   iOS      RCTViewComponentView.mm:1512 usa a string de `role` só para desempatar
//            "checkbox" e "radio" no `accessibilityValue`; a lista de traits
//            (accessibilityPropsConversions.h:24-104) **não tem** dialog nem alertdialog
//
// ⚠ **Isto é PIOR do que o papel não existir, e é a diferença que importa.** O Lote 3 escreveu
// que `role="banner"` e `role="navigation"` *"não existem"*; medido agora, eles existem — no
// TIPO. O que não existe é o mapeamento. Um componente que os usasse passaria na revisão de
// código, passaria no `tsc`, passaria em qualquer teste que perguntasse "a prop está lá?", e
// seria **inútil no aparelho**. A conclusão do Lote 3 estava certa; a razão que ela deu, não.
//
// **O que fazemos em vez disso**, e cada peça é uma tradução medida, não uma aproximação:
//
//   a web                          |  aqui
//   -------------------------------|--------------------------------------------------------
//   `role="dialog"` + foco preso   |  o `Modal` do RN — ele é uma JANELA do sistema, e o leitor
//                                  |  de tela já se limita à janela de cima. O confinamento vem
//                                  |  do motor, não de uma prop
//   `Escape` fecha                 |  `onRequestClose` — o BOTÃO VOLTAR do Android. É a mesma
//                                  |  ideia (a saída que a plataforma já oferece), e sem ele a
//                                  |  caixa fica PRESA: o RN documenta a prop como obrigatória.
//                                  |  No iPhone, `onAccessibilityEscape` (o gesto do VoiceOver)
//   `aria-labelledby` no título    |  o título é um `Text` com `accessibilityRole="header"`, que
//                                  |  é o único papel desta família que o Android mapeia
//   `aria-describedby`             |  não há. A frase é lida por estar na ordem de leitura, e é
//                                  |  por isso que ela vem ANTES dos botões na árvore
//   `backdrop-filter: blur(5px)`   |  **não atravessa.** Não há filtro de fundo no RN, e o que
//                                  |  existe (`expo-blur`) é dependência nova. O `--overlay` já
//                                  |  é preto a 74% de alfa e carrega a separação sozinho
//
// ── O QUE FOI MEDIDO NA WEB, COM A LINHA ─────────────────────────────────────────────────────
//   .dialog-backdrop   aurea.css:1574  overlay + blur(5px)
//   .dialog            :1575           min(560, 100vw-40), maxH 100vh-40, padding 24, raio CARD,
//                                      fundo `popover`, borda, sombra LG
//   .dialog>header     :1576           linha, alinhado ao topo, space-between, gap 16, mb 16
//   .dialog-body       :1576           coluna, gap 14
//   .dialog-confirm    :1581           min(420, …) — mais estreito, e é a ÚNICA diferença de pele
//   .dialog-confirm>footer :1582       fim, gap space-2, margem-topo space-5
//   .drawer            :1585           min(480, 92vw), padding 24, fundo `surface-1`, sombra LG
//   .drawer-right/left :1585           borda no lado de dentro
//
// E o comentário do `.dialog-confirm` (aurea.css:1577-1579) decidiu uma coisa por nós: **o
// ConfirmDialog é o MESMO `.dialog`**, não uma segunda superfície. Aqui isso vira literalmente a
// mesma função interna com uma largura diferente.
//
// ⚠ 0.32.0 (ADR-0066): o recheio de 24, o cabeçalho em linha com o X e o título em seminegrito, da
// lista acima, valem hoje só para o `Drawer`. O `Dialog`, o `ConfirmDialog` e o `BottomSheet` seguem
// as medidas do pacote NATIVO da referência — ver a folha, logo abaixo.
import * as React from "react";
import {
  Animated, Modal, PanResponder, Pressable, ScrollView, View, useWindowDimensions,
  type StyleProp, type ViewStyle,
} from "react-native";
import {breakpoints} from "@aurea-uds/tokens/native";
import {SafeAreaInsetsContext, initialWindowMetrics} from "react-native-safe-area-context";
import {Button} from "./actions.js";
import {canto, cantosDaBarra, cantosDeCima, criarFolha, dentroDaBorda, misturaOpaca} from "./estilos.js";
import {Icon, type AureaIcon} from "./icon.js";
import {FundoEmVolta, NaSuperficie} from "./superficie.js";
import {CloseButton, IconButton} from "./actions.js";
import {RecuoDaFolha} from "./screen.js";
import {KeyboardAvoiding} from "./inputs.js";
import {Text} from "./text.js";
import {useAureaStrings, useTokensDoApp, ForaDaMarca} from "./theme.js";
import {useReduceMotion, driverNativo} from "./movimento.js";
import {alturaDaParada, comResistencia, escolherParada, estiloQueAssenta, useEntradaQueAssenta, useJanelaQueNasce, useSobeQuandoMuda} from "./vida.js";
import type {AureaTokens} from "./tokens.js";

const folha = criarFolha((t: AureaTokens) => ({
  fundo: {flex: 1, backgroundColor: t.color.overlay},
  // 🔴 O FUNDO TOCÁVEL VIROU IRMÃO, NÃO ANCESTRAL — 10/09/2026, e a razão está no bloco
  // `naoAtravessa` abaixo. Absoluto e transparente: a cor continua no `fundo`, que é o
  // contêiner; este só recebe o toque de fora do painel.
  fundoDeToque: {position: "absolute", top: 0, right: 0, bottom: 0, left: 0},
  // O lote 137: na folha de baixo, a cor do véu mora numa camada própria, que clareia com o arrasto.
  semCor: {backgroundColor: "transparent"},
  veu: {backgroundColor: t.color.overlay},
  // O lote 153: a caixa do corpo da janela que nasce de um elemento — encolhe como o corpo, para ele continuar rolando.
  corpoQueAparece: {flexShrink: 1, minHeight: 0},
  centro: {flex: 1, alignItems: "center", justifyContent: "center", padding: t.size.space5},
  // Item 66 (30/12/2026): a caixa de dentro do `KeyboardAvoiding`, onde o painel mora. No iOS o teclado vira recheio de
  // baixo no `KeyboardAvoiding`, e um filho absoluto NÃO anda com o recheio do pai (o Yoga posiciona pela borda, como o
  // CSS): sem esta caixa, a gaveta e a folha ficavam atrás do teclado. Ela também deixa o toque passar para o fundo.
  acimaDoTeclado: {flex: 1},
  // 0.32.0 (ADR-0066): a janela do pacote NATIVO da referência — recheio de 20 (era 24, o da web),
  // título 18 em peso médio e descrição 16 (no componente).
  superficie: {
    width: "100%", maxWidth: 560, padding: dentroDaBorda(t, t.size.space5),
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusCard),
    // Item 66: com o teclado aberto sobra menos tela, e a janela encolhe (o miolo rola) em vez de passar das bordas.
    flexShrink: 1,
    backgroundColor: t.color.popover,
    ...(t.shadowLayers.shadowLg ? {boxShadow: [...t.shadowLayers.shadowLg]} : null),
  },
  // ~~420~~ → lote 134 (01/12/2026): a janela de confirmação tem a largura da janela comum, como na web (7 de 8
  // referências). O `confirmar` fica, sem medida própria, para quem lê o estilo saber que não há diferença.
  confirmar: {},
  cabecalho: {
    flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between",
    gap: t.size.space4, marginBottom: t.size.space4,
  },
  titulo: {flex: 1},
  // O título do `Dialog` e do `ConfirmDialog` (0.32.0): sozinho no alto, e não mais em linha com o
  // X; 8 até o corpo — o `.dialog-header + .dialog-body` da web desta versão (era 16).
  tituloDaJanela: {marginBottom: t.size.space2},
  // O X fica no CANTO, solto do fluxo, como o `.dialog-close` da web: a 16 da borda de FORA em cima e
  // no fim (o absoluto conta de dentro da borda de 1). É o `CloseButton`, o círculo de 40 da escala
  // de toque (`touchControlHSm`).
  fechar: {
    position: "absolute",
    top: t.size.space4 - t.size.borderWidth, right: t.size.space4 - t.size.borderWidth,
  },
  // E o título não passa por baixo dele: reserva no fim a largura do X. Da borda de fora, o título
  // acaba em 20 + 1 + 40 = 61 e o X começa em 16 + 40 = 56 — sobram 5 (a diferença entre o recheio
  // e o canto do X, mais a borda).
  tituloComFechar: {paddingRight: t.size.touchControlHSm},
  // Na gaveta não há borda em cima nem do lado da tela (só a de dentro): o X fica a 16 cheios.
  fecharDaGaveta: {top: t.size.space4, right: t.size.space4},
  corpo: {gap: 14},
  // Item 63: o corpo que rola recorta o que passa da borda; como na web (`--dialog-ring`), ele avança o anel para fora e o
  // conteúdo recua o mesmo, e a sombra do campo e o foco não saem cortados.
  rolagemComAnel: {margin: -(t.size.focusWidth + t.size.focusOffset)},
  anelDaRolagem: {padding: t.size.focusWidth + t.size.focusOffset},
  rodape: {
    flexDirection: "row", justifyContent: "flex-end", gap: t.size.space2,
    marginTop: t.size.space5,
  },
  gaveta: {
    // 0.32.0: o recheio de 20 do `Dialog` nativo da referência (era 24 cru).
    position: "absolute", top: 0, bottom: 0, width: "92%", maxWidth: 480, padding: t.size.space5,
    backgroundColor: t.color.surface1,
    ...(t.shadowLayers.shadowLg ? {boxShadow: [...t.shadowLayers.shadowLg]} : null),
  },
  gavetaDireita: {right: 0, borderLeftWidth: t.size.borderWidth, borderLeftColor: "transparent"},
  gavetaEsquerda: {left: 0, borderRightWidth: t.size.borderWidth, borderRightColor: "transparent"},
  folhaBaixo: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    maxHeight: "90%",
    // 0.32.0 (ADR-0066): recheio de 20, o da folha do pacote nativo da referência (era 24). Em cima,
    // com o puxador, ficam estes 8 e a faixa dele (8 + o puxador de 4 + 8); sem o puxador, vale o
    // `folhaSemPuxador`, 20 (eram estes 8 sozinhos).
    paddingHorizontal: t.size.space5, paddingTop: t.size.space2, paddingBottom: t.size.space5,
    backgroundColor: t.color.popover,
    // HER-03 (06/10/2026, ADR-0058): 32 e não o 22 de painel — a folha acompanha o canto da tela
    // do telefone. Decisão do Victor, olhando as duas na bancada. A lista do `Select` e a folha do
    // `Combobox` sobem do mesmo jeito e levam o mesmo token.
    ...cantosDeCima(t.size.radiusSheet),
    borderTopWidth: t.size.borderWidth, borderTopColor: "transparent",
    ...(t.shadowLayers.shadowLg ? {boxShadow: [...t.shadowLayers.shadowLg]} : null),
  },
  // A gaveta de cima e a de baixo (a 1.0: os lados que só a web tinha). A largura inteira, no máximo 85% da altura, como na
  // web (`.drawer-top`, `.drawer-bottom`), com o canto da folha no lado de dentro e o recheio do `Dialog` (20, ADR-0066).
  gavetaVertical: {
    position: "absolute", left: 0, right: 0, maxHeight: "85%", paddingHorizontal: t.size.space5,
    backgroundColor: t.color.popover,
    ...(t.shadowLayers.shadowLg ? {boxShadow: [...t.shadowLayers.shadowLg]} : null),
  },
  gavetaBaixo: {
    bottom: 0, paddingTop: t.size.space2, paddingBottom: t.size.space5,
    ...cantosDeCima(t.size.radiusSheet), borderTopWidth: t.size.borderWidth, borderTopColor: "transparent",
  },
  gavetaCima: {
    top: 0, paddingBottom: t.size.space2,
    ...cantosDaBarra(0, t.size.radiusSheet), borderBottomWidth: t.size.borderWidth, borderBottomColor: "transparent",
  },
  // O ícone no alto da janela (`icon`), o círculo de 40 da web (`.dialog-icon`), à esquerda, a 12 do título.
  selo: {
    alignSelf: "flex-start", alignItems: "center", justifyContent: "center",
    width: t.size.space10, height: t.size.space10, ...canto(t.size.radiusFull), marginBottom: t.size.space3,
  },
  // `placement` na parte de cima ou de baixo, e `size="full"`: o respiro da borda é o do meio (20), somado à área do sistema.
  emCima: {justifyContent: "flex-start"},
  embaixo: {justifyContent: "flex-end"},
  inteira: {maxWidth: "100%", flex: 1, alignSelf: "stretch"},
  folhaSemPuxador: {paddingTop: t.size.space5},
  puxadorArea: {alignItems: "center", paddingVertical: t.size.space2},
  puxador: {width: t.size.space10, height: t.size.space1, ...canto(t.size.radiusFull), backgroundColor: t.color.borderStrong},
}));

// 🔴 TOCAR NO CORPO DA CAIXA A FECHAVA — e este comentário registra DUAS tentativas, porque a
// primeira parecia certa e o aparelho a desmentiu.
//
// A forma antiga punha o painel DENTRO do `Pressable` do fundo, e usava
// `onStartShouldSetResponder` no painel para "reivindicar o toque". Isso passou em teste
// unitário, foi commitado em 09/09/2026 como conserto, e **o Victor reportou o defeito
// intacto no vidro em 10/09** — tocar no corpo da folha do `Select` fechava, igual a tocar
// fora. O dublê aceitou; o Android não.
//
// A RAZÃO, lida na estrutura: o painel tem um `ScrollView` dentro (`Corpo` quando `scroll`, e
// no `Select` sempre). O `ScrollView` PRECISA reivindicar o toque para rolar, e a negociação
// do responder pergunta ao mais profundo primeiro — então quem decide é ele, e o
// `onStartShouldSetResponder` do painel nunca é consultado. Um manipulador não vence um
// componente cujo trabalho é ganhar essa disputa.
//
// ✅ O CONSERTO DE VERDADE É ESTRUTURAL, e não depende de negociação nenhuma: **o fundo tocável
// deixou de ser ancestral do painel.** Ele agora é um irmão absoluto, desenhado ANTES (logo,
// atrás). Um toque no painel não tem o fundo na sua cadeia de ancestrais, então não existe
// propagação para cancelar. A cor do véu fica no contêiner, que não recebe toque.
//
// ⚠ **E ISTO NÃO ESTÁ MEDIDO EM APARELHO** — está garantido por construção, que é uma
// afirmação mais forte que "passou no teste", mas não é o vidro. Foi exatamente confiar em
// "passou no teste" que produziu a primeira tentativa.
//
// ~~O `naoAtravessa` FICA no painel como segunda linha: agora é redundante, e redundância que
// não custa nada num caminho que já falhou uma vez se paga.~~ — **E4, 25/09/2026: ela CUSTAVA.**
// No Android, um `View` que vira dono do toque pelo JavaScript passa a interceptar os movimentos
// seguintes (`JSResponderHandler.onInterceptTouchEvent`), e o `ScrollView` de dentro deixa de
// rolar. O app viu a lista do `Select` e a do `Combobox` sem rolar; a suspeita não está confirmada
// no aparelho, mas a linha era redundante por construção e saiu dos painéis que têm rolagem dentro
// (`Dialog`, `Drawer`, `Select`, `Combobox`). Fica no `ConfirmDialog` (sem fundo tocável e sem
// rolagem) e no `BottomSheet`, onde os `panHandlers` do arrasto já a sobrescrevem.
//
// ⚠ Vale para os QUATRO que têm esta forma: `Dialog`, `Drawer`, `BottomSheet` e o `Select` do
// Lote 4 (`inputs.tsx`). O `ConfirmDialog` é imune desde que nasceu — o fundo dele não tem
// `onPress`, e é uma palavra de diferença, de propósito.
const naoAtravessa = {onStartShouldSetResponder: () => true} as const;

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Dialog
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** A largura da janela, os mesmos nomes e valores da web: xs 320 · sm 384 · md 448 · lg 512 · xl 1024 · full a tela. */
export type AureaDialogSize = "xs" | "sm" | "md" | "lg" | "xl" | "full";
/** Onde a janela fica na tela, como na web: `auto` é embaixo no telefone e no meio a partir de 640. */
export type AureaDialogPlacement = "auto" | "center" | "top" | "bottom";
/** A cor do círculo do ícone da janela, como na web. */
export type AureaDialogIconTone = "neutral" | "brand" | "info" | "success" | "warning" | "danger";

// Os `rem` da web (`--dialog-w`), a 16 por rem. O `xl` é o ponto de quebra `lg`, como lá.
const LARGURAS: Record<Exclude<AureaDialogSize, "full">, number> =
  {xs: 320, sm: 384, md: 448, lg: 512, xl: breakpoints.breakpointLg};

const SEM_RECUO = {top: 0, right: 0, bottom: 0, left: 0};
/** A área do sistema (entalhe, barra de botões): o mesmo caminho do menu, que não quebra sem `SafeAreaProvider`. */
const useAreaDoSistema = () => React.useContext(SafeAreaInsetsContext) ?? initialWindowMetrics?.insets ?? SEM_RECUO;

/** Onde a caixa do meio põe a janela. Sem `placement` (e em `center`), nada muda. */
function useLugarDaJanela(t: AureaTokens, s: ReturnType<typeof folha>, placement: AureaDialogPlacement | undefined, inteira: boolean) {
  const {width} = useWindowDimensions();
  const area = useAreaDoSistema();
  const lugar = placement === "auto" ? (width < breakpoints.breakpointSm ? "bottom" : "center") : placement ?? "center";
  if (inteira) return {paddingTop: t.size.space5 + area.top, paddingBottom: t.size.space5 + area.bottom};
  if (lugar === "top") return [s.emCima, {paddingTop: t.size.space5 + area.top}];
  if (lugar === "bottom") return [s.embaixo, {paddingBottom: t.size.space5 + area.bottom}];
  return null;
}

/** O ícone no alto da janela. É enfeite: quem nomeia a janela é o título. */
function SeloDaJanela({t, s, icon, tom}: {t: AureaTokens; s: ReturnType<typeof folha>; icon: AureaIcon; tom: AureaDialogIconTone}) {
  const [fundo, tinta] = tom === "neutral" ? [t.color.secondary, t.color.foreground]
    : tom === "brand" ? [misturaOpaca(t.color.primary, t.color.secondary, 0.1), t.color.primaryEmphasis]
    : [t.color[`${tom}Bg`], t.color[`${tom}400`]];
  return (
    <View collapsable={false} style={[s.selo, {backgroundColor: fundo}]} accessible={false}
      importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Icon name={icon} size="md" color={tinta} />
    </View>
  );
}

const nada = () => {};

export interface DialogProps {
  /**
   * Controlado, SEMPRE — mesmo contrato da web. A caixa nunca se fecha sozinha: ela pede, por
   * `onClose`, e quem decide é você. Duas fontes para um estado é como um diálogo trava aberto.
   */
  open: boolean;
  /** O nome acessível e o `<h2>` da web. Obrigatório: caixa sem nome anuncia só "janela". */
  title: React.ReactNode;
  children?: React.ReactNode;
  /** A linha de ações. Sem ela o rodapé não é desenhado — não é desenhado vazio. */
  footer?: React.ReactNode;
  /** Chamado pelo botão VOLTAR do Android, pelo fundo e pelo botão de fechar. Uma saída para os três. */
  onClose: () => void;
  /** O corpo rola. Desligue quando o conteúdo já rola por conta própria. */
  scroll?: boolean;
  /**
   * De onde a janela nasce (o lote 153, a olhada rápida — o mesmo nome da web): o `ref` de uma `View` — a que envolve um
   * `Card`. Ao abrir, a janela sai da caixa dela e cresce até o meio; ao fechar, volta para dentro dela. Com menos
   * movimento, abre como sempre.
   */
  origin?: React.RefObject<React.ComponentRef<typeof View> | null>;
  /** A largura, o mesmo nome e os mesmos valores da web. Sem ele, a de sempre no celular (até 560). */
  size?: AureaDialogSize;
  /**
   * `false`: a janela não sai sozinha — o VOLTAR, o toque fora e o gesto do VoiceOver não fazem nada, e o X fica
   * desligado. Quem fecha é o app (um botão no rodapé). É o mesmo nome da web.
   */
  dismissible?: boolean;
  /** Um ícone no alto, num círculo — o mesmo nome da web. */
  icon?: AureaIcon;
  /** A cor do círculo do ícone. Sem ele, `neutral`. */
  iconTone?: AureaDialogIconTone;
  /** Onde a janela fica. Sem ele, no meio, como sempre (na web o padrão é `auto`). */
  placement?: AureaDialogPlacement;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * A caixa que interrompe para uma tarefa focada.
 *
 * ⚠ **O `Modal` do RN é o motor, e ele dá de graça o que a web precisa de biblioteca para ter:**
 * ele abre uma JANELA do sistema, e tanto o TalkBack quanto o VoiceOver limitam a leitura à
 * janela de cima. É o confinamento de foco — só que vindo do sistema operacional, não de um
 * laço de `Tab` em JavaScript.
 *
 * ⚠ **`onRequestClose` NÃO é opcional**, e o próprio RN documenta assim (*"This is required on
 * iOS and Android"*, `Modal.d.ts:36`). Sem ele o botão voltar do Android não faz nada e a caixa
 * fica presa — o equivalente exato de um diálogo web que ignora `Escape`.
 */
export function Dialog({
  open, title, children, footer, onClose, scroll = true, origin, size, dismissible = true, icon, iconTone = "neutral",
  placement, style, testID,
}: DialogProps) {
  const t = useTokensDoApp();
  const s = folha(t);
  const Corpo = scroll ? ScrollView : View;
  const inteira = size === "full";
  const lugar = useLugarDaJanela(t, s, placement, inteira);
  const fechar = dismissible ? onClose : undefined;
  const oX = <CloseButton onPress={onClose} disabled={!dismissible} />;
  // O lote 153: com `origin`, a janela nasce do elemento e volta para ele (`useJanelaQueNasce`); a entrada de sempre fica
  // de fora, e o véu aparece junto com ela (o `Modal` sem o `fade` dele, que seria um segundo relógio).
  const nasce = useJanelaQueNasce(origin, open);
  const corpo = (
    <Corpo {...(scroll ? {style: s.rolagemComAnel, contentContainerStyle: [s.corpo, s.anelDaRolagem], keyboardShouldPersistTaps: "handled" as const}
      // Sem rolagem, o corpo também encolhe com a janela: é o que deixa uma `FlatList` de dentro rolar.
      // `size="full"` sem rolagem: o corpo toma o resto da altura, e o rodapé fica embaixo.
      : {style: [s.corpo, s.corpoQueAparece, inteira && {flexGrow: 1}]})}>
      {/* ADR-0078: a janela é superfície branca; o campo de dentro fica cinza. */}
      <NaSuperficie.Provider value><FundoEmVolta.Provider value="cartao">{children}</FundoEmVolta.Provider></NaSuperficie.Provider>
    </Corpo>
  );
  // O lote 137: a janela sobe 8 e cresce de 0,96 com a mola suave, enquanto o véu aparece (o `fade` do `Modal`).
  const entrada = useEntradaQueAssenta(open);
  // O lote 150: o título NOVO sobe (a janela aberta que muda de passo), como na web. Só texto.
  const sobe = useSobeQuandoMuda(typeof title === "string" || typeof title === "number" ? title : null);
  return (
    <ForaDaMarca>
    <Modal visible={nasce.visivel} transparent animationType={nasce.ativa ? "none" : "fade"} statusBarTranslucent
           navigationBarTranslucent onRequestClose={dismissible ? onClose : nada} testID={testID}>
      {/* A janela sobe com o teclado (item 66), como a folha: o fundo cobre tudo, e o painel fica acima dele. */}
      <KeyboardAvoiding style={nasce.ativa ? undefined : s.fundo} pointerEvents={nasce.saindo ? "none" : "auto"}>
        {nasce.ativa ? <Animated.View style={[s.fundoDeToque, s.veu, nasce.estiloDoVeu]} pointerEvents="none" /> : null}
        <Pressable style={s.fundoDeToque} onPress={fechar} accessible={false}
                   testID={testID ? `${testID}-fundo` : undefined} />
        <View style={[s.centro, lugar]} pointerEvents="box-none">
        <Animated.View ref={nasce.superficie} onLayout={nasce.aoMedir} onAccessibilityEscape={fechar}
          style={[s.superficie, size && size !== "full" && {maxWidth: LARGURAS[size]}, inteira && s.inteira,
            nasce.estiloDaJanela ?? estiloQueAssenta(entrada, {sobe: t.size.space2, escala: 0.96}), style]}>
          {/* 0.32.0: o título 18 em peso médio (era 600), e o X no canto, fora do fluxo — o
              `CloseButton` (era um `IconButton` fantasma em linha com o título). Na árvore ele vem
              logo depois do título, como antes: o leitor de tela lê o nome da janela e a saída. */}
          {icon ? (origin ? <Animated.View style={nasce.estiloDoConteudo}><SeloDaJanela t={t} s={s} icon={icon} tom={iconTone} /></Animated.View>
            : <SeloDaJanela t={t} s={s} icon={icon} tom={iconTone} />) : null}
          <Animated.View style={[sobe, nasce.estiloDoConteudo]}>
            <Text size="lg" weight={500} font="heading" accessibilityRole="header"
                  style={[s.tituloDaJanela, s.tituloComFechar]}>{title}</Text>
          </Animated.View>
          {origin ? <Animated.View style={[s.fechar, nasce.estiloDoConteudo]}>{oX}</Animated.View>
            : <View style={s.fechar}>{oX}</View>}
          {/* Com `origin`, o corpo aparece junto com o resto do conteúdo, numa caixa que encolhe com ele (só aí: sem
              `origin`, a árvore é a de sempre). */}
          {origin ? <Animated.View style={[s.corpoQueAparece, inteira && {flexGrow: 1}, nasce.estiloDoConteudo]}>{corpo}</Animated.View> : corpo}
          {footer ? (origin ? <Animated.View style={[s.rodape, nasce.estiloDoConteudo]}>{footer}</Animated.View>
            : <View style={s.rodape}>{footer}</View>) : null}
        </Animated.View>
        </View>
      </KeyboardAvoiding>
    </Modal>
    </ForaDaMarca>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// ConfirmDialog
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface ConfirmDialogProps {
  open: boolean;
  /** A pergunta nas palavras do que está em jogo — "Apagar este lançamento?", não "Tem certeza?". */
  title: React.ReactNode;
  /** OBRIGATÓRIA. Diga o que se perde e se volta. Vem ANTES dos botões na ordem de leitura. */
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Deixa o botão de confirmar em `danger`. Só quando a ação DESTRÓI dado. */
  destructive?: boolean;
  onConfirm: () => void;
  /** Dispara no botão de cancelar e no botão VOLTAR. O toque fora **não** chega aqui. */
  onCancel: () => void;
  /** Um ícone no alto, num círculo, como na web. */
  icon?: AureaIcon;
  /** A cor do círculo. Sem ele: `danger` quando `destructive`, senão `neutral` (como na web). */
  iconTone?: AureaDialogIconTone;
  /** Onde a janela fica. Sem ele, no meio, como sempre (na web o padrão é `auto`). */
  placement?: AureaDialogPlacement;
  testID?: string;
}

/**
 * A decisão que não se desfaz.
 *
 * ⚠ **NÃO é um `Dialog` com dois botões** — a diferença é de COMPORTAMENTO, e ela sobreviveu
 * inteira à travessia: **tocar fora NÃO fecha.** Na web isso vem do `disablePointerDismissal` do
 * Base UI; aqui vem de o fundo simplesmente não ter `onPress`. O acidente que o componente
 * existe para impedir é o mesmo nos dois lados: um toque fora virar "cancelei" sem ninguém ter
 * decidido.
 *
 * ⚠ **O que NÃO atravessou, e é honesto dizer:** na web o foco nasce no botão SEGURO, porque
 * quem abre um "isto apaga" e aperta Enter por reflexo tem de cancelar. **No toque não há esse
 * reflexo** — não há foco de teclado nem Enter. Mover o foco do LEITOR DE TELA para o Cancelar
 * seria traduzir o mecanismo e perder a intenção: ele pularia a frase que diz o que se perde,
 * que é justamente o que a pessoa precisa ouvir. Então o foco não é movido, e o que sobra da
 * garantia é o que de fato vale aqui: o fundo não fecha, e a ORDEM é cancelar → confirmar.
 *
 * A ordem é a mesma da web e pela mesma razão medida lá (quatro referências convergem): quem lê
 * com o dedo encontra a saída antes da ação.
 *
 * ⚠ **O papel `alertdialog` não existe no aparelho** — ver o cabeçalho deste arquivo. O que
 * separa esta caixa de um `Dialog` para quem não vê é o texto, não um atributo.
 */
export function ConfirmDialog({
  open, title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel, icon, iconTone, placement, testID,
}: ConfirmDialogProps) {
  const t = useTokensDoApp();
  const s = folha(t);
  const lugar = useLugarDaJanela(t, s, placement, false);
  const strings = useAureaStrings();
  const entrada = useEntradaQueAssenta(open);
  const sobe = useSobeQuandoMuda(typeof title === "string" || typeof title === "number" ? title : null);
  return (
    <ForaDaMarca>
    <Modal visible={open} transparent animationType="fade" statusBarTranslucent
           navigationBarTranslucent onRequestClose={onCancel} testID={testID}>
      {/* Um `View`, não um `Pressable`: é aqui, e em uma palavra, que mora a diferença de
          comportamento em relação ao `Dialog`. */}
      <KeyboardAvoiding style={s.fundo}>
        <View style={[s.centro, lugar]}>
        {/* Item 65: o gesto de sair do VoiceOver cancela, como o VOLTAR do Android. */}
        <Animated.View {...naoAtravessa} onAccessibilityEscape={onCancel}
                       style={[s.superficie, s.confirmar, estiloQueAssenta(entrada, {sobe: t.size.space2, escala: 0.96})]}>
          {/* O título do `Dialog` (0.32.0: 18 em peso médio, 8 até a frase), sem o X: a saída
              daqui é o Cancelar. A frase continua 16 (o `md` do telefone), a descrição da referência. */}
          {icon ? <SeloDaJanela t={t} s={s} icon={icon} tom={iconTone ?? (destructive ? "danger" : "neutral")} /> : null}
          <Animated.View style={sobe}>
            <Text size="lg" weight={500} font="heading" accessibilityRole="header" style={s.tituloDaJanela}>{title}</Text>
          </Animated.View>
          <View style={s.corpo}>
            {typeof description === "string"
              ? <Text size="md" tone="muted">{description}</Text>
              : description}
          </View>
          <View style={s.rodape}>
            <Button appearance="outline" onPress={onCancel}
                    testID={testID ? `${testID}-cancelar` : undefined}>
              {cancelLabel ?? strings.confirmCancel}
            </Button>
            <Button appearance="solid" tone={destructive ? "danger" : "brand"} onPress={onConfirm}
                    testID={testID ? `${testID}-confirmar` : undefined}>
              {confirmLabel ?? strings.confirmProceed}
            </Button>
          </View>
        </Animated.View>
        </View>
      </KeyboardAvoiding>
    </Modal>
    </ForaDaMarca>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Drawer
// ─────────────────────────────────────────────────────────────────────────────────────────────

export type AureaDrawerSide = "left" | "right" | "top" | "bottom";

export interface DrawerProps {
  open: boolean;
  title: React.ReactNode;
  children?: React.ReactNode;
  onClose: () => void;
  /**
   * De qual borda ele entra. É um lado FÍSICO, não lógico — a ficha da web decide isso e a razão
   * atravessa inteira: um painel preso à direção da escrita se mudaria de lado ao trocar o
   * idioma, e um painel de navegação não deve andar. Sem ele, `right` (na web o padrão é `bottom`).
   */
  side?: AureaDrawerSide;
  /** A linha de ações, embaixo — o mesmo nome da web. */
  footer?: React.ReactNode;
  /**
   * As alturas em que a gaveta de CIMA ou de BAIXO para, como na web: até 1, a fração da tela; acima de 1, pontos. A dos
   * lados não tem. Arrastar escolhe a altura; abaixo da menor, fecha.
   */
  snapPoints?: number[];
  /** A altura em que ela abre. Sem ela, a primeira de `snapPoints`. */
  defaultSnapPoint?: number;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** As alturas de parada da folha de baixo e da gaveta de cima e de baixo: a peça tem a MAIOR, e cada uma é um recuo. */
function useParadas(snapPoints: number[] | undefined, defaultSnapPoint: number | undefined, tela: number) {
  const chave = snapPoints?.join(",") ?? "";
  return React.useMemo(() => {
    if (!snapPoints?.length) return null;
    const alturas = snapPoints.map((v) => alturaDaParada(v, tela));
    const maior = Math.max(...alturas);
    const inicial = alturaDaParada(defaultSnapPoint ?? snapPoints[0], tela);
    return {maior, deslocamentos: alturas.map((h) => maior - h), inicial: Math.max(0, maior - inicial)};
  }, [chave, defaultSnapPoint, tela]);
}

/**
 * O painel que entra pela borda.
 *
 * ⚠ **A animação é nossa, e a do `Modal` fica desligada.** O `animationType="slide"` do RN sobe
 * de BAIXO, sempre — não há variante lateral. Então o `Modal` entra com `none` e quem desliza é
 * um `Animated.View` em `translateX`, que é também o que deixa o lado ser escolhido.
 *
 * ⚠ **Ele respeita "remover animações"**: com a preferência ligada o painel aparece no lugar, em
 * vez de deslizar. É a mesma regra do `Spinner` e do `Skeleton` (Lote 2) — no RN não existe a
 * cascata de `prefers-reduced-motion` que a web ganha de graça.
 */
export function Drawer({
  open, title, children, onClose, side = "right", footer, snapPoints, defaultSnapPoint, scroll = true, style, testID,
}: DrawerProps) {
  const t = useTokensDoApp();
  const s = folha(t);
  const strings = useAureaStrings();
  const reduzir = useReduceMotion();
  const progresso = React.useRef(new Animated.Value(0)).current;
  const Corpo = scroll ? ScrollView : View;
  // De cima e de baixo, o gesto e a entrada são no eixo de cima para baixo; dos lados, como sempre. `sentido` é o lado para
  // onde ela sai: +1 para a direita e para baixo, -1 para a esquerda e para cima.
  const vertical = side === "top" || side === "bottom";
  const sentido = side === "right" || side === "bottom" ? 1 : -1;
  const {height: tela} = useWindowDimensions();
  const area = useAreaDoSistema();
  const paradas = useParadas(vertical ? snapPoints : undefined, defaultSnapPoint, tela);
  const base = React.useRef(0);
  // O lote 150 (o 1.0-G): A GAVETA SE ARRASTA, como a da web. Para o lado da borda, ela segue o dedo; soltar além de um terço
  // do tamanho (ou jogando) fecha com a velocidade do dedo; antes disso, volta com a mola suave. Para dentro, cede pouco,
  // com resistência (no máximo `space6`). Com menos movimento, não se arrasta: o X e o fundo fecham. A de cima e a de baixo
  // com alturas continuam se arrastando (é como se chega às outras alturas), sem a mola.
  const arrasto = React.useRef(new Animated.Value(0)).current;
  const tamanho = React.useRef(0);
  const gestos = React.useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_e, g) => {
      const d = (vertical ? g.dy : g.dx) * sentido, atravessado = vertical ? g.dx : g.dy;
      if (reduzir !== false && !paradas) return false;
      if (vertical) return d > 6 ? d > Math.abs(atravessado) : paradas != null && base.current > 0 && d < -6;
      return Math.abs(d) > 6 && Math.abs(d) > Math.abs(atravessado);
    },
    // Pegou o arrasto, não solta no meio: sem isto, a área que rola por dentro tomava o gesto no quadro seguinte
    // (medido no navegador: a gaveta ganhava e perdia o gesto na hora, e não andava).
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_e, g) => {
      const d = base.current + (vertical ? g.dy : g.dx) * sentido;
      arrasto.setValue(sentido * (d > 0 ? d : -comResistencia(-d, t.size.space6)));
    },
    onPanResponderRelease: (_e, g) => {
      const d = (vertical ? g.dy : g.dx) * sentido, vel = vertical ? g.vy : g.vx, v = vel * sentido;
      const fecha = (ate: number) => Animated.spring(arrasto, {toValue: sentido * ate, velocity: vel, ...t.spring.springFirm,
        useNativeDriver: driverNativo(), overshootClamping: true}).start(() => onClose());
      const volta = (ate: number) => Animated.spring(arrasto, {toValue: sentido * ate, velocity: vel, ...t.spring.springSmooth,
        useNativeDriver: driverNativo()}).start();
      if (paradas) {
        const alvo = escolherParada(base.current + d, v, paradas.deslocamentos, paradas.maior, t.size.durationSlow);
        if (alvo === paradas.maior) { if (reduzir !== false) { onClose(); return; } fecha(paradas.maior); return; }
        base.current = alvo;
        if (reduzir !== false) { arrasto.setValue(sentido * alvo); return; }
        volta(alvo);
        return;
      }
      if (d > Math.max(t.size.space20, tamanho.current / 3) || v > 0.5) { fecha(tamanho.current || 480); return; }
      volta(0);
    },
  }), [reduzir, vertical, sentido, paradas, arrasto, onClose, t.size.space6, t.size.space20, t.size.durationSlow, t.spring.springFirm, t.spring.springSmooth]);

  React.useLayoutEffect(() => { if (open) { base.current = paradas?.inicial ?? 0; arrasto.setValue(sentido * base.current); } }, [open, arrasto]);

  React.useEffect(() => {
    if (!open) { progresso.setValue(0); return; }
    // `reduzir !== false` e não `reduzir === true`: enquanto a leitura não voltou (`null`), o
    // silêncio é o certo. Animar no escuro é tocar um quadro na cara de quem pediu que não.
    if (reduzir !== false) { progresso.setValue(1); return; }
    // O lote 137: a gaveta assenta com a mola suave (era o relógio de 280 com a curva de quem abre).
    const laco = Animated.spring(progresso, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()});
    laco.start();
    return () => laco.stop();
  }, [open, reduzir, progresso, t.spring.springSmooth]);

  const desloca = progresso.interpolate({
    inputRange: [0, 1],
    outputRange: [sentido * (vertical ? tela : 480), 0],
  });
  const posicao = Animated.add(desloca, arrasto);
  const puxador = vertical ? (
    <View style={s.puxadorArea} accessible={false} importantForAccessibility="no-hide-descendants">
      <View style={s.puxador} />
    </View>
  ) : null;

  return (
    <ForaDaMarca>
    <Modal visible={open} transparent animationType="none" statusBarTranslucent
           navigationBarTranslucent onRequestClose={onClose} testID={testID}>
      <KeyboardAvoiding style={s.fundo}>
        <Pressable style={s.fundoDeToque} onPress={onClose} accessible={false}
                   testID={testID ? `${testID}-fundo` : undefined} />
        <View style={s.acimaDoTeclado} pointerEvents="box-none">
        <Animated.View
          {...gestos.panHandlers}
          onAccessibilityEscape={onClose}
          onLayout={(e) => { tamanho.current = vertical ? e.nativeEvent.layout.height : e.nativeEvent.layout.width; }}
          style={[
            vertical ? s.gavetaVertical : s.gaveta,
            side === "right" ? s.gavetaDireita : side === "left" ? s.gavetaEsquerda : side === "bottom" ? s.gavetaBaixo
              : [s.gavetaCima, {paddingTop: t.size.space5 + area.top}],
            paradas && {height: paradas.maior, maxHeight: paradas.maior},
            {transform: [vertical ? {translateY: posicao} : {translateX: posicao}]}, style,
          ]}>
          {side === "bottom" ? puxador : null}
          {/* 0.32.0: a anatomia do `Dialog` (a da referência, como a gaveta da web desta versão): o
              título 18 em peso médio, 8 até o corpo, e o X no canto, solto do fluxo — o `CloseButton`. */}
          <Text size="lg" weight={500} font="heading" accessibilityRole="header"
                style={[s.tituloDaJanela, s.tituloComFechar]}>{title}</Text>
          <View style={[s.fechar, s.fecharDaGaveta, side === "top" && {top: t.size.space4 + area.top}]}>
            <CloseButton label={strings.close} onPress={onClose} />
          </View>
          <Corpo {...(scroll ? {style: s.rolagemComAnel, contentContainerStyle: [s.corpo, s.anelDaRolagem], keyboardShouldPersistTaps: "handled" as const}
            : {style: [s.corpo, footer != null && !vertical && {flexGrow: 1}]})}>
            {/* ADR-0078: a janela é superfície branca; o campo de dentro fica cinza. */}
            <NaSuperficie.Provider value><FundoEmVolta.Provider value="cartao">{children}</FundoEmVolta.Provider></NaSuperficie.Provider>
          </Corpo>
          {footer ? <View style={s.rodape}>{footer}</View> : null}
          {side === "bottom" ? <RecuoDaFolha /> : side === "top" ? puxador : null}
        </Animated.View>
        </View>
      </KeyboardAvoiding>
    </Modal>
    </ForaDaMarca>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// BottomSheet
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface BottomSheetProps {
  open: boolean;
  /** O nome. Opcional aqui, e só aqui: uma folha de opções curta às vezes não tem título na tela. */
  title?: React.ReactNode;
  children?: React.ReactNode;
  onClose: () => void;
  /** Mostra o puxador. Desligue quando `arrastavel` estiver desligado — ele prometeria um gesto que não existe. */
  grabber?: boolean;
  /** Arrastar para baixo fecha. Ligado; desligue quando o conteúdo rolar na horizontal. */
  draggable?: boolean;
  /**
   * As ALTURAS em que a folha para (o lote 150, o mesmo nome da web): até 1, a fração da tela; acima de 1, pontos. Arrastar
   * e soltar escolhe a altura pela posição e pela velocidade do dedo; abaixo da menor, fecha. Sem elas, a folha tem a
   * altura do conteúdo, como sempre.
   */
  snapPoints?: number[];
  /** A altura em que ela abre. Sem ela, a primeira de `snapPoints`. */
  defaultSnapPoint?: number;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * A folha que sobe de baixo. **NÃO existe na web** — é o único componente deste lote sem ficha.
 *
 * ⚠ **Ela é a resposta ao mesmo problema que a web resolve com a caixa centralizada, e a resposta
 * é diferente porque a mão é diferente:** num telefone segurado numa mão só, o alto da tela é o
 * lugar mais difícil de alcançar. Uma caixa centralizada põe as escolhas exatamente lá. A folha
 * de baixo põe onde o polegar está.
 *
 * ⚠ **O arrastar é `PanResponder`, que é do próprio React Native — não é dependência nova.** Foi
 * a escolha deliberada contra `@gorhom/bottom-sheet`, que é a biblioteca conhecida do assunto:
 * ela arrasta junto `react-native-gesture-handler` e `react-native-reanimated`, **duas** peças
 * novas, para um gesto de um eixo. O `BUILDING.md` §3 manda parar o lote por dependência nova, e
 * parar o lote por isto seria caro por nada.
 *
 * **O que a escolha compra e o que ela custa, dito em vez de escondido:** compra zero dependência
 * e um componente que roda no Expo Go. Custa o gesto rodar na ponte de JS, não na thread de UI —
 * numa lista longa dentro da folha, arrastar pode engasgar. Se isso aparecer em aparelho, a
 * troca é uma ADR, não um remendo.
 *
 * ⚠ **Soltar no meio do caminho volta**, não fecha: só passa do limiar quem arrastou mais de um
 * terço da altura da folha. Fechar cedo demais é como um gesto de fechar vira perda de dado.
 */
export function BottomSheet({
  open, title, children, onClose, grabber = true, draggable = true, snapPoints, defaultSnapPoint, scroll = true, style, testID,
}: BottomSheetProps) {
  const t = useTokensDoApp();
  const s = folha(t);
  const reduzir = useReduceMotion();
  const arrasto = React.useRef(new Animated.Value(0)).current;
  const altura = React.useRef(0);
  const [alturaDaFolha, setAlturaDaFolha] = React.useState(0);
  const Corpo = scroll ? ScrollView : View;
  // O lote 150: as alturas de parada. A folha tem a MAIOR delas; cada parada é um deslocamento para baixo (a maior, 0).
  const {height: tela} = useWindowDimensions();
  const paradas = useParadas(snapPoints, defaultSnapPoint, tela);
  const base = React.useRef(0);

  // O lote 137: a folha volta ao lugar quando ABRE (era quando fechava — e, no fechar por arrasto, ela pulava de volta
  // enquanto o `Modal` ainda descia). Com alturas, ela abre na altura escolhida.
  React.useLayoutEffect(() => { if (open) { base.current = paradas?.inicial ?? 0; arrasto.setValue(base.current); } }, [open, arrasto]);

  const gestos = React.useMemo(
    () =>
      PanResponder.create({
        // Só reivindica o gesto DEPOIS de 6dp para baixo. Reivindicar no toque roubaria o
        // primeiro toque de todo botão dentro da folha.
        // Com alturas, puxar para CIMA também é dela, enquanto ela não está na maior (depois, quem rola é o conteúdo).
        onMoveShouldSetPanResponder: (_e, g) => draggable && (g.dy > 6 || (paradas != null && base.current > 0 && g.dy < -6)),
        // O lote 137: para baixo, a folha segue o dedo; se o dedo volta para cima do ponto de partida, ela cede pouco,
        // com resistência (no máximo `space6`), em vez de parar seca. Com alturas, a resistência começa acima da MAIOR.
        onPanResponderMove: (_e, g) => {
          const y = base.current + g.dy;
          arrasto.setValue(y > 0 ? y : -comResistencia(-y, t.size.space6));
        },
        onPanResponderRelease: (_e, g) => {
          if (paradas) {
            // A mão projeta a folha (a velocidade vezes o tempo lento) e ela vai à altura mais perto — ou fecha.
            const alvo = escolherParada(base.current + g.dy, g.vy, paradas.deslocamentos, paradas.maior, t.size.durationSlow);
            if (alvo === paradas.maior) {
              if (reduzir !== false) { onClose(); return; }
              Animated.spring(arrasto, {toValue: paradas.maior, velocity: g.vy, ...t.spring.springFirm,
                useNativeDriver: driverNativo(), overshootClamping: true}).start(() => onClose());
              return;
            }
            base.current = alvo;
            if (reduzir !== false) { arrasto.setValue(alvo); return; }
            Animated.spring(arrasto, {toValue: alvo, velocity: g.vy, ...t.spring.springSmooth, useNativeDriver: driverNativo()}).start();
            return;
          }
          const limiar = Math.max(80, altura.current / 3);
          if (g.dy > limiar || g.vy > 1.2) {
            if (reduzir !== false || !altura.current) { onClose(); return; }
            // Fecha com a velocidade do dedo: desce até sair, pela mola firme, e só então pede para fechar.
            Animated.spring(arrasto, {toValue: altura.current, velocity: g.vy, ...t.spring.springFirm,
              useNativeDriver: driverNativo(), overshootClamping: true}).start(() => onClose());
            return;
          }
          if (reduzir !== false) { arrasto.setValue(0); return; }
          // Volta ao lugar com a mola suave, partindo da velocidade com que o dedo soltou.
          Animated.spring(arrasto, {toValue: 0, velocity: g.vy, ...t.spring.springSmooth, useNativeDriver: driverNativo()}).start();
        },
      }),
    [draggable, onClose, arrasto, reduzir, paradas, t.spring.springFirm, t.spring.springSmooth, t.size.space6, t.size.durationSlow],
  );
  // O véu acompanha: com a folha descendo, ele clareia junto (até 30% no fim do caminho).
  const veu = alturaDaFolha > 0
    ? arrasto.interpolate({inputRange: [0, alturaDaFolha], outputRange: [1, 0.3], extrapolate: "clamp"}) : 1;

  return (
    <ForaDaMarca>
    <Modal visible={open} transparent animationType={reduzir !== false ? "none" : "slide"}
           statusBarTranslucent navigationBarTranslucent onRequestClose={onClose} testID={testID}>
      {/* A FOLHA SOBE COM O TECLADO (o lote 117, 27/11/2026 — o Victor: "A folha sobe"; a referência do celular faz o
          mesmo). Sem isto, o teclado cobria o campo de dentro: no iOS o `Modal` não afasta nada do teclado, e no Android
          a janela de ponta a ponta (`navigationBarTranslucent`) não encolhe. O fundo é o `KeyboardAvoiding` daqui (o
          `KeyboardAvoidingView` do próprio React Native, sem dependência nova): ele encolhe pela altura do teclado, e a
          folha, encostada embaixo dele, sobe junto. O teste no aparelho é da sessão do app (`apps/native-smoke`). */}
      <KeyboardAvoiding style={[s.fundo, s.semCor]}>
        <Animated.View pointerEvents="none" style={[s.fundoDeToque, s.veu, {opacity: veu}]} />
        <Pressable style={s.fundoDeToque} onPress={onClose} accessible={false}
                   testID={testID ? `${testID}-fundo` : undefined} />
        <View style={s.acimaDoTeclado} pointerEvents="box-none">
        <Animated.View
          {...naoAtravessa}
          {...gestos.panHandlers}
          onAccessibilityEscape={onClose}
          onLayout={(e) => { altura.current = e.nativeEvent.layout.height; setAlturaDaFolha(altura.current); }}
          style={[s.folhaBaixo, !grabber && s.folhaSemPuxador, paradas && {height: paradas.maior, maxHeight: paradas.maior},
            {transform: [{translateY: arrasto}]}, style]}>
          {grabber ? (
            // Sem papel e sem nome: o puxador é decoração de uma superfície que já é alcançável
            // por outros caminhos. Anunciá-lo poria um "botão" sem ação na varredura do leitor.
            <View style={s.puxadorArea} accessible={false} importantForAccessibility="no-hide-descendants">
              <View style={s.puxador} />
            </View>
          ) : null}
          {/* 0.32.0: o título da folha da referência, 18 em peso médio (era 600). */}
          {title ? (
            <View style={s.cabecalho}>
              <Text size="lg" weight={500} font="heading" accessibilityRole="header" style={s.titulo}>{title}</Text>
            </View>
          ) : null}
          <Corpo {...(scroll ? {style: s.rolagemComAnel, contentContainerStyle: [s.corpo, s.anelDaRolagem], keyboardShouldPersistTaps: "handled" as const} : {style: s.corpo})}>
            {/* ADR-0078: a janela é superfície branca; o campo de dentro fica cinza. */}
            <NaSuperficie.Provider value><FundoEmVolta.Provider value="cartao">{children}</FundoEmVolta.Provider></NaSuperficie.Provider>
          </Corpo>
          {/* E10: o recuo da barra do sistema — o mesmo `RecuoDaFolha` do `Select` e do
              `Combobox` (`screen.tsx`, onde está por que o `SafeAreaView` não servia aqui). */}
          <RecuoDaFolha />
        </Animated.View>
        </View>
      </KeyboardAvoiding>
    </Modal>
    </ForaDaMarca>
  );
}
