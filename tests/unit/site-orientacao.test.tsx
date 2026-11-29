// O MODELO DA PÁGINA DE PEÇA (o UDS-A5; o Victor, 24/11/2026: *"Sim, os 5"*; a forma, 28/11/2026: *"deixa uma caixa so
// então"*). Toda página de peça da web tem a seção "Guidance" logo depois do "Usage", com as sete seções de orientação na
// ordem do modelo, cada uma com o que vai trazer; o texto delas entra depois da 1.0. As páginas dos hooks não a têm, e o
// texto que se copia ("Copy Markdown") não a leva, porque ainda não há nada para ler.
// Lê as páginas MONTADAS (`pnpm build:catalog`): é o que sai no site.
// Provado contra o defeito (28/11/2026): sem o `secoes.push` da "Guidance" no `componente.mjs`, ou com uma das sete fora de
// ordem, reprova.
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it} from "vitest";

const raiz = join(__dirname, "..", "..");
// A lista do modelo (o `GUIAS` do `apps/catalog/site-b/paginas/componente.mjs`, que não se importa aqui: ele lê o
// conteúdo do site pelo endereço do módulo, e o ambiente do teste não dá esse endereço).
const GUIAS = [["anatomy", "Anatomy"], ["when-to-use", "When to Use"], ["when-not-to-use", "When Not to Use"],
  ["alternatives", "What to Use Instead"], ["content", "Content"], ["accessibility", "Accessibility"], ["changes", "Changes"]];
const regDir = join(raiz, "packages/contracts/registry");
const fichas = readdirSync(regDir).filter(f => f.endsWith(".json"))
  .map(f => JSON.parse(readFileSync(join(regDir, f), "utf8")))
  .filter(f => f.platforms?.web !== "n-a");
const slug = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pagina = (n: string) => readFileSync(join(raiz, "apps/catalog", `${slug(n)}.html`), "utf8");
const pecas = fichas.filter(f => f.kind !== "hook");
const hooks = fichas.filter(f => f.kind === "hook");

describe("a seção Guidance da página de peça", () => {
  it("toda página de peça da web a tem, logo depois do Usage, com as sete na ordem", () => {
    expect(pecas.length).toBeGreaterThan(100);
    const falhas: string[] = [];
    for (const f of pecas) {
      const html = pagina(f.name);
      const uso = html.indexOf('id="usage"'), guia = html.indexOf('id="guidance"');
      const depois = ['id="examples"', 'id="styling"'].map(m => html.indexOf(m)).filter(n => n >= 0);
      if (guia < 0) { falhas.push(`${f.name}: sem a Guidance`); continue; }
      if (!(uso < guia && depois.every(n => guia < n))) falhas.push(`${f.name}: a Guidance fora do lugar`);
      const posicoes = GUIAS.map(([id]) => html.indexOf(`id="${id}"`, guia));
      if (posicoes.some(n => n < 0) || posicoes.some((n, k) => k > 0 && n < posicoes[k - 1])) falhas.push(`${f.name}: as sete fora de ordem`);
      if (GUIAS.some(([, nome]) => !html.includes(`<h3>${nome}</h3>`))) falhas.push(`${f.name}: falta o nome de uma das sete`);
      if (!html.includes("The text is planned for after version 1.0.")) falhas.push(`${f.name}: sem o aviso de quando o texto chega`);
    }
    expect(falhas).toEqual([]);
  });

  it("as páginas dos hooks não a têm", () => {
    for (const f of hooks) expect(pagina(f.name)).not.toContain('id="guidance"');
  });

  it("o texto que se copia não leva a Guidance", () => {
    const html = pagina("Button");
    const inicio = html.indexOf('id="page-markdown"');
    expect(inicio).toBeGreaterThan(0);
    const markdown = html.slice(inicio, html.indexOf("</script>", inicio));
    expect(markdown).toContain("# Button");
    expect(markdown).not.toContain("Guidance");
    expect(markdown).not.toContain("When Not to Use");
  });
});
