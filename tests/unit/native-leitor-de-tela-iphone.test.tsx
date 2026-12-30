// Item 65 (30/12/2026) · no iPhone, quem usa leitor de tela ficava preso nas folhas, não ouvia os avisos e não sabia que
// um botão se segura. Três causas, três provas:
//   1. as janelas só saíam pelo VOLTAR do Android (`onRequestClose`); o gesto do VoiceOver (`onAccessibilityEscape`)
//      existia só no menu;
//   2. `accessibilityLiveRegion` é só do Android: no iPhone quem fala é `announceForAccessibility`;
//   3. o botão de segurar não tinha dica nenhuma.
// O leitor de tela de verdade não há aqui: isto mede o que a peça entrega ao sistema. Falta ouvir num aparelho.
import {render, act} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {
  __anuncios, __definirPlataforma, __instancias, __limpar,
} from "./native-stubs/react-native";
import {
  Alert, AureaProvider, BottomSheet, Button, Combobox, ConfirmDialog, Dialog, Drawer, Select, Stepper, Text,
  Toast, criarRegistroDeIcones,
} from "../../packages/native/src/index.js";
import {__recomecarTela} from "../../packages/native/src/movimento.js";

const Glifo = () => null;
const ICONES = criarRegistroDeIcones({
  "x": Glifo, "info": Glifo, "check-circle": Glifo, "warning": Glifo, "x-circle": Glifo, "check": Glifo,
  "caret-down": Glifo, "magnifying-glass": Glifo, "trash": Glifo,
});
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const desenhar = (arvore: React.ReactElement) => render(<AureaProvider icons={ICONES}>{arvore}</AureaProvider>);
type Props = Record<string, unknown>;
const comSaida = () => ["View", "Animated.View"].flatMap((n) => __instancias(n) as Props[])
  .filter((p) => typeof p.onAccessibilityEscape === "function");
const sair = () => act(() => { (comSaida().at(-1)!.onAccessibilityEscape as () => void)(); });

beforeEach(() => { __limpar(); __anuncios.length = 0; __recomecarTela(); __definirPlataforma("ios"); });

describe("item 65 · o gesto de sair do VoiceOver nas janelas", () => {
  const casos: Array<[string, (fechar: () => void) => React.ReactElement, (() => void)?]> = [
    ["Dialog", (f) => <Dialog open title="Salvar?" onClose={f}>x</Dialog>],
    ["ConfirmDialog", (f) => <ConfirmDialog open title="Apagar?" description="Não volta." onConfirm={() => {}} onCancel={f} />],
    ["Drawer", (f) => <Drawer open title="Filtros" onClose={f} />],
    ["BottomSheet", (f) => <BottomSheet open title="Opções" onClose={f} />],
  ];
  for (const [nome, arvore] of casos) {
    it(`${nome}: o gesto chama a saída`, async () => {
      let saiu = 0;
      desenhar(arvore(() => { saiu++; }));
      await assentar();
      expect(comSaida().length).toBeGreaterThan(0);
      sair();
      expect(saiu).toBe(1);
    });
  }
  for (const [nome, arvore] of [
    ["Select", <Select items={[{value: "a", label: "Um"}]} />],
    ["Combobox", <Combobox items={[{value: "a", label: "Um"}]} />],
  ] as Array<[string, React.ReactElement]>) {
    it(`${nome}: aberta, o gesto fecha a lista sem escolher`, async () => {
      desenhar(arvore);
      await assentar();
      const gatilho = (__instancias("Pressable") as Props[]).find((p) => p.accessibilityRole === "button")!;
      act(() => { (gatilho.onPress as () => void)(); });
      const aberta = () => (__instancias("Modal") as Props[]).at(-1)!.visible;
      expect(aberta()).toBe(true);
      expect(comSaida().length).toBeGreaterThan(0);
      sair();
      expect(aberta()).toBe(false);
    });
  }
});

describe("item 65 · no iPhone o aviso é dito", () => {
  it("o erro que passa na pilha é dito ao nascer, e o título com a descrição", async () => {
    desenhar(<Toast toast={{id: "a", type: "danger", title: "Não salvou", description: <Text>Sem conexão.</Text>}} onClose={() => {}} />);
    await assentar();
    expect(__anuncios).toEqual(["Não salvou. Sem conexão."]);
  });

  it("redesenhar o mesmo aviso não o diz de novo", async () => {
    const aviso = () => <Toast toast={{id: "a", title: <Text>Salvo</Text>}} onClose={() => {}} />;
    const r = desenhar(aviso());
    await assentar();
    r.rerender(<AureaProvider icons={ICONES}>{aviso()}</AureaProvider>);
    await assentar();
    expect(__anuncios).toEqual(["Salvo"]);
  });

  it("o Alert de erro é dito ao aparecer, mesmo na primeira tela", async () => {
    desenhar(<Alert variant="danger" title="Pagamento recusado">Confira o cartão.</Alert>);
    await assentar();
    expect(__anuncios).toEqual(["Pagamento recusado. Confira o cartão."]);
  });

  it("o Alert que já estava na tela ao abrir espera a leitura; quando muda, é dito", async () => {
    const r = desenhar(<Alert title="Período de teste">Faltam 3 dias.</Alert>);
    await assentar();
    expect(__anuncios).toEqual([]);
    r.rerender(<AureaProvider icons={ICONES}><Alert title="Período de teste">Faltam 2 dias.</Alert></AureaProvider>);
    await assentar();
    expect(__anuncios).toEqual(["Período de teste. Faltam 2 dias."]);
  });

  it("o Alert que CHEGA depois da primeira tela é dito", async () => {
    const r = desenhar(<></>);
    await act(async () => { await new Promise((ok) => setTimeout(ok, 40)); });
    r.rerender(<AureaProvider icons={ICONES}><Alert variant="success" title="Salvo" /></AureaProvider>);
    await assentar();
    expect(__anuncios).toEqual(["Salvo"]);
  });

  it("a conta do Stepper de barra é dita quando muda, e não na chegada", async () => {
    const passos = (n: number) => <Stepper variant="bar" items={[{label: "A"}, {label: "B"}]} endContent={`${n}/2`} />;
    const r = desenhar(passos(1));
    await assentar();
    r.rerender(<AureaProvider icons={ICONES}>{passos(2)}</AureaProvider>);
    await assentar();
    expect(__anuncios).toEqual(["2/2"]);
  });

  it("no Android a região viva já fala: nenhum recado a mais", async () => {
    __definirPlataforma("android");
    desenhar(<><Alert variant="danger" title="Erro" /><Toast toast={{id: "a", title: "Salvo"}} onClose={() => {}} /></>);
    await assentar();
    expect(__anuncios).toEqual([]);
  });
});

describe("item 65 · o botão de segurar diz como se usa", () => {
  const botao = () => (__instancias("Pressable") as Props[]).find((p) => p.accessibilityRole === "button")!;

  it("sem dica do app, a frase da Aurea", async () => {
    desenhar(<Button onHoldConfirm={() => {}}>Delete</Button>);
    expect(botao().accessibilityHint).toBe("Press and hold to confirm.");
  });

  it("com a dica do app, as duas, a do app primeiro", async () => {
    desenhar(<Button onHoldConfirm={() => {}} accessibilityHint="Apaga o projeto.">Delete</Button>);
    expect(botao().accessibilityHint).toBe("Apaga o projeto. Press and hold to confirm.");
  });

  it("sem segurar, nada muda: a dica é a do app", async () => {
    desenhar(<Button accessibilityHint="Abre.">Abrir</Button>);
    expect(botao().accessibilityHint).toBe("Abre.");
  });
});
