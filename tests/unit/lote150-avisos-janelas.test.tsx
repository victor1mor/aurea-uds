// O LOTE 150 (04/12/2026), a parte da web que se prova sem navegador — os avisos e as janelas, com vida (o 1.0-G, a onda 3).
// O movimento em si se mede no navegador (`tests/visual/lote150-avisos-janelas.spec.ts`); aqui ficam as regras da folha
// (tempo e curva só de token), a marcação parada (sem as opções novas, o HTML é o de antes) e o comportamento das opções
// novas da `Banner` (as mensagens que revezam e param, o aviso de cookies que vira painel no lugar).
// Provado contra o defeito: com o pacote de antes (a 0.110.0), cada bloco reprova.
import {afterEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {act, cleanup, fireEvent, render} from "@testing-library/react";
import {renderToStaticMarkup} from "react-dom/server";
import {AureaProvider, Banner, Skeleton} from "../../packages/react/src/index";

const raiz = resolve(__dirname, "../..");
const css = readFileSync(resolve(raiz, "packages/core/src/aurea.css"), "utf8");
const regra = (sel: string) => {
  const i = css.lastIndexOf(`\n${sel} {`);
  if (i < 0) return "";
  return css.slice(css.indexOf("{", i) + 1, css.indexOf("}", i));
};
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("a folha · tempo e curva só dos tokens", () => {
  it("a pilha de avisos: os de trás espiam 14 (`space3` + `space05`), e só fechada; aberta, o vão continua 12", () => {
    expect(regra(".toast-stack")).toContain("--toast-peek:calc(var(--space-3) + var(--space-05))");
    // a regra de base do `.toast` (a que desenha a pilha; as de depois só mudam a transição)
    const inicio = css.indexOf("\n.toast { position:absolute");
    const base = css.slice(inicio, css.indexOf("}", inicio));
    expect(base).toContain("var(--toast-index,0) * var(--toast-peek)");
    expect(regra(".toast[data-expanded]")).toContain("var(--toast-index,0) * var(--toast-gap)");
  });
  it("a gaveta de cima e a de baixo somam o deslocamento da altura escolhida (`snapPoints`) ao do arrasto", () => {
    expect(regra(".drawer-top,.drawer-bottom")).toContain("translateY(calc(var(--drawer-snap-point-offset,0px) + var(--drawer-swipe-movement-y,0px)))");
  });
  it("o cartão de prévia seguido só esmaece, no tempo de sempre", () => {
    expect(regra(".hover-card[data-quick]")).toBe(" transition:opacity var(--duration-base) var(--ease-standard); ");
    expect(regra(".hover-card[data-quick]:is([data-starting-style],[data-ending-style])")).toContain("scale:1");
  });
  it("o círculo enche ao aparecer (com a mola dos valores) e a cor troca no tempo de sempre", () => {
    expect(regra(".progress-circle-fill")).toBe(" transition:stroke-dashoffset var(--spring-firm),stroke var(--duration-base) var(--ease-standard); ");
    expect(css).toContain("@starting-style { .progress-circle:not(.progress-circle-indeterminate) .progress-circle-fill { stroke-dashoffset:100; } }");
  });
});

describe("a marcação parada · sem as opções novas, o HTML de antes", () => {
  it("a Banner de sempre não ganha caixa nova", () => {
    const html = renderToStaticMarkup(<Banner variant="info" title="Aviso" onDismiss={() => {}}>Texto</Banner>);
    expect(html).not.toMatch(/banner-(end|messages|controls|countdown)|progress-circle/);
  });
  it("o Skeleton sem `isLoading` é a caixa de sempre; com `isLoading={false}`, só o conteúdo", () => {
    expect(renderToStaticMarkup(<Skeleton />)).toBe('<div class="skeleton" aria-hidden="true"></div>');
    expect(renderToStaticMarkup(<Skeleton isLoading={false}><p>Pronto</p></Skeleton>)).toBe("<p>Pronto</p>");
  });
});

describe("Banner · as opções novas", () => {
  it("`progress`: o anel que conta, no lugar do ícone, com o nome e o valor para o leitor de tela", () => {
    const html = renderToStaticMarkup(<Banner variant="warning" progress={{value: 3, max: 14, label: "Days left"}} title="3 days left">x</Banner>);
    expect(html).toMatch(/class="progress-circle progress-circle-sm progress-circle-warning"/);
    expect(html).toContain('aria-label="Days left"');
    expect(html).toContain('aria-valuenow="3"');
  });
  it("`messages`: uma de cada vez; reveza no `interval`; a pausa para; e a faixa não anuncia cada troca", () => {
    vi.useFakeTimers();
    const {container, getByRole} = render(<AureaProvider><Banner variant="info" interval={1000} messages={["Um", "Dois", "Três"]} /></AureaProvider>);
    const msg = () => container.querySelector(".banner-message")!.textContent;
    expect(container.querySelector(".banner")!.getAttribute("aria-live")).toBe("off");
    expect(msg()).toBe("Um");
    // a faixa só reveza depois que a pessoa a viu (a leva 147 a 152, 05/12/2026): sem gesto nenhum, nada troca sozinho
    act(() => { vi.advanceTimersByTime(3000); });
    expect(msg()).toBe("Um");
    act(() => { document.dispatchEvent(new Event("pointerdown")); });
    act(() => { vi.advanceTimersByTime(1050); });
    expect(msg()).toBe("Dois");
    fireEvent.click(getByRole("button", {name: "Pause"}));
    act(() => { vi.advanceTimersByTime(3000); });
    expect(msg()).toBe("Dois");
    fireEvent.click(getByRole("button", {name: "Next"}));
    expect(msg()).toBe("Três");
    fireEvent.click(getByRole("button", {name: "Previous"}));
    expect(msg()).toBe("Dois");
  });
  it("`countdown`: no servidor, nada escrito; montada, dias e o relógio", () => {
    expect(renderToStaticMarkup(<Banner countdown={Date.now() + 90061000}>x</Banner>)).toContain('<span class="banner-countdown" role="timer"></span>');
    const {container} = render(<AureaProvider><Banner countdown={Date.now() + 90061000}>x</Banner></AureaProvider>);
    expect(container.querySelector(".banner-countdown")!.textContent).toMatch(/^1d 01:01:0\d$/);
  });
  it("`preferences=\"inline\"`: a faixa vira o painel no lugar — sem janela, com o foco no título do painel; Esc volta", () => {
    const {container, getByRole, queryByRole} = render(<AureaProvider><Banner variant="consent" preferences="inline"
      categories={[{id: "n", label: "Necessary", required: true}, {id: "s", label: "Statistics"}]}>Cookies.</Banner></AureaProvider>);
    fireEvent.click(getByRole("button", {name: "Choose cookies"}));
    expect(queryByRole("dialog")).toBeNull();
    const titulo = getByRole("heading", {name: "Cookie preferences", level: 3});
    expect(document.activeElement).toBe(titulo);
    expect(container.querySelector(".banner-consent-panel [role=switch]")).not.toBeNull();
    fireEvent.keyDown(titulo, {key: "Escape"});
    expect(queryByRole("heading", {name: "Cookie preferences"})).toBeNull();
    expect(getByRole("button", {name: "Choose cookies"})).toBeTruthy();
  });
  it("sem `preferences`, a janela de sempre", () => {
    const {getByRole} = render(<AureaProvider><Banner variant="consent" categories={[{id: "s", label: "Statistics"}]}>Cookies.</Banner></AureaProvider>);
    fireEvent.click(getByRole("button", {name: "Choose cookies"}));
    expect(getByRole("dialog")).toBeTruthy();
  });
});
