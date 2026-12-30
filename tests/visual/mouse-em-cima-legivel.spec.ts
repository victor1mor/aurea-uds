import {expect, test, type Locator, type Page} from "@playwright/test";
import {contraste, cores, luz} from "./cor-desenhada";

// Item 18 da leva 7: com o mouse em cima, o dia escolhido do calendário sumia, o botão vermelho virava rosa claro no
// escuro (1,88:1) e a letra do `Collapsible` ficava amarela no claro (1,75:1). O dia e o botão escurecem, sem trocar de
// cor; a letra do `Collapsible` vai ao destaque, que no claro é a cor do texto. Mede-se a cor DESENHADA (o canvas
// resolve oklch e color-mix).
const distancia = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i]!)));

async function medir(page: Page, alvo: Locator) {
  await page.mouse.move(0, 0);
  const parado = await cores(alvo);
  await alvo.hover();
  await page.waitForTimeout(600);
  return {parado, comMouse: await cores(alvo)};
}

const banco = (tema: string, marca: string, caso: string) =>
  `/apps/keyboard-probe/out/pecas-leva7.html?tema=${tema}${marca ? `&marca=${marca}` : ""}&caso=${caso}`;

for (const marca of ["", "ember"]) for (const tema of ["light", "dark"]) {
  const nome = `${marca || "gold"}, ${tema}`;

  test(`o dia escolhido e o botão vermelho continuam eles com o mouse em cima (${nome})`, async ({page}) => {
    await page.goto(banco(tema, marca, "mouse-dia,mouse-botoes"));
    for (const [peca, alvo] of [
      ["o dia escolhido", page.locator('[data-caso="mouse-dia"] td[data-selected] button')],
      ["o botão vermelho", page.locator('[data-caso="mouse-botoes"] .btn-danger')],
    ] as const) {
      const {parado, comMouse} = await medir(page, alvo);
      expect(contraste(comMouse.letra, comMouse.fundo), `${peca}: a letra continua legível`)
        .toBeGreaterThanOrEqual(Math.min(4.5, contraste(parado.letra, parado.fundo)));
      expect(distancia(comMouse.fundo, parado.fundo), `${peca}: o fundo é o mesmo, só mais escuro`).toBeLessThan(40);
      expect(luz(comMouse.fundo), `${peca}: o mouse escurece`).toBeLessThan(luz(parado.fundo));
    }
  });

  test(`a letra do Collapsible continua legível com o mouse em cima (${nome})`, async ({page}) => {
    await page.goto(banco(tema, marca, "mouse-colaps"));
    const {parado, comMouse} = await medir(page, page.locator('[data-caso="mouse-colaps"] .collapsible-trigger'));
    expect(contraste(comMouse.letra, comMouse.fundo)).toBeGreaterThanOrEqual(4.5);
    // No claro da marca padrão, o destaque é a própria cor do texto: nada muda.
    if (!marca && tema === "light") expect(comMouse.letra).toEqual(parado.letra);
  });
}

test("o dia comum continua com o fundo cinza de sempre com o mouse em cima", async ({page}) => {
  await page.goto(banco("light", "", "mouse-dia"));
  const {parado, comMouse} = await medir(page, page.locator('[data-caso="mouse-dia"] td:not([data-selected]):not([data-outside]) button').first());
  expect(comMouse.fundo).not.toEqual(parado.fundo);
  expect(contraste(comMouse.letra, comMouse.fundo)).toBeGreaterThan(4.5);
});
