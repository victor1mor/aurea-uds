// AS PEÇAS COM VIDA (o lote 124, ADR-0096) — medidas no navegador, com MOUSE de verdade, no banco
// `apps/keyboard-probe/vida.html`. Cada prova reprova com o pacote de antes (a 0.87.0: o botão pula de largura, não há
// cheio nem rolos nem trilho que estica, o tema troca parado) e com o defeito que a bancada achou em
// 29/11/2026: a classe do ícone que sai (`btn-ghost`) era a do botão fantasma, e todo botão fantasma ficava solto e sem
// clique — o `click()` por código não via; o clique do mouse no meio do botão vê.
import {expect, test, type Page} from "@playwright/test";
import {QUADROS_DO_WEBKIT_27} from "./webkit-27";

const BANCO = "/apps/keyboard-probe/out/vida.html";
const abrir = async (page: Page, q = "") => { await page.goto(`${BANCO}${q}`, {waitUntil: "networkidle"}); await page.waitForTimeout(200); };

/** Amostra uma leitura a cada quadro, por `ms`, depois de `acao`. */
async function porQuadro<T>(page: Page, ms: number, ler: string): Promise<T[]> {
  return page.evaluate(([ms, ler]) => new Promise<T[]>((ok) => {
    const f = new Function(`return (${ler})`) as () => T; const v: T[] = []; const t0 = performance.now();
    const passo = () => { v.push(f()); performance.now() - t0 < Number(ms) ? requestAnimationFrame(passo) : ok(v); };
    requestAnimationFrame(passo);
  }), [String(ms), ler] as const);
}

for (const [nome, q] of [["Gold, claro", "?tema=light"], ["Ember, escuro", "?tema=dark&marca=ember"]] as const) {
  test.describe(nome, () => {
    test("todo botão recebe o clique do mouse no meio dele (o botão fantasma inclusive)", async ({page}) => {
      await abrir(page, q);
      const bloqueados = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => {
        const r = b.getBoundingClientRect(); return !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      }).map((b) => b.getAttribute("aria-label") ?? b.textContent));
      expect(bloqueados).toEqual([]);
      for (const sel of ['[data-teste="ghost"]', '[data-teste="fantasma"]', '[data-teste="revelar"]'])
        expect(await page.locator(sel).evaluate((b) => getComputedStyle(b).position)).not.toBe("absolute");
    });

    test("o botão que se transforma: a largura anda com a mola, só as letras que mudam sobem, o ícone sai", async ({page, browserName}) => {
      test.fixme(browserName === "webkit", QUADROS_DO_WEBKIT_27);
      await abrir(page, q);
      const b = page.locator('[data-teste="publicar"]');
      expect(await b.evaluate((el) => el.querySelector(".text-swap-letter"))).toBeNull();   // parado: o texto inteiro
      await b.click();
      const quadros = await porQuadro<{w: number; letras: number; fantasma: number}>(page, 700,
        `(() => { const b = document.querySelector('[data-teste="publicar"]'); return {w: Math.round(b.getBoundingClientRect().width), letras: b.querySelectorAll(".text-swap-letter").length, fantasma: b.querySelectorAll(".btn-leaving-icon").length}; })()`);
      expect(new Set(quadros.map((x) => x.w)).size).toBeGreaterThan(4);
      expect(Math.max(...quadros.map((x) => x.letras))).toBe("Publishing".length);
      expect(Math.max(...quadros.map((x) => x.fantasma))).toBeGreaterThan(0);
      await page.waitForTimeout(900);
      expect(await b.evaluate((el) => [el.style.width, el.querySelectorAll(".text-swap-letter").length])).toEqual(["", 0]);
      expect(await b.evaluate((el) => getComputedStyle(el).transition)).toContain("linear(");
    });

    test("segurar para confirmar: enche segurando, volta ao soltar, confirma no fim", async ({page}) => {
      await abrir(page, q);
      const b = page.locator('[data-teste="segurar"]'); const r = (await b.boundingBox())!;
      await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
      await page.mouse.down(); await page.waitForTimeout(500);
      const meio = Number(await b.evaluate((el) => el.style.getPropertyValue("--hold")));
      expect(meio).toBeGreaterThan(0.25); expect(meio).toBeLessThan(0.7);
      await page.mouse.up(); await page.waitForTimeout(600);
      expect(Number(await b.evaluate((el) => el.style.getPropertyValue("--hold")))).toBeLessThan(0.02);
      await page.mouse.down(); await page.waitForTimeout(1400); await page.mouse.up();
      await expect(b).toContainText("Deleted");
      // a dica de uso fica FORA do botão (dentro, entraria no nome dele)
      expect(await b.evaluate((el) => el.getAttribute("aria-describedby") && !el.querySelector(`#${CSS.escape(el.getAttribute("aria-describedby")!.split(" ")[0])}`))).toBe(true);
    });

    test("os números que rolam: rolos durante a troca, o texto inteiro no fim", async ({page}) => {
      await abrir(page, q);
      await page.locator('[data-teste="mais1"]').click();
      const rolos = await porQuadro<number>(page, 300, `document.querySelectorAll('[data-teste="kpi"] .roll-number-reel').length`);
      expect(Math.max(...rolos)).toBeGreaterThanOrEqual(4);
      await page.waitForTimeout(1500);
      // Parado, o número é o texto inteiro (o `<span>` de dentro é o que encolhe num cartão estreito — item 23 da leva 7).
      expect(await page.locator('[data-teste="kpi"] strong').evaluate((s) => s.innerHTML)).toBe("<span>$10,000</span>");
    });

    // O lote 142 (03/12/2026): a coluna que NASCE e a que não muda mostravam o "0" (a primeira célula da fita) durante o
    // giro — de $9,999 para $10,000, o "1" girava como "0". Cada rolo que não gira mostra, em todo quadro, o próprio
    // algarismo; lido pela posição da fita na janela, como a pessoa vê.
    test("os números que rolam: a coluna que nasce e a que não muda mostram o algarismo certo durante o giro", async ({page}) => {
      await abrir(page, q);
      await page.locator('[data-teste="mais1"]').click();
      const quadros = await porQuadro<string[]>(page, 400, `[...document.querySelectorAll('[data-teste="kpi"] .roll-number-reel')]
        .filter((r) => r.dataset.de === r.dataset.para).map((r) => {
          const fita = r.firstElementChild, alto = r.getBoundingClientRect().height;
          const celula = Math.round((r.getBoundingClientRect().top - fita.getBoundingClientRect().top) / alto);
          return r.dataset.para + "=" + (celula % 10);
        })`);
      const vistos = quadros.flat();
      expect(vistos.length).toBeGreaterThan(0);
      expect(vistos.filter((v) => v.split("=")[0] !== v.split("=")[1])).toEqual([]);
    });

    // O brilho volta no lote 142 (o Victor, 03/12/2026: *"Volta com o texto de apoio"*): a letra fora da faixa é o
    // `--muted-foreground` (era o texto a 42%, abaixo de 4,5:1). O contraste dela se mede no `brilho-contraste.spec.ts`.
    test("o brilho de trabalhando anima e diz que está ocupado; parar tira", async ({page}) => {
      await abrir(page, q);
      const t = page.locator('[data-teste="brilho"]');
      expect(await t.evaluate((el) => [getComputedStyle(el).animationName, el.getAttribute("aria-busy")])).toEqual(["text-shimmer", "true"]);
      await page.locator('[data-teste="parar"]').click();
      expect(await t.evaluate((el) => [getComputedStyle(el).animationName, el.getAttribute("aria-busy")])).toEqual(["none", null]);
    });

    test("o slider elástico: o trilho estica além da ponta e volta", async ({page}) => {
      await abrir(page, q);
      const alca = (await page.locator(".slider-elastic .slider-thumb").boundingBox())!;
      const trilho = (await page.locator(".slider-elastic .slider-track").boundingBox())!;
      await page.mouse.move(alca.x + alca.width / 2, alca.y + alca.height / 2); await page.mouse.down();
      await page.mouse.move(trilho.x + trilho.width + 80, alca.y + alca.height / 2, {steps: 12}); await page.waitForTimeout(150);
      const escala = await page.locator(".slider-elastic .slider-track").evaluate((t) => t.style.scale);
      expect(Number(escala.split(" ")[0])).toBeGreaterThan(1.02);
      // a etiqueta aparece por uma transição de opacidade: o WebKit leu "0.99999" no fim dela (a rodada semanal de
      // 14/12/2026). Espera-se a etiqueta INTEIRA, ainda com o trilho esticado (o mouse continua apertado).
      await expect.poll(() => page.locator(".slider-elastic .slider-tag").evaluate((t) => getComputedStyle(t).opacity)).toBe("1");
      // o valor de verdade é o do motor: a alça foi à ponta, e o trilho esticado não o passa do máximo
      expect(await page.locator(".slider-elastic input[type=range]").evaluate((i: HTMLInputElement) => [i.value, i.max])).toEqual(["100", "100"]);
      // soltar FORA da peça (a 80 da ponta) também solta o elástico: o trilho volta ao repouso e a peça deixa de arrastar
      await page.mouse.up(); await page.waitForTimeout(1400);
      expect(await page.locator(".slider-elastic .slider-track").evaluate((t) => t.style.scale)).toBe("");
      expect(await page.locator(".slider-elastic").evaluate((s) => s.hasAttribute("data-elastic-dragging"))).toBe(false);
      expect(await page.locator(".slider-elastic input[type=range]").evaluate((i: HTMLInputElement) => i.value)).toBe("100");
    });

    test("o tema atravessa a tela pela transição de página, e o clique do mouse troca", async ({page}) => {
      await abrir(page, q);
      const antes = await page.evaluate(() => document.documentElement.dataset.theme);
      const viu = page.evaluate(() => new Promise<boolean>((ok) => {
        const t0 = performance.now();
        const f = () => document.getAnimations().some((a) => (a.effect as KeyframeEffect | null)?.pseudoElement === "::view-transition-new(root)")
          ? ok(true) : performance.now() - t0 > 800 ? ok(false) : requestAnimationFrame(f);
        requestAnimationFrame(f);
      }));
      await page.locator('[data-teste="revelar"]').click();
      expect(await viu).toBe(true);
      await page.waitForTimeout(1200);
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(antes);
      expect(await page.evaluate(() => document.documentElement.hasAttribute("data-aurea-theme-transition"))).toBe(false);
    });

    test("o escolhido desliza com a mola firme: passa de leve e assenta", async ({page}) => {
      await abrir(page, q);
      await page.locator('[data-teste="segmento"]').getByText("The whole month").click();
      const xs = await porQuadro<number | null>(page, 600, `(() => { const i = document.querySelector('[data-teste="segmento"] .selection-indicator'); return i ? new DOMMatrix(getComputedStyle(i).transform).m41 : null; })()`);
      const v = xs.filter((x): x is number => x !== null);
      expect(v.length).toBeGreaterThan(5);
      expect(Math.max(...v) - v[v.length - 1]).toBeGreaterThan(0.3);   // passou do ponto (a curva de antes não passava)
    });
  });
}

test.describe("com menos movimento", () => {
  test("nada anima: o botão troca de uma vez, sem rolos nem trilho que estica, o tema sem transição; o segurar ainda enche", async ({page}) => {
    // como o `giro-com-menos-movimento.spec.ts`: a pergunta ao sistema emulada na página, antes de abrir
    await page.emulateMedia({reducedMotion: "reduce"});
    await abrir(page);
    expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
    await page.locator('[data-teste="publicar"]').click();
    const larguras = await porQuadro<number>(page, 400, `Math.round(document.querySelector('[data-teste="publicar"]').getBoundingClientRect().width)`);
    expect(new Set(larguras).size).toBe(1);
    await page.locator('[data-teste="mais1"]').click();
    const rolos = await porQuadro<number>(page, 200, `document.querySelectorAll('.roll-number-reel').length`);
    expect(Math.max(...rolos)).toBe(0);
    await page.locator('[data-teste="revelar"]').click();
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-aurea-theme-transition"))).toBe(false);
    expect(await page.locator('[data-teste="brilho"]').evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    // o slider elástico: puxado além da ponta, o trilho NÃO estica, e o valor vai ao máximo do mesmo jeito
    const alca = (await page.locator(".slider-elastic .slider-thumb").boundingBox())!;
    const trilho = (await page.locator(".slider-elastic .slider-track").boundingBox())!;
    await page.mouse.move(alca.x + alca.width / 2, alca.y + alca.height / 2); await page.mouse.down();
    await page.mouse.move(trilho.x + trilho.width + 80, alca.y + alca.height / 2, {steps: 12}); await page.waitForTimeout(150);
    expect(await page.locator(".slider-elastic").evaluate((s) => s.hasAttribute("data-elastic-dragging"))).toBe(true);
    expect(await page.locator(".slider-elastic .slider-track").evaluate((t) => t.style.scale)).toBe("");
    await page.mouse.up();
    expect(await page.locator(".slider-elastic").evaluate((s) => s.hasAttribute("data-elastic-dragging"))).toBe(false);
    expect(await page.locator(".slider-elastic input[type=range]").evaluate((i: HTMLInputElement) => i.value)).toBe("100");
    const b = page.locator('[data-teste="segurar"]'); const r = (await b.boundingBox())!;
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.waitForTimeout(500);
    expect(Number(await b.evaluate((el) => el.style.getPropertyValue("--hold")))).toBeGreaterThan(0.25);
    await page.mouse.up();
  });
});
