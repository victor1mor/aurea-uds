// UM PROVEDOR DENTRO DE OUTRO (item 72 da verificação de 27/12/2026). `<AureaProvider theme="dark">` num pedaço da tela
// voltava à Gold, à fonte do sistema, ao inglês, à densidade padrão e, sem `theme`, ao tema do aparelho. Na web a marca,
// a fonte e o tema descem pela cascata. Agora o de dentro guarda o que não diz.
// Provado contra o defeito (30/12/2026): com o `theme.tsx` de antes, reprovam todos menos o da raiz.
import {render} from "@testing-library/react";
import * as React from "react";
import {describe, expect, it} from "vitest";
import {
  AureaProvider, Card, ptBR, useAureaStrings, useAureaTheme, useAureaTokens, type AureaProviderProps,
} from "../../packages/native/src/index.js";
import {useTokensDoApp} from "../../packages/native/src/theme.js";

const FONTES = {ui: {"400": "Minha-400"}, code: {"400": "Codigo-400"}, heading: {"400": "Titulo-400"}};

type Lido = {
  brand: string | null; tema: string; temaDosTokens: string; densidade: string; fonte: string; tentar: string; doApp: string;
};
function Sonda({saida}: {saida: Lido[]}) {
  const t = useAureaTokens(), c = useAureaTheme(), s = useAureaStrings(), app = useTokensDoApp();
  saida.push({brand: t.brand, tema: c.theme, temaDosTokens: t.theme, densidade: c.density, fonte: t.font.ui[400],
    tentar: s.retry, doApp: app.theme});
  return null;
}

const ler = (fora: Partial<AureaProviderProps>, dentro: Partial<AureaProviderProps>, meio = (x: React.ReactNode) => x) => {
  const saida: Lido[] = [];
  render(<AureaProvider {...fora}>{meio(<AureaProvider {...dentro}><Sonda saida={saida} /></AureaProvider>)}</AureaProvider>);
  return saida.at(-1)!;
};

const APP = {theme: "light", density: "compact", brand: "ember", fontFamilies: FONTES, strings: ptBR} as const;

describe("o provedor de dentro guarda o que não diz", () => {
  it("só com theme: a marca, a fonte, as frases e a densidade continuam as do app", () => {
    expect(ler(APP, {theme: "dark"})).toMatchObject({
      brand: "ember", temaDosTokens: "dark", densidade: "compact", fonte: "Minha-400", tentar: ptBR.retry,
    });
  });

  it("só com density: o tema continua o do app", () => {
    expect(ler({...APP, theme: "dark"}, {density: "spacious"})).toMatchObject({
      temaDosTokens: "dark", tema: "dark", densidade: "spacious", brand: "ember",
    });
  });

  it("o que ele diz vence, e as frases parciais somam às do app", () => {
    expect(ler(APP, {brand: "cobalt", strings: {retry: "De novo"}})).toMatchObject({brand: "cobalt", tentar: "De novo"});
    const saida: {carregando: string}[] = [];
    function Outra() { saida.push({carregando: useAureaStrings().loading}); return null; }
    render(<AureaProvider strings={ptBR}><AureaProvider strings={{retry: "De novo"}}><Outra /></AureaProvider></AureaProvider>);
    expect(saida.at(-1)!.carregando).toBe(ptBR.loading);
  });

  it("acompanha o app quando ele troca de tema", () => {
    const saida: Lido[] = [];
    const tela = (theme: "light" | "dark") => (
      <AureaProvider theme={theme} brand="ember"><AureaProvider><Sonda saida={saida} /></AureaProvider></AureaProvider>);
    const r = render(tela("light"));
    expect(saida.at(-1)).toMatchObject({temaDosTokens: "light", brand: "ember"});
    r.rerender(tela("dark"));
    expect(saida.at(-1)).toMatchObject({temaDosTokens: "dark", brand: "ember"});
  });

  it("dentro do cartão contraste, sem theme, pinta escuro; o que sai do fluxo volta ao app", () => {
    const lido = ler({theme: "light", brand: "ember"}, {textSize: "lg"}, (x) => <Card variant="contrast">{x}</Card>);
    expect(lido).toMatchObject({temaDosTokens: "dark", doApp: "light", brand: "ember"});
  });

  it("na raiz nada muda: Gold e confortável", () => {
    const saida: Lido[] = [];
    render(<AureaProvider><Sonda saida={saida} /></AureaProvider>);
    expect(saida.at(-1)).toMatchObject({brand: null, densidade: "comfortable"});
  });

  it("o tema que o de dentro escolhe sozinho não muda o app", () => {
    let trocar = () => {};
    const dentro: Lido[] = [], fora: Lido[] = [];
    function Botao() { trocar = useAureaTheme().toggleTheme; return null; }
    render(<AureaProvider defaultTheme="light"><Sonda saida={fora} />
      <AureaProvider><Sonda saida={dentro} /><Botao /></AureaProvider></AureaProvider>);
    React.act(() => trocar());
    expect(dentro.at(-1)).toMatchObject({temaDosTokens: "dark"});
    expect(fora.at(-1)).toMatchObject({temaDosTokens: "light"});
  });
});
