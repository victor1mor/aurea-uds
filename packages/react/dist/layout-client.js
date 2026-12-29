"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cx, useAureaStrings } from "./internal.js";
import { useResponsiveValue } from "./responsivo-runtime.js";
import { ESCALA } from "./escala.js";
import { IconButton, ThemeToggle } from "./actions.js";
import { molaDoToken, podeAnimar, pxDoToken } from "./vida-client.js";
import { Icon } from "./system.js";
import { Sidebar, Header } from "./navigation.js";
// ── Auxiliar de topo: mora ANTES do primeiro export, e a posição é obrigatória ───────────────
// O check 22 mede o corpo de um componente do `export` dele até o PRÓXIMO export — fatia longa
// de propósito, porque a implementação de vários componentes daqui continua num auxiliar não
// exportado logo abaixo (a `Sidebar` é o caso: o `aria-current` dela mora num). Encurtar a fatia
// foi tentado em 09/08/2026 e a prova contra o defeito recusou: a `Sidebar` com `states: []`
// deixava de ser acusada.
// Consequência: auxiliar escrito ENTRE dois exports é lido como parte do componente anterior.
// Esta função tem `button:not([disabled])` num seletor, e o `\bdisabled\b` da regra acusou o
// `Grid` de emitir estado que ele não emite. Escrita aqui em cima, não pertence à fatia de
// ninguém. **Auxiliar de topo em módulo de componente vem antes dos exports.**
//
// O que ela faz e por que existe: o popover nativo não entrega a mesma gestão de foco nos três
// motores, e a tabela medida está no `aurea.js` do core. As mesmas cinco linhas moram lá, e a
// repetição é deliberada porque são DOIS RUNTIMES, não dois desenhos — o do core é delegado e
// serve página estática e consumo vanilla (é o que o catálogo carrega); este serve quem instala
// só o `@aurea-uds/react`, que importa o CSS do core e nunca o JS dele. Rodar os dois é
// inofensivo: focar o mesmo elemento duas vezes não faz nada.
//
// A comparação é com `"closed"` e NÃO com `"open"`, e isso é cicatriz — não simplifique de
// volta. O `ToggleEvent.newState` só tem esses dois valores, então as duas formas são idênticas
// em efeito; a diferença é no GATE. O check 15 trata qualquer string do fonte como possível nome
// de classe (de propósito: a versão estrita não vê `badge-${variant}` e quase fez o D1 apagar
// classes vivas). Com o literal `"open"` aqui, a `.drawer-wrap.open` do core — resto morto da
// página vanilla removida na Parte D — passava a parecer PRODUZIDA pela biblioteca, e a catraca
// queria travar um ganho falso.
function focoDaGaveta(e) {
    const gaveta = e.currentTarget;
    // Primeiro focável de DENTRO, não a gaveta: o WebKit não entra no conteúdo do popover pelo
    // Tab nem com o foco no elemento dele — medido no K1.
    if (e.newState !== "closed") {
        const primeiro = gaveta.querySelector('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
        if (primeiro)
            primeiro.focus();
        else {
            gaveta.tabIndex = -1;
            gaveta.focus();
        }
        return;
    }
    // Só devolve o foco se ele ficou órfão; se a pessoa já o moveu, puxá-lo de volta seria roubo.
    if (document.activeElement === document.body || gaveta.contains(document.activeElement))
        document.querySelector(`[popovertarget="${gaveta.id}"]`)?.focus();
}
// API pública intacta: as props seguem brand/navigation/topbar. O que mudou é ONDE a
// marca sai — no topo, não na lateral. `topbarVariant` escolhe a pele do topo; o shell
// precisa saber porque a lateral se encaixa abaixo dele (o `flush` não tem folga em
// cima, então ela sobe um --space-4). ~~`pill` é cabeçalho de site — não é pra shell.~~ Desde o site B (30/10/2026), a
// `pill` entra no shell: a cápsula da largura do bloco, que flutua a --space-4 do alto (o `maxWidth` do `Header`).
// A lateral RECOLHE em tela estreita: o <aside> é um popover nativo e o botão é o invoker. O
// navegador entrega Escape, clique fora e o `aria-expanded` no disparador. Era o achado A8: em
// 375px o `h1` da página começava 4,6 telas abaixo, depois dos 65 itens da navegação.
// Não-modal de propósito, como o CommandPaletteShell: o foco não fica preso, e por isso não
// declaramos modalidade que não entregamos.
//
// ATÉ 09/08/2026 ESTE COMENTÁRIO DIZIA "sem uma linha de JavaScript" E QUE O NAVEGADOR TAMBÉM
// ENTREGAVA A VOLTA DO FOCO. Entregava — no Chromium, que era o único motor onde a suíte
// rodava. O item K1 pôs Firefox e WebKit no `playwright.config.ts` e a medição derrubou a
// frase: no WebKit o foco vai para o <body> ao abrir, OITO Tabs não entram na gaveta e o
// Escape não devolve nada. Gaveta aberta e inalcançável por teclado é WCAG 2.1.1.
// A gestão de foco agora é NOSSA, igual nos três motores — `focoDaGaveta`, abaixo.
// Id fixo em vez de useId: um documento tem UM AppShell (ele é dono do <main>), então não há
// colisão possível — e o CSS e o gate precisam de um alvo estável.
// `sidebarCollapsed` é CONTROLADO pelo consumidor, como o `open` do CommandPaletteShell: o
// shell não decide quando recolher nem desenha o botão que recolhe — quem sabe se há espaço,
// e se a preferência se guarda, é a aplicação. O shell encolhe o painel para --sidebar-rail e,
// quando ele flutua, preserva as duas margens na coluna (as regras `:has()` no core).
// `sidebarVariant` existe porque SEM ELE a variante da lateral é enfeite. Medido em 20/08/2026: o
// shell chamava `<Sidebar>` sem variante nenhuma, então quem monta por aqui — que é o caminho
// normal, e é como as 106 páginas do catálogo são montadas — recebia o padrão e ponto. A variante
// estava documentada no CHANGELOG como saída para quem instalou a `0.3.0`, e a porta estava
// trancada. É o par do `topbarVariant`, que já existia logo acima. Ver ADR-0034.
// O alvo do link de pular. Mesmo raciocínio do id da navegação: um documento tem UM AppShell,
// então id fixo é estável e não colide. Sem alvo estável não há como o link existir.
const SHELL_MAIN_ID = "aurea-shell-main";
/**
 * O TOPO QUE REAGE À ROLAGEM (o lote 149): com `efeito`, marca a barra (`data-scrolled`) quando a página — a janela ou o
 * `<main>` do shell, quem rolar — passou de `--space-4`; o CSS faz a troca, com a mola. Sem `efeito`, nenhuma escuta.
 */
function useTopoQueRola(topo, efeito) {
    useEffect(() => {
        const barra = topo.current;
        if (!efeito || !barra)
            return;
        const limite = pxDoToken(barra, "--space-4");
        // ler na hora (só um atributo que liga e desliga): esperar o próximo quadro perde a última rolagem numa aba em segundo plano
        const ler = () => {
            const main = document.getElementById(SHELL_MAIN_ID);
            barra.toggleAttribute("data-scrolled", Math.max(window.scrollY, main?.scrollTop ?? 0) > limite);
        };
        ler();
        document.addEventListener("scroll", ler, { passive: true, capture: true });
        return () => { document.removeEventListener("scroll", ler, { capture: true }); barra.removeAttribute("data-scrolled"); };
    }, [efeito]);
}
/** O TRAÇO DA ÁREA QUE ANDA (o lote 149): quando a área atual da segunda linha muda, o traço dela sai do lugar e da largura
 *  do traço de antes e assenta no novo, com a mola firme (o índice faz o mesmo em pé). Na primeira vez, nada se move. */
function useTracoDaAreaQueAnda(topo, atual) {
    const antes = useRef(null);
    React.useLayoutEffect(() => {
        const novo = topo.current?.querySelector(".topbar-tab[aria-current]") ?? null;
        const velho = antes.current;
        antes.current = novo ? { x: novo.offsetLeft, w: novo.offsetWidth, el: novo } : null;
        if (!novo || !velho || velho.el === novo || !novo.offsetWidth || !podeAnimar(novo) || matchMedia("(forced-colors: active)").matches)
            return;
        const t = molaDoToken(novo, "firm");
        if (!t)
            return;
        novo.animate([{ transform: `translateX(${velho.x - novo.offsetLeft}px) scaleX(${velho.w / novo.offsetWidth})`, transformOrigin: "left" },
            { transform: "none", transformOrigin: "left" }], { ...t, pseudoElement: "::after" });
    }, [atual]);
}
const SHELL_NAV_ID = "aurea-shell-nav";
// A GAVETA NÃO SOBREVIVE À SUBIDA PARA O DESKTOP (A-07, 23/09/2026). Aberta em tela estreita e
// alargada a janela, ela ficava no top layer — que é estado do DOM, e nenhuma media query tira um
// elemento de lá —, flutuando fora de posição, sem véu, e com o botão que a fecharia escondido pelo
// CSS acima de lg. Girar um tablet ou encaixar a janela de lado no Windows bastava. O número é o
// `ESCALA.lg`, gerado dos tokens pela mesma leitura que escreve o `@media (width < 64em)` do
// core: um número só, e o `consumidores-lote1.test` cobra que o do `aurea.js` é o mesmo.
// No `layout="docs"` (lote U, 19/10/2026) a lateral é coluna desde 768 (`ESCALA.md`), como a da documentação da
// referência, e o índice, que abaixo de 1280 é a gaveta da barra do índice, volta a ser coluna em 1280 (`ESCALA.xl`): cada
// gaveta fecha no corte DELA.
const SHELL_TOC_ID = "aurea-shell-toc";
// A coluna da direita fora do `docs` (o lote 156): um id dela, para não herdar o da lateral (o provedor do recolher dá o dele a
// toda `Sidebar` que não diz o seu).
const SHELL_ASIDE_ID = "aurea-shell-aside";
function useGavetaFechaNoDesktop(docs = false) {
    useEffect(() => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function")
            return;
        const fechar = (id) => (e) => {
            if (!e.matches)
                return;
            const gaveta = document.getElementById(id);
            try {
                if (gaveta?.matches(":popover-open"))
                    gaveta.hidePopover();
            }
            catch { /* motor sem popover */ }
        };
        const pares = [[window.matchMedia(`(min-width: ${(docs ? ESCALA.md : ESCALA.lg) / 16}em)`), fechar(SHELL_NAV_ID)]];
        if (docs)
            pares.push([window.matchMedia(`(min-width: ${ESCALA.xl / 16}em)`), fechar(SHELL_TOC_ID)]);
        for (const [mq, f] of pares)
            mq.addEventListener?.("change", f);
        return () => { for (const [mq, f] of pares)
            mq.removeEventListener?.("change", f); };
    }, [docs]);
}
// A LISTA DA LATERAL ENTRA PELO SHELL (A-03, 24/09/2026). O shell cria o `<Sidebar>` e só
// repassava `children`; quem queria a lista declarativa (`items` + `current`) tinha de passar OUTRO
// `<Sidebar>` como `navigation`, e saíam dois `<aside class="sidebar">` aninhados — duas bordas,
// dois fundos, dois raios de 22px. Com a escala de letras da 0.8.8 a caixa de dentro passou a CORTAR
// texto ("8.174" virava "8.17"), medido num app real a 1400px. `navItems`/`currentNavId` vão para o
// Sidebar que o shell já cria, e a caixa dupla deixa de ser o único caminho. `navigation` continua
// valendo para quem escreve a navegação à mão, e as duas se somam: a lista vem antes.
// B-10 (24/09/2026): `contentVariant="plain"` tira a caixa do `.content`. Ela é um cartão (mesmo
// fundo, borda e raio do `.card`), e todo `Card` lá dentro virava caixa dentro de caixa igual — um
// app gastou 14 `!important` para apagá-la. `surface`, a caixa, continua o padrão.
// B-07: `topbarDivider` repassa a linha de baixo para a barra `flush` que o shell monta.
// AN-01 (03/10/2026): O BOTÃO DE RECOLHER E A TRILHA SOZINHA. Um consumidor viu numa janela de 1508:
// a lateral sempre aberta, sem botão, e diminuir a janela não a recolhia — só virava gaveta abaixo de
// 1024. O modo trilha existia (`sidebarCollapsed`, `.sidebar-collapsed`), mas só controlado e sem
// gatilho. A referência é a lateral de uma das referências, que outra delas usa num dos seus exemplos
// (a referência principal não tem moldura de app): estado aberto/recolhido, controlado e não controlado, um gatilho, e o nome em
// dica na trilha. O lugar do botão é o que o Victor marcou: no alto, na junção do menu com o
// conteúdo. E a trilha sozinha em tela média vem do pedido — a referência não a tem.
//
// Tudo LIGADO por `sidebarCollapsible`: sem ele o shell é o de antes, e quem já usa
// `sidebarCollapsed` com o próprio botão não ganha um segundo.
// Em `em`, como o CSS (06/11/2026, o texto a 200%): `em` numa consulta de mídia é a fonte que a pessoa escolheu no
// navegador — com a fonte em dobro, a tela "encolhe" para a metade, e o JS tem de concordar com o CSS.
// A faixa (`width <`) e não `max-width` com "um a menos" (o D2, 0.88.0): numa largura quebrada (767,5, com zoom ou
// tela de alta densidade) o "um a menos" deixava uma fresta em que nem a pergunta de baixo nem a de cima respondia sim.
const MEDIA_MEDIA = `(min-width: ${ESCALA.lg / 16}em) and (width < ${ESCALA.xl / 16}em)`;
const MEDIA_ESTREITA = `(width < ${ESCALA.lg / 16}em)`;
// A largura pela API do navegador, e não por `resize`: o `useSyncExternalStore` dá a resposta certa
// já no primeiro desenho do lado do cliente, e no servidor (sem janela) diz "não" — a folha cuida da
// tela estreita sozinha, então o HTML do servidor não mostra nada errado.
function useLargura(query) {
    return useSyncExternalStore((avisar) => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function")
            return () => { };
        const mq = window.matchMedia(query);
        mq.addEventListener?.("change", avisar);
        return () => mq.removeEventListener?.("change", avisar);
    }, () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches, () => false);
}
// O BOTÃO DE RECOLHER AO LADO DO TÍTULO (MNT-34, 0.42.0) — o desenho das quinze laterais que o Victor aprovou (o botão
// de ícone, sem fundo, com o desenho de lateral, a 12 do título da página; *"quero o botão de recolher conforme eu tinha
// aprovado"*). No `layout="sidebar"` ele substitui a bolinha da junção: com a barra no conteúdo, o shell o põe no começo
// dela; sem barra, o app o põe ao lado do próprio título (`AppShell.SidebarToggle`). Abaixo de 1024 ele some — ali a
// lateral é gaveta, e quem abre é o botão da gaveta.
// Desde o bloco 2 (4-B, 25/10/2026), é o `Sidebar.Toggle`: o shell põe a lateral num `Sidebar.Provider`, e o botão lê o estado
// dele — o mesmo botão serve ao lado do título, dentro da lateral (ao lado da marca) e no pé, como linha.
function ProvedorDaLateral({ ligado, children, ...p }) {
    return ligado ? _jsx(Sidebar.Provider, { id: SHELL_NAV_ID, ...p, children: children }) : _jsx(_Fragment, { children: children });
}
// Sem as props de link, de largura e de espera, como o `Sidebar.Toggle` (o Victor, 10/12/2026: "Tirar do tipo nos dois").
function AppShellSidebarToggle(props) { return _jsx(Sidebar.Toggle, { ...props }); }
// O modo de leitura (o alto contraste, o texto grande) também na RAIZ da página (ADR-0090): menus, janelas e avisos abrem
// fora do `AppShell`, presos ao fim do documento, e sem isto sairiam sem o modo. Devolve a raiz como estava ao sair.
function useModoNaRaiz(atributo, valor) {
    React.useEffect(() => {
        if (valor === undefined || typeof document === "undefined")
            return;
        const raiz = document.documentElement;
        const antes = raiz.getAttribute(atributo);
        raiz.setAttribute(atributo, valor);
        return () => { if (antes === null)
            raiz.removeAttribute(atributo);
        else
            raiz.setAttribute(atributo, antes); };
    }, [atributo, valor]);
}
export function AppShell({ brand, navigation, navItems, currentNavId, navLabel, topbar, topbarVariant = "floating", topbarDivider, topbarTabs, topbarCurrentTab, topbarTabsLabel, topbarTabsEnd, topbarActions, themeToggle = true, topbarBlurred, topbarScrollEffect, layout, sidebarVariant, sidebarScrollbar, sidebarFooter, sidebarCollapsed, sidebarCollapsible, sidebarToggle = "edge", sidebarShortcut = true, sidebarIndicator, sidebarPanel, sidebarContrast, defaultSidebarCollapsed, onSidebarCollapsedChange, contentVariant = "surface", highContrast, textSize, aside, asideLabel, asideVariant, children, className, ...props }) {
    const s = useAureaStrings();
    useModoNaRaiz("data-contrast", highContrast ? "high" : undefined);
    useModoNaRaiz("data-text", textSize === "lg" ? "lg" : undefined);
    // O PADRÃO NOVO (o lote 156, a B aprovada pelo Victor em 09/12/2026): a lateral até o topo. Sem nada para a lateral, a de
    // sempre (o SYL-01 de 24/11/2026: sem itens, sem lateral — e no `"sidebar"` a lateral levaria só a marca).
    const nadaNaLateral = navigation == null && !navItems?.length && sidebarFooter == null;
    const arranjo = layout ?? (nadaNaLateral ? "app" : "sidebar");
    const docs = arranjo === "docs", lateral = arranjo === "sidebar";
    useGavetaFechaNoDesktop(docs);
    // SEM ITENS, SEM LATERAL (SYL-01, decidido pelo Victor na bancada de 24/11/2026; 0 de 8 referências desenham lateral
    // vazia). Sem `navItems`, sem `navigation` e sem `sidebarFooter`, a lateral era uma caixa vazia ao lado do conteúdo. Agora
    // ela não se desenha, nem o botão da gaveta nem o de recolher (não há o que abrir), e o conteúdo ocupa a largura. No
    // `layout="sidebar"` a lateral leva a marca, e por isso continua.
    const semLateral = !lateral && nadaNaLateral;
    const controlado = sidebarCollapsed !== undefined;
    // O jeito de recolher (4-A): `true` é a trilha de sempre. O BOTÃO JÁ VEM (o lote 156): sem `sidebarCollapsible`, ligado —
    // menos no `"docs"` (a documentação não recolhe) e quando o app controla o `sidebarCollapsed` com o botão dele (o AN-01:
    // quem já recolhe por conta própria não ganha um segundo botão).
    const recolherPedido = sidebarCollapsible ?? (!docs && !controlado);
    const forma = semLateral ? undefined : recolherPedido === true ? "icon" : recolherPedido || undefined;
    const recolhe = !!forma;
    // `null` = ninguém escolheu, e vale a largura.
    const [escolha, setEscolha] = useState(defaultSidebarCollapsed ?? null);
    const media = useLargura(MEDIA_MEDIA), estreita = useLargura(MEDIA_ESTREITA);
    const recolhida = controlado ? !!sidebarCollapsed : (escolha ?? (recolhe && media));
    // NA GAVETA A LATERAL NUNCA É TRILHA. Abaixo de 1024 ela abre por cima de tudo, com espaço para o
    // nome; recolhida ali, era uma gaveta de ícones sem nome — também para quem já passava
    // `sidebarCollapsed` (medido em 03/10/2026, na mesma conferência).
    const efetiva = recolhida && !estreita;
    const aviso = useRef(onSidebarCollapsedChange);
    aviso.current = onSidebarCollapsedChange;
    // Cruzar 1280 é mudar de contexto: a escolha da pessoa sai e a largura volta a mandar. Pelo
    // evento do navegador, e não comparando desenhos, para a hidratação não contar como cruzamento.
    useEffect(() => {
        if (!recolhe || typeof window === "undefined" || typeof window.matchMedia !== "function")
            return;
        const mq = window.matchMedia(MEDIA_MEDIA);
        const aoCruzar = (e) => { if (!controlado)
            setEscolha(null); aviso.current?.(e.matches); };
        mq.addEventListener?.("change", aoCruzar);
        return () => mq.removeEventListener?.("change", aoCruzar);
    }, [recolhe, controlado]);
    // QUEM MUDA O ESTADO: o botão da barra de cima, o `Sidebar.Toggle` em qualquer lugar e o Ctrl+B passam todos por aqui (4-B).
    // Abaixo de 1024 a lateral é a gaveta: recolher ali é abrir ou fechar a gaveta, como o "mobile" da referência.
    const definir = (nova) => {
        if (estreita) {
            try {
                document.getElementById(SHELL_NAV_ID)?.togglePopover();
            }
            catch { /* motor sem popover */ }
            return;
        }
        if (!controlado)
            setEscolha(nova);
        onSidebarCollapsedChange?.(nova);
    };
    // O BOTÃO DE RECOLHER NA BARRA DE CIMA (a troca da ADR-0056, decidida pelo Victor na bancada de 24/11/2026: "Na barra de
    // cima"; 7 de 8 referências o põem ali, nenhuma na junção). A bolinha de seta que ficava na junção da lateral com o
    // conteúdo saiu: o botão é o `Sidebar.Toggle` (o desenho de lateral, sem fundo), antes da marca, como já era no
    // `layout="sidebar"`. Abaixo de 1024 ele some, e quem abre a gaveta é o botão da gaveta.
    // O BOTÃO DA GAVETA. No `layout="docs"` ele vai para o FIM da barra, depois das ações, como o da documentação da
    // referência no celular (o "Open Sidebar" à direita, 19/10/2026): ali ele vem por último também na ordem do Tab, e a
    // gaveta abre pelo mesmo lado (a folha). No shell de sempre, continua antes da marca.
    // No arranjo, o topo é o pequeno (`size="sm"`), e o botão também: com o tamanho de sempre ele ficava 4 maior que os
    // vizinhos e fora da linha deles (medido a 375, sem toque; com toque, todos sobem para 44).
    // O TOPO QUE REAGE À ROLAGEM e O TRAÇO DA ÁREA QUE ANDA (o lote 149): o `Header` é marcação pura (não roda código), e
    // quem o observa é o shell, que o desenha.
    const topo = useRef(null);
    useTopoQueRola(topo, topbarScrollEffect);
    useTracoDaAreaQueAnda(topo, topbarCurrentTab);
    // A PONTA DA BARRA: o que o app passa e, depois, a chave de claro e escuro (o lote 156: ela já vem).
    const ponta = themeToggle ? _jsxs(_Fragment, { children: [topbarActions, _jsx(ThemeToggle, { ...(docs ? { size: "sm" } : {}) })] }) : topbarActions;
    // A lateral de canto é o padrão no `"sidebar"` (a B): encostada, do alto até embaixo. A flutuante continua na variante.
    const variante = sidebarVariant ?? (lateral ? "flush" : undefined);
    const botaoDaGaveta = _jsx(IconButton, { className: "nav-toggle", icon: "list", label: s.navigationToggle, popoverTarget: SHELL_NAV_ID, ...(docs ? { size: "sm" } : {}) });
    return _jsx("div", { "data-contrast": highContrast ? "high" : undefined, "data-text": textSize === "lg" ? "lg" : undefined, className: cx("app-shell", docs && "app-shell-docs", lateral && "app-shell-lateral", !lateral && topbarVariant === "flush" && "app-shell-flush", !lateral && topbarVariant === "pill" && "app-shell-pill", recolhe && "app-shell-collapsible", semLateral && "app-shell-no-sidebar", aside != null && "app-shell-with-aside", className), ...props, children: _jsxs(ProvedorDaLateral, { ligado: recolhe, collapsed: efetiva, onCollapsedChange: definir, collapsible: forma, shortcut: sidebarShortcut, children: [_jsx("a", { className: "skip-link", href: `#${SHELL_MAIN_ID}`, children: s.skipToContent }), !lateral && _jsxs(Header, { ref: topo, "data-scroll-effect": topbarScrollEffect, variant: topbarVariant, divider: topbarDivider, tabs: topbarTabs, currentTab: topbarCurrentTab, tabsLabel: topbarTabsLabel, tabsEnd: topbarTabsEnd, ...(docs ? { maxWidth: "docs", ...(topbarVariant === "pill" ? {} : { size: "sm" }) } : topbarVariant === "pill" ? { maxWidth: "full" } : {}), blurred: topbarBlurred, brand: _jsxs(_Fragment, { children: [!docs && !semLateral && botaoDaGaveta, recolhe && sidebarToggle !== "none" && _jsx(AppShellSidebarToggle, { ...(docs ? { size: "sm" } : {}) }), brand] }), actions: ponta != null ? _jsxs(_Fragment, { children: [ponta, docs && !semLateral && botaoDaGaveta] }) : undefined, children: [topbar, docs && !semLateral && ponta == null && botaoDaGaveta] }), !semLateral && _jsx(Sidebar, { id: SHELL_NAV_ID, popover: "auto", variant: variante, scrollbar: sidebarScrollbar, collapsed: efetiva, collapsible: forma, indicator: sidebarIndicator, panel: sidebarPanel, contrast: sidebarContrast, items: navItems, current: currentNavId, label: navLabel, onToggle: focoDaGaveta, header: lateral ? brand : undefined, footer: sidebarFooter, children: navigation }), docs && aside != null && _jsx("div", { className: "docs-toc-bar", children: _jsxs("button", { type: "button", className: "docs-toc-toggle", popoverTarget: SHELL_TOC_ID, children: [_jsx(Icon, { name: "list-bullets" }), _jsx("span", { className: "docs-toc-current", "data-toc-current": "", children: asideLabel ?? s.tocLabel }), _jsx(Icon, { name: "caret-down" })] }) }), lateral
                    ? _jsxs("div", { className: "app-shell-column", children: [topbar != null || ponta != null
                                ? _jsx(Header, { ref: topo, "data-scroll-effect": topbarScrollEffect, variant: "flush", size: "sm", divider: topbarDivider, brand: _jsxs(_Fragment, { children: [botaoDaGaveta, recolhe && sidebarToggle !== "none" && _jsx(AppShellSidebarToggle, {})] }), actions: ponta, children: topbar })
                                : _jsxs("header", { className: "app-shell-narrow-bar", children: [botaoDaGaveta, brand] }), _jsx("main", { id: SHELL_MAIN_ID, tabIndex: -1, className: cx("content", contentVariant === "plain" && "content-plain"), children: children })] })
                    : _jsx("main", { id: SHELL_MAIN_ID, tabIndex: -1, className: cx("content", contentVariant === "plain" && "content-plain"), children: children }), aside != null && _jsx(Sidebar, { placement: "right", variant: asideVariant ?? variante, className: "app-shell-aside", "aria-label": asideLabel ?? s.tocLabel, collapsed: false, ...(docs ? { id: SHELL_TOC_ID, popover: "auto", onToggle: focoDaGaveta } : { id: SHELL_ASIDE_ID }), children: aside })] }) });
}
AppShell.SidebarToggle = AppShellSidebarToggle;
// `label` (o lote 128, 01/12/2026, a paridade com o nativo — `layout.tsx`): um texto NO MEIO da linha, "ou entre com", numa
// tela de entrar. A mesma peça do nativo: duas linhas e o texto pequeno esmaecido entre elas, com o vão de `--space-3`; com
// `label`, sempre deitada. Não é um `<hr>` (ele não tem filho): é uma caixa com as duas linhas escondidas do leitor de tela,
// que lê só o texto — como no nativo, onde a linha é calada e o texto é texto.
export function Separator({ orientation, spacing = "none", label, className, ...props }) {
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    if (label != null)
        return _jsxs("div", { className: cx("separator-labeled", spacing !== "none" && `separator-space-${spacing}`, className), ...props, children: [_jsx("span", { className: "separator-labeled-line", "aria-hidden": "true" }), _jsx("span", { className: "separator-labeled-text", children: label }), _jsx("span", { className: "separator-labeled-line", "aria-hidden": "true" })] });
    // O elenco existe porque o tipo do motor descreve os manipuladores sobre `HTMLDivElement` — ele
    // não sabe que o `render` troca o elemento. O tipo PÚBLICO desta função é o certo: quem passar um
    // `ref` recebe o <hr> que está de fato no DOM.
    return _jsx(BaseSeparator, { ref: ancora, orientation: resolvida, render: _jsx("hr", {}), role: undefined, "aria-orientation": resolvida === "vertical" ? "vertical" : undefined, className: cx("separator", resolvida === "vertical" && "separator-vertical", spacing !== "none" && `separator-space-${spacing}`, className), ...props });
}
