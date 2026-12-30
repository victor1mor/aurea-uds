// O QUE O EMPACOTADOR LIMPA (item 77, 30/12/2026). No repositório, alguns arquivos publicados guardam o texto de quem
// escreve a biblioteca, e têm de guardar: `core/dist/aurea.css` é a folha legível que o validador confere byte a byte,
// `core/dist/aurea.js` é a cópia do `src`, e `tokens/src/aurea.tokens.json` é a fonte dos tokens, com o `$description`
// contando como cada um foi decidido; e
// `native/icons/index.js` leva o aviso que o validador cobra em português. Quem limpa é o empacotador: o `prepack` do
// pacote tira, e o `postpack` devolve os arquivos como eram. Os caminhos e os nomes no pacote são os mesmos.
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

/** O aviso do barril dos ícones do nativo, em inglês. */
export function barrilEmIngles(js) {
  const quantos = (js.match(/^export \{default as /gm) ?? []).length;
  return js.replace(/\/\/ ⚠ ESTE BARRIL[\s\S]*?(?=^export )/m,
    `// This barrel is NOT the documented way: it brings all ${quantos} icons into the bundle unless Metro tree shaking\n`
    + "// (experimental, production only) is on. The way that needs no configuration is the deep path:\n"
    + "//\n//     import Plus from \"@aurea-uds/native/icons/plus\";\n//\n");
}

const LIMPEZAS = [["aurea.css", folhaSemComentarios], ["aurea.js", semComentarios], ["aurea.tokens.json", tokensSemNotas],
  ["index.js", barrilEmIngles]];
const guardado = (arquivo) => join(tmpdir(), `aurea-antes-do-pacote-${createHash("sha1").update(arquivo).digest("hex")}`);

// A cópia guardada só vale enquanto o arquivo do repositório é a versão LIMPA dela (um empacotamento interrompido). Se o
// arquivo mudou (uma montagem nova, uma edição), a cópia é velha: devolvê-la apagaria o trabalho, calado.
function original(arquivo, limpeza, atual) {
  if (!existsSync(guardado(arquivo))) return null;
  const copia = readFileSync(guardado(arquivo), "utf8");
  return limpeza(copia) === atual ? copia : null;
}

export function limpar(dist) {
  for (const [nome, limpeza] of LIMPEZAS) {
    const arquivo = resolve(dist, nome);
    if (!existsSync(arquivo)) continue;
    const atual = readFileSync(arquivo, "utf8");
    const antes = original(arquivo, limpeza, atual) ?? atual;
    writeFileSync(guardado(arquivo), antes);
    writeFileSync(arquivo, limpeza(antes));
  }
}

export function voltar(dist) {
  for (const [nome, limpeza] of LIMPEZAS) {
    const arquivo = resolve(dist, nome);
    if (!existsSync(guardado(arquivo))) continue;
    const antes = existsSync(arquivo) ? original(arquivo, limpeza, readFileSync(arquivo, "utf8")) : null;
    if (antes === null) console.warn(`limpar-no-pacote: ${arquivo} mudou depois da limpeza; fica como está`);
    else writeFileSync(arquivo, antes);
    unlinkSync(guardado(arquivo));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [dist, opcao] = process.argv.slice(2);
  (opcao === "--voltar" ? voltar : limpar)(dist);
}
