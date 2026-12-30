// O ITEM 53 (29/12/2026) · a busca de comandos acha o que não está no nome. O `CommandItem` ganha `keywords`: palavras a
// mais que a busca lê e que não aparecem na tela. O item que as traz é procurado no nome, na descrição e nelas, nesta
// ordem; o item sem elas só no nome, como sempre. Provado contra o defeito: sem o conserto, "modal" não acha a janela e
// os casos de baixo reprovam; os de "sem a opção" passam nos dois.
import {render, fireEvent, within, act} from "@testing-library/react";
import {AureaProvider, CommandPalette, type CommandItem} from "../../packages/react/src/index";

const nada = () => {};
const item = (id: string, label: string, mais: Partial<CommandItem> = {}): CommandItem => ({id, label, run: nada, ...mais});

const abrir = (items: CommandItem[], size: "md" | "lg" = "md") =>
  render(<AureaProvider><CommandPalette open onClose={nada} items={items} size={size} /></AureaProvider>);
const digitar = async (texto: string) => {
  const campo = within(document.body).getByRole("combobox");
  await act(async () => { fireEvent.change(campo, {target: {value: texto}}); });
};
const opcoes = () => [...document.querySelectorAll(".command-item-label")].map(e => e.textContent);
const titulos = () => [...document.querySelectorAll(".command-group-label")].map(e => e.firstChild?.textContent);

describe("CommandPalette · sem `keywords`, como sempre", () => {
  const ITENS = [
    item("a", "Alert", {description: "A modal message."}),
    item("d", "Dialog", {description: "A modal window."}),
    item("m", "Modal header"),
  ];
  test("a busca lê só o nome: a descrição não conta", async () => {
    abrir(ITENS);
    await digitar("modal");
    expect(opcoes()).toEqual(["Modal header"]);
  });
  test("a ordem é a da lista", async () => {
    abrir([item("1", "Zeta table"), item("2", "Alpha table")]);
    await digitar("table");
    expect(opcoes()).toEqual(["Zeta table", "Alpha table"]);
  });
});

describe("CommandPalette · com `keywords`", () => {
  const ITENS = [
    item("c", "Combobox", {keywords: ["typeahead", "autocomplete"]}),
    item("d", "Dialog", {keywords: ["modal", "popup"]}),
    item("t", "Toast", {keywords: ["snackbar"]}),
  ];

  for (const size of ["md", "lg"] as const) {
    test(`no ${size}, a palavra a mais acha o item e não aparece na tela`, async () => {
      abrir(ITENS, size);
      await digitar("modal");
      expect(opcoes()).toEqual(["Dialog"]);
      expect(within(document.body).getByRole("dialog").textContent).not.toContain("modal");
      expect(within(document.body).getByRole("option").textContent).not.toContain("popup");
    });
  }

  test("maiúscula e acento não contam, nas palavras nem na descrição", async () => {
    abrir([item("r", "Report", {keywords: ["Relatório"]}), item("s", "Status", {description: "Saída do serviço.", keywords: []})]);
    await digitar("relatorio");
    expect(opcoes()).toEqual(["Report"]);
    await digitar("SAIDA");
    expect(opcoes()).toEqual(["Status"]);
  });

  test("a ordem: o nome, depois a descrição, depois as palavras", async () => {
    abrir([
      item("k", "Stepper", {keywords: ["table"]}),
      item("d", "Gallery", {description: "Rows of a table.", keywords: []}),
      item("n", "Table", {keywords: []}),
      item("n2", "Table of contents", {keywords: []}),
    ]);
    await digitar("table");
    expect(opcoes()).toEqual(["Table", "Table of contents", "Gallery", "Stepper"]);
  });

  test("cada item decide: o que não traz `keywords` continua só no nome", async () => {
    abrir([
      item("s", "Sem", {description: "A modal thing."}),
      item("c", "Com", {description: "A modal thing.", keywords: []}),
    ]);
    await digitar("modal");
    expect(opcoes()).toEqual(["Com"]);
  });

  test("as palavras são uma a uma: uma busca não atravessa duas", async () => {
    abrir([item("x", "Picker", {keywords: ["date", "range"]})]);
    await digitar("date range");
    expect(opcoes()).toEqual([]);
    await digitar("range");
    expect(opcoes()).toEqual(["Picker"]);
  });

  test("com grupos, o do melhor achado sobe; dentro dele, a mesma ordem", async () => {
    abrir([
      item("p1", "Releases note", {group: "Releases", description: "Changes to the modal.", keywords: []}),
      item("c1", "Drawer", {group: "Components", keywords: ["modal"]}),
      item("c2", "Dialog", {group: "Components", description: "A modal window.", keywords: []}),
      item("b1", "Modal form", {group: "Blocks", keywords: []}),
    ], "lg");
    await digitar("modal");
    expect(titulos()).toEqual(["Blocks", "Releases", "Components"]);
    expect(opcoes()).toEqual(["Modal form", "Releases note", "Dialog", "Drawer"]);
  });

  test("sem nada digitado, a lista e os grupos ficam na ordem de sempre", () => {
    abrir([item("t", "Toast", {group: "B", keywords: ["x"]}), item("d", "Dialog", {group: "A", keywords: []})], "lg");
    expect(titulos()).toEqual(["B", "A"]);
    expect(opcoes()).toEqual(["Toast", "Dialog"]);
  });

  test("apagar a busca devolve tudo", async () => {
    abrir(ITENS);
    await digitar("snackbar");
    expect(opcoes()).toEqual(["Toast"]);
    await digitar("");
    expect(opcoes()).toEqual(["Combobox", "Dialog", "Toast"]);
  });

  test("a primeira linha achada é a ativa, e o Enter a executa", async () => {
    let rodou = "";
    render(<AureaProvider><CommandPalette open onClose={nada} items={[
      item("d", "Dialog", {keywords: ["modal"], run: () => { rodou = "dialog"; }}),
      item("t", "Toast", {keywords: []}),
    ]} /></AureaProvider>);
    await digitar("modal");
    const campo = within(document.body).getByRole("combobox");
    await act(async () => { fireEvent.keyDown(campo, {key: "Enter"}); });
    expect(rodou).toBe("dialog");
  });

  test("fechar e reabrir: o campo vazio e a lista inteira", async () => {
    const tela = (open: boolean) => <AureaProvider><CommandPalette open={open} onClose={nada} items={ITENS} /></AureaProvider>;
    const {rerender} = render(tela(true));
    await digitar("modal");
    await act(async () => { rerender(tela(false)); });
    await act(async () => { rerender(tela(true)); });
    expect(within(document.body).getByRole("combobox")).toHaveValue("");
    expect(opcoes()).toEqual(["Combobox", "Dialog", "Toast"]);
  });

  test("as palavras que o app passa na própria linha (lista nova a cada desenho) não perdem a busca", async () => {
    const tela = () => <AureaProvider><CommandPalette open onClose={nada} items={[item("d", "Dialog", {keywords: ["modal"]}), item("t", "Toast", {keywords: []})]} /></AureaProvider>;
    const {rerender} = render(tela());
    await digitar("modal");
    rerender(tela());
    expect(opcoes()).toEqual(["Dialog"]);
  });
});

describe("CommandPalette · a linha ativa com `keywords`", () => {
  const ativa = () => document.querySelector(".command-item[data-highlighted] .command-item-label")?.textContent;
  const seta = async () => { await act(async () => { fireEvent.keyDown(within(document.body).getByRole("combobox"), {key: "ArrowDown"}); }); };
  // o app que escreve os itens na própria linha e se redesenha: lista nova a cada desenho
  const tela = (comPalavras: boolean) => <AureaProvider><CommandPalette open onClose={nada} items={["Table", "Tabs", "Toast"].map(n =>
    item(n, n, comPalavras ? {keywords: []} : {}))} /></AureaProvider>;

  for (const comPalavras of [false, true]) {
    test(`o app que redesenha não leva a linha ativa de volta ao começo (${comPalavras ? "com" : "sem"} keywords)`, async () => {
      const {rerender} = render(tela(comPalavras));
      await digitar("ta");
      await seta();
      expect(ativa()).toBe("Tabs");
      await act(async () => { rerender(tela(comPalavras)); });
      expect(ativa()).toBe("Tabs");
    });
  }

  test("quem só digita fica no melhor achado, mesmo quando a ordem muda; sem achado, a paleta diz que não há nada", async () => {
    abrir([item("g", "Gallery", {description: "Rows of a table.", keywords: []}), item("t", "Table", {keywords: []})]);
    await digitar("a");
    expect(ativa()).toBe("Gallery");
    await digitar("table");
    expect(ativa()).toBe("Table");
    await digitar("zzz");
    expect(opcoes()).toEqual([]);
    expect(document.querySelector(".combobox-empty")?.textContent).toBeTruthy();
  });
});
