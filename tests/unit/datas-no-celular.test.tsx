// DATA E HORA NO CELULAR (o item 10 da verificação da 1.0): a página montada no SERVIDOR não sai com as partes editáveis — o
// que a pessoa escrevesse antes de o React ligar os avisos entraria no HTML da parte e quebraria o desenho. O resto se prova
// no navegador (`tests/visual/datas-no-celular.spec.ts`): o jsdom não edita.
// @vitest-environment jsdom
import React from "react";
import {act} from "react";
import {hydrateRoot, type Root} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {afterEach, describe, expect, it, vi} from "vitest";
import {DateField, TimeField} from "../../packages/react/src/date-field.js";

(globalThis as {IS_REACT_ACT_ENVIRONMENT?: boolean}).IS_REACT_ACT_ENVIRONMENT = true;
let raiz: Root | undefined;
afterEach(async () => { await act(async () => raiz?.unmount()); raiz = undefined; document.body.innerHTML = ""; });

const Tela = () => <><DateField aria-label="Date" /><TimeField aria-label="Time" /></>;
const partes = () => [...document.querySelectorAll(".date-field-segment")];

describe("a parte só vira editável depois de o React ligar", () => {
  it("o servidor manda o `spinbutton` sem `contenteditable`, e a hidratação o liga sem aviso", async () => {
    const erro = vi.spyOn(console, "error");
    const html = renderToString(<Tela />);
    expect(html).not.toContain("contenteditable=");
    expect(html).toContain("role=\"spinbutton\"");
    document.body.innerHTML = `<div id="raiz">${html}</div>`;
    await act(async () => { raiz = hydrateRoot(document.getElementById("raiz")!, <Tela />); });
    expect(partes()).toHaveLength(6);
    expect(partes().map(p => p.getAttribute("contenteditable"))).toEqual(Array(6).fill("true"));
    expect(erro).not.toHaveBeenCalled();
    erro.mockRestore();
  });

  it("desligada, a parte nunca é editável", async () => {
    document.body.innerHTML = "<div id=\"raiz\"></div>";
    const {createRoot} = await import("react-dom/client");
    await act(async () => { raiz = createRoot(document.getElementById("raiz")!); raiz.render(<DateField aria-label="Date" disabled />); });
    expect(partes().map(p => p.getAttribute("contenteditable"))).toEqual([null, null, null]);
  });
});
