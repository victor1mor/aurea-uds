import {test, expect} from "@playwright/test";
import {esperarTransicoes} from "./esperar-transicoes";
import {readFileSync} from "node:fs";

// Gate visual do CATÁLOGO. Até aqui as 147 páginas não tinham baseline nenhuma: regressão de
// pixel só era pega no olho do Victor, e o catálogo é a superfície que ele revisa. Cobre UMA
// página de cada TIPO (índice, componente exemplar, pattern, block, recipe, tokens) nos DOIS
// temas — não as 147, porque o que se prova aqui é o CHROME e o modelo de página, que são
// gerados pelo mesmo código para todas. Página nova de um tipo já coberto não pede baseline.
//
// Recorte por seletor, não a página inteira: baseline de página inteira quebra a cada linha de
// conteúdo novo e ninguém olha o diff depois da terceira vez.
const PAGES = [
  // ADR-0067 (13/10/2026): o `index.html` é o Início, e o catálogo de componentes mora em `components.html`.
  // O site B (0.54.0): a abertura do Início é o palco (`.inicio-palco`), não mais a `.home-hero`.
  {name: "index", url: "/apps/catalog/index.html", clip: ".inicio-palco"},
  // O site B (01/11/2026): a All Components é o palco e as famílias; a foto é a PRIMEIRA família (o cabeçalho e os cartões).
  {name: "componentes", url: "/apps/catalog/components.html", clip: ".cat-familia"},
  {name: "componente", url: "/apps/catalog/button.html", clip: "#usage"},
  {name: "pattern", url: "/apps/catalog/pattern-button-with-kbd.html", clip: "#usage"},
  {name: "block", url: "/apps/catalog/block-stats-row.html", clip: "#usage"},
  {name: "recipe", url: "/apps/catalog/recipe-saas-admin.html", clip: ".page-head"},
  // O site B (02/11/2026): a página Tokens no desenho; a foto é a PRIMEIRA parte, os papéis de cor.
  {name: "tokens", url: "/apps/catalog/tokens.html", clip: "#color-roles"},
  {name: "lateral", url: "/apps/catalog/button.html", clip: ".app-shell > .sidebar"},
  {name: "topo", url: "/apps/catalog/button.html", clip: ".topbar"},
];

const VERSAO: string = JSON.parse(readFileSync("packages/react/package.json", "utf8")).version;

for (const theme of ["dark", "light"] as const) {
  test.describe(`catálogo · tema ${theme}`, () => {
    for (const page of PAGES) {
      test(page.name, async ({page: p}) => {
        await p.setViewportSize({width: 1440, height: 1000});
        await p.goto(page.url);
        // o tema vem no markup como dark; trocar exige esperar a transição de cor terminar,
        // senão a captura pega valores interpolados e a baseline fica instável.
        if (theme === "light") {
          await p.evaluate(() => { document.documentElement.dataset.theme = "light"; });
          await esperarTransicoes(p);
        }
        // O topo é sticky: quando o Playwright rola o recorte para dentro da tela, a barra passa
        // POR CIMA da primeira faixa dele e a captura muda conforme a posição de rolagem — 26px
        // de diferença que não vêm de mudança nenhuma. Mascarar a barra torna a captura
        // determinística. No teste da própria barra, mascarar seria apagar o objeto do teste.
        const mask = page.name === "topo" ? [] : [p.locator(".topbar")];
        // O NÚMERO DA VERSÃO FORA DA FOTO (lote 129, 01/12/2026). O selo do Início mostra a versão do pacote, e toda versão
        // nova reprovava esta foto e pedia mais uma rodada inteira da CI só para trocar o número (as fotos `index` de
        // 0.85.0 a 0.91.0, sete regerações). O texto do selo vira um número fixo antes da foto; o selo, a cor, a fonte e o
        // resto da abertura continuam na comparação. Fixar, e não mascarar: a largura do selo muda com o número, e uma
        // máscara deixaria o resto da linha andar. E antes de fixar, o selo tem de mostrar a versão do pacote.
        if (page.name === "index") {
          const selo = p.locator(".inicio-palco .inicio-versao");
          await expect(selo).toHaveText(`v${VERSAO}`);
          await selo.evaluate((el) => { el.textContent = "v0.0.0"; });
          // O MASCOTE FORA DA FOTO (28/12/2026): ele anda pela abertura, e cada captura o pegaria noutro lugar. Quem o
          // prova é o `site-mascote.spec.ts`.
          await p.addStyleTag({content: ".mascote,.mascote-cauda,.mascote-faisca,.mascote-botao{display:none}"});
        }
        // A FOTO MAIOR QUE A TELA (14/10/2026): a seção dos tokens passou de 16.198 para 19.595px com o site novo, e a
        // CI não conseguiu duas capturas iguais seguidas — uma saía cortada (as duas idênticas até a linha 18.857,
        // medido no relatório da rodada). E para caber, o elemento rolava para baixo do cabeçalho fixo, que entrava na
        // máscara e escondia o topo da peça. A tela cresce até o elemento caber inteiro e nada rola — o contorno que o
        // próprio Playwright registra para elemento mais alto que a tela (microsoft/playwright#27922). A seção dos
        // tokens não muda de altura com a tela (medido: 18.892px com 1.000 e com 20.000 de altura).
        const caixa = await p.locator(page.clip).first().boundingBox();
        if (caixa && caixa.y + caixa.height > 1000) {
          await p.setViewportSize({width: 1440, height: Math.ceil(caixa.y + caixa.height)});        }
        await expect(p.locator(page.clip).first()).toHaveScreenshot(`${theme}-catalogo-${page.name}.png`, {mask});
      });
    }
  });
}
