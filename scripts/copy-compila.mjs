// A TRAVA DO COPY — o texto que o botão Copy entrega compila, como está, contra os pacotes EMPACOTADOS (AUR-001, AUR-009,
// AUR-010 e AUR-013, a auditoria da Codex, 10/12/2026).
//
// A trava 1 (`exemplos-compilam.mjs`) compila a FONTE dos exemplos e completa sozinha os imports que faltam; por isso o
// texto que o site entrega — com o `Chart` importado da raiz, o `View` do `@aurea-uds/react`, a peça do app como se fosse
// da Aurea — nunca foi conferido. Esta trava lê o SITE MONTADO e faz o que o botão faz:
//   1. empacota os sete pacotes (`pnpm pack`, que traduz o `workspace:`), ou usa os tarballs de `--tarballs <pasta>`;
//   2. instala os tarballs num projeto FORA do repositório, com as dependências que o app instalaria (`npm install`), um
//      para a web e outro para o nativo — o mesmo caminho de quem copia;
//   3. de cada página (`apps/catalog/*.html`) tira o texto de cada `[data-aurea-copy]` (o primeiro `code`, `pre` ou
//      `[data-aurea-copy-source]` do escopo, como o `aurea.js`), de cada forma do Playground (`data-codigo`) e dos blocos
//      `tsx`/`ts` do "Copy Markdown" (`#page-markdown`);
//   4. compila cada texto EXATAMENTE como sai, com o `tsc` 7. O que o texto não traz e o app traria entra como contexto
//      declarado, e só ele: o dado do app em minúscula (`items`, `data`) vira `declare const x: any` num arquivo à parte;
//      as peças do app importadas de `./your-app` precisam estar em `PECAS_DO_APP`; os módulos de fora, em
//      `MODULOS_DE_FORA`. Peça em maiúscula, import, prop e valor nunca são completados;
//   5. na web, importa cada peça que o texto usa pelo Node ESM, na instalação dos tarballs (a prova da auditoria).
// Trechos PLANTADOS (o import da raiz que não existe, a prop inventada, a peça do app fora da lista) têm de reprovar a
// cada rodada; se passarem, a trava se declara cega e reprova.
//
// Uso: node scripts/copy-compila.mjs [--tarballs <pasta>] [--site <apps/catalog de outra cópia>] [--saida <arquivo.json>]
//      [--pasta <trabalho>]
//      (depois do `pnpm build`, que monta `apps/catalog`).
import {readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, copyFileSync} from "node:fs";
import {join, dirname, basename, resolve} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";
import {execFileSync} from "node:child_process";
import {executar} from "./executar.mjs";
import {createHash} from "node:crypto";
import {tmpdir} from "node:os";
import {createRequire} from "node:module";
import {JSDOM} from "jsdom";
import {PECAS_DO_APP, MODULOS_DE_FORA, PORTA_DO_APP, portasDaWeb, portasDoNativo} from "./portas-dos-exemplos.mjs";
import {GANCHOS_DO_REACT} from "./exemplos-compilam.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const PASTA = resolve(arg("--pasta") || join(tmpdir(), "aurea-copy-compila"));
// `executar` (scripts/executar.mjs): no Windows, a pasta dos tarballs com espaço vai entre aspas ao pnpm.
const roda = (cmd, args, cwd) => executar(cmd, args, {cwd, encoding: "utf8", stdio: "pipe", maxBuffer: 1 << 28});
const sha256 = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");

// ── 1. os tarballs ───────────────────────────────────────────────────────────────────────────────────────────────────
function tarballs() {
  const dado = arg("--tarballs");
  const destino = dado ? resolve(dado) : join(PASTA, "tarballs");
  if (!dado) {
    rmSync(destino, {recursive: true, force: true});
    mkdirSync(destino, {recursive: true});
    for (const d of readdirSync(join(raiz, "packages"))) {
      const pj = join(raiz, "packages", d, "package.json");
      if (!existsSync(pj)) continue;
      const p = JSON.parse(readFileSync(pj, "utf8"));
      if (p.private || !p.name?.startsWith("@aurea-uds/")) continue;
      roda("pnpm", ["pack", "--pack-destination", destino], join(raiz, "packages", d));
    }
  }
  const out = {};
  for (const f of readdirSync(destino).filter((f) => f.endsWith(".tgz"))) {
    const nome = "@aurea-uds/" + f.replace(/^aurea-uds-/, "").replace(/-\d+\.\d+\.\d+(?:-[\w.]+)?\.tgz$/, "");
    out[nome] = {arquivo: join(destino, f), sha256: sha256(join(destino, f))};
  }
  if (Object.keys(out).length < 7) throw new Error(`esperava os sete tarballs da Aurea em ${destino}; achei ${Object.keys(out).join(", ")}`);
  return out;
}

// ── 2. os consumidores ───────────────────────────────────────────────────────────────────────────────────────────────
// As dependências de fora entram na versão que o repositório testa (a instalada), para o resultado não mudar sozinho.
function versao(pacoteDaAurea, nome) {
  const req = createRequire(join(raiz, "packages", pacoteDaAurea, "package.json"));
  for (const tenta of [() => req(`${nome}/package.json`).version,
    () => JSON.parse(readFileSync(join(raiz, "packages", pacoteDaAurea, "node_modules", nome, "package.json"), "utf8")).version,
    () => JSON.parse(readFileSync(join(raiz, "node_modules", nome, "package.json"), "utf8")).version]) {
    try { return tenta(); } catch {}
  }
  throw new Error(`não achei a versão instalada de ${nome} (de ${pacoteDaAurea})`);
}
function consumidor(nome, tars, deFora, pacoteDaAurea) {
  const dir = join(PASTA, nome);
  const deps = {};
  for (const [n, t] of Object.entries(tars)) deps[n] = `file:${t.arquivo.replace(/\\/g, "/")}`;
  for (const n of deFora) deps[n] = versao(pacoteDaAurea, n);
  // A mesma instalação serve de novo só se os tarballs são os MESMOS, byte a byte (o selo guarda os sha256).
  const selo = JSON.stringify({versaoDoSelo: 2, deps, sha: Object.fromEntries(Object.entries(tars).map(([n, t]) => [n, t.sha256]))});
  if (existsSync(join(dir, ".selo")) && readFileSync(join(dir, ".selo"), "utf8") === selo) return dir;
  rmSync(dir, {recursive: true, force: true});
  mkdirSync(dir, {recursive: true});
  writeFileSync(join(dir, "package.json"), JSON.stringify({name: `aurea-copy-${nome}`, private: true, type: "module", dependencies: deps}, null, 2));
  // Sem `--legacy-peer-deps`: o npm instala as dependências que as de fora pedem (o `react-is` do `recharts`), como no app.
  roda("npm", ["install", "--no-audit", "--no-fund", "--ignore-scripts", "--loglevel=error"], dir);
  writeFileSync(join(dir, ".selo"), selo);
  return dir;
}
const DE_FORA_WEB = ["react", "react-dom", "@types/react", "@types/react-dom", "recharts", "@tanstack/react-table", "react-day-picker",
  "qr", "@xyflow/react", "elkjs", "modern-screenshot", "codemirror", "@codemirror/state", "@codemirror/view", "@codemirror/language",
  "@codemirror/legacy-modes", "@lezer/highlight", "@lezer/javascript", "@lezer/css", "@lezer/html", "@lezer/json"];
const DE_FORA_NATIVO = ["react", "@types/react", "react-native", "react-native-safe-area-context", "react-native-svg",
  "@react-native-community/datetimepicker", "expo-document-picker", "expo-image-picker"];

// ── 3. o texto de cada Copy, do site montado ─────────────────────────────────────────────────────────────────────────
const LINGUAS = new Set(["tsx", "ts", "jsx", "typescript"]);
export function textosDoSite(dirSite = join(raiz, "apps/catalog")) {
  const porTexto = new Map(), pulados = {historico: 0, outraLingua: 0}, semLingua = [];
  const guarda = (texto, onde, origem, nativoDaPagina) => {
    if (!texto?.trim()) return;
    const t = texto.replace(/\r\n/g, "\n");
    const plataforma = /@aurea-uds\/native|from ["']react-native["']/.test(t) || (nativoDaPagina && !/@aurea-uds\/react/.test(t)) ? "nativo" : "web";
    const ja = porTexto.get(t) || porTexto.set(t, {texto: t, plataforma, onde: [], origens: new Set()}).get(t);
    ja.onde.push(onde); ja.origens.add(origem);
  };
  for (const arquivo of readdirSync(dirSite).filter((f) => f.endsWith(".html")).sort()) {
    const html = readFileSync(join(dirSite, arquivo), "utf8");
    if (!/data-aurea-copy|data-codigo|page-markdown/.test(html)) continue;
    // As notas de versão são registro do passado (o import de uma versão antiga): ficam fora, como na trava 1.
    if (/^release-v\d/.test(arquivo)) { pulados.historico++; continue; }
    // Sem script nem recurso: só a árvore. E a janela se fecha no fim de cada página (o JSDOM guarda tudo até fechar).
    const janela = new JSDOM(html).window;
    const doc = janela.document;
    const nativo = /^native-/.test(arquivo);
    doc.querySelectorAll("[data-aurea-copy]").forEach((gatilho, i) => {
      const escopo = gatilho.closest("[data-aurea-copy-scope]") || gatilho.parentElement;
      const fonte = escopo?.querySelector("code, pre, [data-aurea-copy-source]");
      if (!fonte) return;
      const lingua = (fonte.closest("[data-language]")?.getAttribute("data-language") || "").toLowerCase();
      // Sem língua declarada a trava não sabe o que é, e isso é defeito da página: o bloco que se copia diz a língua dele.
      if (!lingua) { semLingua.push(`/${arquivo.replace(/\.html$/, "")} · Copy #${i + 1}`); return; }
      if (!LINGUAS.has(lingua)) { pulados.outraLingua++; return; }
      guarda(fonte.textContent, `/${arquivo.replace(/\.html$/, "")} · Copy #${i + 1}`, "Copy", nativo);
    });
    doc.querySelectorAll("[data-comp-forma]").forEach((t) => guarda(t.getAttribute("data-codigo"),
      `/${arquivo.replace(/\.html$/, "")} · Playground ${t.getAttribute("data-comp-forma")}`, "Playground", nativo));
    const md = doc.getElementById("page-markdown");
    if (md) {
      let texto = "";
      try { texto = JSON.parse(md.textContent); } catch {}
      let n = 0;
      for (const m of texto.matchAll(/^```(\w*)\n([\s\S]*?)^```/gm)) {
        n++;
        if (!LINGUAS.has(m[1].toLowerCase())) { pulados.outraLingua++; continue; }
        guarda(m[2], `/${arquivo.replace(/\.html$/, "")} · Copy Markdown bloco ${n}`, "Markdown", nativo);
      }
    }
    janela.close();
  }
  return {lista: [...porTexto.values()].map((x) => ({...x, origens: [...x.origens]})), pulados, semLingua};
}

// ── 4. compilar o texto exato ────────────────────────────────────────────────────────────────────────────────────────
const erros = (saida) => [...saida.matchAll(/^(.+?)\((\d+),(\d+)\): error (TS\d+): (.+)$/gm)]
  .map((m) => ({arq: basename(m[1].replace(/\\/g, "/")), linha: +m[2], cod: m[4], msg: m[5]}));
// Os erros de ESCRITA (o analisador): os TS1xxx, os TS17xxx e o TS2657 ("JSX expressions must have one parent element"),
// que o analisador dá com código de tipo. Com qualquer um deles no programa, o `tsc` mostra só esses e não confere TIPO
// em arquivo nenhum — medido aqui: a prop inventada passava. Por isso os textos com erro de escrita saem da segunda volta.
const ESCRITA = (cod) => /^TS1\d{3}$|^TS17\d{3}$|^TS2657$/.test(cod);
const tsc = (dir, config) => {
  writeFileSync(join(dir, "tsconfig.json"), JSON.stringify(config, null, 2));
  try { execFileSync(process.execPath, [join(raiz, "node_modules/typescript/bin/tsc"), "-p", join(dir, "tsconfig.json"), "--pretty", "false"], {encoding: "utf8", stdio: "pipe", maxBuffer: 1 << 28}); return ""; }
  catch (e) { return (e.stdout || "") + (e.stderr || ""); }
};
// Os nomes importados de um módulo relativo (`./your-app`, `./router`) num texto.
const importadosDe = (texto, mod) => [...texto.matchAll(new RegExp(`import\\s*\\{([^}]*)\\}\\s*from\\s*["']${mod.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}["']`, "g"))]
  .flatMap((x) => x[1].split(",").map((s) => s.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim()).filter(Boolean));

function compilar(lista, consumidorDir, rotulo, base, naoContexto = new Set()) {
  const dir = join(consumidorDir, "copy");
  rmSync(dir, {recursive: true, force: true});
  mkdirSync(dir, {recursive: true});
  const arq = (i) => `t${String(i).padStart(4, "0")}.tsx`;
  const extras = [];
  const falhasDeContexto = lista.map(() => []);
  // As peças do app: só as da lista. Fora dela, a peça é declarada como `never` — o uso reprova, com o nome.
  const doApp = new Set(lista.flatMap((t) => importadosDe(t.texto, PORTA_DO_APP)));
  writeFileSync(join(dir, `${PORTA_DO_APP.slice(2)}.tsx`), [...doApp].map((n) => n in PECAS_DO_APP
    ? `export declare const ${n}: (props: any) => any;` : `export declare const ${n}: never; // não está em PECAS_DO_APP`).join("\n") + "\nexport {};\n");
  lista.forEach((t, i) => importadosDe(t.texto, PORTA_DO_APP).filter((n) => !(n in PECAS_DO_APP))
    .forEach((n) => falhasDeContexto[i].push({cod: "APP", msg: `${n} vem de ${PORTA_DO_APP} e não está em PECAS_DO_APP`})));
  for (const m of Object.keys(MODULOS_DE_FORA).filter((m) => m.startsWith("./") && m !== PORTA_DO_APP)) {
    const nomes = new Set(lista.flatMap((t) => importadosDe(t.texto, m)));
    writeFileSync(join(dir, `${m.slice(2)}.tsx`), [...nomes].map((n) => `export declare const ${n}: any;`).join("\n") + "\nexport {};\n");
    extras.push(`${m.slice(2)}.tsx`);
  }
  writeFileSync(join(dir, "de-fora.d.ts"), Object.keys(MODULOS_DE_FORA).filter((m) => !m.startsWith(".")).map((m) => `declare module "${m}";`).join("\n") + "\n");
  lista.forEach((t, i) => writeFileSync(join(dir, arq(i)), t.texto));
  const compila = (idx, contexto) => {
    writeFileSync(join(dir, "contexto.d.ts"), [...contexto].map((n) => `declare const ${n}: any;`).join("\n") + "\n");
    return erros(tsc(dir, {compilerOptions: base, files: ["de-fora.d.ts", "contexto.d.ts", ...extras, ...idx.map(arq)]}));
  };
  const todos = lista.map((_, i) => i);
  const contexto = new Set();
  // Quem precisou de cada nome declarado: o arquivo cujo erro pediu o nome (e não todo texto em que a palavra aparece).
  const precisou = new Map();
  let es = compila(todos, contexto);
  const daEscrita = es.filter((e) => ESCRITA(e.cod));
  const comEscrita = new Set(daEscrita.map((e) => e.arq));
  const sobram = todos.filter((i) => !comEscrita.has(arq(i)));
  // O CONTEXTO DECLARADO: o nome solto em minúscula (o dado do app) ou em maiúscula com sublinhado (`FONT_FAMILIES`).
  const solto = /^(?:Cannot find name|No value exists in scope for the shorthand property) '([a-z_$][\w$]*|[A-Z][A-Z0-9_]+)'/;
  for (let volta = 0; volta < 3; volta++) {
    es = compila(sobram, contexto);
    let novo = false;
    for (const e of es) {
      const m = solto.exec(e.msg);
      // O gancho do React e o nome que o pacote exporta NUNCA viram contexto: faltar o import deles é o defeito.
      if (["TS2304", "TS2552", "TS18004"].includes(e.cod) && m && !naoContexto.has(m[1])) {
        (precisou.get(e.arq) || precisou.set(e.arq, new Set()).get(e.arq)).add(m[1]);
        if (!contexto.has(m[1])) { contexto.add(m[1]); novo = true; }
      }
    }
    if (!novo) break;
  }
  const porArquivo = new Map();
  for (const e of [...daEscrita, ...es]) (porArquivo.get(e.arq) || porArquivo.set(e.arq, []).get(e.arq)).push(e);
  const resultados = lista.map((t, i) => {
    const es2 = [...(porArquivo.get(arq(i)) || []), ...falhasDeContexto[i]];
    const usaContexto = [...(precisou.get(arq(i)) || [])].sort();
    return {...t, resultado: es2.length ? (es2.some((e) => ESCRITA(e.cod)) ? "escrita" : "falha") : (usaContexto.length ? "compila-com-contexto" : "compila-literal"),
      erros: es2.map((e) => `${e.cod} ${e.msg}`), contexto: usaContexto};
  });
  return {rotulo, resultados, contexto: [...contexto].sort()};
}

// ── 5. o import de verdade, pelo Node ESM, na instalação dos tarballs ────────────────────────────────────────────────
async function importaDeVerdade(resultados, consumidorDir) {
  const pares = new Map();
  for (const r of resultados) {
    for (const m of r.texto.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'](@aurea-uds\/[^"']+)["']/g)) {
      for (const parte of m[1].split(",")) {
        const p = parte.trim();
        if (!p || /^type\s/.test(p)) continue;
        const nome = p.split(/\s+as\s+/)[0].trim();
        // Só o que o texto usa como VALOR: uma tag (`<Chart`), uma chamada (`useReorder(`) ou um membro (`toast.add`).
        // (A tag, e não o argumento de tipo: `useState<ComboboxOption[]>` não é uso como valor.)
        if (!new RegExp(`(?<![\\w$])<${nome}\\b|\\b${nome}\\s*\\(|\\b${nome}\\.`).test(r.texto)) continue;
        const k = `${m[2]}|${nome}`;
        (pares.get(k) || pares.set(k, []).get(k)).push(r);
      }
    }
  }
  // O import roda NO consumidor, como o app (o `exports` do pacote só tem a condição `import`): um módulo ESM ao lado do
  // `package.json` dele, que importa cada porta e diz quais nomes ela tem.
  const especs = [...new Set([...pares.keys()].map((k) => k.split("|")[0]))];
  writeFileSync(join(consumidorDir, "esm-prova.mjs"), `const out = {};\nfor (const e of ${JSON.stringify(especs)}) {\n`
    + `  try { out[e] = {nomes: Object.keys(await import(e))}; } catch (x) { out[e] = {erro: x.code || String(x.message).split("\\n")[0]}; }\n}\n`
    + `process.stdout.write(JSON.stringify(out));\n`);
  const portas = JSON.parse(execFileSync(process.execPath, ["esm-prova.mjs"], {cwd: consumidorDir, encoding: "utf8", maxBuffer: 1 << 28}));
  const out = [];
  for (const [k, rs] of pares) {
    const [espec, nome] = k.split("|");
    const p = portas[espec] || {erro: "sem resposta"};
    const existe = !!p.nomes?.includes(nome);
    out.push({espec, nome, existe, erro: p.erro || null, textos: rs.length});
    if (!existe) for (const r of rs) { r.erros.push(`ESM ${espec} não exporta ${nome}${p.erro ? ` (${p.erro})` : ""}`); r.resultado = "falha"; }
  }
  return out;
}

// ── os plantados: a trava não pode ficar cega ────────────────────────────────────────────────────────────────────────
export const PLANTADOS = [
  {plataforma: "web", onde: "PLANTADO · o Chart da raiz", texto: `import {Chart} from "@aurea-uds/react";\n\nexport function Example() {\n  return <Chart label="Runs" />;\n}`, erra: true},
  {plataforma: "web", onde: "PLANTADO · o Chart pela porta dele", texto: `import {Chart} from "@aurea-uds/react/chart";\nimport {Area, AreaChart} from "recharts";\n\nexport function Example() {\n  return <Chart label="Runs"><AreaChart data={[]}><Area dataKey="runs" /></AreaChart></Chart>;\n}`, erra: false},
  {plataforma: "web", onde: "PLANTADO · o nome que não existe", texto: `import {NaoExisteDeVerdade} from "@aurea-uds/react";\n\nexport function Example() {\n  return <NaoExisteDeVerdade />;\n}`, erra: true},
  {plataforma: "web", onde: "PLANTADO · a prop inventada", texto: `import {Button} from "@aurea-uds/react";\n\nexport function Example() {\n  return <Button tamanho="lg">Save</Button>;\n}`, erra: true},
  {plataforma: "web", onde: "PLANTADO · a peça sem import", texto: `export function Example() {\n  return <Button>Save</Button>;\n}`, erra: true},
  {plataforma: "web", onde: "PLANTADO · a peça do app fora da lista", texto: `import {Button} from "@aurea-uds/react";\nimport {MinhaTela} from "./your-app";\n\nexport function Example() {\n  return <MinhaTela><Button>Save</Button></MinhaTela>;\n}`, erra: true},
  {plataforma: "web", onde: "PLANTADO · o gancho do React sem import", texto: `import {Button} from "@aurea-uds/react";\n\nexport function Example() {\n  const [n, setN] = useState(0);\n  return <Button onClick={() => setN(n + 1)}>{n}</Button>;\n}`, erra: true},
  {plataforma: "web", onde: "PLANTADO · certo, com dado do app", texto: `import {Accordion} from "@aurea-uds/react";\n\nexport function Example() {\n  return <Accordion items={items} />;\n}`, erra: false},
  {plataforma: "nativo", onde: "PLANTADO · o PhotoInput da raiz (nativo)", texto: `import {PhotoInput} from "@aurea-uds/native";\n\nexport function Example() {\n  return <PhotoInput label="Photo" />;\n}`, erra: true},
  {plataforma: "nativo", onde: "PLANTADO · a prop inventada (nativo)", texto: `import {Button} from "@aurea-uds/native";\n\nexport function Example() {\n  return <Button tamanho="lg">Save</Button>;\n}`, erra: true},
  {plataforma: "nativo", onde: "PLANTADO · certo (nativo)", texto: `import {Button} from "@aurea-uds/native";\nimport {View} from "react-native";\n\nexport function Example() {\n  return <View><Button appearance="outline" onPress={() => {}}>Save</Button></View>;\n}`, erra: false},
];

export async function medir() {
  const tars = tarballs();
  // `--site <pasta>`: o site de OUTRA cópia (a versão de antes, para o "antes" medido do mesmo jeito).
  const {lista, pulados, semLingua} = textosDoSite(arg("--site") ? resolve(arg("--site")) : undefined);
  const base = {strict: true, jsx: "react-jsx", module: "esnext", moduleResolution: "bundler", target: "es2022", noEmit: true,
    skipLibCheck: true, esModuleInterop: true, noImplicitAny: false, noUncheckedSideEffectImports: false, isolatedModules: false,
    // Cada texto é um ARQUIVO do app, e nunca um script global: sem isto, um trecho sem `import` que declara `const items`
    // ou `function Button` emprestava o nome a todos os outros, e a peça sem import passava (os plantados acusaram).
    moduleDetection: "force",
    lib: ["es2023", "dom", "dom.iterable"]};
  const plantados = PLANTADOS.map((p) => ({...p, onde: [p.onde], origens: ["PLANTADO"]}));
  const web = [...lista.filter((t) => t.plataforma === "web"), ...plantados.filter((p) => p.plataforma === "web")];
  const nat = [...lista.filter((t) => t.plataforma === "nativo"), ...plantados.filter((p) => p.plataforma === "nativo")];
  const semNativo = Object.fromEntries(Object.entries(tars).filter(([n]) => n !== "@aurea-uds/native"));
  const dirWeb = consumidor("web", semNativo, DE_FORA_WEB, "react");
  const dirNat = consumidor("nativo", Object.fromEntries(Object.entries(tars).filter(([n]) => !/react$|contracts$/.test(n))), DE_FORA_NATIVO, "native");
  const daAurea = (mapa) => new Set([...GANCHOS_DO_REACT, ...[...mapa.keys()].filter((n) => /^[a-z]/.test(n))]);
  const rWeb = compilar(web, dirWeb, "web", base, daAurea(await portasDaWeb(raiz)));
  const esm = await importaDeVerdade(rWeb.resultados, dirWeb);
  const rNat = compilar(nat, dirNat, "nativo", {...base, lib: ["es2023"], types: []}, daAurea(portasDoNativo(raiz)));
  const todos = [...rWeb.resultados, ...rNat.resultados];
  const cegueira = todos.filter((r) => r.erra !== undefined && (r.resultado === "falha" || r.resultado === "escrita") !== r.erra)
    .map((r) => r.erra ? `o plantado "${r.onde[0]}" devia reprovar e passou` : `o plantado "${r.onde[0]}" devia passar e reprovou: ${r.erros.join(" | ")}`);
  const reais = todos.filter((r) => r.erra === undefined);
  const conta = (f) => reais.filter(f).length;
  const resumo = {
    textos: reais.length, ocorrencias: reais.reduce((s, r) => s + r.onde.length, 0), pulados, semLingua,
    compilaLiteral: conta((r) => r.resultado === "compila-literal"), compilaComContexto: conta((r) => r.resultado === "compila-com-contexto"),
    falha: conta((r) => r.resultado === "falha"), escrita: conta((r) => r.resultado === "escrita"),
    contextoWeb: rWeb.contexto, contextoNativo: rNat.contexto,
  };
  return {tarballs: Object.fromEntries(Object.entries(tars).map(([n, t]) => [n, {arquivo: basename(t.arquivo), sha256: t.sha256}])),
    resumo, cegueira, esm, resultados: reais.map(({texto, ...r}) => ({...r, texto}))};
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const r = await medir();
  const saida = arg("--saida");
  if (saida) writeFileSync(resolve(saida), JSON.stringify(r, null, 1));
  const s = r.resumo;
  console.log(`copy-compila: ${s.textos} textos distintos (${s.ocorrencias} botões ou blocos) — ${s.compilaLiteral} compilam como estão, `
    + `${s.compilaComContexto} com o dado do app declarado, ${s.falha} falham, ${s.escrita} não são TypeScript completo`);
  for (const [n, t] of Object.entries(r.tarballs)) console.log(`  ${t.arquivo}  sha256 ${t.sha256}`);
  for (const c of r.cegueira) console.log(`  A TRAVA ESTÁ CEGA: ${c}`);
  for (const c of s.semLingua) console.log(`  ${c}  o bloco que se copia não diz a língua (data-language)`);
  for (const x of r.resultados.filter((x) => x.resultado === "falha" || x.resultado === "escrita"))
    console.log(`  ${x.onde[0]}${x.onde.length > 1 ? ` (+${x.onde.length - 1})` : ""}  ${x.erros[0]}`);
  process.exitCode = r.cegueira.length || s.falha || s.escrita || s.semLingua.length ? 1 : 0;
}
