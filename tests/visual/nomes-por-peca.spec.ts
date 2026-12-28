import {test, expect} from "@playwright/test";
import * as React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {AureaProvider} from "../../packages/react/dist/index.js";
import {EventStream} from "../../packages/react/dist/agents.js";
import {Sidebar} from "../../packages/react/dist/navigation-client.js";

// OS NOMES QUE O LEITOR DE TELA OUVE (item 16a, 28/12/2026). O `EventStream` e a `Sidebar` montavam o `id` do HTML com o `id`
// que o app dá: duas listas com o evento "1" trocavam os nomes, e um `id` com espaço deixava a peça sem nome. Os nomes são
// lidos na árvore de acessibilidade do navegador. Provado contra o defeito: com as peças de antes, os três reprovam.
const h = React.createElement;
const pagina = (...filhos: React.ReactNode[]) => `<!doctype html><html lang="en"><body>${renderToStaticMarkup(h(AureaProvider, {spriteUrl: ""}, ...filhos))}</body></html>`;

test("EventStream: duas listas com o mesmo id de evento, e cada artigo tem o nome dele", async ({page}) => {
  await page.setContent(pagina(
    h(EventStream, {label: "Builds", events: [{id: "1", title: "Build finished"}]}),
    h(EventStream, {label: "Deploys", events: [{id: "1", title: "Deploy failed"}]}),
  ));
  await expect(page.getByRole("feed", {name: "Builds"}).getByRole("article")).toHaveAccessibleName("Build finished");
  await expect(page.getByRole("feed", {name: "Deploys"}).getByRole("article")).toHaveAccessibleName("Deploy failed");
});

test("EventStream: id de evento com espaço não deixa o artigo sem nome, e o data-event-id continua o do app", async ({page}) => {
  await page.setContent(pagina(h(EventStream, {label: "Builds", events: [{id: "run 42", title: "Run finished", unread: true}]})));
  const artigo = page.getByRole("article");
  await expect(artigo).toHaveAccessibleName("Unread Run finished");
  await expect(artigo).toHaveAttribute("data-event-id", "run 42");
});

test("Sidebar: grupo, sublista e grupo que dobra com espaço no id têm nome", async ({page}) => {
  await page.setContent(pagina(h(Sidebar, {items: [
    {id: "my team", label: "My team", items: [{id: "a b", label: "Ana", href: "#a"}]},
    {id: "old work", label: "Old work", collapsible: true, items: [{id: "c", label: "Archive", href: "#c"}]},
    {id: "docs page", label: "Docs", href: "#d", items: [{id: "e f", label: "Guides", href: "#g"}]},
  ]})));
  await expect(page.getByRole("list", {name: "My team"})).toBeVisible();
  await expect(page.getByRole("list", {name: "Old work"})).toBeVisible();
  await expect(page.getByRole("list", {name: "Docs"})).toBeVisible();
  const botao = page.getByRole("button", {name: "Old work"});
  const lista = await botao.getAttribute("aria-controls");
  expect(lista).not.toMatch(/\s/);
  await expect(page.locator(`[id="${lista}"]`)).toHaveCount(1);
});
