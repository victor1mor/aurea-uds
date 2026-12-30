import {test, expect, type Page} from "@playwright/test";

// Item 64 da verificação de 27/12/2026 (30/12/2026) · numa tela de telefone, duas peças do celular não cabiam: as quatro
// etapas do `Stepper` deitado passavam os nomes uns por cima dos outros, e o botão de mais do `NumberField` saía da tela.
// Medido nas páginas do nativo do site, que rodam o pacote de verdade.

const largura = 390;

async function abrir(p: Page, baseURL: string | undefined, pagina: string) {
  await p.setViewportSize({width: largura, height: 900});
  await p.goto(`${baseURL}/apps/catalog/${pagina}.html`, {waitUntil: "networkidle"});
  await p.evaluate(() => document.querySelectorAll("details").forEach((d) => ((d as HTMLDetailsElement).open = true)));
}

/** Acende o exemplo (rola até ele) e devolve o seletor dele. */
async function acender(p: Page, exemplo: string) {
  const previa = p.locator(`[data-vivo-nativo="${exemplo}"]`);
  await previa.locator("xpath=..").scrollIntoViewIfNeeded();
  await expect.poll(() => previa.evaluate((el) => !!el.querySelector('[class*="r-"]'))).toBe(true);
  return previa;
}

test("as etapas que não cabem mostram só o nome da atual, dentro da peça, e as bolinhas espalhadas", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "native-stepper");
  const previa = await acender(p, "Stepper:3");
  const medidas = () => previa.evaluate((el) => {
    const lista = el.querySelector('[role="list"]')!.getBoundingClientRect();
    // Visto é o texto sem nenhum antepassado transparente (a régua que mede os nomes é transparente).
    const seVe = (d: Element | null): boolean => !d || d === el || (getComputedStyle(d).opacity !== "0" && seVe(d.parentElement));
    const visiveis = [...el.querySelectorAll<HTMLElement>("div")].filter((d) => !d.childElementCount
      && ["Configure", "Permissions", "Review", "Publish"].includes(d.textContent ?? "")
      && d.getBoundingClientRect().width > 0 && seVe(d));
    const passos = [...el.querySelectorAll('[role="listitem"]')].map((i) => i.getBoundingClientRect());
    return {
      nomes: visiveis.map((d) => d.textContent),
      dentro: visiveis.every((d) => d.getBoundingClientRect().left >= lista.left - 1 && d.getBoundingClientRect().right <= lista.right + 1),
      larguras: passos.map((r) => Math.round(r.width)),
      centros: passos.map((r) => Math.round(r.x + r.width / 2)),
    };
  });
  await expect.poll(async () => (await medidas()).nomes).toEqual(["Permissions"]);
  const m = await medidas();
  expect(m.dentro).toBe(true);
  expect(new Set(m.centros).size).toBe(4);
  for (const w of m.larguras) expect(w).toBeGreaterThan(40);
});

test("o campo de número cabe no telefone em todos os tamanhos", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "native-numberfield");
  const previa = await acender(p, "NumberField:1");
  await expect.poll(() => previa.locator("input").count()).toBe(4);
  const sobra = await previa.evaluate((el) => {
    const caixa = el.parentElement!.getBoundingClientRect();
    return [...el.querySelectorAll('input,[role="button"]')].map((e) => e.getBoundingClientRect())
      .filter((r) => r.right > caixa.right + 0.5 || r.left < caixa.left - 0.5).length;
  });
  expect(sobra).toBe(0);
});
