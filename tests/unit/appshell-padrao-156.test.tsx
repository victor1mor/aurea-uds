// O lote 156 (09/12/2026) · O PADRÃO NOVO DO `AppShell`: a B aprovada pelo Victor na bancada (*"B aprovado"*), com a moldura
// alinhada e a lateral consertada. Sem nenhuma prop do arranjo: a lateral de canto do alto até embaixo, a marca no topo dela,
// o botão de recolher no começo da barra de cima, a chave de claro e escuro na ponta, sem linha embaixo da barra.
// O que o React desenha; a medida (a marca e a barra na mesma linha, as pontas da barra nas bordas do cartão, a trilha numa
// linha só no celular) é do `aurea.css`, e a regra se cobra aqui pelo texto da folha.
// Provado contra o defeito: com o `AppShell` da 0.111.0 o padrão era o arranjo `app` (a barra atravessando, a marca nela),
// sem botão de recolher e sem chave de tema, e a folha não tinha as três regras da moldura alinhada — reprovam 5 de 8 (medido;
// as 3 que passam cobrem o que continua: os desligamentos, o `docs` e o controlado, a flutuante).
import {render} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {AppShell, AureaProvider, Sidebar, ThemeToggle} from "../../packages/react/src/index";

const ITENS = [{id: "a", label: "Início", icon: "house", href: "#a"}, {id: "b", label: "Ajustes", icon: "gear", href: "#b"}] as never;
function janela(largura: number) {
  vi.stubGlobal("matchMedia", (q: string) => {
    const px = (m: RegExpExecArray | null) => m && +m[1] * (m[2] === "em" ? 16 : 1);
    const min = px(/min-width:\s*([\d.]+)(px|em)/.exec(q)), max = px(/max-width:\s*([\d.]+)(px|em)/.exec(q));
    const abaixo = px(/width\s*<\s*([\d.]+)(px|em)/.exec(q));
    const casa = (min === null || largura >= min) && (max === null || largura <= max) && (abaixo === null || largura < abaixo);
    return {matches: casa, media: q, addEventListener: () => {}, removeEventListener: () => {}};
  });
}
afterEach(() => { vi.unstubAllGlobals(); });
const marca = <Sidebar.Brand logo="N" name="Nimbus" description="Plano Pro" />;
const shell = (props: Record<string, unknown> = {}) =>
  render(<AureaProvider><AppShell brand={marca} navItems={ITENS} currentNavId="a" {...props}>conteúdo</AppShell></AureaProvider>);

describe("lote 156 · o padrão novo do AppShell (a B)", () => {
  it("sem prop do arranjo: a lateral de canto até o topo, com a marca no topo dela", () => {
    janela(1280);
    const raiz = shell().container.querySelector(".app-shell")!;
    expect(raiz).toHaveClass("app-shell-lateral");
    const lateral = raiz.querySelector(":scope > .sidebar")!;
    expect(lateral).toHaveClass("sidebar-flush");
    expect(lateral.querySelector(":scope > .sidebar-header .sidebar-brand")).not.toBeNull();
    expect(raiz.querySelector(":scope > header.topbar")).toBeNull();
  });

  it("a barra de cima já vem, sobre o conteúdo: o botão de recolher no começo, a chave de tema por último, sem linha", () => {
    janela(1280);
    const {container} = shell({topbarActions: <button type="button" data-sino="">Avisos</button>});
    const barra = container.querySelector(".app-shell-column > header.topbar")!;
    expect(barra).not.toBeNull();
    expect(barra).not.toHaveClass("topbar-divider");
    expect(barra.querySelector(".brand .sidebar-collapse-trigger")).not.toBeNull();
    const ponta = barra.querySelector(".topbar-actions")!;
    expect(ponta.querySelector("[data-sino]")).not.toBeNull();
    expect(ponta.lastElementChild!.className).toMatch(/theme-toggle/);
    expect(container.querySelectorAll("[class*=theme-toggle]")).toHaveLength(1);
  });

  it("recolher já vem: a trilha de ícones", () => {
    janela(1280);
    const {container} = shell({defaultSidebarCollapsed: true});
    expect(container.querySelector(".app-shell > .sidebar")).toHaveClass("sidebar-collapsed");
    expect(container.querySelector(".app-shell")).toHaveClass("app-shell-collapsible");
  });

  it("sem nada para a lateral, o arranjo é o `app`, sem lateral (o SYL-01) — e a chave de tema continua na barra", () => {
    janela(1280);
    const {container} = render(<AureaProvider><AppShell brand="Nimbus">conteúdo</AppShell></AureaProvider>);
    const raiz = container.querySelector(".app-shell")!;
    expect(raiz).not.toHaveClass("app-shell-lateral");
    expect(raiz.querySelector(".sidebar")).toBeNull();
    expect(raiz.querySelector(":scope > header.topbar [class*=theme-toggle]")).not.toBeNull();
  });

  it("os desligamentos: o arranjo de antes inteiro, e a chave do app sem a do shell", () => {
    janela(1280);
    const antes = shell({layout: "app", sidebarCollapsible: false, themeToggle: false}).container;
    expect(antes.querySelector(".app-shell")!.className).toBe("app-shell");
    expect(antes.querySelector(".sidebar")).not.toHaveClass("sidebar-flush");
    expect(antes.querySelector(".sidebar-collapse-trigger")).toBeNull();
    expect(antes.querySelector("[class*=theme-toggle]")).toBeNull();
    const doApp = shell({themeToggle: false, topbarActions: <ThemeToggle />}).container;
    expect(doApp.querySelectorAll("[class*=theme-toggle]")).toHaveLength(1);
  });

  it("quem controla o `sidebarCollapsed` com o próprio botão não ganha um segundo; o `docs` não recolhe", () => {
    janela(1280);
    const controlado = shell({sidebarCollapsed: false}).container;
    expect(controlado.querySelector(".sidebar-collapse-trigger")).toBeNull();
    const docs = shell({layout: "docs"}).container;
    expect(docs.querySelector(".sidebar-collapse-trigger")).toBeNull();
  });

  it("a flutuante continua: `sidebarVariant=\"floating\"` no arranjo novo", () => {
    janela(1280);
    const lateral = shell({sidebarVariant: "floating"}).container.querySelector(".app-shell > .sidebar")!;
    expect(lateral).not.toHaveClass("sidebar-flush");
  });

  it("a moldura alinhada está na folha: a marca na linha da barra, a barra no recuo do cartão, a trilha na linha no celular", () => {
    const css = readFileSync(join(__dirname, "../../packages/core/src/aurea.css"), "utf8").replace(/\s+/g, " ");
    expect(css).toContain(".app-shell-lateral > .sidebar-flush.sidebar-with-parts { padding-block-start:0; }");
    expect(css).toContain(".app-shell-lateral > .sidebar-flush.sidebar-with-parts > .sidebar-header { min-block-size:calc(var(--space-12) + var(--space-2)); align-content:center; padding-block-end:0; }");
    expect(css).toContain(".app-shell-lateral > .app-shell-column > .topbar { padding-inline:var(--space-4); }");
    expect(css).toMatch(/@media \(width < 64em\) \{ \.app-shell-lateral > \.app-shell-column > \.topbar > nav\.breadcrumb \{ order:0; flex:1 1 auto; justify-content:flex-start; \} \}/);
  });
});
