// A reauditoria da Codex de 21/12/2026 — o Playground e as cópias paradas das páginas do site (lidas no site MONTADO).
//
// AUR-024: a cópia parada (inerte) do Playground e a dos cartões "Related" levavam o MESMO `id` da peça viva: o painel do
// menu do `Header` (`aurea-header-menu`) aparecia duas vezes, o gatilho vivo abria o painel da cópia, inerte, e o Pricing
// não recebia o clique. Agora todo `id` de uma cópia parada leva o prefixo dela, e as referências de dentro acompanham.
// AUR-036: o Playground do `Chip` saía verde em toda variante (`tone="success" variant="danger"`): o exemplo principal fixa
// o `tone`, que vence o `variant`. Agora a forma não leva a prop do mesmo eixo, e cada variante tem o tom dela.
// Provado contra o defeito: com o site montado da 39607a7, os quatro testes reprovam.
import {describe, expect, it} from "vitest";
import {readFileSync, readdirSync} from "node:fs";
import {resolve} from "node:path";

// `AUREA_SITE_MONTADO`: outra pasta de site montado (a prova contra o defeito roda com a da 39607a7).
const site = process.env.AUREA_SITE_MONTADO ?? resolve(__dirname, "../../apps/catalog");
const ler = (n: string) => readFileSync(resolve(site, n), "utf8");
const doc = (n: string) => new DOMParser().parseFromString(ler(n), "text/html");

describe("AUR-024 · a cópia parada não repete o id da peça viva", () => {
  for (const pagina of ["header.html", "pattern-header-a-website-header-with-the-current-page-marked.html"]) {
    it(`${pagina}: um painel "aurea-header-menu" só, e ele não é inerte; o gatilho vivo aponta para ele`, () => {
      const d = doc(pagina);
      const paineis = [...d.querySelectorAll('[id="aurea-header-menu"]')];
      expect(paineis).toHaveLength(1);
      expect(paineis[0].closest("[inert]")).toBeNull();
      const gatilhos = [...d.querySelectorAll('[popovertarget="aurea-header-menu"]')].filter((g) => !g.closest("[inert]"));
      expect(gatilhos.length).toBeGreaterThan(0);
      for (const g of gatilhos) expect(g.closest("header")).toBe(paineis[0].closest("header"));
    });
  }

  it("em toda página, nenhum id de uma cópia parada aparece fora dela", () => {
    const ruins: string[] = [];
    for (const n of readdirSync(site).filter((x) => x.endsWith(".html"))) {
      const html = ler(n);
      if (!html.includes("data-comp-peca") && !html.includes("comp-rel-peca")) continue;
      const d = new DOMParser().parseFromString(html, "text/html");
      const copias = [...d.querySelectorAll("[data-comp-peca], .comp-rel-peca")];
      const deFora = new Set([...d.querySelectorAll("[id]")].filter((e) => !copias.some((c) => c.contains(e))).map((e) => e.id));
      for (const c of copias) for (const e of c.querySelectorAll("[id]")) if (deFora.has(e.id)) ruins.push(`${n}: ${e.id}`);
    }
    expect(ruins).toEqual([]);
  }, 120_000);
});

describe("AUR-036 · cada variante do Playground do Chip tem o tom dela", () => {
  // Desde a leva 8 (item 84), a cor se escreve `tone`: o código leva o `tone` escolhido, e nenhum `variant`.
  it("as formas do chip.html: o código leva o tone escolhido e nenhum variant, e a classe é a dele", () => {
    const d = doc("chip.html");
    const formas = [...d.querySelectorAll("template[data-comp-forma]")] as HTMLTemplateElement[];
    expect(formas.length).toBe(32);
    for (const f of formas) {
      const [variante] = f.dataset.compForma!.split("|");
      expect(f.dataset.codigo, f.dataset.compForma).not.toMatch(/\bvariant=/);
      expect(f.dataset.codigo).toContain(`tone="${variante}"`);
      const selo = f.content.querySelector(".badge")!;
      // A classe do amarelo continua `badge-primary` (as classes não mudam de nome).
      const classe = variante === "brand" ? "primary" : variante;
      if (variante !== "neutral") expect(selo.classList.contains(`badge-${classe}`), f.dataset.compForma).toBe(true);
      else expect([...selo.classList].filter((c) => /^badge-(success|danger|warning|info|primary|running|paused)$/.test(c))).toEqual([]);
    }
  });
});
