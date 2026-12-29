import {test, expect, type Page} from "@playwright/test";

// O CARTÃO DO QUICK START (item 45 da verificação de 27/12/2026). A faixa "Web · React Native · Package manager" era uma linha
// só: a 1280 (a lateral e o índice abertos, a faixa com 680) os cartões ficavam com 180, "components" passava 8,6 da borda e
// cada cartão tinha seis linhas; no escuro o cartão não escolhido era a cor da faixa, e no claro a barra dos gerenciadores
// era a cor da faixa. O arranjo agora se decide pela largura da FAIXA (`@container`), e o que sumia ganha fundo (ADR-0072).
// Provado contra o defeito: com o CSS de antes, reprovam as três primeiras provas.
const base = process.env.BASE_SITE ?? "";
const PAGINA = `${base}/apps/catalog/docs-quick-start.html`;

// O texto de cada cartão, do gerenciador e da faixa, medido letra por letra contra a caixa que o segura.
const medir = (page: Page) => page.evaluate(() => {
  const caixa = (e: Element) => e.getBoundingClientRect();
  const trilho = document.querySelector(".qs-trilho")!;
  const cartoes = [...trilho.querySelectorAll(".qs-alvos .radio")];
  const barra = trilho.querySelector(".qs-gerenciador .segmented")!;
  const fora: string[] = [];
  const conferir = (dono: Element) => {
    const limite = caixa(dono);
    const textos = document.createTreeWalker(dono, NodeFilter.SHOW_TEXT);
    for (let n = textos.nextNode(); n; n = textos.nextNode()) {
      // O nome do grupo é só para o leitor de tela (`labelHidden`): não se vê, não se mede.
      if (!n.textContent!.trim() || n.parentElement!.closest(".sr-only")) continue;
      const trecho = document.createRange();
      trecho.selectNodeContents(n);
      for (const r of trecho.getClientRects()) {
        const sobra = Math.max(r.right - limite.right, limite.left - r.left);
        if (sobra > 0.5) fora.push(`"${n.textContent!.trim()}" passa ${sobra.toFixed(1)} de ${dono.className}`);
      }
    }
  };
  [...cartoes, ...barra.querySelectorAll("button"), barra, trilho].forEach(conferir);
  for (const peca of [...cartoes, barra]) {
    const sobra = Math.max(caixa(peca).right - caixa(trilho).right, caixa(trilho).left - caixa(peca).left);
    if (sobra > 0.5) fora.push(`${peca.className} passa ${sobra.toFixed(1)} da faixa`);
  }
  // Palavra partida ao meio no cartão: a mesma palavra em duas linhas.
  const partidas: string[] = [];
  for (const el of trilho.querySelectorAll(".qs-alvo-texto > *")) {
    const texto = el.firstChild!;
    for (const palavra of texto.textContent!.matchAll(/\S+/g)) {
      const trecho = document.createRange();
      trecho.setStart(texto, palavra.index);
      trecho.setEnd(texto, palavra.index + palavra[0].length);
      if (new Set([...trecho.getClientRects()].map((r) => Math.round(r.top))).size > 1) partidas.push(palavra[0]);
    }
  }
  const alvos = caixa(trilho.querySelector(".qs-alvos")!), gerenciador = caixa(trilho.querySelector(".qs-gerenciador")!);
  return {fora, partidas, faixa: Math.round(caixa(trilho).width), cartoes: cartoes.map((c) => Math.round(caixa(c).width)),
    mesmaLinha: gerenciador.top < alvos.bottom - 1, ladoALado: Math.abs(caixa(cartoes[0]).top - caixa(cartoes[1]).top) < 8,
    rola: document.documentElement.scrollWidth - document.documentElement.clientWidth};
});

test("nenhum texto sai do cartão, e o gerenciador só divide a linha quando os dois cartões cabem com folga", async ({page}) => {
  await page.goto(PAGINA);
  await page.evaluate(() => document.fonts.ready);
  for (const largura of [320, 390, 512, 768, 900, 1024, 1180, 1280, 1366, 1440, 1600, 1920]) {
    await page.setViewportSize({width: largura, height: 663});
    const m = await medir(page);
    expect.soft(m.fora, `${largura}: texto fora da borda`).toEqual([]);
    expect.soft(m.rola, `${largura}: a página rola de lado`).toBeLessThanOrEqual(0);
    expect.soft(m.partidas, `${largura}: palavra partida ao meio`).toEqual([]);
    if (m.mesmaLinha) expect.soft(Math.min(...m.cartoes), `${largura}: faixa ${m.faixa}, gerenciador na linha dos cartões`).toBeGreaterThanOrEqual(240);
    if (m.ladoALado) expect.soft(Math.min(...m.cartoes), `${largura}: faixa ${m.faixa}, cartões lado a lado`).toBeGreaterThanOrEqual(230);
  }
  // A tela do Victor: o gerenciador na linha dele, os cartões lado a lado. Em tela larga, tudo na mesma linha.
  await page.setViewportSize({width: 1280, height: 663});
  expect(await medir(page)).toMatchObject({mesmaLinha: false, ladoALado: true});
  await page.setViewportSize({width: 1440, height: 900});
  expect(await medir(page)).toMatchObject({mesmaLinha: true, ladoALado: true});
});

// A rolagem de lado da página a 200% no celular não se mede aqui: ela vem do topo, da abertura e do rodapé, fora do cartão.
test("com a letra do navegador a 200%, nenhum texto sai do cartão nem se parte", async ({page, context, browserName}) => {
  test.skip(browserName !== "chromium", "a fonte padrão do navegador só se muda pelo CDP do Chromium");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", {fontSizes: {standard: 32, fixed: 26}});
  await page.goto(PAGINA);
  await page.evaluate(() => document.fonts.ready);
  for (const largura of [320, 360, 390, 768, 1280, 1440, 1920]) {
    await page.setViewportSize({width: largura, height: 800});
    const m = await medir(page);
    expect.soft(m.fora, `${largura} a 200%: texto fora da borda`).toEqual([]);
    expect.soft(m.partidas, `${largura} a 200%: palavra partida ao meio`).toEqual([]);
  }
});

// A cor que se vê: o fundo da peça (que pode ser translúcido) pintado por cima da cor da faixa. Volta o contraste entre os dois
// e o do texto apagado contra o fundo pintado.
const cores = (page: Page) => page.evaluate(() => {
  const tela = Object.assign(document.createElement("canvas"), {width: 1, height: 1}).getContext("2d", {willReadFrequently: true})!;
  const pintar = (...camadas: string[]) => {
    for (const c of camadas) { tela.fillStyle = c; tela.fillRect(0, 0, 1, 1); }
    return [...tela.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  };
  const luz = (rgb: number[]) => {
    const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (a: number[], b: number[]) => {
    const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const fundo = (e: Element) => getComputedStyle(e).backgroundColor;
  const q = (s: string) => document.querySelector(s)!;
  const trilho = fundo(q(".qs-trilho"));
  const [escolhido, outro] = [...document.querySelectorAll(".qs-alvos .radio")];
  const barra = q(".qs-gerenciador .segmented");
  const faixa = pintar(trilho), cartao = pintar(trilho, fundo(outro)), marcado = pintar(trilho, fundo(escolhido)), cinza = pintar(trilho, fundo(barra));
  return {
    cartaoNaFaixa: contraste(cartao, faixa),
    barraNaFaixa: contraste(cinza, faixa),
    escolhidoNoCartao: contraste(marcado, cartao),
    textoDoCartao: contraste(pintar(trilho, fundo(outro), getComputedStyle(outro.querySelector(".qs-alvo-texto span")!).color), cartao),
    textoDaBarra: contraste(pintar(trilho, fundo(barra), getComputedStyle(barra.querySelector("button:not(.active)")!).color), cinza),
    // Sem linha em volta (ADR-0072): nem borda que se veja, nem anel fino por sombra.
    linhas: [outro, barra].map((e) => {
      const {borderTopWidth, borderTopColor, boxShadow, outlineStyle} = getComputedStyle(e);
      return {borda: parseFloat(borderTopWidth) > 0 && borderTopColor !== "rgba(0, 0, 0, 0)", sombra: boxShadow, contorno: outlineStyle};
    }),
  };
});

test("o cartão não escolhido e a barra se veem na faixa, nos dois temas e nas duas marcas, sem linha", async ({page}) => {
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.setViewportSize({width: 1280, height: 663});
  await page.goto(PAGINA);
  for (const tema of ["light", "dark"]) for (const marca of ["gold", "ember"]) {
    await page.evaluate(([t, m]) => {
      document.documentElement.setAttribute("data-theme", t);
      if (m === "gold") document.documentElement.removeAttribute("data-brand"); else document.documentElement.setAttribute("data-brand", m);
    }, [tema, marca]);
    const onde = `${tema} ${marca}`;
    // As cores mudam com transição: mede-se depois de ela acabar.
    await page.evaluate(async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await Promise.all(document.getAnimations().map((a) => a.finished));
    });
    const m = await cores(page);
    expect.soft(m.cartaoNaFaixa, `${onde}: o cartão não escolhido na faixa`).toBeGreaterThan(1.1);
    expect.soft(m.barraNaFaixa, `${onde}: a barra na faixa`).toBeGreaterThan(1.1);
    expect.soft(m.escolhidoNoCartao, `${onde}: o escolhido continua diferente do outro`).toBeGreaterThan(tema === "dark" ? 1.1 : 0.99);
    expect.soft(m.textoDoCartao, `${onde}: o texto de apoio do cartão`).toBeGreaterThanOrEqual(4.5);
    expect.soft(m.textoDaBarra, `${onde}: o nome não escolhido na barra`).toBeGreaterThanOrEqual(4.5);
    for (const linha of m.linhas) expect.soft(linha, `${onde}: sem linha`).toMatchObject({borda: false, contorno: "none"});
    expect.soft(m.linhas[1].sombra, `${onde}: a barra sem anel`).toBe("none");
  }
});

test("trocar de plataforma e de gerenciador continua mudando a página, também com o teclado", async ({page}) => {
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.setViewportSize({width: 1280, height: 663});
  await page.goto(PAGINA);
  const comando = page.locator("[data-qs-comando]").first();
  await page.getByRole("button", {name: "yarn", exact: true}).click();
  await expect(comando).toHaveText("yarn add @aurea-uds/react");
  await page.locator(".qs-alvos .radio").nth(1).click();
  await expect(comando).toHaveText("yarn add @aurea-uds/native");
  await expect(page.locator('section[data-gs-sec="setup"]')).toBeVisible();
  await expect(page.locator('section[data-gs-sec="styles"]')).toBeHidden();
  await page.getByRole("radio", {name: /React Native/}).press("ArrowLeft");
  await expect(comando).toHaveText("yarn add @aurea-uds/react");
  await page.getByRole("button", {name: "bun", exact: true}).press("Enter");
  await expect(comando).toHaveText("bun add @aurea-uds/react");
});
