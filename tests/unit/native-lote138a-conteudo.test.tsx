// O LOTE 138a (03/12/2026), a parte do nativo — o conteúdo com vida (o 1.0-G, a onda 3; ADR-0096):
//   · `Badge` preso: entra crescendo do canto (a mola firme) e sai encolhendo no tempo curto (sai mais rápido do que entra),
//     e continua na tela enquanto sai; montado já com o selo, nada se move;
//   · `Avatar`: a foto que demora a chegar aparece suave (o tempo lento e a curva de quem abre); a que chega logo, e a de
//     quem pediu menos movimento, aparece de uma vez;
//   · `Card lift`: o par do `lift` da web — ao tocar, sobe com a mola firme e ganha a sombra média; com menos movimento, só
//     a sombra.
// O movimento em si (a escala, a opacidade, a subida) se mede no navegador, na bancada; o dublê guarda o que foi pedido.
// Provado contra o defeito: com o pacote de antes (a 0.100.0), cada bloco reprova (o selo sumia de uma vez, a foto não
// tinha opacidade e o `Card` não conhecia `lift`).
import {render} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {act} from "react";
import {StyleSheet, __configsDeAnimacao, __definirReduceMotion, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Avatar, Badge, Card, Text, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const plano = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const tempos = () => __configsDeAnimacao().filter((c) => !c.__mola);
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light">{children}</AureaProvider>;
const sino = (n: number) => <Envolve><Badge anchor="top-end" count={n} tone="danger" emphasis="solid"><Text>sino</Text></Badge></Envolve>;

afterEach(() => { vi.restoreAllMocks(); });

describe("Badge preso · entra crescendo e sai encolhendo", () => {
  it("montado já com o selo, nada se move", async () => {
    render(sino(3));
    await assentar();
    expect(__configsDeAnimacao()).toHaveLength(0);
  });
  it("ao zerar, sai no tempo curto (não some de uma vez) e fica na tela enquanto sai", async () => {
    const {rerender, container} = render(sino(3));
    await assentar();
    rerender(sino(0));
    await assentar();
    expect(tempos()).toContainEqual(expect.objectContaining({toValue: 0, duration: t.size.durationFast}));
    expect(container.textContent).toContain("3");
  });
  it("ao voltar, entra com a mola firme, mais devagar do que saiu", async () => {
    const {rerender} = render(sino(3));
    await assentar();
    rerender(sino(0));
    await assentar();
    rerender(sino(5));
    await assentar();
    expect(molas()).toContainEqual(expect.objectContaining({toValue: 1, ...t.spring.springFirm}));
  });
  it("com menos movimento, entra e sai de uma vez", async () => {
    __definirReduceMotion(true);
    const {rerender, container} = render(sino(3));
    await assentar();
    rerender(sino(0));
    await assentar();
    expect(container.textContent).not.toContain("3");
    rerender(sino(5));
    await assentar();
    expect(__configsDeAnimacao()).toHaveLength(0);
  });
});

describe("Avatar · a foto que demora aparece suave", () => {
  const foto = () => __instancias("Image").at(-1)!;
  const opacidade = () => (plano(foto()).opacity as {valor: number}).valor;
  const montar = async () => {
    const agora = vi.spyOn(Date, "now").mockReturnValue(1000);
    render(<Envolve><Avatar source={{uri: "https://exemplo.test/ana.jpg"}} alt="Ana" fallback="AN" /></Envolve>);
    await assentar();
    return agora;
  };
  it("enquanto não chega, a foto fica escondida; quando chega devagar, aparece no tempo lento", async () => {
    const agora = await montar();
    expect(opacidade()).toBe(0);
    agora.mockReturnValue(1000 + t.size.durationFast + 200);
    act(() => { (foto().onLoad as () => void)(); });
    expect(tempos()).toContainEqual(expect.objectContaining({toValue: 1, duration: t.size.durationSlow}));
  });
  it("a que chega logo (do cache) aparece de uma vez", async () => {
    const agora = await montar();
    agora.mockReturnValue(1000 + 10);
    act(() => { (foto().onLoad as () => void)(); });
    expect(tempos()).toHaveLength(0);
    expect(opacidade()).toBe(1);
  });
  it("com menos movimento, a foto nunca se esconde", async () => {
    __definirReduceMotion(true);
    const agora = await montar();
    expect(opacidade()).toBe(1);
    agora.mockReturnValue(1000 + t.size.durationFast + 200);
    act(() => { (foto().onLoad as () => void)(); });
    expect(tempos()).toHaveLength(0);
  });
});

describe("Card lift · sobe ao tocar", () => {
  const cartao = (lift?: boolean) => <Envolve><Card lift={lift} onPress={() => {}} accessibilityLabel="Relatório">
    <Text>Relatório</Text></Card></Envolve>;
  const raiz = () => __instancias("Pressable").findLast((p) => p.accessibilityLabel === "Relatório")!;
  it("com o dedo em cima, sobe com a mola firme e ganha a sombra média; ao soltar, volta", async () => {
    render(cartao(true));
    await assentar();
    expect(plano(raiz()).boxShadow).toEqual([...t.shadowLayers.shadowSm]);
    act(() => { (raiz().onPressIn as () => void)(); });
    await assentar();
    expect(molas()).toContainEqual(expect.objectContaining({toValue: 1, ...t.spring.springFirm}));
    expect(plano(raiz()).boxShadow).toEqual([...t.shadowLayers.shadowMd]);
    act(() => { (raiz().onPressOut as () => void)(); });
    await assentar();
    expect(molas().at(-1)).toMatchObject({toValue: 0});
  });
  it("a subida é de 4 (o `space1`), para cima", async () => {
    render(cartao(true));
    await assentar();
    const sobe = (plano(raiz()).transform as Array<Record<string, {__interpolado: number[]}>>)[0].translateY;
    expect(sobe.__interpolado).toEqual([0, -t.size.space1]);
  });
  it("com menos movimento, só a sombra", async () => {
    __definirReduceMotion(true);
    render(cartao(true));
    await assentar();
    act(() => { (raiz().onPressIn as () => void)(); });
    await assentar();
    expect(molas()).toHaveLength(0);
    expect(plano(raiz()).boxShadow).toEqual([...t.shadowLayers.shadowMd]);
  });
  it("sem `lift`, o cartão tocável de sempre: nada sobe", async () => {
    render(cartao());
    await assentar();
    const r = raiz();
    if (typeof r.onPressIn === "function") act(() => { (r.onPressIn as () => void)(); });
    await assentar();
    expect(molas()).toHaveLength(0);
  });
});

describe("Card · a sombra fina em todo cartão (o Victor: \"Sim, sombra em todos\")", () => {
  const sombra = (v?: string) => {
    render(<Envolve><Card {...({variant: v, testID: `c-${v}`, ...(v === "brand" ? {action: <Text>ok</Text>} : null)} as never)}>
      <Text>a</Text></Card></Envolve>);
    return plano(__instancias("View").findLast((p) => p.testID === `c-${v}`)!).boxShadow;
  };
  it("o comum, o escolhido, o de perigo e o contraste levam a `shadowSm` (o contraste, a do escuro: ele é o tema escuro por dentro)", () => {
    for (const v of [undefined, "selected", "danger"]) expect(sombra(v), String(v)).toEqual([...t.shadowLayers.shadowSm]);
    expect(sombra("contrast")).toEqual([...resolverTokens("dark", "comfortable").shadowLayers.shadowSm]);
  });
  // O lote 146: com TODAS as camadas da grande (no claro, desde a D22, são três).
  it("o `raised` continua com a grande", () => {
    expect(sombra("raised")).toEqual([...t.shadowLayers.shadowLg]);
  });
  it("o `inset`, o `outline` e o amarelo, sem sombra", () => {
    for (const v of ["inset", "outline", "brand"]) expect(sombra(v), v).toBeUndefined();
  });
});
