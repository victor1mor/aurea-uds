// A PÁGINA TOKENS DIZ E MOSTRA A VERDADE (item 46 dos consertos antes da 1.0): toda amostra de cor se vê nos dois temas e nas
// 13 marcas, as frases batem com o CSS publicado, os cantos se distinguem e o valor não some no celular.
import {expect, test, type Page} from "@playwright/test";

const SITE = "/apps/catalog";
const MARCAS = ["", "ember", "sun", "honey", "orange", "magenta", "violet", "indigo", "cobalt", "cyan", "turquoise", "emerald", "lime"];
const TEMAS = ["dark", "light"] as const;

async function abrir(page: Page, largura = 1280, altura = 3000) {
  await page.setViewportSize({width: largura, height: altura});
  await page.goto(`${SITE}/tokens.html`, {waitUntil: "networkidle"});
  // a barra presa sairia por cima das fotos das amostras
  await page.addStyleTag({content: ".tk-ferramentas{position:static!important}"});
}

// A marca no <html> e o tema das amostras (o "Values for" da própria página).
async function vestir(page: Page, marca: string, tema: string) {
  await page.evaluate(({marca, tema}) => {
    if (marca) document.documentElement.dataset.brand = marca; else delete document.documentElement.dataset.brand;
    document.documentElement.dataset.theme = tema;
    (document.querySelector(`[data-tk-tema="${tema}"]`) as HTMLElement).click();
  }, {marca, tema});
}

// Na foto da seção: para cada amostra, quanto o miolo dela difere do que se vê na borda de fora (a moldura ou o fundo).
async function contraste(page: Page, secao: string, amostra: string) {
  const onde = page.locator(secao);
  const caixas = await onde.evaluate((s, amostra) => {
    const base = s.getBoundingClientRect();
    return [...s.querySelectorAll(amostra)].map((el) => {
      const r = el.getBoundingClientRect();
      return {nome: el.closest("[data-tk],[data-tk-copia]")!.getAttribute("data-tk") ?? el.closest("[data-tk-copia]")!.getAttribute("data-tk-copia")!,
        x: r.left - base.left, y: r.top - base.top, l: r.width, a: r.height};
    });
  }, amostra);
  const foto = (await onde.screenshot({animations: "disabled", scale: "css"})).toString("base64");
  return page.evaluate(async ({foto, caixas}) => {
    // `Image` e `<canvas>` da página: nem todo WebKit tem `OffscreenCanvas`.
    const img = Object.assign(new Image(), {src: `data:image/png;base64,${foto}`});
    await img.decode();
    const c = Object.assign(document.createElement("canvas"), {width: img.width, height: img.height}).getContext("2d", {willReadFrequently: true})!;
    c.drawImage(img, 0, 0);
    return caixas.map(({nome, x, y, l, a}) => {
      const miolo = c.getImageData(Math.round(x + l / 2), Math.round(y + a / 2), 1, 1).data;
      // uma faixa que começa 4 antes da amostra e entra 10 nela, na metade de cima e de baixo (longe dos cantos)
      const faixa = c.getImageData(Math.max(0, Math.round(x) - 4), Math.round(y + a / 4), 14, Math.round(a / 2)).data;
      let maior = 0;
      for (let i = 0; i < faixa.length; i += 4) maior = Math.max(maior, ...[0, 1, 2].map((k) => Math.abs(faixa[i + k] - miolo[k])));
      return {nome, maior};
    });
  }, {foto, caixas});
}

test("toda amostra de cor se vê, nos dois temas e nas 13 marcas", async ({page}) => {
  test.setTimeout(180_000);
  await abrir(page);
  const somem: string[] = [];
  let vistas = 0;
  for (const marca of MARCAS) for (const tema of TEMAS) {
    await vestir(page, marca, tema);
    for (const [secao, amostra] of [["#color-roles", ".tk-amostra"], ["#status-scales", ".tk-amostra"], ["#brands", ".color-swatch"]]) {
      for (const r of await contraste(page, secao, amostra)) {
        vistas++;
        if (r.maior < 12) somem.push(`${marca || "gold"} ${tema} ${r.nome} (${r.maior})`);
      }
    }
  }
  expect(vistas).toBe(26 * (12 + 8 + 13));
  expect(somem).toEqual([]);
});

test("as frases das cores de estado e das marcas batem com o CSS, nas 13 marcas e nos dois temas", async ({page}) => {
  await abrir(page);
  await expect(page.locator("#status-scales .tk-texto")).toHaveText("Components paint text and icons with the -400 step, which changes between dark and light. Fills use --success, --warning, --destructive and --info: the same color in both themes, except --destructive in Ember.");
  await expect(page.locator("#brands .tk-texto")).toHaveText("Every brand redefines the primary color and the roles built on it. Most keep Aurea's neutrals and status colors: Ember brings its own of both, and Orange changes the warning color. Press one to copy its data-brand.");

  const FUNDOS = ["success", "warning", "destructive", "info"];
  const LETRAS = ["success-400", "warning-400", "danger-400", "info-400"];
  const NEUTROS = ["background", "card", "foreground", "secondary", "muted-foreground"];
  const lido: Record<string, Record<string, string>> = {};
  for (const marca of MARCAS) for (const tema of TEMAS) {
    await vestir(page, marca, tema);
    lido[`${marca || "gold"} ${tema}`] = await page.locator("[data-tk-escopo]").evaluate((el, nomes) =>
      Object.fromEntries(nomes.map((n) => [n, getComputedStyle(el).getPropertyValue(`--${n}`).trim()])), [...FUNDOS, ...LETRAS, ...NEUTROS, "primary"]);
  }
  for (const marca of MARCAS.map((m) => m || "gold")) {
    const d = lido[`${marca} dark`], l = lido[`${marca} light`];
    for (const n of LETRAS) expect(d[n], `${marca}: --${n} muda entre os temas`).not.toBe(l[n]);
    expect(FUNDOS.filter((n) => d[n] !== l[n]), `${marca}: fundos que mudam por tema`).toEqual(marca === "ember" ? ["destructive"] : []);
    const difere = (nomes: string[]) => TEMAS.flatMap((t) => nomes.filter((n) => lido[`${marca} ${t}`][n] !== lido[`gold ${t}`][n]));
    expect(difere(NEUTROS).length > 0, `${marca}: neutros próprios`).toBe(marca === "ember");
    if (marca !== "ember") expect([...new Set(difere([...FUNDOS, ...LETRAS]))].sort(), `${marca}: cores de estado próprias`)
      .toEqual(marca === "orange" ? ["warning", "warning-400"] : []);
    else expect(difere(LETRAS).length).toBeGreaterThan(0);
    if (marca !== "gold") expect(d.primary, `${marca}: a cor principal é dela`).not.toBe(lido["gold dark"].primary);
  }
});

for (const largura of [1280, 390]) {
  test(`a ${largura}: os cantos se distinguem, o valor aparece e nenhum nome quebra no meio`, async ({page}) => {
    await abrir(page, largura, 900);
    // 32 só deixa de ser cápsula numa amostra com mais de 64 de alto
    const raios = await page.locator(".tk-raio").evaluateAll((els) => els.map((e) => [e.getBoundingClientRect().width, e.getBoundingClientRect().height]));
    expect(raios).toHaveLength(7);
    for (const [l, a] of raios) { expect(a).toBeGreaterThanOrEqual(88); expect(l).toBeGreaterThanOrEqual(a); }

    const sem = await page.locator("[data-tk-valor]").evaluateAll((els) =>
      els.filter((e) => !e.getClientRects().length || !e.textContent).map((e) => (e as HTMLElement).dataset.tkValor));
    expect(sem).toEqual([]);

    // Quebra de linha só depois de espaço, hífen, vírgula, parêntese ou barra, ou antes do hífen ("warning" / "-800").
    // O valor das fontes fica fora: a lista de reserva ("…,monospace") não tem onde quebrar.
    const partidos = await page.locator(".tk-nome, .tk-camada code, .tk-valor:not([data-tk-valor^='font-'])").evaluateAll((els) => els.flatMap((e) => {
      const andar = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      const r = document.createRange();
      let texto = "", topo: number | null = null;
      const q: string[] = [];
      for (let n = andar.nextNode(); n; n = andar.nextNode()) {
        for (let i = 0; i < n.textContent!.length; i++) {
          r.setStart(n, i); r.setEnd(n, i + 1);
          const t = r.getClientRects()[0]?.top;
          const letra = n.textContent![i];
          if (t !== undefined && topo !== null && t - topo > 4 && !/[-\s(,/]/.test(texto.at(-1)!) && letra !== "-") q.push(`${texto}|${letra}`);
          if (t !== undefined) topo = t;
          texto += letra;
        }
      }
      return q;
    }));
    expect(partidos).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

test("copiar, buscar e trocar o tema das amostras continuam valendo", async ({page, context, browserName}) => {
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await abrir(page, 390, 900);
  await page.locator('.tk[data-tk="card"]').click();
  await expect(page.locator("[data-tk-estado]")).toHaveText(/var\(--card\)/);
  await page.locator('.tk-linha[data-tk="space-4"]').click();
  await expect(page.locator("[data-tk-estado]")).toHaveText(/var\(--space-4\)/);
  await page.locator('[data-tk-tema="light"]').click();
  await expect(page.locator('.tk[data-tk="card"] .tk-valor')).toHaveText("#ffffff");
  await page.getByRole("searchbox", {name: "Find a token"}).fill("warning-foreground");
  await expect(page.locator('[data-tk="warning-foreground"]')).toBeVisible();
  await expect(page.locator('.tk-linha[data-tk="space-4"]')).toBeHidden();
  // A lista completa acha o que as partes não mostram, e a mensagem conta cada nome uma vez.
  await page.getByRole("searchbox", {name: "Find a token"}).fill("space-4");
  await expect(page.locator("[data-tk-estado]")).toHaveText("1 token match “space-4”.");
});
