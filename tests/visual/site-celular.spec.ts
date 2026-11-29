import {test, expect, type Page} from "@playwright/test";
import {cantoContinuo} from "./canto";

// O ARRANJO DE DOCUMENTAÇÃO NO CELULAR E NO TABLET (lote U, 19/10/2026 — o Victor: "tudo como ela"), medido na página da
// documentação da referência a 375, 768 e 1100 e repetido aqui como número: o topo do celular em duas linhas, com os botões
// só de ícone e o da gaveta no fim; a gaveta pela direita, com a chave claro/escuro no alto; a barra do índice abaixo do
// topo até 1279, com a seção em vista; a lateral como coluna desde 768. E o "Copy Prompt" só nas páginas de começar.
// Provado contra o defeito (19/10/2026): contra o site do `main` de antes (`BASE_SITE=http://127.0.0.1:8128`), reprovam.
const base = process.env.BASE_SITE ?? "";
const abrir = async (page: Page, w: number, pagina = "button.html") => {
  await page.setViewportSize({width: w, height: 760});
  await page.goto(`${base}/apps/catalog/${pagina}`);
};
const caixa = (page: Page, sel: string) => page.locator(sel).first().evaluate((e) => {
  const b = e.getBoundingClientRect();
  return {x: b.left, y: b.top, w: b.width, h: b.height, direita: b.right, baixo: b.bottom};
});
const perto = (a: number, b: number, nome: string) => expect(Math.abs(a - b), `${nome}: ${a} (esperado ${b})`).toBeLessThanOrEqual(1);

// O SITE B (31/10/2026, ADR-0088): o topo do celular é a cápsula de 64, numa linha só — a lupa, a paleta e o botão da
// gaveta, como no desenho (o GitHub e a chave claro/escuro descem para a gaveta). ~~As duas linhas de 100 e os quatro
// botões do lote U~~ saíram com ele.
test("375: o topo numa linha só, a lupa no lugar da busca larga e o botão da gaveta por último, à direita", async ({page}) => {
  await abrir(page, 375);
  perto((await caixa(page, ".topbar-inner")).h, 64, "o topo: a cápsula de 64");
  await expect(page.locator(".site-search")).toBeHidden();
  await expect(page.getByRole("link", {name: "Search"})).toBeVisible();
  await expect(page.locator(".topbar .site-theme-switch")).toBeHidden();
  // O botão do menu (o item 10 do site B): o "Menu" vivo, no lugar do botão da gaveta do `AppShell`, que sai.
  await expect(page.locator(".topbar .nav-toggle")).toBeHidden();
  const gaveta = await caixa(page, ".topbar .site-menu-botao");
  perto(gaveta.direita, 375 - 16 - 10, "o botão do menu na ponta da cápsula");
  // Os botões numa linha só, da mesma altura.
  const linha = await page.locator(".topbar-inner > :not(.site-areas) :is(a.btn, button.btn), .topbar-inner > :is(a.btn, button.btn)").evaluateAll((l) =>
    l.filter((e) => e.getClientRects().length).map((e) => [Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().height)]));
  expect(linha.length).toBe(3);
  for (const [y, h] of linha) { expect(y).toBe(linha[0][0]); expect(h).toBe(linha[0][1]); }
  const pagina = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(pagina[0], "a página não rola de lado").toBeLessThanOrEqual(pagina[1]);
});

// A LUPA DO CELULAR (29/11/2026, o Victor na bancada do lote 120b: "o buscar fica oval ... e icone não centralizado"): era a
// cápsula de 38 × 44, com 13 de um lado e 7 do outro — o ícone 3 para a direita, também no toque, que alarga para 44. Agora é
// o círculo de 44 dos vizinhos, com o ícone no meio, com o mouse e com o dedo. Como a busca larga (`site-full-width.spec.ts`).
// Provado contra o defeito: com o site de antes, reprova nos dois (38 de largura; a lupa 3 para a direita).
const lupaDoCelular = (page: Page) => page.locator(".site-so-celular").first().evaluate((e) => {
  const q = e.getBoundingClientRect(), i = e.querySelector(".icon")!.getBoundingClientRect();
  const alvo = document.createElement("div"); alvo.style.cssText = "position:absolute;inline-size:var(--target-min)"; document.body.append(alvo);
  const t = alvo.getBoundingClientRect().width; alvo.remove();
  return {w: q.width, h: q.height, esq: i.left - q.left, dir: q.right - i.right, alvo: t};
});
test("375: a lupa do celular é um círculo de 44, com o ícone no meio", async ({page}) => {
  await abrir(page, 375);
  const m = await lupaDoCelular(page);
  expect([m.w, m.h]).toEqual([m.alvo, m.alvo]);
  expect(m.esq, "o ícone no meio").toBeCloseTo(m.dir, 0);
});
test("375 com toque: a lupa do celular continua com o ícone no meio", async ({browser, browserName}) => {
  test.skip(browserName !== "chromium", "só o Chromium simula o toque");
  const ctx = await browser.newContext({viewport: {width: 375, height: 760}, isMobile: true, hasTouch: true});
  const page = await ctx.newPage();
  await page.goto(`${base}/apps/catalog/button.html`);
  const m = await lupaDoCelular(page);
  expect([m.w, m.h]).toEqual([44, 44]);
  expect(m.esq, "o ícone no meio").toBeCloseTo(m.dir, 0);
  await ctx.close();
});

// Com o DEDO (ponteiro grosso), os botões sobem para os 44 de toque da Aurea e continuam numa linha, sem rolar de lado. Só
// no Chromium: é o único dos três que o Playwright faz se passar por celular com toque.
test("375 com toque: os botões com 44, numa linha, e a página não rola de lado", async ({browser, browserName}) => {
  test.skip(browserName !== "chromium", "só o Chromium simula o toque");
  const ctx = await browser.newContext({viewport: {width: 375, height: 760}, isMobile: true, hasTouch: true});
  const page = await ctx.newPage();
  await page.goto(`${base}/apps/catalog/button.html`);
  const linha = await page.locator(".topbar-inner > :not(.site-areas) :is(a.btn, button.btn), .topbar-inner > :is(a.btn, button.btn)").evaluateAll((l) =>
    l.filter((e) => e.getClientRects().length).map((e) => [Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().height)]));
  expect(linha.length).toBe(3);
  for (const [y, h] of linha) { expect(y).toBe(linha[0][0]); expect(h).toBe(44); }
  const pagina = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(pagina[0]).toBeLessThanOrEqual(pagina[1]);
  await ctx.close();
});

// ~~A gaveta abria pela direita, com a chave claro/escuro no alto.~~ O SITE B (o item 10, aprovado pela bancada em 01/11/2026):
// a folha que sobe de baixo (`Drawer side="bottom"`), encostada embaixo e de ponta a ponta, com o canto 32 em cima; a chave de
// tema com ícone, as áreas, e no fim a lista da área (trazida da lateral, que volta para ela ao fechar).
test("375: a folha do menu sobe de baixo, com a chave de tema e a lista da área", async ({page}) => {
  await abrir(page, 375);
  await page.getByRole("button", {name: "Menu", exact: true}).click();
  const folha = page.getByRole("dialog", {name: "Menu"});
  await expect(folha).toBeVisible();
  await expect.poll(async () => (await caixa(page, ".drawer-bottom")).baixo, {message: "encostada embaixo"}).toBeCloseTo(760, 0);
  const f = await caixa(page, ".drawer-bottom");
  perto(f.x, 0, "de ponta a ponta");
  perto(f.w, 375, "de ponta a ponta");
  expect(await folha.evaluate((e) => getComputedStyle(e).borderTopLeftRadius), "o canto da folha").toBe(await cantoContinuo(page, 32));
  await expect(folha.locator(".segmented-2xl"), "a chave de tema com ícone").toBeVisible();
  await expect(folha.locator('.nav-list-lg a[aria-current="page"]')).toContainText("Components");
  await expect(folha.locator(".site-menu-area .sidebar-nav")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(folha).toBeHidden();
  await expect(page.locator("#aurea-shell-nav .sidebar-nav"), "a lista volta para a lateral").toHaveCount(1);
});

// ~~Abaixo de 1280, a barra do índice mostrava a seção em vista e descia a lista (lote U).~~ No site B o índice sai abaixo de
// 1280, e a barra dele também (decisão do Victor, 31/10/2026: *"vamos deixar como você fez mesmo"* — a referência, a 1271,
// também tira o índice). De 768 a 1279 a lateral é coluna, com 268, sem o botão da gaveta; de 1280 para cima, o índice é
// coluna, com 236.
test("abaixo de 1280 o índice sai, e a barra dele também", async ({page}) => {
  for (const w of [375, 768, 1100, 1279]) {
    await abrir(page, w);
    await expect(page.locator(".docs-toc-bar"), `${w}: sem a barra do índice`).toBeHidden();
    await expect(page.locator(".app-shell-aside"), `${w}: sem o índice`).toBeHidden();
  }
});

// O BOTÃO MENU (o lote 118, 27/11/2026 — o Victor: "os itens do topo devem continuar no topo e não ir pra baixo"): abaixo de
// 1121, onde as abas das áreas não cabem na pílula, o topo mostra o Menu, que leva às áreas; de 1121 para cima, não. Antes,
// de 768 a 1120 as áreas desciam para a lateral, e o Menu não aparecia.
test("de 768 a 1279 a lateral é coluna, sem o botão da gaveta (o Menu só abaixo de 1121); de 1280 para cima, o índice é coluna", async ({page}) => {
  // A 768, 268 (a do desenho); de 1024 a 1279, 248 — a folha do site aperta a coluna (o índice + 8) para o texto caber.
  for (const [w, largura, menu] of [[768, 268, true], [1100, 248, true], [1121, 248, false]] as const) {
    await abrir(page, w);
    const lateral = await caixa(page, ".app-shell > .sidebar:not(.app-shell-aside)");
    perto(lateral.w, largura, `${w}: a lateral com ${largura}`);
    await expect(page.locator(".topbar .nav-toggle")).toBeHidden();
    if (menu) await expect(page.locator(".topbar .site-menu-botao"), `${w}: o Menu`).toBeVisible();
    else await expect(page.locator(".topbar .site-menu-botao"), `${w}: sem o Menu`).toBeHidden();
  }
  await abrir(page, 1280);
  await expect(page.locator(".docs-toc-bar")).toBeHidden();
  await expect(page.locator(".topbar .site-menu-botao"), "1280: sem o Menu").toBeHidden();
  perto((await caixa(page, ".app-shell-aside")).w, 236, "o índice com 236");
});

// O SITE B (o desenho aprovado em 26/10/2026): toda página da área Getting Started tem o Copy Prompt na abertura (a Theming
// inclusive); as outras áreas, não.
test("o Copy Prompt só nas páginas da área Getting Started, como no desenho B", async ({page}) => {
  for (const [pagina, tem] of [["getting-started.html", 1], ["docs-quick-start.html", 1], ["docs-theming.html", 1], ["button.html", 0], ["releases.html", 0]] as const) {
    await abrir(page, 1280, pagina);
    await expect(page.getByRole("button", {name: "Copy Prompt"}), pagina).toHaveCount(tem);
    await expect(page.getByRole("button", {name: "Copy Markdown"}), pagina).toHaveCount(1);
  }
});
