// O QUE O EMPACOTADOR LIMPA (item 77, 30/12/2026). No repositório, três arquivos publicados guardam os comentários de quem
// escreve a biblioteca, e têm de guardar: `core/dist/aurea.css` é a folha legível que o validador confere byte a byte,
// `core/dist/aurea.js` é a cópia do `src`, e `tokens/src/aurea.tokens.json` é a fonte dos tokens, com o `$description`
// contando como cada um foi decidido. Quem limpa é o empacotador: o `prepack` do pacote tira, e o `postpack` devolve os
// arquivos como eram. Os caminhos e os nomes no pacote são os mesmos.
//
// Uso: node scripts/limpar-no-pacote.mjs <pasta> [--voltar]   (limpa, na pasta, os arquivos destes nomes que ela tiver)
import {createHash} from "node:crypto";
import {existsSync, readFileSync, unlinkSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import postcss from "postcss";
import {semComentarios} from "./sem-comentarios.mjs";

/** A folha sem comentário (o aviso de licença, `/*!`, fica). */
export function folhaSemComentarios(css) {
  const raiz = postcss.parse(css, {from: undefined, map: false});
  raiz.walkComments((c) => { if (!c.text.startsWith("!")) c.remove(); });
  return raiz.toString();
}

/** O DTCG sem as anotações internas: o `$description` de cada grupo e token, e o `source`. O do topo, em inglês, fica. */
export function tokensSemNotas(json) {
  const limpo = (o, fundo) => Array.isArray(o) || !o || typeof o !== "object" ? o
    : Object.fromEntries(Object.entries(o).filter(([k]) => fundo === 0 || (k !== "$description" && k !== "source"))
      .map(([k, v]) => [k, limpo(v, fundo + 1)]));
  return JSON.stringify(limpo(JSON.parse(json), 0), null, 2) + "\n";
}

const LIMPEZAS = [["aurea.css", folhaSemComentarios], ["aurea.js", semComentarios], ["aurea.tokens.json", tokensSemNotas]];
const guardado = (arquivo) => join(tmpdir(), `aurea-antes-do-pacote-${createHash("sha1").update(arquivo).digest("hex")}`);

export function limpar(dist) {
  for (const [nome, limpeza] of LIMPEZAS) {
    const arquivo = resolve(dist, nome);
    if (!existsSync(arquivo)) continue;
    const antes = readFileSync(arquivo, "utf8");
    // uma limpeza interrompida já deixou o original guardado: não o troque pelo arquivo limpo
    if (!existsSync(guardado(arquivo))) writeFileSync(guardado(arquivo), antes);
    writeFileSync(arquivo, limpeza(antes));
  }
}

export function voltar(dist) {
  for (const [nome] of LIMPEZAS) {
    const arquivo = resolve(dist, nome);
    if (!existsSync(guardado(arquivo))) continue;
    writeFileSync(arquivo, readFileSync(guardado(arquivo), "utf8"));
    unlinkSync(guardado(arquivo));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [dist, opcao] = process.argv.slice(2);
  (opcao === "--voltar" ? voltar : limpar)(dist);
}
