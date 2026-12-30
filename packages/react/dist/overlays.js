"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, { useRef } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { cx, useAureaStrings, usePortalContainer } from "./internal.js";
import { useDirection } from "@base-ui/react/direction-provider";
import { juntarToque } from "./pure.js";
import { useResponsiveValue } from "./responsivo-runtime.js";
import { Icon } from "./system.js";
import { Button, CloseButton } from "./actions.js";
import { useDestaqueQueDesliza, useFolhaQueArrasta, useSobeQuandoMuda, useTelaEstreita, useTamanhoComMola, useCartaoSeguido } from "./vida-client.js";
import { useJanelaQueNasce } from "./vida-graficos-client.js";
function IconeDaJanela({ icon, tone }) {
    return _jsx("span", { className: cx("dialog-icon", `dialog-icon-${tone}`), "aria-hidden": "true", children: _jsx(Icon, { name: icon }) });
}
// O CORPO QUE ROLA ENTRA NO TAB (item 54 da prontidão da 1.0, 30/12/2026). Texto comprido sem nada focável dentro: quem só tem
// teclado não alcançava a rolagem no Safari (o Chrome e o Firefox já põem no Tab, sozinhos, a caixa que rola assim). Vale só
// enquanto rola e não tem focável; o foco de quem abre continua no X, que vem antes no documento.
const FOCAVEL = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,iframe,[contenteditable="true"],[tabindex]:not([tabindex="-1"])';
function corpoQueRola(el) {
    if (!el || typeof ResizeObserver === "undefined")
        return;
    const medir = () => { if (el.scrollHeight - el.clientHeight > 1 && !el.querySelector(FOCAVEL))
        el.tabIndex = 0;
    else if (el.ownerDocument.activeElement !== el)
        el.removeAttribute("tabindex"); };
    const tamanho = new ResizeObserver(medir);
    const vigiar = () => { tamanho.observe(el); for (const filho of el.children)
        tamanho.observe(filho); medir(); };
    const conteudo = new MutationObserver(vigiar);
    conteudo.observe(el, { childList: true, subtree: true });
    vigiar();
    return () => { tamanho.disconnect(); conteudo.disconnect(); };
}
// `scroll` (o lote 130, 01/12/2026 — o mesmo nome do nativo, no `Dialog` e no `Drawer`): o corpo rola (`true`, o padrão, como
// sempre). `false` é para o conteúdo que já rola por conta própria (uma lista longa, uma conversa): o corpo não rola e dá a
// altura que sobra ao conteúdo, que rola dentro dela — sem duas barras de rolagem, uma dentro da outra.
export function Dialog({ open, title, children, footer, onClose, size = "md", dismissible = true, icon, iconTone = "neutral", placement = "auto", scroll = true, origin }) {
    const portal = usePortalContainer();
    // O título novo sobe do borrão (o lote 137, o 1.0-G) — só quando é texto e muda com a janela aberta.
    const titulo = useRef(null);
    useSobeQuandoMuda(titulo, title);
    // A JANELA QUE NASCE DO CARTÃO (o lote 151): com `origin`, ela sai da caixa dele e volta para ela
    const nasce = useJanelaQueNasce(origin, open);
    // O X vem PRIMEIRO na ordem do documento, como o gatilho de fechar da referência: o motor foca o
    // primeiro focável ao abrir, e era o X também quando ele morava no fim do cabeçalho (o título não é
    // focável) — a ordem do Tab não muda.
    return _jsx(BaseDialog.Root, { open: open, disablePointerDismissal: !dismissible, onOpenChange: o => { if (!o && dismissible)
            onClose(); }, children: _jsxs(BaseDialog.Portal, { container: portal, children: [_jsx(BaseDialog.Backdrop, { className: "dialog-backdrop" }), _jsxs(BaseDialog.Popup, { ref: origin ? nasce : undefined, className: cx("dialog", size !== "md" && `dialog-${size}`), "data-placement": placement, children: [_jsx(BaseDialog.Close, { render: _jsx(CloseButton, { className: "dialog-close", disabled: !dismissible }) }), _jsxs("header", { className: "dialog-header", children: [icon && _jsx(IconeDaJanela, { icon: icon, tone: iconTone }), _jsx(BaseDialog.Title, { ref: titulo, render: _jsx("h2", {}), className: "dialog-heading", children: title })] }), _jsx("div", { ref: scroll ? corpoQueRola : undefined, className: cx("dialog-body", !scroll && "dialog-body-static"), children: children }), footer && _jsx("footer", { className: "dialog-footer", children: footer })] })] }) });
}
// ConfirmDialog (M5): a decisão que não se fecha por engano. NÃO é um Dialog com dois botões —
// é `role="alertdialog"`, e a diferença é de comportamento, não de aparência: o Base UI tira do
// AlertDialog.Root as props `modal` e `disablePointerDismissal` (medido no d.ts de 1.6.0), ou
// seja, clicar fora NÃO fecha. Num Dialog comum, clicar fora vira "cancelei" sem a pessoa ter
// decidido — que é exatamente o acidente que este componente existe para impedir.
//
// FOCO NO BOTÃO SEGURO: quem abre um "isto apaga" e aperta Enter por reflexo tem de cancelar,
// não apagar. As quatro referências convergem em cancelar-antes-de-agir na ORDEM visual, e
// nenhuma delas move o foco — este passo saiu de medir o teclado, não de ler.
//
// DUAS coisas garantem, e as duas foram medidas em 13/08/2026, uma de cada vez:
//   • a ORDEM do DOM — o Cancelar vem primeiro, e o motor foca o primeiro focável. Sozinha, ela
//     já faz o teste passar; tirar só o `initialFocus` NÃO reprova.
//   • o `initialFocus`, que é o cinto: com a ordem dos dois botões INVERTIDA ele continua
//     segurando o foco no Cancelar, e é aí que ele prova que não é enfeite. Sem ele e com a
//     ordem invertida, o teste reprova — que é o defeito de verdade, porque inverter a ordem é
//     uma mudança de aparência que alguém faz sem pensar no teclado.
// O teste cobra o EFEITO ("o foco nasce no seguro"), não o mecanismo. É por isso que ele
// sobrevive a trocar um dos dois — e reprova quando os dois somem.
//
// ESCOPO MENOR que a referência (BUILDING.md §5): lá são nove peças compostas
// (raiz, gatilho, conteúdo, cabeçalho, título, descrição, rodapé, cancelar e ação). Aqui é uma prop `open`,
// como no `Dialog` e no `Drawer` — a composição não acrescenta escolha nenhuma num diálogo cujo
// corpo é uma frase e dois botões.
//
// `description` é prop e não `children` porque ela é o nó de `aria-describedby`: o AlertDialog
// só anuncia o que passa pelo `Description`. Como `children`, um consumidor poria um <div> no
// meio e o leitor de tela perderia a frase que diz o que se perde.
//
// 0.32.0: a anatomia do `Dialog` (a da referência), sem o X — a decisão não se fecha por engano. O
// ícone é o círculo de 40 de lá; a cor dele segue o `destructive` quando quem usa não escolhe.
export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel, icon, iconTone, placement = "auto" }) {
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const seguro = React.useRef(null);
    const titulo = useRef(null);
    useSobeQuandoMuda(titulo, title);
    // 0.71.0 (o D3): o Esc NÃO fecha, como na referência (`isKeyboardDismissDisabled`). A decisão sai só pelos dois botões;
    // o Esc por reflexo não responde por quem usa. `cancel()` diz ao motor que o evento não é dele.
    return _jsx(BaseAlertDialog.Root, { open: open, onOpenChange: (o, d) => { if (o)
            return; if (d.reason === "escape-key") {
            d.cancel();
            return;
        } onCancel(); }, children: _jsxs(BaseAlertDialog.Portal, { container: portal, children: [_jsx(BaseAlertDialog.Backdrop, { className: "dialog-backdrop" }), _jsxs(BaseAlertDialog.Popup, { className: "dialog dialog-confirm", initialFocus: seguro, "data-placement": placement, children: [_jsxs("header", { className: "dialog-header", children: [icon && _jsx(IconeDaJanela, { icon: icon, tone: iconTone ?? (destructive ? "danger" : "neutral") }), _jsx(BaseAlertDialog.Title, { ref: titulo, render: _jsx("h2", {}), className: "dialog-heading", children: title })] }), _jsx(BaseAlertDialog.Description, { ref: corpoQueRola, className: "dialog-body", children: description }), _jsxs("footer", { className: "dialog-footer", children: [_jsx(Button, { ref: seguro, variant: "tertiary", onClick: onCancel, children: cancelLabel ?? s.confirmCancel }), _jsx(Button, { variant: destructive ? "danger" : "primary", onClick: onConfirm, children: confirmLabel ?? s.confirmProceed })] })] })] }) });
}
const ARRASTO_DO_LADO = { left: "left", right: "right", top: "up", bottom: "down" };
export function Drawer({ open, title, children, footer, onClose, side = "bottom", scroll = true, snapPoints, defaultSnapPoint }) {
    const portal = usePortalContainer();
    const alca = _jsx("div", { className: "drawer-handle", "aria-hidden": "true" });
    const alturas = snapPoints?.length && (side === "bottom" || side === "top") ? { snapPoints, defaultSnapPoint: defaultSnapPoint ?? snapPoints[0] } : null;
    return _jsx(BaseDrawer.Root, { open: open, onOpenChange: o => { if (!o)
            onClose(); }, swipeDirection: ARRASTO_DO_LADO[side], ...alturas, children: _jsxs(BaseDrawer.Portal, { container: portal, children: [_jsx(BaseDrawer.Backdrop, { className: "drawer-backdrop" }), _jsx(BaseDrawer.Viewport, { className: "drawer-viewport", children: _jsxs(BaseDrawer.Popup, { className: cx("drawer", `drawer-${side}`), children: [_jsx(BaseDrawer.Close, { render: _jsx(CloseButton, { className: "dialog-close" }) }), side === "bottom" && alca, _jsx("header", { className: "dialog-header", children: _jsx(BaseDrawer.Title, { render: _jsx("h2", {}), className: "dialog-heading", children: title }) }), _jsx(BaseDrawer.Content, { ref: scroll ? corpoQueRola : undefined, className: cx("dialog-body", !scroll && "dialog-body-static"), children: children }), footer && _jsx("footer", { className: "dialog-footer", children: footer }), side === "top" && alca] }) })] }) });
}
export function AccessGate({ allowed, children, ...resto }) {
    if (allowed)
        return children;
    if (resto.mode === "disable")
        return _jsx(Tooltip, { content: resto.reason, children: React.cloneElement(children, { "aria-disabled": true }) });
    return _jsx(_Fragment, { children: resto.fallback ?? null });
}
// `role="tooltip"` + `aria-describedby` no disparador é o que faz a dica EXISTIR para leitor
// de tela. Medido em 30/07/2026: sem isso, o popup saía sem role e sem id, e o disparador sem
// aria-describedby — quem navega por leitor de tela ouvia só o rótulo do botão e nunca o
// conteúdo da dica. Era tooltip visual, não acessível (padrão APG Tooltip).
// O id aponta para um elemento que só existe quando aberto; referência pendente é ignorada
// pela tecnologia assistiva, então não precisa acompanhar o estado.
//
// 0.32.0, a dica e o popover da referência:
//   • A SETA (`arrow`), desligada por padrão como lá. O desenho é nosso (~~uma curva de 12 × 6, sem a
//     ponta afiada~~ → desde a 0.80.0, a PONTA FINA, 12 × 6); ela tem o fundo da janela e a linha da borda, então a borda dá a volta nela.
//     A dica com seta se afasta 8 do gatilho (`--space-2`: os 6 da seta e 2 de folga); sem
//     seta, 4 (`--space-1`) — a referência usa 7 e 3, que não são da nossa escala. O popover fica
//     sempre a 8, com ou sem seta, como o dela.
//   • O ATRASO da dica é o da MAIORIA das referências: 0,1 s para abrir e 0,1 s para fechar (AUD-1,
//     parte 5 — o Victor na bancada, 23/11/2026: "2 a da maioria"; 9 de 11 abrem em 0,3 s ou menos,
//     a mediana é 0,1 s nas duas pontas). Até a 0.77.0 era o da nº 2, 1,5 s e 0,5 s; o motor abre em
//     0,6 s e fecha na hora. Pelo teclado ela abre já, e depois da primeira as vizinhas abrem sem
//     esperar — é o grupo do `Tooltip.Provider` do `AureaProvider`.
//   • O GATILHO FOCÁVEL (C-11): a dica em cima de um texto só abria pelo teclado se o app pusesse
//     `tabIndex`. A referência resolve no gatilho, que sai focável como botão; aqui também — o que
//     não é focável sozinho (um `<span>`, um selo) ganha `tabIndex=0` e `role="button"`. Na
//     marcação, quando o filho é uma tag; e, quando é um componente, no nó de verdade, depois de
//     montado, porque só o DOM sabe o que o componente desenhou.
const ATRASO_DA_DICA = 100, ATRASO_PARA_FECHAR_A_DICA = 100;
// A seta tem a PONTA FINA (o Victor, 24/11/2026: *"Ponta fina"*, na web e no celular): dois lados retos que se encontram
// num bico, 12 de largura e 6 de fundo — como 8 de 14 referências da web; era uma curva só, de ponta redonda.
function Seta() { return _jsxs("svg", { viewBox: "0 0 12 12", "aria-hidden": "true", children: [_jsx("path", { className: "overlay-arrow-fill", d: "M0 0L6 6L12 0Z" }), _jsx("path", { className: "overlay-arrow-line", d: "M0 0L6 6L12 0", fill: "none" })] }); }
const FOCAVEIS_POR_NATUREZA = new Set(["button", "input", "select", "textarea", "summary", "iframe", "audio", "video"]);
function focavelNaMarcacao(el) {
    if (typeof el.type !== "string")
        return undefined;
    const p = el.props;
    if (p.tabIndex !== undefined)
        return true;
    if (el.type === "a" || el.type === "area")
        return p.href !== undefined;
    return FOCAVEIS_POR_NATUREZA.has(el.type);
}
function garantirFoco(no) {
    if (!no || no.tabIndex >= 0 || no.hasAttribute("tabindex"))
        return;
    no.tabIndex = 0;
    if (!no.hasAttribute("role"))
        no.setAttribute("role", "button");
}
// A distância da dica até a peça (lote 131, 01/12/2026): sem seta, 4 (o mais comum, 3 de 8); com seta, 10 — era 8, e 9 de 11
// referências ficam a 9 ou mais (a mediana é 10, a da nº 1).
export function Tooltip({ children, content, side = "top", arrow = false, delay = ATRASO_DA_DICA, closeDelay = ATRASO_PARA_FECHAR_A_DICA }) {
    const id = React.useId();
    const triggerId = children.props.id;
    const portal = usePortalContainer();
    const foco = focavelNaMarcacao(children) === false ? { tabIndex: 0, role: "button" } : {};
    // O texto novo da dica aberta sobe do borrão (o lote 137, o 1.0-G). Só texto: conteúdo em JSX muda de identidade a cada desenho.
    const balao = useRef(null);
    useSobeQuandoMuda(balao, content);
    // E o balão vai do tamanho velho ao novo com a mola suave, em vez de pular (o lote 150). Só quando o texto muda aberto.
    useTamanhoComMola(balao, typeof content === "string" || typeof content === "number" ? content : null);
    return _jsxs(BaseTooltip.Root, { children: [_jsx(BaseTooltip.Trigger, { ref: garantirFoco, id: triggerId, render: children, "aria-describedby": id, delay: delay, closeDelay: closeDelay, ...foco }), _jsx(BaseTooltip.Portal, { container: portal, children: _jsx(BaseTooltip.Positioner, { className: "positioner", side: side, sideOffset: arrow ? 10 : 4, children: _jsxs(BaseTooltip.Popup, { ref: balao, id: id, role: "tooltip", className: "tooltip", children: [arrow && _jsx(BaseTooltip.Arrow, { className: "overlay-arrow", children: _jsx(Seta, {}) }), content] }) }) })] });
}
export function Popover({ trigger, title, children, side = "bottom", arrow = false }) { const portal = usePortalContainer(); return _jsxs(BasePopover.Root, { children: [_jsx(BasePopover.Trigger, { render: trigger }), _jsx(BasePopover.Portal, { container: portal, children: _jsx(BasePopover.Positioner, { className: "positioner", side: side, sideOffset: 8, children: _jsxs(BasePopover.Popup, { className: "popover", children: [arrow && _jsx(BasePopover.Arrow, { className: "overlay-arrow", children: _jsx(Seta, {}) }), title && _jsx(BasePopover.Title, { render: _jsx("strong", {}), className: "popover-title", children: title }), children] }) }) })] }); }
// HoverCard (Lote 1 do BUILDING.md). Não é Tooltip nem Popover, e a diferença é de propósito,
// não de aparência: a Tooltip é um RÓTULO curto (`role="tooltip"`, some ao mover o mouse); o
// Popover abre por CLIQUE e pode conter foco; este é uma PRÉVIA rica que aparece ao repousar o
// ponteiro sobre um link e cujo conteúdo é alcançável — o cartão de perfil ao passar sobre um
// nome. As três referências que o têm chamam de cartão de sobrevoo ou de prévia e concordam nisso.
// Superfície reusa `.popover` de propósito: é a mesma camada flutuante do sistema, e dar a ela
// um segundo nome criaria duas peles para a mesma coisa.
// Por depender de repouso do ponteiro, NÃO serve para informação essencial — quem navega só por
// teclado ou toque não abre um hover card. Conteúdo obrigatório vai em Popover.
// O lote 150 (o 1.0-G): se outro cartão acabou de fechar (ou ainda está aberto), o próximo não cresce de novo — só esmaece
// (`data-quick`), como a dica que abre seguida. Quem passa o mouse de um nome a outro não vê o mesmo crescer a cada nome.
export function HoverCard({ trigger, children, side = "bottom" }) { const portal = usePortalContainer(); const seguido = useCartaoSeguido(); return _jsxs(BasePreviewCard.Root, { onOpenChange: seguido.aoMudar, children: [_jsx(BasePreviewCard.Trigger, { render: trigger }), _jsx(BasePreviewCard.Portal, { container: portal, children: _jsx(BasePreviewCard.Positioner, { className: "positioner", side: side, sideOffset: 8, children: _jsx(BasePreviewCard.Popup, { className: "popover hover-card", "data-quick": seguido.rapido || undefined, children: children }) }) })] }); }
// A MARCA de um item que alterna fica num slot de largura FIXA, e não condicional: sem ele, um
// menu com um item marcado e outro não desalinharia os rótulos a cada clique — o texto andaria
// para o lado sozinho. É a mesma razão de o `leadingIcon` ter lugar próprio.
const marca = (children) => _jsx("span", { className: "menu-mark", "aria-hidden": "true", children: children });
// ContextMenu.Item/.Separator/.Popup são os MESMOS componentes de Menu.* no Base UI,
// então os itens renderizam igual nos dois menus.
// `portal` viaja como PARÂMETRO e não por hook: este renderizador não é componente, e o
// submenu tem portal PRÓPRIO — sem passá-lo adiante, o menu de primeiro nível respeitaria o
// container configurado pelo provider e o submenu escaparia para o `document.body`. Duas
// camadas do mesmo menu em containers diferentes é o tipo de divergência que só aparece quando
// alguém monta a Aurea dentro de um shadow root ou de um diálogo nativo.
// O item com `description` (0.55.0) se anuncia como o da referência: o NOME é só o rótulo e a explicação é a DESCRIÇÃO
// (`aria-labelledby` + `aria-describedby`). Sem isso o leitor de tela lia os dois colados ("View as MarkdownView page as…").
// `ids` é o `useId` de quem monta o menu, mais a posição do item: estável no servidor e no navegador.
const nomeDoItem = (x, id) => x.description != null ? { "aria-labelledby": `${id}-l`, "aria-describedby": `${id}-d` } : {};
// A seta do item que abre outro menu. É um componente (e não um `Icon` direto) porque o `renderMenuItems` é uma função
// comum, que não pode ler a direção do provedor. Na escrita da direita para a esquerda a seta aponta para onde se lê,
// como no `Breadcrumb` e no grupo que dobra da `Sidebar` — e não por `:dir()`, que o empacotador do app reescreve
// (13/11/2026).
function SetaDoSubmenu() { const rtl = useDirection() === "rtl"; return _jsx(Icon, { name: rtl ? "caret-left" : "caret-right", size: "sm", className: "menu-seta" }); }
// O MENU COM VIDA (o lote 137, o 1.0-G): os três menus e o submenu abrem pelo mesmo `PopupDoMenu`, que marca o menu
// (`data-menu-vida`: a entrada com mola e a cascata dos itens, no CSS) e liga o destaque que desliza
// (`useDestaqueQueDesliza`). A lista do `Select` e do `Combobox` usa a mesma pele `.menu`, mas não passa por aqui.
function PopupDoMenu({ contexto, label, children }) {
    const ref = useRef(null);
    useDestaqueQueDesliza(ref);
    const Popup = contexto ? BaseContextMenu.Popup : BaseMenu.Popup;
    return _jsx(Popup, { ref: ref, className: "menu", "aria-label": label, "data-menu-vida": "", children: children });
}
function renderMenuItems(items, portal, ids = "") {
    return items.map((it, i) => {
        if (it === "separator")
            return _jsx(BaseMenu.Separator, { className: "menu-sep" }, i);
        const kind = it.kind ?? "item";
        const id = `${ids}-${i}`;
        const dentro = (x, xid = id) => _jsxs(_Fragment, { children: [x.leadingIcon && _jsx(Icon, { name: x.leadingIcon }), x.description != null ? _jsxs("span", { className: "menu-item-text", children: [_jsx("span", { id: `${xid}-l`, children: x.label }), _jsx("span", { id: `${xid}-d`, className: "menu-item-description", children: x.description })] }) : x.label, x.trailingIcon && _jsx(Icon, { name: x.trailingIcon, className: "menu-item-trailing" })] });
        switch (kind) {
            case "group": {
                const g = it;
                return _jsxs(BaseMenu.Group, { children: [g.label && _jsx(BaseMenu.GroupLabel, { className: "menu-label", children: g.label }), renderMenuItems(g.items, portal, id)] }, i);
            }
            case "radiogroup": {
                const g = it;
                return _jsxs(BaseMenu.RadioGroup, { value: g.value, defaultValue: g.defaultValue, onValueChange: v => g.onValueChange?.(String(v)), children: [g.label && _jsx(BaseMenu.GroupLabel, { className: "menu-label", children: g.label }), g.items.map((r, j) => _jsxs(BaseMenu.RadioItem, { className: "menu-item", value: r.value, closeOnClick: true, disabled: r.disabled, ...nomeDoItem(r, `${id}-${j}`), children: [marca(_jsx(BaseMenu.RadioItemIndicator, { className: "menu-ponto" })), dentro(r, `${id}-${j}`)] }, j))] }, i);
            }
            case "submenu": {
                const sm = it;
                // O submenu é uma RAIZ própria com gatilho próprio — não é um item que "abre outro menu".
                // É o que dá `aria-haspopup`, a seta para a direita e o fechamento em cascata de graça.
                return _jsxs(BaseMenu.SubmenuRoot, { children: [_jsxs(BaseMenu.SubmenuTrigger, { className: "menu-item", disabled: sm.disabled, ...nomeDoItem(sm, id), children: [dentro(sm), _jsx(SetaDoSubmenu, {})] }), _jsx(BaseMenu.Portal, { container: portal, children: _jsx(BaseMenu.Positioner, { className: "positioner", side: "inline-end", sideOffset: 4, children: _jsx(PopupDoMenu, { children: renderMenuItems(sm.items, portal, id) }) }) })] }, i);
            }
            case "checkbox": {
                const c = it;
                // O motor chama `onCheckedChange` com `(checked, detalhes)`. A Aurea passa SÓ o `checked`,
                // e isso é CONTRATO: o segundo argumento é a forma interna do Base UI, e repassá-lo faria a
                // assinatura pública da Aurea mudar junto com uma versão do motor. Mesma decisão do
                // `onValueChange` do grupo de rádio. O teste pegou: sem o embrulho, o `vi.fn()` recebia um
                // `PointerEvent` de brinde.
                return _jsxs(BaseMenu.CheckboxItem, { className: "menu-item", disabled: c.disabled, checked: c.checked, defaultChecked: c.defaultChecked, onCheckedChange: v => c.onCheckedChange?.(v), ...nomeDoItem(c, id), children: [marca(_jsx(BaseMenu.CheckboxItemIndicator, { children: _jsx(Icon, { name: "check", size: "sm" }) })), dentro(c)] }, i);
            }
            case "link": {
                const l = it;
                return _jsx(BaseMenu.LinkItem, { className: "menu-item", href: l.href, target: l.target, rel: l.rel, closeOnClick: l.closeOnClick ?? true, ...nomeDoItem(l, id), children: dentro(l) }, i);
            }
            default: {
                const a = it;
                return _jsx(BaseMenu.Item, { className: a.destructive ? "menu-item menu-item-destructive" : "menu-item", disabled: a.disabled, onClick: juntarToque(a.onPress, a.onClick), render: a.render, ...nomeDoItem(a, id), children: dentro(a) }, i);
            }
        }
    });
}
// O MENU QUE VIRA FOLHA NO CELULAR (o lote 149, `mobileSheet` — o mesmo nome do nativo): na tela estreita (`width < 48em`),
// o menu não fica preso ao gatilho — ele sobe da borda de baixo, na largura da tela, com o canto de 32 da folha em cima
// (`--radius-sheet`), perto do polegar, com o véu atrás. A alça leva a folha junto com o dedo (`useFolhaQueArrasta`). O
// menu é o mesmo (as setas, o Esc, o destaque que desliza, a cascata dos itens); só o lugar e a entrada mudam. O lugar é o
// do motor, ancorado na borda de baixo da janela (uma âncora virtual), e não uma regra que brigue com o posicionador.
const ANCORA_DO_PE = { getBoundingClientRect: () => DOMRect.fromRect({ x: 0, y: window.innerHeight, width: window.innerWidth, height: 0 }) };
function FolhaDoMenu({ label, fechar, children }) {
    const ref = useRef(null);
    useDestaqueQueDesliza(ref);
    useFolhaQueArrasta(ref, fechar);
    return _jsxs(BaseMenu.Popup, { ref: ref, className: "menu menu-sheet", "aria-label": label, "data-menu-vida": "", children: [_jsx("div", { className: "menu-sheet-grabber", "aria-hidden": "true" }), children] });
}
export function DropdownMenu({ trigger, items, side = "bottom", align = "center", label, mobileSheet = false }) {
    const portal = usePortalContainer();
    const ids = React.useId();
    const folha = useTelaEstreita(mobileSheet);
    const [aberto, setAberto] = React.useState(false);
    if (folha)
        return _jsxs(BaseMenu.Root, { open: aberto, onOpenChange: setAberto, children: [_jsx(BaseMenu.Trigger, { render: trigger }), _jsxs(BaseMenu.Portal, { container: portal, children: [_jsx(BaseMenu.Backdrop, { className: "menu-sheet-backdrop" }), _jsx(BaseMenu.Positioner, { className: "positioner menu-sheet-positioner", anchor: ANCORA_DO_PE, positionMethod: "fixed", side: "top", align: "center", sideOffset: 0, collisionPadding: 0, collisionAvoidance: { side: "none", align: "none" }, children: _jsx(FolhaDoMenu, { label: label, fechar: () => setAberto(false), children: renderMenuItems(items, portal, ids) }) })] })] });
    return _jsxs(BaseMenu.Root, { children: [_jsx(BaseMenu.Trigger, { render: trigger }), _jsx(BaseMenu.Portal, { container: portal, children: _jsx(BaseMenu.Positioner, { className: "positioner", side: side, align: align, sideOffset: 6, children: _jsx(PopupDoMenu, { label: label, children: renderMenuItems(items, portal, ids) }) }) })] });
}
// ContextMenu: abre no botão direito e — por teclado — em Shift+F10 / tecla Menu,
// que o browser só dispara (como evento contextmenu) sobre um elemento FOCADO. Por
// isso o gatilho é focável (tabIndex 0) e tem nome acessível (auditoria 18/07/2026,
// MÉDIO 3); sem isso o teclado não alcança o menu. Consumidor pode sobrescrever
// tabIndex via children se o próprio já for focável.
export function ContextMenu({ children, items, label, className }) { const portal = usePortalContainer(); const ids = React.useId(); return _jsxs(BaseContextMenu.Root, { children: [_jsx(BaseContextMenu.Trigger, { className: className, tabIndex: 0, "aria-label": label, "aria-haspopup": "menu", children: children }), _jsx(BaseContextMenu.Portal, { container: portal, children: _jsx(BaseContextMenu.Positioner, { className: "positioner", children: _jsx(PopupDoMenu, { contexto: true, label: label, children: renderMenuItems(items, portal, ids) }) }) })] }); }
// G-AXIS-06 — o valor responsivo RESOLVIDO é a única fonte de verdade: ele vai para o motor, o
// motor publica `data-orientation`/`aria-orientation` e ajusta o teclado, e a pele reage ao
// atributo publicado. Ver `decisions/0047-css-first-para-apresentacao-runtime-para-semantica.md`.
export function Menubar({ menus, label, modal, disabled, loopFocus, orientation, className }) {
    const portal = usePortalContainer();
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    const vertical = resolvida === "vertical";
    const ids = React.useId();
    return _jsx(BaseMenubar, { ref: ancora, modal: modal, disabled: disabled, loopFocus: loopFocus, orientation: resolvida, "aria-label": label, className: cx("menubar", className), children: menus.map((m, i) => _jsxs(BaseMenu.Root, { disabled: m.disabled, children: [_jsx(BaseMenu.Trigger, { className: "menubar-trigger", children: m.label }), _jsx(BaseMenu.Portal, { container: portal, children: _jsx(BaseMenu.Positioner, { className: "positioner", side: vertical ? "inline-end" : "bottom", align: "start", sideOffset: 4, children: _jsx(PopupDoMenu, { children: renderMenuItems(m.items, portal, `${ids}-${i}`) }) }) })] }, i)) });
}
