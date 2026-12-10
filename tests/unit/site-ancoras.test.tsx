// AUR-012 (auditoria da Codex, 10/12/2026): na página de tokens, o item "Controls and density" da lateral apontava para
// `#controls`, e a seção se chama `#density`. Ninguém via, porque nenhum teste lia o destino dos links de navegação do site.
//
// Esta prova lê TODA página montada do site (`apps/catalog/*.html`, o que vai ao ar) e confere que cada link de âncora
// dos menus do PRÓPRIO site — a lateral ("Contents"), o índice da página ("On this page"), o anterior e o próximo, as
// áreas ("Sections") e o rodapé — leva a um `id` que existe na mesma página.
//
// Fora de propósito: os links de dentro dos EXEMPLOS (o `#terms` de um `Link` de exemplo, as páginas de um `Pagination`)
// são conteúdo de demonstração, não navegação do site. E o `#filtro/…` é o endereço do filtro das áreas, lido pelo
// JavaScript, não uma âncora.
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";

const SITE = join(__dirname, "../../apps/catalog");
const MENUS_DO_SITE = new Set(["Contents", "On this page", "Previous and next", "Sections", "Site footer"]);

/** As âncoras quebradas dos menus do site numa página. Lê o HTML como texto: o jsdom com as 682 páginas estoura a memória. */
export function ancorasQuebradas(html: string): {links: number, quebradas: string[]} {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  const quebradas: string[] = [];
  let links = 0, dentro = 0;
  for (const [, fecha, tag, attrs] of html.matchAll(/<(\/?)(nav|a)\b([^>]*)>/g)) {
    if (tag === "nav") {
      if (dentro) { dentro += fecha ? -1 : 1; continue; }
      const rotulo = /aria-label="([^"]*)"/.exec(attrs)?.[1];
      if (!fecha && rotulo && MENUS_DO_SITE.has(rotulo)) dentro = 1;
      continue;
    }
    if (fecha || !dentro) continue;
    const alvo = /\shref="#([^"]*)"/.exec(attrs)?.[1];
    if (!alvo || alvo.startsWith("filtro/")) continue;
    links++;
    if (!ids.has(alvo)) quebradas.push(`#${alvo}`);
  }
  return {links, quebradas};
}

describe("AUR-012 — os links de âncora dos menus do site levam a uma seção que existe", () => {
  test("controle: a leitura acha a âncora quebrada e aceita a boa", () => {
    const html = `<nav class="sidebar-nav" aria-label="Contents"><ul><li><a id="x" href="#density">D</a></li>` +
      `<li><a href="#controls">C</a></li></ul></nav><section id="density"></section>` +
      `<div class="demo"><a href="#terms">exemplo</a></div><nav aria-label="Contents"><a href="#filtro/all">All</a></nav>`;
    expect(ancorasQuebradas(html)).toEqual({links: 2, quebradas: ["#controls"]});
  });

  test("toda página montada: nenhum link dos menus do site aponta para um id que não existe", () => {
    const paginas = readdirSync(SITE).filter(f => f.endsWith(".html"));
    expect(paginas.length).toBeGreaterThan(600);
    let links = 0;
    const quebradas: string[] = [];
    for (const p of paginas) {
      const r = ancorasQuebradas(readFileSync(join(SITE, p), "utf8"));
      links += r.links;
      quebradas.push(...r.quebradas.map(q => `${p} ${q}`));
    }
    // A prova tem de ter lido os menus de verdade: com o seletor errado, zero links passaria calado.
    expect(links).toBeGreaterThan(2000);
    expect(quebradas).toEqual([]);
    // lê as 682 páginas: 1,3 s sozinha, 6 s com a suíte inteira e a máquina carregada — o prazo de 5 s não basta
  }, 30_000);

  test("a página de tokens: \"Controls and density\" leva à seção da densidade", () => {
    const html = readFileSync(join(SITE, "tokens.html"), "utf8");
    const item = /<a [^>]*href="#([^"]*)"[^>]*><span class="sidebar-label">Controls and density</.exec(html)?.[1];
    expect(item).toBe("density");
    expect(html.includes(' id="density"')).toBe(true);
  });
});
