import {expect, test, type Page} from "@playwright/test";

// Item 23 da leva 7: em espaço estreito, texto por cima de texto e valor partido. MemoryLedger, InterAgentMessage,
// DataList, MediaPlayer, MultiCombobox e KPI. O que não cabe desce; o número não se parte nem sai da peça.
const abrir = (page: Page, caso: string) => page.goto(`/apps/keyboard-probe/out/pecas-leva7.html?caso=${caso}`, {waitUntil: "networkidle"});

/** Os pares de textos desenhados que se cobrem, dentro de um elemento. */
const cobertos = (page: Page, seletor: string) => page.locator(seletor).evaluateAll((raizes) => raizes.flatMap((raiz) => {
  const caixas: Array<[string, DOMRect]> = [];
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, (n) => (n.textContent!.trim() && !n.parentElement!.closest(".sr-only") ? 1 : 3));
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const r = document.createRange(); r.selectNodeContents(n);
    for (const c of r.getClientRects()) if (c.width > 1) caixas.push([n.textContent!.trim(), c]);
  }
  const par: string[] = [];
  for (const [i, [a, x]] of caixas.entries()) for (const [b, y] of caixas.slice(i + 1))
    if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2) par.push(`${a} × ${b}`);
  return par;
}));

test("no registro de memória e no recado entre agentes, nenhum texto cobre outro", async ({page}) => {
  await abrir(page, "memoria,recado");
  expect(await cobertos(page, '[data-caso="memoria"] .memory-entry')).toEqual([]);
  expect(await cobertos(page, '[data-caso="recado"] .agent-message')).toEqual([]);
});

test("na DataList estreita, o valor em dinheiro não se parte no meio", async ({page}) => {
  await abrir(page, "dados");
  const linhas = await page.locator('[data-caso="dados"] dd').evaluateAll((dds) => dds.map((dd) => {
    const r = document.createRange(); r.selectNodeContents(dd);
    // As linhas de um número partido: cada pedaço, num topo diferente.
    return {texto: dd.textContent, linhas: new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size};
  }));
  // O valor pode ir para duas linhas no espaço entre "USD" e o número, nunca no meio do número.
  for (const l of linhas) expect(l.linhas, String(l.texto)).toBeLessThanOrEqual(2);
  const partidos = await page.locator('[data-caso="dados"] dd').evaluateAll((dds) => dds.flatMap((dd) => {
    const no = dd.firstChild!; const t = no.textContent!; const numero = /[\d.]+$/.exec(t)!;
    const r = document.createRange(); r.setStart(no, numero.index); r.setEnd(no, t.length);
    return r.getClientRects().length > 1 ? [t] : [];
  }));
  expect(partidos).toEqual([]);
});

for (const caso of ["audio", "audio-receita", "audio-baixo"]) {
  test(`no tocador de áudio, o nome não fica atrás dos controles (${caso})`, async ({page}) => {
    await abrir(page, caso);
    const m = await page.locator(`[data-caso="${caso}"] .media-player`).evaluate((tocador) => {
      const controles = tocador.querySelector(".media-controls")!.getBoundingClientRect();
      const caixa = tocador.getBoundingClientRect();
      const vistos = [...tocador.querySelectorAll(".media-placeholder strong, .media-placeholder span, .media-placeholder .icon")]
        .filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden")
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0);
      return {
        cobertos: vistos.filter((r) => r.bottom - controles.top > 1).length,
        cortados: vistos.filter((r) => r.top < caixa.top - 1).length,
        controlesDentro: controles.top >= caixa.top - 1 && controles.bottom <= caixa.bottom + 1,
        vistos: vistos.length,
      };
    });
    expect(m.cobertos).toBe(0);
    expect(m.cortados).toBe(0);
    expect(m.controlesDentro).toBe(true);
    expect(m.vistos, "o desenho, o nome e o episódio aparecem os três").toBe(3);
  });
}

test("no tocador estreito, o controle de volume desce em vez de sair cortado", async ({page}) => {
  await abrir(page, "audio-baixo");
  const fora = await page.locator('[data-caso="audio-baixo"] .media-player').evaluate((t) => {
    const caixa = t.getBoundingClientRect();
    return [...t.querySelectorAll(".media-control, .media-volume, .media-time")].filter((e) => {
      const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > caixa.right + 0.5 || r.left < caixa.left - 0.5);
    }).map((e) => e.className);
  });
  expect(fora).toEqual([]);
});

test("o campo de várias fichas encolhe até a largura da grade", async ({page}) => {
  await abrir(page, "multi");
  const m = await page.locator('[data-caso="multi"]').evaluate((c) => ({
    lugar: c.getBoundingClientRect().width,
    campo: c.querySelector(".combobox-multi")!.getBoundingClientRect().width,
  }));
  expect(m.campo).toBeLessThanOrEqual(m.lugar + 0.5);
});

for (const caso of ["kpi-moeda", "kpi-grade"]) {
  test(`o número do KPI fica dentro do cartão, numa linha só (${caso})`, async ({page}) => {
    await abrir(page, caso);
    const cartoes = await page.locator(`[data-caso="${caso}"] .kpi`).evaluateAll((ks) => ks.map((k) => {
      const caixa = k.getBoundingClientRect(), r = document.createRange();
      // Só o TEXTO: a seleção de um elemento traz também a caixa dele, e a conta de linhas sairia errada.
      const w = document.createTreeWalker(k.querySelector(":scope > strong")!, NodeFilter.SHOW_TEXT);
      const textos: DOMRect[] = [];
      for (let n = w.nextNode(); n; n = w.nextNode()) { r.selectNodeContents(n); textos.push(...[...r.getClientRects()].filter((c) => c.width > 0)); }
      return {
        vaza: Math.max(...textos.map((c) => c.right)) - caixa.right,
        linhas: new Set(textos.map((c) => Math.round(c.top))).size,
        letra: parseFloat(getComputedStyle(k.querySelector(":scope > strong > *") ?? k.querySelector(":scope > strong")!).fontSize),
      };
    }));
    expect(cartoes).toHaveLength(2);
    for (const k of cartoes) {
      expect(k.vaza, JSON.stringify(k)).toBeLessThanOrEqual(0);
      expect(k.linhas).toBe(1);
      expect(k.letra).toBeGreaterThanOrEqual(14);
    }
  });
}

test("num cartão com espaço, o número do KPI continua em 30, também numa fileira que se ajusta ao conteúdo", async ({page}) => {
  await abrir(page, "kpi-fila");
  const letras = await page.locator('[data-caso="kpi-fila"] .kpi > strong').evaluateAll((ss) => ss.map((s) => {
    const alvo = s.firstElementChild ?? s;
    return parseFloat(getComputedStyle(alvo).fontSize);
  }));
  expect(letras).toEqual([30, 30]);
});
