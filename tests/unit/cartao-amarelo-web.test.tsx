// O CARTÃO AMARELO DA WEB SEGUE A REGRA DO CELULAR (o lote 145, 04/12/2026 — o Victor, na bancada: "Bancada Aprovada").
// O `Card variant="brand"` leva o botão (`action`) embaixo do conteúdo, a 12 dele, como o celular (`acaoDaMarca`). A regra
// do TIPO (sem `action` não compila; sem `render` nem `onPress`) se prova na sonda `tipos-web/cartao-amarelo.tsx`, que o
// `icone-nome.test.tsx` compila com o `tsc` de verdade.
// Provado contra o defeito: com o `Card` da 0.108.0 o `action` não é desenhado, e os dois `it` reprovam.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {AureaProvider, Button, Card} from "../../packages/react/src/index.js";

describe("Card variant=\"brand\" na web: o botão do cartão amarelo", () => {
  it("o botão vem DEPOIS do conteúdo, dentro do cartão, na parte própria dele", () => {
    const {container} = render(<AureaProvider><Card variant="brand" action={<Button>Assinar</Button>}><p>Plano Pro</p></Card></AureaProvider>);
    const cartao = container.querySelector(".card.card-fill-brand")!;
    const partes = [...cartao.children].map((e) => e.tagName + (e.className ? "." + e.className : ""));
    expect(partes).toEqual(["P", "DIV.card-brand-action"]);
    expect(cartao.querySelector(".card-brand-action button")?.textContent).toBe("Assinar");
    // O cartão em si não é clicável: nem link, nem botão.
    expect(cartao.tagName).toBe("DIV");
    expect(cartao.getAttribute("role")).toBeNull();
  });
  it("a parte do botão fica a 12 do conteúdo (a medida do celular, `space3`)", () => {
    const css = readFileSync(join(__dirname, "../../packages/core/src/aurea.css"), "utf8");
    expect(css).toMatch(/^\.card-brand-action \{ margin-block-start:var\(--space-3\); \}$/m);
  });
});
