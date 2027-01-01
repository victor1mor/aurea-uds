// A leva 9 (01/01/2027), sessão L: `onCheckedChange`, `labelHidden`, `indeterminate` e `indicatorPlacement` no celular.
// Provado contra o defeito: com o `inputs.tsx` de antes (a 0.121.1), o nome continua na tela, o meio-marcado não existe, a
// chave não vai para o fim e o `onCheckedChange` não roda na caixa e no rádio.
import {render} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__instancias, StyleSheet} from "./native-stubs/react-native";
import {AureaProvider, Checkbox, Radio, Switch, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("dark", "comfortable");
const ICONES = criarRegistroDeIcones({});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark" icons={ICONES}>{children}</AureaProvider>;
const estilo = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const ultimo = () => __instancias("Pressable").at(-1)!;

describe("onCheckedChange na caixa e no rádio", () => {
  it.each([["Checkbox", Checkbox], ["Radio", Radio]] as const)("%s: roda antes do onChange", (_, Peca) => {
    const ordem: string[] = [];
    render(<Envolve><Peca label="a" checked={false} onCheckedChange={(v) => ordem.push(`c${v}`)} onChange={(v) => ordem.push(`o${v}`)} /></Envolve>);
    (ultimo().onPress as () => void)();
    expect(ordem).toEqual(["ctrue", "otrue"]);
  });
  it("o rádio já escolhido não avisa", () => {
    const f = vi.fn();
    render(<Envolve><Radio label="a" checked onCheckedChange={f} /></Envolve>);
    (ultimo().onPress as () => void)();
    expect(f).not.toHaveBeenCalled();
  });
});

describe("labelHidden", () => {
  it.each([["Checkbox", Checkbox], ["Radio", Radio], ["Switch", Switch]] as const)(
    "%s: o nome e a descrição saem da tela e ficam no leitor", (_, Peca) => {
      const {container} = render(<Envolve><Peca label="Avisos" description="por e-mail" labelHidden checked={false} /></Envolve>);
      expect(container.textContent).toBe("");
      expect(ultimo().accessibilityLabel).toBe("Avisos");
      expect(ultimo().accessibilityHint).toBe("por e-mail");
    });
});

describe("Checkbox indeterminate", () => {
  const Path = () => __instancias("Path").at(-1);
  it("desenha o tracinho no fundo de marcada e o leitor diz misto", () => {
    render(<Envolve><Checkbox label="Todos" checked={false} indeterminate /></Envolve>);
    expect((ultimo() as {"aria-checked"?: unknown})["aria-checked"]).toBe("mixed");
    expect(Path()?.d).toBe("M4 8h8");
    expect(__instancias("View").map(estilo).some((e) => e.width === t.size.space6 && e.backgroundColor === t.color.controlSelected)).toBe(true);
  });
  it("manda no desenho por cima do marcado, e o toque chama o onChange com o contrário do checked", () => {
    const f = vi.fn();
    render(<Envolve><Checkbox label="Todos" checked indeterminate onChange={f} /></Envolve>);
    expect(Path()?.d).toBe("M4 8h8");
    (ultimo().onPress as () => void)();
    expect(f).toHaveBeenCalledWith(false);
  });
  it("sem ele, o visto de sempre", () => {
    render(<Envolve><Checkbox label="Um" checked /></Envolve>);
    expect(Path()?.d).toBe("M3.5 8.5l3 3 6-7");
  });
  it("na cápsula de sucesso, a caixa fica verde e a cápsula não", () => {
    render(<Envolve><Checkbox label="Feito" variant="pill" tone="success" checked={false} indeterminate /></Envolve>);
    const verde = t.color.success400 ?? t.color.success;
    expect(__instancias("View").map(estilo).some((e) => e.backgroundColor === verde)).toBe(true);
    expect(estilo(ultimo()).backgroundColor).not.toBe(t.color.successBg);
  });
});

describe("Switch indicatorPlacement", () => {
  // a raiz desenha [chave antes, coluna de texto, chave depois]; só um dos dois lugares leva a chave
  const filhos = (el: React.ReactElement) => {
    render(<Envolve>{el}</Envolve>);
    return (ultimo().children as Array<React.ReactElement | null | false>);
  };
  it("end: a chave é o último filho; sem a opção, o primeiro", () => {
    const fim = filhos(<Switch label="Avisos" indicatorPlacement="end" checked />);
    expect(fim[0]).toBeFalsy();
    expect(fim[2]).toBeTruthy();
    const comeco = filhos(<Switch label="Avisos" checked />);
    expect(comeco[0]).toBeTruthy();
    expect(comeco[2]).toBeFalsy();
  });
});
