// QUAL SITE PUBLICAR (AUR-016, a auditoria da Codex, 10/12/2026; a ordem nova aprovada pelo Victor no mesmo dia: "Pode,
// com um ajuste: mantenha o botão manual do site"). Roda no `.github/workflows/site.yml`, ANTES de baixar o commit que
// vai ser montado, e diz: o commit, a versão da Aurea (sempre do npm) e se há o que publicar.
//
// O site sai DEPOIS do npm, montado do npm:
//   • automático (depois de cada CI do `main` e a cada 30 min): a versão é a `latest` do npm, e o commit é o que a
//     atestação do npm diz ter publicado os sete pacotes. Se o site no ar já é dessa versão e veio do npm, fica o
//     commit dele (um conserto feito à mão não é desfeito); a rodada do relógio não publica nada nesse caso;
//   • à mão (Actions → Site → Run workflow), para conserto só de site: o último commit verde do `main` e a versão que
//     ele declara. Só publica se essa versão já está no npm (os sete); se não está, PARA e diz por quê.
//
// Uso (na CI): node scripts/site-qual.mjs  — lê EVENTO, REPO, GH_TOKEN e SITE do ambiente e escreve em $GITHUB_OUTPUT.
import {appendFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";

export const PACOTES = ["contracts", "core", "fonts", "icons", "native", "react", "tokens"];
const REGISTRO = "https://registry.npmjs.org";

/** A decisão, sem rede (as provas a chamam com dados de mentira). Devolve {sha, versao, pular, motivo} ou {erro}. */
export function decidir({evento, ultimoVerde, versaoDoMain, publicadas, latest, commitDaAtestacao, noAr}) {
  // A CANDIDATA NÃO VAI PARA O SITE (item 02 da prontidão da 1.0): o site é o da versão final. O automático segue o
  // `latest`, que a candidata não muda (ela sai no canal `next`); o manual leva a versão do `main`, e aqui para.
  const candidata = (v) => /-/.test(v || "");
  if (evento === "workflow_dispatch") {
    if (!ultimoVerde) return {erro: "Nenhum commit verde no main: nada é publicado."};
    if (candidata(versaoDoMain)) {
      return {erro: `O main (${ultimoVerde.slice(0, 9)}) declara a candidata ${versaoDoMain}: o site fica na versão final `
        + "(a latest do npm) e não é publicado dela. Nada foi publicado."};
    }
    const faltam = PACOTES.filter((p) => !publicadas?.[p]);
    if (faltam.length) {
      return {erro: `O main (${ultimoVerde.slice(0, 9)}) declara a versão ${versaoDoMain}, e ela ainda não está no npm `
        + `(faltam: ${faltam.map((p) => `@aurea-uds/${p}`).join(", ")}). O site sai montado do npm: publique a versão `
        + `(Actions → Release, e aprovar em npmjs.com → Staged Packages) e rode de novo. Nada foi publicado.`};
    }
    return {sha: ultimoVerde, versao: versaoDoMain, pular: false,
      motivo: `À mão: o último verde do main (${ultimoVerde.slice(0, 9)}), com a Aurea ${versaoDoMain} do npm.`};
  }
  if (!latest) return {erro: "Não consegui ler a versão latest da Aurea no npm: nada é publicado."};
  if (candidata(latest)) return {erro: `O latest do npm é uma candidata (${latest}), e ela devia estar no canal next: nada é publicado.`};
  if (!commitDaAtestacao) return {erro: `A atestação do npm da ${latest} não diz um commit único do main: nada é publicado.`};
  const mesmaVersaoNoAr = noAr?.origem === "npm" && noAr?.versao === latest && /^[0-9a-f]{40}$/.test(noAr?.commitDoSite || "");
  const sha = mesmaVersaoNoAr ? noAr.commitDoSite : commitDaAtestacao;
  const jaNoAr = noAr?.versao === latest && noAr?.commitDoSite === sha;
  return {sha, versao: latest, pular: evento === "schedule" && jaNoAr,
    motivo: jaNoAr ? `O site no ar já é a Aurea ${latest} (commit ${sha.slice(0, 9)}).`
      : mesmaVersaoNoAr ? `A Aurea ${latest} do npm, no commit que já está no ar (${sha.slice(0, 9)}).`
        : `A Aurea ${latest} do npm, no commit que a publicou (${sha.slice(0, 9)}, pela atestação do npm).`};
}

/** A rodada verde mais nova (a lista da API vem da mais nova para a mais velha). */
export function ultimoVerde(rodadas) {
  return (rodadas || []).find((r) => r.status === "completed" && r.conclusion === "success")?.head_sha;
}

/** O commit de uma versão pela atestação do npm (SLSA): o mesmo nos sete pacotes, e do `main` deste repositório. */
export function commitDasAtestacoes(listas, repo) {
  const commits = new Set();
  for (const lista of listas) {
    let achou = null;
    for (const a of lista?.attestations || []) {
      if (!/slsa\.dev\/provenance/.test(a.predicateType || "")) continue;
      const st = JSON.parse(Buffer.from(a.bundle.dsseEnvelope.payload, "base64").toString("utf8"));
      for (const d of st.predicate?.buildDefinition?.resolvedDependencies || []) {
        if (d.uri === `git+https://github.com/${repo}@refs/heads/main` && /^[0-9a-f]{40}$/.test(d.digest?.gitCommit || "")) achou = d.digest.gitCommit;
      }
    }
    if (!achou) return null;
    commits.add(achou);
  }
  return commits.size === 1 ? [...commits][0] : null;
}

async function json(url, opcoes) {
  const r = await fetch(url, opcoes);
  if (!r.ok) throw Object.assign(new Error(`${url}: HTTP ${r.status}`), {status: r.status});
  return r.json();
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const {EVENTO = "workflow_dispatch", REPO, GH_TOKEN, SITE = "https://aureauds.dev/", GITHUB_OUTPUT} = process.env;
  const gh = {headers: {Authorization: `Bearer ${GH_TOKEN}`, Accept: "application/vnd.github+json"}};
  const dados = {evento: EVENTO};
  if (EVENTO === "workflow_dispatch") {
    // o último commit do `main` que a CI aprovou (a guarda A-012, de 06/11/2026: o disparo à mão nunca leva reprovado).
    // SEM o filtro `status=success` da API: medido em 10/12/2026, ele deixava de fora a rodada verde do `7ee66c4` (a
    // 0.113.0) e devolvia a de antes (`ada294784`). Lê-se as últimas e fica a primeira concluída com sucesso.
    const runs = await json(`https://api.github.com/repos/${REPO}/actions/workflows/ci.yml/runs?branch=main&event=push&per_page=30`, gh);
    dados.ultimoVerde = ultimoVerde(runs.workflow_runs) || null;
    if (dados.ultimoVerde) {
      const pj = await json(`https://api.github.com/repos/${REPO}/contents/package.json?ref=${dados.ultimoVerde}`, gh);
      dados.versaoDoMain = JSON.parse(Buffer.from(pj.content, "base64").toString("utf8")).version;
      dados.publicadas = {};
      for (const p of PACOTES) {
        try { dados.publicadas[p] = (await json(`${REGISTRO}/@aurea-uds%2f${p}/${dados.versaoDoMain}`)).version === dados.versaoDoMain; }
        catch (e) { if (e.status !== 404) throw e; dados.publicadas[p] = false; }
      }
    }
  } else {
    const latests = await Promise.all(PACOTES.map(async (p) => (await json(`${REGISTRO}/@aurea-uds%2f${p}`))["dist-tags"]?.latest));
    dados.latest = new Set(latests).size === 1 ? latests[0] : null;
    if (dados.latest) {
      const listas = await Promise.all(PACOTES.map((p) => json(`${REGISTRO}/-/npm/v1/attestations/@aurea-uds%2f${p}@${dados.latest}`).catch(() => null)));
      dados.commitDaAtestacao = commitDasAtestacoes(listas, REPO);
    }
    try { dados.noAr = await json(new URL("aurea-pacotes.json", SITE).href); } catch { dados.noAr = null; }
  }
  const d = decidir(dados);
  if (d.erro) { console.log(`::error::${d.erro}`); process.exit(1); }
  console.log(d.motivo + (d.pular ? " Nada a publicar." : ""));
  if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `sha=${d.sha}\nversao=${d.versao}\npular=${d.pular}\n`);
}
