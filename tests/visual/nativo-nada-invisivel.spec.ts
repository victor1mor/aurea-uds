import {expect, test} from "@playwright/test";
import {readdirSync} from "node:fs";
import {join} from "node:path";

// NADA FICA INVISÍVEL NO CELULAR (31/12/2026). Dois defeitos achados na CI da 0.120.0: o número do `KPI countUp` parava em
// 0,6% de opacidade (a animação era cancelada um quadro depois de começar), e o `Alert` que chega depois ficava invisível
// quando a medida e a resposta do "menos movimento" se cruzavam. Aqui, em toda página do celular, com os exemplos abertos:
// depois que as entradas terminam, nenhum texto que o leitor de tela lê está apagado na tela.
const PAGINAS = readdirSync(join(process.cwd(), "apps/catalog")).filter((f) => /^native-.*\.html$/.test(f)).sort();

const apagados = () => [...document.querySelectorAll<HTMLElement>(".nativo-previa *")].filter((e) =>
  Number(getComputedStyle(e).opacity) < 0.1 && e.textContent!.trim() && !e.closest("[aria-hidden=true]"))
  .map((e) => `${e.closest<HTMLElement>(".nativo-previa")!.dataset.vivoNativo} "${e.textContent!.trim().slice(0, 30)}"`);

test("depois das entradas, nenhum texto das peças do celular fica invisível", async ({page}) => {
  test.setTimeout(10 * 60_000);
  const falhas: string[] = [];
  for (const f of PAGINAS) {
    await page.goto(`/apps/catalog/${f}`);
    await page.evaluate(() => { for (const d of document.querySelectorAll("details")) { d.removeAttribute("name"); d.open = true; } });
    await page.waitForFunction(() => !document.querySelector("[data-nativo-tema]"), undefined, {timeout: 10_000});
    let presos: string[] = [];
    for (let k = 0; k < 25; k++) {
      await page.waitForTimeout(200);
      presos = await page.evaluate(apagados);
      if (!presos.length && k) break;
    }
    falhas.push(...presos.map((x) => `${f}: ${x}`));
  }
  expect(PAGINAS.length).toBeGreaterThan(70);
  expect(falhas).toEqual([]);
});
