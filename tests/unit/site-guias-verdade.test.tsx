// OS GUIAS DIZEM O QUE O CÓDIGO FAZ (item 90 da prontidão da 1.0): o campo com erro, a lista das linhas, o `Button`, o
// `Toggle`, a página Tokens, o tema e o movimento. Cada frase aqui era falsa em 30/12/2026.
import {readFileSync} from "node:fs";
import {describe, expect, test} from "vitest";

const ler = (p: string) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const doc = (n: string) => ler(`apps/catalog/content/docs/${n}.md`);

describe("os guias dizem o que o código faz", () => {
  test("o campo com erro: o fundo fica, a borda é vermelha", () => {
    const css = ler("packages/core/src/aurea.css");
    expect(css).toMatch(/\.input\[aria-invalid="true"\][^{]*\{[^}]*border-color:var\(--danger-400\)/);
    expect(doc("colors")).toContain("keeps its fill and gets a red border, `--danger-400`");
    expect(doc("colors")).not.toMatch(/--danger-bg`, and its focus|No red line is drawn/);
  });

  test("a dica é invertida: não é o `--popover`", () => {
    expect(ler("packages/core/src/aurea.css")).toContain(".tooltip:not(.chart-tooltip) { border-radius:var(--tooltip-radius); background:var(--foreground)");
    expect(doc("colors")).not.toContain("Menus, popovers and tooltips");
  });

  test("a lista das linhas mora numa página, e as outras apontam para ela", () => {
    const principios = doc("design-principles");
    for (const nome of ["outline", "`Header` with `tabs` and `divider`", "`Tabs variant=\"secondary\"`", "`ListBox`", "`Prose`",
      "`NotificationCenter`", "`Section variant=\"footer\"`", "mobile menu", "`dividers`", "invalid field", "data-contrast"]) {
      expect(principios, nome).toContain(nome);
    }
    for (const n of ["introduction", "colors", "styling"]) expect(doc(n), n).toContain("(./docs-design-principles.html)");
    for (const n of ["introduction", "colors", "styling", "design-principles"]) {
      expect(doc(n), n).not.toMatch(/only component with a border|one exception is the outline|Two lines remain|are the only lines/);
    }
  });

  test("o `Button` e o `Toggle`: nem peça que existe dita que não existe, nem opção que saiu", () => {
    const botao = ler("packages/contracts/registry/Button.json");
    expect(botao).not.toContain("no permission component");
    expect(botao).toContain("use AccessGate");
    expect(JSON.parse(ler("packages/contracts/registry/AccessGate.json")).platforms.web).toBe("stable");
    for (const f of ["Button", "IconButton"]) expect(ler(`packages/contracts/registry/${f}.json`), f).not.toContain("allowlist");
    expect(ler("apps/catalog/content/Toggle.mjs")).not.toMatch(/also accepts a `pressed` prop/);
  });

  test("a página Tokens lista todos os nomes do CSS dos tokens", () => {
    const css = ler("packages/tokens/dist/aurea.tokens.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const nomes = [...new Set([...css.matchAll(/--([\w-]+)\s*:/g)].map((m) => m[1]!))].sort();
    const pagina = new DOMParser().parseFromString(ler("apps/catalog/tokens.html"), "text/html");
    const listados = [...pagina.querySelectorAll("#all-tokens [data-tk]")].map((e) => e.getAttribute("data-tk")!).sort();
    expect(listados).toEqual(nomes);
    // As cores de estado: o fundo cheio e o -400, e não a escala que nenhuma regra lê.
    const estados = [...pagina.querySelectorAll("#status-scales [data-tk]")].map((e) => e.getAttribute("data-tk"));
    expect(estados).toEqual(["success", "success-400", "warning", "warning-400", "destructive", "danger-400", "info", "info-400"]);
  });

  test("o tema e o movimento sem promessa a mais", () => {
    const css = ler("packages/tokens/dist/aurea.tokens.css");
    const sombras = [...css.matchAll(/--shadow-sm:\s*([^;]+);/g)].map((m) => m[1]);
    expect(new Set(sombras).size).toBeGreaterThan(1);
    expect(doc("theming")).not.toContain("motion, shadows) is set once");
    expect(doc("theming")).toContain("data-contrast=\"high\"");
    expect(doc("design-principles")).not.toContain("the same name and the same values");
    expect(doc("animation")).not.toContain("All of it is plain CSS");
  });

  // ITEM 89: o Roadmap com o que foi decidido — o que já está pronto sai da fila, e nada de iPhone de verdade antes da 1.0.
  test("o Roadmap: o pronto em \"Already in place\", e a fila sem o que mudou", () => {
    const [antes, depois] = doc("roadmap").split("## Before 1.0") as [string, string];
    const fila = depois.split("## Decided not to build")[0]!;
    for (const feito of ["[Versioning](./docs-versioning.html)", "build provenance", "Every browser test runs in continuous integration", "iOS simulator"]) {
      expect(antes, feito).toContain(feito);
    }
    expect(fila).not.toMatch(/iPhone|written stability rule|continuous integration|proven origin|Finish the open requests/);
    expect(fila).toContain("Left for after `1.0`");
    const fora = ler("tests/visual/fora-da-ci.ts");
    expect(fora).toMatch(/FORA_DA_CI[^=]*=\s*\[\]/);
  });
  // ITEM 67: o toque de 44 vale para botões, navegação e, desde a 0.121.0 (o item 33), campos e opções de lista; caixa, rádio e
  // chave têm menos (decisão de 24/10). O site não promete 44 para tudo.
  test("o toque de 44: o site diz o que cresce e o que fica menor", () => {
    expect(doc("accessibility")).toContain("**Smaller than 44.** Checkboxes, radios and switches");
    expect(doc("accessibility")).not.toContain("44px targets on touch screens and on native");
    expect(doc("density")).not.toContain("never makes a target smaller than a finger");
    expect(doc("design-principles")).not.toContain("Touch targets are at least 44px.");
    expect(doc("introduction")).not.toContain("touch targets are at least 44px");
    for (const f of ["apps/catalog/site-b/paginas/inicio.mjs", "apps/catalog/site-b/paginas/tokens.mjs", "scripts/build-catalog.mjs"]) {
      expect(ler(f), f).not.toMatch(/Controls you can hit at 44|every control floors at the touch height|touch targets are at least 44px/);
    }
    // o motivo: a regra de toque da folha alcança os campos e as opções, e não a caixa, o rádio nem a chave
    const folha = ler("packages/core/src/aurea.css");
    const botoes = /@media \(pointer:coarse\) \{ \.btn:not[^\n]*/.exec(folha)![0], campos = /\.input,\.select,\.input-group,[^\n]*min-block-size:var\(--target-min\)/.exec(folha)![0];
    expect(campos).toContain(".list-box-item");
    expect(botoes + campos).not.toMatch(/\.checkbox|\.switch|\.radio/);
    expect(doc("density")).not.toMatch(/[Ff]orm fields[^.]*do not grow/);
  });
});
