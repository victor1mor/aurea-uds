// O LOTE 151 (04/12/2026), a parte da web que se prova sem navegador — os gráficos e as tabelas com vida (a leva 147 a 152;
// ADR-0096):
//   · o `Chart`: a linha de referência sem desenho próprio ganha a que anda; o `Sankey` sem `link`/`node` ganha os nossos;
//     `particles` põe a tela das partículas só no `Sankey`; o balão (`ChartTooltip`) anda na mola firme e o número rola;
//   · a `Table highlightColumn`: as células da coluna, menos a faixa de grupo, ganham a marca do destaque; e o número da
//     célula `data-roll` que muda rola (a camada do número que rola entra, e só nela);
//   · o `KPI countUp`: o número vai dentro da contagem; o leitor de tela ouve o valor;
//   · o `Carousel autoplay`: liga a rotação (o tempo e o botão de pausa), e não liga com menos movimento;
//   · as regras do `aurea.css` (o cursor na mola firme, a pílula que esvazia, que some com menos movimento, o destaque que viaja).
// O movimento em si (o destaque que viaja, a janela que nasce do cartão, a trilha que se desenha) se mede no navegador, em
// `tests/visual/lote151-graficos.spec.ts`.
// Provado contra o defeito: com o pacote de antes (a 0.110.0), cada bloco reprova — as opções não existiam, o `Sankey` saía
// com o desenho do motor e a linha de referência, com a dele.
import {act, render} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {MOLAS} from "../../packages/react/src/molas.js";
import {AureaProvider, Carousel, KPI, Table} from "../../packages/react/src/index.js";
import {comZeros} from "../../packages/react/src/vida-graficos-client.js";

const css = readFileSync(resolve(__dirname, "../../packages/core/src/aurea.css"), "utf8");
const comProvedor = (n: React.ReactNode) => render(<AureaProvider>{n}</AureaProvider>);

describe("Chart · a linha que anda, o fluxo e o balão", () => {
  it("a linha de referência e o Sankey ganham os desenhos da Aurea; o balão anda na mola firme", async () => {
    const vistos: Record<string, unknown>[] = [];
    vi.resetModules();
    vi.doMock("recharts", async () => {
      const real = await vi.importActual<typeof import("recharts")>("recharts");
      const sonda = (nome: string) => Object.assign((p: Record<string, unknown>) => { vistos.push({nome, ...p}); return null; }, {displayName: nome});
      return {...real, ReferenceLine: sonda("ReferenceLine"), Sankey: sonda("Sankey"), Tooltip: sonda("Tooltip"),
        ResponsiveContainer: ({children}: {children: React.ReactNode}) => <>{children}</>};
    });
    const rc = await import("recharts");
    const {Chart, ChartTooltip} = await import("../../packages/react/src/chart.js");
    const Grafico = ({children}: {children: React.ReactNode}) => <>{children}</>;
    const meu = () => null;
    render(<Chart label="Vendas"><Grafico><rc.ReferenceLine y={4} /><rc.ReferenceLine y={8} shape={meu} /><ChartTooltip /></Grafico></Chart>);
    const linhas = vistos.filter((v) => v.nome === "ReferenceLine");
    expect(typeof linhas[0].shape, "a linha sem desenho ganha a que anda").toBe("function");
    expect(linhas[1].shape, "a que o app desenhou fica com a dele").toBe(meu);
    const balao = vistos.find((v) => v.nome === "Tooltip")!;
    expect(balao.animationDuration).toBe(MOLAS.firm.duration);
    expect(balao.animationEasing).toBe(MOLAS.firm.easing);
    vistos.length = 0;
    const {container} = render(<Chart label="Fluxo" particles><rc.Sankey data={{nodes: [], links: []}} /></Chart>);
    const fluxo = vistos.find((v) => v.nome === "Sankey")!;
    expect(typeof fluxo.link, "as fitas da Aurea").toBe("function");
    expect(typeof fluxo.node, "os nós da Aurea").toBe("function");
    expect(container.querySelector(".chart[data-particles] canvas.chart-flow-particles")).not.toBeNull();
    // sem `particles`, nenhuma tela; e o `link` do app vence
    vistos.length = 0;
    const deles = () => null;
    const sem = render(<Chart label="Fluxo"><rc.Sankey data={{nodes: [], links: []}} link={deles} /></Chart>);
    expect(vistos.find((v) => v.nome === "Sankey")!.link).toBe(deles);
    expect(sem.container.querySelector("canvas")).toBeNull();
    vi.doUnmock("recharts");
  }, 30_000);
});

describe("Table highlightColumn · a coluna em destaque", () => {
  it("as células da coluna ganham a marca; a faixa de grupo, que cobre a linha, não", () => {
    const {container, rerender} = comProvedor(<Table caption="Planos" highlightColumn={2}>
      <thead><tr><th>Recurso</th><th>Básico</th><th>Equipe</th></tr></thead>
      <tbody><tr><th scope="rowgroup" colSpan={3}>Grupo</th></tr><tr><th scope="row">Chat</th><td>sim</td><td>sim</td></tr></tbody>
    </Table>);
    const marcadas = () => [...container.querySelectorAll("[data-column-highlight]")].map((c) => (c as HTMLTableCellElement).cellIndex);
    expect(marcadas()).toEqual([2, 2]);
    rerender(<AureaProvider><Table caption="Planos" highlightColumn={1}>
      <thead><tr><th>Recurso</th><th>Básico</th><th>Equipe</th></tr></thead>
      <tbody><tr><th scope="rowgroup" colSpan={3}>Grupo</th></tr><tr><th scope="row">Chat</th><td>sim</td><td>sim</td></tr></tbody>
    </Table></AureaProvider>);
    expect(marcadas(), "a marca muda de coluna").toEqual([1, 1]);
  });
  it("o número da célula `data-roll` que muda rola, numa camada que só existe durante o giro", async () => {
    const proto = HTMLElement.prototype as unknown as {animate?: unknown};
    const animate = proto.animate;
    proto.animate = () => ({finished: Promise.resolve(), cancel() {}});
    // o jsdom não mede faixas de texto; o navegador mede (a prova de navegador é a bancada)
    const faixa = Range.prototype as unknown as {getBoundingClientRect?: unknown};
    const medida = faixa.getBoundingClientRect;
    faixa.getBoundingClientRect = () => new DOMRect(0, 0, 40, 20);
    const folha = document.createElement("style");
    folha.textContent = ".table-region{--spring-smooth:753ms linear(0, 1)}";
    document.head.append(folha);
    try {
      // a pessoa mexeu na página (antes disso, nada nasce se mexendo)
      document.dispatchEvent(new Event("pointerdown"));
      const Precos = ({p}: {p: number}) => <Table caption="Planos"><tbody>
        <tr><th scope="row">Preço</th><td data-roll="">{`R$ ${p}`}</td><td>{`R$ ${p}`}</td></tr></tbody></Table>;
      const {container, rerender} = comProvedor(<Precos p={19} />);
      expect(container.querySelector(".table-roll"), "parada, nenhuma camada").toBeNull();
      rerender(<AureaProvider><Precos p={190} /></AureaProvider>);
      await act(async () => { await new Promise((ok) => setTimeout(ok, 0)); });
      const camadas = container.querySelectorAll(".table-roll");
      expect(camadas.length, "só a célula marcada").toBe(1);
      expect(camadas[0].closest("td")!.hasAttribute("data-roll")).toBe(true);
      expect(camadas[0].getAttribute("aria-hidden")).toBe("true");
    } finally {
      proto.animate = animate;
      faixa.getBoundingClientRect = medida;
      folha.remove();
    }
  });
  it("sem a opção, nenhuma célula marcada (a tabela de sempre)", () => {
    const {container} = comProvedor(<Table caption="x"><tbody><tr><td>a</td></tr></tbody></Table>);
    expect(container.querySelector("[data-column-highlight]")).toBeNull();
  });
});

describe("KPI countUp · contar do zero", () => {
  it("o número vai dentro da contagem, com o valor inteiro para o leitor de tela", () => {
    const {container} = comProvedor(<KPI label="Clientes" value="12.480" countUp />);
    const c = container.querySelector(".kpi > .kpi-count[data-count-up]");
    expect(c).not.toBeNull();
    expect(c!.textContent).toContain("12.480");
  });
  it("os zeros guardam a largura e os separadores", () => {
    expect(comZeros("R$ 12.480")).toBe("R$ 00.000");
    expect(comZeros("97%")).toBe("00%");
  });
  it("sem a opção, o `strong` de sempre", () => {
    const {container} = comProvedor(<KPI label="Clientes" value="12.480" />);
    expect(container.querySelector(".kpi-count")).toBeNull();
    expect(container.querySelector(".kpi > strong")).not.toBeNull();
  });
});

describe("Carousel autoplay · a rotação automática", () => {
  const mm = window.matchMedia;
  afterEach(() => { window.matchMedia = mm; });
  const fotos = [1, 2, 3].map((i) => <div key={i}>Foto {i}</div>);
  const midia = (reduzir: boolean) => {
    window.matchMedia = ((q: string) => ({matches: reduzir && /reduced-motion/.test(q), media: q, onchange: null,
      addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false})) as never;
  };
  it("liga a rotação, com o tempo de cada foto e o botão de pausa", () => {
    midia(false);
    const {container, getByRole} = comProvedor(<Carousel label="Fotos" autoplay={4000}>{fotos}</Carousel>);
    const raiz = container.querySelector(".carousel") as HTMLElement;
    expect(raiz.hasAttribute("data-autoplay")).toBe(true);
    expect(raiz.style.getPropertyValue("--carousel-interval")).toBe("4000ms");
    expect(getByRole("button", {name: "Pause"})).toBeTruthy();
  });
  it("com menos movimento, não gira e não tem botão", () => {
    midia(true);
    const {container, queryByRole} = comProvedor(<Carousel label="Fotos" autoplay>{fotos}</Carousel>);
    expect(container.querySelector(".carousel")!.hasAttribute("data-autoplay")).toBe(false);
    expect(queryByRole("button", {name: "Pause"})).toBeNull();
  });
});

describe("aurea.css · as regras do lote 151", () => {
  it("o cursor do gráfico anda com a mola firme", () => {
    expect(css).toMatch(/\.chart path\.chart-cursor \{ transition:d var\(--spring-firm\); \}/);
  });
  it("a pílula do carrossel esvazia no tempo de cada foto, e não existe com menos movimento", () => {
    expect(css).toMatch(/animation:aurea-carrossel-drena var\(--carousel-interval,6000ms\) linear forwards/);
    expect(css).toMatch(/@media \(prefers-reduced-motion:reduce\) \{ \.carousel\[data-autoplay\] \.carousel-dot::after \{ content:none; \} \}/);
  });
  it("o destaque que viaja não aparece no alto contraste; a coluna em destaque é opaca nas células", () => {
    expect(css).toMatch(/@media \(forced-colors:active\) \{ \.destaque-viaja \{ display:none; \} \}/);
    expect(css).toMatch(/\.table tbody \[data-column-highlight\] \{ background:color-mix\(in oklab,var\(--primary\) 10%,var\(--card\)\); \}/);
  });
});
