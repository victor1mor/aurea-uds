// OS CAMPOS DE ESCOLHA COM VIDA (o lote 148, a leva 147 a 152 — o resto dos efeitos do kit) — medido no navegador, com mouse
// e teclado de verdade, no banco `apps/keyboard-probe/escolha.html`. Cada prova reprova com o pacote de antes (a 0.110.0): o
// rádio não tinha destaque, a etiqueta tirada sumia de uma vez e a escolhida não tinha visto, a data sempre subia, o
// intervalo não tinha prévia nem ponta que anda, a janela não crescia do gatilho, o slider não tinha bolha, força nem impulso,
// e o segmento não tinha selo. E com menos movimento nada se move.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/escolha.html";
const abrir = async (page: Page, q = "") => { await page.goto(`${BANCO}${q}`, {waitUntil: "networkidle"}); await page.waitForTimeout(200); };
const bloco = (page: Page, nome: string) => page.locator(`[data-teste="${nome}"]`);

/** Amostra uma leitura a cada quadro, por `ms`, a partir de agora. */
function porQuadro<T>(page: Page, ms: number, ler: string): Promise<T[]> {
  return page.evaluate(([ms, ler]) => new Promise<T[]>((ok) => {
    const f = new Function(`return (${ler})`) as () => T; const v: T[] = []; const t0 = performance.now();
    const passo = () => { v.push(f()); performance.now() - t0 < Number(ms) ? requestAnimationFrame(passo) : ok(v); };
    requestAnimationFrame(passo);
  }), [String(ms), ler] as const);
}
const distintos = (v: unknown[]) => new Set(v.map((x) => JSON.stringify(x))).size;
/** O primeiro quadro de cada animação das letras que trocam no campo de data. */
const comecoDasLetras = (page: Page) => page.evaluate(() => [...document.querySelectorAll(".date-picker-trigger .text-swap-letter")]
  .flatMap((e) => e.getAnimations().map((a) => String((a.effect as KeyframeEffect).getKeyframes()[0].transform))));

for (const [nome, q] of [["Gold, claro", "?tema=light"], ["Ember, escuro", "?tema=dark&marca=ember"]] as const) {
  test.describe(nome, () => {
    test("RadioGroup: a escolhida tem o destaque, e ele desliza até a nova", async ({page}) => {
      await abrir(page, q);
      const fundo = await bloco(page, "radio").evaluate((b) => getComputedStyle(b.querySelector("input:checked")!.closest(".radio")!, "::before").backgroundColor);
      expect(fundo).not.toBe("rgba(0, 0, 0, 0)");
      // a peça anda por animação (o `transform` calculado), não pelo estilo escrito
      const gravando = porQuadro<string>(page, 500, `(() => { const g = document.querySelector('.radio-group-glide'); return g ? getComputedStyle(g).transform : ""; })()`);
      await bloco(page, "radio").getByText("Express", {exact: true}).click({force: true});
      const quadros = (await gravando).filter((x) => x && x !== "none");
      expect(distintos(quadros), JSON.stringify(quadros.slice(0, 4))).toBeGreaterThan(2);
      await page.waitForTimeout(500);
      await expect(page.locator(".radio-group-glide")).toHaveCount(0);
    });

    test("TagGroup: a tirada encolhe no lugar, e a escolhida ganha o visto que se desenha", async ({page}) => {
      await abrir(page, q);
      await bloco(page, "tags").getByRole("button", {name: /Code$/}).filter({has: page.locator("svg")}).last().click();
      await expect(bloco(page, "tags").locator(".fila-saindo")).toHaveCount(1);
      await page.waitForTimeout(400);
      await expect(bloco(page, "tags").locator(".fila-saindo")).toHaveCount(0);
      await bloco(page, "escolher").getByRole("button", {name: "Open"}).click();
      const quadros = await page.evaluate(() => [...document.querySelectorAll(".tag-check")]
        .flatMap((e) => e.getAnimations().map((a) => Object.keys((a.effect as KeyframeEffect).getKeyframes()[0]).join(","))));
      expect(quadros.join("|")).toContain("clipPath");
      await expect(bloco(page, "escolher").locator(".tag[data-selected] .tag-check")).toHaveCount(1);
    });

    test("DatePicker: a data que fica antes desce; a que fica depois sobe", async ({page}) => {
      await abrir(page, q);
      await bloco(page, "data").getByRole("button", {name: "Previous day"}).click();
      expect((await comecoDasLetras(page))[0]).toBe("translateY(-0.4em)");
      await page.waitForTimeout(600);
      await bloco(page, "data").getByRole("button", {name: "Next day"}).click();
      expect((await comecoDasLetras(page))[0]).toBe("translateY(0.4em)");
    });

    test("DatePicker range: a janela cresce do gatilho, a faixa estica com o mouse e a ponta desliza", async ({page}) => {
      await abrir(page, q);
      await bloco(page, "intervalo").getByRole("button", {name: "Trip"}).click();
      const janela = page.locator(".date-picker-popover");
      await expect(janela).toBeVisible();
      const recorte = await janela.evaluate((e) => e.getAnimations().map((a) => Object.keys((a.effect as KeyframeEffect).getKeyframes()[0]).join(",")).join("|"));
      expect(recorte).toContain("clipPath");
      await page.waitForTimeout(800);
      const dias = janela.locator("td:not([data-outside]) button");
      await dias.nth(9).click();
      await page.waitForTimeout(400);
      await dias.nth(14).hover();
      await expect(janela.locator("td.calendar-preview-middle")).toHaveCount(4);
      await dias.nth(14).click();
      await expect.poll(() => page.locator(".date-picker-popover .selection-indicator").count()).toBeGreaterThan(0);
    });

    test("ColorPicker: a janela cresce da amostra", async ({page}) => {
      await abrir(page, q);
      await bloco(page, "cor").getByRole("button", {name: /Brand colour/}).click();
      const janela = page.locator(".color-picker-popover");
      await expect(janela).toBeVisible();
      expect(await janela.evaluate((e) => e.hasAttribute("data-grow") && e.getAnimations().some((a) => "clipPath" in (a.effect as KeyframeEffect).getKeyframes()[0]))).toBe(true);
      await page.waitForTimeout(800);
      expect(await janela.evaluate((e) => e.hasAttribute("data-grow") || !!e.style.clipPath)).toBe(false);
    });

    test("Slider: a bolha na mão, a força na ponta e o impulso ao soltar jogando", async ({page}) => {
      await abrir(page, q);
      const alca = bloco(page, "slider").locator(".slider-thumb");
      const ab = (await alca.boundingBox())!;
      const y = ab.y + ab.height / 2;
      await page.mouse.move(ab.x + ab.width / 2, y);
      await page.mouse.down();
      await page.mouse.move(ab.x - 60, y, {steps: 4});
      await page.waitForTimeout(300);
      expect(await alca.locator(".slider-bubble").evaluate((e) => Number(getComputedStyle(e).opacity))).toBe(1);
      // jogar: três passos grandes, rápidos, e soltar
      const x0 = ab.x - 60;
      for (let i = 1; i <= 3; i++) { await page.mouse.move(x0 + i * 45, y); await page.waitForTimeout(8); }
      const naMao = Number(await alca.locator("input").inputValue());
      await page.mouse.up();
      await page.waitForTimeout(900);
      const depois = Number(await alca.locator("input").inputValue());
      expect(depois).toBeGreaterThan(naMao);
      await expect(bloco(page, "slider").locator('[data-teste="salvo"]')).toHaveText(String(depois));
      // a força: na ponta, a tecla que mandaria além empurra a alça, que volta
      await alca.locator("input").focus();
      await page.keyboard.press("End");
      await page.waitForTimeout(400);
      const empurrao = porQuadro<string>(page, 400, `document.querySelector('[data-teste="slider"] .slider-thumb').style.transform`);
      await page.keyboard.press("ArrowRight");
      expect((await empurrao).some((t) => /translateX\((?!0px)/.test(t))).toBe(true);
    });

    test("SegmentedControl: o selo ganha o tom e o texto do escolhido; o preço do selo rola", async ({page}) => {
      await abrir(page, q);
      const selo = bloco(page, "plano").locator(".segmented-badge");
      await expect(selo.first()).toHaveText("Save 20%");
      await expect(selo.first()).not.toHaveClass(/badge-success/);
      await expect(selo.last()).toHaveText("$708/yr");
      await bloco(page, "plano").getByRole("radio", {name: /Yearly \$708/}).click();
      await expect(selo.last().locator(".roll-number")).toHaveCount(1);
      await expect(selo.first()).toHaveClass(/badge-success/);
      await expect(selo.first()).toHaveText("You save $48");
      await expect(selo.last()).toHaveText("$564/yr");
    });
  });
}

test("com menos movimento, nada desliza, nada cresce do gatilho e não há impulso", async ({page}) => {
  await page.emulateMedia({reducedMotion: "reduce"});
  await abrir(page);
  const gravando = porQuadro<number>(page, 300, `document.querySelectorAll('.radio-group-glide').length`);
  await bloco(page, "radio").getByText("Express", {exact: true}).click({force: true});
  expect(Math.max(...await gravando)).toBe(0);
  await bloco(page, "data").getByRole("button", {name: "Previous day"}).click();
  expect(await comecoDasLetras(page)).toEqual([]);
  await bloco(page, "cor").getByRole("button", {name: /Brand colour/}).click();
  await expect(page.locator(".color-picker-popover")).toBeVisible();
  expect(await page.locator(".color-picker-popover").evaluate((e) => e.hasAttribute("data-grow"))).toBe(false);
  await page.keyboard.press("Escape");
  const alca = bloco(page, "slider").locator(".slider-thumb");
  const ab = (await alca.boundingBox())!;
  const y = ab.y + ab.height / 2;
  await page.mouse.move(ab.x + ab.width / 2, y); await page.mouse.down();
  await page.mouse.move(ab.x - 60, y, {steps: 4}); await page.waitForTimeout(200);
  for (let i = 1; i <= 3; i++) { await page.mouse.move(ab.x - 60 + i * 45, y); await page.waitForTimeout(8); }
  const naMao = await alca.locator("input").inputValue();
  await page.mouse.up();
  await page.waitForTimeout(600);
  expect(await alca.locator("input").inputValue()).toBe(naMao);
});
