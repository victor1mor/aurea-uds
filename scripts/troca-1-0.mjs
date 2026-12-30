// Aurea — as frases que mudam no dia da 1.0 (item 95 da verificação de prontidão, 30/12/2026).
//
// Hoje o site diz que a Aurea está em 0.x, e está certo. No pedido que sobe a versão para 1.0.0:
//
//   node scripts/troca-1-0.mjs
//
// aplica as trocas abaixo. A trava (`tests/unit/troca-1-0.test.tsx`) reprova se, com a versão final em 1.0 ou mais,
// sobrar uma frase de antes. A página Roadmap não está na lista: depois da 1.0 ela é outra página, e o que ela mostra é
// decisão — a trava a acusa até ser reescrita.
import {readdirSync, readFileSync, writeFileSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");

const ESTAVEL = "Yes. Aurea follows [Semantic Versioning](https://semver.org): the public API does not break without a new major version. The rules are on the [Versioning](./docs-versioning.html) page.";

export const TROCAS = [
  {arquivo: "README.md",
    de: "Before `1.0`, a minor version can include breaking\nchanges; they are listed under \"Breaking changes\" in the release notes.",
    para: "Only a major version can break the public API; the rules are on\nthe [Versioning page](https://aureauds.dev/docs-versioning.html)."},
  {arquivo: "README.md", de: "when something is done, and the road to `1.0`.", para: "and when something is done."},
  {arquivo: "apps/catalog/content/docs/introduction.md",
    de: "Aurea is still in `0.x`. A minor release can break the API, and every break is written in the release notes. The road to `1.0` is on the [Roadmap](./docs-roadmap.html).",
    para: ESTAVEL},
  {arquivo: "scripts/build-catalog.mjs",
    de: "Aurea is still in `0.x`. A minor release can break the API, and every break is written in the changelog. The road to `1.0` is on the [Roadmap](./docs-roadmap.html).",
    para: ESTAVEL},
  {arquivo: "apps/catalog/content/docs/versioning.md",
    de: "## Before 1.0\n\nVersions `0.x` can change anything, and every change is written in the [release notes](./releases.html). From `1.0.0` on, the rules below apply.",
    para: "## Versions before 1.0\n\nVersions `0.x` could change anything, and every change is written in the [release notes](./releases.html). The rules on this page apply from `1.0.0` on."},
  {arquivo: "apps/catalog/site-b/paginas/versioning.mjs", de: "nota(\"Before 1.0\"", para: "nota(\"Versions before 1.0\""},
  {arquivo: "apps/catalog/content/docs/migration.md", de: "## Old names that stay",
    para: "## Moving to 1.0\n\nUpgrade all seven packages together, to `1.0.0`. The sections above are the larger moves on the way there, and every break in each version is written in its [release notes](./releases.html).\n\n## Old names that stay"},
  {arquivo: "apps/catalog/site-b/paginas/componente.mjs", de: "const PENDENTE = \"planned for after version 1.0\";", para: "const PENDENTE = \"planned\";"},
];

/** As frases que só valem antes da 1.0. */
export const FRASES = [
  /(is|are)( still)? in `?0\.x/i, /before `?1\.0`?, a minor/i, /versions `?0\.x`? can\b/i, /0\.x`? today/i,
  /what 0\.x means/i, /what 1\.0 will promise/i, /## Before 1\.0|"Before 1\.0"/, /road to `?1\.0/i,
  /planned for after version 1\.0/i, /queue after `?1\.0/i, /goes away in `?1\.0/i,
];

/** Os arquivos de texto público onde essas frases podem estar. */
export function publicos() {
  const de = (pasta, ext) => readdirSync(join(raiz, pasta)).filter((f) => f.endsWith(ext)).map((f) => `${pasta}/${f}`);
  return ["README.md", "CONTRIBUTING.md", "SECURITY.md", "scripts/build-catalog.mjs", "skills/aurea-uds/SKILL.md",
    ...readdirSync(join(raiz, "packages")).map((p) => `packages/${p}/README.md`),
    ...de("apps/catalog/content/docs", ".md"), ...de("apps/catalog/site-b/paginas", ".mjs")];
}

export const ler = (arquivo) => readFileSync(join(raiz, arquivo), "utf8").replace(/\r\n/g, "\n");

/** Onde sobrou frase de antes da 1.0. `texto` permite conferir o que ainda não foi gravado. */
export function sobras(texto = ler) {
  return publicos().flatMap((arquivo) => {
    const t = texto(arquivo);
    return FRASES.filter((f) => f.test(t)).map((f) => ({arquivo, frase: String(f)}));
  });
}

/** O arquivo com as trocas dele feitas. Cada `de` tem de estar uma vez só. */
export function trocado(arquivo) {
  return TROCAS.filter((t) => t.arquivo === arquivo).reduce((texto, {de, para}) => {
    const n = texto.split(de).length - 1;
    if (n !== 1) throw new Error(`${arquivo}: o trecho "${de.slice(0, 60)}…" aparece ${n} vezes; atualize o scripts/troca-1-0.mjs`);
    return texto.replace(de, () => para);
  }, ler(arquivo));
}

/** Versão final 1.0.0 ou maior. A candidata (`1.0.0-rc.N`) ainda não é a 1.0. */
export const ehFinalDaUm = (versao) => !versao.includes("-") && Number(versao.split(".")[0]) >= 1;

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const novos = [...new Set(TROCAS.map((t) => t.arquivo))].map((a) => [a, trocado(a)]);
  for (const [arquivo, texto] of novos) {
    const caminho = join(raiz, arquivo);
    const nl = readFileSync(caminho, "utf8").includes("\r\n") ? "\r\n" : "\n";
    writeFileSync(caminho, texto.replace(/\n/g, nl));
    console.log(`trocado: ${arquivo}`);
  }
  for (const s of sobras()) console.log(`ainda falta: ${s.arquivo} ${s.frase}`);
}
