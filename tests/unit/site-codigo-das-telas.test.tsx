// LEVA 8, item 60 (31/12/2026): o código embaixo das oito telas de operação desenha o que se vê. A prova compila o código
// como a pessoa o cola, desenha, e compara com a tela do site, uma por uma: os textos, as peças, as classes e os estilos.
// Se alguém mudar o desenho e não o código (ou o contrário), reprova aqui.
import {describe, test, expect, afterEach} from "vitest";
import {cleanup, fireEvent, render} from "@testing-library/react";
import {createElement, type ComponentType} from "react";
import * as react from "react";
import * as jsxRuntime from "react/jsx-runtime";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import * as Aurea from "../../packages/react/dist/index.js";
import * as chart from "../../packages/react/dist/chart.js";
import * as grade from "../../packages/react/dist/data-grid.js";
import * as grafo from "../../packages/react/dist/graph.js";
import * as recharts from "recharts";
// @ts-expect-error — conteúdo do catálogo é .mjs sem tipos.
import blocos from "../../apps/catalog/content/blocks/insight.mjs";
// @ts-expect-error — idem.
import {CLASSES, CSS_DA_TELA} from "../../apps/catalog/content/recipes/_codigo.mjs";

const raiz = join(__dirname, "../..");
// O mesmo compilador do TSX que os testes usam (o do Vite que o vitest carrega).
const req = createRequire(createRequire(import.meta.url).resolve("vitest/package.json"));
const {transformWithOxc} = await import(/* @vite-ignore */ pathToFileURL(req.resolve("vite")).href);

const MODULOS: Record<string, unknown> = {
  "react": react, "react/jsx-runtime": jsxRuntime, "@aurea-uds/react": Aurea, "@aurea-uds/react/chart": chart,
  "@aurea-uds/react/data-grid": grade, "@aurea-uds/react/graph": grafo, "recharts": recharts,
};

// O código colado vira um componente: as importações viram leitura das peças do pacote.
async function compilar(codigo: string): Promise<ComponentType> {
  const nome = codigo.match(/^export function (\w+)/m)?.[1];
  expect(nome, "o código copiado não é um arquivo com `export function`").toBeTruthy();
  const {code} = await transformWithOxc(codigo, "tela.tsx", {jsx: {runtime: "automatic", development: false}});
  const corpo = code
    .replace(/import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["'];?/g,
      (_: string, nomes: string, de: string) => {
        if (!MODULOS[de]) throw new Error(`o código copiado importa de ${de}, que a prova não conhece`);
        return `const {${nomes.replace(/\s+as\s+/g, ": ")}} = modulos[${JSON.stringify(de)}];`;
      })
    .replace(/^export /gm, "");
  return new Function("modulos", `${corpo}\nreturn ${nome};`)(MODULOS) as ComponentType;
}

// A marcação sem o que muda de uma montagem para outra (ids gerados) e sem a folha que vai junto com quem copia.
function marcacao(container: HTMLElement): string {
  const copia = container.cloneNode(true) as HTMLElement;
  copia.querySelectorAll("style").forEach(s => s.remove());
  copia.querySelectorAll("[class]").forEach(e => {
    e.setAttribute("class", e.getAttribute("class")!.split(" ").map(c => CLASSES[c] || c).join(" "));
  });
  return copia.innerHTML
    .replace(/_r_[0-9a-z]+_|«r[0-9a-z]+»|:r[0-9a-z]+:/g, "ID")
    .replace(/recharts\d+/g, "recharts")
    .replace(/(rf__|react-flow__[a-z-]+-desc-|react-flow__arrowhead-?)\d+/g, "$1N")
    .replace(/></g, ">\n<");
}

const operacoes = (blocos as {name: string; category: string; code: string; render: () => react.ReactNode}[])
  .filter(b => b.category === "Operations");

afterEach(cleanup);

describe("o código das telas de operação", () => {
  test("são oito", () => expect(operacoes.length).toBe(8));

  test.each(operacoes.map(b => [b.name, b] as const))("%s: o código colado desenha a tela", async (_, b) => {
    const Colado = await compilar(b.code);
    const tela = marcacao(render(b.render() as react.ReactElement).container);
    cleanup();
    const colado = marcacao(render(createElement(Colado)).container);
    expect(tela).toContain("card");
    expect(colado).toBe(tela);
  });

  // A única com clique que muda o que se lê: a escolha na galeria.
  test("Media library: escolher outro episódio muda o código colado e a tela do mesmo jeito", async () => {
    const b = operacoes.find(x => x.name === "Media library")!;
    const Colado = await compilar(b.code);
    const escolher = (no: react.ReactElement) => {
      const {container, getByText} = render(no);
      fireEvent.click(getByText("Episode 13").closest("button")!);
      return marcacao(container);
    };
    const tela = escolher(b.render() as react.ReactElement);
    cleanup();
    const colado = escolher(createElement(Colado));
    expect(colado).toBe(tela);
    expect(colado).toContain("41:05 · audio · selected");
  });

  // As regras da moldura que vão junto com quem copia são as da folha do site, com os nomes em inglês.
  test("a folha que vai junto é a da moldura do site", () => {
    const limpar = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "");
    const site = readFileSync(join(raiz, "apps/catalog/site-b/css/recipe.css"), "utf8");
    let moldura = site.slice(site.indexOf(".rcp-tela {"));
    for (const de of Object.keys(CLASSES).sort((a, b) => b.length - a.length))
      moldura = moldura.replaceAll(de, CLASSES[de]);
    moldura = moldura.replace("container:rcp-tela", "container:screen").replaceAll("rcp-tela", "screen");
    expect(limpar(CSS_DA_TELA)).toBe(limpar(moldura));
  });
});
