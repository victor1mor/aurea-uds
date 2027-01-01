// @aurea-uds/native — o alvo React Native da Aurea.
//
// A arquitetura, decidida em 18/07/2026 e não reaberta: pacote IRMÃO do `@aurea-uds/react`,
// sobre `View`/`Text`/`Pressable`, consumindo `@aurea-uds/tokens`. Só os tokens atravessam.
//
// **Lote 0** entregou o chão — o provider de tema × densidade e os 2571 ícones gerados.
// **Lote 1** (03/09/2026) entrega os primeiros componentes, e eles só puderam nascer porque o
// Lote 0 foi provado num Android: as quatro perguntas do `NATIVE.md` §7 passaram. Os DEZ estão
// aqui — o `Screen` chegou por último, depois de o Victor autorizar o peer que ele exigia.
//
// **Lote 2** (08/09/2026) entrega o painel de leitura: os seis de feedback e os quatro de
// exibição. Nenhum deles tem motor — são medida, cor e texto —, e é por isso que ele é o lote de
// menor risco depois do chão.
//
// **Lote 3** (08/09/2026) entrega a MOLDURA — e a primeira coisa a dizer sobre ela é o que ela
// não é: **a Aurea não entrega roteamento**. `expo-router`/`react-navigation` é escolha do app;
// o que sai daqui é a pele que se pluga nele.
//
// **Lote 4** (08/09/2026) entrega os FORMULÁRIOS. O `NATIVE.md` o chamava de "o lote caro" por
// causa do Base UI; **medido, são dois de dez, não sete de treze** — e o que o torna caro é
// outra coisa: a ligação rótulo↔controle da web não existe no RN. Ver o `Field`.
//
// Os ícones NÃO saem por este barril, de propósito: eles moram em `@aurea-uds/native/icons/<nome>`
// e o caminho profundo é a forma documentada (ADR-0038, cláusula 1) — importar daqui traria os
// 2571 ao grafo do bundler.
export {AureaProvider, useAureaTheme, useAureaTokens} from "./theme.js";
export type {AureaProviderProps, AureaThemeControl, AureaThemePreference, ToastPlacement} from "./theme.js";

// A barra de abas que flutua precisa contar a própria altura para a tela reservar o fim da
// rolagem. Ver `barranav.tsx` — e o `BottomNav`, que é quem mede.
export {BottomNavProvider, useBottomNavSpace} from "./barranav.js";

export {resolveTokens, resolverTokens} from "./tokens.js";
export type {
  AureaBrand, AureaDensity, AureaFontFamilies, AureaFontInput, AureaFontScale, AureaShadow,
  AureaThemeName, AureaTokens,
} from "./tokens.js";

// A fábrica de folhas memoizada por (tema, densidade). Pública porque o consumidor tem o mesmo
// problema que os componentes daqui — e a medição em aparelho mostrou que ele é real.
export {createStyles, withOpacity, criarFolha, comOpacidade} from "./estilos.js";
export type {AureaWidth} from "./estilos.js";

export {Text, Heading, Paragraph, Code} from "./text.js";
export type {
  TextProps, AureaTextFont, AureaTextLeading, AureaTextSize, AureaTextTone, AureaTextWeight,
  AureaTextType, HeadingProps, ParagraphProps, CodeProps, AureaTypographyColor,
  AureaTypographyWeight, AureaTypographyAlign,
} from "./text.js";

export {
  Icon, IconRegistryProvider, createIconRegistry, createGlyph, criarRegistroDeIcones, criarGlifo,
} from "./icon.js";
export type {
  IconProps, IconName, PhosphorIconName, AureaIconNames, IconWeight, AureaIconComponent, AureaIconRegistry, AureaIcon,
  AureaIconSize,
  AureaGlyphDrawing, AureaGlyphPath, AureaGlyphCircle, AureaGlyphRect,
  AureaGlifoDesenho, AureaGlifoCaminho, AureaGlifoCirculo, AureaGlifoRetangulo,
} from "./icon.js";

// A ÚNICA peça do Lote 1 com dependência de terceiro — `react-native-safe-area-context`,
// autorizada pelo Victor em 03/09/2026 depois de o lote parar por ela (`BUILDING.md` §3).
export {Screen} from "./screen.js";
export type {ScreenProps, AureaScreenBackground, AureaScreenEdge} from "./screen.js";

export {Stack, Cluster, Grid, Card, Separator} from "./layout.js";
export type {
  StackProps, ClusterProps, AureaStackAlign, AureaStackJustify, AureaClusterAlign, AureaClusterJustify,
  GridProps, CardProps, SeparatorProps, AureaCardVariant, AureaCardAccent, AureaGridMin,
} from "./layout.js";

export {Button, IconButton, LinkButton, ThemeToggle, CloseButton} from "./actions.js";
export type {
  ButtonProps, IconButtonProps, LinkButtonProps, ThemeToggleProps, CloseButtonProps, AureaButtonAppearance, AureaButtonSize, AureaButtonTone, AureaButtonVariant, AureaShareData,
} from "./actions.js";

// ── Lote 2 — o painel, que é só leitura ────────────────────────────────────────────────────
export {Spinner, Skeleton, Progress, Alert, EmptyState, DataState, ALERT_ICONS, ICONE_DA_VARIANTE}
  from "./feedback.js";
export type {
  SpinnerProps, SkeletonProps, ProgressProps, AlertProps, EmptyStateProps, DataStateProps,
  AureaSpinnerSize, AureaAlertVariant, AureaDataStateValue, AureaProgressTone,
} from "./feedback.js";

export {Badge, Chip, Status, Avatar, KPI, formatBadgeCount, formatarContagem} from "./display.js";
export type {
  BadgeProps, ChipProps, StatusProps, AvatarProps, KPIProps, AureaKPIDirection, AureaKPITone, AureaKPIVariant, AureaKPIBar,
  AureaBadgeAnchor, AureaBadgeCategory, AureaBadgeEmphasis, AureaBadgeFit, AureaBadgeSize, AureaBadgeTone,
  AureaStatusVariant, AureaAvatarSize, AureaAvatarTone,
} from "./display.js";

// As frases visíveis, e o hook que as lê. A tabela é do tamanho do que o alvo nativo desenha —
// ver o cabeçalho de `strings.ts`, que escreve por que ela NÃO é a da web.
export {useAureaStrings} from "./theme.js";
export {defaultStrings, ptBR, stateSeverity, gravidadeDoEstado, AUREA_UNIVERSAL_STATES} from "./strings.js";
export type {AureaStrings, AureaUniversalState} from "./strings.js";

// A pergunta "a pessoa pediu menos movimento?", pública porque o consumidor anima também — e
// porque no RN não existe a regra global de `prefers-reduced-motion` que a web tem de graça.
export {useReduceMotion} from "./movimento.js";

// ── Lote 3 — a moldura de navegação ────────────────────────────────────────────────────────
// ⚠ A Aurea **não entrega roteamento**. Estes componentes recebem `items` e `current` e avisam
// por `onPress`; quem troca de tela é o app.
// ⚠ **O `Tabs` entrou em 17/09/2026, e é a única peça daqui que NÃO saiu de um lote** — ele
// veio do consumidor, que precisava trocar de painel dentro de uma tela e só tinha o
// `SegmentedControl`, que anuncia "rádio". A fronteira com o `BottomNav` está no JSDoc dele.
export {BottomNav, Header, Topbar, NavList, Stepper, Tabs} from "./navigation.js";
export type {
  BottomNavProps, HeaderProps, TopbarProps, NavListProps, StepperProps,
  AureaNavItem, AureaNavListItem, AureaNavListIndicator, AureaStepItem, AureaStepState,
  AureaBottomNavVariant, AureaBottomNavIndicator, AureaBottomNavWidth, AureaBottomNavCurrentStyle, AureaHeaderVariant, AureaHeaderInset, AureaTopbarVariant, AureaTopbarInset,
  TabsProps, AureaTabItem, AureaTabsVariant, AureaTabsPanel,
  AureaHeaderItem, AureaHeaderTab, AureaHeaderSize, AureaHeaderMaxWidth,
} from "./navigation.js";

// ── Lote 4 — os formulários ────────────────────────────────────────────────────────────────
// ⚠ O `Field` NÃO nomeia o controle por referência, como o `<label for>` da web: ele empurra o
// nome, a dica e o estado de inválido para o controle por CONTEXTO. É a tradução que decidiu o
// lote — o RN não tem `id` nem `htmlFor`.
export {
  Field, Label, Input, Textarea, Select, Switch, Checkbox, Radio, RadioGroup, SegmentedControl, Form,
  KeyboardAvoiding, useField, useCampo,
} from "./inputs.js";
export type {
  FieldProps, LabelProps, InputProps, TextareaProps, SelectProps, SwitchProps, CheckboxProps,
  RadioProps, RadioGroupProps, RadioGroupItemProps, AureaRadioIndicatorPlacement, AureaRadioGroupVariant, SegmentedControlProps, AureaSegmentedControlSelectedStyle, FormProps, KeyboardAvoidingProps, AureaFieldSize,
} from "./inputs.js";

// ⚠ O GRUPO e o campo de SENHA entraram depois do Lote 4, medidos pelo app na tela de entrar
// (15/09/2026): o campo não tinha onde encaixar glifo, e `secureTextEntry` esconde a senha sem
// dar botão para mostrá-la. **Os dois já existiam na web desde 29/08/2026** — a falta era só
// deste lado, e o desenho daqui é o de lá traduzido, não um desenho novo.
export {InputGroup, InputGroupAddon, PasswordField, useInputGroup, useGrupoDeCampo} from "./inputs.js";
export type {InputGroupProps, InputGroupAddonProps, PasswordFieldProps} from "./inputs.js";

// ⚠ `DatePicker` e `PhotoInput` NÃO saem daqui, e é de propósito: eles vivem em
// `@aurea-uds/native/system`, pela mesma razão que os ícones vivem em `./icons/*` (ADR-0038).
// Sair por este barril traria os dois módulos NATIVOS ao grafo de todo app — inclusive de quem
// só quer um `Button`.

// ── Lote 5 — confirmar e avisar ────────────────────────────────────────────────────────────
// ⚠ O achado deste lote é de ACESSIBILIDADE, e ele está por extenso no topo de `overlays.tsx`:
// o RN **aceita** `role="dialog"` e `role="alertdialog"`, compila, atravessa o Fabric — e não
// mapeia nem no Android (`fromRole()` -> `null`) nem no iOS (não há trait). O confinamento vem
// do `Modal`, que é uma JANELA do sistema; a saída vem do `onRequestClose`, que é o botão
// VOLTAR do Android e o par exato do `Escape` da web.
export {Dialog, ConfirmDialog, Drawer, BottomSheet} from "./overlays.js";
export type {
  DialogProps, ConfirmDialogProps, DrawerProps, BottomSheetProps, AureaDrawerSide,
  AureaDialogSize, AureaDialogPlacement, AureaDialogIconTone,
} from "./overlays.js";

// ⚠ A pilha de avisos precisa de um `<ToastHost>` EXPLÍCITO, e isso é decisão, não esquecimento:
// não há portal no React Native, e pôr a pilha dentro do `AureaProvider` acrescentaria um `View`
// ao layout de todo app que já usa a Aurea, em silêncio.
export {ToastHost, Toast, useToast} from "./toast.js";
export type {
  ToastHostProps, AureaToast, AureaToastInput, AureaToastManager, AureaToastType,
} from "./toast.js";

// ── Lote 6 — o resto do cockpit, e o ÚLTIMO do plano nativo ────────────────────────────────
// ⚠ A `Table` do nativo **não é uma tabela**: cada linha vira um cartão e cada célula leva o nome
// da coluna junto. Não é recuo — é a única forma que tem as duas coisas. O papel `table` NÃO
// mapeia em plataforma nenhuma (mesma armadilha que o Lote 5 mediu no `dialog`), então a grade
// não se anunciaria como tabela de qualquer jeito; e o `min-width: 720px` do CSS num telefone é
// rolagem horizontal de 2×, que a ficha da web já considera insuficiente sem teclado — e no toque
// não há teclado. E a API é OUTRA: `columns` + `rows`, porque não há `<thead>` para escrever.
export {Timeline, DataList, Table} from "./data.js";
export type {
  TimelineProps, AureaTimelineVariant, DataListProps, TableProps, AureaTableVariant, AureaColumn,
  AureaTimelineItem, AureaDataListItem,
} from "./data.js";

// ── O Chart — o único componente cuja GEOMETRIA é nossa ────────────────────────────────────
// ⚠ [ADR-0041]: no nativo não há motor de gráfico. O `Chart` da web é 79 linhas de PELE sobre o
// `recharts`; aqui escala, eixo e caminho são código deste repositório. As quatro bibliotecas de
// RN foram medidas e recusadas — a mais próxima (`react-native-chart-kit`) cai porque é `data`
// entra / gráfico sai, e o `recharts` é MARCA COMPOSTA: adotá-la inverteria a relação em que a
// Aurea segura e o motor desenha com as props dela.
// ⚠ **Com duas ou mais séries a legenda NÃO desliga**: a paleta `--chart-*` é uma rampa de um
// azul só, e duas séries vizinhas nela são indistinguíveis (ΔE 5.9, medido).
export {Chart, ChartLegend} from "./chart.js";
export type {ChartProps, ChartLegendProps, AureaSeries, AureaChartMark} from "./chart.js";

// ── Lote 7 — as três lacunas que o CONSUMIDOR mediu, e não o plano ─────────────────────────
// ⚠ Este é o primeiro lote do alvo nativo que **não sai do `NATIVE.md` §5**: o plano fechou em
// 11/09/2026 com 46 componentes e "não sobrou nada". Sobrou — só que a fila passou a ser a do
// app, não a do documento. As três estão no §8, com a demanda de cada uma.
//
// ⚠ **O `Combobox` DIVERGE da web, e é deliberado:** ele soma `onSearchChange`, `loading` e
// `onEndReached` ao contrato de seleção única, porque busca remota + escolha de UM item não
// existe lá (o `Combobox` da web filtra no cliente; quem tem `onInputChange` é o
// `MultiCombobox`, que é de seleção múltipla). A regra: **`onSearchChange` presente = a Aurea
// não filtra.**
export {Combobox, SearchField} from "./busca.js";
export type {ComboboxProps, SearchFieldProps, AureaComboboxItem} from "./busca.js";

// ⚠ O `NumberField` formata no BLUR, nunca enquanto se digita — a [ADR-0024] atravessa inteira.
// O que muda no nativo é quem chama o `Intl` (não há Base UI) e a VOLTA, que a web não precisou
// escrever: `lerNumero` converte de novo o que a pessoa digitou. Os dois auxiliares são públicos
// porque o app tem o mesmo problema em toda tela de lançamento.
export {
  NumberField, formatNumber, parseNumber, localeSeparators, formatarNumero, lerNumero, separadoresDoLocale,
} from "./numero.js";
export type {NumberFieldProps, AureaSeparators, AureaSeparadores, AureaNumberFieldSize} from "./numero.js";

// ⚠ O `Image` NÃO é o `Image` do React Native com outra pele: ele **reserva a caixa** antes dos
// bytes e **cai para um substituto** quando eles não vêm — as duas coisas que a ficha da web
// promete e que o primitivo cru não faz. Foi por não fazê-las que o `Avatar` precisou de
// conserto em 31/07/2026.
export {Image, Gallery} from "./midia.js";
export type {
  ImageProps, GalleryProps, AureaGalleryItem, AureaImageSource,
} from "./midia.js";

// E3 (25/09/2026): onde o `SegmentedControl` e as `Tabs` ficam quando cabem na linha. Só o TIPO:
// a `FilaRolante` continua fora da porta da frente.
export type {AureaRowJustify, AureaFilaJustify} from "./rolagem.js";

// ── 0.32.0, passo 9b — as peças que faltavam no nativo, com a API da web ────────────────────
// As nove são as do pacote nativo da referência (anatomia, medidas, comportamento), com o que é da
// Aurea por cima. O que ficou de fora de cada uma está no cabeçalho do arquivo dela.
// ⚠ O `ScrollShadow` é um FIO na ponta com mais conteúdo, e não o degradê dela (decisão do Victor:
// a Aurea não tem degradê). O `DropdownMenu` usa o MESMO `MenuEntry` da web; o `destructive` do
// item de ação é só do nativo, por enquanto.
export {Accordion, ScrollShadow, SkeletonGroup, PressableFeedback} from "./exibicao.js";
export type {
  AccordionProps, AureaAccordionItem, AureaAccordionVariant, AureaAccordionIndicator, AureaAccordionSize,
  AureaAccordionOrientation, ScrollShadowProps, AureaScrollShadowOrientation,
  AureaScrollShadowVisibility, AureaScrollShadowVariant, SkeletonGroupProps, PressableFeedbackProps, PressableFeedbackScaleProps,
  PressableFeedbackHighlightProps, PressableFeedbackRippleProps,
} from "./exibicao.js";
export type {AureaSkeletonAnimation} from "./feedback.js";

export {Slider, OTPField, TagGroup} from "./escolha.js";
export type {SliderColorProps} from "./escolha.js";
export type {ColorChannel, ColorSpace} from "./cor.js";
export type {
  SliderProps, AureaSliderOrientation, OTPFieldProps, TagGroupProps, AureaTagItem, AureaTagSize, AureaTagVariant,
  AureaTagGroupSelectionMode,
} from "./escolha.js";

export {Popover, DropdownMenu} from "./menu.js";
export type {
  PopoverProps, DropdownMenuProps, AureaOverlaySide, MenuEntry, MenuActionDef, MenuLinkDef, MenuCheckboxDef,
  MenuRadioGroupDef, MenuSubmenuDef, MenuGroupDef,
} from "./menu.js";
