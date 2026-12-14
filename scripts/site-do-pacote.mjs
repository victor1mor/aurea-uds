// O SITE MONTADO DOS PACOTES (AUR-016, a auditoria da Codex, 10/12/2026). Monta `apps/catalog` lendo a Aurea de uma
// INSTALAÇÃO de pacotes, e não de `packages/*/dist` do checkout:
//
//   node scripts/site-do-pacote.mjs --tarballs <pasta>   os tarballs candidatos (o mesmo formato da trava do Copy,
//                                                        `scripts/copy-compila.mjs`: os sete `aurea-uds-*.tgz`)
//   node scripts/site-do-pacote.mjs --npm [versão]       os pacotes publicados no npm (sem versão: a do package.json)
//   [--pasta <trabalho>]  onde a instalação fica (padrão: a pasta temporária do sistema)
//   [--so-instalar]       só prepara a instalação e a prova, sem montar
//
// Os passos: (1) os sete tarballs — os dados, ou baixados do registro com `npm pack`, que confere o resumo do registro;
// (2) cada um desempacotado em `<pasta>/node_modules/@aurea-uds/<pacote>` — a mesma árvore que o `npm install` deixa;
// (3) a prova, `<pasta>/aurea-pacotes.json`: a origem, a versão, o sha256 e o resumo `sha512` de cada tarball e o commit;
// (4) a montagem de sempre — o desenho do nativo, o `build-catalog.mjs` e as partes vivas — com `AUREA_SITE_PACOTES`,
// que desvia toda leitura da Aurea para a instalação (`scripts/aurea-instalada.mjs`). As dependências de fora continuam
// as do `pnpm-lock.yaml`. Depois, `node scripts/montar-site.mjs --prova <pasta>/aurea-pacotes.json` põe a prova no site.
import {createHash} from "node:crypto";
import {existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname, join, resolve, sep} from "node:path";
import {fileURLToPath} from "node:url";
import {executar} from "./executar.mjs";
import {gunzipSync} from "node:zlib";
import {PACOTES, RAIZ} from "./aurea-instalada.mjs";

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const tem = (n) => process.argv.includes(n);
// `executar` (scripts/executar.mjs): no Windows, os caminhos com espaço vão entre aspas ao pnpm e ao npm — sem isso a
// montagem parava numa pasta como `C:\Problemas aurea\...` (a revalidação da Codex da 0.115.0).
const roda = (cmd, args, opcoes = {}) => executar(cmd, args, {encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 28, ...opcoes});
const resumo = (alg, buf) => createHash(alg).update(buf).digest(alg === "sha512" ? "base64" : "hex");

/** Desempacota um tarball do npm (`package/…`) numa pasta. Tar comum (ustar), com os nomes longos do pax e do GNU. */
export function desempacotar(tgz, destino) {
  const tar = gunzipSync(readFileSync(tgz));
  const texto = (b, i, n) => b.subarray(i, i + n).toString("utf8").replace(/\0.*$/s, "");
  let i = 0, nomeLongo = null;
  const escritos = [];
  while (i + 512 <= tar.length) {
    const h = tar.subarray(i, i + 512);
    if (h.every((x) => x === 0)) break;
    const tamanho = parseInt(texto(h, 124, 12).trim() || "0", 8);
    const tipo = String.fromCharCode(h[156] || 48);
    const corpo = tar.subarray(i + 512, i + 512 + tamanho);
    i += 512 + Math.ceil(tamanho / 512) * 512;
    if (tipo === "x") { const m = /\d+ path=([^\n]*)\n/.exec(corpo.toString("utf8")); if (m) nomeLongo = m[1]; continue; }
    if (tipo === "L") { nomeLongo = corpo.toString("utf8").replace(/\0.*$/s, ""); continue; }
    if (tipo === "g") continue;
    const prefixo = texto(h, 345, 155);
    const nome = nomeLongo ?? (prefixo ? `${prefixo}/${texto(h, 0, 100)}` : texto(h, 0, 100));
    nomeLongo = null;
    if (tipo !== "0" && tipo !== "\0" && tipo !== "5") continue; // ligação e o resto: o pacote não tem
    const rel = nome.replace(/^package\//, "");
    const alvo = resolve(destino, rel);
    // nenhum arquivo sai da pasta do pacote (`../`, caminho absoluto)
    if (!alvo.startsWith(resolve(destino) + sep)) throw new Error(`${tgz}: o caminho ${nome} sai da pasta do pacote`);
    if (tipo === "5") { mkdirSync(alvo, {recursive: true}); continue; }
    mkdirSync(dirname(alvo), {recursive: true});
    writeFileSync(alvo, corpo);
    escritos.push(rel);
  }
  return escritos.length;
}

/** Os sete tarballs: os de `--tarballs`, ou os do npm na versão pedida. */
function tarballs(pasta) {
  const dados = arg("--tarballs");
  if (dados) {
    const dir = resolve(dados);
    const out = {};
    for (const f of readdirSync(dir).filter((f) => /^aurea-uds-.*\.tgz$/.test(f))) {
      const pacote = f.replace(/^aurea-uds-/, "").replace(/-\d+\.\d+\.\d+(?:-[\w.]+)?\.tgz$/, "");
      out[pacote] = {arquivo: join(dir, f)};
    }
    return {origem: "tarballs", out};
  }
  const versao = (process.argv[process.argv.indexOf("--npm") + 1] || "").match(/^\d+\.\d+\.\d+(?:-[\w.]+)?$/)?.[0]
    || JSON.parse(readFileSync(join(RAIZ, "package.json"), "utf8")).version;
  const dir = join(pasta, "do-npm");
  rmSync(dir, {recursive: true, force: true});
  mkdirSync(dir, {recursive: true});
  const out = {};
  for (const p of PACOTES) {
    // `npm pack <nome>@<versão>` baixa o tarball PUBLICADO e confere o resumo que o registro diz ter.
    const [info] = JSON.parse(roda("npm", ["pack", `@aurea-uds/${p}@${versao}`, "--pack-destination", dir, "--json", "--loglevel=error"]));
    out[p] = {arquivo: join(dir, info.filename), integridadeDoRegistro: info.integrity};
  }
  return {origem: "npm", out, versaoPedida: versao};
}

export function instalar(pasta) {
  const {origem, out, versaoPedida} = tarballs(pasta);
  const faltam = PACOTES.filter((p) => !out[p]);
  if (faltam.length) throw new Error(`faltam tarballs da Aurea: ${faltam.map((p) => `@aurea-uds/${p}`).join(", ")}`);
  rmSync(join(pasta, "node_modules"), {recursive: true, force: true});
  const pacotes = {};
  for (const p of PACOTES) {
    const buf = readFileSync(out[p].arquivo);
    const integridade = `sha512-${resumo("sha512", buf)}`;
    if (out[p].integridadeDoRegistro && out[p].integridadeDoRegistro !== integridade)
      throw new Error(`@aurea-uds/${p}: o tarball baixado não bate com o resumo do registro`);
    const destino = join(pasta, "node_modules", "@aurea-uds", p);
    const arquivos = desempacotar(out[p].arquivo, destino);
    const pj = JSON.parse(readFileSync(join(destino, "package.json"), "utf8"));
    if (pj.name !== `@aurea-uds/${p}`) throw new Error(`${out[p].arquivo} é ${pj.name}, e não @aurea-uds/${p}`);
    pacotes[pj.name] = {versao: pj.version, tarball: out[p].arquivo.split(/[\\/]/).pop(), sha256: resumo("sha256", buf), integridade, arquivos};
  }
  const versoes = [...new Set(Object.values(pacotes).map((x) => x.versao))];
  if (versoes.length !== 1) throw new Error(`os sete pacotes têm de ter a mesma versão; vieram ${versoes.join(", ")}`);
  if (versaoPedida && versoes[0] !== versaoPedida) throw new Error(`pedi ${versaoPedida} ao npm e vieram ${versoes[0]}`);
  let commit = null;
  try { commit = roda("git", ["rev-parse", "HEAD"], {cwd: RAIZ}).trim(); } catch {}
  const prova = {origem, versao: versoes[0], commitDoSite: commit, pacotes,
    dependenciasDeFora: "as do pnpm-lock.yaml do commit (scripts/aurea-instalada.mjs)"};
  writeFileSync(join(pasta, "aurea-pacotes.json"), JSON.stringify(prova, null, 2) + "\n");
  return prova;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  if (!arg("--tarballs") && !tem("--npm")) {
    console.error("uso: node scripts/site-do-pacote.mjs (--tarballs <pasta> | --npm [versão]) [--pasta <trabalho>] [--so-instalar]");
    process.exit(2);
  }
  const pasta = resolve(arg("--pasta") || join(tmpdir(), "aurea-site-pacotes"));
  mkdirSync(pasta, {recursive: true});
  const prova = instalar(pasta);
  console.log(`site-do-pacote: a Aurea ${prova.versao}, de ${prova.origem}, instalada em ${join(pasta, "node_modules", "@aurea-uds")}`);
  for (const [n, x] of Object.entries(prova.pacotes)) console.log(`  ${n}@${x.versao}  ${x.tarball}  sha256 ${x.sha256}`);
  if (!tem("--so-instalar")) {
    const env = {...process.env, AUREA_SITE_PACOTES: pasta};
    const passo = (rotulo, cmd, args, cwd) => {
      console.log(`site-do-pacote: ${rotulo}`);
      executar(cmd, args, {cwd, env, stdio: "inherit"});
    };
    const catalogo = join(RAIZ, "apps", "catalog");
    passo("o desenho do nativo (vite, .nativo/ssr.mjs)", "pnpm", ["--dir", catalogo, "build:nativo-ssr"], RAIZ);
    passo("as páginas (build-catalog.mjs)", process.execPath,
      ["--import", "./scripts/aurea-instalada-registro.mjs", "scripts/build-catalog.mjs"], RAIZ);
    passo("as partes vivas (vite)", "pnpm", ["--dir", catalogo, "build:live"], RAIZ);
    console.log(`site-do-pacote: apps/catalog montado da Aurea ${prova.versao} (${prova.origem}); a prova em ${join(pasta, "aurea-pacotes.json")}`);
  }
}
