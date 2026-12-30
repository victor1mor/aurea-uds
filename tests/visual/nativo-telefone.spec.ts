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

// O `NumberField` já cabe desde a 0.119.0 (o exemplo passou a esticar a coluna): esta prova só guarda, e passa nela também.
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

// Item 63 (30/12/2026): as medidas que só a tela diz.
test("o destaque do rádio sai 8 em cima e embaixo do item escolhido, e os valores formam uma coluna", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "native-radiogroup");
  const radios = await acender(p, "RadioGroup:0");
  const medida = () => radios.evaluate((el) => {
    const item = el.querySelector('[role="radio"]')!.getBoundingClientRect();
    const fundos = [...el.querySelectorAll<HTMLElement>('[role="radiogroup"] > div')]
      .filter((d) => getComputedStyle(d).position === "absolute" && d.getBoundingClientRect().width > 100);
    const f = fundos[0]?.getBoundingClientRect();
    return f ? {cima: Math.round(item.top - f.top), baixo: Math.round(f.bottom - item.bottom)} : null;
  });
  await expect.poll(medida).toEqual({cima: 8, baixo: 8});

  await abrir(p, baseURL, "native-datalist");
  const lista = await acender(p, "DataList:1");
  const inicios = () => lista.evaluate((el) => {
    // O terceiro do exemplo é o `layout="inline"`, lado a lado.
    const pares = [...[...el.querySelectorAll('[role="list"]')].at(-1)!.querySelectorAll('[role="listitem"]')];
    return new Set(pares.map((par) => Math.round(par.children[1]!.getBoundingClientRect().left))).size;
  });
  await expect.poll(inicios).toBe(1);
});

test("a linha do tempo para no centro do último ponto", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "native-timeline");
  const tempo = await acender(p, "Timeline:0");
  const sobra = () => tempo.evaluate((el) => {
    const pecas = [...el.querySelectorAll<HTMLElement>("div")].map((d) => d.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);
    const trilho = pecas.filter((r) => Math.round(r.width) === 1 && r.height > 40).at(-1)!;
    const pontos = pecas.filter((r) => Math.round(r.width) === 12 && Math.round(r.height) === 12);
    const ultimo = pontos.at(-1)!;
    return Math.abs(Math.round(trilho.bottom - (ultimo.top + ultimo.height / 2)));
  });
  await expect.poll(sobra).toBeLessThanOrEqual(1);
});
