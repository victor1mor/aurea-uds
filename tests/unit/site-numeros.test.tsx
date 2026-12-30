// OS NÚMEROS DO SITE BATEM ENTRE AS PÁGINAS (item 42 da prontidão da 1.0, decisão do Victor, 30/10/2026: *"Aceito tudo"*):
// um número só de componentes, saído do gerador; os hooks só na área Hooks, que diz o total; cada versão contada uma vez;
// e as frases de Princípios, RTL e Roadmap dizendo o que a página mostra. Lido nas páginas montadas, contra as fichas, o
// CHANGELOG, o CSS e os textos de `content/docs/`.
import {describe, expect, test} from "vitest";
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";

const raiz = process.cwd();
const ler = (...p: string[]) => readFileSync(join(raiz, ...p), "utf8");
const pagina = (f: string) => ler("apps/catalog", f);
const doHtml = (f: string) => new DOMParser().parseFromString(pagina(f), "text/html");
const numeros = (texto: string, re: RegExp) => [...texto.matchAll(re)].map((m) => Number(m[1]));

// ── a fonte da verdade ──
const fichas = readdirSync(join(raiz, "packages/contracts/registry")).filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(ler("packages/contracts/registry", f))).filter((f) => f.platforms?.web !== "n-a");
const componentes = fichas.filter((f) => f.kind !== "hook");
const hooks = fichas.filter((f) => f.kind === "hook");
const familias = new Set(componentes.map((f) => f.category)).size;
const versoes = [...ler("CHANGELOG.md").matchAll(/^## \[(\d+\.\d+\.\d+(?:-rc\.\d+)?)\] — \d{4}-\d{2}-\d{2}/gm)].map((m) => m[1]);
const POR_EXTENSO = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

describe("os componentes: um número só", () => {
  test("o STATE.md conta o mesmo que as fichas", () => {
    expect(Number(ler("STATE.md").match(/Componentes exportados por `@aurea-uds\/react` \| (\d+)/)![1])).toBe(componentes.length);
  });

  test("o Início diz o número e as famílias dos componentes", () => {
    expect(pagina("index.html")).toContain(`${componentes.length} components in ${familias} families.`);
  });

  test("Components mostra e conta só componentes: palco, famílias, cartões e contagem", () => {
    const doc = doHtml("components.html");
    expect(doc.querySelector(".cat-palco .intro-lede")!.textContent).toContain(`${componentes.length} components`);
    expect(doc.querySelector(".cat-numerao b")!.textContent).toBe(String(componentes.length));
    expect(doc.querySelector(".cat-palco")!.textContent).toContain(`${familias} families`);
    expect(doc.querySelectorAll(".cat-familia")).toHaveLength(familias);
    expect(doc.querySelector("[data-cat-mostrando]")!.parentElement!.textContent).toBe(`Showing ${componentes.length} of ${componentes.length}`);
    const porFamilia = numeros(doc.querySelector("main")!.innerHTML, /cat-familia-conta">(\d+) components?</g);
    expect(porFamilia.reduce((a, b) => a + b, 0)).toBe(componentes.length);
    const links = [...doc.querySelectorAll(".cat-familia a[href]")].map((a) => a.getAttribute("href"));
    for (const h of hooks) expect(links, h.name).not.toContain(`./${h.name.toLowerCase()}.html`);
  });

  test("a busca diz o mesmo número, e os hooks continuam nela", () => {
    const indice = JSON.parse(pagina("assets/search-index.js").replace(/^window\.AUREA_SEARCH = /, "").replace(/;\s*$/, ""));
    expect(indice.find((e: any) => e.label === "All Components").description).toContain(`${componentes.length} components`);
    expect(indice.filter((e: any) => e.group === "Hooks")).toHaveLength(hooks.length);
  });
});

describe("a área Hooks diz o total", () => {
  test("o palco, a lista dos outros e o texto copiado somam o total, sem dizer que hook não tem ficha", () => {
    const html = pagina("hooks.html");
    const doc = doHtml("hooks.html");
    expect(doc.querySelector(".hk-palco .intro-lede")!.textContent).toMatch(new RegExp(`^${hooks.length} public hooks\\.`));
    expect(doc.querySelector(".hk-palco .cat-numerao b")!.textContent).toBe(String(hooks.length));
    expect(JSON.parse(doc.querySelector("#page-markdown")!.textContent!)).toContain(`# Hooks\n\n${hooks.length} public hooks.`);
    expect(html).not.toMatch(/no registry card/);
    // os mostrados inteiros mais os de página própria fecham o total, e o título dos de fora diz quantos são
    const inteiros = doc.querySelectorAll(".hk-sec:not(#more)").length;
    const outros = doc.querySelectorAll("#more .hk-mais").length;
    expect(inteiros + outros).toBe(hooks.length);
    expect(doc.querySelector("#more-h")!.textContent!.toLowerCase()).toBe(`${POR_EXTENSO[outros]} more hooks`);
    expect(doc.querySelector(".cat-capsula")!.textContent).toBe(`${POR_EXTENSO[inteiros]} run on this page`);
  });
});

describe("as versões: cada uma uma vez", () => {
  const doc = () => doHtml("releases.html");

  test("cada versão do CHANGELOG tem uma linha só na lista", () => {
    const linhas = [...doc().querySelectorAll(".rel-linha .rel-pilula")].map((e) => e.textContent!.slice(1));
    expect(linhas.filter((v, i) => linhas.indexOf(v) !== i)).toEqual([]);
    expect([...linhas].sort()).toEqual([...versoes].sort());
  });

  test("o alto, a busca e a lateral contam o mesmo número", () => {
    const d = doc();
    expect(d.querySelector(".g1-capsula-num")!.textContent).toBe(String(versoes.length));
    expect(d.querySelector("[data-g1-mostrando]")!.parentElement!.textContent).toBe(`Showing ${versoes.length} of ${versoes.length}`);
    const lateral = (filtro: string) => Number(d.querySelector(`a[href="#filtro/${filtro}"] .site-conta`)!.textContent);
    expect(lateral("all")).toBe(versoes.length);
    const meses = [...d.querySelectorAll("[data-g1-grupo]")].map((g) => g.getAttribute("data-g1-filtro")!);
    for (const m of meses) {
      const n = d.querySelectorAll(`[data-g1-grupo][data-g1-filtro="${m}"] .rel-linha`).length;
      expect(lateral(m), m).toBe(n);
      expect(d.querySelector(`#m-${m} .g1-grupo-conta`)!.textContent, m).toBe(`${n} release${n > 1 ? "s" : ""}`);
    }
  });
});

describe("as frases dizem o que a página mostra", () => {
  test("Princípios: o número é o das regras da página, e o texto não diz outro", () => {
    const md = ler("apps/catalog/content/docs/design-principles.md");
    const n = md.slice(md.indexOf("## Core principles"), md.indexOf("## How the principles are kept")).match(/^### /gm)!.length;
    const doc = doHtml("docs-design-principles.html");
    expect(doc.querySelectorAll(".dp-regra-sec")).toHaveLength(n);
    expect(doc.querySelector(".gs-numerao")!.textContent).toBe(String(n));
    expect(doc.querySelector("main")!.textContent!.toLowerCase()).toContain(`the ${POR_EXTENSO[n]} rules`);
    for (const texto of [md, pagina("docs-design-principles.html")]) expect(texto).not.toMatch(/\bten (rules|principles)\b/i);
  });

  test("RTL: o número é o das regras com :dir(rtl) do CSS, e cada uma é citada", () => {
    const css = ler("packages/core/src/aurea.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const regras = css.match(/[^{}\n]*:dir\(rtl\)[^{}\n]*(?=\{)/g)!;
    const doc = doHtml("docs-rtl.html");
    const aviso = doc.querySelector("#known-limit")!.textContent!;
    expect(aviso.toLowerCase()).toContain(`${POR_EXTENSO[regras.length]} rules use :dir(rtl).`);
    const md = ler("apps/catalog/content/docs/rtl.md");
    expect(md).not.toMatch(/\b(six|eight)\b/i);
    const PECAS: Record<string, string> = {"badge": "Badge", "table": "Table", "avatar": "AvatarGroup", "select": "Select", "switch": "Switch"};
    for (const r of regras) {
      const peca = Object.entries(PECAS).find(([c]) => r.includes(`.${c}`));
      expect(peca, r).toBeDefined();
      expect(aviso, r).toContain(peca![1]);
      // a reserva que o texto promete
      expect(r, r).toContain(`[dir="rtl"]`);
    }
  });

  test("Roadmap: o número de passos é o dos passos desenhados", () => {
    const md = ler("apps/catalog/content/docs/roadmap.md");
    const passos = md.slice(md.indexOf("## Before 1.0"), md.indexOf("## Decided not to build")).match(/^\d+\. /gm)!.length;
    const doc = doHtml("docs-roadmap.html");
    expect(doc.querySelectorAll("[data-rm-texto]")).toHaveLength(passos);
    expect(doc.querySelector(".gs-numerao")!.textContent).toBe(String(passos));
    expect(doc.querySelector(".rm-caminho [role=list]")!.getAttribute("aria-label")).toBe(`The ${POR_EXTENSO[passos]} steps before 1.0`);
  });
});
