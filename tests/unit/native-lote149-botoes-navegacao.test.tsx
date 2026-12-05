// O LOTE 149 (04/12/2026), a parte do nativo — os botões e a navegação com vida (o 1.0-G, a leva dos efeitos do kit):
//   · `Button`: o ícone que troca — a seta sai para a frente e o visto se desenha (a ADR-0096 dizia que o nativo já fazia, e
//     o código não fazia); `loadingText` (o texto do ocupado, ou `false`: vira círculo); o tom muda com a mola suave;
//   · `Icon`: o sino toca e o coração estoura quando passam à forma cheia;
//   · `ThemeToggle`: o ícone chega empurrado para o lado do tema escolhido;
//   · `DropdownMenu mobileSheet`: na tela estreita, a folha de baixo;
//   · `Stepper` com `children`: o quadro da etapa (entra de lado, a altura segue) e a nota que sobe;
//   · `ScrollShadow`: o fio esmaece no tempo dos tokens (era 200 escrito à mão).
// Provado contra o defeito: com o pacote de antes (a 0.110.0), cada bloco reprova.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {act} from "react";
import {StyleSheet, __configsDeAnimacao, __definirLargura, __definirReduceMotion, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Button, DropdownMenu, Icon, Stepper, Text, ThemeToggle, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const plano = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const configs = () => __configsDeAnimacao();
const molas = () => configs().filter((c) => c.__mola);
const textos = () => __instancias("Text").map((p) => p.children).flat();
const Glifo = () => null;
const icons = criarRegistroDeIcones({"arrow-right": Glifo, check: Glifo, bell: Glifo, "bell-fill": Glifo, heart: Glifo, "heart-fill": Glifo,
  sun: Glifo, "sun-fill": Glifo, moon: Glifo, "moon-fill": Glifo} as never);
const P = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light" icons={icons}>{children}</AureaProvider>;

describe("Button · o ícone que troca (a seta sai, o visto se desenha)", () => {
  it("a seta que sai anda no tempo rápido; o visto que entra se desenha no tempo de quem abre, pela largura", async () => {
    const {rerender} = render(<P><Button trailingIcon="arrow-right">Salvar</Button></P>);
    await assentar();
    expect(configs()).toHaveLength(0);
    // o aparelho mede cada encaixe (o dublê não mede: o teste diz onde estava a seta)
    act(() => { for (const p of __instancias("Animated.View")) (p.onLayout as ((e: unknown) => void) | undefined)?.({nativeEvent: {layout: {x: 70, y: 14, width: 20, height: 20}}}); });
    rerender(<P><Button leadingIcon="check">Salvo</Button></P>);
    await assentar();
    const c = configs();
    // a seta sai: o tempo rápido, pelo motor do aparelho
    expect(c.some((x) => x.duration === t.size.durationFast && x.toValue === 0)).toBe(true);
    // o visto se desenha: o tempo de quem abre (×1,4), depois que a seta saiu, pela largura (JS)
    expect(c.some((x) => x.duration === t.size.durationSlow * 1.4 && x.delay === t.size.durationFast && x.useNativeDriver === false)).toBe(true);
    // o fantasma da seta anda PARA A FRENTE (`space3 + space05`)
    const anda = __instancias("Animated.View").map(plano).flatMap((e) => (e.transform as Array<Record<string, {__interpolado?: number[]}>> | undefined) ?? [])
      .map((x) => x.translateX?.__interpolado).filter(Boolean);
    expect(anda).toContainEqual([t.size.space3 + t.size.space05, 0]);
  });
  it("com menos movimento, nada se move", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<P><Button trailingIcon="arrow-right">Salvar</Button></P>);
    await assentar();
    rerender(<P><Button leadingIcon="check">Salvo</Button></P>);
    await assentar();
    expect(configs()).toHaveLength(0);
  });
});

describe("Button · loadingText", () => {
  it("com um texto, ele toma o lugar do children enquanto ocupado", () => {
    render(<P><Button loading loadingText="Salvando…">Salvar</Button></P>);
    expect(textos()).toContain("Salvando…");
    expect(textos()).not.toContain("Salvar");
  });
  it("com false, o texto sai e a caixa vira círculo (largura = altura, sem recheio); o nome fica para o leitor de tela", () => {
    render(<P><Button loading loadingText={false} trailingIcon="arrow-right">Enviar</Button></P>);
    expect(textos()).not.toContain("Enviar");
    const altura = t.size.touchControlHMd;
    const caixas = [...__instancias("View"), ...__instancias("Animated.View")].map(plano).filter((e) => e.height === altura);
    expect(caixas.some((e) => e.width === altura && e.paddingHorizontal === 0)).toBe(true);
    expect(__instancias("Pressable").some((p) => p.accessibilityLabel === "Enviar")).toBe(true);
  });
  it("sem loadingText, o de sempre: o texto fica", () => {
    render(<P><Button loading>Salvar</Button></P>);
    expect(textos()).toContain("Salvar");
  });
});

describe("Button · o tom muda na mesma mola", () => {
  const fundos = () => __instancias("View").map(plano).filter((e) => e.height === t.size.touchControlHMd).map((e) => e.backgroundColor);
  it("trocar o tom leva o fundo de uma cor à outra (a mistura, quadro a quadro), e não pula para a nova", async () => {
    const {rerender} = render(<P><Button>Salvar</Button></P>);
    await assentar();
    rerender(<P><Button tone="success">Salvo</Button></P>);
    await assentar();
    // logo depois da troca, a caixa ainda mostra a cor de antes, já como mistura (a passagem começa nela)
    // (o dublê guarda todos os desenhos; a mistura só existe na passagem — com o pacote de antes, nenhum `rgba(`)
    expect(fundos().some((c) => typeof c === "string" && c.startsWith("rgba("))).toBe(true);
  });
  it("com menos movimento, a cor nova de uma vez", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<P><Button>Salvar</Button></P>);
    await assentar();
    rerender(<P><Button tone="success">Salvo</Button></P>);
    await assentar();
    expect(fundos()).toContain(t.color.success);
  });
});

describe("Icon · o sino toca e o coração estoura", () => {
  it("ao passar à forma cheia: o sino com a mola suave, o coração com a elástica; ao desligar, nada", async () => {
    const {rerender} = render(<P><Icon name="bell" /><Icon name="heart" /></P>);
    await assentar();
    rerender(<P><Icon name="bell" weight="fill" /><Icon name="heart" weight="fill" /></P>);
    await assentar();
    expect(molas().some((m) => m.stiffness === t.spring.springSmooth.stiffness)).toBe(true);
    expect(molas().some((m) => m.stiffness === t.spring.springElastic.stiffness)).toBe(true);
    const n = molas().length;
    rerender(<P><Icon name="bell" /><Icon name="heart" /></P>);
    await assentar();
    expect(molas()).toHaveLength(n);
  });
  it("outro ícone que liga não toca nada", async () => {
    const {rerender} = render(<P><Icon name="sun" /></P>);
    await assentar();
    rerender(<P><Icon name="sun" weight="fill" /></P>);
    await assentar();
    expect(molas()).toHaveLength(0);
  });
});

describe("ThemeToggle · o ícone empurra para o lado escolhido", () => {
  it("o glifo chega andando `space1` (para o fim, indo ao escuro)", () => {
    render(<P><ThemeToggle /></P>);
    const anda = __instancias("Animated.View").map(plano).flatMap((e) => (e.transform as Array<Record<string, {__interpolado?: number[]}>> | undefined) ?? [])
      .map((x) => x.translateX?.__interpolado).filter(Boolean);
    expect(anda).toContainEqual([t.size.space1, 0]);
  });
});

describe("DropdownMenu · mobileSheet", () => {
  const itens = [{label: "Perfil"}, {label: "Sair"}];
  it("na tela estreita, a folha de baixo (a janela da `BottomSheet`)", async () => {
    __definirLargura(360);
    render(<P><DropdownMenu label="Conta" mobileSheet trigger={<Button>Conta</Button>} items={itens} /></P>);
    await assentar();
    // a folha sobe de baixo: a janela dela desliza (o menu preso ao gatilho não desliza)
    expect(__instancias("Modal").some((m) => m.animationType === "slide")).toBe(true);
  });
  it("na tela larga, o menu preso ao gatilho de sempre (sem a folha)", async () => {
    __definirLargura(1024);
    render(<P><DropdownMenu label="Conta" mobileSheet trigger={<Button>Conta</Button>} items={itens} /></P>);
    await assentar();
    const largo = __instancias("Modal").filter((m) => m.animationType === "slide").length;
    expect(largo).toBe(0);
  });
});

describe("Stepper · o quadro da etapa e a nota que sobe", () => {
  const passos = (atual: number) => ["A", "B"].map((label, n) => ({label, optional: n === atual ? `nota ${atual}` : undefined,
    state: n < atual ? "done" as const : n === atual ? "active" as const : "default" as const}));
  it("desenha o conteúdo da etapa atual embaixo dos passos", () => {
    render(<P><Stepper items={passos(0)}><Text>conteúdo zero</Text></Stepper></P>);
    expect(textos()).toContain("conteúdo zero");
  });
  it("ao avançar, o conteúdo novo entra de lado (`space2`) com a mola suave", async () => {
    const {rerender} = render(<P><Stepper items={passos(0)}><Text>zero</Text></Stepper></P>);
    await assentar();
    rerender(<P><Stepper items={passos(1)}><Text>um</Text></Stepper></P>);
    await assentar();
    const anda = __instancias("Animated.View").map(plano).flatMap((e) => (e.transform as Array<Record<string, {__interpolado?: number[]}>> | undefined) ?? [])
      .map((x) => x.translateX?.__interpolado).filter(Boolean);
    expect(anda).toContainEqual([t.size.space2, 0]);
    expect(textos()).toContain("um");
  });
});

describe("ScrollShadow · o fio no tempo dos tokens", () => {
  it("o esmaecer do fio sai dos tokens (o tempo base para aparecer, o rápido para sumir), e não de um 200 escrito à mão", () => {
    const fonte = readFileSync(resolve(__dirname, "../../packages/native/src/exibicao.tsx"), "utf8");
    const corpo = fonte.slice(fonte.indexOf("export function ScrollShadow"), fonte.indexOf("// SkeletonGroup"));
    expect(corpo).not.toMatch(/duration:\s*\d/);
    expect(corpo).toMatch(/destino \? t\.size\.durationBase : t\.size\.durationFast/);
    expect(fonte).not.toMatch(/ESMAECER_DO_FIO\s*=\s*200/);
  });
});
