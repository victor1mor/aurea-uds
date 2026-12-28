"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, { useRef, forwardRef, cloneElement } from "react";
import { molaDoToken, podeAnimar, useDestaqueQueDesliza, useIconesQueTrocam, useLarguraComMola, useSegurar, useTomQueMuda, TextoQueTroca } from "./vida-client.js";
import { classesResponsivas, ehResponsivo, juntarToque, peleDoEixo, soOValor, valorBase } from "./pure.js";
import { useResponsiveValue } from "./responsivo-runtime.js";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cx, useAureaStrings, useDeslize, usePortalContainer, DentroDoProviderContext, avisosAncorados } from "./internal.js";
import { Kbd } from "./markup.js";
import { Icon, useAureaTheme } from "./system.js";
// O dicionário que desachata o enum. É a ÚNICA fonte da correspondência: o gate do
// `validate.py` lê daqui para provar que todo par ou tem regra no core ou está declarado
// ausente com motivo, e a ficha do registry declara os mesmos dois eixos.
// O `secondary` não tem célula própria nos dois eixos (a letra da marca no fundo neutro não é nenhum
// par aparência × tom): os eixos dele são os do `tertiary`, que valem só quando quem chama troca a
// aparência ou o tom — aí sai a célula pedida, como em todo atalho.
const EIXOS = {
    primary: ["solid", "brand"], secondary: ["solid", "neutral"], tertiary: ["solid", "neutral"],
    outline: ["outline", "neutral"], ghost: ["ghost", "neutral"],
    "primary-outline": ["outline", "brand"], "primary-ghost": ["ghost", "brand"],
    danger: ["solid", "danger"], "danger-outline": ["outline", "danger"], "danger-ghost": ["ghost", "danger"],
    link: ["link", "neutral"], "link-primary": ["link", "brand"], "link-danger": ["link", "danger"],
    nav: ["nav", "neutral"], "danger-soft": ["soft", "danger"]
};
// Atalhos que NÃO têm classe própria (15/10/2026): saem como os dois eixos (`btn-soft btn-tone-danger`), e herdam as
// regras de cor do tom nos dois temas em vez de repeti-las numa classe nova.
const SO_EIXOS = new Set(["danger-soft"]);
// caminho de volta: par → nome antigo. Existir aqui significa "o core já pinta esta célula com
// uma classe própria", e é o que garante que NENHUMA baseline se mexe: `appearance="outline"`
// + `tone="danger"` emite `.btn-danger-outline`, o mesmo DOM de sempre.
const CLASSE_ANTIGA = new Map(Object.entries(EIXOS)
    .filter(([v]) => v !== "secondary" && !SO_EIXOS.has(v)).map(([v, [a, t]]) => [`${a}/${t}`, v]));
/** Resolve os dois eixos (ou o atalho) na classe que o core pinta. Exportada porque o teste
 *  cobra a matriz inteira, e porque quem monta um botão à mão precisa da mesma conta.
 *
 *  Não há degradação: toda célula dos dois eixos tem regra própria no core. A versão de
 *  21/08 rebaixava `solid` de success/info para `outline` porque faltava o par de token — o
 *  Victor recusou a degradação silenciosa e mandou consertar a infraestrutura, que é o que
 *  `--success`/`--success-foreground` e os irmãos são. `outline` voltou a ser só uma aparência
 *  que se pede, nunca o que sobra quando a nossa paleta não dá conta. */
export function buttonSkin(variant, appearance, tone) {
    // A variação sem eixo pedido é a própria classe — é o caminho do `secondary`, que não tem célula.
    if (variant === undefined && appearance === undefined && tone === undefined)
        return "btn-primary";
    if (appearance === undefined && tone === undefined && !(variant && SO_EIXOS.has(variant)))
        return `btn-${variant ?? "tertiary"}`;
    const [a0, t0] = EIXOS[variant ?? "tertiary"];
    const a = appearance ?? a0, t = tone ?? t0;
    const antiga = CLASSE_ANTIGA.get(`${a}/${t}`);
    return antiga ? `btn-${antiga}` : cx(`btn-${a}`, `btn-tone-${t}`);
}
// GAR-14 (0.28.0) · o compartilhar do `Button`, a contraparte React do `share` do `aurea.js` — a mesma
// regra nos dois: detectar o recurso; `AbortError` (a pessoa cancelou) não diz nada; sem o recurso,
// copiar e avisar preso ao botão; a cópia falhou, avisar e mostrar o link. Fora do `AureaProvider`, o
// aviso é do `aurea.js`, quando ele está na página; sem nenhum dos dois, o botão ainda compartilha e
// copia, mas não tem como avisar — e diz isso uma vez no console, em vez de ficar mudo.
let avisouSemProvider = false;
async function compartilhar(botao, dados, s, dentroDoProvider) {
    const url = dados.url ?? window.location.href;
    const pacote = { url, ...(dados.title ? { title: dados.title } : null), ...(dados.text ? { text: dados.text } : null) };
    const vanilla = window.Aurea;
    if (!dentroDoProvider && vanilla?.share) {
        vanilla.share(botao);
        return;
    }
    const avisar = (falhou) => {
        if (!dentroDoProvider) {
            if (!avisouSemProvider) {
                avisouSemProvider = true;
                console.error("Aurea: o <Button share> copiou o link, mas não tem como avisar — ponha o <AureaProvider> em volta do app (ou carregue o aurea.js na página).");
            }
            return;
        }
        // A distância do botão é a mesma do `Tooltip` e do `Popover` (8 = `--space-2`). O "Link copiado" fica 2 s (o lote 132;
        // era 1,5): a mesma conta do "copiado" do `CodeBlock` — 3 das 4 referências que dizem o número ficam 2 s.
        avisosAncorados.add({ title: falhou ? s.linkCopyFailed : s.linkCopied, type: falhou ? "danger" : "success",
            timeout: falhou ? 0 : 2000, data: { url: falhou ? url : undefined },
            positionerProps: { anchor: botao, side: "bottom", align: "start", sideOffset: 8 } });
    };
    const sabeCompartilhar = typeof navigator.share === "function" && (typeof navigator.canShare !== "function" || navigator.canShare(pacote));
    if (sabeCompartilhar) {
        try {
            await navigator.share(pacote);
            return;
        }
        catch (e) {
            if (e?.name === "AbortError")
                return;
        }
    }
    try {
        if (typeof navigator.clipboard?.writeText !== "function")
            throw new Error("sem área de transferência");
        await navigator.clipboard.writeText(url);
        avisar(false);
    }
    catch {
        avisar(true);
    }
}
const GrupoDeBotoesContext = React.createContext(null);
// OCUPADO OU INERTE: O BOTÃO FICA NO FOCO, E NADA QUE O ACIONE PASSA (item 15b, 28/12/2026). O `disabled` do HTML barrava
// tudo de graça, mas tirava o foco; o `aria-disabled` não barra nada, quem barra é a peça. Vale para o que o app pôs e para o
// que outra peça pôs (o gatilho de um menu abre no `mousedown` e nas setas, não no clique). O foco, o passar o mouse (a dica
// que explica) e as teclas de sair e de andar continuam passando.
const barrar = (e) => { e.preventDefault(); e.stopPropagation(); };
// Acionam: Enter e Espaço (o clique), as setas de cima e de baixo (abrem o menu e a lista) e as letras (escolhem na lista
// fechada). Tab, Esc, as setas dos lados e os atalhos com Ctrl, Alt ou ⌘ passam.
const aciona = (e) => e.key === "Enter" || e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown"
    || (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey);
function inertes(p) {
    const d = p;
    const tecla = (deApp) => (e) => {
        if (!aciona(e)) {
            deApp?.(e);
            return;
        }
        // Enter e Espaço: sem a ação do navegador (o clique, o envio do formulário) e sem subir para a linha em volta.
        if (e.key === "Enter" || e.key === " ")
            barrar(e);
    };
    return { onClick: barrar, onClickCapture: barrar, onDoubleClick: undefined, onDoubleClickCapture: undefined, onAuxClick: undefined,
        onAuxClickCapture: undefined, onMouseDown: undefined, onMouseDownCapture: undefined, onMouseUp: undefined, onMouseUpCapture: undefined,
        onPointerDown: undefined, onPointerDownCapture: undefined, onPointerUp: undefined, onPointerUpCapture: undefined,
        onTouchStart: undefined, onTouchStartCapture: undefined, onTouchEnd: undefined, onTouchEndCapture: undefined, onKeyPress: undefined,
        onKeyDown: tecla(d.onKeyDown), onKeyDownCapture: d.onKeyDownCapture && tecla(d.onKeyDownCapture),
        onKeyUp: tecla(d.onKeyUp), onKeyUpCapture: d.onKeyUpCapture && tecla(d.onKeyUpCapture) };
}
const semAviso = () => () => { };
// type="button" por default: o default do HTML é submit, e um "Cancelar"/"Remover"
// dentro de <form> dispararia a ação principal (auditoria 18/07/2026, ALTO 1).
// Quem quer submeter passa type="submit" explícito (como o MessageComposer faz).
// O nome da combinação para o `aria-keyshortcuts`: as teclas juntas por "+", com os nomes da especificação (o ESPAÇO
// separa atalhos ALTERNATIVOS — "Ctrl K" quer dizer "Ctrl" ou "K"). O texto solto passa como veio, como antes.
const NOME_DA_TECLA = { ctrl: "Control", control: "Control", "⌃": "Control", cmd: "Meta", command: "Meta", "⌘": "Meta", meta: "Meta",
    shift: "Shift", "⇧": "Shift", alt: "Alt", option: "Alt", "⌥": "Alt", enter: "Enter", "↵": "Enter", esc: "Escape", escape: "Escape" };
const atalhoAnunciado = (kbd) => typeof kbd === "string" ? (kbd || undefined)
    : kbd && kbd.length > 0 ? kbd.map(k => NOME_DA_TECLA[k.toLowerCase()] ?? k).join("+") : undefined;
export const Button = forwardRef(function Button({ variant: variantPedida, appearance, tone, size: sizePedido, quiet, loading, leadingIcon, trailingIcon, leading, trailing, className, children, disabled: disabledPedido, type = "button", href, fullWidth, grow, target, rel, download, kbd, onPress, onClick: onClickPedido, onClickCapture, "aria-disabled": ariaDisabled, render, share, glow, ring, onHoldConfirm, holdDuration = 1200, holdConfirmed, loadingText, keepWidth, ...props }, ref) {
    const grupo = React.useContext(GrupoDeBotoesContext);
    const onClick = juntarToque(onPress, onClickPedido);
    // O `pressed` saiu do Button no 1.0-A (0.76.0): o botão que fica ligado é o `Toggle`, que guarda o estado.
    const variant = variantPedida ?? grupo?.variant;
    const size = sizePedido ?? grupo?.size ?? "md";
    const disabled = disabledPedido ?? grupo?.disabled;
    // G-AXIS-04 — `size` aceita valor simples, responsivo por viewport ou adaptativo por container.
    // SOMATIVO por construção: valor simples continua emitindo `btn-sm`, byte por byte a mesma classe
    // de antes, e por isso nenhuma baseline se mexe. Só o valor responsivo entra pela camada genérica
    // (`size-*` + `vp-*:`/`ct-*:`), que existe uma vez no core para todo o sistema.
    // Quem decide é o CSS: nada aqui observa largura, e o HTML do servidor já sai correto.
    const responsivo = ehResponsivo(size);
    const base = valorBase(size) ?? "md";
    // Ocupado com `loadingText` (o lote 149): o texto troca pelo dele; com `false`, sai (fica só para o leitor de tela) e o botão
    // vira círculo — a não ser que peça a largura (`fullWidth`, `grow`).
    const trocaOcupado = !!loading && loadingText !== undefined;
    const circulo = trocaOcupado && loadingText === false && !fullWidth && !grow;
    const pele = buttonSkin(variant, appearance, tone);
    const cls = cx("btn", pele, responsivo ? classesResponsivas("size", size) : (base !== "md" && `btn-${base}`), fullWidth && "btn-block", grow && "btn-grow", quiet && "btn-quiet", circulo && "btn-loading-circle", className);
    // kbd dentro do botão: mostra o atalho E o anuncia (aria-keyshortcuts), senão é enfeite.
    // 🔴 OCUPADO TROCA, NÃO ACRESCENTA (01/10/2026, achado pelo Victor no aureauds.dev): a rodinha
    // entrava ANTES do ícone, e no `IconButton` — 36 de largura fixa — rodinha e glifo não cabiam:
    // medido no catálogo, a rodinha começava 4px FORA do botão, à esquerda, com o disquete ainda ao
    // lado. A referência troca (no exemplo de estado ocupado da doc do botão dela, a rodinha
    // entra no lugar do ícone). Aqui também: ocupado, a rodinha toma o lugar do ícone
    // da frente; e sem conteúdo (o `IconButton` ocupado) o invólucro vazio some, senão o `gap` dele
    // empurraria a rodinha para fora do centro. Fora do estado ocupado o HTML é o mesmo de antes.
    const temConteudo = children != null && children !== false;
    // O BOTÃO QUE SE TRANSFORMA (o lote 124, ADR-0096): o texto de uma palavra só (string ou número) troca pelo
    // `TextoQueTroca` — só as letras que mudam sobem do borrão —, a largura acompanha com a mola suave e os ícones entram e
    // saem (`useIconesQueTrocam`). Em repouso o HTML é o de antes: o `TextoQueTroca` É o `<span>` do texto.
    const textoPedido = typeof children === "string" || typeof children === "number" ? String(children) : null;
    const texto = trocaOcupado ? (loadingText === false ? null : loadingText) : textoPedido;
    const raiz = useRef(null);
    const juntarRef = React.useCallback((n) => { raiz.current = n; if (typeof ref === "function")
        ref(n);
    else if (ref)
        ref.current = n; }, [ref]);
    const chaveDaForma = `${texto ?? ""}|${loading ? 1 : 0}|${circulo ? 1 : 0}|${String(leadingIcon ?? "")}|${String(trailingIcon ?? "")}`;
    // A LARGURA QUE FICA (o lote 152, `keepWidth`): a cada troca, o mínimo é a maior largura que o botão já teve. Antes do
    // `useLarguraComMola`, para ele ler a largura nova já com o mínimo: mais estreito, nada anda; mais largo, anda com a mola.
    const maiorLargura = useRef(0);
    React.useLayoutEffect(() => {
        const el = raiz.current;
        if (!keepWidth || !el)
            return;
        el.style.removeProperty("min-inline-size");
        maiorLargura.current = Math.max(maiorLargura.current, el.getBoundingClientRect().width);
        el.style.minInlineSize = `${maiorLargura.current}px`;
    }, [chaveDaForma, keepWidth]);
    useLarguraComMola(raiz, chaveDaForma, !fullWidth && !grow);
    useIconesQueTrocam(raiz, chaveDaForma);
    // o tom muda na mesma mola (o lote 149): a pele nova chega com a mola suave
    useTomQueMuda(raiz, pele);
    // SEGURAR PARA CONFIRMAR (o lote 124): com `onHoldConfirm`, o clique não age — a ação só vem depois de segurar
    // `holdDuration` ms. O cheio é uma cópia do conteúdo, na cor cheia, recortada até onde o tempo chegou (`--hold`).
    const segurar = useSegurar(raiz, { ativo: !!onHoldConfirm && !disabled && !loading && !(ariaDisabled === true || ariaDisabled === "true"), duracao: holdDuration, aoConfirmar: onHoldConfirm, confirmado: holdConfirmed });
    const idDaDica = React.useId();
    // No círculo, só a rodinha (os ícones, o atalho e os encaixes saem; o nome fica para o leitor de tela).
    const inner = circulo ? _jsxs(_Fragment, { children: [_jsx("span", { className: "spinner" }), _jsx("span", { className: "sr-only", children: children })] }) : _jsxs(_Fragment, { children: [leading, loading ? _jsx("span", { className: "spinner" }) : leadingIcon && _jsx(Icon, { name: leadingIcon }), (temConteudo || !loading || trocaOcupado) && (texto !== null ? _jsx(TextoQueTroca, { children: texto }) : _jsx("span", { children: children })), typeof kbd === "string" ? (kbd && _jsx(Kbd, { className: "btn-kbd", children: kbd })) : kbd && kbd.length > 0 && _jsx("span", { className: "btn-kbds", children: kbd.map((k, i) => _jsx(Kbd, { className: "btn-kbd", children: k }, i)) }), trailingIcon && _jsx(Icon, { name: trailingIcon }), trailing] });
    // INERTE ≠ DESABILITADO, e a diferença é medida (M4, 13/08/2026): `disabled` tira o botão da
    // ordem de foco, então quem navega por teclado nunca alcança a explicação de POR QUE não dá — e
    // "não dá porque você não tem permissão" é justamente o caso em que a explicação é tudo. O
    // embrulho de <span> que uma das referências documenta resolve o ponteiro e não resolve o teclado (span nasce
    // com tabIndex -1, medido). Com `aria-disabled` o botão continua focável e anunciado como
    // desabilitado, e é ESTE componente que tem de barrar a ativação — o atributo é só semântica.
    // Mesmo remendo do AUD-0004, que já barrava o link desabilitado; aqui ele alcança o <button>.
    // OCUPADO é o mesmo caso (item 15b): com `disabled`, o botão em foco jogava o foco no corpo da página, e não o trazia de
    // volta. Por isso o ocupado é `aria-disabled`, e não `disabled`. Antes de o React ligar os avisos (a página pronta do
    // servidor) ele continua `disabled`: ali não há quem barre o clique, e um `submit` enviaria o formulário.
    const inerte = ariaDisabled === true || ariaDisabled === "true";
    const off = disabled || loading;
    const hidratado = React.useSyncExternalStore(semAviso, () => true, () => false);
    const ocupado = !!loading && !disabled;
    const preso = !disabled && (!!loading || inerte);
    // A TECLA QUE ATRAVESSA O OCUPADO NÃO AGE DE NOVO: o Enter segurado repete o clique, e o botão que volta a tempo de receber a
    // repetição salvaria outra vez. Só vale para quem usa `loading`.
    const atravessou = useRef(false);
    React.useLayoutEffect(() => { if (loading)
        atravessou.current = true; }, [loading]);
    const umaVezPorTecla = loading === undefined ? undefined : (e) => {
        if (e.key === "Enter") {
            if (!e.repeat)
                atravessou.current = false;
            else if (atravessou.current) {
                e.preventDefault();
                return;
            }
        }
        props.onKeyDown?.(e);
    };
    const shared = { "aria-keyshortcuts": atalhoAnunciado(kbd), "aria-busy": loading || undefined,
        "data-glow": glow === undefined ? undefined : String(glow), "data-ring": ring === undefined ? undefined : String(ring) };
    // GAR-14: o `share` emite a mesma marcação que o `aurea.js` lê ([data-aurea-share]) — o catálogo
    // estático não hidrata, e é ela que faz o botão funcionar lá. Os textos vão junto, na língua do app.
    const s = useAureaStrings();
    const dentroDoProvider = React.useContext(DentroDoProviderContext);
    const marcaDoShare = share ? { "data-aurea-share": "", "data-aurea-share-url": share.url, "data-aurea-share-title": share.title,
        "data-aurea-share-text": share.text, "data-aurea-share-copied": s.linkCopied, "data-aurea-share-failed": s.linkCopyFailed } : undefined;
    // O clique do app roda primeiro; se ele cancelar (`preventDefault`), o botão não compartilha. O
    // `preventDefault` daqui avisa o `aurea.js` de que o clique já foi atendido.
    const aoClicarNoShare = share ? (e) => {
        onClick?.(e);
        if (e.defaultPrevented)
            return;
        e.preventDefault();
        void compartilhar(e.currentTarget, share, s, dentroDoProvider);
    } : onClick;
    // AUD-0004 (12/08/2026): o ramo de LINK desabilitado tirava o `href` e punha `aria-disabled`, e
    // deixava o `onClick` passar intacto — então um link "desabilitado" continuava executando a ação
    // ao ser clicado, e o `loading` também. Não há `disabled` em `<a>`: quem tem de barrar a ativação
    // é este componente. O ramo de `<button>` nunca teve o defeito, porque `disabled` no elemento
    // nativo já barra o evento — por isso a correção mora só aqui.
    // Os dois handlers de click saem de `props`: no React, onClickCapture roda antes do onClick e
    // também precisa ser barrado. `stopPropagation` evita o handler de bolha em um ancestral.
    const eventos = (off || inerte) ? inertes(props) : { onClick: onClick, onClickCapture: onClickCapture };
    // M-01: com `render`, o elemento de quem chama é o botão. Os atributos dele vêm por cima dos nossos
    // (como no `fundirRender`), a classe soma, o conteúdo é o do botão — e, desativado ou carregando,
    // o bloqueio vem POR ÚLTIMO: nenhum `onClick` do elemento passa.
    if (render) {
        const dele = (render.props ?? {});
        return cloneElement(render, { ref: juntarRef, ...shared, ...props, ...dele, className: cx(cls, dele.className), ...((off || inerte) ? { "aria-disabled": true, ...inertes({ ...props, ...dele }) } : { onClick: dele.onClick ?? onClick, onClickCapture: dele.onClickCapture ?? onClickCapture, ...(umaVezPorTecla && !dele.onKeyDown && { onKeyDown: umaVezPorTecla }) }), children: inner });
    }
    if (href !== undefined)
        return _jsx("a", { ref: juntarRef, className: cls, target: target, rel: rel, download: download, ...shared, ...props, ...(off ? { "aria-disabled": true } : { href }), ...eventos, children: inner });
    // A dica ("pressione e segure") fica FORA do botão: dentro, ela entraria no nome dele.
    const estado = { disabled: disabled || (!!loading && !hidratado), "aria-disabled": inerte || ocupado || undefined };
    if (onHoldConfirm)
        return _jsxs(_Fragment, { children: [_jsxs("button", { ref: juntarRef, type: type, className: cx(cls, "btn-hold"), ...estado, "aria-describedby": cx(idDaDica, props["aria-describedby"]), ...shared, ...props, ...(preso ? inertes(props) : segurar), onClick: preso ? barrar : (e) => e.preventDefault(), children: [inner, _jsx("span", { className: "btn-hold-fill", "aria-hidden": "true", children: inner })] }), _jsx("span", { id: idDaDica, className: "sr-only", children: s.holdToConfirm })] });
    return _jsx("button", { ref: juntarRef, type: type, className: cls, ...estado, ...shared, ...marcaDoShare, onClick: aoClicarNoShare, onClickCapture: onClickCapture, ...props, ...(preso ? inertes(props) : umaVezPorTecla && { onKeyDown: umaVezPorTecla }), children: inner });
});
function temConteudoVisivel(children) {
    const itens = React.Children.toArray(children);
    return itens.some(item => {
        if (typeof item === "string")
            return item.trim().length > 0;
        if (typeof item === "number" || typeof item === "bigint")
            return true;
        if (!React.isValidElement(item))
            return false;
        const p = item.props;
        if (p["aria-hidden"] === true || p["aria-hidden"] === "true")
            return false;
        if (typeof p["aria-label"] === "string" && p["aria-label"].trim())
            return true;
        if (typeof p.alt === "string" && p.alt.trim())
            return true;
        // Inspecionar `children` também cobre Fragment e elementos formatadores. Componente arbitrário
        // sem conteúdo inspecionável é tratado de modo conservador: precisa fornecer `label`.
        return temConteudoVisivel(p.children);
    });
}
// ESTE é o toggle da Aurea. O `pressed` do `Button` foi DEPRECIADO em favor dele (0.4.0) e saiu no 1.0-A (0.76.0,
// sai na 1.0): as doze referências pesquisadas em 18/08/2026 têm componente separado, e
// nenhuma põe o estado no botão comum.
// E a REGRA QUE FALTAVA ESTAR ESCRITA AQUI, de uma das referências e do APG: **o rótulo não muda
// entre os estados**. Se o texto vira "Mute"/"Unmute" ou "Play"/"Pause", não é toggle — é
// botão de ação, porque quem lê tela ouve o rótulo NOVO e o estado ao mesmo tempo e não sabe
// se o botão descreve o que é ou o que fará.
export function Toggle({ pressed, defaultPressed, onPressedChange, value, icon, label, size: sizePedido, disabled, id, className, children, variant = "default", pressedStyle, area }) {
    const grupo = React.useContext(GrupoDeBotoesContext);
    const size = sizePedido ?? grupo?.size;
    // O tipo barra o consumidor TypeScript; este aviso barra o de JavaScript, que não tem tipo nenhum.
    // Sem gate por NODE_ENV de propósito: o `dist` é saída de `tsc`, então `process` não existe no
    // navegador e a referência quebraria o render — e um controle sem nome merece aparecer em produção
    // também. Segue o idioma do próprio motor, que usa `console.error` para invariante violada.
    // O tipo barra false/null/undefined diretos. Runtime ainda precisa cobrir os vazios que o tipo não
    // consegue expressar: string em branco, array/Fragment vazio e elemento só decorativo.
    const textoVisivel = temConteudoVisivel(children);
    const rotuloVisivel = typeof label === "string" && label.trim().length > 0;
    if (!textoVisivel && !rotuloVisivel)
        console.error("Aurea: <Toggle> sem `children` visível e sem `label` não tem nome acessível — quem usa leitor de tela encontra um botão anônimo. Passe `label` quando o toggle for só ícone.");
    // O tamanho pela MESMA conta do `Button` (0.32.0): até a 0.31.0 era `size!=="md"&&\`btn-${size}\``, e
    // sem `size` saía a classe `btn-undefined` (medido no catálogo, nos três botões do `ToggleGroup`); com
    // valor responsivo sairia `btn-[object Object]`.
    const tamanho = ehResponsivo(size) ? classesResponsivas("size", size) : ((valorBase(size) ?? "md") !== "md" && `btn-${valorBase(size)}`);
    return _jsxs(BaseToggle, { id: id, value: value, disabled: disabled, pressed: pressed, defaultPressed: defaultPressed, onPressedChange: soOValor(onPressedChange), "aria-label": textoVisivel ? undefined : (rotuloVisivel ? label : undefined), "data-pressed-style": pressedStyle, className: cx("btn", variant === "ghost" ? "btn-ghost" : "btn-tertiary", !area && tamanho, !textoVisivel && !area && "btn-icon", "toggle", area && "toggle-area", area === "pill" && "toggle-area-pill", className), children: [icon && _jsx(Icon, { name: icon }), children] });
}
// default ghost (não secondary): um ícone-ação solto — hambúrguer, tema, fechar — é sem
// caixa por convenção (pedido do Victor: hambúrguer sem borda). Quem quer a caixa passa
// variant. Alinha o React ao HTML dos docs, onde .btn-icon já é transparente.
// Ocupado, o glifo SAI e a rodinha fica sozinha no centro — ver o `inner` do `Button`.
// Dentro de um grupo com `variant`, o do grupo vale (0.32.0); solto, o padrão continua o fantasma.
export const IconButton = forwardRef(function IconButton({ label, icon, variant, className, loading, ...props }, ref) { const grupo = React.useContext(GrupoDeBotoesContext); return _jsx(Button, { ref: ref, variant: variant ?? (grupo?.variant ? undefined : "ghost"), className: cx("btn-icon", className), "aria-label": label, loading: loading, ...props, children: loading ? null : _jsx(Icon, { name: icon }) }); });
export const CloseButton = forwardRef(function CloseButton({ label, className, children, ...props }, ref) {
    const s = useAureaStrings();
    return _jsx(Button, { ref: ref, variant: "tertiary", className: cx("close-button", className), "aria-label": label ?? s.close, ...props, children: children ?? _jsx(Icon, { name: "x", weight: "bold" }) });
});
function trocarTemaAtravessando(botao, modo, trocar) {
    const doc = document, html = document.documentElement;
    const mola = molaDoToken(html, "smooth");
    if (!doc.startViewTransition || reduzMovimentoDaPagina() || !mola) {
        trocar();
        return;
    }
    const r = botao.getBoundingClientRect(), W = innerWidth, H = innerHeight, cx0 = r.left + r.width / 2, cy0 = r.top + r.height / 2;
    html.setAttribute("data-aurea-theme-transition", "");
    const vt = doc.startViewTransition(() => new Promise(pronto => {
        const obs = new MutationObserver(() => { obs.disconnect(); pronto(); });
        obs.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
        trocar();
        setTimeout(() => { obs.disconnect(); pronto(); }, 150);
    }));
    // a revelação dura o dobro da mola suave até o círculo cobrir a tela; o eclipse, um pouco mais (ele anda mais)
    const tempo = { duration: mola.duration * 1.1, easing: mola.easing };
    vt.ready.then(() => {
        if (modo === "eclipse") {
            const R = Math.hypot(W, H);
            html.animate({ clipPath: [`circle(${R}px at ${-R}px ${H / 2}px)`, `circle(${R}px at ${W / 2}px ${H / 2}px)`] }, { ...tempo, duration: tempo.duration * 1.25, pseudoElement: "::view-transition-new(root)" });
            html.animate({ filter: ["brightness(1)", "brightness(.55)"] }, { ...tempo, duration: tempo.duration * 1.25, pseudoElement: "::view-transition-old(root)" });
        }
        else {
            const raio = Math.hypot(Math.max(cx0, W - cx0), Math.max(cy0, H - cy0));
            html.animate({ clipPath: [`circle(0px at ${cx0}px ${cy0}px)`, `circle(${raio}px at ${cx0}px ${cy0}px)`] }, { ...tempo, pseudoElement: "::view-transition-new(root)" });
        }
    }, () => { });
    vt.finished.then(() => html.removeAttribute("data-aurea-theme-transition"), () => html.removeAttribute("data-aurea-theme-transition"));
}
const SEM_CHAVE = { current: null };
const reduzMovimentoDaPagina = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const ThemeToggle = forwardRef(function ThemeToggle({ className, mode = "light-dark", transition = "reveal", ...props }, ref) {
    const { theme, preference, toggleTheme, setTheme } = useAureaTheme();
    const s = useAureaStrings();
    const escuro = theme === "dark";
    // O SOL E A LUA TROCAM GIRANDO (o lote 124): o ícone novo entra de um quarto de volta, pequeno e borrado, com a mola
    // firme. A primeira pintura não gira (o tema que chega ao abrir a página não é uma troca).
    const icone = useRef(null);
    const temaDeAntes = useRef(theme);
    const juntarRef = React.useCallback((n) => { icone.current = n; if (typeof ref === "function")
        ref(n);
    else if (ref)
        ref.current = n; }, [ref]);
    React.useLayoutEffect(() => {
        const antes = temaDeAntes.current;
        temaDeAntes.current = theme;
        const el = icone.current?.querySelector("svg");
        if (antes === undefined || antes === theme || !el || !podeAnimar(icone.current))
            return;
        const mola = molaDoToken(el, "firm");
        if (!mola)
            return;
        // O ÍCONE EMPURRA PARA O LADO ESCOLHIDO (o lote 149): ele chega andando `--space-1` no sentido do tema escolhido — para o
        // fim da linha ao ir ao escuro (o segundo, na ordem claro, escuro), para o começo ao voltar ao claro. Na escrita da
        // direita para a esquerda, o fim da linha é a esquerda.
        const sentido = (theme === "dark" ? 1 : -1) * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
        el.animate([{ transform: `translateX(calc(var(--space-1) * ${-sentido})) rotate(-90deg) scale(.5)`, filter: "blur(4px)", opacity: 0 }, { transform: "none", filter: "blur(0)", opacity: 1 }], mola);
    }, [theme]);
    const nome = React.useId();
    // A CHAVE DE TRÊS POSIÇÕES COM MOVIMENTO (o lote 149): o fundo da escolhida desliza da de antes à nova com a mola firme (o
    // `useDeslize` do segmento), e o glifo dela chega empurrado no sentido da escolha. No alto contraste do Windows nada desliza.
    const chave3 = useRef(null);
    const forcadas = typeof matchMedia === "function" && matchMedia("(forced-colors: active)").matches;
    // A escolhida fica branca desde o clique (decisão de 05/12/2026): o fundo que anda passa por trás dela.
    useDeslize(mode === "light-dark-system" && !forcadas ? chave3 : SEM_CHAVE, ".theme-switch-option:has(:checked)", preference, { manterFundo: true });
    const preferenciaDeAntes = useRef(preference);
    React.useLayoutEffect(() => {
        const antes = preferenciaDeAntes.current;
        preferenciaDeAntes.current = preference;
        const raiz = chave3.current;
        if (mode !== "light-dark-system" || !raiz || antes === preference || !podeAnimar(raiz))
            return;
        const ordem = ["light", "dark", "system"], de = ordem.indexOf(antes ?? ""), para = ordem.indexOf(preference ?? "");
        if (de < 0 || para < 0)
            return;
        const glifo = raiz.querySelector(".theme-switch-option:has(:checked) .icon");
        const mola = molaDoToken(raiz, "firm");
        if (!glifo || !mola)
            return;
        const sentido = Math.sign(para - de) * (getComputedStyle(raiz).direction === "rtl" ? -1 : 1);
        glifo.animate([{ transform: `translateX(calc(var(--space-1) * ${-sentido}))` }, { transform: "none" }], mola);
    }, [preference]);
    // A CHAVE DE TRÊS POSIÇÕES (15/10/2026, o Victor: "A, B, C, pode"): a do topo da referência, medida nela — a
    // cápsula de 34 com as três opções de 26 e o glifo de 16. São botões de opção NATIVOS, como as amostras do
    // `ColorSwatch`: a escolha única e as setas são do navegador. A escolhida tem o glifo cheio (ADR-0053) e a pele da
    // aba escolhida (ADR-0059). Quem escolhe é o provider (`"system"` segue o sistema).
    if (mode === "light-dark-system") {
        const opcoes = [["light", "sun", s.themeLight], ["dark", "moon", s.themeDark], ["system", "monitor", s.themeSystem]];
        return _jsx("div", { ref: chave3, role: "radiogroup", "aria-label": s.themeChoice, className: cx("theme-switch", className), children: opcoes.map(([v, icone, rotulo]) => {
                const marcada = preference === v;
                return _jsxs("label", { className: "theme-switch-option", children: [_jsx("input", { type: "radio", className: "theme-switch-input", name: nome, value: v, checked: marcada, disabled: props.disabled, "aria-label": rotulo, onChange: () => setTheme(v) }), _jsx(Icon, { name: icone, size: "sm", weight: marcada ? "fill" : "regular" })] }, v);
            }) });
    }
    // O corpo do `IconButton`, escrito aqui só para o glifo sair na forma CHEIA (ADR-0053: a lua e o
    // sol cheios, como os do conjunto de ícones anterior, aprovados pela imagem em 25/09/2026). O `IconButton` público não
    // tem peso de ícone.
    return _jsx(Button, { ref: juntarRef, variant: "ghost", className: cx("btn-icon", escuro ? "theme-toggle-sun" : "theme-toggle-moon", className), "aria-label": escuro ? s.themeToLight : s.themeToDark, onClick: (e) => { if (transition === "none")
            toggleTheme();
        else
            trocarTemaAtravessando(e.currentTarget, transition, toggleTheme); }, ...props, children: _jsx(Icon, { name: escuro ? "sun" : "moon", weight: "fill" }) });
});
export function ButtonGroup({ label, orientation, variant, size, fullWidth, disabled, detached, className, ref: deFora, onPointerOver, onPointerLeave, ...props }) {
    const s = useAureaStrings();
    const grupo = React.useMemo(() => ({ variant, size, disabled }), [variant, size, disabled]);
    const raiz = useRef(null);
    const juntarRef = React.useCallback((n) => { raiz.current = n; if (typeof deFora === "function")
        deFora(n);
    else if (deFora)
        deFora.current = n; }, [deFora]);
    const segue = useDestaqueQueSegue(raiz);
    return _jsx(GrupoDeBotoesContext.Provider, { value: grupo, children: _jsx("div", { ref: juntarRef, role: "group", "aria-label": label ?? s.optionsLabel, className: cx("btn-group", peleDoEixo("btn-group", orientation, "horizontal", "btn-group"), detached && "btn-group-detached", fullWidth && "btn-group-full", className), onPointerOver: e => { onPointerOver?.(e); segue.sobre(e); }, onPointerLeave: e => { onPointerLeave?.(e); segue.sai(); }, ...props }) });
}
// O DESTAQUE QUE SEGUE O MOUSE (o lote 132, o 1.0-G, a onda 3). Num grupo de botões SEM FUNDO (os fantasmas), o fundo do
// botão sob o mouse desliza de um botão ao outro com a mola firme, em vez de sumir num e acender no outro. É o mesmo
// `useDeslize` do `SegmentedControl` e do `Tabs`: ele copia a pintura do botão novo e a leva da posição do de antes.
// Num grupo de botões COM fundo, não: a peça de passagem anda atrás dos botões, e o fundo dos vizinhos a cobriria. Só o
// mouse (o toque não tem "passar por cima"); pelo teclado, o foco aparece na hora. Em repouso nada muda: as duas marcas
// (`data-hover-follow` no grupo, `data-hover-follow-at` no botão) só existem com o mouse dentro do grupo.
function useDestaqueQueSegue(raiz) {
    const [chave, setChave] = React.useState(0);
    useDeslize(raiz, ":scope > [data-hover-follow-at]", chave);
    const marcado = () => raiz.current?.querySelector(":scope > [data-hover-follow-at]") ?? null;
    return {
        sobre(e) {
            const g = raiz.current;
            if (e.pointerType !== "mouse" || !g || coresForcadas())
                return;
            const b = e.target?.closest?.(".btn");
            if (!b || b.parentElement !== g || b.matches(":disabled,[aria-disabled=true]") || b.hasAttribute("data-hover-follow-at"))
                return;
            if (!g.hasAttribute("data-hover-follow")) {
                const outro = [...g.children].find(c => c !== b && c.classList.contains("btn"));
                if (!outro || !semFundo(getComputedStyle(outro).backgroundColor))
                    return;
                g.setAttribute("data-hover-follow", "");
            }
            marcado()?.removeAttribute("data-hover-follow-at");
            b.setAttribute("data-hover-follow-at", "");
            setChave(c => c + 1);
        },
        sai() {
            const g = raiz.current;
            if (!g?.hasAttribute("data-hover-follow"))
                return;
            marcado()?.removeAttribute("data-hover-follow-at");
            g.removeAttribute("data-hover-follow");
            setChave(c => c + 1);
        },
    };
}
// NO ALTO CONTRASTE DO WINDOWS NADA DESLIZA: o sistema troca a cor da peça de passagem pela do fundo, e o escolhido (que
// fica sem fundo durante a passagem) sumia por um instante — a varredura das cores forçadas pegou, no pedido #191. Lá, o
// escolhido troca na hora, como antes.
const coresForcadas = () => typeof matchMedia === "function" && matchMedia("(forced-colors: active)").matches;
const semFundo = (cor) => { const c = cor.split(" ").join(""); return c === "transparent" || c.endsWith(",0)") || c.endsWith("/0)"); };
// Toolbar: roving tabindex (setas navegam, Tab entra/sai) via Base UI.
// G-AXIS-06 — o valor responsivo RESOLVIDO é a única fonte de verdade: ele vai para o motor, o
// motor publica `data-orientation`/`aria-orientation` e ajusta o teclado, e a pele reage ao
// atributo publicado. Nada de o CSS decidir a orientação por breakpoint enquanto o atributo
// diz outra coisa — seriam duas fontes de verdade e uma janela em que visual e comportamento
// divergem. Ver `decisions/0047-css-first-para-apresentacao-runtime-para-semantica.md`.
// `pressedStyle` (ADR-0084): a cor do ligado de todos os botões de dentro; cada um pode trocar a sua.
// `tone="brand"` (o site B — a barra de seleção da página inicial, aprovada pela bancada em 01/11/2026, o D-7.7, a forma B):
// a barra AMARELA, de 52, o texto na tinta, 600, e os botões de dentro BRANCOS com a tinta. Sem `tone`, a barra de sempre.
// A BARRA QUE NÃO CABE (a auditoria da Codex, lote C, 11/12/2026 — o Victor, olhando a bancada: *"O menu Mais"*). A barra
// deitada fica SEMPRE numa linha só, na cápsula. O que não cabe sai dela e vai para o botão de três pontinhos no fim
// ("More"), que abre o menu da Aurea com o ícone e o nome de cada um; com mais espaço, os botões voltam. Antes ela quebrava
// a linha DENTRO da cápsula, que virava uma caixa alta com o resto embaixo (o mapa da página do `DependencyGraph`, a barra
// amarela de seleção, as vitrines das páginas). É o que fazem as referências que tratam o "não cabe" (Primer, React
// Spectrum, Fluent, Carbon); a principal e a nº 1 nunca quebram a linha.
// Quem não cabe continua na página, escondido (`data-overflowing`): o motor pula nas setas o que não está à vista, e o item
// do menu aperta o botão de verdade — a ação, o desligado e o ligado (`aria-pressed`) são os do botão.
// O ESPAÇO da barra: ela nunca passa da borda de dentro da caixa mais próxima que corta ou rola (a moldura de um exemplo,
// o mapa) — sem caixa, a página. Sem isso, a barra de uma linha empurraria o pai que cresce com ela (a coluna centrada de
// um exemplo), e a caixa de fora rolaria.
// O `aurea.js` faz o mesmo cálculo na marcação pura (a barra sem a marca `data-overflow`, como as vitrines do site).
const ITENS_DA_BARRA = "button:not(.toolbar-more),a[href]";
function caixaQueLimita(tb) {
    const doc = tb.ownerDocument, win = doc.defaultView;
    for (let c = tb.parentElement; c && c !== doc.body && c !== doc.documentElement; c = c.parentElement) {
        if (win && win.getComputedStyle(c).overflowX !== "visible")
            return c;
    }
    return doc.documentElement;
}
// O separador e o grupo que ficaram sem nada à vista depois deles saem junto.
function arrumarSobras(tb, mais) {
    for (const g of tb.querySelectorAll(".toolbar-group")) {
        if ([...g.querySelectorAll(ITENS_DA_BARRA)].some(b => !b.hasAttribute("data-overflowing")))
            g.removeAttribute("data-overflowing");
        else
            g.setAttribute("data-overflowing", "");
    }
    let depois = false;
    const filhos = [...tb.children].filter(c => c !== mais);
    for (let i = filhos.length - 1; i >= 0; i--) {
        const c = filhos[i];
        if (c.classList.contains("toolbar-sep")) {
            if (depois)
                c.removeAttribute("data-overflowing");
            else
                c.setAttribute("data-overflowing", "");
            continue;
        }
        if (!c.hasAttribute("data-overflowing"))
            depois = true;
    }
}
/** Quantos botões foram para o menu "More" (zero: todos cabem). Sem o botão "More" na página ainda (ele só existe quando
 *  algum botão sai), devolve 1 quando não cabe: o componente o desenha e mede de novo, já com ele. */
function medirTransbordo(tb, mais) {
    for (const el of tb.querySelectorAll("[data-overflowing]"))
        el.removeAttribute("data-overflowing");
    if (mais)
        mais.hidden = true;
    tb.style.maxInlineSize = "";
    const caixa = caixaQueLimita(tb), win = tb.ownerDocument.defaultView;
    if (win) {
        const cs = win.getComputedStyle(caixa), r = caixa.getBoundingClientRect();
        const raiz = caixa === tb.ownerDocument.documentElement;
        const esquerda = raiz ? 0 : r.left + caixa.clientLeft + parseFloat(cs.paddingLeft);
        const dentro = caixa.clientWidth - (raiz ? 0 : parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight));
        const t = tb.getBoundingClientRect();
        if (t.right > esquerda + dentro + 0.5 || t.left < esquerda - 0.5)
            tb.style.maxInlineSize = `${Math.max(0, Math.floor(dentro - Math.max(0, t.left - esquerda)))}px`;
    }
    if (tb.scrollWidth <= tb.clientWidth + 1)
        return 0;
    if (!mais)
        return 1;
    mais.hidden = false;
    const itens = [...tb.querySelectorAll(ITENS_DA_BARRA)];
    let n = 0;
    for (let i = itens.length - 1; i >= 0 && tb.scrollWidth > tb.clientWidth + 1; i--) {
        itens[i].setAttribute("data-overflowing", "");
        n++;
        arrumarSobras(tb, mais);
    }
    return n;
}
function lerFora(tb) {
    return [...tb.querySelectorAll(ITENS_DA_BARRA)].filter(el => el.hasAttribute("data-overflowing")).map(el => {
        const p = el.getAttribute("aria-pressed");
        return { el, nome: el.getAttribute("aria-label") || el.textContent?.trim() || "", icone: el.querySelector("svg"),
            desligado: el.disabled || el.getAttribute("aria-disabled") === "true", ligado: p == null ? null : p === "true" };
    });
}
// O ícone do botão de verdade, copiado para o item do menu (o nó, nunca o texto do HTML).
function IconeDoBotao({ icone }) {
    return icone ? _jsx("span", { className: "toolbar-more-icon", "aria-hidden": "true", ref: el => { if (el && !el.firstChild)
            el.appendChild(icone.cloneNode(true)); } }) : null;
}
function PopupDoMais({ label, children }) {
    const ref = useRef(null);
    useDestaqueQueDesliza(ref);
    return _jsx(BaseMenu.Popup, { ref: ref, className: "menu", "aria-label": label, "data-menu-vida": "", children: children });
}
const BotaoMais = forwardRef(function BotaoMais({ barra, label }, ref) {
    const portal = usePortalContainer();
    const [itens, setItens] = React.useState([]);
    const reler = () => { if (barra.current)
        setItens(lerFora(barra.current)); };
    return _jsxs(BaseMenu.Root, { onOpenChange: aberto => { if (aberto)
            reler(); }, children: [_jsx(BaseToolbar.Button, { ref: ref, render: _jsx(BaseMenu.Trigger, { render: _jsx(Button, { variant: "ghost", className: "btn-icon toolbar-more", "aria-label": label }) }), children: _jsx(Icon, { name: "dots-three" }) }), _jsx(BaseMenu.Portal, { container: portal, children: _jsx(BaseMenu.Positioner, { className: "positioner", side: "bottom", align: "end", sideOffset: 6, children: _jsx(PopupDoMais, { label: label, children: itens.map((x, i) => x.ligado == null
                            ? _jsxs(BaseMenu.Item, { className: "menu-item", disabled: x.desligado, onClick: () => x.el.click(), children: [_jsx(IconeDoBotao, { icone: x.icone }), x.nome] }, i)
                            // O botão de ligar (negrito, itálico) vira o item de marcar, com o visto; o menu fica aberto, como no menu da Aurea.
                            : _jsxs(BaseMenu.CheckboxItem, { className: "menu-item", disabled: x.desligado, checked: x.ligado, onCheckedChange: () => { x.el.click(); requestAnimationFrame(reler); }, children: [_jsx("span", { className: "menu-mark", "aria-hidden": "true", children: _jsx(BaseMenu.CheckboxItemIndicator, { children: _jsx(Icon, { name: "check", size: "sm" }) }) }), _jsx(IconeDoBotao, { icone: x.icone }), x.nome] }, i)) }) }) })] });
});
export function Toolbar({ orientation, label, className, pressedStyle, tone = "default", children, ...props }) {
    const s = useAureaStrings();
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    const deitada = resolvida !== "vertical";
    const mais = useRef(null);
    const [fora, setFora] = React.useState(0);
    React.useLayoutEffect(() => {
        const tb = ancora.current;
        if (!tb || !deitada)
            return;
        const win = tb.ownerDocument.defaultView;
        if (!win)
            return;
        tb.setAttribute("data-overflow", "menu");
        let quadro = 0, adiada = false;
        const medir = () => setFora(medirTransbordo(tb, mais.current));
        // Com o foco no "More" ou o menu aberto, a medida ESPERA: ela esconde o botão por um instante para ver se tudo cabe, e
        // um botão escondido perde o foco — o Esc que fecha o menu devolveria o foco a nada. Ela roda quando o foco sai.
        const ocupado = () => { const m = mais.current; return !!m && (m === tb.ownerDocument.activeElement || m.getAttribute("aria-expanded") === "true"); };
        const refazer = () => { win.cancelAnimationFrame(quadro); quadro = win.requestAnimationFrame(() => { if (ocupado()) {
            adiada = true;
            return;
        } medir(); }); };
        const saiu = () => { if (adiada) {
            adiada = false;
            refazer();
        } };
        tb.addEventListener("focusout", saiu);
        medir();
        // Mede de novo quando muda o espaço (a caixa, a janela), o que está dentro (um botão que entra, um texto que muda), o
        // tamanho da letra e a densidade (atributos da raiz) e quando a fonte termina de chegar.
        const ro = typeof ResizeObserver === "function" ? new ResizeObserver(refazer) : null;
        ro?.observe(caixaQueLimita(tb));
        const mo = new MutationObserver(refazer);
        mo.observe(tb, { childList: true, subtree: true, characterData: true });
        const raiz = new MutationObserver(refazer);
        raiz.observe(tb.ownerDocument.documentElement, { attributes: true, attributeFilter: ["data-text", "data-contrast", "data-density", "data-brand", "class", "style"] });
        win.addEventListener("resize", refazer);
        const fontes = tb.ownerDocument.fonts;
        fontes?.addEventListener?.("loadingdone", refazer);
        return () => {
            win.cancelAnimationFrame(quadro);
            tb.removeEventListener("focusout", saiu);
            ro?.disconnect();
            mo.disconnect();
            raiz.disconnect();
            win.removeEventListener("resize", refazer);
            fontes?.removeEventListener?.("loadingdone", refazer);
            tb.removeAttribute("data-overflow");
            tb.style.maxInlineSize = "";
            for (const el of tb.querySelectorAll("[data-overflowing]"))
                el.removeAttribute("data-overflowing");
            setFora(0);
        };
    }, [deitada]);
    // O "More" só existe quando algum botão saiu. Quando ele aparece, a barra mede de novo, já com ele, antes de pintar.
    const comMais = deitada && fora > 0;
    React.useLayoutEffect(() => { const tb = ancora.current; if (comMais && tb && mais.current)
        setFora(medirTransbordo(tb, mais.current)); }, [comMais]);
    // `data-more-label`: o nome do "More" no idioma do app, para o `aurea.js` usar na barra que sai do servidor e não acende.
    return _jsxs(BaseToolbar.Root, { ref: ancora, orientation: resolvida, "aria-label": label ?? s.toolbarLabel, "data-pressed-style": pressedStyle, "data-more-label": deitada ? s.toolbarMore : undefined, className: cx("toolbar", tone === "brand" && "toolbar-brand", className), ...props, children: [children, comMais && _jsx(BotaoMais, { ref: mais, barra: ancora, label: s.toolbarMore })] });
}
export function ToolbarGroup({ label, className, ...props }) { return _jsx(BaseToolbar.Group, { "aria-label": label, className: cx("toolbar-group", className), ...props }); }
export function ToolbarSeparator({ className, ...props }) { return _jsx(BaseToolbar.Separator, { className: cx("toolbar-sep", className), ...props }); }
export const ToolbarButton = forwardRef(function ToolbarButton({ variant = "ghost", pressedStyle, pressed, ...props }, ref) { return _jsx(BaseToolbar.Button, { ref: ref, disabled: props.disabled, render: _jsx(Button, { variant: variant, "data-pressed-style": pressedStyle, "aria-pressed": pressed, ...props }) }); });
// O TRILHO CINZA DURANTE O DESLIZE (o lote 132). A peça que anda mora ATRÁS dos botões, e o cinza de cada vizinho a
// esconderia: durante a passagem os botões ficam sem fundo (a regra no `aurea.css`) e o cinza é desenhado por esta peça, do
// tamanho EXATO dos botões, do primeiro ao último. Não é o grupo que pinta: o grupo pode estar esticado pela coluna em volta
// (o Victor viu o cinza crescer até a borda e sumir de uma vez, na bancada de 01/12/2026). A peça só existe enquanto a de
// passagem existe — em repouso, nada muda.
function useTrilhoDoDeslize(raiz, chave) {
    React.useLayoutEffect(() => {
        const g = raiz.current;
        if (!g || !g.querySelector(":scope > .selection-indicator") || !g.querySelector(":scope > .btn-tertiary"))
            return;
        const botoes = [...g.querySelectorAll(":scope > .toggle")];
        if (!botoes.length)
            return;
        g.querySelector(":scope > .toggle-group-track")?.remove();
        const rr = g.getBoundingClientRect(), a = botoes[0].getBoundingClientRect(), z = botoes[botoes.length - 1].getBoundingClientRect();
        const x0 = Math.min(a.left, z.left), y0 = Math.min(a.top, z.top), x1 = Math.max(a.right, z.right), y1 = Math.max(a.bottom, z.bottom);
        const trilho = document.createElement("span");
        trilho.className = "toggle-group-track";
        trilho.setAttribute("aria-hidden", "true");
        Object.assign(trilho.style, { left: `${x0 - rr.left - g.clientLeft}px`, top: `${y0 - rr.top - g.clientTop}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
        g.prepend(trilho);
        // sai junto com a peça de passagem
        const vigia = new MutationObserver(() => { if (!g.querySelector(":scope > .selection-indicator")) {
            trilho.remove();
            vigia.disconnect();
        } });
        vigia.observe(g, { childList: true });
        return () => { vigia.disconnect(); trilho.remove(); };
    }, [chave]);
}
// O ESCOLHIDO DESLIZA (o lote 132, o 1.0-G, a onda 3): na escolha de UM SÓ (sem `multiple`) e com os botões colados, o
// fundo do ligado anda do botão de antes ao novo com a mola firme, como o `SegmentedControl` (o mesmo `useDeslize`). Na
// escolha de vários, cada botão acende no lugar, como sempre. Durante a passagem o grupo pinta o fundo dos botões
// (a regra no `aurea.css`), para a peça que anda por trás não sumir atrás dos vizinhos.
export function ToggleGroup({ value, defaultValue, onValueChange, multiple, orientation, disabled, label, className, children, size, fullWidth, detached, pressedStyle }) {
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    const grupo = React.useMemo(() => ({ size }), [size]);
    const [escolha, setEscolha] = React.useState(defaultValue);
    const desliza = !multiple && !detached && !coresForcadas();
    const chave = desliza ? (value ?? escolha)?.join(",") : undefined;
    useDeslize(ancora, desliza ? ":scope > .toggle[data-pressed]" : ":scope > [data-aurea-nunca]", chave);
    useTrilhoDoDeslize(ancora, chave);
    return _jsx(GrupoDeBotoesContext.Provider, { value: grupo, children: _jsx(BaseToggleGroup, { ref: ancora, value: value, defaultValue: defaultValue, onValueChange: (v) => { setEscolha(v); onValueChange?.(v); }, multiple: multiple, orientation: resolvida, disabled: disabled, "aria-label": label, "data-pressed-style": pressedStyle, className: cx("toggle-group", detached && "toggle-group-detached", fullWidth && "toggle-group-full", className), children: children }) });
}
