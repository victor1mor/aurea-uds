import {test, expect, type Page, type FrameLocator, type Locator} from "@playwright/test";
import {calendarioParado, contarOsCliquesSeReprovar} from "./calendario";

// O AUR-018 (a reauditoria da Codex da 0.115.1, 14/12/2026): na página /datepicker a 1280 × 900, nas molduras de 270, o
// calendário do `DatePicker` da web abria para CIMA e saía pelo topo da moldura (o dia 6 a −66, o 11 do intervalo a −20):
// o clique nesses dias caía na página. A causa estava na integração do site: a moldura cresce com o conteúdo, mas só
// contava o que passava EMBAIXO — o posicionador da janelinha, fora do fluxo, que passava do topo, não entrava na conta.
// Agora a moldura cresce até a janelinha caber embaixo do gatilho (a peça não desce junto) e volta ao fechar.
// Aqui, com clique de verdade, toque e teclado, sem forçar evento: o começo, o meio e o fim do mês, o valor gravado, o
// intervalo 11–15 e a troca para 20–24, o calendário aberto depois do primeiro dia, o Esc e o foco devolvido; na página
// com as molduras e nas molduras abertas direto; numa tela larga e numa estreita. E a família: toda janelinha das outras
// molduras de exemplo cabe na moldura.
// Provado contra o defeito: no site da 0.115.1 os testes da página com as molduras reprovam (o dia fora da moldura; o
// clique interceptado pela página).

test.use({locale: "en-US"});
contarOsCliquesSeReprovar();

const UMA = "datepicker.html", INTERVALO = "datepicker-a-range.html";

/** A moldura do exemplo na página, rolada até a tela. */
async function moldura(p: Page, arq: string) {
  const el = p.locator(`iframe.demo-frame[src="./embeds/${arq}"]`).first();
  // o exemplo pode estar recolhido (num `details` fechado), e aí a moldura nem carrega: abre como a pessoa abriria
  await el.evaluate((m) => { const d = m.closest("details"); if (d && !d.open) d.open = true; });
  await el.scrollIntoViewIfNeeded();
  // a moldura carrega quando chega perto da tela (`loading="lazy"`): espera o documento dela de verdade
  await expect.poll(() => el.evaluate((m: HTMLIFrameElement) => m.contentDocument?.location.pathname ?? "")).toContain(arq);
  const f = el.contentFrame();
  await expect(f.locator("#root[data-ligada]")).toHaveCount(1);
  return {el, f};
}

/** Todo dia do mês na tela: dentro da moldura, e o ponto do meio dele, na página, é a própria moldura.
 *  A moldura CRESCE depois de o calendário abrir (o tamanho novo chega por mensagem da página de dentro, ADR-0093): a
 *  conta se refaz até a moldura terminar de crescer, no tempo do `expect` (decisão do Victor, 14/12/2026: "Pode esperar
 *  crescer"; a CI mediu antes do crescimento e acusou os dias de baixo). A exigência é a mesma: se a moldura não crescer,
 *  os dias de baixo continuam fora e a prova reprova. */
async function diasDentro(p: Page, el: Locator, f: FrameLocator) {
  const dias = await f.locator(".date-picker-popover td:not([data-outside]) button").all();
  expect(dias.length).toBeGreaterThan(27);
  const contarFora = async () => {
    const fora: string[] = [];
    for (const d of dias) {
      // Fora da parte visível da PÁGINA, rola a página até o dia, como a pessoa faria (decisão do Victor, 14/12/2026:
      // "Pode rolar até o dia"). Só a página rola: a moldura não é rolada por dentro, então um dia cortado pela moldura
      // continua fora dela e reprova.
      let b = (await d.boundingBox())!;
      const alturaDaTela = await p.evaluate(() => innerHeight);
      if (b.y < 0 || b.y + b.height > alturaDaTela) {
        await p.evaluate((dy) => window.scrollBy({top: dy, behavior: "instant"}), b.y + b.height / 2 - alturaDaTela / 2);
        b = (await d.boundingBox())!;
      }
      const caixa = (await el.boundingBox())!;
      const dentro = b.y >= caixa.y && b.y + b.height <= caixa.y + caixa.height;
      const quem = await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.tagName ?? null, [b.x + b.width / 2, b.y + b.height / 2]);
      if (!dentro || quem !== "IFRAME") fora.push(`${await d.textContent()} (y ${Math.round(b.y - caixa.y)}, ponto: ${quem})`);
    }
    return fora;
  };
  await expect.poll(contarFora, {message: "dias fora da moldura ou sem clique"}).toEqual([]);
}

const abrirCalendario = async (f: FrameLocator) => {
  await f.locator("button.date-picker-trigger").click();
  await calendarioParado(f);
};
const dia = (f: FrameLocator, n: number) => f.locator(".date-picker-popover td:not([data-outside]) button").filter({hasText: new RegExp(`^${n}$`)});
const valor = (f: FrameLocator) => f.locator('input[type="hidden"]').inputValue();

// A reauditoria da Codex de 21/12/2026: o AUR-028 (em 320 a última coluna do intervalo ficava com o centro fora da moldura,
// e o 15 não recebia o clique pelo centro) e o AUR-029 (com menos movimento, a moldura ficava alta depois de fechar, 485 numa
// de 270). As duas larguras de antes, com o movimento de sempre; e 375 e 320 com menos movimento. Provado contra o defeito:
// com o site montado da 39607a7, os testes de 320 (o dia sem clique) e os de menos movimento (a moldura não volta) reprovam.
for (const {largura, altura, movimento} of [{largura: 1280, altura: 900, movimento: "no-preference"}, {largura: 375, altura: 812, movimento: "no-preference"},
  {largura: 375, altura: 812, movimento: "reduce"}, {largura: 320, altura: 900, movimento: "reduce"}] as const) {
  test.describe(`na página, ${largura} × ${altura}${movimento === "reduce" ? ", com menos movimento" : ""}`, () => {
    test.use({viewport: {width: largura, height: altura}, reducedMotion: movimento});

    test("uma data: começo, meio e fim do mês com clique; o Esc devolve o foco; a moldura volta ao tamanho", async ({page: p}) => {
      await p.goto("/apps/catalog/datepicker.html", {waitUntil: "load"});
      const {el, f} = await moldura(p, UMA);
      const antes = (await el.boundingBox())!.height;
      for (const [n, esperado] of [[6, "2026-08-06"], [15, "2026-08-15"], [31, "2026-08-31"]] as const) {
        await abrirCalendario(f);
        await diasDentro(p, el, f);
        await dia(f, n).click();
        await expect(f.locator(".date-picker-popover")).toHaveCount(0);
        expect(await valor(f)).toBe(esperado);
        await expect.poll(async () => (await el.boundingBox())!.height, "a moldura volta à altura de antes").toBe(antes);
      }
      // o teclado: abre com o foco no dia escolhido, anda, e o Esc fecha sem escolher, com o foco de volta no gatilho
      await f.locator("button.date-picker-trigger").focus();
      await p.keyboard.press("Enter");
      await expect(f.locator(".date-picker-popover td[data-selected] button")).toBeFocused();
      await p.keyboard.press("ArrowLeft");
      await p.keyboard.press("Escape");
      await expect(f.locator(".date-picker-popover")).toHaveCount(0);
      await expect(f.locator("button.date-picker-trigger")).toBeFocused();
      expect(await valor(f)).toBe("2026-08-31");
    });

    test("o intervalo: 11–15, o calendário aberto depois do primeiro dia, e a troca para 20–24", async ({page: p}) => {
      await p.goto("/apps/catalog/datepicker.html", {waitUntil: "load"});
      const {el, f} = await moldura(p, INTERVALO);
      const {height: antes, width: largura0} = (await el.boundingBox())!;
      await abrirCalendario(f);
      await diasDentro(p, el, f);
      await dia(f, 11).click();
      await expect(f.locator(".date-picker-popover table"), "o primeiro dia não fecha").toBeVisible();
      await diasDentro(p, el, f);
      // E alinhado (o AUR-028, 21/12/2026): a moldura nunca passa da borda do cartão do exemplo, e o cartão não passa da
      // caixa em volta dele — a primeira versão do conserto passava, e a tela ficava torta.
      expect(await el.evaluate((m) => { const r = m.getBoundingClientRect(), c = m.closest(".demo")!.getBoundingClientRect(),
        q = m.closest(".demo")!.parentElement!.getBoundingClientRect();
        return r.left >= c.left - 0.5 && r.right <= c.right + 0.5 && c.left >= q.left - 0.5 && c.right <= q.right + 0.5; }),
        "a moldura dentro do cartão, e o cartão dentro da caixa").toBe(true);
      await dia(f, 15).click();
      await expect(f.locator(".date-picker-popover")).toHaveCount(0);
      expect(await valor(f)).toBe("2026-08-11/2026-08-15");
      await abrirCalendario(f);
      await dia(f, 20).click();
      await expect(f.locator(".date-picker-popover table")).toBeVisible();
      expect(await valor(f), "o primeiro dia conta").toBe("2026-08-20/2026-08-20");
      await dia(f, 24).click();
      await expect(f.locator(".date-picker-popover")).toHaveCount(0);
      expect(await valor(f)).toBe("2026-08-20/2026-08-24");
      await expect(f.locator("button.date-picker-trigger")).toBeFocused();
      await expect.poll(async () => (await el.boundingBox())!.height, "a moldura volta à altura de antes").toBe(antes);
      await expect.poll(async () => (await el.boundingBox())!.width, "e à largura de antes").toBe(largura0);
      expect(await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "nada rola de lado").toBe(0);
    });
  });
}

test.describe("no toque, numa tela estreita", () => {
  test.use({viewport: {width: 375, height: 812}, hasTouch: true, isMobile: true});
  test("o toque abre e escolhe o começo e o fim do mês", async ({page: p}) => {
    await p.goto("/apps/catalog/datepicker.html", {waitUntil: "load"});
    const {el, f} = await moldura(p, UMA);
    for (const [n, esperado] of [[6, "2026-08-06"], [31, "2026-08-31"]] as const) {
      await f.locator("button.date-picker-trigger").tap();
      await expect(f.locator(".date-picker-popover table")).toBeVisible();
      await diasDentro(p, el, f);
      await dia(f, n).tap();
      await expect(f.locator(".date-picker-popover")).toHaveCount(0);
      expect(await valor(f)).toBe(esperado);
    }
  });
});

test.describe("as molduras abertas direto", () => {
  for (const arq of [UMA, INTERVALO]) {
    test(`${arq}: os dias com clique, e o Esc devolve o foco`, async ({page: p}) => {
      await p.goto(`/apps/catalog/embeds/${arq}`, {waitUntil: "load"});
      await expect(p.locator("#root[data-ligada]")).toHaveCount(1);
      await p.locator("button.date-picker-trigger").click();
      await calendarioParado(p);
      await p.locator(".date-picker-popover td:not([data-outside]) button").filter({hasText: /^6$/}).click();
      if (arq === INTERVALO) await p.locator(".date-picker-popover td:not([data-outside]) button").filter({hasText: /^11$/}).click();
      await expect(p.locator(".date-picker-popover")).toHaveCount(0);
      expect(await p.locator('input[type="hidden"]').inputValue()).toBe(arq === UMA ? "2026-08-06" : "2026-08-06/2026-08-11");
      await p.locator("button.date-picker-trigger").focus();
      await p.keyboard.press("Enter");
      await expect(p.locator(".date-picker-popover table")).toBeVisible();
      await p.keyboard.press("Escape");
      await expect(p.locator("button.date-picker-trigger")).toBeFocused();
    });
  }
});

// A FAMÍLIA: as outras janelinhas dentro de moldura de exemplo — cada moldura do site cujo exemplo abre uma janela presa
// ao gatilho (o calendário de cada exemplo do DatePicker, o do campo de data do Input, a escolha de cor, os padrões com
// calendário). Com clique de verdade no gatilho: o posicionador aberto cabe inteiro na moldura, e o Esc fecha.
// A lista é a das molduras que têm gatilho de janela (`aria-haspopup`), medida em 14/12/2026 nos arquivos das molduras.
const FAMILIA: Array<[string, string]> = [
  ["datepicker.html", "datepicker.html"], ["datepicker.html", "datepicker-a-range.html"],
  ["datepicker.html", "datepicker-another-language.html"], ["datepicker.html", "datepicker-sizes.html"],
  ["datepicker.html", "datepicker-a-filter-bar-of-dates.html"],
  ["colorpicker.html", "colorpicker.html"], ["colorpicker.html", "colorpicker-with-swatches.html"],
  ["input.html", "input-date-and-time.html"],
  ["pattern-calendar-one-date-in-a-field.html", "pattern-calendar-one-date-in-a-field.html"],
  ["pattern-input-date-range-in-one-field.html", "pattern-input-date-range-in-one-field.html"],
];
for (const [pagina, arq] of FAMILIA) {
  for (const {largura, altura} of [{largura: 1280, altura: 900}, {largura: 375, altura: 812}]) {
    test(`a família: a janelinha de ${arq} cabe na moldura, em ${largura} × ${altura}`, async ({page: p}) => {
      await p.setViewportSize({width: largura, height: altura});
      await p.goto(`/apps/catalog/${pagina}`, {waitUntil: "load"});
      const {el, f} = await moldura(p, arq);
      const gatilho = f.locator("[aria-haspopup]:not([disabled]):not([aria-disabled='true'])").first();
      await gatilho.click();
      const pos = f.locator(".positioner").filter({visible: true}).first();
      await expect(pos).toBeVisible();
      // o posicionador inteiro dentro da moldura: em cima, embaixo e dos lados, com o conteúdo que passar da caixa dele
      await expect.poll(async () => {
        const m = (await el.boundingBox())!, r = (await pos.boundingBox())!;
        const largo = await pos.evaluate((e) => e.scrollWidth);
        return r.y >= m.y - 1 && r.y + r.height <= m.y + m.height + 1 && r.x >= m.x - 1 && r.x + Math.max(r.width, largo) <= m.x + m.width + 1;
      }, "a janelinha dentro da moldura").toBe(true);
      await p.keyboard.press("Escape");
      await expect(f.locator(".positioner").filter({visible: true})).toHaveCount(0);
    });
  }
}
