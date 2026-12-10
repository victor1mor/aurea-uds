// AUR-006 (auditoria da Codex, 10/12/2026): a busca do site, com a chave "Components for" em Native, não achava 12 páginas
// do nativo que o site publica (`native-screen.html`, `native-bottomsheet.html`, `native-photoinput.html`…). O índice
// (`assets/search-index.js`) saía só das fichas da web.
//
// A prova lê o índice MONTADO e a lista de páginas montadas, e passa cada entrada pela mesma regra que a busca usa
// (`live/busca-plataforma.ts`): com a chave em Native, toda página `native-*.html` é destino de um componente; com a chave
// em Web, toda página de componente da web é destino, e nenhuma peça só do nativo aparece; e todo destino existe.
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {destinoNaPlataforma, type EntradaDaBusca} from "../../apps/catalog/live/busca-plataforma";

const SITE = join(__dirname, "../../apps/catalog");
const lerIndice = (): EntradaDaBusca[] => {
  const janela: {AUREA_SEARCH?: EntradaDaBusca[]} = {};
  new Function("window", readFileSync(join(SITE, "assets/search-index.js"), "utf8"))(janela);
  return janela.AUREA_SEARCH ?? [];
};
const indice = lerIndice();
const componentes = indice.filter(e => e.group === "Components");
const paginas = new Set(readdirSync(SITE).filter(f => f.endsWith(".html")));
const destinos = (plataforma: string) => componentes.map(e => destinoNaPlataforma(e, plataforma)).filter((d): d is string => d !== null);

describe("AUR-006 — a busca acha as páginas de componente das duas plataformas", () => {
  test("controle: a regra da chave", () => {
    const so = {label: "Screen", href: "native-screen.html", native: "native-screen.html", group: "Components", only: "native" as const};
    const ambos = {label: "Button", href: "button.html", native: "native-button.html", group: "Components"};
    const soWeb = {label: "DataGrid", href: "datagrid.html", group: "Components"};
    expect([destinoNaPlataforma(so, "web"), destinoNaPlataforma(so, "native")]).toEqual([null, "native-screen.html"]);
    expect([destinoNaPlataforma(ambos, "web"), destinoNaPlataforma(ambos, "native")]).toEqual(["button.html", "native-button.html"]);
    expect([destinoNaPlataforma(soWeb, "web"), destinoNaPlataforma(soWeb, "native")]).toEqual(["datagrid.html", "datagrid.html"]);
  });

  test("Native: toda página native-*.html publicada é destino de um componente", () => {
    const nativas = [...paginas].filter(p => p.startsWith("native-"));
    expect(nativas.length).toBeGreaterThan(70);
    const achaveis = new Set(destinos("native"));
    expect(nativas.filter(p => !achaveis.has(p))).toEqual([]);
  });

  test("Screen e Button nos dois modos", () => {
    const screen = componentes.find(e => e.label === "Screen");
    const button = componentes.find(e => e.label === "Button");
    expect(screen && [destinoNaPlataforma(screen, "web"), destinoNaPlataforma(screen, "native")]).toEqual([null, "native-screen.html"]);
    expect(button && [destinoNaPlataforma(button, "web"), destinoNaPlataforma(button, "native")]).toEqual(["button.html", "native-button.html"]);
  });

  test("Web: nenhuma peça só do nativo; e todo destino pesquisável, nos dois modos, é uma página que existe", () => {
    expect(destinos("web").filter(d => d.startsWith("native-"))).toEqual([]);
    const todos = new Set([...indice.map(e => e.href), ...indice.flatMap(e => e.native ? [e.native] : []), ...destinos("native")]);
    expect([...todos].filter(d => !paginas.has(d))).toEqual([]);
  });
});
