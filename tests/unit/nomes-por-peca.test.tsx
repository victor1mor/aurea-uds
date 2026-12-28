// @vitest-environment jsdom
// OS IDS SÃO DA PEÇA, NÃO DO APP (item 16a, 28/12/2026) — o lado do cliente; os nomes lidos no navegador estão em
// `tests/visual/nomes-por-peca.spec.ts`.
import * as React from "react";
import {afterEach, expect, test} from "vitest";
import {cleanup, render} from "@testing-library/react";
import {AureaProvider} from "../../packages/react/src/index";
import {EventStream} from "../../packages/react/src/agents";
import {Sidebar} from "../../packages/react/src/navigation-client";

afterEach(cleanup);
const tela = (no: React.ReactNode) => <React.StrictMode><AureaProvider spriteUrl="">{no}</AureaProvider></React.StrictMode>;
const ids = () => [...document.querySelectorAll("[id]")].map(e => e.id);
// Toda referência de nome aponta para um elemento que existe — e um só.
const semPontaSolta = () => {
  for (const el of document.querySelectorAll("[aria-labelledby],[aria-controls]")) {
    for (const atributo of ["aria-labelledby", "aria-controls"]) {
      const v = el.getAttribute(atributo);
      if (v) expect(document.querySelectorAll(`[id="${v}"]`), `${atributo}="${v}"`).toHaveLength(1);
    }
  }
};

test("duas listas e duas laterais com os mesmos ids do app: nenhum id repetido, com espaço ou solto", () => {
  const eventos = [{id: "1", title: "A"}, {id: "run 2", title: "B"}];
  const itens = [{id: "my team", label: "Team", collapsible: true, items: [{id: "1", label: "Ana", href: "#a"}]}];
  render(tela(<><EventStream events={eventos}/><EventStream events={eventos}/><Sidebar items={itens}/><Sidebar items={itens}/></>));
  const todos = ids();
  expect(new Set(todos).size).toBe(todos.length);
  expect(todos.filter(i => /\s/.test(i))).toEqual([]);
  semPontaSolta();
});

test("o evento novo entra em cima e os de antes guardam o próprio nome", () => {
  const antes = [{id: "1", title: "First"}];
  const r = render(tela(<EventStream events={antes}/>));
  const nome = document.querySelector("article")!.getAttribute("aria-labelledby")!;
  r.rerender(tela(<EventStream events={[{id: "2", title: "Second"}, ...antes]}/>));
  const [novo, velho] = document.querySelectorAll("article");
  expect(velho.getAttribute("aria-labelledby")).toBe(nome);
  expect(document.getElementById(nome)!.textContent).toBe("First");
  expect(document.getElementById(novo.getAttribute("aria-labelledby")!)!.textContent).toBe("Second");
});
