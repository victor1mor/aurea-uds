// A AUDITORIA DA LEVA 7 (30/12/2026), o par do que a web consertou nesta leva: o sol do botão de tema é o amarelo puro em
// toda marca, e no `KPI` amarelo das marcas de letra branca a barra escolhida ficava igual às outras.
import {render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, KPI, ThemeToggle, criarRegistroDeIcones, resolverTokens, type AureaBrand} from "../../packages/native/src/index.js";
import {comOpacidade} from "../../packages/native/src/estilos.js";

beforeEach(() => __limpar());

const plano = (estilo: unknown) => (StyleSheet.flatten(estilo as never) ?? {}) as Record<string, string>;
const marcas = [undefined, "ember", "sun", "honey", "orange", "magenta", "violet", "indigo", "cobalt", "cyan", "turquoise", "emerald", "lime"] as const;
const barras = [{label: "Mai", value: "$41k", amount: 41}, {label: "Jun", value: "$48k", amount: 48}];

describe.each(marcas.map((m) => [m ?? "gold", m] as const))("%s", (_nome, marca) => {
  it.each(["light", "dark"] as const)("no tema %s, a barra escolhida se separa das outras no `KPI` amarelo", (tema) => {
    const t = resolverTokens(tema, "comfortable", undefined, marca as AureaBrand | undefined);
    render(<AureaProvider theme={tema} brand={marca as AureaBrand | undefined}>
      <KPI variant="brand" label="Receita" value="$48k" bars={barras} />
    </AureaProvider>);
    const [outra, escolhida] = __instancias("View").filter((v) => v.dataSet && (v.dataSet as Record<string, string>).aureaKpiBar)
      .map((v) => plano(v.style).backgroundColor);
    expect(escolhida).toBe(t.color.controlThumb);
    expect(outra).not.toBe(escolhida);
    // onde a letra da marca é escura, as outras continuam como estavam
    const letraBranca = t.color.primaryForeground.toLowerCase() === t.color.controlThumb.toLowerCase();
    expect(outra).toBe(letraBranca ? comOpacidade(t.color.primaryForeground, 0.5) : t.color.primaryForeground);
  });

  it("o sol do botão de tema é o amarelo puro", () => {
    const t = resolverTokens("dark", "comfortable", undefined, marca as AureaBrand | undefined);
    const cores: string[] = [];
    const Sol = (p: {color?: string}) => { cores.push(p.color!); return null; };
    render(<AureaProvider theme="dark" brand={marca as AureaBrand | undefined}
      icons={criarRegistroDeIcones({sun: Sol, "sun-fill": Sol} as never)}><ThemeToggle /></AureaProvider>);
    expect(cores.at(-1)).toBe(t.color.brandYellow);
  });
});
