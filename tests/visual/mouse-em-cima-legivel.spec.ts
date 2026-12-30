import {expect, test, type Locator, type Page} from "@playwright/test";

// Item 18 da leva 7: com o mouse em cima, o dia escolhido do calendário sumia, o botão vermelho virava rosa claro no
// escuro (1,88:1) e a letra do `Collapsible` ficava amarela no claro (1,75:1). O dia e o botão escurecem, sem trocar de
// cor; a letra do `Collapsible` vai ao destaque, que no claro é a cor do texto. Mede-se a cor DESENHADA (o canvas
// resolve oklch e color-mix).
type Cores = {letra: number[]; fundo: number[]};

async function cores(el: Locator): Promise<Cores> {
  return el.evaluate((no) => {
    const tela = document.createElement("canvas");
    tela.width = tela.height = 1;
    const c = tela.getContext("2d", {willReadFrequently: true})!;
    const rgba = (cor: string) => {
      c.clearRect(0, 0, 1, 1);
      c.fillStyle = cor;
      c.fillRect(0, 0, 1, 1);
      return Array.from(c.getImageData(0, 0, 1, 1).data);
    };
    // O fundo que se vê: o da peça, sobre o dos pais, até o primeiro opaco.
    const camadas: number[][] = [];
    for (let n: Element | null = no; n; n = n.parentElement) {
      const [r, g, b, a] = rgba(getComputedStyle(n).backgroundColor);
      if (a) camadas.push([r!, g!, b!, a / 255]);
      if (a === 255) break;
    }
    let fundo = [255, 255, 255];
    for (const [r, g, b, a] of camadas.reverse()) fundo = [r!, g!, b!].map((v, i) => v * a! + fundo[i]! * (1 - a!));
    return {letra: rgba(getComputedStyle(no).color).slice(0, 3), fundo};
  });
}
const luz = (rgb: number[]) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const contraste = (a: number[], b: number[]) => (Math.max(luz(a), luz(b)) + 0.05) / (Math.min(luz(a), luz(b)) + 0.05);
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
