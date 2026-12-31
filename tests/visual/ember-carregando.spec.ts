import {test, expect, type Page} from "@playwright/test";

// O item 31 medido no navegador: o que a tela pinta, nos temas, dentro de um pedaço com tema próprio e com o tema do sistema.
// Com o core e os tokens da 0.120.0, reprovam o escuro da Ember (esqueleto, trilho e círculo) e o gráfico de latência.
async function abrir(p: Page, baseURL: string | undefined, html: string) {
  await p.setViewportSize({width: 1280, height: 663});
  const url = `${baseURL}/__ember-carregando`;
  await p.route(url, (r) => r.fulfill({contentType: "text/html; charset=utf-8", body: html}));
  await p.goto(url, {waitUntil: "networkidle"});
}
const pagina = (atributos: string) => `<!doctype html><html ${atributos}><head><meta charset="utf-8">
  <link rel="stylesheet" href="/packages/core/dist/aurea.css"></head><body>
  <div class="skeleton" id="sk" style="width:200px;height:16px"></div>
  <div class="progress" id="pr" style="width:200px"><span style="width:40%"></span></div>
  <svg class="progress-circle" viewBox="0 0 36 36"><circle class="progress-circle-track" id="ci" cx="18" cy="18" r="15.9"></circle></svg>
  <figure class="health-latency"><svg viewBox="0 0 10 10"><path id="la" d="M0 0L10 10"/></svg></figure>
  <section data-theme="light"><div class="skeleton" id="dentro" style="width:200px;height:16px"></div></section>
  <i id="sh" style="background:var(--secondary-hover)"></i><i id="s3" style="background:var(--surface-3)"></i><i id="c2" style="background:var(--chart-2)"></i>
  </body></html>`;
const cor = (p: Page, id: string, prop = "background-color") => p.locator(`#${id}`).evaluate((el, q) => getComputedStyle(el).getPropertyValue(q), prop);

test("item 31 · Ember escura: esqueleto, trilho e círculo no `--secondary-hover`; a latência no `--chart-2`", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, pagina('data-theme="dark" data-brand="ember"'));
  const clara = await cor(p, "sh");
  expect(clara).not.toBe(await cor(p, "s3"));
  expect(await cor(p, "sk")).toBe(clara);
  expect(await cor(p, "pr")).toBe(clara);
  expect(await cor(p, "ci", "stroke")).toBe(clara);
  expect(await cor(p, "la", "stroke")).toBe(await cor(p, "c2"));
  // um pedaço claro dentro da página escura volta ao cinza de sempre
  const dentro = await p.locator("#dentro").evaluate((el) => [getComputedStyle(el).backgroundColor,
    getComputedStyle(el.parentElement!).getPropertyValue("--surface-3").trim()]);
  expect(dentro[0]).not.toBe(clara);
});

test("item 31 · Ember sem `data-theme`, no computador em escuro: o mesmo", async ({page: p, baseURL}) => {
  await p.emulateMedia({colorScheme: "dark"});
  await abrir(p, baseURL, pagina('data-brand="ember"'));
  expect(await cor(p, "sk")).toBe(await cor(p, "sh"));
});

for (const [nome, atributos] of [["Ember clara", 'data-theme="light" data-brand="ember"'], ["Gold escura", 'data-theme="dark"'], ["Gold clara", 'data-theme="light"']] as const) {
  test(`item 31 · ${nome}: o carregando continua como era`, async ({page: p, baseURL}) => {
    await abrir(p, baseURL, pagina(atributos));
    expect(await cor(p, "sk")).toBe(await cor(p, "s3"));
  });
}
