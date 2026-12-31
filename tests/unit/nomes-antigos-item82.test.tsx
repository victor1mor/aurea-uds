// Item 82 (30/12/2026): os nomes públicos que estavam em português ganham o nome em inglês antes da 1.0, e o nome de antes
// continua funcionando como apelido. Aqui se prova o par: o novo existe e o antigo é a MESMA peça (ou dá a mesma resposta).
import {act, render} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";

import {
  ALERT_ICONS, AureaProvider, Field, ICONE_DA_VARIANTE, InputGroup, Toast, comOpacidade, createGlyph,
  createIconRegistry, createStyles, criarFolha, criarGlifo, criarRegistroDeIcones, formatBadgeCount, formatNumber,
  formatarContagem, formatarNumero, gravidadeDoEstado, lerNumero, localeSeparators, parseNumber, resolveTokens,
  resolverTokens, separadoresDoLocale, stateSeverity, useCampo, useField, useGrupoDeCampo, useInputGroup, withOpacity,
} from "../../packages/native/src/index.js";
import {aceitaTipo, formatSize, formatarTamanho, matchesAccept} from "../../packages/native/src/arquivo.js";
import {
  BREAKPOINTS, CONTAINER_BREAKPOINTS, ESCALA, ESCALA_CONTAINER,
} from "../../packages/react/src/index.js";

const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider>{children}</AureaProvider>;

describe("o nome antigo é a mesma peça do novo", () => {
  it.each([
    ["criarFolha", criarFolha, createStyles],
    ["comOpacidade", comOpacidade, withOpacity],
    ["resolverTokens", resolverTokens, resolveTokens],
    ["criarRegistroDeIcones", criarRegistroDeIcones, createIconRegistry],
    ["criarGlifo", criarGlifo, createGlyph],
    ["ICONE_DA_VARIANTE", ICONE_DA_VARIANTE, ALERT_ICONS],
    ["formatarContagem", formatarContagem, formatBadgeCount],
    ["gravidadeDoEstado", gravidadeDoEstado, stateSeverity],
    ["useCampo", useCampo, useField],
    ["useGrupoDeCampo", useGrupoDeCampo, useInputGroup],
    ["formatarNumero", formatarNumero, formatNumber],
    ["lerNumero", lerNumero, parseNumber],
    ["formatarTamanho", formatarTamanho, formatSize],
    ["aceitaTipo", aceitaTipo, matchesAccept],
  ] as const)("%s", (_nome, antigo, novo) => {
    expect(novo).toBeDefined();
    expect(antigo).toBe(novo);
  });

  it("a escala da web: ESCALA e ESCALA_CONTAINER têm os mesmos pontos de BREAKPOINTS e CONTAINER_BREAKPOINTS", () => {
    expect(Object.keys(BREAKPOINTS).length).toBeGreaterThan(0);
    expect(ESCALA).toEqual(BREAKPOINTS);
    expect(ESCALA_CONTAINER).toEqual(CONTAINER_BREAKPOINTS);
  });

  it("os separadores: o nome novo diz group, e o antigo devolve o que sempre devolveu, com grupo", () => {
    expect(localeSeparators("de-DE")).toEqual({decimal: ",", group: "."});
    expect(separadoresDoLocale("de-DE")).toStrictEqual({decimal: ",", grupo: "."});
    expect(separadoresDoLocale("de-DE")).toBe(separadoresDoLocale("de-DE"));
  });
});

describe("os campos dos contextos de formulário", () => {
  it("o Field entrega invalid e, com o nome antigo, invalido", () => {
    let visto: ReturnType<typeof useField> = null;
    const Espia = () => { visto = useCampo(); return null; };
    render(<Envolve><Field label="x" error="ruim"><Espia /></Field></Envolve>);
    expect(visto!.invalid).toBe(true);
    expect(visto!.invalido).toBe(true);
  });

  it("o InputGroup entrega onFocusChange e, com o nome antigo, aoFocar", () => {
    let visto: ReturnType<typeof useInputGroup> = null;
    const Espia = () => { visto = useGrupoDeCampo(); return null; };
    render(<Envolve><InputGroup><Espia /></InputGroup></Envolve>);
    expect(typeof visto!.onFocusChange).toBe("function");
    expect(visto!.aoFocar).toBe(visto!.onFocusChange);
  });
});

describe("o aviso solto aceita o lugar na pilha pelos dois nomes", () => {
  const lugar = {deslocamento: 0, escala: 1, atras: false, alturaPresa: 44, aoMedir: vi.fn(), aoTocarAtras: vi.fn()};
  const altura = () => {
    const caixa = __instancias("Animated.View").filter((p) => p.testID === "toast-t").at(-1)!;
    return (StyleSheet.flatten(caixa.style) as {height?: number}).height;
  };

  it.each(["stack", "pilha"] as const)("%s", async (prop) => {
    __limpar();
    render(<Envolve><Toast toast={{id: "t", title: "Salvo"}} onClose={() => {}} {...{[prop]: lugar}} /></Envolve>);
    await act(async () => { await Promise.resolve(); });
    expect(altura()).toBe(44);
  });
});

describe("os outros dois nomes publicados", () => {
  it("o arquivo da tabela dos ícones responde pelo nome novo e pelo antigo, e é o mesmo", () => {
    const {exports} = JSON.parse(readFileSync("packages/icons/package.json", "utf8")) as {exports: Record<string, string>};
    expect(exports["./carbon-to-phosphor.json"]).toBeDefined();
    expect(exports["./carbon-to-phosphor.json"]).toBe(exports["./carbon-para-phosphor.json"]);
  });

  it("os tokens do nativo dizem REM_IN_DP e REM_EM_DP com o mesmo valor", async () => {
    const tokens = await import("../../packages/tokens/dist/aurea.tokens.native.js") as Record<string, unknown>;
    expect(tokens.REM_IN_DP).toBe(16);
    expect(tokens.REM_EM_DP).toBe(16);
  });
});
