// O PAR NO CELULAR do item 9: o `Combobox` do nativo JÁ reconhecia a escolhida pelo `value` (`busca.tsx`), então aqui não
// há conserto — esta prova passa no código de antes e no de agora, e guarda o comportamento. O nativo não tem
// `MultiCombobox`.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {describe, expect, it} from "vitest";
import {__instancias} from "./native-stubs/react-native";
import {AureaProvider, Combobox, criarRegistroDeIcones} from "../../packages/native/src/index.js";

type Props = Record<string, unknown>;
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const ICONES = criarRegistroDeIcones({"caret-down": (() => null) as never, "check": (() => null) as never,
  "x": (() => null) as never, "magnifying-glass": (() => null) as never});
const ITENS = [{value: "a", label: "Apple"}, {value: "b", label: "Banana"}];
const opcoes = () => __instancias("Pressable").filter((p) => p.accessibilityRole === "menuitem").slice(-ITENS.length);

describe("Combobox do celular · a escolhida é a do mesmo `value`", () => {
  it("um objeto salvo, com o rótulo antigo, marca a opção da lista", async () => {
    render(<AureaProvider icons={ICONES}><Combobox testID="c" items={ITENS} value={{value: "b", label: "Banana (old)"}} /></AureaProvider>);
    await assentar();
    await act(async () => { (__instancias("Pressable").find((p) => p.testID === "c")!.onPress as () => void)(); });
    await assentar();
    expect(opcoes().map((p) => (p["aria-selected"] ?? (p.accessibilityState as Props).selected))).toEqual([false, true]);
  });
});
