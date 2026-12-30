import {test, expect, type Page} from "@playwright/test";
import {abrir} from "./abrir-pagina";

// OS TRÊS CARTÕES DE PREÇO (item 50 da prontidão da 1.0, 29/12/2026). Duas páginas do site têm o mesmo desenho: o bloco
// "Pricing row" e a receita "Public site". O que estava errado: o selo "Recommended" empurrava o cartão do meio 3 para
// baixo; a 1280 o terceiro cartão caía sozinho na segunda linha; e o plano de $60 prometia suporte "Standard" com o de $24
// prometendo "Priority".
// O que se cobra: nome, preço, lista (no bloco) ou frase (na receita) e botão na MESMA linha nos três; três colunas ou uma,
// nunca duas e uma; um botão principal só; e o plano mais caro nunca promete menos.
// O texto se mede pelo texto (`Range`), e não pela caixa: a caixa do nome estica com a linha.
// E o selo não abre buraco: fica na linha do nome, e do nome ao preço vai só o vão do cartão, como num cartão sem selo.
// Provado contra o defeito (29/12/2026): com o site montado da 0.118.0, reprovam as linhas, a queda do terceiro cartão e a
// promessa.
const PAGINAS = ["block-pricing-row", "recipe-public-site"] as const;
const LADO_A_LADO = [[1280, 663], [1440, 900], [1920, 1080]] as const;
const SUPORTE: Record<string, number> = {Standard: 0, Priority: 1};
const LUGARES: Record<string, number> = {"Up to 3": 3, "Up to 50": 50, Unlimited: Number.POSITIVE_INFINITY};

async function preparar(p: Page, pagina: string, largura: number, altura: number, letra?: string) {
  await p.setViewportSize({width: largura, height: altura});
  await abrir(p, `/apps/catalog/${pagina}.html`);
  if (letra) await p.addStyleTag({content: `html{font-size:${letra}}`});
  await expect(p.locator('.demo-panel[data-panel="preview"]')).toHaveAttribute("data-ligada", "sim", {timeout: 15000});
  await p.evaluate(() => document.fonts.ready);
}

function medir(p: Page) {
  return p.evaluate(() => {
    const painel = document.querySelector('.demo-panel[data-panel="preview"]')!;
    const cartoes = [...painel.querySelectorAll<HTMLElement>(".card")]
      .filter((c) => !c.querySelector(".card") && !!c.querySelector(".btn") && /\$\d/.test(c.textContent ?? ""));
    const r = (v: number) => Math.round(v * 10) / 10;
    const texto = (e: Element) => { const g = document.createRange(); g.selectNodeContents(e); return r(g.getBoundingClientRect().top); };
    return cartoes.map((c) => {
      const caixa = c.getBoundingClientRect(), estilo = getComputedStyle(c);
      const preco = [...c.querySelectorAll("*")].find((e) => !e.children.length && /^\$\d+$/.test((e.textContent ?? "").trim()))!;
      const lista = c.querySelector("dl.data-list");
      const frase = [...c.querySelectorAll("*")].find((e) => !e.children.length && /per (month|year)$/.test((e.textContent ?? "").trim()));
      const botao = c.querySelector(".btn")!;
      const dentro = [...c.querySelectorAll("*")].map((e) => e.getBoundingClientRect()).filter((q) => q.width > 0);
      // O selo na linha do nome e o preço logo embaixo: `sobra` é o que há entre o nome e o preço além do vão do cartão.
      const nome = c.querySelector("strong")!.getBoundingClientRect(), selo = c.querySelector(".badge")?.getBoundingClientRect();
      const blocos = [...c.children] as HTMLElement[];
      const sobra = blocos[1].getBoundingClientRect().top - nome.bottom - parseFloat(estilo.rowGap === "normal" ? "0" : estilo.rowGap);
      // Palavra partida no meio: uma palavra que desenha em duas caixas.
      const partidas: string[] = [];
      const andar = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
      for (let n = andar.nextNode(); n; n = andar.nextNode()) {
        for (const m of (n.textContent ?? "").matchAll(/[A-Za-z]+/g)) {
          const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length);
          if (g.getClientRects().length > 1) partidas.push(m[0]);
        }
      }
      return {
        sobra: r(sobra), seloFora: selo ? r(Math.abs(selo.y + selo.height / 2 - (nome.y + nome.height / 2))) : 0, partidas,
        x: r(caixa.x), topo: r(caixa.y), largura: r(caixa.width), recheio: estilo.padding,
        nome: texto(c.querySelector("strong")!), preco: texto(preco),
        meio: lista ? r(lista.getBoundingClientRect().top) : texto(frase!),
        botao: r(botao.getBoundingClientRect().top),
        principal: botao.classList.contains("btn-primary"),
        passa: r(Math.max(...dentro.map((q) => q.right)) - (caixa.right - parseFloat(estilo.paddingRight))),
      };
    });
  });
}

for (const pagina of PAGINAS) {
  for (const [largura, altura] of LADO_A_LADO) {
    test(`${pagina}: a ${largura}, três lado a lado, com as linhas iguais`, async ({page: p}) => {
      await preparar(p, pagina, largura, altura);
      const c = await medir(p);
      expect(c).toHaveLength(3);
      for (const linha of ["topo", "nome", "preco", "meio", "botao"] as const) {
        expect.soft(c.map((x) => x[linha]), linha).toEqual([c[0][linha], c[0][linha], c[0][linha]]);
      }
      for (const x of c) expect.soft(x.seloFora, "o selo na linha do nome").toBeLessThanOrEqual(1);
      for (const x of c) expect.soft(x.sobra, "do nome ao preço, só o vão do cartão").toBeLessThanOrEqual(0.5);
      expect.soft(c.flatMap((x) => x.partidas), "nenhuma palavra partida").toEqual([]);
      expect.soft(c[0].x).toBeLessThan(c[1].x);
      expect.soft(c[1].x).toBeLessThan(c[2].x);
      for (const x of c) expect.soft(x.passa, "nada passa do recheio do cartão").toBeLessThanOrEqual(0.5);
      expect.soft(c.map((x) => x.principal), "um botão principal só, no recomendado").toEqual([false, true, false]);
    });
  }

  test(`${pagina}: no celular, um embaixo do outro, com o mesmo recheio`, async ({page: p}) => {
    await preparar(p, pagina, 390, 844);
    const c = await medir(p);
    expect(c).toHaveLength(3);
    expect(c.map((x) => x.x)).toEqual([c[0].x, c[0].x, c[0].x]);
    expect(c.map((x) => x.largura)).toEqual([c[0].largura, c[0].largura, c[0].largura]);
    expect(c.map((x) => x.recheio)).toEqual([c[0].recheio, c[0].recheio, c[0].recheio]);
    expect(c[1].topo).toBeGreaterThan(c[0].topo);
    expect(c[2].topo).toBeGreaterThan(c[1].topo);
    for (const x of c) expect.soft(x.passa).toBeLessThanOrEqual(0.5);
  });

  // Em qualquer largura de janela, e com a letra dobrada: três lado a lado ou um embaixo do outro. Nunca dois e um.
  test(`${pagina}: em nenhuma largura o terceiro cartão cai sozinho`, async ({page: p}) => {
    test.setTimeout(120000);
    await preparar(p, pagina, 1920, 900);
    const achados: string[] = [];
    for (const letra of ["100%", "200%"]) {
      await p.evaluate((l) => { document.documentElement.style.fontSize = l; }, letra);
      for (let largura = 1920; largura >= 320; largura -= 40) {
        await p.setViewportSize({width: largura, height: 900});
        const c = await medir(p);
        const colunas = new Set(c.map((x) => x.x)).size;
        // Com a letra dobrada, no bloco, o selo (que não quebra, é da peça) passa de um cartão estreito, como no publicado; o
        // que se cobra ali é que o cartão não encolha até sumir. Na receita não passa nada, em letra nenhuma: três colunas
        // contadas em px (os pontos de quebra por caixa) passavam 81 a 1440 com a letra dobrada.
        const fora = Math.max(...c.map((x) => x.passa));
        if ((letra === "100%" || pagina === "recipe-public-site") && fora > 0.5) achados.push(`${largura}px, letra ${letra}: passa ${fora} do recheio`);
        if (letra === "100%") {
          // A 320, o nome e o selo cabem por meio pixel (109,6 em 110): com a letra arredondada do Linux da CI, o selo desce.
          if (largura > 320 && c.some((x) => x.seloFora > 1)) achados.push(`${largura}px: o selo fora da linha do nome`);
          if (colunas === 3 && c.some((x) => x.sobra > 0.5)) achados.push(`${largura}px: buraco entre o nome e o preço (${c.map((x) => x.sobra)})`);
          const partidas = c.flatMap((x) => x.partidas);
          if (partidas.length) achados.push(`${largura}px: palavra partida: ${partidas}`);
        }
        const estreito = Math.min(...c.map((x) => x.largura));
        if (estreito < 140) achados.push(`${largura}px, letra ${letra}: cartão com ${estreito} de largura`);
        if (colunas !== 1 && colunas !== 3) achados.push(`${largura}px, letra ${letra}: ${colunas} colunas`);
        if (colunas === 3) {
          for (const linha of ["nome", "preco", "meio", "botao"] as const) {
            if (new Set(c.map((x) => x[linha])).size !== 1) achados.push(`${largura}px, letra ${letra}: ${linha} ${c.map((x) => x[linha])}`);
          }
        }
      }
    }
    expect(achados).toEqual([]);
  });
}

test("block-pricing-row: o plano mais caro nunca promete menos, no desenho e no código", async ({page: p}) => {
  await preparar(p, "block-pricing-row", 1440, 900);
  const planos = await p.evaluate(() => [...document.querySelectorAll('.demo-panel[data-panel="preview"] .card')]
    .filter((c) => c.querySelector("dl.data-list"))
    .map((c) => ({
      preco: Number([...c.querySelectorAll("strong")].map((s) => s.textContent ?? "").find((t) => t.startsWith("$"))!.slice(1)),
      promessas: Object.fromEntries([...c.querySelectorAll("dt")].map((t) => [t.textContent!, t.nextElementSibling!.textContent!])),
    })));
  expect(planos.map((x) => x.preco)).toEqual([0, 24, 60]);
  const nota = (tabela: Record<string, number>, valor: string) => {
    expect(Object.keys(tabela), `promessa sem nota na prova: ${valor}`).toContain(valor);
    return tabela[valor];
  };
  for (let i = 1; i < planos.length; i++) {
    const antes = planos[i - 1].promessas, depois = planos[i].promessas;
    expect(Object.keys(depois)).toEqual(Object.keys(antes));
    expect(nota(LUGARES, depois.Seats)).toBeGreaterThanOrEqual(nota(LUGARES, antes.Seats));
    expect(nota(SUPORTE, depois.Support)).toBeGreaterThanOrEqual(nota(SUPORTE, antes.Support));
  }
  // O código mostrado é o do desenho: os mesmos lugares e o mesmo suporte, na mesma ordem.
  const codigo = await p.locator('.demo-panel[data-panel="code"] pre').first().textContent();
  const lidas = (chave: string) => [...(codigo ?? "").matchAll(new RegExp(`${chave}: "([^"]+)"`, "g"))].map((m) => m[1]);
  expect(lidas("seats")).toEqual(planos.map((x) => x.promessas.Seats));
  expect(lidas("support")).toEqual(planos.map((x) => x.promessas.Support));
});
