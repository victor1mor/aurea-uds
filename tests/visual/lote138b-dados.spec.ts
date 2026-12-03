// OS DADOS COM VIDA (o lote 138b, o 1.0-G, a onda 3; ADR-0096) — medido no navegador, com mouse de verdade, no banco
// `apps/keyboard-probe/dados.html`. Cada prova reprova com o pacote de antes (a 0.101.0): a linha da tabela e a da grade
// pulavam para o lugar novo, a pasta da árvore abria de uma vez e a seta girava no tempo comum, a linha pega da lista não
// crescia, a variação do número trocava seca e a novidade da linha do tempo aparecia pronta. E com "menos movimento", nada
// disso anda. O tempo do gráfico (a mola suave nas marcas do motor) é provado no `tests/unit/lote138b-dados.test.tsx`.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/dados.html";
const abrir = async (page: Page, reduzir = false) => {
  if (reduzir) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto(BANCO, {waitUntil: "networkidle"});
  await page.waitForTimeout(200);
};
/** Amostra uma leitura a cada quadro, por `ms`, a partir de agora. */
function porQuadro<T>(page: Page, ms: number, ler: string): Promise<T[]> {
  return page.evaluate(([ms, ler]) => new Promise<T[]>((ok) => {
    const f = new Function(`return (${ler})`) as () => T; const v: T[] = []; const t0 = performance.now();
    const passo = () => { v.push(f()); performance.now() - t0 < Number(ms) ? requestAnimationFrame(passo) : ok(v); };
    requestAnimationFrame(passo);
  }), [String(ms), ler] as const);
}
const distintos = (v: unknown[]) => new Set(v.map((x) => JSON.stringify(x))).size;
const em = (teste: string, sel: string) => `document.querySelector('[data-teste="${teste}"] ${sel}')`;
// o deslocamento que a linha tem AGORA, em relação ao lugar dela (o que a mola anda; parado, 0)
const DESLOCAMENTO = (teste: string, sel: string) =>
  `(() => { const e = ${em(teste, sel)}; const m = new DOMMatrix(getComputedStyle(e).transform); return Math.round(m.m42); })()`;
const OPACIDADE = (teste: string, sel: string) => `(() => { const e = ${em(teste, sel)}; return e ? Number(getComputedStyle(e).opacity).toFixed(2) : "-"; })()`;
const clicar = async (page: Page, teste: string, sel: string) => {
  const alvo = page.locator(`[data-teste="${teste}"] ${sel}`).first();
  await alvo.scrollIntoViewIfNeeded();
  const b = await alvo.boundingBox();
  await page.mouse.click(b!.x + b!.width / 2, b!.y + b!.height / 2);
};

test.describe("lote 138b · os dados com vida", () => {
  test("a tabela: ao reordenar, a linha desliza do lugar de antes até o novo", async ({page}) => {
    await abrir(page);
    // "Ruler" é a 4ª pelo nome e a 1ª pelo preço: sobe três linhas
    const leituras = porQuadro<number>(page, 700, DESLOCAMENTO("tabela", 'tr[data-nome="Ruler"]'));
    await clicar(page, "por-preco", "");
    const v = await leituras;
    expect(Math.max(...v), "a linha parte de onde estava (abaixo)").toBeGreaterThan(20);
    expect(distintos(v), "anda quadro a quadro").toBeGreaterThan(5);
    expect(v.at(-1), "e assenta no lugar novo").toBe(0);
  });

  test("a grade: ao ordenar pelo cabeçalho, as linhas deslizam", async ({page}) => {
    await abrir(page);
    const leituras = porQuadro<number[]>(page, 700,
      `[...document.querySelectorAll('[data-teste="grade"] tbody tr')].map((e) => Math.round(new DOMMatrix(getComputedStyle(e).transform).m42))`);
    await clicar(page, "grade", 'th:nth-child(2) button');
    const v = await leituras;
    expect(v.some((l) => l.some((d) => d !== 0)), "alguma linha anda").toBe(true);
    expect(distintos(v)).toBeGreaterThan(5);
    expect(v.at(-1)!.every((d) => d === 0), "e todas assentam").toBe(true);
  });

  test("a árvore: a pasta abre e os arquivos chegam um depois do outro; a seta gira com a mola firme", async ({page}) => {
    await abrir(page);
    const duracao = await page.evaluate(() => getComputedStyle(document.querySelector('[data-teste="arvore"] .tree-twist')!).transitionDuration);
    expect(duracao, "a seta no tempo da mola firme").toBe("0.35s");
    const leituras = porQuadro<string[]>(page, 1300,
      `[...document.querySelectorAll('[data-teste="arvore"] [role=group] .tree-item')].map((e) => Number(getComputedStyle(e).opacity).toFixed(2))`);
    await clicar(page, "arvore", '[role=treeitem] .tree-twist');
    const v = await leituras;
    const comTres = v.filter((l) => l.length === 3);
    expect(comTres.length, "os três arquivos aparecem").toBeGreaterThan(0);
    // em algum quadro, o primeiro já está mais à vista que o último (a cascata)
    expect(comTres.some((l) => Number(l[0]) > Number(l[2])), "um depois do outro").toBe(true);
    expect(comTres.at(-1), "e todos assentam").toEqual(["1.00", "1.00", "1.00"]);
  });

  test("a lista: a linha pega cresce um pouco, com a mola firme", async ({page}) => {
    await abrir(page);
    const item = page.locator('[data-teste="lista"] .sortable-item').first();
    expect(await item.evaluate((e) => getComputedStyle(e).transitionProperty)).toContain("scale");
    await item.evaluate((e) => e.setAttribute("data-grabbed", ""));
    await expect.poll(() => item.evaluate((e) => getComputedStyle(e).scale)).toBe("1.02");
  });

  test("o número: a variação nova entra do lado para onde o número andou", async ({page}) => {
    await abrir(page);
    const leituras = porQuadro<number>(page, 900, `(() => { const e = ${em("kpi", ".kpi-trend")}; return Math.round(new DOMMatrix(getComputedStyle(e).transform).m42); })()`);
    await clicar(page, "proximo", "");
    const v = await leituras;
    expect(Math.min(...v), "desceu: a nova vem de cima").toBeLessThan(0);
    expect(v.at(-1)).toBe(0);
  });

  test("a linha do tempo: a novidade do topo chega aparecendo", async ({page}) => {
    await abrir(page);
    const leituras = porQuadro<string>(page, 900, OPACIDADE("trilha", "li:first-child"));
    await clicar(page, "novidade", "");
    const v = await leituras;
    expect(v.some((o) => o !== "-" && Number(o) < 0.9), "começa apagada").toBe(true);
    expect(v.at(-1)).toBe("1.00");
  });

  test("com menos movimento, nada disso anda", async ({page}) => {
    await abrir(page, true);
    const tabela = porQuadro<number>(page, 400, DESLOCAMENTO("tabela", 'tr[data-nome="Ruler"]'));
    await clicar(page, "por-preco", "");
    expect(distintos(await tabela), "a tabela pula").toBe(1);
    const numero = porQuadro<number>(page, 400, `Math.round(new DOMMatrix(getComputedStyle(${em("kpi", ".kpi-trend")}).transform).m42)`);
    await clicar(page, "proximo", "");
    expect(distintos(await numero), "o número troca parado").toBe(1);
    const trilha = porQuadro<string>(page, 400, OPACIDADE("trilha", "li:first-child"));
    await clicar(page, "novidade", "");
    expect((await trilha).filter((o) => o !== "-").every((o) => o === "1.00"), "a novidade aparece pronta").toBe(true);
    const arvore = porQuadro<string[]>(page, 400,
      `[...document.querySelectorAll('[data-teste="arvore"] [role=group] .tree-item')].map((e) => Number(getComputedStyle(e).opacity).toFixed(2))`);
    await clicar(page, "arvore", '[role=treeitem] .tree-twist');
    expect((await arvore).flat().every((o) => o === "1.00"), "os arquivos aparecem prontos").toBe(true);
  });
});
