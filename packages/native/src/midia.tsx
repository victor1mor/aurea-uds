// Aurea nativo — a MÍDIA: `Image` e `Gallery`.
//
// Lote 7 do `NATIVE.md` §8, terceira das três lacunas medidas pelo consumidor — e a que ele
// classificou como acabamento. A frase dele é exata: *"O `PhotoInput` entra foto. Nada mostra
// foto."* Conferido: o `sistema.tsx:184-225` devolve `AureaPhoto {uri, width, height}` e o único
// componente do pacote que desenha um bitmap é o `Avatar` (`display.tsx:279-297`), que é outro
// papel — um retrato redondo do tamanho de um controle, com iniciais por trás.
//
// ── A RESPOSTA "USA O `Image` DO RN E NÃO É LACUNA" FOI CONSIDERADA, E RECUSADA ──────────────
// Era uma das três saídas possíveis, e é tentadora porque o RN já tem um `Image`. Ela cai por
// medição, não por gosto: a ficha da web (`packages/contracts/registry/Image.json`) diz que o
// componente é *"uma imagem que RESERVA A CAIXA antes dos bytes chegarem, e CAI PARA UM
// SUBSTITUTO quando eles nunca chegam"*. O `Image` cru do RN não faz nenhuma das duas.
//
// E o custo de não fazê-las já está pago e registrado nesta casa: o `Avatar` foi medido em
// 31/07/2026 com `src` quebrado e **não caía no substituto**. O conserto é a marca de foto que falhou, que segue o
// ENDEREÇO (`useFalhaDaFoto`, no `display.tsx`). Mandar cada tela do app reescrever isso é devolver ao
// consumidor o problema que o design system existe para resolver — e é a terceira vez que esta
// casa corrigiria a mesma coisa em três lugares (a regra do `CLAUDE.md` sobre correção local).
//
// ── O QUE FOI MEDIDO NO CSS, COM A LINHA ─────────────────────────────────────────────────────
//   .image          aurea.css:1434   bloco, 100% de largura, `object-fit:cover`, raio LG, fundo surface-3
//   .image-contain  :1435            `object-fit:contain`, fundo transparente
//   .image-broken   :1436            grade centrada, cor mutedForeground
//   .gallery        :1448            grade auto-fill de `--gallery-min` (8rem), gap space-3
//   .gallery-tile   :1450            grade com gap space-1, padding space-1, raio LG
//   .gallery-tile:not(.is-selected)  :1458   fundo transparente, cor mutedForeground
//   .gallery-caption :1459           textSm
//
// ── TRÊS COISAS DA WEB NÃO ATRAVESSAM, E CADA UMA POR UM MOTIVO DIFERENTE ────────────────────
//   `loading="lazy"`  não existe no RN — a decodificação preguiçosa é do motor de lista, não da
//                     imagem. Quem quer isso usa `FlatList`, que é o que a `Gallery` faz;
//   `ratio="16/9"`    a web aceita a STRING do CSS; o `aspectRatio` do RN é **número**. Aqui as
//                     duas formas entram, e a string é convertida — quem porta uma tela da web
//                     não deveria descobrir isso por um layout de altura zero;
//   `render`          a web troca o elemento pelo `useRender` do Base UI. Aqui é `cloneElement`,
//                     e serve ao mesmo caso real: o consumidor que já usa `expo-image`.
import * as React from "react";
import {
  Image as ImageRN, Platform, Pressable, View, useWindowDimensions,
  type ImageSourcePropType, type ImageStyle, type StyleProp, type ViewStyle,
} from "react-native";
import {useFalhaDaFoto} from "./display.js";
import {Spinner} from "./feedback.js";
import {canto, comOpacidade, criarFolha, estadoAcessivel, dentroDaBorda, misturaNoOklab} from "./estilos.js";
import {Icon, type AureaIcon} from "./icon.js";
import {Grid} from "./layout.js";
import {marcaHC, useRegraDoAltoContraste} from "./altocontraste.js";
import {Dialog} from "./overlays.js";
import {Text} from "./text.js";
import {useAureaStrings, useAureaTokens} from "./theme.js";
import type {AureaTokens} from "./tokens.js";

const folha = criarFolha((t: AureaTokens) => ({
  // O fundo NÃO é enfeite: ele é o marcador de carregamento inteiro. A web decidiu isso em
  // prosa (`media-client.tsx`, "O MARCADOR DE CARREGAMENTO NÃO TEM ESTADO") e a razão vale aqui
  // com mais força — um `useState` por imagem numa galeria de trinta fotos é trinta renders a
  // mais numa lista que já rola.
  imagem: {
    width: "100%",
    ...canto(t.size.radiusLg),
    backgroundColor: t.color.surface3 ?? t.color.muted,
  },
  contain: {backgroundColor: "transparent"},
  quebrada: {alignItems: "center", justifyContent: "center"},
  // GAR-15 (0.28.0): a moldura de celular — os mesmos tokens da web (`.image-frame-phone`): a
  // superfície do cartão, a borda, a sombra média e o canto da folha de baixo; o de dentro acompanha.
  moldura: {
    padding: dentroDaBorda(t, t.size.space2),
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusSheet),
    backgroundColor: t.color.card,
    ...(t.shadowLayers.shadowMd ? {boxShadow: [...t.shadowLayers.shadowMd]} : null),
  },
  naMoldura: {...canto(t.size.radiusSheet - t.size.space2), aspectRatio: 9 / 19.5},

  ladrilho: {gap: t.size.space1, padding: t.size.space1, ...canto(t.size.radiusLg)},
  // O fim da grade (`hasMore`), o `.gallery-more` da web: a rodinha no meio enquanto carrega.
  fimDaGaleria: {alignItems: "center", justifyContent: "center", minHeight: t.size.iconSm, paddingVertical: t.size.space3},
  ladrilhoEscolhido: {backgroundColor: t.color.secondary},
  // Item 70 (30/12/2026): o escolhido da web (`.is-selected::after`) — o fio de 2 embaixo, a 16 das bordas, no amarelo a 75%.
  fioDoEscolhido: {position: "absolute", left: t.size.space4, right: t.size.space4, bottom: 0, height: t.size.space05,
    ...canto(t.size.radiusFull), backgroundColor: comOpacidade(t.color.primary, 0.75)},
}));

/** A cor da legenda escolhida, a mesma da web (`.is-selected`): no escuro, o amarelo da marca; no claro, o texto — e, na
 *  `ember`, o laranja dela a 45% sobre o texto. */
const corDaLegendaEscolhida = (t: AureaTokens) => t.theme !== "light" ? t.color.primary
  : t.brand === "ember" ? misturaNoOklab(t.color.primary, t.color.foreground, 0.45) : t.color.foreground;

/** `"16/9"`, `"4:3"` ou o número que o RN quer. Devolve `undefined` quando não dá para ler. */
function razao(v: number | string | undefined): number | undefined {
  if (v == null) return undefined;
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? v : undefined;
  // A web escreve `16/9`; alguém vai escrever `16:9`. As duas entram.
  const partes = v.split(/[/:]/);
  if (partes.length === 2) {
    const a = Number(partes[0]), b = Number(partes[1]);
    if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) return a / b;
  }
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** URL ou `require()` de um asset local — as duas formas do `Image` do RN, como no `Avatar`. */
export type AureaImageSource = ImageSourcePropType | string;

// Interno de propósito: não sai pelo barril. O consumidor escreve `string` ou `require()` e o
// componente converte — expor o conversor seria superfície pública sem caso de uso.
const fonteDaImagem = (s: AureaImageSource): ImageSourcePropType =>
  typeof s === "string" ? {uri: s} : s;

export interface ImageProps {
  source: AureaImageSource;
  /**
   * O nome acessível. **É o `alt` da web, e é obrigatório pelo mesmo motivo que o `label` do
   * `IconButton`:** uma foto sem texto alternativo não diz nada a quem não a vê. Decorativa de
   * verdade se escreve `alt=""` — explícito, como manda a WAI.
   */
  alt: string;
  /** `16/9`, `"16/9"`, `"16:9"` ou `1.777…`. Sem ela, a imagem ocupa a altura que o `style` der. */
  ratio?: number | string;
  fit?: "cover" | "contain";
  /** O que aparece no lugar quando o bitmap não vem. Sem ele, o glifo `image` sobre a caixa reservada. */
  fallback?: React.ReactNode;
  /** O glifo do substituto. Registre-o, ou passe `false`. */
  fallbackIcon?: AureaIcon | false;
  /**
   * Desenha OUTRO componente de imagem com a nossa pele — é o caso do consumidor que já usa
   * `expo-image` por cache de disco.
   *
   *     <Image render={<ExpoImage contentFit="cover" transition={150} />} source={u} alt="…" />
   *
   * Recebe `source`, `style`, `onError` e o nome acessível. **`fit` NÃO é traduzido para ele** —
   * `resizeMode` é do `Image` do RN, e o `expo-image` chama a mesma coisa de `contentFit`; quem
   * passa o elemento escreve a prop dele.
   */
  render?: React.ReactElement;
  onError?: () => void;
  /**
   * GAR-15 (0.28.0): a captura dentro de uma moldura de celular — GENÉRICA, sem ilha, entalhe nem
   * botões, como na web. Com moldura, o `style` vai para a MOLDURA (tamanho e lugar); a proporção
   * (`ratio`, padrão 9/19,5) vai para a captura.
   */
  frame?: "phone";
  /** GAR-15 (0.28.0): a captura do tema escuro. No tema escuro aparece esta; no claro, a `source`. */
  sourceDark?: AureaImageSource;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * A foto, com a caixa reservada e um substituto quando ela não vem.
 *
 * ```tsx
 * <Image source={foto.uri} alt="Frente do item" ratio="4/3" />
 * ```
 *
 * ⚠ **A caixa nasce reservada e pintada** com a mesma superfície do `Skeleton` — sem `ratio`, o
 * layout salta quando o bitmap chega, e num telefone esse salto acontece com o dedo já a caminho
 * do botão.
 *
 * ⚠ **O substituto continua sendo a imagem para quem usa leitor de tela**, com o mesmo `alt`.
 * Trocar o bitmap por uma caixa muda o que se vê, não o que a foto É — e o `role="image"` mapeia
 * nos dois sistemas (`ReactAccessibilityDelegate.kt:461`, `RCTConversions.h:96`).
 */
export function Image({
  source: fonteClara, alt, ratio, fit = "cover", fallback, fallbackIcon = "image", render,
  onError, frame, sourceDark, style, testID,
}: ImageProps) {
  const t = useAureaTokens();
  const s = folha(t);
  // O tema é do provider, então aqui basta escolher a fonte — não há duas imagens como na web.
  const source = t.theme === "dark" && sourceDark ? sourceDark : fonteClara;

  // O endereço novo merece uma tentativa nova, e sem ela uma URL quebrada deixa um buraco permanente mesmo depois de o app
  // trocar a foto. A marca segue o ENDEREÇO, a mesma do `Avatar`: com `source={{uri}}` escrito na tela, cada redesenho
  // tentava a foto quebrada outra vez, e o substituto piscava.
  const [quebrou, falhar] = useFalhaDaFoto(source);

  const proporcao = razao(ratio);
  const caixa = [
    s.imagem,
    fit === "contain" && s.contain,
    frame && s.naMoldura,
    proporcao != null && {aspectRatio: proporcao},
    !frame && style,
  ];
  // Com moldura, a imagem vai dentro de uma caixa que leva o `style` e o `testID` do consumidor.
  const moldar = (filho: React.ReactElement) =>
    frame ? <View testID={testID} style={[s.moldura, style]}>{filho}</View> : filho;

  if (quebrou) {
    return moldar(
      <View testID={frame ? undefined : testID} style={[caixa, s.quebrada]}
            accessible={!!alt} accessibilityRole={alt ? "image" : undefined} accessibilityLabel={alt || undefined}>
        {fallback ?? (fallbackIcon
          ? <Icon name={fallbackIcon} size="lg" color={t.color.mutedForeground} />
          : null)}
      </View>
    );
  }

  const comuns = {
    source: fonteDaImagem(source),
    style: caixa,
    onError: () => { falhar(); onError?.(); },
    // `alt=""` é decorativo explícito: some da árvore em vez de entrar com nome vazio.
    accessible: alt !== "",
    accessibilityRole: alt !== "" ? ("image" as const) : undefined,
    accessibilityLabel: alt !== "" ? alt : undefined,
    testID: frame ? undefined : testID,
  };

  // `cloneElement` e não `useRender`: o idioma do Base UI não existe aqui, e o que o caso real
  // precisa é de um elemento pronto recebendo as nossas props. As props do consumidor vêm
  // primeiro no objeto do elemento e as nossas depois — `source` e `onError` são o contrato
  // deste componente, e deixá-las sobrescrevíveis seria prometer o substituto e não entregá-lo.
  if (render) return moldar(React.cloneElement(render, comuns));

  // ⚠ O molde é `ImageStyle` e não `ViewStyle`, e a conversão é CONSCIENTE: os dois tipos só
  // divergem em duas coisas — o `overflow` do `ViewStyle` aceita `"scroll"`, que o `ImageStyle`
  // não tem, e o `ImageStyle` soma `resizeMode`/`tintColor`/`overlayColor`. **Nada aqui escreve
  // nenhuma das duas**: a folha põe largura, raio, fundo e proporção, e o `resizeMode` vai como
  // prop, ao lado. A API pública fica em `ViewStyle` de propósito — quem chama pensa em caixa, e
  // fazer o consumidor importar `ImageStyle` para passar um raio seria vazar o primitivo.
  return moldar(<ImageRN {...comuns} style={caixa as StyleProp<ImageStyle>} resizeMode={fit} />);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Gallery
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface AureaGalleryItem {
  id: string;
  source: AureaImageSource;
  alt: string;
  caption?: React.ReactNode;
}

export interface GalleryProps {
  items: AureaGalleryItem[];
  /** O nome da grade para o leitor de tela. Sem ele, a frase `galleryLabel` do provider. */
  label?: string;
  /** O `id` escolhido. **A galeria não guarda escolha** — é constante do app, como na web. O mesmo nome da web. */
  selectedId?: string | null;
  /** @deprecated Use `selectedId`. Continua valendo; com os dois, vale o `selectedId`. */
  selected?: string;
  onSelect?: (id: string) => void;
  /** Tocar abre a foto grande no `Dialog` que já existe. */
  zoom?: boolean;
  /** Proporção dos ladrilhos. Padrão **1** (quadrado), como o `ratio="1/1"` da web. */
  ratio?: number | string;
  /**
   * Largura mínima de cada ladrilho, em dp. O `--gallery-min` da web é `8rem` — e `1rem = 16dp`,
   * medido, então **128**.
   */
  minTileWidth?: number;
  /** `multiple`: tocar escolhe e desescolhe (`selectedIds`), e a foto não amplia. Como na web. */
  selectionMode?: "single" | "multiple";
  /** Os escolhidos do `selectionMode="multiple"`. A galeria não guarda: quem guarda é o app. */
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Há mais fotos: quando o fim da grade entra na tela, sai o `onEndReached`. */
  hasMore?: boolean;
  /** Carregando mais: a rodinha no fim, e a grade fica ocupada para o leitor de tela. */
  loading?: boolean;
  /** O fim apareceu: traga mais. O mesmo nome do `Combobox` e da web. */
  onEndReached?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * O fim da grade entrou na tela? A web pergunta ao `IntersectionObserver`; aqui a peça não é quem rola (a tela é do app),
 * então ela mede o fim a cada quarto de segundo, só enquanto há mais e nada está carregando. Avisa quando o fim ENTRA na
 * tela, e de novo depois de cada leva (se ele continuar à vista), como o observador da web.
 */
function useFimNaTela(ativo: boolean, leva: number, aoChegar?: () => void) {
  const fim = React.useRef<{measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void} | null>(null);
  const {height: tela} = useWindowDimensions();
  const avisar = React.useRef(aoChegar);
  avisar.current = aoChegar;
  React.useEffect(() => {
    if (!ativo) return;
    let visto = false;
    const olhar = () => fim.current?.measureInWindow?.((_x, y, _w, altura) => {
      const aVista = y < tela && y + altura > 0;
      if (aVista && !visto) avisar.current?.();
      visto = aVista;
    });
    const relogio = setInterval(olhar, 250);
    return () => clearInterval(relogio);
  }, [ativo, leva, tela]);
  return React.useCallback((no: unknown) => { fim.current = no as typeof fim.current; }, []);
}

/**
 * A grade de fotos, e a foto grande quando se toca.
 *
 * ```tsx
 * <Gallery items={fotos} zoom selected={atual} onSelect={setAtual} />
 * ```
 *
 * ⚠ **Ampliar é DIÁLOGO, e diálogo já existe.** É a trava que a web escreveu no item L2 e ela
 * atravessa inteira: a foto grande abre no `Dialog` do Lote 5, com o confinamento de foco que o
 * `Modal` do RN dá pelo sistema e a saída pelo botão VOLTAR do Android. Uma segunda superfície
 * flutuante aqui seria uma segunda linguagem.
 *
 * ⚠ **Legenda visível torna a miniatura decorativa**, e quem exigiu isso na web foi o axe, não a
 * teoria: com `alt` e legenda dizendo a mesma coisa, o leitor de tela anuncia duas vezes seguidas.
 * Aqui a tradução é outra (não há `alt=""` no RN) mas a regra é a mesma — **com legenda, quem
 * carrega o nome é o LADRILHO, e a imagem sai da árvore**. O `alt` não se perde: ele continua
 * nomeando a foto ampliada, que é onde não há legenda ao lado.
 *
 * ⚠ **Sem `onSelect` e sem `zoom` os ladrilhos não são alvos.** Um `Pressable` que não faz nada é
 * um alvo que engana quem navega por leitor de tela — mesma decisão da web, mesma razão.
 */
export function Gallery({
  items, label, selectedId, selected: selectedAntigo, onSelect, zoom, ratio = 1, minTileWidth = 128,
  selectionMode = "single", selectedIds, onSelectionChange, hasMore, loading, onEndReached, style, testID,
}: GalleryProps) {
  const selected = selectedId === undefined ? selectedAntigo : selectedId ?? undefined;
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  const [ampliado, setAmpliado] = React.useState<string | null>(null);
  // O fio da escolhida continua à vista no alto contraste do Windows, onde todo fundo some.
  useRegraDoAltoContraste();
  const multipla = selectionMode === "multiple";
  const interativo = !!onSelect || !!zoom || multipla;
  const marcados = new Set(selectedIds);
  const alternar = (id: string) => onSelectionChange?.(
    marcados.has(id) ? (selectedIds ?? []).filter((x) => x !== id) : [...(selectedIds ?? []), id]);
  const refDoFim = useFimNaTela(!!hasMore && !loading, items.length, onEndReached);
  const aberto = items.find((i) => i.id === ampliado) ?? null;

  return (
    <>
      <Grid
        testID={testID}
        minColumnWidth={minTileWidth}
        accessibilityRole="list"
        accessibilityLabel={label ?? strings.galleryLabel}
        {...(loading ? estadoAcessivel({busy: true}) : null)}
        style={style}>
        {items.map((item) => {
          const temLegenda = item.caption != null;
          const escolhido = multipla ? marcados.has(item.id) : item.id === selected;
          // Item 70: no ladrilho tocável a legenda segue a web — apagada, e a do escolhido na cor do destaque. No
          // ladrilho só de olhar, o texto de sempre.
          const corDaLegenda = !interativo ? undefined : escolhido ? corDaLegendaEscolhida(t) : t.color.mutedForeground;
          const miolo = (
            <>
              <Image source={item.source} alt={temLegenda ? "" : item.alt} ratio={ratio} />
              {temLegenda && (typeof item.caption === "string"
                ? <Text size="sm" numberOfLines={2} style={corDaLegenda != null && {color: corDaLegenda}}>{item.caption}</Text>
                : item.caption)}
            </>
          );
          if (!interativo) {
            return <View key={item.id} role="listitem" style={s.ladrilho}>{miolo}</View>;
          }
          return (
            <View key={item.id} role="listitem">
            <Pressable
              testID={testID ? `${testID}-${item.id}` : undefined}
              onPress={() => {
                if (multipla) { alternar(item.id); return; }
                onSelect?.(item.id); if (zoom) setAmpliado(item.id);
              }}
              // `imagebutton` é o papel do aparelho (botão com imagem); o `react-native-web` não o traduz e jogava o
              // papel fora — no navegador é `button` (bloco 1, 24/10/2026).
              accessibilityRole="imagebutton"
              role={Platform.OS === "web" ? "button" : undefined}
              // Com legenda, o nome do ladrilho é a legenda e a imagem já saiu da árvore (o
              // `alt=""` acima). Sem legenda, o nome é o `alt`.
              accessibilityLabel={temLegenda && typeof item.caption === "string"
                ? item.caption : item.alt}
              {...(multipla ? estadoAcessivel({pressed: escolhido}) : estadoAcessivel({selected: escolhido}, "button"))}
              style={[s.ladrilho, escolhido && s.ladrilhoEscolhido]}>
              {miolo}
              {escolhido && <View pointerEvents="none" {...marcaHC("ligada")} style={s.fioDoEscolhido} />}
            </Pressable>
            </View>
          );
        })}
      </Grid>
      {hasMore
        ? <View ref={refDoFim as never} collapsable={false} style={s.fimDaGaleria}>
            {loading ? <Spinner size="sm" /> : null}
          </View>
        : null}

      {/* O `Dialog` fica montado e fechado quando não há foto ampliada — é o contrato dele, e o
          `Modal` do RN não desenha nada nesse estado. O título é a legenda, e o texto alternativo
          quando não há legenda: uma caixa sem nome anuncia só "janela". */}
      {zoom && !multipla && (
        <FotoAmpliada
          source={aberto?.source}
          title={aberto ? (typeof aberto.caption === "string" ? aberto.caption : aberto.alt) : ""}
          alt={aberto?.alt ?? ""}
          ratio={ratio}
          onClose={() => setAmpliado(null)}
          testID={testID ? `${testID}-ampliada` : undefined} />
      )}
    </>
  );
}

/**
 * A foto grande, no `Dialog` — a da `Gallery` e, desde a R-22 (02/10/2026), a do `PhotoInput`.
 * Morava dentro da `Gallery`; duas cópias do zoom é o defeito que o `CLAUDE.md` nomeia, e o dia em
 * que uma das duas muda e a outra não. Não sai pelo barril: é peça de dentro.
 *
 * ⚠ Aberta quando há `source`. O `Dialog` fica montado e fechado no resto do tempo — é o contrato
 * dele, e o `Modal` do RN não desenha nada fechado.
 */
export function FotoAmpliada({source, title, alt, ratio, onClose, testID}: {
  source?: AureaImageSource;
  /** O título da janela: uma caixa sem nome anuncia só "janela". */
  title: string;
  alt: string;
  ratio?: number | string;
  onClose: () => void;
  testID?: string;
}) {
  return (
    <Dialog open={source != null} title={title} onClose={onClose} testID={testID}>
      {/* `contain` e não `cover`: cortar a imagem que a pessoa pediu para VER é o oposto do que
          ela pediu. Mesma linha da web. */}
      {source != null && <Image source={source} alt={alt} fit="contain" ratio={ratio} />}
    </Dialog>
  );
}
