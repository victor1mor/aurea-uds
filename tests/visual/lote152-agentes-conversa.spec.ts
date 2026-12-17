// OS AGENTES, A CONVERSA E OS BLOCOS DE PÁGINA COM VIDA (o lote 152, o 1.0-G, a onda 3; ADR-0096) — medido no navegador, com
// mouse de verdade, no banco `apps/keyboard-probe/agentes.html` (os casos `c152-*`, no fim). Cada prova reprova com o pacote de
// antes: a resposta aparecia inteira, o "pensando" e as reações não existiam, a conversa pulava a altura nova, o botão de
// enviar não virava o de parar, os eventos novos e os não lidos não existiam, o ponto do agente não girava, a ponta da barra
// não brilhava e não havia conectores, a seta dos detalhes trocava seca, o rótulo do KPI trocava seco, a saúde não tinha
// escolhido nem latência, o gasto não tinha linha, a memória não saía do campo, o retrato não dizia o nome, a seta do código
// não existia, a abertura e o botão que guarda a largura não existiam. E com "menos movimento", nada disso anda.
import {expect, test, type Page} from "@playwright/test";
import {QUADROS_DO_WEBKIT_27} from "./webkit-27";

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
const estilo = (teste: string, sel: string, prop: string, pseudo = "") =>
  `(() => { const e = ${em(teste, sel)}; return e ? getComputedStyle(e${pseudo ? `, "${pseudo}"` : ""}).${prop} : "-"; })()`;
const clicar = async (page: Page, teste: string) => {
  const alvo = page.locator(`[data-teste="${teste}"]`).first();
  await alvo.scrollIntoViewIfNeeded();
  const b = await alvo.boundingBox();
  await page.mouse.click(b!.x + b!.width / 2, b!.y + b!.height / 2);
};

test.describe("lote 152 · os agentes, a conversa e os blocos com vida", () => {
  test("a resposta chega em pedaços que esmaecem e volta a ser um texto só", async ({page}) => {
    await abrir(page);
    const op = porQuadro<string>(page, 1800, `(() => { const c = [...document.querySelectorAll('[data-teste="c152-conversa"] .message-chunk')];
      return c.length ? Math.min(...c.map((e) => Number(getComputedStyle(e).opacity))).toFixed(2) : "-"; })()`);
    await clicar(page, "c152-fluxo");
    const v = (await op).filter((o) => o !== "-");
    expect(v.length, "a resposta chega em pedaços").toBeGreaterThan(0);
    expect(v.some((o) => Number(o) < 0.9), "o pedaço novo começa apagado").toBe(true);
    await expect(page.locator('[data-teste="c152-conversa"] .message-chunk'), "no fim, um texto só").toHaveCount(0);
    await expect(page.locator('[data-message-id="fluxo"]')).toContainText("after the second pass over the data");
  });

  test("o pensando aparece com o brilho de trabalhando", async ({page}) => {
    await abrir(page);
    await clicar(page, "c152-pensa");
    const brilho = page.locator('[data-message-id="pensa"] .message-thinking .text-shimmer');
    await expect(brilho).toHaveText("Thinking");
    expect(await brilho.evaluate((e) => getComputedStyle(e).animationName)).toBe("text-shimmer");
  });

  test("a conversa desliza pela altura nova em vez de pular", async ({page}) => {
    await abrir(page);
    const tr = porQuadro<string>(page, 900, `(() => { const b = document.querySelector('[data-message-id="c6"] .message-bubble'); return b ? getComputedStyle(b).translate : "-"; })()`);
    await clicar(page, "c152-chega");
    const v = await tr;
    expect(v.some((t) => t !== "none" && t !== "0px" && t !== "-"), "a mensagem de cima começa abaixo e sobe").toBe(true);
    expect(v.at(-1) === "none" || v.at(-1) === "0px", "e assenta").toBe(true);
  });

  test("as reações: a nova cresce e a contagem muda ao apertar", async ({page}) => {
    await abrir(page);
    const esc = porQuadro<string>(page, 600, `(() => { const r = document.querySelector('[data-teste="c152-conversa"] .message-reaction:nth-child(2)'); return r ? getComputedStyle(r).scale : "-"; })()`);
    await clicar(page, "c152-reacao");
    const v = (await esc).filter((x) => x !== "-");
    expect(v.some((x) => x !== "none" && Number(x.split(" ")[0]) < 0.95), "a reação nova começa menor").toBe(true);
    const r = page.locator('[data-teste="c152-conversa"] button.message-reaction').first();
    await expect(r).toHaveAttribute("aria-pressed", "false");
    await r.click();
    await expect(r).toHaveAttribute("aria-pressed", "true");
    await expect(r).toHaveAccessibleName("Thumbs up 3");
  });

  test("enviar vira parar, no mesmo botão", async ({page}) => {
    await abrir(page);
    const botao = page.locator('[data-teste="c152-compositor"] .message-composer > .btn').last();
    await expect(botao).toHaveAccessibleName("Send");
    const antes = await botao.elementHandle();
    await clicar(page, "c152-gerar");
    await expect(botao).toHaveAccessibleName("Stop");
    expect(await botao.evaluate((b, a) => b === a, antes), "é o mesmo botão (o foco não se perde)").toBe(true);
    await botao.click();
    await expect(botao).toHaveAccessibleName("Send");
  });

  test("os eventos novos esperam atrás do botão, que abre a própria linha", async ({page}) => {
    await abrir(page);
    const h = porQuadro<number>(page, 900, `(() => { const e = ${em("c152-eventos", ".event-pending")}; return e ? Math.round(e.getBoundingClientRect().height) : -1; })()`);
    await clicar(page, "c152-espera");
    const v = (await h).filter((x) => x >= 0);
    expect(distintos(v), "a linha do botão abre quadro a quadro").toBeGreaterThan(3);
    const novos = page.locator('[data-teste="c152-eventos"] .event-pending .btn');
    await expect(novos).toContainText("1 new events");
    await novos.click();
    await expect(page.locator('[data-teste="c152-eventos"] .event-pending')).toHaveCount(0);
    await expect(page.locator('[data-teste="c152-eventos"] .event-item').first()).toContainText("New event 1");
  });

  test("marcar como lidos passa a linha que apaga os pontos", async ({page}) => {
    await abrir(page);
    await expect(page.locator('[data-teste="c152-eventos"] .event-item[data-unread] .event-unread')).toHaveCount(3);
    const viu = page.evaluate(() => new Promise<boolean>((ok) => {
      const raiz = document.querySelector('[data-teste="c152-eventos"]')!;
      const obs = new MutationObserver(() => { if (raiz.querySelector(".event-sweep")) { obs.disconnect(); ok(true); } });
      obs.observe(raiz, {subtree: true, childList: true}); setTimeout(() => ok(false), 1500);
    }));
    await clicar(page, "c152-lidos");
    expect(await viu, "a linha desce").toBe(true);
    await expect(page.locator('[data-teste="c152-eventos"] .event-sweep, [data-teste="c152-eventos"] .event-unread'), "e tudo some no fim").toHaveCount(0);
  });

  test("o agente trabalhando: o ponto vira o anel que gira", async ({page}) => {
    await abrir(page);
    const dot = page.locator('[data-teste="estado"] .status[data-state="running"] .status-dot');
    expect(await dot.evaluate((e) => getComputedStyle(e).animationName)).toBe("spin");
    const ang = await porQuadro<string>(page, 300, `getComputedStyle(document.querySelector('[data-teste="estado"] .status-dot')).transform`);
    expect(distintos(ang), "gira").toBeGreaterThan(3);
  });

  test("o rastro: a ponta ativa brilha, e ao terminar o canto arredonda; os conectores se desenham", async ({page}) => {
    await abrir(page);
    const ponta = page.locator('[data-teste="c152-rastro"] .trace-span[data-active] .trace-bar');
    expect(await ponta.evaluate((e) => getComputedStyle(e, "::after").animationName)).toBe("aurea-ponta-brilha");
    expect(await ponta.evaluate((e) => getComputedStyle(e).borderStartEndRadius)).toBe("0px");
    const raio = porQuadro<string>(page, 800, estilo("c152-rastro", ".trace-span:nth-child(3) .trace-bar", "borderStartEndRadius"));
    await clicar(page, "c152-termina");
    expect(distintos(await raio), "o canto arredonda quadro a quadro").toBeGreaterThan(3);
    const elos = page.locator('[data-teste="c152-rastro"] .trace-link');
    await expect(elos).toHaveCount(2);
    expect(await elos.first().evaluate((e) => e.getBoundingClientRect().height), "o conector tem comprimento").toBeGreaterThan(4);
    const rec = porQuadro<string>(page, 600, estilo("c152-rastro", ".trace-span:nth-child(4) .trace-link", "clipPath"));
    await clicar(page, "c152-passo");
    expect((await rec).some((c) => c.startsWith("inset") && c !== "inset(0px)"), "o conector novo se desenha").toBe(true);
  });

  test("a seta dos detalhes gira com a mola", async ({page}) => {
    await abrir(page);
    const giro = porQuadro<string>(page, 600, estilo("execucao", ".invocation-step details > summary", "rotate", "::before"));
    await page.locator('[data-teste="execucao"] summary').first().click();
    const v = await giro;
    expect(distintos(v), "gira quadro a quadro").toBeGreaterThan(3);
    expect(v.at(-1)).toBe("90deg");
  });

  test("o KPI: o rótulo novo entra do lado em que o número andou", async ({page}) => {
    await abrir(page);
    const op = porQuadro<string>(page, 900, `Number(getComputedStyle(${em("c152-kpi", ".kpi .muted")}).opacity).toFixed(2)`);
    await clicar(page, "c152-periodo");
    const v = await op;
    expect(v.some((o) => Number(o) < 0.9), "começa apagado").toBe(true);
    expect(v.at(-1)).toBe("1.00");
  });

  test("a saúde: o destaque desliza até o escolhido, e a linha de latência muda de forma", async ({page, browserName}) => {
    test.fixme(browserName === "webkit", QUADROS_DO_WEBKIT_27);
    await abrir(page);
    const sel = page.locator('[data-teste="c152-saude"] .health-cell[data-selected]');
    await expect(sel).toContainText("API");
    const x = porQuadro<string>(page, 600, `(() => { const h = ${em("c152-saude", ".health-highlight")}; return h ? getComputedStyle(h).translate : "-"; })()`);
    const d = porQuadro<string>(page, 900, `getComputedStyle(${em("c152-saude", ".health-latency path")}).d`);
    await page.locator('[data-teste="c152-saude"] .health-select', {hasText: "Database"}).click();
    expect(distintos((await x).filter((t) => t !== "-")), "o destaque anda").toBeGreaterThan(3);
    expect(distintos(await d), "a linha muda de forma").toBeGreaterThan(3);
    await expect(sel).toContainText("Database");
    await expect(page.locator('[data-teste="c152-saude"] .health-select', {hasText: "Database"})).toHaveAttribute("aria-pressed", "true");
  });

  test("o gasto: o trecho novo da linha se desenha", async ({page}) => {
    await abrir(page);
    const tr = porQuadro<string>(page, 900, estilo("c152-gasto", ".cost-meter-line path", "strokeDashoffset"));
    await clicar(page, "c152-gasta");
    expect(distintos(await tr), "o traço anda").toBeGreaterThan(3);
  });

  test("a memória nova sai do campo e desliza até o lugar", async ({page, browserName}) => {
    test.fixme(browserName === "webkit", QUADROS_DO_WEBKIT_27);
    await abrir(page);
    await page.locator('[data-teste="c152-lembra"]').scrollIntoViewIfNeeded();
    const ys = porQuadro<[number, number]>(page, 900, `(() => { const c = ${em("c152-memoria", "[data-copia]")}; const i = ${em("c152-memoria", "input")};
      return c ? [Math.round(c.getBoundingClientRect().top), Math.round(i.getBoundingClientRect().top)] : [-1, 0]; })()`);
    await clicar(page, "c152-lembra");
    const v = (await ys).filter((y) => y[0] >= 0);
    expect(v.length, "a cópia voa").toBeGreaterThan(3);
    expect(Math.abs(v[0]![0] - v[0]![1]), "sai do campo").toBeLessThan(12);
    expect(distintos(v.map((y) => y[0])), "e desliza").toBeGreaterThan(3);
    await expect(page.locator('[data-teste="c152-memoria"] [data-copia]'), "e pousa").toHaveCount(0);
    await expect(page.locator('[data-teste="c152-memoria"] .memory-entry').first()).toContainText("Works in Lisbon");
  });

  test("o retrato sob o mouse vem para a frente e diz o nome", async ({page}) => {
    await abrir(page);
    const av = page.locator('[data-teste="c152-retratos"] .avatar').nth(1);
    await av.scrollIntoViewIfNeeded();
    await av.hover();
    await expect(page.locator('[data-teste="c152-retratos"] .avatar-group-tip')).toHaveText("Bruno Reis");
    expect(await av.evaluate((e) => getComputedStyle(e).maskImage)).toBe("none");
    await page.mouse.move(0, 0);
    await expect(page.locator('[data-teste="c152-retratos"] .avatar-group-tip')).toHaveCount(0);
  });

  test("a seta do código gira ao abrir", async ({page}) => {
    await abrir(page);
    const giro = porQuadro<string>(page, 600, estilo("c152-codigo", ".code-block-toggle-caret", "rotate"));
    await page.locator('[data-teste="c152-codigo"] .code-block-toggle').click();
    const v = await giro;
    expect(distintos(v)).toBeGreaterThan(3);
    expect(v.at(-1)).toBe("180deg");
  });

  test("a abertura sobe em ordem de leitura, por recorte, sem esmaecer", async ({page}) => {
    await abrir(page);
    const tt = porQuadro<[string, string]>(page, 900, `(() => { const t = ${em("c152-abertura", ".section-hero-title")}; const s = getComputedStyle(t); return [s.translate, s.opacity]; })()`);
    await clicar(page, "c152-de-novo");
    const v = await tt;
    expect(distintos(v.map((x) => x[0])), "o título sobe").toBeGreaterThan(3);
    expect(v.every((x) => x[1] === "1"), "nunca meio apagado").toBe(true);
    await page.waitForFunction(() => document.querySelector('[data-teste="c152-abertura"] .section-hero-title')!.getAnimations().length === 0);
    expect(await page.locator('[data-teste="c152-abertura"] .section-hero-title').evaluate((e) => getComputedStyle(e).clipPath), "no fim, nada recortado").toBe("none");
  });

  test("o botão que guarda a largura: o texto troca e o formulário não anda", async ({page}) => {
    await abrir(page);
    const b = page.locator('[data-teste="c152-assina"]');
    const w0 = (await b.boundingBox())!.width;
    await b.click();
    await expect(b).toHaveText("Done");
    await page.waitForTimeout(900);
    expect(Math.abs((await b.boundingBox())!.width - w0), "a largura fica").toBeLessThan(0.5);
  });

  test("com menos movimento, nada anda (e o anel gira devagar, como a rodinha)", async ({page}) => {
    await abrir(page, true);
    const tr = porQuadro<string>(page, 600, `(() => { const b = document.querySelector('[data-message-id="c6"] .message-bubble'); return b ? getComputedStyle(b).translate : "-"; })()`);
    await clicar(page, "c152-chega");
    expect((await tr).every((t) => t === "none" || t === "0px" || t === "-")).toBe(true);
    const op = porQuadro<string>(page, 600, `Number(getComputedStyle(${em("c152-kpi", ".kpi .muted")}).opacity).toFixed(2)`);
    await clicar(page, "c152-periodo");
    expect((await op).every((o) => o === "1.00")).toBe(true);
    await clicar(page, "c152-lidos");
    await page.waitForTimeout(50);
    await expect(page.locator('[data-teste="c152-eventos"] .event-sweep')).toHaveCount(0);
    // o anel PARA com menos movimento (decisão de 05/12/2026)
    expect(await page.locator('[data-teste="estado"] .status-dot').evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
    // a abertura não anima nada (sem a regra dela, a espera entre as linhas deixava o texto escondido por um instante)
    await clicar(page, "c152-de-novo");
    expect(await page.locator('[data-teste="c152-abertura"] .section-hero-title').evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
  });
});
