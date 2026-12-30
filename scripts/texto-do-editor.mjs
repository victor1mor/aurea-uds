// O TEXTO QUE O EDITOR MOSTRA (itens 76 e 77, 30/12/2026). Quem instala a Aurea lê os comentários dos `.d.ts` ao passar o
// mouse num nome. Este passo roda depois do `tsc` e põe ali o texto em inglês; o código-fonte não muda.
//
// Uso: node scripts/texto-do-editor.mjs <react|native>
import {readFileSync, readdirSync, writeFileSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const textos = JSON.parse(readFileSync(join(RAIZ, "scripts/texto-do-editor.json"), "utf8"));

// os comentários que vêm logo antes da declaração, de qualquer das duas formas
const COMENTARIOS_ANTES = String.raw`(?:(?:\/\*(?:(?!\*\/)[\s\S])*\*\/|\/\/[^\n]*)\s*)*`;

/** Põe o texto em inglês de cada nome no `.d.ts` do pacote onde ele é declarado. */
export function escreverTextos(pacote) {
  const dist = join(RAIZ, "packages", pacote, "dist");
  const faltam = new Set(Object.keys(textos[pacote]));
  for (const arquivo of readdirSync(dist).filter((f) => f.endsWith(".d.ts"))) {
    const caminho = join(dist, arquivo);
    let conteudo = readFileSync(caminho, "utf8");
    const antes = conteudo;
    for (const [nome, texto] of Object.entries(textos[pacote])) {
      const declaracao = new RegExp(`${COMENTARIOS_ANTES}(export declare (?:function|const) ${nome}\\b)`);
      if (!declaracao.test(conteudo)) continue;
      conteudo = conteudo.replace(declaracao, (_, inicio) => `/** ${texto} */\n${inicio}`);
      faltam.delete(nome);
    }
    if (conteudo !== antes) writeFileSync(caminho, conteudo);
  }
  if (faltam.size) throw new Error(`texto-do-editor: sem declaração em ${pacote}/dist: ${[...faltam].join(", ")}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pacote = process.argv[2];
  if (!textos[pacote]) throw new Error(`texto-do-editor: diga o pacote (${Object.keys(textos).join(" ou ")})`);
  escreverTextos(pacote);
  console.log(`texto-do-editor: ${Object.keys(textos[pacote]).length} nomes em ${pacote}/dist`);
}
