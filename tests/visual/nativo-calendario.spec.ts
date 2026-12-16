import {test, expect, type Page, type Locator} from "@playwright/test";

// O AUR-017 (o DP-CAL-NATIVO, 14/12/2026), no navegador: o `DatePicker` do nativo, montado pelo `react-native-web` na página
// do site, abre o CALENDÁRIO DA AUREA (e não mais o do navegador, por um campo invisível por cima do gatilho). Antes, o
// controle fechado tinha duas paradas de Tab, e a do campo invisível não mostrava o foco (opacidade 0), nem nas cores
// forçadas. Aqui, usado como numa página: o Tab e o Shift+Tab, o foco à vista, abrir pelo teclado e pelo clique, andar
// pelos dias, escolher, cancelar, o Esc e a volta do foco, os limites, os tamanhos, o desativado, o toque; na Gold e na
// Ember, no claro e no escuro; e o foco nas cores forçadas. E a hora, com o seletor da Aurea (o Victor, 14/12/2026).
// Provado contra o defeito: com o `sistema.tsx` da 0.115.1 montado, todos reprovam (o gatilho não é botão e o Tab cai no
// campo invisível).

test.use({locale: "en-US"});

const COMBINACOES = [
  {marca: "", tema: "light"}, {marca: "", tema: "dark"},
  {marca: "ember", tema: "light"}, {marca: "ember", tema: "dark"},
] as const;

async function abrir(p: Page, id: string, marca = "", tema = "dark"): Promise<{ex: Locator; erros: string[]}> {
  const erros: string[] = [];
  p.on("pageerror", (e) => erros.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  await p.addInitScript(([m, t]) => {
    try { localStorage.setItem("aurea-theme", t); if (m) localStorage.setItem("aurea-brand", m); else localStorage.removeItem("aurea-brand"); } catch {}
  }, [marca, tema]);
  await p.goto("/apps/catalog/native-datepicker.html", {waitUntil: "networkidle"});
  await expect(p.locator("html")).toHaveAttribute("data-theme", tema);
  if (marca) await expect(p.locator("html")).toHaveAttribute("data-brand", marca);
  await p.locator(`#${id}`).scrollIntoViewIfNeeded();
  const ex = p.locator(`#${id} .nativo-previa`);
  await expect(ex).toBeVisible();
  return {ex, erros};
}

/** O elemento com o foco: o nome acessível e se ele está à vista (o anel do navegador ou uma sombra de foco). */
const foco = (p: Page) => p.evaluate(() => {
  const e = document.activeElement as HTMLElement | null;
  if (!e) return null;
  const s = getComputedStyle(e);
  return {
    nome: e.getAttribute("aria-label") ?? e.textContent?.trim() ?? "",
    tag: e.tagName, tipo: (e as HTMLInputElement).type ?? null, opacidade: Number(s.opacity),
    visivel: e.matches(":focus-visible") && ((s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none"),
  };
});

// a grade do calendário (o nome é o mês e o ano); a página tem outra grade, a tabela da API
const grade = (p: Page) => p.getByRole("grid", {name: /^\S+ \d{4}$/});
const dia = (p: Page, nome: RegExp) => grade(p).getByRole("button", {name: nome});

for (const {marca, tema} of COMBINACOES) {
  const nome = `${marca || "gold"} ${tema}`;
  test.describe(nome, () => {
    test(`o gatilho é UMA parada de Tab, com o foco à vista; o teclado abre, anda, escolhe e devolve o foco · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "preview", marca, tema);
      const gatilho = ex.getByRole("button", {name: /^Due date, /});
      // Shift+Tab sai do gatilho, e o Tab volta a ele: o foco à vista, no próprio gatilho (não num campo escondido)
      await gatilho.focus();
      await p.keyboard.press("Shift+Tab");
      expect((await foco(p))?.nome).not.toMatch(/^Due date, /);
      await p.keyboard.press("Tab");
      const f = await foco(p);
      expect(f?.nome).toMatch(/^Due date, /);
      expect(f?.tipo, "não é campo de data").not.toBe("date");
      expect(f?.opacidade).toBe(1);
      expect(f?.visivel, "o foco à vista no gatilho").toBe(true);
      // o Tab seguinte sai do controle: uma parada só
      await p.keyboard.press("Tab");
      expect((await foco(p))?.nome).not.toMatch(/^Due date, /);
      await expect(ex.locator('input[type="date"]')).toHaveCount(0);
      await p.keyboard.press("Shift+Tab");
      expect((await foco(p))?.nome).toMatch(/^Due date, /);
      // Enter abre, com o foco no dia escolhido (23 de outubro)
      await p.keyboard.press("Enter");
      await expect(grade(p)).toBeVisible();
      await expect(gatilho).toHaveAttribute("aria-expanded", "true");
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/October 23, 2026/);
      expect((await foco(p))?.visivel, "o foco à vista no dia").toBe(true);
      // a grade é UMA parada de Tab: só o dia da vez está no Tab (as setas andam pelos outros)
      expect(await p.evaluate(() => [...document.querySelectorAll('[role="grid"] [role="button"]')]
        .filter((e) => (e as HTMLElement).tabIndex >= 0).map((e) => e.getAttribute("aria-label")))).toEqual([expect.stringMatching(/October 23, 2026/)]);
      // as setas andam um dia e uma semana; PageDown e PageUp, um mês; Home e End, a semana
      await p.keyboard.press("ArrowRight");
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/October 24, 2026/);
      await p.keyboard.press("ArrowDown");
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/October 31, 2026/);
      await p.keyboard.press("PageDown");
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/November 30, 2026/);
      await expect(grade(p)).toHaveAttribute("aria-label", /November 2026/);
      await p.keyboard.press("Home");
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/Sunday, November 29, 2026/);
      await p.keyboard.press("End");
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/Saturday, December 5, 2026/);
      await p.keyboard.press("PageUp");
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/November 5, 2026/);
      await p.keyboard.press("ArrowLeft");
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/November 4, 2026/);
      // Enter escolhe, a janela fecha, o gatilho escreve a data nova e recebe o foco de volta
      await p.keyboard.press("Enter");
      await expect(grade(p)).toHaveCount(0);
      await expect(gatilho).toHaveAttribute("aria-label", /^Due date, 11\/4\/2026/);
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/^Due date, 11\/4\/2026/);
      // Espaço abre de novo; o Esc fecha sem escolher, e o foco volta
      await p.keyboard.press(" ");
      await expect(grade(p)).toBeVisible();
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/November 4, 2026/);
      await p.keyboard.press("ArrowRight");
      await p.keyboard.press("Escape");
      await expect(grade(p)).toHaveCount(0);
      await expect(gatilho).toHaveAttribute("aria-label", /^Due date, 11\/4\/2026/);
      await expect.poll(async () => (await foco(p))?.nome).toMatch(/^Due date, /);
      await expect(gatilho).toHaveAttribute("aria-expanded", "false");
      expect(erros).toEqual([]);
    });

    test(`o clique abre, o clique num dia escolhe, e o clique fora cancela · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "without-the-icon", marca, tema);
      await expect(ex.getByText("Reminder set for 23 Oct 2026.").first()).toBeVisible();
      const gatilho = ex.getByRole("button", {name: /^Remind me on, /});
      await gatilho.click();
      await expect(grade(p)).toBeVisible();
      await p.getByRole("button", {name: "Next month"}).click();
      await expect(grade(p)).toHaveAttribute("aria-label", /November 2026/);
      await dia(p, /November 5, 2026/).click();
      await expect(grade(p)).toHaveCount(0);
      await expect(ex.getByText("Reminder set for 5 Nov 2026.").first()).toBeVisible();
      // o clique fora fecha sem escolher
      await gatilho.click();
      await expect(grade(p)).toBeVisible();
      await p.mouse.click(5, 5);
      await expect(grade(p)).toHaveCount(0);
      await expect(ex.getByText("Reminder set for 5 Nov 2026.").first()).toBeVisible();
      expect(erros).toEqual([]);
    });
  });
}

test("os limites: os dias de fora desativados, as setas param nos meses do mínimo e do máximo, e o último dia se escolhe", async ({page: p}) => {
  const {ex, erros} = await abrir(p, "limits-and-format");
  const gatilho = ex.getByRole("button", {name: /^Delivery, Choose a delivery day/});
  await gatilho.click();
  await expect(grade(p)).toBeVisible();
  // sem valor, hoje fica depois do máximo: abre no mês do máximo, com o foco no próprio máximo
  await expect(grade(p)).toHaveAttribute("aria-label", /November 2026/);
  await expect.poll(async () => (await foco(p))?.nome).toMatch(/November 30, 2026/);
  await expect(p.getByRole("button", {name: "Next month"})).toBeDisabled();
  await expect(dia(p, /December 1, 2026/)).toBeDisabled();
  // o teclado não passa do máximo
  await p.keyboard.press("ArrowRight");
  await expect.poll(async () => (await foco(p))?.nome).toMatch(/November 30, 2026/);
  await p.getByRole("button", {name: "Last month"}).click();
  await expect(grade(p)).toHaveAttribute("aria-label", /October 2026/);
  await expect(p.getByRole("button", {name: "Last month"})).toBeDisabled();
  await expect(dia(p, /October 23, 2026/)).toBeDisabled();
  await expect(dia(p, /October 24, 2026/)).toBeEnabled();
  // o clique num dia desativado não escolhe nada
  await dia(p, /October 23, 2026/).click({force: true});
  await expect(grade(p)).toBeVisible();
  await dia(p, /October 24, 2026/).click();
  await expect(grade(p)).toHaveCount(0);
  await expect(gatilho).toHaveCount(0);
  await expect(ex.getByRole("button", {name: /^Delivery, 24 Oct 2026/})).toBeVisible();
  expect(erros).toEqual([]);
});

test("os três tamanhos abrem e escolhem, e cada um tem a altura dele", async ({page: p}) => {
  const {ex, erros} = await abrir(p, "sizes");
  const alturas: number[] = [];
  for (const t of ["sm", "md", "lg"]) {
    const g = ex.getByRole("button", {name: new RegExp(`^Date \\(${t}\\), `)});
    alturas.push((await g.boundingBox())!.height);
    await g.click();
    await dia(p, /October 9, 2026/).click();
    await expect(grade(p)).toHaveCount(0);
    await expect(g).toHaveAttribute("aria-label", /10\/9\/2026/);
  }
  expect(alturas[0]).toBeLessThan(alturas[1]);
  expect(alturas[1]).toBeLessThan(alturas[2]);
  expect(erros).toEqual([]);
});

test("o desativado fica fora do Tab e não abre", async ({page: p}) => {
  const {ex, erros} = await abrir(p, "disabled");
  const g = ex.getByRole("button", {name: /^Date \(disabled\), /});
  await expect(g).toHaveAttribute("aria-disabled", "true");
  await g.click({force: true});
  await expect(grade(p)).toHaveCount(0);
  const paradas = await p.evaluate(() => [...document.querySelectorAll("#disabled .nativo-previa [tabindex]")]
    .filter((e) => (e as HTMLElement).tabIndex >= 0).length);
  expect(paradas).toBe(0);
  expect(erros).toEqual([]);
});

test("os modos: a data abre o calendário da Aurea, e a hora o seletor de hora da Aurea", async ({page: p}) => {
  const {ex, erros} = await abrir(p, "modes");
  await ex.getByRole("button", {name: /^Start date, /}).click();
  await expect(grade(p)).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(grade(p)).toHaveCount(0);
  await expect(ex.locator("input")).toHaveCount(0);
  expect(erros).toEqual([]);
});

// A HORA (o Victor, 14/12/2026: *"Seletor da Aurea"*): o gatilho é UMA parada de Tab, com o foco à vista; abre com o foco
// na hora escolhida; as setas andam, o Enter escolhe; a hora deixa a janela aberta, o minuto escolhe e fecha; o foco volta.
test("a hora: uma parada de Tab com o foco à vista; o teclado e o clique escolhem a hora e o minuto", async ({page: p}) => {
  // O REGISTRO DA CONVERSA (14/12/2026): a CI do #210 reprovou esta prova algumas vezes, e só lá e no Linux carregado —
  // o retrato mostrava a janela aberta de novo depois do clique no minuto. Cada toque, tecla, foco e o abrir e fechar do
  // gatilho ficam anotados com a hora; o registro só aparece se a prova reprovar. Nenhuma exigência muda.
  await p.addInitScript(() => {
    const w = window as unknown as {__registro: unknown[]}; w.__registro = []; const t0 = performance.now();
    const anotar = (...x: unknown[]) => w.__registro.push([Math.round(performance.now() - t0), ...x]);
    for (const ev of ["pointerdown", "pointerup", "click", "keydown", "keyup", "focusin"]) document.addEventListener(ev, (e) => {
      const el = e.target as HTMLElement;
      anotar(ev, (e as KeyboardEvent).key ?? "", el.getAttribute?.("aria-label") ?? el.getAttribute?.("role") ?? el.tagName, (el.textContent ?? "").slice(0, 12));
    }, true);
    const vigiar = () => { const g = document.querySelector('[aria-label^="Start time, "]'); if (!g) { setTimeout(vigiar, 100); return; }
      new MutationObserver(() => anotar("gatilho", g.getAttribute("aria-expanded"), g.getAttribute("aria-label"))).observe(g, {attributes: true, attributeFilter: ["aria-expanded", "aria-label"]}); };
    addEventListener("DOMContentLoaded", vigiar);
  });
  const registro = () => p.evaluate(() => (window as unknown as {__registro: unknown[]}).__registro.slice(-60)).catch(() => []);
  try { await aHora(p); } catch (e) { console.log("REGISTRO-DA-HORA", JSON.stringify(await registro())); throw e; }
});

async function aHora(p: Page) {
  const {ex, erros} = await abrir(p, "modes");
  const gatilho = ex.getByRole("button", {name: /^Start time, /});
  await expect(gatilho).toHaveAttribute("aria-label", /9:30 AM$/);
  await gatilho.focus();
  await p.keyboard.press("Shift+Tab");
  await p.keyboard.press("Tab");
  const f = await foco(p);
  expect(f?.nome).toMatch(/^Start time, /);
  expect(f?.visivel, "o foco à vista no gatilho da hora").toBe(true);
  await p.keyboard.press("Tab");
  expect((await foco(p))?.nome).not.toMatch(/^Start time, /);
  await p.keyboard.press("Shift+Tab");
  // Enter abre, com o foco na hora 9
  await p.keyboard.press("Enter");
  const horas = p.getByRole("listbox", {name: "Hour"}), minutos = p.getByRole("listbox", {name: "Minute"});
  await expect(horas).toBeVisible();
  await expect.poll(async () => (await foco(p))?.nome).toBe("9");
  expect((await foco(p))?.visivel, "o foco à vista na hora").toBe(true);
  // cada coluna é UMA parada de Tab: só a opção da vez está no Tab
  expect(await p.evaluate(() => [...document.querySelectorAll('[role="listbox"]')].map((l) => [...l.querySelectorAll('[role="option"]')]
    .filter((e) => (e as HTMLElement).tabIndex >= 0).map((e) => e.textContent)))).toEqual([["9"], ["30"], ["AM"]]);
  // a seta de baixo leva ao 10, o Enter escolhe: o gatilho já diz 10:30, e a janela fica aberta
  await p.keyboard.press("ArrowDown");
  await expect.poll(async () => (await foco(p))?.nome).toBe("10");
  await p.keyboard.press("Enter");
  await expect(gatilho).toHaveAttribute("aria-label", /10:30 AM$/);
  await expect(horas).toBeVisible();
  // o Tab vai à coluna do minuto, no 30; a seta de baixo duas vezes leva ao 40; o Enter escolhe e fecha
  await p.keyboard.press("Tab");
  await expect.poll(async () => (await foco(p))?.nome).toBe("30");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await expect(horas).toHaveCount(0);
  await expect(gatilho).toHaveAttribute("aria-label", /10:40 AM$/);
  await expect.poll(async () => (await foco(p))?.nome).toMatch(/^Start time, 10:40 AM$/);
  // o clique: PM e o minuto 15
  await gatilho.click();
  await p.getByRole("listbox", {name: "AM/PM"}).getByRole("option", {name: "PM"}).click();
  await expect(gatilho).toHaveAttribute("aria-label", /10:40 PM$/);
  await minutos.getByRole("option", {name: "15"}).click();
  await expect(horas).toHaveCount(0);
  await expect(gatilho).toHaveAttribute("aria-label", /10:15 PM$/);
  // o Esc fecha sem escolher. Antes, o foco entra na janela, na hora da vez (o registro da CI do #210, 15/12/2026: o Esc
  // saía 13 ms depois do clique, com a janela já à vista e o foco ainda no gatilho, e não chegava a ela).
  await gatilho.click();
  await expect(horas).toBeVisible();
  await expect.poll(async () => (await foco(p))?.nome, "o clique leva o foco à hora da vez").toBe("10");
  await p.keyboard.press("Escape");
  await expect(horas).toHaveCount(0);
  await expect(gatilho).toHaveAttribute("aria-label", /10:15 PM$/);
  await expect.poll(async () => (await foco(p))?.nome).toMatch(/^Start time, /);
  expect(erros).toEqual([]);
}

test.describe("toque", () => {
  test.use({hasTouch: true, viewport: {width: 390, height: 844}});
  test("o toque abre e escolhe, numa tela estreita", async ({page: p}) => {
    const {ex, erros} = await abrir(p, "preview");
    const g = ex.getByRole("button", {name: /^Due date, /});
    await g.tap();
    await expect(grade(p)).toBeVisible();
    // a janela cabe na tela estreita
    const caixa = (await grade(p).boundingBox())!;
    expect(caixa.x).toBeGreaterThanOrEqual(0);
    expect(caixa.x + caixa.width).toBeLessThanOrEqual(390);
    await dia(p, /October 15, 2026/).tap();
    await expect(grade(p)).toHaveCount(0);
    await expect(g).toHaveAttribute("aria-label", /^Due date, 10\/15\/2026/);
    expect(erros).toEqual([]);
  });
});

test.describe("cores forçadas", () => {
  test.use({colorScheme: "dark"});
  test("o foco do gatilho e do dia continua à vista", async ({page: p}) => {
    await p.emulateMedia({forcedColors: "active"});
    const {ex, erros} = await abrir(p, "preview");
    const g = ex.getByRole("button", {name: /^Due date, /});
    await g.focus();
    await p.keyboard.press("Shift+Tab");
    await p.keyboard.press("Tab");
    expect((await foco(p))?.visivel).toBe(true);
    await p.screenshot({path: test.info().outputPath("foco-gatilho-cores-forcadas.png")});
    // o gatilho da hora também
    const hora = p.locator("#modes .nativo-previa").getByRole("button", {name: /^Start time, /});
    await hora.scrollIntoViewIfNeeded();
    await hora.focus();
    await p.keyboard.press("Shift+Tab");
    await p.keyboard.press("Tab");
    expect((await foco(p))?.nome).toMatch(/^Start time, /);
    expect((await foco(p))?.visivel, "o foco à vista no gatilho da hora").toBe(true);
    await p.screenshot({path: test.info().outputPath("foco-hora-cores-forcadas.png")});
    await g.scrollIntoViewIfNeeded();
    await g.focus();
    await p.keyboard.press("Enter");
    await expect.poll(async () => (await foco(p))?.nome).toMatch(/October 23, 2026/);
    expect((await foco(p))?.visivel).toBe(true);
    // o dia escolhido continua marcado sem o fundo: a borda dele, na cor do sistema
    const borda = await dia(p, /October 23, 2026/).evaluate((e) => getComputedStyle(e).borderTopStyle + " " + getComputedStyle(e).borderTopWidth);
    expect(borda).toMatch(/^solid [1-9]/);
    await p.screenshot({path: test.info().outputPath("foco-dia-cores-forcadas.png")});
    expect(erros).toEqual([]);
  });
});
