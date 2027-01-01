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

// A AUDITORIA DA LEVA 7 (30/12/2026): a prova de cima media nome POR CIMA de nome, e "PaymentShipping" passava com 1,3
// ponto entre um e outro. Aqui o vão entre nomes vizinhos é exigido (8, o `space2`), medido no TEXTO, em toda trilha
// deitada da página.
for (const tela of [360, 390, 430]) {
  test(`a ${tela}, nenhum nome de etapa encosta no do lado, e os três curtos continuam à vista`, async ({page: p, baseURL}) => {
    await p.setViewportSize({width: tela, height: 900});
    await p.goto(`${baseURL}/apps/catalog/native-stepper.html`, {waitUntil: "networkidle"});
    await p.evaluate(() => document.querySelectorAll("details").forEach((d) => ((d as HTMLDetailsElement).open = true)));
    const exemplos = await p.locator('[data-vivo-nativo^="Stepper:"]').evaluateAll((els) => els.map((e) => e.getAttribute("data-vivo-nativo")!));
    expect(exemplos.length).toBeGreaterThan(5);
    const colados: string[] = [];
    const porTrilha: string[][] = [];
    for (const exemplo of exemplos) {
      const previa = await acender(p, exemplo);
      await p.waitForTimeout(500);
      const trilhas = await previa.evaluate((el) => {
        const seVe = (d: Element | null): boolean => !d || d === el || (getComputedStyle(d).opacity !== "0" && seVe(d.parentElement));
        return [...el.querySelectorAll('[role="list"]')].map((lista) => {
          const passos = [...lista.querySelectorAll('[role="listitem"]')].map((i) => i.getBoundingClientRect());
          // Só a trilha deitada: em pé, os passos ficam um embaixo do outro.
          if (passos.length < 2 || Math.abs(passos[1].top - passos[0].top) > 1) return null;
          const textos: {t: string; left: number; right: number; top: number; bottom: number}[] = [];
          const nos = document.createTreeWalker(lista, NodeFilter.SHOW_TEXT);
          for (let no = nos.nextNode(); no; no = nos.nextNode()) {
            const t = (no.textContent ?? "").trim();
            if (!t || /^\d+$/.test(t) || !seVe(no.parentElement)) continue;
            const faixa = document.createRange();
            faixa.selectNodeContents(no);
            // Os pedaços de uma mesma linha do mesmo texto (a palavra e o espaço) viram uma caixa só; a cópia que a nota
            // que sobe põe por cima dela mesma conta uma vez.
            const linhas = new Map<number, {left: number; right: number; top: number; bottom: number}>();
            for (const r of faixa.getClientRects()) {
              if (r.width <= 0) continue;
              const l = linhas.get(Math.round(r.top));
              if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); }
              else linhas.set(Math.round(r.top), {left: r.left, right: r.right, top: r.top, bottom: r.bottom});
            }
            for (const l of linhas.values()) if (!textos.some((x) => x.t === t && Math.abs(x.left - l.left) < 1 && Math.abs(x.top - l.top) < 1))
              textos.push({t, ...l});
          }
          return textos;
        }).filter((x) => x !== null);
      });
      for (const textos of trilhas) {
        porTrilha.push(textos.map((x) => x.t));
        for (const a of textos) for (const b of textos) {
          const mesmaLinha = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
          if (a !== b && mesmaLinha && a.left <= b.left && b.left - a.right < 7.5) colados.push(`${exemplo} ${a.t}|${b.t} ${(b.left - a.right).toFixed(1)}`);
        }
      }
    }
    expect(colados).toEqual([]);
    expect(porTrilha.some((n) => ["Account", "Profile", "Review"].every((x) => n.includes(x)))).toBe(true);
  });
}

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
    const esquerdas = pares.map((par) => par.children[1]!.getBoundingClientRect().left);
    return Math.max(...esquerdas) - Math.min(...esquerdas);
  });
  // Menos de 1: o `react-native-web` arredonda a largura medida do nome, e no WebKit sobra uma fração (59 e 59,4).
  await expect.poll(inicios).toBeLessThan(1);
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
