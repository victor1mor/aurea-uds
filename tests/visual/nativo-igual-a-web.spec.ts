import {test, expect, type Page} from "@playwright/test";

// Item 70 (30/12/2026) · em quatro peças o desenho do celular era outro que o da web. Medido nas páginas do nativo do site,
// que rodam o pacote de verdade: o − e o + dentro do campo de número, o ponto de presença em cima da borda do retrato, o
// fio amarelo embaixo da foto escolhida e o nome do `RadioGroup` na tela.

async function abrir(p: Page, baseURL: string | undefined, pagina: string) {
  await p.goto(`${baseURL}/apps/catalog/${pagina}.html`, {waitUntil: "networkidle"});
  await p.evaluate(() => document.querySelectorAll("details").forEach((d) => ((d as HTMLDetailsElement).open = true)));
}

async function acender(p: Page, exemplo: string) {
  const previa = p.locator(`[data-vivo-nativo="${exemplo}"]`);
  await previa.locator("xpath=..").scrollIntoViewIfNeeded();
  await expect.poll(() => previa.evaluate((el) => !!el.querySelector('[class*="r-"]'))).toBe(true);
  return previa;
}

test("o − e o + moram dentro do campo de número, um em cada ponta, e o número no meio", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "native-numberfield");
  const previa = await acender(p, "NumberField:0");
  const m = () => previa.evaluate((el) => {
    const campo = el.querySelector("input")!;
    const c = campo.getBoundingClientRect();
    const [menos, mais] = [...el.querySelectorAll('[role="button"],button')].map((b) => b.getBoundingClientRect());
    const cs = getComputedStyle(campo);
    return {
      dentro: [menos, mais].every((r) => r.left >= c.left - 0.5 && r.right <= c.right + 0.5 && r.top >= c.top - 0.5 && r.bottom <= c.bottom + 0.5),
      pontas: menos.left - c.left <= 2.5 && c.right - mais.right <= 2.5,
      // o número não passa por baixo dos botões
      livre: parseFloat(cs.paddingLeft) >= menos.width && parseFloat(cs.paddingRight) >= mais.width,
      // e o toque no meio do botão chega no botão, não no campo
      toque: [menos, mais].every((r) => !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('[role="button"],button')),
    };
  });
  await expect.poll(m).toEqual({dentro: true, pontas: true, livre: true, toque: true});
  // o + continua somando
  const antes = await previa.locator("input").inputValue();
  await previa.locator('[role="button"],button').nth(1).click();
  await expect.poll(() => previa.locator("input").inputValue()).not.toBe(antes);
});

test("o ponto de presença fica em cima da borda do retrato redondo", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "native-badge");
  // o exemplo "A dot": o único com o interruptor
  const nomes = await p.locator('[data-vivo-nativo^="Badge:"]').evaluateAll((els) => els.map((e) => e.getAttribute("data-vivo-nativo")!));
  let medido: number | null = null;
  for (const exemplo of nomes) {
    const previa = await acender(p, exemplo);
    if (!(await previa.locator('[role="switch"]').count())) continue;
    const sobre = () => previa.evaluate((el) => {
      // o retrato é o único círculo de 40 ou mais; o ponto, o círculo pequeno que o cobre ou encosta nele
      const redondos = [...el.querySelectorAll<HTMLElement>("div")].filter((d) => {
        const r = d.getBoundingClientRect();
        return r.width > 0 && Math.abs(r.width - r.height) < 0.5 && parseFloat(getComputedStyle(d).borderTopLeftRadius) >= r.width / 2;
      }).map((d) => d.getBoundingClientRect());
      const retrato = redondos.filter((r) => r.width >= 32).sort((a, b) => b.width - a.width)[0];
      const c = {x: retrato.x + retrato.width / 2, y: retrato.y + retrato.height / 2};
      const ponto = redondos.filter((r) => r.width <= 12 && Math.hypot(r.x + r.width / 2 - c.x, r.y + r.height / 2 - c.y) < retrato.width)[0];
      // a distância do centro do ponto à borda do círculo
      return Math.abs(Math.hypot(ponto.x + ponto.width / 2 - c.x, ponto.y + ponto.height / 2 - c.y) - retrato.width / 2);
    });
    await expect.poll(sobre).toBeLessThan(1.5);
    medido = await sobre();
    break;
  }
  expect(medido).not.toBeNull();
});

test("a foto escolhida ganha o fio amarelo embaixo e a legenda na cor do destaque, como na web", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "native-gallery");
  const previa = await acender(p, "Gallery:0");
  const m = () => previa.evaluate((el) => {
    const ladrilhos = [...el.querySelectorAll<HTMLElement>('[role="button"],button')];
    const fioDe = (b: HTMLElement) => [...b.querySelectorAll<HTMLElement>("div")].map((d) => d.getBoundingClientRect())
      .find((r) => Math.round(r.height) === 2 && Math.abs(r.bottom - b.getBoundingClientRect().bottom) < 1);
    const com = ladrilhos.filter((b) => fioDe(b));
    if (com.length !== 1) return {escolhidos: com.length};
    const sel = com[0], s = sel.getBoundingClientRect(), fio = fioDe(sel)!;
    const legenda = (b: HTMLElement) => {
      const no = [...b.querySelectorAll<HTMLElement>("div")].find((d) => !d.childElementCount && (d.textContent ?? "").trim());
      return no ? getComputedStyle(no).color : null;
    };
    return {
      escolhidos: 1,
      fio: {esquerda: Math.round(fio.left - s.left), direita: Math.round(s.right - fio.right)},
      coresDiferentes: legenda(sel) !== legenda(ladrilhos.find((b) => b !== sel)!),
    };
  });
  await expect.poll(m).toEqual({escolhidos: 1, fio: {esquerda: 16, direita: 16}, coresDiferentes: true});
});

test("o nome do grupo de rádio aparece na tela, em cima das opções, a 16", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "native-radiogroup");
  const previa = await acender(p, "RadioGroup:0");
  const m = () => previa.evaluate((el) => {
    const nome = [...el.querySelectorAll<HTMLElement>("div")].find((d) => !d.childElementCount && d.textContent === "Delivery");
    const primeiro = el.querySelector('[role="radio"]')!.getBoundingClientRect();
    if (!nome) return null;
    return Math.round(primeiro.top - nome.getBoundingClientRect().bottom);
  });
  await expect.poll(m).toBe(16);
});

// Item 71 (30/12/2026) · os campos do celular não alinhavam: o texto começava a 12 ou a 16, o ícone da ponta ficava a 12,
// 15, 16 ou 26, e no tamanho grande a letra era 18 em uns e 16 em outros.
const CAMPOS: [string, string][] = [["input", "Input:2"], ["select", "Select:1"], ["combobox", "Combobox:1"],
  ["datepicker", "DatePicker:2"], ["passwordfield", "PasswordField:1"], ["searchfield", "SearchField:4"],
  ["fileinput", "FileInput:1"], ["inputgroup", "InputGroup:2"], ["numberfield", "NumberField:1"]];

test("em todo campo: o texto começa a 12 (16 no grande), o ícone da ponta fica a 16 e o grande usa a letra 18", async ({page: p, baseURL}) => {
  test.setTimeout(90_000);
  const errados: string[] = [];
  let medidos = 0;
  for (const [pagina, exemplo] of CAMPOS) {
    await abrir(p, baseURL, `native-${pagina}`);
    const previa = await acender(p, exemplo);
    await p.waitForTimeout(400);
    const caixas = await previa.evaluate((raiz) => {
      const tem = (c: string) => c !== "rgba(0, 0, 0, 0)" && c !== "transparent";
      const todas = [...raiz.querySelectorAll<HTMLElement>("*")].filter((d) => {
        const r = d.getBoundingClientRect(), cs = getComputedStyle(d);
        return r.width > 120 && r.height >= 30 && r.height <= 66 && tem(cs.backgroundColor) && parseFloat(cs.borderTopLeftRadius) >= 8;
      });
      return todas.filter((d) => !todas.some((o) => o !== d && o.contains(d))).map((d) => {
        const r = d.getBoundingClientRect();
        const svgs = [...d.querySelectorAll("svg")].map((s) => s.getBoundingClientRect()).filter((q) => q.width);
        const comIcone = svgs.some((q) => q.left - r.left < 20);
        const campo = d.matches("input") ? d : d.querySelector("input");
        let texto: number | null = null, letra: number | null = null;
        if (campo) {
          const cs = getComputedStyle(campo);
          texto = campo.getBoundingClientRect().left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth) - r.left;
          letra = parseFloat(cs.fontSize);
        } else {
          const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
          for (let n = w.nextNode(); n; n = w.nextNode()) {
            if (!n.textContent?.trim()) continue;
            const f = document.createRange(); f.selectNodeContents(n);
            const q = f.getBoundingClientRect(); if (!q.width) continue;
            if (texto === null || q.left - r.left < texto) { texto = q.left - r.left; letra = parseFloat(getComputedStyle(n.parentElement!).fontSize); }
          }
        }
        const fim = svgs.filter((q) => q.right - r.left > r.width * 2 / 3).map((q) => r.right - q.right).sort((a, b) => a - b)[0];
        // no campo de número o texto é centrado: só o ícone interessa
        const numero = !!campo && campo.parentElement!.querySelectorAll('[role="button"],button').length >= 2;
        if (numero) {
          const esquerda = svgs.map((q) => q.left - r.left).sort((a, b) => a - b)[0];
          return {h: r.height, texto: null, letra, fim: fim ?? null, inicio: esquerda ?? null};
        }
        return {h: r.height, texto: comIcone ? null : texto, letra, fim: fim ?? null, inicio: null};
      });
    });
    for (const c of caixas) {
      medidos++;
      const grande = Math.round(c.h) === 56, quem = `${exemplo} h${Math.round(c.h)}`;
      if (c.texto !== null && Math.abs(c.texto - (grande ? 16 : 12)) > 0.6) errados.push(`${quem} texto ${c.texto}`);
      if (c.fim !== null && Math.abs(c.fim - 16) > 0.6) errados.push(`${quem} ícone ${c.fim}`);
      if (c.inicio !== null && Math.abs(c.inicio - 16) > 0.6) errados.push(`${quem} ícone do começo ${c.inicio}`);
      if (grande && c.letra !== null && c.letra !== 18) errados.push(`${quem} letra ${c.letra}`);
    }
  }
  expect(medidos).toBeGreaterThan(15);
  expect(errados).toEqual([]);
});

test("a casa do código é um círculo, e a fila não passa de uma tela de 320", async ({page}) => {
  for (const largura of [1280, 320]) {
    await page.setViewportSize({width: largura, height: 800});
    await page.goto("/apps/catalog/native-otpfield.html");
    const exemplo = page.locator('[data-vivo-nativo="OTPField:0"]');
    await exemplo.scrollIntoViewIfNeeded();
    await expect(exemplo.locator("input")).toBeAttached();
    // As casas ficam na fila que só desenha, logo antes do campo escondido.
    const medidas = await exemplo.evaluate((raiz) => {
      const fila = raiz.querySelector("input")!.previousElementSibling!.firstElementChild!;
      const casas = [...fila.children].map((c) => c.getBoundingClientRect());
      return {casas: casas.map((r) => ({w: r.width, h: r.height, fim: r.right})), tela: document.documentElement.clientWidth};
    });
    expect(medidas.casas.length).toBeGreaterThanOrEqual(4);
    for (const casa of medidas.casas) {
      expect(Math.abs(casa.w - casa.h), `${largura}: ${casa.w} × ${casa.h}`).toBeLessThan(0.6);
      expect(casa.fim).toBeLessThanOrEqual(medidas.tela);
      if (largura === 1280) expect(casa.w).toBeCloseTo(48, 0);
    }
  }
});
