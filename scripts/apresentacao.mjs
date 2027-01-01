// Aurea — o que o site publicado diz de si: a descrição das páginas, o endereço oficial, o cartão de compartilhamento, o
// mapa do site, os ícones, o manifesto e os links de dentro sem o redirecionamento (item 48, 29/12/2026).
//
// DUAS METADES, de propósito:
//   1. `descricaoDaPagina` roda no `build-catalog.mjs`: a descrição sai da abertura que a página JÁ tem (a ficha, o começo
//      do guia, a nota da versão), e vale também para o catálogo aberto direto do disco;
//   2. o resto roda no `montar-site.mjs`, só em `site-dist/`: endereço sem `.html`, `favicon.ico` e manifesto só fazem
//      sentido no site servido, e no disco quebrariam o catálogo.
import {readdirSync, readFileSync, statSync, writeFileSync} from "node:fs";
import {join, posix, relative} from "node:path";
import {formas, ico, pintar, png} from "./desenho-png.mjs";

export const SITE = "https://aureauds.dev";
const TINTA = "#18181B";
const NOME_DO_SITE = "Aurea UDS";
const LIMITE = 200;

// ── a descrição (roda no build-catalog) ──────────────────────────────────────
const ENTIDADES = {amp: "&", lt: "<", gt: ">", quot: '"', apos: "'"};
const decodificar = (t) => t.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (tudo, e) => e[0] === "#"
  ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1)))
  : ENTIDADES[e] ?? tudo);
export const escapar = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** As frases inteiras que cabem em `limite`; uma frase só, comprida demais, é cortada na palavra, com "…". */
function cortar(texto, limite) {
  if (texto.length <= limite) return texto;
  let junto = "";
  for (const frase of texto.match(/.*?[.!?](?=\s|$)|.+$/g) ?? []) {
    if ((junto + frase).trim().length > limite) break;
    junto += frase;
  }
  if (junto.trim()) return junto.trim();
  return `${texto.slice(0, limite - 1).replace(/\s+\S*$/, "").replace(/[\s,;:—-]+$/, "")}…`;
}

/**
 * A descrição de uma página montada: a abertura dela, e um `sufixo` para as que repetiriam a de outra (a mesma peça no
 * nativo, o mesmo padrão em duas peças). Devolve o texto já escapado, ou `null` se a página não tem abertura.
 */
export function descricaoDaPagina(html, sufixo = "") {
  const abertura = html.match(/<p class="(?:page-lede|intro-lede|inicio-lede)"[^>]*>([\s\S]*?)<\/p>/)?.[1];
  const texto = decodificar((abertura ?? "").replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
  if (!texto) return null;
  const fim = sufixo ? ` ${sufixo}` : "";
  return escapar(cortar(texto, LIMITE - fim.length) + fim);
}

// ── o endereço sem `.html` (roda no montar-site) ──────────────────────────────
/**
 * O link como o site o serve: a Cloudflare responde `/button`, e manda `/button.html` para lá com um redirecionamento.
 * Só muda link que aponta para uma página que existe (`paginas`: os `.html` de `site-dist/`, sem a extensão). `pasta` é a
 * pasta de quem tem o link (`""` ou `"embeds"`); `index` é a raiz.
 */
export function semHtml(url, paginas, pasta = "") {
  const m = url.match(/^(https:\/\/aureauds\.dev\/|(?:\.\.?\/)*|\/)([\w\/-]+)\.html($|[#?].*$)/);
  if (!m) return url;
  const [, prefixo, nome, resto] = m;
  const alvo = prefixo.startsWith("http") || prefixo === "/" ? nome : posix.normalize(posix.join(pasta, prefixo || ".", nome));
  if (!paginas.has(alvo)) return url;
  if (posix.basename(nome) !== "index") return `${prefixo}${nome}${resto}`;
  // A raiz: a pasta do `index`, e `./` quando não sobra nada (só `#actions` apontaria para a página onde o link está).
  return `${`${prefixo}${nome.replace(/(^|\/)index$/, "$1")}` || "./"}${resto}`;
}

/** Os links de uma página: só o que está DENTRO de uma marca — o código de exemplo que a página mostra é texto. */
function linksDaPagina(html, paginas, pasta) {
  const troca = (u) => semHtml(u, paginas, pasta);
  return html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/).map((parte) => {
    // Os dois blocos de dados que levam endereço: a vitrine (`sc-partes`) e o texto do "Copy Markdown" (só o do site).
    if (parte.startsWith("<style")) return parte;
    if (parte.startsWith("<script")) {
      if (parte.includes('id="sc-partes"')) return parte.replace(/"((?:\.\.?\/)?[\w\/-]+\.html)"/g, (_, u) => `"${troca(u)}"`);
      return parte.replace(/^<script\b[^>]*>/, (marca) => marcas(marca));
    }
    return marcas(parte);
  }).join("");
  function marcas(texto) {
    return texto.replace(/<[a-zA-Z][^<>]*>/g, (marca) => marca
      .replace(/(\s(?:href|src)=")([^"]*)"/g, (_, a, u) => `${a}${troca(u)}"`)
      // O menu do celular recebe as áreas num atributo (JSON escapado).
      .replace(/(\sdata-areas=")([^"]*)"/g, (_, a, v) => `${a}${v.replace(/&quot;((?:\.\.?\/)?[\w\/-]+\.html)&quot;/g, (__, u) => `&quot;${troca(u)}&quot;`)}"`));
  }
}

/** Os endereços que os scripts escrevem. Nos pacotes das caixas vivas, só os que começam por `./` ou `../`: um nome solto
 *  ("index.html") pode ser nome de arquivo que a página MOSTRA (a página de frameworks mostra um). */
function linksDoScript(js, nome, paginas) {
  if (nome === "search-index.js") {
    return js.replace(/("(?:href|native)":")([^"]*)"/g, (_, a, u) => `${a}${semHtml(u, paginas)}"`);
  }
  return js.replace(/(["'`])((?:\.\.?\/)+[\w\/-]+\.html(?:[#?][^"'`\s]*)?)\1/g, (tudo, aspa, u) => {
    // O pacote das molduras mora em `assets/` e escreve `../x.html` (a moldura está em `embeds/`).
    const novo = semHtml(u, paginas, u.startsWith("../") ? "embeds" : "");
    return `${aspa}${novo}${aspa}`;
  });
}

// ── o cabeçalho, o mapa, os ícones e o manifesto ─────────────────────────────
const lado = (svg, tamanho, margem, fundo = null) =>
  png(pintar(formas(svg), {largura: tamanho, altura: tamanho, maxLargura: tamanho * (1 - margem * 2), maxAltura: tamanho * (1 - margem * 2), fundo}), tamanho, tamanho);

/** `favicon.ico`, o ícone de 180 do celular, os do manifesto, a imagem de compartilhamento e o manifesto. */
export function gerarIcones(destino, logos) {
  const svg = (n) => readFileSync(join(logos, n), "utf8");
  const [pequena, media, grande] = [svg("estrela-2e-pequena-ate-24.svg"), svg("estrela-2e-pequena-de-32.svg"), svg("estrela-2e.svg")];
  writeFileSync(join(destino, "favicon.ico"), ico([[16, pequena], [32, media], [48, media]]
    .map(([t, s]) => ({lado: t, dados: lado(s, t, 0)}))));
  writeFileSync(join(destino, "apple-touch-icon.png"), lado(grande, 180, 0.11, TINTA));
  for (const t of [192, 512]) writeFileSync(join(destino, `icon-${t}.png`), lado(grande, t, 0.11, TINTA));
  // A marca do README no fundo escuro (a festa E2 com o nome em Sora): a mesma composição, na tinta.
  writeFileSync(join(destino, "share.png"),
    png(pintar(formas(svg("aurea-readme-escuro.svg")), {largura: 1200, altura: 630, maxLargura: 960, maxAltura: 420, fundo: TINTA}), 1200, 630));
  writeFileSync(join(destino, "site.webmanifest"), JSON.stringify({
    name: "Aurea Universal Design System", short_name: NOME_DO_SITE, start_url: "/", display: "browser",
    background_color: "#09090B", theme_color: "#09090B",
    icons: [192, 512].map((t) => ({src: `/icon-${t}.png`, sizes: `${t}x${t}`, type: "image/png"})),
  }, null, 2) + "\n");
}

/** O endereço oficial de um arquivo da raiz de `site-dist/`. */
export const enderecoDe = (arquivo) => (arquivo === "index.html" ? `${SITE}/` : `${SITE}/${arquivo.replace(/\.html$/, "")}`);

const ICONES_NO_CABECALHO = '<link rel="icon" href="/favicon.ico" sizes="32x32">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n';
const meta = (atributo, nome, valor) => `<meta ${atributo}="${nome}" content="${valor}">`;

/** O `<head>` de uma página de `site-dist/`: o que ela diz de si, conforme ela entra ou não na busca. */
export function cabecalhoDoSite(html, arquivo) {
  const fim = html.indexOf("</head>");
  if (fim < 0) throw new Error(`${arquivo}: a página não tem </head>`);
  let cabeca = html.slice(0, fim);
  if (arquivo === "404.html" || arquivo.startsWith("embeds/")) {
    cabeca = cabeca.replace("<title>", '<meta name="robots" content="noindex">\n<title>');
    if (arquivo === "404.html") cabeca = cabeca.replace('<link rel="icon"', `${ICONES_NO_CABECALHO}<link rel="icon"`);
    return cabeca + html.slice(fim);
  }
  const titulo = cabeca.match(/<title>([^<]*)<\/title>/)?.[1]?.replace(/"/g, "&quot;");
  const descricao = cabeca.match(/<meta name="description" content="([^"]*)">/)?.[1];
  if (!titulo || !descricao) throw new Error(`${arquivo}: a página pública não tem ${titulo ? "descrição" : "título"}`);
  const url = enderecoDe(arquivo), imagem = `${SITE}/share.png`, alt = "The Aurea star next to the name Aurea";
  const cartao = [`<link rel="canonical" href="${url}">`,
    meta("property", "og:type", "website"), meta("property", "og:site_name", NOME_DO_SITE), meta("property", "og:title", titulo),
    meta("property", "og:description", descricao), meta("property", "og:url", url), meta("property", "og:image", imagem),
    meta("property", "og:image:type", "image/png"), meta("property", "og:image:width", "1200"), meta("property", "og:image:height", "630"),
    meta("property", "og:image:alt", alt), meta("name", "twitter:card", "summary_large_image"), meta("name", "twitter:title", titulo),
    meta("name", "twitter:description", descricao), meta("name", "twitter:image", imagem), meta("name", "twitter:image:alt", alt)].join("\n");
  cabeca = cabeca.replace('<link rel="icon"', `${cartao}\n${ICONES_NO_CABECALHO}<link rel="icon"`);
  if (!cabeca.includes('rel="canonical"')) throw new Error(`${arquivo}: o cabeçalho não tem onde receber o endereço oficial`);
  return cabeca + html.slice(fim);
}

// Todo robô pode ler o site, os das IAs também (V27-100; o Victor, 01/01/2027: "Deixar entrar"). O `robots.txt` gerenciado da
// Cloudflare entra POR CIMA deste enquanto estiver ligado no painel dela: desligá-lo é um clique do Victor.
export const ROBOS = "User-agent: *\nAllow: /\n\nSitemap: https://aureauds.dev/sitemap.xml\n";

/** O mapa do site: uma linha por página pública, com a data da versão. */
export function mapaDoSite(arquivos, data) {
  const linhas = arquivos.filter((a) => a.endsWith(".html") && !a.startsWith("embeds/") && a !== "404.html").sort()
    .map((a) => `  <url><loc>${enderecoDe(a)}</loc><lastmod>${data}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${linhas.join("\n")}\n</urlset>\n`;
}

/** A data da versão no `CHANGELOG.md`; sem a seção datada dela (versão em construção), a da versão datada mais nova. */
export function dataDaVersao(changelog, versao) {
  const datas = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+(?:-rc\.\d+)?)\] — (\d{4}-\d{2}-\d{2})/gm)];
  const data = (datas.find((m) => m[1] === versao) ?? datas[0])?.[2];
  if (!data) throw new Error("o CHANGELOG.md não tem nenhuma versão com data");
  return data;
}

function arquivosDe(dir, base = dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivosDe(p, base) : [relative(base, p).replace(/\\/g, "/")];
  });
}

/** Tudo, sobre uma `site-dist/` já copiada. */
export function apresentar(destino, {logos, data}) {
  gerarIcones(destino, logos);
  const arquivos = arquivosDe(destino);
  const paginas = new Set(arquivos.filter((a) => a.endsWith(".html")).map((a) => a.slice(0, -5)));
  for (const a of arquivos) {
    const caminho = join(destino, a);
    const pasta = posix.dirname(a) === "." ? "" : posix.dirname(a);
    if (a.endsWith(".html")) {
      const html = readFileSync(caminho, "utf8");
      writeFileSync(caminho, linksDaPagina(cabecalhoDoSite(html, a), paginas, pasta));
    } else if (a.startsWith("assets/") && a.endsWith(".js")) {
      const js = readFileSync(caminho, "utf8");
      const novo = linksDoScript(js, posix.basename(a), paginas);
      if (novo !== js) writeFileSync(caminho, novo);
    } else if (/\.(md|txt)$/.test(a)) {
      // Os textos para assistentes de IA citam o site pelo endereço inteiro.
      const texto = readFileSync(caminho, "utf8");
      const novo = texto.replace(/https:\/\/aureauds\.dev\/[\w\/-]+\.html/g, (u) => semHtml(u, paginas));
      if (novo !== texto) writeFileSync(caminho, novo);
    }
  }
  writeFileSync(join(destino, "sitemap.xml"), mapaDoSite(arquivos, data));
  writeFileSync(join(destino, "robots.txt"), ROBOS);
}
