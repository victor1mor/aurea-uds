// O LOTE 147 (04/12/2026) · os efeitos do kit que faltavam nos CAMPOS DE TEXTO — a parte da web que se prova sem navegador.
// O movimento em si se mede na bancada; aqui fica a DECISÃO de mover (o `animate` do jsdom é um dublê que guarda o pedido):
//   1. o `Field`: a palavra com número que muda ROLA (o `NumeroQueRola`); as outras palavras sobem como antes;
//   2. o `NumberField`: segurar acelera (400 ms, depois 150 × 0,86… até 40 — o motor fazia 60 fixo) e, no limite, o número
//      força (o toque no botão do limite e a seta do teclado);
//   3. o `OTPField`: o anel desliza de uma casa para a outra;
//   4. o `PasswordField`: o texto aparece do borrão a cada troca, nunca ao montar;
//   5. o `SearchField`: o "x" entra crescendo e sai encolhendo (fica na página, escondido, enquanto sai);
//   6. o `FileInput`: "Drop to add" ao arrastar, o % ao lado da barra, e o visto de pronto que se desenha;
//   7. a folha.
// Provado contra o defeito: com o código de antes (o `main` 0.110.0), cada bloco reprova.
import {act, fireEvent, render, screen} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {AureaProvider, Field, FileInput, Input, NumberField, OTPField, PasswordField, SearchField} from "../../packages/react/src/index";

const raiz = join(__dirname, "..", "..");
const core = readFileSync(join(raiz, "packages/core/src/aurea.css"), "utf8");
const MOLAS = {"--spring-smooth": "753ms linear(0, 0.5 40%, 1)", "--spring-firm": "350ms linear(0, 0.6 30%, 1)",
  "--spring-roll": "932ms linear(0, 0.5 40%, 1)", "--duration-fast": "150ms", "--duration-base": "200ms", "--duration-slow": "300ms",
  "--ease-standard": "ease", "--ease-emphasized": "ease"} as React.CSSProperties;

type Pedido = {el: Element; quadros: Keyframe[]};
let pedidos: Pedido[] = [];
let acabar: Array<() => void> = [];
beforeEach(() => {
  pedidos = []; acabar = [];
  (Element.prototype as unknown as {animate: unknown}).animate = function (this: Element, quadros: Keyframe[]) {
    pedidos.push({el: this, quadros});
    let ok: () => void = () => {};
    const finished = new Promise<void>((r) => { ok = r; });
    acabar.push(ok);
    return {finished, cancel() {}};
  };
  window.matchMedia = ((q: string) => ({matches: false, media: q, addEventListener() {}, removeEventListener() {}})) as never;
  // a pessoa já mexeu na página: o que muda agora "aparece"
  fireEvent.keyDown(document);
});
afterEach(() => { delete (Element.prototype as unknown as {animate?: unknown}).animate; vi.useRealTimers(); });
// com o relógio falso, de 10 em 10 ms (cada passo do segurar é um clique, e o React junta os cliques de um `act` só)
const andar = (ms: number) => { for (let i = 0; i < ms; i += 10) act(() => { vi.advanceTimersByTime(10); }); };
const quadro = () => act(async () => { await new Promise((ok) => setTimeout(ok, 40)); });

describe("1 · Field: a palavra com número que muda rola, algarismo por algarismo", () => {
  const Campo = ({erro}: {erro: string}) =>
    <AureaProvider spriteUrl=""><div style={MOLAS}><Field label="Senha" error={erro}><Input /></Field></div></AureaProvider>;
  it("\"Mínimo 8 caracteres\" → \"Mínimo 12 caracteres\": o 12 entra por um rolo; as outras palavras não sobem", async () => {
    const r = render(<Campo erro="Mínimo 8 caracteres" />);
    r.rerender(<Campo erro="Mínimo 12 caracteres" />);
    const linha = r.container.querySelector(".field-error")!;
    const rola = linha.querySelector("[data-rola]");
    expect(rola).not.toBeNull();
    // nasce com o número de antes; no quadro seguinte, recebe o novo e o rolo gira
    expect(rola!.textContent).toBe("8");
    await quadro();
    expect(linha.querySelector("[data-rola] .roll-number")).not.toBeNull();
    // a palavra com número não "sobe" (nenhum pedido de subida nela; a coluna que nasce no rolo abre a largura, e só)
    expect(pedidos.some((p) => p.el.closest("[data-rola]") && p.quadros[0].transform === "translateY(.4em)")).toBe(false);
  });
  it("a palavra SEM número que muda continua subindo do borrão", () => {
    const r = render(<Campo erro="Senha curta" />);
    r.rerender(<Campo erro="Senha fraca" />);
    expect(r.container.querySelector(".field-error [data-rola]")).toBeNull();
    expect(pedidos.filter((p) => (p.el as HTMLElement).textContent === "fraca")).toHaveLength(1);
  });
});

describe("2 · NumberField: segurar acelera, e o número força no limite", () => {
  const Numero = (p: {max?: number; defaultValue?: number}) =>
    <AureaProvider spriteUrl=""><div style={MOLAS}><NumberField label="Quantidade" {...p} /></div></AureaProvider>;
  const campo = () => screen.getByRole("textbox", {name: "Quantidade"}) as HTMLInputElement;
  const mais = () => screen.getByRole("button", {name: "Increase"});

  it("um passo ao apertar, outro aos 400 ms, e o terceiro só 150 ms depois (o motor dava 60)", () => {
    vi.useFakeTimers();
    render(<Numero defaultValue={0} />);
    fireEvent.pointerDown(mais(), {button: 0, pointerType: "mouse"});
    expect(campo().value).toBe("1");
    andar(390);
    expect(campo().value).toBe("1");
    andar(10);
    expect(campo().value).toBe("2");
    andar(140);
    expect(campo().value).toBe("2");
    andar(10);
    expect(campo().value).toBe("3");
    // e acelera: o passo seguinte vem antes de 150 (129)
    andar(130);
    expect(campo().value).toBe("4");
    fireEvent.pointerUp(window);
    andar(1000);
    expect(campo().value).toBe("4");
  });
  it("chega aos 40 ms e não passa disso", () => {
    vi.useFakeTimers();
    render(<Numero defaultValue={0} />);
    fireEvent.pointerDown(mais(), {button: 0, pointerType: "mouse"});
    andar(3000);
    const a = Number(campo().value);
    andar(400);
    expect(Number(campo().value) - a).toBe(10);
    fireEvent.pointerUp(window);
  });
  it("o toque no + do limite empurra o número (para cima) e ele volta", async () => {
    render(<Numero defaultValue={3} max={3} />);
    fireEvent.pointerDown(mais(), {button: 0, pointerType: "mouse"});
    await quadro();
    expect(campo().style.translate).toMatch(/calc\(var\(--space-1\) \* -/);
    expect(campo().value).toBe("3");
  });
  it("a seta para cima no limite também", async () => {
    render(<Numero defaultValue={3} max={3} />);
    fireEvent.keyDown(campo(), {key: "ArrowUp"});
    await quadro();
    expect(campo().style.translate).toMatch(/var\(--space-1\)/);
  });
  it("em repouso, nenhum deslocamento", () => {
    render(<Numero defaultValue={3} max={3} />);
    expect(campo().style.translate).toBe("");
  });
});

describe("3 · OTPField: o anel do foco desliza de uma casa para a outra", () => {
  it("o foco que anda da casa 1 para a 2 desenha o anel que desliza; parado, nada", () => {
    const r = render(<AureaProvider spriteUrl=""><div style={MOLAS}><OTPField length={4} label="Código" defaultValue="1234" /></div></AureaProvider>);
    const [a, b] = r.container.querySelectorAll<HTMLInputElement>(".otp-slot");
    a.focus();
    expect(r.container.querySelector(".otp-ring")).toBeNull();
    b.focus();
    const anel = r.container.querySelector(".otp-ring");
    expect(anel).not.toBeNull();
    // a marca da casa durante o deslize é a das peças de passagem (`data-sliding`, a convenção do S-04; a leva, 05/12/2026)
    expect(b.hasAttribute("data-sliding")).toBe(true);
    expect(pedidos.some((p) => p.el === anel)).toBe(true);
  });
});

describe("4 · PasswordField: o texto aparece do borrão a cada troca", () => {
  it("ao tocar no olho, o campo pede a entrada de 0,35 com borrão; ao montar, nada", () => {
    render(<AureaProvider spriteUrl=""><div style={MOLAS}><PasswordField aria-label="Senha" /></div></AureaProvider>);
    const campo = screen.getByLabelText("Senha");
    expect(pedidos.some((p) => p.el === campo)).toBe(false);
    fireEvent.click(screen.getByRole("button", {name: "Show password"}));
    const pedido = pedidos.find((p) => p.el === campo);
    expect(pedido?.quadros[0]).toMatchObject({opacity: 0.35});
    expect(String(pedido?.quadros[0].filter)).toContain("blur");
  });
});

describe("5 · SearchField: o x entra crescendo e sai encolhendo", () => {
  it("entra de 0,5 com borrão; ao esvaziar, sai (fica escondido até o fim) e depois some", async () => {
    const r = render(<AureaProvider spriteUrl=""><div style={MOLAS}><SearchField aria-label="Buscar" /></div></AureaProvider>);
    const campo = screen.getByLabelText("Buscar");
    fireEvent.change(campo, {target: {value: "abc"}});
    const x = r.container.querySelector(".search-field .btn")!;
    expect(pedidos.some((p) => p.el === x && p.quadros[0].scale === ".5")).toBe(true);
    expect(pedidos.some((p) => p.el === x && String(p.quadros[0].filter).includes("blur"))).toBe(true);
    fireEvent.change(campo, {target: {value: ""}});
    const saindo = r.container.querySelector(".search-field .input-group-addon-end");
    expect(saindo).not.toBeNull();
    expect(saindo!.getAttribute("aria-hidden")).toBe("true");
    await act(async () => { acabar.forEach((f) => f()); await Promise.resolve(); });
    expect(r.container.querySelector(".search-field .input-group-addon-end")).toBeNull();
  });
});

describe("6 · FileInput: soltar, o %, e o visto que se desenha", () => {
  it("arrastando por cima, o convite vira \"Drop to add\"", () => {
    const r = render(<AureaProvider spriteUrl=""><div style={MOLAS}><FileInput label="Anexo" /></div></AureaProvider>);
    const zona = r.container.querySelector(".dropzone")!;
    fireEvent.dragOver(zona);
    expect(zona.querySelector("strong")!.textContent).toBe("Drop to add");
    fireEvent.dragLeave(zona, {relatedTarget: document.body});
    expect(zona.querySelector("strong")!.textContent).toBe("Drag files here or click to select");
  });
  it("enviando, o % fica ao lado da barra; ao terminar, o visto pede o recorte que abre", async () => {
    let progresso: (f: number) => void = () => {};
    let terminar: () => void = () => {};
    const upload = (_f: File, ctx: {onProgress: (f: number) => void}) => new Promise<void>((ok) => { progresso = ctx.onProgress; terminar = ok; });
    const r = render(<AureaProvider spriteUrl=""><div style={MOLAS}><FileInput label="Anexo" upload={upload} /></div></AureaProvider>);
    const entrada = r.container.querySelector("input[type=file]")!;
    fireEvent.change(entrada, {target: {files: [new File(["x"], "a.txt", {type: "text/plain"})]}});
    await act(async () => { await Promise.resolve(); });
    act(() => progresso(0.5));
    expect(r.container.querySelector(".file-percent")!.textContent).toContain("50%");
    await act(async () => { terminar(); await new Promise((ok) => setTimeout(ok, 0)); });
    const visto = r.container.querySelector(".file-done");
    expect(visto).not.toBeNull();
    expect(pedidos.some((p) => p.el === visto && String(p.quadros[0].clipPath).startsWith("inset("))).toBe(true);
  });
});

describe("7 · a folha", () => {
  it("o anel do código: a camada, a casa que esconde o próprio anel só durante o deslize, e o alto contraste", () => {
    expect(core).toContain(".otp-ring { position:absolute; pointer-events:none; }");
    expect(core).toContain(".otp-slot[data-sliding]:focus-visible { outline-color:transparent; }");
    expect(core).toMatch(/@media \(forced-colors:active\) \{ \.otp-ring \{ display:none; \}/);
  });
  it("a linha do arquivo é uma cápsula (o pedido do Victor na bancada), como a do nativo", () => {
    expect(core).toMatch(/\.file-item \{[^}]*border-radius:var\(--radius-control\); \}/);
    expect(readFileSync(join(raiz, "packages/native/src/arquivo.tsx"), "utf8")).toMatch(/caixa: \{[^}]*canto\(t\.size\.radiusControl\)/);
  });
  it("o % do envio guarda a largura de \"100%\"", () => {
    expect(core).toContain(".file-percent { min-inline-size:4ch; text-align:end; }");
  });
});
