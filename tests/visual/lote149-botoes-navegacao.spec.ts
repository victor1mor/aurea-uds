// OS BOTÕES E A NAVEGAÇÃO COM VIDA (o lote 149, o 1.0-G, a leva dos efeitos do kit) — medidos no navegador, com mouse de
// verdade, no banco `apps/keyboard-probe/botoes-navegacao.html`. Cada prova reprova com o pacote de antes (a 0.110.0): o
// ocupado não trocava o texto nem virava círculo, o tom chegava na passagem rápida da folha, o sino e o coração ligavam
// parados, a chave de três posições pulava, o menu não virava folha, as migalhas vizinhas pulavam, as linhas da busca
// pulavam, o grupo da lateral abria de uma vez, a contagem trocava parada, os números das páginas pulavam, as etapas não
// tinham quadro, o topo não reagia à rolagem e o índice não tinha a linha da leitura.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/botoes-navegacao.html";
const abrir = async (page: Page, q = "") => { await page.goto(`${BANCO}${q}`, {waitUntil: "networkidle"}); await page.waitForTimeout(200); };

/** Amostra uma leitura a cada quadro, por `ms`, a partir de agora. */
function porQuadro<T>(page: Page, ms: number, ler: string): Promise<T[]> {
  return page.evaluate(([ms, ler]) => new Promise<T[]>((ok) => {
    const f = new Function(`return (${ler})`) as () => T; const v: T[] = []; const t0 = performance.now();
    const passo = () => { v.push(f()); performance.now() - t0 < Number(ms) ? requestAnimationFrame(passo) : ok(v); };
    requestAnimationFrame(passo);
  }), [String(ms), ler] as const);
}
const distintos = (v: unknown[]) => new Set(v.map((x) => JSON.stringify(x))).size;
/** Os quadros-chave das animações que começaram nos elementos de `seletor` (e nos de dentro, e nos pseudoelementos). */
const animacoes = (page: Page, seletor: string) => page.evaluate((s) => [...document.querySelectorAll(s)]
  .flatMap((e) => e.getAnimations({subtree: true})).map((a) => JSON.stringify((a.effect as KeyframeEffect).getKeyframes())), seletor);

for (const [nome, q] of [["Gold, claro", "?tema=light"], ["Ember, escuro", "?tema=dark&marca=ember"]] as const) {
  test.describe(nome, () => {
    test("botão: o ocupado troca o texto, e com `loadingText=false` vira círculo; parado, o de antes", async ({page}) => {
      await abrir(page, q);
      const ocupado = page.locator('[data-teste="texto-ocupado"]');
      await ocupado.click();
      await expect(ocupado).toHaveText("Saving…");
      const circulo = page.locator('[data-teste="circulo"]');
      const largura0 = (await circulo.boundingBox())!.width;
      // o clique e a leitura no mesmo passo: a leitura começa no quadro do clique
      const ws = await page.evaluate(() => new Promise<number[]>((ok) => {
        const b = document.querySelector<HTMLElement>('[data-teste="circulo"]')!; const v: number[] = []; const t0 = performance.now();
        b.click();
        const passo = () => { v.push(Math.round(b.getBoundingClientRect().width)); performance.now() - t0 < 900 ? requestAnimationFrame(passo) : ok(v); };
        requestAnimationFrame(passo);
      }));
      await page.waitForTimeout(900);
      const caixa = (await circulo.boundingBox())!;
      expect(Math.abs(caixa.width - caixa.height)).toBeLessThan(1);          // um círculo
      expect(distintos(ws)).toBeGreaterThan(4);                              // a largura andou com a mola
      expect(Math.min(...ws)).toBeGreaterThanOrEqual(caixa.width - 1);       // sem passar do círculo
      expect(largura0).toBeGreaterThan(caixa.width * 2);
      await expect(circulo).toHaveAccessibleName("Send the order");         // o nome fica para o leitor de tela
      await page.locator('[data-teste="desligar-circulo"]').click();
      await page.waitForTimeout(1200);
      // parado, nada escrito na peça (a largura com mola do lote 124 deixa o atributo vazio, `style=""`)
      expect(await circulo.getAttribute("style") ?? "").toBe("");
    });

    test("botão: o tom muda com a mola suave, e a seta sai para a frente", async ({page}) => {
      await abrir(page, q);
      await page.locator('[data-teste="salvar"]').click();
      const a = await animacoes(page, '[data-teste="salvar"]');
      expect(a.some((k) => k.includes("backgroundColor"))).toBe(true);       // o fundo anda (a mola suave)
      expect(a.some((k) => /translateX\(0(px)?\)"[^\]]*translateX\(14px\)/.test(k))).toBe(true);   // a seta sai para a frente
    });

    test("ícone: o sino toca e o coração estoura ao ligar", async ({page}) => {
      await abrir(page, q);
      await page.getByRole("button", {name: "Alerts", exact: true}).click();
      expect((await animacoes(page, '[data-teste="icones"] button:first-child svg')).some((k) => k.includes("-14deg"))).toBe(true);
      await page.getByRole("button", {name: "Favorite", exact: true}).click();
      expect((await animacoes(page, '[data-teste="icones"] button:last-child svg')).some((k) => k.includes('"scale":".6"') || k.includes('"scale":"0.6"'))).toBe(true);
    });

    test("tema: a chave de três posições desliza, e o ícone chega empurrado", async ({page}) => {
      await abrir(page, q);
      await page.locator('[data-teste="tema"] .theme-switch-option').nth(2).click();
      expect(await page.locator('[data-teste="tema"] .theme-switch > .selection-indicator').count()).toBe(1);
      expect((await animacoes(page, '[data-teste="tema"] .theme-switch')).some((k) => k.includes("translateX"))).toBe(true);
      await page.waitForTimeout(600);
      expect(await page.locator('[data-teste="tema"] .theme-switch > .selection-indicator').count()).toBe(0);
    });

    test("trilha: as migalhas vizinhas deslizam", async ({page}) => {
      await abrir(page, q);
      await page.locator('[data-teste="pôr-no-meio"]').click();
      const a = await animacoes(page, '[data-teste="trilha"] .breadcrumb > *');
      expect(a.some((k) => /"translate":"-?\d/.test(k))).toBe(true);
    });

    test("busca: as linhas que ficam deslizam, e o destaque mora na lista", async ({page}) => {
      await abrir(page, q);
      await page.locator('[data-teste="abrir-busca"]').click();
      await page.waitForTimeout(400);
      expect(await page.locator(".command-list > .menu-highlight").count()).toBe(1);
      await page.keyboard.type("ar");
      const a = await animacoes(page, ".command-item");
      expect(a.some((k) => /"translate":"0px \d/.test(k))).toBe(true);
    });

    test("lateral: o grupo fecha pela altura, a contagem rola, os itens reordenam e o título do painel sobe", async ({page}) => {
      await abrir(page, q);
      const lista = page.locator('[data-teste="lateral"] .sidebar-group-list').first();
      const gravando = porQuadro<number>(page, 500, `Math.round(document.querySelector('[data-teste="lateral"] .sidebar-group-list')?.getBoundingClientRect().height ?? -1)`);
      await page.getByRole("button", {name: "Favorites"}).click();
      expect(distintos(await gravando)).toBeGreaterThan(3);
      await expect(lista).toBeHidden();
      await page.getByRole("button", {name: "Favorites"}).click();
      await page.locator('[data-teste="chegaram"]').click();
      expect(await page.locator('[data-teste="lateral"] .roll-number').count()).toBe(1);
      await page.waitForTimeout(1500);
      await expect(page.locator('[data-teste="lateral"] .sidebar-count')).toHaveText("11");
      await page.locator('[data-teste="reordenar"]').click();
      expect((await animacoes(page, '[data-teste="lateral"] .sidebar-list > li')).some((k) => /"translate":"0px -?\d/.test(k))).toBe(true);
      await page.locator('[data-teste="painel"] .sidebar-rail-box .sidebar-item').nth(1).click();
      expect((await animacoes(page, '[data-teste="painel"] .sidebar-panel-title')).length).toBeGreaterThan(0);
    });

    test("páginas: os números andam como esteira", async ({page}) => {
      await abrir(page, q);
      await page.getByRole("button", {name: "Page 7"}).click();
      const a = await animacoes(page, '[data-teste="paginas"] .pagination-content > li');
      expect(a.some((k) => /"translate":"-?\d+(\.\d+)?px/.test(k))).toBe(true);
    });

    test("etapas: o quadro da etapa muda de altura com a mola, e o conteúdo entra de lado", async ({page}) => {
      await abrir(page, q);
      const quadro = page.locator('[data-teste="etapas"] .stepper-panel');
      const h0 = (await quadro.boundingBox())!.height;
      const gravando = porQuadro<number>(page, 900, `Math.round(document.querySelector('[data-teste="etapas"] .stepper-panel').getBoundingClientRect().height)`);
      await page.locator('[data-teste="avancar"]').click();
      const hs = await gravando;
      await page.waitForTimeout(300);
      const h1 = (await quadro.boundingBox())!.height;
      expect(h1).toBeGreaterThan(h0);
      expect(distintos(hs)).toBeGreaterThan(4);
      expect(Math.max(...hs)).toBeLessThanOrEqual(Math.ceil(h1) + 1);
      expect(await quadro.getAttribute("style")).toBeNull();
    });
  });
}

test("menu: na tela de celular, o menu sobe de baixo como folha, na largura da tela", async ({page}) => {
  await page.setViewportSize({width: 390, height: 800});
  await abrir(page);
  await page.getByRole("button", {name: "Account"}).click();
  await page.waitForTimeout(900);
  const folha = (await page.locator(".menu-sheet").boundingBox())!;
  expect(Math.round(folha.width)).toBe(390);
  expect(Math.round(folha.y + folha.height)).toBe(800);
});

test("topo: depois de rolar, a barra marca a rolagem e o fundo fica cheio; de volta ao alto, desfaz", async ({page}) => {
  await abrir(page, "?peca=topo&efeito=solid");
  const barra = page.locator("header.topbar");
  await expect(barra).toHaveAttribute("data-scroll-effect", "solid");
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; scrollTo(0, 300); });
  await expect(barra).toHaveAttribute("data-scrolled", "");
  await page.evaluate(() => scrollTo(0, 0));
  await expect(barra).not.toHaveAttribute("data-scrolled", "");
});

test("índice: a linha da leitura dobra no título de dentro e enche com a leitura", async ({page}) => {
  await abrir(page, "?peca=indice");
  const d = await page.locator(".toc-track-base").getAttribute("d");
  const xs = new Set([...(d ?? "").matchAll(/[ML]([\d.]+) /g)].map((m) => m[1]));
  expect(xs.size).toBe(2);                                                    // dobra: dois recuos
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; scrollTo(0, document.getElementById("uso")!.offsetTop); });
  await page.waitForTimeout(1500);
  const cheio = await page.locator(".toc-track-fill").evaluate((e) => parseFloat((e as SVGElement).style.strokeDasharray));
  expect(cheio).toBeGreaterThan(0);
});
