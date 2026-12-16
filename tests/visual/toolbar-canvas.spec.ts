import {test, expect, type Page, type Locator} from "@playwright/test";

// AUR-019 (a reauditoria da Codex da 0.115.1, 14/12/2026): o exemplo "Icon only" (a barra Canvas) da página da Toolbar.
// A prévia montava quatro `IconButton` soltos, e o código que se copia usava o `ToolbarButton`: na página eram quatro
// paradas de Tab e a seta deixava o foco no Undo. Agora a prévia é o código copiado — cada ícone pelo `ToolbarButton`
// (`render`) — e a barra tem UMA parada de Tab, as setas andam entre Undo, Redo, Zoom in e Zoom out, Enter e Espaço
// acionam, e Tab e Shift+Tab saem dela. Os outros exemplos da página (Tools, History com o desativado, a barra em pé)
// conferem o mesmo teclado.
// Provado contra o defeito: na página do `dcd79fe57`, o "uma parada de Tab" e a seta reprovam no Canvas, e o código
// copiado tem um `ToolbarButton` só.

const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

async function exemplo(p: Page, titulo: string): Promise<{ex: Locator; barra: Locator}> {
  const det = p.locator("details").filter({has: p.locator("summary b", {hasText: new RegExp(`^${titulo}$`)})}).first();
  await det.evaluate((d) => { (d as HTMLDetailsElement).open = true; });
  const vivo = det.locator("[data-vivo]").first();
  await vivo.scrollIntoViewIfNeeded();
  await expect(vivo).toHaveAttribute("data-ligada", "sim");
  return {ex: det, barra: vivo.locator('[role="toolbar"]').first()};
}
const focado = (p: Page) => p.evaluate(() => {
  const a = document.activeElement as HTMLElement | null;
  return a ? (a.getAttribute("aria-label") || (a.textContent || "").trim()) : null;
});
const naBarra = (p: Page, barra: Locator) => barra.evaluate((b) => b.contains(document.activeElement));

// Entra na barra pelo Tab, vindo do painel da prévia (o elemento focável logo antes dela).
async function entrarPeloTab(p: Page, ex: Locator) {
  await ex.locator('[data-panel="preview"]').first().focus();
  await p.keyboard.press("Tab");
}

test.beforeEach(async ({page: p}) => {
  await p.emulateMedia({reducedMotion: "reduce"});
  await p.setViewportSize({width: 1280, height: 900});
  await p.goto(`${CATALOGO}/toolbar.html`, {waitUntil: "networkidle"});
});

test("Canvas: o código copiado é o que a prévia monta — quatro ToolbarButton com IconButton, e o separador", async ({page: p}) => {
  const {ex} = await exemplo(p, "Icon only");
  const codigo = (await ex.locator('[data-panel="code"] pre').first().innerText()).replace(/\r/g, "");
  for (const [icone, nome] of [["arrow-counter-clockwise", "Undo"], ["arrow-clockwise", "Redo"], ["magnifying-glass-plus", "Zoom in"], ["magnifying-glass-minus", "Zoom out"]]) {
    expect(codigo).toContain(`<ToolbarButton render={<IconButton icon="${icone}" label="${nome}" />} />`);
  }
  expect(codigo).toContain("<ToolbarSeparator />");
  // Nenhum IconButton solto na barra: todos entram pelo ToolbarButton.
  expect(codigo.match(/<IconButton/g)?.length).toBe(4);
  expect(codigo.match(/<ToolbarButton render=/g)?.length).toBe(4);
});

test("Canvas: nomes, uma parada de Tab, setas entre os quatro, Enter e Espaço acionam, Tab e Shift+Tab saem", async ({page: p}) => {
  const erros: string[] = [];
  p.on("pageerror", (e) => erros.push(e.message));
  const {ex, barra} = await exemplo(p, "Icon only");
  await expect(barra).toHaveAttribute("aria-label", "Canvas");
  const botoes = barra.getByRole("button");
  await expect(botoes).toHaveCount(4);
  for (const [i, nome] of ["Undo", "Redo", "Zoom in", "Zoom out"].entries()) await expect(botoes.nth(i)).toHaveAccessibleName(nome);
  // Uma parada só: um botão no Tab, os outros fora (a ordem das setas).
  expect(await botoes.evaluateAll((bs) => bs.map((b) => (b as HTMLElement).tabIndex))).toEqual([0, -1, -1, -1]);

  await entrarPeloTab(p, ex);
  expect(await focado(p)).toBe("Undo");
  await p.keyboard.press("ArrowRight"); expect(await focado(p)).toBe("Redo");
  await p.keyboard.press("ArrowRight"); expect(await focado(p)).toBe("Zoom in");
  await p.keyboard.press("ArrowRight"); expect(await focado(p)).toBe("Zoom out");
  await p.keyboard.press("ArrowLeft"); expect(await focado(p)).toBe("Zoom in");
  await p.keyboard.press("ArrowLeft"); expect(await focado(p)).toBe("Redo");
  await p.keyboard.press("ArrowLeft"); expect(await focado(p)).toBe("Undo");
  // As setas dão a volta (o `loopFocus` da barra): de Undo para trás, Zoom out.
  await p.keyboard.press("ArrowLeft"); expect(await focado(p)).toBe("Zoom out");
  // O foco do teclado se vê.
  expect(await p.evaluate(() => document.activeElement!.matches(":focus-visible"))).toBe(true);

  // Enter e Espaço acionam o botão focado.
  await barra.evaluate((b) => { const w = window as unknown as {__acionados: string[]}; w.__acionados = [];
    b.querySelectorAll("button").forEach((x) => x.addEventListener("click", () => w.__acionados.push(x.getAttribute("aria-label")!))); });
  await p.keyboard.press("Enter");
  await p.keyboard.press("ArrowLeft");
  await p.keyboard.press("Space");
  expect(await p.evaluate(() => (window as unknown as {__acionados: string[]}).__acionados)).toEqual(["Zoom out", "Zoom in"]);

  // Tab sai da barra inteira (não passa pelos outros três); Shift+Tab volta ao mesmo botão.
  await p.keyboard.press("Tab");
  expect(await naBarra(p, barra)).toBe(false);
  await p.keyboard.press("Shift+Tab");
  expect(await focado(p)).toBe("Zoom in");
  // E Shift+Tab de dentro sai para trás, também de uma vez.
  await p.keyboard.press("Shift+Tab");
  expect(await naBarra(p, barra)).toBe(false);
  expect(erros).toEqual([]);
});

test("Tools (em pé): Baixo e Cima andam, Direita não; Tab sai de uma vez", async ({page: p}) => {
  const {ex, barra} = await exemplo(p, "Vertical");
  await expect(barra).toHaveAttribute("aria-label", "Tools");
  await expect(barra).toHaveAttribute("aria-orientation", "vertical");
  await entrarPeloTab(p, ex);
  expect(await focado(p)).toBe("Select");
  await p.keyboard.press("ArrowRight"); expect(await focado(p)).toBe("Select");
  await p.keyboard.press("ArrowDown"); expect(await focado(p)).toBe("Draw");
  await p.keyboard.press("ArrowDown"); expect(await focado(p)).toBe("Erase");
  await p.keyboard.press("ArrowUp"); expect(await focado(p)).toBe("Draw");
  await p.keyboard.press("Tab");
  expect(await naBarra(p, barra)).toBe(false);
});

test("History: o Undo desativado continua na ordem das setas e não age", async ({page: p}) => {
  const {ex, barra} = await exemplo(p, "With a disabled action");
  await expect(barra).toHaveAttribute("aria-label", "History");
  const undo = barra.getByRole("button", {name: "Undo"});
  await expect(undo).toHaveAttribute("aria-disabled", "true");
  await barra.evaluate((b) => { const w = window as unknown as {__acionados: string[]}; w.__acionados = [];
    b.querySelectorAll("button").forEach((x) => x.addEventListener("click", () => w.__acionados.push(x.textContent!.trim()))); });
  await entrarPeloTab(p, ex);
  expect(await focado(p)).toBe("Undo");
  await p.keyboard.press("Enter");
  await p.keyboard.press("ArrowRight"); expect(await focado(p)).toBe("Redo");
  await p.keyboard.press("Enter");
  await p.keyboard.press("ArrowLeft"); expect(await focado(p)).toBe("Undo");
  // O clique do desativado é barrado antes de chegar ao app: só o Redo agiu.
  expect(await p.evaluate(() => (window as unknown as {__acionados: string[]}).__acionados)).toEqual(["Redo"]);
  await p.keyboard.press("Shift+Tab");
  expect(await naBarra(p, barra)).toBe(false);
});

// OS VIZINHOS COM A MESMA CAUSA: botões soltos dentro de uma `Toolbar`, na prévia e no código copiado. A descrição de cada um
// promete "uma parada de Tab"; soltos, cada botão era uma parada e as setas não andavam. Agora entram pelo `ToolbarButton`.
// Provado contra o defeito: no site do `dcd79fe57`, as quatro prévias reprovam no "uma parada de Tab".
const VIZINHOS = [
  {pagina: "pattern-iconbutton-canvas-controls", vivo: "padrao/IconButton.3:0", nomes: ["Zoom in", "Zoom out", "Fit to screen"]},
  {pagina: "pattern-toolbar-table-header-bar", vivo: "padrao/Toolbar.1:0", nomes: ["Filter", "Export"]},
  {pagina: "pattern-toolbar-side-rail", vivo: "padrao/Toolbar.2:0", nomes: ["Draw", "Place image", "Erase"]},
  {pagina: "containerscope", vivo: "ContainerScope:0", nomes: ["Save", "Discard"]},
];
for (const v of VIZINHOS) {
  test(`o vizinho ${v.pagina}: cada barra tem uma parada de Tab e as setas andam; o código copiado usa o ToolbarButton`, async ({page: p}) => {
    await p.goto(`${CATALOGO}/${v.pagina}.html`, {waitUntil: "networkidle"});
    const vivo = p.locator(`[data-vivo="${v.vivo}"]`).first();
    await vivo.scrollIntoViewIfNeeded();
    await expect(vivo).toHaveAttribute("data-ligada", "sim");
    const barras = vivo.locator('[role="toolbar"]');
    const n = await barras.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const barra = barras.nth(i);
      const botoes = barra.getByRole("button");
      const nomes = await botoes.evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label") || (b.textContent || "").trim()));
      expect(nomes).toEqual(v.nomes);
      expect(await botoes.evaluateAll((bs) => bs.filter((b) => (b as HTMLElement).tabIndex === 0).length), "uma parada de Tab").toBe(1);
      const seta = (await barra.getAttribute("aria-orientation")) === "vertical" ? "ArrowDown" : "ArrowRight";
      await botoes.first().focus();
      await p.keyboard.press(seta);
      expect(await focado(p)).toBe(v.nomes[1]);
    }
    // O código da página (o bloco do import e o do exemplo), juntos.
    const codigo = (await p.locator("pre").allInnerTexts()).join("\n");
    expect(codigo).toContain("<ToolbarButton");
    expect(codigo).not.toMatch(/<Toolbar[^>]*>\s*<(IconButton|Button)\b/);
  });
}
