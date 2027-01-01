// Leva 9 (01/01/2027) — a TRILHA DE COR do `Slider` (`channel`, `colorSpace`).
// As contas de cor do celular são uma cópia das da web (o pacote do celular não depende do da web): a primeira prova
// compara as duas, cor por cor.
import {render, act} from "@testing-library/react";
import {beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__instancias, __limpar, __ultimoGesto} from "./native-stubs/react-native";
import {AureaProvider, Slider, defaultStrings as f} from "../../packages/native/src/index.js";
import * as celular from "../../packages/native/src/cor.js";
import * as web from "../../packages/react/src/color.js";

const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light">{children}</AureaProvider>;
const alca = () => __instancias("View").filter((v) => v.accessibilityRole === "adjustable").at(-1)!;
const acao = (nome: "increment" | "decrement") => act(() => {
  (alca().onAccessibilityAction as (e: unknown) => void)({nativeEvent: {actionName: nome}});
});
const textos = () => __instancias("Text").map((t) => (typeof t.children === "string" ? t.children : "")).join("|");

beforeEach(() => { __limpar(); });

describe("leva 9 · as contas de cor são as da web", () => {
  const cores = ["#f76500", "#000000", "#ffffff", "#808080", "#12345678", "hsb(200, 0%, 40%)", "hsl(300, 50%, 25%)", "rgb(10, 200, 90)"];
  const canais = ["hue", "saturation", "brightness", "lightness", "red", "green", "blue", "alpha"] as const;
  it("ler, trocar um canal, escrever e dar nome", () => {
    for (const texto of cores) for (const ch of canais) {
      const a = celular.parseColor(texto)!, b = web.parseColor(texto)!;
      expect(a, texto).toEqual(b);
      const meio = (web.channelRange(ch).max + web.channelRange(ch).min) / 3;
      const na = celular.setChannel(a, ch, meio), nb = web.setChannel(b, ch, meio);
      expect(na).toEqual(nb);
      expect(celular.corToHex(na)).toBe(web.corToHex(nb));
      expect(celular.getChannel(na, ch)).toBeCloseTo(web.getChannel(nb, ch), 9);
      expect(celular.colorName(celular.hsbToRgb(na), f)).toBe(web.colorName(web.hsbToRgb(nb), f));
      expect(celular.formatChannel(ch, meio)).toBe(web.formatChannel(ch, meio));
    }
    expect(celular.parseColor("azul")).toBeNull();
  });
});

describe("leva 9 · Slider com channel", () => {
  it("o valor é a cor: o passo troca o canal e entrega o hex, e o leitor ouve o canal e o nome da cor", () => {
    const mudar = vi.fn(), soltar = vi.fn();
    render(<Envolve><Slider label="Hue" channel="hue" defaultValue="#ff0000" onValueChange={mudar} onValueCommitted={soltar} /></Envolve>);
    expect(alca().accessibilityLabel).toBe("Hue");
    expect((alca().accessibilityValue as {text: string}).text).toBe("Hue 0°, vivid red");
    acao("increment");
    expect(mudar).toHaveBeenLastCalledWith("#ff0400");
    expect(soltar).toHaveBeenLastCalledWith("#ff0400");
    expect((alca().accessibilityValue as {text: string}).text).toContain("Hue 1°");
    expect(textos()).toContain("1°");
    // o gradiente: sete paradas no matiz, sem preenchimento amarelo
    expect(__instancias("Stop").length).toBeGreaterThanOrEqual(7);
  });

  it("no cinza, o matiz é guardado: mexer nele não muda o hex, e a cor volta com ele", () => {
    const mudar = vi.fn();
    const {rerender} = render(<Envolve><Slider label="Hue" channel="hue" value="hsb(200, 0%, 40%)" onValueChange={mudar} /></Envolve>);
    acao("increment");
    expect(mudar).toHaveBeenLastCalledWith("#666666");
    rerender(<Envolve><Slider label="Hue" channel="hue" value="#666666" onValueChange={mudar} /></Envolve>);
    expect((alca().accessibilityValue as {text: string}).text).toContain("Hue 201°");
  });

  it("o alfa desenha o xadrez e entrega o hex com transparência", () => {
    const mudar = vi.fn();
    render(<Envolve><Slider label="Alpha" channel="alpha" defaultValue="#f76500" onValueChange={mudar} /></Envolve>);
    expect(__instancias("Pattern").length).toBeGreaterThan(0);
    acao("decrement");
    expect(mudar).toHaveBeenLastCalledWith("#f76500fc");
  });

  it("sem channel o deslizante é o de sempre", () => {
    render(<Envolve><Slider label="Volume" defaultValue={30} /></Envolve>);
    expect(__instancias("Stop")).toHaveLength(0);
    expect((alca().accessibilityValue as {text: string}).text).toBe("30");
  });
});
