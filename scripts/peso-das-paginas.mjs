// O PESO DAS PÁGINAS DO SITE (V27-06; o Victor, 01/01/2027: "Pode, as quatro"): nenhuma página fica mais de 10% mais pesada do
// que era em 01/01/2027. O peso é o que o navegador baixa para abrir a página, comprimido: o HTML, mais as folhas e os scripts
// que ela pede. As letras e as imagens ficam fora: são as mesmas em todas, e o que chega depois (o motor do mapa) também.
//
//   node scripts/montar-site.mjs --destino <pasta> && node scripts/peso-das-paginas.mjs <pasta>
//   … --write   regrava a medida de partida. ⚠ Subir o limite é decisão do Victor: o número novo vai com o motivo no commit.
//
// Página nova não tem medida de partida: vale o peso da página mais pesada de então.
import {readFileSync, readdirSync, writeFileSync} from "node:fs";
import {dirname, join, posix, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {gzipSync} from "node:zlib";

export const FOLGA = 1.10;
const aqui = dirname(fileURLToPath(import.meta.url));
const PARTIDA = join(aqui, "peso-das-paginas.json");
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

/** As folhas e os scripts que a página pede, sem repetir e sem o que é de outro endereço. */
export function pedidos(html) {
  const r = new Set();
  for (const m of html.matchAll(/<script\b[^>]*?\bsrc="([^"]+)"/g)) r.add(m[1]);
  for (const m of html.matchAll(/<link\b[^>]*>/g)) {
    if (/\brel="(stylesheet|modulepreload)"/.test(m[0])) r.add(/\bhref="([^"]+)"/.exec(m[0])?.[1]);
  }
  return [...r].filter((u) => u && !/^([a-z]+:)?\/\//i.test(u)).map((u) => posix.normalize(u.replace(/[?#].*$/, "").replace(/^\//, "")));
}

/** As páginas que passaram do limite. */
export function pesadas(hoje, partida, folga = FOLGA) {
  const teto = Math.max(...Object.values(partida));
  return Object.entries(hoje).flatMap(([pagina, peso]) => {
    const nova = partida[pagina] === undefined;
    const limite = nova ? teto : Math.floor(partida[pagina] * folga);
    return peso > limite ? [{pagina, peso, limite, antes: partida[pagina], nova}] : [];
  });
}

export function pesar(pasta) {
  const guardado = new Map();
  const comprimido = (arquivo) => {
    if (!guardado.has(arquivo)) guardado.set(arquivo, gzipSync(readFileSync(join(pasta, arquivo)), {level: 6}).length);
    return guardado.get(arquivo);
  };
  const pesos = {};
  for (const f of readdirSync(pasta).filter((x) => x.endsWith(".html")).sort()) {
    pesos[f] = comprimido(f) + pedidos(readFileSync(join(pasta, f), "utf8")).reduce((s, u) => s + comprimido(u), 0);
  }
  return pesos;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const pasta = process.argv[2];
  if (!pasta || pasta.startsWith("--")) { console.error("uso: node scripts/peso-das-paginas.mjs <pasta do site montado> [--write]"); process.exit(2); }
  const hoje = pesar(resolve(pasta));
  if (!Object.keys(hoje).length) { console.error(`peso-das-paginas: nenhuma página em ${pasta}`); process.exit(2); }
  if (process.argv.includes("--write")) {
    writeFileSync(PARTIDA, `${JSON.stringify(hoje, null, 1)}\n`);
    console.log(`peso-das-paginas: medida de partida gravada, ${Object.keys(hoje).length} páginas`);
    process.exit(0);
  }
  const ruins = pesadas(hoje, JSON.parse(readFileSync(PARTIDA, "utf8"))).sort((a, b) => b.peso / b.limite - a.peso / a.limite);
  for (const r of ruins.slice(0, 30)) {
    console.log(`${process.env.GITHUB_ACTIONS ? "::error::" : ""}${r.pagina}: ${kb(r.peso)}, e o limite é ${kb(r.limite)}`
      + (r.nova ? " (página nova: o da mais pesada)" : ` (era ${kb(r.antes)}, mais 10%)`));
  }
  const [maior, peso] = Object.entries(hoje).sort((a, b) => b[1] - a[1])[0];
  console.log(`peso-das-paginas: ${Object.keys(hoje).length} páginas, ${ruins.length} acima do limite; a mais pesada é ${maior}, ${kb(peso)}`);
  process.exit(ruins.length ? 1 : 0);
}
