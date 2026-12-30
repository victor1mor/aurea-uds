// O SITE COMPRIMIDO (lote 112, 27/11/2026; as páginas, item 52, 30/12/2026). O `no-transform` impede a Cloudflare de comprimir, e
// o site inteiro saía sem compressão (medido em aureauds.dev: a folha com 1,44 MB, a página do `Button` com 467 KB). Ele ficou um
// tempo só nas páginas, para barrar o script de estatística que ela injetava; quem o barra agora é a política de segurança.
//
// O servidor dos testes não lê o `_headers`. Aqui ele é aplicado como a documentação dos Workers descreve: as regras na
// ordem do arquivo, toda regra cujo caminho casa soma os cabeçalhos dela (o mesmo nome se junta com vírgula), e
// `! Nome` solta o que as regras de CIMA já puseram.
import {describe, expect, it} from "vitest";
// @ts-expect-error — módulo .mjs sem tipos
import {cabecalhos} from "../../scripts/montar-site.mjs";

function aplicar(arquivo: string, caminho: string): Record<string, string> {
  const regras: {padrao: string; linhas: string[]}[] = [];
  for (const l of arquivo.split("\n")) {
    if (!l.trim()) continue;
    if (!/^\s/.test(l)) regras.push({padrao: l.trim(), linhas: []});
    else regras.at(-1)!.linhas.push(l.trim());
  }
  const casa = (p: string) => new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace("*", ".*") + "$").test(caminho);
  const h: Record<string, string> = {};
  for (const r of regras.filter((r) => casa(r.padrao))) {
    for (const l of r.linhas) {
      if (l.startsWith("! ")) { delete h[l.slice(2).toLowerCase()]; continue; }
      const i = l.indexOf(":");
      const nome = l.slice(0, i).trim().toLowerCase(), valor = l.slice(i + 1).trim();
      h[nome] = h[nome] ? `${h[nome]}, ${valor}` : valor;
    }
  }
  return h;
}

describe("o _headers do site", () => {
  const arquivo: string = cabecalhos(["x"]);

  it("nada no site impede a compressão, e há um Cache-Control só", () => {
    for (const p of ["/", "/button", "/embeds/sidebar.html", "/llms.txt", "/assets/catalog.css", "/assets/live.js", "/assets/logo/aurea.svg"]) {
      expect(aplicar(arquivo, p)["cache-control"]).toBe("public, max-age=0, must-revalidate");
    }
  });

  it("script de fora não roda em página nenhuma (era o que o no-transform barrava)", () => {
    const script = aplicar(arquivo, "/button")["content-security-policy"].split("; ").find((x) => x.startsWith("script-src"));
    expect(script).toBe("script-src 'self' 'sha256-x'");
  });

  it("os cabeçalhos de segurança continuam em todo arquivo", () => {
    const h = aplicar(arquivo, "/assets/catalog.css");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["content-security-policy"]).toContain("default-src 'self'");
  });
});
