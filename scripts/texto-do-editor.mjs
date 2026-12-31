// O QUE O EDITOR MOSTRA, e nada além disso (itens 76 e 77, 30/12/2026). Quem instala a Aurea lê os comentários dos `.d.ts`
// ao passar o mouse num nome. Este passo roda depois do `tsc`, e o código-fonte não muda:
//
//   1. os avisos de erro escritos em português saem em inglês (o mapa `mensagens`);
//   2. todo comentário sai do JavaScript e das declarações (`sem-comentarios.mjs`);
//   3. os `.d.ts` ganham o texto em inglês das fichas (o resumo da peça e a descrição de cada prop), os nomes sem ficha do
//      `texto-do-editor.json` e a marca `@deprecated` dos nomes antigos.
//
// Sobrando frase em português, ou um `@deprecated` sem texto em inglês, a montagem para.
//
// Uso: node scripts/texto-do-editor.mjs <react|native>
import {readFileSync, readdirSync, writeFileSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {semComentarios} from "./sem-comentarios.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const textos = JSON.parse(readFileSync(join(RAIZ, "scripts/texto-do-editor.json"), "utf8"));

// Só palavras que o inglês não tem: é o alarme para um aviso novo em português.
const PORTUGUES = /[ãõáéíóúâêôçÃÕÁÉÍÓÚÂÊÔÇ]\p{L}|\p{L}[ãõáéíóúâêôç]|\b(não|que|uma|pelo|pela|sem|você|dentro|nenhum|precisa|está|então|aparelho|ficou|arrumação)\b/iu;
const LITERAL = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g;

const frase = (texto) => `/** ${String(texto).replace(/\s+/g, " ").replace(/\*\//g, "* /").trim()} */`;
// A prop de nome antigo diz na ficha "Deprecated: use …"; no editor ela sai com a marca `@deprecated` (item 84).
const fraseDaProp = (texto) => frase(String(texto).replace(/^Deprecated: /, "@deprecated "));
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** As fichas que têm fonte neste pacote: nome exportado → {resumo, props}. */
function fichas(pacote) {
  const dir = join(RAIZ, "packages/contracts/registry");
  const saida = new Map();
  for (const arquivo of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const ficha = JSON.parse(readFileSync(join(dir, arquivo), "utf8"));
    // a maioria das fichas aponta só para a fonte da web; quando a peça também existe no celular, a ficha vale para ela
    const noCelular = ficha.platforms?.native && ficha.platforms.native !== "planned";
    const nome = (ficha.source?.[pacote] ?? (pacote === "native" && noCelular ? ficha.source?.react : undefined))?.split("#")[1];
    if (!nome) continue;
    const props = new Map();
    for (const p of ficha.props ?? []) {
      // uma linha pode descrever duas props (`open, onOpenChange`)
      for (const n of String(p.name).split(/\s*[,/]\s*/)) if (p.description) props.set(n, p.description);
    }
    // a ficha com fonte própria do pacote ganha da emprestada
    if (ficha.source?.[pacote] || !saida.has(nome)) saida.set(nome, {resumo: ficha.summary, props});
  }
  return saida;
}

// Onde acaba uma declaração do topo: na próxima linha que começa outra.
function fimDoTrecho(linhas, i) {
  let j = i + 1;
  while (j < linhas.length && !/^(export|declare|type|interface|import)\b/.test(linhas[j])) j++;
  return j;
}

/** O resumo acima da declaração, e a descrição de cada prop dentro dela (ou dentro de `<Nome>Props`). */
function documentar(conteudo, mapa, pacote) {
  const linhas = conteudo.split("\n");
  const antes = new Map(); // número da linha → texto a pôr acima dela
  const acha = (re) => linhas.findIndex((l) => re.test(l));
  for (const [nome, {resumo, props}] of mapa) {
    const decl = acha(new RegExp(`^export declare (function|const|class) ${escapar(nome)}\\b`));
    if (decl < 0) continue;
    if (resumo) antes.set(decl, frase(resumo));
    const doTipo = acha(new RegExp(`^(export )?(declare )?(interface|type) ${escapar(nome)}Props\\b`));
    for (const inicio of [decl, doTipo].filter((i) => i >= 0)) {
      for (let k = inicio + 1, fim = fimDoTrecho(linhas, inicio); k < fim; k++) {
        const prop = /^ {4}(?:readonly )?(["']?)([\w-]+)\1\??[:(<]/.exec(linhas[k])?.[2];
        if (prop && props.has(prop)) antes.set(k, "    " + fraseDaProp(props.get(prop)));
      }
    }
  }
  // O campo de um ITEM (`StreamEvent.severity`) não é prop de peça, e a ficha não chega nele: o texto vem do json.
  for (const [tipo, campos] of Object.entries(textos.campos?.[pacote] ?? {})) {
    const inicio = acha(new RegExp(`^export (declare )?(interface|type) ${escapar(tipo)}\\b`));
    if (inicio < 0) continue;
    for (let k = inicio, fim = fimDoTrecho(linhas, inicio); k < fim; k++) {
      for (const [campo, texto] of Object.entries(campos)) {
        // o `.d.ts` de um item pequeno sai com um campo por linha, depois de 4 espaços
        if (new RegExp(`^ {4}(?:readonly )?${escapar(campo)}\\??:`).test(linhas[k])) antes.set(k, "    " + frase(texto));
      }
    }
  }
  return linhas.flatMap((l, i) => (antes.has(i) ? [antes.get(i), l] : [l])).join("\n");
}

/** Monta o texto de um pacote já compilado. */
export function escreverTextos(pacote) {
  const dist = join(RAIZ, "packages", pacote, "dist");
  const soltos = textos[pacote];
  const daFicha = fichas(pacote);
  const faltam = new Set(Object.keys(soltos));
  const emPortugues = [];
  for (const arquivo of readdirSync(dist).filter((f) => f.endsWith(".js") || f.endsWith(".d.ts"))) {
    const caminho = join(dist, arquivo);
    let conteudo = readFileSync(caminho, "utf8");
    // os nomes antigos se anotam ANTES de os comentários saírem
    const antigos = [...conteudo.matchAll(/\/\*\*(?:(?!\*\/)[\s\S])*?@deprecated(?:(?!\*\/)[\s\S])*\*\/\s*export (?:declare )?(?:function|const|type|interface) (\w+)/g)].map((m) => m[1]);
    conteudo = semComentarios(conteudo);
    if (arquivo.endsWith(".js")) {
      for (const [pt, en] of Object.entries(textos.mensagens)) conteudo = conteudo.split(pt).join(en);
      // os dicionários `ptBR` são a tradução que o app escolhe: ficam
      for (const [literal] of conteudo.replace(/export const ptBR = \{[\s\S]*?\};/g, "").matchAll(LITERAL)) {
        // o que está dentro de `${…}` é código, com os nomes de variável de quem escreveu
        if (literal.length < 600 && PORTUGUES.test(literal.replace(/\$\{[^}]*\}/g, ""))) emPortugues.push(`${arquivo}: ${literal}`);
      }
    } else {
      conteudo = documentar(conteudo, daFicha, pacote);
      const porNome = [
        ...Object.entries(soltos),
        ...antigos.map((nome) => {
          if (!textos.deprecated[nome]) throw new Error(`texto-do-editor: @deprecated sem texto em inglês: ${nome}`);
          return [nome, `@deprecated ${textos.deprecated[nome]}`];
        }),
      ];
      for (const [nome, texto] of porNome) {
        const declaracao = new RegExp(`(?:^/\\*\\*.*\\*/\\n)?^(export (?:declare )?(?:function|const|type|interface) ${nome}\\b)`, "m");
        if (!declaracao.test(conteudo)) continue;
        conteudo = conteudo.replace(declaracao, (_, inicio) => `${frase(texto)}\n${inicio}`);
        faltam.delete(nome);
      }
    }
    writeFileSync(caminho, conteudo);
  }
  if (faltam.size) throw new Error(`texto-do-editor: sem declaração em ${pacote}/dist: ${[...faltam].join(", ")}`);
  if (emPortugues.length) throw new Error(`texto-do-editor: frases em português no que vai ao npm (ponha o inglês em texto-do-editor.json):\n${emPortugues.join("\n")}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pacote = process.argv[2];
  if (!textos[pacote]) throw new Error(`texto-do-editor: diga o pacote (react ou native)`);
  escreverTextos(pacote);
  console.log(`texto-do-editor: ${pacote}/dist pronto`);
}
