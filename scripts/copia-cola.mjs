// COPIA E COLA — o exemplo principal de cada página roda no app de quem copia, sem completar nada (item 36 da prontidão da 1.0,
// 30/12/2026).
//
// O defeito: em 31 de 148 páginas de peça e de gancho, o exemplo principal não compilava colado num projeto novo do Vite ("Cannot find
// name 'tabs'"), em 11 o tipo vinha sem a palavra `type`, e 29 exemplos tinham uma janela que nunca abria. As outras duas travas
// (`exemplos-compilam` e `copy-compila`) aceitam o nome solto em minúscula como "o seu dado": bom para o exemplo pequeno, ruim para o
// primeiro da página, que é o que se copia.
//
// Aqui, do "Copy Markdown" de cada página (os `.md` do site montado):
//   1. o exemplo PRINCIPAL (o primeiro `tsx` com `Example`, em "Usage") compila como está, com as opções do modelo do Vite
//      (`verbatimModuleSyntax`, `noUnusedLocals`), sem nome declarado por fora e sem peça de `./your-app`;
//   2. em TODO exemplo, tipo se importa com `type`;
//   3. em TODO exemplo, o estado que se declara se usa: `[open, setOpen]` sem ninguém chamar o `setOpen` é uma janela que nunca abre;
//      e `onClose={close}` sem `close` declarado fecha a aba do navegador (é o `window.close`).
// Uso: node scripts/copia-cola.mjs   (depois do `pnpm build`; o `exemplos-compilam` também o chama)
import {readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync} from "node:fs";
import {join, dirname, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {execFileSync} from "node:child_process";
import {MODULOS_DE_FORA} from "./portas-dos-exemplos.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const blocos = (t) => [...t.matchAll(/^```tsx\n([\s\S]*?)^```/gm)].map((m) => m[1]);

export function semUso(codigo) {
  const out = [];
  for (const m of codigo.matchAll(/const \[(\w+), (set\w+)\] = useState/g)) {
    if (codigo.split(new RegExp(`\\b${m[2]}\\b`)).length - 1 < 2) out.push(`o ${m[2]} nunca é chamado: o "${m[1]}" não muda`);
  }
  if (/=\{close\}/.test(codigo) && !/\b(?:const|let|function)\s+(?:close\b|[{[][^}\]\n]*\bclose\b)|\([^()\n]*\bclose\b[^()\n]*\)\s*=>|\bclose\s*=>/.test(codigo)) out.push("`close` solto é o window.close do navegador");
  return out;
}

export function medirCopiaCola(dir = join(raiz, "apps/catalog"), plantados = []) {
  const principais = [], todos = [], avisos = [];
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".md") && !/^(release|docs|native)-/.test(f)).sort()) {
    const t = readFileSync(join(dir, f), "utf8"), bs = blocos(t).filter((b) => /\bexport /.test(b));
    // Página de peça ou de gancho: a que não é padrão, bloco nem receita.
    if (bs.length && !/^(pattern|block|recipe)-/.test(f)) principais.push({onde: f, codigo: bs[0]});
    bs.forEach((codigo, i) => { todos.push({onde: `${f} #${i + 1}`, codigo}); for (const a of semUso(codigo)) avisos.push({onde: `${f} #${i + 1}`, msg: a}); });
  }
  principais.push(...plantados);
  const saida = join(raiz, "node_modules/.cache/copia-cola");
  rmSync(saida, {recursive: true, force: true}); mkdirSync(saida, {recursive: true});
  const paths = {};
  for (const pj of readdirSync(join(raiz, "packages")).map((d) => join(raiz, "packages", d, "package.json")).filter(existsSync)) {
    const p = JSON.parse(readFileSync(pj, "utf8"));
    for (const [sub, alvo] of Object.entries(p.exports || {})) if (alvo?.types) paths[p.name + sub.slice(1)] = [join(dirname(pj), alvo.types)];
  }
  const compila = (nome, lista, opcoes) => {
    const d = join(saida, nome); rmSync(d, {recursive: true, force: true}); mkdirSync(d);
    lista.forEach((e, i) => writeFileSync(join(d, `t${i}.tsx`), e.codigo));
    // O pacote de fora que o exemplo manda instalar (a língua do editor): não mora neste repositório.
    writeFileSync(join(d, "de-fora.d.ts"), Object.keys(MODULOS_DE_FORA).filter((m) => !m.startsWith(".")).map((m) => `declare module "${m}";`).join("\n"));
    writeFileSync(join(d, "tsconfig.json"), JSON.stringify({compilerOptions: {strict: true, jsx: "react-jsx", module: "esnext", moduleResolution: "bundler", target: "es2023",
      noEmit: true, skipLibCheck: true, moduleDetection: "force", verbatimModuleSyntax: true, lib: ["es2023", "dom", "dom.iterable"], paths, ...opcoes}, include: ["*.tsx", "de-fora.d.ts"]}));
    let s = "";
    try { execFileSync(process.execPath, [join(raiz, "node_modules/typescript/bin/tsc"), "-p", join(d, "tsconfig.json"), "--pretty", "false"], {encoding: "utf8", stdio: "pipe", maxBuffer: 1 << 28}); }
    catch (e) { s = (e.stdout || "") + (e.stderr || ""); }
    return [...s.matchAll(/t(\d+)\.tsx\((\d+),\d+\): error (TS\d+): (.+)/g)].map((m) => ({onde: lista[+m[1]].onde, linha: +m[2], cod: m[3], msg: m[4]}));
  };
  const erros = compila("principais", principais, {noUnusedLocals: true});
  for (const p of principais) if (/from "\.\/your-app"/.test(p.codigo)) erros.push({onde: p.onde, linha: 0, cod: "APP", msg: "o exemplo principal pede uma peça de ./your-app"});
  // Um arquivo que nem se lê (erro de ESCRITA) faz o `tsc` calar os outros: ele reprova, e a segunda volta anda sem ele.
  const ESCRITA = (e) => /^TS(?:1[0-3]\d\d|17\d{3}|2657)$/.test(e.cod);
  const quebrados = compila("todos", todos, {}).filter(ESCRITA), fora = new Set(quebrados.map((e) => e.onde));
  const semType = [...quebrados.filter((e, i) => quebrados.findIndex((x) => x.onde === e.onde) === i),
    ...compila("todos", todos.filter((t) => !fora.has(t.onde)), {}).filter((e) => e.cod === "TS1484" || e.cod === "TS1485")];
  return {principais: principais.length - plantados.length, todos: todos.length, erros, semType, avisos};
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const PLANTADOS = [
    {onde: "PLANTADO nome solto", codigo: `import {Tabs} from "@aurea-uds/react";\nexport function Example() { return <Tabs label="x" tabs={tabs} value="a" onChange={() => {}} />; }\n`, erra: true},
    {onde: "PLANTADO sem uso", codigo: `import {Button} from "@aurea-uds/react";\nimport {useState} from "react";\nexport function Example() { const [open, setOpen] = useState(false); return <Button>{String(open)}</Button>; }\n`, erra: true},
    {onde: "PLANTADO certo", codigo: `import {Button} from "@aurea-uds/react";\nexport function Example() { return <Button variant="primary">Save</Button>; }\n`, erra: false}];
  const r = medirCopiaCola(undefined, PLANTADOS);
  const cega = PLANTADOS.filter((p) => r.erros.some((e) => e.onde === p.onde) !== p.erra);
  const reais = r.erros.filter((e) => !e.onde.startsWith("PLANTADO"));
  console.log(`copia-cola: ${r.principais} exemplos principais e ${r.todos} no total; ${new Set(reais.map((e) => e.onde)).size} principais não rodam, ${r.semType.length} tipo(s) sem \`type\`, ${r.avisos.length} estado(s) parado(s)`);
  for (const p of cega) console.log(`  A TRAVA ESTÁ CEGA: ${p.onde}`);
  for (const e of [...reais, ...r.semType]) console.log(`  ${e.onde}:${e.linha}  [${e.cod}] ${e.msg}`);
  for (const a of r.avisos) console.log(`  ${a.onde}  ${a.msg}`);
  process.exitCode = reais.length || r.semType.length || r.avisos.length || cega.length ? 1 : 0;
}
