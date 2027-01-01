import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { forwardRef } from "react";
import { NumeroQueRola, EsqueletoQueRevela } from "./vida-client.js";
import { AncoraDoSelo, PilhaDeRetratos, SeloQueTroca } from "./vida-conteudo-client.js";
import { TendenciaQueEntra, TrilhaQueRecebe } from "./vida-dados-client.js";
import { ContagemQueComeca } from "./vida-graficos-client.js";
import { RotuloQueEntra } from "./vida-agentes-client.js";
import { cx, fundirRender, juntarMarcado, juntarToque, peleDoEixo } from "./pure.js";
import { contrastingInk, hsbToRgb, parseColor } from "./color.js";
export function Card({ variant = "base", padding = "normal", orientation = "vertical", accent, lift, fill, disabled, className, render, onPress, onClick, action, children, ...props }) {
    const fora = !!disabled && variant === "interactive";
    const toque = fora ? (e) => e.preventDefault() : juntarToque(onPress, onClick);
    return fundirRender(render, { className: cx("card", variant !== "base" && variant !== "brand" && `card-${variant}`, lift && variant === "interactive" && "card-lift", accent && `card-accent card-accent-${accent}`, (fill === "brand" || variant === "brand") && "card-fill-brand", padding === "none" && "card-flush", orientation === "horizontal" && "card-horizontal", fora && "card-disabled", className), ...(variant === "contrast" ? { "data-theme": "dark" } : null), ...(fora ? { "aria-disabled": true } : null), ...(toque ? { onClick: toque } : null), ...props,
        children: action != null ? _jsxs(_Fragment, { children: [children, _jsx("div", { className: "card-brand-action", children: action })] }) : children });
}
function CardMedia({ className, ...props }) { return _jsx("div", { className: cx("card-media", className), ...props }); }
Card.Media = CardMedia;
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
function GridItem({ span, className, ...props }) {
    return _jsx("div", { className: cx("grid-item", peleDoEixo("grid-span", span, "", "grid-span"), className), ...props });
}
Grid.Item = GridItem;
export function Container({ size = "xl", className, ...props }) {
    return _jsx("div", { className: cx("container", size !== "xl" && `container-${size}`, className), ...props });
}
export function Section({ surface = "background", spacing = "md", theme, variant = "base", brand, links, legal, layout = "columns", maxWidth = "xl", navLabel = "Footer", title, titleAs: Titulo = "h1", eyebrow, description, actions, media, align = "start", reveal, children, className, ...props }) {
    const pele = cx("section", surface !== "background" && `section-${surface}`, spacing !== "md" && `section-spacing-${spacing}`);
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
const assinatura = (texto) => { let h = 5381; for (let i = 0; i < texto.length; i++)
    h = ((h << 5) + h + texto.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
export function KPI({ label, value, trend, direction, tone, directionLabel, variant = "card", bars, defaultBar, countUp, className, ...props }) {
    const tom = direction ? (tone ?? TOM_DA_DIRECAO[direction]) : undefined;
    const numero = (texto) => {
        const letras = [...texto].length, palavra = Math.max(...texto.split(" ").map(parte => [...parte].length), 1);
        return _jsx("strong", { className: "kpi-value", style: { "--kpi-len": letras, "--kpi-word": palavra }, children: _jsx(NumeroQueRola, { as: "span", children: texto }) });
    };
    const miolo = _jsxs(_Fragment, { children: [_jsx(RotuloQueEntra, { chave: label, valor: value, children: label }), typeof value === "string" || typeof value === "number" ? (countUp ? _jsx(ContagemQueComeca, { valor: String(value), render: numero }) : numero(String(value))) : _jsx("strong", { children: value }), (trend || trend === 0 || direction) && _jsxs(TendenciaQueEntra, { chave: `${direction ?? ""}|${typeof trend === "string" || typeof trend === "number" ? trend : ""}`, direcao: direction, className: direction ? cx("kpi-trend", `kpi-trend-${direction}`, `kpi-tone-${tom}`) : undefined, children: [direction && _jsx("span", { className: "kpi-trend-icon", "aria-hidden": "true" }), direction && _jsx("span", { className: "sr-only", children: directionLabel ?? PALAVRA_DA_DIRECAO[direction] }), trend] })] });
    const maior = bars && bars.length > 0 ? Math.max(...bars.map(b => b.amount), 1) : 1;
    const escolhida = bars && bars.length > 0 ? Math.min(Math.max(defaultBar ?? bars.length - 1, 0), bars.length - 1) : -1;
    const leituraDe = (b) => `${b.label} · ${typeof b.value === "string" || typeof b.value === "number" ? b.value : ""}`;
    const nomeDoGrupo = bars && bars.length > 0 ? `kpi-bars-${props.id ? `${props.id}-` : ""}${typeof label === "string" ? label.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "x"}-${assinatura(bars.map(b => `${b.label}:${b.amount}`).join("|"))}` : "";
    const barras = bars && bars.length > 0 && _jsxs("fieldset", { className: "kpi-bars-wrap", children: [typeof label === "string" && _jsx("legend", { className: "sr-only", children: label }), _jsx("div", { className: "kpi-bars", style: { "--kpi-bars": bars.length }, children: bars.map((b, i) => _jsxs("label", { className: "kpi-bar", children: [_jsx("input", { type: "radio", className: "kpi-bar-input", name: nomeDoGrupo, value: String(i), defaultChecked: i === escolhida, "aria-label": leituraDe(b) }), _jsx("span", { className: "kpi-bar-fill", style: { "--kpi-bar-h": `${Math.round(b.amount / maior * 100)}%` } }), _jsx("span", { className: "kpi-bar-reading", "aria-hidden": "true", children: leituraDe(b) })] }, i)) }), _jsx("div", { className: "kpi-bars-x", "aria-hidden": "true", style: { "--kpi-bars": bars.length }, children: bars.map((b, i) => _jsx("span", { children: b.label }, i)) })] });
    return variant === "plain" ? _jsxs("div", { className: cx("kpi", className), ...props, children: [miolo, barras] })
        : _jsxs(Card, { className: cx("kpi", variant === "brand" && "kpi-brand", className), ...props, children: [miolo, barras] });
}
export function DataList({ items, layout = "auto" }) { return _jsx("dl", { className: cx("data-list", layout !== "auto" && `data-list-${layout}`), children: items.map((i, n) => _jsxs(React.Fragment, { children: [_jsx("dt", { children: i.term }), _jsx("dd", { children: i.value })] }, n)) }); }
export function Timeline({ items, variant }) {
    const comMoldura = items.some(i => i.icon != null);
    return _jsx(TrilhaQueRecebe, { className: cx("timeline", comMoldura && "timeline-has-icons"), estilo: variant, children: items.map((i, n) => _jsxs("li", { children: [i.icon != null ? _jsx("span", { className: "timeline-icon", "data-tone": i.tone && i.tone !== "neutral" ? (i.tone === "brand" ? "primary" : i.tone) : undefined, "aria-hidden": "true", children: i.icon }) : _jsx("span", { className: "timeline-dot" }), _jsxs("div", { children: [i.trailing != null ? _jsxs("span", { className: "timeline-title-row", children: [_jsx("strong", { children: i.title }), _jsx("span", { className: "timeline-trailing", children: i.trailing })] }) : _jsx("strong", { children: i.title }), i.description && _jsx("p", { children: i.description }), i.time && _jsx("small", { className: "muted", children: i.time }), i.between != null && n < items.length - 1 && _jsx("small", { className: "timeline-between", children: i.between })] })] }, n)) });
}
export function Prose({ className, ...props }) { return _jsx("div", { className: cx("prose", className), ...props }); }
const tipografia = (tipo, { align, color, tone, weight, truncate, numeric }, className) => cx("typography", `typography-${tipo}`, (tone ?? color) === "muted" && "typography-muted", tone && tone !== "default" && tone !== "muted" && `typography-tone-${tone === "brand" ? "primary" : tone}`, weight && `typography-weight-${weight}`, align && `typography-align-${align}`, truncate && "typography-truncate", numeric && "typography-numeric", className);
const PESO_EM_PALAVRA = { 400: "normal", 500: "medium", 600: "semibold", 700: "bold", 800: "extrabold" };
export function Text({ type = "body", align, color, tone, weight: peso, truncate, numeric, font, leading, italic, tracking, shimmer, className, ...props }) { const lado = align === "left" || align === "right", weight = typeof peso === "number" ? PESO_EM_PALAVRA[peso] : peso; return _jsx("span", { className: tipografia(type, { align: lado || align === "auto" ? undefined : align, color, tone, weight, truncate, numeric }, cx(lado && `typography-align-${align}`, font && `typography-font-${font}`, leading && `typography-leading-${leading}`, italic && "typography-italic", tracking && `typography-tracking-${tracking}`, shimmer && "text-shimmer", className)), "aria-busy": shimmer || undefined, ...props }); }
export function Heading({ level = 1, type, align, color, tone, weight, truncate, numeric, className, ...props }) { const Tag = type ?? `h${level}`; return _jsx(Tag, { className: tipografia(Tag, { align, color, tone, weight, truncate, numeric }, className), ...props }); }
export function Paragraph({ size = "base", type, align, color, tone, weight, truncate, numeric, className, ...props }) { return _jsx("p", { className: tipografia(type ?? (size === "base" ? "body" : `body-${size}`), { align, color, tone, weight, truncate, numeric }, className), ...props }); }
export function Code({ align, color, tone, weight, truncate, numeric, className, ...props }) { return _jsx("code", { className: tipografia("code", { align, color, tone, weight, truncate, numeric }, className), ...props }); }
export function formatBadgeCount(count, max = 99) { return count > max ? `${max}+` : String(count); }
export function Badge({ variant: variantProp = "neutral", tone, emphasis = "soft", size: sizeProp, dot, leading, trailing, image, imageAlt, count, max = 99, showZero, fit = "auto", anchor, anchorShape = "square", invisible, badgeContent, ring, children, className, ...props }) {
    const pedido = tone ?? variantProp, variant = pedido === "brand" ? "primary" : pedido;
    const size = sizeProp ?? "md";
    const numero = count != null ? formatBadgeCount(count, max) : undefined;
    const miolo = anchor ? (numero ?? badgeContent) : (numero ?? children);
    const soPonto = !!dot && miolo == null;
    const chip = _jsxs("span", { className: cx("badge", variant !== "neutral" && `badge-${variant}`, emphasis !== "soft" && `badge-${emphasis}`, (size !== "md" || (anchor && sizeProp)) && `badge-${size}`, fit === "content" && !anchor && "badge-fit", anchor && `badge-overlay badge-at-${anchor}`, anchor && anchorShape === "circle" && "badge-on-circle", anchor && soPonto && "badge-is-dot", className), "data-ring": ring === undefined ? undefined : String(ring), ...props, children: [dot && !soPonto && _jsx("span", { className: "badge-dot" }), image && _jsx("img", { className: "badge-image", src: image, alt: imageAlt ?? "" }), leading, typeof miolo === "string" || typeof miolo === "number" ? _jsx(SeloQueTroca, { rola: numero != null || typeof miolo === "number", children: String(miolo) }) : miolo, trailing] });
    if (!anchor)
        return chip;
    const escondido = invisible || (count === 0 && !showZero) || (miolo == null && !dot);
    return _jsx(AncoraDoSelo, { selo: escondido ? null : React.cloneElement(chip, { "aria-hidden": true }), children: children });
}
export function Chip(props) { return _jsx(Badge, { ...props }); }
export function Progress({ value, label, detail, tone = "brand", showLabel, showValue, size = "md", className }) {
    const semTotal = value == null || Number.isNaN(value);
    const pct = semTotal ? undefined : Math.max(0, Math.min(100, value));
    const temApoio = detail != null && detail !== false && detail !== "";
    const emTexto = temApoio && (typeof detail === "string" || typeof detail === "number") ? String(detail) : undefined;
    const valuetext = emTexto == null ? undefined : pct == null ? emTexto : `${pct}%, ${emTexto}`;
    const rotuloVisivel = !!showLabel && !!label;
    const valor = !temApoio && showValue && pct != null ? `${Math.round(pct)}%` : undefined;
    return _jsxs("div", { className: cx("progress-field", className), children: [rotuloVisivel && _jsx("span", { className: "progress-label", "aria-hidden": "true", children: label }), temApoio && _jsx("div", { className: "progress-detail", "aria-hidden": emTexto != null || undefined, children: detail }), valor && _jsx("div", { className: "progress-detail", "aria-hidden": "true", children: _jsx(NumeroQueRola, { children: valor }) }), _jsx("div", { className: cx("progress", semTotal && "progress-indeterminate", tone !== "brand" && `progress-tone-${tone}`, size !== "md" && `progress-${size}`), role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, "aria-valuetext": valuetext, children: _jsx("span", { style: pct == null ? undefined : { width: `${pct}%` } }) })] });
}
const CANTO_DO_ESQUELETO = { sm: "var(--radius-sm)", control: "var(--radius-control)", card: "var(--radius-card)" };
export function Skeleton({ animation = "pulse", width, height, radius, loading, isLoading: isLoadingAntigo, className, style, children, ...props }) {
    const isLoading = loading ?? isLoadingAntigo;
    const medida = width != null || height != null || radius != null
        ? { ...(width != null ? { inlineSize: width } : null), ...(height != null ? { blockSize: height } : null),
            ...(radius != null ? { borderRadius: CANTO_DO_ESQUELETO[radius] } : null), ...style }
        : style;
    const caixa = _jsx("div", { className: cx("skeleton", animation === "none" && "skeleton-static", className), "aria-hidden": "true", style: medida, ...props, children: isLoading === true ? null : children });
    if (isLoading == null)
        return caixa;
    return _jsx(EsqueletoQueRevela, { carregando: isLoading, caixa: caixa, children: children });
}
export function AvatarGroup({ children, max, total, label, size, className }) {
    const itens = React.Children.toArray(children);
    const mostra = max ? itens.slice(0, max) : itens;
    const resto = (total ?? itens.length) - mostra.length;
    return _jsxs(PilhaDeRetratos, { label: label, className: cx("avatar-group", className), children: [mostra, resto > 0 && _jsx("span", { className: cx("avatar", "avatar-count", peleDoEixo("avatar", size)), "aria-hidden": "true", children: _jsx(NumeroQueRola, { children: `+${resto}` }) })] });
}
export function LogStream({ lines }) { return _jsx("div", { className: "log-stream", role: "log", "aria-live": "polite", tabIndex: 0, children: lines.map((l, n) => _jsxs("div", { className: "log-line", children: [_jsx("time", { className: "log-time", children: l.time }), _jsx("span", { className: cx("log-level", l.level && l.level.toLowerCase()), children: l.level }), _jsx("span", { children: l.text })] }, n)) }); }
export function MediaPlayerShell({ children, className, ...props }) { return _jsx("div", { className: cx("media-player", className), ...props, children: children }); }
function linksDoHeader(items, current) {
    return _jsx("ul", { className: "topbar-links", children: items.map(it => {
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
                return tabsEnd == null ? abas : _jsxs("div", { className: "topbar-tabs-row", children: [abas, _jsx("div", { className: "topbar-tabs-end", children: tabsEnd })] });
            })()] });
    return _jsx("header", { className: cx("topbar", `topbar-${variant}`, divider && variant === "flush" && "topbar-divider", variant === "flush" && inset !== "bar" && `topbar-inset-${inset}`, site && "topbar-site", site && itemsJustify === "start" && "topbar-items-start", size === "sm" && "topbar-sm", blurred && (variant === "flush" || variant === "pill") && "topbar-blurred", maxWidth && "topbar-contained", comAbas && "topbar-with-tabs", className), ...props, children: maxWidth ? _jsx("div", { className: cx("container", maxWidth !== "xl" && `container-${maxWidth}`, "topbar-inner"), children: miolo }) : miolo });
}
export function Topbar(props) { return _jsx(Header, { ...props }); }
const umCaractere = (c) => (typeof c === "string" || typeof c === "number") && Array.from(String(c).trim()).length === 1;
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
export const Textarea = /*@__PURE__*/ forwardRef(function Textarea({ className, size, variant, ...props }, ref) { return _jsx("textarea", { ref: ref, className: cx("textarea", peleDoEixo("textarea", size), variant === "secondary" && "textarea-secondary", className), ...props }); });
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
export function Checkbox({ label, labelHidden, description, size, variant = "default", tone, indeterminate, align, ref, className, onChange, onCheckedChange, ...props }) {
    const campoRef = refDoMeio(indeterminate, ref);
    const campo = { ...props, onChange: juntarMarcado(onCheckedChange, onChange) };
    if (variant === "pill")
        return _jsxs("label", { className: cx("checkbox", "checkbox-pill", (size === "sm" || size === "md") && "checkbox-pill-md", className), "data-tone": tone, children: [_jsx("input", { type: "checkbox", ref: campoRef, ...campo }), _jsx("span", { className: "control-mark" }), _jsx("span", { className: labelHidden ? "sr-only" : undefined, children: label })] });
    return _jsxs("label", { className: cx("checkbox", labelHidden && "checkbox-bare", align === "center" && "control-align-center", className), children: [_jsx("input", { type: "checkbox", ref: campoRef, ...campo }), _jsx("span", { className: cx("control-mark", peleDoEixo("control-mark", size)) }), _jsxs("span", { className: labelHidden ? "sr-only" : undefined, children: [_jsx("strong", { children: label }), description && _jsxs(_Fragment, { children: [_jsx("br", {}), _jsx("span", { className: "muted", children: description })] })] })] });
}
const comDescricao = (label, description) => description ? _jsxs("span", { children: [_jsx("strong", { children: label }), _jsx("br", {}), _jsx("span", { className: "muted", children: description })] }) : label;
export function Radio({ label, labelHidden, description, size, align, className, onChange, onCheckedChange, ...props }) { const campo = { ...props, onChange: juntarMarcado(onCheckedChange, onChange) }; return _jsxs("label", { className: cx("radio", labelHidden && "radio-bare", align === "center" && "control-align-center", className), children: [_jsx("input", { type: "radio", ...campo }), _jsx("span", { className: cx("control-mark", peleDoEixo("control-mark", size)) }), labelHidden ? _jsx("span", { className: "sr-only", children: comDescricao(label, description) }) : comDescricao(label, description)] }); }
export function Switch({ label, labelHidden, description, indicatorPlacement = "start", size, align, className, onChange, onCheckedChange, ...props }) { const campo = { ...props, onChange: juntarMarcado(onCheckedChange, onChange) }; return _jsxs("label", { className: cx("switch", labelHidden && "switch-bare", indicatorPlacement === "end" && "switch-end", align === "start" && "control-align-start", className), children: [_jsx("input", { type: "checkbox", role: "switch", ...campo }), _jsx("span", { className: cx("switch-track", peleDoEixo("switch-track", size)) }), _jsx("span", { className: labelHidden ? "sr-only" : undefined, children: comDescricao(label, description) })] }); }
export function Range({ orientation, className, ...props }) { return _jsx("input", { className: cx("range", peleDoEixo("range", orientation, "horizontal", "range"), className), type: "range", ...props }); }
export function Label({ htmlFor, trailing, className, children, ...props }) { return _jsx("label", { htmlFor: htmlFor, className: cx("label", className), ...props, children: trailing != null ? _jsxs(_Fragment, { children: [_jsx("span", { children: children }), " ", trailing] }) : children }); }
function ladoDoAdorno(no) {
    if (!React.isValidElement(no))
        return null;
    const p = no.props;
    if (no.type === InputGroupAddon)
        return p.side ?? "start";
    const feito = no.type === "span" ? /(?:^| )input-group-addon-(start|end)(?: |$)/.exec(p.className ?? "") : null;
    return feito ? feito[1] : null;
}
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
export function InputGroupAddon({ side = "start", layout = "inline", className, children, ...props }) {
    return _jsx("span", { className: cx("input-group-addon", `input-group-addon-${side}`, peleDoEixo("input-group-addon", layout, "", "input-group-addon"), className), ...props, children: children });
}
export function AspectRatio({ ratio = 1, className, style, ...props }) { return _jsx("div", { className: cx("aspect-ratio", className), style: { aspectRatio: ratio, ...style }, ...props }); }
const AVISO_DE_NOVA_ABA = "(opens in a new tab)";
export function Link({ external, externalLabel, disabled, href, target, rel, className, children, ...props }) {
    return _jsxs("a", { className: cx("link", className), href: disabled ? undefined : href, "aria-disabled": disabled || undefined, target: external ? target ?? "_blank" : target, rel: external ? rel ?? "noopener noreferrer" : rel, ...props, children: [children, external && _jsx("span", { className: "link-external", "aria-hidden": "true" }), external && _jsx("span", { className: "sr-only", children: " " + (externalLabel ?? AVISO_DE_NOVA_ABA) })] });
}
const transparente = (cor) => { const c = parseColor(cor); return c !== null && c.a < 1; };
const COR_DE_CSS = /^(?:#[0-9a-f]{3,8}|[a-z]+|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^;{}\\"'()]*\)|var\(--[\w-]+\))$/i;
const corDeCss = (cor) => { const c = cor.trim(); return COR_DE_CSS.test(c) && !c.includes("/*") ? c : undefined; };
export function ColorSwatch(props) {
    if ("options" in props) {
        const { options, name, label, value, defaultValue, onChange, layout = "grid", indicator, showLabels, size = "md", disabled, id, className } = props;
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
