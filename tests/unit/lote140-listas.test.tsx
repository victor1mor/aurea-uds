// O LOTE 140 (03/12/2026), a parte da web que se prova sem navegador — as listas com vida (o 1.0-G, a onda 3) e a paridade
// do `Combobox` com o nativo (o C9 que faltava). O movimento em si se mede no navegador (`tests/visual/lote140-listas.spec.ts`);
// aqui ficam:
//   · o `Combobox` da web com as props do nativo: `onSearchChange` com a espera (`searchDelay`), `loading`, `onEndReached`,
//     `searchPlaceholder` e `clearable`;
//   · as listas do `Select`, do `Combobox` e do `MultiCombobox` com a marca da vida do menu (o lote 137);
//   · as regras da folha (tempo e curva só de token; sai mais rápido do que entra) e a forma parada.
// Provado contra o defeito: com o pacote de antes (a 0.101.0), cada bloco reprova.
import {act, render, screen, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import * as React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {afterEach, describe, expect, it, vi} from "vitest";
import {AureaProvider, Combobox, ListBox, MultiCombobox, Select} from "../../packages/react/src/index";

const raiz = resolve(__dirname, "../..");
const ler = (p: string) => readFileSync(resolve(raiz, p), "utf8");
const css = ler("packages/core/src/aurea.css");
/** O corpo da ÚLTIMA regra com este seletor exato. */
const regra = (sel: string) => {
  const i = css.lastIndexOf(`\n${sel} {`);
  if (i < 0) return "";
  return css.slice(css.indexOf("{", i) + 1, css.indexOf("}", i));
};

const FRUTAS = [{value: "a", label: "Apple"}, {value: "b", label: "Banana"}, {value: "c", label: "Cherry"}];
const P = ({children}: {children: React.ReactNode}) => <AureaProvider>{children}</AureaProvider>;

afterEach(() => { vi.useRealTimers(); });

describe("Combobox da web · as props do nativo (a paridade)", () => {
  it("onSearchChange recebe o que a pessoa digitou depois da espera, uma vez só, e a Aurea não filtra", async () => {
    vi.useFakeTimers({shouldAdvanceTime: true});
    const busca = vi.fn();
    const user = userEvent.setup({advanceTimers: vi.advanceTimersByTime});
    render(<P><Combobox label="Fruta" items={FRUTAS} onSearchChange={busca} searchDelay={300} /></P>);
    await user.type(screen.getByRole("combobox", {name: "Fruta"}), "zz");
    expect(busca).not.toHaveBeenCalled();
    await act(async () => { vi.advanceTimersByTime(320); });
    expect(busca).toHaveBeenCalledTimes(1);
    expect(busca).toHaveBeenLastCalledWith("zz");
    // "zz" não casa com nada; com o filtro da Aurea a lista ficaria vazia — o app é quem filtra
    expect(within(await screen.findByRole("listbox")).getAllByRole("option")).toHaveLength(3);
  });
  it("searchDelay={0} chama a cada letra", async () => {
    const busca = vi.fn();
    render(<P><Combobox label="Fruta" items={FRUTAS} onSearchChange={busca} searchDelay={0} /></P>);
    await userEvent.type(screen.getByRole("combobox", {name: "Fruta"}), "ab");
    expect(busca.mock.calls.map((c) => c[0])).toEqual(["a", "ab"]);
  });
  it("escolher uma opção troca o texto do campo, e isso não é busca", async () => {
    const busca = vi.fn();
    render(<P><Combobox label="Fruta" items={FRUTAS} onSearchChange={busca} searchDelay={0} /></P>);
    await userEvent.click(screen.getByRole("button", {name: /open/i}));
    await userEvent.click(within(await screen.findByRole("listbox")).getByRole("option", {name: "Banana"}));
    expect(busca).not.toHaveBeenCalled();
    expect((screen.getByRole("combobox", {name: "Fruta"}) as HTMLInputElement).value).toBe("Banana");
  });
  it("loading troca o vazio por carregando", async () => {
    render(<P><Combobox label="Fruta" items={[]} loading /></P>);
    await userEvent.click(screen.getByRole("button", {name: /open/i}));
    expect((await screen.findByText(/loading/i)).closest(".combobox-empty")).not.toBeNull();
  });
  it("loading com a resposta de antes na tela: o carregando fica em cima da lista, como no nativo", async () => {
    render(<P><Combobox label="Fruta" items={FRUTAS} loading /></P>);
    await userEvent.click(screen.getByRole("button", {name: /open/i}));
    const lista = await screen.findByRole("listbox");
    // a lista tem também a região de aviso do motor (vazia, só fala quando não há opção)
    const avisos = within(lista.closest(".combobox-popup") as HTMLElement).getAllByRole("status").filter((e) => e.textContent);
    expect(avisos.map((e) => e.textContent)).toEqual([expect.stringMatching(/loading/i)]);
    expect(within(lista).getAllByRole("option")).toHaveLength(3);
  });
  it("onEndReached: a lista que não enche a altura já chegou ao fim (como o FlatList do nativo), e avisa uma vez", async () => {
    const fim = vi.fn();
    render(<P><Combobox label="Fruta" items={FRUTAS} onEndReached={fim} /></P>);
    expect(fim).not.toHaveBeenCalled(); // fechada, não há lista
    await userEvent.click(screen.getByRole("button", {name: /open/i}));
    await screen.findByRole("listbox");
    expect(fim).toHaveBeenCalledTimes(1);
  });
  it("onEndReached espera a busca do app voltar: com loading, não avisa; quando a resposta chega, avisa", async () => {
    const fim = vi.fn();
    const {rerender} = render(<P><Combobox label="Fruta" items={FRUTAS} loading onEndReached={fim} /></P>);
    await userEvent.click(screen.getByRole("button", {name: /open/i}));
    await screen.findByRole("listbox");
    expect(fim).not.toHaveBeenCalled();
    rerender(<P><Combobox label="Fruta" items={FRUTAS.slice(0, 2)} onEndReached={fim} /></P>);
    await act(async () => { await Promise.resolve(); });
    expect(fim).toHaveBeenCalledTimes(1);
  });
  it("searchPlaceholder vale com a lista aberta; fechada, o placeholder", async () => {
    render(<P><Combobox label="Fruta" items={FRUTAS} placeholder="Escolha" searchPlaceholder="Buscar fruta" /></P>);
    const campo = screen.getByRole("combobox", {name: "Fruta"});
    expect(campo.getAttribute("placeholder")).toBe("Escolha");
    await userEvent.click(screen.getByRole("button", {name: /open/i}));
    await screen.findByRole("listbox");
    expect(campo.getAttribute("placeholder")).toBe("Buscar fruta");
  });
  it("clearable={false} tira o x; sem a prop, o x aparece com escolha", () => {
    const {container: com} = render(<P><Combobox label="A" items={FRUTAS} defaultValue={FRUTAS[1]} /></P>);
    expect(com.querySelector(".combobox-clear")).not.toBeNull();
    const {container: sem} = render(<P><Combobox label="B" items={FRUTAS} defaultValue={FRUTAS[1]} clearable={false} /></P>);
    expect(sem.querySelector(".combobox-clear")).toBeNull();
  });
});

describe("as listas usam a vida do menu (o lote 137)", () => {
  it("a lista do Combobox, do MultiCombobox e do Select leva a marca data-menu-vida", async () => {
    const {unmount} = render(<P><Combobox label="Um" items={FRUTAS} /></P>);
    await userEvent.click(screen.getByRole("button", {name: /open/i}));
    expect((await screen.findByRole("listbox")).closest(".combobox-popup")?.hasAttribute("data-menu-vida")).toBe(true);
    unmount();
    const m = render(<P><MultiCombobox label="Vários" items={FRUTAS} /></P>);
    await userEvent.click(screen.getByRole("button", {name: /open/i}));
    expect((await screen.findByRole("listbox")).closest(".combobox-popup")?.hasAttribute("data-menu-vida")).toBe(true);
    m.unmount();
    render(<P><Select aria-label="Fruta" items={FRUTAS} /></P>);
    await userEvent.click(screen.getByRole("combobox", {name: "Fruta"}));
    expect(document.querySelector(".combobox-popup")?.hasAttribute("data-menu-vida")).toBe(true);
  });
  it("as opções recebem a posição da cascata (--menu-i)", async () => {
    render(<P><Combobox label="Um" items={FRUTAS} /></P>);
    await userEvent.click(screen.getByRole("button", {name: /open/i}));
    const opcoes = within(await screen.findByRole("listbox")).getAllByRole("option");
    expect(opcoes.map((o) => o.style.getPropertyValue("--menu-i"))).toEqual(["0", "1", "2"]);
  });
});

describe("a folha · tempo e curva só de token; sai mais rápido do que entra", () => {
  it("o x de limpar entra crescendo de 0,5 com a mola firme e sai no tempo curto", () => {
    expect(regra(".combobox-clear")).toContain("scale var(--spring-firm)");
    // o x continua com as transições do botão (o aperto, a cor)
    expect(regra(".combobox-clear")).toContain("transform var(--spring-firm),background var(--duration-fast)");
    expect(regra(".combobox-clear[data-starting-style]")).toBe(" scale:.5; opacity:0; ");
    expect(regra(".combobox-clear[data-ending-style]")).toContain("scale var(--duration-fast) var(--ease-standard)");
  });
  it("a cópia do escolhido fica por cima do texto, sem receber o toque, e o campo esconde o texto só nessa hora", () => {
    expect(regra(".combobox-value-arriving")).toMatch(/position:absolute.*pointer-events:none/);
    expect(regra(".combobox-group .input[data-value-arriving]")).toContain("color:transparent");
  });
  it("nenhuma duração nem curva escrita à mão na seção do lote", () => {
    const i = css.indexOf("AS LISTAS COM VIDA (o lote 140");
    const secao = css.slice(i, css.indexOf(".combobox-group-label", i)).replace(/\/\*[\s\S]*?\*\//g, "");
    expect(secao.length).toBeGreaterThan(300);
    expect(secao).not.toMatch(/(?<![\w.-])[1-9][\d.]*m?s\b/);
    expect(secao).not.toMatch(/\bease(-in|-out|-in-out)?\b(?!-)/);
  });
});

describe("parado, o HTML é o de antes", () => {
  it("o Select desenha o nome escolhido num <span> só, sem pedaços", () => {
    const html = renderToStaticMarkup(<P><Select aria-label="Fruta" items={FRUTAS} defaultValue="b" /></P>);
    expect(html).toMatch(/<span[^>]*class="select-value"[^>]*>Banana<\/span>/);
    expect(html).not.toContain("value-arriving");
  });
  it("a ListBox com escolha desenha o visto de sempre", () => {
    const html = renderToStaticMarkup(<ListBox label="Frutas" items={[{id: "a", label: "Apple"}]} defaultValue={["a"]} />);
    expect(html).toContain("list-box-item-indicator");
  });
});
