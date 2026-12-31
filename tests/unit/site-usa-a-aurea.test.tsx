// O SITE USA A AUREA (AUR-016, a bancada aprovada pelo Victor em 14/12/2026: *"Aprovado"*). Lido na montagem do site:
//   P1 · os links do rodapé são o `Button` terciário (eram <a> com a pele escrita à mão);
//   P2 · o "Back to top" é o `Button` terciário com o ícone na frente;
//   P3 · o "Expand code" é o `Button` (era a marcação dele copiada);
//   P6 · o código dos hooks é o `CodeBlock`, com o copiar e o `wrap` (era um <pre> com um botão ao lado);
//   P8 · o endereço que não existe responde a página 404 do site (com o topo, a busca e o `EmptyState`), e não um corpo vazio.
import {describe, expect, test} from "vitest";
import {readFileSync} from "node:fs";
import {join} from "node:path";

const pagina = (f: string) => readFileSync(join(process.cwd(), "apps/catalog", f), "utf8");
const rodape = (html: string) => html.slice(html.indexOf('class="site-rodape-links"'), html.indexOf("</nav>", html.indexOf('class="site-rodape-links"')));

describe("o site usa as peças da Aurea fora dos exemplos", () => {
  // Itens 92 e 94: o Changelog passou a ser a página de versões e entrou o aviso de licenças; os dois são do site, e ficam
  // na mesma aba. Os que saem do site (License e GitHub) abrem noutra.
  test("P1 · os links do rodapé são o Button terciário, e só os que saem do site abrem noutra aba", () => {
    const r = rodape(pagina("button.html"));
    const links = [...r.matchAll(/<a [^>]*>/g)].map((m) => m[0]);
    expect(links).toHaveLength(4);
    for (const a of links) {
      expect(a).toMatch(/class="btn btn-tertiary btn-lg"/);
      expect(/target="_blank"/.test(a), a).toBe(/href="https:/.test(a));
    }
  });

  test("P2 · o Back to top é o Button terciário com o ícone da seta", () => {
    expect(pagina("button.html")).toMatch(/<a [^>]*class="btn btn-tertiary btn-lg site-toc-topo"[^>]*href="#"/);
  });

  test("P3 · o Expand code é o Button (o texto dentro do span do Button)", () => {
    expect(pagina("button.html")).toMatch(/class="btn btn-tertiary btn-sm demo-stacked-toggle"[^>]*><span>Expand code<\/span>/);
  });

  test("P6 · o código dos hooks é o CodeBlock, sem o <pre> escrito à mão", () => {
    const html = pagina("hooks.html");
    expect(html).not.toMatch(/class="hk-caixa"/);
    const blocos = html.match(/class="hk-bloco"[^>]*>/g)?.length ?? 0;
    expect(blocos).toBeGreaterThan(0);
    // cada bloco é um CodeBlock
    // O bloco com a cabeça do arquivo, o mesmo dos guias (V27-58): o rótulo passou para a cabeça.
    expect(html.match(/class="hk-bloco"[^>]*><div class="code-block-wrap code-block-file/g)?.length ?? 0).toBe(blocos);
  });

  test("P8 · a página 404 existe, sai da raiz e a Cloudflare a serve", () => {
    const html = pagina("404.html");
    expect(html).toMatch(/<base href="\/">/);
    expect(html).toMatch(/class="[^"]*empty-state/);
    expect(html).toMatch(/assets\/search\.js/);
    expect(html).not.toMatch(/assets\/home\.js/);
    expect(readFileSync(join(process.cwd(), "wrangler.jsonc"), "utf8")).toMatch(/"not_found_handling":\s*"404-page"/);
  });
});
