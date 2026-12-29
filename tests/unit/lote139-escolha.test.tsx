// O LOTE 139 (03/12/2026) · os campos de ESCOLHA com vida (o 1.0-G, a onda 3, o grupo Campos) — a parte da web que se prova
// sem navegador. O movimento em si se mede na bancada e em `tests/visual/lote139-escolha.spec.ts`; aqui ficam:
//   1. a folha: a caixa, o rádio, a chave, o cartão de escolha, a área de soltar e o dia do calendário andam com a mola do
//      token; a janela de cor tem 248; o intervalo do calendário tem pontas e faixa;
//   2. o `Calendar mode="range"` marca as pontas e o meio por classe;
//   3. o `RadioGroup.Item` com `icon` (o nome do nativo): o desenho antes do nome, cheio no escolhido;
//   4. o `FileInput` controlado (`value`, `onChange`) e o `max`;
//   5. o `DateField` e o `TimeField` (as peças da D6): as partes, as setas, o digitado, o formulário e o `Field`;
//   6. o `DatePicker mode="time"` (o nome do nativo): a hora por partes, o valor em `Date`;
//   7. o `TagGroup`: cada etiqueta leva a marca que a fila que anda usa.
// Provado contra o defeito: com o código de antes (a 0.100.0), cada bloco reprova.
import {act, fireEvent, render, screen} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {DateField, Field, FileInput, Radio, RadioGroup, TagGroup, TimeField} from "../../packages/react/src/index";
import {Calendar, DatePicker} from "../../packages/react/src/calendar";

const raiz = join(__dirname, "..", "..");
const core = readFileSync(join(raiz, "packages/core/src/aurea.css"), "utf8");
// TODAS as regras com o seletor exato (a do lote vem depois da de sempre), juntas.
const regra = (seletor: string) => {
  const partes: string[] = [];
  const alvo = `\n${seletor} {`;
  for (let i = core.indexOf(alvo); i >= 0; i = core.indexOf(alvo, i + 1)) partes.push(core.slice(i, core.indexOf("}", i)));
  return partes.join(" ");
};

describe("1 · a folha", () => {
  it("o visto da caixa se desenha (o recorte que abre) e cresce com a mola firme; parado, é o desenho inteiro", () => {
    expect(regra(".checkbox .control-mark:after")).toMatch(/clip-path:inset\(0 100% 0 0\)/);
    const marcado = regra(".checkbox input:is(:checked,:indeterminate) + .control-mark:after");
    expect(marcado).toContain("clip-path:inset(0)");
    expect(marcado).toContain("scale:1");
    expect(marcado).toContain("scale var(--spring-firm)");
  });
  it("o ponto do rádio entra com a mola firme e sai no tempo curto", () => {
    expect(regra(".radio .control-mark:after")).toContain("transition:scale var(--duration-fast)");
    expect(regra(".radio input:checked + .control-mark:after")).toContain("transition:scale var(--spring-firm)");
  });
  it("a bolinha da chave viaja com a mola firme", () => {
    expect(regra(".switch-track:after")).toContain("transform var(--spring-firm)");
  });
  it("o cartão escolhido sobe com a mola firme", () => {
    expect(core).toMatch(/\.radio-group-cards > \.radio:has\(input:checked\) \{ transition:[^}]*translate var\(--spring-firm\)/);
  });
  it("com o arquivo em cima, o ícone da área sobe com a mola firme", () => {
    const em = regra('.dropzone[data-dragging="true"] .dropzone-icon');
    expect(em).toContain("translate:0 calc(-1 * var(--space-1))");
    expect(em).toContain("translate var(--spring-firm)");
  });
  it("a janela de cor tem 248: duas vezes o 96, mais o 40, mais o recheio de 8 dos dois lados", () => {
    expect(regra(".color-picker-popover")).toContain("inline-size:calc(2 * var(--space-24) + var(--space-10) + 2 * var(--space-2))");
  });
  it("o dia apertado afunda a 0,9 e volta com a mola firme", () => {
    expect(regra('.calendar td button:active:not(:disabled):not([aria-disabled="true"])')).toContain("transform:scale(.9)");
    expect(regra(".calendar td button")).toContain("transform var(--spring-firm)");
  });
  it("o intervalo: o meio numa faixa, as pontas com meia faixa do lado de dentro", () => {
    expect(regra(".calendar td.calendar-range-middle")).toContain("background:var(--calendar-range)");
    expect(regra(".calendar td.calendar-range-start:not(.calendar-range-end)")).toContain("to right,transparent 50%,var(--calendar-range) 50%");
    expect(regra(".calendar td.calendar-range-end:not(.calendar-range-start)")).toContain("to left,transparent 50%,var(--calendar-range) 50%");
  });
});

describe("2 · Calendar mode=\"range\": as pontas e o meio", () => {
  it("o motor marca o primeiro dia, os do meio e o último", () => {
    const {container} = render(<Calendar label="Período" mode="range" defaultMonth={new Date(2026, 11, 1)}
      selected={{from: new Date(2026, 11, 8), to: new Date(2026, 11, 11)}} />);
    const dia = (n: number) => [...container.querySelectorAll("td")].find(td => td.textContent === String(n) && !td.hasAttribute("data-outside"))!;
    expect(dia(8).className).toContain("calendar-range-start");
    expect(dia(9).className).toContain("calendar-range-middle");
    expect(dia(10).className).toContain("calendar-range-middle");
    expect(dia(11).className).toContain("calendar-range-end");
    expect(dia(12).className).not.toMatch(/calendar-range/);
  });
});

describe("3 · RadioGroup.Item com icon", () => {
  it("o desenho vem antes do nome; cheio no escolhido, comum nos outros", () => {
    const {container} = render(<RadioGroup label="Guardar em" defaultValue="a">
      <RadioGroup.Item value="a" icon="house" label="Início" />
      <RadioGroup.Item value="b" icon="star" label="Favoritos" />
    </RadioGroup>);
    const rotulos = container.querySelectorAll(".radio-icon-label");
    expect(rotulos).toHaveLength(2);
    const usa = (el: Element) => el.querySelector("use")?.getAttribute("href") ?? "";
    expect(usa(rotulos[0])).toMatch(/house-fill$/);
    expect(usa(rotulos[1])).toMatch(/i-star$/);
    expect(rotulos[0].firstElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(screen.getByRole("radio", {name: "Início"})).toBeTruthy();
  });
  it("sem icon, é o Radio de sempre", () => {
    const sem = render(<RadioGroup label="X" defaultValue="a"><RadioGroup.Item value="a" label="Um" /></RadioGroup>).container.innerHTML;
    const radio = render(<RadioGroup label="X" defaultValue="a"><Radio value="a" label="Um" /></RadioGroup>).container.innerHTML;
    expect(sem.replace(/_r_[^"]*_/g, "")).toBe(radio.replace(/_r_[^"]*_/g, ""));
  });
});

describe("4 · FileInput controlado e com máximo", () => {
  const arq = (n: string) => new File(["x"], n, {type: "application/pdf"});
  it("o value desenha as linhas; trocar o value por fora troca as linhas", () => {
    const {rerender} = render(<FileInput label="Anexos" multiple value={[arq("a.pdf")]} />);
    expect(screen.getByText("a.pdf")).toBeTruthy();
    rerender(<FileInput label="Anexos" multiple value={[arq("b.pdf"), arq("c.pdf")]} />);
    expect(screen.queryByText("a.pdf")).toBeNull();
    expect(screen.getByText("c.pdf")).toBeTruthy();
  });
  it("com o máximo atingido, a área de soltar sai; abaixo dele, volta", () => {
    const {container, rerender} = render(<FileInput label="Até dois" multiple max={2} value={[arq("a.pdf"), arq("b.pdf")]} />);
    expect(container.querySelector(".dropzone")).toBeNull();
    rerender(<FileInput label="Até dois" multiple max={2} value={[arq("a.pdf")]} />);
    expect(container.querySelector(".dropzone")).not.toBeNull();
  });
  it("o que chega além do máximo fica de fora, e o onChange recebe a lista nova", () => {
    const mudou = vi.fn();
    const {container} = render(<FileInput label="Até dois" multiple max={2} onChange={mudou} />);
    const campo = container.querySelector("input[type=file]") as HTMLInputElement;
    fireEvent.change(campo, {target: {files: [arq("a.pdf"), arq("b.pdf"), arq("c.pdf")]}});
    expect(mudou).toHaveBeenLastCalledWith([expect.objectContaining({name: "a.pdf"}), expect.objectContaining({name: "b.pdf"})]);
  });
});

describe("5 · DateField e TimeField", () => {
  it("o DateField tem as três partes na ordem da língua, cada uma com o nome e os limites", () => {
    render(<DateField aria-label="Nascimento" defaultValue={new Date(1990, 4, 17)} />);
    const partes = screen.getAllByRole("spinbutton");
    expect(partes.map(p => p.getAttribute("data-type"))).toEqual(["month", "day", "year"]);
    expect(partes.map(p => p.getAttribute("aria-valuenow"))).toEqual(["5", "17", "1990"]);
    expect(partes[0].getAttribute("aria-valuemax")).toBe("12");
  });
  it("a seta sobe e desce a parte, dando a volta; o dia respeita o mês", () => {
    const mudou = vi.fn();
    render(<DateField aria-label="Data" defaultValue={new Date(2026, 1, 28)} onChange={mudou} />);
    const [mes, dia] = screen.getAllByRole("spinbutton");
    fireEvent.keyDown(dia, {key: "ArrowUp"});
    expect(dia.getAttribute("aria-valuenow")).toBe("1");
    fireEvent.keyDown(mes, {key: "ArrowDown"});
    expect(mes.getAttribute("aria-valuenow")).toBe("1");
    expect(mudou).toHaveBeenLastCalledWith(new Date(2026, 0, 1));
  });
  it("o digitado entra e o foco pula quando a parte enche; o formulário recebe aaaa-mm-dd", () => {
    const {container} = render(<DateField aria-label="Data" name="data" />);
    const [mes, dia, ano] = screen.getAllByRole("spinbutton");
    act(() => mes.focus());
    for (const k of ["0", "3"]) fireEvent.keyDown(mes, {key: k});
    expect(document.activeElement).toBe(dia);
    for (const k of ["1", "5"]) fireEvent.keyDown(dia, {key: k});
    for (const k of ["2", "0", "2", "6"]) fireEvent.keyDown(ano, {key: k});
    expect((container.querySelector("input[name=data]") as HTMLInputElement).value).toBe("2026-03-15");
  });
  it("onde a manhã é \"p.d.\" (albanês no Node), a letra da língua vale mais que A e P", () => {
    const mudou = vi.fn();
    render(<TimeField aria-label="Ora" locale="sq-AL" defaultValue="14:00" hourCycle={12} onChange={mudou} />);
    const periodo = screen.getAllByRole("spinbutton").find((p) => p.getAttribute("data-type") === "dayPeriod")!;
    expect(periodo.textContent).toBe("m.d.");
    for (const [tecla, hora] of [["p", "02:00"], ["m", "14:00"], ["a", "02:00"]]) {
      fireEvent.keyDown(periodo, {key: tecla});
      expect(mudou).toHaveBeenLastCalledWith(hora);
    }
  });

  it("o TimeField de 12 horas tem a parte do período, e o a e o p a trocam", () => {
    const mudou = vi.fn();
    render(<TimeField aria-label="Hora" defaultValue="21:05" hourCycle={12} onChange={mudou} />);
    const partes = screen.getAllByRole("spinbutton");
    expect(partes.map(p => p.getAttribute("data-type"))).toEqual(["hour", "minute", "dayPeriod"]);
    expect(partes[0].getAttribute("aria-valuenow")).toBe("9");
    fireEvent.keyDown(partes[2], {key: "a"});
    expect(mudou).toHaveBeenLastCalledWith("09:05");
  });
  it("dentro de um Field, o rótulo nomeia o grupo e o erro chega a ele", () => {
    render(<Field label="Horário" error="Fora do expediente"><TimeField defaultValue="09:45" /></Field>);
    const grupo = screen.getByRole("group", {name: "Horário"});
    expect(grupo.className).toContain("date-field");
    expect(grupo.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(grupo.getAttribute("aria-describedby")!.split(" ").pop()!)?.textContent).toBe("Fora do expediente");
  });
  it("o separador usa o espaço comum, o mesmo no servidor e no navegador (a prévia hidrata)", () => {
    // O Node escreve o espaço fino (U+202F) antes do AM/PM e o Chromium o comum: sem a troca, o texto do servidor não
    // batia com o do navegador e a prévia do site caía no React #418 (a CI do pedido #198).
    const {container} = render(<TimeField aria-label="Hora" defaultValue="21:05" hourCycle={12} />);
    const separadores = [...container.querySelectorAll(".date-field-literal")].map(e => e.textContent ?? "");
    expect(separadores.join("")).not.toMatch(/[   ]/);
    expect(separadores).toContain(" ");
  });
});

describe("6 · DatePicker mode=\"time\"", () => {
  it("é a hora por partes, sem calendário, e devolve um Date com a hora nova", () => {
    const mudou = vi.fn();
    render(<DatePicker mode="time" aria-label="Hora" defaultValue={new Date(2026, 11, 3, 14, 30)} onChange={mudou} />);
    const [hora] = screen.getAllByRole("spinbutton");
    expect(hora.getAttribute("aria-valuenow")).toBe("2");
    fireEvent.keyDown(hora, {key: "ArrowUp"});
    const d = mudou.mock.calls.at(-1)![0] as Date;
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 11, 3, 15, 30]);
  });
});

describe("7 · TagGroup: a fila que anda", () => {
  it("cada etiqueta leva a marca da fila, com o id dela", () => {
    const {container} = render(<TagGroup label="Assuntos" items={[{id: "a", label: "A"}, {id: "b", label: "B"}]} />);
    expect([...container.querySelectorAll("[data-fila]")].map(e => e.getAttribute("data-fila"))).toEqual(["a", "b"]);
  });
});
