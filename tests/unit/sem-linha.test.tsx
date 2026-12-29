// SEM LINHA (16/10/2026). O Victor marcou na vitrine o segmentado, as abas e o aviso — "não tem borda, não tem linha
// ao redor, e isso acho bonito" — e, depois de comparar a Aurea de hoje com a proposta lado a lado em todas as
// páginas: "quero tudo sem borda, sem exceções". A referência principal faz o mesmo nos campos (a borda existe, com
// cor transparente) — ADR-0072.
//
// Este arquivo lê o CÓDIGO, e por isso pega todo estado — o mouse, o inválido, o escolhido, o arrastar —, o que a
// varredura do navegador (que mede a página parada) não alcança. Ele reprova:
//   · no CSS do core, no do site e no tema do editor de código: borda com cor que não seja transparente, e o anel
//     fino de `box-shadow` (deslocamento 0, desfoque 0, até 2 de espessura) — que desenha a mesma linha por outro
//     caminho;
//   · no nativo: `borderColor` (e os dos lados) com cor que não seja transparente. A ÚNICA cor permitida é a do
//     FOCO: no React Native o anel de foco é borda, e ele mostra onde o teclado está (não é contorno da peça).
// A espessura da borda fica (transparente): nenhuma medida muda.
//
// Provado contra o defeito (16/10/2026, medido): com os arquivos da 0.33.0, reprova 168 linhas no CSS do core, 15 no
// do site, 7 no tema do editor de código e 59 no nativo; com os de hoje, nenhuma.
import {describe, expect, it} from "vitest";
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";

const RAIZ = join(__dirname, "../..");
const ler = (p: string) => readFileSync(join(RAIZ, p), "utf8");
const semComentarioCss = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
const semComentarioJs = (s: string) =>
  s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1");

/** Divide em espaços (ou vírgulas) de nível 0, fora de parênteses. */
function partir(v: string, sep: RegExp): string[] {
  const out: string[] = [];
  let nivel = 0, atual = "";
  for (const ch of v) {
    if (ch === "(") nivel++;
    else if (ch === ")") nivel--;
    if (nivel === 0 && sep.test(ch)) { if (atual.trim()) out.push(atual.trim()); atual = ""; }
    else atual += ch;
  }
  if (atual.trim()) out.push(atual.trim());
  return out;
}

const INVISIVEL = /^(transparent|none|0|0px|hidden|inherit|initial|unset|revert)$/i;
const ESTILO = /^(solid|dashed|dotted|double|groove|ridge|inset|outset|none|hidden)$/i;
const MEDIDA = /^(-?[\d.]+(px|em|rem)?|thin|medium|thick|calc\(.*\)|var\(--[\w-]*(width|size|space|spread|offset|bw|bi)[\w-]*\))$/i;

/** A borda desenha linha? (`border`, `border-<lado>`, `border-color`, `border-<lado>-color`) */
function bordaVisivel(prop: string, valor: string): boolean {
  const v = valor.replace(/\s*!important\s*$/i, "").trim();
  if (/-color$/i.test(prop)) return !INVISIVEL.test(v);
  const ps = partir(v, /\s/);
  if (ps.length === 1 && INVISIVEL.test(ps[0])) return false;
  const estilo = ps.find((p) => ESTILO.test(p));
  if (estilo && /^(none|hidden)$/i.test(estilo)) return false;
  const larguras = ps.filter((p) => MEDIDA.test(p));
  const cores = ps.filter((p) => !MEDIDA.test(p) && !ESTILO.test(p));
  if (cores.length === 0) return !larguras.every((l) => /^-?0(px)?$/.test(l)); // sem cor = currentColor
  return !cores.every((c) => INVISIVEL.test(c));
}

/** O `box-shadow` tem um anel fino (a mesma linha, por outro caminho)? */
function anelFino(valor: string): boolean {
  return partir(valor.replace(/\s*!important\s*$/i, ""), /,/).some((camada) => {
    const partes = partir(camada, /\s/);
    const nums = partes.filter((p) => MEDIDA.test(p));
    if (nums.length !== 4) return false;
    const [x, y, desfoque, espalha] = nums;
    const zero = (s: string) => /^-?0(px)?$/.test(s);
    if (!zero(x) || !zero(y) || !zero(desfoque) || zero(espalha)) return false;
    const n = /^([\d.]+)px$/.exec(espalha);
    return n ? Number(n[1]) <= 2 : /border-width|space-05|calc\(/.test(espalha);
  });
}

// E a VARIÁVEL que guarda um anel (27/10/2026, passo B): `--bn-ring: inset 0 0 0 1.5px …` e `--seg-shadow: …` pintam a
// mesma linha por `box-shadow: var(--bn-ring)` — e a leitura antiga, que só via a propriedade, deixava passar. Toda
// variável cujo nome termina em `-ring` ou `-shadow` é lida como `box-shadow`.
const PROP_CSS = /(?<![\w-])(border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?(?:-color)?|box-shadow|--[\w-]*(?:-ring|-shadow))\s*:\s*([^;{}]+?)\s*(?=;|})/gi;

// A ÚNICA linha que fica (o Victor, 16/10/2026: "caixa B, o resto tudo B"): o cartão de contorno — a caixa da
// vitrine — com a linha clara, o texto a 10%. Só ela, só a cor da borda, só com esse seletor sozinho.
// E a que só ACENDE quando o sistema pede mais contraste (ADR-0083, 26/10/2026): o contorno de 3:1 dos campos, na cor
// `--input-strong`, só dentro de `@media (prefers-contrast:more)` — sem linha nenhuma, um campo branco nunca chega aos
// 3:1 da WCAG 1.4.11. Fora dessa preferência, o mesmo contorno reprova.
const LINHA_PERMITIDA_CSS: {seletor: string; prop: string; valor?: string; media?: string}[] = [
  {seletor: ".card-outline", prop: "border-color"},
  // O BOTÃO OCUPADO NO ALTO CONTRASTE DO WINDOWS (item 15b, 28/12/2026): ele deixou de ser `:disabled` para não perder o
  // foco, e o navegador pintava de cinza a borda do desativado. Não é linha nova: é a mesma pintura de antes, só ali.
  {seletor: '.btn[aria-busy="true"][aria-disabled="true"]:not([aria-pressed="true"])', prop: "border-color",
    valor: "GrayText", media: "@media (forced-colors:active)"},
  // A LINHA ENTRE AS FILEIRAS (MNT-38, `dividers` na `Table` e na `DataGrid`, aprovada em 05/11/2026): só quando o app
  // escolhe, só a cor da borda de baixo que já existe, e só com a linha clara (o texto a 10%). A Ember fica fora.
  {seletor: ':is(.table.table-dividers:not(.table-rows),.datagrid-dividers .table-wrap table) tbody tr:not(:last-child) > :is(td,th):where(:not([data-brand="ember"] *))',
    prop: "border-bottom-color", valor: "color-mix(in oklab,var(--foreground) 10%,transparent)"},
  // AS DIVISÕES DE DENTRO QUE VOLTARAM (o Victor, 14/11/2026 — o "sem linha" não é 100%): a linha clara embaixo da fila
  // das abas `secondary`, de ponta a ponta (*"B, ponta a ponta"*), e entre os grupos da lista (*"Sim, volta"*). Cada uma
  // só no seletor dela, só a cor da borda que já existe, só a linha clara. Valem também para a Ember (14/11/2026).
  {seletor: '.tabs-secondary:not([data-orientation="vertical"])',
    prop: "border-block-end-color", valor: "color-mix(in oklab,var(--foreground) 10%,transparent)"},
  {seletor: '.list-box-section + .list-box-section::before',
    prop: "border-block-start-color", valor: "color-mix(in oklab,var(--foreground) 10%,transparent)"},
  // E AS SEIS QUE FALTAVAM (ADR-0072, o Victor, 19/11/2026, *"Aprovo as três"*): a linha do `hr`, as fileiras e a barra
  // da citação do `Prose`, embaixo do cabeçalho da central de avisos, acima da parte legal do rodapé e acima das ações
  // do menu do celular. Cada uma só no seletor dela, só a cor da borda que já existia, só a linha clara.
  ...([
    ['.prose hr', "border-block-start-color"], ['.prose :is(th,td):where(:not(.table *,.table-wrap *,.calendar *))', "border-block-end-color"],
    ['.prose blockquote', "border-inline-start-color"], ['.notification-head', "border-block-end-color"],
    ['.section-footer-legal', "border-block-start-color"], ['.topbar-menu-actions', "border-block-start-color"],
  ] as const).map(([seletor, prop]) => ({seletor, prop, valor: "color-mix(in oklab,var(--foreground) 10%,transparent)"})),
  // O botão ligado CINZA (o `neutral`, ADR-0084) é o mais discreto, e ganha o contorno de 3:1 com "aumentar contraste" —
  // a mesma exceção dos campos, só nessa preferência e só com a cor dela.
  {seletor: ':is([data-pressed-style="neutral"] :is(.btn[aria-pressed="true"],.btn.toggle[data-pressed]):not([data-pressed-style]),:is(.btn[aria-pressed="true"],.btn.toggle[data-pressed])[data-pressed-style="neutral"])',
    prop: "box-shadow", valor: "inset 0 0 0 var(--border-width) var(--input-strong)", media: "@media (prefers-contrast:more)"},
  {seletor: ':is(.input,.textarea,.select,.input-group,.combobox-multi,.input-secondary,.textarea-secondary):where(:not([data-brand="ember"],[data-brand="ember"] *))',
    prop: "border-color", valor: "var(--input-strong)", media: "@media (prefers-contrast:more)"},
  // O ALTO CONTRASTE QUE O APP LIGA (ADR-0090, 04/11/2026 — a forma "C", aprovada na bancada): as mesmas linhas de 3:1, e
  // mais o cartão e o botão (por dentro). Só sob `[data-contrast="high"]`, cada uma só no seletor e na cor dela.
  {seletor: '[data-contrast="high"] :is(.input,.textarea,.select,.input-group,.combobox-multi,.input-secondary,.textarea-secondary)',
    prop: "border-color", valor: "var(--input-strong)"},
  // Na Ember, o contorno dos campos no alto contraste é o laranja dela (a Rodada 1 das decisões em bloco, 23/11/2026, o
  // Victor: "No laranja da Ember") — a mesma linha de cima, só no seletor da Ember e só com o `--primary`.
  {seletor: ':is([data-brand="ember"][data-contrast="high"],[data-brand="ember"] [data-contrast="high"],[data-contrast="high"] [data-brand="ember"]) :is(.input,.textarea,.select,.input-group,.combobox-multi,.input-secondary,.textarea-secondary)',
    prop: "border-color", valor: "var(--primary)"},
  {seletor: '[data-contrast="high"] .card', prop: "border-color", valor: "var(--input-strong)"},
  {seletor: '[data-contrast="high"] .btn', prop: "box-shadow", valor: "inset 0 0 0 var(--border-width) var(--input-strong)"},
  {seletor: '[data-contrast="high"] .btn.btn-primary', prop: "box-shadow", valor: "inset 0 0 0 var(--border-width) var(--primary-foreground)"},
  // O ANEL DO RETRATO SOB O MOUSE (o lote 153; o Victor, 09/12/2026, olhando a bancada: "c sim"): no `AvatarGroup`, o retrato
  // que vem para a frente ganha um anel na cor da marca. Só nesse seletor, só sob o mouse, só com essa cor e essa espessura.
  {seletor: ".avatar-group .avatar:not(.avatar-count):hover", prop: "box-shadow",
    valor: "0 0 0 calc(var(--border-width) * 2) var(--primary)", media: "@media (hover:hover)"},
];

// OS ESTILOS DE ARO (ADR-0084, 27/10/2026): o Victor aprovou em 26/10/2026, pelo nome, os estilos que SÃO um aro — o
// segmento `ring`, o item `ring`, `white-ring` e `bar-ring` da barra de baixo e o ponto `ring` da linha do tempo. O aro
// só existe quando o app escolhe o estilo. A exceção vale SÓ na regra cujo seletor nomeia um deles, e só no anel
// (`box-shadow` ou a variável de anel) — borda continua reprovando.
// E o FIO dos acabamentos (ADR-0086, 28/10/2026): `data-ring="true"`, que o app escolhe no selo e no botão de fundo suave.
// O CONTORNO DO ERRO (ADR-0094, 11/11/2026 — o Victor olhando as 21 formas: "B como a referencia e Ember entra"): o campo
// inválido é o da referência, a borda que já existe na cor da frase de erro. Vale SÓ em regra cujo seletor fala do estado
// inválido (`[aria-invalid="true"]` ou `:user-invalid`), e SÓ com o `--danger-400`: na borda, ou por dentro (`inset`) no
// cartão de escolha, que não tem borda. A mesma cor em outra regra, ou outra cor nessa regra, reprova.
const SELETOR_DE_ERRO = /\[aria-invalid="true"\]|:user-invalid/;
const CONTORNO_DE_ERRO: Record<string, string> = {
  "border-color": "var(--danger-400)",
  "box-shadow": "inset 0 0 0 var(--border-width) var(--danger-400)",
};

const ESTILO_DE_ARO = /\[data-(?:segment-style="ring"|current-style="(?:ring|white-ring|bar-ring)"|timeline-style="ring"|ring="true")\]/;

/** O seletor da regra em que a declaração está (o texto entre a última `}` ou `{` e a `{` dela). */
function seletorDe(css: string, pos: number): string {
  const abre = css.lastIndexOf("{", pos);
  const antes = Math.max(css.lastIndexOf("}", abre), css.lastIndexOf("{", abre - 1));
  return css.slice(antes + 1, abre).trim();
}

/** O `@media` que contém a posição (o mais de dentro), ou "" — lido pelas chaves, não pela distância. */
function mediaDe(css: string, pos: number): string {
  const pilha: string[] = [];
  let inicio = 0;
  for (let i = 0; i < pos; i++) {
    const c = css[i];
    if (c === "{") { pilha.push(css.slice(inicio, i).trim()); inicio = i + 1; }
    else if (c === "}") { pilha.pop(); inicio = i + 1; }
    else if (c === ";") inicio = i + 1;
  }
  return [...pilha].reverse().find((h) => h.startsWith("@media")) ?? "";
}

export function linhasNoCss(css: string, origem: string): string[] {
  const achadas: string[] = [];
  const limpo = semComentarioCss(css);
  for (const m of limpo.matchAll(PROP_CSS)) {
    const [, prop, valor] = m;
    const linha = limpo.slice(0, m.index).split("\n").length;
    const sel = seletorDe(limpo, m.index!);
    if (LINHA_PERMITIDA_CSS.some((p) => p.seletor === sel && p.prop === prop.toLowerCase()
      && (p.valor === undefined || p.valor === valor.trim())
      && (p.media === undefined || p.media === mediaDe(limpo, m.index!)))) continue;
    const anel = prop.toLowerCase() === "box-shadow" || prop.startsWith("--");
    if (anel && ESTILO_DE_ARO.test(sel)) continue;
    if (CONTORNO_DE_ERRO[prop.toLowerCase()] === valor.trim() && SELETOR_DE_ERRO.test(sel)) continue;
    const ruim = anel ? anelFino(valor) : bordaVisivel(prop, valor);
    if (ruim) achadas.push(`${origem}:${linha} — ${prop}: ${valor.trim().slice(0, 80)}`);
  }
  return achadas;
}

const cssDoSite = () => {
  const fonte = ler("scripts/build-catalog.mjs");
  const ini = fonte.indexOf("const chrome = `") + "const chrome = `".length;
  return fonte.slice(ini, fonte.indexOf("`;", ini));
};

// No JS, o estilo é objeto: `border:"…"`, `borderRight:"…"`, `borderLeftColor:"…"`.
const PROP_JS = /\b(border(?:Top|Right|Bottom|Left|Inline|Block)?(?:Start|End)?(?:Color)?)\s*:\s*"([^"]*)"/g;
export function linhasNoJs(fonte: string, origem: string): string[] {
  const limpo = semComentarioJs(fonte);
  const achadas: string[] = [];
  for (const m of limpo.matchAll(PROP_JS)) {
    const [, prop, valor] = m;
    const css = prop.replace(/[A-Z]/g, (l) => "-" + l.toLowerCase());
    if (bordaVisivel(css, valor)) achadas.push(`${origem}:${limpo.slice(0, m.index).split("\n").length} — ${prop}: ${valor}`);
  }
  return achadas;
}

// Nativo: `borderColor: <expressão>`. Só passa o transparente e a cor do FOCO.
const COR_NATIVA = /\b(border(?:Top|Bottom|Left|Right|Start|End|Block|BlockStart|BlockEnd)?Color)\s*:\s*([^,}\n]+)/g;
export function linhasNoNativo(fonte: string, origem: string): string[] {
  const limpo = semComentarioJs(fonte);
  const achadas: string[] = [];
  for (const m of limpo.matchAll(COR_NATIVA)) {
    const valor = m[2].trim();
    // O foco do CAMPO passa por `focoDoCampo(` (ADR-0083: o amarelo, ou o `focusStrong` com "aumentar contraste").
    if (/^["']transparent["']$/.test(valor) || /focus/i.test(valor) || /^focoDoCampo\(/.test(valor) || /^string\b/.test(valor)) continue;
    // E o contorno de 3:1 que SÓ o "aumentar contraste" acende (ADR-0083, a mesma exceção da web): só no `estilos.ts`, só
    // com o `inputStrong`, e só dentro da condição `maisContraste` do `fundoDeCampo`.
    const linhaInteira = limpo.slice(limpo.lastIndexOf("\n", m.index!) + 1, limpo.indexOf("\n", m.index!));
    // Na Ember, o laranja dela (a Rodada 1 das decisões em bloco, 23/11/2026): a mesma condição, só com esta escolha.
    if (origem === "estilos.ts" && valor === 't.brand === "ember" ? t.color.primary : t.color.inputStrong'
      && /maisContraste \? \{borderColor: t\.brand === "ember" \? t\.color\.primary : t\.color\.inputStrong\}/.test(linhaInteira)) continue;
    if (origem === "estilos.ts" && valor === "t.color.inputStrong" && /maisContraste \? \{borderColor: t\.color\.inputStrong\}/.test(linhaInteira)) continue;
    // O contorno do ERRO (ADR-0094): só nasce no `contornoDeErro` do `estilos.ts`, na cor da frase de erro.
    if (origem === "estilos.ts" && valor === "t.color.danger400 ?? t.color.destructive" && /^export const contornoDeErro = /.test(linhaInteira)) continue;
    // O TRAÇO do cartão (`accent`, ADR-0063, exceção nomeada; PV-12, 14/11/2026): o arco é a borda de um aro recortado,
    // na cor cheia do tom. Só no `layout.tsx`, só com a tabela `COR_DO_TRACO`, e só no estilo `s.traco`.
    if (origem === "layout.tsx" && valor === "t.color[COR_DO_TRACO[accent]]" && /style=\{\[s\.traco, \{borderColor: /.test(linhaInteira)) continue;
    // O ALTO CONTRASTE do app (0-D no nativo, ADR-0090, a mesma exceção da web `[data-contrast="high"] .card`): o contorno
    // de 3:1 do cartão, só no `layout.tsx`, só com o `inputStrong` e só quando o `useAltoContraste()` liga.
    if (origem === "layout.tsx" && valor === "t.color.inputStrong" && /const altoContraste = useAltoContraste\(\) \? \{borderColor: t\.color\.inputStrong\} : null;/.test(linhaInteira)) continue;
    // A linha embaixo da fila das abas `secondary` (14/11/2026, *"B, ponta a ponta"*): só no `navigation.tsx`, só a linha
    // clara (`preenchimento(t, 2)`, o texto a 10%) e só no estilo `filaSecundariaComFio`.
    if (origem === "navigation.tsx" && valor === "preenchimento(t" && /^\s*filaSecundariaComFio: \{borderBottomWidth: t\.size\.borderWidth, borderColor: /.test(linhaInteira)) continue;
    // A única linha que fica no nativo: o cartão de contorno (a mesma da web, o texto a 10%).
    const linhaDoFonte = limpo.slice(limpo.lastIndexOf("\n", m.index!) + 1, limpo.indexOf("\n", m.index!));
    if (origem === "layout.tsx" && /^\s*card_outline:/.test(linhaDoFonte) && /comOpacidade\(t\.color\.foreground, 0\.1\)/.test(linhaDoFonte)) continue;
    achadas.push(`${origem}:${limpo.slice(0, m.index).split("\n").length} — ${m[1]}: ${valor}`);
  }
  return achadas;
}

// O ARO por SOMBRA POR DENTRO no nativo (`inset: true`, ADR-0084): a linha dos estilos de aro, sem mudar a medida da
// peça. Ela só pode nascer no `aroDoEstilo` do `estilos.ts`; em qualquer outro lugar, é linha.
export function aneisNoNativo(fonte: string, origem: string): string[] {
  const limpo = semComentarioJs(fonte);
  const achadas: string[] = [];
  for (const m of limpo.matchAll(/\binset\s*:\s*true\b/g)) {
    const linha = limpo.slice(limpo.lastIndexOf("\n", m.index!) + 1, limpo.indexOf("\n", m.index!));
    if (origem === "estilos.ts" && /spreadDistance: vezes \* t\.size\.borderWidth, color: cor, inset: true/.test(linha)) continue;
    achadas.push(`${origem}:${limpo.slice(0, m.index).split("\n").length} — ${linha.trim().slice(0, 80)}`);
  }
  return achadas;
}

describe("sem linha — nenhuma peça da Aurea desenha borda (ADR-0072)", () => {
  it("o CSS do core, em todo estado", () => {
    expect(linhasNoCss(ler("packages/core/src/aurea.css"), "aurea.css")).toEqual([]);
  });

  it("o CSS do site", () => {
    expect(linhasNoCss(cssDoSite(), "build-catalog.mjs (chrome)")).toEqual([]);
  });

  it("o estilo escrito no código das peças da web (o editor de código, e qualquer outra)", () => {
    const dir = join(RAIZ, "packages/react/src");
    const achadas = readdirSync(dir).filter((f) => /\.tsx?$/.test(f))
      .flatMap((f) => linhasNoJs(readFileSync(join(dir, f), "utf8"), f));
    expect(achadas).toEqual([]);
  });

  // A varredura do navegador achou, na primeira rodada, a caixa tracejada dos exemplos de contêiner: estilo escrito no
  // exemplo, não no core. Os exemplos e as partes vivas do site também são lidos.
  it("os exemplos e as partes vivas do site", () => {
    const ler_dir = (rel: string): string[] => readdirSync(join(RAIZ, rel), {withFileTypes: true}).flatMap((d) =>
      d.isDirectory() ? ler_dir(`${rel}/${d.name}`) : /\.(mjs|tsx?)$/.test(d.name) ? [`${rel}/${d.name}`] : []);
    const achadas = [...ler_dir("apps/catalog/content"), ...ler_dir("apps/catalog/live")]
      .flatMap((f) => linhasNoJs(ler(f), f));
    expect(achadas).toEqual([]);
  }, 60_000);

  it("o nativo — só o foco pinta a borda", () => {
    const dir = join(RAIZ, "packages/native/src");
    const achadas = readdirSync(dir).filter((f) => /\.tsx?$/.test(f))
      .flatMap((f) => linhasNoNativo(readFileSync(join(dir, f), "utf8"), f));
    expect(achadas).toEqual([]);
  });

  it("o nativo — a sombra por dentro (o aro) só nasce no `aroDoEstilo` (ADR-0084)", () => {
    const dir = join(RAIZ, "packages/native/src");
    const achadas = readdirSync(dir).filter((f) => /\.tsx?$/.test(f))
      .flatMap((f) => aneisNoNativo(readFileSync(join(dir, f), "utf8"), f));
    expect(achadas).toEqual([]);
  });

  // O leitor tem de enxergar o que reprova: se ele parasse de achar bordas, os quatro testes acima passariam vazios.
  it("o leitor acha a linha em cada forma em que ela se escreve", () => {
    const amostra = [
      ".a { border:1px solid var(--border); }",
      ".b { border-top:var(--border-width) solid var(--primary); }",
      ".c { border-color:var(--danger-400); }",
      ".d { border-inline-start-color:var(--primary); }",
      ".e { border:2px solid; }",
      ".f { box-shadow:inset 0 0 0 1px var(--primary-outline); }",
      ".g { box-shadow:0 0 0 var(--border-width) rgba(0,0,0,.1), var(--shadow-sm); }",
      ".h { box-shadow:0 0 0 var(--space-05) var(--badge-ring); }",
    ].join("\n");
    expect(linhasNoCss(amostra, "amostra")).toHaveLength(8);
    const transparente = [
      ".a { border:1px solid transparent; }", ".b { border:0; }", ".c { border-color:transparent; }",
      ".d { box-shadow:var(--shadow-md); }", ".e { box-shadow:inset 0 var(--accent-width) 0 0 var(--card-accent); }",
      ".f { box-shadow:0 0 0 4px color-mix(in srgb,var(--primary) 14%,transparent); }",
    ].join("\n");
    expect(linhasNoCss(transparente, "amostra")).toEqual([]);
    expect(linhasNoJs('{border:"var(--border-width) solid var(--border)", borderLeftColor:"var(--foreground)"}', "x")).toHaveLength(2);
    expect(linhasNoNativo("{borderColor: t.color.border, borderTopColor: cor, borderColor: t.color.focusStrong, borderColor: \"transparent\"}", "x")).toHaveLength(2);
    // O contorno do "aumentar contraste" no nativo vale SÓ no `fundoDeCampo` do `estilos.ts`, sob a condição.
    expect(linhasNoNativo("  ...(maisContraste ? {borderColor: t.color.inputStrong} : null),", "estilos.ts")).toEqual([]);
    expect(linhasNoNativo('  ...(maisContraste ? {borderColor: t.brand === "ember" ? t.color.primary : t.color.inputStrong} : null),', "estilos.ts")).toEqual([]);
    expect(linhasNoNativo('  ...(maisContraste ? {borderColor: t.brand === "ember" ? t.color.primary : t.color.inputStrong} : null),', "inputs.tsx")).toHaveLength(1);
    expect(linhasNoNativo("  {borderColor: t.color.inputStrong},", "estilos.ts")).toHaveLength(1);
    expect(linhasNoNativo("  ...(maisContraste ? {borderColor: t.color.inputStrong} : null),", "inputs.tsx")).toHaveLength(1);
    expect(linhasNoNativo("focado && {borderColor: focoDoCampo(t, maisContraste)},", "x")).toEqual([]);
    // ADR-0094: o contorno do erro passa só em regra de erro, e só na cor dele.
    expect(linhasNoCss('.input[aria-invalid="true"] { border-color:var(--danger-400); }', "x")).toEqual([]);
    expect(linhasNoCss(".input:user-invalid { border-color:var(--danger-400); }", "x")).toEqual([]);
    expect(linhasNoCss('.radio:has(input[aria-invalid="true"]) { box-shadow:inset 0 0 0 var(--border-width) var(--danger-400); }', "x")).toEqual([]);
    expect(linhasNoCss(".input { border-color:var(--danger-400); }", "x")).toHaveLength(1);
    expect(linhasNoCss('.input[aria-invalid="true"] { border-color:var(--primary); }', "x")).toHaveLength(1);
    expect(linhasNoNativo("{borderColor: t.color.danger400 ?? t.color.destructive}", "inputs.tsx")).toHaveLength(1);
    // A exceção vale SÓ para o seletor sozinho: o mesmo valor em outra regra, ou outra propriedade nele, reprova.
    expect(linhasNoCss(".card-outline { border-color:color-mix(in oklab,var(--foreground) 10%,transparent); }", "x")).toEqual([]);
    expect(linhasNoCss(".card-outline:hover { border-color:var(--primary); }", "x")).toHaveLength(1);
    expect(linhasNoCss(".card-outline { box-shadow:inset 0 0 0 1px var(--border); }", "x")).toHaveLength(1);
    expect(linhasNoCss(".card { border-color:color-mix(in oklab,var(--foreground) 10%,transparent); }", "x")).toHaveLength(1);
    // A linha entre as fileiras (MNT-38): só na regra do `dividers`, só a borda de baixo e só a linha clara.
    const fileiras = ':is(.table.table-dividers:not(.table-rows),.datagrid-dividers .table-wrap table) tbody tr:not(:last-child) > :is(td,th):where(:not([data-brand="ember"] *))';
    expect(linhasNoCss(`${fileiras} { border-bottom-color:color-mix(in oklab,var(--foreground) 10%,transparent); }`, "x")).toEqual([]);
    expect(linhasNoCss(`${fileiras} { border-bottom-color:var(--border-strong); }`, "x")).toHaveLength(1);
    expect(linhasNoCss(`${fileiras} { border-top-color:color-mix(in oklab,var(--foreground) 10%,transparent); }`, "x")).toHaveLength(1);
    expect(linhasNoCss(".table tbody td { border-bottom-color:color-mix(in oklab,var(--foreground) 10%,transparent); }", "x")).toHaveLength(1);
    // O contorno do "aumentar contraste" (ADR-0083) vale SÓ dentro do `@media (prefers-contrast:more)`, só com a cor dele.
    const campos = ':is(.input,.textarea,.select,.input-group,.combobox-multi,.input-secondary,.textarea-secondary):where(:not([data-brand="ember"],[data-brand="ember"] *))';
    expect(linhasNoCss(`@media (prefers-contrast:more) { ${campos} { border-color:var(--input-strong); } }`, "x")).toEqual([]);
    expect(linhasNoCss(`${campos} { border-color:var(--input-strong); }`, "x")).toHaveLength(1);
    expect(linhasNoCss(`@media (min-width:600px) { ${campos} { border-color:var(--input-strong); } }`, "x")).toHaveLength(1);
    expect(linhasNoCss(`@media (prefers-contrast:more) { ${campos} { border-color:var(--border); } }`, "x")).toHaveLength(1);
    expect(linhasNoCss(`@media (prefers-contrast:more) { .input { border-color:var(--input-strong); } }`, "x")).toHaveLength(1);
    // A VARIÁVEL DE ANEL (passo B): a leitura nova acha o anel guardado em variável — e a que não é anel passa.
    expect(linhasNoCss(".a { --bn-ring:inset 0 0 0 calc(1.5 * var(--border-width)) var(--primary); }", "x")).toHaveLength(1);
    expect(linhasNoCss(".a { --seg-shadow:inset 0 0 0 calc(1.5 * var(--border-width)) var(--primary), var(--shadow-sm); }", "x")).toHaveLength(1);
    expect(linhasNoCss(".a { --seg-shadow:var(--shadow-sm); --bn-ring:none; --bottomnav-ring:2rem; }", "x")).toEqual([]);
    // OS ESTILOS DE ARO: o anel passa SÓ na regra que nomeia um deles; a borda, nem lá; e o anel em outro estilo reprova.
    expect(linhasNoCss('.bottom-nav[data-current-style="ring"] .x { --bn-ring:inset 0 0 0 calc(1.5 * var(--border-width)) var(--primary); }', "x")).toEqual([]);
    expect(linhasNoCss('.timeline[data-timeline-style="ring"] .timeline-dot { box-shadow:inset 0 0 0 calc(2 * var(--border-width)) var(--primary); }', "x")).toEqual([]);
    expect(linhasNoCss('.bottom-nav[data-current-style="ring"] .x { border-color:var(--primary); }', "x")).toHaveLength(1);
    expect(linhasNoCss('.bottom-nav[data-current-style="brand"] .x { --bn-ring:inset 0 0 0 calc(1.5 * var(--border-width)) var(--primary); }', "x")).toHaveLength(1);
    // O contorno do botão ligado cinza: só no "aumentar contraste".
    const ligadoCinza = ':is([data-pressed-style="neutral"] :is(.btn[aria-pressed="true"],.btn.toggle[data-pressed]):not([data-pressed-style]),:is(.btn[aria-pressed="true"],.btn.toggle[data-pressed])[data-pressed-style="neutral"])';
    expect(linhasNoCss(`@media (prefers-contrast:more) { ${ligadoCinza} { box-shadow:inset 0 0 0 var(--border-width) var(--input-strong); } }`, "x")).toEqual([]);
    expect(linhasNoCss(`${ligadoCinza} { box-shadow:inset 0 0 0 var(--border-width) var(--input-strong); }`, "x")).toHaveLength(1);
    // A sombra por dentro do nativo: só no `aroDoEstilo`.
    expect(aneisNoNativo("  ({offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: vezes * t.size.borderWidth, color: cor, inset: true} as const);", "estilos.ts")).toEqual([]);
    expect(aneisNoNativo("  boxShadow: [{offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: 1, color: cor, inset: true}],", "navigation.tsx")).toHaveLength(1);
  });
});
