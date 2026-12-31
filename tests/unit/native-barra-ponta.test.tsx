// No celular, a barra do gráfico arredonda só a ponta do dado, e a base fica reta, como na web. Antes, o `rx` do
// retângulo arredondava os quatro cantos. Abaixo de zero, a ponta é a de baixo.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {beforeEach, describe, expect, it} from "vitest";
import {__definirReduceMotion, __instancias, __limpar, StyleSheet} from "./native-stubs/react-native";
import {AureaProvider, Chart} from "../../packages/native/src/index.js";

const assentar = () => act(async () => { await Promise.resolve(); });

interface Barra { x: number; topo: number; fundo: number; cantoNoTopo: boolean; cantoNoFundo: boolean }

/** Cada barra, seja qual for o desenho: um `Rect` com `rx` arredonda os quatro cantos; num `Path`, só onde há arco. */
function barras(): Barra[] {
  const retangulos = __instancias("Rect").filter((p) => p.rx !== undefined).map((p) => ({
    x: p.x as number, topo: p.y as number, fundo: (p.y as number) + (p.height as number),
    cantoNoTopo: (p.rx as number) > 0, cantoNoFundo: (p.rx as number) > 0,
  }));
  const caminhos = __instancias("Path").filter((p) => p.stroke === undefined && p.fillOpacity === undefined && typeof p.d === "string")
    .map((p) => {
      const d = p.d as string;
      const [, x, base] = d.match(/^M([-\d.]+) ([-\d.]+)V/)!.map(Number);
      // O fim de cada arco (`A rx ry rotação grande sentido x y`) e a ponta: o `y` mais longe da base.
      const fins = [...d.matchAll(/A[-\d.]+ [-\d.]+ 0 0 [01] [-\d.]+ ([-\d.]+)/g)].map((m) => Number(m[1]));
      const raios = [...d.matchAll(/A([-\d.]+)/g)].map((m) => Number(m[1]));
      const ponta = fins.reduce((a, b) => (Math.abs(b - base!) > Math.abs(a - base!) ? b : a), base!);
      const topo = Math.min(base!, ponta), fundo = Math.max(base!, ponta);
      const junto = (y: number) => fins.some((f) => Math.abs(f - y) <= (raios[0] ?? 0) + 0.01);
      return {x: x!, topo, fundo, cantoNoTopo: junto(topo) && base !== topo, cantoNoFundo: junto(fundo) && base !== fundo};
    });
  return [...retangulos, ...caminhos].slice(-3);
}

async function desenhar(dados: number[]) {
  render(<AureaProvider><Chart labels={["a", "b", "c"]} series={[{name: "s", data: dados}]} mark="bar" label="s" /></AureaProvider>);
  await assentar();
  const caixa = __instancias("View").find((p) => StyleSheet.flatten(p.style as never)?.height === 220);
  act(() => { (caixa?.onLayout as (e: unknown) => void)?.({nativeEvent: {layout: {width: 344, height: 220}}}); });
}

beforeEach(() => { __limpar(); __definirReduceMotion(true); });

describe("Chart · a barra arredonda só a ponta", () => {
  it("acima de zero: cantos no topo, base reta", async () => {
    await desenhar([10, 20, 30]);
    const b = barras();
    expect(b).toHaveLength(3);
    expect(b.map((z) => [z.cantoNoTopo, z.cantoNoFundo])).toEqual([[true, false], [true, false], [true, false]]);
  });

  it("abaixo de zero a ponta é a de baixo, e a base continua reta", async () => {
    await desenhar([10, -20, 30]);
    const [acima, abaixo] = barras() as [Barra, Barra];
    expect([abaixo.cantoNoTopo, abaixo.cantoNoFundo]).toEqual([false, true]);
    // As duas se apoiam na mesma linha do zero.
    expect(abaixo.topo).toBeCloseTo(acima.fundo, 1);
  });
});
