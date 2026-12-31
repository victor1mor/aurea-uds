// AUR-004 (auditoria da Codex, 10/12/2026): o `aurea.tokens.json` (a porta `@aurea-uds/tokens/json`) se anuncia como
// DTCG, e as referências dele (`{muted-foreground}`, `{brand-yellow}`…) dão o NOME da folha, não o caminho a partir
// da raiz que o padrão resolve. Nenhuma resolve por caminho: `base.text-muted` aponta para `{muted-foreground}`, que só
// existe dentro de cada tema. Um leitor genérico do formato não acha os destinos. (Eram 102 referências e 17 destinos;
// com a saída das `oracle`, item 83, são 95 e 12.)
//
// A escolha (a de menor risco): DOCUMENTAR o perfil de referências da Aurea, sem mudar valor nem forma de nada. O perfil
// mora no próprio arquivo (`$extensions["ui.aurea"].references`) e no README do pacote, e é a regra que o
// `build-tokens.mjs` já usa — a ordem da cascata do CSS:
//   1. o próprio grupo (o tema, a marca num tema, a densidade, o texto grande);
//   2. numa marca, o tema de mesmo nome (`brand.ember.dark` → `theme.dark`);
//   3. o `base`;
//   4. no `base`, a folha que só existe por tema se resolve DENTRO de cada tema (o `var()` do CSS faz isso no uso).
//
// A prova: (a) a regra escrita resolve as referências todas; (b) o valor que ela dá é o que o pacote publica no alvo
// nativo (`dist/aurea.tokens.native.js`), tema por tema, marca por marca; (c) o arquivo e o README dizem a regra.
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
import {pathToFileURL} from "node:url";

const RAIZ = join(__dirname, "../..");
type No = {[k: string]: No} & {$value?: unknown};
const doc: No = JSON.parse(readFileSync(join(RAIZ, "packages/tokens/src/aurea.tokens.json"), "utf8"));
const camel = (s: string) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

type Ref = {caminho: string[], alvo: string};
const referencias: Ref[] = [];
(function anda(n: No, caminho: string[]) {
  if (!n || typeof n !== "object") return;
  if ("$value" in n) {
    const m = typeof n.$value === "string" ? /^\{(.+)\}$/.exec(n.$value) : null;
    if (m) referencias.push({caminho, alvo: m[1]});
    return;
  }
  for (const [k, v] of Object.entries(n)) if (!k.startsWith("$")) anda(v as No, [...caminho, k]);
})(doc, []);

const grupo = (caminho: string[]) => caminho.reduce((n: No, k) => n[k], doc);
/** O passo da regra que acha o alvo, e os grupos onde ele mora. */
function resolver({caminho, alvo}: Ref): {passo: number, onde: string[][]} | null {
  const g = caminho.slice(0, -1);
  if (grupo(g)[alvo]?.$value !== undefined) return {passo: 1, onde: [g]};
  if (g[0] === "brand" && doc.theme[g[2]]?.[alvo]) return {passo: 2, onde: [["theme", g[2]]]};
  if (doc.base[alvo]) return {passo: 3, onde: [["base"]]};
  if (g[0] === "base" && doc.theme.dark[alvo] && doc.theme.light[alvo]) return {passo: 4, onde: [["theme", "dark"], ["theme", "light"]]};
  return null;
}

describe("AUR-004 — as referências do JSON de tokens seguem o perfil documentado", () => {
  test("são 95 referências, e nenhuma resolve pelo caminho a partir da raiz (o que a auditoria mediu)", () => {
    expect(referencias).toHaveLength(95);
    const porCaminho = (r: Ref) => { try { return grupo(r.alvo.split("."))?.$value !== undefined; } catch { return false; } };
    expect(referencias.filter(porCaminho)).toEqual([]);
    expect(new Set(referencias.map(r => r.alvo)).size).toBe(12);
  });

  test("a regra documentada resolve as 95, cada uma num dos quatro passos", () => {
    const passos: Record<number, number> = {};
    const sem: string[] = [];
    for (const r of referencias) {
      const achou = resolver(r);
      if (!achou) sem.push(`${r.caminho.join(".")} → {${r.alvo}}`);
      else passos[achou.passo] = (passos[achou.passo] ?? 0) + 1;
    }
    expect(sem).toEqual([]);
    expect(passos).toEqual({1: 53, 2: 26, 3: 15, 4: 1});
  });

  test("o valor que a regra dá é o que o pacote publica no alvo nativo, por tema e por marca", async () => {
    const n = await import(pathToFileURL(join(RAIZ, "packages/tokens/dist/aurea.tokens.native.js")).href);
    // o valor publicado de uma folha num contexto: a marca cai no tema, o tema e a densidade caem no base
    const publicado = (ctx: string[], folha: string): unknown => {
      const k = camel(folha);
      if (ctx[0] === "brand") return n.brands[ctx[1]][ctx[2]][k] ?? n.themes[ctx[2]][k] ?? n.base[k];
      if (ctx[0] === "theme") return n.themes[ctx[1]][k] ?? n.base[k];
      if (ctx[0] === "density") return n.densities[ctx[1]][k] ?? n.base[k];
      return n.base[k];
    };
    let comparadas = 0;
    const diferentes: string[] = [];
    for (const r of referencias) {
      const g = r.caminho.slice(0, -1), folha = r.caminho.at(-1)!;
      if (g[0] === "textSize") continue;        // o texto grande só existe no CSS
      // a folha do base que depende do tema sai DENTRO de cada tema no alvo nativo (o passo 4) — menos no tema que
      // redefine a mesma folha: ali vale a dele, como na cascata, e essa referência é conferida no passo 1
      const contextos = resolver(r)!.passo === 4
        ? [["theme", "dark"], ["theme", "light"]].filter(([, t]) => doc.theme[t][folha] === undefined) : [g];
      for (const ctx of contextos) {
        const deUm = publicado(ctx, folha), doAlvo = publicado(ctx, r.alvo);
        comparadas++;
        if (deUm === undefined || JSON.stringify(deUm) !== JSON.stringify(doAlvo)) diferentes.push(`${ctx.join(".")}.${folha}`);
      }
    }
    expect(comparadas).toBeGreaterThan(90);
    expect(diferentes).toEqual([]);
  });

  test("o próprio arquivo diz o perfil (`$extensions[\"ui.aurea\"].references`), e o README do pacote também", () => {
    const perfil = (doc.$extensions as unknown as Record<string, {references?: {syntax?: string, order?: string[]}}>)["ui.aurea"].references;
    expect(perfil?.syntax).toBe("leaf-name");
    expect(perfil?.order).toHaveLength(4);
    expect(String(doc.$description)).toMatch(/\$extensions\["ui\.aurea"\]\.references/);
    const readme = readFileSync(join(RAIZ, "packages/tokens/README.md"), "utf8");
    expect(readme).toMatch(/## References in the JSON file/);
    expect(readme).toMatch(/\{muted-foreground\}/);
    const tema = readFileSync(join(RAIZ, "apps/catalog/content/docs/theming.md"), "utf8");
    expect(tema).toMatch(/`@aurea-uds\/tokens\/json` \| The DTCG source file, with Aurea's reference profile/);
  });

  // A reauditoria de 14/12/2026: o README do pacote dizia o perfil, mas o README do repositório, a descrição do pacote no
  // npm e quatro páginas do site diziam só "DTCG" — o que promete que qualquer leitor do formato resolve o arquivo, e ele
  // não resolve (a primeira prova acima). Todo texto público que chama o arquivo de DTCG diz, na mesma linha, o perfil.
  test("todo texto público que chama o arquivo de tokens de DTCG diz, junto, o perfil de referências da Aurea", () => {
    const textos: Record<string, string> = {
      "README.md": readFileSync("README.md", "utf8"),
      "packages/tokens/README.md": readFileSync("packages/tokens/README.md", "utf8"),
      "packages/tokens/package.json (description)": JSON.parse(readFileSync("packages/tokens/package.json", "utf8")).description,
    };
    for (const f of readdirSync("apps/catalog/content/docs").filter((f) => f.endsWith(".md")))
      textos[`apps/catalog/content/docs/${f}`] = readFileSync(join("apps/catalog/content/docs", f), "utf8");
    const sem: string[] = [];
    for (const [arquivo, texto] of Object.entries(textos))
      for (const linha of texto.split("\n"))
        if (/\bDTCG\b/.test(linha) && !/generic DTCG reader/.test(linha) && !/reference profile/.test(linha)) sem.push(`${arquivo}: ${linha.slice(0, 90)}`);
    expect(sem).toEqual([]);
  });
});
