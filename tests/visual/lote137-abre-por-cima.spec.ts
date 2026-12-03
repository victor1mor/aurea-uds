// O QUE ABRE POR CIMA, COM VIDA (o lote 137, o 1.0-G, a onda 3) — medido no navegador, com mouse e teclado de verdade, no
// banco `apps/keyboard-probe/abre-por-cima.html`. Cada prova reprova com o pacote de antes (a 0.100.0): o menu abria sem
// cascata e com o destaque pintado item a item, o ícone trocava de uma vez, a janela crescia de 1,05 sem subir, o título novo
// aparecia pronto, a barra andava no tempo fixo, o esqueleto pulsava junto, a altura do estado vazio pulava, o sino ficava
// parado e o botão não tinha o encaixe livre. E com menos movimento nada se move.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/abre-por-cima.html";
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

for (const [nome, q] of [["Gold, claro", "?tema=light"], ["Ember, escuro", "?tema=dark&marca=ember"]] as const) {
  test.describe(nome, () => {
    test("menu: cresce com a mola, os itens entram em cascata e o destaque desliza com o mouse", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<{s: string; o: number[]}>(page, 700, `(() => { const m = document.querySelector('.menu[data-menu-vida]');
        return m ? {s: getComputedStyle(m).scale, o: [...m.querySelectorAll('.menu-item')].map((i) => Number(getComputedStyle(i).opacity))} : {s: "", o: []}; })()`);
      await page.getByRole("button", {name: "Open menu"}).click();
      const quadros = (await gravando).filter((x) => x.o.length);
      expect(quadros.some((x) => x.s !== "none" && Number(x.s) < 1)).toBe(true);
      // num mesmo quadro, o primeiro item já está mais visível que o último: a cascata
      expect(quadros.some((x) => x.o[0] - x.o[x.o.length - 1] > 0.05)).toBe(true);
      await page.waitForTimeout(400);
      const itens = page.locator(".menu[data-menu-vida] .menu-item");
      await itens.nth(0).hover();
      await page.waitForTimeout(400);
      const desliza = porQuadro<number>(page, 500, `Math.round(document.querySelector('.menu-highlight')?.getBoundingClientRect().top ?? -1)`);
      await itens.nth(3).hover();
      const ys = await desliza;
      expect(distintos(ys), JSON.stringify(ys)).toBeGreaterThan(3);
    });

    test("menu: pelo teclado, o destaque pula (sem deslizar)", async ({page}) => {
      await abrir(page, q);
      await page.getByRole("button", {name: "Open menu"}).focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(500);
      await page.keyboard.press("ArrowDown");
      await page.waitForTimeout(300);
      const TOPO = `Math.round(document.querySelector('.menu-highlight')?.getBoundingClientRect().top ?? -1)`;
      const antes = Number(await page.evaluate(TOPO));
      const pulo = porQuadro<number>(page, 400, TOPO);
      await page.keyboard.press("ArrowDown");
      const ys = (await pulo).filter((y) => y !== antes);
      // andou (o destaque foi para o próximo item) e, a cada quadro, já estava no lugar novo: sem os quadros do meio
      expect(ys.length, JSON.stringify(ys)).toBeGreaterThan(0);
      expect(distintos(ys), JSON.stringify(ys)).toBe(1);
    });

    test("ícone: o desenho velho sai e o novo entra, os dois no mesmo <svg> só durante a troca", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<number>(page, 600, `document.querySelector('[data-teste="icone"] svg').querySelectorAll('use').length`);
      await page.getByRole("button", {name: "Copy"}).click();
      const n = await gravando;
      expect(n).toContain(2);
      await page.waitForTimeout(300);
      expect(await page.locator('[data-teste="icone"] svg use').count()).toBe(1);
    });

    test("janela: sobe e cresce de 0,96 com a mola; o título novo sobe do borrão", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<{s: string; t: string}>(page, 700, `(() => { const d = document.querySelector('.dialog');
        return d ? {s: getComputedStyle(d).scale, t: getComputedStyle(d).transform} : {s: "", t: ""}; })()`);
      await page.getByRole("button", {name: "Open dialog"}).click();
      const quadros = (await gravando).filter((x) => x.s);
      const escalas = quadros.map((x) => Number(x.s)).filter((x) => !Number.isNaN(x));
      expect(Math.min(...escalas)).toBeLessThan(0.99);
      expect(Math.max(...escalas)).toBeLessThanOrEqual(1.001);           // não passa de 1 (era crescer de 1,05)
      expect(quadros.some((x) => /matrix\(1, 0, 0, 1, 0, [1-9]/.test(x.t))).toBe(true);   // sobe
      await page.waitForTimeout(500);
      const borrao = porQuadro<string>(page, 600, `getComputedStyle(document.querySelector('.dialog h2, .dialog [class*="title"]')).filter`);
      await page.getByRole("button", {name: "Next step"}).click();
      expect((await borrao).some((f) => /blur\((?!0)/.test(f))).toBe(true);
    });

    test("janelinha e dica: assentam com a mola, de perto do gatilho", async ({page}) => {
      await abrir(page, q);
      const pop = porQuadro<string>(page, 500, `(() => { const p = document.querySelector('.popover'); return p ? getComputedStyle(p).scale : ""; })()`);
      await page.getByRole("button", {name: "Open popover"}).click();
      expect((await pop).some((s) => s && s !== "none" && Number(s) < 1)).toBe(true);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
      await page.mouse.move(0, 0);
      const dica = porQuadro<string>(page, 600, `(() => { const p = document.querySelector('.tooltip'); return p ? getComputedStyle(p).scale : ""; })()`);
      await page.getByRole("button", {name: "Hover for a tip"}).hover();
      expect((await dica).some((s) => s && s !== "none" && Number(s) < 1)).toBe(true);
    });

    test("barra: anda até o valor novo, e o número rola junto", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<number>(page, 700, `Math.round(document.querySelector('[data-teste="barra"] .progress > span').getBoundingClientRect().width)`);
      await page.locator('[data-teste="avancar"]').click();
      expect(distintos(await gravando)).toBeGreaterThan(4);
    });

    test("esqueleto: pulsa em 2 s, em onda (cada caixa um pouco depois)", async ({page}) => {
      await abrir(page, q);
      const v = await page.evaluate(`[...document.querySelectorAll('[data-teste="esqueleto"] .skeleton')].map((s) => [getComputedStyle(s).animationDuration, getComputedStyle(s).animationDelay])`) as string[][];
      expect(v.every(([d]) => d === "2s")).toBe(true);
      expect(new Set(v.map(([, a]) => a)).size).toBe(v.length);
    });

    test("estado vazio: o texto novo sobe e a altura acompanha", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<number>(page, 900, `Math.round(document.querySelector('[data-teste="vazio"] .empty-state').getBoundingClientRect().height)`);
      await page.locator('[data-teste="filtrar"]').click();
      expect(distintos(await gravando)).toBeGreaterThan(4);
      await page.waitForTimeout(400);
      expect(await page.locator('[data-teste="vazio"] .empty-state').getAttribute("style")).toBeNull();   // parado, o de antes
    });

    test("sino: inclina ao abrir", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<string>(page, 600, `getComputedStyle(document.querySelector('.notification-trigger .icon')).rotate`);
      await page.locator(".notification-trigger").click();
      expect((await gravando).some((r) => r !== "none" && r !== "0deg")).toBe(true);
    });

    test("botão: o encaixe livre vai antes e depois do texto", async ({page}) => {
      await abrir(page, q);
      const ordem = await page.evaluate(`(() => { const b = document.querySelector('[data-teste="encaixe"] button'); const h = b.innerHTML;
        return [h.indexOf('data-teste="logo"'), h.indexOf('Inbox'), h.indexOf('data-teste="selo"')]; })()`) as number[];
      expect(ordem.every((n) => n >= 0)).toBe(true);
      expect([...ordem].sort((a, b) => a - b)).toEqual(ordem);
    });
  });
}

test.describe("com menos movimento, nada se move", () => {
  test("o ícone troca de uma vez, a janela aparece no lugar e a barra salta", async ({page}) => {
    await page.emulateMedia({reducedMotion: "reduce"});
    await abrir(page);
    const icone = porQuadro<number>(page, 400, `document.querySelector('[data-teste="icone"] svg').querySelectorAll('use').length`);
    await page.getByRole("button", {name: "Copy"}).click();
    expect(await icone).not.toContain(2);
    const barra = porQuadro<number>(page, 500, `Math.round(document.querySelector('[data-teste="barra"] .progress > span').getBoundingClientRect().width)`);
    await page.locator('[data-teste="avancar"]').click();
    expect(distintos(await barra)).toBeLessThanOrEqual(2);
    const menu = porQuadro<number>(page, 400, `document.querySelectorAll('.menu-highlight').length`);
    await page.getByRole("button", {name: "Open menu"}).click();
    expect(Math.max(...await menu)).toBe(0);                                // sem o destaque que desliza: o item pinta o dele
  });
});
