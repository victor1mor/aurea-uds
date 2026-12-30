// O que vai ao npm (item 77): o editor de quem instala mostra o texto em inglês das fichas, e nada do processo de quem
// escreve a biblioteca (comentários internos, nomes, lotes, decisões) viaja no pacote. Lê os pacotes já montados.
import {describe, expect, test} from "vitest";
import {copyFileSync, mkdtempSync, readFileSync, readdirSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {limpar, voltar} from "../../scripts/limpar-no-pacote.mjs";
import {comentarios} from "../../scripts/sem-comentarios.mjs";

const ler = (caminho: string) => readFileSync(caminho, "utf8");
const PROCESSO = /\bVictor\b|\b[Ll]ote [0-9A-Z]\b|\bADR-\d/;
const PORTUGUES = /[ãõáéíóúâêôç]\p{L}|\p{L}[ãõáéíóúâêôç]|\b(não|que|uma|pelo|pela|você|nenhum|precisa|está|então|Gerado|NÃO)\b/u;

const trechosDeComentario = (codigo: string): string[] => comentarios(codigo).map(([de, ate]: number[]) => codigo.slice(de, ate));
const montados = (pacote: string) => readdirSync(`packages/${pacote}/dist`)
  .filter((f) => /\.(js|d\.ts|css)$/.test(f)).map((f) => `packages/${pacote}/dist/${f}`);

describe("o que vai ao npm", () => {
  test.each(["react", "native", "tokens", "fonts"])("%s: nenhum comentário em português nem do processo interno", (pacote) => {
    const achados = montados(pacote).flatMap((arquivo) => {
      const texto = ler(arquivo);
      const trechos = arquivo.endsWith(".css") ? texto.match(/\/\*[\s\S]*?\*\//g) ?? [] : trechosDeComentario(texto);
      return trechos.filter((t: string) => PORTUGUES.test(t) || PROCESSO.test(t)).map((t: string) => `${arquivo}: ${t.slice(0, 90)}`);
    });
    expect(achados).toEqual([]);
    expect(montados(pacote).some((f) => trechosDeComentario(ler(f)).length > 0)).toBe(true);
  });

  test("o editor mostra o resumo da ficha e a descrição das props, em inglês", () => {
    for (const arquivo of ["packages/react/dist/actions.d.ts", "packages/native/dist/actions.d.ts"]) {
      const tipos = ler(arquivo);
      expect(tipos, arquivo).toMatch(/\/\*\* Trigger for an action or navigation\.[^\n]*\*\/\r?\nexport declare (const|function) Button\b/);
      expect(tipos, arquivo).toMatch(/\/\*\* [^\n]*(leadingIcon|Glyph before the label)[^\n]*\*\/\r?\n {4}leadingIcon\?/);
    }
  });

  test("os nomes antigos continuam marcados, em inglês", () => {
    expect(ler("packages/react/dist/markup.d.ts")).toMatch(/\/\*\* @deprecated Old name of `Header`\.[^\n]*\*\/\r?\nexport declare function Topbar\b/);
    expect(ler("packages/native/dist/navigation.d.ts")).toMatch(/\/\*\* @deprecated Old name of `HeaderProps`\.[^\n]*\*\//);
  });

  test("os avisos de erro saem em inglês", () => {
    expect(ler("packages/native/dist/theme.js")).toContain("no <AureaProvider> above this component");
    expect(ler("packages/native/dist/toast.js")).toContain("useToast() needs a <ToastHost> above it in the tree.");
    expect(ler("packages/react/dist/graph.js")).toContain("DependencyGraph: the graph is not on screen yet.");
  });

  test("tokens: o empacotador tira as anotações internas do `./json`, e devolve a fonte como era", () => {
    const manifesto = JSON.parse(ler("packages/tokens/package.json"));
    expect(manifesto.scripts.prepack).toContain("limpar-no-pacote.mjs src");
    expect(manifesto.scripts.postpack).toContain("--voltar");

    const pasta = mkdtempSync(join(tmpdir(), "aurea-tokens-"));
    copyFileSync("packages/tokens/src/aurea.tokens.json", join(pasta, "aurea.tokens.json"));
    const antes = ler(join(pasta, "aurea.tokens.json"));
    expect(antes).toMatch(PROCESSO);
    limpar(pasta);
    const publicado = ler(join(pasta, "aurea.tokens.json"));
    expect(publicado).not.toMatch(PROCESSO);
    expect(publicado.match(/"\$description"/g)).toHaveLength(1);
    // os valores são os mesmos da fonte
    const fonte = JSON.parse(antes), copia = JSON.parse(publicado);
    expect(copia.base["brand-yellow"].$value).toEqual(fonte.base["brand-yellow"].$value);
    expect(Object.keys(copia.base)).toEqual(Object.keys(fonte.base));
    voltar(pasta);
    expect(ler(join(pasta, "aurea.tokens.json"))).toBe(antes);
  });

  test("os ícones do nativo: o aviso do barril sai em inglês no pacote, e o arquivo volta", () => {
    expect(JSON.parse(ler("packages/native/package.json")).scripts.prepack).toContain("limpar-no-pacote.mjs icons");
    const pasta = mkdtempSync(join(tmpdir(), "aurea-icones-"));
    copyFileSync("packages/native/icons/index.js", join(pasta, "index.js"));
    const antes = ler(join(pasta, "index.js"));
    limpar(pasta);
    const publicado = ler(join(pasta, "index.js"));
    const icones = antes.match(/^export \{default as /gm)!.length;
    expect(publicado).toContain(`This barrel is NOT the documented way: it brings all ${icones} icons`);
    expect(trechosDeComentario(publicado).filter((t) => PORTUGUES.test(t) || PROCESSO.test(t))).toEqual([]);
    // as exportações são as mesmas
    expect(publicado.slice(publicado.indexOf("export "))).toBe(antes.slice(antes.indexOf("export ")));
    voltar(pasta);
    expect(ler(join(pasta, "index.js"))).toBe(antes);
  });

  test("core: o empacotador tira os comentários da folha e do script, e devolve os arquivos como eram", () => {
    const manifesto = JSON.parse(ler("packages/core/package.json"));
    expect(manifesto.scripts.prepack).toContain("limpar-no-pacote.mjs dist");
    expect(manifesto.scripts.postpack).toContain("--voltar");

    const pasta = mkdtempSync(join(tmpdir(), "aurea-core-"));
    for (const f of ["aurea.css", "aurea.js"]) copyFileSync(`packages/core/dist/${f}`, join(pasta, f));
    const antes = ["aurea.css", "aurea.js"].map((f) => ler(join(pasta, f)));
    limpar(pasta);
    const css = ler(join(pasta, "aurea.css")), js = ler(join(pasta, "aurea.js"));
    expect(css.match(/\/\*(?!!)/g)).toBeNull();
    expect(trechosDeComentario(js).filter((t) => PROCESSO.test(t) || PORTUGUES.test(t))).toEqual([]);
    expect(trechosDeComentario(antes[1]).length).toBeGreaterThan(trechosDeComentario(js).length);
    expect(css).not.toMatch(PROCESSO);
    expect(js).not.toMatch(PROCESSO);
    expect(() => new Function(js)).not.toThrow();
    // só comentário e linha vazia saíram: as regras são as mesmas
    const regras = (folha: string) => folha.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "");
    expect(regras(css)).toBe(regras(antes[0]));
    voltar(pasta);
    expect(["aurea.css", "aurea.js"].map((f) => ler(join(pasta, f)))).toEqual(antes);
  });

  test("uma limpeza interrompida: o original guardado volta, e não o arquivo limpo", () => {
    const pasta = mkdtempSync(join(tmpdir(), "aurea-meio-")), arquivo = join(pasta, "aurea.js");
    writeFileSync(arquivo, "// nota\nvar a = 1;\n");
    limpar(pasta); // parou aqui, sem o `--voltar`
    limpar(pasta);
    voltar(pasta);
    expect(ler(arquivo)).toBe("// nota\nvar a = 1;\n");
  });

  test("uma limpeza interrompida e uma montagem nova: o arquivo velho nunca volta", () => {
    for (const comLimpeza of [true, false]) {
      const pasta = mkdtempSync(join(tmpdir(), "aurea-velho-")), arquivo = join(pasta, "aurea.js");
      writeFileSync(arquivo, "// antiga\nvar a = 1;\n");
      limpar(pasta); // parou aqui
      writeFileSync(arquivo, "// nova\nvar a = 2;\n");
      if (comLimpeza) limpar(pasta);
      voltar(pasta);
      expect(ler(arquivo), comLimpeza ? "limpar e voltar" : "só voltar").toBe("// nova\nvar a = 2;\n");
    }
  });
});
