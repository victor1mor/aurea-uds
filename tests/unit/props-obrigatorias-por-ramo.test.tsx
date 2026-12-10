// AUR-014 (auditoria da Codex, 10/12/2026): a tabela de props do `Card` do nativo marcava `variant`, `action`, `onPress` e
// `accessibilityLabel` com `*` (obrigatória). O `CardProps` é uma união de três formas (`CardDaMarca | CardComum |
// CardTocavel`), e o TypeScript aceita o cartão comum sem nenhuma das quatro: `action` só é exigida com `variant="brand"`,
// e `accessibilityLabel` só com `onPress`.
//
// A causa estava no leitor de tipos (`scripts/build-api-surface.mjs`, `somarRamos`): ao somar as formas, a prop ficava
// obrigatória se fosse obrigatória em QUALQUER uma. Pelo TypeScript, ela é obrigatória sempre só quando é obrigatória em
// TODAS. A obrigatória em parte das formas agora sai como opcional, com `requiredInSomeForms: true`, e a página diz isso
// na descrição, sem o `*`.
//
// A prova lê o que é gerado e publicado: as duas superfícies (`packages/contracts/api-surface*.json`) e a página montada.
import {readFileSync} from "node:fs";
import {join} from "node:path";

const RAIZ = join(__dirname, "../..");
type Prop = {name: string, optional: boolean, requiredInSomeForms?: boolean};
type Comp = {name: string, props: Prop[]};
const ler = (p: string) => readFileSync(join(RAIZ, p), "utf8");
const componente = (arquivo: string, nome: string, modulo?: string): Comp => {
  const s = JSON.parse(ler(`packages/contracts/${arquivo}`));
  const achados = Object.entries(s.modules as Record<string, {components?: Comp[]}>)
    .filter(([m]) => !modulo || m === modulo).flatMap(([, v]) => v.components ?? []).filter(c => c.name === nome);
  expect(achados).toHaveLength(1);
  return achados[0];
};
const prop = (c: Comp, nome: string) => {
  const p = c.props.find(x => x.name === nome);
  if (!p) throw new Error(`${c.name}.${nome} não está na superfície`);
  return p;
};
/** "sempre", "em parte das formas" ou "nunca", como a superfície diz. */
const obrigatoria = (p: Prop) => !p.optional ? "sempre" : p.requiredInSomeForms ? "em parte das formas" : "nunca";

describe("AUR-014 — prop obrigatória só numa das formas do tipo não sai como obrigatória sempre", () => {
  test("Card do nativo: as quatro são obrigatórias só em parte das formas; children e lift, nunca", () => {
    const card = componente("api-surface-native.json", "Card", "layout");
    for (const nome of ["variant", "action", "onPress", "accessibilityLabel"]) expect([nome, obrigatoria(prop(card, nome))]).toEqual([nome, "em parte das formas"]);
    for (const nome of ["children", "lift", "disabled", "accent"]) expect([nome, obrigatoria(prop(card, nome))]).toEqual([nome, "nunca"]);
  });

  test("Card da web: variant, render e action dependem da forma", () => {
    const card = componente("api-surface.json", "Card", "markup");
    for (const nome of ["variant", "render", "action"]) expect([nome, obrigatoria(prop(card, nome))]).toEqual([nome, "em parte das formas"]);
  });

  test("a obrigatória em TODAS as formas continua obrigatória (o label do IconButton, nos dois alvos)", () => {
    expect(obrigatoria(prop(componente("api-surface.json", "IconButton"), "label"))).toBe("sempre");
    expect(obrigatoria(prop(componente("api-surface-native.json", "IconButton"), "label"))).toBe("sempre");
    // `icon` ou `name`: um dos dois — cada um sozinho, só numa forma.
    const nativo = componente("api-surface-native.json", "IconButton");
    expect([obrigatoria(prop(nativo, "icon")), obrigatoria(prop(nativo, "name"))]).toEqual(["em parte das formas", "em parte das formas"]);
  });

  test("a união direto no parâmetro (ColorSwatch, Slider) e a de alias com blocos (Toggle) seguem a mesma regra", () => {
    const swatch = componente("api-surface.json", "ColorSwatch");
    expect(obrigatoria(prop(swatch, "options"))).toBe("em parte das formas");
    const toggle = componente("api-surface.json", "Toggle");
    expect([obrigatoria(prop(toggle, "children")), obrigatoria(prop(toggle, "label"))]).toEqual(["em parte das formas", "em parte das formas"]);
  });

  test("a página montada do Card do nativo: sem * nas quatro, e a descrição diz que dependem da forma", () => {
    const html = ler("apps/catalog/native-card.html");
    // a primeira célula de cada linha da tabela de props, como sai no HTML do servidor
    const nomes = [...html.matchAll(/<code>(variant|action|onPress|accessibilityLabel|children)( \*)?<\/code>/g)].map(m => m[1] + (m[2] ?? ""));
    expect(new Set(nomes)).toEqual(new Set(["variant", "action", "onPress", "accessibilityLabel", "children"]));
    expect(html).not.toMatch(/<code>(variant|action|onPress|accessibilityLabel) \*<\/code>/);
    expect(html.match(/Required in some forms of the props, not always\./g)?.length ?? 0).toBeGreaterThanOrEqual(4);
  });
});
