// O LOTE 120 (0.86.0) · D27, da separação de 24/11/2026: o esqueleto da tela (o `AppShell`, a lateral, o índice) media
// a altura em `100vh`. No celular, o `100vh` é a tela SEM a barra do navegador, e o fim da lateral ficava escondido
// atrás dela. Agora é `100dvh`, a altura que se vê, como a janela e a gaveta já faziam.
// No navegador de mesa as duas medidas são iguais, então a prova lê a folha: com uma linha `100vh` de volta, reprova.
import {readFileSync} from "node:fs";

const semComentario = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

test.each([
  ["a fonte", "packages/core/src/aurea.css"],
  ["a folha publicada", "packages/core/dist/aurea.css"],
])("D27 · nenhuma altura em 100vh no core (%s)", (_nome, arquivo) => {
  const css = semComentario(readFileSync(arquivo, "utf8"));
  const linhas = css.split("\n").filter((l) => /\b100vh\b/.test(l));
  expect(linhas).toEqual([]);
  // e o esqueleto continua medindo a tela inteira, agora pela altura que se vê
  expect(css).toMatch(/\.app-shell \{[^}]*min-height:100dvh/);
});
