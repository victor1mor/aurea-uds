// O LOTE 139 (03/12/2026), a parte do nativo — os campos de ESCOLHA com vida (o 1.0-G, a onda 3) e a paridade com a web:
//   · a caixa e o rádio: ao marcar, a marca entra com a mola firme; ao carregar, nada; com menos movimento, nada;
//   · a cápsula da caixa (`variant="pill"`) e o verde (`tone="success"`), o desenho da web;
//   · o `RadioGroup indicatorPlacement="none"` no cartão: sem a bolinha;
//   · o `SegmentedControl` com `size`, `icon`, `wrap` e `orientation="vertical"`;
//   · a etiqueta nova e a foto nova entram com a mola firme — DEPOIS que a resposta do "menos movimento" chega (a peça nova
//     nasce antes dela: o defeito que a bancada achou, a etiqueta que não animava); o que já estava, não anima.
// Provado contra o defeito: com o pacote de antes (a 0.100.0), cada bloco reprova.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {act} from "react";
import {StyleSheet, __configsDeAnimacao, __definirReduceMotion, __instancias} from "./native-stubs/react-native";
import {View} from "./native-stubs/react-native";
import {AureaProvider, Checkbox, RadioGroup, SegmentedControl, Switch, TagGroup, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";
import {PhotoInput} from "../../packages/native/src/sistema.js";
import {FileInput} from "../../packages/native/src/arquivo.js";

const t = resolverTokens("dark", "comfortable");
const plano = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const assentar = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve(); }); };
const desenho = (nome: string) => ({size}: {size?: number}) => <View testID={`desenho-${nome}`} style={{width: size, height: size}} />;
const vistos = (nome: string) => __instancias("View").filter((p) => p.testID === `desenho-${nome}`);
const firmes = () => __configsDeAnimacao().filter((c) => c.__mola && c.stiffness === t.spring.springFirm.stiffness);

describe("a caixa e o rádio: a marca entra com a mola firme", () => {
  it("a caixa: ao carregar marcada, nada; ao marcar, a mola firme até 1", async () => {
    const {rerender} = render(<AureaProvider><Checkbox label="A" checked={false} /><Checkbox label="B" checked /></AureaProvider>);
    await assentar();
    expect(firmes()).toHaveLength(0);
    rerender(<AureaProvider><Checkbox label="A" checked /><Checkbox label="B" checked /></AureaProvider>);
    await assentar();
    // o lote 147: duas molas firmes na caixa que passa a marcada — o visto que se desenha e o fundo que cresce (o item 2 do
    // 139, que faltava); a caixa que já veio marcada continua sem nenhuma
    expect(firmes()).toEqual([expect.objectContaining({toValue: 1}), expect.objectContaining({toValue: 1})]);
  });
  it("o rádio do grupo: o ponto novo entra com a mola firme", async () => {
    const grupo = (v: string) => <AureaProvider><RadioGroup label="G" value={v}>
      <RadioGroup.Item value="a" label="A" /><RadioGroup.Item value="b" label="B" /></RadioGroup></AureaProvider>;
    const {rerender} = render(grupo("a"));
    await assentar();
    expect(firmes()).toHaveLength(0);
    rerender(grupo("b"));
    await assentar();
    expect(firmes()).toHaveLength(1);
  });
  it("com menos movimento, nada se move", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<AureaProvider><Checkbox label="A" checked={false} /></AureaProvider>);
    await assentar();
    rerender(<AureaProvider><Checkbox label="A" checked /></AureaProvider>);
    await assentar();
    expect(firmes()).toHaveLength(0);
  });
});

describe("Checkbox variant=\"pill\" e tone=\"success\"", () => {
  it("a cápsula: o toque inteiro, 44 de altura, canto cheio, o fundo sem linha", () => {
    render(<AureaProvider><Checkbox variant="pill" label="Wi-Fi" checked={false} /></AureaProvider>);
    const alvo = plano(__instancias("Pressable")[0]);
    expect(alvo.minHeight).toBe(t.size.targetMin);
    expect(alvo.borderRadius).toBe(t.size.radiusFull);
    expect(alvo.backgroundColor).toBeTruthy();
    expect(__instancias("Pressable")[0].hitSlop).toBeUndefined();
  });
  it("com size md, 36; com o verde marcado, a cápsula e a caixa no verde", () => {
    render(<AureaProvider><Checkbox variant="pill" size="md" tone="success" label="Pago" checked /></AureaProvider>);
    expect(plano(__instancias("Pressable")[0]).minHeight).toBe(t.size.controlHMd);
    const verde = t.color.success400 ?? t.color.success;
    expect(__instancias("View").map(plano).some((e) => e.backgroundColor === verde)).toBe(true);
  });
  it("a cápsula feita fica no fundo do selo de sucesso (o Victor, 03/12/2026: \"Fundo do selo\")", () => {
    // O verde a 18% de antes, sobre o cinza da página no claro, dava 4,42:1 na Gold e 3,83:1 na Ember (a CI do pedido #198).
    for (const brand of [undefined, "ember"] as const) {
      const {unmount} = render(<AureaProvider theme="light" density="comfortable" brand={brand}><Checkbox variant="pill" tone="success" label="Pago" checked /></AureaProvider>);
      const tk = resolverTokens("light", "comfortable", undefined, brand);
      expect(plano(__instancias("Pressable").at(-1)!).backgroundColor).toBe(tk.color.successBg);
      unmount();
    }
  });
  it("sem variant, a caixa de sempre (o toque com a folga, sem cápsula)", () => {
    render(<AureaProvider><Checkbox label="A" checked={false} /></AureaProvider>);
    expect(__instancias("Pressable")[0].hitSlop).toBeTruthy();
    expect(plano(__instancias("Pressable")[0]).borderRadius).toBeUndefined();
  });
});

describe("a marca no alto por padrão (o Victor, 03/12/2026: \"No alto, nos dois\")", () => {
  const linha = t.size.textBase * t.size.leadingNormal;
  const raiz = () => plano(__instancias("Pressable").at(-1)!);
  const colunaDoTexto = () => __instancias("View").map(plano).find((e) => e.flex === 1);
  it.each([["Checkbox", Checkbox], ["Switch", Switch]] as const)("%s sem align: a linha no alto; com align=\"center\", no meio", (_n, C) => {
    const {unmount} = render(<AureaProvider><C label="Receber o resumo" description="Toda segunda." checked={false} /></AureaProvider>);
    expect(raiz().alignItems).toBe("flex-start");
    unmount();
    render(<AureaProvider><C label="Receber o resumo" description="Toda segunda." align="center" checked={false} /></AureaProvider>);
    expect(raiz().alignItems).toBe("center");
  });
  it("a caixa lg, mais alta que a linha: desce o TEXTO, o meio da primeira linha no meio da marca", () => {
    render(<AureaProvider><Checkbox size="lg" label="Receber o resumo" checked={false} /></AureaProvider>);
    const lado = t.size.touchControlHLg / 2;
    expect(lado).toBeGreaterThan(linha);
    expect(colunaDoTexto()?.marginTop).toBe((lado - linha) / 2);
  });
  it("a cápsula não muda: continua no meio, sem a conta da primeira linha", () => {
    render(<AureaProvider><Checkbox variant="pill" size="md" label="Wi-Fi" checked={false} /></AureaProvider>);
    expect(raiz().alignItems).toBe("center");
    expect(__instancias("View").map(plano).some((e) => typeof e.marginTop === "number" && e.marginTop > 0)).toBe(false);
  });
});

describe("RadioGroup indicatorPlacement=\"none\"", () => {
  it("no cartão, nenhuma bolinha; com end, uma por item", () => {
    const cartoes = (lado: "none" | "end") => <AureaProvider><RadioGroup label="P" variant="card" indicatorPlacement={lado} value="a">
      <RadioGroup.Item value="a" label="A" /><RadioGroup.Item value="b" label="B" /></RadioGroup></AureaProvider>;
    const lado = t.size.iconLg;
    const bolinhas = () => __instancias("View").map(plano).filter((e) => e.width === lado && e.height === lado && e.borderRadius === t.size.radiusFull);
    const {unmount} = render(cartoes("end"));
    expect(bolinhas().length).toBeGreaterThanOrEqual(2);
    unmount();
    const antes = bolinhas().length;
    render(cartoes("none"));
    expect(bolinhas().length - antes).toBe(0);
  });
});

describe("SegmentedControl: size, icon, wrap e orientation", () => {
  const itens = [{value: "a", label: "A", icon: "list" as const}, {value: "b", label: "B", icon: "squares-four" as const}];
  it("size lg: a cápsula na altura do controle lg", () => {
    render(<AureaProvider><SegmentedControl label="V" size="lg" items={itens} value="a" /></AureaProvider>);
    expect(__instancias("View").map(plano).some((e) => e.minHeight === t.size.controlHLg)).toBe(true);
  });
  it("icon: um desenho por segmento, o do escolhido na forma cheia", () => {
    const ICONES = criarRegistroDeIcones({"list": desenho("list"), "list-fill": desenho("list-fill"),
      "squares-four": desenho("squares-four"), "squares-four-fill": desenho("squares-four-fill")});
    render(<AureaProvider icons={ICONES}><SegmentedControl label="V" items={itens} value="a" /></AureaProvider>);
    expect(vistos("list-fill")).toHaveLength(1);
    expect(vistos("list")).toHaveLength(0);
    expect(vistos("squares-four")).toHaveLength(1);
  });
  it("wrap: o trilho quebra a linha e ganha o canto do cartão; vertical: em coluna", () => {
    const {unmount} = render(<AureaProvider><SegmentedControl label="V" wrap items={itens} value="a" /></AureaProvider>);
    expect(__instancias("View").map(plano).some((e) => e.flexWrap === "wrap" && e.borderRadius === t.size.radiusCard)).toBe(true);
    unmount();
    render(<AureaProvider><SegmentedControl label="V" orientation="vertical" items={itens} value="a" /></AureaProvider>);
    expect(__instancias("View").map(plano).some((e) => e.flexDirection === "column" && e.borderRadius === t.size.radiusCard)).toBe(true);
  });
});

describe("a etiqueta, a foto e o arquivo novos entram com a mola", () => {
  const tags = (n: number) => Array.from({length: n}, (_, i) => ({id: `t${i}`, label: `T${i}`}));
  it("TagGroup: o que estava ao abrir não anima; a etiqueta nova cresce com a mola firme", async () => {
    const {rerender} = render(<AureaProvider><TagGroup label="A" items={tags(2)} /></AureaProvider>);
    await assentar();
    expect(firmes()).toHaveLength(0);
    rerender(<AureaProvider><TagGroup label="A" items={tags(3)} /></AureaProvider>);
    await assentar();
    expect(firmes()).toEqual([expect.objectContaining({toValue: 1})]);
  });
  it("TagGroup com menos movimento: a nova aparece inteira, sem mola", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<AureaProvider><TagGroup label="A" items={tags(2)} /></AureaProvider>);
    await assentar();
    rerender(<AureaProvider><TagGroup label="A" items={tags(3)} /></AureaProvider>);
    await assentar();
    expect(firmes()).toHaveLength(0);
  });
  it("PhotoInput: a miniatura nova cresce com a mola firme", async () => {
    const {rerender} = render(<AureaProvider><PhotoInput max={3} value={[{uri: "a"}]} /></AureaProvider>);
    await assentar();
    expect(firmes()).toHaveLength(0);
    rerender(<AureaProvider><PhotoInput max={3} value={[{uri: "a"}, {uri: "b"}]} /></AureaProvider>);
    await assentar();
    expect(firmes()).toHaveLength(1);
  });
  it("FileInput: a linha nova começa fechada e abre a altura; a que já estava, não", async () => {
    const um = [{uri: "a", name: "a.pdf"}];
    const fechadas = () => __instancias("View").map(plano).filter((e) => e.height === 0 && e.overflow === "hidden").length;
    const {rerender} = render(<AureaProvider><FileInput max={3} value={um} /></AureaProvider>);
    await assentar();
    expect(fechadas()).toBe(0);
    rerender(<AureaProvider><FileInput max={3} value={[...um, {uri: "b", name: "b.pdf"}]} /></AureaProvider>);
    await assentar();
    expect(fechadas()).toBe(1);
  });
  it("FileInput com menos movimento: a linha nova aparece inteira", async () => {
    __definirReduceMotion(true);
    const um = [{uri: "a", name: "a.pdf"}];
    const {rerender} = render(<AureaProvider><FileInput max={3} value={um} /></AureaProvider>);
    await assentar();
    rerender(<AureaProvider><FileInput max={3} value={[...um, {uri: "b", name: "b.pdf"}]} /></AureaProvider>);
    await assentar();
    expect(__instancias("View").map(plano).some((e) => e.height === 0 && e.overflow === "hidden")).toBe(false);
    expect(JSON.stringify(__instancias("Text").map((p) => typeof p.children === "string" ? p.children : ""))).toContain("b.pdf");
  });
});
