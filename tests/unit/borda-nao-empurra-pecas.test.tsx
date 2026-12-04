// A BORDA NÃO EMPURRA, AS OUTRAS PEÇAS (lote 145, 03/12/2026). O lote 126 (0.91.0) consertou o campo e o menu: a borda
// transparente do "sem linha" (ADR-0072) somava 1 ao recheio. A mesma conta sobrava no botão (17 no lugar de 16), no cartão
// (21/17), na janela (25), no aviso (13/17), na dica (9), nas barras (5 e 9/17) e em mais 30 peças da web e 10 do nativo.
// A borda fica — o foco (ADR-0059), o erro (ADR-0094) e o alto contraste do Windows pintam nela —, e o recheio a desconta.
//
// Este arquivo lê o CÓDIGO (web e nativo). A medida no navegador é a de `tests/visual/borda-nao-empurra-pecas.spec.ts`.
// Provado contra o defeito: com o `aurea.css` e o nativo da 0.108.0, cada `it` reprova.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Badge, Button, Card, Header, Image, Text, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";

const css = readFileSync(join(__dirname, "../../packages/core/src/aurea.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const linhas = css.split("\n");
// A declaração de uma regra: a linha que começa pelo seletor exato e declara a propriedade.
const decl = (seletor: string, prop: string) => {
  const re = new RegExp(`[{;]\\s*${prop}:([^;]+);`);
  const achadas = linhas.filter((l) => l.startsWith(seletor + " {") && re.test(l));
  if (achadas.length !== 1) throw new Error(`"${seletor}" · ${prop}: ${achadas.length} linhas`);
  return achadas[0].match(re)![1].trim();
};
const DESCONTA = "- var(--border-width)";
// Os lados de um `padding`, divididos no nível de cima (o espaço dentro de `calc()` não divide).
const partes = (v: string) => {
  const out: string[] = []; let fundo = 0, atual = "";
  for (const ch of v) {
    if (ch === "(") fundo++;
    if (ch === ")") fundo--;
    if (ch === " " && fundo === 0) { if (atual) out.push(atual); atual = ""; } else atual += ch;
  }
  if (atual) out.push(atual);
  return out;
};

describe("web: o recheio desconta a borda transparente", () => {
  const CASOS: Array<[string, string]> = [
    [".btn,.toast-anchored", "padding-inline"], [".toast-anchored", "padding-block"],
    [".card", "padding"], [".card:has(> .nav-list)", "padding"], [".demo", "padding"], [".dialog", "padding"],
    [".toast", "padding"], [".tooltip", "padding"], [".banner", "padding"], [".content", "padding"],
    [".sidebar", "padding"], [".sidebar-collapsed", "padding-inline"],
    [".topbar-floating", "padding"], [".topbar-pill", "padding"], [".bottom-nav", "padding"],
    [".pagination-link", "padding-inline"], [".pagination-link-nav", "padding-inline"],
    [".calendar", "padding"], [".qrcode", "padding"], [".code-block", "padding"],
    [".code-block-wrap.code-block-file > .code-block", "padding"],
    [".log-stream", "padding"], [".prose pre", "padding"], [".sortable-item", "padding"], [".block-item", "padding"],
    [".icon-tile", "padding"], [".image-frame-phone", "padding"], [".file-item", "padding"], [".dropzone", "padding"],
    [".file-conflict", "padding"], [".file-receipt", "padding"], [".agent-cap", "padding"], [".task-item", "padding"],
    [".health-cell", "padding"], [".memory-entry", "padding"], [".agent-message", "padding"],
    [".graph-node-body", "padding"], [".graph-edge-group", "padding"], [".graph-controls", "padding"], [".graph-legend", "padding"],
  ];
  for (const [sel, prop] of CASOS) {
    it(`${sel} · ${prop}`, () => {
      // Cada lado que não é zero desconta a borda (o `0` de cima e de baixo da linha do mapa fica 0).
      const lados = partes(decl(sel, prop)).filter((x) => x !== "0");
      expect(lados.length).toBeGreaterThan(0);
      for (const x of lados) expect(x.startsWith("calc(") && x.endsWith(`${DESCONTA})`)).toBe(true);
    });
  }
  it("a gaveta desconta só no lado que tem a borda", () => {
    expect(decl(".drawer-right", "padding-left")).toBe(`calc(var(--space-6) ${DESCONTA})`);
    expect(decl(".drawer-left", "padding-right")).toBe(`calc(var(--space-6) ${DESCONTA})`);
    expect(decl(".drawer-bottom", "padding-top")).toBe(`calc(var(--space-6) ${DESCONTA})`);
    expect(decl(".drawer-top", "padding-block")).toBe(`calc(var(--space-6) + env(safe-area-inset-top,0px)) calc(var(--space-2) ${DESCONTA})`);
  });
  it("a lateral encostada desconta só no lado de dentro", () => {
    expect(decl(".sidebar-flush", "padding-inline-end")).toBe(`calc(var(--space-1) ${DESCONTA})`);
    expect(decl(".sidebar-flush.sidebar-right", "padding-inline")).toBe(`calc(var(--space-1) ${DESCONTA}) var(--space-1)`);
    expect(decl(".sidebar-flush.sidebar-collapsed", "padding-inline")).toBe(`var(--space-2) calc(var(--space-2) ${DESCONTA})`);
  });
  it("a foto do topo do cartão continua encostada na borda por dentro", () => {
    expect(decl(".card:not(.card-horizontal) > .card-media:first-child", "margin"))
      .toBe(`calc((var(--card-pad) ${DESCONTA}) * -1) calc((var(--card-pad) ${DESCONTA}) * -1) var(--card-pad)`);
    expect(decl(".card.card-accent:not(.card-horizontal) > .card-media:first-child", "margin-block-start")).toBe("calc(var(--card-pad) * -1)");
  });
});

const t = resolverTokens("light", "comfortable");
const Glifo = () => null;
const ICONES = criarRegistroDeIcones({"plus": Glifo as never, "list": Glifo as never});
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, number>;
const montar = (no: React.ReactNode) => { __limpar(); return render(<AureaProvider theme="light" icons={ICONES}>{no}</AureaProvider>); };
const porId = (id: string) => plano(__instancias("View").filter((p) => p.testID === id).at(-1)!.style);
// Onde o conteúdo começa, contado da beirada de fora: a borda mais o recheio daquele lado.
const lado = (e: Record<string, number>, eixo: "Horizontal" | "Vertical") =>
  (e[`padding${eixo}`] ?? e.padding) + (e.borderWidth ?? 0);

describe("nativo: o conteúdo começa a distância do token, contando a borda", () => {
  it("Button: recheio + borda = o recheio do tamanho (16 no md)", () => {
    montar(<Button testID="b">Salvar</Button>);
    const e = __instancias("View").map((p) => plano(p.style)).find((x) => x.paddingHorizontal !== undefined && "height" in x)!;
    expect(e.borderWidth).toBe(t.size.borderWidth);
    expect(e.paddingHorizontal + e.borderWidth).toBe(16);
  });
  it("Card: recheio + borda = cardPad", () => {
    montar(<Card testID="c"><Text>Caixa</Text></Card>);
    expect(lado(porId("c"), "Horizontal")).toBe(t.size.cardPad);
  });
  it("Badge: recheio + borda = 4 × 12 no md e 2 × 8 no sm", () => {
    montar(<Badge testID="s">Em dia</Badge>);
    const md = porId("s");
    expect([lado(md, "Vertical"), lado(md, "Horizontal")]).toEqual([t.size.space1, t.size.space3]);
    montar(<Badge testID="s" size="sm">Em dia</Badge>);
    const sm = porId("s");
    expect([lado(sm, "Vertical"), lado(sm, "Horizontal")]).toEqual([t.size.space05, t.size.space2]);
  });
  it("Header floating e pill: recheio + borda = o token", () => {
    montar(<Header testID="h" variant="floating" title="Início" />);
    const f = porId("h");
    expect([lado(f, "Vertical"), lado(f, "Horizontal")]).toEqual([t.size.space2, t.size.space4]);
    montar(<Header testID="h" variant="pill" title="Início" />);
    expect(lado(porId("h"), "Horizontal")).toBe(t.size.space2);
  });
  it("Image frame=phone: recheio + borda = 8", () => {
    montar(<Image testID="m" source={{uri: "a.png"}} alt="Tela" frame="phone" style={{width: 200}} />);
    const m = plano(__instancias("View").find((p) => p.testID === "m")!.style);
    expect(m.padding + m.borderWidth).toBe(t.size.space2);
  });
});
