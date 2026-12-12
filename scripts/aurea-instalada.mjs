// O SITE MONTADO DOS PACOTES (AUR-016, a auditoria da Codex, 10/12/2026).
//
// Sem nada, a montagem do site lê a Aurea do próprio checkout (`packages/<pacote>/…`), como sempre. Com a variável
// `AUREA_SITE_PACOTES=<pasta>`, ela lê a Aurea de uma INSTALAÇÃO: `<pasta>/node_modules/@aurea-uds/<pacote>/…`, feita
// dos tarballs candidatos ou dos pacotes publicados no npm (`scripts/site-do-pacote.mjs` prepara a pasta).
//
// O desvio é um só, nos três caminhos por onde a montagem chega à Aurea:
//   1. o import, no Node (o `build-catalog.mjs`, o conteúdo das páginas): o gancho `ganchoDoNode()`, registrado por
//      `scripts/aurea-instalada-registro.mjs` (`node --import`);
//   2. o import, no Vite (as partes vivas e o desenho do nativo): o plugin `aureaInstalada()`;
//   3. a leitura de arquivo (o CSS, as fontes, o sprite, a superfície do nativo): `daAurea(pacote, …partes)`.
// Em todos, um caminho de `packages/<pacote>/` vira o mesmo caminho dentro do pacote instalado — e, se o pacote não
// tem o arquivo, a montagem PARA: o site leria algo que quem instala não recebe.
//
// AS DEPENDÊNCIAS DE FORA (o React, a Base UI, o `recharts`…) continuam as do `pnpm-lock.yaml`: o import de um nome de
// fora, de dentro do pacote instalado, se resolve como se o arquivo estivesse em `packages/<pacote>/`. Só a Aurea muda de
// origem; o resto é o que a CI testa. (Com duas cópias do React, a montagem quebraria; com outra Base UI, o site sairia
// diferente sem que a Aurea mudasse.)
//
// O que NÃO vem do pacote, de propósito: a documentação (`packages/contracts/registry/`, que não é publicada — é fonte do
// site, como `apps/catalog/content/`) e os links "ver a fonte no GitHub".
import {existsSync, realpathSync} from "node:fs";
import {dirname, join, resolve, sep} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const PACOTES = ["contracts", "core", "fonts", "icons", "native", "react", "tokens"];

/** A pasta da instalação (a que tem `node_modules/@aurea-uds/`), ou `null` no modo de sempre (o checkout). */
export function instalacao() {
  const v = process.env.AUREA_SITE_PACOTES;
  return v ? resolve(v) : null;
}

// No Windows o mesmo caminho chega com letras de tamanho diferente (`C:` e `c:`): a comparação é sem caixa ali.
const WIN = process.platform === "win32";
const chave = (p) => (WIN ? p.toLowerCase() : p);
const real = (p) => { try { return realpathSync.native(p); } catch { return p; } };
const comBarra = (p) => (p.endsWith(sep) ? p : p + sep);

/** O pacote e o resto do caminho, se `arquivo` mora em `packages/<pacote>/` do checkout. */
function noCheckout(arquivo) {
  const base = comBarra(join(real(RAIZ), "packages"));
  if (!chave(arquivo).startsWith(chave(base))) return null;
  const [pacote, ...resto] = arquivo.slice(base.length).split(sep);
  return PACOTES.includes(pacote) && resto.length && resto[0] !== "node_modules" ? {pacote, resto: resto.join(sep)} : null;
}
/** O pacote e o resto do caminho, se `arquivo` mora no pacote instalado. */
function naInstalacao(arquivo, inst) {
  const base = comBarra(join(real(inst), "node_modules", "@aurea-uds"));
  if (!chave(arquivo).startsWith(chave(base))) return null;
  const [pacote, ...resto] = arquivo.slice(base.length).split(sep);
  return PACOTES.includes(pacote) && resto.length ? {pacote, resto: resto.join(sep)} : null;
}

/** As leituras que passaram pelo desvio, contadas (o arquivo de prova diz quantas, e de que pacote). */
export const LIDOS = new Map();
const conta = (pacote) => LIDOS.set(pacote, (LIDOS.get(pacote) || 0) + 1);

/** O caminho de um arquivo da Aurea: no checkout ou, com a instalação, no pacote instalado. */
export function daAurea(pacote, ...partes) {
  const inst = instalacao();
  if (!inst) return join(RAIZ, "packages", pacote, ...partes);
  const alvo = join(inst, "node_modules", "@aurea-uds", pacote, ...partes);
  if (!existsSync(alvo)) throw new Error(`o site lê ${join("packages", pacote, ...partes)}, e o pacote @aurea-uds/${pacote} instalado não tem esse arquivo`);
  conta(pacote);
  return alvo;
}

/** O mesmo, para as funções que recebem a raiz (as travas as chamam com outra cópia): só a raiz DESTE checkout desvia. */
export function doPacote(raiz, pacote, ...partes) {
  return instalacao() && chave(resolve(raiz)) === chave(RAIZ) ? daAurea(pacote, ...partes) : join(raiz, "packages", pacote, ...partes);
}

/** O caminho do checkout trocado pelo do pacote instalado (ou `null` se não é da Aurea). Para se o pacote não tem. */
export function paraAInstalacao(arquivo, inst = instalacao()) {
  if (!inst) return null;
  const c = noCheckout(arquivo);
  if (!c) return null;
  const alvo = join(real(inst), "node_modules", "@aurea-uds", c.pacote, c.resto);
  if (!existsSync(alvo)) throw new Error(`o site importa ${join("packages", c.pacote, c.resto)}, e o pacote @aurea-uds/${c.pacote} instalado não tem esse arquivo`);
  conta(c.pacote);
  return alvo;
}
/** O inverso: de onde o arquivo do pacote instalado resolveria um nome de fora, se estivesse no checkout. */
export function paraOCheckout(arquivo, inst = instalacao()) {
  if (!inst) return null;
  const c = naInstalacao(arquivo, inst);
  return c ? join(real(RAIZ), "packages", c.pacote, c.resto) : null;
}

const barras = (p) => p.replace(/\\/g, "/");
/** O caminho que um import relativo (ou absoluto) aponta, trocado JÁ pelo do pacote — antes de procurar o arquivo: com o
 *  checkout sem `dist/`, procurar primeiro falharia (e é assim que a prova de que o site não lê o checkout é feita). */
function direto(fonte, importador, inst) {
  let alvo = null;
  if (fonte.startsWith("file:")) alvo = fileURLToPath(fonte.split("?")[0]);
  else if (/^\.{1,2}\//.test(fonte)) alvo = resolve(dirname(importador), fonte.split("?")[0]);
  else if (/^([a-zA-Z]:)?[\\/]/.test(fonte)) alvo = resolve(fonte.split("?")[0]);
  return alvo ? paraAInstalacao(alvo, inst) : null;
}
const nomeDeFora = (s) => !/^(\.{1,2}\/|\/|[a-zA-Z]:[\\/]|node:|file:|data:|\0)/.test(s) && !s.startsWith("@aurea-uds/") && !s.startsWith("virtual:");

/** O gancho de resolução do Node (`module.registerHooks`, síncrono, na mesma linha de execução). */
export function ganchoDoNode() {
  const inst = instalacao();
  return {
    resolve(espec, ctx, proximo) {
      if (!inst) return proximo(espec, ctx);
      if (ctx.parentURL?.startsWith("file:") && nomeDeFora(espec)) {
        const doCheckout = paraOCheckout(fileURLToPath(ctx.parentURL), inst);
        if (doCheckout) return proximo(espec, {...ctx, parentURL: pathToFileURL(doCheckout).href});
      }
      if (ctx.parentURL?.startsWith("file:") || espec.startsWith("file:")) {
        const alvo = direto(espec, ctx.parentURL?.startsWith("file:") ? fileURLToPath(ctx.parentURL) : RAIZ, inst);
        if (alvo) return proximo(pathToFileURL(alvo).href, ctx);
      }
      const r = proximo(espec, ctx);
      if (r.url?.startsWith("file:")) {
        const alvo = paraAInstalacao(fileURLToPath(r.url), inst);
        if (alvo) return {...r, url: pathToFileURL(alvo).href};
      }
      return r;
    },
  };
}

/** O plugin do Vite: o mesmo desvio, para as partes vivas e o desenho do nativo. Sem a instalação, não faz nada. */
export function aureaInstalada() {
  const inst = instalacao();
  return {
    name: "aurea-instalada",
    enforce: "pre",
    async resolveId(fonte, importador, opcoes) {
      if (!inst || !importador || importador.startsWith("\0")) return null;
      // O Vite escreve o caminho com "/" também no Windows; a comparação é com o caminho do sistema.
      const imp = resolve(importador.split("?")[0]);
      if (nomeDeFora(fonte)) {
        const doCheckout = paraOCheckout(imp, inst);
        if (doCheckout) return this.resolve(fonte, barras(doCheckout), {...opcoes, skipSelf: true});
      }
      // O caminho trocado volta a passar pelo resolvedor do Vite: só ele anota o `package.json` do arquivo (o
      // `"type": "module"`), e sem isso o empacotador muda a ponte com os módulos CommonJS (`__toESM(m)` em vez de
      // `__toESM(m, 1)`, medido no `live-motores.js`, no import do `elkjs`).
      const ja = direto(fonte, imp, inst);
      if (ja) return this.resolve(barras(ja), importador, {...opcoes, skipSelf: true});
      const r = await this.resolve(fonte, importador, {...opcoes, skipSelf: true});
      if (r && !r.external && !r.id.startsWith("\0") && /^([a-zA-Z]:)?[\\/]/.test(r.id)) {
        const [arquivo, ...q] = r.id.split("?");
        const alvo = paraAInstalacao(resolve(arquivo), inst);
        if (alvo) return this.resolve(barras(alvo) + (q.length ? "?" + q.join("?") : ""), importador, {...opcoes, skipSelf: true});
      }
      return r;
    },
  };
}
