// O CONTEÚDO COM VIDA (o lote 138a, o 1.0-G, a onda 3; ADR-0096) — medido no navegador, com mouse de verdade, no banco
// `apps/keyboard-probe/conteudo.html`. Cada prova reprova com o pacote de antes (a 0.100.0): a largura do selo pulava, o
// número trocava de uma vez, o selo preso sumia e aparecia parado, a foto que chegava aparecia de uma vez, quem entrava no
// grupo aparecia pronto, o cartão subia sem a mola e a foto dele não se aproximava, o ponto do carrossel não esticava, a ponta do carrossel era um corte seco, o
// ícone de tocar trocava seco, a mensagem nova aparecia pronta, a faixa de "respondendo" e o código abriam de uma vez, e a
// galeria não conhecia `minTileWidth`. E com "menos movimento", nada disso anda.
import {expect, test, type Page} from "@playwright/test";
import {QUADROS_DO_WEBKIT_27} from "./webkit-27";

const BANCO = "/apps/keyboard-probe/out/conteudo.html";
// A foto e o vídeo que DEMORAM: o banco os pede em `/teste-138a/`, e a prova atende com 900 ms de atraso.
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#7a3bd8"/></svg>`;
const abrir = async (page: Page, q = "", reduzir = false) => {
  // O "menos movimento" como as outras provas o ligam: pela página, antes de abrir.
  if (reduzir) await page.emulateMedia({reducedMotion: "reduce"});
  // O vídeo do banco não existe (nenhum arquivo de fora): o tocar e o pausar do navegador dizem que tocou e pausou, e o
  // player troca o ícone como com um vídeo de verdade.
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () { this.dispatchEvent(new Event("play")); return Promise.resolve(); };
    HTMLMediaElement.prototype.pause = function () { this.dispatchEvent(new Event("pause")); };
  });
  await page.route("**/teste-138a/**", async (r) => {
    if (r.request().url().endsWith(".svg")) { await new Promise((ok) => setTimeout(ok, 900)); await r.fulfill({contentType: "image/svg+xml", body: SVG}); }
    else await r.fulfill({status: 404, body: ""});
  });
  await page.goto(`${BANCO}${q}`, {waitUntil: "networkidle"});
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
const LARGURA_DO_SELO = `Math.round(${em("selo", ".badge")}.getBoundingClientRect().width * 10) / 10`;
const ESCALA_DO_PRESO = `(() => { const s = ${em("selo", ".badge-anchor .badge-overlay")}; if (!s) return -1; const e = getComputedStyle(s).scale; return e === "none" ? 1 : Math.round(parseFloat(e) * 100) / 100; })()`;
const ALTURA_DO_CODIGO = `Math.round(${em("codigo", "pre")}.getBoundingClientRect().height)`;
const clicar = (page: Page, id: string) => page.locator(`[data-teste="${id}"]`).click();

for (const [nome, q] of [["Gold, claro", "?tema=light"], ["Ember, escuro", "?tema=dark&marca=ember"]] as const) {
  test.describe(nome, () => {
    test("selo: a largura acompanha o texto novo com a mola, e parado volta ao de sempre", async ({page}) => {
      await abrir(page, q);
      const antes = Number(await page.evaluate(LARGURA_DO_SELO));
      const gravando = porQuadro<number>(page, 900, LARGURA_DO_SELO);
      await clicar(page, "trocar");
      const v = await gravando;
      const depois = Number(await page.evaluate(LARGURA_DO_SELO));
      expect(depois).toBeGreaterThan(antes);
      expect(distintos(v), JSON.stringify(v)).toBeGreaterThan(3);
      // Parado, nenhuma largura escrita à mão. (O `useLarguraComMola`, que é de todos, deixa o atributo vazio, `style=""`, ao
      // terminar: o desenho é o mesmo de antes.)
      expect(await page.locator('[data-teste="selo"] .badge').first().getAttribute("style") ?? "").toBe("");
      expect(await page.locator('[data-teste="selo"] .badge').first().textContent()).toBe("In review");
    });

    test("selo: o número rola até o novo", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<string>(page, 1400, `${em("selo", ".badge:nth-child(2)")}.textContent`);
      await clicar(page, "mais7");
      const v = await gravando;
      expect(v.some((x) => x.length > 2), JSON.stringify(v.slice(0, 5))).toBe(true);     // o rolo, no meio
      expect(await page.locator('[data-teste="selo"] .badge').nth(1).textContent()).toBe("15");
    });

    test("selo preso: sai encolhendo (e fica na tela enquanto sai), e entra crescendo do canto", async ({page}) => {
      await abrir(page, q);
      const saindo = porQuadro<number>(page, 500, ESCALA_DO_PRESO);
      await clicar(page, "avisos");
      const s = await saindo;
      expect(s.some((x) => x > 0 && x < 0.95), JSON.stringify(s)).toBe(true);
      expect(s.at(-1)).toBe(-1);                                            // e então deixa a tela
      const entrando = porQuadro<number>(page, 700, ESCALA_DO_PRESO);
      await clicar(page, "avisos");
      const e = await entrando;
      expect(e.some((x) => x > 0 && x < 0.95), JSON.stringify(e)).toBe(true);
      expect(e.at(-1)).toBe(1);
    });

    test("retrato: a foto que chega devagar surge do borrão", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<string>(page, 1800, `(() => { const i = ${em("retrato", ".avatar img")}; return i ? getComputedStyle(i).filter : "-"; })()`);
      await clicar(page, "foto");
      const v = await gravando;
      expect(v.some((x) => x.startsWith("blur(")), JSON.stringify(v.filter((x, i) => i % 10 === 0))).toBe(true);
      expect(v.at(-1)).toBe("none");
    });

    test("grupo: quem entra cresce, e quem sai abre a vaga para os outros andarem", async ({page}) => {
      await abrir(page, q);
      const ESCALAS = `[...${em("grupo", ".avatar-group")}.children].map((a) => Math.round(parseFloat(getComputedStyle(a).scale || "1") * 100) / 100)`;
      const entrando = porQuadro<number[]>(page, 800, ESCALAS);
      await clicar(page, "entra");
      const e = await entrando;
      expect(e.some((x) => x.some((s) => s < 0.95)), JSON.stringify(e.slice(0, 4))).toBe(true);
      const POSICOES = `[...${em("grupo", ".avatar-group")}.children].map((a) => Math.round(a.getBoundingClientRect().left))`;
      const saindo = porQuadro<number[]>(page, 800, POSICOES);
      await clicar(page, "sai");
      const s = await saindo;
      expect(distintos(s.map((x) => x[1])), JSON.stringify(s.slice(0, 6))).toBeGreaterThan(3);
    });

    test("cartão: com o mouse em cima, sobe com a mola e a foto se aproxima", async ({page, browserName}) => {
      test.fixme(browserName === "webkit", QUADROS_DO_WEBKIT_27);
      await abrir(page, q);
      const TOPO = `Math.round(${em("cartao", ".card")}.getBoundingClientRect().top * 10) / 10`;
      const gravando = porQuadro<number>(page, 900, TOPO);
      await page.locator('[data-teste="cartao"] .card').hover();
      const v = await gravando;
      expect(distintos(v), JSON.stringify(v)).toBeGreaterThan(3);
      await page.waitForTimeout(400);
      expect(await page.evaluate(`getComputedStyle(${em("cartao", ".card-media img")}).scale`)).toBe("1.04");
    });

    test("cartão: parado, tem a sombra fina (a `--shadow-sm`, o Victor: \"Sim, sombra em todos\")", async ({page}) => {
      await abrir(page, q);
      const r = await page.evaluate(`(() => {
        const c = ${em("cartao", ".card")};
        const ref = document.createElement("div"); ref.style.boxShadow = "var(--shadow-sm)"; c.parentElement.append(ref);
        const v = {cartao: getComputedStyle(c).boxShadow, token: getComputedStyle(ref).boxShadow}; ref.remove(); return v;
      })()`) as {cartao: string; token: string};
      expect(r.token).not.toBe("none");
      expect(r.cartao).toBe(r.token);
    });

    test("carrossel: o ponto da foto à vista é uma pílula", async ({page}) => {
      await abrir(page, q);
      const largura = await page.evaluate(`getComputedStyle(${em("carrossel", '.carousel-dot[aria-current="true"]')}, "::before").inlineSize`);
      expect(parseFloat(String(largura))).toBe(20);
    });

    test("carrossel: a foto atual para no meio, inteira, e o ponto aceso é o dela", async ({page}) => {
      await abrir(page, q);
      const MEIO = `(() => { const c = ${em("carrossel", ".carousel")}, t = c.querySelector(".carousel-track"), r = t.getBoundingClientRect();
        const meio = r.left + r.width / 2; const i = [...t.children].findIndex((x) => { const b = x.getBoundingClientRect(); return Math.abs(b.left + b.width / 2 - meio) < 2; });
        return [i, [...c.querySelectorAll(".carousel-dot")].findIndex((d) => d.getAttribute("aria-current") === "true")]; })()`;
      expect(await page.evaluate(MEIO)).toEqual([0, 0]);
      for (const n of [1, 2]) {
        await page.locator('[data-teste="carrossel"]').getByRole("button", {name: /next/i}).click();
        await expect.poll(() => page.evaluate(MEIO)).toEqual([n, n]);
      }
    });

    test("carrossel: a ponta embaça só do lado que esconde foto (no começo a da frente; no fim a de trás)", async ({page}) => {
      await abrir(page, q);
      const PONTAS = `(() => { const c = ${em("carrossel", ".carousel")}; return [getComputedStyle(c, "::before").opacity, getComputedStyle(c, "::after").opacity,
        getComputedStyle(c, "::after").backdropFilter]; })()`;
      // O navegador SEM linha do tempo de rolagem (o Firefox 151, medido em 14/12/2026: `CSS.supports("animation-timeline:
      // scroll()")` falso) fica com o corte de antes, como o core escreve: nenhuma faixa, nenhuma máscara na trilha. A prova
      // confere ESSE caminho ali, e o embaçado onde ele existe (o Chromium e o WebKit) — o critério de antes não muda.
      if (!(await page.evaluate(() => CSS.supports("animation-timeline:scroll()")))) {
        expect(await page.evaluate(`(() => { const c = ${em("carrossel", ".carousel")}, t = c.querySelector(".carousel-track");
          return [getComputedStyle(c, "::before").content, getComputedStyle(c, "::after").content, getComputedStyle(t).maskImage]; })()`))
          .toEqual(["none", "none", "none"]);
        return;
      }
      expect(await page.evaluate(PONTAS)).toEqual(["0", "1", "blur(4px)"]);
      await page.evaluate(`(() => { const t = ${em("carrossel", ".carousel-track")}; t.style.scrollBehavior = "auto"; t.scrollLeft = t.scrollWidth; })()`);
      await expect.poll(() => page.evaluate(PONTAS)).toEqual(["1", "0", "blur(4px)"]);
      await page.evaluate(`(() => { const t = ${em("carrossel", ".carousel-track")}; t.scrollLeft = t.clientWidth; })()`);
      await expect.poll(() => page.evaluate(PONTAS)).toEqual(["1", "1", "blur(4px)"]);
    });

    test("player: o ícone de tocar troca saindo do borrão; o vídeo novo esmaece", async ({page}) => {
      await abrir(page, q);
      const icone = porQuadro<string>(page, 600, `getComputedStyle(${em("player", ".media-player button .icon")}).filter`);
      await page.locator('[data-teste="player"] .media-player button').first().click();
      const i = await icone;
      expect(i.some((x) => x.startsWith("blur(")), JSON.stringify(i.slice(0, 5))).toBe(true);
      const tela = porQuadro<number>(page, 700, `Math.round(parseFloat(getComputedStyle(${em("player", ".media-viewport video")}).opacity) * 100) / 100`);
      await clicar(page, "proximo");
      const t = await tela;
      expect(t.some((x) => x < 0.9), JSON.stringify(t.slice(0, 6))).toBe(true);
      expect(t.at(-1)).toBe(1);
    });

    test("conversa: a mensagem nova cresce do lado dela", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<string>(page, 700, `getComputedStyle([...document.querySelectorAll('[data-teste="conversa"] .message-bubble')].at(-1)).scale`);
      await clicar(page, "mandar");
      const v = await gravando;
      expect(v.some((x) => x !== "none" && parseFloat(x) < 0.99), JSON.stringify(v.slice(0, 6))).toBe(true);
    });

    test("caixa de mensagem: a faixa de \"respondendo a\" abre com a mola", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<number>(page, 800, `(() => { const f = ${em("compositor", ".message-composer-context")}; return f ? Math.round(f.getBoundingClientRect().height) : 0; })()`);
      await clicar(page, "responder");
      const v = await gravando;
      expect(distintos(v.filter((x) => x > 0)), JSON.stringify(v)).toBeGreaterThan(3);
    });

    test("código: abre e recolhe com a mola, e o botão troca o texto", async ({page}) => {
      await abrir(page, q);
      const fechado = Number(await page.evaluate(ALTURA_DO_CODIGO));
      const abrindo = porQuadro<number>(page, 1000, ALTURA_DO_CODIGO);
      await page.getByRole("button", {name: "Expand code"}).click();
      const a = await abrindo;
      expect(distintos(a), JSON.stringify(a)).toBeGreaterThan(4);
      expect(a.at(-1)).toBeGreaterThan(fechado);
      await expect(page.getByRole("button", {name: "Collapse code"})).toBeVisible();
      const fechando = porQuadro<number>(page, 1000, ALTURA_DO_CODIGO);
      await page.getByRole("button", {name: "Collapse code"}).click();
      const f = await fechando;
      expect(distintos(f), JSON.stringify(f)).toBeGreaterThan(4);
      expect(f.at(-1)).toBe(fechado);
    });

    test("galeria: com `minTileWidth={200}`, cada foto tem pelo menos 200", async ({page}) => {
      await abrir(page, q);
      const w = Number(await page.evaluate(`Math.round(${em("galeria", ".gallery > li")}.getBoundingClientRect().width)`));
      expect(w).toBeGreaterThanOrEqual(200);
    });
  });
}

test.describe("com menos movimento, nada anda", () => {
  test("o selo troca de largura de uma vez; o preso some e volta sem crescer", async ({page}) => {
    await abrir(page, "", true);
    const gravando = porQuadro<number>(page, 700, LARGURA_DO_SELO);
    await clicar(page, "trocar");
    expect(distintos(await gravando)).toBeLessThanOrEqual(2);
    const preso = porQuadro<number>(page, 400, ESCALA_DO_PRESO);
    await clicar(page, "avisos");
    expect((await preso).every((x) => x === 1 || x === -1)).toBe(true);
  });
  test("a foto do cartão não se aproxima, e o código abre de uma vez", async ({page}) => {
    await abrir(page, "", true);
    await page.locator('[data-teste="cartao"] .card').hover();
    await page.waitForTimeout(400);
    expect(await page.evaluate(`getComputedStyle(${em("cartao", ".card-media img")}).scale`)).toBe("none");
    const abrindo = porQuadro<number>(page, 700, ALTURA_DO_CODIGO);
    await page.getByRole("button", {name: "Expand code"}).click();
    // De uma vez: a recolhida, a inteira, e um quadro a mais do recheio de baixo que entra (100 → 303 → 355) — o mesmo do
    // pacote de antes, medido na 0.100.0. Com a mola seriam dezenas.
    expect(distintos(await abrindo)).toBeLessThanOrEqual(3);
  });
  test("a foto que chega aparece sem borrão", async ({page}) => {
    await abrir(page, "", true);
    const gravando = porQuadro<string>(page, 1600, `(() => { const i = ${em("retrato", ".avatar img")}; return i ? getComputedStyle(i).filter : "-"; })()`);
    await clicar(page, "foto");
    expect((await gravando).some((x) => x.startsWith("blur("))).toBe(false);
  });
});
