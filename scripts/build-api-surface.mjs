// Extrai a API pública REAL de @aurea-uds/react da emissão do tsc.
//
// Nasceu como medição da Fase Zero da ATIVIDADE-2 e virou passo de build porque o que ela mediu
// era um gap sistêmico (G-REG-02): a ficha do registry é escrita À MÃO e nada a confrontava com
// o compilador. Foi assim que cinco fichas puderam anunciar `sizes: sm/md/lg` durante meses sem
// que existisse uma prop `size` — e que o `ToolbarButton` pôde declarar uma variante `neutral`
// que não existe em `ButtonVariant`.
//
// Agora é o contrário: o contrato de API é DERIVADO da fonte (§118 da ordem) e o check 26 do
// validador reprova a ficha que discordar dele (§119). O arquivo é gerado e commitado; a CI
// falha se a árvore ficar suja depois do `pnpm build`, que é a mesma trava do `dist == build`.
//
// Rodar:  node scripts/build-api-surface.mjs   (ou `pnpm build`)
// Escreve: packages/contracts/api-surface.json
//
// Com `--native`, o MESMO leitor lê o pacote do React Native (`packages/native/dist`) e escreve
// `packages/contracts/api-surface-native.json` (bloco 1, o catálogo fiel — 23/10/2026): as páginas do nativo no site e a
// trava das variações do nativo saem do compilador, como as da web.
//
// Não usa a API programática do TypeScript de propósito: ela não é estável até a 7.1
// (CLAUDE.md, Toolchain). A emissão de declaração do tsc é regular o bastante para ser lida.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const NATIVO = process.argv.includes("--native");
const DIST = path.join(ROOT, NATIVO ? "packages/native/dist" : "packages/react/dist");
const SAIDA = NATIVO ? "api-surface-native.json" : "api-surface.json";

/** Fatia de `src` a partir de `i` (que aponta para o abre) até o fecha correspondente. */
function balanced(src, i, open, close) {
  let depth = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === open) depth++;
    else if (src[j] === close) {
      depth--;
      if (depth === 0) return src.slice(i, j + 1);
    }
  }
  return src.slice(i);
}

/** "a" | "b" | "c"  ->  ["a","b","c"];  qualquer coisa não-literal -> null */
function literalUnion(text) {
  const parts = text.split("|").map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return null;
  const out = [];
  for (const p of parts) {
    const m = /^"([^"]*)"$/.exec(p);
    if (!m) return null;
    out.push(m[1]);
  }
  return out;
}

/** Corpo de um objeto `{ ... }` -> lista de props, respeitando aninhamento e assinaturas. */
function parseMembers(body) {
  // 🔴 OS COMENTÁRIOS SAEM ANTES (06/10/2026). O `/** … */` de documentação ficava grudado no texto
  // da prop seguinte (o corte é no `;`), a linha passava a começar por `/**`, a expressão abaixo não
  // casava, e a prop SUMIA da superfície — toda prop documentada de todo componente. Achado ao
  // conferir o `size` do `Container` (K1): o `Grid` saía com ZERO props pelo mesmo motivo. Só o
  // comentário de linha que começa a linha sai; `//` dentro de um tipo (uma URL literal) fica.
  const inner = body.replace(/^\{/, "").replace(/\}$/, "")
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/[^\n]*$/gm, "");
  const props = [];
  let buf = "";
  let depth = 0;
  const flush = () => {
    const line = buf.trim();
    buf = "";
    if (!line || line.startsWith("//")) return;
    const m = /^(?:readonly\s+)?(\[[^\]]+\]|"[^"]+"|[A-Za-z_$][\w$]*)(\?)?\s*:\s*([\s\S]+)$/.exec(line);
    if (!m) return;
    props.push({name: m[1], optional: Boolean(m[2]), type: m[3].trim().replace(/\s+/g, " ")});
  };
  // O `>` de uma SETA não fecha nada, e contá-lo como fechamento levava a profundidade a
  // NEGATIVO — uma vez por prop de função. Medido em 29/08/2026 no `DependencyGraph`: depois de
  // dois `=>void`, a profundidade estava em -2, então o `;` de dentro de `{x:number;y:number}`
  // caía em `depth <= 0` e partia o tipo no meio. O resultado era uma prop fantasma chamada `y`
  // na superfície publicada, que a ficha então era cobrada de declarar. Comparar com o caractere
  // ANTERIOR separa a seta do fechamento de genérico, que é o outro uso de `>`.
  let anterior = "";
  for (const ch of inner) {
    if ("{([<".includes(ch)) depth++;
    else if ("})]".includes(ch)) depth--;
    else if (ch === ">" && anterior !== "=") depth--;
    anterior = ch;
    if ((ch === ";" || ch === "\n") && depth <= 0) {
      if (ch === ";") { flush(); continue; }
      if (buf.trim().endsWith(",") || buf.trim() === "") { flush(); continue; }
    }
    buf += ch;
  }
  flush();
  return props;
}

/** O bloco `{` em `i` é uma das formas de uma união? Devolve `{uniao, forma}` (a posição do `(` que abre a união e o número
 *  da forma, contado pelos `|` de profundidade zero dentro dele), ou `null` para o bloco que vale sempre (`A & {…}`).
 *  AUR-014: sem isto, as formas de `Base & ({variant?: …} | {variant: "brand"; action: …})` viravam uma lista só. */
function formaDaUniao(corpo, i) {
  let nivel = 0;
  for (let j = i - 1; j >= 0; j--) {
    const ch = corpo[j];
    if ("})]".includes(ch) || (ch === ">" && corpo[j - 1] !== "=")) nivel++;
    else if ("{[<".includes(ch)) { if (nivel === 0) return null; nivel--; }
    else if (ch === "(") {
      if (nivel > 0) { nivel--; continue; }
      const grupo = balanced(corpo, j, "(", ")");
      let forma = 0, prof = 0;
      for (let k = j + 1; k < i; k++) {
        const c = corpo[k];
        if ("{([<".includes(c)) prof++;
        else if ("})]".includes(c) || (c === ">" && corpo[k - 1] !== "=")) prof--;
        else if (c === "|" && prof === 0) forma++;
      }
      // um `(…)` sem `|` de profundidade zero não é união: o bloco vale sempre
      // quantas formas a união tem — uma forma que não é bloco (`(A | {…})`) conta, e entra na soma sem props
      let barras = 0; prof = 0;
      for (let k = 1; k < grupo.length - 1; k++) {
        const c = grupo[k];
        if ("{([<".includes(c)) prof++;
        else if ("})]".includes(c) || (c === ">" && grupo[k - 1] !== "=")) prof--;
        else if (c === "|" && prof === 0) barras++;
      }
      return barras ? {uniao: j, forma, total: barras + 1} : null;
    }
  }
  return null;
}

const modules = {};
const aliases = {};             // nome do tipo -> união literal
const interfaces = {};          // nome da interface -> {props, extends, module}
const pseudoInterfaces = [];    // aliases que são interseção com objeto literal

const files = fs.readdirSync(DIST).filter((f) => f.endsWith(".d.ts")).sort();

// Os COMENTÁRIOS saem antes de procurar os tipos (bloco 1, 23/10/2026). O corte de cada interface conta as chaves, e uma
// chave sem par dentro de um `/** … */` levava o corte até o fim do arquivo: o leitor pulava todo tipo que vinha depois.
// O `InputProps` do nativo sumia assim, e o `Input` saía com zero props. Os comentários continuam fora do `parseMembers`.
const lerSemComentario = (file) => fs.readFileSync(path.join(DIST, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// Passo 1 — aliases e interfaces de todos os módulos, porque um módulo estende o tipo do outro.
for (const file of files) {
  const src = lerSemComentario(file);
  const mod = file.replace(/\.d\.ts$/, "");

  // O corpo de um alias vai até o `;` de PROFUNDIDADE ZERO. Parar no primeiro `;` cru quebrava
  // todo alias com objeto dentro — `type CalendarProps = ComponentProps<typeof DayPicker> &
  // {label?: string}` virava um raw truncado no meio das chaves, e o Calendar saía do inventário
  // com zero props. O extrator erra para menos quando não entende; aqui ele passou a entender.
  for (const m of src.matchAll(/export\s+type\s+([A-Za-z_$][\w$]*)\s*=\s*/g)) {
    const inicio = m.index + m[0].length;
    let depth = 0, fim = src.length;
    for (let j = inicio; j < src.length; j++) {
      const ch = src[j];
      if ("{([<".includes(ch)) depth++;
      else if ("})]".includes(ch)) depth--;
      // O `>` de uma SETA não fecha nada — o mesmo defeito que o `parseMembers` pagou em 29/08/2026, aqui
      // no corte do alias. Achado em 12/10/2026: `children: ReactNode | (() => ReactNode);` cortava o
      // `DataStateProps` no `;` dele, e as props de depois (`catchErrors`, `onCatch`) sumiam da superfície.
      else if (ch === ">" && src[j - 1] !== "=") depth--;
      else if (ch === ";" && depth <= 0) { fim = j; break; }
    }
    const corpo = src.slice(inicio, fim);
    aliases[m[1]] = {module: mod, raw: corpo.trim().replace(/\s+/g, " "), union: literalUnion(corpo)};

    // Um alias que é interseção com objeto literal também é um contrato de props. Registra como
    // pseudo-interface para o `resolveProps` alcançar, com os pais que forem interface local.
    if (corpo.includes("{")) {
      const props = [];
      for (let j = 0; j < corpo.length; j++) {
        if (corpo[j] !== "{") continue;
        const bloco = balanced(corpo, j, "{", "}");
        // AUR-014: o bloco que é uma das FORMAS de uma união (`Base & ({…} | {…})`) leva o número da união e o da forma,
        // para a soma saber quantas formas existem e em quais a prop é obrigatória.
        const ramo = formaDaUniao(corpo, j);
        props.push(...parseMembers(bloco).map((p) => (ramo ? {...p, ...ramo} : p)));
        j += bloco.length - 1;
      }
      const pais = [...corpo.matchAll(/(?:^|&)\s*([A-Za-z_$][\w$]*)\s*(?=&|$)/g)].map((x) => x[1]);
      pseudoInterfaces.push([m[1], {module: mod, extends: pais.join(", "), props}]);
    }
  }

  // `export` OPCIONAL: uma interface INTERNA continua fazendo parte da forma resolvida quando um
  // tipo exportado a referencia. O `Toggle` é o caso: `ToggleProps = ToggleBase & (…)`, com
  // `ToggleBase` sem `export` — o leitor não a via, então `ToggleProps` ficava sem props e o
  // check 14 acusava o componente de ter perdido a escala inteira. O tipo estava certo; o leitor
  // é que não alcançava. Achado no merge de 28/08/2026, junto com a união de aliases.
  // Ler interface interna não alarga a superfície pública: ela só entra na conta se um tipo
  // exportado apontar para ela, que é exatamente quando ela É a superfície.
  const re = /(?:export\s+)?interface\s+([A-Za-z_$][\w$]*)([^{]*)\{/g;
  let m;
  while ((m = re.exec(src))) {
    const open = src.indexOf("{", m.index + m[0].length - 1);
    const body = balanced(src, open, "{", "}");
    interfaces[m[1]] = {
      module: mod,
      extends: m[2].replace(/^\s*extends\s*/, "").trim().replace(/\s+/g, " "),
      props: parseMembers(body),
    };
    re.lastIndex = open + body.length;
  }
}

for (const [nome, iface] of pseudoInterfaces) if (!interfaces[nome]) interfaces[nome] = iface;

/** Expande `size?: ComponentSize` para os literais, quando o alias for literal. */
function expand(type, seen = new Set()) {
  const direct = literalUnion(type);
  if (direct) return direct;
  const key = type.trim();
  if (seen.has(key)) return null;
  seen.add(key);
  const a = aliases[key];
  if (a?.union) return a.union;
  if (a) {                       // alias que aponta para outro alias: BannerVariant = AlertVariant
    const chained = expand(a.raw, seen);
    if (chained) return chained;
  }
  const ex = /^Extract<\s*([A-Za-z_$][\w$]*)\s*,\s*([\s\S]+)>$/.exec(type.trim());
  if (ex) {
    const base = expand(ex[1], seen);
    const pick = literalUnion(ex[2]);
    if (base && pick) return pick.filter((p) => base.includes(p));
  }
  // `Exclude<T, "x">` é o simétrico do `Extract` acima, e entrou com o `G-A11Y-11`: a união
  // discriminada do `Card` escreve o ramo não-interativo como `Exclude<CardVariante,
  // "interactive">`. Sem esta linha o gate 14 via `values: null` e acusava o Card de ter perdido
  // as seis variantes — o tipo estava certo, o leitor é que não conhecia a forma.
  const exc = /^Exclude<\s*([A-Za-z_$][\w$]*)\s*,\s*([\s\S]+)>$/.exec(type.trim());
  if (exc) {
    const base = expand(exc[1], seen);
    const fora = literalUnion(exc[2]);
    if (base && fora) return base.filter((p) => !fora.includes(p));
  }
  // `Responsive<T>` (G-AXIS-04) é um INVÓLUCRO: a escala continua sendo `T`, e o que mudou foi a
  // forma de escrevê-la — simples, por viewport ou por container. Sem esta linha o extrator
  // devolvia `null` para `size?: Responsive<ComponentSize>`, e o check 14 acusava três
  // componentes de terem perdido a escala inteira. O gate estava certo em reclamar (o tipo mudou
  // mesmo); errado seria concluir que a CAPACIDADE mudou. Medido em 22/08/2026.
  const resp = /^Responsive<\s*([\s\S]+)\s*>$/.exec(type.trim());
  if (resp) return expand(resp[1], seen);
  // UNIÃO CUJAS PARTES SÃO ALIASES — `A | B`, e não `"a" | "b"`. O leitor sabia expandir alias em
  // CADEIA (`Banner = AlertVariant`) e não sabia expandir alias em PARALELO, então
  // `BottomNavVariant | BottomNavVariantLegacy` saía como "não é união literal" e o check 14 não
  // tinha o que comparar: acusava a ficha de declarar seis valores que o tipo "não tem" — com o
  // tipo tendo os seis. Achado no merge de 28/08/2026, e é o mesmo defeito de classe do `Extract`
  // e do `Responsive` acima: forma legítima que o leitor não conhecia.
  // Só divide no `|` de PROFUNDIDADE ZERO: `Foo<A|B> | C` tem de partir em dois, não em três.
  if (type.includes("|")) {
    const partes = [];
    let nivel = 0, atual = "";
    for (const ch of type) {
      if (ch === "<" || ch === "(" || ch === "{" || ch === "[") nivel++;
      else if (ch === ">" || ch === ")" || ch === "}" || ch === "]") nivel--;
      if (ch === "|" && nivel === 0) { partes.push(atual); atual = ""; } else atual += ch;
    }
    partes.push(atual);
    if (partes.length > 1) {
      const todos = [];
      for (const parte of partes) {
        const vals = expand(parte.trim(), new Set(seen));
        if (!vals) return null;              // uma parte não-literal invalida a união inteira
        for (const v of vals) if (!todos.includes(v)) todos.push(v);
      }
      return todos;
    }
  }
  return null;
}

function resolveProps(name, seen = new Set()) {
  if (!name || seen.has(name)) return [];
  seen.add(name);
  const iface = interfaces[name];
  if (!iface) return [];
  const inherited = [];
  // `extends A, Omit<B,"x">, Pick<C,"y">` — vírgula dentro de <> não separa pai.
  const parents = [];
  let buf = "", depth = 0;
  for (const ch of iface.extends) {
    if (ch === "<") depth++;
    else if (ch === ">") depth--;
    if (ch === "," && depth === 0) { parents.push(buf); buf = ""; continue; }
    buf += ch;
  }
  parents.push(buf);
  for (const parent of parents.map((s) => s.trim()).filter(Boolean)) {
    const util = /^(?:Omit|Pick|Partial|Required|Readonly)<\s*([A-Za-z_$][\w$]*)/.exec(parent);
    const bare = util?.[1] ?? /^([A-Za-z_$][\w$]*)/.exec(parent)?.[1];
    if (!bare || !interfaces[bare]) continue;
    let props = resolveProps(bare, seen);
    // Omit<X,"a"|"b"> tira; Pick<X,"a"> fica só com o que foi escolhido.
    const arg = /^(?:Omit|Pick)<\s*[A-Za-z_$][\w$]*\s*,([\s\S]+)>$/.exec(parent)?.[1];
    const keys = arg ? (literalUnion(arg) ?? []) : null;
    if (keys && parent.startsWith("Omit")) props = props.filter((p) => !keys.includes(p.name));
    if (keys && parent.startsWith("Pick")) props = props.filter((p) => keys.includes(p.name));
    inherited.push(...props);
  }
  // OS RAMOS DE UMA UNIÃO DISCRIMINADA SE SOMAM, e não se substituem.
  //
  // `CardProps = Base & ({variant?: Exclude<V,"interactive">; …} | {variant: "interactive"; …})`
  // registra `variant` DUAS vezes — uma por ramo —, e a leitura ingênua ficava com a primeira.
  // O `api-surface` publicava cinco variantes de seis, e o check 14 acusava o Card de ter perdido
  // `interactive`: o tipo estava completo e o leitor é que via metade.
  //
  // Isto vai se repetir. A união discriminada é o mecanismo do `G-API-02` para exigir, no TIPO, o
  // que hoje se pede em prosa — e o próximo a usá-la é o `items | children` do Menu.
  const own = somarPorForma(iface.props.map((p) => ({...p, values: expand(p.type)})));
  const names = new Set(own.map((p) => p.name));
  return [...inherited.filter((p) => !names.has(p.name)), ...own];
}

// A soma dos ramos, separada para servir aos dois lugares onde uma união aparece: dentro de um tipo
// (`CardProps`, acima) e direto no parâmetro do componente (`Base & (A | B)`, abaixo).
//
// `ramos` é uma lista de FORMAS, cada uma a lista das props dela (AUR-014, auditoria da Codex, 10/12/2026). Até a 0.113.0
// a soma recebia as formas já misturadas numa lista só, e uma prop ficava obrigatória se fosse obrigatória em QUALQUER
// forma: o `Card` do nativo publicava `variant`, `action`, `onPress` e `accessibilityLabel` como obrigatórias, e o
// TypeScript aceita o cartão comum sem nenhuma delas. Pelo compilador, a prop só é obrigatória sempre quando está em
// TODAS as formas e é obrigatória em todas. A que é obrigatória só em algumas sai opcional, com `requiredInSomeForms`.
function somarRamos(ramos) {
  const porNome = new Map();
  ramos.forEach((ramo, i) => {
    for (const p of ramo) {
      const antes = porNome.get(p.name);
      if (!antes) {
        porNome.set(p.name, {...p, formas: new Set([i]), obrigatoriaEm: new Set(p.optional ? [] : [i])});
        continue;
      }
      // valores: a união dos ramos. Tipo: os dois, para o relatório não esconder a forma real.
      const vals = [...(antes.values ?? []), ...(p.values ?? [])];
      antes.values = vals.length ? [...new Set(vals)].sort() : null;
      if (antes.type !== p.type) antes.type = `${antes.type} | ${p.type}`;
      antes.formas.add(i);
      if (!p.optional) antes.obrigatoriaEm.add(i);
    }
  });
  return [...porNome.values()].map(({formas, obrigatoriaEm, uniao, forma, total, ...p}) => {
    const sempre = formas.size === ramos.length && obrigatoriaEm.size === ramos.length;
    return {...p, optional: !sempre, ...(!sempre && obrigatoriaEm.size ? {requiredInSomeForms: true} : {})};
  });
}

// As props de UMA interface (ou de um alias com blocos), cada uma marcada com a união e a forma de onde veio
// (`formaDaUniao`). As que valem sempre passam direto; as de cada união se somam por forma.
function somarPorForma(props) {
  const sempre = [], unioes = new Map();
  for (const p of props) {
    if (p.uniao === undefined) { const {uniao, forma, total, ...limpa} = p; sempre.push(limpa); continue; }
    const formas = unioes.get(p.uniao) ?? new Map(Array.from({length: p.total}, (_, n) => [n, []]));
    unioes.set(p.uniao, formas);
    if (!formas.has(p.forma)) formas.set(p.forma, []);
    formas.get(p.forma).push(p);
  }
  // Uma prop repetida fora de união (o que o leitor não sabe separar) segue a regra de antes, para não perder valores.
  const saida = somarRamos([sempre]).map((p) => ({...p}));
  for (const [, formas] of [...unioes].sort((a, b) => a[0] - b[0])) {
    for (const p of somarRamos([...formas].sort((a, b) => a[0] - b[0]).map(([, lista]) => lista))) {
      const igual = saida.find((x) => x.name === p.name);
      if (!igual) { saida.push(p); continue; }
      const vals = [...(igual.values ?? []), ...(p.values ?? [])];
      igual.values = vals.length ? [...new Set(vals)].sort() : null;
    }
  }
  return saida;
}

// Passo 2 — componentes exportados por módulo.
for (const file of files) {
  const src = fs.readFileSync(path.join(DIST, file), "utf8");
  const mod = file.replace(/\.d\.ts$/, "");
  const comps = [];

  const funcoes = {};

  // export declare function X(arg: T): React.JSX.Element
  // Também a função NÃO exportada (bloco 1, 23/10/2026): a peça composta do nativo é `const X: typeof Raiz & {Item: …}`,
  // e as props dela são as da `Raiz`, que o arquivo declara sem `export`. Toda função guarda as props em `funcoes`; só a
  // exportada vira componente.
  for (const m of src.matchAll(/(export\s+)?declare\s+function\s+([A-Z][\w$]*)\s*(?:<[^(]*>)?\s*\(/g)) {
    const exportada = Boolean(m[1]), nome = m[2];
    const paren = src.indexOf("(", m.index + m[0].length - 1);
    const args = balanced(src, paren, "(", ")").slice(1, -1);
    const colon = (() => {
      let depth = 0;
      for (let j = 0; j < args.length; j++) {
        const ch = args[j];
        if ("{([<".includes(ch)) depth++;
        else if ("})]>".includes(ch)) depth--;
        else if (ch === ":" && depth === 0) return j;
      }
      return -1;
    })();
    const typeText = colon < 0 ? "" : args.slice(colon + 1).trim();
    let propsName = null;
    let props = [];
    const bare = /^([A-Za-z_$][\w$]*)(?:<|$)/.exec(typeText)?.[1];
    if (bare && interfaces[bare]) { propsName = bare; props = resolveProps(bare); }
    // O TIPO QUE É UNIÃO DE INTERFACES — `type CardProps = CardDaMarca | CardComum | CardTocavel` (o `Card` do nativo,
    // bloco 1, 23/10/2026). O leitor só via interface e alias literal, e o `Card` saía com zero props. Os ramos se
    // SOMAM, com a mesma regra da união dentro de um tipo (`somarRamos`).
    else if (bare && aliases[bare]) {
      const ramos = aliases[bare].raw.split("|").map((r) => /^\s*([A-Za-z_$][\w$]*)\s*$/.exec(r)?.[1]).filter((r) => r && interfaces[r]);
      if (ramos.length) { propsName = bare; props = somarRamos(ramos.map((r) => resolveProps(r))); }
    }
    for (const piece of typeText.split("&")) {
      const n = /^\s*([A-Za-z_$][\w$]*)\s*$/.exec(piece)?.[1];
      if (n && interfaces[n] && n !== propsName) props.push(...resolveProps(n));
      // A UNIÃO DIRETO NO PARÂMETRO — `Base & (A | B)`. O `Slider` (o número ou a cor, 0.32.0) e o
      // `ColorSwatch` (a amostra ou o grupo de escolha) têm esta forma, e o leitor só via a base:
      // o `Slider` publicava 8 props de 20, e o check 14 acusava `channel` de não ser prop. Os ramos
      // se SOMAM, com a mesma regra da união dentro de um tipo (`somarRamos`).
      const uniao = /^\s*\(([\s\S]+)\)\s*$/.exec(piece)?.[1];
      if (uniao) {
        const ramos = uniao.split("|").map((r) => /^\s*([A-Za-z_$][\w$]*)/.exec(r)?.[1]).filter((r) => r && interfaces[r]);
        props.push(...somarRamos(ramos.map((r) => resolveProps(r))));
      }
    }
    const braceAt = typeText.indexOf("{");
    if (braceAt >= 0) {
      const inline = balanced(typeText, braceAt, "{", "}");
      props.push(...parseMembers(inline).map((p) => ({...p, values: expand(p.type)})));
    }
    const seen = new Set();
    props = props.filter((p) => !seen.has(p.name) && seen.add(p.name));
    funcoes[nome] = props;
    if (exportada) comps.push({name: nome, kind: "function", propsType: propsName, props});
  }

  // export declare const X: React.ForwardRefExoticComponent<Omit<XProps, "ref"> & ...>
  // Context não é componente, e um `const` cujo tipo é uma função é hook ou utilitário.
  for (const m of src.matchAll(/export\s+declare\s+const\s+([A-Z][\w$]*)\s*:\s*([^;]+);/g)) {
    if (/\bContext<;?/.test(m[2]) || /=>/.test(m[2])) continue;
    const propsName = /Omit<\s*([A-Za-z_$][\w$]*)\s*,/.exec(m[2])?.[1]
      ?? /ForwardRefExoticComponent<\s*([A-Za-z_$][\w$]*)/.exec(m[2])?.[1];
    const raiz = propsName ? null : /^\s*typeof\s+([A-Za-z_$][\w$]*)/.exec(m[2])?.[1];
    comps.push({name: m[1], kind: "const", propsType: propsName ?? null,
      props: raiz && funcoes[raiz] ? funcoes[raiz] : resolveProps(propsName)});
  }

  const hooks = [
    ...[...src.matchAll(/export\s+declare\s+function\s+(use[A-Z][\w$]*)\s*(?:<[^(]*>)?\s*\(/g)].map((m) => m[1]),
    ...[...src.matchAll(/export\s+declare\s+const\s+(use[A-Z][\w$]*)\s*:/g)].map((m) => m[1]),
  ];
  modules[mod] = {
    components: comps.sort((a, b) => a.name.localeCompare(b.name)),
    hooks,
    clientDirective: src.includes('"use client"'),
  };
}

// ── A PROJEÇÃO PÚBLICA: de que porta do pacote cada peça se importa (AUR-007, auditoria da Codex, 10/12/2026) ─────────
// Os `modules` acima são os ARQUIVOS da emissão do tsc, e vários deles não são porta do pacote (`internal`, os
// `*-client`, os `vida-*`): até a 0.113.0 a superfície listava `AncoraDoSelo` e os hooks do `internal` ao lado do
// `Button`, e uma ferramenta não tinha como saber o que se importa e o que é detalhe interno. Agora a projeção sai do
// `exports` do `package.json` do próprio pacote e das declarações que cada porta reexporta (`export *`, `export {…}
// from`), sem lista escrita à mão: cada componente diz `entryPoints` (as portas que o exportam), o que não sai por
// porta nenhuma leva `internal: true`, e o membro composto (`Card.Header`, `RadioGroup.Item`) aparece em `members` do
// componente de que faz parte.
const PKG_DIR = path.dirname(DIST);
const pacote = JSON.parse(fs.readFileSync(path.join(PKG_DIR, "package.json"), "utf8"));
const semComentario = (txt) => txt.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/[^\n]*$/gm, "");
const moduloDe = (arquivo) => path.relative(DIST, arquivo).replace(/\\/g, "/").replace(/\.d\.ts$/, "");
const exportsLidos = new Map();

/** Os VALORES que um `.d.ts` exporta: nome público -> {modulo, nome} de onde ele foi declarado. Tipo não entra. */
function exportsDe(arquivo, pilha = new Set()) {
  if (exportsLidos.has(arquivo)) return exportsLidos.get(arquivo);
  if (pilha.has(arquivo) || !fs.existsSync(arquivo)) return new Map();
  pilha.add(arquivo);
  const src = semComentario(fs.readFileSync(arquivo, "utf8"));
  const alvoDe = (spec) => path.join(path.dirname(arquivo), spec.replace(/\.js$/, ".d.ts"));
  const modulo = moduloDe(arquivo);
  const DECL = /^(export\s+)?declare\s+(?:function|const|let|var|class|enum)\s+([A-Za-z_$][\w$]*)/gm;
  const locais = new Set();
  const out = new Map();
  for (const m of src.matchAll(DECL)) { locais.add(m[2]); if (m[1]) out.set(m[2], {modulo, nome: m[2]}); }
  const padrao = /^export\s+default\s+([A-Za-z_$][\w$]*)\s*;/m.exec(src);
  if (padrao && locais.has(padrao[1])) out.set("default", {modulo, nome: padrao[1]});
  // `export {a, b as c} from "./x.js"` e `export {a}` (de um `declare` sem export); `export type {…}` e `type a` ficam fora
  for (const m of src.matchAll(/^export\s+(type\s+)?\{([^}]*)\}\s*(?:from\s+"([^"]+)")?/gm)) {
    if (m[1]) continue;
    const origem = m[3] ? exportsDe(alvoDe(m[3]), pilha) : null;
    for (const parte of m[2].split(",").map((x) => x.trim()).filter(Boolean)) {
      const nomes = /^([\w$]+)(?:\s+as\s+([\w$]+))?$/.exec(parte);
      if (!nomes) continue;                      // `type X`
      const [, original, publico = original] = nomes;
      const achado = origem ? origem.get(original) : locais.has(original) ? {modulo, nome: original} : null;
      if (achado) out.set(publico, achado);
    }
  }
  // `export *` não leva o `default` e não passa por cima de um nome já exportado com nome
  for (const m of src.matchAll(/^export\s+\*\s+from\s+"([^"]+)"/gm))
    for (const [k, v] of exportsDe(alvoDe(m[1]), pilha)) if (k !== "default" && !out.has(k)) out.set(k, v);
  pilha.delete(arquivo);
  exportsLidos.set(arquivo, out);
  return out;
}

const portas = {};
for (const [spec, alvo] of Object.entries(pacote.exports ?? {})) {
  const tipos = typeof alvo === "object" ? alvo.types : null;
  if (!tipos || spec.includes("*")) continue;     // `./css`, `./json` e as portas com `*` (um ícone por arquivo)
  portas[spec === "." ? pacote.name : `${pacote.name}/${spec.slice(2)}`] = {arquivo: path.join(PKG_DIR, tipos), nomes: exportsDe(path.join(PKG_DIR, tipos))};
}
const portasDe = new Map();                       // "modulo#Nome" -> portas que o exportam
for (const [porta, {nomes}] of Object.entries(portas))
  for (const [publico, o] of nomes) {
    if (publico !== o.nome) continue;             // exportado com outro nome: é outra peça para quem importa
    const k = `${o.modulo}#${o.nome}`;
    if (!portasDe.has(k)) portasDe.set(k, []);
    portasDe.get(k).push(porta);
  }

/** Os membros compostos declarados num módulo: `namespace Card { export { CardHeader as Header } }` (web) e
 *  `const RadioGroup: typeof Raiz & { Item: typeof … }` (nativo). */
function membrosDe(mod) {
  const src = semComentario(fs.readFileSync(path.join(DIST, `${mod}.d.ts`), "utf8"));
  const out = {};
  for (const m of src.matchAll(/^export\s+declare\s+namespace\s+([A-Z][\w$]*)\s*\{/gm)) {
    const corpo = balanced(src, src.indexOf("{", m.index + m[0].length - 1), "{", "}");
    out[m[1]] = [...corpo.matchAll(/export\s*\{\s*[\w$]+\s+as\s+([\w$]+)\s*\}/g)].map((x) => x[1]);
  }
  for (const m of src.matchAll(/^export\s+declare\s+const\s+([A-Z][\w$]*)\s*:\s*typeof\s+[\w$]+\s*&\s*\{/gm)) {
    const corpo = balanced(src, src.indexOf("{", m.index + m[0].length - 1), "{", "}");
    out[m[1]] = parseMembers(corpo).map((p) => p.name);
  }
  return out;
}

const entryPoints = {};
const internos = {components: [], hooks: []};
for (const [porta, {arquivo, nomes}] of Object.entries(portas)) {
  const mod = moduloDe(arquivo);
  entryPoints[porta] = {module: modules[mod] ? mod : null, components: [], hooks: [], otherValues: 0};
}
for (const [mod, m] of Object.entries(modules)) {
  const membros = membrosDe(mod);
  m.entryPoint = Object.entries(portas).find(([, p]) => moduloDe(p.arquivo) === mod)?.[0] ?? null;
  for (const c of m.components) {
    const lista = portasDe.get(`${mod}#${c.name}`) ?? [];
    c.entryPoints = lista;
    if (!lista.length) { c.internal = true; internos.components.push(`${mod}#${c.name}`); }
    if (membros[c.name]?.length) c.members = membros[c.name];
    for (const porta of lista) entryPoints[porta].components.push(c.name);
  }
  for (const h of m.hooks) {
    const lista = portasDe.get(`${mod}#${h}`) ?? [];
    if (!lista.length) internos.hooks.push(`${mod}#${h}`);
    for (const porta of lista) entryPoints[porta].hooks.push(h);
  }
}
for (const [porta, {nomes}] of Object.entries(portas)) {
  const e = entryPoints[porta];
  e.components = [...new Set(e.components)].sort((a, b) => a.localeCompare(b));
  e.hooks = [...new Set(e.hooks)].sort((a, b) => a.localeCompare(b));
  e.otherValues = [...nomes.keys()].filter((n) => n !== "default" && !e.components.includes(n) && !e.hooks.includes(n)).length;
}

const allComponents = Object.entries(modules).flatMap(([mod, m]) =>
  m.components.map((c) => ({...c, module: mod})));

// OS NOMES DOS CAMPOS SÃO EM INGLÊS (item 75, 30/12/2026): o arquivo vai ao npm, e a 1.0 congela nome de campo.
const out = {
  _generated: "node scripts/build-api-surface.mjs — read from the declarations the TypeScript compiler emits, not from " +
    "the component records. Do not edit it by hand.",
  _rule: "When this file and a component record disagree, this file wins: it comes from the compiler.",
  schemaVersion: "1.0",
  totals: {
    modules: Object.keys(modules).length,
    components: allComponents.length,
    hooks: Object.values(modules).flatMap((m) => m.hooks).length,
    literalAliases: Object.values(aliases).filter((a) => a.union).length,
    distinctProps: new Set(allComponents.flatMap((c) => c.props.map((p) => p.name))).size,
    publicComponents: allComponents.filter((c) => !c.internal).length,
    internalComponents: internos.components.length,
    internalHooks: internos.hooks.length,
  },
  _projection: "entryPoints: what each entry point of package.json exports (the import that works). internal: what no " +
    "entry point exports — an implementation detail, outside the contract. On a component, entryPoints says where it is " +
    "imported from, and members lists its compound members (Card.Header).",
  entryPoints,
  internal: internos,
  aliases,
  modules,
};

// Sem data no arquivo, de propósito: um carimbo de "gerado em" mudaria o conteúdo a cada
// execução e a trava de árvore suja da CI acusaria diferença todo dia, sem defeito nenhum.
fs.writeFileSync(path.join(ROOT, "packages/contracts", SAIDA),
                 JSON.stringify(out, null, 2) + "\n");
console.log(`build-api-surface: ${out.totals.components} componentes, ${out.totals.modules} módulos, ` +
  `${out.totals.hooks} hooks, ${out.totals.distinctProps} nomes de prop distintos ` +
  `-> packages/contracts/${SAIDA}`);

// ── AS LISTAS DO CONTRATO SAEM DAS PEÇAS (item 75, 30/12/2026) ─────────────────────────────────────────────────────────
// `componentRules` era escrito à mão e envelheceu calado: dizia 5 variantes do `Button` (são 15) e citava 9 peças que não
// existem — e é o arquivo que um assistente de IA lê. Agora sai das fichas, que o check 14 do validador já confronta com o
// compilador (`variants` e `sizes`), e os pontos de quebra saem dos tokens. Só na rodada da web, para rodar uma vez.
if (!NATIVO) {
  const arqContrato = path.join(ROOT, "packages/contracts/aurea.contract.json");
  const dirFichas = path.join(ROOT, "packages/contracts/registry");
  const lerJson = (arq) => JSON.parse(fs.readFileSync(arq, "utf8"));
  const contrato = lerJson(arqContrato);

  const regras = {};
  for (const arq of fs.readdirSync(dirFichas).filter((f) => f.endsWith(".json")).sort()) {
    const ficha = lerJson(path.join(dirFichas, arq));
    // gancho não é peça, e o nome antigo (`Topbar`) não se ensina: quem o substitui está na lista
    if (ficha.kind === "hook" || ficha.maturity === "Deprecated") continue;
    const regra = {
      category: ficha.category,
      platforms: Object.entries(ficha.platforms).filter(([, s]) => s === "stable" || s === "supported").map(([p]) => p),
    };
    // `variantProp`/`sizeProp`: a prop que leva a escala quando não é `variant`/`size` (o `side` do `Drawer`)
    for (const [campo, prop] of [["variants", "variantProp"], ["sizes", "sizeProp"]]) {
      if (!ficha[campo]?.length) continue;
      regra[campo] = ficha[campo];
      if (ficha[prop]) regra[prop] = ficha[prop];
    }
    if (ficha.states?.length) regra.states = ficha.states;
    regras[ficha.name] = regra;
  }
  contrato.componentRules = regras;

  const base = lerJson(path.join(ROOT, "packages/tokens/src/aurea.tokens.json")).base;
  contrato.breakpoints = Object.fromEntries(Object.entries(base)
    .filter(([nome]) => nome.startsWith("breakpoint-"))
    .map(([nome, t]) => [nome.slice("breakpoint-".length), t.$value.value]));

  fs.writeFileSync(arqContrato, JSON.stringify(contrato, null, 2) + "\n");
  console.log(`build-api-surface: ${Object.keys(regras).length} peças -> packages/contracts/aurea.contract.json (componentRules)`);
}
