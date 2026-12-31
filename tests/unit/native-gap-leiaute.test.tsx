// Item 73 · a `Stack`, o `Cluster` e o `Grid` do nativo não aceitavam espaçamento; a web aceita `gap` com três nomes e os
// passos da escala. Os mesmos nomes aqui. O dublê não calcula layout; o que se prova é o pedido ao motor — e, no `Grid`,
// que a conta das colunas passa a usar o vão novo.
import {act, render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Card, Cluster, Grid, Stack, Text, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("dark", "comfortable");
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider>{children}</AureaProvider>;
const estiloDe = (id: string) => StyleSheet.flatten(__instancias("View").find((p) => p.testID === id)!.style);

describe("o gap da Stack, do Cluster e do Grid", () => {
  it.each([
    ["tight", t.size.space2], ["loose", t.size.space6], ["05", t.size.space05],
    ["2", t.size.space2], ["24", t.size.space24],
  ] as const)("gap=%s vale nas três peças", (gap, medida) => {
    render(<Envolve>
      <Stack testID="s" gap={gap}><Text>a</Text></Stack>
      <Cluster testID="c" gap={gap}><Text>a</Text></Cluster>
      <Grid testID="g" gap={gap}><Text>a</Text></Grid>
    </Envolve>);
    for (const id of ["s", "c", "g"]) expect(estiloDe(id).gap).toBe(medida);
  });

  it("sem gap, e com gap=normal, cada peça fica com o vão de sempre", () => {
    render(<Envolve>
      <Stack testID="s"><Text>a</Text></Stack>
      <Stack testID="sn" gap="normal"><Text>a</Text></Stack>
      <Cluster testID="cn" gap="normal"><Text>a</Text></Cluster>
      <Grid testID="gn" gap="normal"><Text>a</Text></Grid>
    </Envolve>);
    expect(estiloDe("s").gap).toBe(t.size.space4);
    expect(estiloDe("sn").gap).toBe(t.size.space4);
    expect(estiloDe("cn").gap).toBe(t.size.space3);
    expect(estiloDe("gn").gap).toBe(t.size.space4);
  });

  it("o style do app continua vencendo o gap", () => {
    render(<Envolve><Stack testID="s" gap="2" style={{gap: 5}}><Text>a</Text></Stack></Envolve>);
    expect(estiloDe("s").gap).toBe(5);
  });

  it("o Grid faz a conta das colunas com o vão novo", () => {
    render(<Envolve><Grid testID="g" gap="24" minColumnWidth={150}>
      <Card><Text>a</Text></Card><Card><Text>b</Text></Card></Grid></Envolve>);
    act(() => {
      (__instancias("View").find((p) => p.testID === "g")!.onLayout as (e: unknown) => void)(
        {nativeEvent: {layout: {x: 0, y: 0, width: 400, height: 200}}});
    });
    const celula = __instancias("View").filter((p) => StyleSheet.flatten(p.style)?.flexGrow === 1
      && StyleSheet.flatten(p.style)?.minWidth === 0).map((p) => StyleSheet.flatten(p.style)).at(-1)!;
    expect(celula.maxWidth).toBe((400 - t.size.space24) / 2);
  });
});
