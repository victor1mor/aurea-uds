// NENHUMA PÁGINA DO SITE ABRE COBERTA (27/12/2026, item 35 da verificação da prontidão da 1.0). Três páginas de padrão da
// `CommandPaletteShell` desenhavam a paleta com `open` fixo: desde que ela virou janela do motor (15/10/2026), a moldura
// que a segurava deixou de segurar, e a página abria atrás de uma janela que nem o Esc nem o clique fora fechavam.
//
// Duas provas: toda página que MOSTRA uma peça de janela abre descoberta (a lista se monta sozinha, pelo conteúdo das
// páginas), e nas três da paleta a janela abre pelo botão, fecha por três caminhos e devolve o foco.
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
import {expect, test, type Page} from "@playwright/test";

const PASTA = join(process.cwd(), "apps/catalog");
// As peças que abrem POR CIMA da página.
const PECA_DE_JANELA = /<(Dialog|ConfirmDialog|Drawer|CommandPalette|CommandPaletteShell|BottomSheet|Popover|DropdownMenu|ContextMenu|Menubar)(?![A-Za-z])/;
// O código dos exemplos sai com cores (um `<span>` por pedaço): sem as marcas, o texto volta a ser o código.
const texto = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<");
const PAGINAS = readdirSync(PASTA).filter((f) => f.endsWith(".html") && PECA_DE_JANELA.test(texto(readFileSync(join(PASTA, f), "utf8"))));

test("a busca pelo conteúdo acha as páginas com peça de janela", () => {
  // Sem isto, uma busca que deixa de achar passaria calada, sem testar nada.
  expect(PAGINAS.length).toBeGreaterThan(20);
  expect(PAGINAS).toEqual(expect.arrayContaining(["dialog.html", "drawer.html", "pattern-commandpaletteshell-nothing-matched.html"]));
});

// Acende toda caixa à vista (uma peça aberta de saída só cobre a página depois que a caixa acende) e volta ao topo.
async function carrega(page: Page, arquivo: string) {
  await page.goto(`/apps/catalog/${arquivo}`);
  for (const caixa of await page.locator("[data-vivo]").all()) {
    if (!(await caixa.isVisible())) continue; // o exemplo recolhido só acende quando a pessoa o abre
    await caixa.scrollIntoViewIfNeeded();
    await expect(caixa).toHaveAttribute("data-ligada", /sim|erro/);
  }
  await page.evaluate(() => scrollTo({top: 0, behavior: "instant"}));
}

for (const arquivo of PAGINAS) {
  test(`abre descoberta: ${arquivo}`, async ({page}) => {
    await carrega(page, arquivo);
    await expect.poll(() => page.evaluate(() => {
      const problemas: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>("body *")) {
        const s = getComputedStyle(el);
        if (s.position !== "fixed" || s.visibility === "hidden" || s.pointerEvents === "none" || Number(s.opacity) === 0) continue;
        const r = el.getBoundingClientRect();
        const largura = Math.min(r.right, innerWidth) - Math.max(r.left, 0), altura = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        if (largura > innerWidth / 2 && altura > innerHeight / 2) problemas.push(`coberta por .${el.className}`);
      }
      if ([document.documentElement, document.body].some((el) => getComputedStyle(el).overflowY === "hidden")) problemas.push("a página não rola");
      // O menu do alto responde: o botão de busca é o que está na frente, no lugar dele.
      const busca = document.querySelector("[data-site-search]");
      if (busca) {
        const r = busca.getBoundingClientRect();
        const naFrente = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (r.width && !busca.contains(naFrente)) problemas.push("o menu do alto não responde");
      }
      return problemas;
    })).toEqual([]);
  });
}

// ── as três da paleta ────────────────────────────────────────────────────────────────────────────────────────────────
const TODOS = ["Go to ButtonG B", "Toggle themeT", "Theme: system", "Open settings,"];
const TRES = [
  {pagina: "every-command-on-one-keystroke", botao: /^Open palette/, busca: "", linhas: TODOS},
  {pagina: "results-narrowed-by-what-was-typed", botao: /^Search for “theme”$/, busca: "theme", linhas: ["Toggle themeT", "Theme: system"]},
  {pagina: "nothing-matched", botao: /^Search for “invoice”$/, busca: "invoice", linhas: []},
];

async function abreAPagina(page: Page, pagina: string) {
  await page.goto(`/apps/catalog/pattern-commandpaletteshell-${pagina}.html`);
  await expect(page.locator("#preview [data-vivo]")).toHaveAttribute("data-ligada", "sim");
}

for (const {pagina, botao, busca, linhas} of TRES) {
  test(`a paleta abre pelo botão e mostra o que o título promete: ${pagina}`, async ({page}) => {
    await abreAPagina(page, pagina);
    const janela = page.getByRole("dialog");
    await expect(janela).toHaveCount(0);
    await page.locator("#preview").getByRole("button", {name: botao}).click();
    await expect(janela).toHaveCount(1);
    await expect(janela.getByRole("searchbox")).toBeFocused();
    await expect(janela.getByRole("searchbox")).toHaveValue(busca);
    await expect(janela.locator(".menu-item")).toHaveText(linhas);
    await expect(janela.getByText("No command matches")).toHaveCount(linhas.length ? 0 : 1);
  });

  test(`Esc, clique fora e escolher fecham, e o foco volta ao botão: ${pagina}`, async ({page}) => {
    await abreAPagina(page, pagina);
    const janela = page.getByRole("dialog");
    const abre = page.locator("#preview").getByRole("button", {name: botao});

    await abre.click();
    await expect(janela).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(janela).toHaveCount(0);
    await expect(abre).toBeFocused();

    await abre.click();
    await expect(janela).toHaveCount(1);
    await page.mouse.click(20, page.viewportSize()!.height - 20);
    await expect(janela).toHaveCount(0);
    await expect(abre).toBeFocused();

    await abre.click();
    await janela.getByRole("searchbox").fill("sett");
    await expect(janela.locator(".menu-item")).toHaveText(["Open settings,"]);
    await janela.getByRole("button", {name: /^Open settings/}).click();
    await expect(janela).toHaveCount(0);
    await expect(abre).toBeFocused();

    // Reaberta, volta ao começo que o título promete.
    await abre.click();
    await expect(janela.getByRole("searchbox")).toHaveValue(busca);
  });
}

// O que o exemplo mostra junto do botão: o estado do "app" dele, que cada comando muda. O leitor de tela ouve (`status`).
const estado = (page: Page) => page.locator("#preview [data-vivo]").getByRole("status");

for (const {pagina, botao} of TRES) {
  test(`escolher um comando faz o que ele diz, sem mexer na página: ${pagina}`, async ({page}) => {
    await abreAPagina(page, pagina);
    const janela = page.getByRole("dialog");
    const tema = () => page.evaluate(() => document.documentElement.dataset.theme);
    const antes = await tema(), endereco = page.url();
    await expect(estado(page)).toHaveText("Page: Home, theme: light");
    for (const [comando, depois] of [
      ["Toggle theme", "Page: Home, theme: dark"],
      ["Theme: system", "Page: Home, theme: system"],
      ["Go to Button", "Page: Button, theme: system"],
      ["Open settings", "Page: Settings, theme: system"],
    ]) {
      await page.locator("#preview").getByRole("button", {name: botao}).click();
      await janela.getByRole("searchbox").fill(comando);
      await janela.getByRole("button", {name: new RegExp(`^${comando}`)}).click();
      await expect(janela).toHaveCount(0);
      await expect(estado(page)).toHaveText(depois);
    }
    expect(await tema()).toBe(antes);
    expect(page.url()).toBe(endereco);
  });

  test(`espaço nas pontas do que se digita não esconde o comando: ${pagina}`, async ({page}) => {
    await abreAPagina(page, pagina);
    const janela = page.getByRole("dialog");
    await page.locator("#preview").getByRole("button", {name: botao}).click();
    for (const digitado of ["theme ", " theme", "  "]) {
      await janela.getByRole("searchbox").fill(digitado);
      await expect(janela.locator(".menu-item")).toHaveCount(digitado.trim() ? 2 : 4);
      await expect(janela.getByText("No command matches")).toHaveCount(0);
    }
  });
}

test("o botão anuncia o atalho como uma combinação, e a frase do alto não diz a tecla", async ({page}) => {
  await abreAPagina(page, "every-command-on-one-keystroke");
  const abre = page.locator("#preview").getByRole("button", {name: /^Open palette/});
  await expect(abre).toHaveAttribute("aria-keyshortcuts", "Control+J");
  await expect(abre.locator("kbd")).toHaveText(["Ctrl", "J"]);
  await expect(page.locator(".intro-lede")).not.toContainText(/Ctrl|⌘/);
});

test("Shift ou Alt junto não abrem, e a tecla fica para o navegador", async ({page}) => {
  await abreAPagina(page, "every-command-on-one-keystroke");
  // Anota se a página segurou a tecla (`preventDefault`): o `window` recebe o evento depois do `document`.
  await page.evaluate(() => {
    const w = window as unknown as {seguradas: string[]};
    w.seguradas = [];
    window.addEventListener("keydown", (e) => { if (e.defaultPrevented) w.seguradas.push(e.code); });
  });
  for (const tecla of ["Control+Shift+J", "Meta+Shift+J", "Control+Alt+j", "Meta+Alt+j"]) {
    await page.keyboard.press(tecla);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  expect(await page.evaluate(() => (window as unknown as {seguradas: string[]}).seguradas)).toEqual([]);
});

test("a mesma tecla fecha a paleta, e a próxima abertura começa do zero", async ({page}) => {
  await abreAPagina(page, "every-command-on-one-keystroke");
  const janela = page.getByRole("dialog");
  for (const tecla of ["Control+j", "Meta+j"]) {
    await page.keyboard.press(tecla);
    await janela.getByRole("searchbox").fill("sett");
    await page.keyboard.press(tecla);
    await expect(janela).toHaveCount(0);
  }
  await page.keyboard.press("Control+j");
  await expect(janela.getByRole("searchbox")).toHaveValue("");
});

test("Ctrl J e ⌘J abrem a paleta, e o Ctrl K continua sendo a busca do site", async ({page}) => {
  await abreAPagina(page, "every-command-on-one-keystroke");
  const janela = page.getByRole("dialog");
  for (const tecla of ["Control+j", "Meta+j"]) {
    await page.keyboard.press(tecla);
    await expect(janela).toHaveCount(1);
    await expect(janela.locator(".menu-item")).toHaveText(TODOS);
    await page.keyboard.press("Escape");
    await expect(janela).toHaveCount(0);
  }
  await page.keyboard.press("Control+k");
  await expect(janela).toHaveCount(1);
  await expect(janela).toHaveClass(/command-palette-lg/);
});
