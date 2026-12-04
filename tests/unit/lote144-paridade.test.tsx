// O LOTE 144 (03/12/2026) · a web recebe o que só o nativo tinha, com o nome do nativo, e uma das duas medidas que o lote
// 134 deixou (a tabela em `planos-lotes\lote-144.md`, fora do repositório).
//   · o `SearchField` da web ganha `onSearchChange` + `searchDelay` (a busca depois da espera), `clearable` e `onSubmit`
//     (o Enter) — os nomes e o padrão de 250 ms do nativo (`packages/native/src/busca.tsx`);
//   · o `Calendar` solto deixa de ser um cartão (5 de 6 referências): sem fundo, sem canto, sem recheio.
// Provado contra o defeito: com o código de antes (o `main` em `8db6e082e`), 7 dos 9 reprovam — o `SearchField` não
// chamava `onSearchChange` nem `onSubmit`, sempre mostrava o "x", e a folha dava ao `.calendar` o fundo `--surface-1`. Os
// outros dois guardam o de sempre (sair da tela sem busca pendente; o Enter do navegador sem `onSubmit`) e passam nos dois.
import {readFileSync} from "node:fs";
import {act, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {AureaProvider, SearchField} from "../../packages/react/src/index";

const wrap = (ui: React.ReactNode) => render(<AureaProvider><main>{ui}</main></AureaProvider>);
const semComentario = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const FOLHAS = [["a fonte", "packages/core/src/aurea.css"], ["a folha publicada", "packages/core/dist/aurea.css"]] as const;
const campo = (nome: string) => screen.getByRole("searchbox", {name: nome}) as HTMLInputElement;

describe("o `SearchField` com a busca do nativo", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  test("`onSearchChange` chega UMA vez, com o último texto, depois de 250 ms (o padrão do nativo)", () => {
    const busca = vi.fn();
    wrap(<SearchField aria-label="Busca" onSearchChange={busca} />);
    fireEvent.change(campo("Busca"), {target: {value: "a"}});
    fireEvent.change(campo("Busca"), {target: {value: "an"}});
    fireEvent.change(campo("Busca"), {target: {value: "ana"}});
    act(() => { vi.advanceTimersByTime(249); });
    expect(busca).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(busca).toHaveBeenCalledTimes(1);
    expect(busca).toHaveBeenLastCalledWith("ana");
  });

  test("`searchDelay={0}` chama a cada letra; o `onChange` continua a cada letra, como sempre", () => {
    const busca = vi.fn(), mudou = vi.fn();
    wrap(<SearchField aria-label="Já" searchDelay={0} onSearchChange={busca} onChange={(e) => mudou(e.target.value)} />);
    fireEvent.change(campo("Já"), {target: {value: "r"}});
    fireEvent.change(campo("Já"), {target: {value: "re"}});
    expect(busca.mock.calls).toEqual([["r"], ["re"]]);
    expect(mudou.mock.calls).toEqual([["r"], ["re"]]);
  });

  test("limpar pelo \"x\" também busca, com o texto vazio", () => {
    const busca = vi.fn();
    wrap(<SearchField aria-label="Limpa" defaultValue="relatório" onSearchChange={busca} />);
    fireEvent.click(screen.getByRole("button", {name: "Clear search"}));
    act(() => { vi.advanceTimersByTime(250); });
    expect(busca).toHaveBeenLastCalledWith("");
  });

  test("sair da tela com uma busca pendente não chama o app depois", () => {
    const busca = vi.fn();
    const {unmount} = wrap(<SearchField aria-label="Sai" onSearchChange={busca} />);
    fireEvent.change(campo("Sai"), {target: {value: "x"}});
    unmount();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(busca).not.toHaveBeenCalled();
  });
});

describe("o `clearable` do nativo", () => {
  test("padrão `true`: o \"x\" de sempre; com `false`, ele não aparece e o Esc continua limpando", () => {
    wrap(<><SearchField aria-label="Com" defaultValue="ana" /><SearchField aria-label="Sem" defaultValue="ana" clearable={false} /></>);
    expect(screen.getAllByRole("button", {name: "Clear search"})).toHaveLength(1);
    fireEvent.keyDown(campo("Sem"), {key: "Escape"});
    expect(campo("Sem").value).toBe("");
  });
});

describe("o `onSubmit` do nativo (o Enter)", () => {
  test("o Enter chama `onSubmit` com o texto e não envia o formulário em volta", () => {
    const enviar = vi.fn(), formulario = vi.fn((e: React.FormEvent) => e.preventDefault());
    wrap(<form onSubmit={formulario}><SearchField aria-label="Enter" defaultValue="contratos" onSubmit={enviar} /></form>);
    const ev = new KeyboardEvent("keydown", {key: "Enter", bubbles: true, cancelable: true});
    campo("Enter").dispatchEvent(ev);
    expect(enviar).toHaveBeenCalledWith("contratos");
    expect(ev.defaultPrevented).toBe(true);
  });
  test("sem `onSubmit`, o Enter é do navegador, como sempre", () => {
    wrap(<SearchField aria-label="Livre" defaultValue="x" />);
    const ev = new KeyboardEvent("keydown", {key: "Enter", bubbles: true, cancelable: true});
    campo("Livre").dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
  });
});

describe("o `Calendar` solto sem cartão próprio", () => {
  test.each(FOLHAS)("a folha: sem fundo, sem canto, sem recheio e sem borda (%s)", (_n, arquivo) => {
    const css = semComentario(readFileSync(arquivo, "utf8"));
    const regra = css.match(/(?:^|\n)\.calendar \{([^}]*)\}/)?.[1] ?? "";
    expect(regra).toContain("background:transparent");
    expect(regra).toContain("padding:0");
    expect(regra).toContain("border:0");
    expect(regra).not.toContain("--surface-1");
    expect(regra).not.toContain("--radius-card");
  });
});
