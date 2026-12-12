import React, { type ButtonHTMLAttributes, type HTMLAttributes, type ReactElement, type RefAttributes } from "react";
import { type Orientation, type Responsive } from "./pure.js";
import { type IconName, type AureaIcon } from "./system.js";
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "outline" | "ghost" | "primary-outline" | "primary-ghost" | "danger" | "danger-outline" | "danger-ghost" | "link" | "link-primary" | "link-danger" | "nav" | "danger-soft";
export type ButtonAppearance = "solid" | "outline" | "ghost" | "link" | "nav" | "soft";
export type ButtonTone = "neutral" | "brand" | "danger" | "success" | "warning" | "info";
export type ComponentSize = "xs" | "sm" | "md" | "lg" | "xl";
/** Resolve os dois eixos (ou o atalho) na classe que o core pinta. Exportada porque o teste
 *  cobra a matriz inteira, e porque quem monta um botão à mão precisa da mesma conta.
 *
 *  Não há degradação: toda célula dos dois eixos tem regra própria no core. A versão de
 *  21/08 rebaixava `solid` de success/info para `outline` porque faltava o par de token — o
 *  Victor recusou a degradação silenciosa e mandou consertar a infraestrutura, que é o que
 *  `--success`/`--success-foreground` e os irmãos são. `outline` voltou a ser só uma aparência
 *  que se pede, nunca o que sobra quando a nossa paleta não dá conta. */
export declare function buttonSkin(variant?: ButtonVariant, appearance?: ButtonAppearance, tone?: ButtonTone): string;
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, RefAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    appearance?: ButtonAppearance;
    tone?: ButtonTone;
    size?: Responsive<ComponentSize>;
    loading?: boolean;
    leadingIcon?: AureaIcon;
    trailingIcon?: AureaIcon;
    href?: string;
    fullWidth?: boolean;
    /** O lote 152: o botão nunca fica mais estreito do que já foi — o texto troca (Assinar → Assinado) e a largura fica; o
     *  formulário em volta não anda. Se o texto novo for mais largo, ele cresce com a mola. */
    keepWidth?: boolean;
    /** Menos peso (15/10/2026): a letra apagada e um degrau menor (12 no `sm`) — o botão de ferramenta de um topo de
     *  site, como o "Theme" da referência. A caixa e o fundo são os da aparência escolhida. */
    quiet?: boolean;
    /** O lote 137 (a paridade com o nativo, o mesmo nome): o encaixe LIVRE antes do texto — o logo de um serviço ("Entrar com
     *  …"), uma imagem do app. Vem antes do `leadingIcon`. A Aurea não tinge o que entra: a marca de terceiro tem cor própria. */
    leading?: React.ReactNode;
    /** O mesmo encaixe, depois do texto (depois do `trailingIcon`). */
    trailing?: React.ReactNode;
    /** C-03 (24/09/2026): numa fila (`Cluster`), divide o espaço em partes iguais com os outros botões
     *  que também têm `grow`. O `fullWidth` não serve ali: ele pede a linha inteira. */
    grow?: boolean;
    /** M-01 (25/09/2026): o elemento que o botão desenha no lugar do `<button>`/`<a>` — o link do
     *  roteador do app, por exemplo: `render={<Link href="/relatorios" />}`. O elemento recebe a pele,
     *  o conteúdo (ícones, texto, atalho) e os atributos do botão; o destino é dele. Desativado ou
     *  carregando, o clique é BARRADO também nele, como no link desativado (AUD-0004). */
    render?: ReactElement;
    /** C-13 (24/09/2026): atributos de LINK, que só valem com `href` — sem ele são ignorados. Antes
     *  chegavam ao `<a>` em tempo de execução, mas o tipo não os aceitava, e `target="_blank"` não
     *  compilava. */
    target?: React.HTMLAttributeAnchorTarget;
    rel?: string;
    download?: boolean | string;
    /** O atalho, à mostra e anunciado. Texto: uma caixinha só ("⌘K"). LISTA (15/10/2026): uma caixinha por tecla, como
     *  a busca da referência (`["Ctrl", "K"]`), e o leitor de tela recebe a combinação (`Control+K`). */
    kbd?: string | readonly string[];
    /** DOC-11 (16/11/2026): o toque, com o mesmo nome do nativo e da referência. O `onClick` continua valendo, como apelido;
     *  com os dois, rodam os dois, o `onPress` primeiro. O evento é o do clique (também pelo Enter e pelo Espaço). */
    onPress?: (e: React.MouseEvent<HTMLButtonElement>) => void;
    /**
     * GAR-14 (0.28.0): o botão COMPARTILHA. Ele pergunta ao navegador se sabe compartilhar este link
     * (`navigator.canShare`) — detectar o recurso, e não adivinhar o aparelho, é o padrão da web. Sabe
     * (celular; Chrome, Edge e Safari no computador): abre a janela do aparelho, e cancelar não é erro.
     * Não sabe: copia o link e mostra "Link copiado" preso ao botão, com a medida dele. A cópia falhou:
     * avisa e mostra o link selecionado. O aviso fala com o leitor de tela nos dois casos.
     * Sem `url`, é o endereço da página. O aviso precisa do `AureaProvider` (ou do `aurea.js` na página).
     * Só vale no `<button>`: com `href` ou `render`, é ignorado.
     */
    share?: ButtonShareData;
    /** O brilho (ADR-0086, 28/10/2026): no botão principal (`primary`), uma sombra difusa embaixo, na cor dele a 40%. É
     *  acabamento que o app escolhe; o foco continua o anel. Escreve `data-glow` — o mesmo atributo num contêiner vale para
     *  os botões de dentro, e `glow={false}` tira um deles. Nos outros botões, não desenha nada. */
    glow?: boolean;
    /** O fio (ADR-0086): em volta do botão de fundo suave (`soft` e de contorno), o tom a 30%, por dentro. É linha — a
     *  exceção nomeada à ADR-0072, só quando o app escolhe. Escreve `data-ring`, com a mesma regra do contêiner. */
    ring?: boolean;
    /** SEGURAR PARA CONFIRMAR (o lote 124): o botão só age depois de segurado — mouse, dedo, Espaço ou Enter. Ele enche
     *  enquanto a pessoa segura; soltar antes volta e balança. No fim, chama esta função (o clique, sozinho, não faz nada).
     *  O texto depois de confirmar é do app: troque o `children` (e o `leadingIcon` para `check`, que se desenha). */
    onHoldConfirm?: () => void;
    /** Quanto tempo segurar, em ms. Padrão: 1200. */
    holdDuration?: number;
    /** O estado confirmado, controlado: `false` esvazia o botão de novo. Sem ele, o botão confirma uma vez só. */
    holdConfirmed?: boolean;
    /** O TEXTO DO OCUPADO (o lote 149), o mesmo do nativo. Sem ele, o texto fica, como sempre. Com um texto, ele toma o lugar
     *  do `children` enquanto o botão está ocupado ("Salvando…"): só as letras que mudam sobem, e a largura acompanha com a
     *  mola. `false`: o texto sai e o botão VIRA UM CÍRCULO, só com a rodinha (a largura vai à altura, com a mola); o leitor de
     *  tela continua ouvindo o nome do botão. Sem efeito com `fullWidth` e `grow`, que pedem a largura. */
    loadingText?: string | false;
}
/** O que o `Button share` compartilha (GAR-14). Os nomes são os do `navigator.share` da web. */
export interface ButtonShareData {
    url?: string;
    title?: string;
    text?: string;
}
export declare const Button: React.ForwardRefExoticComponent<Omit<ButtonProps, "ref"> & RefAttributes<HTMLButtonElement>>;
interface ToggleBase {
    pressed?: boolean;
    defaultPressed?: boolean;
    onPressedChange?: (pressed: boolean) => void; /** O que identifica este toggle DENTRO de um ToggleGroup — sem ele o grupo não sabe qual botão
     *  mudou, e a composição fica bonita e morta. Solto, não faz diferença nenhuma. */
    value?: string;
    icon?: IconName;
    /** `xl` (o site B, 0.54.0 — as marcas do menu do celular, aprovado pela bancada em 01/11/2026): o botão de 50, o `xl` do `Button`. */
    size?: Responsive<Extract<ComponentSize, "sm" | "md" | "lg" | "xl">>;
    disabled?: boolean;
    id?: string;
    className?: string;
    /** 0.32.0, o `ToggleButton` da referência: `default` com o fundo neutro (o padrão), `ghost` sem fundo
     *  (o desenho de até a 0.31.0). O ligado é o idioma "selecionado" da Aurea nos dois. */
    variant?: ToggleVariant;
    /** A cor do LIGADO (ADR-0084, 27/10/2026): `brand` — o amarelo do botão primário, o padrão —, `neutral` (o cinza) ou
     *  `contrast` (o grafite, invertido). Dentro de um `ToggleGroup` ou de um `Toolbar` com `pressedStyle`, o do botão vale. */
    pressedStyle?: TogglePressedStyle;
    /** A ÁREA (o site B, 0.54.0 — aprovada pela bancada em 01/11/2026): o toggle em volta de um bloco (uma miniatura, um ícone
     *  com o nome). `true` ocupa a largura; `"pill"` fica do tamanho do conteúdo, em cápsula. Com `variant="ghost"`, sem fundo;
     *  com o `default`, o fundo cinza e, ligada, o amarelo cheio. */
    area?: boolean | "pill";
}
export type ToggleVariant = "default" | "ghost";
/** As três cores do ligado aprovadas pelo Victor em 26/10/2026 (A cinza, B grafite, C amarelo — o padrão). */
export type TogglePressedStyle = "neutral" | "contrast" | "brand";
type ToggleChildren = Exclude<React.ReactNode, boolean | null | undefined>;
export type ToggleProps = ToggleBase & ({
    children: ToggleChildren;
    label?: string;
} | {
    children?: never;
    label: string;
});
export declare function Toggle({ pressed, defaultPressed, onPressedChange, value, icon, label, size: sizePedido, disabled, id, className, children, variant, pressedStyle, area }: ToggleProps): React.JSX.Element;
export interface IconButtonProps extends Omit<ButtonProps, "children" | "onHoldConfirm" | "holdDuration" | "holdConfirmed" | "loadingText" | "leading" | "trailing" | "keepWidth"> {
    label: string;
    icon: AureaIcon;
}
export declare const IconButton: React.ForwardRefExoticComponent<Omit<IconButtonProps, "ref"> & RefAttributes<HTMLButtonElement>>;
export interface CloseButtonProps extends Omit<ButtonProps, "onHoldConfirm" | "holdDuration" | "holdConfirmed" | "loadingText" | "quiet" | "variant" | "appearance" | "tone" | "size" | "loading" | "leadingIcon" | "trailingIcon" | "leading" | "trailing" | "href" | "target" | "rel" | "download" | "render" | "kbd" | "fullWidth" | "grow" | "share" | "glow" | "ring" | "keepWidth"> {
    /** O nome que o leitor de tela anuncia. Padrão: a frase `close` ("Close"/"Fechar"). */
    label?: string;
}
export declare const CloseButton: React.ForwardRefExoticComponent<Omit<CloseButtonProps, "ref"> & RefAttributes<HTMLButtonElement>>;
export interface ThemeToggleProps extends Omit<IconButtonProps, "quiet" | "icon" | "label" | "onClick" | "onPress" | "variant" | "appearance" | "tone" | "href" | "target" | "rel" | "download" | "render" | "kbd" | "loading" | "leadingIcon" | "trailingIcon" | "leading" | "trailing" | "fullWidth" | "grow" | "share" | "glow" | "ring"> {
    /** `"light-dark"` (o padrão): o botão que alterna. `"light-dark-system"` (15/10/2026): a chave de três posições do
     *  topo da referência — claro, escuro e sistema (seguir o do computador, e mudar junto). */
    mode?: "light-dark" | "light-dark-system";
    /** A TROCA QUE ATRAVESSA A TELA (o lote 124): `"reveal"` (o padrão) — o tema novo nasce do botão e se abre em círculo
     *  pela página inteira; `"eclipse"` — ele atravessa a tela da esquerda para a direita, como a lua passando na frente do
     *  sol; `"none"` — troca de uma vez, como antes. Usa a transição de página do navegador; onde ela não existe, ou com
     *  menos movimento, a troca é de uma vez. Só no botão que alterna. */
    transition?: "reveal" | "eclipse" | "none";
}
export declare const ThemeToggle: React.ForwardRefExoticComponent<Omit<ThemeToggleProps, "ref"> & RefAttributes<HTMLButtonElement>>;
export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    label?: string;
    orientation?: Responsive<Orientation>;
    /** O desenho de todos os botões de dentro; cada um pode trocar o seu. */
    variant?: ButtonVariant;
    /** O tamanho de todos os botões de dentro; cada um pode trocar o seu. */
    size?: Responsive<ComponentSize>;
    /** Ocupa a largura do pai, e os botões repartem em partes iguais. */
    fullWidth?: boolean;
    /** Desliga todos os botões de dentro. */
    disabled?: boolean;
    /** Botões soltos (cápsulas com vão de 4), em vez de colados. */
    detached?: boolean;
}
export declare function ButtonGroup({ label, orientation, variant, size, fullWidth, disabled, detached, className, ref: deFora, onPointerOver, onPointerLeave, ...props }: ButtonGroupProps): React.JSX.Element;
export declare function Toolbar({ orientation, label, className, pressedStyle, tone, children, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    orientation?: Responsive<Orientation>;
    label?: string;
    pressedStyle?: TogglePressedStyle;
    /** `brand`: a barra amarela da seleção em lote ("3 selected", "Clear", "Remove"), com os botões brancos. */
    tone?: "default" | "brand";
}): React.JSX.Element;
export declare function ToolbarGroup({ label, className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    label?: string;
}): React.JSX.Element;
export declare function ToolbarSeparator({ className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>): React.JSX.Element;
export interface ToolbarButtonProps extends Omit<ButtonProps, "share" | "onHoldConfirm" | "holdDuration" | "holdConfirmed" | "leading" | "trailing"> {
    /** Ligado ou desligado, anunciado como `aria-pressed`: o botão de uma barra de formatação (negrito, itálico). Era o
     *  `pressed` do `Button`, que saiu no 1.0-A (0.76.0); aqui ele continua, igual. */
    pressed?: boolean;
    /** A cor do ligado (ADR-0084): `brand` (o padrão), `neutral` ou `contrast`. Vale quando o botão está ligado (`aria-pressed`). */
    pressedStyle?: TogglePressedStyle;
}
export declare const ToolbarButton: React.ForwardRefExoticComponent<Omit<ToolbarButtonProps, "ref"> & RefAttributes<HTMLButtonElement>>;
export interface ToggleGroupProps {
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
    multiple?: boolean;
    orientation?: Responsive<Orientation>;
    disabled?: boolean;
    label?: string;
    className?: string;
    children: React.ReactNode;
    /** O tamanho de todos os botões de dentro; cada um pode trocar o seu (valor simples, como o dela). */
    size?: Extract<ComponentSize, "sm" | "md" | "lg" | "xl">;
    /** Ocupa a largura do pai, e os botões repartem em partes iguais. */
    fullWidth?: boolean;
    /** Botões soltos (vão de 4), em vez de colados. */
    detached?: boolean;
    /** A cor do ligado de todos os botões de dentro (ADR-0084): `brand` (o padrão), `neutral` ou `contrast`; cada um pode
     *  trocar a sua. */
    pressedStyle?: TogglePressedStyle;
}
export declare function ToggleGroup({ value, defaultValue, onValueChange, multiple, orientation, disabled, label, className, children, size, fullWidth, detached, pressedStyle }: ToggleGroupProps): React.JSX.Element;
export {};
