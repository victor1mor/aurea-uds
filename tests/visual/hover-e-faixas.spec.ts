import {test, expect} from "@playwright/test";

// O LOTE 120b (29/11/2026) · os dois defeitos que só se veem no navegador (a prova de texto é a
// `tests/unit/hover-e-faixas.test.tsx`):
//   D5 · no celular (sem mouse: `hover:none`), o toque deixava o botão com a cor de "mouse em cima", presa. Agora o fundo
//        do botão sem fundo (`btn-ghost`) continua vazio depois do toque; com o mouse, ele continua acendendo.
//   D2 · numa largura quebrada (767,5: zoom ou tela de alta densidade), `max-width:47.9375em` e `min-width:48em` diziam
//        "não" os dois, e o topo do site misturava os dois arranjos. Agora `width < 48em` diz "sim": o arranjo do celular.
// Provado contra o defeito (29/11/2026): com o site do `main` em `5007b8b4`, as duas reprovam (o fundo pintado
// `rgb(235, 235, 237)` depois do toque; a chave de tema de três posições à vista em 767,5).
const SITE = process.env.SITE ?? "/apps/catalog";

test("D5: no celular, o toque não deixa o botão aceso", async ({browser}) => {
  const ctx = await browser.newContext({viewport: {width: 375, height: 760}, isMobile: true, hasTouch: true});
  const page = await ctx.newPage();
  await page.goto(`${SITE}/button.html`);
  expect(await page.evaluate(() => matchMedia("(hover: none)").matches)).toBe(true);
  const botao = page.locator("#preview .btn-ghost").first();
  await botao.scrollIntoViewIfNeeded();
  // O ponteiro em cima e o toque: num celular de verdade, o toque deixa a peça "em cima" até o próximo toque.
  await botao.hover();
  await botao.tap();
  expect(await botao.evaluate((b) => b.matches(":hover"))).toBe(true);
  await expect.poll(() => botao.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  await ctx.close();
});

test("D5: com o mouse, o botão continua acendendo", async ({page}) => {
  await page.goto(`${SITE}/button.html`);
  const botao = page.locator("#preview .btn-ghost").first();
  await botao.scrollIntoViewIfNeeded();
  await botao.hover();
  await expect.poll(() => botao.evaluate((b) => getComputedStyle(b).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
});

// O Chromium sem janela arredonda a largura de uma moldura para o número inteiro (767,5 vira 768): a meia unidade só
// aparece com o zoom do navegador, e é na bancada (o painel com zoom) que ela foi vista. Aqui, a prova é o que o navegador
// CARREGOU: nenhuma consulta das folhas do site pergunta `max-width` (a forma que deixa a fresta), e os dois lados da
// quebra continuam onde estavam — 767 no arranjo do celular, 768 no da tela larga.
for (const [largura, celular] of [[767, true], [768, false]] as const)
  test(`D2: em ${largura} o topo está no arranjo ${celular ? "do celular" : "da tela larga"}, sem consulta com max-width`, async ({page}) => {
    await page.setViewportSize({width: largura, height: 800});
    await page.goto(`${SITE}/button.html`);
    const leitura = await page.evaluate(() => {
      const comMax: string[] = [];
      const varre = (regras: CSSRuleList) => { for (const r of regras) {
        if (r instanceof CSSMediaRule || (typeof CSSContainerRule !== "undefined" && r instanceof CSSContainerRule)) {
          const c = r instanceof CSSMediaRule ? r.media.mediaText : (r as CSSContainerRule).conditionText;
          if (/max-(width|height|inline-size|block-size)\s*:/.test(c)) comMax.push(c);
        }
        if ("cssRules" in r && (r as CSSGroupingRule).cssRules) varre((r as CSSGroupingRule).cssRules);
      } };
      for (const s of document.styleSheets) { try { varre(s.cssRules); } catch { /* folha de outro endereço */ } }
      const ve = (s: string) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length > 0);
      return {comMax, chave: ve(".site-theme-switch"), celular: ve(".site-so-celular")};
    });
    expect(leitura.comMax).toEqual([]);
    expect(leitura.celular).toBe(celular);
    expect(leitura.chave).toBe(!celular);
  });
