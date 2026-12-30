import {expect, test, type Page} from "@playwright/test";

// Item 24 da leva 7: peças em pé com a forma errada. As Tabs viravam um ovo, o botão do Slider de cor saía quebrado e os
// botões de um grupo da Toolbar ficavam deitados.
const abrir = (page: Page, caso: string) => page.goto(`/apps/keyboard-probe/out/pecas-leva7.html?caso=${caso}`, {waitUntil: "networkidle"});

test("as Tabs em pé têm o canto de painel, e a aba escolhida fica dentro", async ({page}) => {
  await abrir(page, "abas-em-pe");
  const m = await page.locator('[data-caso="abas-em-pe"] .tabs').evaluate((lista) => {
    const caixa = lista.getBoundingClientRect(), canto = parseFloat(getComputedStyle(lista).borderTopLeftRadius);
    const aba = lista.querySelector<HTMLElement>("[data-active]")!.getBoundingClientRect();
    return {canto, largura: caixa.width, altura: caixa.height, dentro: aba.left >= caixa.left && aba.right <= caixa.right && aba.top >= caixa.top && aba.bottom <= caixa.bottom};
  });
  // Um painel, e não uma cápsula: o canto é uma fração da caixa (a `Toolbar` em pé usa o mesmo).
  expect(m.canto, JSON.stringify(m)).toBeLessThan(m.largura / 3);
  expect(m.dentro).toBe(true);
});

test("no Slider de cor em pé, a cor fica no meio do botão redondo, como deitado", async ({page}) => {
  await abrir(page, "slider-em-pe");
  const medidas = await page.locator('[data-caso="slider-em-pe"] .slider-color .slider-thumb').evaluateAll((botoes) => botoes.map((b) => {
    const s = getComputedStyle(b, "::after"), botao = b.getBoundingClientRect();
    return {botao: [Math.round(botao.width), Math.round(botao.height)], miolo: [s.width, s.height], esquerda: s.left, topo: s.top, direita: s.right, baixo: s.bottom};
  }));
  expect(medidas.length).toBeGreaterThan(0);
  for (const m of medidas) {
    expect(m.botao).toEqual([16, 16]);
    expect(m.miolo, JSON.stringify(m)).toEqual(["10px", "10px"]);
    expect([m.esquerda, m.topo, m.direita, m.baixo]).toEqual(["3px", "3px", "3px", "3px"]);
  }
});

test("na Toolbar em pé, os botões de um grupo ficam um embaixo do outro", async ({page}) => {
  await abrir(page, "barra-em-pe");
  const botoes = await page.locator('[data-caso="barra-em-pe"] .toolbar[data-orientation="vertical"] .toolbar-group > *').evaluateAll((bs) => bs.map((b) => {
    const r = b.getBoundingClientRect(); return {esquerda: Math.round(r.left), topo: Math.round(r.top), base: Math.round(r.bottom)};
  }));
  expect(botoes.length).toBeGreaterThan(1);
  for (const [i, b] of botoes.slice(1).entries()) {
    expect(b.topo, JSON.stringify(botoes)).toBeGreaterThanOrEqual(botoes[i]!.base);
    expect(b.esquerda).toBe(botoes[0]!.esquerda);
  }
});
