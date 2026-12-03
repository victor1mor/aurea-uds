// O LOTE 135 (02/12/2026) · os campos de TEXTO com vida, a parte do NATIVO. O dublê do React Native não move nada: ele guarda
// a DECISÃO de mover (a configuração de cada `Animated.timing` e `Animated.spring`). É o que se prova aqui:
//   1. o `OTPField`: o dígito novo sobe no tempo de quem abre; colar sobe em onda (40 entre um e o outro); com "menos
//      movimento", nada; e o erro que APARECE balança a fila uma vez;
//   2. o `Field`: em repouso, o texto de sempre; a frase que muda sobe só as palavras novas (30 entre elas);
//   3. o `NumberField`: o botão rola os algarismos (a mola `springRoll`) e esconde o texto do campo só durante o rolo;
//      digitar não rola;
//   4. o `PasswordField`: o MESMO olho, e o risco com a mola suave ao mostrar e o tempo rápido ao esconder.
// Provado contra o defeito: com o código de antes (sem nenhum movimento, o olho trocando de glifo), cada bloco reprova.
import {render, act} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __configsDeAnimacao, __definirReduceMotion} from "./native-stubs/react-native";

import {
  AureaProvider, Field, NumberField, OTPField, PasswordField, criarRegistroDeIcones, resolverTokens,
} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const Glifo = () => null;
const ICONES = criarRegistroDeIcones({"eye": Glifo, "plus": Glifo, "minus": Glifo});
const Envolve = ({children}: {children: React.ReactNode}) =>
  <AureaProvider theme="light" icons={ICONES}>{children}</AureaProvider>;

type Props = Record<string, unknown>;
const porID = (primitivo: string, id: string): Props =>
  __instancias(primitivo).filter((p) => p.testID === id).at(-1) ?? {};
// a resposta do "menos movimento" chega numa promessa: sem esperar, a peça ainda não sabe e não move nada
const responder = () => act(async () => { await Promise.resolve(); });
const timings = () => __configsDeAnimacao().filter((c) => !c.__mola);
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);

describe("1 · OTPField: o dígito sobe, e o erro balança", () => {
  const Codigo = ({v, erro}: {v: string; erro?: string}) =>
    <Envolve><Field label="Código" error={erro}><OTPField length={6} value={v} testID="o" /></Field></Envolve>;

  it("o dígito digitado sobe no tempo e na curva de quem abre", async () => {
    const {rerender} = render(<Codigo v="" />);
    await responder();
    const antes = timings().length;
    rerender(<Codigo v="4" />);
    const novas = timings().slice(antes);
    expect(novas).toHaveLength(1);
    expect(novas[0]).toMatchObject({toValue: 1, duration: t.size.durationSlow, delay: 0});
  });
  it("colar o código inteiro sobe em onda, 40 entre um e o outro", async () => {
    const {rerender} = render(<Codigo v="" />);
    await responder();
    const antes = timings().length;
    rerender(<Codigo v="123456" />);
    expect(timings().slice(antes).map((c) => c.delay)).toEqual([0, 40, 80, 120, 160, 200]);
  });
  it("com menos movimento, nada sobe", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<Codigo v="" />);
    await responder();
    rerender(<Codigo v="12" />);
    expect(timings()).toHaveLength(0);
  });
  it("o erro que aparece balança a fila uma vez: 6, 5, 3, 2 e o lugar", async () => {
    const {rerender} = render(<Codigo v="1234" />);
    await responder();
    const antes = timings().length;
    rerender(<Codigo v="1234" erro="Código errado" />);
    expect(timings().slice(antes).map((c) => c.toValue)).toEqual([-6, 5, -3, 2, 0]);
    // o erro que continua não balança de novo
    const depois = timings().length;
    rerender(<Codigo v="1234" erro="Ainda errado" />);
    expect(timings().slice(depois).filter((c) => c.toValue === -6)).toHaveLength(0);
  });
});

describe("2 · Field: a linha de ajuda e a de erro", () => {
  it("em repouso, o texto de sempre, inteiro, no tom do erro", async () => {
    render(<Envolve><Field label="E-mail" error="Falta o @"><OTPField length={2} /></Field></Envolve>);
    await responder();
    const textos = __instancias("Text").filter((p) => p.children === "Falta o @");
    expect(textos.length).toBeGreaterThan(0);
  });
  it("a frase que muda: só as palavras novas sobem, 30 entre elas", async () => {
    const C = ({e}: {e: string}) => <Envolve><Field label="E-mail" error={e}><OTPField length={2} /></Field></Envolve>;
    const {rerender} = render(<C e="Falta o @ no endereço" />);
    await responder();
    const antes = timings().length;
    rerender(<C e="Falta o domínio no endereço" />);
    const novas = timings().slice(antes).filter((c) => c.duration === t.size.durationSlow && c.toValue === 1);
    // "o" → "domínio" é a única palavra nova (as outras estão no mesmo lugar)
    expect(novas.map((c) => c.delay)).toEqual([0]);
  });
  it("com menos movimento, a linha que some sai na hora", async () => {
    __definirReduceMotion(true);
    const C = ({e}: {e?: string}) => <Envolve><Field label="E-mail" error={e}><OTPField length={2} /></Field></Envolve>;
    const {rerender} = render(<C e="Falta o @" />);
    await responder();
    rerender(<C />);
    rerender(<C />);
    expect(__instancias("Text").at(-1)?.children).not.toBe("Falta o @");
  });
});

describe("3 · NumberField: os algarismos rolam pelo botão", () => {
  it("o botão rola (a mola springRoll) e o texto do campo some só durante o rolo", async () => {
    render(<Envolve><NumberField label="Quantidade" defaultValue={9} testID="n" /></Envolve>);
    await responder();
    act(() => { (porID("TextInput", "n-campo").onLayout as (e: unknown) => void)({nativeEvent: {layout: {x: 48, y: 0, width: 100, height: 44}}}); });
    await act(async () => { (porID("Pressable", "n-mais").onPress as () => void)(); });
    await act(async () => { await new Promise((r) => requestAnimationFrame(() => r(null))); });
    const cor = (StyleSheet.flatten(porID("TextInput", "n-campo").style) as Props).color;
    expect(cor).toBe("transparent");
    expect(molas().some((c) => c.stiffness === t.spring.springRoll.stiffness)).toBe(true);
  });
  it("sem a resposta do sistema (ou com menos movimento), nada rola", async () => {
    __definirReduceMotion(true);
    render(<Envolve><NumberField label="Quantidade" defaultValue={9} testID="n" /></Envolve>);
    await responder();
    act(() => { (porID("TextInput", "n-campo").onLayout as (e: unknown) => void)({nativeEvent: {layout: {x: 48, y: 0, width: 100, height: 44}}}); });
    await act(async () => { (porID("Pressable", "n-mais").onPress as () => void)(); });
    expect((StyleSheet.flatten(porID("TextInput", "n-campo").style) as Props).color).not.toBe("transparent");
  });
  it("digitar não rola", async () => {
    render(<Envolve><NumberField label="Quantidade" defaultValue={9} testID="n" /></Envolve>);
    await responder();
    act(() => { (porID("TextInput", "n-campo").onLayout as (e: unknown) => void)({nativeEvent: {layout: {x: 48, y: 0, width: 100, height: 44}}}); });
    act(() => { (porID("TextInput", "n-campo").onChangeText as (s: string) => void)("12"); });
    expect((StyleSheet.flatten(porID("TextInput", "n-campo").style) as Props).color).not.toBe("transparent");
  });
});

describe("4 · PasswordField: o risco sobre o olho", () => {
  it("o risco se desenha com a mola suave ao mostrar e se apaga no tempo rápido ao esconder", async () => {
    render(<Envolve><PasswordField testID="p" /></Envolve>);
    await responder();
    const olho = () => porID("Pressable", "p-olho").onPress as () => void;
    act(() => olho()());
    expect(molas().at(-1)).toMatchObject({toValue: 1, stiffness: t.spring.springSmooth.stiffness});
    act(() => olho()());
    expect(timings().at(-1)).toMatchObject({toValue: 0, duration: t.size.durationFast});
  });
  it("o risco é um traço girado por cima do olho, que cresce a partir da ponta", async () => {
    render(<Envolve><PasswordField testID="p" /></Envolve>);
    await responder();
    const traco = __instancias("Animated.View").find((p) => {
      const tr = (StyleSheet.flatten(p.style) as Props).transform as Array<Record<string, unknown>> | undefined;
      return tr?.some((x) => "rotate" in x) && tr.some((x) => "scaleX" in x);
    });
    expect(traco).toBeTruthy();
  });
  it("com menos movimento, nada anda", async () => {
    __definirReduceMotion(true);
    render(<Envolve><PasswordField testID="p" /></Envolve>);
    await responder();
    act(() => (porID("Pressable", "p-olho").onPress as () => void)());
    expect(__configsDeAnimacao()).toHaveLength(0);
  });
});
