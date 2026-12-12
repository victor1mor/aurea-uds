import React, { type AnchorHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactElement, type ReactNode, type RefAttributes, type TextareaHTMLAttributes } from "react";
import { type Responsive } from "./pure.js";
import type { ComponentSize } from "./actions.js";
import type { SidebarItem } from "./navigation-client.js";
export type BadgeCategory = "red" | "orange" | "green" | "teal" | "cyan" | "blue" | "violet" | "pink";
export type BadgeVariant = "neutral" | "primary" | "info" | "success" | "warning" | "danger" | "running" | "paused" | "offline" | "review" | BadgeCategory;
export type AvatarSize = "sm" | "md" | "lg";
export type HeaderVariant = "floating" | "flush" | "pill";
/** @deprecated `Topbar` é o nome antigo do `Header` (07/10/2026). O tipo continua valendo; use `HeaderVariant`. */
export type TopbarVariant = HeaderVariant;
export type CardAccent = "brand" | "success" | "info" | "warning" | "danger";
type CardBase = HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    padding?: "normal" | "none";
    orientation?: "vertical" | "horizontal";
    accent?: CardAccent;
    lift?: boolean;
    fill?: "brand";
    /** O toque (DOC-11, 16/11/2026): o mesmo nome do nativo. Vai para o elemento do `render`, junto do `onClick`, que continua
     *  valendo como apelido; com os dois, rodam os dois. */
    onPress?: HTMLAttributes<HTMLDivElement>["onClick"];
    /** O cartão clicável indisponível (o lote 130, 01/12/2026 — o mesmo nome do nativo): apagado, o toque não age e o leitor de
     *  tela ouve "indisponível". Continua no Tab, como a linha indisponível da `NavList`. Só no `interactive`. */
    disabled?: boolean;
};
export type CardProps = CardBase & ({
    variant?: "base" | "raised" | "inset" | "outline" | "selected" | "danger" | "contrast";
    render?: ReactElement;
    action?: never;
} | {
    variant: "brand";
    /** O que a pessoa faz aqui — um `Button`, um campo. Sem isto não compila (a regra do cartão amarelo, igual à do celular). */
    action: ReactNode;
    render?: never;
    onPress?: never;
} | {
    variant: "interactive";
    render: ReactElement;
    action?: never;
});
export declare function Card({ variant, padding, orientation, accent, lift, fill, disabled, className, render, onPress, onClick, action, children, ...props }: CardProps): ReactElement<unknown, string | React.JSXElementConstructor<any>>;
export declare namespace Card {
    export { CardMedia as Media };
    export { CardHeader as Header };
    export { CardTitle as Title };
    export { CardDescription as Description };
    export { CardContent as Content };
    export { CardFooter as Footer };
}
/** A mídia do cartão — a primeira das partes da especificação do `Card` (A-14). No vertical,
 *  primeira filha, ela SANGRA até a borda de cima e dos lados; no horizontal, fica à esquerda com a
 *  largura de miniatura, dentro do respiro, com o raio que sai da conta da casa (ADR-0033: raio do
 *  cartão menos o respiro dele). O que vai dentro — `Image`, vídeo — é do app. */
declare function CardMedia({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
declare function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
declare function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement> & RefAttributes<HTMLHeadingElement>): React.JSX.Element;
declare function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement> & RefAttributes<HTMLParagraphElement>): React.JSX.Element;
declare function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
declare function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
export type LayoutGap = "tight" | "normal" | "loose" | SpaceStep;
export type SpaceStep = "05" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "10" | "12" | "16" | "20" | "24";
export type StackAlign = "start" | "center" | "end" | "stretch";
/** O eixo principal (o vertical) da `Stack` — o AUD-1, grupo 2 (27/11/2026). Os mesmos nomes do `justify` do `Cluster`. */
export type StackJustify = "start" | "center" | "end" | "between";
export type ClusterAlign = "start" | "center" | "end" | "baseline";
export type ClusterJustify = "start" | "center" | "end" | "between";
type DivProps = HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>;
export interface StackProps extends DivProps {
    /** `tight` (--space-2), `normal` (o de sempre, --space-4) ou `loose` (--space-6); ou um passo da escala (`"1"` a `"24"`). */
    gap?: LayoutGap;
    /** Eixo cruzado. Padrão `stretch`: os filhos ocupam a largura, como sempre. */
    align?: StackAlign;
    /**
     * Eixo principal (o vertical): onde a coluna põe o que sobra de altura — no começo (`start`, o padrão de sempre), no
     * meio, no fim, ou espalhado entre os itens (`between`). Só se vê quando a coluna é mais alta que o conteúdo.
     */
    justify?: StackJustify;
}
export declare function Stack({ gap, align, justify, className, ...props }: StackProps): React.JSX.Element;
export interface ClusterProps extends DivProps {
    /** `tight` (--space-2), `normal` (o de sempre, --space-3) ou `loose` (--space-6); ou um passo da escala (`"1"` a `"24"`). */
    gap?: LayoutGap;
    /** Eixo cruzado (o vertical). Padrão `center`, como sempre. */
    align?: ClusterAlign;
    /** Eixo principal. `between` espalha o que sobrar: o nome à esquerda, o botão à direita. */
    justify?: ClusterJustify;
    /** Padrão `true`: a fila quebra linha. `false` mantém tudo numa linha só. */
    wrap?: boolean;
}
export declare function Cluster({ gap, align, justify, wrap, className, ...props }: ClusterProps): React.JSX.Element;
/**
 * A largura mínima da coluna, por nome — AN-08 (03/10/2026). A referência não tem `Grid`, e nenhum dos
 * quatro números é novo: cada um já mede uma grade ou uma caixa da Aurea (ver `.grid-min-*` no CSS).
 * `md` é o padrão de sempre.
 */
export type GridMin = "xs" | "sm" | "md" | "lg";
export interface GridProps extends DivProps {
    /** `tight` (--space-2), `normal` (o de sempre, --space-4) ou `loose` (--space-6); ou um passo da escala (`"1"` a `"24"`). */
    gap?: LayoutGap;
    /**
     * Largura mínima de cada coluna. Por nome (AN-08): `xs` 8rem, `sm` 12rem, `md` 15rem (o padrão)
     * ou `lg` 20rem. Ou em unidade de CSS (`"10rem"`, `"155px"`) — o `--grid-min` que o CSS sempre
     * leu. Até a 0.17, `"sm"` passava pelo tipo e a grade virava UMA coluna, sem aviso.
     */
    min?: GridMin | (string & {});
    /** O nome do nativo para a mesma coisa (o lote 130, 01/12/2026 — a regra de 24/11: o nome do nativo vence e o `min` fica como
     *  apelido). Por nome, em unidade de CSS, ou em número (pixels, como os dp do nativo). Com os dois, vale este. */
    minColumnWidth?: GridMin | number | (string & {});
    /** Número fixo de colunas, iguais. Com ele, `min` deixa de valer. */
    columns?: number;
}
export declare function Grid({ gap, min: apelido, minColumnWidth, columns, className, style, ...props }: GridProps): React.JSX.Element;
export declare namespace Grid {
    export { GridItem as Item };
}
/**
 * Quantas colunas da grade o item ocupa — GAR-03 (06/10/2026). Texto, e não número, porque é o
 * valor de um eixo responsivo, como `size` e `orientation`.
 */
export type GridSpan = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "11" | "12";
export interface GridItemProps extends DivProps {
    /**
     * Quantas colunas o item ocupa (GAR-03). Com `<Grid columns={12}>` é o "7 de 12" de página de
     * site. Responsivo, mobile-first: `{base: "12", viewport: {md: "7"}}` ocupa a linha inteira no
     * estreito e 7 de 12 a partir do `md`. Sem `span`, uma coluna, como qualquer filho de grade.
     */
    span?: Responsive<GridSpan>;
}
/** O item da grade que sabe quantas colunas ocupa (GAR-03). Mora em `Grid.Item`, como `Card.Media`. */
declare function GridItem({ span, className, ...props }: GridItemProps): React.JSX.Element;
/** A largura máxima do `Container`, pelos nomes da escala de pontos. `xl` (1280) é o padrão. */
export type ContainerSize = "sm" | "md" | "lg" | "xl" | "2xl" | "docs" | "full";
export interface ContainerProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    /** Até onde o conteúdo cresce: `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 (padrão) · `2xl` 1536 · `full` sem teto. */
    size?: ContainerSize;
}
/**
 * A largura de leitura de uma página de SITE: centrada, com teto e o respiro dos lados que cresce
 * com a tela (16 no estreito, 32 a partir do `md`). É o que vai DENTRO de uma `Section`. O painel
 * de aplicativo continua sendo o `AppShell`.
 */
export declare function Container({ size, className, ...props }: ContainerProps): React.JSX.Element;
/** O fundo da faixa: o da página (padrão), o de cartão ou o rebaixado. */
export type SectionSurface = "background" | "card" | "inset";
/** `base` é a faixa comum; `footer` é o rodapé do site (GAR-06, 07/10/2026); `hero` é a abertura da página (GAR-21, 19/10/2026). */
export type SectionVariant = "base" | "footer" | "hero";
/** Uma coluna de links do rodapé: o título e os itens. */
export interface SectionFooterGroup {
    title: ReactNode;
    items: SidebarItem[];
}
/** O respiro de cima e de baixo: `md` (padrão, 64 e 96 a partir do `md`) ou `sm` (32 e 48). */
export type SectionSpacing = "sm" | "md";
export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, "title">, RefAttributes<HTMLElement> {
    surface?: SectionSurface;
    spacing?: SectionSpacing;
    /**
     * Um tema só para esta faixa (GAR-05): `"dark"` faz uma faixa escura dentro de uma página clara,
     * e o contrário. Fundo, letra e peças de dentro seguem o tema da faixa, e as regras de tema da
     * página não vazam para dentro dela.
     */
    theme?: "light" | "dark";
    /**
     * `footer` faz da faixa o RODAPÉ do site (GAR-06): `<footer>` com a marca, as colunas de links e a
     * linha legal, e o miolo já num `Container`. No celular, tudo empilha.
     */
    variant?: SectionVariant;
    /** Só no `footer`: a marca e uma frase curta, no alto à esquerda. */
    brand?: ReactNode;
    /** Só no `footer`: as colunas de links, cada uma com título. Os itens são `SidebarItem` (`id`, `label`, `href`, `render`). */
    links?: SectionFooterGroup[];
    /** Só no `footer` (15/10/2026): `"columns"` (o padrão, o rodapé de site grande) ou `"inline"` — UMA linha centrada, como
     *  o rodapé da página inicial da referência: a frase legal, os links (sem os títulos das colunas) e o que vier dentro
     *  (os ícones sociais). A marca não entra. */
    layout?: "columns" | "inline";
    /** Só no `footer`: a linha de baixo — direitos, termos, privacidade. */
    legal?: ReactNode;
    /** No `footer` e no `hero`: até onde o miolo cresce, pela escala do `Container`. Padrão: `xl`. */
    maxWidth?: ContainerSize;
    /** Só no `footer`: o nome da navegação do rodapé para o leitor de tela. Padrão: `"Footer"`. */
    navLabel?: string;
    /** No `hero`: o título da abertura. Nas outras variações, um texto aqui é o atributo `title` do HTML, como antes. */
    title?: ReactNode;
    /** Só no `hero`: a etiqueta do título. Padrão: `"h1"` — a abertura é o começo da página. */
    titleAs?: "h1" | "h2";
    /** Só no `hero`: a sobrelinha, acima do título — um selo, uma frase curta, um link para o que mudou. */
    eyebrow?: ReactNode;
    /** Só no `hero`: o texto abaixo do título. */
    description?: ReactNode;
    /** Só no `hero`: os botões, ou o campo de e-mail com o botão. */
    actions?: ReactNode;
    /** Só no `hero`: a imagem, ou a peça que prova o que o texto diz. Com `align="start"`, fica ao lado do texto a partir de 1024. */
    media?: ReactNode;
    /** Só no `hero`: `"start"` (o padrão; o texto à esquerda e a imagem ao lado) ou `"center"` (tudo centrado, a imagem embaixo). */
    align?: "start" | "center";
    /** O lote 152 (só com `variant="hero"`): ao carregar, o texto sobe em ordem de leitura — o selo, o título, a descrição,
     *  as ações — e a imagem sobe depois, atrás dele, e assenta de uma leve inclinação 3D (o lote 153). Com menos movimento,
     *  aparece parado. */
    reveal?: boolean;
}
/**
 * A faixa de ponta a ponta de uma página de site (GAR-04): `<section>` com fundo e respiro de site.
 * O conteúdo vai dentro de um `Container`. Dê um nome à faixa (`aria-labelledby` no título dela)
 * quando ela for uma região que o leitor de tela deva listar.
 */
export declare function Section({ surface, spacing, theme, variant, brand, links, legal, layout, maxWidth, navLabel, title, titleAs: Titulo, eyebrow, description, actions, media, align, reveal, children, className, ...props }: SectionProps): React.JSX.Element;
export type KPIDirection = "up" | "down" | "flat";
export type KPITone = "success" | "danger" | "neutral";
export type KPIVariant = "card" | "plain" | "brand";
/** Uma barra do `KPI` (o site B): o nome curto ("Jun"), o valor dito na leitura ("$48.2k") e o número que dá a altura. */
export interface KPIBar {
    label: string;
    value: ReactNode;
    amount: number;
}
export interface KPIProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    label: ReactNode;
    value: ReactNode;
    /** A mudança, como texto do domínio ("+8% no mês"). */
    trend?: ReactNode;
    /** Para onde foi. Desenha a seta, pinta a tendência e diz a palavra ao leitor de tela. */
    direction?: KPIDirection;
    /** A cor da tendência. Padrão: alta = `success`, baixa = `danger`, estável = `neutral`. */
    tone?: KPITone;
    /** A palavra que o leitor de tela ouve antes da tendência. Padrão em inglês: "Up", "Down", "No change". */
    directionLabel?: string;
    /** `plain` tira a caixa: o número dentro de um cartão que já existe. `brand` (o site B, 0.54.0) é o cartão AMARELO, com
     *  a tinta e a sombra média. */
    variant?: KPIVariant;
    /** As barras embaixo do número (o site B, 0.54.0): cada uma é um botão de opção nativo; a escolhida fica branca no
     *  `brand` (na cor do texto, fora dele) e a leitura diz o nome e o valor dela. */
    bars?: KPIBar[];
    /** A barra que começa escolhida (o índice). Padrão: a última. Dois `KPI` com o mesmo título E as mesmas barras na
     *  mesma página precisam de `id` diferentes, para cada um guardar a sua barra. */
    defaultBar?: number;
    /** Contar do zero ao aparecer (o lote 151, a faixa de números): antes de ficar à vista, os algarismos em zero; na
     *  primeira vez que aparece, o número sobe `--space-2` e rola até o valor. Vários lado a lado começam um depois do outro.
     *  Só com o valor em texto ou número. O leitor de tela ouve sempre o valor; com menos movimento, o valor parado. */
    countUp?: boolean;
}
export declare function KPI({ label, value, trend, direction, tone, directionLabel, variant, bars, defaultBar, countUp, className, ...props }: KPIProps): React.JSX.Element;
export type DataListLayout = "auto" | "stacked" | "inline";
export declare function DataList({ items, layout }: {
    items: Array<{
        term: ReactNode;
        value: ReactNode;
    }>;
    layout?: DataListLayout;
}): React.JSX.Element;
export type TimelineVariant = "default" | "ring" | "latest" | "time" | "contrast";
export type TimelineTone = "neutral" | "primary" | "info" | "success" | "warning" | "danger";
export interface TimelineItem {
    title: ReactNode;
    description?: ReactNode;
    time?: ReactNode;
    /** O glifo numa moldura redonda de 40, no lugar do ponto (um `<Icon name="check"/>`). */
    icon?: ReactNode;
    /** A cor da moldura, com o vocabulário do `Badge`. Sem `icon`, não faz nada. Padrão: `neutral`. */
    tone?: TimelineTone;
    /** O que vai à DIREITA do título: um valor, um selo. */
    trailing?: ReactNode;
    /** O que aconteceu entre este item e o próximo ("6 dias depois"), ao lado da linha. No último item não aparece. */
    between?: ReactNode;
}
export declare function Timeline({ items, variant }: {
    items: TimelineItem[];
    variant?: TimelineVariant;
}): React.JSX.Element;
export declare function Prose({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
export type TypographyType = "body" | "body-sm" | "body-xs" | "code" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
export type TypographyColor = "default" | "muted";
export type TypographyWeight = "normal" | "medium" | "semibold" | "bold" | "extrabold";
export type TypographyAlign = "start" | "center" | "end" | "justify";
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type ParagraphSize = "base" | "sm" | "xs";
/** A cor do texto com o NOME do nativo (DOC-11, os mesmos nomes na web e no nativo). `link` é o amarelo
 *  de ESCREVER (legível nos dois temas); `primary` é o de PREENCHER, e no tema claro quase some — como no
 *  nativo. As cores de estado são o par `-400` (ADR-0061). Vence o `color` quando os dois vêm. */
export type TypographyTone = "default" | "muted" | "subtle" | "primary" | "link" | "danger" | "success" | "warning" | "info";
interface TypographyBase {
    align?: TypographyAlign;
    color?: TypographyColor;
    tone?: TypographyTone;
    weight?: TypographyWeight;
    truncate?: boolean;
    /** GAR-16 (0.28.0): algarismos da mesma largura — para número que alinha em coluna (preço, ano,
     *  ficha técnica) ou que muda na tela. Desligado por padrão: no texto corrido o "1" estreito é o certo. */
    numeric?: boolean;
}
export type TextFont = "ui" | "code" | "heading";
export type TextLeading = "none" | "tight" | "normal" | "relaxed";
export type TextTracking = "tight" | "normal" | "wide" | "wider" | "widest";
export type TextAlign = TypographyAlign | "auto" | "left" | "right";
export interface TextProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color">, RefAttributes<HTMLSpanElement>, Omit<TypographyBase, "align"> {
    type?: TypographyType;
    /** `auto` é o padrão (nenhuma classe); `left` e `right` são o lado da tela, como no nativo; `start` e `end` seguem a escrita. */
    align?: TextAlign;
    font?: TextFont;
    leading?: TextLeading;
    italic?: boolean;
    tracking?: TextTracking;
    /** O BRILHO DE "TRABALHANDO" (o lote 124; de volta no lote 142): uma faixa de luz passa pelas palavras enquanto algo
     *  trabalha ("Gerando o resumo"). A letra fora da faixa é a do texto de apoio. Marca o texto como ocupado
     *  (`aria-busy`). Para um texto curto, de uma linha. Com menos movimento, para. */
    shimmer?: boolean;
}
export declare function Text({ type, align, color, tone, weight, truncate, numeric, font, leading, italic, tracking, shimmer, className, ...props }: TextProps): React.JSX.Element;
export interface HeadingProps extends Omit<HTMLAttributes<HTMLHeadingElement>, "color">, RefAttributes<HTMLHeadingElement>, TypographyBase {
    level?: HeadingLevel;
}
export declare function Heading({ level, align, color, tone, weight, truncate, numeric, className, ...props }: HeadingProps): React.JSX.Element;
export interface ParagraphProps extends Omit<HTMLAttributes<HTMLParagraphElement>, "color">, RefAttributes<HTMLParagraphElement>, TypographyBase {
    size?: ParagraphSize;
}
export declare function Paragraph({ size, align, color, tone, weight, truncate, numeric, className, ...props }: ParagraphProps): React.JSX.Element;
export interface CodeProps extends Omit<HTMLAttributes<HTMLElement>, "color">, RefAttributes<HTMLElement>, TypographyBase {
}
export declare function Code({ align, color, tone, weight, truncate, numeric, className, ...props }: CodeProps): React.JSX.Element;
export type BadgeEmphasis = "soft" | "solid" | "outline" | "flat";
export type BadgeSize = "xs" | "sm" | "md" | "lg";
export type BadgePlacement = "top-end" | "top-start" | "bottom-end" | "bottom-start";
export type BadgeFit = "auto" | "content";
export declare function formatBadgeCount(count: number, max?: number): string;
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, RefAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    /** A cor, com o NOME do nativo (DOC-11, 0.32.0: os mesmos nomes na web e no nativo). É o mesmo
     *  eixo do `variant`, e vence quando os dois vêm. */
    tone?: BadgeVariant;
    /** `soft` é o tom de sempre; `solid` preenche com o acento; `outline` é só contorno; `flat` (15/10/2026) é o tom de
     *  sempre SEM a linha em volta, como o selo da referência (que chamava essa forma de `flat`). */
    emphasis?: BadgeEmphasis;
    size?: BadgeSize;
    /** Ponto de estado antes do texto. Sozinho num `anchor`, ele É o badge. */
    dot?: boolean;
    leading?: ReactNode;
    trailing?: ReactNode;
    /** Foto redonda no início — o selo com imagem da referência. */
    image?: string;
    imageAlt?: string;
    /** Conteúdo numérico. Passa por `max` e some em zero, salvo `showZero`. */
    count?: number;
    max?: number;
    showZero?: boolean;
    /** `content`: do tamanho do texto mesmo numa coluna. Padrão `auto`, que segue o recipiente. */
    fit?: BadgeFit;
    /** Liga o modo SOBREPOSTO e escolhe o canto. `children` passa a ser o que se decora. */
    anchor?: BadgePlacement;
    /** `circle` recolhe o canto em 14% — é a sobreposição circular da referência, para avatar redondo. */
    anchorShape?: "square" | "circle";
    /** Esconde sem tirar o filho do lugar. */
    invisible?: boolean;
    /** Conteúdo do badge no modo sobreposto (no modo chip, quem manda é `children`).
     *  Chama-se assim, e não `content`, porque este colide com o atributo HTML de mesmo nome. */
    badgeContent?: ReactNode;
    /** O fio (ADR-0086, 28/10/2026): em volta do selo que não é cheio, o tom a 30%, por dentro. É linha — a exceção
     *  nomeada à ADR-0072, só quando o app escolhe. Escreve `data-ring`; o mesmo atributo num contêiner vale para os selos
     *  de dentro, e `ring={false}` tira um deles. No `solid`, não desenha nada. */
    ring?: boolean;
}
export declare function Badge({ variant: variantProp, tone, emphasis, size: sizeProp, dot, leading, trailing, image, imageAlt, count, max, showZero, fit, anchor, anchorShape, invisible, badgeContent, ring, children, className, ...props }: BadgeProps): React.JSX.Element;
/** `Chip` é outro nome do `Badge` (GAR-20, 19/10/2026): o nome que a referência dá à mesma peça. Igual em tudo. */
export type ChipProps = BadgeProps;
/** `Chip` é outro nome do `Badge` (GAR-20, 19/10/2026): o nome que a referência dá à mesma peça. Igual em tudo. */
export declare function Chip(props: BadgeProps): React.JSX.Element;
/** O tom da barra: a mesma lista fechada do `ButtonTone`. Pausado é `neutral`; falha é `danger`. */
export type ProgressTone = "brand" | "neutral" | "success" | "warning" | "danger" | "info";
export interface ProgressProps {
    /** 0 a 100; fora disso é grampeado. **Sem `value`, a barra é indeterminada** (AN-07): o total
     *  ainda não se sabe, e um pedaço corre pelo trilho, no lugar de um 0% que parece parado. */
    value?: number;
    /** O nome que o leitor de tela anuncia. Não aparece. */
    label?: string;
    /** O texto de apoio, no alto à direita — a saída de texto da barra de progresso da referência: velocidade, tempo
     *  que falta, bytes. Em texto, vai junto no `aria-valuetext`. */
    detail?: ReactNode;
    tone?: ProgressTone;
    /** 0.32.0: o rótulo À MOSTRA, no alto à esquerda (o da barra da referência). Sem ele, o `label` só
     *  nomeia a barra para o leitor de tela, como sempre. */
    showLabel?: boolean;
    /** 0.32.0: o valor ("60%") no alto à direita, quando não há `detail`. */
    showValue?: boolean;
    /** A espessura do trilho: sm 4, md 8, lg 12 — os da referência. */
    size?: ProgressSize;
    className?: string;
}
export type ProgressSize = "sm" | "md" | "lg";
export declare function Progress({ value, label, detail, tone, showLabel, showValue, size, className }: ProgressProps): React.JSX.Element;
export type SkeletonAnimation = "pulse" | "none";
export type SkeletonRadius = "sm" | "control" | "card";
export interface SkeletonProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    animation?: SkeletonAnimation;
    /** A largura, numa medida de CSS (`"60%"`, `"3rem"`). Padrão: a largura disponível. */
    width?: string;
    /** A altura, numa medida de CSS (`"0.875rem"`, `"var(--space-12)"`). Padrão: a do CSS (uma linha de texto). */
    height?: string;
    /** O canto: `sm` (o de sempre), `control` (a cápsula) ou `card` (o canto do cartão). */
    radius?: SkeletonRadius;
    /** `false` troca a caixa pelo conteúdo de verdade (`children`). Padrão: `true`, a caixa. */
    isLoading?: boolean;
}
export declare function Skeleton({ animation, width, height, radius, isLoading, className, style, children, ...props }: SkeletonProps): React.JSX.Element;
export declare function AvatarGroup({ children, max, total, label, size, className }: {
    children: ReactNode;
    max?: number;
    total?: number;
    label?: string;
    size?: Responsive<AvatarSize>;
    className?: string;
}): React.JSX.Element;
export declare function LogStream({ lines }: {
    lines: Array<{
        time?: string;
        level?: string;
        text: string;
    }>;
}): React.JSX.Element;
export declare function MediaPlayerShell({ children, className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
export interface HeaderProps extends HTMLAttributes<HTMLElement>, RefAttributes<HTMLElement> {
    /** A pele: `floating` (caixa solta), `flush` (encostada, o fundo da página) ou `pill` (cápsula). */
    variant?: HeaderVariant;
    /** A marca. No `AppShell`, é aqui que entra também o botão que abre a lateral. */
    brand?: ReactNode;
    /** Só na `flush` (B-07): a linha embaixo da barra. */
    divider?: boolean;
    /** Só na `flush` (o lote 130, 01/12/2026 — o mesmo nome e os mesmos valores do nativo, R-02): o recuo dos lados. `bar` (20, o
     *  de sempre), `page` (16, o recuo do conteúdo, para o título alinhar com o texto embaixo) ou `none` (a barra que já vai dentro
     *  de um conteúdo com recuo). */
    inset?: HeaderInset;
    /**
     * Os links do site (GAR-01) — a mesma lista do `Sidebar` e do `BottomNav`. No celular (abaixo
     * de 768) eles saem da barra e entram no painel do botão de menu.
     */
    items?: SidebarItem[];
    /** O `id` do item da página atual: ganha `aria-current="page"` e a cor de destaque. */
    current?: string;
    /** O que fica do lado direito: busca, botão de ação, conta. Fica na barra também no celular. */
    actions?: ReactNode;
    /** Até onde o miolo da barra cresce, pela escala do `Container` (`sm` 640 … `2xl` 1536, `full`). Na `pill` (o site B,
     *  30/10/2026), a cápsula passa a ser o miolo, da largura do `Container`, e não do conteúdo. */
    maxWidth?: ContainerSize;
    /**
     * Onde ficam os links (14/10/2026): `"end"` (o padrão) logo antes das ações, na outra ponta da marca; `"start"`
     * colados na marca, com as ações na outra ponta — a página inicial da referência. O nome é o `justify` do
     * conteúdo da barra dela.
     */
    itemsJustify?: "start" | "end";
    /**
     * A altura (15/10/2026): `"md"` (o padrão, 64 — a do guia de barra da referência) ou `"sm"` (56, a do topo da página
     * inicial dela), com 6 entre as ações em vez de 8.
     */
    size?: "md" | "sm";
    /**
     * Na `flush` (15/10/2026) e na `pill` (o site B, 30/10/2026): o fundo transparente que EMBAÇA o que passa por baixo,
     * como o topo da página inicial da referência. Quem pede menos transparência no sistema, ou o navegador sem desfoque,
     * recebe o fundo cheio.
     */
    blurred?: boolean;
    /** O que entra no MENU DO CELULAR, embaixo dos links (15/10/2026): o GitHub, a conta. Na barra larga não aparece. */
    menuActions?: ReactNode;
    /** O nome da navegação para o leitor de tela. Padrão: `"Main"`. */
    navLabel?: string;
    /** O nome do botão de menu do celular. Padrão: `"Menu"`. */
    menuLabel?: string;
    /** O `id` do painel do celular. Padrão: `"aurea-header-menu"`. Troque só se a página tiver dois cabeçalhos de site. */
    menuId?: string;
    /**
     * A SEGUNDA LINHA (lote T, 17/10/2026): as áreas do site, cada uma com o ícone, como a linha das áreas da documentação da
     * referência. A atual (`currentTab`) ganha `aria-current="page"` e o traço embaixo. Fica por último na ordem do Tab.
     */
    tabs?: HeaderTab[];
    /** O `id` da área atual da segunda linha. */
    currentTab?: string;
    /** O nome da segunda linha para o leitor de tela. Padrão: `"Sections"`. */
    tabsLabel?: string;
    /** O que fica na PONTA da segunda linha, do lado oposto das áreas (bloco 1, o 5-A — 23/10/2026): a chave Web | Native
     *  da documentação da referência. Some abaixo de 768, como lá. Sem `tabs`, não aparece. */
    tabsEnd?: ReactNode;
}
/** Uma área da segunda linha do `Header`: o nome, o endereço e, se quiser, o ícone (o desenho que o app passa). */
export interface HeaderTab {
    id: string;
    label: ReactNode;
    href?: string;
    icon?: ReactNode;
    render?: SidebarItem["render"];
}
/** O recuo dos lados do `Header` `flush`: o mesmo do `AureaHeaderInset` do nativo. */
export type HeaderInset = "bar" | "page" | "none";
export declare function Header({ variant, divider, inset, brand, items, current, actions, maxWidth, itemsJustify, size, blurred, menuActions, navLabel, menuLabel, menuId, tabs, currentTab, tabsLabel, tabsEnd, children, className, ...props }: HeaderProps): React.JSX.Element;
/** @deprecated `Topbar` é o nome antigo do `Header` (07/10/2026). Continua funcionando, igual; use `Header`. */
export declare function Topbar(props: HeaderProps): React.JSX.Element;
export declare function Kbd({ children, className, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement>): React.JSX.Element;
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, RefAttributes<HTMLTextAreaElement> {
    size?: Responsive<FieldSize>;
    /** 0.32.0, a da referência: `secondary` é o fundo neutro, para o campo dentro de um cartão. */
    variant?: FieldVariant;
}
export declare const Textarea: React.ForwardRefExoticComponent<Omit<TextareaProps, "ref"> & RefAttributes<HTMLTextAreaElement>>;
export type ControlAlign = "center" | "start";
export declare function Checkbox({ label, labelHidden, description, size, variant, tone, indeterminate, align, ref, className, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & RefAttributes<HTMLInputElement> & {
    label: ReactNode;
    labelHidden?: boolean;
    description?: ReactNode;
    size?: Responsive<FieldSize>;
    variant?: "default" | "pill";
    tone?: "success";
    /** Onde a marca fica na altura do texto. O mesmo nome do nativo. */
    align?: ControlAlign;
    /** O meio-marcado: o "selecionar todos" com só parte escolhida. Desenha o tracinho e o leitor de tela diz "misto".
     *  O app controla: o clique marca ou desmarca o campo, e o app decide se ele continua meio-marcado. */
    indeterminate?: boolean;
}): React.JSX.Element;
export declare function Radio({ label, labelHidden, description, size, align, className, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & RefAttributes<HTMLInputElement> & {
    label: ReactNode;
    labelHidden?: boolean;
    description?: ReactNode;
    size?: Responsive<FieldSize>;
    /** Onde a marca fica na altura do texto. O mesmo nome do nativo. */
    align?: ControlAlign;
}): React.JSX.Element;
export declare function Switch({ label, labelHidden, description, indicatorPlacement, size, align, className, onChange, onCheckedChange, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & RefAttributes<HTMLInputElement> & {
    label: ReactNode;
    labelHidden?: boolean;
    description?: ReactNode;
    indicatorPlacement?: "start" | "end";
    size?: Responsive<FieldSize>;
    onCheckedChange?: (checked: boolean) => void;
    /** Onde a chave fica na altura do texto. O mesmo nome do nativo. */
    align?: ControlAlign;
}): React.JSX.Element;
export type RangeOrientation = "horizontal" | "vertical";
export declare function Range({ orientation, className, ...props }: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> & {
    orientation?: Responsive<RangeOrientation>;
}): React.JSX.Element;
export type FieldSize = Extract<ComponentSize, "sm" | "md" | "lg">;
export type FieldVariant = "primary" | "secondary";
export declare function Label({ htmlFor, trailing, className, children, ...props }: HTMLAttributes<HTMLLabelElement> & RefAttributes<HTMLLabelElement> & {
    htmlFor?: string;
    /** O que vai na outra ponta do rótulo. */
    trailing?: ReactNode;
}): React.JSX.Element;
export type AddonSide = "start" | "end";
export type AddonLayout = "inline" | "block";
export declare function InputGroup({ className, children, width, style, disabled, size, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    width?: string;
    /** O campo e os botões de dentro indisponíveis (o lote 135, o nome do nativo). */
    disabled?: boolean;
    /** O degrau do campo de dentro, `sm`, `md` ou `lg` (o lote 135, o nome do nativo). */
    size?: Responsive<FieldSize>;
}): React.JSX.Element;
export declare function InputGroupAddon({ side, layout, className, children, ...props }: HTMLAttributes<HTMLSpanElement> & RefAttributes<HTMLSpanElement> & {
    side?: AddonSide;
    layout?: Responsive<AddonLayout>;
}): React.JSX.Element;
export declare function AspectRatio({ ratio, className, style, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    ratio?: number;
}): React.JSX.Element;
export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, RefAttributes<HTMLAnchorElement> {
    /** Abre noutra aba e mostra a seta. */
    external?: boolean;
    /** O aviso que o leitor de tela ouve num link `external`. Padrão: "(opens in a new tab)". */
    externalLabel?: string;
    /** Não navega: sai sem `href` e com `aria-disabled`. */
    disabled?: boolean;
}
export declare function Link({ external, externalLabel, disabled, href, target, rel, className, children, ...props }: LinkProps): React.JSX.Element;
export type ColorSwatchSize = "xs" | "sm" | "md" | "lg" | "xl";
export interface ColorSwatchProps extends HTMLAttributes<HTMLSpanElement>, RefAttributes<HTMLSpanElement> {
    /** Qualquer cor do CSS: `#f0c200`, `oklch(…)`, `var(--primary)`. */
    color: string;
    size?: ColorSwatchSize;
    /** O nome que o leitor de tela anuncia ("Amarelo Aurea"). Sem ele, o valor da cor. */
    label?: string;
}
export interface ColorSwatchOption {
    color: string;
    label?: string;
    /** Esta cor não se escolhe (as outras sim). */
    disabled?: boolean;
}
/** O que as duas formas têm em comum: a escala. (É a base que o leitor da API segue em `base & (a | b)`.) */
export interface ColorSwatchBase {
    size?: ColorSwatchSize;
}
export interface ColorSwatchPickerProps {
    /** As cores para escolher — `"#0485f7"` ou `{color, label}`. É o que faz da amostra um grupo de escolha. */
    options: readonly (string | ColorSwatchOption)[];
    /** O nome do grupo no formulário, e o que faz das amostras UM grupo (as setas andam entre elas). */
    name: string;
    /** O nome do grupo para o leitor de tela ("Cor de destaque"). */
    label: string;
    value?: string;
    defaultValue?: string;
    /** O evento do navegador, como no `Radio`: `event.target.value` é a cor escolhida. */
    onChange?: React.ChangeEventHandler<HTMLInputElement>;
    /** `"grid"` (o padrão: em linha, quebrando) ou `"stack"` (em coluna), como na referência. */
    layout?: "grid" | "stack";
    /** A marca da escolhida, no lugar do "visto" (um `<Icon>`, por exemplo). Ela ganha a tinta que contrasta. */
    indicator?: ReactNode;
    /** O nome de cada cor embaixo dela (o `label` da opção; sem ele, o código), como a escolha de tema da referência. */
    showLabels?: boolean;
    size?: ColorSwatchSize;
    disabled?: boolean;
    id?: string;
    className?: string;
}
export declare function ColorSwatch(props: ColorSwatchBase & (ColorSwatchProps | ColorSwatchPickerProps)): React.JSX.Element;
export type ProgressCircleSize = "sm" | "md" | "lg";
export interface ProgressCircleProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    /** De `min` a `max`. Sem ele, o círculo gira. */
    value?: number;
    min?: number;
    max?: number;
    size?: ProgressCircleSize;
    tone?: ProgressTone;
    /** O nome que o leitor de tela anuncia ("Enviando o arquivo"). */
    label: string;
}
export declare function ProgressCircle({ value, min, max, size, tone, label, className, ...props }: ProgressCircleProps): React.JSX.Element;
export {};
