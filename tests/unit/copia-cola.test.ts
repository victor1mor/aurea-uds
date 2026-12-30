import {describe, expect, it} from "vitest";
import {semUso} from "../../scripts/copia-cola.mjs";
import {linhasDeImport} from "../../scripts/portas-dos-exemplos.mjs";

// O CÓDIGO COPIADO QUE FUNCIONA (item 36 da prontidão da 1.0, 30/12/2026). A medida inteira (151 exemplos no `tsc`) é da CI
// (`node scripts/copia-cola.mjs`); aqui, as duas regras que ela usa, contra o defeito de antes.
describe("a janela que nunca abria", () => {
  it("reprova o estado que ninguém muda e o `close` do navegador", () => {
    const antes = `const [open, setOpen] = useState(false);\n<Dialog open={open} onClose={close} title="x">y</Dialog>`;
    expect(semUso(antes)).toHaveLength(2);
  });
  it("passa quando o botão abre e a janela fecha, ou quando o `close` é do exemplo", () => {
    expect(semUso(`const [open, setOpen] = useState(false);\n<Button onPress={() => setOpen(true)}>a</Button>\n<Dialog open={open} onClose={() => setOpen(false)} />`)).toEqual([]);
    expect(semUso(`const close = () => go(1);\n<Dialog open onClose={close} />`)).toEqual([]);
  });
});

describe("o tipo se importa com `type`", () => {
  it("a peça sai sem, o tipo sai com", () => {
    const mapa = Object.assign(new Map([["BottomNav", "@aurea-uds/react"], ["SidebarItem", "@aurea-uds/react"]]), {tipos: new Set(["SidebarItem"])});
    expect(linhasDeImport(["SidebarItem", "BottomNav"], mapa).linhas).toEqual(['import {BottomNav, type SidebarItem} from "@aurea-uds/react";']);
  });
});
