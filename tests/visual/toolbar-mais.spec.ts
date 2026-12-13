import {test, expect, type Page, type Locator} from "@playwright/test";

// A BARRA QUE NÃO CABE (a auditoria da Codex, lote C, 11/12/2026 — o Victor, olhando a bancada: "O menu Mais"). A barra
// deitada da `Toolbar` fica numa linha só, dentro da caixa; o que não cabe vai ao menu do botão de três pontinhos ("More").
// Antes ela quebrava a linha DENTRO da cápsula: o mapa da página do `DependencyGraph` com 2 linhas a 1280 e 3 a 390, a barra
// do editor com 3, a amarela de seleção com a frase em cima e os botões embaixo.
// Provado contra o defeito: com a peça de antes, as barras não têm `data-overflow`, quebram em mais linhas e não têm o
// botão "More" — todo teste daqui reprova.

// O site medido; `AUREA_CATALOGO` aponta outro (a cópia do site de antes, para provar que a prova reprova o defeito).
const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

const CASOS = [
  {nome: "o mapa", pagina: "dependencygraph", exemplo: "Arrange the map", sel: ".graph-toolbar .toolbar"},
  {nome: "a barra do editor", pagina: "toolbarbutton", exemplo: "An editor bar", sel: ".toolbar"},
  {nome: "a barra amarela de seleção", pagina: "toolbar", exemplo: "Selection bar", sel: ".toolbar"},
  {nome: "o padrão Formatting bar", pagina: "pattern-toolbar-formatting-bar", exemplo: null, sel: '[data-vivo] .toolbar[aria-label="Formatting"]'},
] as const;
type Caso = typeof CASOS[number];

async function barra(p: Page, caso: Caso, largura: number): Promise<Locator> {
  await p.setViewportSize({width: largura, height: 900});
  await p.goto(`${CATALOGO}/${caso.pagina}.html`, {waitUntil: "networkidle"});
  let raiz: Locator = p.locator("body");
  if (caso.exemplo) {
    const det = p.locator("details").filter({has: p.locator("summary b", {hasText: new RegExp(`^${caso.exemplo}$`)})}).first();
    await det.evaluate((d) => { (d as HTMLDetailsElement).open = true; });
    raiz = det;
  }
  const vivo = raiz.locator("[data-vivo]").first();
  await vivo.scrollIntoViewIfNeeded();
  await expect(vivo).toHaveAttribute("data-ligada", "sim");
  const tb = raiz.locator(caso.sel).first();
  await expect(tb).toHaveAttribute("data-overflow", "menu");
  return tb;
}

// Quantas linhas de botões à vista, e se a barra fica dentro da caixa que corta ou rola mais perto (sem ela, a página).
const medir = (tb: Locator) => tb.evaluate((t) => {
  const tops: number[] = [];
  for (const b of t.querySelectorAll("button")) {
    if (!b.getClientRects().length) continue;
    const y = Math.round(b.getBoundingClientRect().top);
    if (!tops.some((x) => Math.abs(x - y) < 8)) tops.push(y);
  }
  let c = t.parentElement;
  while (c && c !== document.body && getComputedStyle(c).overflowX === "visible") c = c.parentElement;
  const caixa = (c && c !== document.body ? c : document.documentElement).getBoundingClientRect();
  const r = t.getBoundingClientRect();
  const mais = t.querySelector<HTMLElement>(".toolbar-more");
  return {linhas: tops.length, dentro: r.left >= caixa.left - 1 && r.right <= caixa.right + 1,
    fora: t.querySelectorAll("button[data-overflowing]").length, maisVisivel: !!mais && mais.getClientRects().length > 0};
});

for (const caso of CASOS) {
  for (const largura of [390, 768, 1280]) {
    test(`${caso.nome}, a ${largura}: uma linha só, dentro da caixa, e o que não cabe no "More"`, async ({page: p}) => {
      const tb = await barra(p, caso, largura);
      await expect.poll(() => medir(tb).then((m) => m.linhas)).toBe(1);
      const m = await medir(tb);
      expect(m.dentro, "a barra fica dentro da caixa").toBe(true);
      // O botão "More" aparece se, e só se, algum botão saiu da barra.
      expect(m.maisVisivel).toBe(m.fora > 0);
    });
  }
}

test("o mapa, a 390: mais da metade dos botões vai ao More, e o item do menu age", async ({page: p}) => {
  const tb = await barra(p, CASOS[0], 390);
  await expect.poll(() => medir(tb).then((m) => m.fora)).toBeGreaterThan(4);
  const mais = tb.locator(".toolbar-more");
  await mais.click();
  const menu = p.getByRole("menu", {name: "More"});
  await expect(menu).toBeVisible();
  // O último da barra é o "Rearrange": o item do menu aperta o botão de verdade, que está escondido na barra.
  await tb.locator('button[aria-label="Rearrange"]').evaluate((b) => b.addEventListener("click", () => b.setAttribute("data-prova-apertado", "")));
  await menu.getByRole("menuitem", {name: "Rearrange"}).click();
  await expect(menu).toBeHidden();
  await expect(tb.locator('button[aria-label="Rearrange"]')).toHaveAttribute("data-prova-apertado", "");
});

test("a barra do editor, a 390: o teclado chega ao More, abre o menu, e o Esc devolve o foco", async ({page: p}) => {
  const tb = await barra(p, CASOS[1], 390);
  await expect.poll(() => medir(tb).then((m) => m.fora)).toBeGreaterThan(0);
  const mais = tb.locator(".toolbar-more");
  // O nome que o leitor de tela lê, e que ele abre um menu.
  await expect(mais).toHaveAccessibleName("More");
  await expect(mais).toHaveAttribute("aria-haspopup", "menu");
  // As setas andam só pelo que está à vista: do primeiro botão, a seta para a direita chega ao More sem parar num botão
  // escondido; a seta para a esquerda volta a um botão à vista. (O Home e o End não andam nesta barra desde antes: a ficha
  // os dá como não confirmados.)
  await tb.locator("button").first().focus();
  for (let i = 0; i < 8 && !(await mais.evaluate((m) => m === document.activeElement)); i++) {
    await p.keyboard.press("ArrowRight");
    expect(await p.evaluate(() => document.activeElement?.hasAttribute("data-overflowing")), "a seta parou num botão escondido").toBe(false);
  }
  await expect(mais).toBeFocused();
  await p.keyboard.press("ArrowLeft");
  const focado = await p.evaluate(() => {
    const a = document.activeElement as HTMLElement;
    return {naBarra: !!a.closest('[role="toolbar"]'), escondido: a.hasAttribute("data-overflowing"), mais: a.classList.contains("toolbar-more")};
  });
  expect(focado).toEqual({naBarra: true, escondido: false, mais: false});
  await p.keyboard.press("ArrowRight");
  await expect(mais).toBeFocused();
  await p.keyboard.press("Enter");
  const menu = p.getByRole("menu", {name: "More"});
  await expect(menu).toBeVisible();
  await expect.poll(() => p.evaluate(() => !!document.activeElement?.closest('[role="menu"]'))).toBe(true);
  await p.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(mais).toBeFocused();
});

test("a barra do editor, a 390: o item do menu aperta o botão de verdade", async ({page: p}) => {
  const tb = await barra(p, CASOS[1], 390);
  await expect.poll(() => medir(tb).then((m) => m.fora)).toBeGreaterThan(0);
  const copiar = tb.locator("button", {hasText: "Copy the link"});
  await expect(copiar).toHaveAttribute("data-overflowing", "");
  await tb.locator(".toolbar-more").click();
  await p.getByRole("menu", {name: "More"}).getByRole("menuitem", {name: "Copy the link"}).click();
  // O botão que estava no menu mudou de texto, como se tivesse sido apertado na barra.
  await expect(tb.locator("button", {hasText: "Copied"})).toHaveCount(1);
});

test("o padrão Formatting bar, a 390: o botão de ligar vira item de marcar no menu", async ({page: p}) => {
  const tb = await barra(p, CASOS[3], 390);
  await expect.poll(() => medir(tb).then((m) => m.fora)).toBeGreaterThan(0);
  await tb.locator(".toolbar-more").click();
  const itens = p.getByRole("menu", {name: "More"}).locator(".menu-item");
  await expect(itens).toHaveCount(await tb.locator("button[data-overflowing]").count());
});

for (const [nome, attr, valor] of [["o texto grande", "data-text", "lg"], ["o alto contraste", "data-contrast", "high"]] as const) {
  test(`a barra do editor, a 768, com ${nome}: continua numa linha, dentro da caixa`, async ({page: p}) => {
    const tb = await barra(p, CASOS[1], 768);
    const antes = await medir(tb);
    await p.evaluate(([a, v]) => document.documentElement.setAttribute(a, v), [attr, valor]);
    await expect.poll(() => medir(tb).then((m) => m.linhas)).toBe(1);
    const depois = await medir(tb);
    expect(depois.dentro).toBe(true);
    expect(depois.maisVisivel).toBe(depois.fora > 0);
    // Com o texto grande os botões crescem: sai pelo menos o que já saía.
    if (attr === "data-text") expect(depois.fora).toBeGreaterThanOrEqual(antes.fora);
  });
}

test("a vitrine do topo da página da Toolbar (HTML parado, pelo aurea.js): uma linha, com o More", async ({page: p}) => {
  await p.setViewportSize({width: 1280, height: 900});
  await p.goto(`${CATALOGO}/toolbar.html`, {waitUntil: "networkidle"});
  const tb = p.locator('.comp-teste-boia .toolbar[aria-label="Formatting"]').first();
  await expect(tb).toHaveAttribute("data-overflow", "menu");
  await expect.poll(() => medir(tb).then((m) => m.linhas)).toBe(1);
  const m = await medir(tb);
  expect(m.dentro).toBe(true);
  expect(m.maisVisivel).toBe(m.fora > 0);
});

test("a barra em pé não muda: sem o More e sem a linha única", async ({page: p}) => {
  await p.setViewportSize({width: 1280, height: 900});
  await p.goto(`${CATALOGO}/toolbar.html`, {waitUntil: "networkidle"});
  const det = p.locator("details").filter({has: p.locator("summary b", {hasText: /^Vertical$/})}).first();
  await det.evaluate((d) => { (d as HTMLDetailsElement).open = true; });
  const vivo = det.locator("[data-vivo]").first();
  await vivo.scrollIntoViewIfNeeded();
  await expect(vivo).toHaveAttribute("data-ligada", "sim");
  const tb = det.locator('.toolbar[data-orientation="vertical"]').first();
  await expect(tb).not.toHaveAttribute("data-overflow", "menu");
  await expect(tb.locator(".toolbar-more")).toHaveCount(0);
  expect(await tb.evaluate((t) => getComputedStyle(t).flexDirection)).toBe("column");
});

// O PLAYGROUND (a revalidação da Codex da 0.115.0, 12/12/2026): o palco de testes da página troca a peça por uma cópia
// nova do `<template>` a cada escolha. A barra deitada que voltava depois da em pé NÃO ganhava o "More": o `aurea.js` só
// ligava as barras que existiam ao abrir a página, e a cópia nova quebrava em duas linhas (88 de altura, sem o botão).
// A recarga escondia o defeito. Agora o `aurea.js` liga também a barra que entra depois, e desliga a que sai — a prova
// conta os ouvintes de `resize` e os observadores vivos: alternar não pode acumular nada.
// Provado contra o defeito: com o `aurea.js` da 0.115.0, a primeira volta para "horizontal" reprova (sem `data-overflow`).
// A 480 tudo cabe: o More fica escondido, e a barra continua ligada (a revalidação da 0.115.1 pediu as três larguras).
for (const largura of [320, 390, 480]) {
  const sai = largura < 480;
  test(`o Playground, a ${largura}: deitada → em pé → deitada, três vezes, ${sai ? "com o More" : "sem o More (tudo cabe)"} e sem acumular ouvintes`, async ({page: p}) => {
    await p.addInitScript(() => {
      const w = window as unknown as {__vivos: {resize: number; mo: number; ro: number}};
      w.__vivos = {resize: 0, mo: 0, ro: 0};
      const add = window.addEventListener, rem = window.removeEventListener;
      const ouvintes = new Set<unknown>();
      window.addEventListener = function (this: Window, tipo: string, f: unknown, o?: unknown) {
        if (tipo === "resize" && !ouvintes.has(f)) { ouvintes.add(f); w.__vivos.resize++; }
        return (add as (...a: unknown[]) => void).call(this ?? window, tipo, f, o);
      } as typeof window.addEventListener;
      window.removeEventListener = function (this: Window, tipo: string, f: unknown, o?: unknown) {
        if (tipo === "resize" && ouvintes.delete(f)) w.__vivos.resize--;
        return (rem as (...a: unknown[]) => void).call(this ?? window, tipo, f, o);
      } as typeof window.removeEventListener;
      const vivos = new WeakSet<object>();
      for (const [nome, chave] of [["MutationObserver", "mo"], ["ResizeObserver", "ro"]] as const) {
        const proto = (window as unknown as Record<string, {prototype: {observe: (...a: unknown[]) => void; disconnect: () => void}}>)[nome].prototype;
        const observe = proto.observe, disconnect = proto.disconnect;
        proto.observe = function (this: object, ...a: unknown[]) {
          if (!vivos.has(this)) { vivos.add(this); w.__vivos[chave]++; }
          return observe.apply(this, a);
        };
        proto.disconnect = function (this: object) {
          if (vivos.has(this)) { vivos.delete(this); w.__vivos[chave]--; }
          return disconnect.apply(this);
        };
      }
    });
    // A prévia flutua no palco; com "menos movimento" ela para, e o teste mira nela (como a sonda da Codex).
    await p.emulateMedia({reducedMotion: "reduce"});
    const erros: string[] = [];
    p.on("pageerror", (e) => erros.push(e.message));
    await p.setViewportSize({width: largura, height: 844});
    await p.goto(`${CATALOGO}/toolbar.html`, {waitUntil: "networkidle"});
    const palco = p.locator("[data-comp-palco]").first();
    const tb = palco.locator("[data-comp-peca] .toolbar").first();
    const escolher = async (v: string) => {
      await palco.locator('[data-comp-escolha="variant"] [role="radio"]', {hasText: new RegExp(`^${v}$`)}).click();
      await expect(tb).toHaveAttribute("data-orientation", v);
    };
    const deitadaCerta = async () => {
      await expect(tb).toHaveAttribute("data-overflow", "menu");
      await expect.poll(() => medir(tb).then((m) => m.linhas)).toBe(1);
      const m = await medir(tb);
      expect(m.dentro, "a barra fica dentro da caixa").toBe(true);
      if (sai) {
        expect(m.fora, "nesta largura algum botão sai").toBeGreaterThan(0);
        expect(m.maisVisivel, "o More aparece").toBe(true);
      } else {
        expect(m.fora, "a 480 tudo cabe").toBe(0);
        expect(m.maisVisivel, "o More fica escondido").toBe(false);
      }
      await expect(tb.locator(".toolbar-more"), "um More só").toHaveCount(1);
      // A prévia continua inerte (ninguém aperta nada no palco).
      expect(await tb.evaluate((t) => !!t.closest("[inert]"))).toBe(true);
    };
    await tb.scrollIntoViewIfNeeded();
    expect(erros, "nenhum erro na página").toEqual([]);
    await deitadaCerta();
    const vivos = () => p.evaluate(() => ({...(window as unknown as {__vivos: object}).__vivos}));
    const noComeco = await vivos();
    for (let volta = 0; volta < 3; volta++) {
      await escolher("vertical");
      // A em pé fica como sempre: sem o More e em coluna.
      await expect(tb).not.toHaveAttribute("data-overflow", "menu");
      await expect(tb.locator(".toolbar-more")).toHaveCount(0);
      expect(await tb.evaluate((t) => getComputedStyle(t).flexDirection)).toBe("column");
      await escolher("horizontal");
      await deitadaCerta();
      // A barra que saiu se desliga: a conta volta à do começo, a cada volta.
      await expect.poll(vivos).toEqual(noComeco);
    }
    // Um menu do More só, no máximo, e nenhum sobrando na página.
    expect(await p.locator('body > .menu[role="menu"]').count()).toBeLessThanOrEqual(1);
    expect(erros, "nenhum erro na página").toEqual([]);
  });
}

// A MESMA BARRA, TIRADA E RECOLOCADA (a revalidação da Codex da 0.115.1, 13/12/2026). A barra de marcação pura que saía da
// página se desligava, mas continuava marcada com `data-overflow`: recolocada (o mesmo nó, noutro lugar), o `aurea.js` a
// tratava como já ligada, e ela ficava sem observador — os botões que tinham ido ao "More" a 145 continuavam lá a 500,
// mesmo redimensionando a janela. Agora a barra que sai volta ao estado de antes de ligar (sem a marca, sem o "More" que o
// `aurea.js` criou, sem os ouvintes do botão) e, recolocada, liga de novo e mede o lugar novo. O cenário é o da Codex: a
// barra no HTML desde a carga, numa caixa de 145, com três ações.
// Provado contra o defeito: no `aurea.js` do candidato 0.115.1 (`23a0f5912`), recolocada a 500, as três ações seguem no
// "More" e o teste reprova.
const REINSERCAO = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="assets/catalog.css"></head><body>
<div id="caixa" style="position:fixed;top:110px;right:40px;width:145px;z-index:10000;"><div class="toolbar" role="toolbar" aria-label="Reinsercao" data-orientation="horizontal" data-more-label="More"><button class="btn btn-ghost">Action one</button><button class="btn btn-ghost">Action two</button><button class="btn btn-ghost">Action three</button></div></div>
<script src="assets/catalog.js"></script></body></html>`;

for (const menuAberto of [false, true]) {
  test(`a mesma barra de marcação pura, tirada e recolocada, mede o lugar novo (menu ${menuAberto ? "aberto" : "fechado"} ao tirar)`, async ({page: p}) => {
    await p.addInitScript(() => {
      const w = window as unknown as {__vivos: {resize: number; mo: number; ro: number}};
      w.__vivos = {resize: 0, mo: 0, ro: 0};
      const add = window.addEventListener, rem = window.removeEventListener;
      const ouvintes = new Set<unknown>();
      window.addEventListener = function (this: Window, tipo: string, f: unknown, o?: unknown) {
        if (tipo === "resize" && !ouvintes.has(f)) { ouvintes.add(f); w.__vivos.resize++; }
        return (add as (...a: unknown[]) => void).call(this ?? window, tipo, f, o);
      } as typeof window.addEventListener;
      window.removeEventListener = function (this: Window, tipo: string, f: unknown, o?: unknown) {
        if (tipo === "resize" && ouvintes.delete(f)) w.__vivos.resize--;
        return (rem as (...a: unknown[]) => void).call(this ?? window, tipo, f, o);
      } as typeof window.removeEventListener;
      const vivos = new WeakSet<object>();
      for (const [nome, chave] of [["MutationObserver", "mo"], ["ResizeObserver", "ro"]] as const) {
        const proto = (window as unknown as Record<string, {prototype: {observe: (...a: unknown[]) => void; disconnect: () => void}}>)[nome].prototype;
        const observe = proto.observe, disconnect = proto.disconnect;
        proto.observe = function (this: object, ...a: unknown[]) { if (!vivos.has(this)) { vivos.add(this); w.__vivos[chave]++; } return observe.apply(this, a); };
        proto.disconnect = function (this: object) { if (vivos.has(this)) { vivos.delete(this); w.__vivos[chave]--; } return disconnect.apply(this); };
      }
    });
    await p.route("**/apps/catalog/__reinsercao.html", (r) => r.fulfill({contentType: "text/html", body: REINSERCAO}));
    const erros: string[] = [];
    p.on("pageerror", (e) => erros.push(e.message));
    await p.setViewportSize({width: 960, height: 700});
    await p.goto(`${CATALOGO}/__reinsercao.html`, {waitUntil: "networkidle"});
    const tb = p.locator(".toolbar").first();
    const vivos = () => p.evaluate(() => ({...(window as unknown as {__vivos: {resize: number; mo: number; ro: number}}).__vivos}));
    const estado = () => tb.evaluate((t) => {
      const mais = t.querySelector<HTMLElement>(".toolbar-more");
      return {fora: t.querySelectorAll("button[data-overflowing]").length, mais: t.querySelectorAll(".toolbar-more").length,
        maisVisivel: !!mais && !mais.hidden && mais.getClientRects().length > 0, marcada: t.getAttribute("data-overflow")};
    });
    await expect(tb).toHaveAttribute("data-overflow", "menu");
    await expect.poll(estado).toMatchObject({fora: 3, mais: 1, maisVisivel: true});
    const ligada = await vivos();
    // O mesmo nó, a mesma caixa: o teste guarda a identidade.
    await p.evaluate(() => { (window as unknown as {__barra: Element}).__barra = document.querySelector(".toolbar")!; });
    for (let volta = 0; volta < 3; volta++) {
      if (menuAberto) {
        await tb.locator(".toolbar-more").click();
        await expect(p.getByRole("menu", {name: "More"})).toBeVisible();
      }
      // Tirar: o menu fecha, e a instância solta o ouvinte de resize, o ResizeObserver e o observador da raiz.
      await p.evaluate(() => document.getElementById("caixa")!.remove());
      await expect(p.locator('body > .menu[role="menu"]')).toHaveCount(0);
      await expect.poll(vivos).toEqual({resize: ligada.resize - 1, mo: ligada.mo - 1, ro: ligada.ro - 1});
      // Recolocar o MESMO nó numa caixa de 500: tudo cabe, as ações voltam e o More some.
      await p.evaluate(() => { const c = document.createElement("div"); c.id = "caixa"; c.style.cssText = "position:fixed;top:110px;right:40px;width:500px;z-index:10000;"; document.body.append(c); c.append((window as unknown as {__barra: Element}).__barra); });
      expect(await p.evaluate(() => document.querySelector(".toolbar") === (window as unknown as {__barra: Element}).__barra), "o mesmo nó").toBe(true);
      await expect.poll(estado).toMatchObject({fora: 0, maisVisivel: false, marcada: "menu"});
      expect((await estado()).mais, "um More só, no máximo").toBeLessThanOrEqual(1);
      await expect.poll(vivos).toEqual(ligada);
      // E continua medindo: a caixa estreita de novo leva as ações ao More; larga, elas voltam.
      await p.evaluate(() => { document.getElementById("caixa")!.style.width = "145px"; window.dispatchEvent(new Event("resize")); });
      await expect.poll(estado).toMatchObject({fora: 3, mais: 1, maisVisivel: true});
      await p.evaluate(() => { document.getElementById("caixa")!.style.width = "500px"; window.dispatchEvent(new Event("resize")); });
      await expect.poll(estado).toMatchObject({fora: 0, maisVisivel: false});
      // Para a próxima volta: a caixa estreita outra vez, com as três no More.
      await p.evaluate(() => { document.getElementById("caixa")!.style.width = "145px"; window.dispatchEvent(new Event("resize")); });
      await expect.poll(estado).toMatchObject({fora: 3, mais: 1, maisVisivel: true});
    }
    // Mover direto (tirar e pôr na mesma tarefa) também liga de novo, medindo o lugar novo.
    await p.evaluate(() => { const c = document.createElement("div"); c.style.cssText = "position:fixed;top:300px;right:40px;width:500px;"; document.body.append(c); c.append((window as unknown as {__barra: Element}).__barra); });
    await expect.poll(estado).toMatchObject({fora: 0, maisVisivel: false, marcada: "menu"});
    await expect.poll(vivos).toEqual(ligada);
    expect(erros, "nenhum erro na página").toEqual([]);
  });
}
