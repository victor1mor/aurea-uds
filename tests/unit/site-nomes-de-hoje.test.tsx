// OS EXEMPLOS DO SITE ENSINAM OS NOMES DE HOJE (item 78 da verificação da 1.0, 30/12/2026). Os nomes antigos continuam
// funcionando e estão na página Migration; o exemplo que a pessoa copia usa o nome atual. Vale para o site, os guias, os
// READMEs, a skill e o app de prova do celular. Ficam fora a página Migration e as notas de versão (história).
// Desde a leva 8 (31/12/2026) cobra também os nomes novos dos itens 82, 84 e 85.
import {existsSync, readdirSync, readFileSync} from "node:fs";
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

/** `doSite`: as regras do item 78 (`onClick`, `variant` do selo, `min` da grade) valem só onde já valiam, o conteúdo web. */
/** A tag ou o `h(...)` que ABRAÇA a posição: o mais perto em cujas props ela está (um `<strong>` dentro de uma prop
 *  anterior não conta). */
function abraco(t: string, pos: number) {
  const todos = [...t.slice(0, pos).matchAll(DONO)];
  for (let i = todos.length - 1; i >= 0 && i >= todos.length - 40; i--) {
    const m = todos[i] as RegExpExecArray;
    if (dentro(t, m, pos)) return {nome: (m[1] || m[2]).split(".").pop()!, m};
  }
  return null;
}

export function nomesVelhos(t: string, doSite = true, doCelular = false): string[] {
  const fora: string[] = [];
  const linha = (i: number) => t.slice(0, i).split("\n").length;
  for (const m of doSite ? t.matchAll(/\bonClick\b\s*[=:]/g) : []) {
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
    for (const m of doSite ? t.matchAll(padrao) : []) {
      const d = dono(t, m.index);
      if (d && (donos as readonly string[]).includes(d.nome) && dentro(t, d.m, m.index)) fora.push(`${linha(m.index)}: ${texto}`);
    }
  }
  // OS PARES DE PROP (itens 84 e 85): o nome antigo, só na peça onde ele mudou.
  const naPeca = (padrao: RegExp, donos: readonly string[], texto: string) => {
    for (const m of t.matchAll(padrao)) {
      const d = abraco(t, m.index);
      if (d && donos.includes(d.nome)) fora.push(`${linha(m.index)}: ${texto}`);
    }
  };
  const prop = (nome: string) => new RegExp(`(?<![\\w.-])${nome}(?=\\s*[=:](?!=))`, "g");
  for (const [velho, donos, novo] of PARES) naPeca(prop(velho), donos, `${velho} → ${novo}`);
  // `variant` de cor vira `tone`; no `Banner`, o `consent` continua em `variant` (é o tipo do aviso, não a cor).
  naPeca(/(?<![\w.-])variant(?=\s*[=:](?!=)(?!\s*["'{]*consent))/g, ["Alert", "Status", "Banner"], "variant → tone");
  // No celular o `Select` também tem `onValueChange`; na web o `onChange` dele entrega um evento e continua.
  if (doCelular) naPeca(prop("onChange"), ["Select"], "onChange → onValueChange");
  naPeca(/(?<![\w.-])(?:tone|variant)\s*[=:]\s*[{"'`]+(?:primary|accent)\b/g,
    ["Badge", "Chip", "Text", "Heading", "Paragraph", "Code", "Timeline", "Alert"], "primary/accent → brand");
  // Os nomes que só existiam com um sentido: valem em qualquer lugar.
  for (const [padrao, novo] of PALAVRAS) {
    for (const m of t.matchAll(padrao)) fora.push(`${linha(m.index)}: ${m[0].replace(/\s*[=:({.]+$/, "")} → ${novo}`);
  }
  return fora;
}

/** Item 84 e 85: prop antiga, as peças onde ela mudou, o nome novo. */
const PARES: ReadonlyArray<readonly [string, readonly string[], string]> = [
  ["isLoading", ["Skeleton", "SkeletonGroup"], "loading"],
  ["isDisabled", ["PressableFeedback"], "disabled"],
  ["isEnabled", ["ScrollShadow"], "disabled"],
  ["errorMessage", ["TagGroup"], "error"],
  ["onChange", ["SegmentedControl", "Tabs", "DateField", "TimeField", "DatePicker", "CodeEditor", "FileInput", "PhotoInput"], "onValueChange"],
  ["selected", ["Gallery"], "selectedId"],
  ["placement", ["Sidebar"], "side"],
  ["startContent", ["Stepper"], "leading"],
  ["endContent", ["Stepper"], "trailing"],
  ["ariaLabel", ["CodeEditor"], "aria-label"],
  ["topbar", ["AppShell"], "header"],
];

const PALAVRAS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bonFilesChange\b/g, "onValueChange"],
  [/\bonReachEnd\b/g, "onEndReached"],
  [/\bonReachStart\b/g, "onStartReached"],
  [/\bonItemClick\b/g, "onItemPress"],
  [/(?<![\w.-])danger\s*(?:=\{|:\s*true)/g, "destructive"],
  [/(?<![\w.-])severity(?=\s*[=:](?!=))/g, "tone"],
  ...["Variant", "Divider", "Tabs", "CurrentTab", "TabsLabel", "TabsEnd", "Actions", "Blurred", "ScrollEffect"]
    .map((n) => [new RegExp(`\\btopbar${n}\\b`, "g"), `header${n}`] as const),
  [/\bcriarFolha\b/g, "createStyles"],
  [/\bcomOpacidade\b/g, "withOpacity"],
  [/\bresolverTokens\b/g, "resolveTokens"],
  [/\bcriarRegistroDeIcones\b/g, "createIconRegistry"],
  [/\bcriarGlifo\b/g, "createGlyph"],
  [/\bAureaGlifo\w*/g, "AureaGlyph…"],
  [/\bICONE_DA_VARIANTE\b/g, "ALERT_ICONS"],
  [/\bformatarContagem\b/g, "formatBadgeCount"],
  [/\bgravidadeDoEstado\b/g, "stateSeverity"],
  [/\buseCampo\b/g, "useField"],
  [/\buseGrupoDeCampo\b/g, "useInputGroup"],
  [/\binvalido\s*(?=[,}:])|\.invalido\b(?![\/\w])/g, "invalid"],
  [/\baoFocar\b/g, "onFocusChange"],
  [/\bseparadoresDoLocale\b/g, "localeSeparators"],
  [/\bAureaSeparadores\b/g, "AureaSeparators"],
  [/\bformatarNumero\b/g, "formatNumber"],
  [/\blerNumero\b/g, "parseNumber"],
  [/\bformatarTamanho\b/g, "formatSize"],
  [/\baceitaTipo\b/g, "matchesAccept"],
  [/\bAureaFilaJustify\b/g, "AureaRowJustify"],
  [/\bpilha\s*(?=:)/g, "stack"],
  [/\bESCALA_CONTAINER\b/g, "CONTAINER_BREAKPOINTS"],
  [/\bESCALA\b(?!_)/g, "BREAKPOINTS"],
  [/\bREM_EM_DP\b/g, "REM_IN_DP"],
  [/\bcarbon-para-phosphor\b/g, "carbon-to-phosphor"],
];

const FORA_DA_CONTA = new Set(["releases", "node_modules", "dist", "assets"]);
const arquivos = (d: string): string[] => readdirSync(d, {withFileTypes: true}).flatMap(e =>
  e.isDirectory() ? (FORA_DA_CONTA.has(e.name) ? [] : arquivos(join(d, e.name)))
    : /\.(mjs|md|tsx?|jsx?)$/.test(e.name) && e.name !== "migration.md" ? [join(d, e.name)] : []);

/** Tudo o que ensina a escrever a Aurea. */
const ONDE = () => [
  ...["apps/catalog/content", "apps/catalog/site-b", "apps/catalog/live", "apps/native-smoke", "skills", "patterns",
    "examples"].flatMap(d => arquivos(join(RAIZ, d))),
  ...["core", "react", "native", "tokens", "fonts", "icons", "contracts"].map(p => join(RAIZ, "packages", p, "README.md")),
  join(RAIZ, "README.md"), join(RAIZ, "scripts/build-catalog.mjs"), join(RAIZ, "docs/NATIVE.md"),
// ⚠ `insight.mjs` estava sendo mudado por outra sessão quando esta regra nasceu (31/12/2026): tirar o filtro quando aquela
// mudança entrar, e trocar os nomes dele.
].filter(f => existsSync(f) && !f.endsWith("insight.mjs"));

test("controle: acha os nomes velhos nas peças da Aurea e deixa o HTML em paz", () => {
  expect(nomesVelhos(`<Button onClick={a}>x</Button>
<button onClick={a}>y</button>
h(A.Badge, {tone: "info", variant: "x"}, "z")
<Badge tone="info">z</Badge> const o = {variant: "Default"};
items={[{label: "Cart", onClick: a}]}
<Grid min="sm"><FileInput onFilesChange={f} />`)).toEqual([
    "1: onClick → onPress", "5: onClick → onPress", "3: variant → tone", "6: min → minColumnWidth", "6: onFilesChange → onValueChange"]);
});

test("nenhum exemplo, guia, README ou skill usa um nome antigo", () => {
  const achados = ONDE().flatMap(f =>
    nomesVelhos(readFileSync(f, "utf8"), f.startsWith(CONTEUDO) && !f.startsWith(join(CONTEUDO, "native")),
      /[\\/](native|native-smoke)[\\/]/.test(f))
      .map(a => `${relative(RAIZ, f).replace(/\\/g, "/")}:${a}`));
  expect(achados).toEqual([]);
}, 30_000);  // lê centenas de arquivos: com a máquina cheia, os 5 s do padrão estouram

test("controle: os nomes novos da leva 8", () => {
  expect(nomesVelhos(`<Skeleton isLoading={x}/>
h(A.Alert, {variant: "danger"}, "a")
<Banner variant="consent">c</Banner> <Banner variant="info">d</Banner>
<Badge tone="primary">e</Badge> <Button variant="primary">f</Button>
<AppShell topbar={t} topbarVariant="pill">
<Sidebar placement="right"/> <Tooltip placement="top"/>
<Tabs onChange={f}/> <input onChange={f}/>
items={[{id: "x", danger: true}]} const cor = {tone: "danger"};
const G = criarGlifo(d); useCampo();
<AppShell brand={<strong>x</strong>} topbar={t}>`)).toEqual([
    "1: isLoading → loading", "7: onChange → onValueChange", "6: placement → side", "5: topbar → header", "10: topbar → header",
    "2: variant → tone", "3: variant → tone", "4: primary/accent → brand",
    "8: danger: true → destructive", "5: topbarVariant → headerVariant", "9: criarGlifo → createGlyph", "9: useCampo → useField",
  ]);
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
