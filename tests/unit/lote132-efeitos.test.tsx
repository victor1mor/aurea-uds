// O LOTE 132 (o 1.0-G, a onda 3, leva 1): os efeitos de movimento nas peças que já existem, na web.
// O movimento em si se mede no navegador (a bancada do lote, e o job `provas` da CI); aqui se prova o que o jsdom alcança:
// a regra escrita com os tokens, o aviso que espera a mola fechar antes de avisar o app, a marca do item que a pessoa
// abre e os 2 s do "Link copiado". Provado contra o defeito: com o código de antes, todos os casos daqui reprovam.
import {readFileSync} from "node:fs";
import {act, fireEvent, render} from "@testing-library/react";
import * as React from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {Accordion, Alert, AureaProvider, Banner} from "../../packages/react/src/index.js";

const css = readFileSync("packages/core/src/aurea.css", "utf8");
const secao = css.slice(css.indexOf("OS EFEITOS NAS PEÇAS QUE JÁ EXISTEM"), css.indexOf("/* >>> camada responsiva"));
const MOLA = "753ms linear(0, 0.5 40%, 1)", FIRME = "350ms linear(0, 0.6 30%, 1)";

describe("a regra do aurea.css (o lote 132)", () => {
  it("existe, numa seção só dele, antes da camada responsiva", () => {
    expect(secao.length).toBeGreaterThan(1000);
  });
  it("tempo e curva só de token: nenhum `ms`, `s` ou `ease` escrito à mão nas transições e animações", () => {
    const tempos = [...secao.matchAll(/(?:transition|animation)\s*:[^;}]+/g)].map((m) => m[0]);
    expect(tempos.length).toBeGreaterThan(10);
    for (const t of tempos) expect(t, t).not.toMatch(/\d(?:ms|s)\b|(?<![-\w])ease(?:-in|-out|-in-out)?\b/);
  });
  it("o acordeão abre a altura só onde o navegador sabe animar até a altura do conteúdo", () => {
    expect(secao).toMatch(/@supports \(interpolate-size:allow-keywords\)[\s\S]*::details-content[\s\S]*--spring-smooth/);
    expect(secao).toMatch(/\[data-opening\]\[open\] > \.accordion-content \{ animation:aurea-desce var\(--spring-smooth\)/);
  });
  it("o aviso sobe de 0,96 com a mola suave e sai mais rápido; o visto se desenha", () => {
    expect(secao).toMatch(/\.toast \{ transition:transform var\(--spring-smooth\)/);
    expect(secao).toMatch(/\.toast\[data-starting-style\] \{[^}]*scale\(\.96\)/);
    expect(secao).toMatch(/\.toast\[data-ending-style\] \{ transition:transform var\(--duration-fast\)/);
    expect(secao).toMatch(/@keyframes aurea-visto \{/);
  });
  it("o grupo de alternáveis de um só: o fundo do botão troca sem transição (quem anda é a peça de passagem)", () => {
    expect(secao).toMatch(/\.toggle-group:not\(\.toggle-group-detached\):not\(\[data-multiple\]\) > \.toggle \{ transition:transform var\(--spring-firm\),border-color/);
  });
});

describe("o grupo de alternáveis: o cinza da passagem é um trilho do tamanho dos botões, nunca o grupo", () => {
  it("nenhuma regra pinta o FUNDO do grupo durante a passagem (o grupo pode estar esticado pela coluna)", () => {
    expect(secao).not.toMatch(/\.toggle-group[^{]*:has\(> \.selection-indicator\)[^{]*\{[^}]*background:/);
    expect(secao).toMatch(/\.toggle-group > \.toggle-group-track \{ position:absolute; z-index:-2;[^}]*background:var\(--secondary\)/);
  });
});

describe("o X da Banner é o CloseButton, o círculo do Alert (pedido do Victor, 01/12/2026)", () => {
  it("com `onDismiss`, o botão de fechar é o `.close-button`", () => {
    const r = render(<AureaProvider spriteUrl=""><Banner title="Manutenção" onDismiss={() => {}}>Domingo.</Banner></AureaProvider>);
    expect(r.container.querySelector(".banner > .close-button")).not.toBeNull();
  });
});

describe("o \"Link copiado\" fica 2 s (era 1,5)", () => {
  it("no React e no aurea.js", () => {
    expect(readFileSync("packages/react/src/actions.tsx", "utf8")).toMatch(/timeout:falhou\?0:2000/);
    expect(readFileSync("packages/core/src/aurea.js", "utf8")).toMatch(/setTimeout\(estado\.fechar, 2000\)/);
    expect(readFileSync("packages/native/src/actions.tsx", "utf8")).toMatch(/type: "success", duration: 2000/);
  });
});

describe("o Alert dispensado fecha a altura ANTES de avisar o app", () => {
  let animar: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    animar = vi.fn(() => ({finished: Promise.resolve(), cancel() {}}));
    (HTMLElement.prototype as unknown as {animate: unknown}).animate = animar;
    window.matchMedia = ((q: string) => ({matches: false, media: q, addEventListener() {}, removeEventListener() {}})) as never;
  });
  afterEach(() => { delete (HTMLElement.prototype as unknown as {animate?: unknown}).animate; });
  const montar = (onDismiss: () => void) => render(<AureaProvider spriteUrl=""><Alert title="Salvo"
    style={{"--spring-smooth": MOLA, "--spring-firm": FIRME} as React.CSSProperties} onDismiss={onDismiss}>Pronto.</Alert></AureaProvider>);

  it("com movimento: o `onDismiss` só chega no fim da mola firme", async () => {
    const fim = vi.fn();
    const r = montar(fim);
    fireEvent.click(r.getByRole("button"));
    expect(fim).not.toHaveBeenCalled();
    await act(async () => { await new Promise((ok) => setTimeout(ok, 900)); });
    expect(fim).toHaveBeenCalledTimes(1);
  });
  it("com menos movimento: o `onDismiss` na hora, como antes", () => {
    window.matchMedia = ((q: string) => ({matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}})) as never;
    const fim = vi.fn();
    const r = montar(fim);
    fireEvent.click(r.getByRole("button"));
    expect(fim).toHaveBeenCalledTimes(1);
  });
  it("em repouso, o HTML é o de antes: nenhuma marca nem estilo novo", () => {
    const r = montar(() => {});
    const a = r.container.querySelector(".alert") as HTMLElement;
    expect(a.getAttribute("data-closing")).toBeNull();
    expect(a.style.height).toBe("");
  });
});

describe("o Accordion marca o item que a PESSOA abre (a resposta desce do borrão)", () => {
  const ITENS = [{id: "a", title: "Pergunta A", content: "Resposta A"}, {id: "b", title: "Pergunta B", content: "Resposta B"}];
  it("clicar no título de um item fechado põe `data-opening`; fechar tira", () => {
    const r = render(<Accordion items={ITENS} />);
    const [a] = [...r.container.querySelectorAll("details")];
    fireEvent.click(a.querySelector("summary")!);
    expect(a.hasAttribute("data-opening")).toBe(true);
    a.open = true;
    fireEvent.click(a.querySelector("summary")!);
    expect(a.hasAttribute("data-opening")).toBe(false);
  });
  it("o item que já nasce aberto não ganha a marca (não \"abre\")", () => {
    const r = render(<Accordion items={ITENS} defaultValue={["a"]} />);
    expect(r.container.querySelector("details[data-opening]")).toBeNull();
  });
  it("no fim da descida, a marca sai", () => {
    const r = render(<Accordion items={ITENS} />);
    const a = r.container.querySelector("details")!;
    fireEvent.click(a.querySelector("summary")!);
    // o jsdom não tem `AnimationEvent`: o evento vai com o nome à mão, nos dois nomes que o React pode ouvir
    for (const tipo of ["animationend", "webkitAnimationEnd"]) a.dispatchEvent(Object.assign(new Event(tipo, {bubbles: true}), {animationName: "aurea-desce"}));
    expect(a.hasAttribute("data-opening")).toBe(false);
  });
});
