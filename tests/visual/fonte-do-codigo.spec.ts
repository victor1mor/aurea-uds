import {expect, test} from "@playwright/test";

// Item 19 da leva 7: o código saía na fonte do computador (Consolas no Windows). A caixa do bloco já pedia a IBM Plex
// Mono, mas o `<code>` de dentro tem a fonte do navegador; a prova olha o TEXTO de dentro, e não a caixa.
test("o texto de dentro do CodeBlock sai na IBM Plex Mono, em todas as formas", async ({page}) => {
  await page.goto("/apps/keyboard-probe/out/pecas-leva7.html?caso=codigo");
  const blocos = page.locator('[data-caso="codigo"] pre.code-block');
  await expect(blocos).toHaveCount(3);
  const fontes = await blocos.locator("code").evaluateAll((codigos) => codigos.map((c) => {
    const texto = document.createTreeWalker(c, NodeFilter.SHOW_TEXT).nextNode()!;
    const s = getComputedStyle(texto.parentElement!);
    return {familia: s.fontFamily, tamanho: s.fontSize, caixa: getComputedStyle(c.closest("pre")!).fontSize};
  }));
  for (const f of fontes) {
    expect(f.familia.split(",")[0]).toContain("IBM Plex Mono");
    expect(f.tamanho).toBe(f.caixa);
  }
});
