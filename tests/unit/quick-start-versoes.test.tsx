// AUR-015 (auditoria da Codex, 10/12/2026): com o alvo Native escolhido, a Quick Start dizia "React Native 0.76 or newer",
// e o `@aurea-uds/native` publicado pede `react-native >=0.82` desde a 0.110.0. O texto era escrito à mão no desenho da
// página (`site-b/paginas/quick-start.mjs`) e envelheceu sem ninguém ver.
//
// A prova lê a página MONTADA (o que vai ao ar) e o guia em Markdown (o que vai ao `llms-full.txt` e ao "Copy Markdown"),
// acha toda versão mínima escrita ("React Native N or newer", "React N or newer") e compara com o `peerDependencies` do
// `package.json` do pacote — o mesmo arquivo que o npm publica.
import {readFileSync} from "node:fs";
import {join} from "node:path";

const RAIZ = join(__dirname, "../..");
const ler = (p: string) => readFileSync(join(RAIZ, p), "utf8");
const peer = (pacote: string, nome: string) => {
  const faixa = JSON.parse(ler(`packages/${pacote}/package.json`)).peerDependencies[nome] as string;
  const m = /^>=(\d+(?:\.\d+)?)$/.exec(faixa);
  if (!m) throw new Error(`peer inesperado: ${pacote} ${nome} ${faixa}`);
  return m[1];
};
const versoes = (texto: string, rotulo: string) =>
  [...texto.matchAll(new RegExp(`${rotulo} (\\d+(?:\\.\\d+)?) or newer`, "g"))].map(m => m[1]);

describe("AUR-015 — a Quick Start pede as versões que o pacote publicado pede", () => {
  const RN = peer("native", "react-native");

  test("o peer do nativo é o que a nota da 0.110.0 anunciou (a leitura do peer funciona)", () => {
    expect(RN).toBe("0.82");
  });

  test("a página montada: toda \"React Native N or newer\" é a do peer", () => {
    const achadas = versoes(ler("apps/catalog/docs-quick-start.html"), "React Native");
    expect(achadas.length).toBeGreaterThan(0);
    expect([...new Set(achadas)]).toEqual([RN]);
  });

  test("o guia em Markdown: toda \"React Native N or newer\" é a do peer", () => {
    const achadas = versoes(ler("apps/catalog/content/docs/quick-start.md"), "React Native");
    expect(achadas.length).toBeGreaterThan(0);
    expect([...new Set(achadas)]).toEqual([RN]);
  });

  test("a página montada: toda \"React N or newer\" é a do peer do react (web e nativo)", () => {
    const pedidos = new Set([peer("react", "react"), peer("react", "react-dom"), peer("native", "react")]);
    expect(pedidos.size).toBe(1);
    const achadas = versoes(ler("apps/catalog/docs-quick-start.html"), "React");
    expect(achadas.length).toBeGreaterThan(0);
    expect([...new Set(achadas)]).toEqual([...pedidos]);
  });
});
