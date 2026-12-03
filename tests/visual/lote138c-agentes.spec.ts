// OS AGENTES COM VIDA (o lote 138c, o 1.0-G, a onda 3; ADR-0096) — medido no navegador, com mouse de verdade, no banco
// `apps/keyboard-probe/agentes.html`. Cada prova reprova com o pacote de antes: o estado trocava seco, a tarefa nova e o
// passo novo apareciam prontos, a decisão trocava os botões de uma vez, o evento novo e a memória nova surgiam parados, as
// barras pulavam para a largura nova, o número do uso e do gasto trocava seco, o filtro da memória fechava os vãos de uma
// vez e a seta do botão não inclinava. E com "menos movimento", nada disso anda.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/agentes.html";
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
const OPACIDADE = (teste: string, sel: string) =>
  `(() => { const e = ${em(teste, sel)}; return e ? Number(getComputedStyle(e).opacity).toFixed(2) : "-"; })()`;
const LARGURA = (teste: string, sel: string) => `Math.round(${em(teste, sel)}.getBoundingClientRect().width)`;
const ALTURA = (teste: string, sel: string) => `(() => { const e = ${em(teste, sel)}; return e ? Math.round(e.getBoundingClientRect().height) : -1; })()`;
const clicar = async (page: Page, teste: string) => {
  const alvo = page.locator(`[data-teste="${teste}"]`).first();
  await alvo.scrollIntoViewIfNeeded();
  const b = await alvo.boundingBox();
  await page.mouse.click(b!.x + b!.width / 2, b!.y + b!.height / 2);
};

test.describe("lote 138c · os agentes com vida", () => {
  test("o estado do agente: o rótulo novo sobe aparecendo e a largura acompanha", async ({page}) => {
    await abrir(page);
    const op = porQuadro<string>(page, 900, OPACIDADE("estado", ".status-label"));
    const w = porQuadro<number>(page, 900, LARGURA("estado", ".status"));
    await clicar(page, "estado-troca");
    const [vo, vw] = [await op, await w];
    expect(vo.some((o) => Number(o) < 0.9), "o rótulo novo começa apagado").toBe(true);
    expect(vo.at(-1)).toBe("1.00");
    expect(distintos(vw), "a largura anda quadro a quadro").toBeGreaterThan(4);
  });

  test("a fila: a tarefa nova abre a altura e acende o fundo uma vez", async ({page}) => {
    await abrir(page);
    const acendeu = page.evaluate(() => new Promise<boolean>((ok) => {
      const raiz = document.querySelector('[data-teste="fila"]')!;
      const obs = new MutationObserver(() => { if (raiz.querySelector(".task-item[data-arrived]")) { obs.disconnect(); ok(true); } });
      obs.observe(raiz, {subtree: true, childList: true, attributes: true}); setTimeout(() => ok(false), 1500);
    }));
    const h = porQuadro<number>(page, 900, ALTURA("fila", ".task-item:first-child"));
    await clicar(page, "fila-nova");
    const v = (await h).filter((x) => x >= 0);
    expect(Math.min(...v.slice(1)), "começa baixa").toBeLessThan(v.at(-1)! - 10);
    expect(distintos(v)).toBeGreaterThan(4);
    expect(await acendeu, "o fundo acende no tom dela").toBe(true);
    await expect(page.locator('[data-teste="fila"] .task-item[data-arrived]'), "e apaga").toHaveCount(0);
  });

  test("a execução: o passo novo abre a altura; o passo com corpo abre com a mola", async ({page}) => {
    await abrir(page);
    const h = porQuadro<number>(page, 900, ALTURA("execucao", ".invocation-step:nth-child(2)"));
    await clicar(page, "execucao-passo");
    const v = (await h).filter((x) => x >= 0);
    expect(distintos(v), "o passo novo cresce quadro a quadro").toBeGreaterThan(4);
    const hd = porQuadro<number>(page, 900, ALTURA("execucao", ".invocation-step:first-child details"));
    await page.locator('[data-teste="execucao"] summary').first().click();
    const vd = await hd;
    expect(distintos(vd), "o detalhe abre quadro a quadro").toBeGreaterThan(4);
  });

  test("a aprovação: decidido, o resultado sobe aparecendo", async ({page}) => {
    await abrir(page);
    const op = porQuadro<string>(page, 900, OPACIDADE("aprovacao", ".alert"));
    await page.locator('[data-teste="aprovacao"] .approval-actions .btn-primary').click();
    const v = (await op).filter((o) => o !== "-");
    expect(v.some((o) => Number(o) < 0.9), "começa apagado").toBe(true);
    expect(v.at(-1)).toBe("1.00");
  });

  test("os eventos: o novo sobe aparecendo", async ({page}) => {
    await abrir(page);
    const op = porQuadro<string>(page, 900, OPACIDADE("eventos", ".event-item:nth-child(3)"));
    await clicar(page, "eventos-novo");
    const v = (await op).filter((o) => o !== "-");
    expect(v.some((o) => Number(o) < 0.9)).toBe(true);
    expect(v.at(-1)).toBe("1.00");
  });

  test("as barras: a do rastro, a do uso e a do gasto andam até a largura nova", async ({page}) => {
    await abrir(page);
    for (const [botao, teste, sel] of [["rastro-tempo", "rastro", ".trace-span:nth-child(2) .trace-bar"],
      ["uso-mais", "uso", ".model-usage-row:last-child .model-usage-bar"], ["gasto-mais", "gasto", ".cost-meter-bar"]] as const) {
      const w = porQuadro<number>(page, 1000, LARGURA(teste, sel));
      await clicar(page, botao);
      const v = await w;
      expect(distintos(v), `${teste}: anda quadro a quadro`).toBeGreaterThan(5);
    }
  });

  test("os números: o total do uso e o gasto rolam", async ({page}) => {
    await abrir(page);
    const rolou = page.evaluate(() => new Promise<boolean>((ok) => {
      const raiz = document.querySelector('[data-teste="gasto"]')!;
      const obs = new MutationObserver(() => { if (raiz.querySelector(".roll-number")) { obs.disconnect(); ok(true); } });
      obs.observe(raiz, {subtree: true, childList: true, attributes: true}); setTimeout(() => ok(false), 1500);
    }));
    await clicar(page, "gasto-mais");
    expect(await rolou, "o gasto vira rolos durante a troca").toBe(true);
    await expect(page.locator('[data-teste="gasto"] .roll-number')).toHaveCount(0);
  });

  test("a célula de saúde: o estado novo sobe aparecendo", async ({page}) => {
    await abrir(page);
    const op = porQuadro<string>(page, 900, OPACIDADE("saude", ".health-cell:first-child .status-label"));
    await clicar(page, "saude-troca");
    const v = await op;
    expect(v.some((o) => Number(o) < 0.9)).toBe(true);
    expect(v.at(-1)).toBe("1.00");
  });

  test("a memória: a nova sobe; o filtro fecha os vãos deslizando", async ({page}) => {
    await abrir(page);
    const op = porQuadro<string>(page, 900, OPACIDADE("memoria", ".memory-entry:first-child"));
    await clicar(page, "memoria-nova");
    expect((await op).some((o) => Number(o) < 0.9)).toBe(true);
    // depois do filtro, só as duas "semantic" ficam; a segunda sobe para fechar o vão
    const d = porQuadro<number>(page, 800, `Math.round(new DOMMatrix(getComputedStyle(${em("memoria", ".memory-entry:nth-child(2)")}).transform).m42)`);
    await clicar(page, "memoria-filtro");
    const v = await d;
    expect(Math.max(...v.map(Math.abs)), "parte de onde estava").toBeGreaterThan(10);
    expect(v.at(-1)).toBe(0);
  });

  test("a chamada: a seta do botão inclina com o mouse em cima; o código tem 6 de lado", async ({page}) => {
    await abrir(page);
    const seta = page.locator('[data-teste="chamada-botao"] > .icon:last-child');
    expect(await seta.evaluate((e) => getComputedStyle(e).rotate)).toBe("none");
    await page.locator('[data-teste="chamada-botao"]').hover();
    await expect.poll(() => seta.evaluate((e) => getComputedStyle(e).rotate)).toBe("-45deg");
    const recheio = await page.locator('[data-teste="chamada"] code').evaluate((e) => getComputedStyle(e).paddingInlineStart);
    expect(recheio).toBe("6px");
  });

  test("com menos movimento, nada disso anda", async ({page}) => {
    await abrir(page, true);
    const w = porQuadro<number>(page, 500, LARGURA("gasto", ".cost-meter-bar"));
    await clicar(page, "gasto-mais");
    expect(distintos(await w), "a barra pula").toBeLessThanOrEqual(2);
    const op = porQuadro<string>(page, 500, OPACIDADE("eventos", ".event-item:nth-child(3)"));
    await clicar(page, "eventos-novo");
    expect((await op).filter((o) => o !== "-").every((o) => o === "1.00"), "o evento aparece pronto").toBe(true);
    const h = porQuadro<number>(page, 500, ALTURA("fila", ".task-item:first-child"));
    await clicar(page, "fila-nova");
    expect(distintos((await h).filter((x) => x >= 0)), "a tarefa aparece pronta").toBeLessThanOrEqual(2);
  });
});
