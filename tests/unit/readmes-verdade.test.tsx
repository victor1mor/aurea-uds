// ITEM 91: a página de cada pacote no npm diz o que o código faz. O que aqui se confere sai do próprio repositório (as
// portas do `package.json`, as páginas do nativo), para o texto não envelhecer sozinho.
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, test} from "vitest";

const ler = (c: string) => readFileSync(join(process.cwd(), c), "utf8").replace(/\r\n/g, "\n");
const pacote = (p: string) => JSON.parse(ler(`packages/${p}/package.json`));

describe("os READMEs dizem o que o código faz", () => {
  test("toda porta com motor opcional está na tabela dos dois READMEs e nas instruções das IAs", () => {
    const categorias = ["actions", "inputs", "navigation", "overlays", "disclosure", "feedback", "data-display",
      "identity", "media", "code", "communication", "layout", "system", "agents"];
    const opcionais = Object.keys(pacote("react").exports).map((k) => k.replace("./", ""))
      .filter((k) => k !== "." && !categorias.includes(k));
    expect(opcionais).toContain("code-highlight");
    for (const porta of opcionais) {
      expect(ler("README.md"), porta).toContain(`\`@aurea-uds/react/${porta}\``);
      expect(ler("packages/react/README.md"), porta).toContain(`\`@aurea-uds/react/${porta}\``);
      expect(ler("skills/aurea-uds/SKILL.md"), porta).toContain(`/${porta}\``);
      expect(ler("apps/catalog/content/docs/composition.md"), porta).toContain(`\`${porta}\``);
    }
  });

  test("o celular: os mínimos do package.json e um link para cada página", () => {
    const readme = ler("packages/native/README.md");
    const peers = pacote("native").peerDependencies as Record<string, string>;
    for (const p of ["react", "react-native", "react-native-svg", "react-native-safe-area-context"]) {
      expect(readme, p).toContain(`\`${p}\` ${peers[p]!.replace(">=", "")} or newer`);
    }
    const paginas = readdirSync(join(process.cwd(), "apps/catalog/content/native")).filter((f) => f.endsWith(".mjs"))
      .map((f) => `https://aureauds.dev/native-${f.slice(0, -4).toLowerCase()}.html`).sort();
    const links = [...readme.matchAll(/https:\/\/aureauds\.dev\/native-[a-z0-9]+\.html/g)].map((m) => m[0]).sort();
    expect(links).toEqual(paginas);
    // os nomes que os componentes pedem, e não os de antes
    expect(readme).not.toMatch(/`search`, `close`|<Topbar\b/);
  });

  test("as frases que o código desmente saíram", () => {
    expect(ler("skills/aurea-uds/SKILL.md")).not.toContain("the color roles are not defined");
    expect(ler("packages/tokens/README.md")).not.toContain("were removed");
    expect(ler("packages/core/README.md")).not.toContain("read from the root element");
    expect(ler("packages/react/README.md")).not.toContain("has no page in the catalog");
    expect(ler("README.md")).not.toContain("Six modules");
  });
});
