// OS EXEMPLOS DO SITE ENSINAM OS NOMES DE HOJE (item 78 da verificação da 1.0, 30/12/2026). Os nomes antigos continuam
// funcionando e estão na página Migration; o exemplo que a pessoa copia usa o nome atual. O nativo (`content/native/`) e as
// notas de versão (história) ficam fora.
import {readdirSync, readFileSync} from "node:fs";
import {join, relative} from "node:path";

const RAIZ = join(__dirname, "../..");
const CONTEUDO = join(RAIZ, "apps/catalog/content");
const DONO = /<([A-Za-z][\w.]*)|\bh\(\s*("[a-z]+"|[A-Za-z][\w.]*)\s*,/g;
const BOTOES = new Set(["Button", "IconButton", "ToolbarButton"]);

/** A tag ou o `h(...)` aberto mais perto antes da posição. */
function dono(t: string, pos: number) {
  let m: RegExpExecArray | null = null;
  for (const x of t.slice(0, pos).matchAll(DONO)) m = x as RegExpExecArray;
  return m ? {nome: (m[1] || m[2]).split(".").pop()!, m} : null;
}
/** A posição ainda está nas props da tag (JSX) ou no objeto do `h(...)`. */
function dentro(t: string, m: RegExpExecArray, pos: number) {
  let trecho = t.slice(m.index + m[0].length, pos);
  if (m[1]) {
    for (let novo = trecho.replace(/\{[^{}]*\}/g, ""); novo !== trecho; novo = trecho.replace(/\{[^{}]*\}/g, "")) trecho = novo;
    return !trecho.replace(/=>/g, "").includes(">");
  }
  let nivel = 0, abriu = false;
  for (const c of trecho) {
    if (c === "{") { nivel++; abriu = true; }
    else if (c === "}" && --nivel === 0) return false;
  }
  return abriu && nivel > 0;
}

export function nomesVelhos(t: string): string[] {
  const fora: string[] = [];
  const linha = (i: number) => t.slice(0, i).split("\n").length;
  for (const m of t.matchAll(/\bonClick\b\s*[=:]/g)) {
    const d = dono(t, m.index);
    const antes = t.slice(0, m.index);
    const item = /\{\s*(id|label|kind)\s*:[^{}]*$/.test(antes);
    // Um objeto de atributos de `<button>` (o `actionProps` do aviso) usa o nome do HTML.
    if (/Props:\s*\{[^{}]*$/.test(antes)) continue;
    if (item || (d && BOTOES.has(d.nome))) fora.push(`${linha(m.index)}: onClick → onPress`);
  }
  for (const [padrao, donos, texto] of [
    [/\bvariant(?=\s*[=:])/g, ["Badge", "Chip"], "variant → tone"],
    [/(?<![\w.-])min(?=\s*[=:])/g, ["Grid"], "min → minColumnWidth"],
  ] as const) {
    for (const m of t.matchAll(padrao)) {
      const d = dono(t, m.index);
      if (d && (donos as readonly string[]).includes(d.nome) && dentro(t, d.m, m.index)) fora.push(`${linha(m.index)}: ${texto}`);
    }
  }
  for (const m of t.matchAll(/\bonFilesChange\b/g)) fora.push(`${linha(m.index)}: onFilesChange → onChange`);
  return fora;
}

const arquivos = (d: string): string[] => readdirSync(d, {withFileTypes: true}).flatMap(e =>
  e.isDirectory() ? (e.name === "releases" || e.name === "native" ? [] : arquivos(join(d, e.name)))
    : /\.(mjs|md|tsx)$/.test(e.name) && e.name !== "migration.md" ? [join(d, e.name)] : []);

test("controle: acha os nomes velhos nas peças da Aurea e deixa o HTML em paz", () => {
  expect(nomesVelhos(`<Button onClick={a}>x</Button>
<button onClick={a}>y</button>
h(A.Badge, {tone: "info", variant: "x"}, "z")
<Badge tone="info">z</Badge> const o = {variant: "Default"};
items={[{label: "Cart", onClick: a}]}
<Grid min="sm"><FileInput onFilesChange={f} />`)).toEqual([
    "1: onClick → onPress", "5: onClick → onPress", "3: variant → tone", "6: min → minColumnWidth", "6: onFilesChange → onChange"]);
});

test("nenhum exemplo do site usa um nome antigo", () => {
  const achados = arquivos(CONTEUDO).flatMap(f =>
    nomesVelhos(readFileSync(f, "utf8")).map(a => `${relative(CONTEUDO, f).replace(/\\/g, "/")}:${a}`));
  expect(achados).toEqual([]);
});

test("a página Migration lista os nomes antigos que ficam", () => {
  const migracao = readFileSync(join(CONTEUDO, "docs/migration.md"), "utf8");
  const ficam = migracao.slice(migracao.indexOf("## Old names that stay"), migracao.indexOf("## After 1.0"));
  for (const nome of ["`Topbar`", "`useValorResponsivo`", "`MenuItemDef`", "`onClick`", "`onChange` on the web `Switch`",
    "`variant` on the web `Badge` and `Chip`", "`min` on `Grid`", "`fill=\"brand\"` on `Card`", "`onFilesChange` on `FileInput`",
    "`name` on the React Native `IconButton`", "`fullWidth` on the React Native `NumberField`"]) {
    expect(ficam, nome).toContain(nome);
  }
});
