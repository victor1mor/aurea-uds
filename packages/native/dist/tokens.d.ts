export type AureaThemeName = "dark" | "light";
export type AureaDensity = "compact" | "comfortable" | "spacious";
/**
 * As marcas (passo C das cores, ADR-0085): a Aurea Ember e as 11 da paleta da 1.0. Sem marca, é a Aurea Gold, a padrão.
 * Os nomes são os mesmos do `data-brand` da web.
 */
export type AureaBrand = "ember" | "sun" | "honey" | "orange" | "magenta" | "violet" | "indigo" | "cobalt" | "cyan" | "turquoise" | "emerald" | "lime";
/** Sombra no formato do `boxShadow` do RN 0.76+, que a Etapa 2 mediu ser 1:1 com o CSS. */
export type AureaShadow = {
    offsetX: number;
    offsetY: number;
    blurRadius: number;
    spreadDistance: number;
    color: string;
};
/**
 * Peso -> nome de família que o `fontFamily` do RN aceita. **Total de propósito:** pedir um peso
 * nunca devolve `undefined`, porque `fontFamily: undefined` cai na fonte de sistema em silêncio,
 * que é a classe de defeito que este pacote inteiro existe para não ter.
 *
 * O que chega de fora **não** é total — ver `AureaFontInput` e `normalizarEscala`.
 */
export type AureaFontScale = Record<400 | 500 | 600 | 700 | 800, string> & {
    /** Só o papel `ui` tem itálico no pacote de fontes; nos outros é `undefined`. */
    italic?: string;
};
/**
 * O que o consumidor INJETA, e é parcial porque o pacote de fontes é parcial — medido em
 * 03/09/2026 no `@aurea-uds/fonts/native`:
 *
 *     ui         400  400i  500  600  700  800   ← o 800 entrou na 0.28.0 (GAR-16)
 *     code       400       500  600           ← não há 700
 *
 * É a grade dos arquivos de fonte, não um esquecimento nosso. O papel `editorial` (apelido do `ui`
 * desde a ADR-0053) saiu no 1.0-A, 0.76.0.
 */
export type AureaFontInput = Partial<Record<"400" | "500" | "600" | "700" | "800" | "400i", string>>;
export type AureaTokens = {
    theme: AureaThemeName;
    density: AureaDensity;
    /** A marca dos tokens; `null` é a Aurea Gold, a padrão. */
    brand: AureaBrand | null;
    /** Cores em **hex**, e só hex. Ver a nota sobre a ADR-0027 abaixo. */
    color: Record<string, string>;
    /** Todo token numérico, em dp — espaçamento, raio, tipografia, altura, duração, camada. */
    size: Record<string, number>;
    /** Família por papel de tipografia e peso. */
    font: {
        ui: AureaFontScale;
        code: AureaFontScale;
        heading: AureaFontScale;
    };
    /**
     * `boxShadow` do RN 0.76+ — **a primeira camada** de cada sombra. Para a sombra INTEIRA, use
     * `shadowLayers` (a `shadowSm` tem três camadas; aqui está só a primeira).
     */
    shadow: Record<string, AureaShadow>;
    /**
     * Toda sombra com TODAS as camadas, na forma de lista que o `boxShadow` do RN 0.76+ aceita:
     * `boxShadow: t.shadowLayers.shadowSm`. Desde a 0.25.0 (ADR-0059).
     */
    shadowLayers: Record<string, readonly AureaShadow[]>;
    /** `cubicBezier` como os 4 números do DTCG. Não há curva de CSS no RN. */
    easing: Record<string, readonly [number, number, number, number]>;
    /**
     * AS MOLAS (o lote 124, ADR-0096): a física de cada uma — `springSmooth`, `springRoll`, `springFirm`, `springElastic` —
     * nos nomes do `Animated.spring` (`stiffness`, `damping`, `mass`). O tempo até a mola parar está em `size` (o mesmo
     * nome: `t.size.springSmooth`, em ms), como toda duração.
     */
    spring: Record<string, {
        readonly stiffness: number;
        readonly damping: number;
        readonly mass: number;
    }>;
    /** RAZÃO de `em`, não dp: `letterSpacing` no RN é absoluto, então multiplique pelo `fontSize`. */
    tracking: Record<string, number>;
    /** 1rem em dp. Medido no navegador (raiz sem `font-size` = 16px), não presumido. */
    remInDp: number;
};
/** O mapa que o consumidor injeta para o texto sair na Inter, na Sora e na IBM Plex Mono. Ver `AureaProviderProps`. */
export type AureaFontFamilies = {
    ui: AureaFontInput;
    code: AureaFontInput;
    /** O papel do título (GAR-16, 0.28.0). Opcional: sem ele, o título usa o mapa do `ui` — que é a
     *  mesma fonte hoje, e é o que acontece com quem ainda passa o mapa de antes da 0.28.0. */
    heading?: AureaFontInput;
};
/**
 * Resolve os tokens para um par (tema, densidade). Puro e sem estado: o provider chama isto
 * dentro de um `useMemo` e o resultado é o que os componentes leem.
 *
 * **Cor sai em `hex`, e isso não é escolha nossa.** A ADR-0027 mediu o interpretador de cor do
 * próprio React Native rodando no Node: ele RECUSA `oklch()`, `lab()`, `color(display-p3 …)` e
 * até `color(srgb …)` — nas versões 0.81.5 e 0.87.0, e é JavaScript compartilhado entre iOS e
 * Android. Passar `p3` a um `style` faz a cor ser DESCARTADA, em silêncio. Os campos `p3` e
 * `oklch` seguem no alvo de tokens como intenção registrada; aqui eles não passam.
 */
export declare function resolverTokens(theme: AureaThemeName, density: AureaDensity, fontFamilies?: AureaFontFamilies, brand?: AureaBrand | null): AureaTokens;
