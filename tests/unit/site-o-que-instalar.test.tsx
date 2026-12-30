// A PÁGINA DIZ O QUE INSTALAR A MAIS (item 80 da verificação da 1.0, 30/12/2026). Sem o comando, o `pnpm add` sem versão
// trazia o motor do mapa numa versão que a Aurea não aceita, e o mapa não montava. A versão sai do `package.json` do react:
// este teste confere que cada página que importa um motor diz o comando dele, com a faixa de lá.
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";

const RAIZ = join(__dirname, "../..");
const PEERS: Record<string, string> = JSON.parse(readFileSync(join(RAIZ, "packages/react/package.json"), "utf8")).peerDependencies;
const comando = (n: string) => `"${n}@${PEERS[n].split("||").pop()!.trim()}"`;

/** O que cada arquivo do react importa de fora (o motor), sem o React. */
const importa = (arquivo: string) => [...readFileSync(join(RAIZ, "packages/react/src", arquivo), "utf8")
  .matchAll(/(?:from|import\()\s*"((?:@[\w-]+\/)?[\w-]+)(?:\/[^"]*)?"/g)].map(m => m[1]).filter(n => n !== "react" && n !== "react-dom" && n in PEERS);

const PAGINAS: Record<string, string[]> = {
  calendar: ["calendar.tsx"], datepicker: ["calendar.tsx"], chart: ["chart.tsx"], chartlegend: ["chart.tsx"], charttooltip: ["chart.tsx"],
  datagrid: ["data-grid.tsx"], codeeditor: ["code-editor.tsx"], codeblock: ["code-highlight.tsx"], dependencygraph: ["graph.tsx"],
  qrcode: ["qrcode.tsx"],
};

test.each(Object.keys(PAGINAS))("a página %s diz o comando de cada motor, com a versão", pagina => {
  const motores = [...new Set(PAGINAS[pagina].flatMap(importa))];
  expect(motores.length, "o arquivo importa um motor").toBeGreaterThan(0);
  const html = readFileSync(join(RAIZ, `apps/catalog/${pagina}.html`), "utf8").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
  const md = readFileSync(join(RAIZ, `apps/catalog/${pagina}.md`), "utf8");
  for (const n of motores) {
    expect(html, `${pagina}.html: ${n}`).toContain(comando(n));
    expect(md, `${pagina}.md: ${n}`).toContain(comando(n));
  }
});
