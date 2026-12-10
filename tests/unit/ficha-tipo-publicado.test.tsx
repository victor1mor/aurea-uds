// AUR-011 (auditoria da Codex, 10/12/2026): a ficha do `ColorArea` mostrava `xChannel` e `yChannel` como `ColorChannel`,
// que inclui `alpha`; as declarações publicadas aceitam só `Exclude<ColorChannel, "alpha">`. Quem lia a tabela de props
// tentava `xChannel="alpha"` e o compilador recusava.
//
// O check 26 do `validate.py` já cobra os EIXOS (`variants`, `sizes`, `axes`) contra o tipo, mas não o texto da coluna
// "type" da tabela de props. Esta prova cobra: para toda prop da ficha cujo tipo escrito é uma lista fechada — um alias
// com união literal (`ColorChannel`), uma união literal escrita (`"hsb" | "hsl"`) ou um `Exclude<Alias, "…">` —, todo
// valor que a ficha mostra tem de ser aceito pelo tipo que o tsc emitiu (`packages/contracts/api-surface.json`, lido da
// emissão das declarações publicadas).
//
// A ficha pode mostrar MENOS do que o tipo aceita: o `BottomNav` mostra só `"floating" | "edge"` e diz na descrição que os
// nomes antigos (marcados para sair) continuam aceitos. Mostrar MAIS é o defeito: é prometer um valor que não compila.
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";

const RAIZ = join(__dirname, "../..");
type Prop = {name: string, type?: string, values?: string[] | null};
type Superficie = {aliases: Record<string, {union: string[] | null}>, modules: Record<string, {components?: {name: string, props: Prop[]}[]}>};
const superficie: Superficie = JSON.parse(readFileSync(join(RAIZ, "packages/contracts/api-surface.json"), "utf8"));

const literais = (texto: string) => [...texto.matchAll(/"([^"]*)"/g)].map(m => m[1]);

/** Os valores que o TEXTO de tipo de uma ficha promete, ou `null` quando ele não é uma lista fechada que se saiba ler. */
export function valoresDoTexto(tipo: string, aliases: Superficie["aliases"]): string[] | null {
  const t = tipo.replace(/^undefined \| /, "").trim();
  if (aliases[t]?.union) return aliases[t].union;
  if (/^("[^"]*"\s*\|\s*)*"[^"]*"$/.test(t)) return literais(t);
  const ex = /^Exclude<(\w+),\s*(.+)>$/.exec(t);
  if (ex && aliases[ex[1]]?.union) {
    const fora = new Set(literais(ex[2]));
    return aliases[ex[1]].union!.filter(v => !fora.has(v));
  }
  return null;
}

/** Cada prop de ficha que promete um valor que o tipo publicado recusa. */
export function promessasSemTipo(fichas: {name: string, props?: Prop[]}[], s: Superficie) {
  const tipos = new Map<string, Map<string, Prop>>();
  for (const m of Object.values(s.modules)) for (const c of m.components ?? []) tipos.set(c.name, new Map(c.props.map(p => [p.name, p])));
  const lidas: string[] = [];
  const erros: string[] = [];
  for (const f of fichas) {
    const doTipo = tipos.get(f.name);
    if (!doTipo) continue;
    for (const p of f.props ?? []) {
      const aceitos = doTipo.get(p.name)?.values;
      const prometidos = valoresDoTexto(p.type ?? "", s.aliases);
      if (!aceitos || !prometidos) continue;
      lidas.push(`${f.name}.${p.name}`);
      const sobra = prometidos.filter(v => !aceitos.includes(v));
      if (sobra.length) erros.push(`${f.name}.${p.name}: a ficha diz "${p.type}", e o tipo publicado recusa ${sobra.join(", ")}`);
    }
  }
  return {lidas, erros};
}

const fichas = readdirSync(join(RAIZ, "packages/contracts/registry")).filter(f => f.endsWith(".json"))
  .map(f => JSON.parse(readFileSync(join(RAIZ, "packages/contracts/registry", f), "utf8")));

describe("AUR-011 — a tabela de props da ficha não promete valor que o tipo publicado recusa", () => {
  test("controle: a leitura acha o canal a mais e aceita a exclusão escrita", () => {
    const s: Superficie = {aliases: {Canal: {union: ["hue", "alpha"]}},
      modules: {m: {components: [{name: "X", props: [{name: "c", values: ["hue"]}]}]}}};
    expect(promessasSemTipo([{name: "X", props: [{name: "c", type: "Canal"}]}], s).erros).toHaveLength(1);
    expect(promessasSemTipo([{name: "X", props: [{name: "c", type: "Exclude<Canal, \"alpha\">"}]}], s).erros).toEqual([]);
    expect(valoresDoTexto("\"a\" | \"b\"", {})).toEqual(["a", "b"]);
  });

  test("toda ficha: nenhum valor prometido fora do tipo", () => {
    const {lidas, erros} = promessasSemTipo(fichas, superficie);
    // Com a leitura errada, zero props passariam caladas: são 150 lidas na 0.113.0.
    expect(lidas.length).toBeGreaterThan(140);
    expect(erros).toEqual([]);
  });

  test("ColorArea: os dois canais aparecem sem o alpha, como no tipo", () => {
    const ficha = fichas.find(f => f.name === "ColorArea");
    for (const nome of ["xChannel", "yChannel"]) {
      const p = ficha.props.find((x: Prop) => x.name === nome);
      expect(valoresDoTexto(p.type, superficie.aliases)).not.toContain("alpha");
      expect(lidas(nome)).toContain(nome);
    }
    function lidas(nome: string) { return promessasSemTipo([ficha], superficie).lidas.map(l => l.split(".")[1]).filter(n => n === nome); }
  });
});
