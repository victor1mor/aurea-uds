import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// SEM `"use client"`, e a ausência é o ponto deste arquivo — item O1 do PLANO-1.0, decidido na
// [ADR-0026](../../../decisions/0026-marcacao-pura-e-de-servidor.md).
//
// O QUE ESTÁ AQUI: os componentes que não fazem NADA que exija o navegador. Sem hook, sem
// manipulador preso em JSX, sem motor de terceiro. `cx` mais marcação. A medição está em
// `node scripts/measure-boundary.mjs`, e ela é o motivo de o arquivo existir:
//
//   importar `Card` — uma <div> com uma classe — embarcava 9 módulos e 118,5 KB de JavaScript,
//   porque `layout.js` tem a diretiva e num framework de RSC a diretiva contamina o módulo
//   INTEIRO e o fecho transitivo dele. `Prose`, que também é uma <div>, custava 123,5 KB.
//
// A PROVA DE QUE ISSO SE RESOLVE JÁ ESTAVA NO REPOSITÓRIO: o `Accordion` mora no
// `disclosure.tsx`, que nunca teve a diretiva, e importá-lo custa **0,3 KB**. Mesma natureza do
// `Card`, três ordens de grandeza de diferença — e a única distinção era o arquivo em que cada um
// tinha caído na Fase 9.
//
// POR QUE UM MÓDULO NOVO E NÃO UM `.pure` POR CATEGORIA: o precedente é o `Kbd`, e ele já estava
// escrito no `MAP.md`. Ele mora no `internal.tsx` **por dependência** (o `Button` precisa dele) e
// a casa PÚBLICA dele é `/data-display`, que o reexporta. Aqui é a mesma regra em escala: o
// arquivo é onde a coisa mora, a categoria é o que a ficha declara, e as duas não precisam
// coincidir. A taxonomia do registry não muda, e nenhuma ficha muda.
//
// A API NÃO QUEBRA. Cada módulo de categoria reexporta os seus, então
// `@aurea-uds/react/layout` continua entregando `Card`. O que muda é o `index.tsx`: ele exporta
// estes nomes EXPLICITAMENTE daqui, e é isso — e só isso — que faz
// `import {Card} from "@aurea-uds/react"` chegar como componente de SERVIDOR. Sem a linha
// explícita o nome ainda existe, vindo do módulo de categoria, e volta a ser cliente sem que
// nada reprove. O check 35 cobra a linha, e foi provado contra esse defeito exato.
//
// LIMITE DECLARADO: pelo subpath da categoria (`@aurea-uds/react/layout`) o `Card` continua
// vindo de um módulo com a diretiva, porque o `AppShell` mora lá e a diretiva é do ARQUIVO. Quem
// renderiza no servidor por SEO deve importar do barril. Separar cada categoria em duas entradas
// resolveria também esse caminho, e é mudança de fronteira pública — não entra sem o Victor.
//
// PARA QUEM VIER: componente novo só entra aqui se não chamar hook, não prender manipulador e não
// tocar motor. Na dúvida, ele NÃO entra — cliente a mais é lento, servidor a mais é quebrado.
import React, { forwardRef } from "react";
// A única peça de cliente que este arquivo usa (o lote 124): o número que rola no `KPI`. Ela entra como peça de
// cliente dentro da marcação de servidor — o `KPI` continua sendo desenhado no servidor, e só o número acende no navegador.
import { NumeroQueRola, EsqueletoQueRevela } from "./vida-client.js";
import { AncoraDoSelo, PilhaDeRetratos, SeloQueTroca } from "./vida-conteudo-client.js";
import { TendenciaQueEntra, TrilhaQueRecebe } from "./vida-dados-client.js";
import { ContagemQueComeca } from "./vida-graficos-client.js";
// O lote 152: o rótulo do `KPI` que entra do lado em que o número andou.
import { RotuloQueEntra } from "./vida-agentes-client.js";
import { cx, fundirRender, juntarMarcado, juntarToque, peleDoEixo } from "./pure.js";
// As contas de cor são funções puras, sem estado e sem navegador (ADR-0069): o `ColorSwatch` usa a do contraste.
import { contrastingInk, hsbToRgb, parseColor } from "./color.js";
export function Card({ variant = "base", padding = "normal", orientation = "vertical", accent, lift, fill, disabled, className, render, onPress, onClick, action, children, ...props }) {
    const fora = !!disabled && variant === "interactive";
    // Indisponível, o clique não age — e o link não navega: o `preventDefault` segura o `<a href>` que o `render` trouxe.
    const toque = fora ? (e) => e.preventDefault() : juntarToque(onPress, onClick);
    return fundirRender(render, { className: cx("card", variant !== "base" && variant !== "brand" && `card-${variant}`, lift && variant === "interactive" && "card-lift", accent && `card-accent card-accent-${accent}`, (fill === "brand" || variant === "brand") && "card-fill-brand", padding === "none" && "card-flush", orientation === "horizontal" && "card-horizontal", fora && "card-disabled", className), ...(variant === "contrast" ? { "data-theme": "dark" } : null), ...(fora ? { "aria-disabled": true } : null), ...(toque ? { onClick: toque } : null), ...props,
        children: action != null ? _jsxs(_Fragment, { children: [children, _jsx("div", { className: "card-brand-action", children: action })] }) : children });
}
/** A mídia do cartão — a primeira das partes da especificação do `Card` (A-14). No vertical,
 *  primeira filha, ela SANGRA até a borda de cima e dos lados; no horizontal, fica à esquerda com a
 *  largura de miniatura, dentro do respiro, com o raio que sai da conta da casa (ADR-0033: raio do
 *  cartão menos o respiro dele). O que vai dentro — `Image`, vídeo — é do app. */
function CardMedia({ className, ...props }) { return _jsx("div", { className: cx("card-media", className), ...props }); }
Card.Media = CardMedia;
// AS PARTES DO CARTÃO (15/10/2026, o Victor: "A, B, C, pode"), como as da referência: o cabeçalho (o título e a
// descrição, colados), o conteúdo (4 entre os itens) e o rodapé (em linha). 12 entre as partes, o vão dela — por margem,
// porque o `Card` da Aurea é um bloco e virar coluna mudaria quem já o usa. O título é um `h3`, como lá.
function CardHeader({ className, ...props }) { return _jsx("div", { className: cx("card-header", className), ...props }); }
function CardTitle({ className, ...props }) { return _jsx("h3", { className: cx("card-title", className), ...props }); }
function CardDescription({ className, ...props }) { return _jsx("p", { className: cx("card-description", className), ...props }); }
function CardContent({ className, ...props }) { return _jsx("div", { className: cx("card-content", className), ...props }); }
function CardFooter({ className, ...props }) { return _jsx("div", { className: cx("card-footer", className), ...props }); }
Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Description = CardDescription;
Card.Content = CardContent;
Card.Footer = CardFooter;
const PASSOS_DE_ESPACO = new Set(["05", "1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "16", "20", "24"]);
/**
 * O fim da classe do espaço entre os itens: o nome (`tight`, `loose`) ou o passo da escala (`s4`); `normal`, nada. Cada peça
 * escreve o começo dela por extenso (`` `stack-gap-${g}` ``) — é assim que a fronteira do core vê que a classe tem dono.
 */
const fimDoGap = (gap) => gap == null || gap === "normal" ? undefined
    : PASSOS_DE_ESPACO.has(gap) ? `s${gap}` : gap === "tight" || gap === "loose" ? gap : undefined;
export function Stack({ gap, align, justify, className, ...props }) { const g = fimDoGap(gap); return _jsx("div", { className: cx("stack", g && `stack-gap-${g}`, align && align !== "stretch" && `stack-align-${align}`, justify && justify !== "start" && `stack-justify-${justify}`, className), ...props }); }
export function Cluster({ gap, align, justify, wrap, className, ...props }) { const g = fimDoGap(gap); return _jsx("div", { className: cx("cluster", g && `cluster-gap-${g}`, align && align !== "center" && `cluster-align-${align}`, justify && justify !== "start" && `cluster-justify-${justify}`, wrap === false && "cluster-nowrap", className), ...props }); }
const GRID_MIN = new Set(["xs", "sm", "md", "lg"]);
export function Grid({ gap, min: apelido, minColumnWidth, columns, className, style, ...props }) {
    const min = typeof minColumnWidth === "number" ? `${minColumnWidth}px` : minColumnWidth ?? apelido;
    const nome = min != null && GRID_MIN.has(min);
    const medida = min != null && !nome ? min : undefined;
    const vars = medida != null || columns != null
        ? { ...(medida != null ? { "--grid-min": medida } : {}), ...(columns != null ? { "--grid-cols": String(columns) } : {}), ...style }
        : style;
    const g = fimDoGap(gap);
    return _jsx("div", { className: cx("grid", g && `grid-gap-${g}`, nome && min !== "md" && `grid-min-${min}`, columns != null && "grid-fixed", className), style: vars, ...props });
}
/** O item da grade que sabe quantas colunas ocupa (GAR-03). Mora em `Grid.Item`, como `Card.Media`. */
function GridItem({ span, className, ...props }) {
    return _jsx("div", { className: cx("grid-item", peleDoEixo("grid-span", span, "", "grid-span"), className), ...props });
}
Grid.Item = GridItem;
/**
 * A largura de leitura de uma página de SITE: centrada, com teto e o respiro dos lados que cresce
 * com a tela (16 no estreito, 32 a partir do `md`). É o que vai DENTRO de uma `Section`. O painel
 * de aplicativo continua sendo o `AppShell`.
 */
export function Container({ size = "xl", className, ...props }) {
    return _jsx("div", { className: cx("container", size !== "xl" && `container-${size}`, className), ...props });
}
/**
 * A faixa de ponta a ponta de uma página de site (GAR-04): `<section>` com fundo e respiro de site.
 * O conteúdo vai dentro de um `Container`. Dê um nome à faixa (`aria-labelledby` no título dela)
 * quando ela for uma região que o leitor de tela deva listar.
 */
// GAR-06 (07/10/2026): o rodapé de site é uma VARIAÇÃO da Section (regra do Victor: peça nova entra
// como variação), porque o rodapé é a última faixa da página: herda o fundo (`surface`), o respiro
// (`spacing`) e o tema próprio (`theme` — rodapé escuro numa página clara). Nenhuma referência da
// fila tem um rodapé aberto; o desenho é da Aurea, com tokens que já existem. Os links de cada
// coluna são `SidebarItem`, a mesma forma dos menus, e o `render` leva o link do roteador.
// GAR-21 e GAR-22 (lote U, 19/10/2026): a abertura de página é outra VARIAÇÃO, `hero`. Nenhuma referência da fila tem a
// peça aberta; a anatomia é a do pedido (sobrelinha, título, texto, botões ou e-mail, imagem ao lado, empilhado no
// celular) e os vãos são os do início da referência, medidos em 15/10/2026. O título cresce 36, 60 e 72 com a largura
// da FAIXA (`--text-4xl`, `--text-6xl` a partir de 768, `--text-7xl` a partir de 1024), decisão do Victor de 19/10/2026.
export function Section({ surface = "background", spacing = "md", theme, variant = "base", brand, links, legal, layout = "columns", maxWidth = "xl", navLabel = "Footer", title, titleAs: Titulo = "h1", eyebrow, description, actions, media, align = "start", reveal, children, className, ...props }) {
    const pele = cx("section", surface !== "background" && `section-${surface}`, spacing !== "md" && `section-spacing-${spacing}`);
    // Fora do `hero`, o `title` em texto continua sendo o atributo do HTML, como era antes de ele virar o título da abertura.
    const atributo = variant !== "hero" && typeof title === "string" ? { title } : {};
    if (variant === "hero")
        return _jsx("section", { "data-theme": theme, className: cx(pele, "section-hero", align === "center" && "section-hero-center", align !== "center" && media != null && "section-hero-split", reveal && "section-hero-reveal", className), ...props, children: _jsxs("div", { className: cx("container", maxWidth !== "xl" && `container-${maxWidth}`, "section-hero-inner"), children: [_jsxs("div", { className: "section-hero-content", children: [eyebrow != null && _jsx("div", { className: "section-hero-eyebrow", children: eyebrow }), _jsxs("div", { className: "section-hero-text", children: [title != null && _jsx(Titulo, { className: "section-hero-title", children: title }), description != null && _jsx("p", { className: "section-hero-description", children: description })] }), actions != null && _jsx("div", { className: "section-hero-actions", children: actions }), children] }), media != null && _jsx("div", { className: "section-hero-media", children: media })] }) });
    if (variant !== "footer")
        return _jsx("section", { "data-theme": theme, className: cx(pele, className), ...atributo, ...props, children: children });
    if (layout === "inline") {
        const itens = (links ?? []).flatMap((g) => g.items);
        return _jsx("footer", { "data-theme": theme, className: cx(pele, "section-footer", "section-footer-inline", className), ...atributo, ...props, children: _jsxs("div", { className: cx("container", maxWidth !== "xl" && `container-${maxWidth}`, "section-footer-line"), children: [legal != null && _jsx("p", { className: "section-footer-inline-legal", children: legal }), itens.length > 0 && _jsx("nav", { "aria-label": navLabel, children: _jsx("ul", { className: "section-footer-inline-links", children: itens.map(it => _jsx("li", { children: it.render
                                    ? fundirRender(it.render, { className: "section-footer-link", children: it.label }, "a")
                                    : _jsx("a", { className: "section-footer-link", href: it.href, children: it.label }) }, it.id)) }) }), children] }) });
    }
    return _jsx("footer", { "data-theme": theme, className: cx(pele, "section-footer", className), ...atributo, ...props, children: _jsxs("div", { className: cx("container", maxWidth !== "xl" && `container-${maxWidth}`), children: [_jsxs("div", { className: "section-footer-top", children: [brand != null && _jsx("div", { className: "section-footer-brand", children: brand }), links && links.length > 0 && _jsx("nav", { className: "section-footer-nav", "aria-label": navLabel, children: links.map((g, n) => _jsxs("div", { className: "section-footer-group", children: [_jsx("h2", { className: "section-footer-title", children: g.title }), _jsx("ul", { className: "section-footer-links", children: g.items.map(it => _jsx("li", { children: it.render
                                                ? fundirRender(it.render, { className: "section-footer-link", children: it.label }, "a")
                                                : _jsx("a", { className: "section-footer-link", href: it.href, children: it.label }) }, it.id)) })] }, n)) }), children] }), legal != null && _jsx("div", { className: "section-footer-legal", children: legal })] }) });
}
const TOM_DA_DIRECAO = { up: "success", down: "danger", flat: "neutral" };
const PALAVRA_DA_DIRECAO = { up: "Up", down: "Down", flat: "No change" };
// Uma assinatura curta e determinística de um texto (djb2, em base 36): o mesmo texto dá o mesmo nome no servidor e no
// navegador, sem hook.
const assinatura = (texto) => { let h = 5381; for (let i = 0; i < texto.length; i++)
    h = ((h << 5) + h + texto.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
// O NÚMERO QUE CONTA DO ZERO (o lote 151): o mesmo número que rola, dentro da contagem
const contarAte = (texto) => _jsx(NumeroQueRola, { as: "strong", children: texto });
export function KPI({ label, value, trend, direction, tone, directionLabel, variant = "card", bars, defaultBar, countUp, className, ...props }) {
    const tom = direction ? (tone ?? TOM_DA_DIRECAO[direction]) : undefined;
    // OS NÚMEROS QUE ROLAM (o lote 124): o valor de texto ou número rola quando muda. Em repouso é o `<strong>` de sempre.
    const miolo = _jsxs(_Fragment, { children: [_jsx(RotuloQueEntra, { chave: label, valor: value, children: label }), typeof value === "string" || typeof value === "number" ? (countUp ? _jsx(ContagemQueComeca, { valor: String(value), render: contarAte }) : _jsx(NumeroQueRola, { as: "strong", children: String(value) })) : _jsx("strong", { children: value }), (trend || trend === 0 || direction) && _jsxs(TendenciaQueEntra, { chave: `${direction ?? ""}|${typeof trend === "string" || typeof trend === "number" ? trend : ""}`, direcao: direction, className: direction ? cx("kpi-trend", `kpi-trend-${direction}`, `kpi-tone-${tom}`) : undefined, children: [direction && _jsx("span", { className: "kpi-trend-icon", "aria-hidden": "true" }), direction && _jsx("span", { className: "sr-only", children: directionLabel ?? PALAVRA_DA_DIRECAO[direction] }), trend] })] });
    const maior = bars && bars.length > 0 ? Math.max(...bars.map(b => b.amount), 1) : 1;
    const escolhida = bars && bars.length > 0 ? Math.min(Math.max(defaultBar ?? bars.length - 1, 0), bars.length - 1) : -1;
    const leituraDe = (b) => `${b.label} · ${typeof b.value === "string" || typeof b.value === "number" ? b.value : ""}`;
    // As barras são botões de opção NATIVOS (o KPI é marcação pura, roda no servidor): o grupo é um `fieldset` com o rótulo
    // do KPI, cada barra o `label` de um rádio com a leitura dela; o CSS mostra a leitura da escolhida e a da que está sob o
    // mouse.
    // O `name` do grupo (auditoria externa de 05/11/2026): vinha SÓ do rótulo, e dois KPI com o mesmo título — ou com o
    // título em JSX, que virava "x" — caíam no mesmo grupo de rádios; medido no Chromium e no Firefox, o primeiro já
    // perdia a barra escolhida ao carregar. Marcação pura não chama `useId` (a mesma regra do `menuId` do `Header`), então
    // o nome junta o `id` do KPI, quando o app passa um, o rótulo e uma assinatura das próprias barras: dois KPI com dados
    // diferentes nunca colidem, e dois idênticos se separam pelo `id`.
    const nomeDoGrupo = bars && bars.length > 0 ? `kpi-bars-${props.id ? `${props.id}-` : ""}${typeof label === "string" ? label.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "x"}-${assinatura(bars.map(b => `${b.label}:${b.amount}`).join("|"))}` : "";
    const barras = bars && bars.length > 0 && _jsxs("fieldset", { className: "kpi-bars-wrap", children: [typeof label === "string" && _jsx("legend", { className: "sr-only", children: label }), _jsx("div", { className: "kpi-bars", style: { "--kpi-bars": bars.length }, children: bars.map((b, i) => _jsxs("label", { className: "kpi-bar", children: [_jsx("input", { type: "radio", className: "kpi-bar-input", name: nomeDoGrupo, value: String(i), defaultChecked: i === escolhida, "aria-label": leituraDe(b) }), _jsx("span", { className: "kpi-bar-fill", style: { "--kpi-bar-h": `${Math.round(b.amount / maior * 100)}%` } }), _jsx("span", { className: "kpi-bar-reading", "aria-hidden": "true", children: leituraDe(b) })] }, i)) }), _jsx("div", { className: "kpi-bars-x", "aria-hidden": "true", style: { "--kpi-bars": bars.length }, children: bars.map((b, i) => _jsx("span", { children: b.label }, i)) })] });
    return variant === "plain" ? _jsxs("div", { className: cx("kpi", className), ...props, children: [miolo, barras] })
        : _jsxs(Card, { className: cx("kpi", variant === "brand" && "kpi-brand", className), ...props, children: [miolo, barras] });
}
export function DataList({ items, layout = "auto" }) { return _jsx("dl", { className: cx("data-list", layout !== "auto" && `data-list-${layout}`), children: items.map((i, n) => _jsxs(React.Fragment, { children: [_jsx("dt", { children: i.term }), _jsx("dd", { children: i.value })] }, n)) }); }
export function Timeline({ items, variant }) {
    const comMoldura = items.some(i => i.icon != null);
    // A NOVIDADE ENTRA NO TOPO (o lote 138b): o item que chega sobe do borrão e os de baixo descem até o lugar novo. Em
    // repouso é a mesma `<ol>` de sempre.
    return _jsx(TrilhaQueRecebe, { className: cx("timeline", comMoldura && "timeline-has-icons"), estilo: variant, children: items.map((i, n) => _jsxs("li", { children: [i.icon != null ? _jsx("span", { className: "timeline-icon", "data-tone": i.tone && i.tone !== "neutral" ? i.tone : undefined, "aria-hidden": "true", children: i.icon }) : _jsx("span", { className: "timeline-dot" }), _jsxs("div", { children: [i.trailing != null ? _jsxs("span", { className: "timeline-title-row", children: [_jsx("strong", { children: i.title }), _jsx("span", { className: "timeline-trailing", children: i.trailing })] }) : _jsx("strong", { children: i.title }), i.description && _jsx("p", { children: i.description }), i.time && _jsx("small", { className: "muted", children: i.time }), i.between != null && n < items.length - 1 && _jsx("small", { className: "timeline-between", children: i.between })] })] }, n)) });
}
// Prose (item L5): UMA LINHA, e é para ser mesmo — quem transforma Markdown em elementos é o
// consumidor. A trava do item é no CSS, escopada em `.prose`, e há prova dela no `skin.spec`.
// Segurança, porque é o caminho de uso mais provável: quem entrega HTML de terceiro por
// `dangerouslySetInnerHTML` tem de SANITIZAR antes. A Aurea desenha o texto; ela não pode decidir
// o que é seguro renderizar. Está dito na ficha, em voz alta.
export function Prose({ className, ...props }) { return _jsx("div", { className: cx("prose", className), ...props }); }
const tipografia = (tipo, { align, color, tone, weight, truncate, numeric }, className) => cx("typography", `typography-${tipo}`, (tone ?? color) === "muted" && "typography-muted", tone && tone !== "default" && tone !== "muted" && `typography-tone-${tone}`, weight && `typography-weight-${weight}`, align && `typography-align-${align}`, truncate && "typography-truncate", numeric && "typography-numeric", className);
export function Text({ type = "body", align, color, tone, weight, truncate, numeric, font, leading, italic, tracking, shimmer, className, ...props }) { const lado = align === "left" || align === "right"; return _jsx("span", { className: tipografia(type, { align: lado || align === "auto" ? undefined : align, color, tone, weight, truncate, numeric }, cx(lado && `typography-align-${align}`, font && `typography-font-${font}`, leading && `typography-leading-${leading}`, italic && "typography-italic", tracking && `typography-tracking-${tracking}`, shimmer && "text-shimmer", className)), "aria-busy": shimmer || undefined, ...props }); }
// O nível decide o elemento E o tamanho, como na referência: um `h2` tem a cara de título 2.
export function Heading({ level = 1, align, color, tone, weight, truncate, numeric, className, ...props }) { const Tag = `h${level}`; return _jsx(Tag, { className: tipografia(`h${level}`, { align, color, tone, weight, truncate, numeric }, className), ...props }); }
export function Paragraph({ size = "base", align, color, tone, weight, truncate, numeric, className, ...props }) { return _jsx("p", { className: tipografia(size === "base" ? "body" : `body-${size}`, { align, color, tone, weight, truncate, numeric }, className), ...props }); }
// O `numeric` do `Code` (achado do lote A da auditoria da Codex, 10/12/2026): o tipo o aceitava (`TypographyBase`) e a
// função não o tirava das props — ele ia para o HTML como atributo e o React avisava. Agora ele faz o que faz no `Text`.
export function Code({ align, color, tone, weight, truncate, numeric, className, ...props }) { return _jsx("code", { className: tipografia("code", { align, color, tone, weight, truncate, numeric }, className), ...props }); }
// `max` com `+` é o idioma universal do contador (três das referências o usam). Exportada porque quem
// escreve o nome acessível precisa do MESMO texto — "99+ unread" tem de bater com o que se vê.
export function formatBadgeCount(count, max = 99) { return count > max ? `${max}+` : String(count); }
export function Badge({ variant: variantProp = "neutral", tone, emphasis = "soft", size: sizeProp, dot, leading, trailing, image, imageAlt, count, max = 99, showZero, fit = "auto", anchor, anchorShape = "square", invisible, badgeContent, ring, children, className, ...props }) {
    const variant = tone ?? variantProp;
    // Preso a outra peça, o selo é o contador de 16 até o app ESCOLHER um tamanho — então o `md` escolhido também
    // vira classe (`badge-md`), e a regra do contador deixa de valer (lote 134, o selo preso no tamanho pedido).
    const size = sizeProp ?? "md";
    const numero = count != null ? formatBadgeCount(count, max) : undefined;
    const miolo = anchor ? (numero ?? badgeContent) : (numero ?? children);
    // Ponto puro: `dot` sem nada para mostrar. Aí o badge não tem conteúdo, e ganha medida própria.
    const soPonto = !!dot && miolo == null;
    const chip = _jsxs("span", { className: cx("badge", variant !== "neutral" && `badge-${variant}`, emphasis !== "soft" && `badge-${emphasis}`, (size !== "md" || (anchor && sizeProp)) && `badge-${size}`, fit === "content" && !anchor && "badge-fit", anchor && `badge-overlay badge-at-${anchor}`, anchor && anchorShape === "circle" && "badge-on-circle", anchor && soPonto && "badge-is-dot", className), "data-ring": ring === undefined ? undefined : String(ring), ...props, children: [dot && !soPonto && _jsx("span", { className: "badge-dot" }), image && _jsx("img", { className: "badge-image", src: image, alt: imageAlt ?? "" }), leading, typeof miolo === "string" || typeof miolo === "number" ? _jsx(SeloQueTroca, { rola: numero != null || typeof miolo === "number", children: String(miolo) }) : miolo, trailing] });
    if (!anchor)
        return chip;
    // Some em zero por padrão, como na referência: caixa de entrada zerada não merece um "0" no canto.
    const escondido = invisible || (count === 0 && !showZero) || (miolo == null && !dot);
    // `aria-hidden` no contador, e o número vai para o nome de QUEM É DECORADO — regra da própria
    // documentação da referência e das três fontes de acessibilidade lidas em 17/08/2026. Sem isso, o
    // botão do sino é anunciado "sino 8" e ninguém sabe o que é o 8.
    // O selo preso entra crescendo do canto e sai encolhendo (o lote 138a) — a `AncoraDoSelo` desenha o mesmo `.badge-anchor`.
    return _jsx(AncoraDoSelo, { selo: escondido ? null : React.cloneElement(chip, { "aria-hidden": true }), children: children });
}
/** `Chip` é outro nome do `Badge` (GAR-20, 19/10/2026): o nome que a referência dá à mesma peça. Igual em tudo. */
export function Chip(props) { return _jsx(Badge, { ...props }); }
// AN-07 (03/10/2026). Tudo novo é acréscimo: com `value` e sem `detail` nem `tone`, a marcação é a
// de antes, mais a classe da caixa de fora. A anatomia é a da barra de progresso da referência: a
// saída no alto à direita, o trilho embaixo, e sem `aria-valuenow` quando não há total.
export function Progress({ value, label, detail, tone = "brand", showLabel, showValue, size = "md", className }) {
    const semTotal = value == null || Number.isNaN(value);
    const pct = semTotal ? undefined : Math.max(0, Math.min(100, value));
    const temApoio = detail != null && detail !== false && detail !== "";
    // Texto vai no `aria-valuetext`, e o desenho dele sai do leitor de tela para não ser lido duas
    // vezes. Apoio que não é texto (um ícone, um link) fica onde está, para o leitor achar sozinho.
    const emTexto = temApoio && (typeof detail === "string" || typeof detail === "number") ? String(detail) : undefined;
    const valuetext = emTexto == null ? undefined : pct == null ? emTexto : `${pct}%, ${emTexto}`;
    // O rótulo à mostra sai do leitor de tela (`aria-hidden`): quem nomeia a barra continua o `aria-label`,
    // com o mesmo texto — sem isso, o leitor o leria duas vezes. (Este arquivo não usa hook, então nada de
    // id gerado para `aria-labelledby`.)
    const rotuloVisivel = !!showLabel && !!label;
    const valor = !temApoio && showValue && pct != null ? `${Math.round(pct)}%` : undefined;
    return _jsxs("div", { className: cx("progress-field", className), children: [rotuloVisivel && _jsx("span", { className: "progress-label", "aria-hidden": "true", children: label }), temApoio && _jsx("div", { className: "progress-detail", "aria-hidden": emTexto != null || undefined, children: detail }), valor && _jsx("div", { className: "progress-detail", "aria-hidden": "true", children: _jsx(NumeroQueRola, { children: valor }) }), _jsx("div", { className: cx("progress", semTotal && "progress-indeterminate", tone !== "brand" && `progress-tone-${tone}`, size !== "md" && `progress-${size}`), role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, "aria-valuetext": valuetext, children: _jsx("span", { style: pct == null ? undefined : { width: `${pct}%` } }) })] });
}
const CANTO_DO_ESQUELETO = { sm: "var(--radius-sm)", control: "var(--radius-control)", card: "var(--radius-card)" };
// O lote 150 (o 1.0-G): com `isLoading`, quando o carregamento acaba, o conteúdo que entra no lugar da caixa sobe 4 e
// aparece, e a altura vai da caixa ao conteúdo, com a mola suave (o `EsqueletoQueRevela`). Parado, a marcação é a de antes:
// a caixa, ou o conteúdo sozinho. Sem `isLoading`, a caixa de sempre.
export function Skeleton({ animation = "pulse", width, height, radius, isLoading, className, style, children, ...props }) {
    const medida = width != null || height != null || radius != null
        ? { ...(width != null ? { inlineSize: width } : null), ...(height != null ? { blockSize: height } : null),
            ...(radius != null ? { borderRadius: CANTO_DO_ESQUELETO[radius] } : null), ...style }
        : style;
    const caixa = _jsx("div", { className: cx("skeleton", animation === "none" && "skeleton-static", className), "aria-hidden": "true", style: medida, ...props, children: isLoading === true ? null : children });
    if (isLoading == null)
        return caixa;
    return _jsx(EsqueletoQueRevela, { carregando: isLoading, caixa: caixa, children: children });
}
// ── Identity ─────────────────────────────────────────────────────────────────────────────────
// `React.Children` não é hook — é utilitário de leitura de `children`, e roda no servidor.
export function AvatarGroup({ children, max, total, label, size, className }) {
    const itens = React.Children.toArray(children);
    const mostra = max ? itens.slice(0, max) : itens;
    const resto = (total ?? itens.length) - mostra.length;
    // O lote 138a (o 1.0-G): quem entra ou sai abre ou fecha a vaga com mola, e o "+N" rola — a `PilhaDeRetratos` desenha a
    // mesma `<div role="group">` de antes.
    return _jsxs(PilhaDeRetratos, { label: label, className: cx("avatar-group", className), children: [mostra, resto > 0 && _jsx("span", { className: cx("avatar", "avatar-count", peleDoEixo("avatar", size)), "aria-hidden": "true", children: _jsx(NumeroQueRola, { children: `+${resto}` }) })] });
}
// ── Code ─────────────────────────────────────────────────────────────────────────────────────
// O NÍVEL É MODIFICADOR DA CÉLULA, não classe na linha. O core pinta `.log-level.warn`, e a
// regra descendente que pintava a partir de uma classe no container (`.log-warn .log-level`)
// saiu do CSS de propósito — o comentário dela dizia, com todas as letras, que servia a um
// arquivo que não existe mais. O merge das duas linhagens ficou com o React da versão antiga
// contra o CSS da nova: `log-warn` era emitido e ninguém o pintava, e `.log-level` saía sem
// modificador nenhum. Os dois testes do `grade-do-core.test.tsx` pegaram os dois lados.
//
// `<time>` fica: é a semântica certa para a hora, e o core casa pela CLASSE, não pela tag.
export function LogStream({ lines }) { return _jsx("div", { className: "log-stream", role: "log", "aria-live": "polite", tabIndex: 0, children: lines.map((l, n) => _jsxs("div", { className: "log-line", children: [_jsx("time", { className: "log-time", children: l.time }), _jsx("span", { className: cx("log-level", l.level && l.level.toLowerCase()), children: l.level }), _jsx("span", { children: l.text })] }, n)) }); }
// ── Media ────────────────────────────────────────────────────────────────────────────────────
export function MediaPlayerShell({ children, className, ...props }) { return _jsx("div", { className: cx("media-player", className), ...props, children: children }); }
// O item da barra e o do painel são o MESMO elemento com a mesma pele: o atual é o atual nos dois.
function linksDoHeader(items, current) {
    return _jsx("ul", { className: "topbar-links", children: items.map(it => {
            // O `onClick` do item vale aqui também (06/11/2026): a `Sidebar` o liga e o `Header` o jogava fora — o mesmo `SidebarItem`
            // fazia coisas diferentes nas duas peças. Não é hook: é a prop do `<a>`, que a marcação pura pode passar.
            const p = { className: "topbar-link", "aria-current": it.id === current ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: it.label };
            return _jsx("li", { children: it.render ? fundirRender(it.render, p, "a") : _jsx("a", { href: it.href, ...p }) }, it.id);
        }) });
}
export function Header({ variant = "floating", divider, inset = "bar", brand, items, current, actions, maxWidth, itemsJustify = "end", size = "md", blurred, menuActions, navLabel = "Main", menuLabel = "Menu", menuId = "aurea-header-menu", tabs, currentTab, tabsLabel = "Sections", tabsEnd, children, className, ...props }) {
    const site = !!items && items.length > 0, comAbas = !!tabs && tabs.length > 0;
    const miolo = _jsxs(_Fragment, { children: [brand != null && _jsx("div", { className: "brand", children: brand }), site && _jsx("nav", { className: "topbar-nav", "aria-label": navLabel, children: linksDoHeader(items, current) }), children, actions != null && _jsx("div", { className: "topbar-actions", children: actions }), site && _jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "btn btn-ghost btn-icon topbar-menu-toggle", popoverTarget: menuId, "aria-label": menuLabel, children: _jsx("span", { className: "topbar-menu-icon", "aria-hidden": "true" }) }), _jsxs("nav", { id: menuId, popover: "auto", className: "topbar-menu-panel", "aria-label": navLabel, children: [linksDoHeader(items, current), menuActions != null && _jsx("div", { className: "topbar-menu-actions", children: menuActions })] })] }), comAbas && (() => {
                const abas = _jsx("nav", { className: "topbar-tabs", "aria-label": tabsLabel, children: tabs.map(t => {
                        const p = { className: "topbar-tab", "aria-current": t.id === currentTab ? "page" : undefined,
                            children: _jsxs(_Fragment, { children: [t.icon != null && _jsx("span", { className: "topbar-tab-icon", "aria-hidden": "true", children: t.icon }), _jsx("span", { children: t.label })] }) };
                        return _jsx(React.Fragment, { children: t.render ? fundirRender(t.render, p, "a") : _jsx("a", { href: t.href, ...p }) }, t.id);
                    }) });
                // Sem o encaixe, a marcação de sempre; com ele, a linha das áreas e a ponta numa mesma faixa.
                return tabsEnd == null ? abas : _jsxs("div", { className: "topbar-tabs-row", children: [abas, _jsx("div", { className: "topbar-tabs-end", children: tabsEnd })] });
            })()] });
    return _jsx("header", { className: cx("topbar", `topbar-${variant}`, divider && variant === "flush" && "topbar-divider", variant === "flush" && inset !== "bar" && `topbar-inset-${inset}`, site && "topbar-site", site && itemsJustify === "start" && "topbar-items-start", size === "sm" && "topbar-sm", blurred && (variant === "flush" || variant === "pill") && "topbar-blurred", maxWidth && "topbar-contained", comAbas && "topbar-with-tabs", className), ...props, children: maxWidth ? _jsx("div", { className: cx("container", maxWidth !== "xl" && `container-${maxWidth}`, "topbar-inner"), children: miolo }) : miolo });
}
/** @deprecated `Topbar` é o nome antigo do `Header` (07/10/2026). Continua funcionando, igual; use `Header`. */
export function Topbar(props) { return _jsx(Header, { ...props }); }
// ── System / interno ─────────────────────────────────────────────────────────────────────────
// Kbd — representação de tecla/atalho. <kbd> é o elemento HTML certo; a pele é nossa. Ele já
// morava fora da casa dele (no `internal.tsx`, por causa do `Button`); agora mora aqui, pelo
// mesmo motivo elevado a regra.
// 0.32.0: uma tecla de UM caractere ("K", "⌘", "/") sai redonda (`kbd-single`), e uma palavra
// ("Esc", "Enter") em cápsula — o canto da Aurea sobre a medida da referência. Conta-se o que a
// pessoa vê (`Array.from` não parte um emoji ao meio); conteúdo que não é texto fica em cápsula.
const umCaractere = (c) => (typeof c === "string" || typeof c === "number") && Array.from(String(c).trim()).length === 1;
// Lote 134 (01/12/2026): o SÍMBOLO de tecla ganha nome para o leitor de tela. "⌘" sozinho era lido como "símbolo de
// lugar de interesse" ou não era lido. O texto que se vê fica INTEIRO, num pedaço só, para os olhos (`aria-hidden`: o
// desenho das letras não muda nem 0,1), e o que se ouve vai em texto escondido (`.sr-only`): "⌘K" é lido "Command K".
// Tudo num `<span>` só, para a `.kbd` (flex, com `gap`) não ganhar vão. Os nomes são os da referência (em inglês, como
// o que está escrito nas teclas: "Shift", "Tab").
const NOME_DA_TECLA = { "⌘": "Command", "⇧": "Shift", "⌃": "Control", "⌥": "Option", "↵": "Enter", "⏎": "Enter",
    "⌫": "Delete", "⌦": "Forward Delete", "⎋": "Escape", "⇥": "Tab", "⇪": "Caps Lock", "↑": "Up", "→": "Right", "↓": "Down", "←": "Left",
    "⇞": "Page Up", "⇟": "Page Down", "↖": "Home", "↘": "End", "␣": "Space" };
function teclasComNome(c) {
    if (typeof c !== "string")
        return c;
    const letras = Array.from(c);
    if (!letras.some(l => l in NOME_DA_TECLA))
        return c;
    const falado = letras.map(l => NOME_DA_TECLA[l] ? ` ${NOME_DA_TECLA[l]} ` : l).join("").replace(/\s+/g, " ").trim();
    return _jsxs("span", { children: [_jsx("span", { "aria-hidden": "true", children: c }), _jsx("span", { className: "sr-only", children: falado })] });
}
export function Kbd({ children, className, ...props }) { return _jsx("kbd", { className: cx("kbd", umCaractere(children) && "kbd-single", className), ...props, children: teclasComNome(children) }); }
export const Textarea = forwardRef(function Textarea({ className, size, variant, ...props }, ref) { return _jsx("textarea", { ref: ref, className: cx("textarea", peleDoEixo("textarea", size), variant === "secondary" && "textarea-secondary", className), ...props }); });
// `size` nos três marcáveis pela mesma razão do campo: uma linha de formulário com um campo `sm`
// e um checkbox de tamanho fixo ao lado desalinha. O degrau vai na MARCA, não no rótulo.
// `variant="pill"` (o site B, o "Mark as done" — aprovado pela bancada em 01/11/2026, o item 4): a cápsula em volta, o alvo
// inteiro, de 44 (`--target-min`, a caixa 24) ou, com `size` sm/md, de 36 (`--control-h-md`, a caixa 20). `tone="success"`
// pinta a marcada de "feito" (a cápsula no verde a 18%, a letra e a caixa no verde). Sem `pill`, a caixa de sempre.
// D-00 (0.64.0): o MEIO-MARCADO não é atributo de HTML — é a propriedade `indeterminate` do campo, que só existe no
// navegador (é ela que faz o leitor de tela dizer "misto"). Um ref de função a liga sem hook — esta marcação continua
// pura — e repassa o elemento ao `ref` do app. Sem a prop, o `ref` do app passa como veio. É o que a `DataGrid` já fazia
// no "selecionar todos"; a referência chama a prop do mesmo nome.
function refDoMeio(indeterminate, ref) {
    if (indeterminate == null)
        return ref;
    return (el) => {
        if (el)
            el.indeterminate = indeterminate;
        if (typeof ref === "function")
            ref(el);
        else if (ref)
            ref.current = el;
    };
}
export function Checkbox({ label, labelHidden, description, size, variant = "default", tone, indeterminate, align, ref, className, ...props }) {
    const campoRef = refDoMeio(indeterminate, ref);
    if (variant === "pill")
        return _jsxs("label", { className: cx("checkbox", "checkbox-pill", (size === "sm" || size === "md") && "checkbox-pill-md", className), "data-tone": tone, children: [_jsx("input", { type: "checkbox", ref: campoRef, ...props }), _jsx("span", { className: "control-mark" }), _jsx("span", { className: labelHidden ? "sr-only" : undefined, children: label })] });
    return _jsxs("label", { className: cx("checkbox", labelHidden && "checkbox-bare", align === "center" && "control-align-center", className), children: [_jsx("input", { type: "checkbox", ref: campoRef, ...props }), _jsx("span", { className: cx("control-mark", peleDoEixo("control-mark", size)) }), _jsxs("span", { className: labelHidden ? "sr-only" : undefined, children: [_jsx("strong", { children: label }), description && _jsxs(_Fragment, { children: [_jsx("br", {}), _jsx("span", { className: "muted", children: description })] })] })] });
}
// `description` no `Radio` e no `Switch` (15/10/2026, a referência tem nos dois): a linha apagada embaixo do nome, do
// mesmo jeito do `Checkbox`. Sem ela, a marcação é a de sempre.
const comDescricao = (label, description) => description ? _jsxs("span", { children: [_jsx("strong", { children: label }), _jsx("br", {}), _jsx("span", { className: "muted", children: description })] }) : label;
// `labelHidden` (15/10/2026) no `Radio` e no `Switch`, o mesmo do `Checkbox`: o nome sai da tela e fica para o leitor
// de tela — a fileira de controles sem rótulo da vitrine da referência.
export function Radio({ label, labelHidden, description, size, align, className, ...props }) { return _jsxs("label", { className: cx("radio", labelHidden && "radio-bare", align === "center" && "control-align-center", className), children: [_jsx("input", { type: "radio", ...props }), _jsx("span", { className: cx("control-mark", peleDoEixo("control-mark", size)) }), labelHidden ? _jsx("span", { className: "sr-only", children: comDescricao(label, description) }) : comDescricao(label, description)] }); }
// `indicatorPlacement` (15/10/2026, o Victor: "A sim"): a chave no FIM, como o "Allow notifications" da vitrine da
// referência — o nome e a descrição à esquerda. O mesmo nome do `RadioGroup` do nativo. Muda só a ordem do DESENHO: o
// campo escondido continua logo antes da chave (o CSS do estado depende disso), e o rótulo é um só para o leitor.
// `onCheckedChange` (0.81.0, DOC-11; o Victor: "Sim, os dois jeitos"): avisa o app com verdadeiro/falso, como o `Switch`
// do nativo — o mesmo nome do item de marcar do menu, nos dois alvos. O `onChange` de sempre (o evento do campo) continua;
// com os dois, os dois rodam, o `onCheckedChange` primeiro (`juntarMarcado`, no `pure.tsx`).
export function Switch({ label, labelHidden, description, indicatorPlacement = "start", size, align, className, onChange, onCheckedChange, ...props }) { const campo = { ...props, onChange: juntarMarcado(onCheckedChange, onChange) }; return _jsxs("label", { className: cx("switch", labelHidden && "switch-bare", indicatorPlacement === "end" && "switch-end", align === "start" && "control-align-start", className), children: [_jsx("input", { type: "checkbox", role: "switch", ...campo }), _jsx("span", { className: cx("switch-track", peleDoEixo("switch-track", size)) }), _jsx("span", { className: labelHidden ? "sr-only" : undefined, children: comDescricao(label, description) })] }); }
export function Range({ orientation, className, ...props }) { return _jsx("input", { className: cx("range", peleDoEixo("range", orientation, "horizontal", "range"), className), type: "range", ...props }); }
// `md` é a classe base — não existe `.input-md`, como não existe `.btn-md`. O prefixo é escrito
// literal em cada chamada (`input-${size}`, e não `${base}-${size}`) porque é assim que o check 15
// enxerga uma classe montada em tempo de execução; com prefixo dinâmico ele para de proteger a
// fronteira do core justamente nas classes novas.
// RÓTULO avulso. O `Field` já traz o dele, e é o caminho normal; este existe para quem monta o
// próprio campo — uma linha de tabela editável, um filtro que não é um `Field`. Sem ele, quem sai
// do `Field` escreve um `<label>` cru e perde a pele.
// `trailing` (o lote 130, 01/12/2026 — o mesmo nome do nativo): o que vai na outra ponta do rótulo — "Opcional", a contagem de
// letras. O `.label` já reparte a linha entre as duas pontas. O espaço entre as duas não aparece (é só espaço numa linha
// flexível) e separa as palavras no nome que o leitor de tela lê ("Bio Opcional", e não "BioOpcional").
export function Label({ htmlFor, trailing, className, children, ...props }) { return _jsx("label", { htmlFor: htmlFor, className: cx("label", className), ...props, children: trailing != null ? _jsxs(_Fragment, { children: [_jsx("span", { children: children }), " ", trailing] }) : children }); }
function ladoDoAdorno(no) {
    if (!React.isValidElement(no))
        return null;
    const p = no.props;
    if (no.type === InputGroupAddon)
        return p.side ?? "start";
    // o adorno já desenhado: numa página de servidor o `Field` refaz o grupo a partir da marcação pronta (item 8b)
    const feito = no.type === "span" ? /(?:^| )input-group-addon-(start|end)(?: |$)/.exec(p.className ?? "") : null;
    return feito ? feito[1] : null;
}
// A-08 (24/09/2026): `width` tira o grupo dos 100% — `"20rem"` para uma medida, `"auto"` para o
// tamanho do conteúdo. Sem ela, 100% como sempre. Com ela, o grupo também deixa de crescer numa
// fila (`flex:none`): o `flex:1` que as barras dão a ele desfaria a medida pedida.
// 0.67.0 (ADR-0094): `aria-invalid` não fica na caixa — vai para o campo do meio (o que não é adorno), que é quem o leitor
// de tela ouve e quem a regra do inválido lê (`.input-group:has(>[aria-invalid="true"])`). O `Field` com `error` o manda
// sozinho. O campo que já diz o seu `aria-invalid` vence.
// O lote 135 (a paridade com o nativo): `disabled` e `size`, como no nativo. O `size` vai ao campo do meio (a altura do
// grupo já segue a dele); o `disabled` vai ao campo do meio e aos BOTÕES dos adornos (o que tem `onClick`, `onPress` ou
// `href`, ou é um `<button>`) — o ícone e o texto ficam como estão. O que o filho já diz de si vence.
export function InputGroup({ className, children, width, style, disabled, size, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor, ...props }) {
    const filhos = React.Children.toArray(children);
    const ehApertavel = (f) => f.type === "button" || ["onClick", "onPress", "href"].some(k => f.props[k] !== undefined);
    const adorno = (f) => {
        if (!disabled || !React.isValidElement(f))
            return f;
        return React.cloneElement(f, {}, React.Children.map(f.props.children, b => React.isValidElement(b) && ehApertavel(b) && b.props.disabled === undefined ? React.cloneElement(b, { disabled: true }) : b));
    };
    const inicio = filhos.filter(f => ladoDoAdorno(f) === "start").map(adorno);
    const fim = filhos.filter(f => ladoDoAdorno(f) === "end").map(adorno);
    // O inválido (0.67.0) e a ligação ao rótulo e à frase do `Field` (0.68.0) vão para o campo do MEIO, e não para a caixa:
    // é ele que recebe o foco. O que o campo já diz de si vence — o `aria-invalid` e o nome dele; a frase SOMA à dele.
    const meio = filhos.filter(f => ladoDoAdorno(f) === null).map(f => {
        if (!React.isValidElement(f) || typeof f.type === "symbol")
            return f;
        const p = f.props, extra = {};
        if (invalido !== undefined && p["aria-invalid"] === undefined)
            extra["aria-invalid"] = invalido;
        if (rotuladoPor && p["aria-label"] === undefined && p["aria-labelledby"] === undefined)
            extra["aria-labelledby"] = rotuladoPor;
        if (descritoPor)
            extra["aria-describedby"] = [p["aria-describedby"], descritoPor].filter(Boolean).join(" ");
        if (disabled && p.disabled === undefined)
            extra.disabled = true;
        if (size !== undefined && p.size === undefined && typeof f.type !== "string")
            extra.size = size;
        return Object.keys(extra).length ? React.cloneElement(f, extra) : f;
    });
    return _jsx("div", { className: cx("input-group", className), style: width != null ? { inlineSize: width, flex: "none", ...style } : style, ...props, children: [...inicio, ...meio, ...fim] });
}
// `layout` é responsivo, e a triagem que o autorizou está no `G-AXIS-07`: com o adorno em linha,
// a 200px de caixa sobram 48% da largura para o campo; com ele em faixa, 99%. Não é preferência
// de desenho — é o campo deixar de caber.
//
// `padrao: ""` porque as duas geometrias têm regra própria: um `inline` que não emitisse classe
// ficaria sem o recuo, que mora na regra composta `.…-inline.…-start`.
export function InputGroupAddon({ side = "start", layout = "inline", className, children, ...props }) {
    return _jsx("span", { className: cx("input-group-addon", `input-group-addon-${side}`, peleDoEixo("input-group-addon", layout, "", "input-group-addon"), className), ...props, children: children });
}
// PORTADO no merge de 28/08/2026: não existia na `main`, e a pele (`.aspect-ratio`) veio junto
// no core. Marcação pura — uma linha de CSS —, então é servidor.
// PROPORÇÃO FIXA. Quatro referências têm. Hoje é uma linha de CSS — `aspect-ratio` é suportado em
// todo navegador que a Aurea alcança —, e ainda assim é componente: sem ele cada consumidor
// escreve o `padding-top: 56.25%` de 2015, ou esquece o `min-width: 0` que impede a caixa de
// estourar dentro de um grid.
export function AspectRatio({ ratio = 1, className, style, ...props }) { return _jsx("div", { className: cx("aspect-ratio", className), style: { aspectRatio: ratio, ...style }, ...props }); }
const AVISO_DE_NOVA_ABA = "(opens in a new tab)";
export function Link({ external, externalLabel, disabled, href, target, rel, className, children, ...props }) {
    return _jsxs("a", { className: cx("link", className), href: disabled ? undefined : href, "aria-disabled": disabled || undefined, target: external ? target ?? "_blank" : target, rel: external ? rel ?? "noopener noreferrer" : rel, ...props, children: [children, external && _jsx("span", { className: "link-external", "aria-hidden": "true" }), external && _jsx("span", { className: "sr-only", children: " " + (externalLabel ?? AVISO_DE_NOVA_ABA) })] });
}
// Transparente quando o texto diz alfa abaixo de 1 (hex de 4 ou 8 dígitos, `rgba()`, `hsla()`…). Cor de token ou
// `oklch()` a marcação não lê: fica sem xadrez.
const transparente = (cor) => { const c = parseColor(cor); return c !== null && c.a < 1; };
// A cor só entra no estilo quando É uma cor (31/10/2026, a auditoria de segurança): o texto ia cru para a variável, e
// no HTML do servidor um ";" abria regras novas (cobrir a tela, buscar imagem de outro endereço). Aceita o que a ficha
// promete — hex, nome, as funções de cor do CSS e `var(--token)` — e nada com ";", chaves, barra invertida, aspas,
// comentário ou outra função (`url(`). Recusada, a variável não se escreve: a amostra fica sem cor, e o nome continua.
// (O `parseColor` não serve de filtro: ele não lê `oklch()` nem `var()`, que a ficha promete.)
const COR_DE_CSS = /^(?:#[0-9a-f]{3,8}|[a-z]+|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^;{}\\"'()]*\)|var\(--[\w-]+\))$/i;
const corDeCss = (cor) => { const c = cor.trim(); return COR_DE_CSS.test(c) && !c.includes("/*") ? c : undefined; };
export function ColorSwatch(props) {
    if ("options" in props) {
        const { options, name, label, value, defaultValue, onChange, layout = "grid", indicator, showLabels, size = "md", disabled, id, className } = props;
        // O `onChange` é o do CONSUMIDOR, repassado, como no `Checkbox` e no `Radio` desta casa: nenhum manipulador nosso
        // é escrito aqui (a marcação continua de servidor). Vai por espalhamento, como lá.
        // `showLabels` (14/10/2026): o rótulo passa a ser a amostra E o nome embaixo — o círculo continua o mesmo
        // (`.color-swatch-option`, agora um `span`), e clicar no nome também escolhe. O nome é só para os olhos: o leitor
        // de tela já ouve o `aria-label` do botão de opção.
        return _jsx("div", { role: "radiogroup", "aria-label": label, id: id, "aria-disabled": disabled || undefined, className: cx("color-swatch-picker", size !== "md" && `color-swatch-picker-${size}`, layout === "stack" && "color-swatch-picker-stack", showLabels && "color-swatch-picker-labels", className), children: options.map((o) => {
                const op = typeof o === "string" ? { color: o } : o;
                const cor = parseColor(op.color), rgb = cor && hsbToRgb(cor);
                const circulo = (Tag, key) => _jsxs(Tag, { className: cx("color-swatch-option", rgb && contrastingInk(rgb) === "dark" && "color-swatch-option-dark"), style: { ["--color-swatch-current"]: corDeCss(op.color) }, children: [_jsx("input", { type: "radio", className: "color-swatch-input", name: name, value: op.color, "aria-label": op.label ?? op.color, checked: value === undefined ? undefined : value === op.color, defaultChecked: value === undefined ? defaultValue === op.color : undefined, disabled: disabled || op.disabled, ...(onChange ? { onChange } : {}) }), _jsx("span", { className: cx("color-swatch", cor && cor.a < 1 && "color-swatch-alpha"), "aria-hidden": "true" }), indicator != null && _jsx("span", { className: "color-swatch-indicator", "aria-hidden": "true", children: indicator })] }, key);
                return showLabels
                    ? _jsxs("label", { className: "color-swatch-item", children: [circulo("span"), _jsx("span", { className: "color-swatch-name", "aria-hidden": "true", children: op.label ?? op.color })] }, op.color)
                    : circulo("label", op.color);
            }) });
    }
    const { color, size = "md", label, className, style, ...resto } = props;
    return _jsx("span", { role: "img", "aria-label": label ?? color, className: cx("color-swatch", size !== "md" && `color-swatch-${size}`, transparente(color) && "color-swatch-alpha", className), style: { ...style, ["--color-swatch-current"]: corDeCss(color) }, ...resto });
}
export function ProgressCircle({ value, min = 0, max = 100, size = "md", tone = "brand", label, className, ...props }) {
    const semTotal = value == null || Number.isNaN(value);
    const pct = semTotal ? 25 : Math.max(0, Math.min(100, (value - min) / (max - min) * 100));
    return _jsx("div", { role: "progressbar", "aria-label": label, "aria-valuemin": semTotal ? undefined : min, "aria-valuemax": semTotal ? undefined : max, "aria-valuenow": semTotal ? undefined : value, className: cx("progress-circle", size !== "md" && `progress-circle-${size}`, tone !== "brand" && `progress-circle-${tone}`, semTotal && "progress-circle-indeterminate", className), ...props, children: _jsxs("svg", { viewBox: "0 0 36 36", "aria-hidden": "true", children: [_jsx("circle", { className: "progress-circle-track", cx: "18", cy: "18", r: "16" }), _jsx("circle", { className: "progress-circle-fill", cx: "18", cy: "18", r: "16", pathLength: 100, strokeDasharray: "100", strokeDashoffset: 100 - pct })] }) });
}
