import {test, expect} from "@playwright/test";

// AS OITO TELAS DE OPERAÇÃO (V27-60, 30/12/2026): telas de produto, no mesmo molde das receitas. Antes, tinham sido apertadas
// para caber numa caixa de altura fixa que não existe mais: textos soltos, sem cartão, barra larga com um botão só, uma linha
// da tabela cortada e o controle deslizante do navegador no lugar do da Aurea.
// Provado contra o defeito: com o código de antes (`ed898938e`), reprovam.
const base = process.env.BASE_SITE ?? "";
const TELAS = ["run-session-panel", "review-compare", "resource-workbench", "analytics-workbench",
  "transaction-flow", "device-control", "media-library", "visual-builder"];

for (const tela of TELAS) {
  test(`${tela}: num cartão, sem nada cortado, sem barra larga e sem sobra de lado`, async ({page}) => {
    await page.setViewportSize({width: 1280, height: 900});
    await page.goto(`${base}/apps/catalog/block-${tela}.html`);
    const demo = page.locator(".demo").first();
    await expect(demo.locator(".rcp-tela > .card")).toBeVisible();
    await expect(demo.locator("input[type=range].range")).toHaveCount(0);
    await demo.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const achados = await demo.locator(".rcp-tela").evaluate(raiz => {
      const fora: string[] = [];
      for (const el of raiz.querySelectorAll<HTMLElement>("*")) {
        const e = getComputedStyle(el);
        // Uma caixa que rola ou esconde por dentro e tem mais altura do que mostra: linha cortada.
        if (/auto|scroll|hidden/.test(e.overflowY) && el.clientHeight > 8 && el.scrollHeight > el.clientHeight + 2
          && el.closest(".data-grid, .table-wrap, table")) fora.push(`cortado: ${el.className}`);
      }
      for (const barra of raiz.querySelectorAll<HTMLElement>("[role=toolbar]")) {
        const botoes = [...barra.querySelectorAll("button")].map(b => b.getBoundingClientRect());
        const usado = Math.max(...botoes.map(b => b.right)) - Math.min(...botoes.map(b => b.left));
        const sobra = barra.getBoundingClientRect().width - usado;
        if (sobra > 48) fora.push(`barra larga: ${barra.getAttribute("aria-label")} sobra ${Math.round(sobra)}`);
      }
      return fora;
    });
    expect(achados).toEqual([]);
    for (const largura of [390, 320]) {
      await page.setViewportSize({width: largura, height: 800});
      await page.waitForTimeout(300);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `sobra de lado a ${largura}`).toBeLessThanOrEqual(0);
    }
  });
}
