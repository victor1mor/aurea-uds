// O LOTE 148 (04/12/2026) · os efeitos do kit que faltavam nos campos de ESCOLHA (a leva 147 a 152) — a parte da web que se
// prova sem navegador. O movimento em si se mede na bancada e em `tests/visual/lote148-escolha.spec.ts`; aqui ficam:
//   1. a folha: o destaque da opção escolhida, a peça que desliza, a cópia que sai, a bolha do slider, a janela que cresce, a
//      faixa que estica e o selo do segmento — tempo e curva só de token;
//   2. o `TagGroup`: a escolhida ganha o visto;
//   3. o `Slider`: a bolha em cada alça, escondida do leitor de tela; o elástico não a tem; o valor continua confirmado;
//   4. o `SegmentedControl` com `badge`/`selectedBadge`, e o preço que rola no selo (`rollingBadge`);
//   6. o `Calendar mode="range"`: a prévia ao passar o mouse e a marca da ponta que anda;
//   8. o conserto: o `Calendar` solto (sem o `onSelect` do app) escolhe, nos três modos.
// Provado contra o defeito: com o código de antes (a 0.110.0), cada bloco reprova.
import {act, fireEvent, render, screen} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {RadioGroup, SegmentedControl, Slider, TagGroup} from "../../packages/react/src/index";
import {Calendar} from "../../packages/react/src/calendar";

const raiz = join(__dirname, "..", "..");
const core = readFileSync(join(raiz, "packages/core/src/aurea.css"), "utf8");
const regra = (seletor: string) => {
  const partes: string[] = [];
  const alvo = `\n${seletor} {`;
  for (let i = core.indexOf(alvo); i >= 0; i = core.indexOf(alvo, i + 1)) partes.push(core.slice(i, core.indexOf("}", i)));
  return partes.join(" ");
};

describe("1 · a folha", () => {
  it("a opção escolhida do grupo em lista tem o destaque: o texto a 6%, 8 em cima e embaixo, 12 dos lados, o canto do cartão", () => {
    const r = regra(":is(.radio-group > .radio,.radio-group-items > .radio):has(input:checked)::before");
    expect(r).toContain("background:var(--fill-1)");
    expect(r).toContain("inset:calc(-1 * var(--space-2)) calc(-1 * var(--space-3))");
    expect(r).toContain("border-radius:var(--radius-card)");
    expect(r).toContain("z-index:-1");
    expect(regra(".radio-group")).toContain("isolation:isolate");
    expect(regra(":is(.radio-group > .radio,.radio-group-items > .radio)[data-sliding]::before")).toContain("visibility:hidden");
    expect(regra(".radio-group-glide")).toContain("position:absolute");
  });
  it("a etiqueta que sai é uma cópia só de desenho, fora do fluxo", () => {
    expect(regra(".fila-saindo")).toMatch(/position:absolute;[^}]*pointer-events:none/);
  });
  it("a bolha do slider: escondida e pequena parada; na mão ou no foco do teclado, cresce com a mola firme", () => {
    const parada = regra(".slider-bubble");
    expect(parada).toContain("opacity:0");
    expect(parada).toContain("scale:.6");
    expect(parada).toContain("transition:opacity var(--duration-fast) var(--ease-standard),scale var(--duration-fast) var(--ease-standard)");
    const na_mao = regra(".slider-thumb:is([data-dragging],:has(input:focus-visible)) > .slider-bubble");
    expect(na_mao).toContain("opacity:1");
    expect(na_mao).toContain("scale var(--spring-firm)");
  });
  it("a janela que cresce do gatilho não encolhe nem desce: só aparece", () => {
    expect(regra(".popover[data-grow][data-starting-style]")).toContain("scale:1; transform:none");
  });
  it("a faixa que estica: o meio na faixa do intervalo; meia faixa nas pontas da prévia", () => {
    expect(regra(".calendar td.calendar-preview-middle")).toContain("background:var(--calendar-range)");
    expect(regra(".calendar td.calendar-preview-start:not(.calendar-preview-end)")).toContain("linear-gradient(to right,transparent 50%,var(--calendar-range) 50%)");
    expect(regra(".calendar td.calendar-preview-end:not(.calendar-preview-start)")).toContain("linear-gradient(to left,transparent 50%,var(--calendar-range) 50%)");
  });
  it("o selo do segmento troca de tom no tempo de base", () => {
    expect(regra(".segmented-badge")).toContain("transition:background-color var(--duration-base) var(--ease-standard)");
  });
});

describe("2 · o TagGroup: a escolhida ganha o visto", () => {
  it("só a escolhida tem o visto, antes do nome", () => {
    const {container} = render(<TagGroup label="T" selectionMode="multiple" defaultSelectedKeys={["a"]}
      items={[{id: "a", label: "Alpha"}, {id: "b", label: "Beta"}]} />);
    const escolhida = container.querySelector('.tag[data-selected]')!;
    expect(escolhida.querySelector(".tag-check")).not.toBeNull();
    expect(container.querySelectorAll(".tag-check")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", {name: "Beta"}));
    expect(container.querySelectorAll(".tag-check")).toHaveLength(2);
  });
  it("sem escolha, nenhuma etiqueta tem visto", () => {
    const {container} = render(<TagGroup label="T" items={[{id: "a", label: "Alpha"}]} />);
    expect(container.querySelector(".tag-check")).toBeNull();
  });
});

describe("3 · o Slider: a bolha e o valor", () => {
  it("cada alça leva a bolha do valor, escondida do leitor de tela", () => {
    const {container} = render(<Slider label="Preço" defaultValue={[20, 80]} />);
    const bolhas = container.querySelectorAll(".slider-thumb > .slider-bubble");
    expect(bolhas).toHaveLength(2);
    bolhas.forEach((b) => expect(b.getAttribute("aria-hidden")).toBe("true"));
    expect([...bolhas].map((b) => b.textContent)).toEqual(["20", "80"]);
  });
  it("o elástico não leva a bolha (ele tem a etiqueta dele)", () => {
    const {container} = render(<Slider label="Volume" defaultValue={30} elastic />);
    expect(container.querySelector(".slider-bubble")).toBeNull();
  });
  it("o slider solto continua mudando e confirmando pelo teclado", () => {
    const mudou = vi.fn(), confirmou = vi.fn();
    render(<Slider label="Volume" defaultValue={30} onValueChange={mudou} onValueCommitted={confirmou} />);
    const alca = screen.getByRole("slider");
    act(() => { fireEvent.keyDown(alca, {key: "ArrowRight"}); });
    expect(mudou).toHaveBeenLastCalledWith(31);
    expect(confirmou).toHaveBeenLastCalledWith(31);
  });
});

describe("4 · o SegmentedControl com selo", () => {
  it("o selo depois do nome; escolhido, o tom de sucesso e o texto do selectedBadge", () => {
    const {container, rerender} = render(<SegmentedControl label="Período" value="m" items={[{value: "m", label: "Mensal"},
      {value: "a", label: "Anual", badge: "Economize 20%", selectedBadge: "Você economiza R$ 48"}]} />);
    const selo = () => container.querySelector(".segmented-badge")!;
    expect(selo().textContent).toBe("Economize 20%");
    expect(selo().className).not.toContain("badge-success");
    rerender(<SegmentedControl label="Período" value="a" items={[{value: "m", label: "Mensal"},
      {value: "a", label: "Anual", badge: "Economize 20%", selectedBadge: "Você economiza R$ 48"}]} />);
    expect(selo().className).toContain("badge-success");
    expect(selo().textContent).toBe("Você economiza R$ 48");
  });
  it("sem selo, o segmento é o de sempre", () => {
    const {container} = render(<SegmentedControl label="P" value="m" items={[{value: "m", label: "Mensal"}]} />);
    expect(container.querySelector(".segmented-badge")).toBeNull();
  });
});

describe("5 · o preço que rola no selo do segmento", () => {
  it("com `rollingBadge`, o selo leva o rolo do número (o do `KPI`); parado, o texto de sempre", () => {
    const erro = vi.spyOn(console, "error").mockImplementation(() => {});
    const {container} = render(<SegmentedControl label="Período" value="a" items={[{value: "m", label: "Mensal"},
      {value: "a", label: "Anual", badge: "R$ 708", selectedBadge: "R$ 564", rollingBadge: true}]} />);
    const selo = container.querySelector(".segmented-badge")!;
    expect(selo.querySelector(".badge-label")).not.toBeNull();
    expect(selo.textContent).toBe("R$ 564");
    expect(container.querySelector("[rollingbadge],[rollingBadge]")).toBeNull();
    expect(erro).not.toHaveBeenCalled();
    erro.mockRestore();
  });
});

describe("6 · o Calendar de intervalo: a prévia e a ponta que anda", () => {
  const MES = new Date(2026, 11, 1);
  it("com a primeira ponta escolhida, passar o mouse marca a prévia até o dia", () => {
    const {container} = render(<Calendar mode="range" defaultMonth={MES} selected={{from: new Date(2026, 11, 10), to: undefined}} onSelect={() => {}} />);
    const dia = (n: number) => [...container.querySelectorAll("td:not([data-outside]) button")].find((b) => b.textContent === String(n))!;
    expect(container.querySelectorAll("td.calendar-preview-middle")).toHaveLength(0);
    act(() => { fireEvent.mouseEnter(dia(15)); });
    expect(container.querySelectorAll("td.calendar-preview-middle")).toHaveLength(4);
    expect(dia(15).closest("td")!.className).toContain("calendar-preview-end");
  });
  it("a marca da ponta que anda: o começo enquanto não há fim; depois, o fim", () => {
    const um = render(<Calendar mode="range" defaultMonth={MES} selected={{from: new Date(2026, 11, 10), to: undefined}} onSelect={() => {}} />);
    expect(um.container.querySelector("td.calendar-range-tip")?.textContent).toBe("10");
    um.unmount();
    const dois = render(<Calendar mode="range" defaultMonth={MES} selected={{from: new Date(2026, 11, 10), to: new Date(2026, 11, 14)}} onSelect={() => {}} />);
    expect(dois.container.querySelector("td.calendar-range-tip")?.textContent).toBe("14");
  });
  it("com o intervalo inteiro, não há prévia", () => {
    const {container} = render(<Calendar mode="range" defaultMonth={MES} selected={{from: new Date(2026, 11, 10), to: new Date(2026, 11, 12)}} onSelect={() => {}} />);
    const dia = [...container.querySelectorAll("td:not([data-outside]) button")].find((b) => b.textContent === "20")!;
    act(() => { fireEvent.mouseEnter(dia); });
    expect(container.querySelectorAll("td.calendar-preview-middle")).toHaveLength(0);
  });
});

// O CONSERTO (o Victor, 04/12/2026: *"Sim, nesta leva"*): o `Calendar` solto — sem o `onSelect` do app — não escolhia nada,
// em nenhum modo: ele sempre passava o `onSelect` dele ao motor, e com `onSelect` o motor não guarda a escolha. Agora o
// `Calendar` guarda, como o motor faria; e com o `onSelect` do app, quem guarda continua sendo o app.
describe("8 · o Calendar solto escolhe", () => {
  const MES = new Date(2026, 11, 1);
  const marcados = (c: HTMLElement) => [...c.querySelectorAll("td[data-selected]")].map((td) => td.textContent).join(",");
  const dia = (c: HTMLElement, n: number) => [...c.querySelectorAll("td:not([data-outside]) button")].find((b) => b.textContent === String(n))!;
  for (const [modo, depois] of [["single", "8"], ["range", "4,5,6,7,8"], ["multiple", "4,8"]] as const) {
    it(`mode="${modo}", sem selected nem onSelect: o clique escolhe`, () => {
      const {container} = render(<Calendar mode={modo as "single"} defaultMonth={MES} />);
      act(() => { fireEvent.click(dia(container, 4)); });
      expect(marcados(container)).toBe("4");
      act(() => { fireEvent.click(dia(container, 8)); });
      expect(marcados(container)).toBe(depois);
    });
  }
  it("com selected e sem onSelect, parte do selected (como o motor)", () => {
    const {container} = render(<Calendar mode="single" defaultMonth={MES} selected={new Date(2026, 11, 2)} />);
    expect(marcados(container)).toBe("2");
    act(() => { fireEvent.click(dia(container, 9)); });
    expect(marcados(container)).toBe("9");
  });
  it("com o onSelect do app, quem guarda é o app: sem ele mudar o selected, nada muda", () => {
    const aviso = vi.fn();
    const {container} = render(<Calendar mode="single" defaultMonth={MES} selected={new Date(2026, 11, 2)} onSelect={aviso} />);
    act(() => { fireEvent.click(dia(container, 9)); });
    expect(aviso).toHaveBeenCalledTimes(1);
    expect(marcados(container)).toBe("2");
  });
});

// o RadioGroup recebe o `ref` de fora (o React 19 passa como prop) junto com o de dentro
describe("7 · o RadioGroup", () => {
  it("o ref de quem usa continua chegando ao grupo", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<RadioGroup label="G" ref={ref} defaultValue="a"><RadioGroup.Item value="a" label="A" /></RadioGroup>);
    expect(ref.current?.getAttribute("role")).toBe("radiogroup");
  });
});
