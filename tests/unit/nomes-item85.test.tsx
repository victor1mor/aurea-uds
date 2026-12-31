// Item 85 (30/12/2026): as dez opções `topbar…` do `AppShell` ganham o nome da peça, `header…`, com o antigo de apelido; e o
// ícone próprio do app no celular (`createGlyph`) passa a nascer na caixa 256 dos ícones de hoje. O nome antigo,
// `criarGlifo`, continua na caixa 32: o desenho que o app já tem não encolhe.
import {render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {__instancias, __limpar} from "./native-stubs/react-native";

import {AppShell} from "../../packages/react/src/index.js";
import {createGlyph, criarGlifo} from "../../packages/native/src/index.js";

describe("AppShell: `header…` é o nome, `topbar…` continua", () => {
  const AREAS = [{id: "a", label: "Área A", href: "#a"}, {id: "b", label: "Área B", href: "#b"}];
  const desenhar = (props: object) => {
    const {container, unmount} = render(<AppShell brand="Marca" navItems={[{id: "i", label: "Início"}]} themeToggle={false} {...props}>c</AppShell>);
    // os ids gerados mudam a cada desenho
    const html = container.innerHTML.replace(/_r_\w+_|«r\w+»|:r\w+:/g, "id");
    unmount();
    return html;
  };
  const pares: Array<[string, unknown, unknown]> = [
    ["", "MEIO", "OUTRO"], ["Variant", "pill", "flush"], ["Actions", "PONTA", "OUTRA"], ["Blurred", true, false],
    ["ScrollEffect", "compact", "solid"],
  ];

  it.each(pares)("header%s: desenha como o antigo, e com os dois vale o novo", (nome, valor, outro) => {
    // o embaçado só existe na barra rente e na pílula
    const base = nome === "Blurred" ? {layout: "app", headerVariant: "pill"} : nome === "Variant" || nome === "ScrollEffect" ? {layout: "app"} : {};
    const novo = desenhar({...base, [`header${nome}`]: valor});
    expect(novo).toBe(desenhar({...base, [`topbar${nome}`]: valor}));
    expect(novo).toBe(desenhar({...base, [`header${nome}`]: valor, [`topbar${nome}`]: outro}));
    expect(novo).not.toBe(desenhar({...base, [`header${nome}`]: outro}));
  });

  it("a linha das áreas: `headerTabs`, `headerCurrentTab`, `headerTabsLabel`, `headerTabsEnd` e `headerDivider`", () => {
    const novo = desenhar({layout: "docs", headerTabs: AREAS, headerCurrentTab: "b", headerTabsLabel: "Onde", headerTabsEnd: "FIM", headerDivider: true});
    const antigo = desenhar({layout: "docs", topbarTabs: AREAS, topbarCurrentTab: "b", topbarTabsLabel: "Onde", topbarTabsEnd: "FIM", topbarDivider: true});
    expect(novo).toBe(antigo);
    for (const trecho of ["Área B", "Onde", "FIM"]) expect(novo).toContain(trecho);
  });
});

describe("o ícone próprio do app, no celular", () => {
  beforeEach(() => __limpar());
  const caixa = (Desenho: React.ComponentType) => {
    __limpar();
    const {unmount} = render(<Desenho />);
    const vb = __instancias("Svg").at(-1)!.viewBox;
    unmount();
    return vb;
  };

  it("`createGlyph` nasce na caixa 256; `criarGlifo` continua em 32", () => {
    expect(caixa(createGlyph({paths: ["M0 0"]}))).toBe("0 0 256 256");
    expect(caixa(criarGlifo({paths: ["M0 0"]}))).toBe("0 0 32 32");
  });

  it("o `viewBox` que o app escreve manda nos dois", () => {
    for (const fazer of [createGlyph, criarGlifo]) {
      expect(caixa(fazer({viewBox: "0 0 64 64", paths: ["M0 0"]}))).toBe("0 0 64 64");
    }
  });
});
