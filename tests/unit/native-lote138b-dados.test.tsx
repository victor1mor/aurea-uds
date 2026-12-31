// O LOTE 138b (03/12/2026), a parte do nativo — os dados com vida (o 1.0-G, a onda 3; ADR-0096) e o par da web:
//   · `Chart`: quando aparece, a linha se desenha pelo recorte e as barras sobem da base; quando os dados mudam, cada
//     ponto anda até o novo; com menos movimento, o desenho final de uma vez;
//   · `KPI`: a variação entra do lado do número (a mola suave); `variant="brand"` (o cartão amarelo) e `bars` (os botões
//     de opção, a escolhida começa na última);
//   · `Table`: `striped` (a 1ª, a 3ª… com fundo) e `variant="rows"` (sem o cartão de cada fileira);
//   · `Timeline`: o item que chega no topo sobe com a mola suave.
// O movimento em si se mede no navegador, na bancada; o dublê guarda o que foi pedido.
// Provado contra o defeito: com o pacote de antes (a 0.102.0), cada bloco reprova (o `Chart` não tinha recorte, o `KPI`
// não conhecia `brand` nem `bars`, a `Table` não conhecia `striped` nem `rows`, e a `Timeline` não animava).
import {render} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {act} from "react";
import {StyleSheet, __configsDeAnimacao, __definirReduceMotion, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Chart, KPI, Table, Timeline, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const plano = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light">{children}</AureaProvider>;

beforeEach(() => { __limpar(); __definirReduceMotion(false); });
afterEach(() => { __definirReduceMotion(false); });

// o `Svg` só nasce depois do `onLayout`; aqui a pergunta do "menos movimento" responde ANTES (como no aparelho, onde ela
// chega antes da medida da tela)
async function desenharGrafico(no: React.ReactElement) {
  const r = render(<Envolve>{no}</Envolve>);
  await assentar();
  const caixa = __instancias("View").find((p) => plano(p).height === 220);
  act(() => { (caixa?.onLayout as (e: unknown) => void)?.({nativeEvent: {layout: {width: 344, height: 220}}}); });
  return r;
}
const BARRAS = [{name: "Custo", data: [10, 20, 30, 40]}];
// A altura de cada barra desenhada: o caminho sai da base (`M x base`) e o primeiro arco chega à ponta.
const alturas = () => __instancias("Path").filter((p) => p.stroke === undefined && p.fillOpacity === undefined)
  .map((p) => { const m = String(p.d).match(/^M[-\d.]+ ([-\d.]+)V[-\d.]+A[-\d.]+ [-\d.]+ 0 0 [01] [-\d.]+ ([-\d.]+)/)!;
    return Math.round(Math.abs(Number(m[1]) - Number(m[2])) * 1000) / 1000; });

describe("Chart · cresce e se desenha", () => {
  it("ao aparecer, a linha se desenha pelo recorte (o retângulo começa só na calha)", async () => {
    await desenharGrafico(<Chart labels={["a", "b", "c", "d"]} series={BARRAS} label="Custo" />);
    const recorte = __instancias("ClipPath");
    expect(recorte).toHaveLength(1);
    const rect = __instancias("Rect").find((p) => p.height === 220);
    expect(rect?.width).toBeLessThan(344);
    expect(__instancias("G").some((p) => typeof p.clipPath === "string" && p.clipPath.startsWith("url(#"))).toBe(true);
  });
  it("ao aparecer, as barras começam na base (a altura mínima de 1)", async () => {
    await desenharGrafico(<Chart labels={["a", "b", "c", "d"]} series={BARRAS} mark="bar" label="Custo" />);
    // o registro guarda cada desenho; o último é o que está na tela
    const barras = alturas().slice(-4);
    expect(barras).toEqual([1, 1, 1, 1]);
  });
  it("com menos movimento, o desenho final de uma vez: sem recorte, a barra na altura dela", async () => {
    __definirReduceMotion(true);
    await desenharGrafico(<Chart labels={["a", "b", "c", "d"]} series={BARRAS} mark="bar" label="Custo" />);
    expect(__instancias("ClipPath")).toHaveLength(0);
    const barras = alturas().slice(-4);
    expect(Math.max(...barras)).toBeGreaterThan(100);
  });
});

describe("KPI · a variação entra, o amarelo e as barras", () => {
  const kpi = (trend: string) => <Envolve><KPI label="Receita" value="12" trend={trend} direction="up" /></Envolve>;
  it("montado, nada se move; quando a variação muda, ela entra com a mola suave", async () => {
    const {rerender} = render(kpi("+8%"));
    await assentar();
    expect(molas()).toHaveLength(0);
    rerender(kpi("+9%"));
    await assentar();
    expect(molas()).toContainEqual(expect.objectContaining({toValue: 1, stiffness: t.spring.springSmooth.stiffness}));
  });
  it("com menos movimento, a variação troca de uma vez", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(kpi("+8%"));
    await assentar();
    rerender(kpi("+9%"));
    await assentar();
    expect(molas()).toHaveLength(0);
  });
  it("`variant=\"brand\"`: o cartão no amarelo do botão principal, com a sombra média", () => {
    render(<Envolve><KPI label="Receita" value="12" variant="brand" testID="k" /></Envolve>);
    const cartao = __instancias("View").find((p) => p.testID === "k")!;
    expect(plano(cartao).backgroundColor).toBe(t.color.primary);
    expect(plano(cartao).boxShadow).toEqual([...t.shadowLayers.shadowMd]);
  });
  it("`bars`: um grupo de botões de opção, a última escolhida; tocar escolhe outra", () => {
    const bars = [{label: "Mai", value: "$40k", amount: 40}, {label: "Jun", value: "$48k", amount: 48}];
    render(<Envolve><KPI label="Receita" value="12" bars={bars} /></Envolve>);
    const radios = () => __instancias("Pressable").filter((p) => p.accessibilityRole === "radio").slice(-2);
    const marcado = (p: Record<string, unknown>) => (p.accessibilityState as {checked?: boolean} | undefined)?.checked;
    expect(radios().map(marcado)).toEqual([false, true]);
    act(() => { (radios()[0].onPress as () => void)(); });
    expect(radios().map(marcado)).toEqual([true, false]);
    // com barras, o cartão deixa de ser um elemento só (as barras são tocáveis)
    expect(__instancias("View").filter((p) => p.accessible === true && p.accessibilityRole === "radio")).toHaveLength(0);
  });
});

describe("Table · striped e rows", () => {
  const linhas = [{id: "1", nome: "A"}, {id: "2", nome: "B"}, {id: "3", nome: "C"}];
  const cols = [{key: "nome", header: "Nome", primary: true}];
  const fileiras = () => __instancias("View").filter((p) => p.role === "listitem");
  it("`striped`: a 1ª e a 3ª com fundo, a 2ª com o cartão", () => {
    render(<Envolve><Table columns={cols} rows={linhas} striped /></Envolve>);
    const [a, b, c] = fileiras().map(plano);
    expect(a.backgroundColor).not.toBe(t.color.card);
    expect(c.backgroundColor).toBe(a.backgroundColor);
    expect(b.backgroundColor).toBe(t.color.card);
  });
  it("`variant=\"rows\"`: sem o cartão de cada fileira; com `striped`, a listra a 6% com o canto de 16", () => {
    render(<Envolve><Table columns={cols} rows={linhas} variant="rows" striped /></Envolve>);
    const [a, b] = fileiras().map(plano);
    expect(b.backgroundColor).toBe("transparent");
    expect(a.backgroundColor).not.toBe("transparent");
    expect(a.borderTopLeftRadius ?? a.borderRadius).toBe(t.size.radiusLg);
  });
});

describe("Timeline · a novidade entra no topo", () => {
  const trilha = (titulos: string[]) => <Envolve><Timeline items={titulos.map((title) => ({title}))} /></Envolve>;
  // Montada, só a TRILHA SE DESENHA (o lote 151, 04/12/2026: o trilho com a mola suave e um ponto por item com a firme) — antes
  // dele, montada, nada se movia. A novidade é o que vem DEPOIS: conta-se a partir das molas do desenho inicial.
  it("montada, só a trilha se desenha; o item que chega no topo sobe com a mola suave", async () => {
    const {rerender} = render(trilha(["B", "C"]));
    await assentar();
    const desenho = molas();
    expect(desenho.filter((m) => m.stiffness === t.spring.springSmooth.stiffness)).toHaveLength(1);
    expect(desenho.filter((m) => m.stiffness === t.spring.springFirm.stiffness)).toHaveLength(2);
    const antes = desenho.length;
    rerender(trilha(["A", "B", "C"]));
    await assentar();
    expect(molas().slice(antes)).toContainEqual(expect.objectContaining({toValue: 1, stiffness: t.spring.springSmooth.stiffness}));
  });
  it("trocar um item por outro (sem chegar ninguém) não anima", async () => {
    const {rerender} = render(trilha(["B", "C"]));
    await assentar();
    const antes = molas().length;
    rerender(trilha(["X", "C"]));
    await assentar();
    expect(molas()).toHaveLength(antes);
  });
});
