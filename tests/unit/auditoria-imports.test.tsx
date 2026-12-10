// A auditoria da Codex (10/12/2026) · AUR-001, AUR-009 e AUR-010: o import que o site ensina tem de existir.
//
// AUR-001: `usePortalContainer` e `useReorder` estavam no contrato desde a 0.6.0 e nunca saíram pela porta do pacote; o
// `useDeslize` é interno e tinha página. AUR-009/010: o gerador escrevia `from "@aurea-uds/react"` para toda peça — o
// `Chart` (que só sai por `/chart`), o `View` do React Native, a peça do app.
//
// O que reprova o código de antes: o barril não tinha os dois ganchos (o `import` dava `undefined`); o mapa de portas não
// existia e o import da página do `Chart` vinha da raiz; o `useReorder` devolvia os nomes em português.
import {describe, expect, it} from "vitest";
import {render, fireEvent} from "@testing-library/react";
import * as React from "react";
import {existsSync} from "node:fs";
import {resolve} from "node:path";
import * as Barril from "../../packages/react/src/index";
import {AureaProvider, useReorder} from "../../packages/react/src/index";
import {linhasDeImport, PECAS_DO_APP, PORTA_DO_APP} from "../../scripts/portas-dos-exemplos.mjs";

describe("AUR-001 · os ganchos que a documentação mostra saem pela porta raiz", () => {
  it("usePortalContainer e useReorder existem no barril; useDeslize continua interno e sem ficha", () => {
    expect(typeof (Barril as Record<string, unknown>).usePortalContainer).toBe("function");
    expect(typeof (Barril as Record<string, unknown>).useReorder).toBe("function");
    expect((Barril as Record<string, unknown>).useDeslize).toBeUndefined();
    expect(existsSync(resolve(__dirname, "../../packages/contracts/registry/useDeslize.json"))).toBe(false);
    expect(existsSync(resolve(__dirname, "../../packages/contracts/registry/useReorder.json"))).toBe(true);
    expect(existsSync(resolve(__dirname, "../../packages/contracts/registry/usePortalContainer.json"))).toBe(true);
  });

  it("useReorder devolve os nomes em inglês e move pelo teclado, anunciando", () => {
    const movidos: [number, number][] = [];
    function Lista() {
      const [itens, setItens] = React.useState(["A", "B", "C"]);
      const r = useReorder<HTMLUListElement>({count: itens.length, order: itens, rowSelector: "li", handleSelector: "button",
        onReorder: (de, para) => { movidos.push([de, para]); setItens((s) => { const n = [...s]; n.splice(para, 0, ...n.splice(de, 1)); return n; }); }});
      expect(Object.keys(r).sort()).toEqual(["announcement", "grabbed", "onHandleKeyDown", "onHandlePointerDown", "onPointerMove", "onPointerUp", "ref"]);
      return (<>
        <ul ref={r.ref}>{itens.map((t, i) => <li key={t}><button type="button" aria-label={`Move ${t}`} aria-pressed={r.grabbed === i}
          onKeyDown={(e) => r.onHandleKeyDown(e, i)}>{t}</button></li>)}</ul>
        <div role="status">{r.announcement}</div>
      </>);
    }
    const {getByLabelText, getByRole} = render(<AureaProvider><Lista /></AureaProvider>);
    fireEvent.keyDown(getByLabelText("Move A"), {key: " "});
    expect(getByLabelText("Move A").getAttribute("aria-pressed")).toBe("true");
    fireEvent.keyDown(getByLabelText("Move A"), {key: "ArrowDown"});
    expect(movidos).toEqual([[0, 1]]);
    expect(getByRole("status").textContent).not.toBe("");
  });
});

describe("AUR-009/010 · cada nome sai pela porta que o pacote exporta", () => {
  // Um mapa pequeno, com as três espécies de porta que a auditoria achou erradas.
  const mapa = new Map([
    ["Button", "@aurea-uds/react"], ["Accordion", "@aurea-uds/react"],
    ["Chart", "@aurea-uds/react/chart"], ["DataGrid", "@aurea-uds/react/data-grid"],
    ["AreaChart", "recharts"], ["View", "react-native"],
  ]);

  it("agrupa por porta: a raiz primeiro, depois as portas da Aurea, depois as de fora", () => {
    const {linhas, faltam} = linhasDeImport(["Chart", "Button", "AreaChart", "DataGrid", "Accordion"], mapa);
    expect(faltam).toEqual([]);
    expect(linhas).toEqual([
      'import {Accordion, Button} from "@aurea-uds/react";',
      'import {Chart} from "@aurea-uds/react/chart";',
      'import {DataGrid} from "@aurea-uds/react/data-grid";',
      'import {AreaChart} from "recharts";',
    ]);
  });

  it("a peça do app sai de ./your-app, com a linha que diz que é do app; o nome desconhecido volta em `faltam`", () => {
    expect("InvoiceTable" in PECAS_DO_APP).toBe(true);
    const {linhas, doApp, faltam} = linhasDeImport(["Button", "InvoiceTable", "PecaQueNaoExiste"], mapa);
    expect(doApp).toEqual(["InvoiceTable"]);
    expect(faltam).toEqual(["PecaQueNaoExiste"]);
    expect(linhas.at(-1)).toBe(`import {InvoiceTable} from "${PORTA_DO_APP}";`);
    expect(linhas.join("\n")).not.toMatch(/InvoiceTable[^\n]*@aurea-uds/);
  });
});
