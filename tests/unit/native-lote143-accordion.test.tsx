// O LOTE 143 (03/12/2026), a paridade web → nativo: o `Accordion` do nativo ganha o que só a web tinha, com os mesmos nomes
// (`packages/native/src/exibicao.tsx`):
//   · `indicator="plus"` — o "+" numa bolinha de 32, a cor do texto a 10%; aberto, gira 45° e vai ao amarelo (o
//     `.accordion-plus` da web), no `durationBase` e no `easeStandard`;
//   · `size="lg"` — a linha de 60, 14 entre o título e o desenho, 22 antes e 16 depois, o título seminegrito; a resposta 22
//     dos lados e 20 embaixo (o `.accordion-lg`);
//   · `orientation="horizontal"` — o acordeão de lado: cartões em pé de 104, o aberto toma o resto (o `flexGrow` em duas
//     vezes o `durationSlow`, na curva `easeEmphasized`), sempre um aberto, o aberto não fecha; estreito, a pilha de cartões.
// Provado contra o defeito: com o `exibicao.tsx` de antes do lote, cada bloco reprova (as três props eram ignoradas).
import {render, act} from "@testing-library/react";
import {beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {
  StyleSheet, __configsDeAnimacao, __definirLargura, __definirReduceMotion, __instancias,
} from "./native-stubs/react-native";
import {AureaProvider, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";
import {Accordion} from "../../packages/native/src/exibicao.js";
import {preenchimento} from "../../packages/native/src/estilos.js";

const t = resolverTokens("dark", "comfortable");
type P = Record<string, unknown>;
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as P;
const ultimo = (nome: string, f: (p: P) => boolean = () => true): P => {
  const l = __instancias(nome).filter(f);
  if (!l.length) throw new Error(`nenhum ${nome} desenhado`);
  return l[l.length - 1];
};
const porId = (nome: string, id: string) => ultimo(nome, (p) => p.testID === id);
const texto = (conteudo: string) => plano(ultimo("Text", (p) => p.children === conteudo).style);
const valor = (v: unknown) => (v as {valor: number}).valor;
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const tocar = (id: string) => act(() => { (porId("Pressable", id).onPress as () => void)(); });

let icones: Array<{nome: string; color?: string}> = [];
const desenho = (nome: string) => (p: {color?: string}) => { icones.push({nome, color: p.color}); return null; };
const ICONES = criarRegistroDeIcones({"caret-down": desenho("caret-down") as never, plus: desenho("plus") as never});
const FONTES = {ui: {"400": "Ui400", "500": "Ui500", "600": "Ui600", "700": "Ui700"}, code: {}};
const Envolve = ({children}: {children: React.ReactNode}) =>
  <AureaProvider icons={ICONES} fontFamilies={FONTES}>{children}</AureaProvider>;
const montar = (no: React.ReactNode) => render(<Envolve>{no}</Envolve>);

const ITENS = [
  {id: "a", title: "Pergunta A", content: "Resposta A"},
  {id: "b", title: "Pergunta B", content: "Resposta B"},
  {id: "c", title: "Pergunta C", content: "Resposta C", disabled: true},
];

beforeEach(() => { icones = []; });

describe("Accordion · indicator=\"plus\"", () => {
  it("a bolinha de 32, redonda, do cinza (o texto a 10%) ao amarelo, girando 45°", () => {
    montar(<Accordion testID="acc" indicator="plus" items={ITENS} />);
    const m = ultimo("Animated.View", (p) => p.testID === "aurea-accordion-mais");
    const e = plano(m.style);
    expect([e.width, e.height]).toEqual([t.size.space8, t.size.space8]);
    expect([e.width, e.borderRadius]).toEqual([32, t.size.radiusFull]);
    expect((e.backgroundColor as {__interpolado: string[]}).__interpolado).toEqual([preenchimento(t, 2), t.color.primary]);
    const giro = (e.transform as Array<{rotate: {__interpolado: string[]}}>)[0].rotate.__interpolado;
    expect(giro).toEqual(["0deg", "45deg"]);
    expect(icones.some((i) => i.nome === "plus" && i.color === t.color.foreground)).toBe(true);
    expect(icones.some((i) => i.nome === "caret-down")).toBe(false);
  });

  it("aberto, o \"+\" na letra do botão; a troca no `durationBase`, fora do motor nativo (a cor anima)", async () => {
    montar(<Accordion testID="acc" indicator="plus" items={ITENS} />);
    await assentar();
    icones = [];
    tocar("acc-a");
    await assentar();
    expect(icones.some((i) => i.nome === "plus" && i.color === t.color.primaryForeground)).toBe(true);
    const c = __configsDeAnimacao().find((x) => x.duration === t.size.durationBase);
    expect(c).toMatchObject({toValue: 1, useNativeDriver: false});
  });

  it("com menos movimento, o \"+\" salta", async () => {
    __definirReduceMotion(true);
    montar(<Accordion testID="acc" indicator="plus" items={ITENS} />);
    await assentar();
    tocar("acc-a");
    await assentar();
    expect(__configsDeAnimacao().some((x) => x.duration === t.size.durationBase)).toBe(false);
  });

  it("sem a prop, a setinha de sempre", () => {
    montar(<Accordion testID="acc" items={ITENS} />);
    expect(icones.some((i) => i.nome === "caret-down")).toBe(true);
    expect(__instancias("Animated.View").some((p) => p.testID === "aurea-accordion-mais")).toBe(false);
  });
});

describe("Accordion · size=\"lg\"", () => {
  it("a linha de 60, 14 de vão, 22 antes e 16 depois; o título seminegrito", () => {
    montar(<Accordion testID="acc" size="lg" items={ITENS} />);
    const g = plano(porId("Pressable", "acc-a").style);
    expect([g.minHeight, g.gap, g.paddingStart, g.paddingEnd, g.paddingVertical]).toEqual([60, 14, 22, 16, 0]);
    expect(g.minHeight).toBe(t.size.space12 + t.size.space3);
    expect(texto("Pergunta A").fontFamily).toBe("Ui600");
  });

  it("a resposta 22 dos lados e 20 embaixo", () => {
    montar(<Accordion testID="acc" size="lg" items={ITENS} defaultValue={["a"]} />);
    const r = plano(porId("View", "acc-a-content").style);
    expect([r.paddingHorizontal, r.paddingBottom]).toEqual([22, t.size.space5]);
  });

  it("sem a prop, o de sempre (16 em cima e embaixo, o título 500)", () => {
    montar(<Accordion testID="acc" items={ITENS} />);
    const g = plano(porId("Pressable", "acc-a").style);
    expect([g.paddingVertical, g.minHeight]).toEqual([16, undefined]);
    expect(texto("Pergunta A").fontFamily).toBe("Ui500");
  });
});

describe("Accordion · orientation=\"horizontal\"", () => {
  it("largo: a fila de cartões de 104, 12 entre eles; o primeiro abre sozinho e toma o resto", () => {
    __definirLargura(1024);
    montar(<Accordion testID="acc" orientation="horizontal" items={ITENS} />);
    const fila = plano(porId("View", "acc").style);
    expect([fila.flexDirection, fila.gap]).toEqual(["row", t.size.space3]);
    const cartoes = __instancias("Animated.View").filter((p) => plano(p.style).flexBasis === 104);
    expect(cartoes.length).toBeGreaterThanOrEqual(3);
    const [a, b] = cartoes.slice(-3).map((p) => plano(p.style));
    expect([a.borderRadius, a.backgroundColor]).toEqual([t.size.radiusCard, t.color.card]);
    expect([valor(a.flexGrow), valor(b.flexGrow)]).toEqual([1, 0]);
    // A resposta do aberto rola por dentro, com 12 em cima, 24 dos lados e embaixo.
    const rolo = porId("ScrollView", "acc-a-content");
    expect(plano(rolo.contentContainerStyle)).toMatchObject({paddingTop: 12, paddingHorizontal: 24, paddingBottom: 24});
  });

  it("tocar noutro troca (o aberto não fecha; o desligado não abre); a largura anda em 2 × `durationSlow`", async () => {
    __definirLargura(1024);
    const aviso = vi.fn();
    montar(<Accordion testID="acc" orientation="horizontal" items={ITENS} onValueChange={aviso} />);
    await assentar();
    tocar("acc-a");
    tocar("acc-c");
    expect(aviso).not.toHaveBeenCalled();
    tocar("acc-b");
    await assentar();
    expect(aviso).toHaveBeenCalledWith(["b"]);
    const c = __configsDeAnimacao().filter((x) => x.duration === 2 * t.size.durationSlow);
    expect(c.map((x) => x.toValue).sort()).toEqual([0, 1]);
    expect(c.every((x) => x.useNativeDriver === false)).toBe(true);
    expect(porId("Pressable", "acc-b").accessibilityState).toMatchObject({expanded: true});
  });

  it("com menos movimento, troca de uma vez", async () => {
    __definirLargura(1024);
    __definirReduceMotion(true);
    montar(<Accordion testID="acc" orientation="horizontal" items={ITENS} />);
    await assentar();
    tocar("acc-b");
    await assentar();
    expect(__configsDeAnimacao().some((x) => x.duration === 2 * t.size.durationSlow)).toBe(false);
  });

  it("estreito (o telefone): a pilha de cartões, o título em linha, a resposta com 12", () => {
    montar(<Accordion testID="acc" orientation="horizontal" items={ITENS} />);
    const pilha = plano(porId("View", "acc").style);
    expect([pilha.flexDirection, pilha.gap]).toEqual(["column", t.size.space3]);
    const g = plano(porId("Pressable", "acc-b").style);
    expect([g.flexDirection, g.alignItems, g.padding]).toEqual(["row", "center", t.size.space5]);
    expect(plano(porId("View", "acc-a-content").style).padding).toBe(t.size.space3);
    expect(__instancias("ScrollView").some((p) => p.testID === "acc-a-content")).toBe(false);
  });
});
