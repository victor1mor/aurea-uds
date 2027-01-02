// Leva 9, sessão N · as opções de janela que só a web tinha chegam ao celular (o Victor, 01/01/2027):
//   · `Dialog`: `size`, `dismissible`, `icon`, `iconTone`, `placement`;
//   · `ConfirmDialog`: `icon`, `iconTone`, `placement`;
//   · `Drawer`: `side="top"` e `"bottom"`, `footer`, `snapPoints`, `defaultSnapPoint`.
// Os nomes, os valores e o desenho são os da web. Sem as opções, nada muda (o padrão do `Drawer` continua a direita).
// Provado contra o defeito: com o código de antes, as opções caíam no vazio e cada bloco reprova.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {beforeEach, describe, expect, it} from "vitest";
import {
  StyleSheet, __configsDeAnimacao, __definirLargura, __instancias, __ultimoGesto,
} from "./native-stubs/react-native";
import {AureaProvider, ConfirmDialog, Dialog, Drawer, Text, resolverTokens} from "../../packages/native/src/index.js";

type Props = Record<string, unknown>;
const t = resolverTokens("dark", "comfortable");
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, unknown>;
const P = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark">{children}</AureaProvider>;
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);

const views = () => __instancias("Animated.View");
const janela = () => plano(views().filter((p) => plano(p.style).backgroundColor === t.color.popover
  && plano(p.style).borderWidth != null).at(-1)?.style);
const doCentro = () => plano(__instancias("View").filter((p) => plano(p.style).padding === t.size.space5
  && plano(p.style).flex === 1).at(-1)?.style);
const selo = () => __instancias("View").filter((p) => plano(p.style).width === t.size.space10
  && plano(p.style).height === t.size.space10 && plano(p.style).alignSelf === "flex-start").at(-1);

beforeEach(() => { __definirLargura(360); });

describe("Leva 9 N · `Dialog` no celular", () => {
  const Janela = (p: Partial<React.ComponentProps<typeof Dialog>>) =>
    <P><Dialog open title="Nova reunião" onClose={() => {}} testID="j" {...p}><Text>corpo</Text></Dialog></P>;

  it("sem as opções, é a de sempre: até 560, no meio, sem ícone", () => {
    render(<Janela />);
    expect(janela().maxWidth).toBe(560);
    expect(doCentro().justifyContent).toBe("center");
    expect(selo()).toBeUndefined();
  });

  it.each([["xs", 320], ["sm", 384], ["md", 448], ["lg", 512], ["xl", 1024]] as const)("size=%s → %s de teto", (size, teto) => {
    render(<Janela size={size} />);
    expect(janela().maxWidth).toBe(teto);
  });

  it("size=full toma a tela", () => {
    render(<Janela size="full" />);
    expect([janela().maxWidth, janela().flex, janela().alignSelf]).toEqual(["100%", 1, "stretch"]);
  });

  it("dismissible={false}: o VOLTAR, o toque fora e o gesto do VoiceOver não fecham, e o X fica desligado", async () => {
    let fechou = 0;
    render(<Janela dismissible={false} onClose={() => { fechou++; }} />);
    await assentar();
    (__instancias("Modal").at(-1)!.onRequestClose as () => void)();
    expect(__instancias("Pressable").find((p) => p.testID === "j-fundo")!.onPress).toBeUndefined();
    expect(views().some((p) => typeof p.onAccessibilityEscape === "function")).toBe(false);
    expect(__instancias("Pressable").some((p) => p.disabled === true)).toBe(true);
    expect(fechou).toBe(0);
  });

  it("icon e iconTone: o círculo de 40 no alto, na cor do tom", () => {
    render(<Janela icon="warning" iconTone="warning" />);
    expect(plano(selo()!.style).backgroundColor).toBe(t.color.warningBg);
    expect(selo()!.accessibilityElementsHidden).toBe(true);
    render(<Janela icon="star" />);
    expect(plano(selo()!.style).backgroundColor).toBe(t.color.secondary);
    render(<Janela icon="star" iconTone="brand" />);
    // A mistura da web: o amarelo a 10% no cinza do botão — nem o amarelo cheio, nem o cinza puro.
    expect(plano(selo()!.style).backgroundColor).not.toBe(t.color.primary);
    expect(plano(selo()!.style).backgroundColor).not.toBe(t.color.secondary);
  });

  it("placement: embaixo, em cima e `auto` (embaixo abaixo de 640, no meio acima)", () => {
    render(<Janela placement="bottom" />);
    expect(doCentro().justifyContent).toBe("flex-end");
    render(<Janela placement="top" />);
    expect(doCentro().justifyContent).toBe("flex-start");
    render(<Janela placement="auto" />);
    expect(doCentro().justifyContent).toBe("flex-end");
    __definirLargura(700);
    render(<Janela placement="auto" />);
    expect(doCentro().justifyContent).toBe("center");
  });
});

describe("Leva 9 N · `ConfirmDialog` no celular", () => {
  const Confirma = (p: Partial<React.ComponentProps<typeof ConfirmDialog>>) =>
    <P><ConfirmDialog open title="Apagar?" description="Não volta." onConfirm={() => {}} onCancel={() => {}} {...p} /></P>;

  it("com ícone, o destrutivo é vermelho sem pedir; o app pode trocar o tom", () => {
    render(<Confirma icon="trash" destructive />);
    expect(plano(selo()!.style).backgroundColor).toBe(t.color.dangerBg);
    render(<Confirma icon="trash" destructive iconTone="info" />);
    expect(plano(selo()!.style).backgroundColor).toBe(t.color.infoBg);
  });

  it("placement em cima; sem ele, no meio", () => {
    render(<Confirma placement="top" />);
    expect(doCentro().justifyContent).toBe("flex-start");
    render(<Confirma />);
    expect(doCentro().justifyContent).toBe("center");
  });
});

describe("Leva 9 N · `Drawer` no celular", () => {
  const Gaveta = (p: Partial<React.ComponentProps<typeof Drawer>>) =>
    <P><Drawer open title="Filtros" onClose={() => {}} {...p}><Text>corpo</Text></Drawer></P>;
  const painel = () => plano(views().filter((p) => p.onLayout && plano(p.style).position === "absolute").at(-1)?.style);
  const deslocamento = () => {
    const tr = (painel().transform ?? []) as Array<{translateX?: unknown; translateY?: unknown}>;
    return tr[0]!;
  };

  it("sem lado, é a da direita de sempre", () => {
    render(<Gaveta />);
    expect([painel().right, painel().width, painel().maxWidth]).toEqual([0, "92%", 480]);
    expect("translateX" in deslocamento()).toBe(true);
  });

  it("de baixo: a largura inteira, no máximo 85%, o canto da folha em cima e o movimento de cima para baixo", () => {
    render(<Gaveta side="bottom" />);
    expect([painel().left, painel().right, painel().bottom, painel().maxHeight]).toEqual([0, 0, 0, "85%"]);
    expect(painel().borderTopLeftRadius).toBe(t.size.radiusSheet);
    expect("translateY" in deslocamento()).toBe(true);
  });

  it("de cima: o canto da folha embaixo, e arrastar para CIMA fecha", async () => {
    let fechou = 0;
    render(<Gaveta side="top" onClose={() => { fechou++; }} />);
    await assentar();
    expect([painel().top, painel().borderBottomLeftRadius, painel().borderTopLeftRadius]).toEqual([0, t.size.radiusSheet, 0]);
    const g = __ultimoGesto()!;
    expect(g.onMoveShouldSetPanResponder({}, {dx: 0, dy: -30, vx: 0, vy: 0})).toBe(true);
    expect(g.onMoveShouldSetPanResponder({}, {dx: 0, dy: 30, vx: 0, vy: 0})).toBe(false);
    act(() => { g.onPanResponderRelease({}, {dx: 0, dy: -200, vx: 0, vy: -0.8}); });
    expect(molas().at(-1)).toMatchObject({velocity: -0.8, ...t.spring.springFirm});
    expect(molas().at(-1)!.toValue).toBeLessThan(0);
  });

  it("footer: as ações embaixo do corpo", () => {
    render(<Gaveta footer={<Text>Aplicar</Text>} />);
    expect(__instancias("Text").some((p) => p.children === "Aplicar")).toBe(true);
    expect(__instancias("View").some((p) => plano(p.style).justifyContent === "flex-end" && plano(p.style).marginTop === t.size.space5)).toBe(true);
  });

  it("snapPoints: a gaveta tem a maior altura e para na escolhida", async () => {
    let fechou = 0;
    render(<Gaveta side="bottom" snapPoints={[0.5, 600]} defaultSnapPoint={0.5} onClose={() => { fechou++; }} />);
    await assentar();
    // A tela do dublê tem 800: 0,5 é 400; 600 são pontos. A maior é 600, e ela abre 200 mais baixa.
    expect([painel().height, painel().maxHeight]).toEqual([600, 600]);
    const g = __ultimoGesto()!;
    expect(g.onMoveShouldSetPanResponder({}, {dx: 0, dy: -30, vx: 0, vy: 0})).toBe(true);
    act(() => { g.onPanResponderRelease({}, {dx: 0, dy: -180, vx: 0, vy: 0}); });
    expect(molas().at(-1)).toMatchObject({toValue: 0, ...t.spring.springSmooth});
    act(() => { g.onPanResponderRelease({}, {dx: 0, dy: 590, vx: 0, vy: 0}); });
    expect(molas().at(-1)).toMatchObject({toValue: 600, ...t.spring.springFirm});
  });
});
