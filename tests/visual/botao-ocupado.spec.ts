// O BOTÃO OCUPADO NÃO PERDE O FOCO (item 15b, 28/12/2026), no banco `apps/keyboard-probe/ocupado.html`. Com o pacote de antes
// (0.116.1) `loading` virava `disabled`: o foco caía no corpo da página e não voltava; e o gatilho de um menu inerte
// (`aria-disabled`) ou ocupado com `render` abria pelo `mousedown` e pela seta.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/ocupado.html";
const abrir = async (page: Page, q = "") => { await page.goto(`${BANCO}${q}`); await page.locator('[data-t="solo"]').waitFor(); await page.waitForFunction(() => !!window.ocupar); };
const ocupar = async (page: Page, v: boolean) => {
  await page.evaluate((x) => window.ocupar(x), v);
  const solo = page.locator('[data-t="solo"]');
  if (v) await expect(solo).toHaveAttribute("aria-busy", "true"); else await expect(solo).not.toHaveAttribute("aria-busy");
};
const t = (page: Page, nome: string) => page.locator(`[data-t="${nome}"]`);
const diario = (page: Page) => page.evaluate(() => window.diario.splice(0));
const meio = async (page: Page, nome: string) => { const c = (await t(page, nome).boundingBox())!; return [c.x + c.width / 2, c.y + c.height / 2] as const; };
const ABERTOS = ".menu,.popover,.tooltip";

declare global { interface Window { diario: string[]; ocupar: (v: boolean) => void; ligar: () => void } }

test("ocupado, o botão fica no foco, se anuncia ocupado e indisponível, e volta a agir depois", async ({page}) => {
  await abrir(page);
  for (const nome of ["solo", "icone", "enviar", "menu", "janelinha", "barra2", "desenho", "compartilhar", "segurar", "na-linha"]) {
    const b = t(page, nome);
    await b.focus();
    await ocupar(page, true);
    await expect(b, nome).toBeFocused();
    await expect(b, nome).toHaveAttribute("aria-disabled", "true");
    await expect(b, nome).toHaveAttribute("aria-busy", "true");
    await expect(b, nome).not.toHaveAttribute("disabled");
    await ocupar(page, false);
    await expect(b, nome).toBeFocused();
    await expect(b, nome).not.toHaveAttribute("aria-disabled");
  }
  // o Enter volta a funcionar no mesmo botão, sem andar com o Tab
  await t(page, "solo").focus(); await ocupar(page, true); await ocupar(page, false); await diario(page);
  await page.keyboard.press("Enter");
  expect(await diario(page)).toContain("solo:press");
});

test("ocupado, clique, Enter, Espaço e toque duplo não passam, nem o que outra peça pôs nele", async ({page}) => {
  await abrir(page, "?ocupado");
  for (const nome of ["solo", "icone", "barra2", "na-linha", "desenho"]) {
    await diario(page);
    const [x, y] = await meio(page, nome);
    await page.mouse.click(x, y);
    await page.mouse.click(x, y, {button: "middle"});
    await page.mouse.dblclick(x, y);
    await t(page, nome).focus();
    for (const tecla of ["Enter", " "]) await page.keyboard.press(tecla);
    expect(await diario(page), nome).toEqual([]);
  }
  await expect(page).not.toHaveURL(/#go/);
});

test("ocupado, a tecla de sair e de andar continua: Tab sai, a seta anda na barra, o Esc sobe", async ({page}) => {
  await abrir(page);
  await t(page, "solo").focus(); await ocupar(page, true);
  await page.keyboard.press("Tab");
  await expect(t(page, "icone")).toBeFocused();
  await ocupar(page, false);
  await t(page, "barra2").focus(); await ocupar(page, true);
  await page.keyboard.press("ArrowRight");
  await expect(t(page, "barra3")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(t(page, "barra2")).toBeFocused();
});

test("um envio só: o botão de enviar e o Enter no campo, três vezes cada", async ({page}) => {
  for (const onde of ["gravar", "campo2"]) {
    await abrir(page);
    await t(page, onde).focus();
    for (let i = 0; i < 3; i++) { await page.keyboard.press("Enter"); await page.waitForTimeout(60); }
    await expect(t(page, "envios"), onde).toHaveText("1");
    await t(page, "responder").click();
    await t(page, onde).focus();
    await page.keyboard.press("Enter");
    await expect(t(page, "envios"), onde).toHaveText("2");
  }
  // o formulário sem resposta própria: ocupado, nem o botão nem o campo enviam
  await abrir(page, "?ocupado");
  await diario(page);
  await t(page, "enviar").focus(); await page.keyboard.press("Enter"); await page.keyboard.press(" ");
  await t(page, "enviar").click({force: true});
  await t(page, "campo").focus(); await page.keyboard.press("Enter");
  expect(await diario(page)).toEqual([]);
});

test("o Enter segurado que atravessa o ocupado age uma vez só", async ({page}) => {
  await abrir(page);
  await t(page, "solo").focus(); await diario(page);
  await page.keyboard.down("Enter");
  await ocupar(page, true);
  await page.keyboard.down("Enter");
  await ocupar(page, false);
  await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  expect((await diario(page)).filter((x) => x === "solo:press")).toHaveLength(1);
  // e o próximo toque vale
  await page.keyboard.press("Enter");
  expect(await diario(page)).toContain("solo:press");
});

test("o Espaço que começa ocupado e solta depois não age", async ({page}) => {
  await abrir(page);
  await t(page, "solo").focus(); await ocupar(page, true); await diario(page);
  await page.keyboard.down(" ");
  await ocupar(page, false);
  await page.keyboard.up(" ");
  expect(await diario(page)).not.toContain("solo:press");
});

test("o menu, a janelinha e a folha do gatilho ocupado ou inerte não abrem", async ({page}) => {
  for (const nome of ["menu", "janelinha", "menu-desenho", "menu-inerte"]) {
    await abrir(page, "?ocupado");
    const [x, y] = await meio(page, nome);
    await page.mouse.click(x, y);
    await t(page, nome).focus();
    for (const tecla of ["Enter", " ", "ArrowDown", "ArrowUp"]) await page.keyboard.press(tecla);
    await page.waitForTimeout(300);
    await expect(page.locator(".menu,.popover"), nome).toHaveCount(0);
  }
  // e solto o menu abre pela seta, como sempre
  await abrir(page);
  await t(page, "menu").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(".menu")).toBeVisible();
});

test("ocupado, a dica continua explicando, no mouse e no foco", async ({page}) => {
  await abrir(page, "?ocupado");
  const [x, y] = await meio(page, "dica");
  await page.mouse.move(x, y, {steps: 4});
  await expect(page.locator(".tooltip")).toBeVisible();
  await abrir(page, "?ocupado");
  await t(page, "previa").focus();
  await page.keyboard.press("Shift+Tab");
  await expect(t(page, "dica")).toBeFocused();
  await expect(page.locator(ABERTOS)).toHaveCount(1);
});

test("segurar para confirmar não confirma se o botão fica ocupado no meio", async ({page}) => {
  await abrir(page);
  await t(page, "segurar").focus(); await diario(page);
  await page.keyboard.down(" ");
  await ocupar(page, true);
  await page.waitForTimeout(400);
  await page.keyboard.up(" ");
  expect(await diario(page)).not.toContain("segurar:confirmou");
});

test("ocupado e desligado juntos é desligado de verdade", async ({page}) => {
  await abrir(page, "?ocupado");
  for (const nome of ["os-dois", "grupo"]) {
    await expect(t(page, nome)).toHaveAttribute("disabled");
    await expect(t(page, nome)).not.toHaveAttribute("aria-disabled");
  }
});

test("a página do servidor continua com o botão desligado até o React ligar", async ({page}) => {
  await page.goto(`${BANCO}?servidor&ocupado`);
  const b = t(page, "gravar"), e = t(page, "enviar");
  await expect(e).toHaveAttribute("disabled");
  await page.evaluate(() => window.ligar());
  await expect(e).not.toHaveAttribute("disabled");
  await expect(e).toHaveAttribute("aria-disabled", "true");
  await expect(b).not.toHaveAttribute("aria-disabled");
});

// A APARÊNCIA: o ocupado não reage ao mouse nem ao aperto, em nenhuma pele, nas duas marcas e nos dois temas.
for (const [nome, q] of [["Gold, claro", "tema=light"], ["Gold, escuro", "tema=dark"], ["Ember, claro", "tema=light&marca=ember"], ["Ember, escuro", "tema=dark&marca=ember"]] as const) {
  test(`${nome}: o ocupado parado, com o mouse em cima e apertado tem a mesma pintura`, async ({page, browserName}) => {
    test.skip(browserName !== "chromium", "os estados se forçam pelo CDP, que só o Chromium tem");
    await page.goto(`${BANCO}?fotos&${q}`);
    await page.locator('[data-f="primary"]').waitFor();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
    const {root} = await cdp.send("DOM.getDocument", {depth: -1});
    const {nodeIds} = await cdp.send("DOM.querySelectorAll", {nodeId: root.nodeId, selector: ".btn"});
    const pintura = () => page.$$eval("[data-f]", (els) => els.map((e) => {
      const s = getComputedStyle(e);
      return [e.getAttribute("data-f"), s.backgroundColor, s.color, s.opacity, s.transform, s.textDecorationThickness, s.borderColor, s.boxShadow].join(" | ");
    }));
    await page.waitForTimeout(500);
    const parado = await pintura();
    expect(parado.length).toBeGreaterThan(45);
    for (const estado of [["hover"], ["hover", "active"]]) {
      for (const nodeId of nodeIds) await cdp.send("CSS.forcePseudoState", {nodeId, forcedPseudoClasses: estado});
      await page.waitForTimeout(500);
      expect(await pintura(), estado.join("+")).toEqual(parado);
    }
  });
}
