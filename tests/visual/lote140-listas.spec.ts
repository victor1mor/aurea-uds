// AS LISTAS COM VIDA (o lote 140, o 1.0-G, a onda 3) — medido no navegador, com mouse e teclado de verdade, no banco
// `apps/keyboard-probe/listas.html`. Cada prova reprova com o pacote de antes (a 0.101.0): o nome do Select trocava de uma vez,
// a lista abria sem a vida do menu, a altura da lista pulava ao filtrar, o escolhido aparecia pronto no campo, o x surgia
// sem crescer e o visto aparecia inteiro. E com menos movimento nada se move.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/listas.html";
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
const opcao = (page: Page, nome: string) => page.locator(".combobox-popup").getByRole("option", {name: nome, exact: true});
/** A posição vertical de um `matrix(...)`, ou 0 sem ela. */
const dy = (t: string) => Number(/matrix\(1, 0, 0, 1, 0, (-?[\d.e-]+)\)/.exec(t)?.[1] ?? 0);

for (const [nome, q] of [["Gold, claro", "?tema=light"], ["Ember, escuro", "?tema=dark&marca=ember"]] as const) {
  test.describe(nome, () => {
    test("Select: a lista entra com a cascata do menu, o destaque tem a largura da linha e o nome chega de baixo", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<number[]>(page, 700, `[...document.querySelectorAll('.combobox-popup[data-menu-vida] .combobox-item')]
        .map((i) => Number(getComputedStyle(i).opacity))`);
      await page.getByRole("combobox", {name: "Fruit", exact: true}).click();
      const quadros = (await gravando).filter((o) => o.length);
      expect(quadros.some((o) => o[0] - o[o.length - 1] > 0.05)).toBe(true);
      await page.waitForTimeout(300);
      // o destaque aceso tem a largura do item (a lista ganha a largura do campo um quadro depois de montar)
      const [dw, iw] = await page.evaluate(() => [
        document.querySelector<HTMLElement>(".combobox-popup .menu-highlight[data-on]")?.offsetWidth ?? -1,
        document.querySelector<HTMLElement>(".combobox-popup .combobox-item[data-highlighted]")?.offsetWidth ?? -2]);
      expect(dw).toBe(iw);
      const chega = porQuadro<string>(page, 1500, `getComputedStyle(document.querySelector('.select-value')).transform`);
      await opcao(page, "Cherry").click();
      const ts = await chega;
      // Cherry vem DEPOIS de Banana: chega de baixo (o deslocamento vertical positivo) e assenta
      expect(ts.some((t) => /matrix\(1, 0, 0, 1, 0, [1-9]/.test(t)), JSON.stringify(ts)).toBe(true);
      expect(Math.abs(dy(ts.at(-1)!))).toBeLessThan(0.5);             // assentou
      await expect(page.locator(".select-value")).toHaveText("Cherry");
    });

    test("Combobox: a altura da lista acompanha o filtro, o escolhido sobe ao campo e o x entra crescendo", async ({page}) => {
      await abrir(page, q);
      const campo = page.getByRole("combobox", {name: "Fruit to search"});
      await campo.click();
      await page.keyboard.type("a");
      await page.waitForTimeout(600);
      const alturas = porQuadro<number>(page, 600, `Math.round(document.querySelector('.combobox-popup').getBoundingClientRect().height)`);
      await page.keyboard.type("n");
      const hs = await alturas;
      // "an" deixa Banana e Mango: a altura desce com a mola, passando pelos quadros do meio
      expect(distintos(hs), JSON.stringify(hs)).toBeGreaterThan(3);
      const sobe = porQuadro<{c: number; t: string}>(page, 1600, `(() => { const c = document.querySelector('.combobox-value-arriving');
        return {c: c ? 1 : 0, t: c ? getComputedStyle(c).transform : ""}; })()`);
      const x = porQuadro<string>(page, 500, `(() => { const b = document.querySelector('[data-teste="combobox"] .combobox-clear');
        return b ? getComputedStyle(b).scale : ""; })()`);
      await opcao(page, "Mango").click();
      const s = await sobe;
      expect(s.some((f) => f.c && /matrix\(1, 0, 0, 1, 0, [1-9]/.test(f.t)), JSON.stringify(s)).toBe(true);
      expect(s.at(-1)!.c).toBe(0);                                   // a cópia sai quando assenta
      await expect(campo).toHaveValue("Mango");
      expect(await campo.evaluate((el) => el.hasAttribute("data-value-arriving"))).toBe(false);
      const escalas = (await x).filter(Boolean).map(Number).filter((n) => !Number.isNaN(n));
      expect(Math.min(...escalas), JSON.stringify(escalas)).toBeLessThan(0.9);
      await expect(page.locator('[data-teste="combobox"] .combobox-clear')).toHaveCSS("scale", /^(none|1)$/);
    });

    test("ListBox e MultiCombobox: o visto se desenha ao escolher", async ({page}) => {
      await abrir(page, q);
      const desenha = porQuadro<string>(page, 600, `(() => { const i = document.querySelector('[data-teste="listbox"] .list-box-item-indicator');
        return i ? getComputedStyle(i).clipPath : "-"; })()`);
      await page.getByRole("option", {name: "Cherry"}).click();
      const cps = (await desenha).filter((c) => c !== "-");
      expect(cps.some((c) => /inset\(0(px)? [1-9]/.test(c)), JSON.stringify(cps)).toBe(true);
      await page.getByRole("combobox", {name: "Fruits"}).click();
      await page.waitForTimeout(500);
      const multi = porQuadro<string>(page, 600, `(() => { const i = document.querySelector('.combobox-popup .combobox-check > *');
        return i ? getComputedStyle(i).clipPath : "-"; })()`);
      await opcao(page, "Apple").click();
      const ms = (await multi).filter((c) => c !== "-");
      expect(ms.some((c) => /inset\(0(px)? [1-9]/.test(c)), JSON.stringify(ms)).toBe(true);
    });

    test("MultiCombobox: a etiqueta nova cresce de 0,9 saindo do borrão e as que ficam deslizam", async ({page}) => {
      await abrir(page, q);
      await page.getByRole("combobox", {name: "Fruits"}).click();
      await page.waitForTimeout(500);
      await opcao(page, "Apple").click();
      await page.waitForTimeout(700);
      const nasce = porQuadro<string>(page, 900, `(() => { const c = document.querySelector('.combobox-chip[data-fila="banana"]');
        return c ? getComputedStyle(c).scale + "|" + getComputedStyle(c).filter : "-"; })()`);
      await opcao(page, "Banana").click();
      const ns = (await nasce).filter((x) => x !== "-");
      expect(ns.some((x) => /^0\.9\d*\|blur\(/.test(x)), JSON.stringify(ns)).toBe(true);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(800);
      // tirar a primeira: a de Banana desliza para o lugar dela
      const anda = porQuadro<number>(page, 900, `Math.round(document.querySelector('.combobox-chip[data-fila="banana"]')?.getBoundingClientRect().left ?? -1)`);
      await page.getByRole("button", {name: /remove apple/i}).click();
      const xs = await anda;
      expect(distintos(xs), JSON.stringify(xs)).toBeGreaterThan(3);
    });

    test("com menos movimento, nada se move", async ({page}) => {
      await page.emulateMedia({reducedMotion: "reduce"});
      await abrir(page, q);
      await page.getByRole("combobox", {name: "Fruit", exact: true}).click();
      await page.waitForTimeout(300);
      const chega = porQuadro<string>(page, 500, `getComputedStyle(document.querySelector('.select-value')).transform`);
      await opcao(page, "Cherry").click();
      expect(distintos(await chega)).toBe(1);
      const campo = page.getByRole("combobox", {name: "Fruit to search"});
      await campo.click();
      await page.waitForTimeout(300);
      const sobe = porQuadro<number>(page, 500, `document.querySelectorAll('.combobox-value-arriving').length`);
      await opcao(page, "Mango").click();
      expect(Math.max(...(await sobe))).toBe(0);
      await expect(campo).toHaveValue("Mango");
    });
  });
}
