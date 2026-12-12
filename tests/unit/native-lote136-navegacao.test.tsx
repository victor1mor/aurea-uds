// O LOTE 136 (02/12/2026), a parte do nativo — a navegação com vida (o 1.0-G, a onda 3) e a paridade com a web, aprovados
// pelo Victor na bancada (*"Pode, aprovado"*):
//   · `Tabs`: o painel novo entra de lado (a mola suave) e a altura acompanha; a primeira vez e o menos movimento não mexem;
//   · `Stepper`: a linha que chega à etapa acesa enche, a bolinha atual cresce (a mola firme), o visto se desenha; a bolinha
//     atual é OPACA (o Victor achou na bancada a linha aparecendo embaixo do "2": o amarelo a 14% era transparente);
//   · `Stepper variant="path"` e `variant="bar"`, com `startContent` e `endContent` — os dois jeitos da web;
//   · `NavList size="lg"`, `tone`, `current` e `currentLabel` — o que a web já tinha.
// Provado contra o defeito: com o pacote de antes (a 0.95.0), cada bloco reprova.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {act} from "react";
import {StyleSheet, __configsDeAnimacao, __definirLargura, __definirReduceMotion, __instancias} from "./native-stubs/react-native";
import {AureaProvider, NavList, Stepper, Tabs, Text, resolverTokens} from "../../packages/native/src/index.js";
import {misturaOpaca} from "../../packages/native/src/estilos.js";

const t = resolverTokens("dark", "comfortable");
const plano = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const textos = () => __instancias("Text").map((p) => p.children).flat();

describe("Tabs · o painel novo entra de lado", () => {
  const ABAS = [
    {id: "a", label: "Resumo", content: <Text>corpo a</Text>},
    {id: "b", label: "Detalhes", content: <Text>corpo b</Text>},
  ];
  it("na troca, a mola suave (a entrada); na primeira vez, nada", async () => {
    const {rerender} = render(<AureaProvider><Tabs tabs={ABAS} value="a" /></AureaProvider>);
    await assentar();
    expect(molas()).toHaveLength(0);
    rerender(<AureaProvider><Tabs tabs={ABAS} value="b" /></AureaProvider>);
    await assentar();
    expect(molas()[0]).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    expect(textos()).toContain("corpo b");
  });
  it("com menos movimento, troca de uma vez", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<AureaProvider><Tabs tabs={ABAS} value="a" /></AureaProvider>);
    await assentar();
    rerender(<AureaProvider><Tabs tabs={ABAS} value="b" /></AureaProvider>);
    await assentar();
    expect(molas()).toHaveLength(0);
  });
});

describe("Stepper · as etapas com vida", () => {
  const passos = (atual: number) => ["A", "B", "C"].map((label, n) => ({label,
    state: n < atual ? "done" as const : n === atual ? "active" as const : "default" as const}));
  it("ao avançar: a linha enche (suave) e a bolinha atual cresce (firme); na primeira vez, nada", async () => {
    const {rerender} = render(<AureaProvider><Stepper items={passos(0)} /></AureaProvider>);
    await assentar();
    expect(molas()).toHaveLength(0);
    rerender(<AureaProvider><Stepper items={passos(1)} /></AureaProvider>);
    await assentar();
    const m = molas();
    expect(m.some((c) => c.stiffness === t.spring.springSmooth.stiffness)).toBe(true);
    expect(m.some((c) => c.stiffness === t.spring.springFirm.stiffness)).toBe(true);
  });
  it("com menos movimento, nada se move", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<AureaProvider><Stepper items={passos(0)} /></AureaProvider>);
    await assentar();
    rerender(<AureaProvider><Stepper items={passos(1)} /></AureaProvider>);
    await assentar();
    expect(molas()).toHaveLength(0);
  });
  it("a bolinha atual é OPACA: a linha de trás não aparece através dela", () => {
    render(<AureaProvider><Stepper items={passos(1)} /></AureaProvider>);
    const cores = [...__instancias("View"), ...__instancias("Animated.View")].map(plano)
      .filter((e) => e.width === 32 && e.height === 32).map((e) => e.backgroundColor);
    const esperada = misturaOpaca(t.color.primary, t.color.background, 0.14);
    expect(esperada).toMatch(/^#[0-9a-f]{6}$/i);
    expect(cores).toContain(esperada);
  });
});

describe("Stepper · o caminho e a barra (a paridade com a web)", () => {
  const itens = [
    {label: "Básico", state: "done" as const, onPress: () => {}},
    {label: "Prática", state: "active" as const, onPress: () => {}},
    {label: "Prova", onPress: () => {}},
  ];
  it("path: as pontas escritas, os nomes só para o leitor de tela, a atual escolhida", () => {
    render(<AureaProvider><Stepper label="Plano" variant="path" startContent="Início" endContent="Meta" items={itens} /></AureaProvider>);
    expect(textos()).toEqual(expect.arrayContaining(["Início", "Meta"]));
    expect(textos()).not.toContain("Prática");
    const botoes = __instancias("Pressable");
    expect(botoes.map((b) => b.accessibilityLabel)).toEqual(["Básico", "Prática", "Prova"]);
    expect((botoes[1].accessibilityState as {selected?: boolean}).selected).toBe(true);
  });
  it("bar: uma parte por etapa, 44 de toque, a feita verde, e a contagem avisada quando muda", () => {
    render(<AureaProvider><Stepper label="Curso" variant="bar" startContent="Curso" endContent="1 de 3" items={itens} /></AureaProvider>);
    const botoes = __instancias("Pressable");
    expect(botoes).toHaveLength(3);
    for (const b of botoes) expect(plano(b).minHeight).toBe(t.size.targetMin);
    expect(__instancias("View").map(plano).some((e) => e.backgroundColor === t.color.success400)).toBe(true);
    const aviso = __instancias("View").find((p) => p.accessibilityLiveRegion === "polite");
    expect(aviso).toBeTruthy();
    expect(textos()).toEqual(expect.arrayContaining(["Curso", "1 de 3"]));
  });
  // AUR-003 (a auditoria da Codex; o Victor, 10/12/2026: "Na peça, para todos", e a bancada, "Aprovado"): no celular, abaixo
  // do `breakpointMd` (768), a barra desce para uma linha só dela, com o nome e a conta em cima; numa tela larga, fica na
  // linha. Provado contra o defeito: com o `Stepper` de antes, a linha do nome e da conta não existe em 360.
  const listaDaBarra = () => __instancias("View").find((p) => p.accessibilityRole === "list")!;
  const linhaDoNomeEDaConta = () => __instancias("View").map(plano).find((e) => e.flexDirection === "row" && e.justifyContent === "space-between");
  it("bar: no celular (360), a barra numa linha só dela, com o nome e a conta em cima", () => {
    __definirLargura(360);
    render(<AureaProvider><Stepper label="Curso" variant="bar" startContent="Curso" endContent="1 de 3" items={itens} /></AureaProvider>);
    expect(linhaDoNomeEDaConta()).toBeTruthy();
    expect(plano(listaDaBarra()).flex).toBeUndefined();
    expect(textos()).toEqual(expect.arrayContaining(["Curso", "1 de 3"]));
  });
  it("bar: numa tela larga (1024), a barra na mesma linha do nome e da conta, como antes", () => {
    __definirLargura(1024);
    render(<AureaProvider><Stepper label="Curso" variant="bar" startContent="Curso" endContent="1 de 3" items={itens} /></AureaProvider>);
    expect(linhaDoNomeEDaConta()).toBeUndefined();
    expect(plano(listaDaBarra()).flex).toBe(1);
  });
});

describe("NavList · a lista grande e a linha atual (a paridade com a web)", () => {
  it("lg: o ícone num círculo com a cor da categoria; a atual escolhida, com o selo no lugar da seta", () => {
    render(<AureaProvider><NavList size="lg" currentLabel="Você está aqui" items={[
      {id: "a", label: "Início", icon: "house", tone: "blue", current: true, onPress: () => {}},
      {id: "b", label: "Relatórios", icon: "chart-bar", onPress: () => {}},
    ]} /></AureaProvider>);
    const linhas = __instancias("Pressable");
    expect((linhas[0].accessibilityState as {selected?: boolean}).selected).toBe(true);
    expect((linhas[1].accessibilityState as {selected?: boolean} | undefined)?.selected).toBeFalsy();
    expect(textos()).toContain("Você está aqui");
    const circulos = __instancias("View").map(plano).filter((e) => e.width === t.size.space10 && e.height === t.size.space10);
    expect(circulos).toHaveLength(2);
    expect(circulos[0].backgroundColor).not.toBe(circulos[1].backgroundColor);
  });
  it("sem size, a lista de sempre: nenhum círculo e nenhum selo", () => {
    render(<AureaProvider><NavList currentLabel="Você está aqui" items={[
      {id: "a", label: "Início", icon: "house", onPress: () => {}},
    ]} /></AureaProvider>);
    expect(__instancias("View").map(plano).filter((e) => e.width === t.size.space10 && e.height === t.size.space10)).toHaveLength(0);
    expect(textos()).not.toContain("Você está aqui");
  });
});
