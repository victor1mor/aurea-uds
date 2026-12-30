// OS GUIAS INTEIROS NA PÁGINA (30/12/2026, o item 86 da verificação da 1.0). A página de um guia é desenhada seção por
// seção (`site-b/paginas/`), e várias escolhiam à mão o que mostrar: a Migration publicou seis das oito seções, a
// Accessibility perdeu a frase sobre a norma, a RTL dois parágrafos. O "Copy Markdown" tinha tudo — só a tela não.
//
// Esta prova lê o `.md` de cada guia e a página MONTADA dele, e cobra:
//   - todo título `##`/`###` está na página (a âncora ou o nome);
//   - toda frase de parágrafo e de item de lista está no texto da página;
//   - a primeira célula de cada linha de tabela também (o desenho pode virar a linha em cartão);
//   - o item de lista que é um link pode virar um cartão: aí o que se cobra é o endereço.
// O que o desenho reescreve DE PROPÓSITO está em REESCRITO, frase por frase. A lista só diminui: a entrada que deixou
// de faltar, ou que saiu do `.md`, reprova.
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
// @ts-expect-error: o leitor é JavaScript puro, sem tipos
import {lerDoc} from "../../scripts/docs-markdown.mjs";
// @ts-expect-error: idem
import {medidasDeContraste} from "../../scripts/medidas-de-contraste.mjs";

const SITE = join(__dirname, "../../apps/catalog");
const DOCS = join(SITE, "content/docs");
const PACOTES = join(__dirname, "../../packages");
// O `.md` como a montagem o lê: com os números de contraste no lugar do `{{medida:…}}`.
const MEDIDAS = medidasDeContraste(JSON.parse(readFileSync(join(PACOTES, "tokens/src/aurea.tokens.json"), "utf8")),
  readFileSync(join(PACOTES, "core/dist/aurea.css"), "utf8"));

type Pedaco = {t?: string, code?: string, link?: string, href?: string, strong?: string};
type Bloco = {tipo: string, id?: string, rotulo?: string, texto?: Pedaco[], itens?: Pedaco[][], linhas?: Pedaco[][][]};

const paginaDe = (nome: string) => nome === "introduction" ? "getting-started.html" : `docs-${nome}.html`;
const linha = (p: Pedaco[]) => p.map(x => x.t ?? x.code ?? x.link ?? (x.strong ?? "").replace(/`/g, "")).join("");
const juntar = (t: string) => t.replace(/\s+/g, "").toLowerCase();
const frases = (t: string) => t.split(/(?<=[.:?!;])\s+/).map(s => s.replace(/[.:;,]+$/, "").trim()).filter(s => s.length > 3);

/** O texto que a página mostra: sem script nem estilo (o "Copy Markdown" viaja dentro de um `script`). */
export function textoDaPagina(html: string): string {
  return juntar(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, "")
    // O aviso escondido do link de fora ("(opens in a new tab)") cairia no meio da frase.
    .replace(/\s*\(opens in a new tab\)/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
}

/** O que o `.md` diz e a página não mostra. */
export function faltando(md: string, html: string, arquivo = "doc.md"): string[] {
  const doc = lerDoc(md, arquivo) as {blocos: Bloco[]};
  const texto = textoDaPagina(html);
  const falta: string[] = [];
  const frase = (p: Pedaco[]) => { for (const f of frases(linha(p))) if (!texto.includes(juntar(f))) falta.push(f); };
  for (const b of doc.blocos) {
    // O título vale pela âncora ou pelo texto: o desenho troca alguns por cartões ou abas, com o mesmo nome.
    if (b.tipo === "h2" || b.tipo === "h3") { if (!html.includes(`id="${b.id}"`) && !texto.includes(juntar(b.rotulo!))) falta.push(`## ${b.rotulo}`); }
    else if (b.tipo === "p") frase(b.texto!);
    else if (b.tipo === "ul" || b.tipo === "ol") for (const item of b.itens!) {
      const link = item.find(x => x.link !== undefined);
      if (link && html.includes(`href="${link.href}"`)) continue;
      frase(item);
    }
    else if (b.tipo === "tabela") for (const l of b.linhas!) if (!texto.includes(juntar(linha(l[0])))) falta.push(`| ${linha(l[0])}`);
  }
  return falta;
}

// O QUE A PÁGINA REESCREVE DE PROPÓSITO: a frase vira um cartão, um título ou um desenho com outras palavras, e a
// informação continua na tela. Nada entra aqui sem conferir a página.
const REESCRITO: Record<string, string[]> = {
  // viraram os cartões das três fontes e o cartão de razão do amarelo.
  accessibility: [
    "Text uses Inter, a typeface drawn for screens",
    "Titles, from h1 to h6, use Sora",
    "Code and values use IBM Plex Mono",
    "Values, such as the figure of a KPI or a number marked numeric, use IBM Plex Mono, where every digit has the same width",
    "Inter also adjusts its shapes to the size of the text on its own (its optical size covers 14 to 32 pixels)",
    "Text on the brand yellow is the ink (brand-yellow-ink, #18181B), at 9.28:1, in both themes",
  ],
  // viraram os cartões de instalação, de uso e de conteúdo.
  "agent-skills": [
    "By default the skill goes into the project, next to your code, so the whole team gets it",
    "Add -g to install it for your user instead, in every project",
    "a project that depends on @aurea-uds/react, @aurea-uds/core or @aurea-uds/native, or a request for Aurea components, tokens or themes",
    "Installation and setup, for the web and for React Native",
    "The accessibility the app must keep, so the result keeps its contrast, visible focus and keyboard support",
    "The file is in the repository, under the Apache 2.0 license",
  ],
  // viraram os passos de baixar e os cartões de "Skill or file?".
  "agents-md": [
    "Download the file and save it at the root of your project",
    "If your project already has an AGENTS.md, add the Aurea rules to the end of it instead",
    "Use the skill when your assistant supports skills",
    "use this file when it does not",
  ],
  // a primeira coluna da tabela junta as peças com um ponto no lugar de "and" e da vírgula.
  animation: [
    "| Button and IconButton",
    "| Popover and Tooltip",
    "| Spinner, Skeleton, Progress, ProgressCircle",
  ],
  // o número do título virou o selo do passo.
  frameworks: [
    "## 1. Install the packages",
    "## 2. Set up the root layout",
    "## 3. Use your first component",
    "## 1. Install the packages",
    "## 2. Set up the entry file",
  ],
  // viraram os dois passos numerados de "Serve the sprite".
  icons: [
    "The sprite is a static file",
    "Copy it to where your app serves static files",
    "Then tell the provider where it is, once",
  ],
  // viraram as fichas da identidade e do "Why", e o link das notas diz "changelog".
  introduction: [
    "Color, radius, type and space come from tokens in the DTCG format (with Aurea's reference profile), and the components read their values from them",
    "Floating, independent surfaces",
    "No borders around components",
    "Icons from Phosphor, with the filled form on the selected item",
    "What changed in each release is in the release notes",
    "A minor release can break the API, and every break is written in the release notes",
  ],
  // a frase virou o explorador dos três arquivos.
  "llms-txt": [
    "For a tool that loads a whole file into its context, give it the full text",
  ],
  // viraram os cartões de requisitos e a escolha Web ou React Native.
  "quick-start": [
    "React 19 or newer, with react-dom 19 or newer",
    "A bundler that reads the exports map of a package and imports CSS files, such as Vite or Next.js",
    "Using React Native?",
    "Skip to React Native",
    "it is a different package",
  ],
  // viraram os passos da estrada.
  roadmap: [
    "A release candidate used by real apps for some weeks before 1.0",
    "A final visual review of every page, in both themes",
  ],
  // viraram os dois cartões do ajuste, os quatro do que fica e o aviso do limite.
  rtl: [
    "The dir attribute drives the CSS",
    "The direction prop drives behavior",
    "Some things do not mirror, on purpose",
    "The check mark of Checkbox",
    "Drawer side=\"left\" and side=\"right\"",
    "Icons you pass",
    "A few rules in the stylesheet use the :dir(rtl) selector",
  ],
  // viraram o cartão da trava e o passo de abrir o pedido.
  showcase: [
    "This is enforced, not just intended",
    "Built something with Aurea and want it listed?",
    "Open an issue on GitHub with the name, a link and one sentence about it",
  ],
  // viraram a tabela dos sufixos e as chaves de tema, densidade e marca.
  theming: [
    "A name without a suffix is a fill",
    "-foreground is the text on that fill",
    "-hover and -active are the fill under the pointer and while pressed",
    "-400 is a status color used as text, icon or bar on the page",
    "-bg is a soft status background",
    "-solid is an opaque version of a see-through fill",
    "Aurea ships thirteen palettes",
    "The default needs no attribute",
    "the other twelve are set with data-brand",
    "Every token, with its value in each theme, brand and density, is on the Tokens page",
  ],
};

describe("os guias inteiros na página", () => {
  test("controle: a leitura acha a seção e a frase que a página não mostra, e aceita a lista que virou cartão", () => {
    const md = "---\ntitle: T\ndescription: D\n---\n\n## One\n\nFirst sentence. Second sentence.\n\n## Two\n\n- See [Styling](./docs-styling.html).\n";
    const html = `<h2 id="one">One</h2><p>First sentence.</p><a href="./docs-styling.html">Styling</a>` +
      `<script type="application/json">"Second sentence. ## Two"</script>`;
    expect(faltando(md, html)).toEqual(["Second sentence", "## Two"]);
  });

  const guias = readdirSync(DOCS).filter(f => f.endsWith(".md")).map(f => f.replace(/\.md$/, ""));

  test("são os guias do site", () => expect(guias.length).toBeGreaterThan(20));

  test.each(guias)("%s: nada do guia some da página", nome => {
    const md = MEDIDAS.noTexto(readFileSync(join(DOCS, `${nome}.md`), "utf8"));
    const falta = faltando(md, readFileSync(join(SITE, paginaDe(nome)), "utf8"), `${nome}.md`);
    const aceito = REESCRITO[nome] || [];
    expect(falta.filter(f => !aceito.includes(f))).toEqual([]);
    expect(aceito.filter(a => !falta.includes(a))).toEqual([]);
  });
});
