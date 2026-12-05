// O LOTE 152 (04/12/2026), o celular: o rótulo do `KPI` entra do lado em que o número andou (o par da web). Montado, nada se
// move; quando o rótulo muda, ele entra com a mola suave; com menos movimento, troca de uma vez.
// Provado contra o defeito: com o pacote de antes (a 0.110.0), a troca do rótulo não move nada (o primeiro teste reprova).
import {render} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {act} from "react";
import {__configsDeAnimacao, __definirReduceMotion, __limpar} from "./native-stubs/react-native";
import {AureaProvider, KPI, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const kpi = (label: string, value: string) => <AureaProvider theme="light"><KPI label={label} value={value} /></AureaProvider>;

beforeEach(() => { __limpar(); __definirReduceMotion(false); });
afterEach(() => { __definirReduceMotion(false); });

describe("KPI · o rótulo entra", () => {
  it("montado, nada se move; quando o rótulo muda, ele entra com a mola suave", async () => {
    const {rerender} = render(kpi("This week", "310"));
    await assentar();
    expect(molas()).toHaveLength(0);
    rerender(kpi("This month", "310"));
    await assentar();
    expect(molas()).toContainEqual(expect.objectContaining({toValue: 1, stiffness: t.spring.springSmooth.stiffness}));
  });
  it("com menos movimento, o rótulo troca de uma vez", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(kpi("This week", "310"));
    await assentar();
    rerender(kpi("This month", "1,240"));
    await assentar();
    expect(molas()).toHaveLength(0);
  });
});
