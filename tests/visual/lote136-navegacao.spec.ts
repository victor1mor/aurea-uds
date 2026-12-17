// A NAVEGAÇÃO COM VIDA (o lote 136, o 1.0-G, a onda 3) — medida no navegador, com mouse e teclado de verdade, no banco
// `apps/keyboard-probe/navegacao.html`. Cada prova reprova com o pacote de antes (a 0.95.0): as abas trocavam de altura de
// uma vez, a marca da página atual pulava, a linha das etapas acendia parada, a migalha nova aparecia pronta, a lista da
// busca pulava de altura e a lateral pulava de largura. E a do primeiro quadro reprova com o defeito que a bancada achou:
// o motor das abas mostra o painel velho junto do novo por um instante, e a altura ia a 364 e voltava a 266.
import {expect, test, type Page} from "@playwright/test";
import {QUADROS_DO_WEBKIT_27} from "./webkit-27";

const BANCO = "/apps/keyboard-probe/out/navegacao.html";
const abrir = async (page: Page, q = "") => { await page.goto(`${BANCO}${q}`, {waitUntil: "networkidle"}); await page.waitForTimeout(200); };

/** Amostra uma leitura a cada quadro, por `ms`, a partir de agora. */
function porQuadro<T>(page: Page, ms: number, ler: string): Promise<T[]> {
  return page.evaluate(([ms, ler]) => new Promise<T[]>((ok) => {
    const f = new Function(`return (${ler})`) as () => T; const v: T[] = []; const t0 = performance.now();
    const passo = () => { v.push(f()); performance.now() - t0 < Number(ms) ? requestAnimationFrame(passo) : ok(v); };
    requestAnimationFrame(passo);
  }), [String(ms), ler] as const);
}
const distintos = (v: unknown[]) => new Set(v.map((x) => JSON.stringify(x))).size;
const ALTURA_DAS_ABAS = `Math.round(document.querySelector('[data-teste="abas"] .tabs-root').getBoundingClientRect().height)`;

for (const [nome, q] of [["Gold, claro", "?tema=light"], ["Ember, escuro", "?tema=dark&marca=ember"]] as const) {
  test.describe(nome, () => {
    test("abas: a altura anda com a mola, sem passar da nova, e o painel novo entra de lado", async ({page}) => {
      await abrir(page, q);
      const antes = Number(await page.evaluate(ALTURA_DAS_ABAS));
      const gravando = porQuadro<{h: number; x: number}>(page, 900, `(() => { const r = document.querySelector('[data-teste="abas"] .tabs-root');
        const p = r.querySelector(':scope > [role=tabpanel]:not([hidden]):last-of-type'); const m = getComputedStyle(p).transform.match(/, ([-\\d.]+), [-\\d.]+\\)$/);
        return {h: Math.round(r.getBoundingClientRect().height), x: m ? Number(m[1]) : 0}; })()`);
      await page.getByRole("tab", {name: "Details"}).click();
      const q2 = await gravando;
      await page.waitForTimeout(400);
      const depois = Number(await page.evaluate(ALTURA_DAS_ABAS));
      expect(depois).toBeGreaterThan(antes);
      const alturas = q2.map((x) => x.h);
      expect(distintos(alturas)).toBeGreaterThan(4);
      expect(Math.max(...alturas)).toBeLessThanOrEqual(depois + 1);       // o painel velho não entra na conta
      expect(q2.some((x) => Math.abs(x.x) > 0.5)).toBe(true);              // entrou de lado
      expect(await page.locator('[data-teste="abas"] .tabs-root').getAttribute("style")).toBeNull();   // parado, o de antes
    });

    test("páginas: a marca da atual anda até a nova", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<number>(page, 700, `Math.round(document.querySelector('[data-teste="paginas"] .selection-indicator')?.getBoundingClientRect().left ?? -1)`);
      await page.getByRole("button", {name: "Page 4"}).click();
      const xs = await gravando;
      expect(distintos(xs.filter((x) => x >= 0)), JSON.stringify(xs)).toBeGreaterThan(3);
    });

    test("etapas: a linha que chega à nova atual enche, e para no fim", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<string[]>(page, 900, `[...document.querySelectorAll('[data-teste="etapas"] .step')].map((s) => getComputedStyle(s, "::before").transform)`);
      await page.locator('[data-teste="avancar"]').click();
      const quadros = await gravando;
      expect(quadros.some((q) => q.some((t) => t !== "none"))).toBe(true);
      await page.waitForTimeout(600);
      expect(await page.evaluate(`[...document.querySelectorAll('[data-teste="etapas"] .step')].every((s) => getComputedStyle(s, "::before").transform === "none")`)).toBe(true);
    });

    test("trilha: a migalha nova sai do borrão", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<string>(page, 700, `getComputedStyle(document.querySelector('[data-teste="trilha"] .breadcrumb').lastElementChild).filter`);
      await page.locator('[data-teste="entrar"]').click();
      const filtros = await gravando;
      expect(filtros.some((f) => /blur\((?!0)/.test(f))).toBe(true);
      await page.waitForTimeout(400);
      expect(await page.evaluate(`getComputedStyle(document.querySelector('[data-teste="trilha"] .breadcrumb').lastElementChild).filter`)).toBe("none");
    });

    test("busca: a altura da lista acompanha o que se digita", async ({page}) => {
      await abrir(page, q);
      await page.locator('[data-teste="busca"]').click();
      await page.waitForTimeout(500);
      const gravando = porQuadro<number>(page, 1200, `Math.round(document.querySelector('.command-list')?.getBoundingClientRect().height ?? -1)`);
      await page.keyboard.type("sav");
      const hs = await gravando;
      expect(distintos(hs)).toBeGreaterThan(4);
    });

    test("lateral: a largura anda até a trilha de ícones", async ({page, browserName}) => {
      test.fixme(browserName === "webkit", QUADROS_DO_WEBKIT_27);
      await abrir(page, q);
      const gravando = porQuadro<number>(page, 900, `Math.round(document.querySelector('[data-teste="lateral"] aside, [data-teste="lateral"] .sidebar').getBoundingClientRect().width)`);
      await page.locator('[data-teste="recolher"]').click();
      const ws = await gravando;
      expect(distintos(ws)).toBeGreaterThan(4);
      expect(ws[ws.length - 1]).toBeLessThan(ws[0]);
    });
  });
}

test.describe("com menos movimento", () => {
  test("nada se move: as abas trocam de altura de uma vez, e a lateral também", async ({page}) => {
    await page.emulateMedia({reducedMotion: "reduce"});
    await abrir(page);
    const gravando = porQuadro<number>(page, 400, ALTURA_DAS_ABAS);
    await page.getByRole("tab", {name: "Details"}).click();
    const hs = await gravando;
    // o de antes, o de depois e, num quadro, os dois painéis juntos (o motor mostra o velho com o novo por um instante)
    expect(distintos(hs), JSON.stringify(hs)).toBeLessThanOrEqual(3);
    const lateral = porQuadro<number>(page, 400, `Math.round(document.querySelector('[data-teste="lateral"] aside, [data-teste="lateral"] .sidebar').getBoundingClientRect().width)`);
    await page.locator('[data-teste="recolher"]').click();
    expect(distintos(await lateral)).toBeLessThanOrEqual(2);
  });
});
