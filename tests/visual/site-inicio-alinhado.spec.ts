// O Início alinhado (item 44, 29/12/2026): o título sem palavra sozinha e longe das peças, o selo na linha do nome, os
// ícones das faixas na mesma altura, sem vazio nem corte, e no escuro nada da mesma cor do que está atrás.
import {test, expect, type Page} from "@playwright/test";
import {caminhoDoAxe} from "./axe";
import {esperarTransicoes} from "./esperar-transicoes";

const INICIO = "/apps/catalog/index.html";
const TELAS = [[1280, 663], [1440, 900], [1920, 1080], [390, 844]] as const;
// No título, também 1024 (a menor largura com as peças ao lado do texto): é onde elas ficam mais perto.
const DO_TITULO = [...TELAS, [1024, 768]] as const;

async function abrir(page: Page, largura: number, altura: number, tema = "dark", marca = "") {
  await page.setViewportSize({width: largura, height: altura});
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.addInitScript(([t, m]) => { localStorage.setItem("aurea-theme", t); localStorage.setItem("aurea-brand", m); }, [tema, marca]);
  await page.goto(INICIO);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}
// As peças vivas chegam por cima das paradas: espera a primeira carta virar de verdade antes de medir.
const abrirFamilia = async (page: Page, i: number) => {
  await page.locator(".inicio-familias summary").nth(i).click();
  await expect(page.locator(".inicio-familias .accordion-item").nth(i)).toHaveAttribute("open", "");
  await esperarTransicoes(page);
};
const abrirCarta = async (page: Page, i: number) => {
  await page.locator(".inicio-baralho-lista button").nth(i).click();
  await expect(page.locator(".inicio-carta").nth(i)).toHaveAttribute("data-pos", "0");
  await esperarTransicoes(page);
};

for (const [largura, altura] of DO_TITULO) {
  test(`${largura}: o título sem palavra sozinha e longe das peças; o selo na linha do nome`, async ({page}) => {
    await abrir(page, largura, altura);
    const r = await page.evaluate(() => {
      const h1 = document.querySelector(".inicio-h1")!;
      const linhas: {top: number; bottom: number; left: number; right: number; palavras: number}[] = [];
      const faixa = document.createRange(), andar = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
      for (let no = andar.nextNode(); no; no = andar.nextNode()) {
        for (const m of (no.textContent ?? "").matchAll(/\S+/g)) {
          faixa.setStart(no, m.index!); faixa.setEnd(no, m.index! + m[0].length);
          const q = faixa.getBoundingClientRect();
          let l = linhas.find((x) => Math.abs(x.top - q.top) < 5);
          if (!l) linhas.push(l = {top: q.top, bottom: q.bottom, left: q.left, right: q.right, palavras: 0});
          l.right = Math.max(l.right, q.right); l.left = Math.min(l.left, q.left); l.palavras++;
        }
      }
      // A menor distância entre o desenho das linhas do título e as peças que flutuam.
      let perto = Infinity;
      for (const peca of document.querySelectorAll(".inicio-peca-miolo > *")) {
        const p = peca.getBoundingClientRect();
        if (!p.width) continue;   // no celular ficam quatro das sete (item 49): a que some não está perto de nada
        for (const l of linhas) perto = Math.min(perto, Math.hypot(Math.max(0, p.left - l.right, l.left - p.right), Math.max(0, p.top - l.bottom, l.top - p.bottom)));
      }
      const nome = document.querySelector(".inicio-peca-perfil .inicio-forte")!;
      faixa.selectNodeContents(nome.firstChild!);
      const texto = faixa.getBoundingClientRect(), selo = nome.querySelector(".inicio-selo")!.getBoundingClientRect();
      return {palavras: linhas.map((l) => l.palavras), perto, some: !selo.width, selo: selo.top + selo.height / 2, topo: texto.top, base: texto.bottom};
    });
    expect(Math.min(...r.palavras), `palavras por linha: ${r.palavras}`).toBeGreaterThan(1);
    expect(r.perto, "distância do título à peça mais perto").toBeGreaterThanOrEqual(24);
    if (r.some) { expect(largura, "o perfil só some no celular").toBeLessThan(768); return; }
    expect(r.selo).toBeGreaterThan(r.topo);
    expect(r.selo).toBeLessThan(r.base);
  });
}

for (const [largura, altura] of TELAS.slice(0, 3)) {
  test(`${largura}: os ícones das faixas na mesma altura e nenhuma família nem carta com vazio embaixo`, async ({page}) => {
    await abrir(page, largura, altura);
    for (let i = 0; i < 5; i++) {
      await abrirFamilia(page, i);
      const r = await page.evaluate((aberta) => {
        const itens = [...document.querySelectorAll(".inicio-familias .accordion-item")];
        const corpo = itens[aberta].querySelector(".inicio-fam-corpo")!;
        return {
          icones: itens.filter((_, n) => n !== aberta).map((it) => Math.round(it.querySelector(".inicio-fam-tile")!.getBoundingClientRect().top)),
          vazio: itens[aberta].getBoundingClientRect().bottom - Math.max(...[...corpo.children].map((c) => c.getBoundingClientRect().bottom)),
        };
      }, i);
      expect(Math.max(...r.icones) - Math.min(...r.icones), `família ${i}: ícones a ${r.icones}`).toBeLessThanOrEqual(1);
      expect(r.vazio, `família ${i}: sobra embaixo`).toBeLessThanOrEqual(26);
    }
    // A carta: o que sobra embaixo do conteúdo não é maior do que o que sobra em cima (o formulário no meio).
    for (let i = 0; i < 4; i++) {
      await abrirCarta(page, i);
      const r = await page.locator(".inicio-carta").nth(i).evaluate((carta) => {
        const corpo = carta.querySelector(".inicio-carta-cabeca + *")!, c = carta.getBoundingClientRect();
        const filhos = [...corpo.children].map((f) => f.getBoundingClientRect());
        return {cima: Math.min(...filhos.map((f) => f.top)) - corpo.getBoundingClientRect().top,
          baixo: c.bottom - parseFloat(getComputedStyle(carta).paddingBottom) - Math.max(...filhos.map((f) => f.bottom))};
      });
      expect(r.baixo, `carta ${i}: sobra em cima ${r.cima}, embaixo ${r.baixo}`).toBeLessThanOrEqual(r.cima + 40);
    }
  });
}

// Toda caixa com fundo, no Início, tem cor diferente do que está atrás dela (ADR-0072: o que some ganha fundo).
const mesmaCor = (page: Page) => page.evaluate(() => {
  const tela = document.createElement("canvas").getContext("2d", {willReadFrequently: true})!;
  const rgba = (cor: string) => { tela.clearRect(0, 0, 1, 1); tela.fillStyle = cor; tela.fillRect(0, 0, 1, 1); const d = tela.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const fundo = (e: Element | null): number[] => {
    if (!e) return rgba(getComputedStyle(document.body).backgroundColor).slice(0, 3);
    const c = rgba(getComputedStyle(e).backgroundColor), atras = fundo(e.parentElement);
    return c.slice(0, 3).map((v, i) => Math.round(v * c[3] + atras[i] * (1 - c[3])));
  };
  const achados: string[] = [];
  for (const e of document.querySelectorAll(".inicio *")) {
    const q = e.getBoundingClientRect();
    if (q.width < 24 || q.height < 24 || !e.checkVisibility() || e.closest("[inert]") || !rgba(getComputedStyle(e).backgroundColor)[3]) continue;
    const a = fundo(e.parentElement), f = fundo(e);
    if (a.every((v, i) => Math.abs(v - f[i]) <= 6)) achados.push(`${e.getAttribute("class")} ${f}`);
  }
  return achados;
});
// Lida de novo se achar algo: na máquina cheia, a escolha ainda desliza quando a carta já chegou.
const contraste = async (page: Page) => {
  await page.addScriptTag({path: caminhoDoAxe});
  return page.evaluate(async () => {
    const r = await (window as unknown as {axe: {run: (a: string, o: object) => Promise<{violations: {nodes: {target: string[]; any: {message: string}[]}[]}[]}>}}).axe
      .run(".inicio", {runOnly: ["color-contrast"]});
    return r.violations.flatMap((v) => v.nodes.map((n) => `${n.target.join(" ")}: ${n.any[0]?.message}`));
  });
};

for (const marca of ["", "ember"]) {
  test(`no escuro, ${marca || "gold"}: nada da mesma cor do que está atrás, e o texto se lê`, async ({page}) => {
    test.setTimeout(90_000);
    await abrir(page, 1280, 663, "dark", marca);
    for (let i = 0; i < 5; i++) {
      await abrirFamilia(page, i);
      expect(await mesmaCor(page), `família ${i}`).toEqual([]);
      await expect.poll(() => contraste(page), `contraste, família ${i}`).toEqual([]);
    }
    for (let i = 0; i < 4; i++) {
      await abrirCarta(page, i);
      expect(await mesmaCor(page), `carta ${i}`).toEqual([]);
      await expect.poll(() => contraste(page), `contraste, carta ${i}`).toEqual([]);
    }
  });
}

// O ESPAÇAMENTO DE TEXTO da WCAG 1.4.12: nada cortado nas famílias, nas cartas nem no palco.
const ESPACADO = "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-block-end:2em!important}";
const cortados = (page: Page) => page.evaluate(() => {
  const achados: string[] = [];
  for (const e of document.querySelectorAll(".inicio-familias, .inicio-familias *, .inicio-cartas, .inicio-carta[data-pos='0'], .inicio-carta[data-pos='0'] *, .inicio-palco")) {
    const s = getComputedStyle(e);
    if (!e.checkVisibility() || e.closest("[inert]") || e.matches(".sr-only, caption, .select-value, .bottom-nav-label") || s.overflowY === "visible") continue;
    if (e.scrollHeight - e.clientHeight > 1 && e.clientHeight > 1) achados.push(`${e.getAttribute("class")} ${e.scrollHeight - e.clientHeight}`);
  }
  // O título não sobe para fora do palco, e a última coisa de cada faixa continua dentro dela.
  const palco = document.querySelector(".inicio-palco")!.getBoundingClientRect(), titulo = document.querySelector(".inicio-novo")!.getBoundingClientRect();
  if (titulo.top < palco.top) achados.push("o texto do palco saiu por cima");
  return achados;
});

for (const [largura, altura] of TELAS) {
  test(`${largura}: com o espaçamento de texto da WCAG 1.4.12, nada cortado`, async ({page}) => {
    await abrir(page, largura, altura);
    await page.addStyleTag({content: ESPACADO});
    for (let i = 0; i < 5; i++) {
      await abrirFamilia(page, i);
      expect(await cortados(page), `família ${i}`).toEqual([]);
    }
    for (let i = 0; i < 4; i++) {
      await abrirCarta(page, i);
      expect(await cortados(page), `carta ${i}`).toEqual([]);
    }
  });
}
