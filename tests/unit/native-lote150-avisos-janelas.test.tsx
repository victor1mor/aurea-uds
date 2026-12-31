// O LOTE 150 (04/12/2026), a parte do nativo — os avisos e as janelas, com vida (o 1.0-G, a onda 3):
//   · `Alert`: o aviso que chega DEPOIS da primeira tela abre a altura com a mola suave; o da primeira tela fica parado;
//   · `Dialog` e `ConfirmDialog`: o título novo sobe;
//   · `Drawer`: a gaveta se arrasta — para a borda segue o dedo e fecha com a velocidade; para dentro, resiste;
//   · `BottomSheet`: `snapPoints`, as alturas em que a folha para, escolhidas pela posição e pela velocidade do dedo;
//   · `Skeleton`: o conteúdo que chega sobe 4 e a altura vai da caixa ao conteúdo (a onda do grupo está no teste 9b);
//   · `Toast`: a pilha da web (a ponta de 14, cada um 5% menor, a altura do da frente) e o jogar para o lado.
// Provado contra o defeito: com o pacote de antes (a 0.110.0), cada bloco reprova.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {StyleSheet, __configsDeAnimacao, __definirReduceMotion, __instancias, __ultimoGesto} from "./native-stubs/react-native";
import {
  Alert, AureaProvider, BottomSheet, ConfirmDialog, Dialog, Drawer, Skeleton, Text, ToastHost, criarRegistroDeIcones,
  resolverTokens, useToast,
} from "../../packages/native/src/index.js";
import {__recomecarTela} from "../../packages/native/src/movimento.js";
import {escolherParada} from "../../packages/native/src/vida.js";

type P = Record<string, unknown>;
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as P;
const t = resolverTokens("light", "comfortable");
const Nada = () => null;
const ICONES = criarRegistroDeIcones({"info": Nada, "check-circle": Nada, "x": Nada, "warning": Nada, "x-circle": Nada} as never);
const Envolve = ({children}: {children?: React.ReactNode}) => <AureaProvider icons={ICONES}>{children}</AureaProvider>;
const assentar = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve(); }); };
const esperar = (ms: number) => act(async () => { await new Promise((ok) => setTimeout(ok, ms)); });
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const interp = (v: unknown) => (v as {__interpolado?: unknown[]} | undefined)?.__interpolado;
type Gesto = {dx: number; dy: number; vx: number; vy: number};
const gesto = (g: Partial<Gesto>): Gesto => ({dx: 0, dy: 0, vx: 0, vy: 0, ...g});

beforeEach(() => { __definirReduceMotion(false); __configsDeAnimacao().length = 0; __recomecarTela(); });

describe("Alert · abre a altura quando chega depois da primeira tela", () => {
  const raiz = () => __instancias("View").filter((p) => typeof p.onLayout === "function" && p.accessibilityLiveRegion).at(-1)!;
  it("o que chega depois: primeiro medido sem empurrar a tela, depois cresce de 0 com a mola suave", async () => {
    const r = render(<Envolve />);
    await esperar(50);
    r.rerender(<Envolve><Alert title="Salvo">Pronto.</Alert></Envolve>);
    await assentar();
    expect(plano(raiz().style)).toMatchObject({position: "absolute", opacity: 0});
    act(() => { (raiz().onLayout as (e: unknown) => void)({nativeEvent: {layout: {height: 72, width: 300}}}); });
    await esperar(32);
    const meio = plano(raiz().style);
    expect(meio.overflow).toBe("hidden");
    expect(meio.height as number).toBeLessThan(72);
    await esperar(t.size.springSmooth + 300);
    expect(plano(raiz().style).height).toBeUndefined();
  });
  // 30/12/2026, achado na CI: a medida sai por um aviso guardado ANTES de o sistema responder sobre o movimento (o
  // `react-native-web` guarda o `onLayout` e o chama depois). Cada um esperava pelo outro, e o aviso ficava invisível.
  it("a medida que chega pelo aviso de antes da resposta do sistema também abre", async () => {
    const r = render(<Envolve />);
    await esperar(50);
    act(() => { r.rerender(<Envolve><Alert title="Salvo">Pronto.</Alert></Envolve>); });
    const velho = raiz().onLayout as (e: unknown) => void;
    await assentar();
    act(() => { velho({nativeEvent: {layout: {height: 72, width: 300}}}); });
    await esperar(t.size.springSmooth + 300);
    expect(plano(raiz().style).position).toBeUndefined();
    expect(plano(raiz().style).opacity).toBeUndefined();
  });
  it("o que nasce com a primeira tela fica parado", async () => {
    render(<Envolve><Alert title="Salvo">Pronto.</Alert></Envolve>);
    await assentar();
    expect(plano(raiz().style).position).toBeUndefined();
    expect(plano(raiz().style).height).toBeUndefined();
  });
  it("com menos movimento, aparece inteiro", async () => {
    __definirReduceMotion(true);
    const r = render(<Envolve />);
    await esperar(50);
    r.rerender(<Envolve><Alert title="Salvo">Pronto.</Alert></Envolve>);
    await assentar();
    act(() => { (raiz().onLayout as (e: unknown) => void)({nativeEvent: {layout: {height: 72, width: 300}}}); });
    await assentar();
    expect(plano(raiz().style).position).toBeUndefined();
    expect(plano(raiz().style).height).toBeUndefined();
  });
});

describe("Dialog e ConfirmDialog · o título novo sobe", () => {
  const subida = () => __instancias("Animated.View").map((p) => plano(p.style)).filter((e) => Array.isArray(e.transform)
    && (e.transform as P[]).some((x) => interp(x.translateY)?.[0] === t.size.space2 && (e.transform as P[]).length === 1));
  it("a janela aberta que troca de título: o título sobe com a mola suave", async () => {
    const r = render(<Envolve><Dialog open title="Passo 1" onClose={() => {}}><Text>a</Text></Dialog></Envolve>);
    await assentar();
    const antes = molas().length;
    r.rerender(<Envolve><Dialog open title="Passo 2" onClose={() => {}}><Text>a</Text></Dialog></Envolve>);
    await assentar();
    expect(molas().slice(antes)).toContainEqual(expect.objectContaining({toValue: 1, ...t.spring.springSmooth}));
    expect(subida().length).toBeGreaterThan(0);
  });
  it("o ConfirmDialog também", async () => {
    const r = render(<Envolve><ConfirmDialog open title="Apagar 1?" description="x" onConfirm={() => {}} onCancel={() => {}} /></Envolve>);
    await assentar();
    const antes = molas().length;
    r.rerender(<Envolve><ConfirmDialog open title="Apagar 2?" description="x" onConfirm={() => {}} onCancel={() => {}} /></Envolve>);
    await assentar();
    expect(molas().slice(antes)).toContainEqual(expect.objectContaining({toValue: 1, ...t.spring.springSmooth}));
  });
});

describe("Drawer · a gaveta se arrasta", () => {
  it("para a borda segue o dedo e, solta além de um terço, sai com a velocidade (a mola firme); para dentro, resiste", async () => {
    const fechar = vi.fn();
    render(<Envolve><Drawer open title="Filtros" onClose={fechar}><Text>a</Text></Drawer></Envolve>);
    await assentar();
    const g = __ultimoGesto()!;
    expect(g.onMoveShouldSetPanResponder!({}, gesto({dx: 30, dy: 2}))).toBe(true);
    expect(g.onMoveShouldSetPanResponder!({}, gesto({dx: 2, dy: 30}))).toBe(false);
    const gaveta = __instancias("Animated.View").filter((p) => typeof p.onLayout === "function").at(-1)!;
    act(() => { (gaveta.onLayout as (e: unknown) => void)({nativeEvent: {layout: {width: 300, height: 600}}}); });
    const antes = molas().length;
    g.onPanResponderRelease!({}, gesto({dx: 150, vx: 0.2}));
    expect(molas().slice(antes)[0]).toMatchObject({toValue: 300, overshootClamping: true, ...t.spring.springFirm});
    g.onPanResponderRelease!({}, gesto({dx: 40, vx: 0.1}));
    expect(molas().at(-1)).toMatchObject({toValue: 0, ...t.spring.springSmooth});
  });
  it("com menos movimento, não se arrasta", async () => {
    __definirReduceMotion(true);
    render(<Envolve><Drawer open title="Filtros" onClose={() => {}} /></Envolve>);
    await assentar();
    expect(__ultimoGesto()!.onMoveShouldSetPanResponder!({}, gesto({dx: 30, dy: 2}))).toBe(false);
  });
});

describe("BottomSheet · snapPoints, as alturas de parada", () => {
  it("a folha tem a maior altura e abre na primeira; a mão projetada escolhe a parada mais perto, ou fecha", async () => {
    const fechar = vi.fn();
    render(<Envolve><BottomSheet open title="Filtros" onClose={fechar} snapPoints={[0.4, 0.85]}><Text>a</Text></BottomSheet></Envolve>);
    await assentar();
    // a tela do dublê tem 800: 0,4 → 320, 0,85 → 680. A folha tem 680, e abre 360 abaixo (mostra 320).
    const folha = __instancias("Animated.View").map((p) => plano(p.style)).filter((e) => e.height === 680);
    expect(folha.length).toBeGreaterThan(0);
    const g = __ultimoGesto()!;
    // para cima, na menor, a folha é dela
    expect(g.onMoveShouldSetPanResponder!({}, gesto({dy: -20}))).toBe(true);
    const antes = molas().length;
    g.onPanResponderRelease!({}, gesto({dy: -200, vy: -1}));
    expect(molas().slice(antes)[0]).toMatchObject({toValue: 0, ...t.spring.springSmooth});
    // na maior, para cima é do conteúdo
    expect(g.onMoveShouldSetPanResponder!({}, gesto({dy: -20}))).toBe(false);
  });
  it("a conta da parada", () => {
    expect(escolherParada(100, 0, [360, 0], 680, 280)).toBe(0);
    expect(escolherParada(300, 0, [360, 0], 680, 280)).toBe(360);
    expect(escolherParada(300, 1.5, [360, 0], 680, 280)).toBe(680);
  });
  it("sem snapPoints, a de sempre (a altura do conteúdo)", async () => {
    render(<Envolve><BottomSheet open title="Filtros" onClose={() => {}}><Text>a</Text></BottomSheet></Envolve>);
    await assentar();
    expect(__instancias("Animated.View").map((p) => plano(p.style)).some((e) => typeof e.height === "number" && e.maxHeight === e.height)).toBe(false);
  });
});

describe("Skeleton · o conteúdo que chega sobe 4", () => {
  it("com isLoading, o conteúdo entra subindo `space1` com a mola suave, numa caixa que acompanha a altura", async () => {
    const r = render(<Envolve><Skeleton isLoading testID="e"><Text>Pronto</Text></Skeleton></Envolve>);
    await assentar();
    const antes = molas().length;
    r.rerender(<Envolve><Skeleton isLoading={false} testID="e"><Text>Pronto</Text></Skeleton></Envolve>);
    await assentar();
    expect(molas().slice(antes)[0]).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    const sobe = __instancias("Animated.View").map((p) => plano(p.style)).find((e) => Array.isArray(e.transform)
      && interp((e.transform as P[])[0].translateY)?.[0] === t.size.space1);
    expect(sobe).toBeTruthy();
  });
});

describe("Toast · a pilha da web e o jogar para o lado", () => {
  function Tres() {
    const a = useToast();
    React.useEffect(() => { for (const x of ["Um", "Dois", "Três"]) a.add({title: x, duration: 0}); }, []);
    return null;
  }
  it("os de trás espiam 14 (`space3` + `space05`) e ficam 5% menores, na altura do da frente", async () => {
    render(<Envolve><ToastHost><Tres /></ToastHost></Envolve>);
    await assentar();
    const ponta = t.size.space3 + t.size.space05;
    const ms = molas();
    expect(ms).toContainEqual(expect.objectContaining({toValue: -ponta, ...t.spring.springSmooth}));
    expect(ms).toContainEqual(expect.objectContaining({toValue: -2 * ponta}));
    expect(ms).toContainEqual(expect.objectContaining({toValue: 0.9}));
    const frente = __instancias("Animated.View").filter((p) => p.testID === "toast-aurea-toast-2").at(-1)!;
    act(() => { (frente.onLayout as (e: unknown) => void)({nativeEvent: {layout: {width: 340, height: 64}}}); });
    await assentar();
    const atras = __instancias("Animated.View").filter((p) => p.testID === "toast-aurea-toast-0").at(-1)!;
    expect(plano(atras.style)).toMatchObject({height: 64, overflow: "hidden"});
  });
  it("o da frente, jogado para a direita além de `space20`, sai com a velocidade; antes disso, volta", async () => {
    render(<Envolve><ToastHost><Tres /></ToastHost></Envolve>);
    await assentar();
    const frente = __instancias("Animated.View").filter((p) => p.testID === "toast-aurea-toast-2").at(-1)!;
    act(() => { (frente.onLayout as (e: unknown) => void)({nativeEvent: {layout: {width: 340, height: 64}}}); });
    const g = (frente.__gesto ?? __ultimoGesto()) as Record<string, (e: unknown, g: Gesto) => unknown>;
    expect(g.onMoveShouldSetPanResponder({}, gesto({dx: 20, dy: 1}))).toBe(true);
    const antes = molas().length;
    g.onPanResponderRelease({}, gesto({dx: 120, vx: 0.3}));
    expect(molas().slice(antes)[0]).toMatchObject({toValue: 340 + t.size.space6, overshootClamping: true, ...t.spring.springFirm});
    g.onPanResponderRelease({}, gesto({dx: 30, vx: 0.1}));
    expect(molas().at(-1)).toMatchObject({toValue: 0, ...t.spring.springSmooth});
  });
});
