// O LOTE 119 (27/11/2026) · os itens da auditoria AUD-1 que o Victor aprovou olhando as bancadas dos grupos 2 a 7 — a parte
// da web:
//   1. `BottomNav`: o item com `disabled` (o tipo aceitava e a barra ignorava) — apagado, sem toque, continua no Tab;
//   2. `Stack`: `justify` (start/center/end/between), o padrão continua `start`;
//   3. `gap` do `Stack`, do `Cluster` e da `Grid`: os três nomes continuam, e os passos da escala (`--space-05` a `--space-24`);
//   4. `AureaProvider`: `brand`, o mesmo nome e os mesmos valores do nativo; o `data-brand` à mão continua valendo;
//   5. `InvocationPanel`: o passo `pending`, a letra apagada; o padrão continua `done`;
//   6. `TreeView`: o item com `disabled` — apagado, continua nas setas, não se escolhe nem abre;
//   7. `DataList`: `layout` (auto/stacked/inline), os valores do nativo;
//   8. `PasswordField`: `visible` + `onVisibleChange` (controlado de fora); o `defaultVisible` continua;
//   9. `Stepper`: a etapa com `disabled` — apagada, o toque não age, continua no Tab.
// Provado contra o defeito: com o código de antes (o `disabled` ignorado, sem as props novas, sem as regras do CSS), cada
// bloco reprova.
import {fireEvent, render, screen} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {
  AureaProvider, BottomNav, Cluster, DataList, Grid, InvocationPanel, PasswordField, Stack, Stepper, TreeView,
} from "../../packages/react/src/index";

const raiz = join(__dirname, "..", "..");
const core = readFileSync(join(raiz, "packages/core/src/aurea.css"), "utf8");
const regra = (seletor: string) => {
  const i = core.indexOf(seletor + " {");
  return i < 0 ? "" : core.slice(i, core.indexOf("}", i));
};

describe("1 · BottomNav: o item indisponível", () => {
  const itens = [
    {id: "a", label: "Início", icon: "house" as const, href: "#a"},
    {id: "b", label: "Relatórios", icon: "chart-bar" as const, href: "#b", disabled: true},
    {id: "c", label: "Ajustes", icon: "gear" as const, disabled: true, onPress: () => {}},
  ];
  it("vira `<button aria-disabled>` (não link), sem o toque, e continua focável", () => {
    const toque = vi.fn();
    const {container} = render(<BottomNav label="Menu" current="a" items={[...itens.slice(0, 2), {...itens[2], onPress: toque}]} />);
    const b = screen.getByRole("button", {name: "Relatórios"});
    expect(b.getAttribute("aria-disabled")).toBe("true");
    expect(b.hasAttribute("disabled")).toBe(false);
    expect(b.tabIndex).toBe(0);
    expect(container.querySelector('a[href="#b"]')).toBeNull();
    fireEvent.click(screen.getByRole("button", {name: "Ajustes"}));
    expect(toque).not.toHaveBeenCalled();
    // O que não está indisponível continua link.
    expect(container.querySelector('a[href="#a"]')).not.toBeNull();
  });
  it("o CSS apaga e põe o cursor de proibido", () => {
    const r = regra('.bottom-nav-item[aria-disabled="true"]');
    expect(r).toContain("opacity:var(--opacity-disabled)");
    expect(r).toContain("cursor:not-allowed");
  });
});

describe("2 e 3 · Stack com `justify`, e o espaço pela escala", () => {
  it("`justify` escreve a classe; o padrão, `start`, não escreve nada", () => {
    const {container} = render(<><Stack justify="between">x</Stack><Stack justify="start">y</Stack><Stack>z</Stack></>);
    const [a, b, c] = Array.from(container.querySelectorAll(".stack"));
    expect(a.className).toContain("stack-justify-between");
    expect(b.className).toBe("stack");
    expect(c.className).toBe("stack");
    expect(regra(".stack-justify-between")).toContain("justify-content:space-between");
    expect(core).toContain(".stack-justify-center { justify-content:center; }");
    expect(core).toContain(".stack-justify-end { justify-content:flex-end; }");
  });
  it("os três nomes continuam, e os passos da escala viram a classe do token do mesmo nome", () => {
    const {container} = render(<>
      <Stack gap="tight">a</Stack><Stack gap="normal">b</Stack><Stack gap="12">c</Stack>
      <Cluster gap="05">d</Cluster><Grid gap="24">e</Grid><Cluster gap="loose">f</Cluster>
    </>);
    const [a, b, c] = Array.from(container.querySelectorAll(".stack"));
    expect(a.className).toContain("stack-gap-tight");
    expect(b.className).toBe("stack");
    expect(c.className).toContain("stack-gap-s12");
    const [d, f] = Array.from(container.querySelectorAll(".cluster"));
    expect(d.className).toContain("cluster-gap-s05");
    expect(f.className).toContain("cluster-gap-loose");
    expect(container.querySelector(".grid")!.className).toContain("grid-gap-s24");
  });
  it("cada passo da escala tem a regra com o token que JÁ existe — nenhuma medida nova", () => {
    const tokens = readFileSync(join(raiz, "packages/tokens/dist/aurea.tokens.css"), "utf8");
    for (const p of ["05", "1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "16", "20", "24"]) {
      expect(tokens).toContain(`--space-${p}:`);
      expect(core).toContain(`.stack-gap-s${p},.cluster-gap-s${p},.grid-gap-s${p} { gap:var(--space-${p}); }`);
    }
  });
});

describe("4 · AureaProvider com `brand`", () => {
  it("escreve o `data-brand` no `<html>`, e ao sair devolve o que o documento tinha", () => {
    const html = document.documentElement;
    html.setAttribute("data-brand", "ember");
    const {rerender, unmount} = render(<AureaProvider brand="cobalt"><p>x</p></AureaProvider>);
    expect(html.getAttribute("data-brand")).toBe("cobalt");
    rerender(<AureaProvider brand="lime"><p>x</p></AureaProvider>);
    expect(html.getAttribute("data-brand")).toBe("lime");
    unmount();
    expect(html.getAttribute("data-brand")).toBe("ember");
    html.removeAttribute("data-brand");
  });
  it("sem `brand`, não toca no documento: o `data-brand` à mão continua valendo", () => {
    const html = document.documentElement;
    html.setAttribute("data-brand", "violet");
    const {unmount} = render(<AureaProvider><p>x</p></AureaProvider>);
    expect(html.getAttribute("data-brand")).toBe("violet");
    unmount();
    expect(html.getAttribute("data-brand")).toBe("violet");
    html.removeAttribute("data-brand");
    const sem = render(<AureaProvider brand="sun"><p>x</p></AureaProvider>);
    sem.unmount();
    expect(html.hasAttribute("data-brand")).toBe(false);
  });
  it("os valores são os 12 nomes do nativo (a 13ª é a Gold, sem marca)", () => {
    const web = readFileSync(join(raiz, "packages/react/src/pure.tsx"), "utf8").match(/export type AureaBrand=([^;]+);/)![1];
    const nativo = readFileSync(join(raiz, "packages/native/src/tokens.ts"), "utf8").match(/export type AureaBrand = ([^;]+);/)![1];
    const nomes = (s: string) => [...s.matchAll(/"([a-z]+)"/g)].map((m) => m[1]).sort();
    expect(nomes(web)).toEqual(nomes(nativo));
    expect(nomes(web)).toHaveLength(12);
  });
});

describe("5 · InvocationPanel: o passo esperando", () => {
  it("`pending` sai no `data-state`; sem estado continua `done`", () => {
    const {container} = render(<InvocationPanel steps={[
      {id: "1", label: "ler", state: "done"}, {id: "2", label: "pensar", state: "running"},
      {id: "3", label: "escrever", state: "pending"}, {id: "4", label: "sem estado"},
    ]} />);
    const estados = Array.from(container.querySelectorAll(".invocation-step")).map((e) => e.getAttribute("data-state"));
    expect(estados).toEqual(["done", "running", "pending", "done"]);
    expect(regra('.invocation-step[data-state="pending"]')).toContain("color:var(--muted-foreground)");
  });
  it("o passo pintado (rodando, com erro) é uma cápsula, sem empurrar nada; aberto, o canto das linhas altas", () => {
    // O Victor, 28/11/2026, na bancada: "item selecionado sem ser em capsula". Era um retângulo.
    const r = regra('.invocation-step:is([data-state="running"],[data-state="error"])');
    expect(r).toContain("border-radius:var(--radius-control)");
    expect(r).toContain("padding-block:var(--space-1)");
    expect(r).toContain("margin-block:calc(-1 * var(--space-1))");
    expect(regra('.invocation-step:is([data-state="running"],[data-state="error"]):has(details[open])'))
      .toContain("border-radius:calc(var(--radius-card) - var(--space-1))");
  });
});

describe("6 · TreeView: o item indisponível", () => {
  const arvore = [
    {id: "src", label: "src", children: [{id: "a", label: "app.ts"}]},
    {id: "env", label: "segredos.env", disabled: true},
    {id: "pasta", label: "trancada", disabled: true, children: [{id: "x", label: "x.ts"}]},
  ];
  it("leva `aria-disabled`, não se escolhe com o clique nem com o Enter, e continua nas setas", () => {
    const escolhe = vi.fn();
    render(<TreeView items={arvore} onSelect={escolhe} />);
    const env = screen.getByRole("treeitem", {name: "segredos.env"});
    expect(env.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(env.querySelector(".tree-node")!);
    expect(escolhe).not.toHaveBeenCalled();
    expect(env.getAttribute("aria-selected")).toBe("false");
    // O clique o deixou ativo (focado); as setas saem dele e voltam a ele.
    expect(document.activeElement).toBe(env);
    const tree = screen.getByRole("tree");
    fireEvent.keyDown(tree, {key: "ArrowUp"});
    expect(document.activeElement).toBe(screen.getByRole("treeitem", {name: "src"}));
    fireEvent.keyDown(tree, {key: "ArrowDown"});
    expect(document.activeElement).toBe(env);
    fireEvent.keyDown(tree, {key: "Enter"});
    expect(escolhe).not.toHaveBeenCalled();
  });
  it("o indisponível com filhos não abre, nem pelo clique nem pela seta", () => {
    render(<TreeView items={arvore} />);
    const pasta = screen.getByRole("treeitem", {name: "trancada"});
    fireEvent.click(pasta.querySelector(".tree-node")!);
    expect(pasta.getAttribute("aria-expanded")).toBe("false");
    fireEvent.keyDown(screen.getByRole("tree"), {key: "ArrowRight"});
    expect(pasta.getAttribute("aria-expanded")).toBe("false");
  });
  it("o CSS apaga, põe o cursor de proibido e o mouse não acende", () => {
    const r = regra('.tree-item[aria-disabled="true"] > .tree-node');
    expect(r).toContain("opacity:var(--opacity-disabled)");
    expect(r).toContain("cursor:not-allowed");
    expect(regra('.tree-item[aria-disabled="true"] > .tree-node:not([data-selected]):hover')).toContain("background:transparent");
  });
});

describe("7 · DataList com `layout`", () => {
  it("`auto` é o de sempre; `stacked` e `inline` escrevem a classe", () => {
    const itens = [{term: "Placa", value: "ABC-1234"}];
    const {container} = render(<><DataList items={itens} /><DataList items={itens} layout="stacked" /><DataList items={itens} layout="inline" /></>);
    const [a, b, c] = Array.from(container.querySelectorAll("dl"));
    expect(a.className).toBe("data-list");
    expect(b.className).toBe("data-list data-list-stacked");
    expect(c.className).toBe("data-list data-list-inline");
  });
  it("as duas regras moram DEPOIS da do estreito e com duas classes, para ganhar dela", () => {
    const estreito = core.indexOf("@media (width < 40em) { .data-list { grid-template-columns:minmax(0,1fr); } }");
    expect(estreito).toBeGreaterThan(0);
    expect(core.indexOf(".data-list.data-list-stacked {")).toBeGreaterThan(estreito);
    expect(regra(".data-list.data-list-stacked")).toContain("grid-template-columns:minmax(0,1fr)");
    // O termo leva no máximo a metade, para o valor (um número) não se partir — item 23 da leva 7.
    expect(regra(".data-list.data-list-inline")).toContain("grid-template-columns:fit-content(50%) minmax(0,1fr)");
  });
});

describe("8 · PasswordField controlado de fora", () => {
  it("com `visible`, ele manda; o olho só chama `onVisibleChange`", () => {
    const muda = vi.fn();
    const {container, rerender} = render(<PasswordField aria-label="Senha" visible={false} onVisibleChange={muda} />);
    const campo = container.querySelector("input")!;
    expect(campo.type).toBe("password");
    fireEvent.click(screen.getByRole("button"));
    expect(muda).toHaveBeenCalledWith(true);
    // Controlado: sem o pai mudar, continua escondida.
    expect(campo.type).toBe("password");
    rerender(<PasswordField aria-label="Senha" visible onVisibleChange={muda} />);
    expect(campo.type).toBe("text");
  });
  it("sem `visible`, o `defaultVisible` semeia e o olho alterna, avisando", () => {
    const muda = vi.fn();
    const {container} = render(<PasswordField aria-label="Senha" defaultVisible onVisibleChange={muda} />);
    const campo = container.querySelector("input")!;
    expect(campo.type).toBe("text");
    fireEvent.click(screen.getByRole("button"));
    expect(campo.type).toBe("password");
    expect(muda).toHaveBeenCalledWith(false);
  });
});

describe("9 · Stepper: a etapa indisponível", () => {
  it("com toque ou destino, vira `<button aria-disabled>` sem o toque; sem toque, só apagada", () => {
    const toque = vi.fn();
    const {container} = render(<Stepper items={[
      {label: "Configurar", state: "done"},
      {label: "Revisar", onPress: toque, disabled: true},
      {label: "Publicar", href: "#publicar", disabled: true},
      {label: "Fim", disabled: true},
    ]} />);
    const passos = container.querySelectorAll(".step");
    expect(passos[0].className).not.toContain("step-disabled");
    for (const p of [passos[1], passos[2], passos[3]]) expect(p.className).toContain("step-disabled");
    const revisar = passos[1].querySelector("button")!;
    expect(revisar.getAttribute("aria-disabled")).toBe("true");
    expect(revisar.hasAttribute("disabled")).toBe(false);
    fireEvent.click(revisar);
    expect(toque).not.toHaveBeenCalled();
    expect(container.querySelector('a[href="#publicar"]')).toBeNull();
    expect(passos[2].querySelector("button")!.getAttribute("aria-disabled")).toBe("true");
    expect(passos[3].querySelector("button")).toBeNull();
    // O item de lista não leva `aria-disabled` (o axe o recusa ali).
    expect(passos[1].hasAttribute("aria-disabled")).toBe(false);
  });
  it("o CSS apaga, põe o cursor de proibido e o passar o mouse não acende no caminho nem na barra", () => {
    const r = regra(".step-disabled");
    expect(r).toContain("opacity:var(--opacity-disabled)");
    expect(r).toContain("cursor:not-allowed");
    expect(regra(".step-disabled .step-trigger")).toContain("cursor:not-allowed");
    expect(regra(".stepper-bar > .stepper > .step-disabled > .step-trigger:hover")).toContain("background:var(--fill-2)");
  });
});
