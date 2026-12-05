import React, { type ReactNode, type ReactElement } from "react";
import { type Responsive } from "./pure.js";
import { type IconName } from "./system.js";
export type DialogSize = "xs" | "sm" | "md" | "lg" | "xl" | "full";
export type DialogPlacement = "auto" | "center" | "top" | "bottom";
export type DialogIconTone = "neutral" | "brand" | "info" | "success" | "warning" | "danger";
export declare function Dialog({ open, title, children, footer, onClose, size, dismissible, icon, iconTone, placement, scroll, origin }: {
    open: boolean;
    title: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    onClose: () => void;
    size?: DialogSize;
    dismissible?: boolean;
    icon?: IconName;
    iconTone?: DialogIconTone;
    placement?: DialogPlacement;
    /** O corpo rola. Desligue quando o conteúdo já rola por conta própria. O mesmo nome do nativo. */
    scroll?: boolean;
    /** De onde a janela nasce (o lote 151, a olhada rápida): o `ref` de um elemento — um `Card`. Ao abrir, a janela sai da
     *  caixa dele e cresce até o lugar dela; ao fechar, volta para dentro dele. Com menos movimento, abre como sempre. */
    origin?: React.RefObject<HTMLElement | null>;
}): React.JSX.Element;
export declare function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel, icon, iconTone, placement }: {
    open: boolean;
    title: ReactNode;
    description: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    icon?: IconName;
    iconTone?: DialogIconTone;
    placement?: DialogPlacement;
}): React.JSX.Element;
export type DrawerSide = "left" | "right" | "top" | "bottom";
export type DrawerSnapPoint = number | string;
export declare function Drawer({ open, title, children, footer, onClose, side, scroll, snapPoints, defaultSnapPoint }: {
    open: boolean;
    title: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    onClose: () => void;
    side?: DrawerSide;
    /** O corpo rola. Desligue quando o conteúdo já rola por conta própria. O mesmo nome do nativo. */
    scroll?: boolean;
    /** As alturas em que a gaveta de baixo (ou de cima) para: fração da tela (0 a 1), pixels (acima de 1) ou `"20rem"`. */
    snapPoints?: DrawerSnapPoint[];
    /** A altura em que ela abre. Sem ela, a primeira de `snapPoints`. */
    defaultSnapPoint?: DrawerSnapPoint;
}): React.JSX.Element;
export type AccessGateProps = {
    allowed: boolean;
    children: ReactElement;
} & ({
    mode?: "hide";
    fallback?: ReactNode;
    reason?: never;
} | {
    mode: "disable";
    reason: ReactNode;
    fallback?: never;
});
export declare function AccessGate({ allowed, children, ...resto }: AccessGateProps): React.JSX.Element;
export type OverlaySide = "top" | "right" | "bottom" | "left";
export declare function Tooltip({ children, content, side, arrow, delay, closeDelay }: {
    children: ReactElement;
    content: ReactNode;
    side?: OverlaySide;
    arrow?: boolean;
    delay?: number;
    closeDelay?: number;
}): React.JSX.Element;
export declare function Popover({ trigger, title, children, side, arrow }: {
    trigger: ReactElement;
    title?: ReactNode;
    children: ReactNode;
    side?: OverlaySide;
    arrow?: boolean;
}): React.JSX.Element;
export declare function HoverCard({ trigger, children, side }: {
    trigger: ReactElement;
    children: ReactNode;
    side?: OverlaySide;
}): React.JSX.Element;
interface MenuItemBase {
    label: ReactNode;
    disabled?: boolean;
    leadingIcon?: IconName;
    /** 0.55.0: a explicação embaixo do nome, na letra pequena (a anatomia do item da referência). */
    description?: ReactNode;
    /** 0.55.0: o ícone na ponta do item — por exemplo, o "abre fora" de um link que abre outro site. */
    trailingIcon?: IconName;
}
/** Item de ação — a forma de sempre. `kind` é opcional para não quebrar quem já usa. */
export interface MenuActionDef extends MenuItemBase {
    kind?: "item"; /** O toque (DOC-11): o mesmo nome do nativo. O `onClick` continua valendo, como apelido; com os dois, rodam os dois. */
    onPress?: () => void;
    onClick?: () => void;
    /** O elemento que MATERIALIZA o item, no idioma `render` da casa (o mesmo do `Card`). Para
     *  navegação prefira `href`, que usa o `LinkItem` do motor. */
    render?: ReactElement;
    /** O item que APAGA ou destrói algo ("Excluir"): o texto e o ícone no vermelho da frase de erro, e o fundo suave do
     *  perigo quando o item está em destaque — a mesma prop e o mesmo desenho do nativo (o Victor, 24/11/2026: *"Ganha o
     *  vermelho"*). Só muda a cor: quem pede confirmação antes de apagar continua sendo o app. */
    destructive?: boolean;
}
/** Item que é um link de verdade: `<a href>`, com o `LinkItem` do motor por trás.
 *  NÃO estende `MenuItemBase`, e a ausência é a informação: **link não tem `disabled`** — o HTML
 *  não desabilita âncora, e o motor não aceita a prop. Um destino indisponível é um item de ação
 *  desabilitado, não um link apagado. */
export interface MenuLinkDef {
    kind: "link";
    label: ReactNode;
    leadingIcon?: IconName;
    description?: ReactNode;
    trailingIcon?: IconName;
    href: string;
    target?: string;
    rel?: string;
    /** Fechar o menu ao clicar. O padrão do motor é `false` (a navegação desmonta tudo de qualquer
     *  jeito); aqui o padrão é `true`, porque numa aplicação de página única o clique NÃO desmonta
     *  e o menu ficaria aberto por cima da tela nova. */
    closeOnClick?: boolean;
}
/** Item que ALTERNA. Controlado (`checked`) ou não (`defaultChecked`), como todo par da casa. */
export interface MenuCheckboxDef extends MenuItemBase {
    kind: "checkbox";
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}
/** Opções MUTUAMENTE EXCLUSIVAS. O grupo é a unidade — um rádio solto não tem sentido. */
export interface MenuRadioGroupDef {
    kind: "radiogroup";
    label?: ReactNode;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    items: Array<{
        value: string;
        label: ReactNode;
        disabled?: boolean;
        leadingIcon?: IconName;
    }>;
}
/** Submenu. `items` aninha a mesma união — um submenu pode ter submenu. */
export interface MenuSubmenuDef extends MenuItemBase {
    kind: "submenu";
    items: MenuEntry[];
}
/** Seção ROTULADA. O rótulo é do grupo, não um item: `GroupLabel` não é focável nem clicável. */
export interface MenuGroupDef {
    kind: "group";
    label?: ReactNode;
    items: MenuEntry[];
}
export type MenuEntry = MenuActionDef | MenuLinkDef | MenuCheckboxDef | MenuRadioGroupDef | MenuSubmenuDef | MenuGroupDef | "separator";
/** @deprecated desde 28/08/2026 — use `MenuEntry`. Mantido porque `MenuActionDef` É a forma
 *  antiga: quem tipava com `MenuItemDef` continua compilando. */
export type MenuItemDef = MenuActionDef;
export declare function DropdownMenu({ trigger, items, side, align, label, mobileSheet }: {
    trigger: ReactElement;
    items: MenuEntry[];
    side?: OverlaySide;
    /** 0.55.0: por onde o menu se alinha ao gatilho — `"end"` encosta a ponta dele na ponta do botão (a referência, no botão dividido). */
    align?: "start" | "center" | "end";
    label?: string;
    /** No celular, a folha de baixo (o lote 149): na tela estreita (`width < 48em`), o menu sobe da borda de baixo, na largura
     *  da tela, e a alça o leva junto com o dedo — puxar para baixo fecha. Na tela larga, o menu preso ao gatilho de sempre. */
    mobileSheet?: boolean;
}): React.JSX.Element;
export declare function ContextMenu({ children, items, label, className }: {
    children: ReactNode;
    items: MenuEntry[];
    label?: string;
    className?: string;
}): React.JSX.Element;
export type MenubarOrientation = "horizontal" | "vertical";
export declare function Menubar({ menus, label, modal, disabled, loopFocus, orientation, className }: {
    menus: Array<{
        label: ReactNode;
        items: MenuEntry[];
        disabled?: boolean;
    }>;
    label?: string;
    modal?: boolean;
    disabled?: boolean;
    loopFocus?: boolean;
    orientation?: Responsive<MenubarOrientation>;
    className?: string;
}): React.JSX.Element;
export {};
