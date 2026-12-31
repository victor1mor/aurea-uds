import {test, expect, type Page} from "@playwright/test";

// DOIS DEFEITOS DAS PÁGINAS DO SITE (30/12/2026). Na Ember, a caixa de exemplo das páginas do celular saía com o fundo da
// Aurea Gold; e o `code` do texto das páginas (as tabelas do celular, a página de hooks) caía na monospace do navegador.
const tema = (page: Page, marca: string, nome: string) => page.evaluate(([m, t]) => {
  const raiz = document.documentElement;
  raiz.setAttribute("data-theme", t);
  if (m === "ember") raiz.setAttribute("data-brand", "ember"); else raiz.removeAttribute("data-brand");
}, [marca, nome]);

// A cor como o navegador a pinta: o nativo escreve em hex e a web em oklch.
const fundos = (page: Page) => page.evaluate(() => {
  const tela = document.createElement("canvas").getContext("2d", {willReadFrequently: true})!;
  const rgb = (cor: string) => { tela.fillStyle = cor; tela.fillRect(0, 0, 1, 1); return [...tela.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const marca = document.createElement("div");
  marca.style.background = "var(--background)";
  document.body.append(marca);
  const pagina = rgb(getComputedStyle(marca).backgroundColor);
  marca.remove();
  return {pagina, caixa: rgb(getComputedStyle(document.querySelector('.demo-panel[data-panel="preview"]')!).backgroundColor)};
});

for (const marca of ["gold", "ember"]) for (const nome of ["light", "dark"]) {
  test(`${marca}, ${nome}: a caixa das páginas do celular tem o fundo do app daquela marca`, async ({page}) => {
    await page.goto("/apps/catalog/native-field.html");
    await tema(page, marca, nome);
    await expect.poll(async () => {
      const {pagina, caixa} = await fundos(page);
      return Math.max(...pagina.map((v, i) => Math.abs(v - caixa[i])));
    }).toBeLessThanOrEqual(3);
  });
}

test("o code do texto das páginas usa a letra de código da Aurea", async ({page}) => {
  for (const pagina of ["native-button.html", "hooks.html"]) {
    await page.goto(`/apps/catalog/${pagina}`);
    const r = await page.evaluate(() => {
      // O do CodeBlock é da peça, e não do site.
      const todos = [...document.querySelectorAll(".content code")].filter((e) => !e.closest(".code-block"));
      return {quantos: todos.length, fora: todos.filter((e) => !getComputedStyle(e).fontFamily.includes("Plex Mono")).map((e) => e.textContent!.slice(0, 40))};
    });
    expect(r.quantos, pagina).toBeGreaterThan(2);
    expect(r.fora, pagina).toEqual([]);
  }
});
