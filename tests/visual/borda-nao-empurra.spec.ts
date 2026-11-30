import {test, expect, type Page} from "@playwright/test";

// Lote 126 · A BORDA NÃO EMPURRA. A borda transparente do "sem linha" (ADR-0072) somava 1 ao recheio: o texto do campo a
// 13 da beirada (o token manda 12), o item do menu a 21 (o comentário prometia 20), a janelinha a 17 (16). A borda fica
// (o foco e o erro pintam nela), e o recheio desconta a espessura. Medido na folha publicada, no navegador; cada prova
// reprova a folha da 0.88.0. O nativo se prova em `tests/unit/borda-nao-empurra.test.tsx` e na página dele, aqui.

async function abrir(p: Page, baseURL: string | undefined, nome: string, corpo: string) {
  const url = `${baseURL}/__lote126-${nome}`;
  await p.route(url, r => r.fulfill({contentType: "text/html; charset=utf-8",
    body: `<!doctype html><html data-theme="light"><head>
      <link rel="stylesheet" href="/packages/fonts/dist/fonts.css">
      <link rel="stylesheet" href="/packages/core/dist/aurea.css"></head>
      <body style="padding:40px">${corpo}</body></html>`}));
  await p.goto(url, {waitUntil: "networkidle"});
}

// Onde o conteúdo começa, contado da beirada de fora da peça: a borda mais o recheio do começo.
const inicio = (p: Page, sel: string) => p.$eval(sel, (n) => {
  const cs = getComputedStyle(n);
  return parseFloat(cs.borderInlineStartWidth) + parseFloat(cs.paddingInlineStart);
});
const deCima = (p: Page, sel: string) => p.$eval(sel, (n) => {
  const cs = getComputedStyle(n);
  return parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop);
});

test("o campo: o texto a 12 da beirada (16 no grande), e a borda continua lá", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "campo", `
    <input class="input" id="md"><input class="input input-sm" id="sm"><input class="input input-lg" id="lg">
    <textarea class="textarea" id="ta"></textarea><button class="select select-trigger" id="se">Alfa</button>`);
  expect(await inicio(p, "#md")).toBe(12);
  expect(await inicio(p, "#sm")).toBe(12);
  expect(await inicio(p, "#lg")).toBe(16);
  expect(await inicio(p, "#ta")).toBe(12);
  expect(await deCima(p, "#ta")).toBe(8);
  expect(await inicio(p, "#se")).toBe(12);
  // A borda NÃO saiu: o foco e o erro pintam nela (ADR-0059, ADR-0094).
  expect(await p.$eval("#md", (n) => getComputedStyle(n).borderInlineStartWidth)).toBe("1px");
});

test("o grupo: a lupa a 12 da beirada, e o texto a 12 da lupa (como antes)", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "grupo", `
    <div class="input-group search-field" id="g" style="width:320px">
      <span class="input-group-addon input-group-addon-start input-group-addon-inline" id="a"><svg width="16" height="16" id="lupa"></svg></span>
      <input class="input" id="i">
    </div>
    <div class="input-group" id="g2" style="width:320px"><input class="input" id="i2"></div>`);
  const [g, lupa, i] = await Promise.all(["#g", "#lupa", "#i"].map((s) => p.$eval(s, (n) => n.getBoundingClientRect().toJSON())));
  expect(lupa.left - g.left).toBe(12);
  // O texto encosta no fim do adorno, que tem 8 depois da lupa na busca (a referência: `ms-3` na lupa, `ps-2` no campo).
  expect(i.left + (await inicio(p, "#i")) - lupa.right).toBe(8);
  // Sem adorno, o campo de dentro encosta na borda do grupo: o texto a 12.
  const [g2, i2] = await Promise.all(["#g2", "#i2"].map((s) => p.$eval(s, (n) => n.getBoundingClientRect().toJSON())));
  expect(i2.left - g2.left + (await inicio(p, "#i2"))).toBe(12);
});

test("o menu: o texto do item a 20 da beirada; a janelinha a 16", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "menu", `
    <div class="menu" id="m" style="position:static"><div class="menu-item" id="mi">Duplicate</div></div>
    <div class="popover" id="po" style="position:static"><div id="pc">Filters</div></div>`);
  const [m, mi] = await Promise.all(["#m", "#mi"].map((s) => p.$eval(s, (n) => n.getBoundingClientRect().toJSON())));
  expect(mi.left - m.left + (await inicio(p, "#mi"))).toBe(20);
  const [po, pc] = await Promise.all(["#po", "#pc"].map((s) => p.$eval(s, (n) => n.getBoundingClientRect().toJSON())));
  expect(pc.left - po.left).toBe(16);
  expect(pc.top - po.top).toBe(16);
});

test("o campo do nativo (no site): o texto a 12 da beirada", async ({page: p, baseURL}) => {
  await p.goto(`${baseURL}/apps/catalog/native-input.html`, {waitUntil: "networkidle"});
  const campo = p.locator(".nativo-previa input").first();
  await expect(campo).toBeVisible();
  expect(await campo.evaluate((n) => {
    const cs = getComputedStyle(n);
    return parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
  })).toBe(12);
});
