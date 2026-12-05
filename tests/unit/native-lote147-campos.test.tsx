// O LOTE 147 (04/12/2026) · os efeitos do kit que faltavam nos CAMPOS DE TEXTO, a parte do NATIVO. O dublê do React Native
// não move nada: ele guarda a DECISÃO de mover (a configuração de cada `Animated.timing` e `Animated.spring`). Aqui:
//   1. o `Field`: a palavra com número que muda rola (a mola `springRoll`), em vez de subir;
//   2. o `NumberField`: segurar repete e acelera (400 ms, depois 150 × 0,86… até 40); o toque rápido continua um passo só;
//      no limite, o segurar faz o número forçar (a mola firme com velocidade, para cima no +);
//   3. o `OTPField`: o anel desliza de uma casa para a outra (a mola firme), e a casa nova não pinta a borda dela enquanto isso;
//   4. o `PasswordField`: a troca faz o texto aparecer de 0,35;
//   5. o `Checkbox`: o fundo cresce de 0,6 (uma camada que só existe durante a entrada);
//   6. o `FileInput`: a linha tirada fecha antes de sair (o app só ouve a remoção no fim);
//   7. o `SearchField`: o x entra crescendo de 0,5 com a mola firme.
// Provado contra o defeito: com o código de antes (o `main` 0.110.0), cada bloco reprova.
import {render, act} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __configsDeAnimacao, __definirReduceMotion} from "./native-stubs/react-native";

import {
  AureaProvider, Checkbox, Field, NumberField, OTPField, PasswordField, SearchField, criarRegistroDeIcones, resolverTokens,
} from "../../packages/native/src/index.js";
import {FileInput} from "../../packages/native/src/arquivo.js";

const t = resolverTokens("light", "comfortable");
const Glifo = () => null;
const ICONES = criarRegistroDeIcones({"eye": Glifo, "plus": Glifo, "minus": Glifo, "x": Glifo, "magnifying-glass": Glifo,
  "paperclip": Glifo, "file-text": Glifo});
const Envolve = ({children}: {children: React.ReactNode}) =>
  <AureaProvider theme="light" icons={ICONES}>{children}</AureaProvider>;

type Props = Record<string, unknown>;
const porID = (primitivo: string, id: string): Props =>
  __instancias(primitivo).filter((p) => p.testID === id).at(-1) ?? {};
const responder = () => act(async () => { await Promise.resolve(); });
const timings = () => __configsDeAnimacao().filter((c) => !c.__mola);
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const quadro = () => act(async () => { await new Promise((r) => requestAnimationFrame(() => r(null))); });
afterEach(() => { vi.useRealTimers(); });

describe("1 · Field: a palavra com número que muda rola", () => {
  const C = ({e}: {e: string}) => <Envolve><Field label="Senha" error={e}><OTPField length={2} /></Field></Envolve>;
  it("\"Mínimo 8 caracteres\" → \"Mínimo 12 caracteres\": o 12 rola (springRoll) e nenhuma palavra sobe", async () => {
    const {rerender} = render(<C e="Mínimo 8 caracteres" />);
    await responder();
    const antesT = timings().length, antesM = molas().length;
    rerender(<C e="Mínimo 12 caracteres" />);
    await quadro();
    expect(timings().slice(antesT).filter((c) => c.duration === t.size.durationSlow && c.toValue === 1)).toHaveLength(0);
    expect(molas().slice(antesM).some((c) => c.stiffness === t.spring.springRoll.stiffness)).toBe(true);
  });
});

describe("2 · NumberField: segurar acelera; no limite, o número força", () => {
  const montar = (p: Props = {}) => {
    const mudou = vi.fn();
    render(<Envolve><NumberField label="Quantidade" defaultValue={0} testID="n" onValueChange={mudou} {...p} /></Envolve>);
    return mudou;
  };
  const andar = (ms: number) => { for (let i = 0; i < ms; i += 10) act(() => { vi.advanceTimersByTime(10); }); };
  it("segurar: nada até os 400 ms, então um passo, o seguinte 150 ms depois, e acelerando", async () => {
    vi.useFakeTimers();
    const mudou = montar();
    act(() => { (porID("Pressable", "n-mais").onPressIn as () => void)(); });
    andar(390);
    expect(mudou).toHaveBeenCalledTimes(0);
    andar(10);
    expect(mudou).toHaveBeenLastCalledWith(1);
    andar(140);
    expect(mudou).toHaveBeenCalledTimes(1);
    andar(10);
    expect(mudou).toHaveBeenLastCalledWith(2);
    andar(130);
    expect(mudou).toHaveBeenLastCalledWith(3);
    act(() => { (porID("Pressable", "n-mais").onPressOut as () => void)(); });
    // o soltar de um segurar que andou NÃO dá mais um passo
    act(() => { (porID("Pressable", "n-mais").onPress as () => void)(); });
    andar(500);
    expect(mudou).toHaveBeenCalledTimes(3);
  });
  it("o toque rápido continua um passo só", async () => {
    vi.useFakeTimers();
    const mudou = montar();
    act(() => { (porID("Pressable", "n-mais").onPressIn as () => void)(); });
    andar(100);
    act(() => { (porID("Pressable", "n-mais").onPressOut as () => void)(); (porID("Pressable", "n-mais").onPress as () => void)(); });
    andar(600);
    expect(mudou).toHaveBeenCalledTimes(1);
  });
  it("segurando até o limite, o número força: a mola firme com velocidade para cima, e o relógio para", async () => {
    const mudou = montar({defaultValue: 0, max: 1});
    await responder();
    act(() => { (porID("TextInput", "n-campo").onLayout as (e: unknown) => void)({nativeEvent: {layout: {x: 48, y: 0, width: 100, height: 44}}}); });
    vi.useFakeTimers();
    act(() => { (porID("Pressable", "n-mais").onPressIn as () => void)(); });
    andar(400);
    expect(mudou).toHaveBeenLastCalledWith(1);
    const antes = molas().length;
    andar(200);
    const forca = molas().slice(antes).find((c) => c.stiffness === t.spring.springFirm.stiffness && c.toValue === 0);
    expect(forca).toBeTruthy();
    expect(forca!.velocity as number).toBeLessThan(0);
    expect(mudou).toHaveBeenCalledTimes(1);
  });
});

describe("3 · OTPField: o anel desliza de uma casa para a outra", () => {
  it("a casa da vez que anda pede a mola firme e desenha o anel por cima; a casa nova fica sem a borda dela", async () => {
    const C = ({v}: {v: string}) => <Envolve><OTPField length={4} value={v} testID="o" /></Envolve>;
    const {rerender} = render(<C v="" />);
    await responder();
    for (let i = 0; i < 4; i++) act(() => { (porID("View", `o-casa-${i}`).onLayout as (e: unknown) => void)({nativeEvent: {layout: {x: i * 52, y: 0, width: 44, height: 48}}}); });
    act(() => { (porID("TextInput", "o-campo").onFocus as () => void)(); });
    const antes = molas().length;
    rerender(<C v="1" />);
    await responder();
    expect(molas().slice(antes).some((c) => c.stiffness === t.spring.springFirm.stiffness && c.toValue === 1)).toBe(true);
    const anel = __instancias("Animated.View").find((p) => {
      const e = StyleSheet.flatten(p.style) as Props;
      return e.position === "absolute" && e.borderWidth === t.size.focusWidth;
    });
    expect(anel).toBeTruthy();
    expect((StyleSheet.flatten(porID("View", "o-casa-1").style) as Props).borderColor).toBe("transparent");
  });
});

describe("4 · PasswordField: o texto aparece a cada troca", () => {
  it("ao tocar no olho, o campo vai a 0,35 e volta; ao montar, nada", async () => {
    render(<Envolve><PasswordField testID="p" /></Envolve>);
    await responder();
    expect((StyleSheet.flatten(porID("TextInput", "p-campo").style) as Props).opacity).toBeUndefined();
    act(() => (porID("Pressable", "p-olho").onPress as () => void)());
    expect((StyleSheet.flatten(porID("TextInput", "p-campo").style) as Props).opacity).toBe(0.35);
  });
});

describe("5 · Checkbox: o fundo cresce de 0,6", () => {
  it("ao marcar, a camada do fundo cresce com a mola firme; parada, a caixa é a de sempre", async () => {
    const C = ({v}: {v: boolean}) => <Envolve><Checkbox label="Aceito" checked={v} onChange={() => {}} testID="c" /></Envolve>;
    const {rerender} = render(<C v={false} />);
    await responder();
    rerender(<C v />);
    const camada = () => __instancias("Animated.View").find((p) => {
      const e = StyleSheet.flatten(p.style) as Props;
      return e.position === "absolute" && e.backgroundColor === t.color.controlSelected;
    });
    expect(camada()).toBeTruthy();
    const escala = ((StyleSheet.flatten(camada()!.style) as Props).transform as Array<Record<string, {__interpolado: number[]}>>)[0].scale;
    expect(escala.__interpolado).toEqual([0.6, 1]);
  });
  it("com menos movimento, nenhuma camada", async () => {
    __definirReduceMotion(true);
    const C = ({v}: {v: boolean}) => <Envolve><Checkbox label="Aceito" checked={v} onChange={() => {}} /></Envolve>;
    const {rerender} = render(<C v={false} />);
    await responder();
    rerender(<C v />);
    expect(__instancias("Animated.View").some((p) => (StyleSheet.flatten(p.style) as Props).backgroundColor === t.color.controlSelected
      && (StyleSheet.flatten(p.style) as Props).position === "absolute")).toBe(false);
  });
});

describe("6 · FileInput: a linha tirada fecha antes de sair", () => {
  const ARQ = [{uri: "file://a.pdf", name: "a.pdf", size: 10}];
  it("o X não avisa o app na hora: a linha fecha (a mola firme), e só no fim", async () => {
    const mudou = vi.fn();
    render(<Envolve><FileInput value={ARQ} max={2} onChange={mudou} testID="f" /></Envolve>);
    await responder();
    for (const v of __instancias("View")) if (typeof v.onLayout === "function") act(() => { (v.onLayout as (e: unknown) => void)({nativeEvent: {layout: {x: 0, y: 0, width: 300, height: 44}}}); });
    const x = __instancias("Pressable").filter((p) => String(p.accessibilityLabel ?? "").includes("a.pdf")).at(-1)!;
    act(() => (x.onPress as () => void)());
    expect(mudou).not.toHaveBeenCalled();
  });
  it("com menos movimento, avisa na hora", async () => {
    __definirReduceMotion(true);
    const mudou = vi.fn();
    render(<Envolve><FileInput value={ARQ} max={2} onChange={mudou} testID="f" /></Envolve>);
    await responder();
    const x = __instancias("Pressable").filter((p) => String(p.accessibilityLabel ?? "").includes("a.pdf")).at(-1)!;
    act(() => (x.onPress as () => void)());
    expect(mudou).toHaveBeenCalledWith([]);
  });
});

describe("7 · SearchField: o x entra crescendo", () => {
  it("o x que passa a existir cresce de 0,5 com a mola firme; o que já estava não", async () => {
    const C = ({v}: {v: string}) => <Envolve><SearchField value={v} onChangeText={() => {}} testID="s" /></Envolve>;
    const {rerender} = render(<C v="" />);
    await responder();
    const antes = molas().length;
    rerender(<C v="ab" />);
    expect(molas().slice(antes).some((c) => c.stiffness === t.spring.springFirm.stiffness && c.toValue === 1)).toBe(true);
    const caixa = __instancias("Animated.View").find((p) => {
      const tr = (StyleSheet.flatten(p.style) as Props).transform as Array<Record<string, {__interpolado?: number[]}>> | undefined;
      return tr?.[0]?.scale?.__interpolado?.[0] === 0.5;
    });
    expect(caixa).toBeTruthy();
  });
});
