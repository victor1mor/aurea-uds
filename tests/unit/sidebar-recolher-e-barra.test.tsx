// Os três consertos da lateral de 09/12/2026 (o Victor: "pode, conserte os três"):
// 1. o `Sidebar.Toggle` de ícone sumia em toda tela abaixo de 1024 — também fora do `AppShell`, onde não há gaveta (nas
//    molduras do site, de 574, nenhum botão de recolher aparecia);
// 2. o meio da lateral com topo e pé (`.sidebar-body`) ficava com a barra larga do sistema: aberta e rolando, a lista acabava
//    antes da caixa da pessoa (245 contra 260); recolhida, os ícones ficavam 7,5 à esquerda do logo e da pessoa;
// 3. a caixa da pessoa tinha 12/12/4 de recheio, e a foto começava em 16, com o logo e os ícones em 20;
// 4. recolhida, a lupa do topo (o `Sidebar.Show` com um `IconButton`) ficava 8 à esquerda do centro da trilha (26 contra 34);
// 5. recolhida com a barra à vista, os ícones ficavam 5 à esquerda do centro da trilha (45 contra 50).
// A medida em pixel é do navegador; aqui fica o que o código tem de dizer para ela dar certo.
// Provado contra o defeito (09/12/2026): com o `aurea.css` de antes, os testes do CSS reprovam (os três pontos); sem a
// medida da barra na `Sidebar`, o teste do `--sidebar-scrollbar` reprova.
import {render} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {AureaProvider, Avatar, Sidebar} from "../../packages/react/src/index";

const css = readFileSync(join(__dirname, "../../packages/core/src/aurea.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Todas as regras (seletor e corpo) que mencionam um pedaço, com a `@media` em volta quando há.
const regras = (pedaco: string) => [...css.matchAll(/(@media[^{]*\{\s*)?([^{}]+)\{([^{}]*)\}/g)]
  .filter((m) => m[2].includes(pedaco)).map((m) => ({media: (m[1] ?? "").trim(), seletor: m[2].trim(), corpo: m[3].trim()}));

describe("1 · o botão de recolher some abaixo de 1024 só dentro do AppShell", () => {
  it("toda regra que esconde o `.sidebar-collapse-trigger` é do `.app-shell`", () => {
    const escondem = regras("sidebar-collapse-trigger").filter((r) => /display:\s*none/.test(r.corpo));
    expect(escondem.length).toBeGreaterThan(0);
    for (const r of escondem) expect(r.seletor, `${r.media} ${r.seletor}`).toMatch(/^\.app-shell\s/);
  });
  it("a do AppShell continua: abaixo de 1024 a lateral dele é gaveta", () => {
    expect(css).toMatch(new RegExp(esc("@media (width < 64em) { .app-shell .btn.sidebar-collapse-trigger { display:none; } }")));
  });
});

describe("2 · o meio da lateral: a barra fina, o topo e o pé acabam junto, a trilha no centro", () => {
  it("o `.sidebar-body` tem a barra fina", () => {
    expect(css).toMatch(new RegExp(`${esc(".sidebar-body { scrollbar-width:thin; }")}`));
  });
  it("o topo e o pé recuam o que a barra do meio ocupa", () => {
    expect(css).toMatch(new RegExp(esc(".sidebar-with-parts > .sidebar-header, .sidebar-with-parts > .sidebar-footer { padding-inline-end:var(--sidebar-scrollbar, 0); }")));
  });
  it("na trilha recolhida (e na das seções) a barra não ocupa lugar — menos com `scrollbar=\"visible\"`", () => {
    expect(css).toMatch(new RegExp(esc(".sidebar-collapsed:not(.sidebar-scrollbar-visible), .sidebar-collapsed:not(.sidebar-scrollbar-visible) .sidebar-body,")
      + "\\s*" + esc(".sidebar-rail-box .sidebar-body { scrollbar-width:none; }")));
  });
});

describe("3 · a caixa da pessoa", () => {
  it("8 em cima e embaixo, e do lado o recuo dos itens", () => {
    const pessoa = regras(".sidebar-user").find((r) => r.seletor === ".sidebar-user");
    expect(pessoa?.corpo).toMatch(/padding:var\(--space-2\) var\(--sidebar-item-x, var\(--space-3\)\);/);
  });
  it("recolhida, sem recuo do lado (a foto no centro da trilha)", () => {
    const recolhida = regras(".sidebar-user").find((r) => r.seletor === ":is(.sidebar-collapsed,.sidebar-rail-box) .sidebar-user");
    expect(recolhida?.corpo).toMatch(/padding-inline:0;/);
  });
});

// 4 (o mesmo dia, "o alinhamento dos ícones da lateral"): o topo e o pé são grades, e a peça de largura própria que o app põe
// neles (a lupa do `Sidebar.Show`, um `IconButton` de 36) ficava no começo da grade — centro em 26, numa trilha de centro 34.
describe("4 · recolhida, o topo e o pé centram o que o app põe neles", () => {
  it("o topo e o pé recolhidos (e os da trilha das seções) centram os filhos", () => {
    const r = regras(".sidebar-header").find((x) => x.seletor === ":is(.sidebar-collapsed,.sidebar-rail-box) :is(.sidebar-header,.sidebar-footer)");
    expect(r?.corpo).toMatch(/justify-items:center;/);
  });
  it("aberta, nada muda: nenhuma regra de fora da trilha centra o topo ou o pé", () => {
    const abertas = [...regras(".sidebar-header"), ...regras(".sidebar-footer")]
      .filter((x) => /justify-items/.test(x.corpo) && !/sidebar-collapsed|sidebar-rail-box/.test(x.seletor));
    expect(abertas).toEqual([]);
  });
});

describe("2 · a Sidebar mede a barra do meio e escreve `--sidebar-scrollbar`", () => {
  // O jsdom não desenha: a barra do meio é fingida pelas medidas do elemento (o meio com 232 por fora e 222 por dentro).
  let barra = 10;
  const chamadas: Array<() => void> = [];
  beforeEach(() => {
    chamadas.length = 0;
    vi.stubGlobal("ResizeObserver", class { constructor(f: () => void) { chamadas.push(f); } observe() {} disconnect() {} });
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) { return this.classList.contains("sidebar-body") ? 232 : 0; });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) { return this.classList.contains("sidebar-body") ? 232 - barra : 0; });
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); barra = 10; });
  const lateral = () => render(<AureaProvider><Sidebar items={[{id: "a", label: "Dashboard", icon: "house"}]} current="a"
    footer={<Sidebar.User avatar={<Avatar fallback="KM" alt="" />} name="Kate Moore" />} /></AureaProvider>);

  it("com o meio rolando, a lateral leva a largura da barra", () => {
    const {container} = lateral();
    expect(container.querySelector<HTMLElement>("aside")!.style.getPropertyValue("--sidebar-scrollbar")).toBe("10px");
  });
  it("quando a barra some, a propriedade sai", () => {
    const {container} = lateral();
    barra = 0;
    chamadas.forEach((f) => f());
    expect(container.querySelector<HTMLElement>("aside")!.style.getPropertyValue("--sidebar-scrollbar")).toBe("");
  });
});

// 5 (o mesmo dia): recolhida COM a barra à vista (`scrollbar="visible"`), a barra ocupa lugar do lado do fim, e os ícones
// ficavam 5 à esquerda do centro da trilha (45 contra 50). Quem rola reserva o lugar dos dois lados, e a lateral solta o recheio.
describe("5 · recolhida com a barra à vista, o lugar da barra é reservado dos dois lados", () => {
  it("o CSS: sem recheio do lado, a reserva dos dois lados em quem rola, e o topo e o pé sem recuo", () => {
    expect(css).toMatch(new RegExp(esc(".sidebar.sidebar-collapsed.sidebar-scrollbar-visible { padding-inline:0; }")));
    // a de canto: a borda transparente fica só do lado do conteúdo, e o recheio do outro lado iguala
    expect(css).toMatch(new RegExp(esc(".sidebar.sidebar-flush.sidebar-collapsed.sidebar-scrollbar-visible { padding-inline:var(--border-width) 0; }")));
    expect(css).toMatch(new RegExp(esc(".sidebar.sidebar-flush.sidebar-right.sidebar-collapsed.sidebar-scrollbar-visible { padding-inline:0 var(--border-width); }")));
    expect(css).toMatch(new RegExp(esc(".sidebar.sidebar-collapsed.sidebar-scrollbar-visible:not(.sidebar-with-parts), .sidebar.sidebar-collapsed.sidebar-scrollbar-visible > .sidebar-body { scrollbar-gutter:stable both-edges; }")));
    expect(css).toMatch(new RegExp(esc(".sidebar.sidebar-collapsed.sidebar-scrollbar-visible.sidebar-with-parts > :is(.sidebar-header,.sidebar-footer) { padding-inline-end:0; }")));
  });
  it("aberta, nada muda: a reserva da barra só existe na trilha recolhida", () => {
    const fora = [...css.matchAll(/([^{}]+)\{([^{}]*scrollbar-gutter[^{}]*)\}/g)].map((m) => m[1].trim()).filter((sel) => !/sidebar-collapsed/.test(sel) && /sidebar/.test(sel));
    expect(fora).toEqual([]);
  });
});
