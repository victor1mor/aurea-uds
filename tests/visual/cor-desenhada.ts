// A cor DESENHADA de uma peça e o contraste dela (o canvas resolve oklch e color-mix, que o texto do CSS esconde).
import type {Locator} from "@playwright/test";

export type Cores = {letra: number[]; fundo: number[]};

export async function cores(el: Locator): Promise<Cores> {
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
export const luz = (rgb: number[]) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
export const contraste = (a: number[], b: number[]) => (Math.max(luz(a), luz(b)) + 0.05) / (Math.min(luz(a), luz(b)) + 0.05);
