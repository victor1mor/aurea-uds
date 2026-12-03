// O LOTE 138b (03/12/2026), a parte da web que se prova sem navegador — os dados com vida (o 1.0-G, a onda 3; ADR-0096):
//   · a curva da mola como função (o motor de gráficos não lê a folha): os mesmos pontos da `linear()` do token;
//   · o `Chart` põe o tempo e a curva da mola suave nas marcas que o app não acertou, e deixa as que ele acertou;
//   · em repouso, a `Table`, o `KPI` e a `Timeline` desenham o mesmo de antes (as classes, a `<ol>`, o `<small>`);
//   · as regras do `aurea.css`: a seta da árvore gira com a mola firme; a linha pega da lista se ergue.
// O movimento (as linhas que deslizam, a pasta que abre, a variação que entra) se mede no navegador, em
// `tests/visual/lote138b-dados.spec.ts`.
// Provado contra o defeito: com o pacote de antes (a 0.102.0), o `Chart` deixa as marcas no tempo do motor (1,5 s) e as
// regras não existem.
import {render} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {MOLAS} from "../../packages/react/src/molas.js";
import {curvaDaMola} from "../../packages/react/src/vida-dados-client.js";
import {AureaProvider, KPI, Table, Timeline} from "../../packages/react/src/index.js";

const css = readFileSync(resolve(__dirname, "../../packages/core/src/aurea.css"), "utf8");
const comProvedor = (n: React.ReactNode) => render(<AureaProvider>{n}</AureaProvider>);

describe("curvaDaMola · a `linear()` do token como função", () => {
  it("começa em 0, termina em 1 e passa pelos pontos escritos no token", () => {
    for (const nome of ["smooth", "firm", "roll", "elastic"] as const) {
      const f = curvaDaMola(nome);
      expect(f(0)).toBe(0);
      expect(f(1)).toBe(1);
    }
    // "0.369 9.7%" na mola suave
    expect(curvaDaMola("smooth")(0.097)).toBeCloseTo(0.369, 3);
    // a firme passa de 1 (o "1.011 53.3%") e volta
    expect(curvaDaMola("firm")(0.533)).toBeCloseTo(1.011, 3);
  });
  it("entre dois pontos, a reta (o mesmo desenho do navegador)", () => {
    const f = curvaDaMola("smooth");
    // entre "0.15 5.1%" e "0.369 9.7%"
    expect(f(0.074)).toBeCloseTo(0.15 + (0.369 - 0.15) * (0.074 - 0.051) / (0.097 - 0.051), 3);
  });
});

describe("Chart · as marcas ganham o tempo da Aurea", () => {
  it("a marca sem tempo recebe a mola suave; a que tem, fica com o dela", async () => {
    const vistos: Record<string, unknown>[] = [];
    vi.resetModules();
    vi.doMock("recharts", async () => {
      const real = await vi.importActual<typeof import("recharts")>("recharts");
      const sonda = (nome: string) => Object.assign((p: Record<string, unknown>) => { vistos.push({nome, ...p}); return null; }, {displayName: nome});
      return {...real, Bar: sonda("Bar"), Line: sonda("Line"),
        ResponsiveContainer: ({children}: {children: React.ReactNode}) => <>{children}</>};
    });
    const rc = await import("recharts");
    const {Chart} = await import("../../packages/react/src/chart.js");
    const Grafico = ({children}: {children: React.ReactNode}) => <>{children}</>;
    render(<Chart label="Vendas"><Grafico><rc.Bar dataKey="a" /><><rc.Line dataKey="b" animationDuration={200} /></></Grafico></Chart>);
    const bar = vistos.find((v) => v.nome === "Bar")!, line = vistos.find((v) => v.nome === "Line")!;
    expect(bar.animationDuration).toBe(MOLAS.smooth.duration);
    expect(typeof bar.animationEasing).toBe("function");
    expect(line.animationDuration).toBe(200);
    expect(typeof line.animationEasing).toBe("function");
    vi.doUnmock("recharts");
  // importar o recharts de novo, sem o cache, leva mais de 10 s com a máquina carregada (medido na suíte inteira)
  }, 30_000);
});

describe("em repouso, o mesmo HTML de antes", () => {
  it("Table: a região, a tabela e as classes", () => {
    const {container} = comProvedor(<Table caption="T" striped variant="rows"><tbody><tr><td>a</td></tr></tbody></Table>);
    expect(container.querySelector("div.table-region.table-region-rows > table.table.table-rows.table-striped")).not.toBeNull();
  });
  it("KPI: a variação é o `<small>` com as classes da direção", () => {
    const {container} = comProvedor(<KPI label="R" value="1" trend="+8%" direction="up" />);
    const small = container.querySelector("small.kpi-trend.kpi-trend-up.kpi-tone-success");
    expect(small?.textContent).toContain("+8%");
    expect(small?.getAttribute("style")).toBeNull();
  });
  it("Timeline: a `<ol>` com o estilo escolhido", () => {
    const {container} = comProvedor(<Timeline variant="ring" items={[{title: "A"}, {title: "B"}]} />);
    const ol = container.querySelector("ol.timeline");
    expect(ol?.getAttribute("data-timeline-style")).toBe("ring");
    expect(ol?.children).toHaveLength(2);
  });
});

describe("as regras do aurea.css", () => {
  it("a seta da árvore gira com a mola firme", () => {
    expect(css).toMatch(/\.tree-twist \{[^}]*transition:rotate var\(--spring-firm\)/);
  });
  it("a linha pega da lista se ergue com a mola firme, junto com a sombra", () => {
    expect(css).toMatch(/:is\(\.sortable-item,\.block-item\) \{ transition:box-shadow [^}]*,scale var\(--spring-firm\)/);
    expect(css).toMatch(/\.sortable-item\[data-grabbed\] \{ scale:1\.02; \}/);
  });
});
