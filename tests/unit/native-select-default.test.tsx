// A leva 9 (01/01/2027), sessão L: `defaultValue` no `Select` do celular. Provado contra o defeito: com o `inputs.tsx` de
// antes, o gatilho começa vazio e o toque na opção não muda o que ele mostra.
import {act, render} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__instancias} from "./native-stubs/react-native";
import {AureaProvider, Select, criarRegistroDeIcones} from "../../packages/native/src/index.js";

const ICONES = criarRegistroDeIcones({});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark" icons={ICONES}>{children}</AureaProvider>;
const itens = [{value: "a", label: "Alfa"}, {value: "b", label: "Beta"}];
const gatilho = () => __instancias("Pressable").filter((p) => p.accessibilityRole === "button" && p.accessibilityValue).at(-1)!;
const valor = () => (gatilho().accessibilityValue as {text?: string}).text;

describe("Select defaultValue", () => {
  it("começa escolhido; o toque na opção troca sozinho e avisa", () => {
    const f = vi.fn();
    render(<Envolve><Select items={itens} defaultValue="a" onValueChange={f} /></Envolve>);
    expect(valor()).toBe("Alfa");
    act(() => { (gatilho().onPress as () => void)(); });
    const opcoes = __instancias("Pressable").filter((p) => p.accessibilityRole === "menuitem");
    act(() => { (opcoes.at(-1)!.onPress as () => void)(); });
    expect(f).toHaveBeenCalledWith("b");
    expect(valor()).toBe("Beta");
  });
  it("o value do app manda; sem os dois, o gatilho não guarda nada", () => {
    for (const props of [{value: "a", defaultValue: "b"}, {}]) {
      __instancias("Pressable").length = 0;
      render(<Envolve><Select items={itens} {...props} /></Envolve>);
      act(() => { (gatilho().onPress as () => void)(); });
      const opcoes = __instancias("Pressable").filter((p) => p.accessibilityRole === "menuitem");
      act(() => { (opcoes.at(-1)!.onPress as () => void)(); });
      expect(valor()).toBe("value" in props ? "Alfa" : undefined);
    }
  });
});
