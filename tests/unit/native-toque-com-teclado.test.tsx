// O item 66 da verificação de 27/12/2026, feito em 30/12/2026:
//   · com o teclado aberto, o primeiro toque na gaveta, na folha e no corpo da janela só fechava o teclado;
//   · o teclado podia cobrir o botão de salvar da janela e da gaveta (só a folha subia), e no iOS nem a folha: um filho
//     absoluto não anda com o recheio que o `KeyboardAvoidingView` põe embaixo;
//   · o `Radio` solto desmarcava quando se tocava nele de novo.
// Provado contra o defeito: com o fonte de antes, este arquivo reprova (menos os controles do que já funcionava).
import {render} from "@testing-library/react";
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {StyleSheet, __definirPlataforma, __instancias, __limpar} from "./native-stubs/react-native";
import {
  AureaProvider, BottomSheet, Checkbox, ConfirmDialog, Dialog, Drawer, Radio, Text,
} from "../../packages/native/src/index.js";

const pasta = join(__dirname, "../../packages/native/src");

beforeEach(() => {
  __limpar();
  __definirPlataforma("ios");
});

const plano = (estilo: unknown) => (StyleSheet.flatten(estilo as never) ?? {}) as Record<string, unknown>;
const tocar = (nome: string) => {
  const p = __instancias("Pressable").filter((x) => x.accessibilityRole === nome).at(-1)!;
  (p.onPress as () => void)();
};

describe("o rádio solto não desmarca quando se toca de novo", () => {
  it("tocar no rádio já escolhido não chama `onChange`", () => {
    const onChange = vi.fn();
    render(<AureaProvider><Radio checked onChange={onChange} label="Mensal" /></AureaProvider>);
    tocar("radio");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("controle: tocar no rádio não escolhido o escolhe", () => {
    const onChange = vi.fn();
    render(<AureaProvider><Radio checked={false} onChange={onChange} label="Anual" /></AureaProvider>);
    tocar("radio");
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("controle: a caixa de marcar continua desmarcando", () => {
    const onChange = vi.fn();
    render(<AureaProvider><Checkbox checked onChange={onChange} label="Avisar" /></AureaProvider>);
    tocar("checkbox");
    expect(onChange).toHaveBeenCalledWith(false);
  });
});

describe("com o teclado aberto, o primeiro toque já vale", () => {
  it.each([
    ["Dialog", <Dialog open title="Novo" onClose={() => {}} scroll><Text>campo</Text></Dialog>],
    ["Drawer", <Drawer open title="Filtros" onClose={() => {}} scroll><Text>campo</Text></Drawer>],
    ["BottomSheet", <BottomSheet open title="Ordenar" onClose={() => {}} scroll><Text>campo</Text></BottomSheet>],
  ])("o corpo do %s que rola não engole o toque", (_nome, janela) => {
    render(<AureaProvider>{janela}</AureaProvider>);
    const roladores = __instancias("ScrollView");
    expect(roladores.length).toBeGreaterThan(0);
    for (const r of roladores) expect(r.keyboardShouldPersistTaps).toBe("handled");
  });

  // A varredura: toda área que rola do pacote leva a prop, para a próxima não esquecer. Comentário não conta, e o
  // `Corpo` das janelas (`ScrollView` ou `View`) leva a prop junto do `contentContainerStyle`.
  it("toda `ScrollView` e `FlatList` do pacote leva `keyboardShouldPersistTaps`", () => {
    const esquecidas: string[] = [];
    for (const nome of readdirSync(pasta).filter((n) => n.endsWith(".tsx"))) {
      const fonte = readFileSync(join(pasta, nome), "utf8")
        .replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
      for (const m of fonte.matchAll(/<(ScrollView|FlatList|Corpo)\b/g)) {
        // Do nome até o fim da marca: o primeiro `>` fora de `{…}`.
        let fundo = 0, fim = m.index!;
        for (; fim < fonte.length; fim++) {
          const c = fonte[fim];
          if (c === "{") fundo++;
          else if (c === "}") fundo--;
          else if (c === ">" && fundo === 0) break;
        }
        const marca = fonte.slice(m.index!, fim);
        if (!marca.includes("keyboardShouldPersistTaps")) esquecidas.push(`${nome}: <${m[1]}>`);
      }
    }
    expect(esquecidas).toEqual([]);
  });
});

describe("as janelas sobem com o teclado", () => {
  const janelas = [
    ["Dialog", <Dialog open title="Novo" onClose={() => {}} footer={<Text>Salvar</Text>}><Text>campo</Text></Dialog>],
    ["ConfirmDialog", <ConfirmDialog open title="Excluir?" onConfirm={() => {}} onCancel={() => {}} />],
    ["Drawer", <Drawer open title="Filtros" onClose={() => {}}><Text>campo</Text></Drawer>],
    ["BottomSheet", <BottomSheet open title="Ordenar" onClose={() => {}}><Text>campo</Text></BottomSheet>],
  ] as const;

  it.each(janelas)("o %s fica dentro do `KeyboardAvoiding`", (_nome, janela) => {
    render(<AureaProvider>{janela}</AureaProvider>);
    expect(__instancias("KeyboardAvoidingView").length).toBeGreaterThan(0);
    const casca = __instancias("KeyboardAvoidingView").at(-1)!;
    expect(casca.behavior).toBe("padding");
    expect(plano(casca.style)).toMatchObject({flex: 1});
  });

  it("a janela comprida encolhe para caber, com o miolo rolando", () => {
    render(<AureaProvider><Dialog open title="Membros" onClose={() => {}}><Text>campo</Text></Dialog></AureaProvider>);
    const painel = __instancias("Animated.View").find((p) => p.onAccessibilityEscape)!;
    expect(plano(painel.style).flexShrink).toBe(1);
    expect(plano(painel.style).position).toBeUndefined();
  });

  // O recheio que o iOS põe embaixo da casca não move um filho absoluto dela: o painel absoluto precisa morar numa caixa
  // que encolhe com o recheio.
  it.each([janelas[2], janelas[3]])("o painel do %s mora numa caixa que encolhe com o teclado", (_nome, janela) => {
    render(<AureaProvider>{janela}</AureaProvider>);
    const casca = __instancias("KeyboardAvoidingView").at(-1)!;
    const filhos = React.Children.toArray(casca.children as React.ReactNode) as React.ReactElement<Record<string, unknown>>[];
    const absolutos = filhos.filter((f) => plano(f.props.style).position === "absolute");
    // Sobram, absolutos direto na casca, só o fundo que se toca e o véu; o painel não.
    for (const a of absolutos) expect(plano(a.props.style)).toMatchObject({top: 0, bottom: 0, left: 0, right: 0});
    const caixa = filhos.find((f) => plano(f.props.style).flex === 1)!;
    expect(caixa).toBeDefined();
    expect(caixa.props.pointerEvents).toBe("box-none");
    const painel = caixa.props.children as React.ReactElement<Record<string, unknown>>;
    expect(plano(painel.props.style).position).toBe("absolute");
  });
});
