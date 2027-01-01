// Leva 9, sessão N · o `DropdownMenu` do celular ganha o que só a web tinha (o Victor, 01/01/2027): `align`, o `onPress`
// do item (o `onClick` continua valendo, os dois rodam) e, no item, `description` e `trailingIcon`. Sem eles, nada muda.
// A medida do gatilho e a do painel entram pela mesma receita do `native-lote-q-9b-menu`.
// Provado contra o defeito: com o código de antes, o painel saía sempre no meio, o `onPress` não rodava e a descrição
// não aparecia.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {describe, expect, it} from "vitest";
import {StyleSheet, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Button, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";
import {DropdownMenu, type MenuEntry} from "../../packages/native/src/menu.js";

type Estilo = Record<string, unknown>;
type Props = Record<string, unknown>;
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Estilo;
const ESCURO = resolverTokens("dark", "comfortable");
const CLARO = resolverTokens("light", "comfortable");
const FONTES = {ui: {"400": "Ui400", "500": "Ui500", "600": "Ui600", "700": "Ui700"}, code: {}};

// O glifo registra o que pediram a ele: o nome, o tamanho e a cor.
let desenhados: Array<{nome: string; size?: number; color?: string}> = [];
const glifo = (nome: string) => (p: {size?: number; color?: string}) => { desenhados.push({nome, ...p}); return null; };
const ICONES = criarRegistroDeIcones({
  "arrow-square-out": glifo("arrow-square-out") as never,
});

const montar = (no: React.ReactNode, tema: "dark" | "light" = "dark") =>
  render(<AureaProvider theme={tema} icons={ICONES} fontFamilies={FONTES}>{no}</AureaProvider>);
const ultimo = (tipo: string, id: string) => __instancias(tipo).findLast((p) => p.testID === id);
const modal = () => ultimo("Modal", "m")!;
const painel = () => ultimo("Animated.View", "m-painel")!;
const estiloDoPainel = () => plano(painel().style);
const gatilho = () => ultimo("Pressable", "gatilho")!;

// A linha do menu que tem este rótulo, no último desenho.
const contem = (n: unknown, alvo: string): boolean => {
  if (n == null || typeof n === "boolean") return false;
  if (typeof n === "string") return n === alvo;
  if (Array.isArray(n)) return n.some((x) => contem(x, alvo));
  if (typeof n === "object" && "props" in (n as object)) return contem((n as {props: {children?: unknown}}).props.children, alvo);
  return false;
};
const linha = (rotulo: string) => __instancias("Pressable").findLast((p) => p.accessibilityRole && contem(p.children, rotulo));
const texto = (conteudo: string) => {
  const p = __instancias("Text").findLast((x) => x.children === conteudo);
  if (!p) throw new Error(`texto "${conteudo}" não desenhado`);
  return {...p, e: plano(p.style)};
};
const tocar = async (p: Props | undefined) => { await act(async () => { (p!.onPress as () => void)(); }); };
// 0.80.0: fechar APAGA o painel no `durationFast`, e o `Modal` some no fim dele — ou no relógio de garantia
// (`durationBase`), que é o que o dublê deixa chegar: a animação dele nunca termina.
const esperarASaida = () => act(async () => { await new Promise((r) => setTimeout(r, ESCURO.size.durationBase + 1)); });

type Ret = {x: number; y: number; width: number; height: number};
/** Abre como o aparelho: mede o gatilho, toca, e o painel se mede. */
async function abrir({rect = {x: 120, y: 200, width: 120, height: 48} as Ret | null, tamanho = {width: 200, height: 160}} = {}) {
  await act(async () => {});              // a resposta do "menos movimento" chega
  await act(async () => {
    const g = gatilho();
    if (rect) (g.ref as (n: unknown) => void)({
      measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => cb(rect.x, rect.y, rect.width, rect.height),
    });
    (g.onPress as (e: unknown) => void)({nativeEvent: {pageX: 33, pageY: 44}});
  });
  await act(async () => {
    (painel().onLayout as (e: unknown) => void)({nativeEvent: {layout: {x: 0, y: 0, ...tamanho}}});
  });
}

const umMenu = (items: MenuEntry[], extra: Partial<React.ComponentProps<typeof DropdownMenu>> = {}) =>
  <DropdownMenu testID="m" label="Ações" trigger={<Button testID="gatilho">Abrir</Button>} items={items} {...extra} />;

// O gatilho do teste está em x=120, com 120 de largura; o painel tem 200. Pelo meio: 120 + 60 − 100 = 80.
const esquerda = () => estiloDoPainel().left;

describe("Leva 9 N · `DropdownMenu` no celular", () => {
  const ITENS: MenuEntry[] = [{label: "Renomear"}];

  it.each([[undefined, 80], ["center", 80], ["start", 120], ["end", 40]] as const)("align=%s → a esquerda em %s", async (align, x) => {
    montar(umMenu(ITENS, {align}));
    await abrir();
    expect(esquerda()).toBe(x);
  });

  it("da direita para a esquerda, o `start` é a ponta da direita", async () => {
    render(<AureaProvider direction="rtl">{umMenu(ITENS, {align: "start"})}</AureaProvider>);
    await abrir();
    expect(esquerda()).toBe(40);
  });

  it("o item chama o `onPress` e o `onClick`, o `onPress` primeiro, e fecha", async () => {
    const ordem: string[] = [];
    montar(umMenu([{label: "Renomear", onPress: () => ordem.push("press"), onClick: () => ordem.push("click")}]));
    await abrir();
    await tocar(linha("Renomear"));
    expect(ordem).toEqual(["press", "click"]);
  });

  it("description: a explicação pequena embaixo do nome, e o item vira caixa; trailingIcon no fim", async () => {
    montar(umMenu([
      {label: "Compartilhar", description: "Manda o link", trailingIcon: "arrow-square-out"},
      {label: "Renomear"},
    ]));
    await abrir();
    // O `xs` do telefone (ADR-0066): 14, o mesmo do rótulo de grupo do menu.
    expect(texto("Manda o link").e.fontSize).toBe(14);
    expect(texto("Manda o link").e.color).toBe(ESCURO.color.mutedForeground);
    const canto = (rotulo: string) => {
      const e = linha(rotulo)!.style;
      return plano(typeof e === "function" ? (e as (x: {pressed: boolean}) => unknown)({pressed: false}) : e).borderRadius;
    };
    expect(desenhados.some((d) => d.nome === "arrow-square-out" && d.color === ESCURO.color.mutedForeground)).toBe(true);
    expect(canto("Compartilhar")).toBe(ESCURO.size.radiusCard - ESCURO.size.space1);
    // O item sem explicação continua a cápsula.
    expect(canto("Renomear")).toBe(ESCURO.size.radiusControl);
  });
});
