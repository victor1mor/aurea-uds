// Item 84 (30/12/2026): onde a mesma ideia tinha dois ou três nomes, fica um, o que a maioria das peças já usa, e o outro
// continua funcionando como apelido. Aqui cada par se prova nos dois: o nome novo faz a coisa, o antigo ainda faz, e com
// os dois a regra é a da casa (numa prop vale a nova; num aviso rodam os dois, o novo primeiro).
import {act, fireEvent, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {EditorView} from "@codemirror/view";
import * as React from "react";
import {ScrollView, StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";

import {
  Alert, Badge, Banner, DateField, EventStream, Gallery, ListBox, MessageList, NotificationCenter, SegmentedControl,
  Sidebar, Skeleton, Status, Stepper, Tabs, TagGroup, Text, TimeField, Timeline,
} from "../../packages/react/src/index.js";
import {DatePicker} from "../../packages/react/src/calendar.js";
import {CodeEditor} from "../../packages/react/src/code-editor.js";
import {
  Alert as AlertaNativo, AureaProvider, Badge as SeloNativo, Gallery as GaleriaNativa, PressableFeedback, ScrollShadow,
  SegmentedControl as SegmentoNativo, Skeleton as EsqueletoNativo, SkeletonGroup, Status as StatusNativo,
  Stepper as PassosNativo, Tabs as AbasNativas, TagGroup as EtiquetasNativas, Text as TextoNativo,
} from "../../packages/native/src/index.js";

describe("web · carregando, erro, item que apaga, lado, pontas, nome para o leitor de tela", () => {
  it("Skeleton: `loading={false}` mostra o conteúdo, `isLoading={false}` também, e com os dois vale o `loading`", () => {
    for (const props of [{loading: false}, {isLoading: false}, {loading: false, isLoading: true}]) {
      const {container, unmount} = render(<Skeleton {...props}>conteudo</Skeleton>);
      expect(container.querySelector(".skeleton"), JSON.stringify(props)).toBeNull();
      expect(container.textContent).toContain("conteudo");
      unmount();
    }
    const {container} = render(<Skeleton loading>conteudo</Skeleton>);
    expect(container.querySelector(".skeleton")).not.toBeNull();
  });

  it("ListBox: `destructive` pinta de perigo, `danger` continua, e com os dois vale o `destructive`", () => {
    const {container} = render(<ListBox label="l" items={[
      {id: "a", label: "A", destructive: true}, {id: "b", label: "B", danger: true},
      {id: "c", label: "C", destructive: false, danger: true}, {id: "d", label: "D"},
    ]} />);
    expect([...container.querySelectorAll(".list-box-item")].map((e) => e.classList.contains("list-box-item-danger")))
      .toEqual([true, true, false, false]);
  });

  it("TagGroup: `error` escreve a frase de erro; `errorMessage` continua", () => {
    const {rerender, container} = render(<TagGroup label="t" items={[]} error="novo" />);
    expect(container.textContent).toContain("novo");
    rerender(<TagGroup label="t" items={[]} errorMessage="antigo" />);
    expect(container.textContent).toContain("antigo");
    rerender(<TagGroup label="t" items={[]} error="novo" errorMessage="antigo" />);
    expect(container.textContent).toContain("novo");
    expect(container.textContent).not.toContain("antigo");
  });

  it("Sidebar: `side` põe na direita, `placement` continua", () => {
    for (const props of [{side: "right"}, {placement: "right"}, {side: "right", placement: "left"}] as const) {
      const {container, unmount} = render(<Sidebar label="s" {...props} />);
      expect(container.querySelector("aside"), JSON.stringify(props)).toHaveClass("sidebar-right");
      unmount();
    }
  });

  it("Stepper: `leading` e `trailing`; `startContent` e `endContent` continuam", () => {
    const itens = [{label: "um"}];
    for (const props of [{leading: "ANTES", trailing: "DEPOIS"}, {startContent: "ANTES", endContent: "DEPOIS"}]) {
      const {container, unmount} = render(<Stepper variant="path" items={itens} {...props} />);
      expect(container.textContent, JSON.stringify(props)).toContain("ANTES");
      expect(container.textContent).toContain("DEPOIS");
      unmount();
    }
  });

  it("CodeEditor: `aria-label` nomeia o editor; `ariaLabel` continua", () => {
    const {container, unmount} = render(<CodeEditor aria-label="nome novo" />);
    expect(container.querySelector(".cm-content")).toHaveAttribute("aria-label", "nome novo");
    unmount();
    const antigo = render(<CodeEditor ariaLabel="nome antigo" />);
    expect(antigo.container.querySelector(".cm-content")).toHaveAttribute("aria-label", "nome antigo");
  });
});

describe("web · cor: `tone` e `brand`", () => {
  it("Alert, Banner e Status aceitam `tone`; `variant` continua; com os dois vale o `tone`", () => {
    const {container} = render(<>
      <Alert tone="danger" variant="info">a</Alert><Alert variant="warning">b</Alert>
      <Banner tone="warning">c</Banner><Banner variant="success">d</Banner>
      <Status tone="success" variant="danger">e</Status><Status variant="busy">f</Status>
    </>);
    const classes = (s: string) => [...container.querySelectorAll(s)].map((e) => e.className);
    expect(classes(".alert")[0]).toContain("alert-danger");
    expect(classes(".alert")[1]).toContain("alert-warning");
    expect(container.querySelector(".banner-warning")).not.toBeNull();
    expect(container.querySelector(".banner-success")).not.toBeNull();
    const status = classes(".status");
    expect(status[0]).toContain("success");
    expect(status[0]).not.toContain("danger");
    expect(status[1]).toContain("busy");
    expect(container.querySelector("[tone]")).toBeNull();
  });

  it("EventStream: `tone` no evento; `severity` continua", () => {
    const {container} = render(<EventStream events={[
      {id: "1", title: "a", tone: "danger", severity: "info"}, {id: "2", title: "b", severity: "success"}]} />);
    expect([...container.querySelectorAll("[data-severity]")].map((e) => e.getAttribute("data-severity")))
      .toEqual(["danger", "success"]);
  });

  it("`brand` é o amarelo: a mesma classe do `primary` (e do `accent`, no Alert)", () => {
    const {container} = render(<>
      <Badge tone="brand">a</Badge><Text tone="brand">b</Text><Alert tone="brand">c</Alert>
      <Timeline items={[{title: "t", tone: "brand", icon: "x"}]} />
    </>);
    expect(container.querySelector(".badge")).toHaveClass("badge-primary");
    expect(container.querySelector(".typography")).toHaveClass("typography-tone-primary");
    expect(container.querySelector(".alert")).toHaveClass("alert-accent");
    expect(container.querySelector(".timeline-icon")).toHaveAttribute("data-tone", "primary");
    expect(container.innerHTML).not.toContain("-brand");
  });
});

describe("web · avisos: rodam os dois, o novo primeiro", () => {
  const par = () => {
    const ordem: string[] = [];
    return {ordem, novo: vi.fn(() => { ordem.push("novo"); }), antigo: vi.fn(() => { ordem.push("antigo"); })};
  };

  it("SegmentedControl e Tabs: `onValueChange`, e `onChange` continua", () => {
    const s = par(), a = par();
    render(<>
      <SegmentedControl label="s" value="a" items={[{value: "a", label: "A"}, {value: "b", label: "B"}]}
        onValueChange={s.novo} onChange={s.antigo} />
      <Tabs label="t" value="um" tabs={[{id: "um", label: "Um", content: "1"}, {id: "dois", label: "Dois", content: "2"}]}
        onValueChange={a.novo} onChange={a.antigo} />
    </>);
    fireEvent.click(screen.getByRole("radio", {name: "B"}));
    fireEvent.click(screen.getByRole("tab", {name: "Dois"}));
    expect(s.ordem).toEqual(["novo", "antigo"]);
    expect(s.novo).toHaveBeenCalledWith("b");
    expect(a.ordem).toEqual(["novo", "antigo"]);
    expect(a.novo).toHaveBeenCalledWith("dois");
  });

  it("DateField e TimeField: `onValueChange` recebe o mesmo que o `onChange` recebia", () => {
    const d = par(), h = par();
    render(<>
      <DateField aria-label="d" defaultValue={new Date(2026, 0, 15)} onValueChange={d.novo} onChange={d.antigo} />
      <TimeField aria-label="h" hourCycle={24} defaultValue="10:30" onValueChange={h.novo} onChange={h.antigo} />
    </>);
    const [data, hora] = screen.getAllByRole("group").map((g) => g.querySelector<HTMLElement>("[role=spinbutton]")!);
    fireEvent.keyDown(data, {key: "ArrowUp"});
    fireEvent.keyDown(hora, {key: "ArrowUp"});
    expect(d.ordem).toEqual(["novo", "antigo"]);
    expect(d.novo.mock.calls[0]).toEqual(d.antigo.mock.calls[0]);
    expect(h.ordem).toEqual(["novo", "antigo"]);
    expect(h.novo).toHaveBeenCalledWith("11:30");
  });

  it("DatePicker: escolher um dia chama `onValueChange` e o `onChange`", async () => {
    const p = par();
    render(<DatePicker aria-label="Data" defaultValue={new Date(2026, 0, 15)} onValueChange={p.novo} onChange={p.antigo} />);
    await userEvent.click(screen.getByRole("button", {name: "Data"}));
    await userEvent.click(screen.getByRole("dialog").querySelector<HTMLButtonElement>("td[data-day$=\"-20\"] button")!);
    expect(p.ordem).toEqual(["novo", "antigo"]);
  });

  it("CodeEditor: `onValueChange` recebe o texto, e `onChange` continua", () => {
    const p = par();
    const {container} = render(<CodeEditor onValueChange={p.novo} onChange={p.antigo} />);
    const view = EditorView.findFromDOM(container.querySelector<HTMLElement>(".cm-editor")!)!;
    act(() => view.dispatch({changes: {from: 0, insert: "oi"}}));
    expect(p.ordem).toEqual(["novo", "antigo"]);
    expect(p.novo).toHaveBeenCalledWith("oi");
  });

  it("NotificationCenter: `onItemPress`, e `onItemClick` continua", async () => {
    const p = par();
    render(<NotificationCenter items={[{id: "1", title: "aviso"}]} onItemPress={p.novo} onItemClick={p.antigo} />);
    await userEvent.click(screen.getByRole("button"));
    await userEvent.click(screen.getByRole("button", {name: /aviso/}));
    expect(p.ordem).toEqual(["novo", "antigo"]);
  });
});

describe("web · o fim da lista e o escolhido", () => {
  let observados: Array<() => void> = [];
  beforeEach(() => {
    observados = [];
    vi.stubGlobal("IntersectionObserver", class {
      constructor(private cb: IntersectionObserverCallback) {}
      observe(el: Element) { observados.push(() => this.cb([{isIntersecting: true, target: el} as never], this as never)); }
      disconnect() {}
      unobserve() {}
      takeRecords() { return []; }
    });
  });
  afterEach(() => vi.unstubAllGlobals());
  const entrar = () => act(() => { observados.forEach((f) => f()); });

  it("Gallery: `selectedId` marca; `selected` continua; `onEndReached` e `onReachEnd` rodam", () => {
    const itens = [{id: "a", src: "a.jpg", alt: "A"}, {id: "b", src: "b.jpg", alt: "B"}];
    const fim = vi.fn(), antigo = vi.fn();
    for (const props of [{selectedId: "b"}, {selected: "b"}, {selectedId: "b", selected: "a"}]) {
      const {container, unmount} = render(<Gallery items={itens} onSelect={() => {}} {...props} />);
      expect([...container.querySelectorAll(".gallery-tile")].map((e) => e.classList.contains("is-selected")), JSON.stringify(props))
        .toEqual([false, true]);
      unmount();
    }
    render(<Gallery items={itens} hasMore onEndReached={fim} onReachEnd={antigo} />);
    entrar();
    expect(fim).toHaveBeenCalled();
    expect(antigo).toHaveBeenCalled();
  });

  it("MessageList: `onStartReached` e `onEndReached`; `onReachStart` e `onReachEnd` continuam", () => {
    const comeco = vi.fn(), fim = vi.fn(), comecoAntigo = vi.fn(), fimAntigo = vi.fn();
    render(<MessageList messages={[{id: "1", author: "a", content: "x"}]} hasMoreBefore hasMoreAfter
      onStartReached={comeco} onEndReached={fim} onReachStart={comecoAntigo} onReachEnd={fimAntigo} />);
    entrar();
    for (const f of [comeco, fim, comecoAntigo, fimAntigo]) expect(f).toHaveBeenCalled();
  });
});

describe("celular · os mesmos pares", () => {
  const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider>{children}</AureaProvider>;
  const plano = (p: {style?: unknown}) => StyleSheet.flatten(p.style as never) as Record<string, unknown>;
  const toques = () => __instancias("Pressable");
  beforeEach(() => __limpar());

  it("Skeleton e SkeletonGroup: `loading={false}` mostra o conteúdo; `isLoading` continua", () => {
    for (const no of [
      <EsqueletoNativo loading={false}><TextoNativo>pronto</TextoNativo></EsqueletoNativo>,
      <EsqueletoNativo isLoading={false}><TextoNativo>pronto</TextoNativo></EsqueletoNativo>,
      <SkeletonGroup loading={false}><EsqueletoNativo><TextoNativo>pronto</TextoNativo></EsqueletoNativo></SkeletonGroup>,
      <SkeletonGroup isLoading={false}><EsqueletoNativo><TextoNativo>pronto</TextoNativo></EsqueletoNativo></SkeletonGroup>,
    ]) {
      const {container, unmount} = render(<Envolve>{no}</Envolve>);
      expect(container.textContent).toContain("pronto");
      unmount();
    }
    const {container} = render(<Envolve><EsqueletoNativo loading><TextoNativo>pronto</TextoNativo></EsqueletoNativo></Envolve>);
    expect(container.textContent).not.toContain("pronto");
  });

  it("PressableFeedback e ScrollShadow: `disabled`; `isDisabled` e `isEnabled` continuam", () => {
    for (const props of [{disabled: true}, {isDisabled: true}]) {
      __limpar();
      const {unmount} = render(<Envolve><PressableFeedback {...props}><TextoNativo>x</TextoNativo></PressableFeedback></Envolve>);
      expect(toques().at(-1)!.disabled, JSON.stringify(props)).toBe(true);
      unmount();
    }
    // Com conteúdo maior que a janela e no topo, o fio de baixo acende (opacidade 1); desligado, fica em 0.
    const fioDeBaixo = (props: object) => {
      __limpar();
      const {unmount} = render(<Envolve><ScrollShadow testID="sombra" {...props}><ScrollView testID="lista" /></ScrollShadow></Envolve>);
      const lista = () => __instancias("ScrollView").filter((p) => p.testID === "lista").at(-1)!;
      act(() => {
        (lista().onLayout as (e: unknown) => void)({nativeEvent: {layout: {width: 300, height: 200}}});
        (lista().onContentSizeChange as (w: number, h: number) => void)(300, 500);
      });
      const fio = __instancias("Animated.View").filter((p) => p.testID === "sombra-end").at(-1)!;
      const opacidade = plano(fio).opacity as number | {__getValue?: () => number; valor?: number};
      unmount();
      return typeof opacidade === "number" ? opacidade : opacidade.__getValue?.() ?? opacidade.valor;
    };
    expect(fioDeBaixo({})).toBe(1);
    expect(fioDeBaixo({disabled: true})).toBe(0);
    expect(fioDeBaixo({isEnabled: false})).toBe(0);
    expect(fioDeBaixo({disabled: false, isEnabled: false})).toBe(1);
  });

  it("Alert, Status e TagGroup: `tone` e `error`; os de antes continuam", () => {
    // O estilo de cada caixa e texto, na ordem em que se desenham: é o que o aparelho pinta.
    const pintura = (no: React.ReactElement) => {
      __limpar();
      const {container, unmount} = render(<Envolve>{no}</Envolve>);
      const tudo = JSON.stringify([...__instancias("View"), ...__instancias("Text")].map(plano));
      const texto = container.textContent;
      unmount();
      return {tudo, texto};
    };
    const perigo = pintura(<AlertaNativo title="t" tone="danger">a</AlertaNativo>);
    expect(perigo).toEqual(pintura(<AlertaNativo title="t" variant="danger">a</AlertaNativo>));
    expect(perigo.tudo).not.toBe(pintura(<AlertaNativo title="t">a</AlertaNativo>).tudo);
    const ponto = pintura(<StatusNativo tone="danger">s</StatusNativo>);
    expect(ponto).toEqual(pintura(<StatusNativo variant="danger">s</StatusNativo>));
    expect(ponto.tudo).not.toBe(pintura(<StatusNativo>s</StatusNativo>).tudo);
    const erro = pintura(<EtiquetasNativas label="t" items={[]} error="frase" />);
    expect(erro).toEqual(pintura(<EtiquetasNativas label="t" items={[]} errorMessage="frase" />));
    expect(erro.texto).toContain("frase");
  });

  it("Badge e Text: `brand` desenha como o `primary`", () => {
    for (const [a, b] of [
      [<SeloNativo tone="brand">x</SeloNativo>, <SeloNativo tone="primary">x</SeloNativo>],
      [<TextoNativo tone="brand">x</TextoNativo>, <TextoNativo tone="primary">x</TextoNativo>],
    ]) {
      __limpar();
      const um = render(<Envolve>{a}</Envolve>);
      const deUm = __instancias("Text").map(plano); um.unmount(); __limpar();
      const dois = render(<Envolve>{b}</Envolve>);
      expect(deUm).toEqual(__instancias("Text").map(plano));
      expect(deUm.at(-1)!.color).toBeDefined();
      dois.unmount();
    }
  });

  it("SegmentedControl e Tabs: `onValueChange`, e `onChange` continua", () => {
    const ordem: string[] = [];
    render(<Envolve>
      <SegmentoNativo label="s" value="a" items={[{value: "a", label: "A"}, {value: "b", label: "B"}]}
        onValueChange={(v) => ordem.push("novo " + v)} onChange={(v) => ordem.push("antigo " + v)} />
      <AbasNativas label="t" value="um" tabs={[{id: "um", label: "Um", content: null}, {id: "dois", label: "Dois", content: null}]}
        onValueChange={(v) => ordem.push("novo " + v)} onChange={(v) => ordem.push("antigo " + v)} />
    </Envolve>);
    const tocar = (nome: string) => act(() => {
      (toques().filter((p) => p.accessibilityLabel === nome).at(-1)!.onPress as () => void)();
    });
    tocar("B");
    tocar("Dois");
    expect(ordem).toEqual(["novo b", "antigo b", "novo dois", "antigo dois"]);
  });

  it("Stepper e Gallery: `leading`/`trailing` e `selectedId`; os de antes continuam", () => {
    for (const props of [{leading: "ANTES", trailing: "DEPOIS"}, {startContent: "ANTES", endContent: "DEPOIS"}]) {
      const {container, unmount} = render(<Envolve><PassosNativo variant="path" items={[{label: "um"}]} {...props} /></Envolve>);
      expect(container.textContent, JSON.stringify(props)).toContain("ANTES");
      expect(container.textContent).toContain("DEPOIS");
      unmount();
    }
    const itens = [{id: "a", src: "a.jpg", alt: "A"}, {id: "b", src: "b.jpg", alt: "B"}];
    const escolhidos = (props: object) => {
      __limpar();
      const {unmount} = render(<Envolve><GaleriaNativa items={itens} onSelect={() => {}} {...props} /></Envolve>);
      const estado = toques().map((p) => (p.accessibilityState as {selected?: boolean} | undefined)?.selected ?? p["aria-selected"]);
      unmount();
      return estado;
    };
    expect(escolhidos({selectedId: "b"})).toEqual(escolhidos({selected: "b"}));
    expect(escolhidos({selectedId: "b"})).not.toEqual(escolhidos({selectedId: "a"}));
  });
});
