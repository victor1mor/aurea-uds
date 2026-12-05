"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { peleDoEixo, proprio } from "./pure.js";
import { cx, StringsContext, SpriteContext, PortalContext, ThemeContext, DensityContext, DentroDoProviderContext, avisosAncorados, usePortalContainer, defaultStrings, defaultSpriteUrl, useSpriteUrl, useAureaStrings } from "./internal.js";
// `theme` e `density` seguem a convenção controlado/não-controlado do resto da biblioteca
// (`Toggle`, `ToggleGroup`): passe `theme` para mandar, `defaultTheme` para semear, e ouça por
// `onThemeChange`. Sem nenhum dos dois, o provider ADOTA o que o documento já trouxer no
// `<html>` — e essa é a parte que importa: o `data-theme` do markup existe para não haver
// piscada de tema no carregamento, e um provider que o sobrescrevesse na primeira pintura
// reintroduziria exatamente a piscada que ele evita.
// `portalContainer` (achado B7, Parte C do PLANO-1.0): onde TODO popup da biblioteca é montado.
// Configuração de aplicação, então entra aqui uma vez — o mesmo raciocínio do `spriteUrl`, e
// pela mesma razão medida: com prop por componente seriam nove sítios repassando a mesma coisa
// à mão, que é o achado A4 de novo.
// Sem ela nada muda: o Base UI monta no `document.body`, que é o que permite empilhar e
// posicionar sem herdar `overflow` nem `transform`. Com ela, o consumidor aponta para um nó
// dentro do landmark dele e o conteúdo do popup deixa de ficar fora de qualquer marco.
export function AureaProvider({ children, strings, direction = "ltr", spriteUrl = defaultSpriteUrl, portalContainer, theme, defaultTheme, onThemeChange, onThemePreferenceChange, density, defaultDensity, onDensityChange, toastPlacement = "bottom", brand }) {
    const value = React.useMemo(() => strings ? { ...defaultStrings, ...strings } : defaultStrings, [strings]);
    useMarcaDoDocumento(brand);
    // "SYSTEM" (15/10/2026, a chave de três posições da referência): a PREFERÊNCIA pode ser `"system"`, e aí o tema na
    // tela é o do sistema (`prefers-color-scheme`), e muda junto com ele. O documento recebe sempre o tema RESOLVIDO —
    // o CSS só conhece `dark` e `light`. Sem preferência, o provider continua adotando o que o documento trouxer.
    const [prefInterna, setPrefInterna] = React.useState(defaultTheme);
    const preferencia = theme ?? prefInterna;
    // Só quem SEGUE o sistema pergunta a ele: o provider sem `"system"` não abre `matchMedia` nenhum (o custo por
    // aplicação é cobrado em `custo-responsivo` e `ssr-responsivo`, que pegaram a primeira versão, 15/10/2026).
    const segue = preferencia === "system";
    const assina = React.useCallback((cb) => segue ? assinaEsquema(cb) : () => { }, [segue]);
    const sistemaEscuro = React.useSyncExternalStore(assina, segue ? leEsquemaEscuro : semEsquema, semEsquema);
    const resolvido = preferencia === "system" ? (sistemaEscuro ? "dark" : "light") : preferencia;
    const temaCtx = useEixoDoDocumento("theme", resolvido, undefined, undefined);
    const escolher = React.useCallback((p) => {
        if (theme === undefined)
            setPrefInterna(p);
        onThemePreferenceChange?.(p);
        onThemeChange?.(p === "system" ? (leEsquemaEscuro() ? "dark" : "light") : p);
    }, [theme, onThemeChange, onThemePreferenceChange]);
    const densCtx = useEixoDoDocumento("density", density, defaultDensity, onDensityChange);
    const tema = React.useMemo(() => ({ theme: temaCtx.valor, preference: preferencia ?? temaCtx.valor, setTheme: escolher,
        // `toggleTheme` existe porque é o gesto real: um botão de tema não escolhe entre dois
        // valores, ele inverte o atual. Deixar isso para o consumidor é como o catálogo e os docs
        // acabaram com duas implementações divergentes da mesma coisa.
        // 🔴 ERA `valor==="light"?"dark":"light"`, e o caso "ninguém escolheu ainda" saía INVERTIDO:
        // com `valor` indefinido aquilo dava `light`, então quem está no claro do sistema clicava e
        // NÃO VIA NADA ACONTECER — exatamente o defeito contra o qual o comentário do `useAureaTheme`
        // avisa, 90 linhas abaixo, e que um teste de lá já cobrava. Os dois `toggleTheme` da
        // biblioteca discordavam no mesmo caso de borda.
        // ⚠ Achado em 09/09/2026 SÓ porque o `useAureaTheme` passou a delegar para cá: a divergência
        // existia desde sempre e nenhum teste a pegava, porque cada metade era testada sozinha.
        // Agora a regra é uma: desconhecido resolve para claro e alterna para ESCURO.
        // O D16 (0.72.0): sem tema escolhido, a página está no tema do SISTEMA (o CSS segue o `prefers-color-scheme`), então
        // alternar parte dele — no escuro do sistema, o primeiro clique leva ao claro.
        toggleTheme: () => escolher((temaCtx.valor ?? (leEsquemaEscuro() ? "dark" : "light")) === "dark" ? "light" : "dark") }), [temaCtx, preferencia, escolher]);
    const dens = React.useMemo(() => ({ density: densCtx.valor, setDensity: densCtx.set }), [densCtx]);
    // GAR-14: os avisos presos a um botão vivem num gerenciador do MÓDULO (ver `avisosAncorados`), então
    // só o provedor de FORA monta o hospedeiro deles — com dois, cada aviso apareceria duas vezes.
    const deFora = !React.useContext(DentroDoProviderContext);
    // 2-C (a), 0.63.0: a REGIÃO DE AVISOS também é só do provedor de fora. Com um provedor dentro de outro, cada um montava
    // a sua — duas regiões "Notifications" na página (o `landmark-unique` do axe). O de dentro não abre gerenciador nem
    // região: o `useToast()` dele cai no gerenciador de fora, e o aviso aparece na pilha de fora (o `toastPlacement` do de
    // dentro não vale).
    const miolo = _jsxs(BaseTooltip.Provider, { children: [children, deFora && _jsx(AureaToastViewport, { placement: toastPlacement }), deFora && _jsx(BaseToast.Provider, { toastManager: avisosAncorados, children: _jsx(AvisosAncorados, {}) })] });
    return _jsx(DentroDoProviderContext.Provider, { value: true, children: _jsx(StringsContext.Provider, { value: value, children: _jsx(SpriteContext.Provider, { value: spriteUrl, children: _jsx(PortalContext.Provider, { value: portalContainer, children: _jsx(ThemeContext.Provider, { value: tema, children: _jsx(DensityContext.Provider, { value: dens, children: _jsx(DirectionProvider, { direction: direction, children: deFora ? _jsx(BaseToast.Provider, { timeout: TEMPO_DO_AVISO, children: miolo }) : miolo }) }) }) }) }) }) });
}
// A MARCA NO DOCUMENTO (o AUD-1, grupo 2): com `brand`, o `<html>` recebe o `data-brand`; ao trocar ou sair, volta o que o
// documento tinha antes (o `data-brand` escrito à mão, ou nenhum). Sem `brand`, nada se toca. Efeito, e não leitura no
// desenho: no servidor não existe `document` (a regra do `useEixoDoDocumento`, logo abaixo).
function useMarcaDoDocumento(brand) {
    React.useEffect(() => {
        if (brand === undefined)
            return;
        const raiz = document.documentElement;
        const antes = raiz.getAttribute("data-brand");
        raiz.setAttribute("data-brand", brand);
        return () => { if (antes == null)
            raiz.removeAttribute("data-brand");
        else
            raiz.setAttribute("data-brand", antes); };
    }, [brand]);
}
// O esquema do sistema, para a preferência `"system"`. Sem `matchMedia` (servidor, jsdom), claro.
const ESQUEMA_ESCURO = "(prefers-color-scheme: dark)";
const assinaEsquema = (cb) => {
    if (typeof matchMedia !== "function")
        return () => { };
    const m = matchMedia(ESQUEMA_ESCURO);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
};
const leEsquemaEscuro = () => typeof matchMedia === "function" && matchMedia(ESQUEMA_ESCURO).matches;
const semEsquema = () => false;
/** Um eixo de apresentação que vive no `<html>`: tema ou densidade. A conta é a mesma para os
 *  dois, e escrevê-la duas vezes seria o defeito do §21 cometido dentro do próprio conserto
 *  dele. */
function useEixoDoDocumento(attr, controlado, semente, aviso) {
    // Nada de ler `document` durante o render: em SSR ele não existe, e o valor lido no cliente
    // divergiria do renderizado no servidor (erro de hidratação). O estado nasce da semente, e o
    // efeito abaixo adota o que o documento já traz.
    const [interno, setInterno] = React.useState(semente);
    const valor = controlado ?? interno;
    React.useEffect(() => {
        const raiz = document.documentElement;
        if (valor === undefined) {
            const doDoc = raiz.dataset[attr];
            if (doDoc)
                setInterno(doDoc); // adota o markup em vez de sobrescrevê-lo
            return;
        }
        if (raiz.dataset[attr] !== valor)
            raiz.dataset[attr] = valor;
    }, [attr, valor]);
    const set = React.useCallback((v) => {
        if (controlado === undefined)
            setInterno(v);
        aviso?.(v);
    }, [controlado, aviso]);
    return React.useMemo(() => ({ valor, set }), [valor, set]);
}
export const useToast = () => BaseToast.useToastManager();
// useAureaTheme (M7): ler e trocar os DOIS eixos que a Aurea põe no <html> — `data-theme` e
// `data-density`. Até aqui só existia `window.Aurea.setTheme` no `aurea.js`, que é vanilla: em
// React não havia como saber o tema atual sem enfiar a mão no DOM, e um botão de tema não sabia
// que ícone desenhar.
//
// O QUE ESTE HOOK NÃO FAZ, e é a parte mais importante dele — pesquisado em 13/08/2026, não
// suposto. O `next-themes` já resolve persistência, preferência do sistema, sincronia entre abas
// e o script embutido que evita o flash, e ele escreve **`data-theme` no <html>**, que é
// exatamente o atributo que a Aurea lê. Ou seja: os dois já se encaixam sem código nosso.
// Reescrever isso aqui seria trocar uma biblioteca mantida por uma cópia pior — e guardar
// preferência de usuário é decisão da APLICAÇÃO, não da biblioteca de interface (é o mesmo
// motivo pelo qual a persistência de tema do catálogo mora no catálogo).
// O que ele faz é o que biblioteca nenhuma faz: **densidade**, que é eixo da Aurea e não existe
// no `next-themes` nem em ninguém.
//
// `useSyncExternalStore` e não `useState`: o valor mora no DOM, e quem o troca pode ser outro —
// o `next-themes`, um script no <head>, ou o `window.Aurea` de sempre. Assinar a mutação do
// atributo é o que mantém o React em dia com quem manda de verdade.
//
// E `getServerSnapshot` devolve `null` de propósito. A armadilha está documentada no próprio
// `next-themes`: no servidor o tema é **desconhecido**, e fingir um valor produz erro de
// hidratação. Por isso o retorno é `theme: string|null` — enquanto for `null`, não desenhe UI que
// dependa do tema. É a mesma regra do "delay rendering until mounted", só que sem um `mounted`
// solto para o consumidor esquecer de checar.
const assinaHtml = (cb) => {
    if (typeof MutationObserver === "undefined")
        return () => { };
    const obs = new MutationObserver(cb);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-density"] });
    return () => obs.disconnect();
};
const leAtributo = (nome) => () => typeof document === "undefined" ? null : document.documentElement.getAttribute(nome);
// O D16 (0.72.0): sem `data-theme` no `<html>`, a página está no tema do SISTEMA — o CSS segue o `prefers-color-scheme`,
// e o claro quando ele não diz escuro. O tema "na tela" é esse, e o hook o devolve (no servidor continua `null`).
const assinaTema = (cb) => { const html = assinaHtml(cb), sistema = assinaEsquema(cb); return () => { html(); sistema(); }; };
const leTema = () => typeof document === "undefined" ? null
    : document.documentElement.getAttribute("data-theme") ?? (leEsquemaEscuro() ? "dark" : "light");
const semServidor = () => null;
export function useAureaTheme() {
    const theme = React.useSyncExternalStore(assinaTema, leTema, semServidor);
    const density = React.useSyncExternalStore(assinaHtml, leAtributo("data-density"), semServidor);
    // 🔴 QUEM ESCREVE MUDA CONFORME HAJA PROVIDER — conserto de 09/09/2026, com o defeito medido
    // em `tests/unit/tema-fonte-unica.test.tsx`. Escrever o atributo direto DENTRO de um
    // `AureaProvider` faz o CSS mudar e o contexto ficar para trás: o efeito do provider só
    // reescreve o atributo quando o valor DELE muda, e ele não mudou. Delegar resolve na origem —
    // o provider vira o único que escreve, e o atributo continua saindo dele.
    // ⚠ E a LEITURA continua vindo do DOM nos dois casos, de propósito: o provider escreve o
    // atributo, então o DOM é o denominador comum, e é ele que o CSS obedece.
    const dentroDeProvider = React.useContext(DentroDoProviderContext);
    const ctxTema = React.useContext(ThemeContext);
    const ctxDens = React.useContext(DensityContext);
    return React.useMemo(() => ({
        theme, density,
        /** O que foi escolhido (15/10/2026): pode ser `"system"`. Fora de um provider, o tema na tela. */
        preference: (dentroDeProvider ? ctxTema.preference : theme) ?? theme,
        setTheme: (t) => {
            if (dentroDeProvider) {
                ctxTema.setTheme(t);
                return;
            }
            // Fora de provider, `"system"` escreve o tema do sistema AGORA; seguir as mudanças dele é do provider.
            document.documentElement.dataset.theme = t === "system" ? (leEsquemaEscuro() ? "dark" : "light") : t;
        },
        setDensity: (d) => {
            if (dentroDeProvider) {
                ctxDens.setDensity(d);
                return;
            }
            document.documentElement.dataset.density = d;
        },
        // Alternar é sobre o que está NA TELA: sem atributo, o `theme` já é o do sistema (o D16), e `null` (servidor)
        // resolve para claro e vira escuro.
        toggleTheme: () => {
            if (dentroDeProvider) {
                ctxTema.toggleTheme();
                return;
            }
            document.documentElement.dataset.theme = theme === "dark" ? "light" : "dark";
        },
    }), [theme, density, dentroDeProvider, ctxTema, ctxDens]);
}
const TEMPO_DO_AVISO = 4000;
const ICONE_DO_AVISO = { info: "info", success: "check-circle", warning: "warning", danger: "x-circle" };
function AureaToastList({ placement }) {
    const { toasts } = BaseToast.useToastManager();
    const s = useAureaStrings();
    const arrasto = [placement.startsWith("top") ? "up" : "down", "right"];
    return _jsx(_Fragment, { children: toasts.map(t => {
            const tipo = t.type === "error" ? "danger" : t.type;
            return _jsxs(BaseToast.Root, { toast: t, swipeDirection: arrasto, className: cx("toast", tipo && `toast-${tipo}`), children: [_jsxs(BaseToast.Content, { className: "toast-content", children: [_jsx("span", { className: "toast-indicator", "aria-hidden": "true", children: tipo === "loading" ? _jsx("span", { className: "spinner" }) : _jsx(Icon, { name: proprio(ICONE_DO_AVISO, tipo) ?? "info" }) }), _jsxs("div", { className: "toast-text", children: [_jsx(BaseToast.Title, { className: "toast-title", render: _jsx("strong", {}) }), t.description ? _jsx(BaseToast.Description, { className: "toast-description" }) : null] }), t.actionProps ? _jsx(BaseToast.Action, { className: "btn btn-tertiary btn-sm toast-action" }) : null] }), _jsx(BaseToast.Close, { className: "btn btn-tertiary close-button toast-close", "aria-label": s.dismissNotification, children: _jsx("span", { children: _jsx(Icon, { name: "x", weight: "bold" }) }) })] }, t.id);
        }) });
}
function AureaToastViewport({ placement }) {
    const portal = usePortalContainer();
    return _jsx(BaseToast.Portal, { container: portal, children: _jsx(BaseToast.Viewport, { className: cx("toast-stack", `toast-stack-${placement}`), children: _jsx(AureaToastList, { placement: placement }) }) });
}
// GAR-14 (0.28.0) · OS AVISOS PRESOS A UM BOTÃO ("Link copiado", do `Button share`). A documentação do
// motor manda o aviso ancorado viver num gerenciador SEPARADO do da pilha — senão ele entra na conta
// da pilha do canto — e é o que este é: um do módulo, criado com `createToastManager` (mora no
// `internal.tsx`, para não virar API pública), que o botão chama direto sem precisar de hook. O hospedeiro dele é montado uma vez,
// pelo `AureaProvider` de fora. A posição é do motor (`Toast.Positioner`, ancorado no botão); a pele é
// a `.toast-anchored`, com a medida do botão. O anúncio ao leitor de tela é o da região do motor.
function AvisosAncorados() {
    const { toasts } = BaseToast.useToastManager();
    const portal = usePortalContainer();
    // Região VIVA simples, sem papel e sem nome — o modelo clássico do "copiado" (WCAG 4.1.3). A padrão
    // do motor é uma região com o nome "Notifications": a página ficava com DUAS (a pilha e esta), e o
    // axe reprova (`landmark-unique`). Com `role="status"`, quem procura o status da página (o leitor de
    // tela, e os testes de quem usa a Aurea) passava a achar dois. Sem papel, ela não é nenhum dos dois
    // e continua anunciando: `aria-live` é atributo global. Os dois `undefined` tiram o padrão do motor.
    return _jsx(BaseToast.Portal, { container: portal, children: _jsx(BaseToast.Viewport, { role: undefined, "aria-label": undefined, children: toasts.map(t => {
                const falhou = t.type === "danger";
                const url = t.data?.url;
                const ancora = t.positionerProps?.anchor;
                const fechar = (devolverFoco) => { avisosAncorados.close(t.id); if (devolverFoco && ancora instanceof HTMLElement)
                    ancora.focus(); };
                const aviso = _jsxs("div", { className: cx("toast-anchored", falhou && "toast-anchored-danger"), children: [_jsx("span", { className: "toast-anchored-icon", "aria-hidden": "true" }), _jsx(BaseToast.Title, { render: _jsx("span", {}) })] });
                return _jsx(BaseToast.Positioner, { toast: t, className: "toast-anchored-positioner", children: falhou
                        // O erro fica até a pessoa resolver: o link vem selecionado, para o Ctrl+C; Esc devolve o
                        // foco ao botão, e sair do campo fecha.
                        ? _jsxs(BaseToast.Root, { toast: t, className: "toast-anchored-stack", children: [aviso, _jsx("input", { className: "input toast-anchored-link", readOnly: true, value: url ?? "", "aria-label": typeof t.title === "string" ? t.title : undefined, ref: el => { if (el) {
                                        el.focus();
                                        el.select();
                                    } }, onKeyDown: e => { if (e.key === "Escape") {
                                        e.preventDefault();
                                        fechar(true);
                                    } }, onBlur: () => fechar(false) })] })
                        : _jsxs(BaseToast.Root, { toast: t, className: "toast-anchored", children: [_jsx("span", { className: "toast-anchored-icon", "aria-hidden": "true" }), _jsx(BaseToast.Title, { render: _jsx("span", {}) })] }) }, t.id);
            }) }) });
}
import { NOMES_PHOSPHOR, NOMES_BOLD } from "./icon-names.js";
import { useMomentoDoIcone, useTrocaDoIcone } from "./vida-client.js";
// spriteUrl aqui é OVERRIDE local (dois sprites na mesma página, por exemplo). O normal é
// não passar nada e deixar o AureaProvider dizer de onde vêm os glifos.
// A forma cheia é o símbolo `i-<nome>-fill` do sprite. Só os nomes do Phosphor a têm: um nome
// próprio do app pedido em `fill` desenha o regular, em vez de um `<use>` vazio. O `bold` (0.32.0)
// segue a mesma regra, com a lista curta do `NOMES_BOLD`.
const idDoIcone = (name, weight = "regular") => weight === "fill" && NOMES_PHOSPHOR.has(name) ? `i-${name}-fill`
    : weight === "bold" && NOMES_BOLD.has(name) ? `i-${name}-bold` : `i-${name}`;
// `color` vai no `style` (e não no atributo `color` do SVG, que qualquer regra de CSS vence): o desenho pinta com `currentColor`.
// O ÍCONE QUE SE TRANSFORMA (o lote 137, o 1.0-G): quando o nome muda, as duas formas moram no mesmo `<svg>` por um
// instante — a velha sai girando e encolhendo, a nova entra crescendo do borrão (o CSS, `.icon-in`/`.icon-out`). Parado, é
// um `<use>` só, como sempre. Com menos movimento, sem a folha ou dentro de um `Button` comum (que anima os ícones dele), a
// troca é de uma vez.
export function Icon({ name, spriteUrl, size, weight, color, label, className, style, ...props }) {
    const base = useSpriteUrl();
    const sprite = spriteUrl ?? base;
    const id = typeof name === "function" ? null : idDoIcone(name, weight);
    const { ref, troca, fim } = useTrocaDoIcone(id, typeof name === "string" ? name : null);
    // o sino toca e o coração estoura quando passam à forma cheia (o lote 149)
    useMomentoDoIcone(ref, typeof name === "string" ? name : null, weight);
    const nome = label ? { role: "img", ["aria-label"]: label } : { ["aria-hidden"]: true };
    const pele = { className: cx("icon", peleDoEixo("icon", size), className), style: color ? { color, ...style } : style };
    if (typeof name === "function") {
        const Desenho = name;
        return _jsx(Desenho, { ...nome, ...pele, ...props });
    }
    return _jsx("svg", { ref: ref, ...nome, ...pele, ...props, children: troca ? _jsxs(_Fragment, { children: [_jsx("use", { className: "icon-out", href: `${sprite}#${troca.de}` }, `o${troca.n}`), _jsx("use", { className: "icon-in", href: `${sprite}#${id}`, onAnimationEnd: fim }, `i${troca.n}`)] })
            : _jsx("use", { href: `${sprite}#${id}` }) });
}
