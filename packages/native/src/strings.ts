// Aurea nativo — as strings visíveis que os componentes precisam dizer sozinhos.
//
// ── POR QUE ISTO É PEQUENO, E É DE PROPÓSITO ─────────────────────────────────────────────────
// O `@aurea-uds/react` tem uma tabela de i18n com mais de duzentas chaves (`AureaStrings` no
// `pure.tsx`), porque lá existem 124 componentes — paleta de comandos, grade de dados, editor de
// blocos. **Trazer aquela tabela para cá seria trazer o contrato de componentes que não existem
// no alvo nativo**, e quem a implementasse teria de preencher chave de coisa que nunca vai
// desenhar.
//
// Então aqui a tabela é do tamanho do que HÁ: os sete estados universais, mais as quatro frases
// que `DataState` e `EmptyState` dizem quando ninguém lhes deu texto. Ela cresce com os lotes,
// e cada chave nova nasce com um componente que a usa. **Chave sem consumidor não entra.**
//
// O padrão é INGLÊS, como na web desde o Balde A do `AUREA.md` — e o `ptBR` segue disponível,
// com as mesmas frases que o `pure.tsx` publica. Elas foram COPIADAS de lá, não reescritas: duas
// traduções do mesmo estado é como um sistema passa a falar duas línguas.

/**
 * Os sete estados que qualquer coisa pode estar, e que não são "carregando" nem "deu erro".
 * Mesma lista e mesmos nomes do `@aurea-uds/react` (`pure.tsx`) — se divergirem, o mesmo app
 * mostra o mesmo estado com dois nomes.
 */
export type AureaUniversalState =
  | "waiting_user" | "waiting_approval" | "waiting_dependency"
  | "offline" | "stale" | "partial" | "degraded";

export const AUREA_UNIVERSAL_STATES: readonly AureaUniversalState[] = [
  "waiting_user", "waiting_approval", "waiting_dependency",
  "offline", "stale", "partial", "degraded",
];

/**
 * A gravidade de um estado universal, e a regra é a MESMA linha da web:
 * `state.startsWith("waiting_") ? "info" : "warning"`.
 *
 * Esperar não é problema — é o sistema funcionando e avisando. Estar `stale`, `partial`,
 * `degraded` ou `offline` é. Trocar isso faria a tela gritar onde deveria informar.
 */
export const stateSeverity = (estado: AureaUniversalState): "info" | "warning" =>
  estado.startsWith("waiting_") ? "info" : "warning";

/** @deprecated Nome antigo do `stateSeverity` (item 82, 30/12/2026). Continua valendo. */
export const gravidadeDoEstado = stateSeverity;

export interface AureaStrings {
  /** O que o `Spinner` diz para o leitor de tela quando não recebe rótulo. */
  loading: string;
  /** O que o `DataState` mostra em `error` sem `message`. */
  dataError: string;
  /** O que o `DataState catchErrors` mostra quando o conteúdo quebra (MNT-25, 0.32.0). */
  dataCrashed: string;
  /** O botão que desenha de novo o conteúdo que quebrou. */
  dataRetry: string;
  /** O título que o `EmptyState` e o `DataState` usam sem `title`. */
  dataEmpty: string;
  /** O nome da barra inferior para o leitor de tela. */
  bottomNavLabel: string;
  /** Nome da fila de abas. Mesma chave da web (`pure.tsx`), traduzida de lá. */
  tabsLabel: string;
  /** O nome da trilha de passos. */
  stepperLabel: string;
  /** O que o `DatePicker` mostra quando não há data escolhida. */
  datePlaceholder: string;
  /** O que o `DatePicker` com `mode="time"` mostra quando não há hora escolhida. */
  timePlaceholder: string;
  /** O que o `PhotoInput` diz quando a pessoa negou a câmera e o sistema não vai perguntar de novo. */
  cameraDenied: string;
  /** O botão que leva às configurações do app. */
  openSettings: string;
  /** O rótulo do botão que tira uma foto anexada. O número da foto vem depois (R-22). */
  photoRemove: string;
  /**
   * O nome de cada miniatura do `PhotoInput` (R-22): *"Foto 2 de 3"* — com uma foto só, só
   * *"Foto"*. O `positionOf` é a mesma chave da web.
   */
  photo: string;
  positionOf: string;
  /** O que a miniatura faz, dito pelo leitor de tela depois do nome (R-22). */
  photoOpen: string;
  /** O nome do botão de pôr foto quando ele não está num `Field` (R-22): sem isto, ficava mudo. */
  photoAdd: string;
  /**
   * O botão que revela a senha no `PasswordField`, e o que a esconde de volta. Mesmos nomes da
   * web (`pure.tsx`), porque é a mesma peça com a mesma decisão: **o rótulo é que anuncia o
   * estado**, e não um `accessibilityState` de pressionado — com os dois, o leitor de tela diz
   * a mesma coisa duas vezes.
   */
  passwordShow: string;
  passwordHide: string;
  /** O botão de fechar do `Dialog` e do `Drawer`. Mesmo nome da web. */
  close: string;
  /** A saída do `ConfirmDialog`. Mesmo nome da web. */
  confirmCancel: string;
  /** A ação do `ConfirmDialog` quando o app não nomeia a sua. Mesmo nome da web. */
  confirmProceed: string;
  /** O botão que dispensa um aviso da pilha. Mesmo nome da web. */
  dismissNotification: string;
  /** GAR-14 (0.28.0): o aviso do `Button share` quando o link foi copiado. Mesmo nome da web. */
  linkCopied: string;
  /** GAR-14 (0.28.0): o aviso quando nem compartilhar nem copiar deu certo. Mesmo nome da web. */
  linkCopyFailed: string;
  /** Item 65 (30/12/2026): a dica que o leitor de tela lê no botão de segurar (`onHoldConfirm`). Mesmo nome da web. */
  holdToConfirm: string;
  /** O nome da `Table` sem `caption`. Mesmo nome — e mesmo recuo — da web. */
  tableLabel: string;
  /** O nome do `Chart` sem `label`. Mesmo nome da web. */
  chartLabel: string;
  /** O botão que soma um passo no `NumberField`. Mesmo nome da web. */
  increment: string;
  /** O botão que tira um passo no `NumberField`. Mesmo nome da web. */
  decrement: string;
  /** O que o `Combobox` mostra quando a busca não achou nada. Mesmo nome da web. */
  comboboxEmpty: string;
  /** O botão que desfaz a escolha do `Combobox`. Mesmo nome da web. */
  comboboxClear: string;
  /** O nome do `ThemeToggle` quando ele leva ao tema escuro, e ao claro. Mesmos nomes da web. */
  themeToDark: string;
  themeToLight: string;
  /** O nome da chave de tema de três posições e das opções dela. Mesmos nomes e frases da web. */
  themeChoice: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  /** O que o `Combobox` anuncia enquanto a busca remota não voltou. Mesmo nome da web. */
  comboboxLoading: string;
  /**
   * O nome e o texto-guia do campo de busca DENTRO da folha do `Combobox`.
   *
   * ⚠ **Não existe na web**, e é uma das duas chaves deste pacote sem par lá — porque a anatomia
   * é outra: lá o `<input>` É o combobox e o texto-guia vem do consumidor; aqui a folha tem um
   * campo próprio, que precisa de nome mesmo quando ninguém passou um.
   */
  comboboxSearch: string;
  /** O nome do botão da setinha do `Combobox`, no navegador (a mesma frase da web — ADR-0081, 24/10/2026). */
  comboboxOpen: string;
  /**
   * O botão que apaga o que foi digitado numa busca — no `SearchField` e no campo da folha do
   * `Combobox`. **Não existe na web** pela mesma razão: lá o `type="search"` do navegador desenha
   * o "x" sozinho, e no React Native não há nada equivalente.
   */
  searchClear: string;
  /** O nome da grade de fotos da `Gallery`. Mesmo nome da web. */
  galleryLabel: string;
  /**
   * O texto do gatilho do `FileInput` (R-21). **Não existe na web**: lá a área de soltar diz
   * *"Arraste arquivos aqui ou clique para selecionar"*, e no telefone não há o que arrastar.
   */
  fileChoose: string;
  /** O botão que tira um arquivo escolhido; o nome do arquivo vem depois. Mesmo nome da web. */
  fileRemove: string;
  /** O aviso do arquivo maior que o `maxSize`. Mesmo nome — e mesma frase — da web. */
  fileTooLarge: string;
  /** O aviso do arquivo de um tipo que o `accept` não aceita. Mesmo nome e frase da web. */
  fileWrongType: string;
  /** O que o `DatePicker` com `range` mostra quando não há datas escolhidas. Mesmo nome e frase da web. */
  dateRangePlaceholder: string;
  fileAdded: string;
  fileRemoved: string;
  fileConflict: string;
  fileReplace: string;
  fileKeepBoth: string;
  fileSkip: string;
  uploadSending: string;
  uploadPause: string;
  uploadResume: string;
  uploadCancel: string;
  uploadRetry: string;
  uploadPaused: string;
  uploadComplete: string;
  uploadCanceled: string;
  uploadError: string;
  uploadReceipt: string;
  uploadReceiptCopy: string;
  uploadReceiptShare: string;
  copied: string;
  colorChannel: Record<"hue" | "saturation" | "brightness" | "lightness" | "red" | "green" | "blue" | "alpha", string>;
  colorHue: Record<"red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "purple" | "magenta" | "pink" | "brown" | "gray" | "white" | "black", string>;
  colorTone: Record<"veryDark" | "dark" | "light" | "veryLight" | "vivid" | "pale" | "grayish", string>;
  colorNameFormat: string;
  /** O nome dos links e do menu do `Header` de site. */
  headerNavLabel: string;
  /** O botão que abre o menu do `Header` no telefone. */
  headerMenuLabel: string;
  /** O nome da segunda linha (as áreas) do `Header`. */
  headerTabsLabel: string;
  /** A frase de cada estado universal. */
  universalState: Record<AureaUniversalState, string>;
}

/** Inglês, o idioma base do produto. É o que vale sem `strings` no provider. */
export const defaultStrings: AureaStrings = {
  loading: "Loading",
  dataError: "This could not be loaded.",
  dataCrashed: "Something went wrong here.",
  dataRetry: "Try again",
  dataEmpty: "Nothing here yet",
  bottomNavLabel: "Main",
  tabsLabel: "Tabs",
  stepperLabel: "Steps",
  datePlaceholder: "Pick a date",
  timePlaceholder: "Pick a time",
  cameraDenied: "Camera access is off. Turn it on in Settings to attach a photo.",
  openSettings: "Open Settings",
  photoRemove: "Remove photo",
  photo: "Photo",
  positionOf: "of",
  photoOpen: "Opens the photo",
  photoAdd: "Add photo",
  passwordShow: "Show password",
  passwordHide: "Hide password",
  close: "Close",
  confirmCancel: "Cancel",
  confirmProceed: "Continue",
  dismissNotification: "Dismiss notification",
  linkCopied: "Link copied",
  holdToConfirm: "Press and hold to confirm.",
  linkCopyFailed: "Could not copy. Copy the link below.",
  tableLabel: "Table",
  chartLabel: "Chart",
  increment: "Increase",
  decrement: "Decrease",
  comboboxEmpty: "No results",
  comboboxClear: "Clear selection",
  themeToDark: "Switch to dark theme",
  themeToLight: "Switch to light theme",
  themeChoice: "Theme",
  themeLight: "Light",
  themeDark: "Dark",
  themeSystem: "System",
  comboboxLoading: "Loading…",
  comboboxSearch: "Search",
  comboboxOpen: "Open list",
  searchClear: "Clear search",
  galleryLabel: "Gallery",
  fileChoose: "Choose file",
  fileRemove: "Remove",
  fileTooLarge: "File exceeds the size limit",
  fileWrongType: "File type not allowed",
  headerNavLabel: "Main",
  headerMenuLabel: "Menu",
  headerTabsLabel: "Sections",
  dateRangePlaceholder: "Pick a date range",
  fileAdded: "File added",
  fileRemoved: "File removed",
  fileConflict: "A file with this name is already in the queue",
  fileReplace: "Replace",
  fileKeepBoth: "Keep both",
  fileSkip: "Skip",
  uploadSending: "Uploading",
  uploadPause: "Pause upload",
  uploadResume: "Resume upload",
  uploadCancel: "Cancel upload",
  uploadRetry: "Retry upload",
  uploadPaused: "Paused",
  uploadComplete: "Upload complete",
  uploadCanceled: "Upload canceled",
  uploadError: "Upload failed",
  uploadReceipt: "Receipt",
  uploadReceiptCopy: "Copy receipt",
  uploadReceiptShare: "Share receipt",
  copied: "Copied",
  colorChannel: {hue: "Hue", saturation: "Saturation", brightness: "Brightness", lightness: "Lightness", red: "Red", green: "Green", blue: "Blue", alpha: "Alpha"},
  colorHue: {red: "red", orange: "orange", yellow: "yellow", green: "green", cyan: "cyan", blue: "blue", purple: "purple", magenta: "magenta", pink: "pink", brown: "brown", gray: "gray", white: "white", black: "black"},
  colorTone: {veryDark: "very dark", dark: "dark", light: "light", veryLight: "very light", vivid: "vivid", pale: "pale", grayish: "grayish"},
  colorNameFormat: "{lightness} {chroma} {hue}",
  universalState: {
    waiting_user: "Waiting for someone to act.",
    waiting_approval: "Waiting for approval.",
    waiting_dependency: "Waiting for something else to finish.",
    offline: "No connection. This was loaded earlier.",
    stale: "This may be out of date.",
    partial: "Some of this could not be loaded.",
    degraded: "Working with reduced capability.",
  },
};

/** Português, copiado do `ptBR` do `@aurea-uds/react` — não retraduzido. */
export const ptBR: AureaStrings = {
  loading: "Carregando",
  dataError: "Não foi possível carregar.",
  dataCrashed: "Algo deu errado aqui.",
  dataRetry: "Tentar de novo",
  dataEmpty: "Ainda não há nada aqui",
  bottomNavLabel: "Principal",
  tabsLabel: "Abas",
  stepperLabel: "Etapas",
  datePlaceholder: "Escolher data",
  timePlaceholder: "Escolher horário",
  cameraDenied: "O acesso à câmera está desligado. Ligue nas configurações para anexar uma foto.",
  openSettings: "Abrir configurações",
  photoRemove: "Remover foto",
  photo: "Foto",
  positionOf: "de",
  photoOpen: "Abre a foto",
  photoAdd: "Adicionar foto",
  passwordShow: "Mostrar senha",
  passwordHide: "Ocultar senha",
  close: "Fechar",
  confirmCancel: "Cancelar",
  confirmProceed: "Continuar",
  dismissNotification: "Dispensar notificação",
  linkCopied: "Link copiado",
  holdToConfirm: "Pressione e segure para confirmar.",
  linkCopyFailed: "Não deu para copiar. Copie o link abaixo.",
  tableLabel: "Tabela",
  chartLabel: "Gráfico",
  increment: "Aumentar",
  decrement: "Diminuir",
  comboboxEmpty: "Nenhum resultado",
  comboboxClear: "Limpar seleção",
  themeToDark: "Mudar para o tema escuro",
  themeToLight: "Mudar para o tema claro",
  themeChoice: "Tema",
  themeLight: "Claro",
  themeDark: "Escuro",
  themeSystem: "Sistema",
  comboboxLoading: "Carregando…",
  comboboxSearch: "Buscar",
  comboboxOpen: "Abrir lista",
  searchClear: "Limpar busca",
  galleryLabel: "Galeria",
  fileChoose: "Escolher arquivo",
  fileRemove: "Remover",
  fileTooLarge: "Arquivo maior que o limite",
  fileWrongType: "Tipo de arquivo não aceito",
  headerNavLabel: "Principal",
  headerMenuLabel: "Menu",
  headerTabsLabel: "Seções",
  dateRangePlaceholder: "Escolher período",
  fileAdded: "Arquivo adicionado",
  fileRemoved: "Arquivo removido",
  fileConflict: "Já existe um arquivo com este nome na fila",
  fileReplace: "Substituir",
  fileKeepBoth: "Manter os dois",
  fileSkip: "Pular",
  uploadSending: "Enviando",
  uploadPause: "Pausar envio",
  uploadResume: "Retomar envio",
  uploadCancel: "Cancelar envio",
  uploadRetry: "Tentar envio novamente",
  uploadPaused: "Pausado",
  uploadComplete: "Envio concluído",
  uploadCanceled: "Envio cancelado",
  uploadError: "Falha no envio",
  uploadReceipt: "Recibo",
  uploadReceiptCopy: "Copiar recibo",
  uploadReceiptShare: "Compartilhar recibo",
  copied: "Copiado",
  colorChannel: {hue: "Matiz", saturation: "Saturação", brightness: "Brilho", lightness: "Luminosidade", red: "Vermelho", green: "Verde", blue: "Azul", alpha: "Alfa"},
  colorHue: {red: "vermelho", orange: "laranja", yellow: "amarelo", green: "verde", cyan: "ciano", blue: "azul", purple: "roxo", magenta: "magenta", pink: "rosa", brown: "marrom", gray: "cinza", white: "branco", black: "preto"},
  colorTone: {veryDark: "muito escuro", dark: "escuro", light: "claro", veryLight: "muito claro", vivid: "vivo", pale: "pálido", grayish: "acinzentado"},
  colorNameFormat: "{hue} {chroma} {lightness}",
  universalState: {
    waiting_user: "Esperando alguém agir.",
    waiting_approval: "Esperando aprovação.",
    waiting_dependency: "Esperando outra coisa terminar.",
    offline: "Sem conexão. Isto foi carregado antes.",
    stale: "Isto pode estar desatualizado.",
    partial: "Parte disto não pôde ser carregada.",
    degraded: "Funcionando com capacidade reduzida.",
  },
};
