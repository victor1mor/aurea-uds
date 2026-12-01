// O lote 128 (01/12/2026) · a paridade web × nativo, parte 2, a regra do Victor de 24/11/2026: o `Avatar` do nativo ganha o
// que a web tem desde 15/10/2026 — `tone` (a cor da letra de reserva) e `emphasis="soft"` (o fundo clarinho do tom).
//   · com tom, a letra no acento do tom (o par `-400` dos estados; na marca, o destaque) e o fundo no `surface3` (o
//     `--surface-3` da web; na Ember escura ele não é o `secondary`);
//   · `soft`, o `-bg` dos quatro estados, e a marca a 14%;
//   · o neutro fica como era (com ou sem `soft`: na web a regra do neutro vence).
// Provado contra o defeito: com o código de antes, as duas props caíam fora e o avatar saía sempre com o fundo do neutro e a
// letra na cor do texto.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Avatar, comOpacidade, resolverTokens} from "../../packages/native/src/index.js";

const estilo = (p: Record<string, unknown>) => StyleSheet.flatten(p.style) ?? {};
const caixa = () => __instancias("View").map(estilo).find((e) => e.width != null && e.width === e.height && e.overflow === "hidden")!;
const letra = (s: string) => estilo(__instancias("Text").find((p) => [p.children].flat().includes(s))!);

for (const [tema, brand] of [["light", undefined], ["dark", undefined], ["light", "ember"], ["dark", "ember"]] as const) {
  const t = resolverTokens(tema, "comfortable", undefined, brand);
  const Palco = ({children}: {children: React.ReactNode}) => <AureaProvider theme={tema} brand={brand}>{children}</AureaProvider>;
  describe(`Avatar do nativo · tone e emphasis (${brand ?? "gold"}, ${tema})`, () => {
    it("com tom, a letra no acento do tom e o fundo no surface3 (o --surface-3 da web)", () => {
      render(<Palco><Avatar fallback="AB" tone="danger" /></Palco>);
      expect(letra("AB").color).toBe(t.color.danger400);
      expect(caixa().backgroundColor).toBe(t.color.surface3);
    });
    it("a marca: a letra no destaque", () => {
      render(<Palco><Avatar fallback="AB" tone="brand" /></Palco>);
      expect(letra("AB").color).toBe(t.color.primaryEmphasis);
    });
    it("soft: o -bg do estado; a marca a 14%", () => {
      render(<Palco><Avatar fallback="IN" tone="info" emphasis="soft" /></Palco>);
      expect(caixa().backgroundColor).toBe(t.color.infoBg);
      render(<Palco><Avatar fallback="BR" tone="brand" emphasis="soft" /></Palco>);
      const fundos = __instancias("View").map(estilo).filter((e) => e.width != null && e.width === e.height && e.overflow === "hidden");
      expect(fundos.at(-1)!.backgroundColor).toBe(comOpacidade(t.color.primary, 0.14));
    });
    it("o neutro fica como era, com e sem soft", () => {
      render(<Palco><Avatar fallback="NE" /></Palco>);
      const antes = caixa().backgroundColor;
      expect(letra("NE").color).not.toBe(t.color.danger400);
      render(<Palco><Avatar fallback="NS" emphasis="soft" /></Palco>);
      const fundos = __instancias("View").map(estilo).filter((e) => e.width != null && e.width === e.height && e.overflow === "hidden");
      expect(fundos.at(-1)!.backgroundColor).toBe(antes);
    });
  });
}
