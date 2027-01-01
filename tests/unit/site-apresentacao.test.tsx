// O SITE SE APRESENTA (item 48 da prontidão da 1.0, 29/12/2026). Medido antes: nenhuma das páginas tinha descrição, endereço
// oficial nem imagem de compartilhamento; não havia `sitemap.xml`, `favicon.ico`, ícone de celular nem manifesto; cinco pares
// de páginas tinham o mesmo título; e os links de dentro terminavam em `.html`, que a Cloudflare responde com um
// redirecionamento (medido em aureauds.dev: `/button.html` → 307 → `/button`).
//
// A prova MONTA o site de verdade (`scripts/montar-site.mjs`) numa pasta temporária e lê o que sai. As páginas vêm de
// `apps/catalog`, que é montado por `pnpm build:catalog` — a CI reprova se o commitado estiver velho.
import {execFileSync} from "node:child_process";
import {mkdtempSync, readdirSync, readFileSync, rmSync, statSync, existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {join, posix, relative} from "node:path";
import {inflateSync} from "node:zlib";
import {afterAll, beforeAll, describe, expect, it} from "vitest";
// @ts-expect-error — módulo .mjs sem tipos
import {recursosExternos} from "../../scripts/montar-site.mjs";
// @ts-expect-error — módulo .mjs sem tipos
import {semHtml} from "../../scripts/apresentacao.mjs";
// @ts-expect-error — módulo .mjs sem tipos
import {regras} from "../../scripts/compactar-css.mjs";
import {gzipSync} from "node:zlib";

const RAIZ = join(__dirname, "../..");
const SITE = "https://aureauds.dev";
let destino = "";
let paginas: {arquivo: string; html: string}[] = [];
let arquivos = new Set<string>();

function listar(dir: string, base = dir): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? listar(p, base) : [relative(base, p).replace(/\\/g, "/")];
  });
}

beforeAll(() => {
  destino = mkdtempSync(join(tmpdir(), "aurea-site-"));
  execFileSync(process.execPath, [join(RAIZ, "scripts/montar-site.mjs"), "--destino", destino], {stdio: "pipe"});
  arquivos = new Set(listar(destino));
  paginas = [...arquivos].filter((f) => f.endsWith(".html")).sort().map((arquivo) => ({arquivo, html: readFileSync(join(destino, arquivo), "utf8")}));
}, 240_000);
afterAll(() => { if (destino) rmSync(destino, {recursive: true, force: true}); });

const publica = (a: string) => !a.startsWith("embeds/") && a !== "404.html";
const cabeca = (html: string) => html.slice(0, html.indexOf("</head>"));
const um = (html: string, re: RegExp) => cabeca(html).match(re)?.[1];
const meta = (html: string, atributo: string, nome: string) => um(html, new RegExp(`<meta ${atributo}="${nome}" content="([^"]*)">`));
/** O endereço que a Cloudflare serve para o arquivo: sem `.html`, e o `index` é a raiz. */
const endereco = (arquivo: string) => (arquivo === "index.html" ? `${SITE}/` : `${SITE}/${arquivo.replace(/\.html$/, "")}`);
const repetidos = (pares: [string, string][]) => {
  const por = new Map<string, string[]>();
  for (const [valor, arquivo] of pares) por.set(valor, [...(por.get(valor) ?? []), arquivo]);
  return [...por].filter(([, a]) => a.length > 1).map(([v, a]) => `${a.join(", ")}: ${v.slice(0, 80)}`);
};

describe("o site se apresenta (item 48)", () => {
  it("monta as páginas todas, inclusive as molduras", () => {
    expect(paginas.filter((p) => publica(p.arquivo)).length).toBeGreaterThan(600);
    expect(paginas.filter((p) => p.arquivo.startsWith("embeds/")).length).toBeGreaterThan(50);
  });

  it("toda página pública tem a descrição dela, e nenhuma repete a de outra", () => {
    const descricoes = paginas.filter((p) => publica(p.arquivo)).map((p) => [meta(p.html, "name", "description") ?? "", p.arquivo] as [string, string]);
    expect(descricoes.filter(([d]) => d.length < 10).map(([, a]) => a)).toEqual([]);
    expect(descricoes.filter(([d]) => d.replace(/&[^;]+;/g, "x").length > 200).map(([, a]) => a)).toEqual([]);
    expect(repetidos(descricoes)).toEqual([]);
  });

  it("cada página pública tem um título só dela", () => {
    const titulos = paginas.filter((p) => publica(p.arquivo)).map((p) => [um(p.html, /<title>([^<]*)<\/title>/) ?? "", p.arquivo] as [string, string]);
    expect(titulos.filter(([t]) => !t)).toEqual([]);
    expect(repetidos(titulos)).toEqual([]);
  });

  it("o endereço oficial e o og:url são o que o site serve: sem .html", () => {
    for (const {arquivo, html} of paginas.filter((p) => publica(p.arquivo))) {
      expect.soft(um(html, /<link rel="canonical" href="([^"]*)">/), arquivo).toBe(endereco(arquivo));
      expect.soft(meta(html, "property", "og:url"), arquivo).toBe(endereco(arquivo));
    }
  });

  it("o cartão de compartilhamento está completo em toda página pública", () => {
    for (const {arquivo, html} of paginas.filter((p) => publica(p.arquivo))) {
      const titulo = um(html, /<title>([^<]*)<\/title>/);
      const descricao = meta(html, "name", "description");
      const falta = [["property", "og:type", "website"], ["property", "og:site_name", "Aurea UDS"], ["property", "og:title", titulo],
        ["property", "og:description", descricao], ["property", "og:image", `${SITE}/share.png`], ["property", "og:image:type", "image/png"],
        ["property", "og:image:width", "1200"], ["property", "og:image:height", "630"], ["name", "twitter:card", "summary_large_image"],
        ["name", "twitter:title", titulo], ["name", "twitter:description", descricao], ["name", "twitter:image", `${SITE}/share.png`]]
        .filter(([a, n, v]) => meta(html, a!, n!) !== v).map(([, n]) => n);
      expect.soft(falta, arquivo).toEqual([]);
      expect.soft(meta(html, "property", "og:image:alt"), arquivo).toBeTruthy();
      expect.soft(meta(html, "name", "twitter:image:alt"), arquivo).toBeTruthy();
    }
  });

  it("todo robô pode ler o site, e o arquivo aponta o mapa (V27-100)", () => {
    const robos = readFileSync(join(destino, "robots.txt"), "utf8");
    expect(robos).toMatch(/^User-agent: \*\nAllow: \/\n/);
    expect(robos).not.toMatch(/Disallow/);
    expect(robos).toContain("Sitemap: https://aureauds.dev/sitemap.xml");
  });

  it("o mapa do site lista exatamente as páginas públicas, com a data da versão", () => {
    const mapa = readFileSync(join(destino, "sitemap.xml"), "utf8");
    const locs = [...mapa.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]!);
    expect(new Set(locs).size).toBe(locs.length);
    expect([...locs].sort()).toEqual(paginas.filter((p) => publica(p.arquivo)).map((p) => endereco(p.arquivo)).sort());
    const versao = JSON.parse(readFileSync(join(RAIZ, "packages/react/package.json"), "utf8")).version;
    const data = readFileSync(join(RAIZ, "CHANGELOG.md"), "utf8").match(new RegExp(`^## \\[${versao.replace(/\./g, "\\.")}\\] — (\\d{4}-\\d{2}-\\d{2})`, "m"))?.[1];
    expect(data).toBeTruthy();
    expect(new Set([...mapa.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((m) => m[1]))).toEqual(new Set([data]));
  });

  it("a moldura de exemplo e a página de erro não entram na busca", () => {
    for (const {arquivo, html} of paginas.filter((p) => !publica(p.arquivo))) {
      expect.soft(meta(html, "name", "robots"), arquivo).toBe("noindex");
      expect.soft(html.includes('rel="canonical"'), arquivo).toBe(false);
    }
  });

  it("os ícones, o manifesto e a imagem saem da montagem, nos tamanhos certos", () => {
    const png = (nome: string) => {
      const b = readFileSync(join(destino, nome));
      expect(b.subarray(1, 4).toString()).toBe("PNG");
      return {largura: b.readUInt32BE(16), altura: b.readUInt32BE(20), bytes: b};
    };
    const ico = readFileSync(join(destino, "favicon.ico"));
    expect([ico.readUInt16LE(0), ico.readUInt16LE(2)]).toEqual([0, 1]);
    expect(Array.from({length: ico.readUInt16LE(4)}, (_, i) => ico[6 + i * 16])).toEqual([16, 32, 48]);
    expect([png("apple-touch-icon.png").largura, png("apple-touch-icon.png").altura]).toEqual([180, 180]);
    expect([png("share.png").largura, png("share.png").altura]).toEqual([1200, 630]);
    // A marca de verdade, e não um retângulo liso: a tinta no canto, o amarelo da estrela e o branco do nome dentro.
    const {bytes, largura, altura} = png("share.png");
    const idat: Buffer[] = [];
    for (let i = 8; i < bytes.length;) {
      const n = bytes.readUInt32BE(i);
      if (bytes.subarray(i + 4, i + 8).toString() === "IDAT") idat.push(bytes.subarray(i + 8, i + 8 + n));
      i += n + 12;
    }
    const cru = inflateSync(Buffer.concat(idat));
    const cores = new Map<string, number>();
    for (let y = 0; y < altura; y++) for (let x = 0; x < largura; x++) {
      const o = y * (largura * 4 + 1) + 1 + x * 4;
      const c = `#${cru.subarray(o, o + 3).toString("hex")}`;
      cores.set(c, (cores.get(c) ?? 0) + 1);
    }
    expect(`#${cru.subarray(1, 4).toString("hex")}`).toBe("#18181b");
    expect(cores.get("#f0b100") ?? 0).toBeGreaterThan(10_000);
    expect(cores.get("#fafafa") ?? 0).toBeGreaterThan(10_000);

    const manifesto = JSON.parse(readFileSync(join(destino, "site.webmanifest"), "utf8"));
    expect(manifesto.name).toBe("Aurea Universal Design System");
    expect(manifesto.short_name).toBe("Aurea UDS");
    for (const i of manifesto.icons) {
      const lado = Number(i.sizes.split("x")[0]);
      expect([png(i.src.replace(/^\//, "")).largura, png(i.src.replace(/^\//, "")).altura]).toEqual([lado, lado]);
    }
    expect(manifesto.icons.map((i: {sizes: string}) => i.sizes)).toEqual(["192x192", "512x512"]);
    for (const {arquivo, html} of paginas.filter((p) => publica(p.arquivo) || p.arquivo === "404.html")) {
      expect.soft(cabeca(html), arquivo).toContain('<link rel="icon" href="/favicon.ico" sizes="32x32">');
      expect.soft(cabeca(html), arquivo).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png">');
      expect.soft(cabeca(html), arquivo).toContain('<link rel="manifest" href="/site.webmanifest">');
    }
  });

  // Os links das páginas, das molduras e do índice da busca. Só o que está DENTRO de uma marca (o código de exemplo que a
  // página mostra é texto, com as aspas escapadas, e não é link).
  const linksDe = (html: string) => {
    const semScript = html.replace(/<(script|style)\b([^>]*)>[\s\S]*?<\/\1>/g, "<$1$2>");
    return [...semScript.matchAll(/<[a-zA-Z][^<>]*>/g)].flatMap((t) => [...t[0].matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]!));
  };
  // `#âncora` e `?consulta` são a própria página.
  const deDentro = (link: string) => !/^([a-z]+:|\/\/|#|\?)/i.test(link) && link !== "";

  it("nenhum link de dentro passa pelo redirecionamento (.html)", () => {
    const maus: string[] = [];
    for (const {arquivo, html} of paginas) for (const l of linksDe(html)) if (deDentro(l) && /\.html($|[#?])/.test(l)) maus.push(`${arquivo} → ${l}`);
    const indice = readFileSync(join(destino, "assets/search-index.js"), "utf8");
    for (const m of indice.matchAll(/"(?:href|native)":"([^"]*)"/g)) if (/\.html($|[#?])/.test(m[1]!)) maus.push(`search-index → ${m[1]}`);
    // O endereço que o script das caixas vivas escreve (o Início, a lista da área) — e o do celular (`data-areas`).
    for (const s of ["home", "live", "live-motores", "live-nativo"]) {
      for (const m of readFileSync(join(destino, `assets/${s}.js`), "utf8").matchAll(/["'`](\.\.?\/[a-z0-9\/_-]+\.html)/g)) {
        const alvo = posix.normalize(m[1]!.replace(/^(\.\.?\/)+/, ""));
        if (arquivos.has(alvo)) maus.push(`${s}.js → ${m[1]}`);
      }
    }
    for (const {arquivo, html} of paginas) for (const m of html.matchAll(/data-areas="([^"]*)"/g)) if (m[1]!.includes(".html")) maus.push(`${arquivo} data-areas`);
    expect([...new Set(maus)].slice(0, 20)).toEqual([]);
  });

  it("os endereços que moram em dados (a vitrine) e nos textos para assistentes de IA também saem sem .html", () => {
    const vitrine = paginas.find((p) => p.arquivo === "docs-showcase.html")!.html.match(/id="sc-partes">([^<]*)</)![1]!;
    expect(vitrine).toMatch(/"\.\/[a-z-]+"/);
    expect(vitrine).not.toContain(".html");
    const textos = [...arquivos].filter((a) => /\.(md|txt)$/.test(a));
    expect(textos.length).toBeGreaterThan(400);
    const maus = textos.filter((a) => /https:\/\/aureauds\.dev\/[\w\/-]+\.html/.test(readFileSync(join(destino, a), "utf8")));
    expect(maus.slice(0, 10)).toEqual([]);
    expect(readFileSync(join(destino, "llms-full.txt"), "utf8")).toContain(`<page url="${SITE}/button">`);
  });

  it("só muda o link que leva a uma página que existe", () => {
    const paginasDoCaso = new Set(["index", "button", "embeds/menu"]);
    const caso = (url: string, pasta = "") => semHtml(url, paginasDoCaso, pasta);
    expect([caso("./button.html"), caso("button.html#usage"), caso("./button.html?x=1"), caso(`${SITE}/button.html`)])
      .toEqual(["./button", "button#usage", "./button?x=1", `${SITE}/button`]);
    expect([caso("./index.html"), caso("index.html#actions"), caso("../index.html", "embeds"), caso(`${SITE}/index.html`)])
      .toEqual(["./", "./#actions", "../", `${SITE}/`]);
    expect([caso("../button.html", "embeds"), caso("./embeds/menu.html"), caso("./menu.html", "embeds")])
      .toEqual(["../button", "./embeds/menu", "./menu"]);
    // o que não é página do site fica como está: outro domínio, nome de arquivo mostrado, âncora, página que não existe
    for (const url of ["https://exemplo.com/button.html", "./nao-existe.html", "../button.html", "#usage", "button.htm", `${SITE}.exemplo.com/button.html`]) {
      expect(caso(url)).toBe(url);
    }
    // o exemplo da página de frameworks mostra o nome do arquivo `index.html`: não é link, e continua
    expect(readFileSync(join(destino, "assets/catalog.js"), "utf8")).toMatch(/html:\s*["'`]index\.html["'`]/);
  });

  it("nenhum link de dentro está quebrado", () => {
    // Como a Cloudflare serve: `x` é `x.html`, e a pasta é o `index.html` dela.
    const existe = (caminho: string) => arquivos.has(caminho) || arquivos.has(`${caminho}.html`)
      || arquivos.has(posix.join(caminho, "index.html")) || caminho === ".";
    const maus: string[] = [];
    for (const {arquivo, html} of paginas) {
      // O 404 tem `<base href="/">`: os endereços saem da raiz.
      const pasta = arquivo === "404.html" ? "." : posix.dirname(arquivo);
      for (const l of linksDe(html)) {
        if (!deDentro(l)) continue;
        const [sem] = l.split(/[#?]/);
        const caminho = sem!.startsWith("/") ? posix.normalize(sem!.slice(1) || ".") : posix.normalize(posix.join(pasta, sem! || "."));
        if (!existe(caminho.replace(/\/$/, "") || ".")) maus.push(`${arquivo} → ${l}`);
      }
    }
    const indice = readFileSync(join(destino, "assets/search-index.js"), "utf8");
    for (const m of indice.matchAll(/"(?:href|native)":"([^"]*)"/g)) if (!existe(m[1]!.split("#")[0]!.replace(/^\.\//, "") || ".")) maus.push(`search-index → ${m[1]}`);
    expect([...new Set(maus)].slice(0, 30)).toEqual([]);
  });

  it("a trava de recurso de fora continua: o endereço oficial do próprio domínio não é recurso, o de outro é", () => {
    expect(recursosExternos(`<link rel="canonical" href="${SITE}/button">`)).toEqual([]);
    expect(recursosExternos('<link rel="canonical" href="https://exemplo.com/button">')).toHaveLength(1);
    expect(recursosExternos(`<link rel="stylesheet" href="${SITE}/assets/catalog.css">`)).toHaveLength(1);
    expect(recursosExternos(`<link rel="canonical" href="${SITE}.exemplo.com/x">`)).toHaveLength(1);
  });
});

// O PESO DO SITE (item 52 da prontidão da 1.0, 30/12/2026). A folha levava 412 KB de anotação interna, e o visitante a baixava
// antes do primeiro desenho. Os tetos ficam um pouco acima do medido em 30/12/2026: subir um deles é decisão, não acidente.
describe("o site publicado não leva o que não serve a quem visita", () => {
  const ler = (a: string) => readFileSync(join(destino, a), "utf8");
  const quilos = (texto: string) => Math.round(gzipSync(texto).length / 1024);

  it("a folha e o script saem sem anotações, e nenhum arquivo público leva o nome de uma pessoa", () => {
    for (const a of ["assets/catalog.css", "assets/native.css"]) expect(ler(a).match(/\/\*(?!!)/g), a).toBeNull();
    expect(ler("assets/catalog.js")).not.toMatch(/^\s*\/\//m);
    for (const a of ["assets/catalog.css", "assets/catalog.js"]) expect(ler(a), a).not.toMatch(/ADR-\d|\blote \d/);
    const nome = ["Vic", "tor"].join("");
    expect([...arquivos].filter((a) => /\.(html|css|js|md|txt|json)$/.test(a) && new RegExp(`\\b${nome}\\b`).test(ler(a)))).toEqual([]);
  }, 30_000);   // lê o site inteiro: com a máquina cheia passava dos 5 s

  it("a folha do site tem as MESMAS regras da folha do repositório, na mesma ordem", () => {
    const daqui = readFileSync(join(RAIZ, "apps/catalog/assets/catalog.css"), "utf8").replace(/font-display:\s*swap/g, "font-display:block");
    expect(regras(ler("assets/catalog.css"))).toEqual(regras(daqui));
  });

  it("os pesos, comprimidos, ficam abaixo do teto", () => {
    expect(quilos(ler("assets/catalog.css")), "a folha").toBeLessThanOrEqual(420);
    expect(quilos(ler("assets/catalog.js")), "o script").toBeLessThanOrEqual(35);
    // All Releases traz todas as notas numa página só.
    const pesadas = paginas.filter((p) => quilos(p.html) > (p.arquivo === "releases.html" ? 220 : 95)).map((p) => `${p.arquivo}: ${quilos(p.html)} KB`);
    expect(pesadas).toEqual([]);
  }, 60_000);
});
