// O LOTE 151 (04/12/2026), a parte do nativo — os gráficos e as tabelas com vida (a leva 147 a 152; ADR-0096) e o par da web:
//   · `Chart`: as barras nascem em CASCATA (a primeira antes, a última junto com o fim da mola); o ponto no fim da linha
//     (`endDot`); arrastar o dedo de lado move a seleção (o gesto só pega quando anda mais de lado que para cima);
//   · `Table`: com `keyExtractor`, quando o app reordena, cada linha parte de onde estava (a mola firme);
//   · `KPI countUp`: nasce com os algarismos em zero e o leitor de tela ouve o valor; com menos movimento, o valor direto;
//   · `Timeline`: o trilho cresce (a mola suave) e os pontos entram (a mola firme); com menos movimento, nada.
// O movimento em si se mede no navegador, na bancada; o dublê guarda o que foi pedido.
// Provado contra o defeito: com o pacote de antes (a 0.110.0), cada bloco reprova (a cascata não existia, o `endDot` e o
// `countUp` eram ignorados, a tabela e a trilha não pediam mola nenhuma).
import {render} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {act} from "react";
import {StyleSheet, __configsDeAnimacao, __definirReduceMotion, __instancias, __limpar, __ultimoGesto} from "./native-stubs/react-native";
import {AureaProvider, Chart, KPI, Table, Timeline, resolverTokens} from "../../packages/native/src/index.js";
import {cascata} from "../../packages/native/src/vida-graficos.js";

const t = resolverTokens("light", "comfortable");
const plano = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light">{children}</AureaProvider>;

beforeEach(() => { __limpar(); __definirReduceMotion(false); });
afterEach(() => { __definirReduceMotion(false); });

async function desenharGrafico(no: React.ReactElement) {
  const r = render(<Envolve>{no}</Envolve>);
  await assentar();
  const caixa = __instancias("View").find((p) => plano(p).height === 220);
  act(() => { (caixa?.onLayout as (e: unknown) => void)?.({nativeEvent: {layout: {width: 344, height: 220}}}); });
  return r;
}

describe("Chart · a cascata das barras", () => {
  it("no meio do nascer, a primeira barra está à frente da última; no fim, todas inteiras", () => {
    const m = t.spring.springSmooth;
    for (const f of [0.2, 0.5, 0.8]) expect(cascata(f, 0, 7, m)).toBeGreaterThan(cascata(f, 6, 7, m));
    expect(cascata(0.5, 6, 7, m)).toBeLessThan(0.5);
    for (let i = 0; i < 7; i++) expect(cascata(1, i, 7, m)).toBe(1);
    expect(cascata(0.4, 0, 1, m), "uma barra só: a mola do gráfico").toBe(0.4);
  });
});

describe("Chart · o ponto final e o arrastar", () => {
  it("com `endDot`, um ponto no último valor da linha (com menos movimento, já no lugar)", async () => {
    __definirReduceMotion(true);
    await desenharGrafico(<Chart labels={["a", "b", "c"]} series={[{name: "x", data: [1, 2, 3]}]} endDot label="Vendas" />);
    const pontos = __instancias("Circle").filter((p) => p.r === 4);
    expect(pontos.length).toBeGreaterThan(0);
    expect(pontos.at(-1)!.fill).toBeDefined();
  });
  it("sem `endDot`, nenhum ponto (a linha de sempre)", async () => {
    __definirReduceMotion(true);
    await desenharGrafico(<Chart labels={["a", "b", "c"]} series={[{name: "x", data: [1, 2, 3]}]} label="Vendas" />);
    expect(__instancias("Circle")).toHaveLength(0);
  });
  it("o gesto de arrastar só pega quando o dedo anda mais de lado que para cima", async () => {
    await desenharGrafico(<Chart labels={["a", "b", "c"]} series={[{name: "x", data: [1, 2, 3]}]} label="Vendas" />);
    const g = __ultimoGesto()!;
    expect(g.onMoveShouldSetPanResponderCapture?.({}, {dx: 20, dy: 2, vx: 0, vy: 0})).toBe(true);
    expect(g.onMoveShouldSetPanResponderCapture?.({}, {dx: 3, dy: 30, vx: 0, vy: 0})).toBe(false);
  });
});

describe("Table · as linhas deslizam ao reordenar", () => {
  const cols = [{key: "nome", header: "Nome", primary: true}, {key: "n", header: "N"}];
  const A = [{id: "a", nome: "Ana", n: "1"}, {id: "b", nome: "Bia", n: "2"}, {id: "c", nome: "Caio", n: "3"}];
  const medir = () => {
    const linhas = __instancias("Animated.View").filter((p) => typeof p.onLayout === "function");
    act(() => linhas.slice(-3).forEach((p, i) => (p.onLayout as (e: unknown) => void)({nativeEvent: {layout: {y: i * 60, height: 52}}})));
  };
  it("com `keyExtractor`, a troca de ordem pede a mola firme até o lugar novo", async () => {
    const {rerender} = render(<Envolve><Table columns={cols} rows={A} keyExtractor={(l) => l.id} /></Envolve>);
    await assentar(); medir();
    const antes = molas().length;
    rerender(<Envolve><Table columns={cols} rows={[...A].reverse()} keyExtractor={(l) => l.id} /></Envolve>);
    const novas = molas().slice(antes);
    expect(novas.length).toBeGreaterThan(0);
    expect(novas.every((m) => m.stiffness === t.spring.springFirm.stiffness && m.toValue === 0)).toBe(true);
  });
  it("com menos movimento, nada se move", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<Envolve><Table columns={cols} rows={A} keyExtractor={(l) => l.id} /></Envolve>);
    await assentar(); medir();
    const antes = molas().length;
    rerender(<Envolve><Table columns={cols} rows={[...A].reverse()} keyExtractor={(l) => l.id} /></Envolve>);
    expect(molas().length).toBe(antes);
  });
});

describe("KPI countUp · contar do zero", () => {
  const textos = () => __instancias("Text").map((p) => p.children).flat().filter((c) => typeof c === "string") as string[];
  it("nasce com os zeros; o leitor de tela ouve o valor", async () => {
    render(<Envolve><KPI label="Clientes" value="12.480" countUp /></Envolve>);
    expect(textos()).toContain("00.000");
    const nomes = [...__instancias("View"), ...__instancias("Card")].map((p) => p.accessibilityLabel).filter(Boolean);
    expect(nomes.some((n) => String(n).includes("12.480"))).toBe(true);
  });
  it("com menos movimento, o valor direto", async () => {
    __definirReduceMotion(true);
    render(<Envolve><KPI label="Clientes" value="12.480" countUp /></Envolve>);
    await assentar();
    expect(textos().at(-1)).toBe("12.480");
  });
});

describe("Timeline · a trilha que se desenha", () => {
  const itens = [{title: "Criado"}, {title: "Pago"}, {title: "Entregue"}];
  it("o trilho cresce com a mola suave e cada ponto entra com a firme", async () => {
    render(<Envolve><Timeline items={itens} /></Envolve>);
    await assentar();
    const m = molas();
    expect(m.filter((c) => c.stiffness === t.spring.springSmooth.stiffness).length).toBeGreaterThanOrEqual(1);
    expect(m.filter((c) => c.stiffness === t.spring.springFirm.stiffness).length).toBe(3);
  });
  it("com menos movimento, nada", async () => {
    __definirReduceMotion(true);
    render(<Envolve><Timeline items={itens} /></Envolve>);
    await assentar();
    expect(molas()).toHaveLength(0);
  });
});
