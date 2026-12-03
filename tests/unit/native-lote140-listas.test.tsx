// O LOTE 140 (03/12/2026), a parte do nativo — as listas com vida (o 1.0-G, a onda 3), o par da web:
//   · `Select`: o nome novo chega de BAIXO quando a opção vem depois da de antes, de CIMA quando vem antes, com a mola
//     suave; na primeira vez e com menos movimento, nada se move; as opções entram em cascata quando a folha abre;
//   · `Combobox`: o escolhido sobe ao campo com a mola suave; as opções entram em cascata quando a folha abre.
// Provado contra o defeito: com o pacote de antes (a 0.101.0), cada bloco reprova.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {describe, expect, it} from "vitest";
import {StyleSheet, __configsDeAnimacao, __definirReduceMotion, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Combobox, Select, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";

type Props = Record<string, unknown>;
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, unknown>;
const t = resolverTokens("dark", "comfortable");
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const interp = (v: unknown) => (v as {__interpolado?: unknown[]} | undefined)?.__interpolado;
const ICONES = criarRegistroDeIcones({"caret-down": (() => null) as never, "check": (() => null) as never,
  "x": (() => null) as never, "magnifying-glass": (() => null) as never});
const P = ({children}: {children: React.ReactNode}) => <AureaProvider icons={ICONES}>{children}</AureaProvider>;
const ITENS = [{value: "a", label: "Apple"}, {value: "b", label: "Banana"}, {value: "c", label: "Cherry"}];

/** O deslocamento de partida do nome no gatilho (o primeiro passo do `translateY`), ou `undefined` sem ele. */
const partidaDoNome = () => __instancias("Animated.View").map((p) => plano(p.style))
  .filter((e) => Array.isArray(e.transform) && (e.transform as Props[]).length === 1 && "translateY" in (e.transform as Props[])[0]
    && e.flexShrink === 1)
  .map((e) => interp((e.transform as Props[])[0].translateY)?.[0]).at(-1);

describe("Select · o nome novo chega de baixo ou de cima", () => {
  it("a opção que vem DEPOIS chega de baixo, com a mola suave", async () => {
    const {rerender} = render(<P><Select items={ITENS} value="a" /></P>);
    await assentar();
    const antes = molas().length;
    rerender(<P><Select items={ITENS} value="c" /></P>);
    await assentar();
    expect(molas().length).toBeGreaterThan(antes);
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    expect(partidaDoNome()).toBe(t.size.space2);
  });
  it("a opção que vem ANTES chega de cima", async () => {
    const {rerender} = render(<P><Select items={ITENS} value="c" /></P>);
    await assentar();
    rerender(<P><Select items={ITENS} value="a" /></P>);
    await assentar();
    expect(partidaDoNome()).toBe(-t.size.space2);
  });
  it("na primeira vez nada se move", async () => {
    const antes = molas().length;
    render(<P><Select items={ITENS} value="b" /></P>);
    await assentar();
    expect(molas().length).toBe(antes);
  });
  it("com menos movimento, nada se move", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<P><Select items={ITENS} value="a" /></P>);
    await assentar();
    const antes = molas().length;
    rerender(<P><Select items={ITENS} value="c" /></P>);
    await assentar();
    expect(molas().length).toBe(antes);
  });
});

describe("Select e Combobox · as opções entram em cascata quando a folha abre", () => {
  const cascata = () => __instancias("Animated.View").map((p) => plano(p.style))
    .filter((e) => Array.isArray(e.transform) && interp((e.transform as Props[])[0].translateY)?.[0] === -t.size.space1);
  it("Select", async () => {
    render(<P><Select testID="s" items={ITENS} value="a" /></P>);
    await assentar();
    await act(async () => { (__instancias("Pressable").find((p) => p.testID === "s")!.onPress as () => void)(); });
    await assentar();
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    expect(cascata().length).toBeGreaterThanOrEqual(3);
  });
  it("Combobox", async () => {
    render(<P><Combobox testID="c" items={ITENS} value={null} /></P>);
    await assentar();
    await act(async () => { (__instancias("Pressable").find((p) => p.testID === "c")!.onPress as () => void)(); });
    await assentar();
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    expect(cascata().length).toBeGreaterThanOrEqual(3);
  });
});

describe("Combobox · o escolhido sobe ao campo", () => {
  it("o nome novo sobe space2 com a mola suave; na primeira vez, nada", async () => {
    const {rerender} = render(<P><Combobox items={ITENS} value={ITENS[0]} /></P>);
    await assentar();
    const antes = molas().length;
    rerender(<P><Combobox items={ITENS} value={ITENS[2]} /></P>);
    await assentar();
    expect(molas().length).toBeGreaterThan(antes);
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    const sobe = __instancias("Animated.View").map((p) => plano(p.style))
      .filter((e) => e.flex === 1 && Array.isArray(e.transform))
      .map((e) => interp((e.transform as Props[])[0].translateY)?.[0]).at(-1);
    expect(sobe).toBe(t.size.space2);
  });
});

describe("Combobox · o x de limpar entra crescendo (a parte que esperou o lote 139)", () => {
  const escalaDoX = () => __instancias("Animated.View").map((p) => plano(p.style))
    .filter((e) => Array.isArray(e.transform) && "scale" in (e.transform as Props[])[0])
    .map((e) => interp((e.transform as Props[])[0].scale)?.[0]);
  it("quando surge uma escolha, o x cresce de 0,5 com a mola firme; na primeira vez e sem escolha, nada", async () => {
    const {rerender} = render(<P><Combobox items={ITENS} value={null} /></P>);
    await assentar();
    expect(escalaDoX()).toEqual([]);
    const antes = molas().length;
    rerender(<P><Combobox items={ITENS} value={ITENS[1]} /></P>);
    await assentar();
    expect(escalaDoX().at(-1)).toBe(0.5);
    expect(molas().slice(antes)).toContainEqual(expect.objectContaining({toValue: 1, ...t.spring.springFirm}));
  });
  it("clearable={false}: sem x", async () => {
    render(<P><Combobox items={ITENS} value={ITENS[1]} clearable={false} /></P>);
    await assentar();
    expect(escalaDoX()).toEqual([]);
  });
});
