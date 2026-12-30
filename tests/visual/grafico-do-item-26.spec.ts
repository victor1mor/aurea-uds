import {expect, test, type Page} from "@playwright/test";

// Item 26 da leva 7: o gráfico sem o eixo de valores perdia o primeiro mês, a legenda saía na ordem alfabética (ao
// contrário das barras) e a coluna sob o mouse ganhava uma linha em volta.
const abrir = (page: Page, caso: string) => page.goto(`/apps/keyboard-probe/out/pecas-leva7.html?caso=${caso}`, {waitUntil: "networkidle"});

test("sem o eixo de valores, o primeiro e o último mês aparecem", async ({page}) => {
  await abrir(page, "grafico-area");
  const ticks = page.locator('[data-caso="grafico-area"] .recharts-xAxis .recharts-cartesian-axis-tick-value, [data-caso="grafico-area"] .recharts-xAxis-tick-labels text');
  await expect(ticks.first()).toBeVisible();
  const nomes = await ticks.allTextContents();
  expect(nomes[0]).toBe("Jan");
  expect(nomes.at(-1)).toBe("Jun");
  // e nenhum dos dois é cortado: o desenho deixa passar o fio que sobra da borda (o motor mede a letra sem a folha)
  expect(await page.locator('[data-caso="grafico-area"] .recharts-surface').first().evaluate((s) => getComputedStyle(s).overflow)).toBe("visible");
});

test("a legenda sai na ordem das séries", async ({page}) => {
  await abrir(page, "grafico");
  await expect(page.locator('[data-caso="grafico"] .chart-legend li')).toHaveText(["Runs", "Errors"]);
});

test("a coluna sob o mouse é só o fundo, e o cursor de linha continua", async ({page}) => {
  await abrir(page, "grafico,grafico-area");
  await page.locator('[data-caso="grafico"] .recharts-surface').first().hover({position: {x: 120, y: 80}});
  const coluna = page.locator('[data-caso="grafico"] .chart-cursor').first();
  await expect(coluna).toBeVisible();
  expect(await coluna.evaluate((e) => getComputedStyle(e).stroke)).toBe("none");
  await page.locator('[data-caso="grafico-area"] .recharts-surface').first().hover({position: {x: 200, y: 80}});
  const linha = page.locator('[data-caso="grafico-area"] .chart-cursor').first();
  await expect(linha).toHaveCount(1); // a linha é reta: a caixa dela não tem largura, e a ferramenta a lê como escondida
  expect(await linha.evaluate((e) => getComputedStyle(e).stroke)).not.toBe("none");
});
