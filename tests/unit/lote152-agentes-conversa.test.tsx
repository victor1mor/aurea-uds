// O LOTE 152 (04/12/2026), a parte da web que se prova sem navegador — os agentes, a conversa e os blocos de página com vida
// (o 1.0-G, a onda 3; ADR-0096):
//   · sem as opções novas, a marcação é a de antes (o texto da mensagem, o fluxo de eventos, o rastro, a saúde, o gasto, a
//     abertura, o botão e o rótulo do KPI);
//   · com elas, a marcação nova: o texto que chega, o pensando, as reações, o parar, os eventos que esperam e os não lidos,
//     os conectores e a ponta ativa, o escolhido e a latência, a linha do gasto, a abertura que sobe, a largura que fica;
//   · as regras do `aurea.css`: o anel que gira (e devagar com menos movimento), a ponta que brilha, a seta dos detalhes,
//     o pedaço que esmaece no tempo da folha, a seta do código e a abertura que sobe sem esmaecer.
// O movimento se mede no navegador, em `tests/visual/lote152-agentes-conversa.spec.ts`.
// Provado contra o defeito: com o pacote de antes (a 0.110.0), os blocos "com as opções novas" e "as regras" reprovam.
import {act, fireEvent, render} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {AureaProvider, Button, CostMeter, EventStream, HealthMatrix, KPI, MessageComposer, MessageList, Section,
  TraceTimeline} from "../../packages/react/src/index.js";

const css = readFileSync(resolve(__dirname, "../../packages/core/src/aurea.css"), "utf8");
const com = (n: React.ReactNode) => render(<AureaProvider>{n}</AureaProvider>);
const regra = (sel: string) => {
  const i = css.indexOf(sel);
  expect(i, `a regra ${sel}`).toBeGreaterThan(-1);
  return css.slice(i, css.indexOf("}", i) + 1);
};

describe("sem as opções novas, a marcação de antes", () => {
  it("a mensagem, o fluxo, o rastro, a saúde, o gasto, a abertura, o botão e o KPI", () => {
    const {container} = com(<>
      <MessageList messages={[{id: "1", body: "Hello there"}]} />
      <EventStream events={[{id: "e", title: "Run started"}]} />
      <TraceTimeline spans={[{id: "a", label: "plan", start: 0, end: 10}, {id: "b", label: "read", start: 2, end: 6, depth: 1}]} />
      <HealthMatrix entries={[{id: "api", name: "API", state: "operational", latency: [1, 2, 3]}]} />
      <CostMeter spent={12} limit={50} />
      <Section variant="hero" title="Hi" />
      <Button>Subscribe</Button>
      <KPI label="Revenue" value="12" />
    </>);
    expect(container.querySelector(".message-bubble")!.innerHTML).toBe("Hello there");
    expect(container.querySelectorAll(".event-pending, .event-unread, .trace-link, .health-latency, .health-select, .cost-meter-line, .section-hero-reveal")).toHaveLength(0);
    expect(container.querySelector(".health-matrix")!.parentElement!.className).not.toContain("health-matrix-wrap");
    expect(container.querySelector(".trace-span[data-span-id]")).toBeNull();
    expect(container.querySelector(".btn")!.getAttribute("style")).toBeNull();
    expect(container.querySelector(".kpi > span.muted")!.textContent).toBe("Revenue");
  });
});

describe("com as opções novas", () => {
  it("a conversa: o texto que chega, o pensando com o brilho e as reações que se apertam", () => {
    const reagir = vi.fn();
    const {container, rerender} = com(<MessageList onReact={reagir} messages={[
      {id: "1", body: "The report", streaming: true, thinking: true, reactions: [{id: "up", emoji: "👍", label: "Thumbs up", count: 2, selected: true}]}]} />);
    expect(container.querySelector(".message-bubble .message-text")!.textContent).toBe("The report");
    const brilho = container.querySelector(".message-thinking .text-shimmer")!;
    expect(brilho.textContent).toBe("Thinking");
    expect(brilho.getAttribute("aria-busy")).toBe("true");
    const r = container.querySelector("button.message-reaction")!;
    expect(r.getAttribute("aria-pressed")).toBe("true");
    expect(r.getAttribute("aria-label")).toBe("Thumbs up 2");
    expect(container.querySelector(".message-reactions")!.getAttribute("aria-label")).toBe("Reactions");
    fireEvent.click(r);
    expect(reagir).toHaveBeenCalledWith(expect.objectContaining({id: "1"}), expect.objectContaining({id: "up"}));
    // terminou: o texto volta a ser um só, sem a caixa dos pedaços
    rerender(<AureaProvider><MessageList messages={[{id: "1", body: "The report is ready", streaming: false}]} /></AureaProvider>);
    expect(container.querySelector(".message-bubble")!.innerHTML).toBe("The report is ready");
  });
  it("o compositor: gerando, o mesmo botão vira o de parar", async () => {
    const parar = vi.fn();
    const {container, rerender} = com(<MessageComposer onSend={() => {}} />);
    const antes = container.querySelector("form > .btn")!;
    expect(antes.getAttribute("aria-label")).toBe("Send");
    rerender(<AureaProvider><MessageComposer onSend={() => {}} generating onStop={parar} /></AureaProvider>);
    const depois = container.querySelector("form > .btn") as HTMLButtonElement;
    expect(depois).toBe(antes);
    expect(depois.getAttribute("aria-label")).toBe("Stop");
    expect(depois.type).toBe("button");
    expect(depois.disabled).toBe(false);
    // um quadro: o aperto vale pelo que o botão já mostrava (o item 11)
    await act(() => new Promise<void>((pronto) => { document.defaultView!.requestAnimationFrame(() => pronto()); }));
    fireEvent.click(depois);
    expect(parar).toHaveBeenCalledTimes(1);
  });
  it("os eventos: os novos esperam atrás do botão; o não lido tem o ponto e a palavra", () => {
    const mostrar = vi.fn();
    const {container} = com(<EventStream pendingCount={2} onShowPending={mostrar} events={[{id: "e", title: "Run started", unread: true}]} />);
    const botao = container.querySelector(".event-pending .btn")!;
    expect(botao.textContent).toContain("2");
    expect(botao.textContent).toContain("new events");
    fireEvent.click(botao);
    expect(mostrar).toHaveBeenCalledTimes(1);
    const ev = container.querySelector(".event-item")!;
    expect(ev.hasAttribute("data-unread")).toBe(true);
    expect(ev.querySelector(".event-unread")!.getAttribute("aria-hidden")).toBe("true");
    expect(ev.querySelector(".sr-only")!.textContent).toBe("Unread ");
  });
  it("o rastro: um conector por passo de dentro com pai, e a ponta ativa", () => {
    const {container} = com(<TraceTimeline connectors spans={[{id: "a", label: "plan", start: 0, end: 10}, {id: "b", label: "read", start: 2, end: 6, depth: 1, active: true},
      {id: "c", label: "write", start: 6, end: 9, depth: 2}, {id: "d", label: "solo", start: 0, end: 1, depth: 3}]} />);
    const elos = [...container.querySelectorAll<HTMLElement>(".trace-link")];
    expect(elos.map((e) => e.dataset.parent)).toEqual(["0", "1", "2"]);
    expect(container.querySelector(".trace-span[data-active]")!.textContent).toContain("read");
  });
  it("a saúde: o escolhido é um botão ligado, e a latência dele vira a linha com o nome por extenso", () => {
    const escolher = vi.fn();
    const {container} = com(<HealthMatrix selectedId="api" onSelect={escolher} entries={[
      {id: "api", name: "API", state: "operational", latency: [120, 180, 150]}, {id: "db", name: "Database", state: "degraded"}]} />);
    const botoes = [...container.querySelectorAll(".health-select")];
    expect(botoes.map((b) => b.getAttribute("aria-pressed"))).toEqual(["true", "false"]);
    expect(container.querySelector(".health-cell[data-selected]")!.textContent).toContain("API");
    fireEvent.click(botoes[1]!);
    expect(escolher).toHaveBeenCalledWith("db");
    expect(container.querySelector(".health-latency svg")!.getAttribute("aria-label")).toBe("Latency · API: 120–180");
    const d = container.querySelector(".health-latency path")!.getAttribute("d")!;
    expect(d.match(/[ML]/g)).toHaveLength(24);
  });
  it("o gasto: a linha com o nome por extenso; a abertura que sobe; o botão que guarda a largura", () => {
    const {container} = com(<>
      <CostMeter spent={30} limit={100} history={[4, 11, 30]} label="Budget" />
      <Section variant="hero" reveal title="Hi" />
      <Button keepWidth>Subscribe</Button>
    </>);
    expect(container.querySelector(".cost-meter-line")!.getAttribute("aria-label")).toBe("Budget: $4.00, $11.00, $30.00");
    expect(container.querySelector(".section-hero")!.classList.contains("section-hero-reveal")).toBe(true);
    expect((container.querySelector(".btn") as HTMLElement).style.minInlineSize).toMatch(/px$/);
  });
});

describe("as regras do aurea.css", () => {
  // Com menos movimento, o anel PARA (decisão de 05/12/2026: giram só os dois laços aprovados na 0.81.0).
  it("o anel que gira: o tempo da rodinha, e parado com menos movimento", () => {
    expect(regra('.status[data-state="thinking"] > .status-dot,.status[data-state="running"] > .status-dot {')).toContain("animation:spin .7s linear infinite");
    expect(css).toMatch(/prefers-reduced-motion:reduce\) \{ \.status:is\(\[data-state="thinking"\],\[data-state="running"\]\) > \.status-dot \{ animation:none; \}/);
  });
  it("a ponta que brilha, a seta dos detalhes e a do código giram com os tokens", () => {
    expect(regra(".trace-span[data-active] .trace-bar::after {")).toContain("var(--duration-slow)");
    expect(regra(".invocation-step > details > summary::before,.memory-provenance > summary::before,.agent-message-why > summary::before {")).toContain("transition:rotate var(--spring-firm)");
    expect(regra(":is(.invocation-step > details,.memory-provenance,.agent-message-why)[open] > summary::before {")).toContain("rotate:90deg");
    expect(regra(".code-block-toggle[aria-expanded=\"true\"] .code-block-toggle-caret {")).toContain("rotate:180deg");
  });
  it("o pedaço que chega só esmaece, no tempo rápido; a abertura sobe por recorte, sem esmaecer, e não fica recortada", () => {
    expect(regra(".message-chunk {")).toContain("var(--duration-fast) var(--ease-standard)");
    const sobe = css.slice(css.indexOf("@keyframes aurea-abertura-sobe"), css.indexOf("@keyframes aurea-abertura-sobe") + 220);
    expect(sobe).toContain("clip-path");
    expect(sobe).not.toContain("opacity");
    expect(regra(".section-hero-reveal :is(")).toContain("backwards");
  });
});
