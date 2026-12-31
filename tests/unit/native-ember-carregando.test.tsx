// O item 31 no celular: na Ember escura o `surface3` é mais escuro que o cartão, e o "carregando" e o trilho da barra
// sumiam (1,04:1). Passam a usar o `secondaryHover`, um cinza que ela já tem, como na web. Nas outras marcas e no claro,
// nada muda.
import {render} from "@testing-library/react";
import * as React from "react";
import {describe, expect, test} from "vitest";
import {StyleSheet, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Progress, Skeleton, resolverTokens} from "../../packages/native/src/index.js";

const plano = (e: unknown) => (StyleSheet.flatten(e as never) ?? {}) as Record<string, unknown>;
const fundos = () => __instancias("View").concat(__instancias("Animated.View")).map((p) => plano(p.style).backgroundColor);

describe("item 31 · no celular, o carregando se vê na Ember escura", () => {
  test("o esqueleto e o trilho usam o cinza mais claro que ela já tem", () => {
    const t = resolverTokens("dark", "comfortable", undefined, "ember");
    render(<AureaProvider theme="dark" brand="ember"><Skeleton height={16}/><Progress value={40}/></AureaProvider>);
    const usados = fundos();
    expect(usados.filter((c) => c === t.color.secondaryHover)).toHaveLength(2);
    expect(usados).not.toContain(t.color.surface3);
  });

  test.each([["light", "ember"], ["dark", null], ["light", null]] as const)("no %s da marca %s, continua o de sempre", (tema, marca) => {
    const t = resolverTokens(tema, "comfortable", undefined, marca ?? undefined);
    render(<AureaProvider theme={tema} brand={marca ?? undefined}><Skeleton height={16}/><Progress value={40}/></AureaProvider>);
    expect(fundos().filter((c) => c === t.color.surface3).length).toBeGreaterThanOrEqual(2);
  });
});
