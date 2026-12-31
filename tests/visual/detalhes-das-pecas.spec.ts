import {expect, test, type Page} from "@playwright/test";
import {cores, contraste} from "./cor-desenhada.js";

// Item 27 da leva 7: sete defeitos pequenos. A barra do mês atual do KPI amarelo igual às outras em cinco marcas, a
// Textarea pequena mais alta que a média, a amostra branca que some no claro, o sol com duas cores, os links do Header no
// fim, o prefixo do InputGroup pequeno e o título do EmptyState que trocava de fonte.
const abrir = (page: Page, caso: string, extra = "") => page.goto(`/apps/keyboard-probe/out/pecas-leva7.html?caso=${caso}${extra}`, {waitUntil: "networkidle"});

for (const marca of ["", "ember", "magenta", "violet", "indigo", "cobalt", "lime"]) {
  for (const tema of ["light", "dark"]) {
    test(`no KPI amarelo, a barra do mês atual se separa das outras (${marca || "gold"}, ${tema})`, async ({page}) => {
      await abrir(page, "kpi-barras", `&tema=${tema}${marca ? `&marca=${marca}` : ""}`);
      const barras = page.locator('[data-caso="kpi-barras"] .kpi-bar-fill');
      const [outra, atual] = [await cores(barras.first()), await cores(barras.last())];
      expect(contraste(atual.fundo, outra.fundo), JSON.stringify({outra, atual})).toBeGreaterThanOrEqual(1.5);
    });
  }
}

test("a Textarea pequena é mais baixa que a média, e a grande é a mais alta", async ({page}) => {
  await abrir(page, "areas-de-texto");
  const [p, m, g] = await page.locator('[data-caso="areas-de-texto"] textarea').evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height));
  expect(p!).toBeLessThan(m!);
  expect(m!).toBeLessThan(g!);
});

test("no claro, a amostra branca se separa do fundo pela sombra, sem linha", async ({page}) => {
  await abrir(page, "amostras", "&tema=light");
  const amostra = page.locator('[data-caso="amostras"] .color-swatch').first();
  const caixa = (await amostra.boundingBox())!;
  const png = await page.screenshot({clip: {x: caixa.x - 2, y: caixa.y + caixa.height / 2, width: caixa.width + 4, height: 1}});
  const tom = await page.evaluate(async (b64) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = 1; const x = c.getContext("2d")!; x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, img.width, 1).data;
    return [d[0]!, d[4]!, d[(img.width - 1) * 4]!];
  }, png.toString("base64"));
  // O pixel logo fora do círculo, dos dois lados, escurece em relação ao branco: a sombra o desenha.
  expect(Math.min(...tom), JSON.stringify(tom)).toBeLessThanOrEqual(232);
  expect(await amostra.evaluate((a) => getComputedStyle(a).borderTopWidth)).toBe("0px");
});

for (const marca of ["", "ember", "violet"]) {
  test(`o sol do botão de tema e o da chave têm o mesmo amarelo (${marca || "gold"})`, async ({page}) => {
    await abrir(page, "sol", `&tema=dark${marca ? `&marca=${marca}` : ""}`);
    const botao = await page.locator('[data-caso="sol"] .theme-toggle-sun .icon').evaluate((e) => getComputedStyle(e).color);
    await page.locator('[data-caso="sol"] .theme-switch-option:has([value="light"])').click();
    const chave = await page.locator('[data-caso="sol"] .theme-switch-option:has([value="light"])').evaluate((e) => getComputedStyle(e).color);
    expect(botao).toBe(chave);
  });
}

test("no Header com os links no começo e sem ações, os links ficam ao lado da marca", async ({page}) => {
  await abrir(page, "cabecalho");
  const m = await page.locator('[data-caso="cabecalho"] header').evaluate((h) => ({
    marca: h.querySelector(".brand")!.getBoundingClientRect().right,
    links: h.querySelector(".topbar-nav")!.getBoundingClientRect().left,
  }));
  expect(m.links - m.marca, JSON.stringify(m)).toBeLessThanOrEqual(40);
});

test("no InputGroup, o prefixo tem a letra do campo nos três tamanhos", async ({page}) => {
  await abrir(page, "prefixo");
  const letras = await page.locator('[data-caso="prefixo"] .input-group').evaluateAll((gs) => gs.map((g) => [
    getComputedStyle(g.querySelector(".input-group-addon")!).fontSize, getComputedStyle(g.querySelector("input")!).fontSize,
  ]));
  expect(letras).toHaveLength(4); // os três tamanhos e o campo de senha
  for (const [prefixo, campo] of letras) expect(prefixo).toBe(campo);
});

test("no InputGroup pequeno, o desenho do prefixo tem a medida do olho da senha", async ({page}) => {
  await abrir(page, "prefixo");
  const larguras = await page.locator('[data-caso="prefixo"] .input-group').last().locator("svg").evaluateAll((ss) => ss.map((s) => s.getBoundingClientRect().width));
  expect(larguras).toEqual([16, 16]);
});

test("o título do EmptyState usa a mesma fonte como título e como parágrafo", async ({page}) => {
  await abrir(page, "vazio");
  const fontes = await page.locator('[data-caso="vazio"] .empty-title').evaluateAll((ts) => ts.map((t) => getComputedStyle(t).fontFamily));
  expect(fontes).toHaveLength(2);
  expect(fontes[1]).toBe(fontes[0]);
  expect(fontes[0]).toContain("Sora");
});
