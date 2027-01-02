// Aurea nativo — o `FileInput`: escolher um arquivo do aparelho. R-21, 02/10/2026.
//
// Pedido do app: mandar um documento (PDF) ao servidor dele. A trava de importação do app proíbe
// o `expo-document-picker` nas telas, então a peça tem de ser da Aurea, no molde do `PhotoInput`.
// Proposta aprovada pelo Victor em 02/10/2026 (*"3 sim"*).
//
// ── AS REFERÊNCIAS ───────────────────────────────────────────────────────────────────────────
//   uma      não tem: nem o pacote do nativo dela, nem o da web — medido nos pacotes.
//   outra    tem: tipos aceitos, tamanho máximo, número máximo de arquivos, vários de uma vez e
//            o aviso de mudança. Daqui vêm `accept` e `maxSize`, que são também os nomes
//            do `FileInput` da web. O limite é `max`, e não o nome que ela usa: é o nome do `PhotoInput`,
//            o irmão que mora ao lado.
//   web      o `FileInput` do `@aurea-uds/react`: as frases (`fileTooLarge`, `fileWrongType`,
//            `fileRemove`) e a conta do tamanho (`formatSize`) são as de lá.
//
// ── A DEPENDÊNCIA ────────────────────────────────────────────────────────────────────────────
//   expo-document-picker   MIT · ~57.0.1 fixado pelo Expo SDK 57 · peer OPCIONAL, `>=12`
// O formato de `getDocumentAsync` que este arquivo usa (`canceled`, `assets`, `multiple`, `type`
// como texto ou lista) é o mesmo da 12.0.1 à 57.0.3 — medido nos `types.d.ts` das duas.
//
// ── ⚠ UM CAMINHO SÓ DELE: `@aurea-uds/native/system/file` ─────────────────────────────────────
// Não no `/system` junto do `DatePicker` e do `PhotoInput`, e é a mesma razão da ADR-0038: o
// Metro resolve todo `import` do arquivo que o app importa. Se o `FileInput` morasse no
// `sistema.tsx`, **todo app que usa o `DatePicker` teria de instalar o `expo-document-picker`**,
// ou a montagem falharia — o README do pacote já descreve esse defeito. Caminho próprio, e só
// quem escolhe arquivo instala.
//
// ── O QUE A PEÇA NÃO FAZ ─────────────────────────────────────────────────────────────────────
// Não lê o arquivo: devolve o endereço local (`uri`), o nome, o tamanho e o tipo. Quem confere o
// conteúdo é o servidor do app. Também não envia sozinha: o envio é a função `upload` que o app
// passa — a peça só mostra o andamento e cuida de pausar, cancelar e repetir.
//
// ── A FILA DE ENVIO (leva 9, 01/01/2027) — o que a web tem, no celular ─────────────────────────
// `upload`, `initialQueue`, `onQueueChange`, `multiple` e `preview` ligam a FILA: a peça passa a
// guardar os arquivos quando o app não manda `value`, como na web. Sem nenhum deles, nada muda.
// O `checksum` ficou fora: o aparelho não tem o `crypto.subtle`, e somar pediria uma dependência.
// O envio só começa quando o arquivo está NA LISTA: com `value`, o app que recusa não envia nada,
// e o que responde atrasado envia quando responder (a web envia na hora e aborta se o app demora).
import * as React from "react";
import {AccessibilityInfo, Image, Platform, Pressable, Share, View, type StyleProp, type ViewStyle} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import {Button, IconButton} from "./actions.js";
import {Progress} from "./feedback.js";
import {juntarAvisos, canto, criarFolha, estadoAcessivel, preenchimento, dentroDaBorda, contornoDeErro} from "./estilos.js";
import {Icon, type AureaIcon} from "./icon.js";
import {Label, alturaDoTamanho, respiroDoTamanho, recuoDoBotaoNaPonta, useAvisoDeMudanca, useCampo} from "./inputs.js";
import {Text} from "./text.js";
import {useAureaStrings, useAureaTokens} from "./theme.js";
import {useAlturaQueAbre, useCaixaQueFecha} from "./vida.js";
import {useReduceMotion, anunciarNoIPhone, useAnuncioNoIPhone} from "./movimento.js";
import type {AureaTokens} from "./tokens.js";

const folha = criarFolha((t: AureaTokens) => ({
  pilha: {gap: t.size.space2},
  // O gatilho e a linha do arquivo têm a pele do campo: mesma borda, mesmo fundo, cápsula.
  caixa: {
    flexDirection: "row", alignItems: "center", gap: t.size.space2,
    width: "100%", minWidth: 0, borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusControl), backgroundColor: preenchimento(t, 2),
  },
  invalido: contornoDeErro(t),
  desabilitado: {opacity: t.size.opacityDisabled},
  nomeETamanho: {flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: t.size.space2},
  nome: {flexShrink: 1},
  // na fila, o tamanho e a situação não quebram em duas linhas: quem encolhe é o nome
  inteiro: {flexShrink: 0},
  // A fila (leva 9). As medidas são as da web (`.file-thumb`, `.file-progress`, `.file-percent`,
  // `.file-queue-actions`, `.file-conflict`, `.file-receipt`).
  miniatura: {width: t.size.space5, height: t.size.space5, ...canto(t.size.radiusSm)},
  // No telefone os botões têm o toque de 44, e a linha da web não cabe inteira: subindo, o nome guarda 80 e a barra cede
  // (na web a barra não encolhe; aqui o nome virava uma letra numa tela estreita).
  nomeSubindo: {minWidth: t.size.space20},
  barra: {width: t.size.space20, flexShrink: 1, minWidth: t.size.space8},
  porcento: {minWidth: t.size.space8, textAlign: "right"},
  acoes: {flexDirection: "row", justifyContent: "flex-end"},
  conflito: {
    flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: t.size.space2,
    padding: t.size.space3, ...canto(t.size.radiusCard), backgroundColor: preenchimento(t, 2),
  },
  recibo: {padding: t.size.space3, gap: t.size.space1, ...canto(t.size.radiusCard), backgroundColor: t.color.card},
  cabecaDoRecibo: {flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: t.size.space2},
  itemDoRecibo: {flexDirection: "row", gap: t.size.space2, paddingLeft: t.size.space2},
  textoDoRecibo: {flex: 1, minWidth: 0},
  // Só o leitor de tela: a região que o Android fala (no iPhone, o `useAnuncioNoIPhone`).
  // ⚠ Sem `opacity: 0`: no Android, o que tem opacidade zero não está à vista, e o TalkBack não o anuncia. A letra é que é
  // transparente.
  soLeitor: {position: "absolute", width: 1, height: 1, overflow: "hidden"},
  anuncio: {color: "transparent"},
}));

/** O arquivo escolhido: o que o `expo-document-picker` devolve, sem o conteúdo. */
export type AureaFile = {
  /** O endereço local do arquivo — é ele que o app envia. */
  uri: string;
  name: string;
  /** Em bytes. Pode faltar: nem todo provedor de arquivos do Android informa. */
  size?: number;
  mimeType?: string;
};

/** O que o `upload` recebe junto do arquivo, como na web. */
export interface UploadContext {
  signal: AbortSignal;
  /** Quanto já subiu, de 0 a 1. */
  onProgress: (fraction: number) => void;
  /** A fração que já tinha subido quando o envio foi pausado. Transporte que não retoma ignora. */
  resumeFrom: number;
}

/** O envio, que é do app. Os nomes são os da web; a soma que o servidor devolve não se compara no aparelho. */
export type UploadFn = (file: AureaFile, ctx: UploadContext) => Promise<void | {checksum?: string}>;

type Estado = "pending" | "uploading" | "paused" | "done" | "error" | "canceled";

/** Um item da fila, só dados — o que o app guarda e devolve em `initialQueue`. O mesmo formato da web. */
export interface FileQueueItem {
  id: string; name: string; bytes: number; status: Estado; progress: number;
  restored?: boolean; checksum?: string; finishedAt?: string;
}

type Entrada = Omit<FileQueueItem, "bytes"> & {
  bytes?: number;
  file?: AureaFile;
  /** Escolhido pela pessoa nesta tela: só estes a peça envia. */
  daPessoa?: boolean;
};

// Restaurado não tem o arquivo: o que estava em andamento volta como cancelado (AUD-0006, o mesmo da web).
const EM_ANDAMENTO: ReadonlySet<Estado> = new Set(["pending", "uploading", "paused"]);
const restaurar = (q: FileQueueItem): Entrada => ({...q, restored: true, status: EM_ANDAMENTO.has(q.status) ? "canceled" : q.status});
const paraFila = (l: Entrada[]): FileQueueItem[] => l.map(({id, name, bytes, status, progress, restored, checksum, finishedAt}) => ({
  id, name, bytes: bytes ?? 0, status, progress,
  ...(checksum ? {checksum} : null), ...(finishedAt ? {finishedAt} : null), ...(restored ? {restored: true} : null),
}));
const agora = () => new Date().toISOString();

export interface FileInputProps {
  value?: AureaFile[];
  /** Chamado com os arquivos da lista. O mesmo nome das outras escolhas, e o da web. */
  onValueChange?: (arquivos: AureaFile[]) => void;
  /** @deprecated Use `onValueChange`. Continua valendo; com os dois, rodam os dois. */
  onChange?: (arquivos: AureaFile[]) => void;
  /**
   * Os tipos aceitos, em MIME: `"application/pdf"`, `["image/*", "application/pdf"]`. É o filtro
   * do seletor do sistema, e a peça confere de novo na volta. Padrão: qualquer arquivo.
   */
  accept?: string | string[];
  /** Quantos arquivos cabem. Padrão: 1 (sem limite com `multiple`). Com o limite atingido, o gatilho some. */
  max?: number;
  /**
   * Vários arquivos, que se somam, como na web. Um nome que já está na lista pergunta antes: substituir,
   * manter os dois ou pular. Sem `value`, a peça guarda a lista.
   */
  multiple?: boolean;
  /** Envia cada arquivo escolhido, com a barra de andamento, pausar, cancelar e tentar de novo. */
  upload?: UploadFn;
  /** O nome do campo, em cima. Dentro de um `Field`, o dele já serve. */
  label?: React.ReactNode;
  /** O que se aceita, em palavras, embaixo do gatilho. */
  hint?: React.ReactNode;
  /** Uma fila que o app guardou. É inicial: o arquivo não volta, só a ficha (sem repetir o envio). */
  initialQueue?: FileQueueItem[];
  /** A cada mudança da fila, em dados prontos para guardar. */
  onQueueChange?: (queue: FileQueueItem[]) => void;
  /** Miniatura das imagens no lugar do ícone. */
  preview?: boolean;
  /** O tamanho máximo, em bytes. O arquivo maior é recusado, com aviso embaixo do campo. */
  maxSize?: number;
  disabled?: boolean;
  /** O glifo do gatilho. Padrão `paperclip`; `false` tira. */
  addIcon?: AureaIcon | false;
  /** O glifo de cada arquivo escolhido. Padrão `file-text`, o mesmo da web; `false` tira. */
  fileIcon?: AureaIcon | false;
  removeIcon?: AureaIcon;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** O tamanho para ler: a mesma conta do `formatSize` da web (`file-input.tsx`). */
export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const unidades = ["KB", "MB", "GB"];
  let n = bytes / 1024, i = 0;
  while (n >= 1024 && i < unidades.length - 1) { n /= 1024; i++; }
  return `${n < 10 ? n.toFixed(1) : Math.round(n)} ${unidades[i]}`;
}

/** @deprecated Nome antigo do `formatSize` (item 82, 30/12/2026). Continua valendo. */
export const formatarTamanho = formatSize;

/** O arquivo bate com o `accept`? Sem `accept`, ou sem tipo informado, a resposta é sim. */
export function matchesAccept(mimeType: string | undefined, accept: string | string[] | undefined): boolean {
  if (accept == null || !mimeType) return true;
  const tipo = mimeType.toLowerCase();
  return (Array.isArray(accept) ? accept : [accept]).some((padrao) => {
    const p = padrao.trim().toLowerCase();
    if (p === "*/*" || p === tipo) return true;
    return p.endsWith("/*") && tipo.startsWith(p.slice(0, -1));
  });
}

/** @deprecated Nome antigo do `matchesAccept` (item 82, 30/12/2026). Continua valendo. */
export const aceitaTipo = matchesAccept;

type Recusado = {nome: string; motivo: "tamanho" | "tipo"};

/**
 * Escolher arquivo do aparelho.
 *
 * | a pergunta | o que ficou |
 * |---|---|
 * | a pessoa **cancelou** o seletor? | nada muda: nem a lista, nem o aviso |
 * | o arquivo passa do **`maxSize`**? | é recusado, e o aviso aparece embaixo, em vermelho |
 * | o tipo não bate com o **`accept`**? | idem — o seletor do sistema filtra, a peça confere |
 * | o tamanho **não veio**? | aceito: não há o que medir, e o servidor confere |
 * | **quantos** cabem? | `max`, padrão 1; no limite o gatilho some, como no `PhotoInput` |
 * | **nome comprido**? | corta no MEIO (`relat…2026.pdf`), para a extensão continuar à vista |
 *
 * Para o leitor de tela: o gatilho é um botão com o nome do `Field` e o texto dele; cada
 * arquivo lê *"nome, tamanho"*; o X lê *"Remover nome"*; o aviso de recusa é anunciado.
 */
/**
 * A LINHA QUE ABRE (o lote 139, o 1.0-G — o mesmo da web): o arquivo escolhido DEPOIS da primeira montagem abre a altura
 * com a mola suave, descendo e aparecendo; o que já estava na tela não se move. Com menos movimento, aparece de uma vez.
 */
function LinhaQueAbre({nova, children}: {nova: boolean; children: (sair: (aoFim: () => void) => void) => React.ReactNode}) {
  const t = useAureaTokens();
  const [aberta, setAberta] = React.useState(!nova);
  // Abre só depois que a resposta do "menos movimento" chega (ela vem um instante depois de a linha nascer): com "sim",
  // a linha aparece inteira; com "não", abre a altura.
  const reduzir = useReduceMotion();
  React.useEffect(() => { if (nova && reduzir !== null) setAberta(true); }, [reduzir]);
  const a = useAlturaQueAbre(aberta);
  // O lote 147: a linha TIRADA fecha a altura (e a transparência) com a mola firme e só então sai — o vão da pilha embaixo
  // dela fecha junto, para a de baixo não pular no fim. Com menos movimento, sai na hora. Parada, a caixa não tem estilo.
  const f = useCaixaQueFecha();
  const fecha = f.fracao != null ? {marginBottom: -t.size.space2 * (1 - f.fracao)} : null;
  const corpo = children(f.fechar);
  if (!nova) return <View onLayout={f.aoMedir} style={[f.estilo, fecha]}>{corpo}</View>;
  if (!a.montado) return null;
  return <View onLayout={f.aoMedir} style={[f.estilo, fecha]}><View style={a.caixa}><View onLayout={a.aoMedir} style={a.conteudo}>{corpo}</View></View></View>;
}

export function FileInput({
  value: doApp, onValueChange, onChange: onChangeAntigo, accept, max: maxPedido, maxSize, disabled,
  multiple, upload, label, hint, initialQueue, onQueueChange, preview,
  addIcon = "paperclip", fileIcon = "file-text", removeIcon = "x", style, testID,
}: FileInputProps) {
  const avisarOApp = juntarAvisos(onValueChange, onChangeAntigo);
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  const campo = useCampo();
  const tam = campo?.size ?? "md";
  const inativo = disabled ?? campo?.disabled;
  const [recusados, setRecusados] = React.useState<Recusado[]>([]);
  // ── A fila (leva 9). Sem nenhuma das opções dela, `interno` fica vazio e a peça é a de antes. ──
  const [interno, setInterno] = React.useState<Entrada[]>(() => (initialQueue ?? []).map(restaurar));
  const comFila = !!(upload || initialQueue || onQueueChange || multiple || preview);
  const solto = doApp === undefined && (comFila || interno.length > 0);
  const value = doApp ?? (solto ? interno.flatMap((e) => (e.file ? [e.file] : [])) : []);
  const mexeu = useAvisoDeMudanca(doApp);
  const onChange = (arquivos: AureaFile[]) => { mexeu(); avisarOApp?.(arquivos); };
  const max = maxPedido ?? (multiple ? Infinity : 1);
  // A lista na tela: com `value`, o que o app tem (com o andamento de cada um, quando a peça sabe);
  // sem ele, a da peça.
  const lista: Entrada[] = React.useMemo(() => {
    if (!comFila && interno.length === 0) return [];
    if (solto) return interno;
    const usadas = new Set<Entrada>();
    const vez = new Map<string, number>();
    return value.map((file) => {
      const n = vez.get(file.uri) ?? 0; vez.set(file.uri, n + 1);
      const achada = interno.find((e) => !usadas.has(e) && e.file?.uri === file.uri);
      if (achada) { usadas.add(achada); return achada; }
      return {id: `v:${file.uri}:${n}`, file, name: file.name, bytes: file.size, status: "pending" as const, progress: 0};
    });
  }, [comFila, solto, interno, value]);
  const emFila = comFila || interno.length > 0;
  const cheio = (emFila ? lista.length : value.length) >= max;
  const [conflitos, setConflitos] = React.useState<{file: AureaFile; existente: string}[]>([]);
  const [anuncio, setAnuncio] = React.useState("");
  useAnuncioNoIPhone(emFila ? anuncio : "");
  // Os envios em andamento, e o último desenho para quem responde depois (seletor, envio).
  const envios = React.useRef(new Map<string, AbortController>());
  const ultimo = React.useRef({lista, value, upload});
  React.useLayoutEffect(() => { ultimo.current = {lista, value, upload}; });
  const numero = React.useRef(0);
  const novoId = () => {
    const usados = new Set([...interno.map((e) => e.id), ...ultimo.current.lista.map((e) => e.id)]);
    let id: string;
    do { id = `f${numero.current++}`; } while (usados.has(id));
    return id;
  };
  const mudar = (id: string, parte: Partial<Entrada>) =>
    setInterno((antes) => antes.map((e) => (e.id === id ? {...e, ...parte} : e)));
  const enviar = (e: Entrada, resumeFrom = 0) => {
    const fn = ultimo.current.upload;
    if (!fn || !e.file) return;
    const c = new AbortController();
    envios.current.set(e.id, c);
    mudar(e.id, {status: "uploading", progress: resumeFrom, finishedAt: undefined});
    const vale = () => envios.current.get(e.id) === c;
    const fim = (status: "done" | "error" | "canceled") => {
      if (!vale()) return;
      envios.current.delete(e.id);
      mudar(e.id, {status, finishedAt: agora(), ...(status === "done" ? {progress: 1} : null)});
      setAnuncio(`${status === "done" ? strings.uploadComplete : status === "error" ? strings.uploadError : strings.uploadCanceled}: ${e.name}`);
    };
    Promise.resolve()
      .then(() => fn(e.file!, {signal: c.signal, resumeFrom, onProgress: (f) => {
        if (vale() && !c.signal.aborted) mudar(e.id, {progress: Math.max(0, Math.min(1, f))});
      }}))
      // Pausar e cancelar já marcaram o estado no toque; um aborto que sobra (a peça saiu) é cancelado.
      .then(() => fim(c.signal.aborted ? "canceled" : "done"), () => fim(c.signal.aborted ? "canceled" : "error"));
  };
  const parar = (e: Entrada, status: "paused" | "canceled") => {
    const c = envios.current.get(e.id);
    envios.current.delete(e.id);
    c?.abort();
    mudar(e.id, {status, ...(status === "canceled" ? {finishedAt: agora()} : null)});
    setAnuncio(`${status === "paused" ? strings.uploadPaused : strings.uploadCanceled}: ${e.name}`);
  };
  React.useEffect(() => () => { envios.current.forEach((c) => c.abort()); }, []);
  // O envio começa quando o arquivo escolhido está na lista; o que sai da lista para de subir e some.
  const naTela = React.useRef(new Set<string>());
  React.useEffect(() => {
    if (!emFila) return;
    const agoraNaTela = new Set(lista.map((e) => e.id));
    const sairam = [...naTela.current].filter((id) => !agoraNaTela.has(id));
    naTela.current = agoraNaTela;
    if (sairam.length) {
      for (const id of sairam) { envios.current.get(id)?.abort(); envios.current.delete(id); }
      setInterno((antes) => antes.filter((e) => !sairam.includes(e.id)));
    }
    for (const e of lista) {
      if (e.daPessoa && e.status === "pending" && upload && !envios.current.has(e.id)) enviar(e);
    }
  });
  // O aviso da fila sai quando os DADOS mudam; na primeira vez, nada (como na web).
  const avisoDaFila = JSON.stringify(emFila ? paraFila(lista) : []);
  const jaAvisado = React.useRef(avisoDaFila);
  React.useEffect(() => {
    if (jaAvisado.current === avisoDaFila) return;
    jaAvisado.current = avisoDaFila;
    onQueueChange?.(paraFila(ultimo.current.lista));
  }, [avisoDaFila]);
  const medida = {height: alturaDoTamanho(t, tam), paddingHorizontal: dentroDaBorda(t, respiroDoTamanho(t, tam))};
  // O lote 139: o que estava na primeira montagem não abre; o que chega depois, sim. A chave da linha é o endereço (e a
  // vez dele, se o mesmo arquivo vier duas vezes) — com a POSIÇÃO na chave, tirar o primeiro remontaria os outros, e eles
  // "abririam" de novo.
  const montado = React.useRef(false);
  React.useEffect(() => { montado.current = true; }, []);
  const vezes = new Map<string, number>();

  // Na fila: guarda os escolhidos e avisa o app. `fora` são os que saem no mesmo passo (substituir).
  const juntar = (arquivos: AureaFile[], fora: string[] = []) => {
    const novos: Entrada[] = arquivos.map((file) => ({
      id: novoId(), file, name: file.name, bytes: file.size, status: "pending", progress: 0, daPessoa: true,
    }));
    const ficam = ultimo.current.lista.filter((e) => !fora.includes(e.id));
    for (const id of fora) { envios.current.get(id)?.abort(); envios.current.delete(id); }
    setInterno((antes) => [...antes.filter((e) => !fora.includes(e.id)), ...novos]);
    onChange([...ficam.flatMap((e) => (e.file ? [e.file] : [])), ...arquivos]);
    setAnuncio(`${strings.fileAdded}: ${arquivos.map((a) => a.name).join(", ")}`);
  };

  const escolher = React.useCallback(async () => {
    const r = await DocumentPicker.getDocumentAsync({
      ...(accept != null ? {type: accept} : {}),
      multiple: multiple || max - value.length > 1,
    });
    // Cancelar não muda nada — nem apaga o aviso de uma recusa anterior.
    if (r.canceled || !r.assets?.length) return;
    const aceitos: AureaFile[] = [];
    const fora: Recusado[] = [];
    for (const a of r.assets) {
      if (!aceitaTipo(a.mimeType, accept)) { fora.push({nome: a.name, motivo: "tipo"}); continue; }
      if (maxSize != null && a.size != null && a.size > maxSize) {
        fora.push({nome: a.name, motivo: "tamanho"});
        continue;
      }
      aceitos.push({uri: a.uri, name: a.name, size: a.size, mimeType: a.mimeType});
    }
    setRecusados(fora);
    // No iPhone a região viva não fala (item 65): o arquivo recusado é dito ao VoiceOver.
    anunciarNoIPhone(fora.map((r) => `${r.motivo === "tamanho" ? strings.fileTooLarge : strings.fileWrongType}: ${r.nome}`).join(". "));
    if (!emFila) {
      const cabem = aceitos.slice(0, max - value.length);
      if (cabem.length) onChange([...value, ...cabem]);
      return;
    }
    // O nome que já está na lista espera a resposta da pessoa (só com `multiple`, como na web).
    const atuais = ultimo.current.lista;
    const livres: AureaFile[] = [];
    const repetidos: {file: AureaFile; existente: string}[] = [];
    for (const a of aceitos) {
      const ja = multiple ? atuais.find((e) => e.name === a.name) : undefined;
      if (ja) repetidos.push({file: a, existente: ja.id}); else livres.push(a);
    }
    if (repetidos.length) {
      setConflitos((c) => [...c, ...repetidos]);
      anunciarNoIPhone(repetidos.map((c) => `${strings.fileConflict}: ${c.file.name}`).join(". "));
    }
    const cabem = livres.slice(0, Math.max(0, max - atuais.length));
    if (cabem.length) juntar(cabem);
  }, [accept, max, maxSize, value, onChange, strings, multiple, emFila]);

  const resolver = (n: number, escolha: "replace" | "both") => {
    const c = conflitos[n];
    setConflitos((l) => l.filter((_, i) => i !== n));
    const fora = escolha === "replace" ? [c.existente] : [];
    // o arquivo a substituir pode já ter saído: com a lista cheia, nada passa do `max`
    if (ultimo.current.lista.filter((e) => !fora.includes(e.id)).length >= max) return;
    juntar([c.file], fora);
  };
  const tirar = (e: Entrada) => {
    envios.current.get(e.id)?.abort();
    envios.current.delete(e.id);
    const ficam = ultimo.current.lista.filter((x) => x.id !== e.id);
    setInterno((antes) => antes.filter((x) => x.id !== e.id));
    onChange(ficam.flatMap((x) => (x.file ? [x.file] : [])));
    setAnuncio(`${strings.fileRemoved}: ${e.name}`);
  };

  const enviando = lista.some((e) => e.status === "uploading");
  const pausados = lista.some((e) => e.status === "paused");
  const emVoo = enviando || pausados || lista.some((e) => e.status === "pending");
  const recibo = lista.filter((e) => e.status === "done" || e.status === "error" || e.status === "canceled");
  const situacao = (e: Entrada) =>
    e.status === "done" ? strings.uploadComplete : e.status === "canceled" ? strings.uploadCanceled : strings.uploadError;
  // Texto puro, separado por tabulação, como o da web: o destino é um chamado ou um bloco de notas.
  const textoDoRecibo = recibo.map((e) => [e.name, e.status, e.finishedAt ?? ""].join("\t")).join("\n");
  // No aparelho não há área de transferência sem dependência: a folha de compartilhar tem o "Copiar".
  const levarRecibo = async () => {
    if (Platform.OS !== "web") {
      try { await Share.share({message: textoDoRecibo}); } catch { /* a pessoa fechou */ }
      return;
    }
    const nav = (globalThis as unknown as {navigator?: {clipboard?: {writeText?: (x: string) => Promise<void>}}}).navigator;
    try {
      if (typeof nav?.clipboard?.writeText !== "function") return;
      await nav.clipboard.writeText(textoDoRecibo);
      setAnuncio(strings.copied);
      AccessibilityInfo.announceForAccessibility(strings.copied);
    } catch { /* o navegador recusou */ }
  };

  const linhaDaFila = (e: Entrada) => {
    const tamanho = e.bytes != null ? formatSize(e.bytes) : null;
    const pct = Math.round(e.progress * 100);
    const subindo = e.status === "uploading";
    const parado = e.status === "paused";
    const falhou = e.status === "error" || e.status === "canceled";
    const imagem = preview && e.file?.mimeType?.toLowerCase().startsWith("image/");
    const situacaoNaLinha = parado ? `${strings.uploadPaused} · ${pct}%` : falhou ? situacao(e) : null;
    const leitura = [e.name, !subindo && !parado && !falhou ? tamanho : null,
      e.status === "done" ? strings.uploadComplete : situacaoNaLinha].filter(Boolean).join(", ");
    const botao = (nome: AureaIcon, frase: string, aoTocar: () => void) => (
      <IconButton appearance="ghost" size="sm" name={nome} label={`${frase} ${e.name}`} disabled={inativo} onPress={aoTocar} />
    );
    return (
      <LinhaQueAbre key={e.id} nova={montado.current}>{(sair) => (
        <View style={[s.caixa, medida, {paddingRight: recuoDoBotaoNaPonta(t, t.size.borderWidth)}]}>
          <View style={[s.nomeETamanho, subindo && s.nomeSubindo]} accessible accessibilityLabel={leitura}>
            {imagem
              ? <Image source={{uri: e.file!.uri}} style={s.miniatura} />
              : fileIcon && <Icon name={fileIcon} size="sm" color={t.color.subtleForeground} />}
            <Text size="sm" numberOfLines={1} ellipsizeMode="middle" style={s.nome}>{e.name}</Text>
            {e.status === "done" && <Icon name="check-circle" weight="fill" size="sm" color={t.color.foreground} />}
            {!subindo && !parado && !falhou && tamanho && <Text size="xs" tone="muted" style={s.inteiro}>{tamanho}</Text>}
            {e.checksum && !subindo && !parado && !falhou && <Text size="xs" tone="muted" font="code" style={s.inteiro}>{e.checksum.slice(0, 8)}</Text>}
            {situacaoNaLinha && <Text size="xs" tone={falhou ? "danger" : "muted"} style={s.inteiro}>{situacaoNaLinha}</Text>}
          </View>
          {subindo && (
            <>
              <Progress value={pct} label={`${strings.uploadSending} ${e.name}`} style={s.barra} />
              <Text size="xs" tone="muted" numeric font="ui" style={s.porcento}
                    accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{`${pct}%`}</Text>
              {botao("pause", strings.uploadPause, () => parar(e, "paused"))}
              {botao(removeIcon, strings.uploadCancel, () => parar(e, "canceled"))}
            </>
          )}
          {parado && botao("play", strings.uploadResume, () => enviar(e, e.progress))}
          {/* Restaurado não tem o arquivo: "tentar de novo" seria um botão que falha. */}
          {falhou && e.file && !e.restored && upload && botao("arrow-counter-clockwise", strings.uploadRetry, () => enviar({...e, daPessoa: true}))}
          {!subindo && botao(removeIcon, strings.fileRemove, () => sair(() => tirar(e)))}
        </View>
      )}</LinhaQueAbre>
    );
  };

  const rotulo = typeof label === "string" ? label : campo?.label;
  const dica = [campo?.hint, typeof hint === "string" ? hint : undefined].filter(Boolean).join(". ") || undefined;

  return (
    <View testID={testID} style={[s.pilha, style]}>
      {label != null && (typeof label === "string" ? <Label>{label}</Label> : label)}
      {upload && (enviando || pausados) && (
        <View style={s.acoes}>
          <Button appearance="solid" tone="neutral" size="sm" disabled={inativo} leadingIcon={enviando ? "pause" : "play"}
            onPress={() => (enviando
              ? lista.filter((e) => e.status === "uploading").forEach((e) => parar(e, "paused"))
              : lista.filter((e) => e.status === "paused").forEach((e) => enviar(e, e.progress)))}>
            {enviando ? strings.uploadPause : strings.uploadResume}
          </Button>
        </View>
      )}
      {emFila ? lista.map(linhaDaFila) : value.map((arquivo, n) => {
        const tamanho = arquivo.size != null ? formatarTamanho(arquivo.size) : null;
        const vez = vezes.get(arquivo.uri) ?? 0; vezes.set(arquivo.uri, vez + 1);
        return (
          <LinhaQueAbre key={`${arquivo.uri}-${vez}`} nova={montado.current}>{(sair) => (
          <View style={[s.caixa, medida, {paddingRight: recuoDoBotaoNaPonta(t, t.size.borderWidth)}]}>
            {/* O nome e o tamanho são UM elemento para o leitor; o X fica fora dele, porque
                elemento acessível com coisa tocável dentro some no VoiceOver (check 43). */}
            <View style={s.nomeETamanho} accessible
                  accessibilityLabel={tamanho ? `${arquivo.name}, ${tamanho}` : arquivo.name}>
              {fileIcon && <Icon name={fileIcon} size="sm" color={t.color.subtleForeground} />}
              <Text size="sm" numberOfLines={1} ellipsizeMode="middle" style={s.nome}>
                {arquivo.name}
              </Text>
              {tamanho && <Text size="xs" tone="muted">{tamanho}</Text>}
            </View>
            <IconButton
              appearance="ghost" size="sm" name={removeIcon}
              label={`${strings.fileRemove} ${arquivo.name}`}
              disabled={inativo}
              onPress={() => sair(() => onChange?.(value.filter((_, i) => i !== n)))} />
          </View>
          )}</LinhaQueAbre>
        );
      })}

      {!cheio && (
        <Pressable
          onPress={inativo ? undefined : escolher}
          disabled={inativo}
          accessibilityRole="button"
          accessibilityLabel={rotulo ? `${rotulo}, ${strings.fileChoose}` : strings.fileChoose}
          accessibilityHint={dica}
          {...estadoAcessivel({disabled: !!inativo})}
          style={[s.caixa, medida, (campo?.invalido || recusados.length > 0) && s.invalido,
                  inativo && s.desabilitado]}>
          {addIcon && <Icon name={addIcon} size="sm" color={t.color.mutedForeground} />}
          <Text size={tam === "sm" ? "xs" : tam === "lg" ? "lg" : "md"} tone="muted" numberOfLines={1}>
            {strings.fileChoose}
          </Text>
        </Pressable>
      )}
      {!cheio && hint != null && hint !== false && (typeof hint === "string"
        ? <Text size="xs" tone="muted">{hint}</Text> : hint)}

      {conflitos.map((c, n) => (
        <View key={`${c.file.uri}-${n}`} style={s.conflito} accessibilityLiveRegion="polite">
          <Text size="sm">{`${strings.fileConflict}: ${c.file.name}`}</Text>
          <Button appearance="solid" tone="neutral" size="sm" disabled={inativo} onPress={() => resolver(n, "replace")}>
            {strings.fileReplace}
          </Button>
          {/* Com a lista cheia não cabem os dois. */}
          {!cheio && (
            <Button appearance="solid" tone="neutral" size="sm" disabled={inativo} onPress={() => resolver(n, "both")}>
              {strings.fileKeepBoth}
            </Button>
          )}
          <Button appearance="ghost" size="sm" disabled={inativo} onPress={() => setConflitos((l) => l.filter((_, i) => i !== n))}>
            {strings.fileSkip}
          </Button>
        </View>
      ))}

      {recibo.length > 0 && !emVoo && (
        <View style={s.recibo}>
          <View style={s.cabecaDoRecibo}>
            <Text size="sm" weight={600}>{strings.uploadReceipt}</Text>
            <Button appearance="ghost" size="sm" leadingIcon="copy" onPress={levarRecibo}>
              {Platform.OS === "web" ? strings.uploadReceiptCopy : strings.uploadReceiptShare}
            </Button>
          </View>
          {recibo.map((e) => (
            <View key={e.id} style={s.itemDoRecibo}>
              <Text size="sm" tone="muted" accessibilityElementsHidden importantForAccessibility="no">•</Text>
              <Text size="sm" tone="muted" style={s.textoDoRecibo}>
                {`${e.name} · ${situacao(e)}${e.finishedAt ? ` · ${e.finishedAt}` : ""}`}
              </Text>
            </View>
          ))}
        </View>
      )}

      {recusados.length > 0 && (
        <View accessibilityLiveRegion="polite">
          {recusados.map((r, n) => (
            <Text key={n} size="xs" tone="danger">
              {`${r.motivo === "tamanho" ? strings.fileTooLarge : strings.fileWrongType}: ${r.nome}`}
            </Text>
          ))}
        </View>
      )}
      {emFila && <View style={s.soLeitor} accessibilityLiveRegion="polite"><Text size="xs" style={s.anuncio}>{anuncio}</Text></View>}
    </View>
  );
}
