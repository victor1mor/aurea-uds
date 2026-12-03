// O LOTE 137 (03/12/2026), a parte do nativo — o que abre por cima, com vida (o 1.0-G, a onda 3), e a paridade com a web:
//   · `Dialog` e `ConfirmDialog`: a janela sobe 8 e cresce de 0,96 com a mola suave; a primeira resposta do sistema e o
//     menos movimento não mexem;
//   · `Drawer`: a gaveta assenta com a mola suave (era o relógio de 280);
//   · `BottomSheet`: puxada para cima, cede com resistência; solta além do limiar, desce com a velocidade do dedo e só
//     então fecha; solta antes, volta com a mola suave; o véu acompanha;
//   · `DropdownMenu` (mola suave) e `Popover` (mola firme) entram com a mola; os itens do menu entram em cascata;
//   · `Icon`: o desenho que troca de nome sai girando e o novo entra com a mola firme; o peso (a forma cheia) troca na hora;
//   · `Progress`: a barra anda até o valor novo com a mola; `Skeleton`: o pulso de 2 s;
//   · `EmptyState`: `framed` (o nome da web) e o texto novo que sobe.
// Provado contra o defeito: com o pacote de antes (a 0.100.0), cada bloco reprova.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {beforeEach, describe, expect, it} from "vitest";
import {
  StyleSheet, __configsDeAnimacao, __definirReduceMotion, __instancias, __ultimoGesto,
} from "./native-stubs/react-native";
import {
  AureaProvider, BottomSheet, Button, ConfirmDialog, Dialog, Drawer, EmptyState, Icon, Progress, Skeleton, Text,
  criarRegistroDeIcones, resolverTokens,
} from "../../packages/native/src/index.js";
import {DropdownMenu, Popover} from "../../packages/native/src/menu.js";
import {comResistencia} from "../../packages/native/src/vida.js";

type Props = Record<string, unknown>;
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, unknown>;
const t = resolverTokens("dark", "comfortable");
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const relogios = () => __configsDeAnimacao().filter((c) => !c.__mola);
const interp = (v: unknown) => (v as {__interpolado?: unknown[]} | undefined)?.__interpolado;

let desenhados: string[] = [];
const glifo = (nome: string) => () => { desenhados.push(nome); return null; };
const ICONES = criarRegistroDeIcones({
  "check": glifo("check") as never, "copy": glifo("copy") as never, "copy-fill": glifo("copy-fill") as never,
  "file": glifo("file") as never, "caret-right": glifo("caret-right") as never,
});
beforeEach(() => { desenhados = []; });
const P = ({children}: {children: React.ReactNode}) => <AureaProvider icons={ICONES}>{children}</AureaProvider>;

describe("Dialog e ConfirmDialog · a janela assenta com a mola", () => {
  it("o Dialog aberto sobe 8 e cresce de 0,96 com a mola suave", async () => {
    render(<P><Dialog open title="Editar" onClose={() => {}}><Text>corpo</Text></Dialog></P>);
    await assentar();
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    const s = __instancias("Animated.View").map((p) => plano(p.style)).find((e) => Array.isArray(e.transform)
      && (e.transform as Props[]).some((x) => x.scale && interp(x.scale)?.[0] === 0.96))!;
    expect(s).toBeTruthy();
    expect((s.transform as Props[]).map((x) => interp(x.translateY ?? x.scale))).toEqual([[t.size.space2, 0], [0.96, 1]]);
  });
  it("o ConfirmDialog também", async () => {
    render(<P><ConfirmDialog open title="Apagar?" description="Não volta." onConfirm={() => {}} onCancel={() => {}} /></P>);
    await assentar();
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springSmooth});
  });
  it("com menos movimento, nada se move", async () => {
    __definirReduceMotion(true);
    render(<P><Dialog open title="Editar" onClose={() => {}} /></P>);
    await assentar();
    expect(molas()).toHaveLength(0);
  });
});

describe("Drawer · a gaveta assenta com a mola suave", () => {
  it("abre com a mola, não com o relógio de 280", async () => {
    render(<P><Drawer open title="Filtros" onClose={() => {}} /></P>);
    await assentar();
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    expect(relogios().some((c) => c.duration === 280)).toBe(false);
  });
});

describe("BottomSheet · o arrasto com resistência e a mola", () => {
  const folhaQueArrasta = () => __instancias("Animated.View").findLast((p) => typeof p.onLayout === "function"
    && Array.isArray(plano(p.style).transform))!;
  const arrasto = () => ((plano(folhaQueArrasta().style).transform as Props[])[0].translateY as {valor: number}).valor;
  const montar = (onClose = () => {}) => {
    render(<P><BottomSheet open title="Opções" onClose={onClose}><Text>corpo</Text></BottomSheet></P>);
  };
  const medir = async (altura: number) => {
    await act(async () => { (folhaQueArrasta().onLayout as (e: unknown) => void)({nativeEvent: {layout: {height: altura}}}); });
  };

  it("puxada para cima, cede pouco (com resistência, no máximo space6), em vez de parar seca", async () => {
    montar(); await assentar();
    const g = __ultimoGesto()!;
    act(() => { g.onPanResponderMove({}, {dx: 0, dy: -200, vx: 0, vy: 0}); });
    expect(arrasto()).toBeLessThan(0);
    expect(arrasto()).toBeCloseTo(-comResistencia(200, t.size.space6), 5);
    expect(-arrasto()).toBeLessThan(t.size.space6);
    act(() => { g.onPanResponderMove({}, {dx: 0, dy: 120, vx: 0, vy: 0}); });
    expect(arrasto()).toBe(120);
  });
  it("solta antes do limiar: volta com a mola suave, a partir da velocidade do dedo", async () => {
    montar(); await assentar(); await medir(400);
    act(() => { __ultimoGesto()!.onPanResponderRelease({}, {dx: 0, dy: 60, vx: 0, vy: 0.4}); });
    expect(molas().at(-1)).toMatchObject({toValue: 0, velocity: 0.4, ...t.spring.springSmooth});
  });
  it("solta além do limiar: desce até sair com a mola firme, e só então pede para fechar", async () => {
    let fechou = 0;
    montar(() => { fechou++; }); await assentar(); await medir(400);
    act(() => { __ultimoGesto()!.onPanResponderRelease({}, {dx: 0, dy: 200, vx: 0, vy: 0.8}); });
    expect(molas().at(-1)).toMatchObject({toValue: 400, velocity: 0.8, ...t.spring.springFirm, overshootClamping: true});
    expect(fechou).toBe(0);
  });
  it("o véu acompanha: uma camada própria, que clareia de 1 até 0,3 no caminho da folha", async () => {
    montar(); await assentar(); await medir(400);
    const veu = __instancias("Animated.View").map((p) => plano(p.style)).findLast((e) => e.backgroundColor === t.color.overlay)!;
    expect(interp(veu.opacity)).toEqual([1, 0.3]);
  });
  it("com menos movimento, solta e fecha de uma vez, sem mola", async () => {
    __definirReduceMotion(true);
    let fechou = 0;
    montar(() => { fechou++; }); await assentar(); await medir(400);
    act(() => { __ultimoGesto()!.onPanResponderRelease({}, {dx: 0, dy: 200, vx: 0, vy: 0.8}); });
    expect(fechou).toBe(1);
    expect(molas()).toHaveLength(0);
  });
});

describe("DropdownMenu e Popover · entram com a mola; os itens do menu em cascata", () => {
  const gatilho = () => __instancias("Pressable").findLast((p) => p.testID === "gatilho")!;
  const painel = () => __instancias("Animated.View").findLast((p) => p.testID === "m-painel")!;
  async function abrir() {
    await act(async () => {});
    await act(async () => {
      const g = gatilho();
      (g.ref as (n: unknown) => void)({measureInWindow: (cb: (...n: number[]) => void) => cb(120, 200, 120, 48)});
      (g.onPress as (e: unknown) => void)({nativeEvent: {pageX: 1, pageY: 1}});
    });
    await act(async () => { (painel().onLayout as (e: unknown) => void)({nativeEvent: {layout: {x: 0, y: 0, width: 200, height: 160}}}); });
  }
  it("o menu entra com a mola suave e cada item do primeiro nível entra space1 acima, um depois do outro", async () => {
    render(<P><DropdownMenu testID="m" label="Ações" trigger={<Button testID="gatilho">Abrir</Button>}
      items={[{label: "Copiar"}, {label: "Colar"}, "separator", {label: "Apagar", destructive: true}]} /></P>);
    await abrir();
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    const cascata = __instancias("Animated.View").map((p) => plano(p.style))
      .filter((e) => Array.isArray(e.transform) && interp((e.transform as Props[])[0].translateY)?.[0] === -t.size.space1);
    expect(cascata.length).toBeGreaterThanOrEqual(4);
  });
  it("o Popover entra com a mola firme", async () => {
    render(<P><Popover testID="m" trigger={<Button testID="gatilho">Abrir</Button>} title="Ajuda">Texto</Popover></P>);
    await abrir();
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springFirm});
  });
});

describe("Icon · o desenho que troca de nome se transforma", () => {
  it("o velho sai no tempo rápido e o novo entra com a mola firme; os dois desenhados durante a troca", async () => {
    const {rerender} = render(<P><Icon name="copy" /></P>);
    await assentar();
    desenhados = [];
    rerender(<P><Icon name="check" /></P>);
    await assentar();
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springFirm});
    expect(relogios().at(-1)).toMatchObject({toValue: 1, duration: t.size.durationFast});
    expect(desenhados).toEqual(expect.arrayContaining(["copy", "check"]));
  });
  it("na primeira vez e quando só o peso muda (a forma cheia), troca na hora", async () => {
    const {rerender} = render(<P><Icon name="copy" /></P>);
    await assentar();
    rerender(<P><Icon name="copy" weight="fill" /></P>);
    await assentar();
    expect(molas()).toHaveLength(0);
  });
  it("com menos movimento, troca de uma vez", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<P><Icon name="copy" /></P>);
    await assentar();
    rerender(<P><Icon name="check" /></P>);
    await assentar();
    expect(molas()).toHaveLength(0);
  });
});

describe("Progress e Skeleton", () => {
  const largura = () => __instancias("View").map((p) => plano(p.style).width).filter((w) => typeof w === "string" && w.endsWith("%")).at(-1);
  it("a barra ANDA até o valor novo (não salta), e chega a ele", async () => {
    const {rerender} = render(<P><Progress value={20} label="Envio" /></P>);
    await assentar();
    expect(largura()).toBe("20%");
    rerender(<P><Progress value={80} label="Envio" /></P>);
    await assentar();
    expect(largura()).not.toBe("80%");
    await act(async () => { await new Promise((r) => setTimeout(r, 900)); });
    expect(largura()).toBe("80%");
  });
  it("com menos movimento, salta direto", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<P><Progress value={20} label="Envio" /></P>);
    await assentar();
    rerender(<P><Progress value={80} label="Envio" /></P>);
    await assentar();
    expect(largura()).toBe("80%");
  });
  it("o pulso do esqueleto é mais calmo: 1 s para descer e 1 s para voltar (era 675 + 675)", async () => {
    render(<P><Skeleton /></P>);
    await assentar();
    expect(relogios().slice(-2).map((c) => c.duration)).toEqual([1000, 1000]);
  });
});

describe("EmptyState · framed e o texto que sobe", () => {
  const moldura = () => __instancias("View").map((p) => plano(p.style)).some((e) => e.width === t.size.space16 && e.height === t.size.space16);
  it("framed (padrão: verdadeiro, como sempre foi no celular) desenha a moldura; false deixa o ícone solto", async () => {
    render(<P><EmptyState title="Nada aqui" /></P>);
    expect(moldura()).toBe(true);
    render(<P><EmptyState title="Nada aqui" framed={false} /></P>);
    const solto = __instancias("View").map((p) => plano(p.style)).filter((e) => e.width === t.size.space16 && e.height === t.size.space16);
    expect(solto).toHaveLength(1);
    expect(desenhados.filter((n) => n === "file")).toHaveLength(2);
  });
  it("quando o título muda, o texto novo sobe com a mola suave; na primeira vez, nada", async () => {
    const {rerender} = render(<P><EmptyState title="Nada aqui" description="Crie o primeiro." /></P>);
    await assentar();
    expect(molas()).toHaveLength(0);
    rerender(<P><EmptyState title="Nenhum resultado" description="Mude o filtro." /></P>);
    await assentar();
    expect(molas().at(-1)).toMatchObject({toValue: 1, ...t.spring.springSmooth});
  });
});
