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
  // O item entra com a cascata do menu (`data-menu-vida`, opacidade 0 até aparecer): clica-se no que já se vê. No WebKit
  // do Linux (a rodada semanal da 0.116.0) o clique saía com o item ainda a 0 e o menu se mexendo — o toque descia no
  // item e subia noutro lugar, e o clique não valia.
  const item = menu.getByRole("menuitem", {name: "Rearrange"});
  await expect.poll(() => item.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  await item.click();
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

// AS DUAS GUARDAS DA DESMONTAGEM (a revalidação da Codex do candidato 0.115.1-b, 13/12/2026), no cenário dela: a barra
// do Core (`aurea.css` e `aurea.js` do pacote) numa caixa de 145, com quatro itens e um "More" ESCRITO NO HTML pelo app,
// escondido (`hidden`), e uma caixa larga de 500.
//   1. O "More" do app: o Core o mostra e o liga; desligado (a barra movida e posta em pé na mesma tarefa), o nó do app
//      fica e volta como estava — escondido, sem o `aria-haspopup` e o `aria-expanded` que o Core pôs. O "More" que o
//      Core cria continua saindo junto (a prova da reinserção, acima).
//   2. A largura: a barra que sai solta só a restrição que ELA pôs (`max-inline-size`); o valor que o app escreveu depois
//      de ligar fica. Sem valor do app, a largura medida na caixa velha não fica presa ao nó.
// Provado contra o defeito: no `97d48054d`, o "More" fica à vista com `aria-haspopup="menu"` e o clique não abre nada, e
// o `max-inline-size: 320px` do app some.
const GUARDAS = (estilo = "", atributosDoMais = "") => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/packages/core/dist/aurea.css"></head><body>
<div id="small" style="width:145px;overflow:hidden"><div id="bar" role="toolbar" class="toolbar" style="${estilo}">${
  Array.from({length: 4}, (_, i) => `<button type="button" class="btn" style="min-inline-size:62px">Item ${i + 1}</button>`).join("")}<button id="more" type="button" class="btn btn-ghost btn-icon toolbar-more" hidden aria-label="More"${atributosDoMais}>...</button></div></div>
<div id="large" style="width:500px;overflow:hidden"></div><script src="/packages/core/dist/aurea.js"></script></body></html>`;
async function abrirGuardas(p: Page, estilo = "", atributosDoMais = "") {
  await p.unroute("**/apps/catalog/__guardas.html");
  await p.route("**/apps/catalog/__guardas.html", (r) => r.fulfill({contentType: "text/html", body: GUARDAS(estilo, atributosDoMais)}));
  await p.setViewportSize({width: 960, height: 650});
  await p.goto("/apps/catalog/__guardas.html", {waitUntil: "load"});
  await p.waitForFunction(() => document.querySelector("#bar[data-overflow=menu]") && document.querySelector("[data-overflowing]"));
  await p.evaluate(() => { const w = window as unknown as {__barra: Element; __mais: Element}; w.__barra = document.querySelector("#bar")!; w.__mais = document.querySelector("#more")!; });
}
const quadros = (p: Page) => p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok)))));
const doMais = (p: Page) => p.evaluate(() => {
  const w = window as unknown as {__barra: HTMLElement; __mais: HTMLElement};
  const b = document.querySelector<HTMLElement>("#bar")!, m = b.querySelector<HTMLElement>("#more")!;
  return {mesmaBarra: b === w.__barra, mesmoMais: m === w.__mais, escondido: m.hidden, visivel: m.getBoundingClientRect().width > 0,
    haspopup: m.getAttribute("aria-haspopup"), expanded: m.getAttribute("aria-expanded"), marcada: b.getAttribute("data-overflow"),
    fora: b.querySelectorAll("[data-overflowing]").length, mais: b.querySelectorAll(".toolbar-more").length, menus: document.querySelectorAll(".menu").length};
});

test("o More escrito no HTML pelo app: a barra posta em pé na mesma tarefa o devolve escondido e sem o menu do Core", async ({page: p}) => {
  const erros: string[] = [];
  p.on("pageerror", (e) => erros.push(e.message));
  await abrirGuardas(p);
  expect(await doMais(p)).toMatchObject({escondido: false, visivel: true, haspopup: "menu", marcada: "menu"});
  await p.evaluate(() => { const b = document.querySelector<HTMLElement>("#bar")!; b.dataset.orientation = "vertical"; document.querySelector("#large")!.appendChild(b); });
  await quadros(p);
  expect(await doMais(p)).toMatchObject({mesmaBarra: true, mesmoMais: true, escondido: true, visivel: false, haspopup: null,
    expanded: null, marcada: null, fora: 0, mais: 1, menus: 0});
  expect(erros).toEqual([]);
});

test("o More escrito no HTML pelo app: a barra movida deitada para a caixa larga liga de novo com o mesmo botão, escondido", async ({page: p}) => {
  await abrirGuardas(p);
  await p.evaluate(() => document.querySelector("#large")!.appendChild(document.querySelector("#bar")!));
  await quadros(p);
  expect(await doMais(p)).toMatchObject({mesmaBarra: true, mesmoMais: true, escondido: true, haspopup: "menu", marcada: "menu", fora: 0, mais: 1});
  // E continua medindo: a caixa estreita de novo mostra o More, que abre o menu.
  await p.evaluate(() => { (document.querySelector("#large") as HTMLElement).style.width = "145px"; });
  await expect.poll(() => doMais(p).then((m) => [m.visivel, m.fora > 0])).toEqual([true, true]);
  await p.locator("#more").click();
  await expect(p.getByRole("menu", {name: "More"})).toBeVisible();
});

test("a largura que o app escreve depois de ligar fica quando a barra sai; a que o Core pôs, sai", async ({page: p}) => {
  await abrirGuardas(p);
  // Com a do app: gravada depois de ligar e a barra retirada na mesma tarefa.
  await p.evaluate(() => { const b = document.querySelector<HTMLElement>("#bar")!; b.style.maxInlineSize = "320px"; b.remove(); });
  await quadros(p);
  expect(await p.evaluate(() => (window as unknown as {__barra: HTMLElement}).__barra.style.maxInlineSize)).toBe("320px");
  // Sem a do app: a página de novo, e nada escrito em `max-inline-size`. A barra tem a largura do conteúdo (maior que a
  // caixa de 145), e o Core a restringe; essa largura sai com a barra, e o nó recolocado na caixa larga não fica preso a ela.
  await abrirGuardas(p, "inline-size:max-content");
  const posta = await p.evaluate(() => document.querySelector<HTMLElement>("#bar")!.style.maxInlineSize);
  expect(posta, "o Core restringe a largura na caixa de 145 (sem isso a prova não mede nada)").toMatch(/px$/);
  await p.evaluate(() => document.querySelector("#bar")!.remove());
  await quadros(p);
  expect(await p.evaluate(() => (window as unknown as {__barra: HTMLElement}).__barra.style.maxInlineSize)).toBe("");
  await p.evaluate(() => document.querySelector("#large")!.appendChild((window as unknown as {__barra: Element}).__barra));
  await quadros(p);
  expect(await doMais(p)).toMatchObject({fora: 0, escondido: true, marcada: "menu"});
  expect(await p.evaluate(() => document.querySelector<HTMLElement>("#bar")!.style.maxInlineSize)).not.toBe(posta);
});

// AS DUAS GUARDAS, segunda rodada (a revalidação da Codex do candidato 0.115.1-c, 13/12/2026): a desmontagem devolve só o
// que ainda é do Core.
//   1. O "More" do app: com o menu fechado, o app escreve `aria-haspopup="dialog"` no botão e põe a barra em pé na mesma
//      tarefa. O atributo do app fica; o `hidden` e o `aria-expanded`, que ainda têm o valor do Core, voltam aos de antes;
//      o botão é o mesmo e o ouvinte do app continua.
//   2. A largura: o Core pôs `max-inline-size: 145px`, o app regrava `145px !important` e tira a barra. O valor e a
//      prioridade do app ficam.
// Provado contra o defeito: no `5ba823269`, o `aria-haspopup` do app some e o `145px !important` sai.
test("o More do app: o aria-haspopup que o app escreve depois de ligar fica; o hidden e o aria-expanded do Core voltam", async ({page: p}) => {
  const erros: string[] = [];
  p.on("pageerror", (e) => erros.push(e.message));
  await abrirGuardas(p);
  await p.evaluate(() => { const w = window as unknown as {__cliques: number}; w.__cliques = 0; document.querySelector("#more")!.addEventListener("click", () => { w.__cliques++; }); });
  expect(await doMais(p)).toMatchObject({escondido: false, haspopup: "menu", expanded: "false"});
  await p.evaluate(() => {
    const b = document.querySelector<HTMLElement>("#bar")!;
    b.querySelector("#more")!.setAttribute("aria-haspopup", "dialog");
    b.dataset.orientation = "vertical"; document.querySelector("#large")!.appendChild(b);
  });
  await quadros(p);
  expect(await doMais(p)).toMatchObject({mesmaBarra: true, mesmoMais: true, escondido: true, haspopup: "dialog", expanded: null,
    marcada: null, fora: 0, mais: 1, menus: 0});
  // O ouvinte do app continua; o do Core, não (o clique não abre o menu).
  await p.evaluate(() => document.querySelector<HTMLElement>("#more")!.click());
  expect(await p.evaluate(() => (window as unknown as {__cliques: number}).__cliques)).toBe(1);
  expect(await p.evaluate(() => document.querySelectorAll(".menu").length)).toBe(0);
  expect(erros).toEqual([]);
});

test("a largura: o 145px !important que o app regrava depois do Core fica, com a prioridade; o 145px do Core sai", async ({page: p}) => {
  await abrirGuardas(p, "inline-size:max-content");
  const posta = await p.evaluate(() => document.querySelector<HTMLElement>("#bar")!.style.maxInlineSize);
  expect(posta, "o Core restringe a largura na caixa de 145").toBe("145px");
  await p.evaluate(() => { const b = document.querySelector<HTMLElement>("#bar")!; b.style.setProperty("max-inline-size", "145px", "important"); b.remove(); });
  await quadros(p);
  expect(await p.evaluate(() => { const b = (window as unknown as {__barra: HTMLElement}).__barra; return [b.style.getPropertyValue("max-inline-size"), b.style.getPropertyPriority("max-inline-size")]; }))
    .toEqual(["145px", "important"]);
  // A do Core, sem nada do app, sai.
  await abrirGuardas(p, "inline-size:max-content");
  expect(await p.evaluate(() => document.querySelector<HTMLElement>("#bar")!.style.maxInlineSize)).toBe("145px");
  await p.evaluate(() => document.querySelector("#bar")!.remove());
  await quadros(p);
  expect(await p.evaluate(() => (window as unknown as {__barra: HTMLElement}).__barra.style.maxInlineSize)).toBe("");
});

// OS DOIS LIMITES DA REAUDITORIA DA CODEX (0.115.1, 14/12/2026). O que o Core controla enquanto a barra está ligada e o
// que ele devolve ao app quando a solta:
//   1. O `aria-expanded` do "More". Enquanto a barra está ligada, ele é do Core: abrir escreve "true", fechar escreve
//      "false" (um botão de menu diz se o menu está aberto). Ao SOLTAR a barra (tirada, posta em pé, levada a outra caixa),
//      o Core não escreve mais nada: se o valor ainda é o que ele pôs, volta ao do HTML do app; se o app o tirou ou trocou,
//      fica o do app. Antes, a desmontagem com o menu aberto escrevia "false" e depois o trocava pelo do HTML — a remoção
//      do app se perdia.
//   2. O `max-inline-size` da barra. O Core só mexe na largura que ELE pôs. Se o app escreveu outra (com ou sem
//      `!important`, antes de ligar ou durante), a medida seguinte (o redimensionamento) respeita a do app e conta o que
//      cabe dentro dela; se o app a apaga, o Core volta a medir a caixa. Antes, a medida seguinte apagava a do app.
// Provado contra o defeito: no `dcd79fe57`, o `aria-expanded="false"` do HTML volta depois de o app o tirar com o menu
// aberto, e o `200px` (com ou sem `!important`) some no primeiro redimensionamento.
const estadoDoMais = (p: Page) => p.evaluate(() => {
  const m = (window as unknown as {__mais: HTMLElement}).__mais;
  return {expanded: m.getAttribute("aria-expanded"), haspopup: m.getAttribute("aria-haspopup"), escondido: m.hidden, menus: document.querySelectorAll(".menu").length,
    ligada: (window as unknown as {__barra: HTMLElement}).__barra.getAttribute("data-overflow")};
});
async function abrirMenuDoMais(p: Page) {
  await p.locator("#more").click();
  await expect(p.getByRole("menu", {name: "More"})).toBeVisible();
  expect(await estadoDoMais(p)).toMatchObject({expanded: "true", menus: 1});
}

test("aria-expanded: durante o uso é do Core — o app o tira com o menu aberto, e o fechamento (Esc) escreve \"false\"", async ({page: p}) => {
  await abrirGuardas(p, "", ' aria-expanded="false"');
  await abrirMenuDoMais(p);
  await p.evaluate(() => document.querySelector("#more")!.removeAttribute("aria-expanded"));
  await p.keyboard.press("Escape");
  expect(await estadoDoMais(p)).toMatchObject({expanded: "false", haspopup: "menu", menus: 0, ligada: "menu"});
  await expect(p.locator("#more")).toBeFocused();
  // E continua abrindo, com o estado certo.
  await abrirMenuDoMais(p);
});

const SOLTAR = {
  "tirada da página": () => { document.querySelector("#bar")!.remove(); },
  "posta em pé noutra caixa": () => { const b = document.querySelector<HTMLElement>("#bar")!; b.dataset.orientation = "vertical"; document.querySelector("#large")!.appendChild(b); },
} as const;
for (const [como, soltar] of Object.entries(SOLTAR)) {
  test(`aria-expanded: o app o tira com o menu aberto e a barra é ${como} — fica sem o atributo, e nada do Core sobra`, async ({page: p}) => {
    const erros: string[] = [];
    p.on("pageerror", (e) => erros.push(e.message));
    await abrirGuardas(p, "", ' aria-expanded="false"');
    await abrirMenuDoMais(p);
    await p.evaluate(() => document.querySelector("#more")!.removeAttribute("aria-expanded"));
    await p.evaluate(soltar);
    await quadros(p);
    expect(await estadoDoMais(p)).toEqual({expanded: null, haspopup: null, escondido: true, menus: 0, ligada: null});
    expect(erros).toEqual([]);
  });
}

test("aria-expanded e aria-haspopup=\"dialog\": o app troca os dois com o menu aberto e tira a barra — os dois ficam como o app deixou", async ({page: p}) => {
  await abrirGuardas(p, "", ' aria-expanded="false"');
  await abrirMenuDoMais(p);
  await p.evaluate(() => { const m = document.querySelector("#more")!; m.setAttribute("aria-haspopup", "dialog"); m.setAttribute("aria-expanded", "false"); document.querySelector("#bar")!.remove(); });
  await quadros(p);
  // O "false" que o app escreveu com o menu aberto (o Core tinha posto "true") é do app.
  expect(await estadoDoMais(p)).toEqual({expanded: "false", haspopup: "dialog", escondido: true, menus: 0, ligada: null});
});

test("aria-expanded: sem mudança do app, a barra tirada com o menu aberto volta ao do HTML; recolocada deitada, o Core o controla de novo", async ({page: p}) => {
  await abrirGuardas(p, "", ' aria-expanded="false"');
  await abrirMenuDoMais(p);
  await p.evaluate(() => document.querySelector("#bar")!.remove());
  await quadros(p);
  expect(await estadoDoMais(p)).toEqual({expanded: "false", haspopup: null, escondido: true, menus: 0, ligada: null});
  // O mesmo nó, de volta deitado numa caixa estreita: liga de novo, e o menu abre com o aria-expanded do Core.
  await p.evaluate(() => { const l = document.querySelector<HTMLElement>("#large")!; l.style.width = "145px"; l.appendChild((window as unknown as {__barra: Element}).__barra); });
  await expect.poll(() => estadoDoMais(p).then((m) => [m.ligada, m.escondido])).toEqual(["menu", false]);
  await abrirMenuDoMais(p);
  await p.keyboard.press("Escape");
  expect(await estadoDoMais(p)).toMatchObject({expanded: "false", menus: 0});
});

const larguraDaBarra = (p: Page) => p.evaluate(() => {
  const b = (window as unknown as {__barra: HTMLElement}).__barra;
  return {valor: b.style.getPropertyValue("max-inline-size"), prioridade: b.style.getPropertyPriority("max-inline-size"),
    largura: b.getBoundingClientRect().width, fora: b.querySelectorAll("[data-overflowing]").length,
    maisVisivel: (window as unknown as {__mais: HTMLElement}).__mais.getBoundingClientRect().width > 0};
});
for (const prioridade of ["", "important"] as const) {
  test(`max-inline-size: o 200px${prioridade ? " !important" : ""} que o app escreve antes de um redimensionamento fica, e a medida conta dentro dele`, async ({page: p}) => {
    await abrirGuardas(p, "inline-size:max-content");
    expect((await larguraDaBarra(p)).valor, "o Core restringe a largura na caixa de 145").toBe("145px");
    await p.evaluate((pr) => document.querySelector<HTMLElement>("#bar")!.style.setProperty("max-inline-size", "200px", pr), prioridade);
    // O redimensionamento: a caixa cresce a 600 e o Core mede de novo.
    await p.evaluate(() => { (document.querySelector("#small") as HTMLElement).style.width = "600px"; });
    await quadros(p); await quadros(p);
    const l = await larguraDaBarra(p);
    expect(l).toMatchObject({valor: "200px", prioridade, maisVisivel: true});
    expect(l.largura).toBeLessThanOrEqual(200.5);
    expect(l.fora, "4 itens de 62 não cabem em 200: parte vai ao More").toBeGreaterThan(0);
    // O More continua funcionando dentro da largura do app.
    await abrirMenuDoMais(p);
    await p.keyboard.press("Escape");
    // Outro redimensionamento (a janela), e a barra tirada: a do app fica, com a prioridade.
    await p.setViewportSize({width: 900, height: 650});
    await quadros(p);
    expect(await larguraDaBarra(p)).toMatchObject({valor: "200px", prioridade});
    await p.evaluate(() => document.querySelector("#bar")!.remove());
    await quadros(p);
    expect(await larguraDaBarra(p)).toMatchObject({valor: "200px", prioridade});
  });
}

test("max-inline-size: o que o app escreveu no HTML antes de ligar fica; apagado pelo app, o Core volta a medir a caixa", async ({page: p}) => {
  await abrirGuardas(p, "inline-size:max-content;max-inline-size:220px");
  expect(await larguraDaBarra(p)).toMatchObject({valor: "220px", prioridade: ""});
  await p.evaluate(() => { (document.querySelector("#small") as HTMLElement).style.width = "180px"; });
  await quadros(p); await quadros(p);
  expect((await larguraDaBarra(p)).valor).toBe("220px");
  // O app apaga a dele: a próxima medida é do Core, na caixa de 180.
  await p.evaluate(() => { document.querySelector<HTMLElement>("#bar")!.style.removeProperty("max-inline-size"); (document.querySelector("#small") as HTMLElement).style.width = "170px"; });
  await expect.poll(() => larguraDaBarra(p).then((l) => l.valor)).toBe("170px");
  // E essa, do Core, sai com a barra.
  await p.evaluate(() => document.querySelector("#bar")!.remove());
  await quadros(p);
  expect((await larguraDaBarra(p)).valor).toBe("");
});
