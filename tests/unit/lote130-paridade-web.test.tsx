// O lote 130 (01/12/2026) · a paridade web × nativo, parte 3, a regra do Victor de 24/11/2026: a web ganha o que o nativo
// tem, com o nome do nativo (e o nome antigo da web fica como apelido).
//   · `Tabs justify` e `SegmentedControl justify`/`disabled` (E3, `navigation.tsx` e `inputs.tsx` do nativo);
//   · `Stepper doneIcon`/`errorIcon`, `NavList chevron` e `Select chevron` (o desenho do app ou `false`);
//   · `Header inset` (R-02), `Dialog`/`Drawer scroll`, `Skeleton width`/`height`/`radius`/`isLoading`;
//   · `Image fallback`/`fallbackIcon`, `Icon color`/`label`, `Label trailing`;
//   · `align` no `Checkbox`, no `Radio` e no `Switch` (E5), `Card disabled`;
//   · `Grid minColumnWidth` (o nome do nativo; o `min` fica como apelido) e `RadioGroup indicatorPlacement="end"`.
// Provado contra o defeito: com o código de antes, nenhuma destas props existia — caíam no elemento como atributo solto
// (ou sumiam) e nada mudava na tela nem para o leitor de tela.
import {act, fireEvent, render, screen} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import * as React from "react";
import {describe, expect, it, vi} from "vitest";
import {
  Card, Checkbox, Dialog, Drawer, Grid, Header, Icon, Image, Label, NavList, Radio, RadioGroup, SegmentedControl, Select,
  Skeleton, Stepper, Switch, Tabs,
} from "../../packages/react/src/index";

const core = readFileSync(join(__dirname, "..", "..", "packages/core/src/aurea.css"), "utf8");
const temRegra = (trecho: string) => core.includes(trecho);
const ABAS = [{id: "a", label: "A", content: "1"}, {id: "b", label: "B", content: "2"}];
const SEGMENTOS = [{value: "a", label: "A"}, {value: "b", label: "B"}];

describe("Tabs · justify", () => {
  it("center e end vão à fila deitada da primary", () => {
    const {container, rerender} = render(<Tabs tabs={ABAS} value="a" onChange={() => {}} justify="center" />);
    expect(container.querySelector(".tabs")!.classList.contains("tabs-justify-center")).toBe(true);
    rerender(<Tabs tabs={ABAS} value="a" onChange={() => {}} justify="end" />);
    expect(container.querySelector(".tabs")!.classList.contains("tabs-justify-end")).toBe(true);
  });
  it("start (o padrão) e a secondary não recebem classe", () => {
    const {container, rerender} = render(<Tabs tabs={ABAS} value="a" onChange={() => {}} />);
    expect(container.querySelector(".tabs")!.className).not.toMatch(/tabs-justify/);
    rerender(<Tabs tabs={ABAS} value="a" onChange={() => {}} variant="secondary" justify="center" />);
    expect(container.querySelector(".tabs")!.className).not.toMatch(/tabs-justify/);
  });
  it("o CSS põe a fila no meio e no fim", () => {
    expect(temRegra(".tabs-justify-center { margin-inline:auto; }")).toBe(true);
    expect(temRegra(".tabs-justify-end { margin-inline-start:auto; }")).toBe(true);
  });
});

describe("SegmentedControl · justify e disabled", () => {
  it("justify vira classe; com fullWidth, não", () => {
    const {container, rerender} = render(<SegmentedControl items={SEGMENTOS} value="a" justify="end" />);
    expect(container.querySelector(".segmented")!.classList.contains("segmented-justify-end")).toBe(true);
    rerender(<SegmentedControl items={SEGMENTOS} value="a" justify="end" fullWidth />);
    expect(container.querySelector(".segmented")!.className).not.toMatch(/segmented-justify/);
    expect(temRegra(".segmented-justify-center { margin-inline:auto; }")).toBe(true);
  });
  it("disabled apaga todos os segmentos e não escolhe", () => {
    const mudou = vi.fn();
    render(<SegmentedControl label="Vista" items={SEGMENTOS} value="a" onChange={mudou} disabled />);
    const radios = screen.getAllByRole("radio");
    for (const r of radios) expect(r.hasAttribute("data-disabled") || r.getAttribute("aria-disabled") === "true").toBe(true);
    fireEvent.click(radios[1]);
    expect(mudou).not.toHaveBeenCalled();
  });
  it("disabled com href: todos viram botão indisponível", () => {
    render(<SegmentedControl items={[{value: "a", label: "A", href: "/a"}, {value: "b", label: "B", href: "/b"}]} value="a" disabled />);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.getAllByRole("button").every(b => b.getAttribute("aria-disabled") === "true")).toBe(true);
  });
});

const usos = (el: Element) => [...el.querySelectorAll("use")].map(u => u.getAttribute("href") ?? "");
describe("Stepper · doneIcon e errorIcon", () => {
  const itens = [{label: "Build", state: "done" as const}, {label: "Testes", state: "error" as const}, {label: "Publicar"}];
  it("sem as props, o check e o x-circle de sempre", () => {
    const {container} = render(<Stepper items={itens} />);
    expect(usos(container).some(h => h.endsWith("#i-check"))).toBe(true);
    expect(usos(container).some(h => h.endsWith("#i-x-circle"))).toBe(true);
  });
  it("o desenho trocado", () => {
    const {container} = render(<Stepper items={itens} doneIcon="seal-check" errorIcon="warning" />);
    expect(usos(container).some(h => h.endsWith("#i-seal-check"))).toBe(true);
    expect(usos(container).some(h => h.endsWith("#i-warning"))).toBe(true);
  });
  it("false mostra o número", () => {
    const {container} = render(<Stepper items={itens} doneIcon={false} errorIcon={false} />);
    expect(usos(container)).toHaveLength(0);
    expect([...container.querySelectorAll(".step-dot")].map(d => d.textContent)).toEqual(["1", "2", "3"]);
  });
});

describe("Stepper · a linha da terceira etapa no celular (achado na bancada do lote 130)", () => {
  // A regra vinha de quando as etapas quebravam em 2 × 2: no celular ela apagava a linha que chega à TERCEIRA etapa de
  // qualquer `Stepper`. Hoje a fila é uma linha só (`.stepper`, grade de colunas iguais), e a regra só tirava a linha.
  it("nenhuma regra apaga a linha de uma etapa pela posição", () => {
    expect(core).not.toMatch(/\.step:nth-child\(\d\):before\s*\{\s*display:none/);
  });
});

describe("NavList · chevron", () => {
  const itens = [{id: "d", label: "Docs", href: "#d"}];
  it("o desenho trocado e o false", () => {
    const {container, rerender} = render(<NavList items={itens} chevron="arrow-up-right" />);
    expect(usos(container.querySelector(".nav-list-chevron")!.parentElement!).some(h => h.endsWith("#i-arrow-up-right"))).toBe(true);
    rerender(<NavList items={itens} chevron={false} />);
    expect(container.querySelector(".nav-list-chevron")).toBeNull();
  });
  it("sem a prop, a seta de sempre", () => {
    const {container} = render(<NavList items={itens} />);
    expect(container.querySelector(".nav-list-chevron")).not.toBeNull();
  });
});

describe("Select · chevron", () => {
  it("o desenho do app entra no gatilho e a seta do fundo sai", () => {
    const {container} = render(<Select chevron="sort-ascending" items={[{value: "a", label: "A"}]} />);
    const gatilho = container.querySelector(".select-trigger")!;
    expect(gatilho.classList.contains("select-chevron-own")).toBe(true);
    expect(usos(gatilho).some(h => h.endsWith("#i-sort-ascending"))).toBe(true);
    expect(temRegra(".select.select-chevron-own { background-image:none;")).toBe(true);
  });
  it("false: sem seta; sem a prop, a de sempre", () => {
    const {container, rerender} = render(<Select chevron={false} items={[{value: "a", label: "A"}]} />);
    expect(container.querySelector(".select-trigger")!.classList.contains("select-chevron-own")).toBe(true);
    expect(container.querySelector(".select-chevron")).toBeNull();
    rerender(<Select items={[{value: "a", label: "A"}]} />);
    expect(container.querySelector(".select-trigger")!.classList.contains("select-chevron-own")).toBe(false);
  });
});

describe("Header · inset", () => {
  it("page e none só na flush", () => {
    const {container, rerender} = render(<Header variant="flush" inset="page" />);
    expect(container.querySelector("header")!.classList.contains("topbar-inset-page")).toBe(true);
    rerender(<Header variant="floating" inset="page" />);
    expect(container.querySelector("header")!.className).not.toMatch(/topbar-inset/);
    expect(temRegra(".topbar-flush.topbar-inset-page { padding-inline:var(--space-4); }")).toBe(true);
    expect(temRegra(".topbar-flush.topbar-inset-none { padding-inline:0; }")).toBe(true);
  });
});

describe("Dialog e Drawer · scroll", () => {
  it("scroll={false}: o corpo não rola", () => {
    render(<Dialog open title="Atividade" onClose={() => {}} scroll={false}>corpo</Dialog>);
    expect(screen.getByText("corpo").closest(".dialog-body")!.classList.contains("dialog-body-static")).toBe(true);
    expect(temRegra(".dialog-body-static { overflow:hidden;")).toBe(true);
  });
  it("sem a prop, o corpo rola, como sempre", () => {
    render(<Dialog open title="Atividade" onClose={() => {}}>corpo2</Dialog>);
    expect(screen.getByText("corpo2").closest(".dialog-body")!.classList.contains("dialog-body-static")).toBe(false);
  });
  it("na gaveta também", () => {
    render(<Drawer open title="Atividade" onClose={() => {}} scroll={false}>corpo3</Drawer>);
    expect(screen.getByText("corpo3").closest(".dialog-body")!.classList.contains("dialog-body-static")).toBe(true);
  });
});

describe("Skeleton · width, height, radius e isLoading", () => {
  it("a medida vai para a caixa", () => {
    const {container} = render(<Skeleton width="var(--space-12)" height="1.25rem" radius="control" />);
    const caixa = container.querySelector(".skeleton") as HTMLElement;
    expect(caixa.style.inlineSize).toBe("var(--space-12)");
    expect(caixa.style.blockSize).toBe("1.25rem");
    expect(caixa.style.borderRadius).toBe("var(--radius-control)");
  });
  it("a porcentagem e o canto do cartão", () => {
    const {container} = render(<Skeleton width="60%" radius="card" />);
    const caixa = container.querySelector(".skeleton") as HTMLElement;
    expect(caixa.style.inlineSize).toBe("60%");
    expect(caixa.style.borderRadius).toBe("var(--radius-card)");
  });
  it("isLoading={false} troca a caixa pelo conteúdo", () => {
    const {container, rerender} = render(<Skeleton isLoading><p>pronto</p></Skeleton>);
    expect(container.querySelector(".skeleton")).not.toBeNull();
    expect(screen.queryByText("pronto")).toBeNull();
    rerender(<Skeleton isLoading={false}><p>pronto</p></Skeleton>);
    expect(container.querySelector(".skeleton")).toBeNull();
    expect(screen.getByText("pronto")).toBeTruthy();
  });
});

describe("Image · fallback e fallbackIcon", () => {
  const quebrar = (c: HTMLElement) => act(() => { fireEvent.error(c.querySelector("img")!); });
  it("o substituto do app no lugar da imagem quebrada", () => {
    const {container} = render(<Image src="x.jpg" alt="Foto" fallback={<span>Sem foto</span>} />);
    quebrar(container);
    expect(screen.getByRole("img", {name: "Foto"}).textContent).toBe("Sem foto");
  });
  it("o desenho trocado e o false", () => {
    const {container} = render(<Image src="x.jpg" alt="Foto" fallbackIcon="users-three" />);
    quebrar(container);
    expect(usos(container).some(h => h.endsWith("#i-users-three"))).toBe(true);
    const outro = render(<Image src="y.jpg" alt="Foto2" fallbackIcon={false} />);
    quebrar(outro.container);
    expect(usos(outro.container)).toHaveLength(0);
  });
});

describe("Icon · color e label", () => {
  it("color pinta pelo style", () => {
    const {container} = render(<Icon name="check" color="red" />);
    expect((container.querySelector("svg") as SVGElement).style.color).toBe("red");
  });
  it("sem label, decorativo; com label, imagem com nome", () => {
    const {container, rerender} = render(<Icon name="check" />);
    expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    rerender(<Icon name="check" label="Feito" />);
    expect(screen.getByRole("img", {name: "Feito"})).toBeTruthy();
    expect(container.querySelector("svg")!.hasAttribute("aria-hidden")).toBe(false);
  });
});

describe("Label · trailing", () => {
  it("o que vai na outra ponta do rótulo", () => {
    const {container} = render(<Label htmlFor="bio" trailing={<span>Opcional</span>}>Bio</Label>);
    const rotulo = container.querySelector("label")!;
    expect(rotulo.children).toHaveLength(2);
    expect(rotulo.lastElementChild!.textContent).toBe("Opcional");
    expect(rotulo.textContent).toBe("Bio Opcional");
  });
});

describe("Checkbox, Radio e Switch · align", () => {
  it("cada um ganha a variação que não é a dele", () => {
    const c = render(<Checkbox label="A" align="center" />);
    expect(c.container.querySelector("label")!.classList.contains("control-align-center")).toBe(true);
    const r = render(<Radio label="B" align="center" />);
    expect(r.container.querySelector("label")!.classList.contains("control-align-center")).toBe(true);
    const s = render(<Switch label="C" align="start" />);
    expect(s.container.querySelector("label")!.classList.contains("control-align-start")).toBe(true);
  });
  it("sem a prop, como sempre", () => {
    const c = render(<Checkbox label="A" />);
    expect(c.container.querySelector("label")!.className).not.toMatch(/control-align/);
    const s = render(<Switch label="C" />);
    expect(s.container.querySelector("label")!.className).not.toMatch(/control-align/);
  });
  it("o CSS", () => {
    expect(temRegra(":is(.checkbox,.radio).control-align-center { align-items:center; }")).toBe(true);
    expect(temRegra(".switch.control-align-start { align-items:flex-start; }")).toBe(true);
  });
});

describe("Card · disabled", () => {
  it("o cartão clicável indisponível não age e diz que está indisponível", () => {
    const toque = vi.fn();
    render(<Card variant="interactive" disabled onPress={toque} render={<a href="#r" />}>Relatórios</Card>);
    const link = screen.getByText("Relatórios").closest("a")!;
    expect(link.getAttribute("aria-disabled")).toBe("true");
    expect(link.classList.contains("card-disabled")).toBe(true);
    const ev = new MouseEvent("click", {bubbles: true, cancelable: true});
    link.dispatchEvent(ev);
    expect(toque).not.toHaveBeenCalled();
    expect(ev.defaultPrevented).toBe(true);
  });
  it("disponível, o toque age", () => {
    const toque = vi.fn();
    render(<Card variant="interactive" onPress={toque} render={<button type="button" />}>Projetos</Card>);
    fireEvent.click(screen.getByText("Projetos"));
    expect(toque).toHaveBeenCalledTimes(1);
  });
});

describe("Grid · minColumnWidth", () => {
  it("o nome do nativo dá a mesma grade do min", () => {
    const a = render(<Grid minColumnWidth="sm" />);
    expect(a.container.firstElementChild!.classList.contains("grid-min-sm")).toBe(true);
    const b = render(<Grid minColumnWidth={160} />);
    expect((b.container.firstElementChild as HTMLElement).style.getPropertyValue("--grid-min")).toBe("160px");
  });
  it("com os dois, vale o minColumnWidth; o min continua", () => {
    const a = render(<Grid min="lg" minColumnWidth="xs" />);
    expect(a.container.firstElementChild!.classList.contains("grid-min-xs")).toBe(true);
    const b = render(<Grid min="lg" />);
    expect(b.container.firstElementChild!.classList.contains("grid-min-lg")).toBe(true);
  });
});

describe("RadioGroup · indicatorPlacement end", () => {
  it("a bolinha no fim, na lista e no cartão", () => {
    const {container} = render(<RadioGroup label="Entrega" indicatorPlacement="end"><Radio value="a" label="A" /></RadioGroup>);
    expect(container.querySelector(".radio-group")!.classList.contains("radio-group-indicator-end")).toBe(true);
    expect(temRegra(".radio-group-indicator-end .radio > .control-mark { order:1; margin-inline-start:auto; }")).toBe(true);
  });
});
