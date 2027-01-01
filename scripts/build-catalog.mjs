// Aurea — catálogo DOGFOODED (Fase 3). Uma PÁGINA POR COMPONENTE (modelo da referência), gerada
// do registry + arquivos de conteúdo, renderizada com os próprios componentes Aurea.
//
// Organização = a da referência (página por item, sidebar hierárquica, Preview/Code, Installation,
// Features, Examples, prev/next). Aparência = Aurea (decisão do Victor, 24/07/2026).
// Dados curtos vêm do registry; conteúdo rico vem de apps/catalog/content/<Name>.mjs (opcional
// — sem ele a página usa o registry mais o starter de content/_starters.mjs). O modelo de
// página é dado, e mora em scripts/page-model.mjs (ADR-0001).
//
// Assets compartilhados (assets/catalog.css|js) via <link>/<script> relativos: standalone
// não pode inlinar as fontes (300KB) em 63 páginas = 19MB. O sprite fica inline (external
// <use> via file:// esbarra em CORS). Tudo abre via file:// com duplo-clique.
import React, {createElement as h, Fragment} from "react";
import {renderToStaticMarkup, renderToString} from "react-dom/server";
import {readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, unlinkSync} from "node:fs";
import {fileURLToPath, pathToFileURL} from "node:url";
import {dirname, join} from "node:path";
import * as A from "../packages/react/dist/index.js";
// As cores do código (lote V, 20/10/2026): o módulo da própria Aurea, `@aurea-uds/react/code-highlight`.
import {highlightCode} from "../packages/react/dist/code-highlight.js";
// As tabelas do site são `DataGrid` (S-02, 05/11/2026: "tudo que existe no site de table vira datagrid").
import {gradeDoSite} from "../apps/catalog/site-b/comum/grade-montagem.mjs";
import {partido, tituloInteiro} from "../apps/catalog/site-b/comum/titulo.mjs";
import {MARKER, required, pageType} from "./page-model.mjs";
import {serialize} from "./token-value.mjs";
import {medirCatalogo, medirNativo, MODELO_DA_RODADA} from "./catalogo-fiel.mjs";
import {lerDoc, lerLinha, paraTexto} from "./docs-markdown.mjs";
// A descrição de cada página, no `<head>` (item 48): sai da abertura que a página já tem.
import {descricaoDaPagina} from "./apresentacao.mjs";
import {linearSrgbParaHex, oklchParaLinearSrgb} from "./cor-oklch.mjs";
import {portasDaWeb, portasDoNativo, linhasDeImport} from "./portas-dos-exemplos.mjs";
// AUR-016: com `AUREA_SITE_PACOTES`, a Aurea vem do pacote instalado (o `scripts/aurea-instalada.mjs`), e não do checkout.
import {daAurea} from "./aurea-instalada.mjs";
import {medidasDeContraste} from "./medidas-de-contraste.mjs";
import {pedacos as pedacosDoTrecho, GANCHOS_DO_REACT, TIPOS_DO_REACT} from "./exemplos-compilam.mjs";
// A aba "Components" da vitrine do Início (15/10/2026): o MESMO arquivo que o `home.js` deixa vivo.

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// A PORTA DE CADA NOME (AUR-009 e AUR-010, a auditoria da Codex, 10/12/2026): o import que o site escreve sai do que o
// pacote MONTADO exporta, porta por porta — o `Chart` de `/chart`, o `PhotoInput` de `/system`, o `XAxis` do `recharts`,
// o `View` do `react-native` e a peça do app de `./your-app`, com a linha que diz que é do app.
const PORTAS = {web: await portasDaWeb(root), nativo: portasDoNativo(root)};
// O import de uma lista de nomes. Nome que nenhuma porta exporta e que não é peça do app PARA a montagem: é o defeito
// que a auditoria achou (o import de um nome que o pacote não tem), e não pode sair no site.
function importsDe(nomes, alvo, onde) {
  const {linhas, faltam} = linhasDeImport(nomes, PORTAS[alvo]);
  if (faltam.length) throw new Error(`${onde}: o exemplo usa ${faltam.join(", ")}, que nenhuma porta do pacote exporta `
    + "e não está em PECAS_DO_APP (scripts/portas-dos-exemplos.mjs). Ou o nome está errado, ou é uma peça do app.");
  return linhas.join("\n");
}
// O nome que o pacote exporta para um tipo de peça (`A.Button` → "Button", `A.Grid.Item` → "Grid.Item"): o código do
// Playground escreve a peça pelo nome de quem a importa (AUR-013).
const NOMES_DAS_PECAS = new Map();
for (const [n, v] of Object.entries(A)) {
  if (!/^[A-Z]/.test(n) || v == null || (typeof v !== "function" && typeof v !== "object")) continue;
  if (!NOMES_DAS_PECAS.has(v)) NOMES_DAS_PECAS.set(v, n);
  for (const [m, w] of Object.entries(v)) if (/^[A-Z]/.test(m) && w && (typeof w === "function" || typeof w === "object") && !NOMES_DAS_PECAS.has(w)) NOMES_DAS_PECAS.set(w, `${n}.${m}`);
}
const nomeDoComponente = tipo => NOMES_DAS_PECAS.get(tipo) ?? null;
// A porta de UM nome da Aurea (a linha de import da página do componente e do gancho).
const importDe = (nome, alvo = "web") => importsDe([nome], alvo, nome);
// write() em vez de writeFileSync direto: no Windows o antivírus/indexador ainda segura o
// arquivo que o build anterior acabou de escrever, e a próxima geração morre com
// UNKNOWN/errno -4094 (auditoria 26/07/2026, A7 — reproduzido aqui em build consecutivo).
// Cinco tentativas com espera curta cobrem a janela do scanner; se persistir, é erro real e
// sobe. Nada disso é necessário no Linux do CI, e também não custa nada lá.
// Slug é URL e URL é contrato: duas páginas com o mesmo nome de arquivo fariam a segunda calar
// a primeira EM SILÊNCIO — e a contagem de páginas do STATE.md seguiria dizendo que as duas
// existem. Este é o gate de unicidade que o achado M11 pede, e ele mora aqui porque só o
// gerador conhece o conjunto inteiro (componente, pattern, block, recipe e índice de área
// dividem um diretório só).
const escritos = new Set();

// O ITEM ESCOLHIDO NO TAB, NA MARCAÇÃO ESTÁTICA (a reauditoria de 14/12/2026, o axe em 320 e 375): o motor só escolhe
// qual item de um grupo de setas (as abas, os segmentos, os rádios) recebe o Tab quando a peça acende no navegador; no
// desenho do servidor, todos saem com `tabindex="-1"`. A caixa do exemplo acende só perto da tela, e até lá o grupo
// ficava fora do Tab — numa tela estreita, a fila que rola de lado sem nada focável (`scrollable-region-focusable`).
// O item que o motor marca como o da vez (`data-composite-item-active`) sai com `tabindex="0"`, como fica depois de acender.
function tabNoEscolhido(html) {
  return html.replace(/<[a-z]+\b[^>]*\bdata-composite-item-active=""[^>]*>/g, (tag) => tag.replace(/\btabindex="-1"/, 'tabindex="0"'));
}

function write(file, data) {
  if (escritos.has(file)) throw new Error(`slug repetido: ${file} seria escrito duas vezes nesta geração`);
  escritos.add(file);
  for (let tentativa = 1; ; tentativa++) {
    try { return writeFileSync(file, data); }
    catch (e) {
      const travado = ["UNKNOWN", "EBUSY", "EPERM", "EACCES"].includes(e.code);
      if (!travado || tentativa === 5) throw e;
      const ate = Date.now() + 120 * tentativa;
      while (Date.now() < ate) { /* espera bloqueante: o gerador é síncrono de ponta a ponta */ }
    }
  }
}

const outDir = join(root, "apps/catalog");
// O arranjo das páginas do site B (ver "AS PÁGINAS DO SITE B", mais abaixo): lido aqui, antes de a folha ser escrita.
const siteBDir = join(outDir, "site-b");
const siteBCss = existsSync(join(siteBDir, "css")) ? readdirSync(join(siteBDir, "css")).filter(f => f.endsWith(".css")).sort()
  .map(f => `/* site-b/css/${f} */\n${readFileSync(join(siteBDir, "css", f), "utf8")}`).join("\n") : "";
// O comportamento das páginas do site B (o "Mark as done", o caminho que escolhe): `site-b/js/<chave>.js`, script comum,
// sem módulo, que entra no fim do `catalog.js` (toda página o carrega). Cada arquivo cuida de só agir na página dele.
const siteBJs = existsSync(join(siteBDir, "js")) ? readdirSync(join(siteBDir, "js")).filter(f => f.endsWith(".js")).sort()
  .map(f => `\n/* site-b/js/${f} */\n${readFileSync(join(siteBDir, "js", f), "utf8")}`).join("") : "";
// O sprite é medido depois de todas as páginas existirem, então cada página sai com um lugar
// reservado para ele e o texto entra no fim.
const SPRITE_SLOT = "<!--aurea-sprite-->";
const row = {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-2)"};
const muted = {margin: "var(--space-1) 0 0", color: "var(--muted-foreground)", fontSize: "var(--text-sm)"};
// Nome de componente é alfanumérico, mas categoria ("Data Display") e título de exemplo
// ("Without Tag") viram id/âncora — sem isto sairia id com espaço, que é HTML inválido.
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ── registry + conteúdo ───────────────────────────────────────────────────────
const regDir = join(root, "packages/contracts/registry");
// TODAS as fichas, e as da WEB (bloco 1, 23/10/2026): a peça que só existe no nativo (`platforms.web: "n-a"` — a `BottomSheet`,
// o `Screen`…) tem ficha e página do NATIVO, e nenhuma página de componente da web. Tudo o que monta o site da web lê `fichas`.
const todasAsFichas = readdirSync(regDir).filter(f => f.endsWith(".json"))
  .map(f => JSON.parse(readFileSync(join(regDir, f), "utf8")))
  .sort((a, b) => a.name.localeCompare(b.name));
const fichas = todasAsFichas.filter(f => f.platforms?.web !== "n-a");

// A ORDEM DOS GRUPOS (ADR-0070, 14/10/2026): os 15 da referência, em ordem alfabética, como na página "All
// Components" dela; depois os 3 da Aurea que ela não tem. Dentro do grupo, a ordem alfabética das fichas.
const CAT_ORDER = ["Buttons", "Collections", "Colors", "Controls", "Data Display", "Date and Time", "Feedback", "Forms", "Layout", "Media", "Navigation", "Overlays", "Pickers", "Typography", "Utilities", "AI & Agents", "Code", "Communication"];
const byCat = {};
for (const f of fichas) (byCat[f.category] ??= []).push(f);
// Esta lista era a ÚNICA fonte das páginas de componente, e uma categoria que não estivesse
// nela sumia em silêncio: nem página, nem navegação, nem contagem. Foi o que aconteceu com
// "AI & Agents" — a ADR-0017 acrescentou a categoria à taxonomia do `validate.py` em
// 09/08/2026 e não aqui, e os 10 componentes da Parte H entregues naquele dia ficaram sem
// página. O `build-catalog` seguiu imprimindo "76 components" com 86 fichas no repositório,
// e nenhum gate viu: o check 17 cobra item de catálogo sem preview, e item que não existe
// não é item. Agora a lista ainda decide a ORDEM, mas não decide mais quem entra.
const foraDaOrdem = Object.keys(byCat).filter(c => !CAT_ORDER.includes(c));
if (foraDaOrdem.length) {
  throw new Error(`build-catalog: categoria sem lugar em CAT_ORDER — ${foraDaOrdem.join(", ")}. `
    + "As fichas dela não teriam página nem entrada na navegação, e a contagem sairia menor "
    + "sem ninguém reclamar. Acrescente a categoria à CAT_ORDER, na posição da taxonomia.");
}
const cats = CAT_ORDER.filter(c => byCat[c]);
// OS NÚMEROS DO SITE, num lugar só (o item 42 da prontidão da 1.0; o Victor, 30/10/2026): componente é a ficha da web que
// não é hook, e é o mesmo número no Início, em Components, na lateral e na busca. Os hooks moram na área Hooks, que diz o
// total deles. As regras com `:dir(rtl)` (a página RTL) saem do CSS do core, sem os comentários.
const componentes = fichas.filter(f => f.kind !== "hook");
const fichasDeHook = fichas.filter(f => f.kind === "hook");
const familiasDeComponentes = cats.filter(c => byCat[c].some(f => f.kind !== "hook"));
const regrasDirRtl = readFileSync(join(root, "packages/core/src/aurea.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").match(/:dir\(rtl\)/g).length;
// ordem linear (prev/next) = categoria na ordem da taxonomia, alfabético dentro
const ordered = cats.flatMap(c => byCat[c]);

const MAT = {Stable: "success", Universal: "primary", Ready: "info", Draft: "warning", Deprecated: "danger"};

// ── O SITE NO MOLDE DA DOCUMENTAÇÃO DA REFERÊNCIA (ADR-0067, 13/10/2026) ──────────
// A versão no topo, o endereço do código-fonte nas pílulas, e os selos do menu — tudo dos DADOS.
const VERSAO = JSON.parse(readFileSync(daAurea("react", "package.json"), "utf8")).version;
const REPO = "https://github.com/victor1mor/aurea-uds";
// O endereço do site publicado: os textos para assistentes de IA (SITE-06) são lidos FORA dele.
const SITE = "https://aureauds.dev";
// O LINK PARA FORA DO SITE (S-08 — o Victor, 05/11/2026: "ao clicar aqui deve abrir github em nova pagina"): abre em página
// nova, e quem usa leitor de tela ouve isso — a descrição escondida `site-nova-aba`, que toda página leva (`shell`).
// Escolha do Victor: o texto escondido, nada muda na tela. O nome do link fica o mesmo.
const NOVA_ABA = {target: "_blank", rel: "noreferrer", "aria-describedby": "site-nova-aba"};
const avisoDeNovaAba = () => h("span", {id: "site-nova-aba", hidden: true}, "Opens in a new tab");
// O ano do rodapé: o da última versão publicada, e não o relógio (a página é gerada e conferida pela CI).
const ANO = JSON.parse(readFileSync(join(root, "scripts/released-surface.json"), "utf8")).date.slice(0, 4);
// O LOGO DO GITHUB (o Victor, 15/10/2026: "A, pode baixar o oficial do GitHub") — só no SITE, nunca na biblioteca
// (CLAUDE.md §5). Os arquivos são os oficiais, sem alteração (`apps/catalog/marcas/github/`, do brand.github.com). A
// regra do GitHub, lida em 15/10/2026: o logo pode ser o botão que leva ao projeto; não se modifica, e só sai em preto
// ou branco. O desenho é lido do arquivo; a cor é o preto ou o branco oficial, conforme o tema (`.site-github-ink`).
const DESENHO_GITHUB = readFileSync(join(root, "apps/catalog/marcas/github/GitHub_Invertocat_Black.svg"), "utf8").match(/ d="([^"]+)"/)[1];
const GitHub = props => h("svg", {...props, viewBox: "0 0 98 96", fill: "none"}, h("path", {d: DESENHO_GITHUB, className: "site-github-ink"}));
// "New": o componente que não está na superfície PUBLICADA (o marco da última versão no npm).
const publicados = new Set(JSON.parse(readFileSync(join(root, "scripts/released-surface.json"), "utf8")).components);
// "Updated": o que a seção da versão EM CONSTRUÇÃO do CHANGELOG cita, entre crases, como mudado — a
// nota já é cobrada pelo check 31, então o selo não se escreve à mão e não envelhece sozinho.
const changelog = readFileSync(join(root, "CHANGELOG.md"), "utf8");
const secaoAtual = (() => {
  const ini = changelog.search(/^## \[\d+\.\d+\.\d+(?:-rc\.\d+)?\] — em construção/m);
  if (ini < 0) return "";
  const fim = changelog.slice(ini + 1).search(/^## \[/m);
  return fim < 0 ? changelog.slice(ini) : changelog.slice(ini, ini + 1 + fim);
})();
const citados = new Set([...secaoAtual.matchAll(/`([A-Z][A-Za-z]+)[` .]/g)].map(m => m[1]));
const seloDe = nome => !publicados.has(nome) ? "New" : citados.has(nome) ? "Updated" : null;

// conteúdo rico: apps/catalog/content/<Name>.mjs (default export).
// `_` no começo = arquivo de conteúdo que NÃO é de um componente (_starters, _recipes).
const contentDir = join(outDir, "content");
const content = {};
for (const file of existsSync(contentDir) ? readdirSync(contentDir).filter(f => f.endsWith(".mjs") && !f.startsWith("_")) : []) {
  const mod = await import(pathToFileURL(join(contentDir, file)).href);
  content[file.replace(".mjs", "")] = mod.default;
}

// STARTERS: o par preview+código mínimo de quem ainda não tem arquivo próprio (ADR-0001 —
// preview e código são núcleo, não luxo). Morava aqui dentro como o objeto `fallback`, sem
// código nenhum e com 9 entradas mortas; virou conteúdo, que é o que é.
// Em DOIS arquivos desde 21/10/2026: os de motor pesado (gráficos, editor, grade, mapa, QR) moram no
// `_starters-motores.mjs`, porque a página deles carrega a parte viva com os motores (`live-motores.js`) e as outras a
// leve (`live.js`). Para o gerador é uma lista só; uma chave nos dois arquivos derruba o build.
const {default: startersLeves} = await import(pathToFileURL(join(contentDir, "_starters.mjs")).href);
const {default: startersMotores} = await import(pathToFileURL(join(contentDir, "_starters-motores.mjs")).href);
const nosDois = Object.keys(startersMotores).filter(k => k in startersLeves);
if (nosDois.length) throw new Error(`_starters.mjs e _starters-motores.mjs têm a mesma entrada: ${nosDois.join(", ")}`);
const starters = {...startersLeves, ...startersMotores};
const COM_MOTOR = new Set(Object.keys(startersMotores));
const {default: recipeContent} = await import(pathToFileURL(join(contentDir, "_recipes.mjs")).href);
// HOOKS (16/08/2026): a metade da API pública que não tem ficha — ficha é de componente. Sem esta
// página eles não existem em lugar nenhum que se leia, e foi assim que EU mesmo concluí que a
// Aurea não tinha toast. Mesma trava do starter, e pela mesma razão: chave que o gerador não lê é
// documentação que não sai, e ninguém percebe.
const {default: hooks} = await import(pathToFileURL(join(contentDir, "_hooks.mjs")).href);
const CHAVES_HOOK = new Set(["name", "source", "lede", "signature", "example", "notes"]);
for (const g of hooks) {
  const desconhecidas = Object.keys(g).filter(k => !CHAVES_HOOK.has(k));
  if (desconhecidas.length) {
    throw new Error(`_hooks.mjs: "${g.name}" declara chave que este gerador não lê — `
      + `${desconhecidas.join(", ")}. Ou o gerador passa a ler, ou a chave sai.`);
  }
  for (const k of CHAVES_HOOK) if (!g[k]) throw new Error(`_hooks.mjs: "${g.name}" sem ${k}`);
  if (!existsSync(join(root, g.source))) throw new Error(`_hooks.mjs: "${g.name}" aponta para ${g.source}, que não existe`);
  if (!readFileSync(join(root, g.source), "utf8").includes(`export function ${g.name}`)
      && !readFileSync(join(root, g.source), "utf8").includes(`export const ${g.name}`)) {
    throw new Error(`_hooks.mjs: ${g.source} não declara "${g.name}" — é o check 28 na mão, `
      + `porque hook não tem ficha onde o source viva`);
  }
}
// Um componente tem UMA fonte de conteúdo. Ter as duas foi como as 9 entradas mortas
// sobreviveram: ninguém as exercitava, ninguém as via.
// O vocabulário de uma entrada de starter. Chave fora daqui não é enfeite inofensivo: ela é
// LIDA POR NINGUÉM, e o starter passa a existir sem produzir nada. Foi exatamente o que
// aconteceu com os 13 componentes de "AI & Agents" (grupos H.a a H.e, 09/08/2026): as entradas
// declaravam `preview:` — chave que este gerador nunca leu, porque quem desenha é `render` —, e
// as treze páginas saíram com "Interactive — see the code." no lugar do componente. O check 17
// não viu porque ele cobra que a ENTRADA exista, não que ela desenhe: é o mesmo "gate de nome
// não é gate de efeito" que o Lote 3 já tinha encontrado no preview vazio do Chart.
const CHAVES_STARTER = new Set(["install", "code", "render", "note", "embed", "prerender", "description",
  // "examples": os exemplos DEPOIS do principal, com a mesma forma dos de um arquivo próprio (bloco 1, o catálogo fiel —
  // 23/10/2026: toda variação da ficha em exemplo vivo). Mora aqui, e não num arquivo próprio, para os de motor pesado
  // continuarem fora do `live.js` leve: o glob da parte viva leva todo `content/<Nome>.mjs` para ele.
  "examples",
  // "layoutProprio"/"tituloProprio": o conteúdo declara que monta os PRÓPRIOS landmarks e o
  // próprio h1. Sem elas o gerador acrescenta `<main>` e `<h1>` na moldura — e o AppShell, que
  // já tem os dois, saía com "2 h1 na página" na varredura (18/08/2026).
  "layoutProprio", "tituloProprio"]);
for (const name of Object.keys(starters)) {
  if (content[name]) throw new Error(`${name}: tem arquivo de conteúdo próprio E entrada em _starters.mjs — remova o starter`);
  if (!fichas.some(f => f.name === name)) throw new Error(`_starters.mjs: "${name}" não é o name de nenhuma ficha`);
  const desconhecidas = Object.keys(starters[name]).filter(k => !CHAVES_STARTER.has(k));
  if (desconhecidas.length) {
    throw new Error(`_starters.mjs: "${name}" declara chave que este gerador não lê — `
      + `${desconhecidas.join(", ")}. Vocabulário: ${[...CHAVES_STARTER].join(", ")}. `
      + "Quem desenha o preview é `render`, uma FUNÇÃO. Chave desconhecida não desenha nada e "
      + "a página sai com o texto de fallback, sem ninguém reclamar.");
  }
  const malFeitos = (starters[name].examples || []).filter(ex => !ex.title || !ex.code || typeof ex.render !== "function");
  if (malFeitos.length) throw new Error(`_starters.mjs: "${name}" tem ${malFeitos.length} exemplo(s) sem title, code ou render — `
    + "o exemplo extra do starter tem a forma do de um arquivo próprio.");
}
const semPreview = fichas.filter(f => !content[f.name] && !starters[f.name]).map(f => f.name);
if (semPreview.length) throw new Error(`sem preview nem starter (o modelo exige): ${semPreview.join(", ")}`);
// O CATÁLOGO FIEL (bloco 1 — 23/10/2026): todo nome exportado com página e todo valor de variação da ficha num exemplo.
// A montagem PARA quando falta, e a página `saude.html` mostra os números (ver `scripts/catalogo-fiel.mjs`).
const fiel = await medirCatalogo(root);
if (fiel.erros.length) throw new Error(`o catálogo deixou de ser fiel — ${fiel.erros.join(" · ")}`);

// ── O NATIVO NO SITE (bloco 1, o 5-A — 23/10/2026) ────────────────────────────────────────────────────────────────────
// O Victor: "precisamos urgente separar web de nativo no site pra eu saber sempre o que tá mudando". Como a documentação
// da referência: a chave Web | Native na ponta da linha das áreas troca o site, e cada peça do `@aurea-uds/native` tem a
// sua página, com a peça RODANDO (o `react-native-web`, com o "pode" das 14:56) e a API lida dos tipos do pacote.
// O desenho vem do `.nativo/ssr.mjs` (montado pelo Vite antes desta montagem: `vite.nativo-ssr.config.ts`).
const nativo = await import(pathToFileURL(join(outDir, ".nativo/ssr.mjs")).href);
const superficieNativa = JSON.parse(readFileSync(daAurea("contracts", "api-surface-native.json"), "utf8"));
const pecasNativas = new Map(Object.entries(superficieNativa.modules)
  .flatMap(([mod, m]) => m.components.map(c => [c.name, {...c, module: mod}])));
const nativos = Object.keys(nativo.conteudo).sort((a, b) => a.localeCompare(b));
for (const n of nativos) if (!pecasNativas.has(n)) throw new Error(`content/native/${n}.mjs: o pacote nativo não tem ${n}`);
const paginaNativa = nome => `native-${slug(nome)}.html`;
// A TRAVA DO NATIVO: toda peça que o pacote exporta com página, e todo valor das props do tipo dela num exemplo.
const fielNativo = medirNativo(root, nativo.conteudo);
if (fielNativo.erros.length) throw new Error(`o catálogo do nativo deixou de ser fiel — ${fielNativo.erros.join(" · ")}`);

// BLOCKS: apps/catalog/content/blocks/*.mjs (default = lista). Seção/tela inteira montada
// com componentes reais — maior que pattern, menor que uma tela de produto.
// Carregado AQUI, e não depois das receitas como antes: o PRERENDER logo abaixo precisa da
// lista, porque bloco também pré-renderiza desde o item I4 (10/08/2026).
const blocksDir = join(contentDir, "blocks");
const blocks = [];
for (const file of existsSync(blocksDir) ? readdirSync(blocksDir).filter(f => f.endsWith(".mjs")).sort() : []) {
  const mod = await import(pathToFileURL(join(blocksDir, file)).href);
  mod.default.forEach((b, idx) => blocks.push({...b, arquivo: file.replace(".mjs", ""), idx, slug: `block-${slug(b.name)}`}));
}
const blocksByCategory = {};
for (const b of blocks) (blocksByCategory[b.category] ??= []).push(b);
// PATTERNS granulares: apps/catalog/content/patterns/<Componente>.mjs (default = lista).
// Pattern = Componente → Variante → Composição (vocabulário do AUREA.md §4). Cada entrada
// vira UMA página; a variante é só o 2º nível do caminho, não um campo do registry.
//
// SLUG (achado M11, Fase 7): a URL é `pattern-<slug da ficha>-<slug do nome>`, e o nome do
// arquivo tem de SER um nome de ficha — é o "um esquema só" que o achado pede. A variante saiu
// da URL de propósito: era ela que produzia os dois esquemas aparentes. Button + variante
// "Group" gerava `pattern-button-group-segmented-range`, indistinguível de um pattern do
// ButtonGroup (`pattern-buttongroup-…`) — dois componentes onde há um.
// A causa raiz que o achado escreveu ("o slug vem de dois lugares, nome do arquivo vs nome
// declarado") está ERRADA: os dois sempre vieram do nome do arquivo. Medido em 30/07/2026.
const patternsDir = join(contentDir, "patterns");
const patterns = [];
for (const file of existsSync(patternsDir) ? readdirSync(patternsDir).filter(f => f.endsWith(".mjs")).sort() : []) {
  const mod = await import(pathToFileURL(join(patternsDir, file)).href);
  const component = file.replace(".mjs", "");
  if (!fichas.some(x => x.name === component))
    throw new Error(`content/patterns/${file}: "${component}" não é o name de nenhuma ficha do registry`);
  mod.default.forEach((p, idx) => patterns.push({...p, component, idx, slug: `pattern-${slug(component)}-${p.endereco ?? slug(p.name)}`}));
}
// OS ARQUIVOS COM MOTOR (bloco 1, o 3-C/3-D): o padrão ou o bloco que importa um motor pesado (o gráfico, a grade, o
// editor, o mapa, o QR) acende com o `live-motores.js`, e a entrada leve (`live/main.tsx`) o deixa de fora — senão o
// `live.js` de toda página levaria o motor junto. A lista se MEDE pelos imports; a da entrada leve tem de ser a mesma.
const MOTOR_RE = /packages\/react\/dist\/(chart|data-grid|code-editor|graph|qrcode)\.js|from "recharts"|@xyflow/;
const ARQUIVOS_COM_MOTOR = new Set(["patterns", "blocks"].flatMap((d) => existsSync(join(contentDir, d))
  ? readdirSync(join(contentDir, d)).filter((f) => f.endsWith(".mjs") && MOTOR_RE.test(readFileSync(join(contentDir, d, f), "utf8")))
    .map((f) => `${d}/${f.replace(".mjs", "")}`) : []));
{
  const leve = readFileSync(join(root, "apps/catalog/live/main.tsx"), "utf8");
  const deFora = new Set([...leve.matchAll(/"!\.\.\/content\/((?:patterns|blocks)\/[^"]+)\.mjs"/g)].map((m) => m[1]));
  const faltam = [...ARQUIVOS_COM_MOTOR].filter((f) => !deFora.has(f)), sobram = [...deFora].filter((f) => !ARQUIVOS_COM_MOTOR.has(f));
  if (faltam.length || sobram.length) throw new Error(`live/main.tsx: a entrada leve tem de deixar de fora exatamente os arquivos com `
    + `motor — faltam ${faltam.join(", ") || "nenhum"}; sobram ${sobram.join(", ") || "nenhum"}`);
}
const patternsByComponent = {};
for (const p of patterns) (patternsByComponent[p.component] ??= []).push(p);

// ── PRERENDER: o preview de quem só existe depois de MONTAR ────────────────────────────────
// Lote 3 (01/08/2026). Todo preview daqui é `renderToStaticMarkup`, que não roda efeito. O
// Recharts 3 passou a montar o gráfico por efeito: MEDIDO em 01/08/2026, `renderToStaticMarkup`
// de um LineChart 600×220 devolve 127 bytes — a <div> embrulho, sem <svg> nenhum. É regressão
// conhecida do 3.0 (recharts#5997) e não tem correção publicada no 3.10.1.
//
// A saída é montar de verdade num DOM e ler o HTML — o jsdom já é dependência de teste do
// repositório, então não entra nada novo. É a MESMA escada do `embed`: quando o preview não
// cabe no caminho comum, ele ganha um caminho declarado na entrada de conteúdo, não uma
// exceção escondida no gerador.
//
// O ResizeObserver é stub: o jsdom não tem, e sem ele o ResponsiveContainer mede 0×0 e o motor
// não desenha (medido: 153 bytes). O tamanho fixado aqui é o do painel de demo do catálogo.
const preRenderizado = {};
// TRÊS filas na MESMA lista, e cada linhagem acrescentou uma. Sem starter, o preview do
// componente sai vazio; sem BLOCO (item I4), a composição com gráfico dentro sai caixa vazia;
// sem PATTERN, um pattern do ChartLegend não ensina nada — vazio é o que
// `renderToStaticMarkup` devolve para o Recharts. Ficar com uma fila só reabre o defeito que a
// outra existia para tapar.
// As chaves não colidem: starter é nome de ficha, bloco começa em `block-`, pattern em `pattern-`.
const paraPreRender = [
  ...Object.entries(starters).filter(([, v]) => v.prerender),
  ...blocks.filter(b => b.prerender).map(b => [b.slug, b]),
  ...patterns.filter(p => p.prerender).map(p => [p.slug, p]),
  // E a RECEITA com gráfico (S-11, 05/11/2026): a chave começa em `receita-`.
  ...Object.entries(recipeContent).filter(([, r]) => r.prerender).map(([id, r]) => [`receita-${id}`, r]),
];
if (paraPreRender.length) {
  const {JSDOM} = await import("jsdom");
  const dom = new JSDOM("<!doctype html><html><body><div id=root></div></body></html>", {pretendToBeVisual: true});
  for (const k of ["window", "document", "HTMLElement", "SVGElement", "Element", "Node",
    "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "MutationObserver"]) {
    if (dom.window[k] !== undefined) globalThis[k] = dom.window[k];
  }
  globalThis.ResizeObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(el) { this.cb([{contentRect: {width: 640, height: 220}, target: el}], this); }
    unobserve() {} disconnect() {}
  };
  // O recharts 3.11 (17/12/2026) deixou de ler o tamanho do aviso do ResizeObserver: o aviso só diz QUANDO medir, e a
  // medida sai do próprio elemento (`clientWidth`/`clientHeight`, em `useElementSize`). O jsdom não faz leiaute e
  // devolve 0, e o gráfico não desenhava (o guarda abaixo reprovou). A caixa de medição do motor ganha a MESMA medida
  // que o calço acima já dava (640 × 220) — só ela, para não mudar a medida de nenhuma outra peça pré-renderizada.
  for (const [lado, valor] of [["clientWidth", 640], ["clientHeight", 220]]) {
    const original = Object.getOwnPropertyDescriptor(dom.window.Element.prototype, lado);
    Object.defineProperty(dom.window.HTMLElement.prototype, lado, {
      configurable: true,
      get() { return this.classList?.contains("recharts-responsive-container") ? valor : original.get.call(this); },
    });
  }
  // Sem `act` e sem IS_REACT_ACT_ENVIRONMENT de propósito: isto não é um teste, é uma
  // montagem real. Ligar o modo de teste faria o React avisar "update was not wrapped in
  // act(...)" a cada quadro da animação de entrada do motor — 27 avisos num build de 3
  // gráficos, medido. Montar e esperar o quadro seguinte já roda os efeitos no React 19.
  const {createRoot} = await import("react-dom/client");
  for (const [nome, entrada] of paraPreRender) {
    const alvo = dom.window.document.getElementById("root");
    const raiz = createRoot(alvo);
    raiz.render(h(A.AureaProvider, {spriteUrl: ""}, entrada.render()));
    // ESPERA A PROVA, NÃO O RELÓGIO. Aqui havia `setTimeout(r, 120)` — uma aposta de que o
    // motor teria medido e desenhado em 120 ms dentro do jsdom. Aposta de tempo não é gate: ela
    // não falha quando o código quebra, falha quando a máquina está lenta — e passa por sorte no
    // caso contrário. Em 09/08/2026 ela venceu de forma DETERMINÍSTICA nesta máquina: o `Chart`
    // reprovou em cinco execuções seguidas, e com 1000 ms passava. A margem foi corroída em
    // silêncio à medida que o catálogo cresceu — cada componente que pré-renderiza divide o
    // mesmo jsdom, e a Parte H acrescentou o `DependencyGraph`.
    //
    // Agora o laço espera até a prova aparecer, com teto. O TETO NÃO É O GATE: quem reprova
    // continua sendo o `if` abaixo, então componente que nunca desenha segue quebrando o build —
    // só que por não desenhar, e não por ter desenhado devagar. Provado contra o defeito em
    // 09/08/2026: com uma prova impossível, o build morre depois da espera.
    const prova = typeof entrada.prerender === "string" ? entrada.prerender : "<svg";
    for (let i = 0; i < 150 && !alvo.innerHTML.includes(prova); i++)
      await new Promise(r => setTimeout(r, 20));
    // O motor congela a largura MEDIDA no style do embrulho (`width: 640px`). Num HTML estático
    // isso vira uma foto rígida: medido no navegador a 375px de viewport, a caixa dava 245px e o
    // desenho de 640px saía cortado. Soltar as duas caixas de medição devolve a fluidez — o
    // <svg> tem viewBox e é ele que escala.
    // São DUAS e não uma: entre o container e o embrulho o motor põe um calço de 0×0 com
    // `overflow:visible` (é assim que ele mede o pai sem influenciá-lo). Soltar só o embrulho
    // fazia `width:100%` resolver 100% de zero — medido, e o desenho sumia.
    const container = alvo.querySelector(".recharts-responsive-container");
    for (const caixa of [container?.firstElementChild, ...alvo.querySelectorAll(".recharts-wrapper")]) {
      if (caixa) { caixa.style.width = "100%"; caixa.style.height = "100%"; }
    }
    const html = alvo.innerHTML;
    // O guarda EXIGE a prova de que o desenho saiu — e ele já mentiu uma vez. Em 09/08/2026
    // o `DependencyGraph` passou aqui com `<svg` e a página saiu QUEBRADA: o `<Background/>`
    // do React Flow emite um `<svg>` de fundo pontilhado, então o guarda aprovou o fundo
    // achando que era o grafo. No navegador os cinco nós saíam entre x=314 e x=1394 numa caixa
    // de 667px, com ZERO aresta. É o "gate de nome não é gate de efeito" do Lote 3 outra vez.
    // Agora `prerender` aceita um TRECHO: quem sabe o que o seu desenho produz declara isso, e
    // `true` continua valendo `<svg` para quem já estava aqui. (A `prova` é declarada ANTES da
    // espera, logo acima — é ela que a espera aguarda.)
    if (!html.includes(prova)) {
      throw new Error(`prerender de ${nome}: montou e não produziu ${JSON.stringify(prova)}. `
        + "Se o componente mede o DOM para se posicionar, ele NÃO cabe em página estática — "
        + "use `note`, como o Dialog e o Drawer, em vez de uma prévia que mente.");
    }
    preRenderizado[nome] = html;
    raiz.unmount();
  }
}

// ── Preview/Code — um bloco com abas (JS de catalog.js alterna) ───────────────
// `anchor` marca o bloco PRINCIPAL da página: é o par preview/code que o modelo exige, e o
// gate procura por `#preview`. Os exemplos extras não recebem âncora.
let uid = 0;
// `vivo` (21/10/2026): {componente, indice} do exemplo que a caixa desenha. Vira `data-vivo="Componente:indice"`, e a
// parte viva da página (`assets/live.js`, `live/vivo.tsx`) acende a caixa com o MESMO exemplo — o Victor: "adicione o
// javascript ao site da aurea assim todos os componente funciona como deveria funcionar". Sem `vivo`, a caixa continua
// só desenho (os padrões, os blocos e as receitas, por enquanto).
// O ARQUIVO INTEIRO (ADR-0089, como na referência): o código de um exemplo que é só JSX ganha o `import` das peças que ele
// usa e a função que o devolve. Código que já traz `import`, ou que não começa por uma tag, sai como está.
function arquivoInteiro(code, pacote) {
  if (!code) return code;
  // Os imports que o autor escreveu ficam, no topo (AUR-010: "preservar as importações escritas pelo autor"). Se ele já
  // importa da Aurea, o trecho é dele inteiro e sai como está; se só importa de fora (o CodeMirror, o `./router`), as
  // peças da Aurea que ele usa ganham o import delas.
  const linhasDoAutor = [], resto = [];
  // O import que ocupa várias linhas vai inteiro: ele termina na linha com o `from "…"` (ou no `import "…"`).
  const fimDoImport = x => /from\s+["'][^"']+["'];?\s*$|^import\s+["'][^"']+["'];?\s*$/.test(x.replace(/\s*\/\/.*$/, ""));
  const todas = code.replace(/\r\n/g, "\n").split("\n");
  for (let i = 0; i < todas.length; i++) {
    const l = todas[i];
    if (resto.length === 0 && /^import\s/.test(l)) {
      let inteiro = l;
      while (!fimDoImport(inteiro) && i + 1 < todas.length) inteiro += "\n" + todas[++i];
      linhasDoAutor.push(inteiro);
    } else if (resto.length === 0 && linhasDoAutor.length && !l.trim()) linhasDoAutor.push(l);
    else resto.push(l);
  }
  // O import no meio do trecho (dois arquivos num bloco) é do autor, inteiro.
  if (/^\s*import\s/m.test(resto.join("\n"))) return code;
  const importadosPeloAutor = new Set(linhasDoAutor.flatMap(l => [...l.matchAll(/\b([A-Za-z_$][\w$]*)\b(?=\s*[,}]|\s+from)/g)].map(m => m[1])));
  const doAutor = linhasDoAutor.filter(l => l.trim());
  code = resto.join("\n");
  // O alvo vem do pacote da página (o nativo ou a web); a porta de cada peça, do mapa (AUR-009/AUR-010).
  const alvo = /@aurea-uds\/native/.test(pacote || "") ? "nativo" : "web";
  // Os pedaços do trecho, pela mesma regra da trava 1: as declarações (`const [v, setV] = useState(…)`), os comandos e o
  // JSX (também o texto com uma peça dentro: "Press <Kbd>K</Kbd>"). Antes só o trecho que COMEÇAVA por uma tag virava
  // arquivo; o que começava por uma declaração saía sem import e sem função (AUR-010, a auditoria da Codex, 10/12/2026).
  // A expressão que abre com `{` na margem (`{open && (…)}`) também é JSX.
  const ps = pedacosDoTrecho(code.trim()).map(p => p.tipo === "comando" && /^\{/.test(p.linhas.find(l => !/^\/\//.test(l)) || "") ? {...p, tipo: "jsx"} : p);
  const jsx = ps.filter(p => p.tipo === "jsx");
  // A função, o tipo e a classe do exemplo ficam no topo do arquivo; a constante e o comando, dentro do componente.
  const noTopo = p => p.tipo === "declaracao" && /^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|type|interface|class|enum|declare)\b/.test(p.linhas.find(l => !/^\/\//.test(l)) || "");
  const junta = p => p.linhas.join("\n").replace(/\s+$/, "");
  const topo = ps.filter(noTopo).map(junta);
  const dentro = ps.filter(p => p.tipo !== "jsx" && !noTopo(p)).map(junta);
  // O comentário de linha dentro do JSX vira `{/* … */}` (um `//` ali é texto na tela, e quebra o arquivo).
  let corpo = jsx.map(junta).join("\n").split("\n").map(l => l.replace(/^(\s*)\/\/\s?(.*)$/, "$1{/* $2 */}"));
  // Mais de uma peça solta (cada uma começando na margem, uma expressão `{…}` ao lado, ou texto com peça dentro) não é um
  // `return` válido: o arquivo as embrulha num fragmento, como se escreve em React.
  if (corpo.filter(l => /^\S/.test(l) && !/^(?:[)\]}>]|\/>|<\/)/.test(l)).length > 1 || !/^\s*</.test(corpo[0])) corpo = ["<>", ...corpo.map(l => `  ${l}`), "</>"];
  const volta = corpo.length === 1 ? [`  return ${corpo[0]};`] : ["  return (", ...corpo.map(l => `    ${l}`), "  );"];
  const texto = code;
  // Onde os nomes se procuram: sem o comentário, sem o texto escrito entre tags ("Toggle theme") e sem o valor em texto de uma
  // constante — palavra igual ao nome de uma peça não é uso dela, e o import sobrava (item 36).
  const lido = code.replace(/(^|\s)\/\/.*$/gm, "$1").replace(/=\s*(["'])(?:(?!\1)[^\\\n]|\\.)*\1/g, "= \"\"").replace(/(?<!=)>([^<>{}();=]*)</g, "><");
  // Os nomes: as peças (tags) e todo nome solto que uma porta exporta ou que é gancho do React — menos o que o próprio
  // trecho declara (`function FocusMode`, `const toast`).
  const declarados = new Set([...texto.matchAll(/(?:function|class|const|let|var|type|interface)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]));
  for (const m of texto.matchAll(/(?:const|let|var)\s*[\[{]([^\]}=]*)[\]}]\s*=/g)) for (const n of m[1].split(",")) { const x = n.split(":").pop().trim(); if (x) declarados.add(x); }
  // A tag, e não o argumento de tipo (`useRef<HTMLDivElement>`): antes do `<` de uma tag não vem nome.
  const tags = [...lido.matchAll(/(?<![\w$])<([A-Z][A-Za-z0-9]*)/g)].map(m => m[1]);
  const soltos = [...lido.matchAll(/(?<![.\w$"'`])([A-Za-z_$][\w$]*)\b(?!\s*:(?!:))/g)].map(m => m[1])
    .filter(n => PORTAS[alvo].has(n) || GANCHOS_DO_REACT.includes(n) || TIPOS_DO_REACT.includes(n));
  // O estado `open` que o exemplo de janela usa e não declara (`open={open}`, `setOpen(true)`): no navegador `open` é a
  // função `window.open`, e o código copiado não compilava (AUR-013). O arquivo declara o estado, como o app faria.
  const estados = [];
  if (!declarados.has("open") && /\bopen=\{open\}|\bsetOpen\s*\(/.test(texto)) {
    estados.push("const [open, setOpen] = useState(false);");
    declarados.add("open"); declarados.add("setOpen"); soltos.push("useState");
  }
  dentro.unshift(...estados);
  const doReact = [...new Set(soltos.filter(n => GANCHOS_DO_REACT.includes(n) || TIPOS_DO_REACT.includes(n)))].filter(n => !declarados.has(n) && !importadosPeloAutor.has(n)).sort();
  const pecas = [...new Set([...tags, ...soltos.filter(n => !doReact.includes(n) && !GANCHOS_DO_REACT.includes(n) && !TIPOS_DO_REACT.includes(n))])]
    .filter(n => !declarados.has(n)).sort();
  const imports = [...doAutor, doReact.length ? `import {${doReact.map(n => TIPOS_DO_REACT.includes(n) ? `type ${n}` : n).join(", ")}} from "react";` : null,
    importsDe(pecas.filter(n => !importadosPeloAutor.has(n)), alvo, `o exemplo\n${code}`)].filter(Boolean);
  // O trecho que já é um módulo (`export function`, `export default`): fica como o autor escreveu, com os imports completos.
  if (/^export\s/m.test(code)) return [...imports, "", code.trim()].join("\n");
  // Sem JSX: o trecho é de chamadas (`toast.add(…)`) ou de gancho (`useResponsiveValue(…)`). Com gancho, ele vive dentro
  // de um componente; sem gancho, fica no módulo. Os dois com os imports.
  if (!jsx.length) {
    const corpoSo = ps.map(junta).join("\n\n");
    if (!/(?<![\w$.])use[A-Z]\w*\s*[<(]/.test(corpoSo)) return [...imports, "", corpoSo].join("\n");
    return [...imports, "", ...(topo.length ? [topo.join("\n\n"), ""] : []), "export function Example() {",
      ...dentro.flatMap(d => d.split("\n").map(l => l ? `  ${l}` : l)), "", "  return null;", "}"].join("\n");
  }
  return [...imports, "", ...(topo.length ? [topo.join("\n\n"), ""] : []), "export function Example() {",
    ...dentro.flatMap(d => d.split("\n").map(l => l ? `  ${l}` : l)), ...(dentro.length ? [""] : []), ...volta, "}"].join("\n");
}
function demoBlock(render, code, anchor, vivo = null, pacote = "@aurea-uds/react") {
  code = arquivoInteiro(code, pacote);
  const id = `d${uid++}`;
  let previewHtml = null;
  // Demo que estoura DERRUBA o build. Antes era console.warn: a página saía com "Preview
  // unavailable" e ninguém lia a linha de aviso no meio de 169 páginas — falha silenciosa,
  // que é a espécie que esta auditoria mais pagou para aprender a não aceitar.
  // `identifierPrefix` porque cada demo é um render SEPARADO: o contador do `useId` recomeça do
  // zero a cada chamada, então dois exemplos na mesma página nasciam com o MESMO id — e um
  // `<label for>` que aponta para um id repetido nomeia o primeiro dos dois. Medido em 13/08/2026:
  // 34 ids duplicados em 9 páginas. O prefixo é o `id` do bloco, que já era único.
  // E o `code` no erro não é enfeite: um pattern com API inventada estoura aqui e o traço do
  // React só nomeia o componente interno. Em 21/08/2026 um `trend={{value, direction}}` (prop que
  // o KPI não tem) derrubou o build e a única pista era "Objects are not valid as a React child" —
  // 296 páginas e nenhuma delas nomeada.
  if (render) {
    try { previewHtml = tabNoEscolhido(renderToStaticMarkup(h(A.AureaProvider, {spriteUrl: ""}, render()), {identifierPrefix: `${id}-`})); }
    catch (e) { e.message = `demo que estourou:\n${code || "(sem código)"}\n\n${e.message}`; throw e; }
  }
  // Sem código, o bloco é o painel puro (modelo da referência). As abas Preview | Code saíram com a caixa empilhada
  // (ADR-0089, 02/11/2026). tabIndex no painel: ele é `overflow:auto` por construção, e um preview mais alto que a caixa
  // rolava só com o mouse — axe `scrollable-region-focusable`, medido em 30/07/2026 em duas
  // páginas. A regra é do PAINEL, não daquelas duas: qualquer conteúdo alto cai nela. É também o
  // que o APG pede para um tabpanel sem elemento focável dentro.
  const panelAttrs = panel => ({role: "tabpanel", id: `${id}-${panel}-panel`, "data-aurea-tabpanel": "", tabIndex: 0});
  // A CAIXA EMPILHADA (ADR-0089, a "C" do site B, 02/11/2026): a peça em cima e o código embaixo, sem as abas — a mesma
  // pele do `CodeBlock previewLayout="stacked"`; mais de 5 linhas, o código recolhido, e quem abre é o `aurea.js`
  // (`data-aurea-code-expand`).
  const dobra = code ? code.split("\n").length > 5 : false;
  return h("div", {className: code ? "demo demo-stacked" : "demo", id: anchor, "data-demo": id, ...(dobra ? {"data-collapsed": ""} : {})},
    h("div", {className: "demo-panel", "data-panel": "preview", ...(code ? {tabIndex: 0} : panelAttrs("preview")),
      ...(vivo ? {"data-vivo": `${vivo.componente}:${vivo.indice}`, ...(vivo.motor ? {"data-vivo-motor": ""} : {})} : {}),
      ...(previewHtml ? {dangerouslySetInnerHTML: {__html: previewHtml}} : {})},
      // Componente cujo conteúdo vive num portal renderiza só o disparador; quem não renderiza
      // nada (Dialog, Drawer) mostra o disparador do próprio starter. O `note` do conteúdo
      // explica na lede da demo — nunca uma caixa vazia sem explicação.
      previewHtml ? null : h("span", {style: muted}, "Interactive — see the code.")),
    code ? h("div", {className: "demo-panel demo-code", "data-panel": "code", id: `${id}-code-panel`},
      h(A.CodeBlock, {language: "tsx", copyable: true, lineNumbers: true, highlight: highlightCode}, code),
      // AUR-016 (P3, bancada de 14/12/2026): o botão é o `Button` da Aurea, e não a marcação dele escrita à mão.
      dobra ? h(A.Button, {variant: "tertiary", size: "sm", className: "demo-stacked-toggle", "data-aurea-code-expand": "",
        "aria-expanded": "false", "aria-controls": `${id}-code-panel`, "data-label-expand": "Expand code", "data-label-collapse": "Collapse code"},
        "Expand code") : null) : null);
}
// O número de linha como na documentação da referência (medido na página dela, 20/10/2026): no código dos EXEMPLOS,
// sempre; no código do meio do texto, só nos longos (os de 22 e 24 linhas tinham, o de 19 não); na linha de `import` e
// na assinatura, nunca. As cores, em todos.
const LINHAS_PARA_NUMERO = 20;
// O CÓDIGO COM UMA CARA SÓ NO SITE (V27-58): a cabeça com o nome e o "Copy" (o `CodeBlock filename`), como nos guias.
const NOMES_DE_BLOCO = {bash: "Terminal", sh: "Terminal", css: "styles.css", tsx: "App.tsx", ts: "index.ts", html: "index.html", json: "package.json", js: "index.js"};
const nomeDoBloco = lingua => NOMES_DE_BLOCO[lingua] || "Code";

// O rótulo vai num elemento PRÓPRIO: text-overflow:ellipsis não age sobre o texto anônimo
// de um container flex. Sem isto, a 320px o chip cortava no meio da letra e perdia a borda
// arredondada — corte, não truncamento. Com o span, o pill fica inteiro e a reticência
// aparece dentro dele. Serve chip de texto e chip-link, para os dois truncarem igual.
const chipText = label => h("span", {className: "chip-text"}, label);
function chip(label) { return h("code", {className: "chip", key: label}, chipText(label)); }
function chipLink(label, href) { return h("a", {key: label, className: "chip chip-link", href}, chipText(label)); }

// ── UMA página de item, montada a partir do MODELO ────────────────────────────
// `page-model.mjs` declara as seções; aqui elas viram markup, UMA vez (ADR-0001). A ORDEM e os nomes
// são os da documentação da referência desde a ADR-0067 (13/10/2026): o título com "Copy Markdown", a
// descrição e as pílulas de atalho; Usage (o import e a caixa Preview | Code, que é a da Aurea); os
// extras do tipo; Related Components; e os cartões de anterior e próxima. Sem trilha, e sem
// "Installation" na página — ela mora, uma vez, no Getting Started.
//
//   title     o nome
//   lede      a descrição de uma linha
//   pills     [[rótulo, ícone, href]] — os atalhos embaixo da descrição
//   demo      {render, code, description} — o par preview/code, núcleo do modelo
//   imports   a linha de import que o Usage mostra
//   points    os pontos que eram a "Features": entram como texto do Usage (nada se perde)
//   related   [[nome, href, resumo]] — a proveniência, em cartões
//   extras    [{id, label, node, toc}] na ordem que o tipo declara (page-model.EXTRAS)
//   markdown  o texto que o "Copy Markdown" copia
// Devolve o conteúdo e o índice da página — o índice vai para a coluna da direita do shell.
// A CABEÇA, o ANTERIOR/PRÓXIMO e o TEXTO DO "COPY MARKDOWN" são os mesmos na página de item e na de documentação
// (lote U, SITE-03) — na referência as duas têm a mesma moldura. Uma função cada, para as duas não divergirem.
// AS AÇÕES DA PÁGINA (lote U, SITE-06), as da documentação da referência: o "Copy Prompt" e o "Copy Markdown" com a
// setinha. Decisões do Victor (18/10/2026): o menu tem "View as Markdown", "Open in ChatGPT" e "Open in Claude" — os dois
// itens que instalam o servidor MCP entram quando ele existir —, e o "Copy Prompt" copia o texto da Aurea (instalar a
// skill e ler o `llms.txt`) com um ícone do Phosphor, porque logo de terceiro não entra (CLAUDE.md §5).
// Os dois botões copiam pela cola do site (`catalog.js`), sem React. A setinha sai parada aqui, filha direta do
// `ButtonGroup` (a pele do grupo só une `.btn` filho direto); a parte viva (`live/acoes.tsx`) a troca pelo `DropdownMenu`.
// O "Copy Prompt" só nas páginas de COMEÇAR (19/10/2026), como na referência — lido no código do site dela: só na
// Introduction e na Quick Start. O Victor perguntou o padrão do mercado: o menu de copiar a página fica em toda página; o
// texto de configuração, onde se configura (decisão: "Só nas duas").
const PAGINAS_COM_PROMPT = new Set(["getting-started.html", "docs-quick-start.html"]);
// `tamanho`: o site B põe os dois botões da abertura da Introduction no tamanho de sempre (44 de toque), como no desenho.
const acoesDaPagina = (prompt = false, tamanho = "sm") => h(A.Cluster, {gap: "tight"},
  prompt ? h(A.Button, {variant: "tertiary", size: tamanho, leadingIcon: "sparkle", "data-copy-prompt": "", type: "button"}, "Copy Prompt") : null,
  h(A.ButtonGroup, {variant: "tertiary", size: tamanho, label: "Page as Markdown"},
    h(A.Button, {variant: "tertiary", size: tamanho, leadingIcon: "copy", "data-copy-page": "", type: "button"}, "Copy Markdown"),
    h(A.IconButton, {variant: "tertiary", size: tamanho, icon: "caret-down", label: "More page actions", "data-page-menu": ""})));
const cabecaDaPagina = (title, lede, pills = [], prompt = false) => {
  // O nome inteiro no título (item 34): as medidas vão para a linha do título, e o `<h1>` continua sem atributo.
  const nome = tituloInteiro(h, title);
  return h("header", {className: "page-head"},
    h("div", {className: "page-head-row", style: nome.medidas}, h("h1", null, ...nome.filhos), acoesDaPagina(prompt)),
    h("p", {className: "page-lede"}, lede),
    pills.length ? h("div", {className: "page-pills"}, ...pills.map(([rotulo, icone, href]) =>
      h(A.Button, {key: rotulo, variant: "tertiary", size: "sm", leadingIcon: icone, href, ...NOVA_ABA}, rotulo))) : null);
};
// rótulo distinto do <nav> do componente Pagination: dois landmarks de navegação com
// o MESMO nome é violação (axe landmark-unique) e o leitor de tela não distingue.
// O ANTERIOR E O PRÓXIMO como os da referência (lote T, SITE-09 — o Victor: "nossos botões estão quebrando por conta
// de texto longo; faça como eles, se o texto for longo coloque …"): lado a lado, a seta junto do nome, e a descrição
// numa linha só, cortada com "…" (o `Text truncate`). Sem descrição, "Previous page" / "Next page", como lá.
// O nome do cartão com o ponto de quebra entre as palavras (item 34), o mesmo do título.
const nomeDoCartao = x => { const n = tituloInteiro(h, x.name); return h("strong", {style: n.medidas}, ...n.filhos); };
const anteriorProximo = (prev, next) => h("nav", {className: "prevnext", "aria-label": "Previous and next"},
  prev ? h("a", {className: "pn", href: prev.href},
    h("span", {className: "pn-nome"}, h(A.Icon, {name: "caret-left"}), nomeDoCartao(prev)),
    h(A.Text, {type: "body-sm", tone: "muted", truncate: true}, prev.summary || "Previous page")) : null,
  next ? h("a", {className: "pn pn-next", href: next.href},
    h("span", {className: "pn-nome"}, nomeDoCartao(next), h(A.Icon, {name: "caret-right"})),
    h(A.Text, {type: "body-sm", tone: "muted", truncate: true}, next.summary || "Next page")) : null);
// O texto do "Copy Markdown": vai na própria página, sem rede, e o catalog.js copia. Vai como JSON, com
// todo "<" escrito "<": cru, o código dos exemplos ("<Link href=…>") aparecia como TAG no HTML — o
// check 45 do validate.py leu um link de exemplo como recurso de fora, e um "</script>" fecharia o bloco.
const textoParaCopiar = markdown => h("script", {type: "application/json", id: "page-markdown",
  dangerouslySetInnerHTML: {__html: JSON.stringify(markdown).replace(/</g, "\\u003c")}});

function itemPage({title, lede, pills = [], demo, imports, instalar = [], points = [], related = [], extras = [], prev, next, markdown}) {
  const secoes = extras.filter(Boolean);
  // O índice sai das seções que a página REALMENTE tem — nunca de uma lista escrita à mão.
  const toc = [{id: "usage", label: "Usage"},
    ...secoes.flatMap(s => [{id: s.id, label: s.label}, ...(s.toc || [])]),
    ...(related.length ? [{id: "related", label: "Related Components"}] : [])];
  const node = h(Fragment, null,
    cabecaDaPagina(title, lede, pills),
    h("section", {className: "block", id: "usage"}, h("h2", null, "Usage"),
      instalar.length ? h("div", {className: "usage-instalar"}, ...instalar.map(([texto, comando]) => h(Fragment, {key: comando},
        h("p", {className: "comp-frase"}, texto), h(A.CodeBlock, {language: "bash", copyable: true, filename: nomeDoBloco("bash")}, comando)))) : null,
      h(A.CodeBlock, {language: "tsx", copyable: true, highlight: highlightCode, filename: "Import", className: "usage-import"}, imports),
      demo.description ? h("p", {className: "demo-lede"}, demo.description) : null,
      demoBlock(demo.render, demo.code, "preview", demo.vivo, (String(imports).match(/from "([^"]+)"/) || [])[1]),
      points.length ? h("ul", {className: "usage-points"}, ...points.map((t, n) => h("li", {key: n}, t))) : null),
    ...secoes.map(s => s.node),
    // A proveniência ("Uses" da ADR-0001) vira os cartões de "Related Components", como na referência.
    related.length ? h("section", {className: "block", id: "related"}, h("h2", null, "Related Components"),
      h("div", {className: "related-grid"}, ...related.map(([nome, href, resumo]) => href
        ? h("a", {key: nome, className: "related-card", href}, h("strong", null, nome), resumo ? h("span", null, resumo) : null)
        : h("div", {key: nome, className: "related-card"}, h("strong", null, nome), resumo ? h("span", null, resumo) : null)))) : null,
    anteriorProximo(prev, next),
    textoParaCopiar(markdown || `# ${title}\n\n${lede}\n`));
  return {node, toc};
}

// O markdown de uma página de item: o mesmo conteúdo, em texto que se cola num editor ou num agente.
function paraMarkdown({title, lede, imports, instalar = [], demo, points = [], exemplos = [], props = []}) {
  const bloco = (codigo, lang = "tsx") => `\`\`\`${lang}\n${codigo}\n\`\`\``;
  // O "Copy Markdown" entrega o MESMO código que a caixa (AUR-010, a auditoria da Codex, 10/12/2026): o exemplo que é só
  // JSX vira o arquivo inteiro, com os imports de cada peça pela porta dela — antes ia só o JSX, e o único import da página
  // era o da linha de cima.
  const pacote = (String(imports || "").match(/from "([^"]+)"/) || [])[1];
  const arquivo = codigo => arquivoInteiro(codigo, pacote);
  return [`# ${title}`, lede, "## Usage", ...instalar.flatMap(([texto, comando]) => [texto, bloco(comando, "bash")]), bloco(imports), demo?.code ? bloco(arquivo(demo.code)) : null,
    ...points.map(p => `- ${p}`),
    exemplos.length ? "## Examples" : null,
    ...exemplos.flatMap(e => [`### ${e.title}`, e.description || null, e.code ? bloco(arquivo(e.code)) : null]),
    props.length ? "## API Reference" : null,
    props.length ? ["| Prop | Type | Default | Description |", "|---|---|---|---|",
      ...props.map(p => `| \`${p.name}\` | \`${String(p.type).replace(/\|/g, "\\|")}\` | ${p.default || "—"} | ${String(p.description || "").replace(/\|/g, "\\|").replace(/\n/g, " ")} |`)].join("\n") : null,
  ].filter(Boolean).join("\n\n") + "\n";
}

// O ANTERIOR E O PRÓXIMO são os VIZINHOS NA LATERAL da área, como na documentação da referência: lá a lista é a árvore da
// área, em ordem — a mesma da lateral (conferido no código do motor dela, 17/10/2026). Antes cada tipo tinha a sua ordem
// (a dos componentes, por categoria): o Carousel apontava para AvatarGroup e Gallery, e não para Card e Chart, os vizinhos
// dele na lateral. Com o resumo de cada página, como os da referência; sem resumo, o texto padrão ("Previous page").
const resumoDaPagina = arquivo => fichas.find(f => `${slug(f.name)}.html` === arquivo)?.summary
  ?? patterns.find(x => `${x.slug}.html` === arquivo)?.description
  ?? blocks.find(x => `${x.slug}.html` === arquivo)?.description
  ?? docs.find(d => d.arquivo === arquivo)?.description
  ?? releases.find(r => r.arquivo === arquivo)?.description ?? null;
// A ORDEM DE LEITURA das áreas cuja lateral virou filtro no desenho B (02/11/2026): o anterior e o próximo seguem as páginas
// da área, na ordem da lista dela, e não os itens da lateral (que agora são filtros e âncoras).
const ORDEM_DE_LEITURA = {
  patterns: () => [item("All Patterns", "patterns.html"), ...Object.values(patternsByComponent).flat().map(p => item(p.name, `${p.slug}.html`))],
  blocks: () => [item("All Blocks", "blocks.html"), ...Object.values(blocksByCategory).flat().map(b => item(b.name, `${b.slug}.html`))],
  releases: () => [item("All Releases", "releases.html"), item("Health", "saude.html"), ...releases.map(r => item(r.title, r.arquivo))],
};
const vizinhos = (area, arquivo) => {
  // Um item solto no alto da lateral (o "All Components") entra como ele mesmo. Âncora e filtro (`#…`) não são página.
  const linha = (ORDEM_DE_LEITURA[area] ? ORDEM_DE_LEITURA[area]() : MENUS[area]().flatMap(g => g.items ?? [g])).filter(x => !String(x.id).startsWith("#"));
  const k = linha.findIndex(x => x.id === arquivo);
  const um = x => x ? {name: x.label, href: x.href, summary: resumoDaPagina(x.id)} : null;
  return k < 0 ? {prev: null, next: null} : {prev: um(linha[k - 1]), next: um(linha[k + 1])};
};

// Componente de PÁGINA (hoje só o AppShell) é dono do <main>, do <header> e do <aside> do
// documento. Renderizado dentro de outra página ele duplica os landmarks dela — medido com axe
// em 30/07/2026: main duplicado, complementary aninhado e dois <nav> com o mesmo nome. A
// hipótese de que envolver num <section> neutralizaria o <aside> foi testada no navegador e
// caiu. Então o preview dele vive num DOCUMENTO próprio e entra por <iframe>, que é o que um
// shell precisa. O código continua sendo o componente, sem iframe nenhum.
const embeds = [];
// `chave` nomeia o ARQUIVO e `rotulo` nomeia o iframe. Eram a mesma coisa até 18/08/2026, quando
// o `embed` passou a valer para qualquer exemplo e não só para o primeiro: dois embeds do mesmo
// componente escreviam o mesmo arquivo e um sobrescrevia o outro, calado.
// `alturaFixa` (06/11/2026, ADR-0093): a moldura cresce até o conteúdo dela caber; a que mostra a ROLAGEM de propósito
// (a barra sempre à vista) fica na altura de sempre.
// `tela` (item 55 da prontidão da 1.0, 30/12/2026): o exemplo que é a TELA de um app de computador. A moldura tem 1280 de largura, a
// partir de onde a lateral abre inteira, e encolhe para caber na caixa (`site-b/css/_larga.css`).
function embedPreview(chave, render, rotulo = chave, alvo = null, layoutProprio = false, tituloProprio = false, alturaFixa = false, tela = false) {
  const arquivo = `embeds/${slug(chave)}.html`;
  embeds.push([arquivo, `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${rotulo} preview — Aurea UDS</title>
<link rel="stylesheet" href="../assets/catalog.css">
</head>
<body class="embed-doc">${SPRITE_SLOT}
<!-- A MOLDURA E UM DOCUMENTO, NAO UM FRAGMENTO - e isso custou 12 reprovacoes em 18/08/2026. A
     varredura e o axe cobram page-has-heading-one e landmark-one-main de TODA pagina, e os dois
     estao certos: documento sem titulo e sem conteudo principal nao e pagina. A saida nao foi
     excluir os embeds do gate (cegaria o axe dentro deles) - e o gerador emitir a estrutura.
     O h1 e .sr-only porque a moldura mostra UM componente: titulo visivel competiria com ele.
     layoutProprio existe para quem ja monta os proprios landmarks: a lateral poe o main AO LADO
     do aside, porque aside DENTRO de main e landmark-complementary-is-top-level. -->
${tituloProprio ? "" : `<header><h1 class="sr-only">${rotulo} preview</h1></header>`}
<${layoutProprio ? "div" : "main"} id="root"${layoutProprio || tituloProprio ? "" : ` class="demo-panel" data-panel="preview"`}${alvo ? ` data-componente="${alvo.componente}" data-indice="${alvo.indice}"` : ""}>${
  // `renderToString` e NÃO `renderToStaticMarkup` quando a moldura vai hidratar: o segundo não
  // emite os marcadores de hidratação, e o React 19 reclama de divergência e joga a árvore fora —
  // a prévia piscaria e voltaria ao estático. Sem alvo, segue estático como sempre.
  alvo ? renderToString(h(A.AureaProvider, {spriteUrl: ""}, render()))
       : renderToStaticMarkup(h(A.AureaProvider, {spriteUrl: ""}, render()))
}</${layoutProprio ? "div" : "main"}>${alvo ? `
<!-- O RUNTIME (18/08/2026). Sem ele a prévia é HTML morto: o \`Tooltip\` do trilho existe no
     código, passa no teste, e não abria porque não havia JavaScript. O estático continua sendo o
     piso — este script só ENXERTA por cima, e se falhar a marcação já está na tela. -->
<script src="../assets/${alvo.motor ? "live-motores" : "live"}.js"></script>` : ""}
<script>
// O tema não atravessa documento, e em file:// este iframe é de outra origem — ler o pai seria
// proibido. Então ele PEDE o tema por mensagem, e o catalog.js responde (e reenvia ao trocar).
addEventListener("message", e => { if (!e.data) return; if (e.data.aureaTheme) document.documentElement.dataset.theme = e.data.aureaTheme; if (e.data.aureaBrand !== undefined) { if (e.data.aureaBrand) document.documentElement.dataset.brand = e.data.aureaBrand; else delete document.documentElement.dataset.brand; } });
// Aberta sozinha, numa aba (o "Open full size", item 55), não há página em volta para responder: lê a escolha guardada pelo site.
if (parent === window) try {
  const guardado = localStorage.getItem("aurea-theme"), marca = localStorage.getItem("aurea-brand");
  document.documentElement.dataset.theme = guardado === "dark" || guardado === "light" ? guardado : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  if (marca) document.documentElement.dataset.brand = marca;
} catch (err) {}
parent.postMessage({aureaThemeRequest: 1}, "*");
// A ALTURA DO CONTEÚDO (06/11/2026, ADR-0093). A moldura tinha a altura da caixa, e o que passava dela era cortado: o
// AppShell (366 numa de 270), o BottomNav (405), a abertura de página (668), a lista da Sidebar que rola por dentro. Quem
// mede é a PÁGINA (o catalog.js): fora da tela, este documento nem sabe o próprio tamanho (ao carregar, a altura dele é 0).
// Aqui só se avisa quando algo pode ter mudado: carregou, a fonte chegou, a parte viva acendeu, o tamanho mudou.
(() => {
  const pede = () => parent.postMessage({aureaFrameMeasure: 1}, "*");
  addEventListener("load", pede);
  addEventListener("resize", pede);
  document.fonts.ready.then(pede);
  new ResizeObserver(pede).observe(document.body);
  const raiz = document.getElementById("root");
  if (raiz) {
    new ResizeObserver(pede).observe(raiz);
    new MutationObserver(pede).observe(raiz, {attributes: true, attributeFilter: ["data-ligada"]});
  }
  // A JANELINHA QUE ABRE POR CIMA (o AUR-018, 14/12/2026). O calendário, o menu, a lista do campo de escolha moram num
  // posicionador fora do fluxo (\`.positioner\`): abrir um não muda o tamanho de nada, e a página não ficava sabendo. Sem
  // lugar embaixo, o posicionador vira para CIMA e sai pelo topo da moldura (o dia 6 a −66, numa moldura de 270), onde o
  // clique cai na página. Avisa quando um posicionador entra, sai ou é posto no lugar, uma vez por quadro.
  let quadro = 0;
  const pedeNoQuadro = () => { if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; pede(); }); };
  new MutationObserver(registros => {
    if (registros.some(r => r.type === "childList"
      ? [...r.addedNodes, ...r.removedNodes].some(n => n.nodeType === 1 && (n.matches(".positioner") || n.querySelector(".positioner")))
      : r.target.matches(".positioner"))) pedeNoQuadro();
  }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ["style", "data-side"]});
})();
</script></body>
</html>
`]);
  const moldura = () => h("iframe", {className: "demo-frame", src: `./${arquivo}`, title: `${rotulo} preview`, loading: "lazy",
    ...(alturaFixa ? {"data-altura": "fixa"} : {}), ...(tela ? {"data-tela": "", "data-altura": "conteudo"} : {})});
  // A caixa em volta é do site: é nela que a largura se mede e a sobra se apara.
  return tela ? () => h("div", {className: "tela-de-app"}, moldura()) : moldura;
}

// ── página de UM componente ───────────────────────────────────────────────────
// O QUE A PEÇA PEDE A MAIS (item 80). O motor é do app e fica fora dos pacotes: a página diz o comando no alto, com a versão
// que o `package.json` do pacote montado aceita (copiada à mão, envelhecia; sem ela, o pnpm trazia o motor do mapa numa
// versão que a Aurea não monta).
const PEERS = JSON.parse(readFileSync(daAurea("react", "package.json"), "utf8")).peerDependencies;
const comandoDeInstalar = pacotes => `pnpm add ${pacotes.map(n => {
  if (!PEERS[n]) throw new Error(`A página pede "${n}", que não está nos peerDependencies do @aurea-uds/react`);
  return `"${n}@${PEERS[n].split("||").pop().trim()}"`;
}).join(" ")}`;
const GRAFICO = [["This component needs one more package:", ["recharts"]]];
const DATA = [["This component needs one more package:", ["react-day-picker"]]];
const A_MAIS = {
  Calendar: DATA, DatePicker: DATA, Chart: GRAFICO, ChartLegend: GRAFICO, ChartTooltip: GRAFICO,
  DataGrid: [["This component needs one more package:", ["@tanstack/react-table"]]],
  QRCode: [["This component needs one more package:", ["qr"]]],
  CodeEditor: [["This component needs these packages:", ["codemirror", "@codemirror/state", "@codemirror/view", "@codemirror/language", "@lezer/highlight"]]],
  CodeBlock: [["Code colors, with highlight={highlightCode}, need these packages (plain code needs none):",
    ["@codemirror/language", "@codemirror/legacy-modes", "@lezer/css", "@lezer/highlight", "@lezer/html", "@lezer/javascript", "@lezer/json"]]],
  DependencyGraph: [
    ["The map needs React Flow 12 (version 13 is not supported yet):", ["@xyflow/react"]],
    ["Optional: elkjs for the layered, tree and radial layouts, modern-screenshot for PNG and SVG export, smart-edge for edges that go around nodes:",
      ["elkjs", "modern-screenshot", "@tisoap/react-flow-smart-edge"]],
  ],
};

function componentPage(f, i) {
  const c = content[f.name];
  // starter e conteúdo rico entram pela MESMA porta: um exemplo com render e código. O
  // `note` do starter (portal não renderiza em página estática) vira a lede da demo.
  const bruto = c ? c.examples[0] : starters[f.name];
  const main = {...bruto, description: bruto.description || bruto.note,
    ...(bruto.embed ? {render: embedPreview(f.name, bruto.render, f.name,
      // índice 0: o exemplo principal é `c.examples[0]` — ou, sem arquivo próprio, o de partida (a parte viva acha os dois
      // pelo mesmo caminho, `exemplo()` do `live/vivo.tsx`). Era `null` sem arquivo próprio, e a primeira prévia do
      // AppShell saía parada (bloco 1, 25/10/2026).
      {componente: f.name, indice: 0, motor: COM_MOTOR.has(f.name)},
      bruto.layoutProprio === true, bruto.tituloProprio === true, bruto.alturaFixa === true)} : {}),
    // `width:100%` no involucro não é enfeite: o `.demo-panel` é flex, então um <div> solto
    // entra como item de largura automática, encolhe para zero e o `.chart{width:100%}` de
    // dentro resolve 100% de zero. Medido no navegador em 01/08/2026: a caixa media 0×220 e o
    // desenho vazava para fora dela.
    ...(bruto.prerender ? {render: () => h("div", {style: {width: "100%"},
      dangerouslySetInnerHTML: {__html: preRenderizado[f.name]}})} : {}),
    // A caixa acende com o exemplo ORIGINAL (o `render` do conteúdo, não o pré-desenhado); a moldura acende sozinha.
    vivo: bruto.embed ? null : {componente: f.name, indice: 0}};
  // Variante, tamanho e estado são EIXOS DIFERENTES (DIRECTION.md §5) — juntar os três num
  // rótulo "Variants" era mentira: `lg` não é variante e `hover` não é nem uma coisa nem outra.
  // Eixo declarado que a página não mostra é eixo que ninguém descobre. `variants` e `sizes`
  // têm campo próprio por serem os dois primeiros, não por serem os únicos: o `tone` do Button
  // e o `side` das sobreposições entram por `axes`, e aparecem na mesma linha.
  const axes = [["Variants", f.variants], ["Sizes", f.sizes],
    ...Object.entries(f.axes || {}).map(([k, v]) => [k[0].toUpperCase() + k.slice(1), v]),
    // Pela mesma razão da linha acima: fechado o eixo responsivo em 18 componentes, a ficha
    // passou a declarar QUAIS props aceitam valor por breakpoint — e uma capacidade declarada
    // que a página não mostra é uma capacidade que ninguém descobre. O sufixo diz o que o valor
    // aceita, que é a parte que o nome da prop sozinho não conta.
    ...(f.responsive?.length
      ? [["Responsive", f.responsive.map(pr => `${pr}={{base, viewport|container}}`)]] : []),
    ["States", f.states]]
    .filter(([, v]) => v?.length);
  // plataforma também é chip, com o Status DENTRO dele: o ponto diz o estado, a cápsula
  // mantém a fila alinhada com as outras linhas da Reference.
  const platforms = Object.entries(f.platforms).map(([p, s]) =>
    h("span", {key: p, className: "chip chip-status"},
      h(A.Status, {tone: s === "planned" ? "offline" : s === "n-a" ? "neutral" : "online"}, `${p}: ${s}`)));
  const usa = f.related.components || [];
  const resumoDe = nome => fichas.find(x => x.name === nome)?.summary || null;
  const exemplos = c ? c.examples.slice(1) : (starters[f.name]?.examples || []);
  const fonte = f.source?.react ? f.source.react.split("#")[0] : null;
  return itemPage({
    title: f.name, lede: c?.description || f.summary,
    // As pílulas de atalho da referência, com o que a Aurea tem: o código do componente e o CSS dele.
    pills: [...(fonte ? [["Source", "code", `${REPO}/blob/main/${fonte}`]] : []),
      ["Styles source", "paint-brush", `${REPO}/blob/main/packages/core/src/aurea.css`]],
    demo: main,
    // O starter também pode declarar o import: módulos de motor opcional moram em subpath próprio
    // desde a Fase 9, e a página tem de ensinar o import que funciona, não o do barril — que para
    // eles não existe.
    imports: c?.install || bruto.install || importDe(f.name),
    instalar: (A_MAIS[f.name] || []).map(([texto, pacotes]) => [texto, comandoDeInstalar(pacotes)]),
    points: c?.features || [],
    related: usa.map(rc => [rc, fichas.some(x => x.name === rc) ? `./${slug(rc)}.html` : null, resumoDe(rc)]),
    extras: [
      exemplos.length ? {id: "examples", label: "Examples",
        toc: exemplos.map(ex => ({id: slug(ex.title), label: ex.title, sub: true})),
        node: h("section", {className: "block", id: "examples"}, h("h2", null, "Examples"),
          ...exemplos.map((ex, n) => h("div", {className: "example", key: n, id: slug(ex.title)},
            h("h3", null, ex.title), ex.description ? h("p", {className: "demo-lede"}, ex.description) : null,
            // `embed` deixou de ser privilégio do primeiro exemplo (18/08/2026): componente que
            // mede a própria altura em `100vh` — a lateral é o caso — só se enxerga numa moldura
            // com viewport PRÓPRIA. Espremido num painel de demo ele era recortado.
            demoBlock(ex.embed
              ? embedPreview(`${f.name}-${slug(ex.title)}`, ex.render, `${f.name} — ${ex.title}`,
                  // `n` é o índice DENTRO de `slice(1)`, então o índice real é `n + 1`
                  {componente: f.name, indice: n + 1, motor: COM_MOTOR.has(f.name)}, ex.layoutProprio === true,
                  ex.tituloProprio === true, ex.alturaFixa === true)
              : ex.render, ex.code, undefined, ex.embed ? null : {componente: f.name, indice: n + 1}))))} : null,
      // A "Reference" da Aurea, no nome e no lugar da referência ("Styling Reference"): os eixos, a
      // acessibilidade, os tokens e as plataformas. Toda linha é uma fila de chips do MESMO tamanho.
      {id: "styling", label: "Styling Reference",
        node: h("section", {className: "block", id: "styling"}, h("h2", null, "Styling Reference"),
          h("dl", {className: "facts"},
            ...axes.map(([label, values]) => h(Fragment, {key: label},
              h("dt", null, label), h("dd", null, h("div", {style: row}, ...values.map(chip))))),
            h("dt", {key: "a"}, "A11y"), h("dd", {key: "ad"}, h("div", {style: row},
              chip(f.a11y.role ? `role="${f.a11y.role}"` : "native semantics"),
              ...(f.a11y.keyboard || []).map(chip))),
            f.tokens.length ? h(Fragment, {key: "t"}, h("dt", null, "Tokens"), h("dd", null, h("div", {style: row}, ...f.tokens.map(chip)))) : null,
            h("dt", {key: "p"}, "Platforms"), h("dd", {key: "pd"}, h("div", {style: row}, ...platforms))))},
      // ~~A tabela é o componente Table~~ → a `DataGrid` (S-02, 05/11/2026).
      f.props?.length ? {id: "api", label: "API Reference",
        node: h("section", {className: "block", id: "api"}, h("h2", null, "API Reference"),
          gradeDoSite({label: `${f.name} props`, cabecalho: ["Prop", "Type", "Default", "Description"],
            linhas: f.props.map(pr => [h("code", {className: "chip"}, pr.name),
              h("code", {style: {fontSize: "var(--text-xs)", color: "var(--muted-foreground)"}}, pr.type),
              h("code", {style: {fontSize: "var(--text-xs)", color: "var(--subtle-foreground)"}}, pr.default || "—"),
              pr.description])}))} : null,
    ],
    ...vizinhos(f.kind === "hook" ? "hooks" : "components", `${slug(f.name)}.html`),
    markdown: paraMarkdown({title: f.name, lede: c?.description || f.summary,
      imports: c?.install || bruto.install || importDe(f.name),
      instalar: (A_MAIS[f.name] || []).map(([texto, pacotes]) => [texto, comandoDeInstalar(pacotes)]),
      demo: main, points: c?.features || [], exemplos, props: f.props || []}),
  });
}

// ── "All Components" (components.html) ───────────────────────────────────────
// Como o catálogo da referência: grupos por categoria, grade de 3, o nome embaixo. O cartão mostra
// o COMPONENTE DE VERDADE, parado (elemento nosso, ADR-0067), e não uma foto: renderizado aqui, com
// `inert` (nada recebe foco nem clique) e escondido do leitor de tela — quem lê ouve o nome do link.
// O link cobre o cartão inteiro por um pseudo-elemento: botão de verdade dentro de um <a> seria HTML
// inválido, e é por isso que a prévia não mora DENTRO do link.
// Sem retrato parado (ficam com o ícone): o editor e o gráfico do celular só desenham depois de medir a tela.
const SEM_RETRATO = {web: new Set(["CodeEditor"]), nativo: new Set(["Chart"])};
const LARGURA_DO_RETRATO = {AppShell: "tela", Sidebar: "tela", Gallery: "largo"};
function previaDoCartao(f) {
  if (SEM_RETRATO.web.has(f.name)) return null;
  const c = content[f.name];
  const bruto = c ? c.examples[0] : starters[f.name];
  if (bruto?.prerender && preRenderizado[f.name]) return preRenderizado[f.name];
  if (!bruto?.render) return null;
  const html = renderToStaticMarkup(h(A.AureaProvider, {spriteUrl: ""}, bruto.render()), {identifierPrefix: `card-${slug(f.name)}-`});
  // A PEÇA QUE PEDE DOCUMENTO PRÓPRIO também aparece no cartão (V27-59; eram dez só com o ícone). Aqui ela é um retrato
  // parado e escondido: sai sem os `id`, e o que é marco de página (`<main>`) vira caixa, para a página não ter dois.
  return bruto.embed ? semMarcos(html) : html;
}
// O retrato é parado, então o link dele não leva a lugar nenhum: os caminhos de página embutida (`../`) saem, senão a
// lista de componentes publica links quebrados (achado pela prova dos links, leva 8).
const semMarcos = html => html.replace(/<(\/?)main\b/g, "<$1div")
  .replace(/\s(id|for|aria-labelledby|aria-describedby|aria-controls|aria-activedescendant|name|list|form)="[^"]*"/g, "")
  .replace(/\shref="\.\.\/[^"]*"/g, "");
// O retrato da peça do celular: o MESMO desenho da página dela, nos dois temas, parado. Sem nada desenhado (a folha que só
// abre por cima), o cartão fica com o ícone.
function previaNativaDoCartao(nome) {
  if (!nativo.conteudo[nome] || SEM_RETRATO.nativo.has(nome)) return null;
  const temas = ["light", "dark"].map(tema => [tema, semMarcos(nativo.desenhar(nome, 0, tema).html)]);
  return temas.map(([tema, html]) => `<div class="nativo-tema" data-nativo-tema="${tema}">${html}</div>`).join("");
}
// O SITE B (aprovado pela bancada em 01/11/2026): a página no desenho B — o palco com a busca, a chave Grade | Lista e as
// três peças que flutuam; a contagem; as famílias numeradas, cada uma com o ladrilho na cor da categoria e no máximo
// quatro cartões até o "Show all"; e a lateral no padrão da Docs, com as famílias (`menuComponentes`). O cartão é o `Card` clicável que SOBE
// (`lift`, o item 7) com a prévia torta (efeito do site, o "torto" do item 7); a prévia continua a peça de verdade,
// parada. A busca, a lista e o "Show all" são o `catalog.js` (sem ele, tudo aparece, em grade).
const COR_DA_FAMILIA = ["blue", "orange", "green", "pink", "teal", "red"];
const ICONE_DA_FAMILIA = {Buttons: "cursor-click", Collections: "list-bullets", Colors: "palette", Controls: "toggle-left",
  "Data Display": "table", "Date and Time": "calendar-blank", Feedback: "bell", Forms: "textbox", Layout: "layout", Media: "image",
  Navigation: "compass", Overlays: "stack", Pickers: "caret-circle-down", Typography: "text-aa", Utilities: "brackets-curly",
  "AI & Agents": "robot", Code: "code", Communication: "chat-circle"};
const PRIMEIROS = 4;
// A cor e o ícone de uma família são os MESMOS na web e no nativo: a cor sai da posição dela na lista da web.
const corDaFamilia = cat => COR_DA_FAMILIA[Math.max(0, cats.indexOf(cat)) % COR_DA_FAMILIA.length];
const familiaB = (cat, n, itens) => ({cat, n, num: String(n + 1).padStart(2, "0"), slug: slug(cat), cor: corDaFamilia(cat),
  icone: ICONE_DA_FAMILIA[cat] || "cube", itens});
// O item de cada lado: o nome, o endereço, a prévia (a peça de verdade, parada) e o ícone da ficha.
const itemWeb = f => ({name: f.name, kind: f.kind, href: `./${slug(f.name)}.html`, icon: f.icon, previa: () => previaDoCartao(f)});
const familiasB = () => familiasDeComponentes.map((cat, n) => familiaB(cat, n, byCat[cat].filter(f => f.kind !== "hook").map(itemWeb)));
// O NATIVO (o Victor, 01/11/2026: "e o nativo?"): as peças do pacote nativo nas famílias da ficha de cada uma, na ordem
// da web; peça sem ficha cai em "Utilities".
const familiasNativasB = () => {
  const por = {};
  for (const n of nativos) {
    const ficha = todasAsFichas.find(f => f.name === n);
    (por[ficha?.category || "Utilities"] ??= []).push({name: n, href: `./${paginaNativa(n)}`, icon: ficha?.icon, previa: () => previaNativaDoCartao(n)});
  }
  return CAT_ORDER.filter(c => por[c]).map((cat, n) => familiaB(cat, n, por[cat]));
};
function componentsIndex(lado = "web") {
  const nativo = lado === "native";
  const fams = nativo ? familiasNativasB() : familiasB(), total = fams.reduce((t, f) => t + f.itens.length, 0);
  const palco = h("section", {className: "intro-palco cat-palco", "aria-labelledby": "cat-h1", "data-palco": ""},
    h("div", {className: "intro-palco-texto cat-palco-texto"},
      h("span", {className: "intro-trilha"}, "Components ", h("span", {"aria-hidden": "true"}, "/"), " ", h("b", null, nativo ? "Native" : "Web")),
      h("h1", {className: "intro-h1", id: "cat-h1"}, "All Components"),
      h("p", {className: "intro-lede"}, nativo
        ? `Every one of the ${total} pieces of @aurea-uds/native, the React Native package — each page runs it through react-native-web.`
        : `Explore the full list of ${total} components, rendered with the Aurea components themselves.`),
      h("div", {className: "cat-busca"},
        h(A.SearchField, {size: "lg", className: "cat-campo", "aria-label": "Find a component", placeholder: "Find a component, like “tab”",
          "data-cat-busca": "", autoComplete: "off"}),
        // A chave Grade | Lista: a pele da "SegmentedControl" (lg, sem o fio) com botões de ligar — a página não hidrata a
        // peça (ela carrega só o "search.js"), e o grupo de dois botões com "aria-pressed" funciona sem React.
        h("div", {className: "cat-vista", "data-cat-vista": ""}, h("span", {className: "segmented segmented-lg", "data-segment-style": "emphasis",
          role: "group", "aria-label": "View"},
          h("button", {type: "button", className: "active", "aria-pressed": "true"}, h(A.Icon, {name: "squares-four"}), "Grid"),
          h("button", {type: "button", "aria-pressed": "false"}, h(A.Icon, {name: "list-bullets"}), "List"))))),
    h("div", {className: "intro-pecas cat-pecas", "aria-hidden": "true"},
      h("div", {className: "intro-peca cat-peca-1", "data-fundo": "1.2"}, h("div", {className: "intro-boia"},
        h("span", {className: "cat-numerao"}, h("b", null, total), "pieces"))),
      h("div", {className: "intro-peca cat-peca-2", "data-fundo": "1.6"}, h("div", {className: "intro-boia"},
        h(A.Card, {className: "intro-cartao intro-cartao-capsula cat-capsula"},
          h("span", {className: "cat-chave", inert: true}, h(A.Switch, {label: "Live", labelHidden: true, defaultChecked: true, tabIndex: -1})), "Live"))),
      h("div", {className: "intro-peca cat-peca-3", "data-fundo": "0.9"}, h("div", {className: "intro-boia"},
        h(A.Card, {className: "intro-cartao intro-cartao-capsula cat-capsula"},
          h("span", {className: "cat-visto"}, h(A.Icon, {name: "check", size: "sm"})), `${fams.length} families`)))));
  const cartao = (f, fam, k) => {
    const previa = f.previa(), selo = nativo ? null : seloDe(f.name);
    return h(A.Card, {key: f.name, variant: "interactive", lift: true, render: h("div"), className: "cat-cartao",
      "data-cat-item": "", "data-nome": f.name.toLowerCase(), "data-mais": k >= PRIMEIROS ? "" : undefined},
      h("div", {className: "cat-previa", "aria-hidden": "true"},
        // O miolo tem largura fixa, e o `site-b/js/cartoes.js` o centra e encolhe até a peça caber inteira (V27-59).
        previa ? h("div", {className: "cat-previa-torta", inert: true}, h("div", {className: "cat-previa-miolo",
          "data-largo": LARGURA_DO_RETRATO[f.name], dangerouslySetInnerHTML: {__html: previa}}))
          : h("div", {className: "cat-previa-torta cat-previa-icone"}, h(A.Icon, {name: f.icon || "cube", size: "xl"}))),
      h("span", {className: "cat-ini", "data-cor": fam.cor, "aria-hidden": "true"}, f.name.slice(0, 1)),
      h("a", {className: "cat-nome", href: f.href}, ...partido(h, f.name)),
      h("span", {className: "cat-da-familia"}, fam.cat),
      selo ? h(A.Badge, {size: "xs", tone: selo === "New" ? "brand" : "neutral"}, selo) : null,
      h(A.Icon, {name: "arrow-right", size: "sm", className: "cat-seta"}));
  };
  const node = h("div", {className: "cat-b", "data-catalogo": "", "data-vista": "grid"},
    palco,
    h("p", {className: "cat-conta", role: "status"}, "Showing ", h("b", {"data-cat-mostrando": ""}, total), ` of ${total}`),
    ...fams.map(fam => h("section", {key: fam.cat, className: "cat-familia", id: `fam-${fam.slug}`, "data-familia": fam.slug, "aria-labelledby": `fam-${fam.slug}-h`},
      h("div", {className: "cat-familia-topo"},
        h("span", {className: "cat-familia-num"}, fam.num),
        blocoDeTile(fam.icone, fam.cor, "cat-familia-tile"),
        h("h2", {id: `fam-${fam.slug}-h`}, fam.cat),
        h("span", {className: "cat-familia-conta"}, `${fam.itens.length} component${fam.itens.length > 1 ? "s" : ""}`)),
      h("div", {className: "cat-cartoes"}, ...fam.itens.map((f, k) => cartao(f, fam, k))),
      fam.itens.length > PRIMEIROS ? h("div", {className: "cat-mais"},
        h(A.Button, {variant: "tertiary", size: "lg", type: "button", trailingIcon: "caret-down", "data-cat-mais": "", "aria-expanded": "false"},
          `Show all ${fam.itens.length}`)) : null)),
    // O VAZIO da busca: a moldura do nativo (`framed`, o item 9) e o título maior do site (o B do item 9).
    h("div", {className: "card cat-vazio", "data-cat-vazio": "", hidden: true},
      h(A.EmptyState, {framed: true, icon: "magnifying-glass", titleAs: "h2", title: h("span", {"data-cat-vazio-titulo": ""}, "No component found"),
        description: "Try a shorter word, or look through the families on the left.",
        action: h(A.Button, {variant: "primary", type: "button", "data-cat-limpar": ""}, "Clear the search")})));
  return {node, toc: []};
}

// ── A área "Getting Started" (lote U, SITE-03) ───────────────────────────────
// As páginas da área, na ORDEM do menu da referência (o `meta.json` dela, ramo `v3`, lido em 18/10/2026): Overview e
// Handbook. Decisões do Victor (18/10/2026): entram as que a Aurea tem de verdade, mais Showcase e Roadmap (construídos
// neste lote), e quatro páginas só da Aurea no fim do Handbook (Density, Icons, RTL, Accessibility). CLI, MCP e Figma
// ficam fora (a Aurea não tem). O grupo "UI for Agents" entra com o SITE-06, que faz o `llms.txt`.
// Cada página é um arquivo de texto em `content/docs/` (o leitor, `docs-markdown.mjs`). A primeira continua no
// `getting-started.html` — o endereço que o botão "Get started" do Início e quem já tem o link usam.
const DOCS = [
  {id: "overview", label: "Overview", paginas: ["introduction", "quick-start", "design-principles", "frameworks", "showcase", "roadmap", "versioning", "migration"]},
  {id: "handbook", label: "Handbook", paginas: ["colors", "theming", "dark-mode", "styling", "animation", "composition",
    "density", "icons", "rtl", "accessibility"]},
  // UI for Agents (SITE-06): sem o "MCP Server", que ainda não existe (decisão do Victor, 17/10/2026).
  {id: "agents", label: "UI for Agents", paginas: ["llms-txt", "agent-skills", "agents-md"]},
];
// O TEXTO DO "COPY PROMPT" (SITE-06): o da referência, na forma (instruções que o próprio assistente executa), com o que
// a Aurea tem — a skill e o `llms.txt`; sem o servidor MCP, que ainda não existe. `{base}` é o endereço do site, que a
// cola do navegador põe na hora.
const PROMPT_DE_CONFIGURACAO = `These are the official instructions from Aurea UDS to set up an AI development environment for building interfaces with Aurea: \`@aurea-uds/react\` on the web and \`@aurea-uds/native\` on React Native.

Complete the following steps yourself by running the commands directly. Do not ask the user to run them.

## 1. Install the Aurea skill

\`\`\`bash
npx skills add victor1mor/aurea-uds
\`\`\`

The installer finds your agent and puts the skill where it reads skills from.

## 2. Read the documentation index

Fetch {base}llms.txt. It lists every page of the documentation, each one as Markdown. Read the pages you need before writing code. The whole documentation in one file is {base}llms-full.txt.

## 3. Ask before installing packages

Ask whether the app is for the web or for React Native. The two have different packages and different component lists.
`;
const docsDir = join(contentDir, "docs");
// As razões de contraste que os guias declaram: o `{{medida:nome}}` sai dos tokens e do core de hoje (item 87).
const medidas = medidasDeContraste(JSON.parse(readFileSync(daAurea("tokens", "src", "aurea.tokens.json"), "utf8")),
  readFileSync(daAurea("core", "dist", "aurea.css"), "utf8"));
const arquivoDoDoc = nome => nome === "introduction" ? "getting-started.html" : `docs-${nome}.html`;
const docs = DOCS.flatMap(g => g.paginas).map(nome => {
  const caminho = join(docsDir, `${nome}.md`);
  if (!existsSync(caminho)) throw new Error(`a área Getting Started lista "${nome}", e não existe content/docs/${nome}.md`);
  // O código das páginas de guia é o mesmo arquivo inteiro dos exemplos (AUR-010, a auditoria da Codex, 10/12/2026): o
  // bloco `tsx` que é só JSX ganha o import de cada peça pela porta dela e a função — na caixa e no "Copy Markdown".
  const texto = medidas.noTexto(readFileSync(caminho, "utf8")).replace(/^```(tsx|ts)\n([\s\S]*?)^```/gm,
    (todo, lingua, corpo) => `\`\`\`${lingua}\n${arquivoInteiro(corpo.replace(/\n$/, ""), /@aurea-uds\/native|from "react-native"/.test(corpo) ? "@aurea-uds/native" : "@aurea-uds/react")}\n\`\`\``);
  return {nome, arquivo: arquivoDoDoc(nome), texto, ...lerDoc(texto, `content/docs/${nome}.md`)};
});
// Arquivo na pasta que o menu não lista é página que ninguém acha — e que a contagem não vê.
for (const f of readdirSync(docsDir).filter(f => f.endsWith(".md"))) {
  if (!docs.some(d => `${d.nome}.md` === f)) throw new Error(`content/docs/${f} existe e não está no menu (DOCS)`);
}

// Os EXEMPLOS VIVOS das páginas (`::: demo <id>`): o que o texto não sabe desenhar. O código que o leitor vê é o bloco
// que vem logo depois da diretiva, no próprio texto — aqui mora só o desenho.
// Um painel com o seu próprio tema, marca ou densidade: o atributo na própria caixa, como a página "Theming" ensina. O
// fundo é o da página daquele tema (sem ele a caixa mostraria o fundo da página de fora).
const painelComAtributos = (attrs, rotulo, ...filhos) => h("div", {...attrs, key: rotulo,
  style: {background: "var(--background)", color: "var(--foreground)", padding: "var(--space-4)", borderRadius: "var(--radius-card)"}},
  h(A.Stack, {gap: "tight"}, h(A.Text, {type: "body-sm", tone: "muted"}, rotulo), ...filhos));
const amostras = (titulo, tokens) => h(A.Cluster, {gap: "normal", key: titulo, align: "center"},
  h(A.Text, {type: "body-sm", weight: "semibold"}, titulo),
  ...tokens.map(t => h(A.Cluster, {key: t, gap: "tight"},
    h(A.ColorSwatch, {color: `var(${t})`, label: t, size: "sm"}), h(A.Code, null, t))));
const DEMOS_DOCS = {
  "first-button": () => h(A.Button, {variant: "primary"}, "Save"),
  // Colors: as cores de cada papel, no tema da página (a amostra muda quando o tema muda). Cabe na caixa sem rolar
  // (ADR-0002): as categorias ficam na tabela da página e na do `Badge`.
  "color-roles": () => h(A.Stack, {gap: "normal"},
    amostras("Accent", ["--primary", "--primary-foreground", "--link"]),
    amostras("Neutrals", ["--background", "--card", "--secondary"]),
    amostras("Fills", ["--fill-1", "--fill-2", "--fill-3"]),
    amostras("Status", ["--success", "--warning", "--destructive", "--info"]),
    amostras("On the page", ["--success-400", "--warning-400", "--danger-400", "--info-400"])),
  // Theming: os três eixos, cada painel com o seu atributo.
  "theme-axes": () => h(A.Cluster, {gap: "normal", align: "start"},
    ...[[{"data-theme": "light"}, 'data-theme="light"'], [{"data-theme": "dark"}, 'data-theme="dark"'],
      [{"data-theme": "dark", "data-density": "compact"}, 'data-density="compact"'],
      [{"data-theme": "dark", "data-brand": "ember"}, 'data-brand="ember"']].map(([attrs, rotulo]) =>
      // Dois botões, e não um selo primário: o selo escreve com o amarelo, e a exceção do amarelo como letra no claro
      // (ADR-0073) vale para a página no claro — num painel claro dentro da página escura, o axe o reprova (medido).
      painelComAtributos(attrs, rotulo, h(A.Cluster, {gap: "tight"}, h(A.Button, {variant: "primary"}, "Save"),
        h(A.Button, null, "Cancel"))))),
  // Dark Mode: os dois modos do `ThemeToggle`.
  "theme-toggle": () => h(A.Cluster, {gap: "loose"}, h(A.ThemeToggle), h(A.ThemeToggle, {mode: "light-dark-system"})),
  // Density: a mesma dupla nas três densidades.
  // Uma linha por densidade, para a caixa não rolar (ADR-0002).
  "density-scale": () => h(A.Stack, {gap: "tight"},
    ...["compact", "comfortable", "spacious"].map(d => h(A.Cluster, {key: d, gap: "normal", wrap: false, "data-density": d},
      h(A.Code, null, d), h(A.Button, {variant: "primary"}, "Save"), h(A.Input, {placeholder: "Name", "aria-label": `Name (${d})`})))),
  // Styling: os dois eixos do botão e o atalho `variant`.
  "styling-tone-appearance": () => h(A.Cluster, null,
    h(A.Button, {variant: "primary"}, "Save"), h(A.Button, {appearance: "outline", tone: "success"}, "Approve"),
    h(A.Button, {appearance: "soft", tone: "danger"}, "Delete"), h(A.Button, {appearance: "ghost", size: "sm"}, "Cancel")),
  // Composition: as partes do cartão.
  "composition-card-parts": () => h(A.Card, null,
    h(A.Card.Header, null, h(A.Card.Title, null, "Weekly report"), h(A.Card.Description, null, "Sent every Monday at 9:00.")),
    h(A.Card.Content, null, "12 people receive it."),
    h(A.Card.Footer, null, h(A.Button, {variant: "primary"}, "Edit"), h(A.Button, null, "Pause"))),
  // Icons: a forma normal e a cheia.
  "icons-regular-fill": () => h(A.Cluster, null,
    h(A.Icon, {name: "house"}), h(A.Icon, {name: "house", weight: "fill"}),
    h(A.Icon, {name: "bell", size: "lg"}), h(A.Icon, {name: "bell", size: "lg", weight: "fill"})),
  // RTL: a mesma linha do tempo, espelhada só dentro da caixa.
  "rtl-timeline": () => h("div", {dir: "rtl"}, h(A.Timeline, {items: [
    {title: "Created", description: "Draft opened", time: "10:02"}, {title: "Reviewed", time: "11:40"}]})),
};

// O texto do meio da linha, com as peças da Aurea: o link é o `Link` (o de fora, com a setinha e a aba nova).
// O negrito também é lido por dentro: `**`Button`**` (o nome de uma peça, em negrito) sairia com as crases à mostra.
const pedacos = (lista, chave) => lista.map((p, n) => p.strong !== undefined ? h("strong", {key: `${chave}${n}`}, ...pedacos(lerLinha(p.strong, "negrito"), `${chave}${n}s`))
  : p.code !== undefined ? h("code", {key: `${chave}${n}`}, p.code)
  : p.link !== undefined ? h(A.Link, {key: `${chave}${n}`, href: p.href, ...(/^https?:/.test(p.href) ? {external: true, ...NOVA_ABA} : {})}, p.link)
  : p.t);

// AS QUATRO ABAS DE INSTALAR (o 3-A, bloco 1 — 23/10/2026): um bloco de código que é UMA linha `pnpm add …` vira o mesmo
// comando nos quatro gerenciadores, na ordem e na forma da referência (`npm i`, `pnpm add`, `yarn add`, `bun add`). `-D`
// vale nos quatro.
function comandosDePacote(codigo) {
  const m = /^pnpm add (.+)$/.exec(codigo.trim());
  if (!m || codigo.trim().includes("\n")) return null;
  return [["npm", `npm i ${m[1]}`], ["pnpm", `pnpm add ${m[1]}`], ["yarn", `yarn add ${m[1]}`], ["bun", `bun add ${m[1]}`]]
    .map(([label, code]) => ({label, code}));
}
// `area`: a lateral e o anterior/próximo (a Getting Started, ou a Releases para as notas de versão); `sobTitulo`: o que vem
// logo abaixo da descrição (a data da nota); `markdown`: o texto do "Copy Markdown", quando não é o do arquivo puro.
function docPage(doc, {area = "start", sobTitulo = null, markdown = null} = {}) {
  const {blocos} = doc;
  const toc = blocos.filter(b => b.tipo === "h2" || b.tipo === "h3")
    .map(b => ({id: b.id, label: b.rotulo, ...(b.tipo === "h3" ? {sub: true} : {})}));
  const filhos = [];
  // A tabela é o `Table` da Aurea, e não a tabela crua do `Prose`: a crua não rola, e a 375 três páginas rolavam para o
  // lado (medido). O `Table` rola dentro da própria caixa, que é uma região com nome — a legenda. O nome sai do título
  // da seção; duas tabelas na mesma seção ganham número, porque região com nome repetido é landmark repetido (axe).
  let secao = doc.title;
  const legendas = new Map();
  for (let n = 0; n < blocos.length; n++) {
    const b = blocos[n];
    if (b.tipo === "h2" || b.tipo === "h3") secao = b.rotulo;
    if (b.tipo === "h2" || b.tipo === "h3") filhos.push(h(b.tipo, {key: n, id: b.id}, ...pedacos(b.texto, "t")));
    else if (b.tipo === "p") filhos.push(h("p", {key: n}, ...pedacos(b.texto, "t")));
    else if (b.tipo === "ul" || b.tipo === "ol") filhos.push(h(b.tipo, {key: n, ...(b.inicio ? {start: b.inicio} : {})}, ...b.itens.map((it, k) => h("li", {key: k}, ...pedacos(it, "t")))));
    // O `pnpm add …` sozinho vira as quatro abas (npm primeiro, como a referência — o 3-A): o texto escreve um comando, e
    // a página mostra o dos quatro gerenciadores.
    else if (b.tipo === "codigo" && comandosDePacote(b.codigo)) filhos.push(h(A.CodeBlock, {key: n, language: "bash", copyable: true,
      highlight: highlightCode, tabs: comandosDePacote(b.codigo)}));
    else if (b.tipo === "codigo") filhos.push(h(A.CodeBlock, {key: n, language: b.lingua, copyable: true, highlight: highlightCode,
      filename: nomeDoBloco(b.lingua), lineNumbers: b.codigo.split("\n").length >= LINHAS_PARA_NUMERO}, b.codigo));
    else if (b.tipo === "tabela") {
      const vez = (legendas.get(secao) || 0) + 1;
      legendas.set(secao, vez);
      // A `DataGrid` (S-02, 05/11/2026): o nome da tabela é o `label` (o leitor de tela ouve; não aparece).
      filhos.push(gradeDoSite({key: n, label: vez === 1 ? secao : `${secao} (${vez})`,
        cabecalho: b.cabecalho.map((c) => renderToStaticMarkup(h(Fragment, null, ...pedacos(c, "t"))).replace(/<[^>]+>/g, "")),
        linhas: b.linhas.map((l) => l.map((c) => pedacos(c, "t")))}));
    }
    else if (b.tipo === "demo") {
      const desenho = DEMOS_DOCS[b.id];
      if (!desenho) throw new Error(`content/docs/${doc.nome}.md: "::: demo ${b.id}" não tem desenho em DEMOS_DOCS`);
      // O bloco de código logo depois é o código DESTE exemplo: vira a aba "Code" da caixa, e não sai repetido embaixo.
      const codigo = blocos[n + 1]?.tipo === "codigo" ? blocos[++n].codigo : null;
      filhos.push(h(Fragment, {key: n}, demoBlock(desenho, codigo)));
    }
  }
  const {prev, next} = vizinhos(area, doc.arquivo);
  const node = h(Fragment, null,
    cabecaDaPagina(doc.title, doc.description, [], PAGINAS_COM_PROMPT.has(doc.arquivo)),
    sobTitulo,
    h(A.Prose, null, ...filhos),
    anteriorProximo(prev, next),
    textoParaCopiar(markdown ?? paraTexto(doc.texto)));
  return {node, toc};
}

// ── A INTRODUCTION DO SITE B (aprovada em 26/10/2026; "eu quero idêntico", 30/10/2026) ─────────────────────────────
// A página no desenho aprovado, com as peças da Aurea e as cores de hoje: a abertura num palco com quatro peças que
// flutuam, e cada seção com o número e a frase de título, em cartões. O texto é o do `introduction.md` (o "Copy
// Markdown" continua copiando o arquivo); a página só o arruma como o desenho.
const luminanciaRelativa = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrasteEntre = (a, b) => { const [x, y] = [luminanciaRelativa(a), luminanciaRelativa(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// O número da peça "Text" da abertura é medido nos tokens de hoje (o texto sobre o fundo, nos dois temas).
const razaoDoTexto = tema => contrasteEntre(hexDoToken(tokensDoc.theme[tema].foreground), hexDoToken(tokensDoc.theme[tema].background)).toFixed(2);
const linhaMd = (texto, chave) => pedacos(lerLinha(texto, "introdução"), chave);
const blocoDeTile = (icone, cor, extra = "", tamanho) => h("span", {className: `intro-tile ${extra}`.trim(), "data-cor": cor}, h(A.Icon, {name: icone, size: tamanho}));
const secaoB = (id, num, olho, titulo, ...filhos) => h("section", {className: "intro-sec", id, key: id},
  h("p", {className: "intro-olho"}, `${num} · ${olho}`), h("h2", {className: "intro-h2"}, titulo), ...filhos);
function introducaoB(doc) {
  const toc = [{id: "why", label: "Why Aurea?"}, {id: "identity", label: "The identity"}, {id: "packages", label: "The packages"},
    {id: "faq", label: "FAQ"}, {id: "involved", label: "Get involved"}];
  const motivos = [
    ["Readable first.", "eye", "blue", "Contrast is measured by tests in both themes, focus is always visible, and buttons and fields are at least 44px tall on touch screens. Text uses Inter, titles use Sora, and code uses IBM Plex Mono."],
    ["One look, two platforms.", "devices", "orange", "The web and the native packages share the same tokens. A button on a phone and a button in a browser have the same color, shape and spacing."],
    ["Every value is a token.", "hexagon", "green", "Color, radius, type and space come from tokens in the DTCG format, and the components read their values from them."],
    ["Two themes, three densities.", "moon", "pink", "Light and dark are equal citizens. Each one comes in compact, comfortable and spacious."],
    ["Typed.", "code", "teal", "The React and React Native packages ship TypeScript types. On the web, even icon names are checked by the compiler."],
    ["Light to import.", "package", "red", "The web package is ESM. Components with a heavy engine (charts, data grid, code editor, calendar, QR code, dependency graph) live in their own entry points, with optional peer dependencies, so importing a `Button` never pulls them in."],
  ];
  const pacotes = [
    ["@aurea-uds/react", "The React components, typed."],
    ["@aurea-uds/core", "The CSS (tokens and components) and a small plain-JavaScript behavior layer."],
    ["@aurea-uds/fonts", "Inter, Sora and IBM Plex Mono for the web, and the files for React Native."],
    ["@aurea-uds/icons", "The Phosphor icon sprite."],
    ["@aurea-uds/tokens", "The tokens in DTCG format, as CSS, JSON and a native module."],
    ["@aurea-uds/native", "The React Native components."],
    ["@aurea-uds/contracts", "The contract and the API surface of every component."],
  ];
  const coresDosPacotes = ["blue", "orange", "green", "pink", "teal", "red", "blue"];
  const perguntas = [
    ["Is Aurea free?", "Yes. It is open source under the Apache License 2.0, free for everyone. The fonts are under the SIL Open Font License 1.1 and the icons under MIT."],
    ["Is it stable?", "Aurea is still in `0.x`. A minor release can break the API, and every break is written in the changelog. The road to `1.0` is on the [Roadmap](./docs-roadmap.html)."],
    ["Can I use it without React?", "Yes. Install `@aurea-uds/core` and `@aurea-uds/fonts` and use the CSS classes in plain HTML. See [Frameworks](./docs-frameworks.html)."],
    ["Does it work with Server Components?", "Yes. The main entry point can be imported from a Server Component, and the interactive modules carry `\"use client\"` themselves. Two proof apps, one with Server Components and one client-only, are built on every check."],
    ["Is React Native the same package?", "No. `@aurea-uds/native` is a separate package with its own list of components and its own dependencies. It is not the web list with fewer items."],
    ["What language are the built-in texts in?", "English by default. A Portuguese table ships with the packages, and any single sentence can be replaced through the provider."],
  ];
  const ajuda = [
    ["Questions, requests and bugs", "chat-circle", "blue", `${REPO}/issues`, "Open an issue. Every issue is read; what makes sense joins the queue, with no promised date."],
    ["Contributing", "git-pull-request", "green", `${REPO}/blob/main/CONTRIBUTING.md`, "Read CONTRIBUTING.md before the first pull request."],
    ["Security", "shield-check", "red", `${REPO}/blob/main/SECURITY.md`, "Follow SECURITY.md and do not open a public issue."],
  ];
  const {next} = vizinhos("start", doc.arquivo);
  // A ABERTURA: o palco (a cor do cartão, canto 22) com o texto à esquerda e as quatro peças à direita, que flutuam
  // devagar e seguem o ponteiro (o `catalog.js`; parado para quem pede menos movimento).
  const abertura = h("section", {className: "intro-palco", "aria-labelledby": "intro-h1", "data-palco": ""},
    h("div", {className: "intro-palco-texto"},
      h("span", {className: "intro-trilha"}, "Getting Started ", h("span", {"aria-hidden": "true"}, "/"), " ", h("b", null, "Overview")),
      h("h1", {className: "intro-h1", id: "intro-h1"}, doc.title),
      h("p", {className: "intro-lede"}, doc.description),
      h("div", {className: "intro-acoes"}, acoesDaPagina(true, "md"))),
    h("div", {className: "intro-pecas", "aria-hidden": "true"},
      h("div", {className: "intro-peca intro-peca-1", "data-fundo": "0.8"}, h("div", {className: "intro-boia"},
        h(A.Card, {className: "intro-cartao"}, h("span", {className: "intro-aa"}, "Aa"),
          h("span", {className: "intro-mini"}, "Inter · Sora", h("br"), "IBM Plex Mono")))),
      h("div", {className: "intro-peca intro-peca-2", "data-fundo": "1.4"}, h("div", {className: "intro-boia"},
        h(A.Card, {className: "intro-cartao"}, h("span", {className: "intro-amarelo"}),
          h("span", {className: "intro-mini"}, h("b", null, "One yellow"), h("br"), "light and dark")))),
      h("div", {className: "intro-peca intro-peca-3", "data-fundo": "1.8"}, h("div", {className: "intro-boia"},
        h(A.Card, {className: "intro-cartao"}, h("span", {className: "intro-mini intro-forte"}, "Text"),
          h(A.Badge, {tone: "success", className: "intro-razao"},
            h("span", {className: "intro-so-escuro"}, `${razaoDoTexto("dark")} : 1`),
            h("span", {className: "intro-so-claro"}, `${razaoDoTexto("light")} : 1`))))),
      h("div", {className: "intro-peca intro-peca-4", "data-fundo": "1.1"}, h("div", {className: "intro-boia"},
        h(A.Card, {className: "intro-cartao intro-cartao-capsula"}, h("span", {className: "intro-capsula"}, "22 · 32 · capsule"))))));
  const node = h(Fragment, null,
    abertura,
    h("div", {className: "intro-corpo"},
      ...doc.blocos.filter(b => b.tipo === "p").slice(0, 2).map((b, n) => h("p", {key: n, className: "intro-p"}, ...pedacos(b.texto, `p${n}`))),
      secaoB("why", "01", "Why Aurea?", "Six reasons, one look.",
        h("div", {className: "intro-grade-3"}, ...motivos.map(([titulo, icone, cor, texto], n) => h(A.Card, {key: titulo, className: "intro-motivo"},
          h("div", {className: "intro-motivo-topo"}, blocoDeTile(icone, cor), h("span", {className: "intro-numero"}, `0${n + 1}`)),
          h("h3", null, titulo), h("p", null, ...linhaMd(texto, `m${n}`)))))),
      secaoB("identity", "02", "The identity", "What makes it look like Aurea.",
        h("div", {className: "intro-grade-3"},
          identidade("Floating surfaces", "Cards, dialogs and panels have a 22px radius; the bottom sheet has 32px.",
            h(Fragment, null, h("span", {className: "intro-mini-cartao"}), h("span", {className: "intro-mini-cartao intro-mini-cartao-2"}))),
          identidade("Capsules", "Buttons with text, fields, filters and tabs are capsules.",
            h(Fragment, null, h("span", {className: "intro-capsula"}, "Capsule"), h("span", {className: "intro-capsula-vazia"})), "coluna"),
          identidade("One yellow", "The primary color is a yellow that stays the same in light and dark.",
            h(Fragment, null, h("span", {className: "intro-metade", "data-theme": "dark"}, h("span", {className: "intro-amarelo"})),
              h("span", {className: "intro-metade", "data-theme": "light"}, h("span", {className: "intro-amarelo"}))), "metades"),
          identidade("No borders", "Pieces are set apart by fill. The outline card, on the right, is one of the few lines that stay.",
            h(Fragment, null, h("span", {className: "intro-mini-fundo"}), h(A.Card, {variant: "outline", className: "intro-mini-contorno"}))),
          identidade("Phosphor icons", "Regular everywhere; the filled form on the selected item.",
            h(Fragment, null, h(A.Icon, {name: "house", size: "xl"}), h(A.Icon, {name: "house", weight: "fill", size: "xl", className: "intro-icone-cheio"}))))),
      secaoB("packages", "03", "The packages", "Seven packages, one version.",
        h("div", {className: "intro-grade-2"}, ...pacotes.map(([nome, texto], n) => h(A.Card, {key: nome, className: "intro-pacote"},
          h("div", {className: "intro-pacote-topo"}, blocoDeTile("cube", coresDosPacotes[n], "intro-tile-sm", "sm"), h("span", {className: "intro-pacote-nome"}, nome)),
          h("p", null, texto),
          // A linha de instalar do desenho: o comando numa cápsula com o fundo da página, e o "Copy" na ponta.
          h("div", {className: "intro-instalar"}, h("code", null, `pnpm add ${nome}`),
            h(A.Button, {variant: "tertiary", size: "sm", type: "button", "data-copiar": `pnpm add ${nome}`,
              "aria-label": `Copy the install command for ${nome}`}, "Copy"))))),
        h(A.Alert, {appearance: "soft", tone: "info", className: "intro-nota"}, ...linhaMd("All seven packages are released together, with the same version number. What changed in each release is in the [changelog](./releases.html).", "nota"))),
      secaoB("faq", "04", "FAQ", "Questions people ask first.",
        h("div", {className: "intro-perguntas"}, ...perguntas.map(([q, a], n) => h(A.Accordion, {key: q, variant: "surface", indicator: "plus", size: "lg", className: "intro-pergunta",
          items: [{id: `q${n}`, title: q, content: h("p", null, ...linhaMd(a, `f${n}`))}], ...(n === 0 ? {defaultValue: ["q0"]} : {})})))),
      secaoB("involved", "05", "Get involved", "Ask, help, report.",
        h("div", {className: "intro-grade-3"}, ...ajuda.map(([titulo, icone, cor, href, texto]) => h(A.Card, {key: titulo, variant: "interactive", className: "intro-ajuda",
          render: h("a", {href, ...NOVA_ABA})},
          blocoDeTile(icone, cor), h("b", null, titulo, " ", h(A.Icon, {name: "arrow-up-right", size: "sm"})), h("p", null, texto))))),
      next ? h("a", {className: "intro-proxima", href: next.href},
        h("div", null, h("span", {className: "intro-proxima-k"}, "Next"), h("b", null, next.name), h("p", null, next.summary || "")),
        h("span", {className: "intro-proxima-seta"}, h(A.Icon, {name: "arrow-right"}))) : null),
    textoParaCopiar(paraTexto(doc.texto)));
  return {node, toc};
}
// Um cartão da identidade: o desenho numa caixa com o fundo da página, e embaixo o nome e a frase.
function identidade(nome, texto, desenho, jeito = "") {
  return h(A.Card, {key: nome, className: "intro-identidade"},
    h("div", {className: "intro-identidade-desenho", "data-jeito": jeito || undefined}, desenho),
    h("p", null, h("b", null, nome), texto));
}

// ── AS PÁGINAS DO NATIVO (bloco 1, o 5-A — 23/10/2026) ──────────────────────────────────────────────────────────────────
// A caixa do nativo sai desenhada nos DOIS temas (o nativo resolve a cor em JavaScript, ADR-0027); o `native.css` mostra
// a do tema da página. A parte viva (`live-nativo.js`) troca as duas por uma peça viva que segue o tema.
const previaNativa = (nome, indice) => () => h("div", {className: "nativo-previa", "data-vivo-nativo": `${nome}:${indice}`,
  dangerouslySetInnerHTML: {__html: ["light", "dark"].map(tema =>
    `<div class="nativo-tema" data-nativo-tema="${tema}">${nativo.desenhar(nome, indice, tema).html}</div>`).join("")}});
function nativePage(nome) {
  const c = nativo.conteudo[nome];
  const peca = pecasNativas.get(nome);
  const ficha = todasAsFichas.find(f => f.name === nome);
  const [principal, ...resto] = c.examples;
  const descricaoDaWeb = Object.fromEntries((Array.isArray(ficha?.props) ? ficha.props : []).map(p => [p.name, p.description]));
  const tipo = p => p.values ? p.values.map(v => `"${v}"`).join(" | ") : p.type;
  const api = {id: "api", label: "API Reference", node: h("section", {className: "block", id: "api"}, h("h2", null, "API Reference"),
    h("p", null, "Read from the types of the published package. A prop with the same name on the web means the same "
      + "thing — the two packages share names on purpose; where the native one differs, the description says so."),
    // A `DataGrid` (S-02, 05/11/2026).
    gradeDoSite({label: `${nome} props`, cabecalho: ["Prop", "Type", "Description"],
      linhas: peca.props.map(p => [h("code", null, p.name + (p.optional ? "" : " *")), h("code", null, tipo(p)),
        // a frase do NATIVO (`api` no arquivo de exemplos) ganha da da web: onde o nativo é diferente, ela diz o dele.
        // AUR-014 (10/12/2026): a prop obrigatória só numa das formas do tipo (o `action` do `Card` com `variant="brand"`)
        // não leva o `*`, que quer dizer "sempre"; a descrição diz que ela depende da forma.
        (p.requiredInSomeForms ? "Required in some forms of the props, not always. " : "")
          + (c.api?.[p.name] || descricaoDaWeb[p.name] || "—")])}))};
  const exemplos = resto.length ? {id: "examples", label: "Examples",
    toc: resto.map(ex => ({id: slug(ex.title), label: ex.title, sub: true})),
    node: h("section", {className: "block", id: "examples"}, h("h2", null, "Examples"),
      ...resto.map((ex, n) => h("div", {className: "example", key: n, id: slug(ex.title)},
        h("h3", null, ex.title), ex.description ? h("p", {className: "demo-lede"}, ex.description) : null,
        demoBlock(previaNativa(nome, n + 1), ex.code, undefined, null, "@aurea-uds/native"))))} : null;
  return itemPage({
    title: nome, lede: c.description || ficha?.summary || "",
    pills: [["Source", "code", `${REPO}/blob/main/packages/native/src/${peca.module}.tsx`]],
    demo: {code: principal.code, description: principal.description, render: previaNativa(nome, 0)},
    imports: c.install || importDe(nome, "nativo"),
    extras: [exemplos, api],
    ...vizinhos("native", paginaNativa(nome)),
  });
}
// O nativo usa a mesma página da web (o site B), com as peças dele.
const nativeIndex = () => componentsIndex("native");

// ── A SAÚDE (`saude.html`, o 1-F — bloco 1, 23/10/2026) ─────────────────────────
// Decisão do Victor (19/10/2026): uma página no site, feita com a Aurea, com letra grande, "OK"/"FAILED" em palavra, o
// horário de Brasília e as 30 últimas rodadas — publicada MESMO quando a CI está vermelha. Os números do catálogo saem
// desta montagem; as rodadas, da publicação (`scripts/saude-rodadas.mjs`, no `site.yml`), que copia a linha-modelo da
// tabela para cada rodada — a publicação não instala nada e não roda o React, só troca texto.
function saudePage() {
  const w = fiel.web;
  const palavra = ok => ok ? "OK" : "FAILED";
  const linhas = [
    ["Every name the web package exports has a page", `${w.exportados - w.semPagina.length} of ${w.exportados}`, palavra(!w.semPagina.length)],
    ["Every variation value in the specs is shown in an example", `${w.naPagina + w.porPadrao + w.emPadrao} of ${w.valores}`,
      palavra(!Object.keys(w.faltam).length)],
    ["… in an example on the component's page", String(w.naPagina), ""],
    ["… as the default value, which every example without the prop shows", String(w.porPadrao), ""],
    ["… in a pattern of the same component", String(w.emPadrao), ""],
    ["Every piece the native package exports has a page", `${fielNativo.pecas - fielNativo.semPagina.length} of ${fielNativo.pecas}`,
      palavra(!fielNativo.semPagina.length)],
    ["Every value of the native props is shown in an example", `${fielNativo.naPagina} of ${fielNativo.valores}`,
      palavra(!Object.keys(fielNativo.faltam).length)],
  ];
  const toc = [{id: "catalogue", label: "The catalogue is complete"}, {id: "checks", label: "The last 30 checks"}];
  const node = h(Fragment, null,
    cabecaDaPagina("Health", "What the library promises, measured. The site is rebuilt from the measurement, and this page is "
      + "published even when a check fails — it never hides a failure."),
    h(A.Prose, null,
      h("h2", {id: "catalogue"}, "The catalogue is complete"),
      h("p", null, "Measured on every build of this site, from the published packages — the web one and the React Native one — "
        + "and the code of the examples. The build stops when one of these fails."),
      gradeDoSite({label: "The catalogue is complete", cabecalho: ["What", "Count", "Result"],
        linhas: linhas.map(([o, n, r]) => [o, h(A.Text, {numeric: true}, n), r ? h("strong", null, r) : null])}),
      h("h2", {id: "checks"}, "The last 30 checks"),
      h("p", null, "Every run of the checks on the main branch: the build, the unit tests, the browser tests, the visual checks "
        + "and the accessibility sweep of every page in three browsers. Once a week, a longer run repeats all the browser tests "
        + "in the three browsers: it is marked weekly. Times in Brasília (UTC−3)."),
      h("p", null, h("strong", null, MODELO_DA_RODADA.semanal)),
      // A `DataGrid` (S-02, 05/11/2026), com UMA fileira-modelo: a publicação (`saude-rodadas.mjs`) a copia para cada
      // rodada, no desenho pronto e nos dados que a parte viva lê. A caixa leva `saude-rodadas` para ser achada.
      // Duas colunas, para a rodada caber em poucas linhas no celular (item 43): quando, resultado e commit numa só.
      gradeDoSite({label: "The last 30 checks", className: "saude-rodadas", cabecalho: ["Run", "Checks passed"],
        linhas: [[[MODELO_DA_RODADA.data, " ", h("br"), h("strong", null, MODELO_DA_RODADA.resultado), " ", h("br"),
          h("code", null, MODELO_DA_RODADA.commit)], MODELO_DA_RODADA.trabalhos]]}),
      h("p", {"data-saude-vazia": ""}, "The list is filled in when the site is published.")),
    anteriorProximo(vizinhos("releases", "saude.html").prev, vizinhos("releases", "saude.html").next),
    // O texto do "Copy Markdown" (S-03, 05/11/2026: o botão não copiava nada aqui). As rodadas entram na publicação, só no
    // HTML: o texto leva o catálogo e o endereço da lista.
    textoParaCopiar(["# Health", "", "What the library promises, measured. The site is rebuilt from the measurement, and this page is "
      + "published even when a check fails — it never hides a failure.", "", "## The catalogue is complete", "",
      "| What | Count | Result |", "|---|---|---|", ...linhas.map(([o, n, r]) => `| ${o} | ${n} | ${r} |`), "",
      "## The last 30 checks", "", `Every run of the checks on the main branch, in Brasília time (UTC−3): ${SITE}/saude.html`].join("\n")));
  return {node, toc};
}

// ── A área Releases (lote U, 19/10/2026) ─────────────────────────────────────
// As notas de versão da referência: uma área no topo (o foguete), "All Releases" com a última no alto e uma página por
// versão. Decisões do Victor (19/10/2026): TODAS as versões, em inglês, escritas a partir do CHANGELOG (que é em
// português e conta o processo; a nota conta só o que muda para quem usa), numa área própria. A versão que não saiu
// sozinha no npm entra DENTRO da nota de quem a publicou ("## Includes v0.12.0"), como a referência faz com uma beta dela.
// O comando de atualizar e os links o gerador põe: escritos à mão em 51 notas, um errava.
const relDir = join(contentDir, "releases");
// Uma versão é X.Y.Z ou a candidata X.Y.Z-rc.N, que vem antes da final (1.0.0-rc.1 < 1.0.0-rc.2 < 1.0.0).
const chaveDaVersao = v => { const [base, rc] = v.split("-rc.");
  return [...base.split(".").map(Number), rc === undefined ? 1 : 0, Number(rc ?? 0)]; };
const comparar = (a, b) => { const x = chaveDaVersao(a), y = chaveDaVersao(b);
  for (let i = 0; i < 5; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
const slugVersao = v => `v${v.replaceAll(".", "-")}`;
const releases = (existsSync(relDir) ? readdirSync(relDir).filter(f => f.endsWith(".md")) : []).map(f => {
  const texto = readFileSync(join(relDir, f), "utf8");
  const doc = lerDoc(texto, `content/releases/${f}`);
  const versao = doc.title.replace(/^v/, "");
  if (!/^\d+\.\d+\.\d+(?:-rc\.\d+)?$/.test(versao) || `${slugVersao(versao)}.md` !== f) throw new Error(`content/releases/${f}: o título "${doc.title}" não é a versão do nome do arquivo`);
  if (!doc.date) throw new Error(`content/releases/${f}: falta a "date"`);
  const incluidas = doc.blocos.filter(b => b.tipo === "h2" && /^Includes v/.test(b.rotulo))
    .map(b => ({versao: b.rotulo.replace(/^Includes v/, ""), id: b.id}));
  return {...doc, nome: f.replace(/\.md$/, ""), arquivo: `release-${slugVersao(versao)}.html`, versao, texto, incluidas};
}).sort((a, b) => comparar(b.versao, a.versao));
// A "Latest" é a versão final mais nova: a candidata aparece na lista, e nunca como a última.
const ultimaEstavel = releases.find(r => !r.versao.includes("-rc.")) ?? releases[0];
// A TRAVA: toda versão com data no CHANGELOG tem nota (a própria, ou dentro da de quem a publicou), com a MESMA data; e
// nota sem versão no CHANGELOG não existe. A "em construção" não tem data, e fica fora até sair.
const versoesDoChangelog = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+(?:-rc\.\d+)?)\] — (\d{4}-\d{2}-\d{2})/gm)].map(m => ({versao: m[1], date: m[2]}));
for (const c of versoesDoChangelog) {
  const propria = releases.find(r => r.versao === c.versao);
  if (!propria && !releases.some(r => r.incluidas.some(i => i.versao === c.versao))) {
    throw new Error(`a versão ${c.versao} está no CHANGELOG e não tem nota em content/releases/ (nem "## Includes v${c.versao}" na nota de quem a publicou)`);
  }
  if (propria && propria.date !== c.date) throw new Error(`content/releases/${propria.nome}.md: date ${propria.date}, e o CHANGELOG diz ${c.date}`);
}
for (const r of releases) if (!versoesDoChangelog.some(c => c.versao === r.versao)) throw new Error(`content/releases/${r.nome}.md: a versão ${r.versao} não está no CHANGELOG`);
// UMA LINHA POR VERSÃO (item 42): a nota que sai junto de outra repete o "Includes" das anteriores (a 0.101.0 aparecia sete
// vezes). Quem tem nota própria fica com a dela; quem não tem, com uma linha só, dentro da nota mais nova que a cita. É a
// lista da página "All Releases", da busca dela e da contagem da lateral.
const comNota = new Set(releases.map(r => r.versao));
const linhasDeVersao = releases.flatMap(r => [{versao: r.versao, date: r.date, resumo: r.description, href: `./${r.arquivo}`, nota: r},
  ...r.incluidas.filter(i => !comNota.has(i.versao) && comNota.add(i.versao))
    .map(i => ({versao: i.versao, date: r.date, resumo: `Released inside v${r.versao}.`, href: `./${r.arquivo}#${i.id}`}))]);
const dataLonga = d => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", {year: "numeric", month: "long", day: "numeric", timeZone: "UTC"});
// O comando de atualizar: os quatro pacotes da web e, desde a 0.7.0, o do React Native.
const comandos = r => [
  ["On the web", `pnpm add ${["react", "core", "fonts", "icons"].map(p => `@aurea-uds/${p}@${r.versao}`).join(" ")}`],
  ...(comparar(r.versao, "0.7.0") >= 0 ? [["On React Native", `pnpm add @aurea-uds/native@${r.versao}`]] : [])];
const titulo = (id, texto) => ({tipo: "h2", id, rotulo: texto, texto: [{t: texto}]});
function releasePage(r) {
  const corte = r.blocos.findIndex(b => b.tipo === "h2");
  const inicio = corte < 0 ? r.blocos : r.blocos.slice(0, corte), resto = corte < 0 ? [] : r.blocos.slice(corte);
  const atualizar = [titulo("update", "Update"),
    ...comandos(r).flatMap(([onde, cmd]) => [{tipo: "p", texto: [{t: `${onde}:`}]}, {tipo: "codigo", lingua: "bash", codigo: cmd}])];
  const links = [titulo("links", "Links"), {tipo: "ul", itens: [
    [{link: "All releases", href: "./releases.html"}],
    [{link: "Changelog, with every detail (in Portuguese)", href: `${REPO}/blob/main/CHANGELOG.md`}],
    [{link: `@aurea-uds/react ${r.versao} on npm`, href: `https://www.npmjs.com/package/@aurea-uds/react/v/${r.versao}`}]]}];
  const markdown = [paraTexto(r.texto).trimEnd(), "## Update",
    ...comandos(r).flatMap(([onde, cmd]) => [`${onde}:`, "```bash\n" + cmd + "\n```"])].join("\n\n") + "\n";
  return docPage({...r, blocos: [...inicio, ...atualizar, ...resto, ...links]}, {area: "releases", markdown,
    sobTitulo: h(A.Text, {type: "body-sm", tone: "muted"}, h("time", {dateTime: r.date}, dataLonga(r.date)))});
}
// "All Releases": a última no alto; depois todas, da mais nova à mais velha, com as que saíram dentro de outra no lugar
// delas, levando à seção da nota de quem as publicou.
function releasesPage() {
  const blocos = [{tipo: "p", texto: [{t: "Every release of Aurea, newest first. All seven packages are released together, with the same version number. The changelog on GitHub, in Portuguese, has every detail."}]}];
  const entrada = r => [{tipo: "h3", id: slugVersao(r.versao), rotulo: r.title, texto: [{t: r.title}]},
    {tipo: "p", texto: [{strong: dataLonga(r.date)}]}, {tipo: "p", texto: [{t: r.description}]},
    {tipo: "p", texto: [{link: "Read full release notes →", href: `./${r.arquivo}`}]}];
  const dentro = (i, pai) => [{tipo: "h3", id: slugVersao(i.versao), rotulo: `v${i.versao}`, texto: [{t: `v${i.versao}`}]},
    {tipo: "p", texto: [{t: `Released inside v${pai.versao}.`}]},
    {tipo: "p", texto: [{link: `Read the notes in v${pai.versao}`, href: `./${pai.arquivo}#${i.id}`}]}];
  blocos.push(titulo("latest-release", "Latest Release"), ...(ultimaEstavel ? entrada(ultimaEstavel) : []));
  blocos.push(titulo("all-releases", "All Releases"));
  for (const r of releases) {
    if (r !== ultimaEstavel) blocos.push(...entrada(r));
    for (const i of r.incluidas) blocos.push(...dentro(i, r));
  }
  const doc = {title: "All Releases", description: "Every update to Aurea: what is new, what changed, what was fixed and what may break.",
    arquivo: "releases.html", nome: "releases", blocos, texto: ""};
  const markdown = ["# All Releases", doc.description,
    ...releases.map(r => `## ${r.title}\n\n${dataLonga(r.date)}\n\n${r.description}\n\n[Read full release notes →](${SITE}/${r.arquivo.replace(/\.html$/, ".md")})`)].join("\n\n") + "\n";
  // O índice da página fica só com os dois títulos: as 60 versões estão na lateral.
  const pagina = docPage(doc, {area: "releases", markdown});
  return {...pagina, toc: pagina.toc.filter(t => !t.sub)};
}

// ── chips e import de "Uses", comuns a pattern / block / recipe ───────────────
// "Related Components": a proveniência em cartões, com o resumo de cada ficha (ADR-0067).
const relacionados = list => [...new Set(list || [])].map(u => {
  const f = fichas.find(x => x.name === u);
  return [u, f ? `./${slug(u)}.html` : null, f?.summary || null];
});
// As peças que um padrão, um bloco ou uma receita usa, cada uma pela porta dela (AUR-009: o `Chart` saía da raiz).
const importLine = list => importsDe([...new Set(list || [])].filter(u => fichas.some(x => x.name === u)), "web", `importLine(${(list || []).join(", ")})`);

// O padrão que é a tela de um app: a página dele nasce larga, e a moldura tem a largura de um computador (item 55).
const telaDeApp = p => p.embed === true && (p.component === "AppShell" || p.tela === true);

function patternPage(p, i) {
  return itemPage({
    title: p.name, lede: p.description,
    // `note` é a explicação de por que o preview mostra só o disparador (portal, ponteiro). Ela
    // existia em 14 entradas e esta função a DESCARTAVA — o pattern saía com uma caixa quase
    // vazia e nenhuma linha dizendo por quê, que é exatamente o defeito que o starter já tinha
    // resolvido. Medido em 21/08/2026.
    // `prerender` no pattern usa a MESMA escada do starter (bloco PRERENDER acima) — e o mesmo
    // embrulho `width:100%`, pela mesma razão medida: o `.demo-panel` é flex e um <div> solto
    // encolhe para zero.
    // `embed` idem: um pattern do AppShell renderizado dentro desta página duplica o <main> e
    // aninha o complementary, exatamente como o starter dele — a razão está no bloco do
    // `embedPreview`. A chave do arquivo é o slug do pattern, não o nome do componente.
    demo: {render: p.prerender
      ? () => h("div", {style: {width: "100%"},
          dangerouslySetInnerHTML: {__html: preRenderizado[p.slug]}})
      // As duas bandeiras PASSAM ADIANTE, e não passavam: os três padrões do AppShell saíam
      // com dois <main> e dois <h1>, porque a moldura montava os dela sem saber que o shell
      // já monta os do documento. O caminho dos EXEMPLOS (linha ~537) já as encaminhava; o
      // dos PADRÕES, não — e o conteúdo declarava as duas sem efeito nenhum. Medido pela
      // varredura do catálogo em 29/08/2026.
      // A moldura do padrão acende pela MESMA chave da caixa (`padrao/<Arquivo>.<n>`). Saía sem alvo, e as nove molduras de
      // padrão eram HTML morto — o botão de recolher a lateral não respondia (bloco 1, 25/10/2026).
      : p.embed ? embedPreview(p.slug, p.render, p.name,
          {componente: `padrao/${p.component}.${p.idx}`, indice: 0, motor: ARQUIVOS_COM_MOTOR.has(`patterns/${p.component}`)},
          p.layoutProprio === true, p.tituloProprio === true, p.alturaFixa === true, telaDeApp(p))
      : p.render, code: p.code, description: p.note,
      // A PARTE VIVA (bloco 1, o 3-C): a caixa do padrão acende como a do componente, pela chave `padrao/<Arquivo>.<n>`.
      vivo: p.embed ? null : {componente: `padrao/${p.component}.${p.idx}`, indice: 0, motor: ARQUIVOS_COM_MOTOR.has(`patterns/${p.component}`)}},
    imports: importLine(p.uses || [p.component]),
    related: relacionados([p.component, ...(p.uses || [])]),
    ...vizinhos("patterns", `${p.slug}.html`),
    markdown: paraMarkdown({title: p.name, lede: p.description, imports: importLine(p.uses || [p.component]), demo: {code: p.code}}),
  });
}

function blockPage(b, i) {
  return itemPage({
    title: b.name, lede: b.description,
    // Mesmo desvio do `componentPage`, e pela mesma razão: quem pré-renderiza entrega HTML
    // pronto, não uma função. O `width:100%` no invólucro não é enfeite — o `.demo-panel` é
    // flex, e um <div> solto entra com largura automática, encolhe para zero, e o
    // `.chart{width:100%}` de dentro resolve 100% de zero (medido em 01/08/2026).
    demo: {code: b.code, render: b.prerender
      ? () => h("div", {style: {width: "100%"}, dangerouslySetInnerHTML: {__html: preRenderizado[b.slug]}})
      : b.render,
      // A PARTE VIVA (bloco 1, o 3-D): a chave `bloco/<arquivo>.<n>`.
      vivo: {componente: `bloco/${b.arquivo}.${b.idx}`, indice: 0, motor: ARQUIVOS_COM_MOTOR.has(`blocks/${b.arquivo}`)}},
    imports: importLine(b.uses),
    related: relacionados(b.uses),
    ...vizinhos("blocks", `${b.slug}.html`),
    markdown: paraMarkdown({title: b.name, lede: b.description, imports: importLine(b.uses), demo: {code: b.code}}),
  });
}

function blocksIndex() {
  const catsB = Object.keys(blocksByCategory);
  return h("div", {className: "page-grid"}, h("div", {className: "page-main"},
    h("header", {className: "page-head"},
      h("h1", null, "Blocks"),
      h("p", {className: "page-lede"}, `${blocks.length} ready sections across ${catsB.length} areas. A block is bigger than a pattern and smaller than a screen: the piece you drop whole into a page. Every one of them is built with the components in this catalog.`)),
    ...catsB.map(cat => h("section", {className: "block", key: cat, id: `blk-${slug(cat)}`},
      h("h2", null, cat, h("span", {className: "count"}, ` ${blocksByCategory[cat].length}`)),
      h("div", {className: "grid"}, ...blocksByCategory[cat].map(b =>
        h("a", {className: "tile", href: `./${b.slug}.html`, key: b.slug},
          h("strong", null, b.name), h("p", null, b.description))))))),
    h(A.TableOfContents, {items: catsB.map(c => ({id: `blk-${slug(c)}`, label: c}))}));
}

function patternsIndex() {
  const comps = Object.keys(patternsByComponent);
  return h("div", {className: "page-grid"}, h("div", {className: "page-main"},
    h("header", {className: "page-head"},
      h("h1", null, "Patterns"),
      h("p", {className: "page-lede"}, `${patterns.length} compositions over ${comps.length} components. A pattern is a component already assembled one specific way — Component → Variant → Composition. You copy a pattern; you configure a component.`)),
    ...comps.map(cmp => h("section", {className: "block", key: cmp, id: `pat-${slug(cmp)}`},
      h("h2", null, cmp, h("span", {className: "count"}, ` ${patternsByComponent[cmp].length}`)),
      h("div", {className: "grid"}, ...patternsByComponent[cmp].map(p =>
        h("a", {className: "tile", href: `./${p.slug}.html`, key: p.slug},
          h("div", {style: {...row, justifyContent: "space-between"}}, h("strong", null, p.name),
            h(A.Badge, null, p.variant)),
          h("p", null, p.description))))))),
    h(A.TableOfContents, {items: comps.map(c => ({id: `pat-${slug(c)}`, label: c}))}));
}

// ── Tokens e Recipes: as outras áreas do topo ────────────────────────────────
// Nada inventado: as receitas e os patterns de ARQUITETURA saem do contrato (23 arquétipos,
// 12 patterns de aplicação, 5 operacionais) e os tokens saem do JSON DTCG. Atenção ao
// vocabulário: "Patterns" no topo são os GRANULARES (componente→variante→composição); os do
// contrato são patterns de arquitetura, e por isso moram dentro de Recipes, que é o que eles
// compõem. Um nome, um sentido.
const contract = JSON.parse(readFileSync(daAurea("contracts", "aurea.contract.json"), "utf8"));
const tokensDoc = JSON.parse(readFileSync(daAurea("tokens", "src", "aurea.tokens.json"), "utf8"));
const tokensCss = readFileSync(daAurea("tokens", "dist", "aurea.tokens.css"), "utf8");

function patternCards(group) {
  return h("div", {className: "grid"}, ...Object.entries(group).map(([name, p]) =>
    h("article", {className: "tile", key: name},
      h("strong", null, name),
      p.behavior?.length ? h("p", null, p.behavior[0]) : null,
      h("div", {style: {...row, marginTop: "var(--space-2)"}}, ...(p.variants || []).slice(0, 6).map(chip)))));
}

// As 23 receitas JÁ ESTÃO ESCRITAS em patterns/*.md (validadas pelo check 9 do validate.py
// contra o contrato). A página as mostra em vez de reescrevê-las: conversor mínimo de md —
// só o que esses arquivos usam (h2, listas, **forte**, `código`, e as divisórias que somem).
function inline(text, key) {
  const parts = [];
  const re = /\*\*([^*]+)\*\*|`([^`]+)`/g;
  let last = 0, m, n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(m[1] ? h("strong", {key: n++}, m[1]) : h("code", {className: "chip", key: n++}, m[2]));
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return h(Fragment, {key}, ...parts);
}

// Sai em SEÇÕES, uma por `## `, e não num bloco corrido: o modelo declara
// composition/capabilities/invariants/states como as seções extras do tipo receita, e seção
// declarada precisa existir como seção de verdade — com título, âncora e superfície própria,
// igual às dos outros tipos. O texto antes do primeiro `## ` é a lede da página.
function markdownSections(md) {
  const body = md.replace(/^---[\s\S]*?---\n/, "").split("\n");
  const secoes = [];
  const intro = [];
  let atual = null, para = [], list = null;
  const alvo = () => atual ? atual.nodes : null;
  const flush = () => {
    const dest = alvo();
    if (para.length) {
      if (dest) dest.push(h("p", {key: `p${dest.length}`, className: "recipe-p"}, inline(para.join(" "), "i")));
      else intro.push(para.join(" "));
      para = [];
    }
    if (list && dest) { dest.push(h("ul", {key: `u${dest.length}`, className: "features"}, ...list)); list = null; }
  };
  for (const raw of body) {
    const line = raw.replace(/━+/g, "").trimEnd();
    if (!line.trim()) { flush(); continue; }
    if (line.startsWith("# ")) continue;               // o h1 é o nome do arquétipo
    if (line.startsWith("## ")) { flush(); const t = line.slice(3).trim();
      atual = {id: slug(t), label: t, nodes: []}; secoes.push(atual); continue; }
    if (line.startsWith("- ")) { (list ??= []).push(h("li", {key: list.length}, inline(line.slice(2), "i"))); continue; }
    if (list) flush();
    // `> "invariante"`: o conversor deixava o sinal de citação vazar como texto ("> …"). O
    // invariante é a frase que a receita PROMETE — sai como afirmação, não com o marcador.
    if (line.startsWith("> ")) { flush(); const dest = alvo();
      if (dest) dest.push(h("p", {key: `q${dest.length}`, className: "recipe-p"},
        h("strong", null, inline(line.slice(2).trim().replace(/^"|"$/g, ""), "q"))));
      continue; }
    para.push(line.trim());
  }
  flush();
  return {intro: intro.join(" "), secoes};
}

function recipeTitle(id) {
  const md = readFileSync(join(root, `patterns/${id}.md`), "utf8");
  return (md.match(/^# (.+)$/m) || [, id.replace(/_/g, " ")])[1].trim();
}

function recipePage(id, archetype, i, ids) {
  const md = readFileSync(join(root, `patterns/${id}.md`), "utf8");
  const {intro, secoes} = markdownSections(md);
  // Preview e código de receita: o achado I2 media exatamente a falta deles ("de uma receita o
  // consumidor não consegue copiar nada"). O conteúdo mora em content/_recipes.mjs.
  const c = recipeContent[id];
  if (!c) throw new Error(`recipe ${id}: sem preview em content/_recipes.mjs — o modelo exige preview e código`);
  // `motor: true` (05/11/2026, o S-11): as receitas usam a `DataGrid` e as outras peças de motor, então acendem com o
  // `live-motores.js`; a entrada leve (`live/main.tsx`) as deixa de fora.
  return itemPage({
    title: recipeTitle(id),
    lede: intro || (archetype.capabilities || []).join(" · "),
    demo: {render: c.prerender
      ? () => h("div", {style: {width: "100%"}, dangerouslySetInnerHTML: {__html: preRenderizado[`receita-${id}`]}})
      : c.render, code: c.code, description: c.description, vivo: {componente: `receita/${id}`, indice: 0, motor: true}},
    imports: importLine(c.uses),
    related: relacionados(c.uses),
    markdown: paraMarkdown({title: recipeTitle(id), lede: intro || (archetype.capabilities || []).join(" · "),
      imports: importLine(c.uses), demo: {code: c.code}}),
    extras: secoes.map(s => ({id: s.id, label: s.label,
      node: h("section", {className: "block", key: s.id, id: s.id}, h("h2", null, s.label), ...s.nodes)})),
    ...vizinhos("recipes", `recipe-${slug(id)}.html`),
  });
}

function recipesIndex() {
  const app = contract.applicationPatterns, op = contract.operationalPatterns;
  const toc = [{id: "archetypes", label: "Archetypes"}, {id: "application", label: "Application patterns"},
    {id: "operational", label: "Operational patterns"}];
  return h("div", {className: "page-grid"}, h("div", {className: "page-main"},
    h("header", {className: "page-head"},
      h("h1", null, "Recipes"),
      h("p", {className: "page-lede"}, `${Object.keys(app.archetypes).length} product archetypes: how to assemble a whole kind of application by composing the architecture patterns below. A recipe is not a component family — it says which patterns to use and which invariants to hold.`)),
    h("section", {className: "block", id: "archetypes"}, h("h2", null, "Archetypes",
      h("span", {className: "count"}, ` ${Object.keys(app.archetypes).length}`)),
      h("div", {className: "grid"}, ...Object.entries(app.archetypes).map(([id, a]) =>
        h("a", {className: "tile", href: `./recipe-${slug(id)}.html`, key: id},
          h("strong", null, recipeTitle(id)),
          h("p", null, (a.capabilities || []).slice(0, 4).join(" · ")),
          h("div", {style: {...row, marginTop: "var(--space-2)"}}, ...a.patterns.slice(0, 4).map(chip)))))),
    h("section", {className: "block", id: "application"}, h("h2", null, "Application patterns",
      h("span", {className: "count"}, ` ${Object.keys(app.patterns).length}`)),
      patternCards(app.patterns)),
    h("section", {className: "block", id: "operational"}, h("h2", null, "Operational patterns",
      h("span", {className: "count"}, ` ${Object.keys(op.patterns).length}`)),
      patternCards(op.patterns))),
    h(A.TableOfContents, {items: toc}));
}

// DTCG: cada folha tem $value/$type. Achatar em "grupo.nome" mantém a leitura do JSON.
// O `$value` de um token COMPOSTO é objeto — cor, dimensão, sombra, duração. `String(v.$value)`
// imprimia `[object Object]` em 198 das 261 linhas desta página; quem serializa é o mesmo
// `serialize()` que emite o CSS, para não haver duas verdades sobre o mesmo arquivo.
// `name` É O CAMINHO, e não o nome da variável — a distinção custou a página inteira. Medido em
// 15/08/2026: os 261 chips mostravam `--base-brand-yellow`, `--theme-dark-chart-1` e afins, e
// NENHUM desses 261 existe no CSS. O `build-tokens.mjs` emite a FOLHA (`--brand-yellow`) sob o
// seletor do grupo; o caminho nunca foi nome de nada. Consequência medida no navegador: as **153**
// amostras de cor computavam `rgba(0,0,0,0)` — caixas vazias — e as **84** réguas caíam todas em
// `auto`, medindo o mesmo. Uma página de referência de token inteira mostrando o valor errado, e
// gate nenhum via, porque o check 17 pergunta se existe conteúdo, não se ele diz a verdade.
//
// Por isso saem TRÊS campos agora: `path` (para a chave da linha), `varName` (o nome REAL) e
// `scope` (o grupo). Os três existem porque a folha sozinha NÃO identifica a linha: medido, 70 dos
// 175 nomes aparecem em mais de um grupo — `chart-1` é dark E light, `control-h-md` é base E as
// três densidades. Isso não é ambiguidade a esconder: é como o CSS funciona, e a página passa a
// dizer sob qual seletor cada valor vale.
function flattenTokens(node, path = []) {
  const out = [];
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$")) continue;
    if (v && typeof v === "object" && "$value" in v) {
      out.push({path: [...path, k].join("-"), varName: k, scope: path.join("."),
                value: serialize(v.$type, v.$value), type: v.$type});
    } else if (v && typeof v === "object") out.push(...flattenTokens(v, [...path, k]));
  }
  return out;
}

// O seletor de cada grupo sai do PRÓPRIO arquivo de tokens (`$extensions.ui.aurea.selectors`), que
// é a mesma fonte que o `build-tokens.mjs` usa para emitir o CSS. Escrever um segundo mapa aqui
// seria a segunda verdade que este arquivo acabou de aprender a não ter.
const SELETORES = tokensDoc.$extensions["ui.aurea"].selectors;
// `[data-theme="dark"]` → `{"data-theme": "dark"}`. O atributo vai na PRÓPRIA amostra, e é o que
// faz `var(--chart-1)` resolver no valor que aquela linha documenta em vez de no tema da página.
// É a cascata funcionando como foi desenhada, em vez de contornada.
// UM OU MAIS ATRIBUTOS. Era um só até 20/08/2026, quando a marca `ember` entrou e trouxe
// `[data-brand="ember"][data-theme="dark"]` — duas condições, porque marca e tema são eixos
// independentes. Casar um par de cada vez faz a amostra carregar os DOIS atributos, e é isso que
// a linha precisa para resolver o valor que ela documenta em vez do tema da página.
function atributosDoEscopo(scope) {
  const sel = SELETORES[scope];
  if (!sel || sel === ":root") return {};
  const pares = [...sel.matchAll(/\[([a-z-]+)="([^"]+)"\]/g)];
  if (!pares.length || pares.reduce((n, m) => n + m[0].length, 0) !== sel.length) {
    throw new Error(`seletor de grupo em forma inesperada: ${scope} → ${sel}`);
  }
  return Object.fromEntries(pares.map(m => [m[1], m[2]]));
}

function tokensPage() {
  const all = flattenTokens(tokensDoc);
  const groups = [...new Set(all.map(t => t.type || "other"))].sort();
  const toc = groups.map(g => ({id: `type-${slug(g)}`, label: g}));
  return h("div", {className: "page-grid"}, h("div", {className: "page-main"},
    h("header", {className: "page-head"},
      h("h1", null, "Tokens"),
      h("p", {className: "page-lede"}, `${all.length} tokens in DTCG format ($value / $type) — the single source of the identity. The CSS is one output of this file, not the origin: no visual value is born outside a token.`)),
    ...groups.map(g => {
      const list = all.filter(t => (t.type || "other") === g);
      return h("section", {className: "block", key: g, id: `type-${slug(g)}`},
        h("h2", null, g, h("span", {className: "count"}, ` ${list.length}`)),
        // A `DataGrid` (S-02, 05/11/2026).
        gradeDoSite({label: `${g} tokens`, cabecalho: ["Token", "Applies under", "Value", "Preview"],
          linhas: list.map(t => [
            h("code", {className: "chip"}, `--${t.varName}`),
            // A coluna existe porque o nome sozinho NÃO identifica a linha: 70 dos 175 nomes valem
            // em mais de um grupo. Mostrar o seletor é a resposta honesta a "quando este valor
            // vale" — e é literalmente o que está no CSS gerado.
            h("code", {style: {fontSize: "var(--text-xs)", color: "var(--muted-foreground)"}},
              SELETORES[t.scope] || ":root"),
            h("code", {style: {fontSize: "var(--text-xs)", color: "var(--muted-foreground)"}}, t.value),
            // O atributo de escopo vai na PRÓPRIA amostra. Sem ele, a linha de `theme.light` era
            // pintada com o valor de `dark` numa página escura — mentira mais discreta que a caixa
            // vazia, e por isso pior.
            g === "color"
              ? h("span", {className: "swatch", ...atributosDoEscopo(t.scope), style: {background: `var(--${t.varName})`}})
              : g === "dimension"
              ? h("span", {className: "ruler", ...atributosDoEscopo(t.scope), style: {inlineSize: `var(--${t.varName})`}})
              : h("span", {style: {color: "var(--subtle-foreground)"}}, "—")])}));
    })),
    h(A.TableOfContents, {items: toc}));
}

// A página dos hooks. Não é item do modelo (ADR-0001) e é índice de área, como Tokens: o par
// preview+código do modelo não cabe aqui, porque hook não tem prévia estática — `useToast` só
// existe quando alguém clica, e uma caixa vazia com legenda seria o defeito do Chart de novo.
// O que ele tem é assinatura, exemplo e o que NÃO fazer, que é onde hook machuca.
function hooksPage() {
  const toc = hooks.map(g => ({id: slug(g.name), label: g.name}));
  return h("div", {className: "page-grid"}, h("div", {className: "page-main"},
    h("header", {className: "page-head"},
      h("h1", null, "Hooks"),
      h("p", {className: "page-lede"}, `${hooks.length} public hooks. They are API like any component `
        + `— they just have no registry card, because a card describes a component. Everything below `
        + `was read from the source file named on each one.`)),
    ...hooks.map(g => h("section", {className: "block", key: g.name, id: slug(g.name)},
      h("h2", null, g.name),
      // O caminho fica FORA do título e fora do `.chip`. Medido a 320px: dentro do chip ele
      // estourava o `<h2>`, e não adianta `overflow-wrap` — `.chip` é `inline-flex` com
      // `line-height:1`, uma caixa que não quebra por definição. Caminho de arquivo é conteúdo,
      // não etiqueta; num `<code>` de parágrafo ele quebra sozinho.
      h("p", {style: {...muted, marginTop: 0}},
        h("code", {style: {fontSize: "var(--text-xs)", overflowWrap: "anywhere"}}, g.source)),
      h("p", {style: muted}, g.lede),
      h("h3", null, "Signature"),
      h(A.CodeBlock, {language: "tsx", copyable: true, highlight: highlightCode}, g.signature),
      h("h3", null, "Example"),
      h(A.CodeBlock, {language: "tsx", copyable: true, lineNumbers: true, highlight: highlightCode}, g.example),
      h("h3", null, "Notes"),
      h(A.DataList, {items: g.notes.map(([term, value]) => ({term, value}))})))),
    h(A.TableOfContents, {items: toc}));
}

// ── shell dogfooded (comum a todas as páginas) ────────────────────────────────
// O molde da documentação da referência (ADR-0067): o topo em duas linhas — a logo da Aurea, o nome e
// a versão; embaixo, as áreas do site —, o menu à esquerda e o "On this page" à direita. Tudo é peça da
// Aurea: o `AppShell` (com a coluna da direita, feita para isto no passo 4), a `Sidebar` pelos
// `navItems` e o `TableOfContents`. As áreas não levam mais contagem (era ruído; o número vai para o
// título de cada página).
// "Getting Started", como a área da referência (lote U, SITE-03 — o Victor, 18/10/2026). Era "Docs" desde 15/10/2026,
// porque com o nome longo o topo do Início não cabia numa linha de 768 a 949.
// "Releases" depois de "Components", na ordem da barra da referência (lote U, 19/10/2026).
const AREAS = [["Getting Started", "getting-started.html", "start"], ["Components", "components.html", "components"],
  ["Releases", "releases.html", "releases"],
  ["Patterns", "patterns.html", "patterns"], ["Blocks", "blocks.html", "blocks"], ["Recipes", "recipes.html", "recipes"],
  ["Hooks", "hooks.html", "hooks"], ["Tokens", "tokens.html", "tokens"]];
// O ÍCONE de cada área (lote T, SITE-04: "o ícone em cada área do topo", como a linha das áreas da documentação da
// referência). Docs é o livro aberto dela; Components, os quatro losangos (o mais perto do dela); os outros, propostos.
const ICONE_DA_AREA = {start: "book-open", components: "diamonds-four", releases: "rocket", patterns: "puzzle-piece", blocks: "squares-four",
  recipes: "cooking-pot", hooks: "brackets-curly", tokens: "swatches"};

// O MENU de cada área, como itens da `Sidebar` (grupos com título; o id do item é o arquivo dele).
// Componentes: "Overview" e a lista em ordem ALFABÉTICA, como a da referência, com os selos
// "New"/"Updated" tirados dos dados. Os hooks ficam num grupo próprio no fim.
const seloBadge = nome => { const s = seloDe(nome); return s ? h(A.Badge, {size: "xs", tone: s === "New" ? "brand" : "neutral"}, s) : undefined; };
const item = (label, href, badge) => ({id: href, label, href: `./${href}`, ...(badge ? {badge} : {})});
const alfabetico = list => [...list].sort((a, b) => a.name.localeCompare(b.name));
// CADA ÁREA COM A SUA LATERAL, como na documentação da referência, onde cada área do topo tem a sua árvore (lote T,
// 17/10/2026 — o Victor, com as fotos de Tokens e Hooks mostrando a lista de componentes: "adivinha?"). Docs, Hooks e
// Tokens usavam o menu de Components. A área Getting Started sai da lista `DOCS` (SITE-03, lote U).
// O SITE B (aprovado em 26/10/2026): cada grupo é numerado (01, 02…), com o ícone numa bolinha na cor da categoria, e
// abre e fecha; os itens vão sem ícone, só o nome, como no desenho.
const GRUPOS_DOCS_B = {overview: ["compass", "blue"], handbook: ["book-open", "orange"], agents: ["robot", "green"]};
const nomeDoGrupoB = (n, rotulo, [icone, cor]) => h(Fragment, null,
  h("span", {className: "site-grupo-num"}, String(n).padStart(2, "0")),
  h("span", {className: "site-grupo-tile", "data-cor": cor}, h(A.Icon, {name: icone, size: "sm"})),
  h("span", {className: "site-grupo-nome"}, rotulo));
const menuDocs = () => DOCS.map((g, n) => ({id: g.id, label: nomeDoGrupoB(n + 1, g.label, GRUPOS_DOCS_B[g.id]), collapsible: true,
  items: g.paginas.map(nome => docs.find(d => d.nome === nome)).map(d => item(d.title, d.arquivo))}));
// O SITE B (01/11/2026, o Victor: "quero padronizar o sidebar ... como padrão com da docs"): a lateral de Components no
// padrão da Getting Started — cada FAMÍLIA é um grupo numerado, com o ícone na bolinha da cor dela, que abre e fecha; os
// itens são os componentes da família (sem os hooks, que moram na área Hooks). "All Components" fica no alto, sozinho.
const menuComponentes = () => [item("All Components", "components.html"),
  ...familiasB().map(f => ({id: `fam-${f.slug}`, label: nomeDoGrupoB(f.n + 1, f.cat, [f.icone, f.cor]), collapsible: true,
    items: f.itens.filter(x => x.kind !== "hook").map(x => item(x.name, `${slug(x.name)}.html`, seloBadge(x.name)))}))
    .filter(g => g.items.length)];
// AS LATERAIS DAS ÁREAS NO DESENHO B (02/11/2026 — o Victor, olhando a bancada: "esse itens não esta como referencia"):
// cada área tem a árvore do desenho aprovado — "Overview", o "On this page" (os links para as seções da página) e, onde o
// desenho tem, o FILTRO (Blocks por área, Patterns por componente, Releases por mês, Tokens por `$type`), cada item com a
// contagem. O filtro é um link com o endereço `#filtro/<valor>`: o script da página (`site-b/js/`) mostra só o grupo
// escolhido, e sem ele o link não faz nada e a página mostra tudo. Os rótulos dos grupos são os do desenho, que o CSS do
// site põe em mono maiúsculo nessas áreas (`.site-area-mono`).
// O filtro só existe na página da LISTA da área (`lista`, ex.: "patterns.html"). Nas outras páginas da área (um padrão, um
// bloco, uma nota de versão), o link leva à lista já filtrada (`./patterns.html#filtro/alert`) — o lote 118, 27/11/2026: na
// página de um padrão o link só mudava o `#` do endereço, e nada filtrava. O `id` fica `#filtro/…` (a ordem de leitura
// descarta os itens que não são página por ele).
const filtro = (label, valor, conta, lista, aqui) => ({id: `#filtro/${valor}`, label,
  href: aqui === lista ? `#filtro/${valor}` : `./${lista}#filtro/${valor}`,
  badge: h("span", {className: "site-conta"}, String(conta))});
const ancora = (label, id) => ({id: `#${id}`, label, href: `#${id}`});
const menuHooks = () => {
  const todos = alfabetico(fichas.filter(f => f.kind === "hook"));
  // O padrão de Components (o Victor, 03/11/2026: "quero mesmo sidebar dos outros, como dos componentes"): "All Hooks"
  // sozinho no alto e os hooks num grupo numerado, com o ícone na bolinha, que abre e fecha.
  return [item("All Hooks", "hooks.html"),
    {id: "hooks", label: nomeDoGrupoB(1, "Hooks", ["function", "teal"]), collapsible: true,
      items: todos.map(f => item(f.name, `${slug(f.name)}.html`, seloBadge(f.name)))},
  ];
};
// Os tipos de token (`$type`), contados no DTCG: o `$type` de um grupo vale para os de dentro.
const TIPOS_DE_TOKEN = (() => {
  const conta = {};
  const anda = (no, herdado) => {
    if (!no || typeof no !== "object") return;
    const tipo = no.$type ?? herdado;
    if ("$value" in no) { if (tipo) conta[tipo] = (conta[tipo] ?? 0) + 1; return; }
    for (const [k, v] of Object.entries(no)) if (!k.startsWith("$")) anda(v, tipo);
  };
  anda(tokensDoc, undefined);
  return Object.entries(conta).sort((a, b) => b[1] - a[1]);
})();
const menuTokens = (aqui = "tokens.html") => [{id: "overview", label: "Overview", items: [item("All Tokens", "tokens.html")]},
  {id: "by-type", label: "By $type", items: TIPOS_DE_TOKEN.map(([tipo, n]) => filtro(tipo, tipo, n, "tokens.html", aqui))},
  {id: "on-this-page", label: "On this page", items: [["Color roles", "color-roles"], ["Status colors", "status-scales"], ["Brands", "brands"],
    ["Radius", "radius"], ["Space", "space"], ["Type", "type"], ["Controls and density", "density"], ["Motion", "motion"], ["Shadow", "shadow"],
    ["Numbers", "numbers"], ["All tokens", "all-tokens"]].map(([l, id]) => ancora(l, id))}];
// A LATERAL QUE ACOMPANHA (o Victor, 27/11/2026, o lote 118, "ok" à proposta): um "All" só no alto ("All patterns", que
// era o "All Patterns" do Overview e o "All components" do filtro); e, na página de um padrão, o componente dele marcado,
// com os padrões dele abertos embaixo e o atual marcado, como a lateral de Components.
// E cada componente com o ÍCONE DA FICHA dele na bolinha da COR DA FAMÍLIA, como a lateral de Components (o Victor, 27/11/2026:
// "adicione icone de cores ou icone em cada opção como os sidebar dos outros").
const comIcone = cmp => {
  const ficha = fichas.find(f => f.name === cmp);
  const cat = ficha?.category || "Utilities";
  return h(Fragment, null, h("span", {className: "site-grupo-tile site-item-tile", "data-cor": corDaFamilia(cat), "aria-hidden": "true"},
    h(A.Icon, {name: ficha?.icon || ICONE_DA_FAMILIA[cat] || "cube", size: "sm"})), cmp);
};
const menuPatterns = (aqui = "patterns.html") => {
  const doAqui = patterns.find(p => `${p.slug}.html` === aqui);
  return [filtro("All patterns", "all", patterns.length, "patterns.html", aqui),
    {id: "by-component", label: "By component", items: Object.entries(patternsByComponent).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([cmp, list]) => ({...filtro(comIcone(cmp), slug(cmp), list.length, "patterns.html", aqui),
        ...(doAqui?.component === cmp ? {items: list.map(p => item(p.name, `${p.slug}.html`))} : {})}))}];
};
const menuBlocks = (aqui = "blocks.html") => [{id: "overview", label: "Overview", items: [item("All Blocks", "blocks.html")]},
  {id: "by-area", label: "By area", items: [filtro("Every area", "all", blocks.length, "blocks.html", aqui),
    ...Object.entries(blocksByCategory).map(([cat, list]) => filtro(cat, slug(cat), list.length, "blocks.html", aqui))]}];
const archetypeIds = Object.keys(contract.applicationPatterns.archetypes);
// O padrão de Components (o Victor, 03/11/2026): "All Recipes" sozinho no alto e as receitas num grupo numerado.
const menuRecipes = () => [item("All Recipes", "recipes.html"),
  {id: "archetypes", label: nomeDoGrupoB(1, "Recipes", ["cooking-pot", "orange"]), collapsible: true,
    items: archetypeIds.map(id => item(recipeTitle(id), `recipe-${slug(id)}.html`))}];
// Releases: "All Releases", "Health" e o filtro por mês, da mais nova à mais velha, como no desenho.
const MESES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const menuReleases = (aqui = "releases.html") => {
  const porMes = new Map();
  for (const r of linhasDeVersao) { const k = String(r.date).slice(0, 7); porMes.set(k, (porMes.get(k) ?? 0) + 1); }
  // Como o desenho: o número do mês em mono e um ponto de cor antes do nome (as cores de categoria, em ciclo); "··" e o
  // amarelo no "Every release".
  const PONTOS = ["blue", "orange", "green", "pink"];
  const mes = (num, cor, nome) => h(Fragment, null, h("span", {className: "site-mes-n", "aria-hidden": "true"}, num),
    h("span", {className: "site-mes-d", "data-cor": cor, "aria-hidden": "true"}), nome);
  return [{id: "overview", label: "Overview", items: [item("All Releases", "releases.html"), item("Health", "saude.html")]},
    {id: "by-month", label: "By month", items: [filtro(mes("··", "primary", "Every release"), "all", linhasDeVersao.length, "releases.html", aqui),
      ...[...porMes].sort((a, b) => b[0].localeCompare(a[0])).map(([k, n], i) =>
        filtro(mes(k.slice(5, 7), PONTOS[i % PONTOS.length], `${MESES_EN[Number(k.slice(5, 7)) - 1]} ${k.slice(0, 4)}`), k, n, "releases.html", aqui))]}];
};
// O menu do nativo: as peças do `@aurea-uds/native` que o site mostra, em ordem alfabética, como o dos componentes.
// No padrão da Docs, como a de Components (o Victor, 01/11/2026: "e o nativo?"): as famílias numeradas, que abrem e fecham.
const menuNativo = () => [item("All Components", "native.html"),
  ...familiasNativasB().map(f => ({id: `fam-${f.slug}`, label: nomeDoGrupoB(f.n + 1, f.cat, [f.icone, f.cor]), collapsible: true,
    items: f.itens.map(x => item(x.name, paginaNativa(x.name)))}))];
const MENUS = {native: menuNativo, start: menuDocs, releases: menuReleases, components: menuComponentes, hooks: menuHooks, tokens: menuTokens,
  patterns: menuPatterns, blocks: menuBlocks, recipes: menuRecipes};

// A LOGO da Aurea (06/11/2026, as decisões do Victor depois de ver o FigCraft): a estrela 2E (21/10/2026) no topo, a
// COMPLETA, com a boca e as bochechas (o Victor, 07/11/2026, olhando as três no topo: "B, com boca" — era a pequena de 32,
// sem boca), no lugar das quatro pétalas — que ficam guardadas em `assets/logo/antiga-quatro-petalas.svg` (o
// Victor, 13/10/2026: "não a perca"). Os arquivos saem de `scripts/gerar-logo.py`. A estrela tem as cores DELA (é a
// identidade), e não a da marca escolhida no site. O nome do lado é o texto do link, em Sora ExtraBold (o CSS do topo).
const LOGO_TOPO = readFileSync(join(outDir, "assets/logo/estrela-2e.svg"), "utf8")
  .replace(/ role="img"| aria-label="[^"]*"/g, "").replace("<svg ", '<svg width="100%" height="100%" ');
const mark = h("span", {className: "site-logo", "aria-hidden": "true", style: {display: "inline-flex", flex: "none"},
  dangerouslySetInnerHTML: {__html: LOGO_TOPO}});

// O BOTÃO "THEME" (o Victor, 14/10/2026: "crie um botão tema como da [referência]"): a escolha de tema da referência — o
// botão pequeno com o balde de tinta e "Theme", que abre a janelinha com as amostras redondas e o nome embaixo. Na
// Aurea os "temas" são as MARCAS (ADR-0036). Ele é vivo (a `Popover` da Aurea): quem monta é o `search.js`, sobre
// este lugar; aqui sai o botão parado, igual ao vivo, para a barra não pular. As cores vêm dos TOKENS — a da marca
// em hex, que é o que a `ColorSwatch` lê para pôr o "visto" claro ou escuro.
// AS 13 MARCAS (passo C das cores, 28/10/2026): a padrão, a Aurea Gold, sem `data-brand`; a Aurea Ember; e
// as 11 da paleta da 1.0, na ordem da proposta do Victor. O nome é o dele sem o "Aurea" da frente, que todas têm. A cor é o
// primário do tema escuro (nas 11 é o mesmo nos dois temas); as 11 estão em hex no arquivo de tokens.
const hexDoToken = t => t.$value.hex ?? linearSrgbParaHex(oklchParaLinearSrgb(t.$value.components));
const NOME_DA_MARCA = id => id.charAt(0).toUpperCase() + id.slice(1);
// A `ink` é a tinta sobre essa cor: o visto do escolhido no menu do celular.
const MARCAS = [{id: "", label: "Gold", color: hexDoToken(tokensDoc.base["brand-yellow"]), ink: hexDoToken(tokensDoc.base["brand-yellow-ink"])},
  ...Object.keys(tokensDoc.brand).filter(id => !id.startsWith("$"))
    .map(id => ({id, label: NOME_DA_MARCA(id), color: hexDoToken(tokensDoc.brand[id].dark.primary), ink: hexDoToken(tokensDoc.brand[id].dark["primary-foreground"])}))];
// A MESMA CAIXA DOS VIZINHOS (o Victor, 15/10/2026: "por que os ícones da direita estão tamanhos diferentes?"): o `sm`
// (32), como os outros botões do topo — na referência são todos de 32 a 34, com fundo. A letra fica a do `sm` (14): a
// referência põe 12 e a letra apagada nesse botão com um ajuste só dela; na Aurea é o `quiet` do `Button` (15/10/2026).
// Abaixo de 1024 ele é só o ícone (15/10/2026): com a palavra, o topo do Início não cabia numa linha entre 768 e 1023. O
// botão parado sai nas DUAS formas, cada uma na sua largura, para a barra não pular quando o vivo entra.
// Na pílula do site B (30/10/2026) ele é SÓ o ícone em toda largura, como no desenho: com a palavra, a pílula não cabia
// na tela de 1280 (medido). O vivo lê o `data-icon-only`.
const botaoTema = (somenteIcone = false) => somenteIcone
  ? h("span", {id: "site-theme-root", className: "site-theme", "data-brands": JSON.stringify(MARCAS), "data-icon-only": ""},
    h(A.IconButton, {icon: "palette", label: "Design theme", variant: "tertiary", size: "sm"}))
  : h("span", {id: "site-theme-root", className: "site-theme", "data-brands": JSON.stringify(MARCAS)},
  h(A.Button, {size: "sm", variant: "tertiary", quiet: true, leadingIcon: "paint-bucket", "aria-label": "Design theme",
    className: "hide-below-lg"}, "Theme"),
  h(A.IconButton, {icon: "paint-bucket", label: "Design theme", variant: "tertiary", size: "sm", className: "site-so-estreito"}));

// O GITHUB no topo, por último, como o da referência (o Victor, 15/10/2026: "adicione também o ícone lá em cima do
// github"): o botão redondo da busca, com o logo oficial — o `IconButton` aceita o desenho do app desde 15/10/2026.
// Sem o número de estrelas, pelo mesmo motivo da nota do Início.
// No celular ele sai da barra (a `hide-below-md` do core): com os botões de 44 da Aurea a barra quebrava em duas
// linhas (medido em 375). A referência o põe dentro do menu do celular; o menu do `Header` só leva os links do site.
// A CHAVE DE TEMA (o Victor, 15/10/2026: "A, B, C, pode"): a de três posições do topo da referência — claro, escuro e
// sistema —, o `ThemeToggle mode="light-dark-system"`. Viva no `search.js` (sob o mesmo provedor da busca), que guarda
// a escolha; aqui sai a peça parada, no lugar dela. No Início ela sai da barra no celular e entra no menu.
const chaveDeTema = (classe) => h("span", {className: classe ? `site-theme-switch ${classe}` : "site-theme-switch", "data-site-theme-switch": ""},
  h(A.ThemeToggle, {mode: "light-dark-system"}));

const botaoGitHub = (classe = "hide-below-md") => h(A.IconButton, {icon: GitHub, label: "GitHub", variant: "tertiary", size: "sm", href: REPO, ...NOVA_ABA, className: classe});


// AS ÁREAS NA FOLHA DO MENU DO CELULAR (o item 10): o ícone num círculo tingido de 40, nas cores e com os ícones da
// bancada aprovada; a área atual com o selo "You are here". As cores são as de categoria da Aurea.
const AREA_NO_MENU = {start: ["book-open", "green"], components: ["squares-four", "blue"], releases: ["rocket-launch", "pink"],
  patterns: ["puzzle-piece", "orange"], blocks: ["sidebar-simple", "green"], recipes: ["cooking-pot", "pink"],
  hooks: ["brackets-curly", "teal"], tokens: ["file", "blue"]};
const lugarDoMenu = section => {
  const atual = section === "native" ? "components" : section;
  const areas = AREAS.map(([label, href, id]) => ({id, label, icon: AREA_NO_MENU[id][0], tone: AREA_NO_MENU[id][1],
    href: `./${section === "native" && id === "components" ? "native.html" : href}`, ...(id === atual ? {current: true} : {})}));
  return h("span", {id: "site-menu-root", className: "site-menu-lugar", "data-areas": JSON.stringify(areas),
    "data-repo": REPO, "data-changelog": "./releases.html"});
};

function topoDoSite(section) {
  // SEM a versão ao lado da logo (o Victor, 15/10/2026: "do topo retire a versão"), como na referência; ela continua
  // no selo da abertura do Início. O nome, com 16 em peso 600, como o dela.
  const brand = h("a", {href: "./index.html", className: "site-brand"}, mark, h("strong", null, "Aurea"));
  // O TOPO ÚNICO (S-09 — o Victor, 05/11/2026: "não tem o que desenhar, use o que já foi feito e aprovado"): o Início usa
  // o MESMO topo das outras páginas. Saiu o topo próprio dele (os links soltos, "Docs", a lupa, o "Theme" com a palavra e
  // a setinha de 768 a 1023).
  const topbar = h(Fragment, null,
    // A BUSCA (ADR-0067; o Victor, 13/10/2026: "faltou o buscar"): o botão da referência, com o atalho
    // à mostra. Quem abre é o `search.js` (a `CommandPalette` da Aurea, viva), com Ctrl+K ou o clique;
    // sem JavaScript o botão leva ao catálogo, onde está a lista inteira. No Início, como no da
    // referência, a busca é SÓ o ícone, junto das outras chaves (o Victor, 13/10/2026).
    // As teclas SEPARADAS, uma caixinha cada, como a busca da referência (o Victor, 15/10/2026: "o Ctrl K separado").
    // NO CELULAR (lote U, 19/10/2026, "tudo como ela"): a busca larga sai e entra a lupa, depois do GitHub, como no topo
    // da referência a 375; a chave claro/escuro desce para o alto da gaveta; o GitHub fica. O botão da gaveta, o `AppShell`
    // põe por último. Tudo numa linha, com os 44 de toque da Aurea.
    // NO SITE B (31/10/2026) a busca é a primeira das ações, a 6 da paleta, como no desenho.
    // O nome "Search" também no `aria-label` (31/10/2026): de 1121 a 1334 a palavra some e fica a lupa, e o link ficava
    // sem nome (o axe pegou em toda página). O nome falado é o mesmo da palavra escrita (WCAG 2.5.3).
    h("span", {className: "site-actions"},
      h(A.Button, {variant: "tertiary", leadingIcon: "magnifying-glass", kbd: ["Ctrl", "K"], "aria-label": "Search",
        className: "site-search hide-below-md", href: "./components.html", "data-site-search": ""}, "Search"),
      // NO CELULAR DO SITE B (30/10/2026): a lupa, a marca e o menu, nessa ordem, e o GitHub sai da barra — o desenho.
      h(A.IconButton, {icon: "magnifying-glass", label: "Search", variant: "tertiary", size: "sm", href: "./components.html",
        "data-site-search": "", className: "site-so-celular"}),
      // A MARCA (20/08/2026, ADR-0036) ao lado do tema, porque são o mesmo tipo de chave — desde 14/10/2026 no botão
      // "Theme" da referência, e não mais numa caixa de seleção.
      botaoTema(true),
      // A chave de três posições do topo da referência (15/10/2026): claro, escuro e sistema.
      chaveDeTema("hide-below-md"),
      botaoGitHub("hide-below-md"),
      // O MENU DO CELULAR DO SITE B (o item 10, aprovado em 01/11/2026): abaixo de 768, a folha que sobe de baixo
      // (`Drawer side="bottom"`), viva no `search.js` (`site.tsx`). Aqui sai só o lugar, vazio, com os dados; o vivo põe
      // nele o botão "Menu" e, só então, o botão da gaveta do `AppShell` sai (sem JavaScript a gaveta de sempre fica).
      lugarDoMenu(section)),
    // AS ÁREAS são a segunda linha do `Header` (`headerTabs`, lote T): elas saíram daqui. O `Header` as põe por último na
    // ordem do Tab, depois das ações — a regra da `ordem-de-foco.spec.ts` (WCAG 2.4.3, 14/10/2026) continua valendo.
  );
  return {brand, topbar};
}

// O índice da página vai para a coluna da direita. As páginas de ÁREA ainda montam o próprio
// `page-grid` com o `TableOfContents` dentro: aqui ele é separado, sem reescrever as cinco.
function separarToc(inner) {
  if (inner && !React.isValidElement(inner) && inner.node) return inner;
  const filhos = React.Children.toArray(inner?.props?.children);
  if (inner?.props?.className === "page-grid" && filhos.length === 2 && filhos[1].props?.items) {
    return {node: filhos[0].props.children, toc: filhos[1].props.items};
  }
  return {node: inner, toc: []};
}

function shell(activeHref, inner, section = "components") {
  const {node, toc} = separarToc(inner);
  const {brand, topbar} = topoDoSite(section);
  // No nativo, "Components" leva à lista do nativo: a chave troca o site, e as áreas acompanham. No Início, nenhuma área
  // fica levantada: ele não é área.
  const areaAtual = section === "native" ? "components" : section === "home" ? "" : section;
  const areasDoSite = AREAS.map(([label, href, id]) => ({value: id, label, href: `./${section === "native" && id === "components" ? "native.html" : href}`}));
  // A barra de cima: as áreas numa cápsula (a `SegmentedControl` com links) e as ações. A mesma no Início e nas outras.
  const barraDeCima = h(Fragment, null,
    h("div", {className: "site-areas"}, h(A.SegmentedControl, {label: "Sections", size: "xl", value: areaAtual, items: areasDoSite, selectedStyle: "neutral"})),
    topbar);
  // O sprite é INLINE nesta página (external <use> via file:// esbarra em CORS), então a base é vazia.
  if (section === "home") {
    // O Início não tem lateral: o topo e o conteúdo, sem o AppShell (que sempre desenha a lateral). O TOPO ÚNICO (S-09,
    // 05/11/2026): a MESMA pílula das outras páginas — o `Header` `pill` que embaça, na largura `docs`, com a barra de
    // cima delas; o `site-shell` no Início leva junto as medidas dela. Sem a gaveta do `AppShell`, as áreas que saem da
    // pílula abaixo de 1121 vão para o menu do site B, que no Início aparece já a partir dessa largura (`celular.css`).
    return renderToStaticMarkup(h(A.AureaProvider, {spriteUrl: ""}, h("div", {className: "site-home site-shell"},
      h("a", {className: "skip-link", href: "#main"}, "Skip to content"),
      h(A.Header, {variant: "pill", blurred: true, maxWidth: "docs", brand}, barraDeCima),
      h("main", {id: "main", tabIndex: -1}, node),
      rodapeDoSite(), avisoDeNovaAba())));
  }
  const menu = (MENUS[section] || menuComponentes)(activeHref || undefined);
  // A CHAVE WEB | NATIVE (bloco 1, o 5-A): a "Tabs em pílula" da referência, na ponta da linha das áreas (medida em
  // 17/10/2026: abas de 24, letra 14, cápsula de 32). Ela leva à MESMA peça do outro lado quando existe; senão, à lista.
  const nomeAqui = activeHref ? activeHref.replace(/^native-/, "").replace(/\.html$/, "") : null;
  const daWeb = activeHref && section === "native" ? fichas.find(f => slug(f.name) === nomeAqui && f.platforms?.web && f.platforms.web !== "planned") : null;
  const doNativo = activeHref && section !== "native" ? nativos.find(n => slug(n) === nomeAqui) : null;
  // No site B (31/10/2026), a chave do desenho: o escolhido levantado, sem o fio, e a janela do navegador no "Web".
  const chavePlataforma = h(A.SegmentedControl, {label: "Platform", size: "lg", fullWidth: true, selectedStyle: "emphasis", value: section === "native" ? "native" : "web",
    items: [
      {value: "web", label: h(Fragment, null, h(A.Icon, {name: "browser"}), "Web"),
        href: section === "native" ? (daWeb ? `./${slug(daWeb.name)}.html` : "./components.html") : `./${activeHref || "components.html"}`},
      {value: "native", label: h(Fragment, null, h(A.Icon, {name: "device-mobile"}), "Native"),
        href: section === "native" ? `./${activeHref}` : doNativo ? `./${paginaNativa(doNativo)}` : "./native.html"}]});
  return renderToStaticMarkup(h(A.AureaProvider, {spriteUrl: ""},
    // O ARRANJO DE DOCUMENTAÇÃO da referência (lote T, 17/10/2026 — o Victor: "quero sidebar como da referência, que
    // não seja mais flutuante", e o conteúdo centralizado): `layout="docs"` (o bloco de 1400 no centro) e a lateral
    // SEM CAIXA (`sidebarVariant: "plain"`). Troca a decisão de 13/10/2026 ("sidebar precisa ser o nosso flutuante").
    // As áreas do site são a segunda linha da barra (`headerTabs`), com o ícone, e a linha de ponta a ponta embaixo
    // (`headerDivider`). Variantes do componente, e não regra do site (o Victor, 13/10/2026: "não edite componente
    // nosso, deve sempre criar novas variações").
    // O TOPO DO SITE B (aprovado em 26/10/2026): a pílula que flutua, com as áreas NA linha da marca, numa cápsula com a
    // atual levantada (a `SegmentedControl` com links), e o fundo que embaça. Abaixo de 1024 as áreas saem da pílula e
    // entram na gaveta; a chave Web | Native sobe para o alto da lateral, como no desenho.
    h(A.AppShell, {brand, header: barraDeCima,
      // A LATERAL DO SITE B: o bloco de canto 22 (a `Sidebar` flutuante, a de sempre da Aurea), com o item atual na
      // cápsula levantada e o ponto amarelo (`segment-dot`, ADR-0082).
      headerVariant: "pill", headerBlurred: true, contentVariant: "plain", layout: "docs", sidebarIndicator: "segment-dot",
      // O PADRÃO NOVO DO SHELL (o lote 156, 0.113.0) traz o botão de recolher e a chave de tema; o site tem a dele (no alto
      // da gaveta e na pílula) e não recolhe a lateral: os dois desligados, e o site fica como era.
      sidebarCollapsible: false, themeToggle: false,
      className: `site-shell site-area-${section}${["tokens", "patterns", "blocks", "releases"].includes(section) ? " site-area-mono" : ""}`,
      // A chave claro/escuro no alto da gaveta do celular, como a da referência (lote U, 19/10/2026): no topo ela não cabe.
      // A ORDEM É A DO HTML (31/10/2026): a chave Web | Native e as áreas da gaveta vêm ANTES da lista, e a lista é a
      // `Sidebar.Nav` aqui dentro, e não o `navItems` (que a lateral põe primeiro). Subir a chave com `order:-1` mudava o
      // que se vê e não o que se tabula — a `ordem-de-foco.spec.ts` (WCAG 2.4.3) reprovou em toda página.
      navigation: h(Fragment, null, h("div", {className: "site-gaveta-topo"}, chaveDeTema()),
        // A chave Web | Native só onde o desenho a tem: a Getting Started e Components (o nativo inclusive).
        ["start", "components", "native"].includes(section) ? h("div", {className: "site-plataforma"}, chavePlataforma) : null,
        h("div", {className: "site-gaveta-areas"}, h(A.NavList, {"aria-label": "Sections",
          items: areasDoSite.map(a => ({id: a.value, label: a.label, href: a.href, icon: ICONE_DA_AREA[a.value]}))})),
        h(A.Sidebar.Nav, {items: menu, current: activeHref || undefined, label: "Contents"})),
      // O ÍNDICE DO SITE B: o mesmo bloco, com o anel de leitura e o item atual na cápsula levantada (as duas variações do
      // `TableOfContents`, protótipo) e o "Back to top" no pé.
      ...(toc.length ? {aside: h(Fragment, null,
        h(A.TableOfContents, {items: toc, progress: true, indicator: "segment"}),
        // AUR-016 (P2, bancada de 14/12/2026): o `Button` terciário da Aurea, com o ícone na frente.
        h(A.Button, {variant: "tertiary", size: "lg", leadingIcon: "arrow-up", href: "#", className: "site-toc-topo"}, "Back to top")),
        asideLabel: "On this page"} : {})},
      node),
    rodapeDoSite(), avisoDeNovaAba()));
}
// O RODAPÉ DO SITE B: uma linha, na largura do bloco — o texto à esquerda, os links à direita.
function rodapeDoSite() {
  return h("footer", {className: "site-rodape"},
    h("p", null, `© ${ANO} Aurea UDS. Open source under Apache-2.0.`),
    // "Site footer", e não "Footer" (31/10/2026): a página do rodapé de exemplo tem o próprio menu "Footer", e dois
    // menus com o mesmo nome confundem o leitor de tela (o axe pegou: `landmark-unique`).
    h("nav", {className: "site-rodape-links", "aria-label": "Site footer"},
      // AUR-016 (P1, bancada de 14/12/2026): cada link é o `Button` terciário da Aurea (o mesmo de pílula com fundo ao passar
      // o mouse que o rodapé desenhava à mão), abrindo noutra aba como antes.
      // Item 92: a página de versões, em inglês. O CHANGELOG do repositório é em português e grande demais para o GitHub mostrar.
      h(A.Button, {variant: "tertiary", size: "lg", href: "./releases.html"}, "Changelog"),
      h(A.Button, {variant: "tertiary", size: "lg", href: `${REPO}/blob/main/LICENSE`, ...NOVA_ABA}, "License"),
      // Item 94: o que o site leva de outros, com a licença de cada um (gerado pelo `licencas-do-site.mjs` no `build:live`).
      h(A.Button, {variant: "tertiary", size: "lg", href: "./third-party-licenses.txt"}, "Third-party licenses"),
      h(A.Button, {variant: "tertiary", size: "lg", href: REPO, ...NOVA_ABA}, "GitHub")));
}

// ── assets: catalog.css (fontes+core+chrome) e catalog.js (abas+tema) ─────────
const fontsCss = readFileSync(daAurea("fonts", "dist", "fonts.css"), "utf8")
  .replace(/url\("\.\.\/files\/([^"]+)"\)/g, (_, file) =>
    `url("data:font/woff2;base64,${readFileSync(daAurea("fonts", "files", file)).toString("base64")}")`);
const coreCss = readFileSync(daAurea("core", "dist", "aurea.css"), "utf8");
// A folha ESTRUTURAL do motor de grafo, exatamente como o `install` do DependencyGraph manda o
// consumidor fazer — e o catálogo É um consumidor. Só o `base.css`: o `style.css` é a identidade
// deles (raio 3px, #1a192b, sombras) e nunca entra. Sem isto, `.react-flow__node` não é
// `position:absolute` e os cinco nós descem em cascata pela página, cada um 67px abaixo do
// anterior — medido no navegador em 09/08/2026, e foi o que sobrou depois de o SSR já estar
// certo. Ela entra ANTES da camada `aurea` para que o nosso token continue mandando na cor.
const grafoCss = readFileSync(join(root, "node_modules/@xyflow/react/dist/base.css"), "utf8");
const sprite = readFileSync(daAurea("icons", "dist", "aurea-icons.svg"), "utf8");
// O sprite embutido leva os glifos que as páginas REALMENTE usam — e agora isso é MEDIDO no
// HTML emitido (`#i-<nome>`), não uma lista escrita à mão. A lista à mão desatualizava sozinha:
// um exemplo novo com ícone fora dela renderizava um <use> para um símbolo inexistente, ou
// seja um ícone invisível — e nenhum gate pega isso, porque o sprite é inline e não há 404.
function spriteFor(htmls) {
  const vistos = [...new Set(htmls.flatMap(x => [...x.matchAll(/#i-([a-z0-9-]+)/g)].map(m => m[1])))];
  // A FORMA CHEIA de todo ícone usado vai junto (21/10/2026). O item escolhido troca para ela (Sidebar, BottomNav, a
  // chave de tema), e a página pronta só tem a do item que já nasce escolhido: no site, o BottomNav perdia o ícone ao
  // clicar em "Service" e "Profile" (`wrench-fill`, `user-fill`). A chave de tema de 15/10 era o mesmo defeito, e o
  // conserto dela (os estados vivos, abaixo) valia só para ela. Com a parte viva em toda caixa, qualquer peça pode
  // trocar de item — então a regra é de todo ícone, medida: 86 formas cheias, 32,7 KB a mais no desenho embutido.
  const usados = [...new Set([...vistos, ...vistos.map(id => `${id}-fill`)
    .filter(id => sprite.includes(`<symbol id="i-${id}"`))])].sort();
  const faltando = usados.filter(id => !sprite.includes(`<symbol id="i-${id}"`));
  if (faltando.length) throw new Error(`sprite: glifo(s) inexistente(s) no pacote de ícones: ${faltando.join(", ")}`);
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${
    usados.map(id => sprite.match(new RegExp(`<symbol id="i-${id}"[\\s\\S]*?</symbol>`))[0]).join("")}</svg>`;
}

const chrome = `
/* Catálogo — chrome próprio mínimo; o resto é componente Aurea. Espaçamento tokenizado. */
.page-head { display:grid; gap:var(--space-3); margin-bottom:var(--space-6); }
/* A linha QUEBRA: sem isso o botão "Copy Markdown" espremia o título a 81px no celular, e ele quebrava no meio da
   palavra (14/10/2026). Agora o botão desce quando não cabe ao lado. */
.page-head-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4); }
.page-pills { display:flex; flex-wrap:wrap; gap:var(--space-2); }
/* overflow-wrap:anywhere — nome de componente é uma palavra só e pode ser longa
   ("CommandPaletteShell" mede 315px no display serif): a 320px ela empurrava a página e
   fazia a única rolagem lateral que sobrou na varredura. Palavra quebrada é melhor que
   layout quebrado, e a regra do projeto é nunca rolar de lado. */
.page-head h1 { margin:0; font-family:var(--font-heading); font-size:var(--text-3xl); line-height:var(--text-3xl-leading); font-weight:var(--weight-semibold); overflow-wrap:anywhere; }
.page-lede { max-width:70ch; margin:0; color:var(--muted-foreground); font-size:var(--text-base); line-height:var(--leading-relaxed); }
.block { margin-bottom:var(--space-8); }
/* Toda seção mostra o conteúdo numa SUPERFÍCIE, com o mesmo raio do demo — é a identidade
   da Aurea (CLAUDE.md) e o que tira a sensação de peças soltas: antes o demo tinha card de
   22px, o código uma caixa de 16px e Reference/Features nada, só um fio embaixo do título.
   O fio saiu: quem separa as seções agora é o espaço e a borda da própria caixa. */
.block { display:grid; gap:var(--space-3); }
.block > h2 { margin:0; font-family:var(--font-heading); font-size:var(--text-2xl); line-height:var(--text-2xl-leading); font-weight:var(--weight-semibold); }
.usage-points { margin:0; padding-inline-start:calc(var(--space-6) + var(--space-5)); display:grid; gap:var(--space-2); color:var(--muted-foreground); line-height:var(--leading-relaxed); }
/* A caixa de código do Usage é a do CodeBlock, sem ajuste (lote T, SITE-08 — o Victor: "a caixa do usage deles é mais
   baixa"): o recheio de 16 do componente, perto dos 14 da referência. */
.block > pre { margin:0; }
.block > dl, .block > ul { margin:0; padding:var(--space-6); border:var(--border-width) solid transparent; border-radius:var(--radius-card); background:var(--card); }
/* chip que embrulha um Status: o texto do Status já traz a cor certa, o chip só dá a
   cápsula para a linha ficar alinhada com as outras da Reference. */
.chip-status .status { font:inherit; line-height:1; min-width:0; }
/* o chip-status embrulha um Status, então quem trunca é o rótulo DELE — mesma razão do
   .chip-text: sem isto, a 320px o pill de "native: planned" perdia a borda direita. */
.chip-status .status-label { min-width:0; overflow:hidden; text-overflow:ellipsis; }
.block > h2 .count { color:var(--subtle-foreground); font-family:var(--font-code); font-size:var(--text-sm); }
/* A CAIXA CRESCE COM O EXEMPLO (ADR-0081, 24/10/2026 — substitui a altura fixa da ADR-0002): com toda variação à mostra,
   42 caixas rolavam por dentro. A fórmula de antes vira a MÍNIMA — o teto é o 32rem da referência; abaixo disso ela cede
   à janela (19rem cobre topo + cabeçalho da página + respiro): 359 na tela do Victor, perto dos 350 da referência.
   ~~A prévia em documento próprio (o iframe) mantém a altura fixa: ela rola dentro do documento dela.~~ → A MOLDURA TAMBÉM
   CRESCE (06/11/2026, ADR-0093): a altura fixa é a de partida; o documento dela diz a altura do conteúdo, e o pai a põe na
   moldura (data-altura="conteudo") — a caixa solta a altura e a acompanha. Só a moldura data-altura="fixa" (a que
   mostra a rolagem) fica.
   O padding zerado é obrigatório: a .demo do core carrega --card-pad, e essa moldura de 20px
   é o que fazia o painel flutuar dentro do card em vez de preencher. */
.demo:has(.demo-frame) { height:var(--demo-height); }
.demo:has(.demo-frame[data-altura="conteudo"]) { height:auto; }
.demo-frame[data-altura="conteudo"] { flex:none; }
.demo { --demo-height:clamp(calc(var(--space-16) * 3 + var(--space-8)), calc(100dvh - var(--space-16) * 4 - var(--space-12)), calc(var(--space-16) * 8)); min-height:var(--demo-height); display:flex; flex-direction:column; padding:0; border:var(--border-width) solid transparent; border-radius:var(--radius-card); background:var(--card); overflow:hidden; }
/* As abas (.demo-tabs), os painéis (.demo-panel) e o código (.demo-code) do demo são os do core (a peça
   CodeBlock preview): o site não repete as regras deles (a trava do site, lote T, 17/10/2026). */
.demo-lede { margin:0 0 var(--space-3); }
/* preview em documento próprio (só o AppShell hoje): o iframe ocupa o painel inteiro e o painel
   larga o padding — a moldura já é o card, e o shell lá dentro tem a margem dele. */
.demo-panel:has(> .demo-frame) { padding:0; }
.demo-frame { flex:1; align-self:stretch; width:100%; min-height:0; border:0; border-radius:var(--radius-card); }
/* O DOCUMENTO da moldura (21/10/2026). O Victor viu no site as 43 molduras com o fundo da PÁGINA (cinza, e não o preto
   da caixa) e a peça no canto de cima, à esquerda — o rótulo do ColorField e do DatePicker cortado pelo canto de 22. A
   regra não se repete: o #root da moldura É a caixa de prévia do core (o fundo, o recheio e o centro); aqui só entra o
   que é da moldura — ocupar a altura dela. A moldura que é PÁGINA fica com a altura e o fundo, sem o centro: quem monta
   o próprio arranjo (a lateral, o AppShell) e quem traz o h1 do documento (a abertura de página, que rola dentro da
   moldura — centralizada, ela passava 372 da caixa por cima, onde a rolagem não alcança). */
.embed-doc { min-height:100dvh; display:flex; flex-direction:column; background:var(--surface-inset); }
.example { display:grid; gap:var(--space-3); margin-top:var(--space-5); }
.example h3 { margin:0; font-family:var(--font-heading); font-size:var(--text-xl); line-height:var(--text-xl-leading); font-weight:var(--weight-semibold); }
.facts { display:grid; grid-template-columns:auto minmax(0,1fr); gap:var(--space-3) var(--space-5); margin:0; }
.facts dt { color:var(--subtle-foreground); font-weight:500; }
.facts dd { margin:0; }
/* Altura ÚNICA para todo chip: antes o .chip era inline-block com line-height 1.6 e o
   .chip-status era flex com o Status dentro — 25,19px contra 25,59px na mesma fila
   (auditoria 26/07, A4). A moldura já era igual; o que faltava era travar a caixa. */
/* white-space:nowrap fecha a outra metade do A4 de 26/07: o line-height 1 acima resolveu
   a herança, mas o rótulo longo ("value / defaultValue") ainda embrulhava em duas linhas e
   o chip media 26px numa fila de 24px. Altura de componente não depende do texto.
   (Sem backtick neste comentário: ele vive DENTRO de um template literal.) */
.chip { display:inline-flex; align-items:center; min-height:var(--space-6); padding:0 var(--space-2); border:var(--border-width) solid transparent; border-radius:var(--radius-control); background:var(--secondary); color:var(--secondary-foreground); font:var(--text-xs)/1 var(--font-code); white-space:nowrap; max-width:100%; text-decoration:none; }
.chip-text { min-width:0; overflow:hidden; text-overflow:ellipsis; }
@media (hover:hover) { a.chip-link:hover { color:var(--primary); border-color:transparent; } }
/* a bala da lista entra na caixa: o recuo dela soma ao padding da superfície. */
.features { display:grid; gap:var(--space-2); padding-inline-start:calc(var(--space-6) + var(--space-5)); color:var(--muted-foreground); line-height:1.6; }
/* .grid saiu daqui na Fase 11 (achado A13) e passou a vir do CORE. Esta redefinicao era o
   motivo de o componente Grid parecer pronto em toda pagina deste catalogo e chegar sem nada
   no consumidor: funcionava na nossa documentacao e em lugar nenhum. O teste real da regra do
   core e' esta pagina continuar identica ao pixel — 15rem == 240px. */
.tile { display:block; padding:var(--space-4); border:var(--border-width) solid transparent; border-radius:var(--radius-card); background:var(--card); color:inherit; text-decoration:none; }
@media (hover:hover) { .tile:hover { border-color:transparent; } }
.tile p { margin:var(--space-2) 0 0; color:var(--muted-foreground); font-size:var(--text-sm); }
/* amostra de token: cor num quadrado de raio de controle, dimensão numa régua da largura
   do próprio valor — a prova visual vem do token, não de um número copiado à mão. */
.swatch { display:block; inline-size:var(--space-10); block-size:var(--space-6); border:var(--border-width) solid transparent; border-radius:var(--radius-sm); box-shadow:var(--shadow-sm); }
/* Sem linha (ADR-0072): a amostra perdeu o fio, e a cor igual ao fundo da linha sumia (o --white no claro). A sombra
   pequena separa, como na amostra do ColorSwatch. */
.ruler { display:block; block-size:var(--space-2); max-inline-size:100%; border-radius:var(--radius-full); background:var(--primary); }
/* Lado a lado enquanto a linha tem 512 ou mais, e um embaixo do outro abaixo disso, como o da referência (cada coluna,
   (512 - 16) / 2 = 248). Quando só existe um, ele ocupa a linha (o "próximo" à direita), como lá. */
.prevnext { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, calc((var(--space-16) * 8 - var(--space-4)) / 2)), 1fr)); gap:var(--space-4); margin-block:var(--space-8); }
.pn { display:grid; container-type:inline-size; gap:var(--space-2); min-inline-size:0; padding:var(--space-4); border-radius:var(--radius-card); color:inherit; font-size:var(--text-sm); text-decoration:none; }
@media (hover:hover) { .pn:hover { background:var(--secondary); } }
.pn-next { text-align:end; }
.pn-nome { display:flex; align-items:center; gap:calc(var(--space-1) + var(--space-05)); min-inline-size:0; font-weight:var(--weight-medium); }
.pn-next .pn-nome { justify-content:flex-end; }
.pn-nome strong { font-weight:inherit; font-size:min(var(--text-sm), (100cqi - var(--space-6)) / var(--g1-palavra, 1)); overflow-wrap:break-word; }
/* ── O MOLDE NOVO (ADR-0067) ─────────────────────────────────────────────────────────────────
   O topo em duas linhas: em cima, a logo, o nome e a versão, a BUSCA no meio (como a da referência, 400 de
   largura) e as ações; embaixo, as áreas do site. */
.site-brand { display:flex; align-items:center; gap:var(--space-2); color:inherit; text-decoration:none; }
.site-brand strong { font-size:var(--text-base); font-weight:var(--weight-semibold); }
.site-actions { display:flex; align-items:center; gap:var(--space-2); }
/* A busca ENCOLHE antes de empurrar as ações para a linha de baixo, como a da referência (a 768 ela tem 255 lá): parte de
   zero, cresce até 400 e, com a sobra, fica no meio (lote T — a 768, com a largura fixa, as ações desciam). */
/* Na pílula do site B a busca tem o tamanho dela (o desenho): "Search" e as teclas. */
.site-search { flex:none; justify-content:flex-start; }
/* As teclas na PONTA do botão, como a busca da referência. Desde que são uma caixinha por tecla (15/10/2026), elas moram
   num invólucro (".btn-kbds"): é ELE que vai para a ponta — a regra só na tecla parou de alcançar (o Victor viu). */
.site-search > .kbd, .site-search > .btn-kbds { margin-inline-start:auto; }
/* "Related Components" em cartões, e o "All Components" em grade de 3, como a referência. */
.related-grid, .cat-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, calc(var(--space-16) * 4 - var(--space-4))), 1fr)); gap:var(--space-4); }
.cat-grid { gap:var(--space-10) var(--space-4); }
.related-card { display:grid; gap:var(--space-1); padding:var(--space-4); border:var(--border-width) solid transparent; border-radius:var(--radius-card); background:var(--card); color:inherit; text-decoration:none; }
@media (hover:hover) { a.related-card:hover { border-color:transparent; } }
.related-card span { color:var(--muted-foreground); font-size:var(--text-sm); }
.cat-card { position:relative; display:grid; gap:var(--space-2); }
/* O componente de verdade, parado (elemento nosso): inerte, recortado na caixa e um pouco menor. */
.cat-card-preview { display:flex; align-items:center; justify-content:center; aspect-ratio:4 / 3; padding:var(--space-4); overflow:hidden; border:var(--border-width) solid transparent; border-radius:var(--radius-card); background:var(--surface-inset); zoom:.8; }
.cat-card-icon { color:var(--muted-foreground); }
.cat-card-foot { display:flex; align-items:center; gap:var(--space-2); }
.cat-card-name { color:var(--foreground); font-weight:var(--weight-medium); text-decoration:none; }
/* O link cobre o cartão inteiro: a prévia não mora DENTRO dele (botão dentro de <a> é HTML inválido). */
.cat-card-name::after { content:""; position:absolute; inset:0; border-radius:var(--radius-card); }
@media (hover:hover) { .cat-card:hover .cat-card-preview { border-color:transparent; } }
.cat-card-name:focus-visible { outline:none; }
.cat-card-name:focus-visible::after { outline:var(--focus-width) solid var(--focus); outline-offset:var(--focus-offset); }
/* A "ALL COMPONENTS" NO SITE B (aprovada pela bancada em 01/11/2026). O palco é o da Introduction ("intro-palco"), com a
   busca e a chave Grade | Lista; as três peças que flutuam são as dela ("intro-peca", "intro-boia"). */
/* Sem o índice da direita (o desenho não tem): a página ocupa também a coluna dele, e o bloco não para nos 900 do texto. */
@media (min-width:80em) { .site-shell:has(.cat-b) > .content.content { grid-column:3 / 5; } }
.app-shell-docs > .content > .cat-b { max-inline-size:none; }
/* O trilho no --fill-1 (no claro, o --fill-2 deixava o "List" a menos de 4,5:1 — o mesmo achado da chave Web | Native). */
.cat-vista .segmented { background:var(--fill-1); }
.cat-palco { min-block-size:calc(var(--space-12) * 6 + var(--space-3)); }
.cat-palco-texto { inline-size:64%; }
.cat-busca { display:flex; flex-wrap:wrap; align-items:center; gap:var(--space-3); margin-block-start:var(--space-6); }
/* A busca um pouco mais estreita que a do desenho (o Victor, 01/11/2026): cresce até 25rem (400). */
.cat-campo { flex:0 1 calc(var(--space-20) * 5); min-inline-size:0; }
.cat-pecas { inset-inline-start:66%; }
.cat-peca-1 { inset-inline-start:4%; inset-block-start:9%; } .cat-peca-1 > .intro-boia { rotate:-6deg; }
.cat-peca-2 { inset-inline-end:4%; inset-block-start:38%; } .cat-peca-2 > .intro-boia { rotate:5deg; animation-delay:-3s; }
.cat-peca-3 { inset-inline-start:0; inset-block-start:68%; } .cat-peca-3 > .intro-boia { rotate:2deg; animation-delay:-5s; }
.cat-numerao { display:flex; align-items:baseline; gap:var(--space-2); padding:var(--space-3) var(--space-5); border-radius:var(--radius-card);
  background:var(--primary); color:var(--primary-foreground); box-shadow:var(--shadow-md); font-weight:var(--weight-semibold); font-size:var(--text-sm); }
.cat-numerao b { font-family:var(--font-code); font-size:var(--text-5xl); line-height:1; letter-spacing:calc(var(--tracking-tight) * 5); }
.cat-capsula { display:flex; align-items:center; gap:var(--space-2); font-weight:var(--weight-semibold); font-size:var(--text-sm); }
.cat-chave { display:inline-flex; }
.cat-visto { display:grid; place-items:center; inline-size:var(--space-6); block-size:var(--space-6); border-radius:var(--radius-full); background:var(--primary); color:var(--primary-foreground); }
.cat-conta { margin:var(--space-4) 0 0; font-family:var(--font-code); font-size:var(--text-sm); color:var(--muted-foreground); }
.cat-conta b { color:var(--foreground); font-weight:var(--weight-medium); }
/* AS FAMÍLIAS: o número, o ladrilho na cor da categoria, o nome e a contagem; a grade de quatro. */
.cat-familia { padding-block-start:var(--space-10); scroll-margin-block-start:var(--space-24); }
.cat-familia[hidden] { display:none; }
.cat-familia-topo { display:flex; flex-wrap:wrap; align-items:center; gap:var(--space-3); margin-block-end:var(--space-4); }
.cat-familia-num { font-family:var(--font-code); font-weight:var(--weight-semibold); font-size:var(--text-3xl); line-height:1; letter-spacing:calc(var(--tracking-tight) * 4); color:var(--muted-foreground); }
.cat-familia-tile { inline-size:var(--space-10); block-size:var(--space-10); }
.cat-familia-topo h2 { margin:0; font-family:var(--font-heading); font-size:var(--text-2xl); font-weight:var(--weight-bold); letter-spacing:calc(var(--tracking-tight) * 2); }
.cat-familia-conta { font-family:var(--font-code); font-size:var(--text-xs); color:var(--muted-foreground); }
.cat-cartoes { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:var(--space-3); }
/* A BUSCA DO SITE B (0.54.0, aprovada pela bancada em 01/11/2026, o item 2): o arranjo do SITE em volta da
   CommandPalette grande — os filtros soltos com a contagem, a prévia (o selo com o círculo pequeno, o título Sora 30
   extranegrito, o texto 18, o endereço em mono e o "Open the page"), as sugestões numa linha própria acima das teclas, e a
   chave "Components for" na ponta do pé. */
.site-busca-filtros { flex-wrap:wrap; }
.site-busca-conta { margin-inline-start:var(--space-2); }
.site-busca-previa { display:flex; flex-direction:column; align-items:flex-start; gap:var(--space-4); min-inline-size:0; }
.site-busca-area { gap:var(--space-2); background:var(--card); padding-inline:var(--space-1) var(--space-3); block-size:var(--space-8); }
.command-item-tile.site-busca-tile { inline-size:var(--space-6); block-size:var(--space-6); }
.site-busca-titulo { margin:0; font-family:var(--font-heading); font-size:var(--text-3xl); font-weight:var(--weight-extrabold); line-height:var(--leading-tight); }
.site-busca-texto { margin:0; font-size:var(--text-lg); color:var(--muted-foreground); }
.site-busca-end { font-family:var(--font-code); font-size:var(--text-sm); overflow-wrap:anywhere; }
.site-busca-abrir { margin-block-start:var(--space-8); }
.site-busca-pe { display:contents; }
.site-busca-sugestoes { order:-1; flex-basis:100%; display:flex; flex-wrap:wrap; gap:var(--space-2); }
.site-busca-sug { font-family:var(--font-code); }
.site-busca-dir { display:inline-flex; align-items:center; gap:var(--space-3); color:var(--muted-foreground); font-size:var(--text-sm); }
/* O CARTÃO: o "Card" clicável que sobe ("lift"); o link cobre o cartão inteiro por um pseudo-elemento (a prévia tem botão de
   verdade dentro, e botão dentro de <a> é HTML inválido). */
/* O selo e a seta ENCOLHEM (\`minmax(0,auto)\`): com texto a 200%, as duas colunas de tamanho fixo somavam mais que o cartão, e a
   prévia (que ocupa a linha inteira) passava da borda da página — os dois cartões "New" da 0.103.0, na CI do pedido #198. Com o
   texto normal elas cabem, e nada muda (medido cartão a cartão); no aperto, o selo se corta dentro da coluna dele. */
.cat-cartao { position:relative; min-inline-size:0; display:grid; grid-template-columns:auto minmax(0,1fr) minmax(0,auto) minmax(0,auto); align-items:center; column-gap:var(--space-2);
  row-gap:var(--space-3); padding:var(--space-2) var(--space-2) var(--space-3); }
.cat-cartao > .badge { max-inline-size:100%; overflow:hidden; }
.cat-cartao[hidden] { display:none; }
.cat-previa { position:relative; contain:paint; grid-column:1 / -1; display:grid; place-items:center; block-size:calc(var(--space-16) * 2 + var(--space-2)); overflow:hidden; border-radius:var(--radius-lg); background:var(--background); }
/* O "TORTO" (o item 7, efeito do site): a prévia inclinada; com o mouse no cartão, endireita, cresce e sobe. */
.cat-previa-torta { display:flex; align-items:center; justify-content:center; zoom:.8; transform:rotate(-3deg) scale(.96); transition:transform var(--duration-slow) var(--ease-emphasized); }
@media (hover:hover) { .cat-cartao:hover .cat-previa-torta { transform:translateY(calc(-1 * var(--space-05))) scale(1.06); } }
@media (prefers-reduced-motion:reduce) { .cat-previa-torta { transition:none; } }
.cat-previa-icone { color:var(--muted-foreground); }
/* A linha e a coluna do tamanho da caixa: a peça maior que ela sobra igual dos dois lados, e a conta de centrar vale. */
.cat-previa { grid-template:minmax(0,1fr) / minmax(0,1fr); place-items:unsafe center; }
.cat-previa-miolo { flex:none; display:flex; flex-direction:column; align-items:center; inline-size:calc(var(--space-16) * 4); }
.cat-previa-miolo > .nativo-tema { align-self:stretch; }
/* O que é maior que um cartão por natureza: a galeria precisa de largura para se arrumar em colunas; a tela inteira de um
   app (o AppShell, a Sidebar) aparece como a parte de cima de uma tela, com a altura cortada. */
.cat-previa-miolo[data-largo] { inline-size:calc(var(--space-16) * 10); }
.cat-previa-miolo[data-largo="tela"] { block-size:calc(var(--space-16) * 6); overflow:hidden; align-items:stretch; }
.cat-ini, .cat-da-familia { display:none; }
/* O código no meio da frase (item 41): a letra de código da Aurea, quebrando antes de passar da borda. */
.crase { font-family:var(--font-code); overflow-wrap:anywhere; }
/* O code do texto das páginas (as receitas, as tabelas do celular, a página de hooks) e o que um exemplo escreve solto usam
   a letra de código da Aurea, e não a monospace do navegador. O do CodeBlock fica de fora: é da peça, e a prova o mede. */
:where(code:not(.code-block code)), .hk-apagado { font-family:var(--font-code); }
.cat-nome { grid-column:1 / 3; min-inline-size:0; overflow-wrap:anywhere; padding-inline:var(--space-2); color:var(--foreground); font-weight:var(--weight-semibold); text-decoration:none; }
.cat-nome::after { content:""; position:absolute; inset:0; border-radius:var(--radius-card); }
.cat-nome:focus-visible { outline:none; }
.cat-nome:focus-visible::after { outline:var(--focus-width) solid var(--focus-strong); outline-offset:var(--focus-offset); }
.cat-seta { color:var(--muted-foreground); opacity:0; transition:opacity var(--duration-fast), translate var(--duration-fast); margin-inline-end:var(--space-2); }
@media (hover:hover) { .cat-cartao:hover .cat-seta { opacity:1; translate:var(--space-05) 0; } }
.cat-mais { display:flex; justify-content:center; margin-block-start:var(--space-3); }
.cat-mais[hidden] { display:none; }
.cat-mais [aria-expanded="true"] .icon { rotate:180deg; }
/* A LISTA (a chave Grade | Lista): o mesmo cartão vira a linha em cápsula — a inicial na cor da família, o nome, a família e a
   seta; a prévia some. */
[data-vista="list"] .cat-cartoes { grid-template-columns:minmax(0,1fr); gap:var(--space-2); }
[data-vista="list"] .cat-cartao { grid-template-columns:auto auto minmax(0,1fr) auto auto; min-block-size:calc(var(--space-12) + var(--space-2)); padding:0 var(--space-4) 0 var(--space-2); border-radius:var(--radius-full); }
@media (hover:hover) { [data-vista="list"] .cat-cartao.card-lift:hover { transform:translateX(var(--space-1)); } }
[data-vista="list"] .cat-previa { display:none; }
[data-vista="list"] .cat-ini { display:grid; place-items:center; inline-size:var(--space-10); block-size:var(--space-10); border-radius:var(--radius-full); font-weight:var(--weight-semibold); }
[data-vista="list"] .cat-nome { grid-column:auto; padding:0; }
[data-vista="list"] .cat-nome::after { border-radius:var(--radius-full); }
/* NO CELULAR (item 49): a seta, que só aparece com o mouse, guardava 24 da linha, e o nome partia no meio da palavra
   ("DropdownMe / nu"). Sem ela o nome tem a largura toda, e o que ainda não cabe quebra entre as palavras (o ponto de quebra do nome). */
@media (width < 40em) {
  [data-vista="grid"] .cat-seta { display:none; }
  [data-vista="grid"] .cat-cartao:not(:has(> .badge)) > .cat-nome { grid-column:1 / -1; }
}
[data-vista="list"] .cat-da-familia { display:block; color:var(--muted-foreground); font-size:var(--text-sm); }
[data-vista="list"] .cat-seta { opacity:1; }
.cat-ini[data-cor="blue"] { background:var(--category-blue-bg); color:var(--category-blue); }
.cat-ini[data-cor="orange"] { background:var(--category-orange-bg); color:var(--category-orange); }
.cat-ini[data-cor="green"] { background:var(--category-green-bg); color:var(--category-green); }
.cat-ini[data-cor="pink"] { background:var(--category-pink-bg); color:var(--category-pink); }
.cat-ini[data-cor="teal"] { background:var(--category-teal-bg); color:var(--category-teal); }
.cat-ini[data-cor="red"] { background:var(--category-red-bg); color:var(--category-red); }
/* O VAZIO DA BUSCA: o "EmptyState" com a moldura ("framed"), no cartão; o título maior é do site (o B do item 9). */
.cat-vazio { margin-block-start:var(--space-8); padding:0; }
.cat-vazio[hidden] { display:none; }
.cat-vazio .empty-title { font-family:var(--font-heading); font-size:var(--text-2xl); font-weight:var(--weight-bold); }
.cat-vazio .empty-state p { font-size:var(--text-base); }
@media (width <= 77.5em) { .cat-cartoes { grid-template-columns:repeat(3, minmax(0,1fr)); } }
@media (width < 56.25em) {
  .cat-cartoes { grid-template-columns:repeat(2, minmax(0,1fr)); }
  .cat-palco-texto { inline-size:auto; }
  /* No celular, como o desenho: as peças que flutuam saem (e a página não rola de lado). */
  .cat-pecas { display:none; }
}
/* O Início (o do site B mora em site-b/paginas/inicio.mjs): a raiz da página. */
.site-home main { display:grid; justify-items:center; padding:var(--space-12) var(--space-4); }
/* O logo do GitHub só em preto ou branco, os oficiais (a regra do GitHub): branco no escuro, preto no claro. */
.site-github-ink { fill:var(--white); }
[data-theme="light"] .site-github-ink { fill:var(--black); }
/* No alto contraste do sistema (06/11/2026, a auditoria externa A-015): o preto do claro some no fundo preto do sistema.
   O logo pinta na cor do texto do sistema — a mesma de tudo em volta, em toda marca (a Ember também: "Ember entra"). */
@media (forced-colors:active) { .site-github-ink { fill:CanvasText; } }
/* O "Theme" só de ícone abaixo de 1024. */
.site-so-estreito { display:none !important; }
/* O celular do arranjo de documentação (lote U, 19/10/2026): a lupa no lugar da busca larga, e a chave de tema no alto da
   gaveta, que é onde a referência a põe. */
.site-so-celular { display:none !important; }
.site-gaveta-topo { display:none; }
@media (width < 48em) { .site-so-celular { display:inline-flex !important; }
  /* Sem a busca larga no meio, as ações vão para a ponta, junto do botão da gaveta, como na referência. */
  .site-shell .site-actions { margin-inline-start:auto; }
  .site-gaveta-topo { display:flex; justify-content:flex-end; padding:var(--space-2) var(--space-2) var(--space-4); } }
@media (width < 64em) { .site-so-estreito { display:inline-flex !important; } }
/* O TOPO DO SITE B (30/10/2026): as áreas no meio da pílula, entre a marca e a busca, como no desenho aprovado. A chave
   Web | Native no alto da lateral, na largura dela. As oito áreas só cabem na pílula de 1280 para cima (medido: na tela de
   1280 sobram 5); abaixo disso elas saem da pílula e sobem para o alto da lateral (de 1024 a 1279) ou da gaveta (abaixo
   de 1024), logo depois da chave. */
/* A fileira das áreas QUEBRA quando não cabe (31/10/2026): com o "nowrap", o texto a 200% fazia toda página rolar de lado
   (WCAG 1.4.4). Cada nome continua inteiro numa linha. */
.site-areas { margin-inline:auto; min-inline-size:0; max-inline-size:100%; }
.site-areas .segmented { flex-wrap:wrap; }
.site-areas .segmented a { white-space:nowrap; }
/* A chave Web | Native com o trilho translúcido do desenho (o texto a 10%): o --muted de sempre é o cinza do palco, e o
   trilho sumia na lateral do claro. */
.site-plataforma { padding-block-end:var(--space-3); --muted:var(--fill-2); }
.site-gaveta-areas { display:none; padding-block-end:var(--space-3); }
/* AS ÁREAS NUNCA ENTRAM NA LATERAL (o Victor, 27/11/2026, o lote 118: "os itens do topo devem continuar no topo e não ir pra
   baixo"): quando não cabem na pílula (abaixo de 1121), elas vão para o botão Menu do topo, como no Início e no celular
   (celular.css). A lista .site-gaveta-areas fica sempre escondida. */
@media (width < 80em) { .site-areas { display:none; } }
/* A LATERAL DO SITE B: o nome do grupo numerado, com o ícone numa bolinha na cor da categoria (o desenho aprovado). */
.site-grupo-num { display:inline-block; inline-size:var(--space-5); margin-inline-end:var(--space-2); text-align:end; vertical-align:middle;
  font-family:var(--font-code); font-size:var(--text-xs); font-weight:var(--weight-medium); color:var(--muted-foreground); }
.site-grupo-tile, .intro-tile { display:inline-grid; place-items:center; flex:none; vertical-align:middle; border-radius:var(--radius-full); }
.site-grupo-tile { inline-size:var(--space-8); block-size:var(--space-8); margin-inline-end:var(--space-2); }
.site-grupo-nome { vertical-align:middle; font-size:var(--text-base); font-weight:var(--weight-semibold); color:var(--foreground);
  text-transform:none; letter-spacing:var(--tracking-normal); }
:is(.site-grupo-tile,.intro-tile)[data-cor="blue"] { background:var(--category-blue-bg); color:var(--category-blue); }
:is(.site-grupo-tile,.intro-tile)[data-cor="orange"] { background:var(--category-orange-bg); color:var(--category-orange); }
:is(.site-grupo-tile,.intro-tile)[data-cor="green"] { background:var(--category-green-bg); color:var(--category-green); }
:is(.site-grupo-tile,.intro-tile)[data-cor="pink"] { background:var(--category-pink-bg); color:var(--category-pink); }
:is(.site-grupo-tile,.intro-tile)[data-cor="teal"] { background:var(--category-teal-bg); color:var(--category-teal); }
:is(.site-grupo-tile,.intro-tile)[data-cor="red"] { background:var(--category-red-bg); color:var(--category-red); }
/* A LATERAL DO SITE B tem 268 (a do desenho): o índice de 240 e mais 28. O PALCO (a lateral, o índice, a abertura e o
   "Next") tem a cor do cartão no escuro e o cinza claro no claro (o --secondary), como o do desenho; os cartões de
   dentro continuam brancos. A lateral e o índice recebem a cor pelo token deles. */
.site-shell { --docs-sidebar-width:calc(var(--docs-toc-width) + var(--space-7)); --site-palco:var(--card); --sidebar:var(--site-palco); }
[data-theme="light"] .site-shell { --site-palco:var(--secondary); }
/* O "Back to top" no pé do índice. */
.site-toc-topo { align-self:flex-start; margin-block-start:var(--space-2); }
/* A página que não existe (AUR-016, P8): o EmptyState no meio do bloco, com ar em cima e embaixo. */
.site-404 { display:grid; place-items:center; min-block-size:60dvh; padding:var(--space-16) var(--space-6); }
/* O RODAPÉ DO SITE B: o texto à esquerda, os links à direita, na largura do bloco. */
.site-rodape { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4); max-inline-size:var(--docs-width);
  margin-inline:auto; padding:calc(var(--space-12) + var(--space-2)) var(--space-4) var(--space-10); color:var(--muted-foreground); font-size:var(--text-sm); }
.site-rodape p { margin:0; }
.site-rodape-links { display:flex; flex-wrap:wrap; gap:var(--space-1); }
/* A INTRODUCTION DO SITE B: a abertura num palco (a cor do cartão, canto 22), com quatro peças que flutuam. */
.intro-palco { position:relative; overflow:hidden; min-block-size:calc(var(--space-12) * 8); padding:var(--space-10) calc(var(--space-10) + var(--space-1));
  border-radius:var(--radius-card); background:var(--site-palco); color:var(--card-foreground); }
/* Dentro do palco, o fundo dos botões é o da peça que flutua (o --segment, branco no claro): com o --secondary de
   sempre, no claro eles sumiam no cinza do palco (medido na foto). */
.intro-palco { --secondary:var(--segment); }
.intro-palco-texto { position:relative; z-index:1; inline-size:58%; }
.intro-trilha { display:inline-flex; align-items:center; gap:var(--space-2); min-block-size:var(--space-8); padding-inline:var(--space-3);
  border-radius:var(--radius-full); background:var(--segment); box-shadow:var(--shadow-sm); font-family:var(--font-code); font-size:var(--text-xs);
  color:var(--muted-foreground); }
.intro-trilha b { color:var(--foreground); font-weight:var(--weight-semibold); }
/* A trilha que leva de volta (a página de um padrão, o lote 118): o link na cor da trilha, sublinhado com o mouse em cima. */
.intro-trilha .intro-trilha-link { color:inherit; background:none; text-decoration:none; }
@media (hover:hover) { .intro-trilha .intro-trilha-link:hover { text-decoration:underline; } }
.intro-h1 { margin:var(--space-5) 0 0; font-family:var(--font-heading); font-weight:var(--weight-extrabold); font-size:clamp(var(--text-4xl), 4vw, var(--text-6xl));
  line-height:var(--leading-none); letter-spacing:calc(var(--tracking-tight) * 3); }
.intro-lede { margin:var(--space-4) 0 0; font-size:var(--text-lg); line-height:var(--leading-relaxed); color:var(--muted-foreground); }
.intro-acoes { margin-block-start:var(--space-6); }
.intro-pecas { position:absolute; inset-block:0; inset-inline-end:0; inset-inline-start:60%; }
.intro-peca { position:absolute; transition:transform var(--duration-slow); }
.intro-peca-1 { inset-inline-start:2%; inset-block-start:7%; } .intro-peca-1 > .intro-boia { rotate:-5deg; }
.intro-peca-2 { inset-inline-end:4%; inset-block-start:30%; } .intro-peca-2 > .intro-boia { rotate:4deg; animation-delay:-2s; }
.intro-peca-3 { inset-inline-start:0; inset-block-start:55%; } .intro-peca-3 > .intro-boia { rotate:3deg; animation-delay:-4s; }
.intro-peca-4 { inset-inline-end:6%; inset-block-start:76%; } .intro-peca-4 > .intro-boia { rotate:-3deg; animation-delay:-5s; }
.intro-boia { animation:intro-boia 7s ease-in-out infinite; }
@keyframes intro-boia { 50% { translate:0 calc(-1 * var(--space-2)); } }
@media (prefers-reduced-motion:reduce) { .intro-boia { animation:none; } .intro-peca { transition:none; } }
.intro-cartao { display:flex; align-items:center; gap:var(--space-3); padding:var(--space-3) var(--space-4); background:var(--segment); box-shadow:var(--shadow-md); }
.intro-cartao-capsula { padding:var(--space-2); border-radius:var(--radius-full); }
.intro-aa { font-family:var(--font-heading); font-weight:var(--weight-extrabold); font-size:var(--text-5xl); line-height:var(--leading-none); }
.intro-mini { font-size:var(--text-xs); line-height:var(--leading-tight); color:var(--muted-foreground); }
.intro-mini b, .intro-forte { color:var(--foreground); font-weight:var(--weight-semibold); }
/* No escuro, a letra de apoio das peças que flutuam fica a meio caminho entre a de apoio e a do texto (31/10/2026): o
   --muted-foreground sobre o --segment do escuro dava 4,07:1, e o axe pegou. Assim, 6,6:1; no claro, a de sempre (7:1). */
:is(.intro-trilha, .intro-mini:not(.intro-forte)) { color:color-mix(in oklab, var(--muted-foreground), var(--foreground)); }
[data-theme="light"] :is(.intro-trilha, .intro-mini:not(.intro-forte)) { color:var(--muted-foreground); }
.intro-forte { font-size:var(--text-sm); }
.intro-amarelo { flex:none; inline-size:calc(var(--space-10) + var(--space-1)); block-size:calc(var(--space-10) + var(--space-1)); border-radius:var(--radius-full); background:var(--primary); }
.intro-razao { font-family:var(--font-code); }
.intro-so-claro { display:none; }
[data-theme="light"] .intro-so-claro { display:inline; } [data-theme="light"] .intro-so-escuro { display:none; }
.intro-capsula { display:inline-flex; align-items:center; min-block-size:calc(var(--space-8) + var(--space-1)); padding-inline:var(--space-4);
  border-radius:var(--radius-full); background:var(--primary); color:var(--primary-foreground); font-size:var(--text-sm); font-weight:var(--weight-semibold); }
/* O corpo: cada seção com o número e a frase de título, e os cartões em grade. */
/* O texto começa na mesma linha do palco (V27-58): sem o recuo de 4 de cada lado. */
.intro-corpo { padding:var(--space-2) 0 0; }
.intro-p { margin:var(--space-4) 0 0; font-size:var(--text-lg); line-height:var(--leading-relaxed); }
.intro-sec { padding-block-start:var(--space-16); scroll-margin-block-start:calc(var(--topbar-height) + var(--space-8)); }
.intro-olho { margin:0; font-family:var(--font-code); font-size:var(--text-xs); font-weight:var(--weight-medium); letter-spacing:var(--tracking-wider);
  text-transform:uppercase; color:var(--primary-emphasis); }
.intro-h2 { margin:var(--space-2) 0 0; font-family:var(--font-heading); font-weight:var(--weight-bold); font-size:var(--text-4xl); line-height:var(--leading-tight);
  letter-spacing:calc(var(--tracking-tight) * 2); }
.intro-grade-3, .intro-grade-2 { display:grid; gap:var(--space-3); margin-block-start:var(--space-6); }
.intro-grade-3 { grid-template-columns:repeat(3, minmax(0, 1fr)); } .intro-grade-2 { grid-template-columns:repeat(2, minmax(0, 1fr)); }
.intro-motivo, .intro-ajuda { display:flex; flex-direction:column; gap:var(--space-2); padding:var(--space-5); transition:translate var(--duration-base), box-shadow var(--duration-base); }
@media (hover:hover) { .intro-motivo:hover, .intro-ajuda:hover { translate:0 calc(-1 * var(--space-1)); box-shadow:var(--shadow-md); } }
.intro-motivo-topo { display:flex; align-items:center; gap:var(--space-3); }
.intro-tile { inline-size:calc(var(--space-10) + var(--space-1)); block-size:calc(var(--space-10) + var(--space-1)); }
.intro-tile-sm { inline-size:calc(var(--space-8) + var(--space-1)); block-size:calc(var(--space-8) + var(--space-1)); }
.intro-numero { margin-inline-start:auto; font-family:var(--font-code); font-size:var(--text-xl); font-weight:var(--weight-semibold); color:var(--muted-foreground); }
.intro-motivo h3 { margin:var(--space-1) 0 0; font-family:var(--font-heading); font-size:var(--text-lg); font-weight:var(--weight-bold); line-height:var(--leading-tight); }
.intro-motivo p, .intro-ajuda p, .intro-pacote p { margin:0; font-size:var(--text-sm); line-height:var(--leading-relaxed); color:var(--muted-foreground); }
.intro-identidade { display:flex; flex-direction:column; gap:var(--space-3); padding:var(--space-4); }
.intro-identidade-desenho { position:relative; overflow:hidden; display:flex; align-items:center; justify-content:center; gap:var(--space-3);
  block-size:calc(var(--space-12) * 2 + var(--space-8) + var(--space-1)); border-radius:var(--radius-card); background:var(--background); }
.intro-identidade-desenho[data-jeito="coluna"] { flex-direction:column; gap:var(--space-2); }
.intro-identidade-desenho[data-jeito="metades"] { gap:0; }
.intro-identidade p { margin:0; font-size:var(--text-sm); line-height:var(--leading-relaxed); }
.intro-identidade b { display:block; margin-block-end:var(--space-1); font-family:var(--font-heading); font-size:var(--text-base); font-weight:var(--weight-bold); }
.intro-mini-cartao { inline-size:calc(var(--space-12) * 2 - var(--space-1)); block-size:calc(var(--space-12) + var(--space-6)); border-radius:var(--radius-card);
  background:var(--segment); box-shadow:var(--shadow-md); }
.intro-mini-cartao-2 { position:absolute; translate:var(--space-6) calc(-1 * var(--space-4)); rotate:6deg; opacity:.8; }
.intro-capsula-vazia { inline-size:calc(var(--space-12) * 2 + var(--space-6)); block-size:calc(var(--space-8) + var(--space-1)); border-radius:var(--radius-full); background:var(--fill-2); }
.intro-metade { flex:1; align-self:stretch; display:grid; place-items:center; background:var(--background); }
.intro-metade > .intro-amarelo { inline-size:var(--space-10); block-size:var(--space-10); }
.intro-mini-fundo, .intro-mini-contorno { inline-size:calc(var(--space-12) * 2); block-size:var(--space-16); min-block-size:0; padding:0; border-radius:var(--radius-card); }
.intro-mini-fundo { background:var(--fill-2); }
.intro-solido { inline-size:calc(var(--space-12) + var(--space-1)); block-size:calc(var(--space-12) + var(--space-1)); border-radius:var(--radius-lg); }
.intro-solido[data-cor="primary"] { background:var(--primary); } .intro-solido[data-cor="fill"] { background:var(--fill-3); }
.intro-solido[data-cor="card"] { background:var(--segment); box-shadow:var(--shadow-sm); }
.intro-icone-cheio { color:var(--primary); }
.intro-pacote { display:flex; flex-direction:column; gap:var(--space-2); padding:var(--space-4) var(--space-4) var(--space-3); }
.intro-pacote-topo { display:flex; align-items:center; gap:var(--space-3); }
.intro-pacote-nome { font-family:var(--font-code); font-size:var(--text-sm); font-weight:var(--weight-semibold); }
.intro-pacote p { flex:1; }
.intro-instalar { display:flex; align-items:center; gap:var(--space-1); padding:var(--space-1) var(--space-1) var(--space-1) var(--space-3);
  border-radius:var(--radius-full); background:var(--background); }
.intro-instalar code { flex:1; min-inline-size:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-family:var(--font-code);
  font-size:var(--text-xs); font-weight:var(--weight-medium); }
.intro-nota { margin-block-start:var(--space-4); }
.intro-perguntas { display:flex; flex-direction:column; gap:var(--space-2); margin-block-start:var(--space-6); }
.intro-ajuda { color:inherit; text-decoration:none; }
.intro-ajuda b { display:flex; align-items:center; gap:var(--space-2); font-family:var(--font-heading); font-size:var(--text-lg); font-weight:var(--weight-bold); }
.intro-proxima { display:flex; align-items:center; gap:var(--space-4); margin-block-start:calc(var(--space-12) + var(--space-2)); padding:var(--space-5) var(--space-6);
  border-radius:var(--radius-card); background:var(--site-palco); color:var(--card-foreground); text-decoration:none; transition:translate var(--duration-base); }
@media (hover:hover) { .intro-proxima:hover { translate:var(--space-1) 0; } }
.intro-proxima-k { font-family:var(--font-code); font-size:var(--text-xs); letter-spacing:var(--tracking-wider); text-transform:uppercase; color:var(--muted-foreground); }
.intro-proxima b { display:block; font-family:var(--font-heading); font-size:var(--text-2xl); font-weight:var(--weight-bold); }
.intro-proxima p { margin:var(--space-1) 0 0; font-size:var(--text-base); color:var(--muted-foreground); }
.intro-proxima-seta { flex:none; display:grid; place-items:center; margin-inline-start:auto; inline-size:calc(var(--space-12) + var(--space-2));
  block-size:calc(var(--space-12) + var(--space-2)); border-radius:var(--radius-full); background:var(--primary); color:var(--primary-foreground); }
@media (prefers-reduced-motion:reduce) { .intro-motivo, .intro-ajuda, .intro-proxima { transition:none; } }
@media (width < 48em) {
  .intro-palco { padding:var(--space-6) var(--space-5); }
  .intro-palco-texto { inline-size:auto; }
  .intro-pecas { position:relative; inset:auto; display:flex; flex-wrap:wrap; gap:var(--space-3); margin-block-start:var(--space-6); }
  .intro-peca { position:static; transform:none !important; }
  .intro-grade-3, .intro-grade-2 { grid-template-columns:minmax(0, 1fr); } }
/* O SITE B MEDIDO NO DESENHO (31/10/2026). O Victor viu os itens da lateral fora do lugar ("precisa alinhar os itens"): a
   página tinha sido comparada só pelas caixas grandes. Agora cada medida do desenho aprovado está aqui, escrita com os
   tokens (a conta entre tokens quando o número do desenho não é um degrau), e cada texto foi comparado com o do desenho
   — posição, largura, letra, peso, entrelinha. A letra é a da escala da Aurea (ADR-0050): onde o desenho usa 13, 15, 17,
   19, 22, 34 e 44, aqui é o degrau mais perto (no empate, o maior). */

/* O topo: 14 entre a marca, as áreas e as ações; os botões com o toque de 44 (--target-min). */
.site-shell > .topbar-pill > .topbar-inner { gap:calc(var(--space-3) + var(--space-05)); padding-inline:var(--space-5) calc(var(--space-2) + var(--space-05)); }
.site-shell .site-brand { gap:var(--space-1); } /* a estrela perto do nome (o Victor, 07/11/2026, olhando três vãos: "2, mais perto"; 8 da ponta da estrela ao A, com a margem do desenho) */
.site-shell .site-brand > :is(svg,.site-logo) { inline-size:calc(var(--space-7) + var(--space-05)); block-size:calc(var(--space-7) + var(--space-05)); }
.site-shell .site-brand strong { font-family:var(--font-heading); font-size:var(--text-xl); font-weight:var(--weight-extrabold); line-height:normal; } /* Sora ExtraBold, o nome da logo (06/11/2026) */
.site-shell .site-areas .segmented { gap:var(--space-05); padding:var(--space-1); border:0; background:var(--fill-1); }
.site-shell .site-areas .segmented a { padding-inline:calc(var(--space-3) + var(--space-05) / 2); font-size:var(--text-sm); }
.site-shell .site-areas .segmented a.active { font-weight:var(--weight-semibold); color:var(--primary-emphasis); }
.site-shell .site-actions { gap:calc(var(--space-1) + var(--space-05)); }
.site-shell .site-search { --step-h:var(--target-min); gap:var(--space-2);
  padding-inline:calc(var(--space-3) + var(--space-05) - var(--border-width)) calc(var(--space-2) - var(--border-width));
  background:var(--fill-2); color:var(--muted-foreground); font-size:var(--text-sm); font-weight:var(--weight-medium); }
.site-shell .site-search > span:not([class]) { margin-inline-end:calc(var(--space-3) + var(--space-05)); }
.site-shell .site-search > .btn-kbds { gap:var(--space-2); margin:0; }
/* AUR-002 (a auditoria da Codex, 10/12/2026): a letra apagada sobre os dois fundos somados (o do botão e o da tecla) dava
   3,86:1 no escuro e 4,15:1 no claro; na cor do texto, 8,89 a 12,85 nas duas marcas e nos dois temas, e a tecla continua. */
.site-shell .site-search .kbd { inline-size:auto; min-inline-size:0; block-size:calc(var(--space-5) + var(--space-05));
  padding-inline:calc(var(--space-2) - var(--space-05) / 2); background:var(--fill-2); color:var(--foreground);
  font-family:var(--font-code); font-size:var(--text-xs); font-weight:var(--weight-medium); }
.site-shell .site-actions :is(.site-theme .btn, a[aria-label="GitHub"]) { --step-h:var(--target-min); inline-size:var(--target-min); background:transparent; }
.site-shell .site-actions :is(.site-theme .btn, a[aria-label="GitHub"]) .icon { inline-size:var(--icon-md); block-size:var(--icon-md); }
.site-shell .site-actions .theme-switch { gap:var(--space-05); padding:var(--space-1); border:0; background:var(--fill-2); }
.site-shell .site-actions .theme-switch-option { inline-size:var(--control-h-md); block-size:var(--control-h-md); }

/* A lateral: 12 de recheio e 6 entre as partes; a chave Web | Native de 44; o grupo de 48 (número, bolinha, nome e seta,
   10 entre eles); os itens a 30 do grupo, com 40 de altura e 2 entre eles; o atual com o ponto a 10 da borda. */
.site-shell > .sidebar:not(.app-shell-aside) { padding:var(--space-3); gap:calc(var(--space-1) + var(--space-05)); }
.site-shell .site-plataforma { padding-block-end:0; }
.site-shell .site-plataforma .segmented { gap:var(--space-05); padding:var(--space-1); border:0; background:var(--fill-2); }
/* No claro o trilho fica no --fill-1 (31/10/2026): com o --fill-2 sobre o cinza do palco, o "Native" dava 4,34:1 (o axe
   pegou); com o --fill-1, 4,74:1. */
[data-theme="light"] .site-shell .site-plataforma .segmented { background:var(--fill-1); }
.site-shell .site-plataforma .segmented a { flex:1 1 0; gap:calc(var(--space-1) + var(--space-05));
  padding-inline:calc(var(--space-3) + var(--space-05)); font-size:var(--text-sm); font-weight:var(--weight-semibold); }
.site-shell .site-plataforma .segmented a.active { color:var(--primary-emphasis); }
.site-shell > .sidebar .sidebar-nav { gap:0; }
.site-shell > .sidebar .sidebar-nav > .sidebar-list { gap:calc(var(--space-1) + var(--space-05)); }
.site-shell > .sidebar .sidebar-group-head { margin:0; }
.site-shell > .sidebar .sidebar-group-toggle { inline-size:100%; min-block-size:var(--space-12); gap:calc(var(--space-2) + var(--space-05)); margin:0;
  padding-inline:calc(var(--space-1) + var(--space-05)) calc(var(--space-2) + var(--space-05)); border-radius:var(--radius-full); color:var(--foreground); }
.site-shell > .sidebar .sidebar-group-toggle > span { display:flex; align-items:center; gap:calc(var(--space-2) + var(--space-05)); }
@media (hover:hover) { .site-shell > .sidebar .sidebar-group-toggle:hover { background:var(--fill-1); } }
.site-shell > .sidebar .sidebar-group-caret { color:var(--muted-foreground); opacity:1; }
.site-shell .site-grupo-num { inline-size:var(--space-5); margin:0; line-height:normal; }
.site-shell .site-grupo-tile { margin:0; }
.site-shell .site-grupo-nome { font-size:var(--text-sm); line-height:normal; }
.site-shell > .sidebar .sidebar-group-list > .sidebar-list { gap:var(--space-05); padding-inline-start:calc(var(--space-7) + var(--space-05));
  margin-block-end:calc(var(--space-1) + var(--space-05)); }
.site-shell > .sidebar .sidebar-item { min-block-size:var(--control-h-lg); gap:calc(var(--space-2) + var(--space-05)); padding:0 calc(var(--space-3) + var(--space-05));
  border-radius:var(--radius-full); color:var(--muted-foreground); font-size:var(--text-sm); font-weight:var(--weight-medium); }
/* O ponto do item atual: o recuo sai do item, e não de uma margem negativa — o rótulo corta o que sai dele. */
.site-shell > .sidebar .sidebar-item[aria-current] { padding-inline-start:calc(var(--space-2) + var(--space-05)); color:var(--foreground); font-weight:var(--weight-semibold); }
.site-shell > .sidebar .sidebar-item[aria-current] > .sidebar-label::before { margin-inline:0 calc(var(--space-2) + var(--space-05)); }
/* O TEXTO DO ATUAL NÃO ANDA, E A CÁPSULA NÃO PASSA DA CHAVE ("Tudo alinhado", o Victor, 27/11/2026, olhando a bancada das
   três formas — troca o *"Fundo cresce p/ esquerda"* do achado 3 do 2-D, de 19/11/2026): com o ponto, o texto do item
   atual fica a 28 do começo da cápsula (10 + o ponto de 8 + 10). O fundo que crescia 14 para a esquerda passava da chave
   Web | Native e do campo de filtro (14 contra 28, a 1280) e saía 2 da borda do painel. Agora a cápsula de todo item
   começa onde a chave começa, e é o texto dos VIZINHOS que anda 14 (o recuo de 28), para ficar na coluna do atual; o
   nome do grupo e o botão do grupo numerado andam o mesmo. O mês dos Releases (sem ponto) fica com o recuo de 14. */
.site-shell > .sidebar .sidebar-item:not([aria-current]):not(:has(.site-mes-n)) { padding-inline-start:calc(2 * (var(--space-3) + var(--space-05))); }
.site-shell > .sidebar .sidebar-item[aria-current]:has(.site-mes-n) { padding-inline-start:calc(var(--space-3) + var(--space-05)); }
.site-shell > .sidebar .sidebar-group-toggle { padding-inline-start:calc(var(--space-1) + var(--space-05) + var(--space-3) + var(--space-05)); }
/* O nome do grupo SEM número (as áreas que não são a Getting Started) começa na linha do texto dos itens, como antes do
   site B (01/11/2026): com a margem de sempre ele ficava 6 à esquerda (medido: 40 contra 46). */
.site-shell > .sidebar p.sidebar-group-label { margin-inline:calc(2 * (var(--space-3) + var(--space-05))) calc(var(--space-3) + var(--space-05)); }
/* A LATERAL QUE ACOMPANHA (Patterns, o lote 118): os padrões do componente da página abertos embaixo dele, com o recuo da
   lista de um grupo de Components; e o componente marcado (a letra do texto, forte), sem a cápsula, que é do padrão atual. */
.site-shell .site-grupo-tile.site-item-tile { inline-size:var(--space-6); block-size:var(--space-6); margin-inline-end:calc(var(--space-2) + var(--space-05)); }
/* Os padrões abertos são a lista de um grupo de Components: o mesmo recuo (30), e a cápsula e o texto dos itens os de lá
   (o Victor, 28/11/2026: "não está como a sidebar das outras páginas"). A coluna da lista é minmax(0, 1fr): sem isso, a
   coluna da grade esticava até o nome inteiro do padrão, a cápsula do escolhido passava da borda e a lateral rolava de lado
   (o Victor, no ar: "proíbo total essa barra de baixo"). Com ela, o nome comprido fica na coluna, com reticências. */
.site-shell > .sidebar .sidebar-sub { display:grid; grid-template-columns:minmax(0, 1fr); gap:var(--space-05); padding-inline-start:calc(var(--space-7) + var(--space-05)); }
.site-shell > .sidebar li:has(> .sidebar-sub .sidebar-item[aria-current]) > .sidebar-item { color:var(--foreground); font-weight:var(--weight-semibold); }

/* O índice: 16 em cima e 12 nos lados e embaixo; a cabeça a 6 dos lados e 8 acima dos itens; os itens de 40, 2 entre eles. */
.site-shell > .app-shell-aside { padding:var(--space-4) var(--space-3) var(--space-3); gap:var(--space-05); }
.site-shell > .app-shell-aside .toc { gap:var(--space-05); padding:0; }
.site-shell > .app-shell-aside .toc-label { gap:calc(var(--space-2) + var(--space-05)); margin:0 calc(var(--space-1) + var(--space-05)) var(--space-2); padding:0;
  color:var(--foreground); font-size:var(--text-sm); font-weight:var(--weight-semibold); }
.site-shell .toc-progress-value { line-height:normal; }
.site-shell > .app-shell-aside .toc a { min-block-size:var(--control-h-lg); padding:0 calc(var(--space-3) + var(--space-05)); border:0; border-radius:var(--radius-full); font-size:var(--text-sm); }


/* A abertura: o palco de 380; a trilha a 14 dos lados; o resumo em 20; os botões de 44, a 26 do texto, 10 entre eles. */
.intro-palco { min-block-size:calc(var(--space-12) * 8 - var(--space-1)); }
.intro-trilha { padding-inline:calc(var(--space-3) + var(--space-05)); font-weight:var(--weight-medium); line-height:normal; }
.intro-lede { font-size:var(--text-xl); line-height:var(--leading-normal); }
.intro-acoes { margin-block-start:calc(var(--space-6) + var(--space-05)); }
.intro-acoes > .cluster { gap:calc(var(--space-2) + var(--space-05)); }
.intro-acoes .btn { --step-h:var(--target-min); font-weight:var(--weight-semibold); }
.intro-acoes .btn .icon { inline-size:var(--icon-sm); block-size:var(--icon-sm); }
.intro-acoes > .cluster > .btn { padding-inline:calc(var(--space-4) + var(--space-05) - var(--border-width)); background:var(--segment); box-shadow:var(--shadow-sm); }
.intro-acoes .btn-group { border-radius:var(--radius-full); background:var(--segment); box-shadow:var(--shadow-sm); }
.intro-acoes .btn-group > .btn { padding-inline:calc(var(--space-4) + var(--space-05) - var(--border-width)); background:transparent; }
.intro-acoes .btn-group > .btn-icon { inline-size:auto; padding-inline:calc(var(--space-3) - var(--border-width)); }
.intro-cartao, .intro-cartao-capsula { padding:calc(var(--space-3) + var(--space-05) - var(--border-width)) calc(var(--space-4) - var(--border-width)); }
.intro-peca-3 .intro-cartao, .intro-peca-4 .intro-cartao { gap:calc(var(--space-2) + var(--space-05)); }
.intro-mini { line-height:var(--leading-normal); }
.intro-mini b { font-weight:var(--weight-bold); }
.intro-razao { min-block-size:0; padding:calc(var(--space-1) - 2 * var(--border-width)) calc(var(--space-2) + var(--space-05) - var(--border-width));
  font-weight:var(--weight-semibold); line-height:normal; }

/* O corpo: 14 entre os parágrafos e entre os cartões; os cartões com o recheio e o vão do desenho; os títulos de cartão com
   a entrelinha da própria fonte (o desenho escreve a letra com "font:", que zera a entrelinha). */
.intro-p { margin-block-start:calc(var(--space-3) + var(--space-05)); }
.intro-p a, .intro-nota a { font-weight:var(--weight-semibold); }
/* ABRIR A PÁGINA tem um desenho só no site (V27-58): o texto "Open …" e a seta, na cor de destaque. A seta para cima e
   para a direita fica só no link que sai do site. O alvo do dedo é o da Aurea. */
.site-abrir { display:inline-flex; align-items:center; gap:var(--space-1); min-block-size:var(--target-min); color:var(--primary-emphasis);
  font-size:var(--text-sm); font-weight:var(--weight-semibold); text-decoration:none; }
@media (hover:hover) { .site-abrir:hover { text-decoration:underline; } }
.intro-olho, .intro-identidade b, .intro-pacote-nome, .intro-proxima b, .intro-motivo-topo { line-height:normal; }
.intro-grade-3, .intro-grade-2 { gap:calc(var(--space-3) + var(--space-05)); }
.intro-motivo, .intro-ajuda { gap:calc(var(--space-2) + var(--space-05)); padding:calc(var(--space-5) - var(--border-width)); }
.intro-numero { font-size:var(--text-2xl); line-height:normal; letter-spacing:var(--tracking-tight); }
.intro-motivo p, .intro-ajuda p, .intro-pacote p, .intro-identidade p { line-height:var(--leading-normal); }
/* No desenho, nome de peça e versão no meio do texto são texto comum. */
.intro-motivo code, .intro-pergunta code { font:inherit; }
.intro-identidade { gap:calc(var(--space-3) + var(--space-05)); padding:calc(var(--space-4) + var(--space-05) - var(--border-width)); }
.intro-identidade-desenho { gap:calc(var(--space-3) + var(--space-05)); }
.intro-identidade-desenho[data-jeito="coluna"] { gap:calc(var(--space-2) + var(--space-05)); }
.intro-identidade-desenho[data-jeito="metades"] { gap:0; }
.intro-identidade-desenho > .icon { inline-size:var(--space-10); block-size:var(--space-10); }
.intro-pacote { gap:calc(var(--space-2) + var(--space-05));
  padding:calc(var(--space-4) + var(--space-05) - var(--border-width)) calc(var(--space-4) + var(--space-05) - var(--border-width)) calc(var(--space-3) + var(--space-05) - var(--border-width)); }
.intro-instalar { padding-inline-start:calc(var(--space-3) + var(--space-05)); }
.intro-instalar .btn { --step-h:var(--control-h-md); padding-inline:calc(var(--space-3) + var(--space-05) - var(--border-width)); font-weight:var(--weight-semibold); }
.intro-nota { grid-template-columns:auto minmax(0,1fr); gap:var(--space-3); margin-block-start:calc(var(--space-3) + var(--space-05));
  padding:calc(var(--space-3) + var(--space-05)) calc(var(--space-4) + var(--space-05)); line-height:var(--leading-normal); }
.intro-nota > span:empty { display:none; }
.intro-nota > .icon { inline-size:var(--icon-md); block-size:var(--icon-md); margin:var(--space-05) 0 0; }
.intro-perguntas { margin-block-start:calc(var(--space-5) + var(--space-05)); }
.intro-ajuda b { font-size:var(--text-lg); line-height:normal; }
.intro-proxima { gap:calc(var(--space-4) + var(--space-05)); padding:calc(var(--space-5) + var(--space-05)) var(--space-6); }
.intro-proxima > div { font-size:var(--text-base); line-height:var(--leading-normal); }
.intro-proxima b { margin-block-start:var(--space-05); }
.intro-proxima-k { font-weight:var(--weight-medium); }
.site-rodape { max-inline-size:calc(var(--docs-width) + var(--space-8)); }

/* AS LARGURAS. A pílula cheia precisa de 1302 (medido); com as margens de 16, cabe de 1335 para cima. Abaixo disso, o topo
   APERTADO do desenho (o dele abaixo de 1240): a busca só com a lupa e as áreas mais juntas — precisa de 1089 e cabe de
   1121 para cima. Abaixo de 1121 as áreas saem da pílula e vão para o alto da lateral, e abaixo de 1024 para a gaveta. */
@media (width <= 83.375em) {
  .site-shell .site-search > span:not([class]), .site-shell .site-search > .btn-kbds { display:none; }
  /* Só a lupa, e o recheio do campo largo ficava (13 de um lado, 7 do outro): 38 × 44, oval, a lupa fora do centro. O
     círculo de 44 dos vizinhos (a paleta, o GitHub), a lupa no meio — o desenho do FigCraft aprovado pelo Victor, 06/11/2026. */
  .site-shell .site-search { inline-size:var(--target-min); padding-inline:0; justify-content:center; gap:0; }
  .site-shell .site-areas .segmented a { padding-inline:calc(var(--space-2) + var(--space-05) / 2); }
}
@media (width > 70em) and (width < 80em) { .site-areas { display:block; } }
@media (width <= 70em) { .site-areas { display:none; } }
/* De 1024 a 1279, sem o índice: a lateral de 248 do desenho e o conteúdo até a borda do bloco. */
@media (min-width:64em) and (width < 80em) {
  .site-shell { --docs-sidebar-width:calc(var(--docs-toc-width) + var(--space-2)); }
  .app-shell-docs.app-shell-pill > .content.content { padding:calc(var(--space-4) + var(--space-05)) 0 0 var(--space-7); }
}
/* O celular do desenho: o bloco a 16 das bordas; os botões do topo com 44, 6 entre eles. A lupa é o círculo de 44, com o
   ícone no meio (o Victor, 29/11/2026, "Pode, junto"): a cápsula de 38 do desenho tinha 13 de um lado e 7 do outro, e o
   ícone ficava 3 para a direita — mais alta que larga com o mouse, e fora do meio também no toque, que alarga para 44. */
@media (width < 48em) {
  .site-shell > .topbar-pill > .topbar-inner { gap:calc(var(--space-1) + var(--space-05)); }
  .app-shell-docs.app-shell-pill > .content.content { padding:calc(var(--space-4) + var(--space-05)) var(--space-4) 0; }
  .site-shell .site-so-celular { --step-h:var(--target-min); inline-size:var(--target-min); border-radius:var(--radius-full);
    background:var(--fill-2); padding-inline:0; }
  .site-shell .site-so-celular .icon { inline-size:var(--icon-sm); block-size:var(--icon-sm); }
  .site-shell .nav-toggle { --step-h:var(--target-min); inline-size:var(--target-min); }
  .intro-palco { padding:calc(var(--space-6) + var(--space-1)) var(--space-5); }
  .intro-pecas { gap:calc(var(--space-3) + var(--space-05)); margin-block-start:calc(var(--space-6) + var(--space-1)); }
}
`;

// O catálogo NÃO tem comportamento próprio: abas (setas/Home/End), copiar e o índice que
// se marca sozinho vêm do aurea.js do core, o mesmo que qualquer consumidor carrega. O que
// sobra aqui é a cola do tema, e ela chama window.Aurea.toggleTheme().
const coreJs = readFileSync(daAurea("core", "dist", "aurea.js"), "utf8");
const catalogJs = `${coreJs}
// O preview que mora em documento próprio (iframe) não herda o tema: cada documento tem o seu
// data-theme. Ele pede o tema ao carregar, e recebe de novo a cada troca.
const espelhaTema = alvo => (alvo ? [alvo] : [...document.querySelectorAll("iframe.demo-frame")]
  .map(f => f.contentWindow)).forEach(w => w && w.postMessage({aureaTheme: document.documentElement.dataset.theme,
    aureaBrand: document.documentElement.dataset.brand || ""}, "*"));
addEventListener("message", e => { if (e.data && e.data.aureaThemeRequest) espelhaTema(e.source); });
// A ALTURA DA MOLDURA (06/11/2026, ADR-0093): quando o documento dela avisa, a página mede o que passa da moldura — o
// documento e o que rola por dentro dele — e cresce a moldura até caber; nunca encolhe abaixo da caixa de sempre. A lista
// que rola numa altura PRÓPRIA (a moldura cresceu e a sobra dela não diminuiu) sai da conta, ou a moldura cresceria sem fim.
// Só a moldura desta página que mandou o aviso; em file:// o documento é de outra origem e a moldura fica como está.
const listaPropria = new WeakSet(), sobraDeAntes = new WeakMap();
// A JANELINHA QUE ABRE POR CIMA (o AUR-018, 14/12/2026): o posicionador de uma janelinha aberta (o calendário, o menu, a
// lista) que passa do TOPO da moldura não entra no \`scrollHeight\` — o documento só rola para baixo. Sem lugar embaixo, a
// janelinha virava para cima e os dias de cima ficavam fora da moldura, sem clique. A moldura cresce até ela caber EMBAIXO
// do gatilho (e o que passar embaixo); com o lugar novo, o motor da janelinha a põe embaixo. O que cresce vira um
// recuo embaixo do documento da moldura: a peça, que fica no CENTRO da moldura, não desce junto (sem o recuo, cada passo a
// descia metade do que crescia, e a moldura de 270 chegava a 810). Ao fechar, a moldura e o documento voltam ao que eram
// antes de abrir. Só enquanto a janelinha está aberta; o resto da regra não muda.
const antesDaJanela = new WeakMap();
// A conta não depende de quantas vezes se mede: a janelinha que ainda está em cima (o motor só a muda de lado no quadro
// seguinte) dá a mesma altura na segunda medida. Para a de cima, a altura que a põe EMBAIXO: o fim do gatilho (o que está
// aberto, \`[data-popup-open]\` ou \`aria-expanded="true"\`), a mesma distância que ela guarda dele, a altura dela e a mesma
// distância de novo até a borda (a folga que o motor pede para escolher o lado de baixo).
const alturaDaJanela = doc => {
  const altura = doc.documentElement.clientHeight, largura = doc.documentElement.clientWidth;
  let precisa = 0, aberta = false, falta = 0, direita = -Infinity;
  for (const e of doc.querySelectorAll(".positioner")) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    aberta = true;
    // Até onde a janelinha desenha à direita (o AUR-028): a ponta de tudo o que ela mostra, mesmo o que o motor apertou e
    // passa dela.
    for (const q of [r, ...[...e.querySelectorAll("*")].map(n => n.getBoundingClientRect())]) if (q.width && q.height) direita = Math.max(direita, q.right);
    // E NA LARGURA: numa tela estreita a moldura (261 a 375 de tela) fica mais estreita que o calendário (276) — o motor
    // aperta a janelinha à largura que sobra, o conteúdo passa dela, e a última coluna de dias saía pela direita.
    falta = Math.max(falta, Math.max(0, -r.left) + Math.max(0, r.left + Math.max(r.width, e.scrollWidth) - largura),
      e.scrollWidth - r.width);
    if (r.top >= 0 && r.bottom <= altura) continue;
    const gatilho = r.top < 0 && [...doc.querySelectorAll("[data-popup-open],[aria-expanded='true']")]
      .map(g => g.getBoundingClientRect()).filter(g => g.top >= r.bottom - 1).sort((x, y) => x.top - y.top)[0];
    precisa = Math.max(precisa, gatilho ? gatilho.bottom + 2 * (gatilho.top - r.bottom) + r.height
      : altura + Math.max(0, -r.top) + Math.max(0, r.bottom - altura));
  }
  return {precisa, aberta, falta, direita};
};
const ajustaMoldura = f => {
  if (f.dataset.altura === "fixa") return;
  // A moldura-tela (\`data-tela\`) na largura de computador tem a altura de uma tela, como no app: quem rola é o que está dentro.
  if (f.hasAttribute("data-tela") && f.offsetWidth >= 1280) { f.style.blockSize = ""; return; }
  let doc;
  try { doc = f.contentDocument; } catch (err) { return; }
  const alto = f.clientHeight;
  if (!doc || !doc.body || !alto) return;
  const janela = alturaDaJanela(doc);
  const guardar = () => { if (!antesDaJanela.has(f)) antesDaJanela.set(f, {bloco: f.style.blockSize, altura: f.dataset.altura, alto,
    recuo: doc.body.style.paddingBlockEnd, largura: f.style.inlineSize, margem: f.style.marginInline, alarga: 0,
    larguraDoDoc: doc.documentElement.clientWidth, cartao: 0, margemDoCartao: f.closest(".demo")?.style.marginInline,
    // o cartão alarga no máximo até as bordas da caixa em volta dele (a do exemplo), e nunca passa da página
    ateABorda: (c => { if (!c) return 0; const r = c.getBoundingClientRect(), p = c.parentElement.getBoundingClientRect();
      return Math.max(0, Math.floor(Math.min(r.left - Math.max(p.left, 0), Math.min(p.right, document.documentElement.clientWidth) - r.right))); })(
      f.closest(".demo"))}); return antesDaJanela.get(f); };
  // Na largura, a moldura toma o recheio da caixa do exemplo (40 de cada lado, no arranjo empilhado), e só o que falta;
  // nunca devolve enquanto a janelinha está aberta (a medida seguinte, já com o lugar, diz que não falta nada).
  if (janela.falta > 1) {
    const antes = guardar();
    const recheio = parseFloat(getComputedStyle(f.parentElement).paddingInlineStart) || 0;
    let alarga = Math.min(recheio, antes.alarga + Math.ceil(janela.falta));
    if (alarga > antes.alarga) {
      antes.alarga = alarga;
      f.style.marginInline = -alarga + "px";
      f.style.inlineSize = "calc(100% + " + 2 * alarga + "px)";
    }
    // O CARTÃO ALARGA (o AUR-028, a reauditoria da Codex de 21/12/2026): em 320 o recheio inteiro dá à moldura 270, e o
    // calendário pede 276 e a folga do motor (o \`collisionPadding\` padrão da Base UI 1.9.0, 5 de cada lado) — a última
    // coluna de dias saía pela direita, com o centro fora da moldura. Quando o recheio já foi todo e o desenho da janelinha
    // ainda passa da borda do documento, o CARTÃO do exemplo inteiro alarga por igual dos dois lados o que falta (as bordas
    // ficam retas de cima a baixo), no máximo até as bordas da caixa em volta dele e sem passar da página (nada rola de
    // lado). Ao fechar, ele volta.
    // A conta é contra a largura PEDIDA, e não contra a medida: logo depois de alargar, a moldura e o documento de dentro
    // ainda dizem a largura de antes (245 numa moldura que vai a 325, medido no Chromium) — somar contra essa medida
    // alargava a cada aviso. O desenho fica no mesmo lugar do documento quando a moldura alarga (a peça está a um recheio
    // fixo da borda da esquerda): cada lado alarga a metade do que passa.
    const cartao = f.closest(".demo");
    const passa = Math.ceil(Math.max(0, janela.direita + 5 - (antes.larguraDoDoc + 2 * (antes.alarga + antes.cartao))) / 2);
    if (cartao && antes.alarga >= recheio && passa > 0) {
      const novo = Math.min(antes.ateABorda, antes.cartao + passa);
      if (novo > antes.cartao) { antes.cartao = novo; cartao.style.marginInline = -novo + "px"; }
    }
  }
  if (janela.precisa > alto + 1) {
    const antes = guardar();
    const cresce = Math.ceil(janela.precisa) - antes.alto;
    doc.body.style.paddingBlockEnd = cresce + "px";
    f.style.blockSize = antes.alto + cresce + "px";
    f.dataset.altura = "conteudo";
    return;
  }
  if (!janela.aberta && antesDaJanela.has(f)) {
    const antes = antesDaJanela.get(f);
    antesDaJanela.delete(f);
    doc.body.style.paddingBlockEnd = antes.recuo;
    f.style.blockSize = antes.bloco;
    f.style.inlineSize = antes.largura;
    f.style.marginInline = antes.margem;
    if (antes.cartao) f.closest(".demo").style.marginInline = antes.margemDoCartao ?? "";
    if (antes.altura === undefined) delete f.dataset.altura; else f.dataset.altura = antes.altura;
    // e mede de novo com a altura de antes: o conteúdo pode ter crescido enquanto a janelinha estava aberta
    requestAnimationFrame(() => ajustaMoldura(f));
    return;
  }
  let sobra = 0;
  for (const e of doc.body.querySelectorAll("*")) {
    if (listaPropria.has(e)) continue;
    const o = doc.defaultView.getComputedStyle(e).overflowY;
    if ((o !== "auto" && o !== "scroll") || !e.clientHeight) continue;
    const s = e.scrollHeight - e.clientHeight;
    // A lista que parou de passar perde o histórico (09/12/2026): a lateral com topo e pé que cabia aberta e, recolhida,
    // passou de novo (a pessoa empilhada é mais alta) era tomada por "lista de altura própria" — a moldura tinha crescido
    // por uma sobra antiga, e a nova não era menor — e o último item ficava escondido embaixo da pessoa.
    if (s <= 1) { sobraDeAntes.delete(e); continue; }
    const a = sobraDeAntes.get(e);
    if (a && alto > a.alto && s >= a.s) { listaPropria.add(e); continue; }
    sobraDeAntes.set(e, {alto, s});
    sobra = Math.max(sobra, s);
  }
  // A ALTURA MÍNIMA QUE AINDA NÃO SE ATUALIZOU (o AUR-029, a reauditoria da Codex de 21/12/2026): o documento da moldura tem
  // a altura mínima da própria moldura (\`.embed-doc\`, \`min-height:100dvh\`). Logo depois de a moldura voltar à altura de
  // antes, essa unidade ainda vale a altura da janelinha aberta (485, numa moldura de 270, medido no Chromium; no Firefox, o mesmo sintoma),
  // e a medida seguinte — com menos movimento, ela chega no mesmo quadro — lia 485 de conteúdo e crescia a moldura de novo,
  // vazia. Enquanto o corpo só tem a altura mínima, e ela passa da moldura, ele não pede espaço: quando a unidade se
  // atualiza, o documento avisa (\`resize\`) e a moldura se mede de novo.
  const corpo = doc.body, minimo = parseFloat(doc.defaultView.getComputedStyle(corpo).minHeight) || 0;
  const soOMinimo = minimo > alto + 1 && Math.abs(corpo.getBoundingClientRect().height - minimo) < 1
    && doc.documentElement.scrollHeight <= minimo + 1;
  const quer = (soOMinimo ? alto : doc.documentElement.scrollHeight) + sobra;
  if (quer <= alto + 1) return;
  f.style.blockSize = Math.ceil(quer) + "px";
  f.dataset.altura = "conteudo";
};
addEventListener("message", e => {
  if (!e.data || !e.data.aureaFrameMeasure) return;
  const f = [...document.querySelectorAll("iframe.demo-frame")].find(x => x.contentWindow === e.source);
  if (f) ajustaMoldura(f);
});
// O TEMA (15/10/2026): quem escolhe é a chave de três posições, viva no search.js, que grava a escolha (pode ser
// "system"); quem aplica no primeiro quadro é o script inline do <head>. Aqui só se ESPELHA nas molduras de prévia o tema
// e a marca que estiverem no <html> — observados, e não avisados: o "system" muda o tema sem clique nenhum.
new MutationObserver(() => espelhaTema()).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme", "data-brand"]});
// -- "Copy Markdown" (ADR-0067) -------------------------------------------------------------
// Copia o texto da pagina, que mora nela mesma num script type="application/json" (sem rede). A
// confirmacao fica no proprio botao por dois segundos, como o "copiar" do bloco de codigo.
const copiarNoBotao = (botao, texto) => navigator.clipboard.writeText(texto).then(() => {
  const alvo = [...botao.querySelectorAll("span")].filter(s => !s.querySelector("svg") && s.textContent.trim()).pop() || botao;
  const antes = alvo.textContent;
  alvo.textContent = "Copied";
  setTimeout(() => { alvo.textContent = antes; }, 2000);
}, () => {});
document.addEventListener("click", e => {
  const botao = e.target.closest("[data-copy-page]");
  if (!botao) return;
  const fonte = document.getElementById("page-markdown");
  if (!fonte || !navigator.clipboard) return;
  let texto;
  try { texto = JSON.parse(fonte.textContent); } catch (err) { return; }
  copiarNoBotao(botao, texto);
});
// -- O "Copy" das linhas de instalar (o site B, 30/10/2026): o comando vem no próprio botão. --------------
document.addEventListener("click", e => {
  const botao = e.target.closest("[data-copiar]");
  if (!botao || !navigator.clipboard) return;
  copiarNoBotao(botao, botao.dataset.copiar);
});
// -- "Copy Prompt" (lote U, SITE-06) ---------------------------------------------------------
// O texto que prepara um assistente de IA para a Aurea: instalar a skill e ler o llms.txt. O endereco
// sai da propria pagina (o site, a bancada ou o disco), e nao escrito aqui.
document.addEventListener("click", e => {
  const botao = e.target.closest("[data-copy-prompt]");
  if (!botao || !navigator.clipboard) return;
  copiarNoBotao(botao, ${JSON.stringify(PROMPT_DE_CONFIGURACAO)}.replaceAll("{base}", new URL("./", location.href).href));
});
// A MARCA troca pelo mesmo caminho do tema: atributo no <html>, gravado, espelhado nos iframes.
// Quem escolhe é o botão "Theme" (14/10/2026), vivo no search.js: ele avisa com o evento 'aurea-brand', e a
// cola é daqui, num lugar só. Valor vazio = SEM marca, e é assim que a Aurea volta a ser a Aurea: 'delete' do
// atributo, não 'data-brand="aurea"'. Marca padrão não tem nome porque não é marca — é o padrão (ADR-0036).
document.addEventListener("aurea-brand", e => {
  const marca = (e.detail && e.detail.brand) || "";
  if (marca) document.documentElement.dataset.brand = marca;
  else delete document.documentElement.dataset.brand;
  espelhaTema();
  try { localStorage.setItem("aurea-brand", marca); } catch (err) {}
});

// -- a lateral abre onde voce parou ------------------------------------------------------
// Cada pagina e um documento novo, entao a lateral remontava rolada no topo: escolher um
// componente do fim da lista e ter de descer de novo para pegar o proximo (relatado em
// 13/08/2026, junto com o tema).
//
// Enquadrar o item ATUAL, e nao restaurar o scrollTop guardado. Os dois resolvem o incomodo, e
// este tem menos peca: nao precisa de storage (logo nao depende de file://), e nao tem o modo de
// falha do outro -- chegar por busca, pelo indice ou por link direto deixaria uma posicao
// guardada que nao corresponde ao item aberto.
//
// Aritmetica em vez de scrollIntoView: scrollIntoView rola TODOS os ancestrais roláveis, e o
// documento junto -- a pagina saltaria. Aqui so o scrollTop da lateral se mexe.
//
// O aria-current e escopado a lateral porque a nav de secoes do topo tambem marca o dela.
const enquadrarLateral = () => {
  const lateral = document.querySelector(".sidebar");
  // Abaixo de 768px a lateral vira estatica (nao rola sozinha) e este guarda a desliga: sem ele,
  // mexer no scrollTop de quem nao rola e no-op, mas o calculo ja teria lido rects a toa.
  if (!lateral || lateral.scrollHeight <= lateral.clientHeight) return;
  const atual = lateral.querySelector('[aria-current="page"]');
  if (!atual) return;
  const a = atual.getBoundingClientRect(), l = lateral.getBoundingClientRect();
  // Ja visivel inteiro: nao mexer. Rolar um item que a pessoa ja esta vendo e movimento gratuito.
  if (a.top >= l.top && a.bottom <= l.bottom) return;
  // Centralizado, e nao "o mais perto possivel": o que ele faz em seguida e escolher o VIZINHO,
  // entao precisa ver o que vem antes e depois, nao o item colado na borda.
  lateral.scrollTop += a.top - l.top - (l.height - a.height) / 2;
};
enquadrarLateral();

// -- enquadrar o grafo -------------------------------------------------------------------
// O DependencyGraph renderiza inteiro no servidor (no, aresta e um fitView calculado sobre a
// EXTENSAO do layout), mas o servidor nao sabe a largura do painel de demo -- que muda com a
// janela. Sem isto o grafo sai com os primeiros nos dentro e o resto cortado pelo
// overflow:hidden: medido no catalogo, 2 de 5 visiveis numa caixa de 635px.
//
// O enquadramento e uma transformacao de viewport, e e aritmetica -- nao precisa do motor. Isto
// e chrome do CATALOGO, no mesmo lugar onde ja moram as abas e o tema; em aplicacao de verdade
// quem resolve e o fitView do proprio motor, que roda no navegador.
const enquadrarGrafos = () => {
  for (const tela of document.querySelectorAll(".dependency-graph")) {
    const viewport = tela.querySelector(".react-flow__viewport");
    const nos = [...tela.querySelectorAll(".react-flow__node")];
    if (!viewport || !nos.length) continue;
    // A posicao do no esta no transform dele, em coordenada de GRAFO -- ler dali evita medir a
    // tela ja transformada, que devolveria a conta que estamos tentando fazer.
    // DOMMatrix e nao expressao regular, e isto e cicatriz: este bloco e emitido de dentro de
    // um TEMPLATE LITERAL, e la a barra invertida de um \d desaparece antes de virar codigo.
    // A primeira versao usava regex, saiu no catalog.js como [d.] e nao casava com nada -- o
    // enquadramento simplesmente nao rodava, sem erro nenhum no console.
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const no of nos) {
      if (!no.style.transform) continue;
      const m = new DOMMatrix(no.style.transform);
      const x = m.m41, y = m.m42;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + no.offsetWidth); y1 = Math.max(y1, y + no.offsetHeight);
    }
    if (!isFinite(x0)) continue;
    const folga = 24, larg = tela.clientWidth - folga * 2, alt = tela.clientHeight - folga * 2;
    // Nunca AMPLIA: um grafo de dois nos esticado ate encher a caixa vira caricatura.
    const escala = Math.min(larg / (x1 - x0), alt / (y1 - y0), 1);
    const dx = folga + (larg - (x1 - x0) * escala) / 2 - x0 * escala;
    const dy = folga + (alt - (y1 - y0) * escala) / 2 - y0 * escala;
    viewport.style.transform = "translate(" + dx + "px, " + dy + "px) scale(" + escala + ")";
  }
};
enquadrarGrafos();
addEventListener("resize", enquadrarGrafos);
// -- O SITE B (30/10/2026) -------------------------------------------------------------------
// AS PEÇAS QUE FLUTUAM no palco da abertura seguem o ponteiro, cada uma com a sua profundidade (data-fundo). Paradas
// para quem pede menos movimento.
const palcoDaAbertura = document.querySelector("[data-palco]");
if (palcoDaAbertura && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const pecasDoPalco = [...palcoDaAbertura.querySelectorAll("[data-fundo]")];
  palcoDaAbertura.addEventListener("mousemove", e => {
    const r = palcoDaAbertura.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2, y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    pecasDoPalco.forEach(p => { const f = Number(p.dataset.fundo) || 1; p.style.transform = "translate3d(" + (x * 10 * f) + "px," + (y * 8 * f) + "px,0)"; });
  });
  palcoDaAbertura.addEventListener("mouseleave", () => pecasDoPalco.forEach(p => { p.style.transform = ""; }));
}
// A "ALL COMPONENTS" DO SITE B (01/11/2026): a busca, a chave Grade | Lista e o
// "Show all". Sem este script a página mostra tudo, em grade.
const catalogo = document.querySelector("[data-catalogo]");
if (catalogo) {
  const estado = {q: "", abertas: new Set()};
  const busca = catalogo.querySelector("[data-cat-busca]");
  const secoes = [...catalogo.querySelectorAll("[data-familia]")];
  const total = catalogo.querySelectorAll("[data-cat-item]").length;
  const mostrando = catalogo.querySelector("[data-cat-mostrando]");
  const vazio = catalogo.querySelector("[data-cat-vazio]");
  const tituloDoVazio = catalogo.querySelector("[data-cat-vazio-titulo]");
  const aplicar = () => {
    const q = estado.q.trim().toLowerCase();
    let vistos = 0;
    secoes.forEach(secao => {
      const cartoes = [...secao.querySelectorAll("[data-cat-item]")];
      const acham = cartoes.filter(c => !q || c.dataset.nome.includes(q));
      // Só os quatro primeiros, até o "Show all" — menos quando se busca: aí aparece tudo o que acha.
      const resumida = !q && !estado.abertas.has(secao.dataset.familia);
      cartoes.forEach(c => { c.hidden = !acham.includes(c) || (resumida && c.hasAttribute("data-mais")); });
      secao.hidden = acham.length === 0;
      const mais = secao.querySelector(".cat-mais");
      if (mais) {
        mais.hidden = Boolean(q);
        const botao = mais.querySelector("[data-cat-mais]");
        const aberta = estado.abertas.has(secao.dataset.familia);
        botao.setAttribute("aria-expanded", String(aberta));
        const rotulo = botao.querySelector(".btn-label") || botao;
        if (!botao.dataset.rotulo) botao.dataset.rotulo = rotulo.textContent;
        rotulo.textContent = aberta ? "Show less" : botao.dataset.rotulo;
      }
      vistos += cartoes.filter(c => !c.hidden).length;
    });
    if (mostrando) mostrando.textContent = String(vistos);
    if (vazio) {
      vazio.hidden = vistos > 0;
      if (tituloDoVazio) tituloDoVazio.textContent = "No component called “" + estado.q.trim() + "”";
    }
  };
  if (busca) busca.addEventListener("input", () => { estado.q = busca.value; aplicar(); });
  catalogo.querySelectorAll("[data-cat-limpar]").forEach(b => b.addEventListener("click", () => {
    estado.q = ""; if (busca) { busca.value = ""; busca.focus(); } aplicar();
  }));
  catalogo.querySelectorAll("[data-cat-mais]").forEach(b => b.addEventListener("click", () => {
    const f = b.closest("[data-familia]").dataset.familia;
    if (estado.abertas.has(f)) estado.abertas.delete(f); else estado.abertas.add(f);
    aplicar();
  }));
  // A chave Grade | Lista: troca o arranjo; a escolhida fica marcada como as outras chaves de segmentos.
  catalogo.querySelectorAll("[data-cat-vista] .segmented :is(button,a)").forEach((b, n) => b.addEventListener("click", e => {
    e.preventDefault();
    catalogo.dataset.vista = n === 0 ? "grid" : "list";
    b.parentElement.querySelectorAll(":scope > :is(button,a)").forEach(x => {
      const on = x === b; x.classList.toggle("active", on);
      if (x.hasAttribute("aria-pressed")) x.setAttribute("aria-pressed", String(on));
      if (x.hasAttribute("aria-checked")) x.setAttribute("aria-checked", String(on));
    });
  }));
  aplicar();
}`;

// ── emitir ────────────────────────────────────────────────────────────────────
mkdirSync(join(outDir, "assets"), {recursive: true});
// O gerador escrevia por cima e nunca limpava: renomear um slug deixava a página velha no
// diretório para sempre — órfã, linkada por ninguém, e contada pelo check 13 como página do
// catálogo. Apareceu ao trocar o esquema de slug dos patterns (M11). Só .html, e só aqui:
// assets/ é escrito logo abaixo.
for (const f of readdirSync(outDir).filter(f => f.endsWith(".html"))) unlinkSync(join(outDir, f));
// O chrome entra DENTRO de @layer aurea, junto com o core: camada nomeada perde para CSS sem
// camada independente de especificidade, então um seletor fraco do chrome passaria por cima de
// um seletor específico do core. Este chrome ESPECIALIZA o core, não o consome de fora — na
// mesma camada a cascata é a de sempre. A camada existe para o consumidor EXTERNO sobrepor a
// biblioteca sem !important (Fase 6, achado M16).
// A ORDEM DE CAMADA nao e detalhe: o core mora em `@layer aurea`, e no CSS quem esta FORA de
// camada vence quem esta DENTRO — especificidade nem entra na conta. Solto, o `base.css` do
// motor sobrepunha o nosso core: o link de atribuicao ficava com o `color:#999` cravado dele e
// reprovava contraste no axe, mesmo com a nossa regra sendo MAIS especifica. Declarar `motor`
// antes de `aurea` poe o motor abaixo, que e onde ele deve estar. Vale para todo consumidor, e
// por isso esta escrito na ficha do DependencyGraph.
write(join(outDir, "assets/catalog.css"),
  `@layer motor,aurea;
${fontsCss}@layer motor{
${grafoCss}}
${coreCss}@layer aurea{
${chrome}${siteBCss}}
`);
write(join(outDir, "assets/catalog.js"), catalogJs + siteBJs);
// O ÍNDICE DA BUSCA (ADR-0067): o que a `CommandPalette` do topo procura, em grupos, saído dos MESMOS dados
// das páginas — nada escrito à mão. Vai como script clássico (`window.AUREA_SEARCH`), e não como JSON
// buscado por rede, porque o site abre direto do disco e `file://` bloqueia o `fetch`.
// O SITE B (0.54.0): cada entrada leva também a `description` (a linha de baixo da busca grande e o texto da prévia) e,
// quando a página tem, o `icon` dela — o da ficha, para os componentes e os hooks.
const resumo = (texto) => (texto ? String(texto).replace(/\s+/g, " ").trim() : undefined);
const indiceDaBusca = [
  ...[["All Components", "components.html", `Explore the full list of ${componentes.length} components, rendered with the Aurea components themselves.`],
    ["Patterns", "patterns.html", `${patterns.length} compositions. A pattern is a component already assembled.`],
    ["Blocks", "blocks.html", `${blocks.length} ready sections. A block is bigger than a pattern and smaller than a page.`],
    ["Recipes", "recipes.html", `${archetypeIds.length} product archetypes: how to assemble a whole kind of application by combining blocks.`],
    ["Hooks", "hooks.html", "The public hooks. They are API like any component."],
    ["Tokens", "tokens.html", "The tokens in DTCG format — the single source of the identity."]]
    .map(([label, href, description]) => ({label, href, group: "Pages", description})),
  ...docs.map(d => ({label: d.title, href: d.arquivo, group: "Getting Started", description: resumo(d.description)})),
  {label: "All Releases", href: "releases.html", group: "Releases", description: "Every update to Aurea: what is new, what changed, what was fixed and what broke."},
  {label: "Health", href: "saude.html", group: "Releases"},
  ...releases.map(r => ({label: r.title, href: r.arquivo, group: "Releases", description: resumo(r.description)})),
  // AUR-006 (auditoria da Codex, 10/12/2026): os componentes são a UNIÃO da web e do nativo. Até a 0.113.0 a lista saía só
  // das fichas da web, e as 12 peças que só existem no nativo (`Screen`, `BottomSheet`…) tinham página e não tinham
  // entrada. A só do nativo leva `only: "native"`, e a busca a mostra só com a chave em Native (`live/busca-plataforma.ts`).
  ...alfabetico([...fichas.filter(f => f.kind !== "hook"),
    ...nativos.filter(n => !fichas.some(f => f.name === n)).map(n => ({...todasAsFichas.find(f => f.name === n), name: n, soNativo: true}))])
    .map(f => ({label: f.name, href: f.soNativo ? paginaNativa(f.name) : `${slug(f.name)}.html`, group: "Components",
      description: resumo(f.summary ?? nativo.conteudo[f.name]?.description), icon: f.icon,
      ...(nativos.includes(f.name) ? {native: paginaNativa(f.name)} : null), ...(f.soNativo ? {only: "native"} : null)})),
  ...alfabetico(fichas.filter(f => f.kind === "hook")).map(f => ({label: f.name, href: `${slug(f.name)}.html`, group: "Hooks", description: resumo(f.summary), icon: f.icon})),
  ...patterns.map(p => ({label: `${p.component} · ${p.name}`, href: `${p.slug}.html`, group: "Patterns", description: resumo(p.description)})),
  ...blocks.map(b => ({label: b.name, href: `${b.slug}.html`, group: "Blocks", description: resumo(b.description)})),
  ...archetypeIds.map(id => ({label: recipeTitle(id), href: `recipe-${slug(id)}.html`, group: "Recipes"})),
];
// OS APELIDOS (item 53, 29/12/2026): as palavras que quem vem de outro lugar digita e que não estão no nome da página.
// A busca as lê e não as mostra (`keywords` da `CommandPalette`). Curta e escrita à mão, pelo NOME da entrada; o nome que
// não existe mais, ou que passou a existir duas vezes, para a montagem. "figma" e "rating" não têm página
// própria: levam à mais perto (os tokens no formato DTCG, o guia de estilo e o `RadioGroup`, o jeito de fazer uma nota).
const APELIDOS_DA_BUSCA = {
  "Accessibility": ["a11y", "screen reader"],
  "All Releases": ["changelog", "release notes"],
  "Breadcrumb": ["breadcrumbs"],
  "Button": ["buton"],
  "Calendar": ["calender"],
  "Combobox": ["typeahead", "autocomplete"],
  "ConfirmDialog": ["modal"],
  "DatePicker": ["date picker"],
  "Dialog": ["modal", "popup"],
  "FileInput": ["file upload", "drag and drop", "dropzone"],
  "Frameworks": ["nextjs"],
  "Introduction": ["github", "license"],
  "MultiCombobox": ["multiselect", "multi-select"],
  "RadioGroup": ["rating"],
  "Sign-in panel": ["login", "log in"],
  "Skeleton": ["loader"],
  "SortableList": ["drag and drop"],
  "Spinner": ["loader", "loading"],
  "Stepper": ["wizard"],
  "Theming": ["css variables"],
  "Toast": ["snackbar"],
  "Tokens": ["css variables", "figma"],
  "useToast": ["snackbar"],
};
for (const [nome, palavras] of Object.entries(APELIDOS_DA_BUSCA)) {
  const achadas = indiceDaBusca.filter(e => e.label === nome);
  if (achadas.length !== 1) throw new Error(`build-catalog: o apelido da busca "${nome}" casa com ${achadas.length} entradas`);
  achadas[0].keywords = palavras;
}
write(join(outDir, "assets/search-index.js"), `window.AUREA_SEARCH = ${JSON.stringify(indiceDaBusca)};\n`);

// O tema escolhido tem de valer na PRÓXIMA página, e o catálogo são 206 documentos: cada link é
// um documento novo, que nascia sempre no `data-theme="dark"` do template. O Victor tinha de
// clicar no sol a cada componente que abria (13/08/2026).
//
// Aqui, e não no `aurea.js` do core, de propósito: gravar a preferência do usuário é decisão da
// APLICAÇÃO. Uma biblioteca que escreve no `localStorage` do consumidor sem ele pedir é uma
// biblioteca que decide por ele. O core continua só trocando o atributo; quem lembra é o catálogo.
//
// E é INLINE no <head>, antes do <body>: um script no fim da página aplicaria o tema depois do
// primeiro quadro, e a página piscaria clara antes de escurecer (ou o contrário). Por isso ele
// não vive no catalog.js.
//
// `try` porque `localStorage` LANÇA em situações reais — e a principal aqui é o modo como o
// Victor navega: `file:///C:/dev/aurea-uds/...`. Falhar em silêncio devolve o comportamento
// antigo (tema do template); estourar deixaria a página sem estilo nenhum.
//
// SEM ESCOLHA GUARDADA, o tema é o do COMPUTADOR (V27-61, 30/12/2026): o site abria sempre escuro, também num computador
// claro. A primeira linha do script aplica o do computador antes de tudo, e vale mesmo quando o `localStorage` lança; a
// escolha guardada vem depois e ganha. O `data-theme="dark"` do template fica para quem está sem JavaScript.
// O `<meta name="color-scheme">` diz ao navegador, antes de a folha chegar, que a página tem os dois: numa rede lenta, o
// fundo de espera já nasce na cor do computador, e não branco.
const TEMA_SALVO = `<script>
try{document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){}
try{var t=localStorage.getItem("aurea-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t;var b=localStorage.getItem("aurea-brand");if(b)document.documentElement.dataset.brand=b}catch(e){}
</script>
`;

function pageHtml(title, activeHref, inner, section = "components") {
  const corpo = shell(activeHref, inner, section);
  // A PARTE VIVA (21/10/2026): a página que tem caixa marcada (`data-vivo`) carrega o `live.js` NO LUGAR do
  // `search.js` — ele monta as peças do topo E as caixas, sob o mesmo provedor (com dois, a página teria duas regiões de
  // avisos com o mesmo nome: o `landmark-unique` do axe, medido). Se uma caixa é de componente com motor pesado
  // (`_starters-motores.mjs`), o `live-motores.js`, que é o mesmo com os motores. Um arquivo só por página.
  const vivas = [...corpo.matchAll(/data-vivo="([^":]+):/g)].map(m => m[1]);
  // A página do nativo carrega a parte viva DELA (o `react-native-web` e as peças do nativo) e a folha delas.
  const comNativo = corpo.includes("data-vivo-nativo");
  const script = section === "home" ? "home" : comNativo ? "live-nativo"
    : !vivas.length ? "search" : vivas.some(n => COM_MOTOR.has(n)) || corpo.includes("data-vivo-motor") ? "live-motores" : "live";
  // A folha do nativo vai também onde o desenho dele sai parado (os cartões da lista, V27-59).
  const comFolhaNativa = comNativo || corpo.includes("data-nativo-tema");
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${title} — Aurea UDS</title>
<link rel="icon" type="image/svg+xml" href="./assets/logo/estrela-2e-pequena-ate-24.svg">
<link rel="stylesheet" href="./assets/catalog.css">${comFolhaNativa ? '\n<link rel="stylesheet" href="./assets/native.css">' : ""}
${TEMA_SALVO}</head>
<body>${SPRITE_SLOT}${corpo}<script src="./assets/catalog.js"></script>
<script src="./assets/search-index.js" defer></script><script src="./assets/${script}.js" defer></script></body>
</html>
`;
}

// ── AS PÁGINAS DO SITE B, CADA UMA NO SEU ARQUIVO (02/11/2026) ────────────────────────────────────────────────────────
// Para várias sessões construírem páginas ao mesmo tempo sem pisar umas nas outras, cada página do desenho B mora em
// `apps/catalog/site-b/paginas/<chave>.mjs` (o desenho dela) e `apps/catalog/site-b/css/<chave>.css` (o arranjo dela). O
// módulo exporta, por padrão, uma função que recebe o objeto `site` (as ferramentas do gerador, abaixo) e o que a página
// é — o `doc` das páginas da Getting Started, a ficha e o índice do componente — e devolve `{node, toc}`, como o
// `docPage`. Sem o arquivo, a página continua a de hoje. As chaves: o `nome` do `.md` da Getting Started ("quick-start"),
// e "inicio", "componente", "releases", "release", "patterns", "pattern", "blocks", "block", "recipes", "recipe", "hooks",
// "tokens". O CSS entra no fim da folha do site, na ordem do nome do arquivo.
const siteBPaginas = {};
for (const f of existsSync(join(siteBDir, "paginas")) ? readdirSync(join(siteBDir, "paginas")).filter(f => f.endsWith(".mjs")).sort() : [])
  siteBPaginas[f.replace(/\.mjs$/, "")] = (await import(pathToFileURL(join(siteBDir, "paginas", f)).href)).default;
// As ferramentas que uma página do site B usa — as mesmas das páginas de hoje.
const site = {importLine, importDe, importsDe, nomeDoComponente, arquivoInteiro, highlightCode, h, Fragment, A, REPO, SITE, NOVA_ABA, slug, alfabetico, pedacos, lerLinha, linhaMd, paraTexto, paraMarkdown, acoesDaPagina,
  cabecaDaPagina, anteriorProximo, textoParaCopiar, vizinhos, demoBlock, blocoDeTile, secaoB, identidade, razaoDoTexto,
  contrasteEntre, hexDoToken, tokensDoc, tokensCss, medidas, fichas, componentes, fichasDeHook, familiasDeComponentes, linhasDeVersao, regrasDirRtl, docs, DOCS, releases, ultimaEstavel, patterns, blocks, archetypeIds, recipeTitle, contract,
  nativos, paginaNativa, componentsIndex, docPage, componentPage, releasesPage, releasePage, patternsIndex,
  patternPage, telaDeApp, blocksIndex, blockPage, recipesIndex, recipePage, hooksPage, tokensPage, introducaoB};
const pagina = (chave, padrao, ...args) => siteBPaginas[chave] ? siteBPaginas[chave](site, ...args) : padrao(...args);

// CADA PÁGINA COM UM TÍTULO SÓ DELA (item 48): cinco pares tinham o mesmo (o índice da web e o do nativo, e quatro
// padrões com o mesmo nome em peças diferentes). O padrão que repete o nome leva a peça entre parênteses.
const nomesRepetidos = new Set(patterns.map(p => p.name).filter((n, i, todos) => todos.indexOf(n) !== i));
const tituloDoPadrao = p => nomesRepetidos.has(p.name) ? `${p.name} (${p.component})` : p.name;

// As páginas são montadas ANTES de escrever, porque o sprite é medido no HTML de todas elas.
// ADR-0067: o `index.html` é o Início; o catálogo de componentes mora em `components.html`; a
// instalação, uma vez, em `getting-started.html`.
const paginas = [
  ["index.html", pageHtml("Aurea Universal Design System", null, pagina("inicio", () => { throw new Error("o Início é o do site B: falta apps/catalog/site-b/paginas/inicio.mjs"); }), "home")],
  ...docs.map(d => [d.arquivo, pageHtml(d.title, d.arquivo, pagina(d.nome, d.nome === "introduction" ? introducaoB : docPage, d), "start")]),
  ["releases.html", pageHtml("All Releases", "releases.html", pagina("releases", releasesPage), "releases")],
  ["saude.html", pageHtml("Health", "saude.html", saudePage(), "releases")],
  ["native.html", pageHtml("All Components (React Native)", "native.html", nativeIndex(), "native")],
  ...nativos.map(n => [paginaNativa(n), pageHtml(`${n} (React Native)`, paginaNativa(n), nativePage(n), "native")]),
  ...releases.map(r => [r.arquivo, pageHtml(`${r.title} release notes`, r.arquivo, pagina("release", releasePage, r), "releases")]),
  ["components.html", pageHtml("All Components", "components.html", componentsIndex())],
  ["patterns.html", pageHtml("Patterns", "patterns.html", pagina("patterns", patternsIndex), "patterns")],
  ["blocks.html", pageHtml("Blocks", "blocks.html", pagina("blocks", blocksIndex), "blocks")],
  ["recipes.html", pageHtml("Recipes", "recipes.html", pagina("recipes", recipesIndex), "recipes")],
  ["hooks.html", pageHtml("Hooks", "hooks.html", pagina("hooks", hooksPage), "hooks")],
  ["tokens.html", pageHtml("Tokens", "tokens.html", pagina("tokens", tokensPage), "tokens")],
  ...patterns.map((p, i) => [`${p.slug}.html`, pageHtml(tituloDoPadrao(p), `${p.slug}.html`, pagina("pattern", patternPage, p, i), "patterns")]),
  ...blocks.map((b, i) => [`${b.slug}.html`, pageHtml(b.name, `${b.slug}.html`, pagina("block", blockPage, b, i), "blocks")]),
  ...archetypeIds.map((id, i) => [`recipe-${slug(id)}.html`,
    pageHtml(recipeTitle(id), `recipe-${slug(id)}.html`, pagina("recipe", recipePage, id, contract.applicationPatterns.archetypes[id], i, archetypeIds), "recipes")]),
  ...ordered.map((f, i) => [`${slug(f.name)}.html`, pageHtml(f.name, `${slug(f.name)}.html`, pagina("componente", componentPage, f, i),
    f.kind === "hook" ? "hooks" : "components")]),
  ["404.html", paginaQueNaoExiste()],
];

// A PÁGINA QUE NÃO EXISTE (AUR-016, P8, bancada de 14/12/2026): o endereço errado respondia um 404 com o corpo vazio, sem
// caminho de volta. Agora a Cloudflare serve esta página (`not_found_handling: "404-page"`, no `wrangler.jsonc`) com o
// topo do site, a busca e o `EmptyState` da Aurea, com os dois caminhos mais comuns. Ela responde em QUALQUER endereço
// (/a/b/c), e por isso leva `<base href="/">`: os endereços relativos do site saem da raiz. E carrega a busca, não a
// vitrine do Início.
function paginaQueNaoExiste() {
  // O h1 da página (decisão do Victor, 14/12/2026: "h1 escondido"): só para o leitor de tela; o título que se vê é o do
  // `EmptyState`, que passa a h2 por baixo dele. A tela não muda, e nenhuma peça muda.
  const corpo = h("div", {className: "site-404"}, h("h1", {className: "sr-only"}, "Page not found"), h(A.EmptyState, {icon: "compass", titleAs: "h2", title: "This page does not exist",
    description: "The address may be mistyped, or the page moved. Search the site, or start from one of these.",
    action: h(A.Cluster, {justify: "center"},
      h(A.Button, {variant: "primary", href: "./index.html"}, "Go to the home page"),
      h(A.Button, {variant: "secondary", href: "./components.html"}, "Browse components"))}));
  return pageHtml("Page not found", null, corpo, "home")
    .replace("<head>\n", '<head>\n<base href="/">\n')
    .replace('<script src="./assets/home.js" defer></script>', '<script src="./assets/search.js" defer></script>');
}

// A FOLHA DO NATIVO (bloco 1, o 5-A): as regras das peças que o `react-native-web` gerou ao desenhar as páginas acima,
// as fontes com o nome que o nativo pede (ver `apps/catalog/nativo/moldura.mjs`) e a troca dos dois desenhos pelo tema.
// As fontes vão como ARQUIVO (`assets/fonts/`), não embutidas: o mesmo arquivo serve vários nomes e baixa uma vez — o
// preço é que, aberto direto do disco, o navegador recusa fonte de arquivo e a caixa do nativo cai na fonte do sistema.
{
  mkdirSync(join(outDir, "assets/fonts"), {recursive: true});
  const faces = nativo.FACES.map(f => `@font-face{font-family:"${f.nome}";src:url("./fonts/${f.arquivo}") format("woff2");`
    + `font-weight:${f.peso};font-style:normal;font-display:swap}`);
  for (const arquivo of new Set(nativo.FACES.map(f => f.arquivo)))
    writeFileSync(join(outDir, "assets/fonts", arquivo), readFileSync(daAurea("fonts", "files", arquivo)));
  write(join(outDir, "assets/native.css"), [
    "/* GERADO por scripts/build-catalog.mjs — a folha das páginas do nativo (bloco 1, o 5-A). Não editar. */",
    ...faces,
    'html[data-theme="light"] [data-nativo-tema="dark"],html:not([data-theme="light"]) [data-nativo-tema="light"]{display:none}',
    ".nativo-previa{display:contents}",
    // A caixinha de exemplo pinta o FUNDO DO APP nativo de cada tema, lido do token (decisão do Victor, 24/10/2026): a do
    // site era um tom mais escura, e o texto de destaque do nativo, que passa no fundo do app, ficava abaixo da régua nela.
    `html[data-theme="light"] .demo-panel[data-panel="preview"]{background:${nativo.fundoDoApp("light")}}`,
    `html:not([data-theme="light"]) .demo-panel[data-panel="preview"]{background:${nativo.fundoDoApp("dark")}}`,
    `html[data-brand="ember"][data-theme="light"] .demo-panel[data-panel="preview"]{background:${nativo.fundoDoApp("light", "ember")}}`,
    `html[data-brand="ember"]:not([data-theme="light"]) .demo-panel[data-panel="preview"]{background:${nativo.fundoDoApp("dark", "ember")}}`,
    // A FOLHA PRONTA NUMA CAMADA (o lote 145, 04/12/2026 — o Victor, na bancada: "Bancada Aprovada"). O motor do celular no
    // navegador escreve a folha VIVA na hora (`#react-native-stylesheet`, no começo do `<head>`), e esta folha pronta vinha
    // DEPOIS dela: a regra de base do motor que ela repete (`.css-… { background-color: rgba(0,0,0,0) … }`) apagava toda
    // cor que só existe na viva — as criadas na hora, como as da Ember (o `Avatar` sem fundo; 15 de 28 páginas medidas).
    // Só as regras de BASE (`.css-…`, 5) vão numa camada: elas valem antes de a página acender e sempre perdem para a viva,
    // que não tem camada. As regras das peças (`.r-…`) ficam fora dela, como eram — uma prévia que ainda não acendeu (elas
    // acendem perto da tela) depende delas, e numa camada perderiam para a regra de base da viva (a varredura do WebKit
    // achou a moldura do `Image` com linha preta assim).
    `@layer nativo-pronto{${nativo.folha().split("\n").filter((r) => r.startsWith(".css-")).join("\n")}}`,
    nativo.folha().split("\n").filter((r) => !r.startsWith(".css-")).join("\n"),
  ].join("\n") + "\n");
}

// OS LINKS das páginas de documentação apontam para páginas que EXISTEM (lote U, SITE-03). O texto é escrito à mão, e o
// nome do arquivo de um componente não é o que se adivinha (`ThemeToggle` → `themetoggle.html`, sem hífen): um link
// quebrado no texto só aparecia para quem clicasse. A âncora (`#…`) também tem de existir na página de destino.
{
  const existentes = new Map(paginas.map(([f, html]) => [f, html]));
  const quebrados = [];
  for (const d of [...docs, ...releases]) for (const b of d.blocos) {
    const linhas = b.texto ? [b.texto] : b.itens ? b.itens : b.tipo === "tabela" ? [b.cabecalho, ...b.linhas].flat() : [];
    for (const p of linhas.flat()) {
      if (!p.href || /^https?:/.test(p.href)) continue;
      const [arq, ancora] = p.href.replace(/^\.\//, "").split("#");
      const alvo = arq || d.arquivo;
      const html = existentes.get(alvo);
      if (!html) quebrados.push(`${d.nome}.md → ${p.href} (a página não existe)`);
      else if (ancora && !html.includes(`id="${ancora}"`)) quebrados.push(`${d.nome}.md → ${p.href} (a âncora não existe)`);
    }
  }
  if (quebrados.length) throw new Error(`links quebrados nas páginas de documentação:\n  ${quebrados.join("\n  ")}`);
}

// OS ARQUIVOS PARA ASSISTENTES DE IA (lote U, SITE-06), os da documentação da referência: o `.md` de cada página, ao
// lado dela (o "View as Markdown"); o `llms.txt`, o índice (o formato de llmstxt.org); e o `llms-full.txt`, tudo num
// arquivo só — com TUDO, por decisão do Victor (18/10/2026): a área Getting Started, os componentes, os hooks, os
// padrões, os blocos e as receitas. O texto de cada página é o mesmo do "Copy Markdown" (o JSON `page-markdown`), lido
// do HTML pronto: uma fonte só. O endereço é o do site publicado, porque o arquivo é lido FORA dele.
const textoDaPagina = html => {
  const m = html.match(/<script type="application\/json" id="page-markdown">([\s\S]*?)<\/script>/);
  return m ? JSON.parse(m[1]) : null;
};
const htmlDe = new Map(paginas);
const entrada = (arquivo, nome, resumo) => ({arquivo, nome, resumo, md: textoDaPagina(htmlDe.get(arquivo) || "")});
const GRUPOS_LLMS = [
  ["Getting Started", docs.map(d => entrada(d.arquivo, d.title, d.description))],
  ["Components", alfabetico(fichas.filter(f => f.kind !== "hook")).map(f => entrada(`${slug(f.name)}.html`, f.name, f.summary))],
  ["Hooks", alfabetico(fichas.filter(f => f.kind === "hook")).map(f => entrada(`${slug(f.name)}.html`, f.name, f.summary))],
  ["Patterns", patterns.map(p => entrada(`${p.slug}.html`, `${p.component} · ${p.name}`, p.description))],
  ["Blocks", blocks.map(b => entrada(`${b.slug}.html`, b.name, b.description))],
  ["Recipes", archetypeIds.map(id => entrada(`recipe-${slug(id)}.html`, recipeTitle(id), null))],
  ["Releases", releases.map(r => entrada(r.arquivo, r.title, r.description))],
];
for (const [grupo, lista] of GRUPOS_LLMS) for (const e of lista) {
  if (!e.md) throw new Error(`${e.arquivo} (${grupo}): a página não tem o texto do "Copy Markdown" — o .md e o llms.txt sairiam sem ela`);
}
const arquivosDeTexto = [
  ...GRUPOS_LLMS.flatMap(([, lista]) => lista.map(e => [e.arquivo.replace(/\.html$/, ".md"), e.md])),
  ["llms.txt", [
    "# Aurea UDS",
    "> A design system with one look for the web (React and plain CSS) and for React Native, with contrast measured in every theme and brand.",
    `Every page below is Markdown. The whole documentation in one file: ${SITE}/llms-full.txt. Notes for AI coding agents: ${SITE}/aurea-agents.md.`,
    ...GRUPOS_LLMS.map(([grupo, lista]) => [`## ${grupo}`, ...lista.map(e =>
      `- [${e.nome}](${SITE}/${e.arquivo.replace(/\.html$/, ".md")})${e.resumo ? `: ${e.resumo.replace(/\s+/g, " ")}` : ""}`)].join("\n")),
  ].join("\n\n") + "\n"],
  ["llms-full.txt", GRUPOS_LLMS.flatMap(([, lista]) => lista.map(e =>
    `<page url="${SITE}/${e.arquivo}">\n${e.md.trim()}\n</page>\n`)).join("\n")],
  // As notas para o AGENTS.md do app: o corpo da skill da Aurea (`skills/aurea-uds/SKILL.md`), sem o cabeçalho — a
  // mesma fonte, para os dois não divergirem.
  ["aurea-agents.md", readFileSync(join(root, "skills/aurea-uds/SKILL.md"), "utf8").replace(/\r\n/g, "\n").replace(/^---\n[\s\S]*?\n---\n+/, "")],
];

// O MODELO cobra o gerador aqui, na hora, antes de escrever: se uma seção obrigatória do tipo
// não saiu no HTML, o build morre. O gate de navegador (catalog-sweep) faz a outra metade — a
// que uma string não sabe fazer: cobrar que não exista seção FORA do modelo.
for (const [file, html] of paginas) {
  const tipo = pageType(file);
  if (!tipo) continue;                       // índice de área não é item (ADR-0001)
  const falta = required(tipo).filter(s => !html.includes(MARKER[s]));
  if (falta.length) throw new Error(`${file} (${tipo}): seção obrigatória ausente — ${falta.join(", ")}`);
}

// Os embeds entram na conta do sprite (usam os mesmos glifos) e são escritos junto, mas não são
// páginas do catálogo: não têm modelo, não entram na contagem e não aparecem na navegação.
mkdirSync(join(outDir, "embeds"), {recursive: true});
for (const f of readdirSync(join(outDir, "embeds")).filter(f => f.endsWith(".html"))) {
  unlinkSync(join(outDir, "embeds", f));
}
// Os ESTADOS que só a parte viva desenha (15/10/2026). A chave de tema de três posições desenha a escolhida com a forma
// CHEIA, e a página pronta só tem uma escolhida (a lua): o "sol cheio" e o "monitor cheio" não entravam no sprite, e a
// chave ficava vazia ao clicar no claro ou no sistema (o Victor viu na bancada). Mede-se desenhando a chave nos três
// estados — e não numa lista à mão, que desatualiza sozinha (ver o `spriteFor`).
const estadosVivos = ["light", "dark", "system"].map(tema =>
  renderToStaticMarkup(h(A.AureaProvider, {spriteUrl: "", theme: tema}, h(A.ThemeToggle, {mode: "light-dark-system"}))))
  // A folha do menu do celular (o item 10) só existe viva: os ícones das áreas e da chave de tema entram no sprite por aqui.
  .concat(renderToStaticMarkup(h(A.AureaProvider, {spriteUrl: ""},
    h(A.NavList, {size: "lg", items: Object.entries(AREA_NO_MENU).map(([id, [icon, tone]]) => ({id, label: id, icon, tone, href: "#"}))}),
    h(A.SegmentedControl, {label: "Color theme", value: "light", items: [{value: "light", label: "Light", icon: "sun"},
      {value: "dark", label: "Dark", icon: "moon"}, {value: "system", label: "System", icon: "monitor"}]}),
    h(A.IconButton, {icon: "list", label: "Menu"}), h(A.Button, {leadingIcon: "magnifying-glass"}, "Search"))));
const spriteInline = spriteFor([...paginas, ...embeds].map(([, html]) => html).concat(estadosVivos));
// A DESCRIÇÃO NO `<head>` (item 48): a abertura de cada página. A mesma peça no nativo, e o mesmo padrão em duas peças,
// ganham um fim que os distingue — sem isso duas páginas diriam a mesma frase. A página sem abertura PARA a montagem.
const fimDaDescricao = new Map([...nativos.map(n => [paginaNativa(n), "For React Native."]),
  ...patterns.map(p => [`${p.slug}.html`, `A ${p.component} pattern.`])]);
for (const [i, [file, html]] of paginas.entries()) {
  const descricao = file === "404.html" ? "The address may be mistyped, or the page moved."
    : descricaoDaPagina(html, fimDaDescricao.get(file));
  if (!descricao) throw new Error(`${file}: a página não tem a frase de abertura de onde sai a descrição dela`);
  paginas[i] = [file, html.replace("</title>\n", () => `</title>\n<meta name="description" content="${descricao}">\n`)];
}
// A CRASE NO MEIO DA FRASE VIRA CÓDIGO (item 41 da prontidão da 1.0, 30/12/2026): as descrições das fichas, dos padrões e das versões
// escrevem o código entre crases, e a crase saía crua na tela em 127 páginas. Aqui, num lugar só, o trecho vira `<code>`. Fica de fora o que
// já é código, o script, o desenho e a caixa viva (o React a refaz, e ela é da peça).
const SEM_CRASE = new Set(["code", "pre", "kbd", "script", "style", "title", "svg", "textarea", "option"]);
const VAZIAS = new Set(["area", "base", "br", "col", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
function crasesEmCodigo(html) {
  const fora = [];
  return html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+/g, (m, cru, fecha, nome, resto) => {
    if (cru || m.startsWith("<!--")) return m;
    if (nome) {
      const n = nome.toLowerCase();
      if (fecha) { if (fora.length && fora.at(-1).n === n && --fora.at(-1).nivel === 0) fora.pop(); return m; }
      if (VAZIAS.has(n) || resto.endsWith("/")) return m;
      if (fora.length) { if (fora.at(-1).n === n) fora.at(-1).nivel++; }
      else if (SEM_CRASE.has(n) || /\sdata-vivo=/.test(resto)) fora.push({n, nivel: 1});
      return m;
    }
    return fora.length ? m : m.replace(/`([^`\n]+)`/g, "<code class=\"crase\">$1</code>");
  });
}
for (const [file, html] of [...paginas, ...embeds]) write(join(outDir, file), crasesEmCodigo(html).replace(SPRITE_SLOT, spriteInline));
// Os arquivos para assistentes de IA (SITE-06), ao lado das páginas.
// O "VIEW AS MARKDOWN" EM TODA PÁGINA QUE TEM O MENU (S-03, 05/11/2026): as páginas que não entram no `llms.txt` (as do
// nativo, Releases, Tokens, Health) também ganham o `.md` ao lado, com o texto do "Copy Markdown" — o item do menu abria
// um endereço que não existia. A montagem PARA quando uma página tem o menu e não tem o texto.
{
  const jaTem = new Set(arquivosDeTexto.map(([f]) => f));
  for (const [file, html] of paginas) {
    if (!html.includes("data-page-menu")) continue;
    const md = file.replace(/\.html$/, ".md");
    if (jaTem.has(md)) continue;
    const texto = textoDaPagina(html);
    if (!texto) throw new Error(`${file}: a página tem o "Copy Markdown" e não tem o texto dele (o JSON page-markdown)`);
    arquivosDeTexto.push([md, texto]);
  }
}
// O `.md` ÓRFÃO (o lote 109, 26/11/2026): a limpeza do começo apaga só os `.html`, e renomear um padrão deixava o `.md` da
// página velha no site, com o texto antigo (os dois padrões que mandavam preferir o calendário do navegador). Sai todo
// `.md` da raiz que esta montagem não escreve.
{
  const escritos = new Set(arquivosDeTexto.map(([f]) => f));
  for (const f of readdirSync(outDir).filter(f => f.endsWith(".md") && !escritos.has(f))) unlinkSync(join(outDir, f));
}
for (const [file, texto] of arquivosDeTexto) write(join(outDir, file), texto);

// O ÍCONE QUE FALTA (01/01/2027): o nativo não desenha nada quando o registro não tem o ícone. A `moldura.mjs` anota cada nome
// pedido e não achado, e a montagem PARA com a lista. A forma cheia (`-fill`) que falta não conta: a peça usa a regular.
{
  const faltam = [...nativo.ICONES_QUE_FALTAM].filter(n => !/-(fill|bold)$/.test(n) || nativo.ICONES_QUE_FALTAM.has(n.replace(/-(fill|bold)$/, "")));
  if (faltam.length) throw new Error(`os exemplos do nativo pedem ícones fora de apps/catalog/nativo/icones.mjs: ${faltam.sort().join(", ")}`);
}

const rich = Object.keys(content).length;
console.log(`build-catalog: ${paginas.length} pages — ${ordered.length} components `
  + `(${rich} rich, ${Object.keys(starters).length} starters), ${patterns.length} patterns, `
  // "tokens + 4 indexes" era contagem à mão, e venceu no dia em que a área de hooks entrou.
  + `${blocks.length} blocks, ${archetypeIds.length} recipes, ${AREAS.length} areas`);
