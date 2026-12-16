import * as React from "react";
import { type LayoutChangeEvent } from "react-native";
import { type AureaIcon } from "./icon.js";
/** O lado do gatilho onde a camada abre. FÍSICO, como o `OverlaySide` da web. */
export type AureaOverlaySide = "top" | "right" | "bottom" | "left";
type Retangulo = {
    x: number;
    y: number;
    width: number;
    height: number;
};
type Tamanho = {
    width: number;
    height: number;
};
interface Camada {
    aberto: boolean;
    ancora: Retangulo | null;
    tamanho: Tamanho | null;
    fechar: () => void;
    aoMedirPainel: (e: LayoutChangeEvent) => void;
    gatilho: React.ReactElement;
}
/**
 * O gatilho da web é um ELEMENTO (`render={trigger}` no Base UI); aqui ele é clonado com o toque que
 * abre, a REF que mede e o estado `expanded` — o toque do app continua valendo, depois do nosso.
 *
 * ⚠ **A medida vem da ref**, e o `Button` e o `IconButton` da Aurea a levam até o `Pressable` (no
 * React 19 a `ref` é prop). Um gatilho que a engula ainda abre: cai no `currentTarget` do toque e,
 * sem ele, no PONTO do dedo — o painel abre onde a pessoa tocou, em vez de não abrir.
 */
export declare function useCamada(trigger: React.ReactElement, aoFecharTambem?: () => void): Camada;
interface CamadaProps {
    c: Camada;
    side: AureaOverlaySide;
    seta?: boolean;
    menu?: boolean;
    label?: string;
    testID?: string;
    children?: React.ReactNode;
}
/**
 * A entrada é a da referência: o painel nasce invisível, é MEDIDO, vai para o lugar e só então
 * aparece — opacidade de 0 a 1, escala de 0,97 a 1 e um passo de 8 vindo do gatilho, no `durationBase`
 * (a dela é 200; a escala de duração da Aurea tem 180).
 *
 * A SAÍDA SE APAGA (o Victor, 24/11/2026: *"Se apaga rápido"*, como a web — `.menu[data-ending-style]` e
 * `.popover[data-ending-style]`): o painel volta a 0 de opacidade e a 0,97 de escala no `durationFast`, e só então o
 * `Modal` some. Antes, ele sumia na hora. ⚠ **Esperar a animação não pode deixar uma camada invisível prendendo o
 * toque** (o cuidado anotado em outubro): (1) durante a saída nada dentro dela recebe toque (`pointerEvents="none"`);
 * (2) o `Modal` some no fim da animação OU no relógio de garantia (`durationBase`, maior que a saída), o que vier
 * primeiro — se o fim da animação não chegar, o relógio fecha; (3) com "reduzir movimento" (ou sem resposta do
 * sistema), some na hora, como antes; (4) reabrir no meio da saída cancela a saída.
 */
export declare function CamadaPresa({ c, side, seta, menu, label, testID, children }: CamadaProps): React.JSX.Element;
export interface PopoverProps {
    /** O elemento que abre — um `Button`, um `IconButton`. O toque dele continua valendo. */
    trigger: React.ReactElement;
    /** O título: 18 em peso médio, anunciado como cabeçalho. */
    title?: React.ReactNode;
    /** O corpo. Texto solto sai como a descrição da referência: 16, esmaecido. */
    children: React.ReactNode;
    /** O lado do gatilho. Vira sozinho quando não cabe. */
    side?: AureaOverlaySide;
    /** A seta apontando para o gatilho. */
    arrow?: boolean;
    /** Só do nativo, como nos outros sobrepostos: `-fundo` e `-painel` marcam as duas peças. */
    testID?: string;
}
/**
 * A janela pequena presa ao gatilho: abre no toque, fecha no toque fora e no VOLTAR.
 *
 * ⚠ **Sem papel de diálogo**, pela razão medida no `overlays.tsx`: `role="dialog"` não mapeia em
 * plataforma nenhuma. O confinamento do leitor de tela vem do `Modal`, que é uma janela do sistema;
 * o nome vem do título, que é um cabeçalho. No iOS, o gesto de saída do VoiceOver fecha.
 */
export declare function Popover({ trigger, title, children, side, arrow, testID }: PopoverProps): React.JSX.Element;
interface MenuItemBase {
    label: React.ReactNode;
    disabled?: boolean;
    leadingIcon?: AureaIcon;
}
/** Item de ação. `kind` é opcional, como na web. */
export interface MenuActionDef extends MenuItemBase {
    kind?: "item";
    onClick?: () => void;
    /**
     * O item que DESTRÓI dado, com o texto e o toque no tom de perigo — o `danger` do item da
     * referência. A web tem o mesmo campo desde a 0.80.0.
     */
    destructive?: boolean;
}
/** Item que abre um endereço — no aparelho, pelo `Linking`. Sem `disabled`, como na web. */
export interface MenuLinkDef {
    kind: "link";
    label: React.ReactNode;
    leadingIcon?: AureaIcon;
    href: string;
    /** Fechar ao tocar. Padrão `true`, como na web. */
    closeOnClick?: boolean;
}
/** Item que ALTERNA. Controlado (`checked`) ou não (`defaultChecked`). O menu fica aberto. */
export interface MenuCheckboxDef extends MenuItemBase {
    kind: "checkbox";
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}
/** Opções mutuamente exclusivas. Escolher fecha o menu, como a escolha única da referência. */
export interface MenuRadioGroupDef {
    kind: "radiogroup";
    label?: React.ReactNode;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    items: Array<{
        value: string;
        label: React.ReactNode;
        disabled?: boolean;
        leadingIcon?: AureaIcon;
    }>;
}
/** Submenu: abre NO LUGAR, dentro do painel. `items` aninha a mesma união. */
export interface MenuSubmenuDef extends MenuItemBase {
    kind: "submenu";
    items: MenuEntry[];
}
/** Seção rotulada. O rótulo não é item: não se toca. */
export interface MenuGroupDef {
    kind: "group";
    label?: React.ReactNode;
    items: MenuEntry[];
}
export type MenuEntry = MenuActionDef | MenuLinkDef | MenuCheckboxDef | MenuRadioGroupDef | MenuSubmenuDef | MenuGroupDef | "separator";
export interface DropdownMenuProps {
    trigger: React.ReactElement;
    items: MenuEntry[];
    side?: AureaOverlaySide;
    /** O nome do menu para o leitor de tela. */
    label?: string;
    /**
     * NO CELULAR, A FOLHA DE BAIXO (o lote 149, o mesmo nome da web): na tela estreita (abaixo do `breakpointMd` — o telefone
     * em pé), o menu sobe da borda de baixo como a `BottomSheet`, perto do polegar, segue o dedo para baixo e fecha ao passar
     * de um terço ou num toque rápido. No tablet e na tela larga, o menu preso ao gatilho de sempre. O `label` vira o título
     * da folha.
     */
    mobileSheet?: boolean;
    testID?: string;
}
/**
 * O menu de comandos preso ao gatilho.
 *
 * O estado de quem alterna sem ser controlado (`defaultChecked`, `defaultValue`) mora AQUI, e não no
 * painel: o painel desmonta ao fechar, e o item marcado tem de continuar marcado na próxima vez.
 */
export declare function DropdownMenu({ trigger, items, side, label, mobileSheet, testID }: DropdownMenuProps): React.JSX.Element;
export {};
