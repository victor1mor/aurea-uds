import {test, expect, type Browser, type Page} from "@playwright/test";
import {readdirSync, readFileSync} from "node:fs";

// O NOME DA PEÇA INTEIRO NO TÍTULO (item 34, verificação de prontidão da 1.0, 27/12/2026). O título das páginas partia no
// meio da palavra ("CloseButt / on", "IconButto / n", "DatePicke / r"): letra de até 60 numa coluna estreita, com
// `overflow-wrap:anywhere`. Agora a letra diminui pela largura da coluna (`cqi`) e, quando nem no mínimo cabe, o nome
// quebra só entre as palavras (o `<wbr>` antes de cada uma). O mesmo nos nomes dos cartões ("Previous", "Next" e
// "Related Components"), que partiam no tablet e no celular ("MediaPlay / erShell").
//
// A prova mede LETRA POR LETRA (`Range`): nenhuma linha termina dentro de uma palavra, e nenhuma letra passa do título.
// Provado contra o defeito (29/12/2026): com o `_grupo-1.css`, o `_grupo-1.mjs` e o `build-catalog.mjs` de antes (o `main`
// em 7fc561440), todas as medidas reprovam.
const SITE = process.env.SITE ?? "/apps/catalog";

// Toda página de peça (web e nativo), de hook, de padrão, de bloco, de receita e de versão: as que têm o nome no título.
const paginas = readdirSync("apps/catalog")
  .filter((f) => f.endsWith(".html") && /<header class="page-head[ "]/.test(readFileSync(`apps/catalog/${f}`, "utf8")))
  .sort();

// O que parte no meio da palavra: a linha muda entre duas letras que não são espaço, traço nem a fronteira de duas
// palavras do nome ("Close|Button", "OTP|Field").
const partidos = (p: Page) => p.evaluate(async () => {
  // A letra só é pedida quando a página se arruma: arrumar ANTES de esperar, senão se mede a letra de reserva.
  document.querySelector("h1")!.getBoundingClientRect();
  await document.fonts.ready;
  const medir = (el: Element) => {
    // O espaço no fim da linha some da medida (largura 0): ele se anota na letra seguinte, e não se mede.
    const letras: {ch: string; espaco: boolean; topo: number; base: number; dir: number}[] = [];
    const andar = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let espaco = false;
    for (let no = andar.nextNode() as Text | null; no; no = andar.nextNode() as Text | null) {
      for (let i = 0; i < no.data.length; i++) {
        if (/\s/.test(no.data[i])) { espaco = true; continue; }
        const faixa = document.createRange();
        faixa.setStart(no, i);
        faixa.setEnd(no, i + 1);
        const c = faixa.getClientRects()[0];
        if (!c) continue;
        letras.push({ch: no.data[i], espaco, topo: c.top, base: c.bottom, dir: c.right});
        espaco = false;
      }
    }
    const erros: string[] = [];
    // O nome no cartão é caixa em linha ou bloco; a borda do que o contém é a dele.
    const borda = (getComputedStyle(el).display === "inline" ? el.parentElement! : el).getBoundingClientRect().right;
    letras.forEach((b, i) => {
      if (b.dir > borda + 1) erros.push(`"${b.ch}" passa ${Math.round(b.dir - borda)} do nome`);
      const a = letras[i - 1];
      if (!a || b.topo <= (a.topo + a.base) / 2) return;
      const depois = letras[i + 1]?.ch ?? "";
      const entrePalavras = b.espaco || /[\-/]/.test(a.ch) || (/[a-z0-9]/.test(a.ch) && /[A-Z]/.test(b.ch))
        || (/[A-Z]/.test(a.ch) && /[A-Z]/.test(b.ch) && /[a-z]/.test(depois));
      if (!entrePalavras) erros.push(`parte entre "${a.ch}" e "${b.ch}"`);
    });
    return erros.length ? `${el.textContent}: ${erros.join(", ")}` : null;
  };
  return [...document.querySelectorAll("h1, .g1-pn strong, .pn-nome strong, .comp-rel-nome")]
    .filter((e) => e.getClientRects().length).map(medir).filter(Boolean).join(" · ") || null;
});

// Uma página só, trocando de endereço; aba nova a cada doze (o guia das sessões). O título é HTML parado: os arquivos do
// JavaScript ficam de fora, e a rodada cabe no tempo.
async function varrer(browser: Browser, largura: number, letra: number, lista: string[]) {
  const falhas: string[] = [];
  let p: Page | null = null;
  for (const [n, f] of lista.entries()) {
    if (n % 12 === 0) {
      await p?.context().close();
      const ctx = await browser.newContext({viewport: {width: largura, height: 663}, reducedMotion: "reduce"});
      p = await ctx.newPage();
      await p.route("**/*.js", (r) => r.abort());
      await p.route("**/embeds/**", (r) => r.abort());
      // a letra do navegador (a configuração da pessoa, que também move os pontos de quebra em `em`)
      if (letra !== 16) await (await ctx.newCDPSession(p)).send("Page.setFontSizes", {fontSizes: {standard: letra, fixed: 26}});
    }
    await p!.goto(`${SITE}/${f}`);
    const erro = await partidos(p!);
    if (erro) falhas.push(`${f} — ${erro}`);
  }
  await p?.context().close();
  return falhas;
}

// Em quatro partes: cada uma cabe no tempo de um teste, e a CI as divide entre as máquinas.
const PARTES = 4;
const parte = (i: number) => paginas.filter((_, n) => n % PARTES === i);

test("há páginas para medir", () => {
  expect(paginas.length).toBeGreaterThan(500);
});

// 1280 (a tela do Victor), 768 (o tablet, onde os cartões partiam), 1920 e o celular com a letra a 200%.
for (const [largura, letra] of [[1280, 16], [768, 16], [1920, 16], [320, 32]] as const) {
  for (let i = 0; i < PARTES; i++) {
    test(`nenhum nome parte no meio da palavra, a ${largura}${letra > 16 ? " com a letra a 200%" : ""} (parte ${i + 1})`,
      async ({browser, browserName}) => {
        test.skip(letra !== 16 && browserName !== "chromium", "a letra do navegador se muda pelo CDP, que é do Chromium");
        test.setTimeout(600_000);
        const falhas = await varrer(browser, largura, letra, parte(i));
        expect(falhas, `${falhas.length} páginas:\n${falhas.join("\n")}`).toEqual([]);
      });
  }
}

test("o nome é lido inteiro, uma vez, e copiar dá o nome sem espaço nem traço", async ({page, context, browserName}) => {
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({width: 320, height: 663});
  // (nome, página): um do palco, um que quebra em duas linhas, um de hook e um do celular.
  for (const [nome, f] of [["CloseButton", "closebutton.html"], ["CommandPaletteShell", "commandpaletteshell.html"],
    ["useResponsiveValue", "useresponsivevalue.html"], ["SegmentedControl", "native-segmentedcontrol.html"]]) {
    await page.goto(`${SITE}/${f}`);
    const titulo = page.getByRole("heading", {level: 1});
    await expect(titulo, f).toHaveCount(1);
    await expect(titulo, f).toHaveAccessibleName(nome);
    await expect(titulo, f).toHaveText(nome);
    await titulo.evaluate((h) => getSelection()!.selectAllChildren(h));
    expect(await page.evaluate(() => getSelection()!.toString()), f).toBe(nome);
    if (browserName !== "chromium") continue;
    await page.keyboard.press("ControlOrMeta+c");
    expect(await page.evaluate(() => navigator.clipboard.readText()), f).toBe(nome);
  }
});

// O nome cabe numa linha sempre que dá com a letra de 30 ou mais, e o título curto fica do tamanho de sempre (60 em tela larga, 36 no celular).
test("o nome fica numa linha só, e o título curto continua do tamanho de hoje", async ({page}) => {
  const titulo = () => page.locator(".page-head h1").evaluate(async (h) => {
    await document.fonts.ready;
    const e = getComputedStyle(h);
    return {letra: parseFloat(e.fontSize), linhas: Math.round(h.getBoundingClientRect().height / parseFloat(e.fontSize))};
  });
  for (const [largura, letra] of [[1280, 51.2], [1920, 60], [390, 36]]) {
    await page.setViewportSize({width: largura, height: 663});
    await page.goto(`${SITE}/button.html`);
    const curto = await titulo();
    expect(curto.letra, `Button a ${largura}`).toBeCloseTo(letra, 1);
    expect(curto.linhas).toBe(1);
  }
  // A 1280, a coluna tem 271: o nome de peça cabe numa linha, com a letra entre 30 e a cheia. O mais longo, que só caberia com 24,
  // fica em DUAS linhas com 30 (a escolha do Victor na bancada, 29/12/2026).
  await page.setViewportSize({width: 1280, height: 663});
  for (const f of ["closebutton.html", "iconbutton.html", "datepicker.html", "commandpaletteshell.html"]) {
    await page.goto(`${SITE}/${f}`);
    const t = await titulo();
    expect(t.linhas, f).toBe(f === "commandpaletteshell.html" ? 2 : 1);
    expect(t.letra, f).toBeGreaterThanOrEqual(29.9);
    expect(t.letra, f).toBeLessThan(51.2);
  }
  // No tablet, os cartões "Previous" e "Next" ficam um embaixo do outro: o nome inteiro numa linha, no tamanho de sempre.
  await page.setViewportSize({width: 768, height: 663});
  await page.goto(`${SITE}/mediaplayer.html`);
  const cartoes = await page.locator(".g1-pn strong").evaluateAll(async (nomes) => {
    await document.fonts.ready;
    // linhas pela altura: o nome é um item de grade, e `getClientRects` dá sempre uma caixa só
    return nomes.map((n) => {
      const letra = parseFloat(getComputedStyle(n).fontSize);
      return [n.textContent, Math.floor(n.getBoundingClientRect().height / letra), letra];
    });
  });
  expect(cartoes).toEqual([["MediaEmbed", 1, 20], ["MediaPlayerShell", 1, 20]]);
});
