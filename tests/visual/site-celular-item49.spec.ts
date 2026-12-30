import {expect, test} from "@playwright/test";
import {abrir} from "./abrir-pagina";

// O SITE NO CELULAR (item 49 da prontidão da 1.0, 30/12/2026): nome de peça partido no meio da palavra ("DropdownMe / nu"), dica da
// busca cortada em sete páginas, a amostra de letra em "One l…" e as duas bolinhas de cor sem dizer de que tema são.
test.use({viewport: {width: 390, height: 844}});

for (const pagina of ["components", "native"]) {
  test(`${pagina}: nenhum nome de peça parte no meio da palavra`, async ({page}) => {
    await abrir(page, `/apps/catalog/${pagina}.html`);
    const partidos = await page.locator(".cat-nome").evaluateAll((nomes) => nomes.filter((n) => (n as HTMLElement).offsetParent).flatMap((n) => {
      // Cada pedaço entre dois pontos de quebra cabe numa linha só.
      return [...n.childNodes].filter((t) => t.nodeType === 3).filter((t) => { const r = document.createRange(); r.selectNodeContents(t); return r.getClientRects().length > 1; }).map(() => n.textContent);
    }));
    expect(partidos).toEqual([]);
  });
}

for (const largura of [390, 1280]) {
  test(`a dica da busca cabe inteira, a ${largura}`, async ({page}) => {
    await page.setViewportSize({width: largura, height: 844});
    const cortadas: string[] = [];
    for (const p of ["components", "native", "blocks", "patterns", "recipes", "releases", "tokens"]) {
      await abrir(page, `/apps/catalog/${p}.html`);
      const sobra = await page.locator("main input[placeholder^='Find a']").first().evaluate((i: HTMLInputElement) => {
        const cs = getComputedStyle(i), g = document.createElement("canvas").getContext("2d")!;
        g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        return i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - g.measureText(i.placeholder).width;
      });
      if (sobra < 0) cortadas.push(`${p}: ${Math.round(sobra)}`);
    }
    expect(cortadas).toEqual([]);
  });
  test(`o comando de instalar de cada pacote se lê inteiro, a ${largura}`, async ({page}) => {
    await page.setViewportSize({width: largura, height: 844});
    await abrir(page, "/apps/catalog/getting-started.html");
    const cortados = await page.locator(".intro-instalar code").evaluateAll((L) => L.filter((c) => c.scrollWidth > c.clientWidth).map((c) => `${c.textContent} ${c.scrollWidth}>${c.clientWidth}`));
    expect(cortados).toEqual([]);
  });
}

test("tokens: a amostra de letra não termina em reticências", async ({page}) => {
  await abrir(page, "/apps/catalog/tokens.html");
  expect(await page.locator(".tk-letra").evaluateAll((L) => L.filter((c) => c.scrollWidth > c.clientWidth).length)).toBe(0);
});

test("cores: cada bolinha diz de que tema é", async ({page}) => {
  await abrir(page, "/apps/catalog/docs-colors.html");
  const linha = page.locator("button.co-papel").first();
  await expect(linha.locator(".co-amostra-tema")).toHaveText(["Light", "Dark"]);
  await expect(linha.locator(".co-amostra-tema").first()).toBeVisible();
  await page.setViewportSize({width: 1280, height: 844});
  await expect(linha.locator(".co-amostra-tema").first()).toBeHidden();
});

test("o Início: o primeiro conteúdo começa antes do fim da segunda tela", async ({page}) => {
  await abrir(page, "/apps/catalog/index.html");
  const alto = await page.locator(".inicio-palco").evaluate((e) => e.getBoundingClientRect().bottom + scrollY);
  expect(alto).toBeLessThan(844 * 1.6);
});
