import {expect, test} from "@playwright/test";
import {contraste, cores} from "./cor-desenhada";

// Item 25 da leva 7: o número do passo que falta, no `Stepper`, saía a 3,50:1; no `LogStream`, um nível fora dos três
// conhecidos (como "debug") saía em amarelo (1,41:1), e WARN e ERROR da Ember clara ficavam em 4,15 e 4,36.
const banco = (tema: string, marca: string, caso: string) =>
  `/apps/keyboard-probe/out/pecas-leva7.html?tema=${tema}${marca ? `&marca=${marca}` : ""}&caso=${caso}`;

for (const marca of ["", "ember"]) for (const tema of ["light", "dark"]) {
  const nome = `${marca || "gold"}, ${tema}`;

  test(`o número de todo passo se lê (${nome})`, async ({page}) => {
    await page.goto(banco(tema, marca, "etapas"));
    const bolas = page.locator('[data-caso="etapas"] .step-dot');
    await expect(bolas).toHaveCount(4);
    for (const [i, bola] of (await bolas.all()).entries()) {
      // A bola do passo feito leva o visto (o traço é `currentColor`): a mesma cor de letra.
      const {letra, fundo} = await cores(bola);
      expect(contraste(letra, fundo), `passo ${i + 1}`).toBeGreaterThanOrEqual(marca === "ember" ? 3 : 4.5);
    }
  });

  test(`todo nível do registro se lê, conhecido ou não (${nome})`, async ({page}) => {
    await page.goto(banco(tema, marca, "registro"));
    const niveis = page.locator('[data-caso="registro"] .log-level');
    await expect(niveis).toHaveCount(5);
    for (const nivel of await niveis.all()) {
      const {letra, fundo} = await cores(nivel);
      expect(contraste(letra, fundo), await nivel.innerText()).toBeGreaterThanOrEqual(4.5);
    }
  });
}
