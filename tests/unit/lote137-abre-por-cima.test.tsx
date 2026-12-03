// O LOTE 137 (03/12/2026), a parte da web que se prova sem navegador — o que abre por cima, com vida (o 1.0-G, a onda 3), e
// a paridade com o nativo. O movimento em si se mede no navegador (`tests/visual/lote137-abre-por-cima.spec.ts`); aqui
// ficam: o encaixe livre do `Button` (`leading`/`trailing`, os do nativo), as regras da folha (tempo e curva só de token,
// sai mais rápido do que entra) e a forma parada (o HTML de repouso é o de antes, e a lista do `Select` não ganha a vida
// do menu).
// Provado contra o defeito: com o pacote de antes (a 0.100.0), cada bloco reprova.
import {describe, expect, it} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {renderToStaticMarkup} from "react-dom/server";
import {Button, Icon, Progress} from "../../packages/react/src/index";

const raiz = resolve(__dirname, "../..");
const ler = (p: string) => readFileSync(resolve(raiz, p), "utf8");
const css = ler("packages/core/src/aurea.css");
/** O corpo da ÚLTIMA regra com este seletor exato (a que vale: as do lote vêm depois das de sempre). */
const regra = (sel: string) => {
  const i = css.lastIndexOf(`\n${sel} {`);
  if (i < 0) return "";
  return css.slice(css.indexOf("{", i) + 1, css.indexOf("}", i));
};

describe("Button · leading e trailing (o encaixe livre do nativo)", () => {
  it("o que o app entrega vai antes do ícone e do texto, e depois do ícone do fim, sem tinta", () => {
    const html = renderToStaticMarkup(
      <Button leadingIcon="plus" trailingIcon="caret-down" leading={<img alt="" data-x="logo" />}
              trailing={<span data-x="selo">3</span>}>Salvar</Button>);
    const ordem = ["data-x=\"logo\"", "plus", "Salvar", "caret-down", "data-x=\"selo\""].map((p) => html.indexOf(p));
    expect(ordem.every((n) => n >= 0)).toBe(true);
    expect([...ordem].sort((a, b) => a - b)).toEqual(ordem);
    // não vazam para o <button> como atributo
    expect(html).not.toMatch(/<button[^>]*\b(leading|trailing)=/);
  });
  it("sem eles, o HTML é o de antes", () => {
    expect(renderToStaticMarkup(<Button>Salvar</Button>)).not.toContain("data-x");
  });
});

describe("a folha · tempo e curva só dos tokens; sai mais rápido do que entra", () => {
  it("o menu (só o do motor de menu, `data-menu-vida`) cresce com a mola suave, os itens em cascata, e fecha no rápido", () => {
    expect(regra(".menu[data-menu-vida]")).toContain("scale var(--spring-smooth)");
    expect(regra(".menu[data-menu-vida] .menu-item")).toMatch(/translate var\(--spring-smooth\).*transition-delay:calc\(min\(var\(--menu-i,0\),6\)/);
    expect(regra(".menu[data-menu-vida][data-ending-style]")).toContain("var(--duration-fast)");
    expect(regra(".menu-highlight")).toContain("translate var(--spring-firm)");
    // a lista do `Select`/`Combobox` usa a pele `.menu` e não leva a marca
    expect(ler("packages/react/src/overlays.tsx")).toContain('data-menu-vida=""');
    expect(ler("packages/react/src/inputs-client.tsx")).not.toContain("data-menu-vida");
  });
  it("a janela sobe 8 e cresce de 0,96 com a mola suave; a gaveta assenta com a mola suave", () => {
    expect(regra(".dialog")).toMatch(/scale var\(--spring-smooth\),transform var\(--spring-smooth\)/);
    expect(regra(".dialog[data-starting-style]")).toBe(" opacity:0; scale:.96; transform:translateY(var(--space-2)); ");
    expect(regra(".dialog[data-ending-style]")).toContain("var(--duration-fast)");
    expect(regra(".drawer:not([data-swiping]):not([data-ending-style])")).toContain("transform var(--spring-smooth)");
  });
  it("as janelinhas: o Popover e a dica assentam com a mola firme (0,96 e 0,97); a HoverCard cresce de 0,9 com a suave", () => {
    expect(regra(".popover,.tooltip:not(.chart-tooltip)")).toContain("scale var(--spring-firm),transform var(--spring-firm)");
    expect(regra(".popover[data-starting-style]")).toContain("scale:.96");
    expect(regra(".tooltip:not(.chart-tooltip)[data-starting-style]")).toContain("scale:.97");
    expect(regra(".hover-card")).toContain("scale var(--spring-smooth)");
    expect(regra(".hover-card[data-starting-style]")).toContain("scale:.9");
    // a dica que abre pelo teclado aparece na hora; o balão do gráfico não muda
    expect(regra(".tooltip:not(.chart-tooltip)[data-instant]")).toContain("transition:none");
  });
  it("o ícone que troca: o novo entra com a mola firme, o velho sai no rápido", () => {
    expect(regra(".icon > .icon-in")).toContain("animation:icon-in var(--spring-firm) both");
    expect(regra(".icon > .icon-out")).toContain("animation:icon-out var(--duration-fast)");
  });
  it("o andamento: a barra e o anel andam com a mola firme; o esqueleto pulsa em 2 s, em onda", () => {
    expect(regra(".progress>span")).toContain("transition:width var(--spring-firm)");
    expect(css).toContain(".progress-indeterminate>span { transition:none; }");
    expect(regra(".progress-circle-fill")).toContain("transition:stroke-dashoffset var(--spring-firm)");
    expect(regra(".skeleton")).toContain("animation:skeleton-pulse 2s");
    expect(regra(".skeleton:nth-child(2)")).toContain("animation-delay:var(--duration-base)");
  });
  it("nenhuma duração escrita à mão na seção do lote", () => {
    const i = css.lastIndexOf("/* ═══", css.indexOf("O QUE ABRE POR CIMA, COM VIDA"));
    const secao = css.slice(i, css.indexOf("\n/* ═══", i + 10)).replace(/\/\*[\s\S]*?\*\//g, "");
    expect(secao.length).toBeGreaterThan(500);
    expect(secao).not.toMatch(/(?<![\w.-])[1-9][\d.]*m?s\b/); // o "0s" (sem espera) é zero, não tempo
    expect(secao).not.toMatch(/\bease(-in|-out|-in-out)?\b(?!-)/);
  });
});

describe("parado, o HTML é o de antes", () => {
  it("o ícone é um <svg> com um <use> só", () => {
    const html = renderToStaticMarkup(<Icon name="copy" />);
    expect(html.match(/<use /g)).toHaveLength(1);
    expect(html).not.toContain("icon-in");
  });
  it("o número do Progress diz o mesmo texto", () => {
    const html = renderToStaticMarkup(<Progress value={40} label="Envio" showValue />);
    expect(html.replace(/<[^>]+>/g, "")).toContain("40%");
  });
});
