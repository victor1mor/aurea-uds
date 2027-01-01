// Leva 9 (01/01/2027) — o `OTPField` do nativo ganha `groupSize` (o tracinho) e `variant` (o cinza do secundário).
import {render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {__instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, OTPField, resolverTokens} from "../../packages/native/src/index.js";

const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light">{children}</AureaProvider>;

beforeEach(() => { __limpar(); });

describe("leva 9 · OTPField", () => {
  const traco = () => __instancias("View").filter((v) => /^o-traco-/.test(String(v.testID)));
  it("`groupSize` põe o tracinho entre os grupos, e só entre eles", () => {
    render(<Envolve><OTPField testID="o" length={6} groupSize={3} /></Envolve>);
    expect(new Set(traco().map((v) => v.testID))).toEqual(new Set(["o-traco-2"]));
    __limpar();
    render(<Envolve><OTPField testID="o" length={6} /></Envolve>);
    expect(traco()).toHaveLength(0);
  });
  it("`variant=\"secondary\"` pinta o cinza do secundário sem a sombra", () => {
    const t = resolverTokens("light", "comfortable");
    render(<Envolve><OTPField testID="o" length={4} variant="secondary" /></Envolve>);
    const casa = __instancias("View").filter((v) => v.testID === "o-casa-0").at(-1)!;
    const estilo = Object.assign({}, ...[casa.style].flat(5).filter(Boolean));
    expect(estilo.backgroundColor).toBe(t.color.secondary);
    expect(estilo.boxShadow).toEqual([]);
  });
});
