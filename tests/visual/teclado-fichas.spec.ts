// AS TECLAS DAS FICHAS QUE NINGUÉM TINHA MEDIDO (item 97, 30/12/2026). O `validate.py` tinha 16 fichas prometendo
// teclas sem medição nenhuma (a lista `TECLADO_SEM_MEDICAO`, igual desde o primeiro commit). Aqui cada tecla declarada é
// apertada no exemplo vivo do próprio site, e tem de fazer o que a peça promete. Só no Chromium (o job `provas`).
// A linha `// ficha: Nome` acima de cada teste é o que o `validate.py` lê (`TECLADO_MEDIDO_EM_PROVA`).
import {test, expect, type Page, type Locator} from "@playwright/test";

// Abre a caixa e espera a parte viva DELA acender (`data-ligada`, do `live/vivo.tsx`). Uma caixa de um `details` fechado
// só acende depois de aberta e à vista: quem toca antes toca na peça desenhada, que sai da página quando a viva entra.
// A rolagem se repete porque o `details` abre com transição, e rolar na hora em que ele abre não chega à caixa.
async function acender(p: Locator) {
  await expect(async () => {
    await p.evaluate((e) => { const d = e.closest("details"); if (d) d.open = true; e.scrollIntoView({behavior: "instant", block: "center"}); });
    await expect(p).toHaveAttribute("data-ligada", "sim", {timeout: 500});
  }).toPass({timeout: 15_000});
  return p;
}
async function previa(page: Page, nome: string): Promise<Locator> {
  await page.goto(`/apps/catalog/${nome}.html`);
  await page.waitForLoadState("networkidle");
  return acender(page.locator(".demo-panel[data-panel='preview']").first());
}
// O foco como o teclado o põe (`:focus-visible`): foca e anda um passo para trás e para a frente.
async function focar(page: Page, alvo: Locator) {
  await alvo.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(alvo).toBeFocused();
}
const focoDentro = (janela: Locator) => janela.evaluate((e) => e.contains(document.activeElement));

async function presoNaJanela(page: Page, janela: Locator) {
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    await expect.poll(() => focoDentro(janela), {message: `Tab ${i + 1} saiu da janela`}).toBe(true);
  }
}

// ficha: Dialog
test("Dialog: Tab fica na janela e Escape fecha e devolve o foco", async ({page}) => {
  const p = await previa(page, "dialog");
  const botao = p.getByRole("button", {name: "Delete project"});
  await focar(page, botao);
  await page.keyboard.press("Enter");
  const janela = page.getByRole("dialog");
  await expect(janela).toBeVisible();
  await presoNaJanela(page, janela);
  await page.keyboard.press("Escape");
  await expect(janela).toBeHidden();
  await expect(botao).toBeFocused();
});

// ficha: ConfirmDialog
test("ConfirmDialog: Tab fica na janela", async ({page}) => {
  const p = await previa(page, "confirmdialog");
  await focar(page, p.getByRole("button", {name: "Delete article"}));
  await page.keyboard.press("Enter");
  const janela = page.locator('[role="alertdialog"], [role="dialog"]').first();
  await expect(janela).toBeVisible();
  await presoNaJanela(page, janela);
});

// ficha: Drawer
// ficha: Popover
for (const [nome, rotulo] of [["drawer", "Edit member"], ["popover", "Filters"]] as const) {
  test(`${nome}: Escape fecha e devolve o foco`, async ({page}) => {
    const p = await previa(page, nome);
    const botao = p.getByRole("button", {name: rotulo});
    await focar(page, botao);
    await page.keyboard.press("Enter");
    const janela = page.getByRole("dialog");
    await expect(janela).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(janela).toBeHidden();
    await expect(botao).toBeFocused();
  });
}

// ficha: NotificationCenter
test("NotificationCenter: Escape fecha", async ({page}) => {
  const p = await previa(page, "notificationcenter");
  await focar(page, p.getByRole("button", {name: /^Notifications/}));
  await page.keyboard.press("Enter");
  const janela = page.getByRole("dialog");
  await expect(janela).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(janela).toBeHidden();
});

// ficha: Tooltip
test("Tooltip: abre no foco do teclado e Escape fecha", async ({page}) => {
  const p = await previa(page, "tooltip");
  await focar(page, p.getByRole("button", {name: "Copy"}));
  const dica = page.locator(".tooltip:visible");
  await expect(dica.first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dica).toHaveCount(0);
});

// ficha: HoverCard
test("HoverCard: abre no foco do teclado e Escape fecha", async ({page}) => {
  const p = await previa(page, "hovercard");
  await focar(page, p.getByRole("link", {name: "Curator"}));
  const cartao = page.locator(".hover-card:visible");
  await expect(cartao.first()).toBeVisible({timeout: 5000});
  await page.keyboard.press("Escape");
  await expect(cartao).toHaveCount(0);
});

// ficha: ToolbarButton
test("ToolbarButton: Enter e Space acionam o botão", async ({page}) => {
  const p = await previa(page, "toolbarbutton");
  const botao = p.getByRole("button", {name: "Bold"});
  await botao.evaluate((e) => e.addEventListener("click", () => { e.dataset.cliques = String(Number(e.dataset.cliques ?? 0) + 1); }));
  await focar(page, botao);
  await page.keyboard.press("Enter");
  await expect(botao).toHaveAttribute("data-cliques", "1");
  await page.keyboard.press("Space");
  await expect(botao).toHaveAttribute("data-cliques", "2");
});

// ficha: TableOfContents
test("TableOfContents: Tab passa pelos links e Enter vai à seção", async ({page}) => {
  const p = await previa(page, "tableofcontents");
  const links = p.locator(".toc a");
  await focar(page, links.nth(0));
  await page.keyboard.press("Tab");
  await expect(links.nth(1)).toBeFocused();
  await links.nth(1).evaluate((e) => e.addEventListener("click", () => { e.dataset.clicado = "sim"; }));
  await page.keyboard.press("Enter");
  await expect(links.nth(1)).toHaveAttribute("data-clicado", "sim");
});

// A paleta: o item ativo é o `aria-activedescendant` do campo ou o item marcado.
const ativo = (page: Page) => page.evaluate(() => {
  const c = document.activeElement;
  return c?.getAttribute("aria-activedescendant")
    ?? document.querySelector('[role="dialog"] [data-highlighted], [role="dialog"] [aria-selected="true"]')?.textContent ?? "";
});
// A casca da paleta só tem o campo e o que o app puser dentro: as setas e o Enter são do app (defeito de ficha, no
// relatório). Dela é o Escape.
// ficha: CommandPaletteShell
test("CommandPaletteShell: o foco vai ao campo e Escape fecha", async ({page}) => {
  const p = await previa(page, "commandpaletteshell");
  await focar(page, p.getByRole("button", {name: "Open palette"}));
  await page.keyboard.press("Enter");
  const janela = page.getByRole("dialog");
  await expect(janela.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(janela).toBeHidden();
});

// ficha: CommandPalette
for (const [nome, rotulo] of [["commandpalette", /^Search/]] as const) {
  test(`${nome}: setas andam pelos itens, Enter escolhe e Escape fecha`, async ({page}) => {
    const p = await previa(page, nome);
    const botao = p.getByRole("button", {name: rotulo});
    await focar(page, botao);
    await page.keyboard.press("Enter");
    const janela = page.getByRole("dialog");
    await expect(janela).toBeVisible();
    await expect.poll(() => focoDentro(janela)).toBe(true);
    const antes = await ativo(page);
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => ativo(page), {message: "ArrowDown não andou"}).not.toBe(antes);
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => ativo(page), {message: "ArrowUp não voltou"}).toBe(antes);
    await page.keyboard.press("Escape");
    await expect(janela).toBeHidden();
    await focar(page, botao);
    await page.keyboard.press("Enter");
    await expect(janela).toBeVisible();
    await expect.poll(() => focoDentro(janela)).toBe(true);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(janela).toBeHidden();
  });
}

// ficha: Menubar
test("Menubar: setas, Home, End, Enter e Escape", async ({page}) => {
  const p = await previa(page, "menubar");
  const itens = p.getByRole("menubar").getByRole("menuitem");
  const n = await itens.count();
  expect(n).toBeGreaterThan(1);
  await focar(page, itens.nth(0));
  await page.keyboard.press("ArrowRight");
  await expect(itens.nth(1)).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(itens.nth(0)).toBeFocused();
  await page.keyboard.press("End");
  await expect(itens.nth(n - 1)).toBeFocused();
  await page.keyboard.press("Home");
  await expect(itens.nth(0)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const focado = () => page.evaluate(() => document.activeElement?.textContent ?? "");
  const primeiro = await focado();
  await page.keyboard.press("ArrowDown");
  await expect.poll(focado).not.toBe(primeiro);
  await page.keyboard.press("ArrowUp");
  await expect.poll(focado).toBe(primeiro);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(itens.nth(0)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu).toBeVisible();
});

// ficha: MultiCombobox
test("MultiCombobox: ArrowDown abre, Enter escolhe e Backspace tira a última ficha", async ({page}) => {
  await previa(page, "multicombobox");
  // O primeiro exemplo tem o valor fixo (`value`): escolher não muda nada. Usa-se o do formulário, sem `value`.
  const p = page.locator(".demo-panel[data-panel='preview']").filter({has: page.locator('[name="tags"]')}).first();
  await acender(p);
  const grupo = p.locator(".combobox-multi").first();
  const campo = grupo.locator("input").first();
  const fichas = grupo.locator(".combobox-chip");
  await focar(page, campo);
  const antes = await fichas.count();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect.poll(() => fichas.count()).not.toBe(antes);
  const depois = await fichas.count();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Backspace");
  await expect.poll(() => fichas.count()).toBeLessThan(depois);
});

// ficha: useToast
test("useToast: Escape fecha o aviso focado", async ({page}) => {
  const p = await previa(page, "usetoast");
  await focar(page, p.getByRole("button", {name: "Save"}));
  await page.keyboard.press("Enter");
  const aviso = page.locator(".toast:visible");
  await expect(aviso.first()).toBeVisible();
  await page.keyboard.press("F6");
  await page.keyboard.press("Tab");
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest(".toast"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(aviso).toHaveCount(0);
});

// ficha: AppShell
test("AppShell: Tab chega ao pular, Enter pula e Ctrl+B recolhe a lateral", async ({page}) => {
  await page.goto("/apps/catalog/embeds/appshell.html");
  await page.waitForLoadState("networkidle");
  await expect(page.locator('[data-ligada="sim"]')).toBeAttached();
  await page.keyboard.press("Tab");
  const pular = page.locator(".skip-link");
  await expect(pular).toBeFocused();
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest("main"))).toBe(true);
  const casca = page.locator(".app-shell");
  const forma = () => casca.evaluate((e) => `${Math.round(e.querySelector(".sidebar")!.getBoundingClientRect().width)}`);
  const antes = await forma();
  await page.keyboard.press("Control+b");
  await expect.poll(forma, {message: "Ctrl+B não fez nada"}).not.toBe(antes);
});

test("AppShell estreito: Enter abre a gaveta, Tab entra nela e Escape fecha", async ({page}) => {
  await page.setViewportSize({width: 375, height: 812});
  await page.goto("/apps/catalog/embeds/appshell.html");
  await page.waitForLoadState("networkidle");
  await expect(page.locator('[data-ligada="sim"]')).toBeAttached();
  const botao = page.locator("[popovertarget]").first();
  await focar(page, botao);
  await page.keyboard.press("Enter");
  const gaveta = page.locator(".sidebar:popover-open");
  await expect(gaveta).toBeVisible();
  await page.keyboard.press("Tab");
  await expect.poll(() => focoDentro(gaveta)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(gaveta).toBeHidden();
});

// ficha: MediaPlayer
test("MediaPlayer: Space toca e as setas andam na barra", async ({page}) => {
  const p = await previa(page, "mediaplayer");
  // O exemplo do site não traz arquivo: põe-se 10 s de silêncio no próprio `<audio>` da peça.
  await p.locator("audio, video").first().evaluate((el: HTMLMediaElement) => {
    const n = 80000, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    const t = (o: number, s: string) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
    t(0, "RIFF"); v.setUint32(4, 36 + n, true); t(8, "WAVE"); t(12, "fmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, "data"); v.setUint32(40, n, true); b.fill(128, 44);
    el.src = URL.createObjectURL(new Blob([b], {type: "audio/wav"}));
  });
  await expect.poll(() => p.locator("audio, video").first().evaluate((el: HTMLMediaElement) => el.duration)).toBeGreaterThan(9);
  const tocar = p.getByRole("button", {name: /^(Play|Pause)$/}).first();
  await focar(page, tocar);
  await page.keyboard.press("Space");
  await expect(p.getByRole("button", {name: "Pause"}).first()).toBeVisible();
  await page.keyboard.press("Space");
  await expect(p.getByRole("button", {name: "Play"}).first()).toBeVisible();
  const barra = p.getByRole("slider").first();
  await barra.focus();
  const onde = () => barra.evaluate((e) => Number((e as HTMLInputElement).value ?? e.getAttribute("aria-valuenow")));
  const antes = await onde();
  await page.keyboard.press("ArrowRight");
  await expect.poll(onde).toBeGreaterThan(antes);
  const meio = await onde();
  await page.keyboard.press("ArrowLeft");
  await expect.poll(onde).toBeLessThan(meio);
});
