import {test, expect, type Page} from "@playwright/test";

// A CAIXA QUE ACENDE COM A PÁGINA NA TELA (lote 141, 03/12/2026). As caixas de exemplo do site acendem (a parte viva troca
// o desenho pronto pelo exemplo de verdade, `apps/catalog/live/vivo.tsx`) quando chegam perto da tela. Quem chega a uma
// caixa de uma vez — pelo Tab, por um link, pela busca do navegador — está nela no instante da troca, e a troca fazia
// duas coisas erradas, medidas nos três navegadores:
//   · a página PULAVA (143 px na página do Button, com a caixa do mesmo tamanho antes e depois): o navegador segura a
//     rolagem por uma âncora no que está à vista, e a âncora era o desenho pronto que a troca tira da página;
//   · o FOCO caía no `<body>`: quem estava num botão do desenho pronto perdia o lugar, e no Firefox o Tab seguinte
//     recomeçava do topo.
// Eram a causa de duas provas que reprovavam às vezes na CI: o clique no "Expand code" do WebKit (a página pulava entre o
// apertar e o soltar do botão do mouse) e a guarda "o Tab não entrou nas prévias" do Firefox (o foco no `<body>`).
// Provado contra o defeito: com o `live.js` de antes, as duas reprovam nos três navegadores.

// Uma caixa longe do topo da página, que ainda não acendeu, e o primeiro botão do desenho pronto dela.
async function caixaApagada(page: Page, url: string) {
  await page.setViewportSize({width: 1280, height: 720});
  await page.goto(url);
  const i = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-vivo]")]
    .findIndex((c) => !c.dataset.ligada && c.checkVisibility() && c.querySelector("button, input")
      && c.getBoundingClientRect().top > innerHeight + 400));
  expect(i, "há uma caixa apagada longe do topo").toBeGreaterThanOrEqual(0);
  return page.locator("[data-vivo]").nth(i);
}

test("a página não pula quando uma caixa acende com ela na tela", async ({page}) => {
  const caixa = await caixaApagada(page, "/apps/catalog/button.html");
  // Rola de uma vez (o que a busca do navegador e o link fazem) até a caixa cortada no alto da tela — o começo dela acima
  // da borda, como quando se chega a um botão do pé dela — e anota onde ela ficou.
  const antes = await caixa.evaluate((c) => {
    scrollBy({top: c.getBoundingClientRect().top + 100, behavior: "instant"});
    return c.getBoundingClientRect().top;
  });
  expect(antes, "a caixa começa acima da borda de cima").toBeLessThan(0);
  await expect(caixa).toHaveAttribute("data-ligada", "sim");
  // Dois quadros: a âncora do navegador se acerta no desenho seguinte.
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
  const depois = await caixa.evaluate((c) => c.getBoundingClientRect().top);
  expect(Math.abs(depois - antes), "a caixa ficou onde estava na tela").toBeLessThanOrEqual(1);
});

test("o foco continua na mesma peça quando a caixa acende", async ({page}) => {
  const caixa = await caixaApagada(page, "/apps/catalog/checkbox.html");
  // O foco entra num controle do desenho pronto (como o Tab faz), e isso traz a caixa para a tela: ela acende.
  await caixa.evaluate((c) => c.querySelector<HTMLElement>("button, input")!.focus());
  await expect(caixa).toHaveAttribute("data-ligada", "sim");
  const r = await caixa.evaluate((c) => {
    const ativo = document.activeElement as HTMLElement;
    return {dentro: c.contains(ativo) && ativo !== c, mesma: c.querySelector("button, input") === ativo, quem: ativo.tagName};
  });
  expect(r.dentro, `o foco ficou na caixa (está em ${r.quem})`).toBe(true);
  expect(r.mesma, "na mesma peça do desenho pronto").toBe(true);
  // E o Tab seguinte continua de onde estava, dentro da caixa ou logo depois dela — não do topo da página.
  await page.keyboard.press("Tab");
  const seguiu = await caixa.evaluate((c) => {
    const a = document.activeElement!;
    return c.contains(a) || !!(c.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(seguiu, "o Tab seguiu de onde estava").toBe(true);
});
