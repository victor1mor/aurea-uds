// OS AVISOS E AS JANELAS, COM VIDA (o lote 150, o 1.0-G, a onda 3) — medido no navegador, com mouse e teclado de verdade,
// no banco `apps/keyboard-probe/avisos-janelas.html`. Cada prova reprova com o pacote de antes (a 0.110.0): a gaveta não
// parava nas alturas, o cartão seguido crescia de novo, a linha tirada sumia de uma vez e o "lidas" mudava tudo junto, o
// conteúdo do esqueleto aparecia pronto, a pilha espiava 12, o balão da dica pulava de tamanho, a faixa não tinha o anel, as
// mensagens nem a contagem, o aviso de cookies abria uma janela e o círculo aparecia cheio. E com menos movimento nada se move.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/avisos-janelas.html";
const abrir = async (page: Page, q = "") => {
  await page.goto(`${BANCO}${q}`, {waitUntil: "networkidle"});
  await page.waitForTimeout(200);
  // o que nasce depois da primeira tela "aparece" só depois de a pessoa mexer (o `jaMexeu`)
  await page.mouse.move(2, 2); await page.mouse.down(); await page.mouse.up();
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
const sec = (id: string) => `document.querySelector('[data-teste="${id}"]')`;

for (const [nome, q] of [["Gold, claro", "?tema=light"], ["Ember, escuro", "?tema=dark&marca=ember"]] as const) {
  test.describe(nome, () => {
    test("Drawer snapPoints: a folha abre na menor altura (40%) e, puxada para cima, para na maior (85%)", async ({page}) => {
      await abrir(page, q);
      await page.getByRole("button", {name: "Open sheet"}).click();
      await page.waitForTimeout(1000);
      const alto = page.viewportSize()!.height;
      const visivel = () => page.evaluate(() => innerHeight - document.querySelector(".drawer-bottom")!.getBoundingClientRect().top);
      expect(Math.abs(await visivel() - alto * 0.4), String(await visivel())).toBeLessThan(alto * 0.05);
      const alca = await page.locator(".drawer-bottom .drawer-handle").boundingBox();
      const x = alca!.x + alca!.width / 2, y = alca!.y + 2;
      await page.mouse.move(x, y); await page.mouse.down();
      for (let i = 1; i <= 12; i++) await page.mouse.move(x, y - i * 25);
      await page.mouse.up();
      await page.waitForTimeout(1200);
      expect(Math.abs(await visivel() - alto * 0.85), String(await visivel())).toBeLessThan(alto * 0.05);
    });

    test("HoverCard: o cartão que vem logo depois de outro só esmaece (não cresce de novo)", async ({page}) => {
      await abrir(page, q);
      await page.locator('[data-pessoa="Ana"]').hover();
      await expect(page.locator(".hover-card")).toBeVisible();
      await page.waitForTimeout(400);
      await page.locator('[data-pessoa="Bruno"]').hover();
      await expect(page.locator('.hover-card[data-quick]')).toHaveCount(1, {timeout: 3000});
      const escalas = await porQuadro<string>(page, 300, `getComputedStyle(document.querySelector('.hover-card[data-quick]')).scale`);
      expect(escalas.every((e) => e === "none" || Number(e) === 1), JSON.stringify(escalas)).toBe(true);
    });

    test("NotificationCenter: a linha tirada com o painel aberto fecha a altura; o 'lidas' desce em cascata", async ({page}) => {
      await abrir(page, q);
      await page.getByRole("button", {name: "Remove two in a moment"}).click();
      await page.locator('[data-teste="avisos"] .notification-trigger button').click();
      await expect(page.locator(".notification-panel")).toBeVisible();
      const alturas = await porQuadro<number>(page, 2400, `(() => { const l = document.querySelector('.notification-panel .notification-list'); return l ? Math.round(l.getBoundingClientRect().height) : -1; })()`);
      const vistos = alturas.filter((h) => h > 0);
      expect(distintos(vistos), JSON.stringify(vistos)).toBeGreaterThan(4);
      await expect(page.locator(".notification-panel li")).toHaveCount(2);
      // a cascata: no mesmo quadro, o ponto da primeira já está menor que o da última
      const pontos = porQuadro<number[]>(page, 500, `[...document.querySelectorAll('.notification-panel .notification-dot')].map((d) => Number(getComputedStyle(d).opacity))`);
      await page.getByRole("button", {name: "Mark all as read"}).click();
      const q2 = await pontos;
      expect(q2.some((o) => o.length > 1 && o[0] < o[o.length - 1] - 0.05), JSON.stringify(q2.slice(0, 12))).toBe(true);
    });

    test("Skeleton e DataState: o conteúdo que chega sobe e a altura vai da reserva ao conteúdo", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<{h: number; r: number}>(page, 900, `(() => { const p = ${sec("esqueleto-solto")}.firstElementChild; const r = ${sec("regiao")};
        return {h: Math.round(p.getBoundingClientRect().height), r: Math.round(r.getBoundingClientRect().height)}; })()`);
      await page.getByRole("button", {name: "Toggle loading"}).click();
      const q2 = await gravando;
      expect(distintos(q2.map((x) => x.h)), JSON.stringify(q2.map((x) => x.h))).toBeGreaterThan(4);
      expect(distintos(q2.map((x) => x.r)), JSON.stringify(q2.map((x) => x.r))).toBeGreaterThan(4);
    });

    test("Toast: os de trás espiam 14 (`space3` + `space05`), não 12", async ({page}) => {
      await abrir(page, q);
      await page.getByRole("button", {name: "Add three"}).click();
      await page.waitForTimeout(1500);
      const ty = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => new DOMMatrix(getComputedStyle(t).transform).m42).sort((a, b) => a - b));
      expect(ty.map((v) => Math.round(v))).toEqual([-28, -14, 0]);
    });

    test("Tooltip: o texto novo leva o balão ao tamanho novo com a mola, sem pular", async ({page}) => {
      await abrir(page, q);
      await page.getByRole("button", {name: "Copy link"}).hover();
      await expect(page.locator(".tooltip")).toBeVisible();
      await page.waitForTimeout(500);
      const larguras = porQuadro<number>(page, 700, `Math.round(document.querySelector('.tooltip')?.getBoundingClientRect().width ?? -1)`);
      await page.keyboard.press("c");
      const l = await larguras;
      expect(distintos(l), JSON.stringify(l)).toBeGreaterThan(4);
    });

    test("Banner: o anel dos dias, as mensagens que revezam (com a pausa) e a contagem", async ({page}) => {
      await abrir(page, q);
      await expect(page.locator('[data-teste="teste-gratis"] .banner .progress-circle[role="progressbar"]')).toHaveAttribute("aria-valuenow", "9");
      const anuncio = page.locator('[data-teste="anuncios"] .banner-message');
      const primeira = await anuncio.textContent();
      // a faixa só começa a revezar depois que a pessoa a viu: na tela E depois de mexer na página (a leva 147 a 152,
      // 05/12/2026 — o axe media a mensagem entrando, no meio da troca). O `abrir` já mexeu; fora da tela, ela fica parada
      await page.waitForTimeout(3600);
      expect(await anuncio.textContent()).toBe(primeira);
      await anuncio.scrollIntoViewIfNeeded();
      await page.waitForTimeout(3600);
      expect(await anuncio.textContent()).not.toBe(primeira);
      // pausado, para
      await page.locator('[data-teste="anuncios"]').getByRole("button", {name: "Pause"}).click();
      const parada = await anuncio.textContent();
      await page.mouse.move(2, 2);
      await page.waitForTimeout(3600);
      expect(await anuncio.textContent()).toBe(parada);
      // o texto que se lê (durante o rolo, os rolos ficam escondidos do leitor de tela e o número inteiro fica no `sr-only`)
      const lido = await page.locator('[data-teste="contagem"] .banner-countdown').evaluate((el) => {
        const c = el.cloneNode(true) as HTMLElement; c.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove()); return c.textContent; });
      expect(lido).toMatch(/^\d+d \d\d:\d\d:\d\d$/);
    });

    test("Banner consent inline: a faixa vira o painel no lugar (sem janela), com a altura acompanhando", async ({page}) => {
      await abrir(page, q);
      const faixa = page.locator('[data-teste="cookies"] .banner-consent');
      const alturas = porQuadro<number>(page, 900, `Math.round(${sec("cookies")}.querySelector('.banner-consent').getBoundingClientRect().height)`);
      await page.getByRole("button", {name: "Choose cookies"}).click();
      const h = await alturas;
      expect(distintos(h), JSON.stringify(h)).toBeGreaterThan(4);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(faixa.getByRole("heading", {name: "Cookie preferences"})).toBeFocused();
      await expect(faixa.getByRole("switch")).toHaveCount(2);
    });

    test("ProgressCircle: enche ao aparecer, e a troca de cor é suave", async ({page}) => {
      await abrir(page, q);
      const gravando = porQuadro<number>(page, 700, `(() => { const c = document.querySelector('[data-teste="circulo"] .progress-circle-fill'); return c ? Math.round(parseFloat(getComputedStyle(c).strokeDashoffset)) : -1; })()`);
      await page.getByRole("button", {name: "Show"}).click();
      const v = (await gravando).filter((x) => x >= 0);
      expect(Math.max(...v), JSON.stringify(v)).toBeGreaterThan(90);
      expect(v.at(-1)).toBeLessThan(62);
      await page.waitForTimeout(300);
      for (let i = 0; i < 1; i++) await page.getByRole("button", {name: "More"}).click();
      await page.waitForTimeout(900);
      const cores = porQuadro<string>(page, 400, `getComputedStyle(document.querySelector('[data-teste="circulo"] .progress-circle-fill')).stroke`);
      await page.getByRole("button", {name: "More"}).click();
      const c = await cores;
      expect(distintos(c), JSON.stringify(c)).toBeGreaterThan(2);
    });
  });
}

test.describe("menos movimento", () => {
  test.use({contextOptions: {reducedMotion: "reduce"}});
  test("nada se move: o conteúdo do esqueleto, o balão da dica e o aviso de cookies trocam de uma vez", async ({page}) => {
    await abrir(page, "?tema=light");
    const esq = porQuadro<number>(page, 600, `Math.round(${sec("esqueleto-solto")}.firstElementChild.getBoundingClientRect().height)`);
    await page.getByRole("button", {name: "Toggle loading"}).click();
    expect(distintos(await esq)).toBeLessThanOrEqual(2);
    const ck = porQuadro<number>(page, 600, `Math.round(${sec("cookies")}.querySelector('.banner-consent').getBoundingClientRect().height)`);
    await page.getByRole("button", {name: "Choose cookies"}).click();
    expect(distintos(await ck)).toBeLessThanOrEqual(2);
    // e a barra de anúncios não reveza sozinha
    const anuncio = page.locator('[data-teste="anuncios"] .banner-message');
    const primeira = await anuncio.textContent();
    await page.waitForTimeout(3600);
    expect(await anuncio.textContent()).toBe(primeira);
  });
});
