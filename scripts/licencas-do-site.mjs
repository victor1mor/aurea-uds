// Aurea — o AVISO DE LICENÇAS DO SITE (item 94 da verificação de prontidão, 30/12/2026).
//
// O site leva código de outras bibliotecas dentro dos arquivos montados (`apps/catalog/assets/*.js`), e as licenças delas
// pedem o aviso junto das cópias. A lista sai DO QUE CADA MONTAGEM JUNTOU: o plugin abaixo anota os pacotes de
// `node_modules` de cada arquivo e regrava `apps/catalog/third-party-licenses.txt`, com o texto de cada licença. As
// fontes e os ícones, que não passam pelo Vite, saem dos arquivos de licença dos pacotes da Aurea que os levam.
//
// Cada montagem grava a sua parte em `apps/catalog/.licencas/` (fora do git), e o arquivo junta todas: depois da última
// do `build:live`, ele está completo. O `montar-site.mjs` o leva para o site com os outros `.txt`.
import {mkdirSync, readdirSync, readFileSync, writeFileSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const catalogo = join(raiz, "apps", "catalog");
const PARTES = join(catalogo, ".licencas");
export const ARQUIVO = join(catalogo, "third-party-licenses.txt");

const ler = (c) => readFileSync(c, "utf8").replace(/\r\n/g, "\n").trim();

/** A pasta do pacote de um módulo (`…/node_modules/@escopo/nome`), ou `null` quando ele não é de fora. */
export function pastaDoPacote(id) {
  const limpo = id.replace(/\\/g, "/").replace(/^\0+/, "").split("?")[0];
  const i = limpo.lastIndexOf("/node_modules/");
  if (i < 0) return null;
  const resto = limpo.slice(i + "/node_modules/".length).split("/");
  const nome = resto[0].startsWith("@") ? `${resto[0]}/${resto[1]}` : resto[0];
  if (!nome || nome.startsWith(".") || nome.startsWith("@aurea-uds/")) return null;
  return `${limpo.slice(0, i)}/node_modules/${nome}`;
}

/** Nome, versão, licença e os textos (LICENSE, NOTICE) de um pacote instalado. */
export function doPacote(pasta) {
  const pj = JSON.parse(readFileSync(join(pasta, "package.json"), "utf8"));
  const textos = readdirSync(pasta).filter((f) => /^(licen[cs]e|copying|notice)(\.|-|$)/i.test(f) && !/\.(js|ts|json)$/i.test(f))
    .sort().map((f) => ler(join(pasta, f)));
  const licenca = typeof pj.license === "string" ? pj.license : (pj.license?.type ?? "see the package");
  const autor = typeof pj.author === "string" ? pj.author : pj.author?.name;
  // Onde está o código-fonte, quando a licença pede que se diga (a EPL-2.0 do elkjs). Nas outras, o endereço que o pacote
  // dá como página oficial, se der: o do repositório pode trazer o nome de quem o hospeda, que a licença não pede.
  const repositorio = typeof pj.repository === "string" ? pj.repository : pj.repository?.url;
  const pedeFonte = /GPL|EPL|MPL|CDDL/.test(licenca);
  const repo = pedeFonte ? repositorio ?? pj.homepage : pj.homepage;
  return {nome: pj.name, versao: pj.version, licenca, autor: textos.length ? undefined : autor, pedeFonte, fonte: repo?.replace(/^git\+/, "").replace(/^git:\/\//, "https://").replace(/\.git$/, ""), texto: textos.join("\n\n")};
}

const CABECA = `Third-party licenses — aureauds.dev

The files of this site include code, fonts and drawings made by others. Each one is listed below with its license.
Aurea itself is licensed under Apache-2.0.`;

/** O texto do arquivo, a partir dos pacotes juntados pelas montagens. */
export function montar(pacotes) {
  const fixos = [
    ["Fonts: Inter, Sora and IBM Plex Mono (SIL Open Font License 1.1)", ler(join(raiz, "packages/fonts/LICENSE"))],
    ["Icons: Phosphor Icons (MIT)", ler(join(raiz, "packages/icons/NOTICE")).replace(/^[\s\S]*?(?=^MIT License$)/m, "")],
    ["GitHub mark", "The GitHub logo is a trademark of GitHub, Inc., used unchanged to link to the repository."],
  ];
  const vistos = new Map();
  for (const p of pacotes) vistos.set(`${p.nome}@${p.versao}`, p);
  const deFora = [...vistos.keys()].sort().map((k) => {
    const p = vistos.get(k);
    const corpo = p.texto || `${p.autor ? `Copyright (c) ${p.autor}. ` : ""}The package declares ${p.licenca} and ships no license file.`;
    return [`${p.nome} ${p.versao} (${p.licenca})`, p.fonte ? `${p.pedeFonte ? "Source" : "Website"}: ${p.fonte}\n\n${corpo}` : corpo];
  });
  return `${CABECA}\n\n${[...fixos, ...deFora].map(([t, c]) => `${"=".repeat(78)}\n${t}\n${"=".repeat(78)}\n\n${c}`).join("\n\n")}\n`;
}

/** Plugin do Vite: anota o que o arquivo montado levou. `extras` são os copiados sem passar pelo grafo (o ELK). */
export function licencasDoSite(montagem, {extras = []} = {}) {
  return {
    name: "aurea-licencas-do-site",
    generateBundle(_opcoes, saida) {
      const pastas = new Set();
      for (const peca of Object.values(saida)) {
        if (peca.type !== "chunk") continue;
        for (const id of peca.moduleIds ?? Object.keys(peca.modules)) { const p = pastaDoPacote(id); if (p) pastas.add(p); }
      }
      for (const id of extras) { const p = pastaDoPacote(id); if (p) pastas.add(p); }
      mkdirSync(PARTES, {recursive: true});
      writeFileSync(join(PARTES, `${montagem}.json`), JSON.stringify([...pastas].sort().map(doPacote)));
      const todos = readdirSync(PARTES).filter((f) => f.endsWith(".json")).flatMap((f) => JSON.parse(readFileSync(join(PARTES, f), "utf8")));
      writeFileSync(ARQUIVO, montar(todos));
    },
  };
}
