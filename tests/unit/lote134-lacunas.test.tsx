// O LOTE 134 (01/12/2026) · as lacunas da web de A a K, da separação de 24/11/2026 ("os defeitos antes da 1.0") e as
// medidas de A a K que a maioria das referências mandou mudar (a tabela em `planos-lotes\lote-134-tabela.md`, fora do
// repositório). O que o React emite e o que a folha diz; a medida desenhada é da bancada e das provas de navegador.
// Provado contra o defeito: com o código de antes (o `main` em `db736d5e9`), cada `test` abaixo reprova —
//   · o selo preso não escrevia `badge-md` e a folha dava `min-height:16` a todo selo preso;
//   · o `Kbd` deixava o "⌘" sem nome;
//   · o `SearchField` não tinha o "x" da Aurea;
//   · a folha tinha o 0,45 do botão, o -9px dos avatares, o 12 do "+N", os 420 da confirmação e o 100%/20 do celular.
import {readFileSync} from "node:fs";
import {fireEvent, render, screen} from "@testing-library/react";
import {useState} from "react";
import {describe, expect, test, vi} from "vitest";
import {AureaProvider, Badge, IconButton, Kbd, SearchField} from "../../packages/react/src/index";

const wrap = (ui: React.ReactNode) => render(<AureaProvider><main>{ui}</main></AureaProvider>);
const semComentario = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const FOLHAS = [["a fonte", "packages/core/src/aurea.css"], ["a folha publicada", "packages/core/dist/aurea.css"]] as const;

describe("o selo preso no tamanho pedido", () => {
  const selo = (size?: "sm" | "md" | "lg") => {
    const {container} = wrap(<Badge count={8} anchor="top-end" size={size}><IconButton icon="bell" label="Avisos" /></Badge>);
    return container.querySelector(".badge-overlay")!;
  };
  test("sem tamanho, o contador de sempre (nenhuma classe de tamanho)", () => {
    expect(selo().className).not.toMatch(/badge-(sm|md|lg)\b/);
  });
  test.each(["sm", "md", "lg"] as const)("com `size=\"%s\"` escolhido, a classe do tamanho vai junto", (t) => {
    expect(selo(t)).toHaveClass(`badge-${t}`);
  });
  test("fora do canto, o `md` continua sem classe (é a base do selo solto)", () => {
    const {container} = wrap(<Badge size="md">Novo</Badge>);
    expect(container.querySelector(".badge")!.className).not.toMatch(/badge-md/);
  });
  test.each(FOLHAS)("a folha: o tamanho escolhido dá a medida do contador (%s)", (_n, arquivo) => {
    const css = semComentario(readFileSync(arquivo, "utf8"));
    expect(css).toMatch(/\.badge-overlay \{[^}]*min-height:var\(--badge-overlay-min,var\(--space-4\)\)/);
    expect(css).toMatch(/\.badge-overlay\.badge-md \{ --badge-overlay-min:var\(--space-7\); \}/);
    expect(css).toMatch(/\.badge-overlay\.badge-lg \{ --badge-overlay-min:var\(--space-8\); \}/);
  });
});

describe("o símbolo de tecla com nome", () => {
  test("\"⌘K\": o texto que se vê fica inteiro e escondido do leitor; o leitor ouve \"Command K\"", () => {
    const {container} = wrap(<Kbd>⌘K</Kbd>);
    const kbd = container.querySelector("kbd")!;
    expect(kbd.querySelector("[aria-hidden='true']")!.textContent).toBe("⌘K");
    expect(kbd.querySelector(".sr-only")!.textContent).toBe("Command K");
  });
  test("\"⇧⌘P\" e a seta também; a tecla de um símbolo continua redonda", () => {
    const {container} = wrap(<><Kbd>⇧⌘P</Kbd><Kbd>↑</Kbd><Kbd>⌘</Kbd></>);
    const [a, b, c] = container.querySelectorAll("kbd");
    expect(a.querySelector(".sr-only")!.textContent).toBe("Shift Command P");
    expect(b.querySelector(".sr-only")!.textContent).toBe("Up");
    expect(c).toHaveClass("kbd-single");
  });
  test("tecla sem símbolo fica como era (só o texto)", () => {
    const {container} = wrap(<Kbd>Esc</Kbd>);
    expect(container.querySelector("kbd")!.innerHTML).toBe("Esc");
  });
});

describe("o \"x\" de limpar da busca", () => {
  test("vazia, sem \"x\"; com texto, o \"x\" da Aurea, fora do Tab", () => {
    wrap(<><SearchField aria-label="Vazia" /><SearchField aria-label="Cheia" defaultValue="ana" /></>);
    const botoes = screen.getAllByRole("button", {name: "Clear search"});
    expect(botoes).toHaveLength(1);
    expect(botoes[0]).toHaveAttribute("tabindex", "-1");
  });
  test("o \"x\" limpa pelo `onChange` do app (controlado) e devolve o foco ao campo", () => {
    const aviso = vi.fn();
    function Controlada() {
      const [v, setV] = useState("relatório");
      return <SearchField aria-label="Busca" value={v} onChange={(e) => { aviso(e.target.value); setV(e.target.value); }} />;
    }
    wrap(<Controlada />);
    fireEvent.click(screen.getByRole("button", {name: "Clear search"}));
    expect(aviso).toHaveBeenLastCalledWith("");
    const campo = screen.getByRole("searchbox", {name: "Busca"}) as HTMLInputElement;
    expect(campo.value).toBe("");
    expect(campo).toHaveFocus();
    expect(screen.queryByRole("button", {name: "Clear search"})).toBeNull();
  });
  test("o Esc limpa; desligado, sem \"x\"", () => {
    wrap(<><SearchField aria-label="Esc" defaultValue="ana" /><SearchField aria-label="Off" defaultValue="ana" disabled /></>);
    const campo = screen.getByRole("searchbox", {name: "Esc"}) as HTMLInputElement;
    fireEvent.keyDown(campo, {key: "Escape"});
    expect(campo.value).toBe("");
    expect(screen.queryAllByRole("button", {name: "Clear search"})).toHaveLength(0);
  });
  test.each(FOLHAS)("a folha esconde o \"x\" do navegador só quando o da Aurea está lá (%s)", (_n, arquivo) => {
    const css = semComentario(readFileSync(arquivo, "utf8"));
    expect(css).toContain('.search-field:has(> .input-group-addon-end .btn) > .input[type="search"]::-webkit-search-cancel-button');
  });
});

describe.each(FOLHAS)("as medidas de A a K, pela maioria das referências (%s)", (_n, arquivo) => {
  const css = semComentario(readFileSync(arquivo, "utf8"));
  test("o botão desligado e a linha indisponível da lista no token de 0,5", () => {
    expect(css).toMatch(/\.btn:disabled,\.btn\[aria-disabled="true"\] \{ opacity:var\(--opacity-disabled\);/);
    expect(css).toMatch(/\.nav-list-row\[aria-disabled="true"\] \{ opacity:var\(--opacity-disabled\);/);
    expect(css).not.toMatch(/opacity:\.45/);
  });
  test("os avatares entram 8 um no outro, e o \"+N\" tem a letra do avatar", () => {
    expect(css).toMatch(/\.avatar-group \{ --avatar-overlap:var\(--space-2\);/);
    expect(css).not.toMatch(/-9px/);
    expect(css).not.toMatch(/\.avatar-count \{[^}]*font-size/);
  });
  test("a confirmação tem a largura da janela (nenhuma medida própria)", () => {
    expect(css).not.toMatch(/\.dialog-confirm \{[^}]*--dialog-w/);
  });
  test("no celular, a janela e a gaveta guardam o recheio, e a gaveta de lado não enche a tela", () => {
    expect(css).not.toMatch(/\.drawer \{ width:100%/);
    expect(css).not.toMatch(/\.dialog \{ padding:var\(--space-5\); \}/);
  });
});
