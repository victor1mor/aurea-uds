// O LOTE 138c (03/12/2026), a parte da web que se prova sem navegador — os agentes com vida (o 1.0-G, a onda 3; ADR-0096):
//   · em repouso, as peças de agente desenham o mesmo de antes (o número do gasto e do uso é um elemento só, sem rolos; a
//     célula de saúde, o estado e a fila com as classes de sempre), e o `ref` de quem usa continua chegando ao elemento;
//   · as regras do `aurea.css`: as barras andam com a mola suave, a tarefa que chega acende o tom, a seta do botão inclina só
//     onde há mouse, e o código tem 6 de lado.
// O movimento (o estado que troca, a tarefa que chega, o passo novo, a decisão, o evento, as barras, a memória que fecha os
// vãos) se mede no navegador, em `tests/visual/lote138c-agentes.spec.ts`.
// Provado contra o defeito: com o pacote de antes (a 0.104.0), as regras não existem e o código tem 4 de lado.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {AgentStatus, AureaProvider, CostMeter, HealthMatrix, ModelUsage, TaskQueue} from "../../packages/react/src/index.js";

const css = readFileSync(resolve(__dirname, "../../packages/core/src/aurea.css"), "utf8");
const comProvedor = (n: React.ReactNode) => render(<AureaProvider>{n}</AureaProvider>);

describe("em repouso, o HTML de antes", () => {
  it("o gasto e o uso: o número é um elemento só, com o texto inteiro", () => {
    const {container} = comProvedor(<>
      <CostMeter spent={12} limit={50} />
      <ModelUsage entries={[{id: "a", model: "A", tokens: 1200}, {id: "b", model: "B", tokens: 800}]} />
    </>);
    expect(container.querySelectorAll(".roll-number")).toHaveLength(0);
    expect(container.querySelector(".cost-meter .metric-total > strong")!.textContent).toBe("$12.00");
    expect(container.querySelector(".model-usage .metric-total > strong")!.textContent).toBe("2K");
    expect([...container.querySelectorAll(".model-usage-value")].map((e) => e.tagName)).toEqual(["SPAN", "SPAN"]);
  });
  it("o estado, a célula de saúde e a fila: as classes de sempre, e o `ref` de quem usa chega", () => {
    const ref = React.createRef<HTMLSpanElement>();
    const fila = React.createRef<HTMLOListElement>();
    const {container} = comProvedor(<>
      <AgentStatus ref={ref} state="running" />
      <HealthMatrix entries={[{id: "api", name: "API", state: "degraded"}]} />
      <TaskQueue ref={fila} tasks={[{id: "t", title: "Index", state: "queued"}]} />
    </>);
    expect(ref.current?.className).toBe("status status-info");
    expect(ref.current?.textContent).toBe("Running");
    expect(fila.current?.className).toBe("task-queue");
    const celula = container.querySelector(".health-cell")!;
    expect(celula.getAttribute("data-state")).toBe("degraded");
    expect(celula.querySelector(".status.status-warning")).not.toBeNull();
    expect(container.querySelector("[data-arrived]")).toBeNull();
  });
});

describe("as regras do aurea.css", () => {
  it("as barras andam com a mola suave; as do uso em cascata", () => {
    expect(css).toMatch(/\.trace-bar \{ transition:inset-inline-start var\(--spring-smooth\),inline-size var\(--spring-smooth\); \}/);
    expect(css).toMatch(/\.cost-meter-bar,\.model-usage-bar \{ transition:inline-size var\(--spring-smooth\); \}/);
    expect(css).toMatch(/\.model-usage-row:nth-child\(2\) \.model-usage-bar \{ transition-delay:calc\(var\(--duration-fast\) \/ 6\); \}/);
  });
  it("a tarefa que chega acende o fundo no tom do estado, uma vez", () => {
    expect(css).toMatch(/\.task-item\[data-arrived\] \{ --task-tone:var\(--foreground\); animation:aurea-tarefa-chega var\(--duration-slow\) var\(--ease-standard\); \}/);
    expect(css).toMatch(/@keyframes aurea-tarefa-chega \{ from \{ background:color-mix\(in oklab,var\(--task-tone\) 16%,var\(--card\)\); \}/);
  });
  it("a seta do botão inclina só onde há mouse, e só a seta reta", () => {
    const i = css.indexOf("A SETA DO BOTÃO QUE INCLINA");
    const bloco = css.slice(i, i + 1200);
    expect(bloco).toMatch(/@media \(hover:hover\) \{\s*\.btn:not\(:disabled,\[aria-disabled="true"\]\):hover > \.icon:last-child:has\(> use\[href\$="i-arrow-right"\]\) \{ rotate:-45deg; \}/);
    expect(bloco).toMatch(/\.btn > \.icon:last-child \{ transition:rotate var\(--spring-firm\); \}/);
  });
  it("o código tem 6 de lado (4 + 2, os dois passos da escala), no texto e na prosa", () => {
    expect(css).toMatch(/\.typography-code \{ padding:var\(--space-05\) calc\(var\(--space-1\) \+ var\(--space-05\)\);/);
    expect(css).toMatch(/\.prose code \{ padding:var\(--space-05\) calc\(var\(--space-1\) \+ var\(--space-05\)\);/);
  });
});

// O P2: o `Text` da web com as opções soltas do nativo (os mesmos nomes e valores). Provado contra o defeito: na 0.104.0
// as props caíam no `<span>` como atributo e nenhuma classe existia.
import {Text} from "../../packages/react/src/index.js";
describe("o Text com as opções do nativo", () => {
  it("cada opção vira a sua classe, e nada vaza para o HTML como atributo", () => {
    const {container} = comProvedor(<Text type="h3" font="code" leading="tight" italic tracking="wide" align="right">x</Text>);
    const s = container.querySelector("span")!;
    for (const c of ["typography-h3", "typography-font-code", "typography-leading-tight", "typography-italic", "typography-tracking-wide", "typography-align-right"])
      expect(s.classList.contains(c)).toBe(true);
    for (const a of ["font", "leading", "italic", "tracking", "align"]) expect(s.hasAttribute(a)).toBe(false);
  });
  it("auto não põe classe; start continua o de sempre", () => {
    const {container} = comProvedor(<><Text align="auto">a</Text><Text align="start">b</Text></>);
    const [a, b] = container.querySelectorAll("span");
    expect(a.className).toBe("typography typography-body");
    expect(b.classList.contains("typography-align-start")).toBe(true);
  });
  it("as regras vêm DEPOIS dos papéis (para valer por cima) e o itálico não se sintetiza", () => {
    const papel = css.indexOf(".typography-h3 {"), leading = css.indexOf(".typography-leading-tight {");
    expect(papel).toBeGreaterThan(0);
    expect(leading).toBeGreaterThan(papel);
    expect(css).toMatch(/\.typography-italic \{ font-style:italic; font-synthesis-style:none; \}/);
    expect(css).toMatch(/\.typography-tracking-widest \{ letter-spacing:var\(--tracking-widest\); \}/);
  });
});
