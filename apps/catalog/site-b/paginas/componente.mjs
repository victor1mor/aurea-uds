// A PÁGINA DE UM COMPONENTE NO SITE B (o molde das ~140 páginas, o desenho `button-*`; 02/11/2026).
//
// O que a página MOSTRA é a peça de verdade (a regra do mapa): o palco de testes desenha a própria peça em cada escolha,
// e os exemplos são as caixas de hoje, vivas (`data-vivo`), com Preview | Code. Por isso esta página parte do
// `site.componentPage` — o mesmo exemplo principal, os mesmos exemplos, o mesmo texto do "Copy Markdown" — e só
// rearruma: a abertura num palco com o palco de testes ao lado; Usage; os exemplos numerados, um `Accordion` cada; a
// Styling Reference em chips que copiam; a API em cartões, com filtro; os relacionados em cartões que sobem; e o
// anterior e o próximo.
//
// Os hooks (a área Hooks) passam por aqui também (a chave "componente"); eles não têm desenho B e continuam como eram.
import {abertura, secao, anteriorProximo, achar, todos, filhos, texto, desenharCopia, isolarIds, porExtenso, dois, exemploPrincipal, cartaoRelacionado} from "./_grupo-1.mjs";

const MATURIDADE = {Stable: "success", Universal: "primary", Ready: "info", Draft: "warning", Deprecated: "danger"};
// Os estados que o palco liga e desliga, quando a ficha tem a prop (na ordem do desenho: loading, disabled, leadingIcon).
const ESTADOS = [["loading", "boolean"], ["disabled", "boolean"], ["invalid", "boolean"], ["leadingIcon", "plus"]];
// Quantas formas o palco desenha, no máximo: cada uma é um `<template>` pronto na página.
const MAX_FORMAS = 256;
const MAX_VARIACOES = 8;
// A caixa de exemplo: a classe `demo` (com ou sem o `demo-stacked` da ADR-0089).
const ehCaixa = e => String(e?.props?.className ?? "").split(" ").includes("demo");
// AS SEÇÕES DE ORIENTAÇÃO da página de peça (o UDS-A5; o Victor, 24/11/2026: *"Sim, os 5"*). Sete seções, na ordem das
// páginas modelo das referências. O TEXTO delas entra depois da 1.0, depois do guia de escrita; até lá a página mostra as
// sete juntas numa caixa só, "Guidance", logo depois do Usage, cada uma com o que vai trazer — a forma escolhida pelo
// Victor na bancada de 28/11/2026 (*"deixa uma caixa so então"*), contra a de cada seção no seu lugar (quatro seções vazias
// antes dos exemplos). `slot` guarda onde cada seção mora quando tiver texto: "antes" (antes dos exemplos), "meio" (depois
// deles), "depois" (depois da API) e "fim" (depois das peças relacionadas). Quem cobra: `tests/unit/site-orientacao.test.tsx`.
export const GUIAS = [
  {id: "anatomy", label: "Anatomy", slot: "antes", about: "The parts, and what each one is called."},
  {id: "when-to-use", label: "When to Use", slot: "antes", about: "The situations it is made for."},
  {id: "when-not-to-use", label: "When Not to Use", slot: "antes", about: "The situations where it is the wrong choice."},
  {id: "alternatives", label: "What to Use Instead", slot: "antes", about: "The component to choose in each of those situations."},
  {id: "content", label: "Content", slot: "meio", about: "The words: labels, help text and error messages."},
  {id: "accessibility", label: "Accessibility", slot: "depois", about: "What a keyboard, a screen reader and high contrast get."},
  {id: "changes", label: "Changes", slot: "fim", about: "What changed, with the date of each version."},
];
const PENDENTE = "planned for after version 1.0";

// QUEM É LARGA NO ALTO DA PÁGINA (o item 37 da verificação de 27/12/2026: a caixa do alto saía vazia, só com um ícone ou
// cortada). A peça que ocupa a largura toda — a barra, o gráfico, a tabela, o campo com os botões dele, a tela — ganha uma
// linha só dela, EMBAIXO do texto; a pequena (botão, selo, chave, campo de data) continua ao lado. A regra é esta lista, e
// só ela. Quem cobra: `tests/visual/site-exemplo-do-alto.spec.ts`.
export const LARGAS = new Set([
  "AppShell", "AspectRatio", "BottomNav", "Chart", "ChartLegend", "ChartTooltip", "CodeBlock", "CodeEditor", "DataGrid",
  "DataState", "DependencyGraph", "Grid", "Header", "LogStream", "MediaPlayer", "MediaPlayerShell", "ModelUsage",
  "MultiCombobox", "NumberField", "Progress", "Section", "Separator", "Sidebar", "Skeleton", "Slider", "Stepper", "Table",
]);
// A peça que é uma TELA (o exemplo monta o próprio documento, `layoutProprio`): o alto mostra a miniatura da moldura do
// Usage, no tamanho de computador dela (largura × altura, em passos de `--space-4`); na coluna estreita, no de celular.
const TELAS = {AppShell: [80, 45], Sidebar: [40, 25]};
// Pequena, mas com a largura em fração da caixa: ganha a largura da coluna e continua ao lado do texto.
const CHEIAS = new Set(["ColorArea"]);
// As que o navegador tem de desenhar: o editor de código e o mapa saem vazios do servidor, e o gráfico pré-desenhado tem a
// legenda na largura fixa da foto (passava da caixa). O alto acende a peça de verdade, pela mesma parte viva do Usage (o
// `live-motores.js`, que a página já carrega: nenhum arquivo a mais). Continua `inert`.
const ACESAS = new Set(["Chart", "ChartLegend", "ChartTooltip", "CodeEditor", "DependencyGraph"]);
// No alto a coluna é mais estreita que os 720 da tabela e da grade: elas encaixam (`fit`, a prop da própria peça), e o
// código ao lado diz o mesmo. Sem isto, a última coluna saía cortada. O `CodeBlock` quebra a linha longa (`wrap`), que no
// celular saía cortada.
const NO_ALTO = {CodeBlock: {wrap: true}, DataGrid: {fit: true}, Table: {fit: true}};

export default function componente(site, f, i) {
  const base = site.componentPage(f, i);
  if (f.kind === "hook") return base;
  const {h, Fragment, A, slug, REPO} = site;
  const raiz = base.node;
  const porId = id => achar(raiz, e => e.props?.id === id && e.type === "section");
  const uso = porId("usage"), exemplosSec = porId("examples");
  const markdown = achar(raiz, e => e.props?.id === "page-markdown");
  // Do Usage de hoje: o bloco do import, a frase do exemplo principal, a caixa principal (`#preview`, viva) e os pontos.
  // O comando do que a peça pede a mais (item 80) vem antes do import.
  const doUso = filhos(uso).slice(1);
  const instalar = doUso.find(e => e.props?.className === "usage-instalar");
  const [codigoDoImport, ...resto] = doUso.filter(e => e !== instalar);
  const frase = resto.find(e => e.type === "p");
  const caixa = resto.find(e => ehCaixa(e));
  const pontos = resto.find(e => e.type === "ul");
  const linhaDoImport = texto(codigoDoImport) || site.importDe(f.name);
  const pacote = (linhaDoImport.match(/from\s+"([^"]+)"/) || [])[1] || "@aurea-uds/react";
  const lede = texto(achar(raiz, e => e.props?.className === "page-lede")) || f.summary;
  const exemplos = filhos(exemplosSec).filter(e => e.props?.className === "example").map(e => {
    const [titulo, ...dentro] = filhos(e);
    return {titulo: texto(titulo), descricao: texto(dentro.find(x => x.type === "p")), caixa: dentro.find(x => ehCaixa(x)), id: e.props.id};
  });

  // ── O PALCO DE TESTES ──
  const previa = achar(caixa, e => e.props?.["data-panel"] === "preview")?.props.dangerouslySetInnerHTML?.__html;
  const palco = palcoDeTestes(site, f, linhaDoImport, previa);

  // ── a abertura ──
  const fonte = f.source?.react ? f.source.react.split("#")[0] : null;
  const plataformas = Object.entries(f.platforms || {}).filter(([, s]) => s && s !== "n-a")
    .map(([p, s]) => h(A.Badge, {key: p, size: "lg", className: "g1-selo-mono"}, `${p === "web" ? "Web" : p === "native" ? "Native" : p}${s === "planned" ? " · planned" : ""}`));
  const cabeca = abertura(site, {
    trilha: ["Components", f.category],
    titulo: f.name, lede, classe: LARGAS.has(f.name) ? "comp-palco comp-palco-larga" : "comp-palco",
    acoes: h(Fragment, null,
      fonte ? h(A.Button, {variant: "tertiary", leadingIcon: "code", href: `${REPO}/blob/main/${fonte}`, ...site.NOVA_ABA}, "Source") : null,
      h(A.Button, {variant: "tertiary", leadingIcon: "paint-brush", href: `${REPO}/blob/main/packages/core/src/aurea.css`, ...site.NOVA_ABA}, "Styles source"),
      site.acoesDaPagina(false, "md")),
    selos: h(Fragment, null,
      h(A.Badge, {size: "lg", tone: MATURIDADE[f.maturity] || "neutral", dot: true, className: "g1-selo-mono"}, f.maturity || "Stable"),
      ...plataformas,
      h(A.Badge, {size: "lg", className: "g1-selo-mono"}, pacote)),
    lado: palco,
  });

  // ── as seções, numeradas na ordem em que aparecem ──
  const secoes = [];
  const num = () => dois(secoes.length + 1);
  // 01 · Usage: o import, a frase do exemplo principal e a caixa dele (viva, com o Code), e os pontos de hoje.
  const descricaoPrincipal = texto(frase);
  // A frase de título é a primeira oração da frase do exemplo principal ("One primary action", no Button), quando ela é
  // curta e é uma frase de verdade; senão, a frase comum.
  const tituloDoUso = (() => {
    const pedaco = descricaoPrincipal.split(/[;.:—]/)[0].trim();
    return pedaco && pedaco.length <= 36 && /^[A-Z]/.test(pedaco) && !/[<>{}()[\]`=\/]/.test(pedaco) ? `${pedaco}.` : "Import it, then use it.";
  })();
  secoes.push({id: "usage", label: "Usage", node: secao(site, "usage", num(), "Usage", tituloDoUso,
    h("div", {className: "comp-uso"}, instalar, codigoDoImport, frase ? h("p", {className: "comp-frase"}, descricaoPrincipal) : null, caixa,
      pontos ? h("ul", {className: "comp-pontos"}, ...filhos(pontos)) : null))});

  // 02 · Guidance: as sete seções de orientação, ainda sem texto, numa caixa só (ver `GUIAS`, acima).
  secoes.push({id: "guidance", label: "Guidance", node: secao(site, "guidance", num(), "Guidance",
    "How to choose it, and how to write for it.",
    h("p", {className: "comp-nota"}, `The sections are in place. The text is ${PENDENTE}.`),
    h("ul", {className: "comp-guia-caixa"}, ...GUIAS.map(g => h(A.Card, {key: g.id, id: g.id, className: "comp-guia-item", render: h("li")},
      h("h3", null, g.label), h("p", null, g.about)))))});

  // 03 · Examples: um `Accordion` por exemplo, numerado, com a frase que corta fechada e abre inteira (o B16); dentro, a
  // caixa de hoje, viva. O primeiro abre.
  if (exemplos.length) secoes.push({id: "examples", label: "Examples", node: secao(site, "examples", num(), "Examples",
    `${porExtenso(exemplos.length)} way${exemplos.length > 1 ? "s" : ""} to use it.`,
    h("div", {className: "comp-exemplos"}, ...exemplos.map((ex, n) => h(A.Accordion, {key: ex.id || n, variant: "surface", indicator: "plus",
      size: "lg", className: "comp-exemplo", id: ex.id, ...(n === 0 ? {defaultValue: [`ex${n}`]} : {}),
      items: [{id: `ex${n}`, title: h("span", {className: "comp-ex-cabeca"},
        h("span", {className: "comp-ex-num", "aria-hidden": "true"}, dois(n + 1)),
        h("span", {className: "comp-ex-texto"}, h("b", null, ex.titulo), ex.descricao ? h("span", {className: "comp-ex-frase"}, ex.descricao) : null)),
      content: h(Fragment, null, h("h3", {className: "sr-only"}, ex.titulo), ex.caixa)}]}))))});

  // 04 · Styling Reference: os nomes que a peça aceita, em chips que copiam (o `data-copiar` do site).
  secoes.push({id: "styling", label: "Styling Reference", node: secao(site, "styling", num(), "Styling Reference", "Every name it answers to.",
    h("p", {className: "comp-nota"}, "Press a chip to copy it."),
    referencia(site, f))});

  // 05 · API Reference: um cartão por prop, com o filtro.
  if (f.props?.length) secoes.push({id: "api", label: "API Reference", node: secao(site, "api", num(), "API Reference", "Props, one card each.",
    api(site, f))});

  // 06 · Related Components: os cartões que sobem, com a peça de verdade, parada.
  const rel = [...new Set(f.related?.components || [])].map(nome => site.fichas.find(x => x.name === nome)).filter(Boolean);
  if (rel.length) secoes.push({id: "related", label: "Related Components", node: secao(site, "related", num(), "Related Components", "Close relatives.",
    h("div", {className: "comp-relacionados"}, ...rel.map(r => cartaoRelacionado(site, r))))});

  const {prev, next} = site.vizinhos("components", `${slug(f.name)}.html`);
  const node = h("div", {className: "g1-b comp-b"},
    cabeca,
    ...secoes.map(s => h(Fragment, {key: s.id}, s.node)),
    anteriorProximo(site, prev, next),
    markdown);
  return {node, toc: secoes.map(({id, label}) => ({id, label}))};
}

// ── o palco de testes ───────────────────────────────────────────────────────────────────────────────────────────────
// A peça do exemplo principal, desenhada em cada combinação de VARIANT, SIZE e STATE que a ficha declara. Cada forma é um
// `<template>` pronto, com o código dela; o script da página (`componente.js`) troca a peça e o código quando a escolha
// muda. Sem script, fica a primeira forma. A peça que não tem o que escolher (ou que o exemplo não desenha sozinho)
// aparece parada, como ela é.
// As peças cujos exemplos só mostram algumas cores: o Playground oferece a escala inteira da ficha.
const PELA_FICHA = new Set(["Badge", "Chip"]);
function palcoDeTestes(site, f, linhaDoImport, previa) {
  const {h, A, Fragment, slug, nativos, paginaNativa} = site;
  const Peca = A[f.name];
  const ex = exemploPrincipal(f.name);
  const nomeDaProp = n => (f.props || []).find(p => p.name === n);
  let arvore = null;
  try { arvore = ex?.render && !ex.embed && !ex.prerender ? ex.render() : null; } catch { arvore = null; }
  const daPeca = Peca && arvore ? todos(arvore, e => e.type === Peca) : [];
  const escolhas = [];
  let formas = [];
  // Como o script monta a chave de uma forma: a variante e o tamanho (escolhidos, ou fixos) e os estados, nessa ordem.
  let ordem = null;
  if (daPeca.length) {
    // VARIANT: as do exemplo principal (com o rótulo de cada uma), ou as da ficha.
    // A escala mora na prop que a ficha diz (`variantProp`, `sizeProp`): o `surface` da `Section`, o `mode` do `AccessGate`.
    // Antes o palco escrevia sempre `variant=` e `size=`, e a `Section` saía com `variant="background"`, que o tipo recusa
    // (AUR-013, a auditoria da Codex, 10/12/2026).
    const pV = f.variantProp || "variant", pT = f.sizeProp || "size";
    const doExemplo = [...new Map(daPeca.filter(e => typeof e.props[pV] === "string").map(e => [e.props[pV], e])).entries()];
    // A escala da ficha sem o nome antigo de uma cor que já está com o novo (item 85: `primary` e `accent` são `brand`).
    const escala = (f.variants || []).filter(v => !((v === "primary" || v === "accent") && f.variants.includes("brand")));
    const pelaFicha = doExemplo.length <= 1 || PELA_FICHA.has(f.name);
    // O `variant` que não é uma cor (o `consent` do `Banner`) continua no Playground, com o código dele.
    const soNoVariant = pelaFicha && f.variantProp === "tone" ? (f.axes?.variant || []).filter(v => !(f.variants || []).includes(v))
      .map(v => [v, {...daPeca[0], props: {...daPeca[0].props, [f.variantProp]: undefined, variant: v}}]) : [];
    const variacoes = nomeDaProp(pV) ? [...(pelaFicha ? escala.map(v => [v, daPeca[0]]) : doExemplo).slice(0, MAX_VARIACOES - soNoVariant.length),
      ...soNoVariant] : [];
    // A variante que vem da FICHA numa peça cujo exemplo fixa outra prop do MESMO eixo (o AUR-036, a reauditoria da Codex de
    // 21/12/2026): o exemplo principal do `Chip` é `<Chip tone="success">`, o `tone` vence o `variant` (a precedência pública
    // do `Badge`), e as oito escolhas do Playground saíam verdes, com o código `tone="success" variant="danger"`. Essa prop
    // (a que guarda um dos valores da própria escala de variantes) sai da forma; a escolhida é a única fonte do tom.
    const doMesmoEixo = !pelaFicha || variacoes.length < 2 ? [] : Object.keys(daPeca[0].props).filter(n => n !== pV && n !== pT
      && typeof daPeca[0].props[n] === "string" && (f.variants || []).includes(daPeca[0].props[n]));
    const semOMesmoEixo = el => doMesmoEixo.length
      ? {...el, props: Object.fromEntries(Object.entries(el.props).filter(([n]) => !doMesmoEixo.includes(n)))} : el;
    const tamanhos = nomeDaProp(pT) ? (f.sizes || []) : [];
    // Só a prop do TIPO certo: o `loading` do `Image` é "lazy" | "eager", não um estado. E só a que existe NA WEB: o
    // `invalid` do `Input` é do nativo ("Native only" na ficha), e na web ele ia para o DOM (AUR-013).
    // Na web, o erro de um campo é o `aria-invalid` do HTML (ADR-0094): quando o `invalid` da ficha é só do nativo, o palco
    // oferece o `aria-invalid` no lugar dele, e o campo fica vermelho como os outros com erro (o lote C da auditoria da
    // Codex, 10/12/2026: o `Input` tinha perdido o estado de erro do Playground).
    let estados = ESTADOS.flatMap(([n, valor]) => { const t = String(nomeDaProp(n)?.type || "");
      if (/^Native only/i.test(String(nomeDaProp(n)?.description || "")))
        return n === "invalid" && /^boolean$/.test(t.trim()) ? [["aria-invalid", "boolean"]] : [];
      return (valor === "boolean" ? /^boolean$/.test(t.trim()) : /Icon/.test(t)) ? [[n, valor]] : []; });
    const conta = () => Math.max(variacoes.length, 1) * Math.max(tamanhos.length, 1) * 2 ** estados.length;
    while (conta() > MAX_FORMAS && estados.length) estados = estados.slice(0, -1);
    const padraoDoTamanho = nomeDaProp(pT)?.default;
    const tamanhoInicial = tamanhos.includes(daPeca[0].props[pT]) ? daPeca[0].props[pT] : tamanhos.includes(padraoDoTamanho) ? padraoDoTamanho : tamanhos[0];
    if (variacoes.length > 1) escolhas.push({id: "variant", rotulo: "Variant", valores: variacoes.map(([v]) => v)});
    if (tamanhos.length > 1) escolhas.push({id: "size", rotulo: "Size", valores: tamanhos, inicial: tamanhoInicial});
    const listaV = variacoes.length ? variacoes : [[null, daPeca[0]]];
    const listaT = tamanhos.length ? tamanhos : [null];
    ordem = {variant: variacoes.length > 1 ? null : listaV[0][0] ?? "", size: tamanhos.length > 1 ? null : listaT[0] ?? "",
      estados: estados.map(([n]) => n)};
    // Cada combinação dos estados é um número: o bit n liga o estado n.
    try {
      for (const [v, daLista] of listaV) for (const t of listaT) for (let bits = 0; bits < 2 ** estados.length; bits++) {
        const el = v != null ? semOMesmoEixo(daLista) : daLista;
        const props = {};
        if (v != null && !soNoVariant.some(([x]) => x === v)) props[pV] = v;
        if (t != null) props[pT] = t;
        // O ramo do tipo que pede uma prop (o cartão `interactive` só existe com `render`, o `brand` com `action`).
        Object.assign(props, RAMOS[f.name]?.[v]?.(site) || {}, NO_ALTO[f.name]);
        estados.forEach(([n, valor], k) => { if (bits & (1 << k)) props[n] = valor === "boolean" ? true : valor; });
        const elemento = site.h(el.type, {...el.props, ...props, key: undefined});
        const chave = [v ?? "", t ?? "", ...estados.map((_, k) => (bits & (1 << k)) ? 1 : 0)].join("|");
        // O arquivo inteiro (AUR-013): o import de cada peça que o código usa, pela porta dela, e a função que devolve.
        const {codigo, usados: todosOsUsados} = codigoDe(f, el, props, site.nomeDoComponente);
        const doReact = todosOsUsados.filter(n => n.startsWith("type ")).map(n => n.slice(5));
        const usados = todosOsUsados.filter(n => !n.startsWith("type "));
        formas.push({chave, html: desenharCopia(site, elemento, `palco-${slug(f.name)}-${formas.length}-`),
          codigo: `${doReact.length ? `import type {${doReact.join(", ")}} from "react";\n` : ""}${site.importsDe(usados, "web", f.name)}\n\nexport function Example() {\n  return ${codigo.includes("\n")
            ? `(\n    ${codigo.replace(/\n/g, "\n    ")}\n  )` : codigo};\n}`});
      }
    } catch { formas = []; }
    if (formas.length) {
      const inicial = [variacoes[0]?.[0] ?? "", tamanhoInicial ?? "", ...estados.map(() => 0)].join("|");
      formas.sort((a, b) => (b.chave === inicial) - (a.chave === inicial));
      for (const [n] of estados) escolhas.push({id: n, rotulo: n, estado: true});
    }
  }
  // Sem formas: a peça do exemplo principal, parada (o vivo dela está no Usage).
  const parada = !formas.length ? pecaParada(site, f, ex, arvore, previa) : null;
  const acesa = ACESAS.has(f.name) && !formas.length;
  // A peça do palco é uma CÓPIA da do Usage, e fica parada (`inert`): sem isso o leitor de tela ouviria duas vezes a mesma
  // região, o mesmo nome (o axe pegou na `Table`). A viva, com o código inteiro, está no Usage, logo abaixo. Sem formas, o
  // código é só o import (um gatilho de janela parado aqui, com o código da janela, pareceria quebrado).
  const codigoInicial = formas[0]?.codigo ?? linhaDoImport;
  const temNativo = nativos.includes(f.name);
  const chave = h(A.SegmentedControl, {label: "Playground platform", size: "lg", selectedStyle: "emphasis", value: "web",
    items: [{value: "web", label: "Web", href: `./${slug(f.name)}.html`},
      ...(temNativo ? [{value: "native", label: "Native", href: `./${paginaNativa(f.name)}`}] : [])]});
  const estados = escolhas.filter(e => e.estado);
  return h(A.Card, {className: "comp-teste", role: "region", "aria-label": "Playground", "data-comp-palco": formas.length ? "" : undefined},
    h("div", {className: "comp-teste-topo"}, h("h2", {className: "comp-rotulo"}, "Playground"), chave),
    h("div", {className: "comp-teste-peca"},
      h("div", {className: CHEIAS.has(f.name) ? "comp-teste-boia comp-teste-cheia" : "comp-teste-boia", "data-comp-peca": "", inert: true,
        // O `:alto` separa o nome do da caixa do Usage (o mesmo exemplo): a parte viva usa o nome como chave da lista
        // dela, e duas chaves iguais o React não garante.
        ...(acesa ? {"data-vivo": `${f.name}:0:alto`, "data-vivo-motor": ""} : {}),
        ...(formas[0] ? {dangerouslySetInnerHTML: {__html: formas[0].html}} : parada ? {dangerouslySetInnerHTML: {__html: parada}} : {})},
        formas[0] || parada ? undefined : h(A.Icon, {name: f.icon || "cube", size: "xl"}))),
    formas.length ? null : h(A.Link, {href: "#usage", className: "comp-teste-ir"}, "Try it live in Usage", h(A.Icon, {name: "arrow-down", size: "sm"})),
    ...escolhas.filter(e => !e.estado).map(e => h("div", {key: e.id, className: "comp-escolha", "data-comp-escolha": e.id, "data-g1-escolha": ""},
      h("span", {className: "comp-rotulo", "aria-hidden": "true"}, e.rotulo),
      h(A.SegmentedControl, {label: e.rotulo, size: "lg", wrap: true, selectedStyle: "emphasis", value: e.inicial ?? e.valores[0],
        items: e.valores.map(v => ({value: v, label: v}))}))),
    estados.length ? h("div", {className: "comp-escolha"},
      h("span", {className: "comp-rotulo", "aria-hidden": "true"}, "State"),
      h("div", {className: "comp-estados", role: "group", "aria-label": "State"},
        ...estados.map(e => h(A.Checkbox, {key: e.id, variant: "pill", label: e.rotulo, "data-comp-estado": e.id})))) : null,
    h(A.CodeBlock, {language: "tsx", copyable: true, filename: `${f.name}.tsx`, className: "comp-teste-codigo"}, codigoInicial),
    formas.length ? h(Fragment, null, ...formas.map(fm => h("template", {key: fm.chave, "data-comp-forma": fm.chave, "data-codigo": fm.codigo,
      dangerouslySetInnerHTML: {__html: fm.html}}))) : null,
    formas.length ? h("script", {type: "application/json", "data-comp-ordem": "",
      dangerouslySetInnerHTML: {__html: JSON.stringify(ordem).replace(/</g, "\\u003c")}}) : null);
}

// A PEÇA PARADA de quem não tem o que escolher, por onde o exemplo principal nasce (item 37: antes, o exemplo vivo e o
// pré-desenhado caíam no ícone). A tela inteira (AppShell, Sidebar): a moldura do Usage em miniatura. O pré-desenhado (os
// gráficos): o desenho que o Usage mostra, com os `id` próprios. O resto: o exemplo desenhado aqui.
function pecaParada(site, f, ex, arvore, previa) {
  const prefixo = `palco-${site.slug(f.name)}-`;
  try {
    if (ex?.embed && ex.layoutProprio) {
      const src = previa?.match(/\ssrc="([^"]+)"/)?.[1];
      const [largura, altura] = TELAS[f.name] ?? [40, 25];
      return src ? `<div class="comp-teste-janela" style="--janela-largura:${largura};--janela-altura:${altura}">`
        + `<div class="comp-teste-quadro"><iframe class="comp-teste-moldura" src="${src}" title="${f.name} miniature" tabindex="-1"></iframe></div></div>` : null;
    }
    if (ex?.prerender) return previa ? copiaDoDesenho(previa, prefixo) : null;
    const elemento = arvore ?? (ex?.render ? ex.render() : null);
    return elemento ? desenharCopia(site, comProps(site, elemento, f.name, NO_ALTO[f.name]), prefixo) : null;
  } catch { return null; }
}
// A árvore do exemplo com as props a mais na peça, onde quer que ela esteja dentro. Pela função com o nome da peça, e não
// por `site.A`: a `DataGrid` sai por uma porta própria do pacote.
function comProps(site, el, nome, props) {
  if (!props || el == null || typeof el !== "object") return el;
  if (Array.isArray(el)) return el.map(x => comProps(site, x, nome, props));
  const c = el.props?.children;
  const dentro = c === undefined ? [] : [comProps(site, c, nome, props)];
  return site.h(el.type, {...el.props, ...(el.type?.name === nome ? props : {}), key: el.key ?? undefined}, ...dentro);
}
// Os `id` do desenho do gráfico com o prefixo do alto, também onde o SVG os chama por `url(#…)` (o recorte e o degradê).
function copiaDoDesenho(html, prefixo) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  return isolarIds(ids.reduce((s, id) => s.split(`url(#${id})`).join(`url(#${prefixo}${id})`), html), prefixo);
}

// O código de uma forma, como o consumidor escreveria: TODAS as props do exemplo e as escolhidas; o padrão da ficha não se
// escreve (a não ser a variante, como no desenho).
//
// AUR-013 (a auditoria da Codex, 10/12/2026): antes só saíam as props simples (texto, número, `true`); a lista (`items`), o
// objeto, a peça (`trigger={<Button>}`), a função e o filho que é peça sumiam, e o código que o Copy entregava não compilava
// (79 de 734 formas: `items` faltando, texto onde a peça exige um elemento). Agora o valor inteiro vira código: a peça vira
// JSX pelo nome que o pacote exporta, a lista e o objeto viram literal, o `on…` vira `() => {}`. O que não tem como virar
// código (uma peça interna do site) vira uma variável com o nome da prop — o dado do app, declarado como contexto.
export function codigoDe(f, el, escolhidas, nomeDe) {
  // A variante (a prop dela) sempre se escreve, como no desenho; o resto, só quando foge do padrão.
  const padrao = Object.fromEntries((f.props || []).filter(p => p.name !== (f.variantProp || "variant")).map(p => [p.name, p.default]));
  const props = {...el.props, ...escolhidas};
  const usados = new Set([f.name]);
  const codigo = elementoEmJsx(f.name, props, padrao, nomeDe, usados, 0);
  return {codigo, usados: [...usados]};
}
const IDENT = /^[A-Za-z_$][\w$]*$/;
const recuo = n => "  ".repeat(n);
// Um valor qualquer como expressão de código. `null` quando não dá (a peça interna do site, um símbolo).
function valorEmCodigo(v, nomeDe, usados, nivel) {
  if (v === null) return "null";
  if (v === undefined) return "undefined";
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (typeof v === "function") return null;
  if (Array.isArray(v)) {
    const partes = v.map(x => valorEmCodigo(x, nomeDe, usados, nivel + 1));
    if (partes.some(x => x == null)) return null;
    const curto = `[${partes.join(", ")}]`;
    return curto.length <= 72 && !curto.includes("\n") ? curto : `[\n${partes.map(x => recuo(nivel + 1) + x).join(",\n")},\n${recuo(nivel)}]`;
  }
  if (typeof v === "object" && v.$$typeof) {
    const nome = typeof v.type === "string" ? v.type : nomeDe(v.type);
    if (!nome) return null;
    return elementoEmJsx(nome, v.props || {}, {}, nomeDe, usados, nivel);
  }
  if (typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype) {
    const partes = [];
    for (const [k, x] of Object.entries(v)) {
      if (x === undefined) continue;
      const c = typeof x === "function" ? (/^on[A-Z]/.test(k) ? "() => {}" : null) : valorEmCodigo(x, nomeDe, usados, nivel + 1);
      if (c == null) return null;
      partes.push(`${IDENT.test(k) ? k : JSON.stringify(k)}: ${c}`);
    }
    const curto = `{${partes.join(", ")}}`;
    return curto.length <= 72 && !curto.includes("\n") ? curto : `{\n${partes.map(x => recuo(nivel + 1) + x).join(",\n")},\n${recuo(nivel)}}`;
  }
  return null;
}
function elementoEmJsx(nome, props, padrao, nomeDe, usados, nivel) {
  if (/^[A-Z]/.test(nome)) usados.add(nome.split(".")[0]);
  const attrs = [];
  for (const [k, v] of Object.entries(props)) {
    if (k === "children" || k === "key" || k === "ref" || v === undefined) continue;
    if (padrao[k] != null && String(v) === String(padrao[k])) continue;
    if (v === true) { attrs.push(k); continue; }
    if (typeof v === "string" && !/["\n{}<>]/.test(v)) { attrs.push(`${k}="${v}"`); continue; }
    if (typeof v === "function") { attrs.push(`${k}={${/^on[A-Z]/.test(k) ? "() => {}" : k}}`); continue; }
    const c = valorEmCodigo(v, nomeDe, usados, nivel + 1);
    // O `style` com variável CSS (`--carousel-slide`) só compila com `as CSSProperties` (o tipo do React não conhece o nome).
    if (k === "style" && c && v && typeof v === "object" && Object.keys(v).some(n => n.startsWith("--"))) { usados.add("type CSSProperties"); attrs.push(`${k}={${c} as CSSProperties}`); continue; }
    attrs.push(`${k}={${c ?? k}}`);
  }
  const filhos = [props.children].flat(Infinity).filter(c => c != null && c !== false && c !== true && c !== "");
  const dentro = filhos.map(c => typeof c === "string" || typeof c === "number" ? (/[{}<>]/.test(String(c)) ? `{${JSON.stringify(String(c))}}` : String(c))
    : (valorEmCodigo(c, nomeDe, usados, nivel + 1) ?? "{children}"));
  const abre = attrs.join(" ");
  const longo = abre.length > 60 || abre.includes("\n");
  const cabeca = longo ? `<${nome}\n${attrs.map(a => recuo(nivel + 1) + a).join("\n")}\n${recuo(nivel)}` : `<${nome}${abre ? " " + abre : ""}`;
  if (!dentro.length) return `${cabeca}${longo ? "" : " "}/>`;
  const curto = dentro.every(d => !d.includes("\n")) && dentro.join("").length <= 48 && !longo;
  return curto ? `${cabeca}>${dentro.join("")}</${nome}>`
    : `${cabeca}>\n${dentro.map(d => recuo(nivel + 1) + d).join("\n")}\n${recuo(nivel)}</${nome}>`;
}

// ── a Styling Reference: cada grupo de nomes, em chips que copiam ──
const MAX_TOKENS = 12;
// As props que um ramo do tipo exige e o exemplo principal não traz: o `Card variant="interactive"` só compila com
// `render` (a peça que navega), o `brand` com `action` (AUR-013). O palco desenha e escreve a forma com elas.
const RAMOS = {
  // O `mode="disable"` do `AccessGate` só existe com `reason` (a dica que diz por que está desligado).
  AccessGate: {disable: () => ({reason: "Only editors can publish."})},
  Card: {
    interactive: ({h}) => ({render: h("a", {href: "#"})}),
    brand: ({h, A}) => ({action: h(A.Button, null, "Get started")}),
  },
};
function referencia(site, f) {
  const {h, Fragment, A} = site;
  const cap = k => k[0].toUpperCase() + k.slice(1);
  const grupos = [["Variants", f.variants], ["Sizes", f.sizes],
    ...Object.entries(f.axes || {}).map(([k, v]) => [cap(k), v]),
    ...(f.responsive?.length ? [["Responsive", f.responsive.map(p => `${p}={{base, viewport|container}}`)]] : []),
    ["States", f.states],
    ["A11y", [f.a11y?.role ? `role="${f.a11y.role}"` : "native semantics", ...(f.a11y?.keyboard || [])]],
    ["Tokens", f.tokens]].filter(([, v]) => v?.length);
  const chip = (t, mais) => h("button", {key: t, type: "button", className: "comp-chip", "data-copiar": t, "aria-label": `Copy ${t}`,
    "data-mais": mais ? "" : undefined, hidden: mais || undefined}, t);
  return h("dl", {className: "comp-chips"}, ...grupos.map(([rotulo, valores]) => h(Fragment, {key: rotulo},
    h("dt", null, rotulo),
    h("dd", null, ...valores.map((v, n) => chip(v, rotulo === "Tokens" && n >= MAX_TOKENS)),
      rotulo === "Tokens" && valores.length > MAX_TOKENS ? h(A.Button, {variant: "ghost", size: "md", type: "button", className: "comp-chips-mais",
        "data-comp-tokens": "", "aria-expanded": "false", "data-rotulo": `Show all ${valores.length}`}, `Show all ${valores.length}`) : null))));
}

// ── a API: um cartão por prop, com o filtro ──
function api(site, f) {
  const {h, A} = site;
  const frase = (t, k) => { try { return site.linhaMd(t, k); } catch { return [t]; } };
  return h("div", {className: "comp-api", "data-comp-api": ""},
    h(A.SearchField, {className: "comp-api-filtro", "aria-label": "Filter props", placeholder: `Filter ${f.props.length} props`,
      autoComplete: "off", "data-comp-api-filtro": ""}),
    h("div", {className: "comp-props"}, ...f.props.map((p, n) => {
      const descricao = String(p.description || "");
      const [primeira, ...demais] = descricao.split(/(?<=\.)\s/);
      const longa = demais.length > 0;
      const tipos = String(p.type || "").split(/\s\|\s/).filter(Boolean);
      return h(A.Card, {key: p.name, className: "comp-prop", "data-comp-prop": p.name.toLowerCase()},
        h("div", {className: "comp-prop-nome"}, h("code", null, p.name),
          p.default ? h("span", {className: "comp-prop-padrao"}, `default · ${p.default}`) : null),
        h("div", {className: "comp-prop-corpo"},
          h("div", {className: "comp-prop-tipos"}, ...tipos.map((t, k) => h("code", {key: k}, t))),
          h("p", {className: "comp-prop-texto"},
            ...frase(primeira, `p${n}a`),
            longa ? h("span", {className: "comp-prop-resto", id: `prop-${p.name.replace(/[^a-z0-9]+/gi, "-")}-mais`}, " ", ...frase(demais.join(" "), `p${n}b`)) : null,
            longa ? h(A.Button, {variant: "link-primary", size: "md", type: "button", className: "comp-prop-mais", "aria-expanded": "false",
              "aria-controls": `prop-${p.name.replace(/[^a-z0-9]+/gi, "-")}-mais`, "data-comp-mais": ""}, "More") : null)));
    })),
    h("p", {className: "comp-nota", "data-comp-api-vazio": "", hidden: true}, "No prop with that name."));
}
