import {test, expect, type Page} from "@playwright/test";

// O LOTE C DA AUDITORIA DA CODEX (10/12/2026), aprovado pelo Victor na bancada (Gold e Ember, claro e escuro):
// "Aprovo os cinco".
//   1. AUR-002 — a letra do atalho da busca (Ctrl K) passa à cor do texto: era 3,86:1 a 4,18:1 (mínimo 4,5:1).
//   2. AUR-003 — cada etapa da barra do Quick Start tinha 13,5 × 12 de toque em 390 (1,8 em 320): o toque passa a 44 de
//      altura na peça (`Stepper variant="bar"`, como o nativo) e, no celular, a barra desce para uma linha só dela.
//   3. O ponto do `Status` do exemplo do `NavList` sai na cor que o código mostra (`variant="success"`).
//   4. O Playground do `Input` oferece `aria-invalid` (o erro da web) no lugar do `invalid`, que é só do nativo.
// O `Code numeric` está no `tests/unit/tipografia.test.tsx`.
// Provado contra o defeito: com `SITE` apontando para o site montado de `f5a80404b` (antes do lote), os quatro reprovam.
const SITE = process.env.SITE ?? "/apps/catalog";

// O contraste da WCAG, com a cor da letra e os fundos translúcidos somados até o primeiro fundo opaco.
async function contraste(page: Page, seletor: string) {
  return page.evaluate((sel) => {
    const el = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length) as HTMLElement;
    const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", {willReadFrequently: true})!;
    const rgba = (s: string) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const sobre = (t: number[], b: number[]) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3])).concat(1);
    const lum = (c: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const pilha: number[][] = [];
    for (let e: Element | null = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) pilha.push(c); if (c[3] >= 1) break; }
    let fundo = [255, 255, 255, 1]; for (let i = pilha.length - 1; i >= 0; i--) fundo = sobre(pilha[i], fundo);
    const letra = sobre(rgba(getComputedStyle(el).color), fundo); const a = lum(letra), b = lum(fundo);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }, seletor);
}

for (const marca of ["", "ember"]) for (const tema of ["light", "dark"]) {
  test(`AUR-002: o atalho da busca passa de 4,5:1 (${marca || "gold"}, ${tema}), parado, com o mouse e com o foco`, async ({page}) => {
    await page.setViewportSize({width: 1440, height: 1000});
    await page.goto(`${SITE}/index.html`);
    await page.addStyleTag({content: "*,*::before,*::after{transition:none!important}"});
    await page.evaluate(([m, t]) => { const h = document.documentElement; if (m) h.dataset.brand = m; else delete h.dataset.brand; h.dataset.theme = t; }, [marca, tema]);
    const busca = page.locator(".site-search").first();
    await expect(busca.locator(".kbd").first()).toBeVisible();
    expect(await contraste(page, ".site-search .kbd")).toBeGreaterThanOrEqual(4.5);
    await busca.hover();
    expect(await contraste(page, ".site-search .kbd")).toBeGreaterThanOrEqual(4.5);
    await busca.focus();
    expect(await contraste(page, ".site-search .kbd")).toBeGreaterThanOrEqual(4.5);
  });
}

for (const largura of [320, 390]) {
  test(`AUR-003: cada etapa do Quick Start tem toque de 24 de largura e 44 de altura em ${largura}, sem cobrir a vizinha`, async ({page}) => {
    await page.setViewportSize({width: largura, height: 800});
    await page.goto(`${SITE}/docs-quick-start.html`);
    const barra = page.locator('[data-qs-setup="web"] .stepper-bar');
    await barra.scrollIntoViewIfNeeded();
    const etapas = await barra.evaluate((b) => [...b.querySelectorAll(".step-trigger")].map((t) => {
      const r = t.getBoundingClientRect(); const a = getComputedStyle(t, "::after");
      const toque = a.position === "absolute" && a.content !== "none";
      return {href: t.getAttribute("href"), cx: r.x + r.width / 2, cy: r.y + r.height / 2,
        largura: toque ? r.width - 2 * parseFloat(a.left) : r.width, altura: toque ? r.height - 2 * parseFloat(a.top) : r.height,
        barra: r.height};
    }));
    expect(etapas).toHaveLength(6);
    for (const e of etapas) {
      expect(e.largura).toBeGreaterThanOrEqual(24);
      expect(e.altura).toBeGreaterThanOrEqual(44);
      expect(e.barra).toBe(12); // a parte que se vê não muda
      // o centro e os pontos 18 acima e abaixo caem no link da própria etapa
      for (const dy of [0, -18, 18]) {
        const alvo = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest(".step-trigger")?.getAttribute("href"), [e.cx, e.cy + dy]);
        expect(alvo).toBe(e.href);
      }
    }
    // tocar acima da barra leva à etapa, e a página não rola de lado
    await page.mouse.click(etapas[2].cx, etapas[2].cy - 15);
    await expect(page).toHaveURL(new RegExp(`${etapas[2].href}$`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

// A barra numa linha só dela é da PEÇA, não do site (a trava do site, check 52; o Victor: "Na peça, para todos", 10/12/2026):
// na página do `Stepper`, a barra do exemplo desce abaixo do nome em 390, e fica na linha numa tela larga.
for (const [largura, desce] of [[390, true], [1280, false]] as const) {
  test(`AUR-003: a barra do Stepper ${desce ? "desce para uma linha só dela" : "fica na linha"} em ${largura}`, async ({page}) => {
    await page.setViewportSize({width: largura, height: 900});
    await page.goto(`${SITE}/stepper.html`);
    const m = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".stepper-bar")].find((x) => x.getClientRects().length && !x.closest("[inert]"))!;
      const nome = b.querySelector(".stepper-bar-label")!.getBoundingClientRect(), lista = b.querySelector(".stepper")!.getBoundingClientRect();
      const t = b.querySelector(".step-trigger")!.getBoundingClientRect();
      return {abaixo: lista.top >= nome.bottom, largura: t.width};
    });
    expect(m.abaixo).toBe(desce);
    expect(m.largura).toBeGreaterThanOrEqual(24);
  });
}

test("o ponto do Status no exemplo do NavList sai na cor do variant do código", async ({page}) => {
  await page.goto(`${SITE}/navlist.html`);
  const status = page.locator(".status", {hasText: "Live"}).first();
  await expect(status).toBeAttached();
  await expect(status).toHaveClass(/status-success/);
});

test("o Playground do Input oferece aria-invalid, e o campo fica com erro", async ({page}) => {
  await page.goto(`${SITE}/input.html`);
  const palco = page.getByRole("region", {name: "Playground"});
  const estado = palco.locator('[data-comp-estado="aria-invalid"]');
  await expect(estado).toBeAttached();
  await estado.check({force: true});
  await expect(palco.locator("input:not([type=checkbox])").first()).toHaveAttribute("aria-invalid", "true");
  await expect(palco).toContainText("aria-invalid");
});

// O GRUPO W2 (11/12/2026, o Victor: "Aprovo tudo"): o `IconButton` com `fullWidth` ocupa a linha. Era 36 em qualquer
// largura — o `.btn-icon` vinha depois do `.btn-block` no CSS. Em cada tamanho, porque cada um tem a sua largura.
// Provado contra o defeito: com `SITE` no site de antes do grupo W2, as larguras saem 26 a 50 (36 no md) e o teste reprova.
test("W2: o IconButton com fullWidth ocupa a linha, em todo tamanho", async ({page}) => {
  await page.goto(`${SITE}/iconbutton.html`);
  const larguras = await page.evaluate(() => {
    const caixa = document.createElement("div"); caixa.style.cssText = "width:300px"; document.body.prepend(caixa);
    return ["", "btn-xs", "btn-sm", "btn-lg", "btn-xl"].map((t) => {
      const b = document.createElement("button"); b.className = `btn btn-primary btn-icon btn-block ${t}`.trim(); caixa.append(b);
      return Math.round(b.getBoundingClientRect().width);
    });
  });
  expect(larguras).toEqual([300, 300, 300, 300, 300]);
});

test("W2: no exemplo do IconButton, o Send ocupa a linha do cartão e os três de anexo dividem a fileira", async ({page}) => {
  await page.goto(`${SITE}/iconbutton.html`);
  const det = page.locator("details.accordion-item").filter({has: page.locator("summary b", {hasText: /^Wide icon buttons$/})}).first();
  await det.evaluate((d) => { (d as HTMLDetailsElement).open = true; });
  const painel = det.locator("[data-vivo]").first();
  await painel.scrollIntoViewIfNeeded();
  await expect(painel).toHaveAttribute("data-ligada", "sim");
  const enviar = painel.getByRole("button", {name: "Send"});
  const fila = await painel.locator(".cluster").first().boundingBox();
  expect((await enviar.boundingBox())!.width).toBeCloseTo(fila!.width, 0);
  const anexos = await Promise.all(["Take a photo", "Pick an image", "Record audio"].map(async (n) => (await painel.getByRole("button", {name: n}).boundingBox())!.width));
  expect(Math.max(...anexos) - Math.min(...anexos)).toBeLessThan(1);
  await painel.getByRole("button", {name: "Take a photo"}).click();
  await expect(painel).toContainText("Camera opened.");
});
