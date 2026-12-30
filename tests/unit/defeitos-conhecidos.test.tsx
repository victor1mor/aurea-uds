// A LISTA DE DEFEITOS CONHECIDOS DAS PROVAS SÓ DIMINUI (item 97, 30/12/2026).
import {describe, it, expect} from "vitest";
import {CONHECIDOS} from "../visual/defeitos-conhecidos";

describe("os defeitos conhecidos", () => {
  it("o teto só desce", () => {
    expect(CONHECIDOS.length).toBeLessThanOrEqual(2);
  });
  it("cada um diz o motivo e onde é cobrado", () => {
    for (const c of CONHECIDOS) {
      expect(c.motivo.length, String(c.chave)).toBeGreaterThan(20);
      expect(c.chave.source.startsWith("^") || c.prova === "fonte-skin", `chave larga demais: ${c.chave}`).toBe(true);
    }
  });
});
