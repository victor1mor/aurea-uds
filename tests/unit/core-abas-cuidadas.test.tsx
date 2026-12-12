// O script de comportamentos do core (`aurea.js`) e as abas que uma peça cuida (a auditoria da Codex, lote C2, 11/12/2026).
// O script dá setas e clique às abas da MARCAÇÃO PURA; sem freio, ele tomava conta também das abas do React — a seta dava a
// volta com `loopFocus={false}`, o clique marcava a aba desligada como escolhida e, na caixa Preview/Code do `CodeBlock`, a
// seta andava duas vezes. Agora a peça marca a lista (`data-aurea-managed`), e o script a deixa em paz.
//   · a marcação pura continua com as setas e o clique do script (a guarda: o conserto não tirou nada de quem não usa React);
//   · a lista marcada não anda nem muda de escolhida pelo script;
//   · as `Tabs` e a caixa Preview/Code saem marcadas.
// Provado contra o defeito: com o `aurea.js`, o `navigation-client.tsx` e o `code-client.tsx` de antes, os três últimos
// reprovam (a seta dá a volta, o clique marca a aba, a lista sai sem a marca).
import {readFileSync} from "node:fs";
import {fireEvent, render} from "@testing-library/react";
import {afterEach, beforeAll, describe, expect, test} from "vitest";
import * as React from "react";
import {Tabs} from "../../packages/react/src/navigation-client.js";
import {CodeBlock} from "../../packages/react/src/code-client.js";

const lista = (marca: boolean) => `<div role="tablist"${marca ? " data-aurea-managed" : ""}>`
  + ["A", "B", "C"].map((t, i) => `<button role="tab" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t}</button>`).join("")
  + "</div>";
const abas = () => [...document.querySelectorAll<HTMLElement>("[role=tab]")];

describe("o aurea.js e as abas", () => {
  beforeAll(() => { new Function(readFileSync("packages/core/src/aurea.js", "utf8"))(); });
  afterEach(() => { document.body.innerHTML = ""; });

  test("marcação pura: a seta anda e dá a volta, e o clique escolhe", () => {
    document.body.innerHTML = lista(false);
    const [a, , c] = abas();
    c.focus();
    fireEvent.keyDown(c, {key: "ArrowRight"});
    expect(document.activeElement).toBe(a);
    fireEvent.click(c);
    expect(c.getAttribute("aria-selected")).toBe("true");
    expect(a.getAttribute("aria-selected")).toBe("false");
  });

  test("lista cuidada por uma peça: o script não move o foco nem troca a escolhida", () => {
    document.body.innerHTML = lista(true);
    const [a, , c] = abas();
    c.focus();
    fireEvent.keyDown(c, {key: "ArrowRight"});
    expect(document.activeElement).toBe(c);
    fireEvent.click(c);
    expect(c.getAttribute("aria-selected")).toBe("false");
    expect(a.getAttribute("aria-selected")).toBe("true");
    expect(c.classList.contains("active")).toBe(false);
  });

  test("as Tabs e a caixa Preview/Code saem marcadas", () => {
    const {container} = render(<>
      <Tabs value="a" onChange={() => {}} tabs={[{id: "a", label: "A", content: "a"}, {id: "b", label: "B", content: "b"}]}/>
      <CodeBlock preview={<span>peça</span>}>{"<Button />"}</CodeBlock>
    </>);
    const listas = [...container.querySelectorAll("[role=tablist]")];
    expect(listas).toHaveLength(2);
    for (const l of listas) expect(l.hasAttribute("data-aurea-managed")).toBe(true);
  });
});
