import {expect, test} from "@playwright/test";

// Item 22 da leva 7: no `ModelUsage`, cada linha tinha a sua grade, e as barras começavam em 188, 195 e 204 no mesmo
// cartão; na `TraceTimeline`, o recuo do passo de dentro encolhia a trilha, e o mesmo instante caía em pontos diferentes.
// Barras que se comparam começam no mesmo ponto e têm o mesmo comprimento de trilha.
const trilhas = (page: import("@playwright/test").Page, seletor: string) => page.locator(seletor).evaluateAll((els) =>
  els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)]; }));

for (const largura of [640, 360]) {
  test(`as trilhas do ModelUsage e da TraceTimeline são uma coluna só (${largura})`, async ({page}) => {
    await page.setViewportSize({width: largura + 48, height: 900});
    await page.goto("/apps/keyboard-probe/out/pecas-leva7.html?caso=uso,rastro", {waitUntil: "networkidle"});
    for (const seletor of ['[data-caso="uso"] .model-usage-track', '[data-caso="rastro"] .trace-track']) {
      const t = await trilhas(page, seletor);
      expect(t.length).toBeGreaterThan(2);
      expect(new Set(t.map((x) => x.join())).size, `${seletor}: ${JSON.stringify(t)}`).toBe(1);
      expect(t[0]![1], "a trilha não some").toBeGreaterThan(100);
    }
  });
}

test("o passo de dentro continua recuado, pelo nome", async ({page}) => {
  await page.goto("/apps/keyboard-probe/out/pecas-leva7.html?caso=rastro", {waitUntil: "networkidle"});
  const inicios = await page.locator('[data-caso="rastro"] .trace-label').evaluateAll((els) => els.map((e) => {
    const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().left;
  }));
  expect(inicios[1]! - inicios[0]!).toBeCloseTo(12, 0);
  expect(inicios[3]! - inicios[0]!).toBeCloseTo(36, 0);
});
