import {test, expect, type Page} from "@playwright/test";
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";

// A CAIXA DE EXEMPLO (o item 39 da prontidão da 1.0, 29/12/2026). Três distâncias, medidas em TODAS as caixas das páginas
// de peça, com o exemplo aberto:
//  1. o título aberto não encosta no teto nem no chão do cartão (o recheio é o `--space-4`);
//  2. o canto de fora e o de dentro são concêntricos — e o de fora é o do canto contínuo onde o navegador o desenha (antes,
//     a casca do site punha o raio do token sem a escala: curva menor por fora, e uma cunha nos cantos);
//  3. o "Full width" nunca cobre nem encosta no exemplo, e a peça que já tinha espaço não sai do lugar.
// Provado contra o defeito: contra o site de antes, os três reprovam.
const RAIZ = "apps/catalog";
const PAGINAS = readdirSync(join(process.cwd(), RAIZ))
  .filter((f) => f.endsWith(".html") && readFileSync(join(process.cwd(), RAIZ, f), "utf8").includes('class="comp-uso"'));
const PARTES = 4;

async function abrirTudo(page: Page, pagina: string) {
  await page.goto(`/${RAIZ}/${pagina}`);
  await page.evaluate(async () => {
    // Sem o `name`, os acordeões não se fecham uns aos outros: todos os exemplos abertos de uma vez.
    for (const d of document.querySelectorAll("details")) { d.removeAttribute("name"); d.open = true; }
    // A moldura carrega quando chega perto da tela.
    for (const f of document.querySelectorAll<HTMLIFrameElement>(".demo-frame")) {
      f.scrollIntoView();
      for (let i = 0; i < 100; i++) {
        const d = f.contentDocument;
        if (d?.readyState === "complete" && d.body?.childElementCount && f.contentWindow!.location.pathname.includes("/embeds/")) break;
        await new Promise((r) => setTimeout(r, 50));
      }
    }
    scrollTo({top: 0, behavior: "instant"});
    await document.fonts.ready;
  });
  // Com "menos movimento" toda transição vira um instante, e não zero: medir no mesmo quadro lê o valor de antes.
  await page.waitForTimeout(250);
}

// Tudo no navegador: devolve as falhas em texto, e quantas coisas mediu (para o teste não passar vazio).
const conferir = () => {
  const falhas: string[] = [];
  const n = {titulos: 0, caixas: 0, botoes: 0};
  // Uma régua por token: reaproveitar a mesma dispara a transição do "menos movimento" e devolve o valor anterior.
  const token = (nome: string) => {
    const regua = document.body.appendChild(document.createElement("div"));
    regua.style.cssText = `position:absolute;inline-size:var(${nome})`;
    const largura = regua.getBoundingClientRect().width;
    regua.remove();
    return largura;
  };
  const recheio = token("--space-4"), folga = token("--space-2"), raio = token("--radius-card");
  if (recheio !== 16 || folga !== 8 || raio !== 22) falhas.push(`a régua leu ${recheio}, ${folga}, ${raio}`);

  for (const s of document.querySelectorAll(".comp-exemplo > details[open] > summary")) {
    n.titulos++;
    const q = s.getBoundingClientRect(), t = s.querySelector(".comp-ex-texto")!.getBoundingClientRect();
    if (t.top - q.top < recheio - 0.5 || q.bottom - t.bottom < recheio - 0.5)
      falhas.push(`título "${t && s.querySelector("b")!.textContent}": ${(t.top - q.top).toFixed(1)} em cima, ${(q.bottom - t.bottom).toFixed(1)} embaixo (pede ${recheio})`);
  }

  const transparente = (c: string) => c === "rgba(0, 0, 0, 0)" || c === "transparent";
  type R = {l: number; r: number; t: number; b: number; quem: string};
  // O que se VÊ dentro da prévia: texto, desenho, controle e caixa pintada — também dentro da moldura.
  const pintados = (raizEl: Element, dx: number, dy: number, out: R[]) => {
    const doc = raizEl.ownerDocument, janela = doc.defaultView!;
    for (const e of raizEl.querySelectorAll("*")) {
      if (!e.checkVisibility({opacityProperty: true, visibilityProperty: true}) || e.closest(".sr-only, template")) continue;
      if (e.parentElement?.closest("svg")) continue;
      const r = e.getBoundingClientRect();
      const juntar = (q: DOMRect) => { if (q.width > 1 && q.height > 1) out.push({l: q.left + dx, r: q.right + dx, t: q.top + dy, b: q.bottom + dy, quem: `${e.localName}.${e.getAttribute("class")?.split(" ")[0]}`}); };
      if (e.localName === "iframe") {
        const d = (e as HTMLIFrameElement).contentDocument;
        if (d?.body) pintados(d.body, dx + r.left, dy + r.top, out);
        continue;
      }
      // A raiz do documento da moldura é a própria prévia, e não a peça.
      if (e.id === "root") continue;
      const s = janela.getComputedStyle(e);
      if (["img", "svg", "input", "textarea", "select", "button", "video", "canvas"].includes(e.localName)
        || !transparente(s.backgroundColor) || s.boxShadow !== "none" || s.backgroundImage !== "none") juntar(r);
      for (const no of e.childNodes) {
        if (no.nodeType !== 3 || !no.textContent!.trim()) continue;
        const faixa = doc.createRange();
        faixa.selectNodeContents(no);
        for (const q of faixa.getClientRects()) juntar(q);
      }
    }
    return out;
  };

  document.querySelectorAll<HTMLElement>(".demo").forEach((d, i) => {
    if (!d.checkVisibility()) return;
    const titulo = d.closest(".accordion-item")?.querySelector("b")?.textContent ?? "o exemplo principal";
    const onde = `caixa ${i} (${titulo})`;
    const s = getComputedStyle(d), painel = d.querySelector<HTMLElement>(':scope > .demo-panel[data-panel="preview"]');
    if (!painel) return;
    n.caixas++;
    // Os cantos: o de fora é o token (vezes 1,5 onde o canto contínuo é desenhado) e o da prévia cabe dentro dele.
    const forma = s.getPropertyValue("corner-top-left-shape");
    const continuo = forma !== "" && forma !== "round" && forma !== "superellipse(1)";
    const fora = parseFloat(s.borderTopLeftRadius), pede = continuo ? raio * 1.5 : raio;
    if (Math.abs(fora - pede) > 0.5) falhas.push(`${onde}: canto de fora ${fora}, pede ${pede}`);
    if (d.classList.contains("demo-stacked")) {
      const dentro = parseFloat(getComputedStyle(painel).borderTopLeftRadius), cabe = fora - parseFloat(s.borderTopWidth);
      // Menor que o que cabe em mais de 1 deixa um degrau; maior deixa a cunha.
      if (dentro > cabe + 0.1 || cabe - dentro > 1) falhas.push(`${onde}: canto de dentro ${dentro}, o de fora menos a borda é ${cabe}`);
    }

    const botao = d.querySelector<HTMLElement>(":scope > .tela-cheia-abrir");
    if (!botao || !botao.checkVisibility()) return;
    n.botoes++;
    const rb = botao.getBoundingClientRect(), rp = painel.getBoundingClientRect();
    for (const q of pintados(painel, 0, 0, [])) {
      // Só o que está à vista: o que rola para fora da prévia não conta.
      const v = {t: Math.max(q.t, rp.top), l: Math.max(q.l, rp.left), r: Math.min(q.r, rp.right), b: Math.min(q.b, rp.bottom)};
      if (v.r - v.l <= 1 || v.b - v.t <= 1) continue;
      const fx = Math.max(0, rb.left - v.r, v.l - rb.right), fy = Math.max(0, rb.top - v.b, v.t - rb.bottom);
      if (Math.max(fx, fy) < folga - 0.5) {
        falhas.push(`${onde}: o "Full width" a ${Math.max(fx, fy).toFixed(1)} de ${q.quem} (pede ${folga})`);
        break;
      }
    }
  });
  return {falhas, n};
};

for (const largura of [1280, 390]) {
  for (let parte = 0; parte < PARTES; parte++) {
    test(`a caixa de exemplo, ${largura} de largura, parte ${parte + 1} de ${PARTES}: título, cantos e "Full width"`, async ({page}) => {
      test.setTimeout(240_000);
      await page.setViewportSize({width: largura, height: 900});
      await page.emulateMedia({reducedMotion: "reduce"});
      const falhas: string[] = [];
      const soma = {titulos: 0, caixas: 0, botoes: 0};
      for (const pagina of PAGINAS.filter((_, i) => i % PARTES === parte)) {
        await abrirTudo(page, pagina);
        let r = await page.evaluate(conferir);
        // O título que acabou de abrir chega ao recheio dele um instante depois, e a máquina cheia (o WebKit) mede antes. O
        // que é defeito continua lá em todas as leituras.
        for (let i = 0; i < 6 && r.falhas.length; i++) { await page.waitForTimeout(500); r = await page.evaluate(conferir); }
        falhas.push(...r.falhas.map((f) => `${pagina} · ${f}`));
        soma.titulos += r.n.titulos; soma.caixas += r.n.caixas; soma.botoes += r.n.botoes;
      }
      expect(soma.titulos, "mediu títulos").toBeGreaterThan(30);
      expect(soma.caixas, "mediu caixas").toBeGreaterThan(80);
      // No celular o "Full width" não aparece (30/12/2026): só o link "Open full size", e nem toda parte tem um.
      if (largura >= 768) expect(soma.botoes, "mediu botões").toBeGreaterThan(80);
      expect(falhas.length, `${falhas.length} falhas:\n${falhas.slice(0, 25).join("\n")}`).toBe(0);
    });
  }
}

// A caixa de exemplo que está DENTRO de outra é a peça mostrada: o botão do site ficava em cima das abas dela.
test("a caixa de exemplo dentro de outra não ganha o \"Full width\"", async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await abrirTudo(page, "codeblock.html");
  expect(await page.locator(".demo .demo").count(), "há caixa dentro de caixa").toBeGreaterThan(0);
  await expect(page.locator(".demo .demo > .tela-cheia-abrir:visible")).toHaveCount(0);
});

// NO CELULAR o "Full width" não tem para onde crescer (30/12/2026): a caixa já é da largura da tela, e ele ficava por cima
// do exemplo. Some ele e o lugar que a caixa guardava; o link "Open full size" continua. Deitado (844), o botão volta, com
// 44 no dedo e sem cobrir o exemplo.
test("no celular de toque, o \"Full width\" não aparece; deitado, volta sem cobrir o exemplo", async ({browser, browserName, baseURL}) => {
  // São quatro páginas e mais de trinta molduras: no Firefox, 21 s numa máquina vazia, perto demais dos 30 s de sempre.
  test.setTimeout(120_000);
  // O Firefox de teste quebra ao imitar um celular (`isMobile`) numa página comprida como estas ("RenderCompositorSWGL failed
  // mapping default framebuffer"): lá, a tela pequena com toque, que é o que as regras do site perguntam.
  const contexto = await browser.newContext({baseURL, viewport: {width: 390, height: 844}, hasTouch: true, isMobile: browserName !== "firefox", reducedMotion: "reduce"});
  const page = await contexto.newPage();
  for (const pagina of ["button.html", "accordion.html", "appshell.html", "sidebar.html"]) {
    await page.setViewportSize({width: 390, height: 844});
    await abrirTudo(page, pagina);
    await expect(page.locator("button.tela-cheia-abrir:visible"), pagina).toHaveCount(0);
    const recheio = await page.evaluate(() => {
      const painel = document.querySelector<HTMLElement>('.demo.demo-stacked > .demo-panel[data-panel="preview"]:not(:has(> iframe))');
      return painel ? getComputedStyle(painel).paddingTop : "40px";
    });
    expect(recheio, `${pagina}: a caixa não guarda o lugar do botão`).toBe("40px");
    expect((await page.evaluate(conferir)).falhas, pagina).toEqual([]);

    await page.setViewportSize({width: 844, height: 390});
    const botao = page.locator("button.tela-cheia-abrir:visible").first();
    await expect(botao, pagina).toBeVisible();
    expect((await botao.boundingBox())!.height, "o botão no dedo").toBeGreaterThanOrEqual(44);
    expect((await page.evaluate(conferir)).falhas, `${pagina} deitado`).toEqual([]);
  }
  await contexto.close();
});

// "A peça que já tem espaço não desce à toa": o que cabe na prévia continua no MEIO dela, mesmo com o lugar do botão.
test("a peça centrada não sai do lugar por causa do botão", async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await abrirTudo(page, "button.html");
  const medir = () => page.evaluate(() => {
    const painel = document.querySelector<HTMLElement>('.comp-uso .demo > .demo-panel[data-panel="preview"]')!;
    const p = painel.getBoundingClientRect(), peca = painel.querySelector("button, a")!.getBoundingClientRect();
    return {meio: peca.top + peca.height / 2 - (p.top + p.height / 2), altura: p.height};
  });
  const com = await medir();
  await page.evaluate(() => document.querySelectorAll(".tela-cheia-abrir").forEach((b) => b.remove()));
  const sem = await medir();
  expect(com.altura).toBeCloseTo(sem.altura, 0);
  expect(com.meio).toBeCloseTo(sem.meio, 0);
});
