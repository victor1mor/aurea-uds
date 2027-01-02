// PODE PUBLICAR? — só sai o `main`, com a CI daquele commit verde (item 96 da prontidão da 1.0, 30/12/2026).
//
// Até aqui a publicação montava, validava e rodava os testes de unidade, mas não perguntava de qual branch saía nem se a
// CI (com as provas de navegador) tinha passado naquele commit. Os dois caminhos passam por aqui:
//   • o `release.yml`, num passo logo no começo (`node scripts/conferir-publicacao.mjs`);
//   • o `scripts/publicar.mjs`, o caminho de reserva, antes de qualquer outra coisa.
//
// Recusa quando: a branch não é o `main`; há mudança fora do commit (o pacote sairia com o que a CI não viu); ou a rodada
// `ci.yml` do push deste commit no `main` não existe, ainda roda, ou não terminou em sucesso. Sem resposta do GitHub,
// também recusa: não dá para publicar sem saber.
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname, join, resolve} from "node:path";

const curto = (sha) => sha.slice(0, 9);

/** O canal do npm de uma versão (item 02 da prontidão da 1.0): a candidata `X.Y.Z-rc.N` vai para `next`, e nunca para o
 * `latest`, que é o que os apps e o site instalam; a versão final vai no canal de sempre (null: sem `--tag`). Outro formato
 * não se publica — o `scripts/versao_aurea.py` cobra o mesmo no validador. */
export function canalDoNpm(versao) {
  const m = /^\d+\.\d+\.\d+(-rc\.\d+)?$/.exec(versao);
  if (!m) throw new Error(`versão "${versao}": a Aurea publica X.Y.Z ou a candidata X.Y.Z-rc.N`);
  return m[1] ? "next" : null;
}

/** A versão que só sai com a RODADA COMPLETA dos três navegadores verde naquele commit (V27-06; o Victor, 01/01/2027: "Pode, as
 * quatro"): a `X.0.0` e a candidata dela. As outras saem com a CI de sempre, que roda tudo no Chromium. */
export const pedeOsTresNavegadores = (versao) => /^[1-9]\d*\.0\.0(-rc\.\d+)?$/.test(versao ?? "");

/** A decisão, sem rede nem git (as provas a chamam com dados de mentira). Lista vazia = pode publicar. */
export function decidir({ramo, sha, sujo, rodadas, erroDaApi, versao, completas}) {
  const motivos = [];
  if (ramo !== "main") motivos.push(`A publicação só sai do main, e esta é a branch "${ramo}".`);
  if (sujo.length) {
    motivos.push(`Há ${sujo.length} mudança(s) fora do commit (${sujo.slice(0, 3).map((l) => l.trim()).join(", ")}`
      + `${sujo.length > 3 ? ", …" : ""}): o pacote sairia com o que a CI não conferiu.`);
  }
  if (erroDaApi) {
    motivos.push(`Não consegui perguntar a CI ao GitHub (${erroDaApi}): sem a resposta, não se publica.`);
    return motivos;
  }
  // A API devolve da mais nova para a mais velha. Uma rodada refeita é a mesma, com a conclusão da última tentativa.
  const rodada = (rodadas || []).find((r) => r.head_sha === sha && r.event === "push" && r.head_branch === "main");
  if (!rodada) motivos.push(`A CI não rodou no commit ${curto(sha)} no main (o commit foi empurrado? a rodada já começou?).`);
  else if (rodada.status !== "completed") motivos.push(`A CI do commit ${curto(sha)} ainda está rodando (${rodada.status}).`);
  else if (rodada.conclusion !== "success") {
    motivos.push(`A CI do commit ${curto(sha)} não está verde: terminou em "${rodada.conclusion}"${rodada.html_url ? ` (${rodada.html_url})` : ""}.`);
  }
  if (pedeOsTresNavegadores(versao) && !(completas || []).some((r) => r.head_sha === sha && r.head_branch === "main"
    && r.status === "completed" && r.conclusion === "success")) {
    motivos.push(`A ${versao} só sai com a rodada completa dos três navegadores verde no commit ${curto(sha)}: `
      + "gh workflow run semanal.yml --ref main");
  }
  return motivos;
}

const ESPERAS = [2000, 5000, 10000];
const esperarDeVerdade = (ms) => new Promise((r) => setTimeout(r, ms));

/** As rodadas daquele commit no `main`: as do `ci.yml`, do push; ou as de outro fluxo, disparadas como for. Erro passageiro do GitHub (5xx, 429, rede) se tenta de novo. */
export async function rodadasDoCommit(repo, sha, {token, buscar = fetch, esperar = esperarDeVerdade, fluxo = "ci.yml"} = {}) {
  // SEM o filtro `status=success` da API: medido em 10/12/2026, ele deixava de fora uma rodada verde (ver `site-qual.mjs`).
  const url = `https://api.github.com/repos/${repo}/actions/workflows/${fluxo}/runs?head_sha=${sha}&branch=main`
    + `${fluxo === "ci.yml" ? "&event=push" : ""}&per_page=20`;
  const headers = {Accept: "application/vnd.github+json", ...(token ? {Authorization: `Bearer ${token}`} : {})};
  for (let tentativa = 1; ; tentativa++) {
    const ultima = tentativa > ESPERAS.length;
    let r;
    try {
      r = await buscar(url, {headers});
    } catch (erro) {
      if (ultima) throw new Error(`rede: ${erro.cause?.code ?? erro.message}`);
      await esperar(ESPERAS[tentativa - 1]);
      continue;
    }
    if (r.ok) return (await r.json()).workflow_runs;
    if (ultima || !(r.status >= 500 || r.status === 429)) throw new Error(`HTTP ${r.status}`);
    await esperar(ESPERAS[tentativa - 1]);
  }
}

/** Lê o git e o GitHub e devolve {ramo, sha, motivos}. */
export async function conferirPublicacao({raiz, env = process.env, buscar, esperar} = {}) {
  const git = (...args) => execFileSync("git", ["-C", raiz, ...args], {encoding: "utf8"}).trim();
  const sha = git("rev-parse", "HEAD");
  // Na CI o checkout fica sem branch (HEAD solto): a branch é a que disparou a rodada.
  const ramo = env.GITHUB_ACTIONS ? String(env.GITHUB_REF).replace(/^refs\/heads\//, "") : git("rev-parse", "--abbrev-ref", "HEAD");
  const sujo = git("status", "--porcelain").split("\n").filter(Boolean);
  // O repositório é o do `package.json`, e não o do remoto local: uma pasta já apontou para o repositório antigo.
  const {repository: {url}, version: versao} = JSON.parse(readFileSync(join(raiz, "package.json"), "utf8"));
  const repo = /github\.com[/:]([^/]+\/[^/]+?)(\.git)?$/.exec(url)?.[1];
  let rodadas, completas, erroDaApi;
  if (!repo) erroDaApi = `o repository.url do package.json não é do GitHub: ${url}`;
  else {
    const como = {token: env.GH_TOKEN, buscar, esperar};
    try {
      rodadas = await rodadasDoCommit(repo, sha, como);
      if (pedeOsTresNavegadores(versao)) completas = await rodadasDoCommit(repo, sha, {...como, fluxo: "semanal.yml"});
    }
    catch (e) { erroDaApi = e.message; }
  }
  return {ramo, sha, motivos: decidir({ramo, sha, sujo, rodadas, erroDaApi, versao, completas})};
}

// `--canal <versão>`: o `release.yml` pergunta o canal; escreve "next" ou nada.
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]) && process.argv[2] === "--canal") {
  console.log(canalDoNpm(process.argv[3] ?? "") ?? "");
} else if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
  const {sha, motivos} = await conferirPublicacao({raiz});
  if (motivos.length) {
    for (const m of motivos) console.log(`${process.env.GITHUB_ACTIONS ? "::error::" : "conferir-publicacao: "}${m}`);
    console.log("Nada foi publicado.");
    process.exit(1);
  }
  console.log(`conferir-publicacao: main, commit ${curto(sha)}, CI verde. Pode publicar.`);
}
