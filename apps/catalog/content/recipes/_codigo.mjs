// O CÓDIGO DAS TELAS DE OPERAÇÃO sai do MESMO desenho (31/12/2026, leva 8, item 60): a árvore que a página desenha é
// escrita como JSX. Quem copia leva as mesmas peças, os mesmos textos e os mesmos botões, e o código não se separa do
// desenho, porque não há uma segunda cópia para envelhecer. `tests/unit/site-codigo-das-telas.test.tsx` compila o código
// copiado e compara o que ele desenha com o desenho, tela por tela.
//
// Como: as peças da Aurea (e do gráfico) são reconhecidas pela própria referência da função; as peças da moldura
// (`Tela`, `Grupo`, `Numero`, `Propriedades`) não saem do site, então são abertas no que elas desenham. A folha da moldura
// (`site-b/css/recipe.css`) também não vai com quem copia: as regras vão junto, num `<style>`, com nomes em inglês.
// O `_` no começo: não é uma receita, e a pasta `blocks/` carrega todo `.mjs` como bloco.
import {Fragment, isValidElement} from "react";
import * as A from "../../../../packages/react/dist/index.js";
import {Chart} from "../../../../packages/react/dist/chart.js";
import {DataGrid} from "../../../../packages/react/dist/data-grid.js";
import {DependencyGraph} from "../../../../packages/react/dist/graph.js";
import {Area, AreaChart, CartesianGrid, XAxis} from "recharts";
import {Grupo, Numero, Tela} from "./_tela.mjs";

const PORTAS = [
  ["@aurea-uds/react", A],
  ["@aurea-uds/react/chart", {Chart}],
  ["@aurea-uds/react/data-grid", {DataGrid}],
  ["@aurea-uds/react/graph", {DependencyGraph}],
  ["recharts", {Area, AreaChart, CartesianGrid, XAxis}],
];
const NOMES = new Map();
for (const [porta, modulo] of PORTAS) for (const [nome, peca] of Object.entries(modulo))
  if (/^[A-Z]/.test(nome) && (typeof peca === "function" || peca?.$$typeof) && !NOMES.has(peca)) NOMES.set(peca, {porta, nome});
const MOLDURA = new Set([Tela, Grupo, Numero]);

// Os nomes das classes da moldura, em inglês no código que se copia.
export const CLASSES = {"rcp-tela": "screen", "rcp-tela-corpo": "screen-body", "rcp-tela-principal": "screen-main",
  "rcp-tela-lado": "screen-side", "rcp-tela-divisao": "screen-divider"};

// As mesmas regras de `site-b/css/recipe.css` (o teste compara as duas).
export const CSS_DA_TELA = `.screen { container: screen / inline-size; }
.screen-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }
.screen-body:has(> .screen-side) { grid-template-columns: minmax(0, 1fr) var(--border-width) minmax(0, calc(var(--space-24) * 2 + var(--space-12))); }
.screen-main, .screen-side { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); min-inline-size: 0; }
.screen-divider { align-self: stretch; background: var(--border); }
@container screen (width <= 46rem) {
  .screen-body:has(> .screen-side) { grid-template-columns: minmax(0, 1fr); }
  .screen-divider { block-size: var(--border-width); }
}`;

const RECUO = "  ";
const recuar = (linhas, n = 1) => linhas.map(l => l ? RECUO.repeat(n) + l : l);
const LARGURA = 100;

// Um valor JavaScript (o conteúdo de `{…}`), em uma ou várias linhas.
function valor(v, usos) {
  if (typeof v === "string") return [JSON.stringify(v)];
  if (typeof v === "function") return ["() => {}"];
  if (v === null || typeof v !== "object") return [String(v)];
  if (isValidElement(v)) { const l = no(v, usos); return l.length === 1 ? l : ["(", ...recuar(l), ")"]; }
  const lista = Array.isArray(v);
  const itens = (lista ? v.map(x => ["", x]) : Object.entries(v).filter(([, x]) => x !== undefined))
    .map(([k, x]) => {
      const l = valor(x, usos);
      if (lista) return l;
      const chave = /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k);
      return [`${chave}: ${l[0]}`, ...l.slice(1)];
    });
  const [abre, fecha] = lista ? ["[", "]"] : ["{", "}"];
  if (itens.every(i => i.length === 1)) {
    const uma = abre + itens.map(i => i[0]).join(", ") + fecha;
    if (uma.length <= LARGURA - 30) return [uma];
  }
  return [abre, ...itens.flatMap(i => recuar([...i.slice(0, -1), `${i.at(-1)},`])), fecha];
}

function atributo(nome, v, usos) {
  if (v === true) return [nome];
  if (typeof v === "string" && !/["\\\n]|&\w+;/.test(v)) return [`${nome}="${v}"`];
  const l = valor(v, usos);
  // O CSS de variável própria (`--media-h`) só passa no TypeScript com o tipo dito.
  if (nome === "style" && Object.keys(v).some(k => k.startsWith("--"))) { usos.tipos.add("CSSProperties"); l[l.length - 1] += " as CSSProperties"; }
  return [`${nome}={${l[0]}`, ...l.slice(1)].map((x, i, t) => i === t.length - 1 ? `${x}}` : x);
}

const texto = t => /[<>{}&]|^\s|\s$|\n/.test(t) ? `{${JSON.stringify(t)}}` : t;

// Um nó da árvore, como linhas de JSX.
function no(elemento, usos) {
  if (elemento === null || elemento === undefined || typeof elemento === "boolean") return [];
  if (Array.isArray(elemento)) return elemento.flatMap(e => no(e, usos));
  if (typeof elemento === "string" || typeof elemento === "number") return [`{${JSON.stringify(elemento)}}`];
  const {type, props} = elemento;
  if (type === Fragment) return no(props.children, usos);
  if (MOLDURA.has(type)) return no(type(props), usos);
  let tag = type;
  if (typeof type !== "string") {
    const peca = NOMES.get(type);
    if (!peca) throw new Error(`_codigo.mjs: peça sem porta no desenho: ${type?.displayName || type?.name || String(type)}`);
    if (!usos.pecas.has(peca.porta)) usos.pecas.set(peca.porta, new Set());
    usos.pecas.get(peca.porta).add(peca.nome);
    tag = peca.nome;
  }
  // O estilo só com valores indefinidos (`{fontWeight: undefined}`) não desenha nada e não vai no código.
  const vazio = (k, v) => k === "style" && Object.values(v).every(x => x === undefined);
  const attrs = Object.entries(props).filter(([k, v]) => k !== "children" && v !== undefined && !vazio(k, v)).map(([k, v]) =>
    atributo(k, k === "className" ? v.split(" ").map(c => CLASSES[c] || c).join(" ") : v, usos));
  const filhos = [props.children].flat(Infinity).filter(f => f !== null && f !== undefined && typeof f !== "boolean");
  const emLinha = attrs.every(a => a.length === 1) ? [tag, ...attrs.map(a => a[0])].join(" ") : null;
  const abre = emLinha && emLinha.length <= LARGURA - 16 ? [`<${emLinha}`] : [`<${tag}`, ...attrs.flatMap(a => recuar(a))];
  const fecha = sufixo => abre.length === 1 ? [`${abre[0]}${sufixo}`] : [...abre, sufixo.trim()];
  if (!filhos.length) return fecha(" />");
  const cabeca = fecha(">");
  if (filhos.length === 1 && typeof filhos[0] === "string") {
    const uma = `${cabeca[0]}${texto(filhos[0])}</${tag}>`;
    if (cabeca.length === 1 && uma.length <= LARGURA) return [uma];
    return [...cabeca, `${RECUO}${texto(filhos[0])}`, `</${tag}>`];
  }
  const dentro = filhos.flatMap(f => isValidElement(f) || Array.isArray(f) ? no(f, usos) : [`{${JSON.stringify(f)}}`]);
  return [...cabeca, ...recuar(dentro), `</${tag}>`];
}

// O arquivo inteiro que se copia: os imports, o comentário da tela, a folha da moldura e o componente. `pecas` são os nomes
// das peças usadas, para o "Built with" e o import curto da página.
export function codigoDaTela(nome, desenho, comentario) {
  const usos = {pecas: new Map(), tipos: new Set()};
  const corpo = no(desenho, usos);
  const imports = PORTAS.filter(([porta]) => usos.pecas.has(porta))
    .map(([porta]) => `import {${[...usos.pecas.get(porta)].sort().join(", ")}} from "${porta}";`);
  if (usos.tipos.size) imports.push(`import type {${[...usos.tipos].join(", ")}} from "react";`);
  const code = [...imports, "",
    ...comentario.split("\n").map(l => `// ${l}`),
    "const screenCss = `",
    CSS_DA_TELA,
    "`;",
    "",
    `export function ${nome}() {`,
    "  return (",
    "    <>",
    "      <style>{screenCss}</style>",
    ...recuar(corpo, 3),
    "    </>",
    "  );",
    "}"].join("\n");
  const pecas = PORTAS.filter(([porta]) => porta.startsWith("@aurea-uds/")).flatMap(([porta]) => [...usos.pecas.get(porta) || []]);
  return {code, pecas};
}
