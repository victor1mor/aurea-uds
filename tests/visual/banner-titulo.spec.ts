import {expect, test} from "@playwright/test";

// Item 17 da leva 7: o `Banner` colava o título no texto ("SavedYour changes are live."). O título vai na linha dele,
// como no `Alert`; o negrito que é do CORPO continua na linha do texto.
const BANCO = "/apps/keyboard-probe/out/pecas-leva7.html?caso=banner";

test("o título do Banner fica na linha dele, acima do texto", async ({page}) => {
  await page.goto(BANCO);
  const medidas = await page.locator('[data-caso="banner"] .banner').evaluateAll((faixas) => faixas.slice(0, 2).map((faixa) => {
    const titulo = faixa.querySelector("strong")!;
    const texto = document.createRange();
    texto.selectNode(titulo.nextSibling!);
    return {titulo: titulo.getBoundingClientRect().bottom, texto: texto.getBoundingClientRect().top};
  }));
  expect(medidas).toHaveLength(2);
  for (const m of medidas) expect(m.texto, "o texto começa embaixo do título").toBeGreaterThanOrEqual(m.titulo - 1);
});

test("o negrito do corpo, sem título, continua no meio da frase", async ({page}) => {
  await page.goto(BANCO);
  const m = await page.locator('[data-caso="banner"] .banner').nth(2).evaluate((faixa) => {
    const negrito = faixa.querySelector("strong")!;
    const antes = document.createRange();
    antes.selectNode(negrito.previousSibling!);
    return {antes: antes.getBoundingClientRect(), negrito: negrito.getBoundingClientRect()};
  });
  expect(Math.abs(m.negrito.top - m.antes.top)).toBeLessThan(3);
});
