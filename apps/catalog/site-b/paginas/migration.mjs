// A PÁGINA "MIGRATION" NO DESENHO B (lote 091, 20/11/2026; a área Migration, decidida pelo Victor em 17/10/2026 "na 1.0",
// com a lista do 1.0-A levantada em 19/11/2026). O texto é o do `content/docs/migration.md`, seção por seção; a página o
// arruma com as peças da Versioning: o palco com as peças que flutuam, os três passos em cartões numerados, a tabela do que
// sai, o bloco de código do `pressed` ao `Toggle`, a nota do amarelo e os nomes antigos que ficam (o visto verde). O
// arranjo está em `site-b/css/migration.css`.
import {ferramentas} from "./_getting-started/comum.mjs";

export default function migration(site, doc) {
  const {h, A} = site;
  const g = ferramentas(site);
  const sec = g.secoes(doc);
  const s = rotulo => sec.por(rotulo);
  const primeiro = (rotulo, tipo) => {
    const b = s(rotulo).blocos.find(x => x.tipo === tipo);
    if (!b) throw new Error(`content/docs/migration.md: a página B procura um "${tipo}" na seção "${rotulo}", e não acha`);
    return b;
  };
  // A primeira letra maiúscula: no .md, o item continua a frase ("the old name of"); no cartão, ela começa sozinha.
  const maiuscula = pecas => pecas[0]?.t ? [{t: pecas[0].t.charAt(0).toUpperCase() + pecas[0].t.slice(1)}, ...pecas.slice(1)] : pecas;
  // O item da lista do .md termina em ";" (a lista continua); no cartão, ele termina em ponto.
  const ponto = pecas => {
    const u = pecas[pecas.length - 1];
    return u?.t?.endsWith(";") ? [...pecas.slice(0, -1), {t: `${u.t.slice(0, -1)}.`}] : pecas;
  };

  // Quantos nomes saem: as linhas da tabela, contadas, e não escritas à mão.
  const quantos = primeiro("What leaves in 0.76.0", "tabela").linhas.length;
  const abertura = g.abertura(doc, [
    g.capsula(g.amarela("0.75 → 0.76"), "mg-peca-versao"),
    g.numerao(String(quantos), "old names", "leave in 0.76"),
    g.cartao([h("span", {key: "k", className: "intro-mini"}, "Works today"),
      h("span", {key: "t", className: "intro-mini intro-forte"}, "Every old name still works up to 0.75.0.")], "gs-coluna mg-peca-hoje"),
    g.capsula(h("span", {className: "gs-mono"}, "pressed → Toggle"))]);

  // OS TRÊS PASSOS: o número grande e o texto, um cartão por passo.
  const passos = g.secao(s("Before you upgrade").id, "Checklist", "Before you upgrade",
    h("div", {className: "intro-grade-3 mg-passos"}, ...primeiro("Before you upgrade", "ol").itens.map((it, n) =>
      h(A.Card, {key: n, className: "mg-passo"},
        h("span", {className: "mg-passo-n", "aria-hidden": "true"}, String(n + 1).padStart(2, "0")),
        h("p", null, ...site.pedacos(it, `pa${n}`))))));

  // AS SEÇÕES, na ordem do `.md`, TODAS. A que tem desenho próprio usa o dela; a que não tem sai com o texto arrumado —
  // a página nunca escolhe quais mostrar (em 30/12/2026, duas seções novas do guia não apareciam: a lista era à mão).
  const DESENHO = {
    "Before you upgrade": () => passos,
    // O QUE SAI: a tabela do .md, na grade do site.
    "What leaves in 0.76.0": sc => g.secao(sc.id, "Removed in 0.76.0", sc.rotulo, ...g.corpo(sc.blocos, {chave: "sa", legenda: sc.rotulo})),
    // DO PRESSED AO TOGGLE: a frase e o bloco de código.
    "From pressed to Toggle": sc => g.secao(sc.id, "Example", sc.rotulo,
      ...g.corpo(sc.blocos, {chave: "tg", arquivos: ["Before: 0.75.0", "After: 0.76.0"]})),
    // A COR DO AMARELO: a nota no fundo do palco.
    "The yellow text color": sc => g.secao(sc.id, "Tokens", sc.rotulo,
      h(A.Card, {variant: "inset", className: "mg-nota"}, ...g.corpo(sc.blocos, {chave: "am"}))),
    // OS NOMES ANTIGOS QUE FICAM: a frase de abertura e um cartão por nome, com o visto verde.
    "Old names that stay": sc => g.secao(sc.id, "Kept", sc.rotulo,
      ...g.corpo(sc.blocos, {chave: "fi", pular: ["ul"]}),
      h("div", {className: "gs-grade-2 mg-itens"}, ...primeiro("Old names that stay", "ul").itens.map((it, n) => h(A.Card, {key: n, className: "mg-item"},
        site.blocoDeTile("check", "green", "mg-item-tile"), h("span", null, ...site.pedacos(ponto(maiuscula(it)), `fi${n}`)))))),
    "After 1.0": sc => g.secao(sc.id, "Versioning", sc.rotulo, ...g.corpo(sc.blocos, {chave: "de"})),
  };
  // A seção sem desenho próprio: a mudança de uma versão leva o número dela no olho, como "Removed in 0.76.0".
  const comum = sc => {
    const versao = /\((\d+\.\d+\.\d+)\)$/.exec(sc.rotulo)?.[1];
    return g.secao(sc.id, versao ? `Changed in ${versao}` : null, sc.rotulo, ...g.corpo(sc.blocos, {chave: sc.id, legenda: sc.rotulo}));
  };

  const node = g.pagina(doc, abertura,
    ...g.corpo(sec.antes, {chave: "a"}),
    ...sec.lista.map(sc => (DESENHO[sc.rotulo] || comum)(sc)));
  const toc = sec.lista.map(sc => ({id: sc.id, label: sc.rotulo, ...(sc.tipo === "h3" ? {sub: true} : {})}));
  return {node, toc};
}
