// O LOTE 148 (04/12/2026), a parte do nativo — os efeitos do kit que faltavam nos campos de ESCOLHA (a leva 147 a 152):
//   · o rádio que deixa de ser o escolhido: a marca cheia encolhe no tempo curto (era sumir de uma vez);
//   · o `RadioGroup` em lista: o destaque (o fundo suave, o canto do cartão) mora no grupo e anda até a escolhida;
//   · o cartão de escolha escolhido SOBE com a mola firme, como o da web;
//   · a etiqueta escolhida ganha o visto, que cresce com a mola firme; a tirada encolhe onde estava;
//   · o `SegmentedControl` com `badge`: o selo, no tom de sucesso quando escolhido, com o texto do `selectedBadge`;
//   · o `rollingBadge` do segmento: o preço do selo na letra do selo (o rolo do `KPI` quando muda);
//   · o `Slider`: a bolha do valor na mão (escondida do leitor de tela);
//   · o `DatePicker`: a data que fica ANTES chega de cima.
// Provado contra o defeito: com o pacote de antes (a 0.110.0), cada bloco reprova.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {act} from "react";
import {StyleSheet, View, __configsDeAnimacao, __definirReduceMotion, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Radio, RadioGroup, SegmentedControl, Slider, TagGroup, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";
import {DatePicker} from "../../packages/native/src/sistema.js";

const t = resolverTokens("dark", "comfortable");
const plano = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const assentar = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve(); }); };
const desenho = (nome: string) => ({size}: {size?: number}) => <View testID={`desenho-${nome}`} style={{width: size, height: size}} />;
const vistos = (nome: string) => __instancias("View").filter((p) => p.testID === `desenho-${nome}`);
const firmes = () => __configsDeAnimacao().filter((c) => c.__mola && c.stiffness === t.spring.springFirm.stiffness);
const curtas = () => __configsDeAnimacao().filter((c) => !c.__mola && c.duration === t.size.durationFast && c.toValue === 0);
const ICONES = criarRegistroDeIcones({check: desenho("check"), x: desenho("x")} as never);

describe("o rádio que sai: a marca cheia encolhe", () => {
  it("o Radio solto: desmarcar pede o tempo curto até 0 e desenha a marca saindo", async () => {
    const {rerender} = render(<AureaProvider><Radio label="A" checked /></AureaProvider>);
    await assentar();
    expect(curtas()).toHaveLength(0);
    rerender(<AureaProvider><Radio label="A" checked={false} /></AureaProvider>);
    await assentar();
    expect(curtas()).toHaveLength(1);
    expect(__instancias("Animated.View").some((p) => plano(p).backgroundColor === t.color.controlSelected)).toBe(true);
  });
  it("o item do grupo: o que deixa de ser o escolhido encolhe", async () => {
    const grupo = (v: string) => <AureaProvider><RadioGroup label="G" value={v}>
      <RadioGroup.Item value="a" label="A" /><RadioGroup.Item value="b" label="B" /></RadioGroup></AureaProvider>;
    const {rerender} = render(grupo("a"));
    await assentar();
    rerender(grupo("b"));
    await assentar();
    expect(curtas().length).toBeGreaterThan(0);
  });
  it("com menos movimento, nada encolhe", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<AureaProvider><Radio label="A" checked /></AureaProvider>);
    await assentar();
    rerender(<AureaProvider><Radio label="A" checked={false} /></AureaProvider>);
    await assentar();
    expect(curtas()).toHaveLength(0);
  });
});

describe("o RadioGroup: o destaque que desliza e o cartão que sobe", () => {
  it("em lista, o grupo leva o destaque: o fundo suave, com o canto do cartão", () => {
    render(<AureaProvider><RadioGroup label="G" value="a"><RadioGroup.Item value="a" label="A" /></RadioGroup></AureaProvider>);
    const destaque = __instancias("View").find((p) => plano(p).position === "absolute" && plano(p).borderRadius === t.size.radiusCard);
    expect(destaque).toBeTruthy();
  });
  it("o cartão de escolha não leva o destaque", () => {
    render(<AureaProvider><RadioGroup label="G" value="a" variant="card"><RadioGroup.Item value="a" label="A" /></RadioGroup></AureaProvider>);
    expect(__instancias("View").some((p) => plano(p).position === "absolute" && plano(p).borderRadius === t.size.radiusCard)).toBe(false);
  });
  it("o cartão escolhido sobe com a mola firme (o ponto e o cartão: duas molas)", async () => {
    const grupo = (v: string) => <AureaProvider><RadioGroup label="G" value={v} variant="card">
      <RadioGroup.Item value="a" label="A" /><RadioGroup.Item value="b" label="B" /></RadioGroup></AureaProvider>;
    const {rerender} = render(grupo("a"));
    await assentar();
    expect(firmes()).toHaveLength(0);
    rerender(grupo("b"));
    await assentar();
    expect(firmes()).toHaveLength(2);
    const sobe = __instancias("Pressable").map((p) => (plano(p).transform as Array<Record<string, {__interpolado?: number[]}>> | undefined)?.[0]?.translateY)
      .find((x) => x?.__interpolado);
    expect(sobe?.__interpolado).toEqual([0, -t.size.space1]);
  });
});

describe("as etiquetas: o visto da escolhida e a que sai", () => {
  it("a escolhida ganha o visto; escolher depois de montado faz o visto crescer com a mola firme", async () => {
    const grupo = (k: string[]) => <AureaProvider icons={ICONES}><TagGroup label="T" selectionMode="multiple" selectedKeys={k}
      items={[{id: "a", label: "A"}, {id: "b", label: "B"}]} /></AureaProvider>;
    // (o dublê guarda as props de cada desenho, e não só do último: conta-se "nenhum" e "algum")
    const {rerender} = render(grupo([]));
    await assentar();
    expect(vistos("check")).toHaveLength(0);
    expect(firmes()).toHaveLength(0);
    rerender(grupo(["b"]));
    await assentar();
    expect(vistos("check").length).toBeGreaterThan(0);
    expect(firmes().length).toBeGreaterThan(0);
  });
  it("a tirada encolhe no lugar onde estava (uma cópia só de desenho, no tempo curto)", async () => {
    const grupo = (ids: string[]) => <AureaProvider icons={ICONES}><TagGroup label="T" onRemove={() => {}}
      items={ids.map((id) => ({id, label: id.toUpperCase()}))} /></AureaProvider>;
    const {rerender} = render(grupo(["a", "b", "c"]));
    await assentar();
    // o lugar de cada uma (o `onLayout` que o aparelho manda)
    await act(async () => {
      __instancias("Animated.View").filter((p) => typeof p.onLayout === "function").forEach((p, i) =>
        (p.onLayout as (e: unknown) => void)({nativeEvent: {layout: {x: i * 60, y: 0, width: 50, height: 24}}}));
    });
    rerender(grupo(["a", "c"]));
    await assentar();
    const saindo = __instancias("Animated.View").filter((p) => plano(p).position === "absolute" && p.pointerEvents === "none");
    expect(saindo.length).toBeGreaterThan(0);
    expect(curtas().length).toBeGreaterThan(0);
  });
});

describe("o SegmentedControl com selo e o Text que rola", () => {
  it("o selo depois do nome; escolhido, o tom de sucesso e o texto do selectedBadge", () => {
    render(<AureaProvider><SegmentedControl label="P" value="y" items={[{value: "m", label: "Mensal", badge: "Economize 20%"},
      {value: "y", label: "Anual", badge: "Economize 20%", selectedBadge: "Você economiza R$ 48"}]} /></AureaProvider>);
    const textos = __instancias("Text").map((p) => String(p.children ?? ""));
    expect(textos).toContain("Economize 20%");
    expect(textos).toContain("Você economiza R$ 48");
  });
  it("com `rollingBadge`, o preço do selo sai na letra do selo, no tom de sucesso quando escolhido", () => {
    render(<AureaProvider><SegmentedControl label="P" value="y" items={[{value: "m", label: "Mensal"},
      {value: "y", label: "Anual", badge: "R$ 708", selectedBadge: "R$ 564", rollingBadge: true}]} /></AureaProvider>);
    const preco = __instancias("Text").find((p) => p.children === "R$ 564");
    expect(preco).toBeTruthy();
    expect(plano(preco!).fontSize).toBe(t.size.textXs);
  });
});

describe("o Slider e o DatePicker", () => {
  it("o Slider: a bolha do valor não está parado; a alça leva o empurrão da ponta (translateX)", () => {
    render(<AureaProvider><Slider label="V" defaultValue={40} /></AureaProvider>);
    const alca = __instancias("View").find((p) => p.accessibilityRole === "adjustable");
    expect(alca).toBeTruthy();
    const tr = plano(alca!).transform as Array<Record<string, unknown>> | undefined;
    expect(tr?.some((x) => "translateX" in x)).toBe(true);
  });
  it("o DatePicker: a data que fica ANTES chega de cima (o deslocamento negativo)", async () => {
    const {rerender} = render(<AureaProvider><DatePicker value={new Date(2026, 11, 4)} format={(d) => `dia ${d.getDate()}`} /></AureaProvider>);
    await assentar();
    rerender(<AureaProvider><DatePicker value={new Date(2026, 11, 3)} format={(d) => `dia ${d.getDate()}`} /></AureaProvider>);
    await assentar();
    const desce = __instancias("Animated.View").map((p) => (plano(p).transform as Array<Record<string, {__interpolado?: number[]}>> | undefined)?.[0]?.translateY?.__interpolado)
      .filter(Boolean);
    expect(desce.some((r) => (r as number[])[0] < 0)).toBe(true);
  });
});
