// Leva 9, sessão N · a `Gallery` do celular ganha a escolha de várias (`selectionMode`, `selectedIds`,
// `onSelectionChange`) e o carregar por partes (`hasMore`, `loading`, `onEndReached`), como na web (o Victor, 01/01/2027).
// Na web o fim é um `IntersectionObserver`; no celular a peça mede o fim a cada quarto de segundo, só enquanto há mais.
// Provado contra o defeito: com o código de antes, tocar ampliava em vez de escolher, e o fim nunca avisava.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {StyleSheet, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Gallery, resolverTokens} from "../../packages/native/src/index.js";

type Props = Record<string, unknown>;
const t = resolverTokens("dark", "comfortable");
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, unknown>;
const FOTOS = [
  {id: "a", source: {uri: "https://x/a.jpg"}, alt: "Foto A"},
  {id: "b", source: {uri: "https://x/b.jpg"}, alt: "Foto B"},
];
const P = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark">{children}</AureaProvider>;
const ladrilho = (nome: string) => __instancias("Pressable").filter((p) => p.accessibilityLabel === nome).at(-1)!;
const fim = () => __instancias("View").filter((p) => plano(p.style).minHeight === t.size.iconSm && p.collapsable === false).at(-1);
const tocar = (p: Props) => act(() => { (p.onPress as () => void)(); });
/** Põe a grade no lugar `y` da tela (800 de altura no dublê). */
const medirEm = (y: number) => {
  (fim()!.ref as (n: unknown) => void)({
    measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => cb(0, y, 300, 24),
  });
};

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe("Leva 9 N · `Gallery` no celular", () => {
  it("`selectionMode=\"multiple\"`: tocar escolhe e desescolhe, e não amplia", async () => {
    const pedidos: string[][] = [];
    const Tela = ({ids}: {ids: string[]}) =>
      <P><Gallery items={FOTOS} zoom selectionMode="multiple" selectedIds={ids} onSelectionChange={(x) => pedidos.push(x)} /></P>;
    const {rerender} = render(<Tela ids={["a"]} />);
    expect(ladrilho("Foto A").accessibilityState).toMatchObject({checked: true});
    await tocar(ladrilho("Foto B"));
    rerender(<Tela ids={["a"]} />);
    await tocar(ladrilho("Foto A"));
    expect(pedidos).toEqual([["a", "b"], []]);
    expect(__instancias("Modal").some((p) => p.visible)).toBe(false);
  });

  it("o fim avisa quando ENTRA na tela, uma vez, e de novo depois de cada leva", () => {
    let avisos = 0;
    const Tela = ({itens, carregando = false}: {itens: typeof FOTOS; carregando?: boolean}) =>
      <P><Gallery items={itens} hasMore loading={carregando} onEndReached={() => { avisos++; }} /></P>;
    const {rerender} = render(<Tela itens={FOTOS} />);
    medirEm(2000);
    act(() => { vi.advanceTimersByTime(600); });
    expect(avisos).toBe(0);
    medirEm(700);
    act(() => { vi.advanceTimersByTime(900); });
    expect(avisos).toBe(1);
    rerender(<Tela itens={FOTOS} carregando />);
    act(() => { vi.advanceTimersByTime(900); });
    expect(avisos).toBe(1);
    rerender(<Tela itens={[...FOTOS, {id: "c", source: {uri: "https://x/c.jpg"}, alt: "Foto C"}]} />);
    medirEm(700);
    act(() => { vi.advanceTimersByTime(300); });
    expect(avisos).toBe(2);
  });

  it("`loading`: a rodinha no fim e a grade ocupada; sem `hasMore`, nada a mais", () => {
    render(<P><Gallery items={FOTOS} hasMore loading /></P>);
    expect(fim()).toBeDefined();
    expect(__instancias("View").some((p) => (p.accessibilityState as {busy?: boolean} | undefined)?.busy === true)).toBe(true);
    const antes = __instancias("View").length;
    render(<P><Gallery items={FOTOS} /></P>);
    expect(__instancias("View").slice(antes).some((p) => p.collapsable === false && plano(p.style).minHeight === t.size.iconSm)).toBe(false);
  });
});
