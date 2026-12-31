// UMA IDEIA, UM DESENHO NO SITE (V27-58, a verificação de prontidão da 1.0). Lido na montagem do site:
//   · o código: o `CodeBlock` com a cabeça do arquivo, também nos hooks, no import das páginas de peça e no bloco aberto;
//   · o escolhido: a marca é cinza com o visto em todo lugar; nenhum botão ligado fica preto;
//   · abrir a página: o texto "Open …" com a seta para a direita; a seta para cima só no link que sai do site;
//   · o aviso: o ícone cheio do tom, sem ícone próprio da página.
import {describe, expect, test} from "vitest";
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";

const SITE = join(process.cwd(), "apps/catalog");
const pagina = (f: string) => new DOMParser().parseFromString(readFileSync(join(SITE, f), "utf8"), "text/html");
const textos = () => readdirSync(SITE).filter((f) => f.endsWith(".html")).map((f) => [f, readFileSync(join(SITE, f), "utf8")] as const);

describe("uma ideia, um desenho", () => {
  test("o código avulso é o bloco com a cabeça do arquivo, com cores", () => {
    for (const [arquivo, seletor] of [["hooks.html", ".hk-bloco > div"], ["button.html", ".usage-import"],
      ["recipe-support-service.html", ".usage-import"], ["blocks.html", ".blk-info .blk-usa > .code-block-wrap"]] as const) {
      const caixas = [...pagina(arquivo).querySelectorAll(seletor)];
      expect(caixas.length, arquivo).toBeGreaterThan(0);
      for (const c of caixas) expect(c.classList.contains("code-block-file"), `${arquivo} ${seletor}`).toBe(true);
    }
    expect(pagina("hooks.html").querySelector('.hk-bloco[data-language="tsx"] .tok-keyword')).not.toBeNull();
    expect(pagina("docs-theming.html").querySelector(".gs-codigo .tok-string")).not.toBeNull();
  });

  test("a marca escolhida é cinza com o visto, e nenhum botão ligado é preto", () => {
    const marcas = [...pagina("docs-theming.html").querySelectorAll(".th-marcas-botoes > button")];
    expect(marcas.length).toBe(13);
    for (const b of marcas) {
      expect(b.getAttribute("data-pressed-style")).toBe("neutral");
      expect(b.querySelector(".inicio-visto")).not.toBeNull();
    }
    for (const f of ["docs-theming.html", "docs-llms-txt.html"])
      expect(pagina(f).querySelectorAll('[data-pressed-style="contrast"]').length, f).toBe(0);
    // A marca padrão tem o mesmo nome no Início e no Theming.
    expect(pagina("index.html").querySelector(".inicio-marca")!.textContent).toBe("Gold");
    expect(marcas[0].textContent).toBe("Gold");
    // O menu do celular recebe a tinta de cada marca, para o visto se ver sobre a cor dela.
    const menu = JSON.parse(pagina("index.html").getElementById("site-theme-root")!.getAttribute("data-brands")!);
    expect(menu.length).toBe(13);
    for (const m of menu) expect(m.ink, m.label).toMatch(/^#[0-9a-f]{6}$/i);
  });

  test("a seta para cima e para a direita fica só no link que sai do site", () => {
    const de_dentro: string[] = [];
    // Cada pedaço começa num link e acaba no fechamento dele.
    for (const [f, html] of textos())
      for (const pedaco of html.split("<a ").slice(1)) {
        const link = pedaco.slice(0, pedaco.indexOf("</a>"));
        const href = /href="(\.\/[^"]*)"/.exec(link.slice(0, link.indexOf(">")));
        if (href && link.includes('#i-arrow-up-right"')) de_dentro.push(`${f} → ${href[1]}`);
      }
    expect(de_dentro).toEqual([]);
    expect(pagina("patterns.html").querySelector("a.pat-pagina")!.textContent).toMatch(/^Open the .+ page$/);
    expect(pagina("blocks.html").querySelector(".blk-botoes > a.site-abrir")!.textContent).toBe("Open the block page");
    expect(pagina("hooks.html").querySelector("a.hk-pagina.site-abrir")!.textContent).toBe("Open the hook page");
  }, 30000);

  test("todo aviso leva o ícone cheio do tom", () => {
    for (const f of ["getting-started.html", "docs-agents-md.html", "docs-llms-txt.html", "docs-quick-start.html", "docs-accessibility.html", "docs-rtl.html"]) {
      const avisos = [...pagina(f).querySelectorAll("main .alert")];
      expect(avisos.length, f).toBeGreaterThan(0);
      for (const a of avisos) {
        expect(a.classList.contains("alert-soft"), f).toBe(true);
        expect(a.querySelector(":scope > svg > use")!.getAttribute("href"), f).toMatch(/-fill$/);
      }
    }
  });
});
