// Aurea nativo — o provider de tema × densidade, e os dois hooks que ele alimenta.
//
// ADR-0037: o motor é o `StyleSheet` puro e **esta camada é nossa**. Não há Unistyles para
// registrar tema, então o lugar onde os dois eixos moram é um contexto do React — e a ADR foi
// honesta sobre a única aposta que isso carrega: *"se o contexto do React, sem as otimizações do
// Unistyles, re-renderiza a ponto de doer na troca de tema em tela real"*. Ainda não foi medido
// em aparelho.
//
// UM CONTEXTO, E NÃO DOIS — e vale escrever por que, porque a primeira versão tinha dois.
// A ideia era que quem só troca o tema assinasse um contexto "estável" e não re-renderizasse
// junto com a tela. **Não funciona, e a razão é óbvia depois de vista:** o valor de controle
// contém `theme` e `density`, então ele muda exatamente quando o de tokens muda. Dois contextos
// que mudam juntos não poupam render nenhum — poupam só a impressão de estarem poupando.
//
// O que de fato reduz custo é o `useMemo`: entre renders que NÃO trocam eixo, os dois objetos são
// os mesmos por identidade, e a subárvore não é notificada. É o que está feito.
//
// Se um dia doer em aparelho, a saída é a que a ADR-0037 já prevê — contexto fatiado de verdade,
// com as AÇÕES separadas do ESTADO. Aí a separação compra algo, porque as ações não mudam. Não
// está feito hoje porque seria mais superfície pública para um ganho não medido.
//
// PARIDADE COM A WEB, de propósito: `useAureaTheme()` devolve o mesmo `{theme, density, setTheme,
// setDensity, toggleTheme}` do hook homônimo de `@aurea-uds/react`. Uma diferença real: lá o
// valor pode ser `null` (no servidor o tema é desconhecido e fingir um produz erro de
// hidratação); aqui não há SSR, então nunca é nulo.
//
// E `useAureaTokens()` NÃO tem par na web porque lá ele não faria sentido: o CSS resolve o token
// no uso. Não é hook duplicado — é o hook que só o alvo sem cascata precisa ter.
import type {AureaToastManager} from "./toast.js";
import * as React from "react";
import {I18nManager, useColorScheme} from "react-native";
import {IconRegistryProvider, type AureaIconRegistry} from "./icon.js";
import {comOpacidade, misturaOpaca} from "./estilos.js";
import {useMarcarPrimeiraTela} from "./movimento.js";
import {defaultStrings, type AureaStrings} from "./strings.js";
import {
  resolverTokens,
  type AureaBrand, type AureaDensity, type AureaFontFamilies, type AureaThemeName, type AureaTokens,
} from "./tokens.js";

/** A preferência de tema: `"system"` segue o claro ou o escuro do aparelho, e muda junto com ele. O mesmo nome da web. */
export type AureaThemePreference = AureaThemeName | "system";
/** Onde a pilha de avisos fica. Os mesmos seis lugares e o mesmo nome da web. */
export type ToastPlacement = "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end";

export type AureaThemeControl = {
  theme: AureaThemeName;
  /** O que foi escolhido: com `"system"`, o `theme` é o do aparelho e esta continua `"system"`. */
  preference: AureaThemePreference;
  density: AureaDensity;
  setTheme: (t: AureaThemePreference) => void;
  setDensity: (d: AureaDensity) => void;
  toggleTheme: () => void;
};

// `fontes` e `raiz` existem para o tema num pedaço da tela (`TemaDentro`, ADR-0063): o pedaço
// precisa refazer os tokens com as MESMAS fontes do app, e o que sai do pedaço (uma folha, um
// sobreposto) precisa voltar ao valor do app. Na raiz, `raiz` é nulo.
/** Os modos de leitura (0-D e 0-E, ADR-0090): o alto contraste ("C") e o texto grande ("B"). */
type Modos = {alto: boolean; texto: AureaTextSize};
const SEM_MODOS: Modos = {alto: false, texto: "md"};

/** O tamanho do texto do app (ADR-0090): `"lg"` sobe 2 cada degrau da letra, do `xs` ao `2xl`, como a web. */
export type AureaTextSize = "md" | "lg";

/**
 * Os modos de leitura sobre os tokens (0-D e 0-E no nativo, 14/11/2026 — as formas que o Victor aprovou na web em
 * 04/11/2026, ADR-0090). O texto grande ("B"): cada degrau da letra sobe 2, do `textXs` ao `text2xl` (a entrelinha
 * acompanha, porque é razão); a altura dos controles NÃO muda: no nativo o controle médio já tem o alvo de toque (a web
 * subiu o dela de 36 para 44). O alto contraste ("C"): o texto de apoio a 80% do texto, e as marcas dos controles na
 * tinta — os mesmos tokens que o `[data-contrast="high"]` da web troca; o resto (o contorno dos campos, do cartão e do
 * botão, o link sublinhado) as peças desenham lendo `useMaisContraste()`/`useAltoContraste()`.
 */
function aplicarModos(t: AureaTokens, m: Modos): AureaTokens {
  if (!m.alto && m.texto === "md") return t;
  const s = t.size;
  const size = m.texto === "lg" ? {...s,
    textXs: s.textXs + 2, textSm: s.textSm + 2, textBase: s.textBase + 2,
    textLg: s.textLg + 2, textXl: s.textXl + 2, text2xl: s.text2xl + 2} : s;
  const c = t.color;
  const color = m.alto ? {...c,
    mutedForeground: misturaOpaca(c.foreground, c.background, 0.8),
    controlThumb: c.brandYellowInk, controlSelectedForeground: c.brandYellowInk, controlSelectedDot: c.brandYellowInk} : c;
  return {...t, size, color};
}

type Valor = {
  controle: AureaThemeControl; tokens: AureaTokens; strings: AureaStrings;
  fontes?: AureaFontFamilies; raiz: Valor | null;
  /** Os modos de leitura, para o tema num pedaço (`TemaDentro`) refazer os tokens com eles. */
  modos?: Modos;
  /** A marca do app, para o tema num pedaço (`TemaDentro`) refazer os tokens com ela. */
  marca?: AureaBrand | null;
  /** O de dentro que não diz repete o de fora, como nas outras opções: a pilha é do `ToastHost`, e cada um lê o seu. */
  lugarDosAvisos?: ToastPlacement;
};

// `comfortable` não é gosto: MEDIDO em 02/09/2026, os 8 tokens de densidade do `comfortable` são
// idênticos aos do `base` (8/8), e os das outras duas não batem em nenhum. É a densidade que o
// CSS já assume quando ninguém declara `data-density`.
const DENSIDADE_PADRAO: AureaDensity = "comfortable";
// `dark` é o que o catálogo inteiro declara no `<html>`, e o que a identidade da Aurea assume.
// O D16 (0.72.0, como a web): quando o aparelho não diz o tema, o claro. Era o escuro.
const TEMA_PADRAO: AureaThemeName = "light";

const Contexto = React.createContext<Valor | null>(null);

export type AureaProviderProps = {
  children: React.ReactNode;
  /** Controlado: quando presente, manda, e `setTheme` só avisa. */
  theme?: AureaThemePreference;
  /** Controlado: quando presente, manda, e `setDensity` só avisa. */
  density?: AureaDensity;
  /**
   * A marca (passo C das cores, ADR-0085): `"ember"` ou uma das 11 da paleta da 1.0 (`"sun"`, `"honey"`, `"orange"`,
   * `"magenta"`, `"violet"`, `"indigo"`, `"cobalt"`, `"cyan"`, `"turquoise"`, `"emerald"`, `"lime"`). Ausente, é a Aurea
   * Gold. O mesmo nome do `data-brand` da web. A marca muda só cor — tipo, canto, densidade e ícone continuam da Aurea.
   *
   *     <AureaProvider brand="cobalt">
   */
  brand?: AureaBrand;
  /**
   * Tema inicial do modo não controlado. Ausente, segue o **aparelho** (`useColorScheme`) até
   * alguém chamar `setTheme` — a partir daí a escolha da pessoa manda e o sistema não a desfaz.
   */
  defaultTheme?: AureaThemePreference;
  /**
   * Densidade inicial do modo não controlado. Um app de consumidor final não expõe densidade ao
   * usuário (NATIVE.md §5.4): ali isto é uma escolha do app, feita uma vez.
   */
  defaultDensity?: AureaDensity;
  /**
   * O mapa `papel -> peso -> família` que faz o texto sair na Inter, o título na Sora e o código na IBM
   * Plex Mono (ADR-0077). Sem ele, o tema devolve a família PEDIDA ("Inter"), que no aparelho vira fonte de
   * sistema para todo peso que
   * não seja Regular/Italic/Bold — **medido na tabela `name` dos .ttf**: Medium e SemiBold são
   * famílias próprias, não pesos da mesma família (ADR-0039).
   *
   *     import {AUREA_FONTS, FONT_FAMILIES} from "@aurea-uds/fonts/native";
   *     const [pronto] = useFonts(AUREA_FONTS);
   *     <AureaProvider fontFamilies={FONT_FAMILIES}>
   *
   * É injetável, e não importado daqui, pela mesma razão que a ADR-0038 deu ao renderizador de
   * ícone: quem já tem a própria pilha de fonte não é obrigado a carregar 1,91 MB da nossa.
   */
  fontFamilies?: AureaFontFamilies;
  /**
   * O registro de ícones que `<Icon name>` e os botões consultam. Montado pelo app com o que ele
   * usa — **nunca** o mapa dos 2571, que anularia a poda (ADR-0038, cláusula 4).
   *
   *     import Add from "@aurea-uds/native/icons/plus";
   *     const ICONES = criarRegistroDeIcones({"plus": Add});
   *     <AureaProvider icons={ICONES}>
   */
  icons?: AureaIconRegistry;
  /**
   * As frases que os componentes dizem sozinhos — o estado universal do `Alert`, o vazio do
   * `DataState`, o rótulo do `Spinner` para o leitor de tela. Padrão em **inglês**, como na web.
   *
   *     import {ptBR} from "@aurea-uds/native";
   *     <AureaProvider strings={ptBR}>
   *
   * A tabela é pequena de propósito, e o `strings.ts` escreve por quê: ela tem o tamanho do que
   * o alvo nativo desenha, não das 200 chaves de 124 componentes da web.
   *
   * Basta passar as frases que mudam (UDS-A2b, o lote 117, 27/11/2026 — o Victor: "Sim, antes da 1.0"): as que faltam
   * vêm do padrão, como na web. Antes era a tabela inteira, e toda frase nova numa versão menor quebrava o app que
   * passava as frases.
   */
  strings?: Partial<AureaStrings>;
  /**
   * Para que lado a escrita corre (13/11/2026) — o mesmo nome e os mesmos valores do `AureaProvider` da web. Ausente, vale
   * o do aparelho (`I18nManager.isRTL`), como na referência do celular. O sistema já vira a linha inteira na escrita da
   * direita para a esquerda; o que a Aurea vira por isto são as setas que apontam para um lado (a da `NavList`, a do
   * submenu), para que apontem para onde se lê. Um provedor dentro de outro sem `direction` herda o de fora.
   */
  direction?: "ltr" | "rtl";
  /**
   * O alto contraste no app inteiro (0-D, 14/11/2026 — o `highContrast` do `AppShell` da web, a forma "C" da ADR-0090):
   * tudo o que o "aumentar contraste" do sistema faz, e mais o texto de apoio mais escuro, o contorno no cartão e no
   * botão e o link sublinhado. Ausente, um provedor dentro de outro herda o de fora.
   */
  highContrast?: boolean;
  /** O texto grande no app inteiro (0-E, o `textSize` do `AppShell` da web, a forma "B"). Herda como o `highContrast`. */
  textSize?: AureaTextSize;
  /** Avisado quando o modo CONTROLADO recebe um pedido de troca — é o app que decide. */
  onThemeChange?: (t: AureaThemeName) => void;
  /** A escolha como foi feita, com `"system"` inteiro — o `onThemeChange` recebe o tema já resolvido. */
  onThemePreferenceChange?: (preference: AureaThemePreference) => void;
  /** Onde o `ToastHost` de baixo deste provedor empilha os avisos. Sem isto, como sempre: embaixo. */
  toastPlacement?: ToastPlacement;
  onDensityChange?: (d: AureaDensity) => void;
};

export function AureaProvider({
  children, theme, density, brand, defaultTheme, defaultDensity,
  fontFamilies, icons, strings, direction, highContrast, textSize, onThemeChange, onDensityChange,
  onThemePreferenceChange, toastPlacement,
}: AureaProviderProps) {
  // UM PROVEDOR DENTRO DE OUTRO guarda o que não diz (item 72, 30/12/2026): a marca, as fontes, as frases, a densidade,
  // o tema pintado em volta e os modos de leitura são os do provedor de fora — como na web, onde a marca, a fonte e o
  // tema descem pela cascata. Antes, `<AureaProvider theme="dark">` num app na Ember voltava à Gold, à fonte do sistema e
  // ao inglês. O registro de ícones e a direção já herdavam, cada um no seu contexto.
  const deFora = React.useContext(Contexto);
  const alto = highContrast ?? deFora?.modos?.alto ?? false, texto = textSize ?? deFora?.modos?.texto ?? "md";
  const modos = React.useMemo<Modos>(() => ({alto, texto}), [alto, texto]);
  const doAparelho = useColorScheme();
  const [temaInterno, setTemaInterno] = React.useState<AureaThemePreference | null>(defaultTheme ?? null);
  const [densidadeInterna, setDensidadeInterna] = React.useState<AureaDensity | null>(defaultDensity ?? null);

  // Enquanto ninguém escolheu (`temaInterno` nulo) vale o tema em volta e, na raiz, o aparelho; depois, a escolha manda.
  // `useColorScheme` devolve `null` quando o sistema não diz — daí o padrão da casa.
  const temaProprio = theme ?? temaInterno;
  const temaDoSistema: AureaThemeName = doAparelho === "dark" ? "dark" : doAparelho === "light" ? "light" : TEMA_PADRAO;
  const temaEfetivo: AureaThemeName = temaProprio === "system"
    ? temaDoSistema
    : temaProprio ?? deFora?.tokens.theme ?? temaDoSistema;
  const preferencia = temaProprio ?? temaEfetivo;
  const lugarDosAvisos = toastPlacement ?? deFora?.lugarDosAvisos;
  const densidadeEfetiva = density ?? densidadeInterna ?? deFora?.controle.density ?? DENSIDADE_PADRAO;
  const fontes = fontFamilies ?? deFora?.fontes;
  const marca = brand ?? deFora?.marca ?? null;

  const controlado = theme !== undefined;
  const densidadeControlada = density !== undefined;

  const setTheme = React.useCallback((p: AureaThemePreference) => {
    if (!controlado) setTemaInterno(p);
    onThemePreferenceChange?.(p);
    onThemeChange?.(p === "system" ? temaDoSistema : p);
  }, [controlado, onThemeChange, onThemePreferenceChange, temaDoSistema]);

  const setDensity = React.useCallback((d: AureaDensity) => {
    if (!densidadeControlada) setDensidadeInterna(d);
    onDensityChange?.(d);
  }, [densidadeControlada, onDensityChange]);

  const valor = React.useMemo<Valor>(() => {
    const comTema = (tema: AureaThemeName) => aplicarModos(resolverTokens(tema, densidadeEfetiva, fontes, marca), modos);
    const proprio: Valor = {
      controle: {
        theme: temaEfetivo,
        preference: preferencia,
        density: densidadeEfetiva,
        setTheme,
        setDensity,
        // Alternar é sobre o que está NA TELA — a mesma regra que o hook da web escreveu.
        toggleTheme: () => setTheme(temaEfetivo === "dark" ? "light" : "dark"),
      },
      tokens: comTema(temaEfetivo),
      modos,
      // As frases NÃO dependem do par (tema, densidade), mas moram no mesmo `useMemo` de propósito:
      // um contexto a mais só se paga quando ele muda em outra hora, e este muda junto — é a mesma
      // conta que o cabeçalho deste arquivo já fez para os dois contextos que viraram um.
      strings: strings ? {...(deFora?.strings ?? defaultStrings), ...strings} : deFora?.strings ?? defaultStrings,
      fontes,
      marca,
      lugarDosAvisos,
      raiz: null,
    };
    // Dentro de um pedaço com tema próprio (o `Card variant="contrast"`) e sem tema seu, o que sai do fluxo (folha,
    // diálogo) continua voltando ao tema do app, como no `TemaDentro`.
    const app = temaProprio == null ? deFora?.raiz : null;
    return app ? {...proprio, raiz: {...proprio, tokens: comTema(app.tokens.theme)}} : proprio;
  }, [temaEfetivo, temaProprio, densidadeEfetiva, setTheme, setDensity, fontes, strings, marca, modos, deFora, preferencia, lugarDosAvisos]);

  // O registro de ícones fica num contexto PRÓPRIO: ele não muda quando o tema muda, e juntá-lo
  // ao valor do tema faria toda árvore que só desenha ícone re-renderizar na troca de tema.
  const comIcones = icons
    ? <IconRegistryProvider registry={icons}>{children}</IconRegistryProvider>
    : children;
  // A direção num contexto PRÓPRIO, como o registro de ícones: as peças que refazem o tema por dentro (o cartão
  // `contrast`, a faixa fora da marca) não precisam saber dela. Sem `direction`, nada se monta e vale a de fora.
  const conteudo = direction
    ? <DirecaoContext.Provider value={direction}>{comIcones}</DirecaoContext.Provider>
    : comIcones;
  // O lote 150: um quadro depois de montar, a primeira tela está desenhada (o aviso que chega depois abre a altura).
  useMarcarPrimeiraTela();
  return <Contexto.Provider value={valor}>{conteudo}</Contexto.Provider>;
}

const DirecaoContext = React.createContext<"ltr" | "rtl" | null>(null);

/** De uso interno: o lugar que o provedor de fora escolheu para a pilha de avisos (`toastPlacement`). */
export function useLugarDosAvisos(): ToastPlacement | undefined {
  return React.useContext(Contexto)?.lugarDosAvisos;
}

/** Interno: `true` com o alto contraste do app ligado (`highContrast` no `AureaProvider`). Fora de provedor, `false`. */
export function useAltoContraste(): boolean {
  return React.useContext(Contexto)?.modos?.alto ?? false;
}

/**
 * Interno: `true` quando a escrita corre da direita para a esquerda — a do `AureaProvider` mais próximo que disse
 * `direction` ou, sem nenhum, a do aparelho (`I18nManager.isRTL`), como o `useIsRTL` da referência do celular.
 */
export function useDirecaoRtl(): boolean {
  const d = React.useContext(DirecaoContext);
  return d ? d === "rtl" : I18nManager.isRTL;
}

// Fora do provider os dois hooks LEVANTAM, em vez de devolverem um padrão. É decisão, e o
// motivo é o defeito que o padrão silencioso produz: um app inteiro desenhado no tema errado,
// sem nada acusando. Na web o equivalente não existe porque lá o CSS pinta de qualquer jeito;
// aqui, sem provider, não há de onde tirar cor nenhuma.
function usar(hook: string): Valor {
  const v = React.useContext(Contexto);
  if (v === null) {
    throw new Error(
      `${hook}: nenhum <AureaProvider> acima deste componente. No React Native não há cascata de `
      + `estilo, então sem provider não existe tema para ler — e um padrão silencioso aqui `
      + `desenharia o app inteiro no tema errado sem nada acusar.`);
  }
  return v;
}

/** Os dois eixos e como trocá-los. Mesma forma do hook homônimo de `@aurea-uds/react`. */
export function useAureaTheme(): AureaThemeControl {
  return usar("useAureaTheme").controle;
}

/** Os tokens já resolvidos para o par (tema, densidade) atual. Não tem par na web: lá o CSS resolve. */
export function useAureaTokens(): AureaTokens {
  return usar("useAureaTokens").tokens;
}

/**
 * As frases visíveis. Mesmo nome do hook da web (`useAureaStrings`), tabela bem menor — ver
 * `strings.ts`.
 */
/**
 * O gerente de avisos do `ToastHost`, para quem não pode importar o `toast.tsx` — o `Button share`
 * (GAR-14, 0.28.0): o `toast.tsx` importa o `IconButton`, e o botão importar o toast fecharia um
 * ciclo. Interno: o público continua sendo o `useToast`. `null` sem `ToastHost` acima.
 */
export const AvisosContext = React.createContext<AureaToastManager | null>(null);

export function useAureaStrings(): AureaStrings {
  return usar("useAureaStrings").strings;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Sobre a marca — a cor de texto FORÇADA dentro de uma superfície amarela
// ─────────────────────────────────────────────────────────────────────────────────────────────
//
// 🔴 **Isto existe porque o contraste não deixou escolha**, e os números estão no `layout.tsx`:
// sobre o `primary`, o texto comum mede **1,83 no tema escuro** e o esmaecido **1,35**. Os dois
// são ilegíveis. O único par que serve nos DOIS temas é `primary-foreground`, com 4,54.
//
// ⚠ **E no React Native não há cascata de cor** — `color` num `View` não desce para o `Text` de
// dentro, como desceria no CSS. Então a cor tem de viajar por CONTEXTO, que é exatamente a
// decisão que o `Field` do Lote 4 tomou para empurrar nome, dica e estado de inválido.
//
// ⚠ **Ele mora AQUI e não no `layout.tsx` por uma razão de estrutura:** o `layout.tsx` importa o
// `Text`, então se ele também exportasse o contexto o `text.tsx` teria de importar de volta — um
// ciclo. Este módulo é o que os dois já importam.
//
// ⚠ **Não sai pela porta da frente do pacote.** É acordo interno entre o `Card` e quem pinta.
//
// 🔴 **ELE NASCEU PELA METADE, e o consumidor achou em UM DIA — 17/09/2026.** A primeira versão
// carregava só a cor do TEXTO, e por isso só o `text.tsx` a lia. Medido no app, dentro de um
// `Card variant="brand"`:
//
//     contorno do campo (`borderStrong`) ...... 2,43 no claro · 2,24 no escuro   🔴 os DOIS
//     fundo do campo (`fieldBg`) .............. 1,61 no claro                    🔴
//     glifo de botão sem fundo (`foreground`) . 1,83 no escuro                   🔴
//
// A norma 1.4.11 pede **3:1** para o contorno que identifica um campo. Nenhum chega.
//
// 🔴 **E o pior era o `action`, que o próprio TIPO exige:** medidas as quatro aparências de botão
// sobre o amarelo — cheio neutro 1,61 · cheio da marca 1,00 · contornado 1,38 · só-texto 1,83 no
// escuro — **nenhuma aparece**. O cartão obrigava a ter um botão e não dava ao botão como existir.
//
// ✅ **A saída não foi paleta nova: foi medir que não HÁ paleta possível.** Procurada uma
// superfície neutra para encaixar controle dentro do amarelo, as três candidatas reprovam no tema
// claro — `card` 1,91 · `background` 1,73 · `secondary` 1,61. **Uma única cor do sistema inteiro
// passa de 3:1 contra o amarelo nos dois temas: `primary-foreground`, com 4,54.**
//
// Então a regra que o `Text` já seguia vale para o resto: **sobre o amarelo existe UMA tinta**, e
// ela serve para letra, para LINHA e para GLIFO. O contexto passou a carregar o par (tinta,
// fundo) porque quem se pinta INTEIRO — um botão cheio — precisa saber com que cor escrever por
// cima da tinta, e essa cor é o próprio amarelo do cartão.
export interface SobreAMarcaValor {
  /** A única cor que se pode desenhar sobre a marca: letra, contorno e glifo. 4,54 nos dois temas. */
  tinta: string;
  /** A cor do cartão por baixo. Serve de letra para quem se pinta com a tinta INTEIRA. */
  fundo: string;
}

const SobreAMarcaCtx = React.createContext<SobreAMarcaValor | null>(null);

/** O provedor. Quem usa é o `Card variant="brand"`. */
export const SobreAMarca = SobreAMarcaCtx;

/**
 * O par de cores obrigatório quando se está sobre a marca, ou `null` quando não se está.
 *
 * ⚠ **Ele vence TODOS os tons, inclusive os explícitos.** Um `tone="danger"` sobre o amarelo
 * mediria menos que os 4,5 da norma, então respeitá-lo entregaria texto ilegível em nome da
 * obediência. **Sobre o amarelo existe UMA tinta** — a hierarquia sai de peso e tamanho.
 *
 * ⚠ **E o alcance dele é DECLARADO, não completo.** Leem o contexto: `Text`, a família de campo,
 * o `Button` e o `IconButton`. **Componente fora dessa lista continua quebrado dentro do cartão
 * amarelo**, e gate estático nenhum vê isso — o que o consumidor encaixa não está no nosso
 * código, exatamente o ponto cego que o `check 43` já declara.
 */
export function useSobreAMarca(): SobreAMarcaValor | null {
  return React.useContext(SobreAMarcaCtx);
}

/**
 * Corta a marca para dentro.
 *
 * 🔴 **Existe por uma armadilha do React Native que é invisível na tela e óbvia no código:** o
 * `Modal` desenha numa camada POR CIMA de tudo, mas em React ele continua sendo FILHO de quem o
 * escreveu. Um `Select` dentro de um `Card variant="brand"` abre a folha dele **fora** do cartão
 * amarelo — e a folha herdaria a tinta do amarelo mesmo assim, pintando texto marrom sobre fundo
 * normal.
 *
 * ⚠ **Camada visual e árvore de contexto são coisas diferentes**, e é só o segundo que manda na
 * cor. Toda superfície que sai do fluxo — as duas folhas de escolha e os quatro sobrepostos —
 * passa por aqui.
 */
export function ForaDaMarca({children}: {children?: React.ReactNode}) {
  // ✅ **E corta o tema do pedaço também (ADR-0063, 10/10/2026).** A mesma armadilha vale para o
  // `Card variant="contrast"`: ele entrega os tokens do ESCURO aos filhos, e a folha de um `Select`
  // aberto dali sairia escura sobre um app claro. Na web isso não acontece porque a folha vai para
  // o fim da página (portal), fora do pedaço; aqui, quem sai do fluxo volta ao valor do app.
  const v = React.useContext(Contexto);
  const corpo = <SobreAMarcaCtx.Provider value={null}>{children}</SobreAMarcaCtx.Provider>;
  return v?.raiz ? <Contexto.Provider value={v.raiz}>{corpo}</Contexto.Provider> : corpo;
}

/**
 * O tema num pedaço da tela — o `Card variant="contrast"` (MT-01, ADR-0063, 10/10/2026). Os filhos
 * leem os tokens do `tema` pedido; o resto do app não muda. É o jeito da referência principal de
 * fazer um pedaço escuro (o tema aplicado num elemento), e o da web (`data-theme` no cartão).
 *
 * ⚠ **O `useAureaTheme()` continua o do app**: dentro do pedaço, `theme` diz o tema do APP, e o
 * `setTheme` troca o do app. Só os tokens mudam — é o que pinta.
 *
 * Interno: o público é o `Card variant="contrast"`. O que sai do fluxo (folha, sobreposto) passa
 * pelo `ForaDaMarca` e volta ao app.
 */
/**
 * Os tokens do APP, mesmo dentro de um pedaço com tema próprio. Quem desenha uma janela que sai do
 * fluxo (a folha, o diálogo) pinta o FUNDO dela com isto: o `ForaDaMarca` devolve o contexto do app
 * só para quem lê o contexto DENTRO da janela (o texto, o botão), e o fundo é calculado antes, por
 * quem abre. Medido na bancada do Lote N (10/10/2026): sem isto, a lista do `Select` aberta de
 * dentro do `contrast` saía com o fundo do escuro e a letra do claro. Interno.
 */
export function useTokensDoApp(): AureaTokens {
  const v = usar("useTokensDoApp");
  return (v.raiz ?? v).tokens;
}

export function TemaDentro({tema, children}: {tema: AureaThemeName; children?: React.ReactNode}) {
  const v = usar("TemaDentro");
  const valor = React.useMemo<Valor>(() => ({
    ...v,
    tokens: aplicarModos(resolverTokens(tema, v.controle.density, v.fontes, v.marca), v.modos ?? SEM_MODOS),
    raiz: v.raiz ?? v,
  }), [v, tema]);
  if (v.tokens.theme === tema) return <>{children}</>;
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

/**
 * A pele que um CAMPO tem de vestir quando está dentro de um `Card variant="brand"`, ou `null`
 * quando não está.
 *
 * O campo perde o fundo e passa a ser um contorno da tinta: **4,54 contra o amarelo nos dois
 * temas**, contra os 2,43/2,24 do `borderStrong` e os 1,61 do `fieldBg` no tema claro. A norma
 * 1.4.11 pede 3:1 para o contorno que identifica um campo, e só a tinta chega lá.
 *
 * ⚠ **O fundo some porque NÃO HÁ fundo possível** — medidas as três superfícies neutras do
 * sistema contra o amarelo no tema claro: `card` 1,91 · `background` 1,73 · `secondary` 1,61.
 * Nenhuma separa. Um contorno forte separa.
 *
 * 🔴 **E a tinta vence o estado de INVÁLIDO, que é o contrário do que a intuição manda.** Medido:
 * a borda de inválido (`danger-400`, `#9f2330`) mede **1,86** contra o amarelo — ela é MENOS
 * visível que a tinta. Pintar de vermelho ali deixaria o campo errado mais difícil de achar que o
 * campo certo. Dentro deste cartão o erro é dito pela MENSAGEM do `Field` e pelo estado que o
 * leitor de tela anuncia, não pela cor — que é o que a norma 1.4.1 já exige de qualquer forma.
 *
 * ⚠ **O texto digitado e o marcador de dica ficam da MESMA cor**, porque só existe uma tinta. É
 * perda real de hierarquia, declarada e não escondida: sobre o amarelo não há segunda cor.
 *
 * ⚠ **Sem linha (16/10/2026, o Victor: "quero tudo sem borda sem exceções").** O contorno da tinta
 * saiu, e sem ele o campo sumia no amarelo (fundo transparente, nenhuma linha). Agora o campo é a
 * TINTA a 14% sobre o amarelo — o amarelo um pouco mais escuro, como o campo fora do cartão é a
 * superfície um pouco diferente da página. A 1.4.11 (3:1 para o limite do campo), que só o contorno
 * alcançava, deixa de ser cumprida aqui, como em todo campo sem linha: decisão do Victor, ADR-0072.
 */
export function usePeleSobreAMarca(): {borderColor: string; backgroundColor: string; color: string} | null {
  const marca = useSobreAMarca();
  return marca == null
    ? null
    : {borderColor: "transparent", backgroundColor: comOpacidade(marca.tinta, 0.14), color: marca.tinta};
}
