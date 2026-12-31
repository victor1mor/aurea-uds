// A PÁGINA "TOKENS" NO DESENHO B (aprovado em 26/10/2026; o mapa em `bancada-site-b/mapa/grupo-2.md`, "tokens").
// O palco; a barra das ferramentas (achar um token, e os valores do escuro ou do claro); e dez partes — os papéis de cor, as
// escalas de estado, as marcas, os raios, o espaço, as letras, as alturas por densidade, o movimento, as sombras e os
// números. Cada amostra é um botão que copia o `var(--nome)`. O VALOR de cada token é lido do CSS na hora (o `tokens.js`),
// e não escrito aqui: assim ele é sempre o que a página está usando, no tema escolhido em "Values for".
const COR = ["background", "foreground", "card", "secondary", "muted-foreground", "primary", "primary-foreground", "link",
  "destructive", "destructive-foreground", "border", "brand-yellow-ink"];
// As cores de estado que o CSS usa: o fundo cheio e o `-400` (a letra, o ícone e a barra). Os passos 500, 700 e 800 da
// escala ninguém lê; eles aparecem só na lista completa, no fim (item 90).
const ESTADOS = ["success", "success-400", "warning", "warning-400", "destructive", "danger-400", "info", "info-400"];
const RAIOS = ["xs", "sm", "md", "lg", "card", "sheet", "control"];
const ESPACO = ["05", "1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "16", "20", "24"];
const LETRAS = ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"];
const FONTES = ["ui", "heading", "code"];
const ALTURAS = ["control-h-xs", "control-h-sm", "control-h-md", "control-h-lg", "control-h-xl"];
const TOQUE = ["touch-control-h-sm", "touch-control-h-md", "touch-control-h-lg", "row-h", "card-pad", "section-gap"];
const TEMPOS = ["duration-fast", "duration-base", "duration-slow"];
const CURVAS = ["ease-standard", "ease-emphasized"];
const SOMBRAS = ["shadow-sm", "shadow-md", "shadow-lg"];
const CAMADAS = ["z-base", "z-sticky", "z-dropdown", "z-drawer", "z-modal", "z-toast"];
const PESOS = [["regular", 400], ["medium", 500], ["semibold", 600], ["bold", 700], ["extrabold", 800]];
const LINHAS = ["leading-tight", "leading-normal", "leading-relaxed", "opacity-disabled"];

// TODOS OS NOMES (item 90): o CSS que o pacote publica é a lista, cada `--nome` que ele declara. Dark e Light são os da
// marca padrão; o que só a densidade ou só algumas marcas declaram diz isso na última coluna.
const todosOsTokens = css => {
  const blocos = [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]*)\{([^{}]*)\}/g)].map(([, sel, corpo]) => ({sel: sel.trim(),
    decl: new Map([...corpo.matchAll(/--([\w-]+)\s*:\s*([^;]+?)\s*(?=;|$)/g)].map(m => [m[1], m[2]]))}));
  const de = sel => blocos.find(b => b.sel === sel)?.decl || new Map();
  const raiz = de(":root"), escuro = de('[data-theme="dark"]'), claro = de('[data-theme="light"]');
  const densidades = ["compact", "comfortable", "spacious"].map(d => [d, de(`[data-density="${d}"]`)]);
  const marcas = blocos.map(b => ({id: /^\[data-brand="(\w+)"\]\[data-theme="(dark|light)"\]/.exec(b.sel), decl: b.decl}))
    .filter(b => b.id).map(b => ({marca: b.id[1], tema: b.id[2], decl: b.decl}));
  const curto = v => v.replace(/linear\([^)]*\)/g, "linear(…)");
  const nomes = [...new Set(blocos.flatMap(b => [...b.decl.keys()]))];
  return nomes.map(n => {
    const dens = densidades.filter(([, d]) => d.has(n));
    if (dens.length) { const v = dens.map(([d, m]) => `${d} ${m.get(n)}`).join(" · "); return {n, escuro: v, claro: v, so: "density"}; }
    if (raiz.has(n) || escuro.has(n) || claro.has(n))
      return {n, escuro: curto(escuro.get(n) ?? raiz.get(n) ?? ""), claro: curto(claro.get(n) ?? raiz.get(n) ?? ""), so: ""};
    const donas = [...new Set(marcas.filter(m => m.decl.has(n)).map(m => m.marca))];
    const valor = tema => {
      const v = [...new Set(marcas.filter(m => m.tema === tema && m.decl.has(n)).map(m => curto(m.decl.get(n))))];
      return v.length === 1 ? v[0] : "one per brand";
    };
    return {n, escuro: valor("dark"), claro: valor("light"),
      so: donas.length > 4 ? `${donas.length} brands` : donas.map(m => m[0].toUpperCase() + m.slice(1)).join(", ")};
  });
};

// Conta as folhas do arquivo de tokens (cada uma tem `$value`).
const contar = no => Object.entries(no).reduce((n, [k, v]) => k.startsWith("$") || !v || typeof v !== "object" ? n : n + ("$value" in v ? 1 : contar(v)), 0);

export default function tokens(site) {
  const {h, Fragment, A, tokensDoc, tokensCss, hexDoToken, textoParaCopiar} = site;
  const total = contar(tokensDoc);
  const tudo = todosOsTokens(tokensCss);
  // O `$type` de cada token, pelo nome da variável (o nome da folha é o da variável — `build-tokens.mjs`); o `$type` de um
  // grupo vale para os de dentro. O FILTRO DA LATERAL ("By $type", S-01, 05/11/2026) mostra só os do tipo escolhido.
  const tipos = new Map();
  const anda = (no, herdado) => {
    for (const [k, v] of Object.entries(no)) {
      if (k.startsWith("$") || !v || typeof v !== "object") continue;
      const tipo = v.$type ?? herdado;
      if ("$value" in v) { if (tipo && !tipos.has(k)) tipos.set(k, tipo); } else anda(v, tipo);
    }
  };
  anda(tokensDoc, tokensDoc.$type);
  const tipo = nome => {
    if (!tipos.has(nome)) throw new Error(`tokens.mjs: a página mostra --${nome}, que não está no arquivo de tokens`);
    return tipos.get(nome);
  };
  const marcas = [{id: "", nome: "Gold", cor: hexDoToken(tokensDoc.base["brand-yellow"])},
    ...Object.keys(tokensDoc.brand).filter(id => !id.startsWith("$")).map(id => ({id, nome: id.charAt(0).toUpperCase() + id.slice(1),
      cor: hexDoToken(tokensDoc.brand[id].dark.primary)}))];

  // Um token que copia: o botão (o `Card` clicável que sobe, o item 7) com a amostra, o nome e o valor (lido na hora).
  const tk = (nome, amostra, classe = "", extra = {}) => h(A.Card, {key: nome, variant: "interactive", lift: true, className: `tk ${classe}`.trim(),
    render: h("button", {type: "button"}), "data-tk": nome, "data-tk-tipo": tipo(nome), "aria-label": `Copy var(--${nome})`, ...extra},
    amostra, h("code", {className: "tk-nome"}, `--${nome}`), h("span", {className: "tk-valor", "data-tk-valor": nome}));
  // Uma linha que copia: o nome, a barra (ou o texto) e o valor.
  const linha = (nome, meio, classe = "") => h("button", {key: nome, type: "button", className: `tk-linha ${classe}`.trim(), "data-tk": nome, "data-tk-tipo": tipo(nome),
    "aria-label": `Copy var(--${nome})`}, h("code", {className: "tk-nome"}, `--${nome}`), meio, h("span", {className: "tk-valor", "data-tk-valor": nome}));
  const barra = (nome, prop = "inline-size") => h("span", {className: "tk-barra-trilho"}, h("span", {className: "tk-barra", style: {[prop === "inline-size" ? "inlineSize" : prop]: `var(--${nome})`}}));
  const secao = (id, num, titulo, conta, texto, ...filhos) => h("section", {key: id, className: "tk-sec", id, "data-tk-sec": ""},
    h("div", {className: "cat-familia-topo tk-cabeca"}, h("span", {className: "cat-familia-num"}, num), h("h2", null, titulo),
      h("span", {className: "cat-familia-conta"}, conta)),
    texto ? h("p", {className: "tk-texto"}, texto) : null, ...filhos);

  const palco = h("section", {className: "intro-palco cat-palco tk-palco", "aria-labelledby": "tk-h1", "data-palco": ""},
    h("div", {className: "intro-palco-texto cat-palco-texto"},
      h("span", {className: "intro-trilha"}, "Tokens ", h("span", {"aria-hidden": "true"}, "/"), " ", h("b", null, "Overview")),
      h("h1", {className: "intro-h1", id: "tk-h1"}, "Tokens"),
      h("p", {className: "intro-lede"}, `${total} tokens in DTCG format ($value / $type) — the single source of the identity. The CSS is one output of this file, not the origin: no visual value is born outside a token.`),
      h("div", {className: "intro-acoes tk-acoes"}, site.acoesDaPagina ? site.acoesDaPagina(true, "md") : null,
        h(A.Button, {variant: "tertiary", href: "./docs-theming.html", leadingIcon: "palette", className: "tk-guia"}, "Theming guide"))),
    h("div", {className: "intro-pecas cat-pecas", "aria-hidden": "true"},
      h("div", {className: "intro-peca cat-peca-1", "data-fundo": "1.2"}, h("div", {className: "intro-boia"},
        h(A.Card, {className: "intro-cartao intro-cartao-capsula cat-capsula"}, h("span", {className: "tk-bolinha"}),
          h("span", null, h("code", null, "--brand-yellow"))))),
      h("div", {className: "intro-peca cat-peca-2", "data-fundo": "1.6"}, h("div", {className: "intro-boia"},
        h("span", {className: "cat-numerao"}, h("b", null, "22"), "radius"))),
      h("div", {className: "intro-peca cat-peca-3", "data-fundo": "2"}, h("div", {className: "intro-boia"},
        h(A.Card, {className: "intro-cartao"}, h("span", {className: "intro-aa"}, "Aa"),
          h("span", {className: "intro-mini"}, h("code", null, "--font-heading"), h("br"), "Sora"))))));

  // A BARRA DAS FERRAMENTAS: presa no alto, translúcida (a receita do `Header blurred`).
  const ferramentas = h("div", {className: "tk-ferramentas"},
    h(A.SearchField, {size: "lg", className: "tk-busca", "aria-label": "Find a token", placeholder: "Find a token, like “radius”",
      autoComplete: "off", "data-tk-busca": ""}),
    h("span", {className: "tk-tema"}, h("span", {className: "tk-tema-rotulo", id: "tk-tema-rotulo"}, "Values for"),
      h("span", {className: "segmented segmented-lg", "data-segment-style": "emphasis", role: "group", "aria-labelledby": "tk-tema-rotulo"},
        h("button", {type: "button", "data-tk-tema": "dark", className: "active", "aria-pressed": "true"}, "Dark"),
        h("button", {type: "button", "data-tk-tema": "light", "aria-pressed": "false"}, "Light"))));

  // `g1-largo` (V27-58): as páginas de lista acabam todas no mesmo lugar (antes esta parava 52 antes).
  const node = h("div", {className: "tk-b g1-largo", "data-tokens": ""},
    palco,
    ferramentas,
    h("p", {className: "tk-estado", role: "status", "data-tk-estado": ""}, "Press any token to copy it."),
    h("div", {className: "tk-amostras", "data-tk-escopo": ""},
      secao("color-roles", "01", "Color roles", `${COR.length} roles`, "The roles every component reads. Press a card to copy the variable.",
        // A cor vai por `--tk-cor`: o CSS a pinta por dentro de uma moldura lisa, para ela se ver mesmo sendo a cor do cartão (item 46).
        h("div", {className: "tk-grade-4"}, ...COR.map(n => tk(n, h("span", {className: "tk-amostra", style: {"--tk-cor": `var(--${n})`}}))))),
      // Os nomes em `code`: não partem no hífen quando a frase quebra.
      secao("status-scales", "02", "Status colors", "4 states", h(Fragment, null, "Components paint text and icons with the -400 step, which changes between dark and light. Fills use ",
        h("code", null, "--success"), ", ", h("code", null, "--warning"), ", ", h("code", null, "--destructive"), " and ", h("code", null, "--info"),
        ": the same color in both themes, except ", h("code", null, "--destructive"), " in Ember."),
        h("div", {className: "tk-grade-4"}, ...ESTADOS.map(n => tk(n, h("span", {className: "tk-amostra", style: {"--tk-cor": `var(--${n})`}}))))),
      secao("brands", "03", "Brands", `${marcas.length} brands`, "Every brand redefines the primary color and the roles built on it. Most keep Aurea's neutrals and status colors: Ember brings its own of both, and Orange changes the warning color. Press one to copy its data-brand.",
        h("div", {className: "tk-marcas"}, ...marcas.map(m => h(A.Card, {key: m.nome, variant: "interactive", lift: true, className: "tk tk-marca",
          render: h("button", {type: "button"}), "data-tk-copia": m.id ? `data-brand="${m.id}"` : "(no data-brand)", "data-tk-tipo": "color", "aria-label": `Copy the ${m.nome} brand`},
          h(A.ColorSwatch, {color: m.cor, size: "xl", "aria-hidden": true}), h("b", null, m.nome), h("code", {className: "tk-valor"}, m.cor.toUpperCase()))))),
      secao("radius", "04", "Radius", `${RAIOS.length} radii`, "22 on cards, 32 on the bottom sheet, a capsule on controls. Nothing is square.",
        h("div", {className: "tk-raios"}, ...RAIOS.map(r => tk(`radius-${r}`, h("span", {className: "tk-raio", style: {borderRadius: `var(--radius-${r})`}}), "tk-raio-cartao")))),
      secao("space", "05", "Space", `${ESPACO.length} steps`, "",
        h(A.Card, {className: "tk-linhas"}, ...ESPACO.map(s => linha(`space-${s}`, barra(`space-${s}`))))),
      secao("type", "06", "Type", `${LETRAS.length} sizes · ${FONTES.length} families`, "",
        h(A.Card, {className: "tk-linhas"}, ...LETRAS.map(t => linha(`text-${t}`, h("span", {className: "tk-letra", style: {fontSize: `var(--text-${t})`}}, "One", h("span", {className: "tk-letra-resto"}, " look")), "tk-linha-letra"))),
        h("div", {className: "tk-grade-4"}, ...FONTES.map(f => tk(`font-${f}`, h("span", {className: "tk-aa", style: {fontFamily: `var(--font-${f})`}}, "Aa"), "tk-fonte")))),
      secao("density", "07", "Controls and density", "3 densities", "Heights come from the density; the touch heights are for React Native. On a web touch screen, buttons, fields and navigation rows grow to at least 44px.",
        h("span", {className: "segmented segmented-lg tk-densidade-seg", "data-segment-style": "emphasis", role: "group", "aria-label": "Density"},
          ...["compact", "comfortable", "spacious"].map(d => h("button", {key: d, type: "button", "data-tk-densidade": d,
            className: d === "comfortable" ? "active" : undefined, "aria-pressed": d === "comfortable" ? "true" : "false"}, d[0].toUpperCase() + d.slice(1)))),
        // Em tela estreita os três botões não cabem (o Victor, 19/11/2026: *"Vira um Select"*): o mesmo seletor como `Select`.
        // O `Select` da Aurea acende aqui (`live/site.tsx`, `DensidadeViva`); o `<select>` comum é só a reserva sem JavaScript.
        h("div", {className: "tk-densidade-select", "data-vivo-densidade": ""},
          h("select", {className: "select select-lg", "aria-label": "Density", "data-tk-densidade-select": "", defaultValue: "comfortable"},
            ...["compact", "comfortable", "spacious"].map(d => h("option", {key: d, value: d}, d[0].toUpperCase() + d.slice(1))))),
        h("div", {className: "tk-dois", "data-tk-densidade-escopo": "", "data-density": "comfortable"},
          h(A.Card, {className: "tk-linhas"}, ...ALTURAS.map(n => linha(n, barra(n)))),
          h(A.Card, {className: "tk-linhas"}, ...TOQUE.map(n => linha(n, barra(n)))))),
      secao("motion", "08", "Motion", `${TEMPOS.length} durations · ${CURVAS.length} easings`, "Press Play to see each duration and easing move the same distance.",
        h(A.Card, {className: "tk-linhas"}, ...[...TEMPOS, ...CURVAS].map(n => h("div", {key: n, className: "tk-mov"},
          h("button", {type: "button", className: "tk-mov-nome", "data-tk": n, "data-tk-tipo": tipo(n), "aria-label": `Copy var(--${n})`},
            h("code", {className: "tk-nome"}, `--${n}`), h("span", {className: "tk-valor", "data-tk-valor": n})),
          h("span", {className: "tk-trilho"}, h("span", {className: "tk-bola", "data-tk-mov": n})),
          h(A.Button, {variant: "tertiary", size: "md", type: "button", "data-tk-play": n, "aria-label": `Play ${n}`}, "Play"))))),
      secao("shadow", "09", "Shadow", `${SOMBRAS.length} shadows`, "",
        h(A.Card, {variant: "inset", className: "tk-sombras"}, ...SOMBRAS.map(n => tk(n, null, "tk-sombra", {style: {boxShadow: `var(--${n})`}})))),
      secao("numbers", "10", "Numbers", `${CAMADAS.length + PESOS.length + LINHAS.length} numbers`, "",
        h("div", {className: "tk-dois"},
          h(A.Card, {className: "tk-painel"}, h("h3", null, "Layers"),
            h("div", {className: "tk-camadas"}, ...CAMADAS.map((n, i) => h(A.Button, {key: n, variant: "tertiary", size: "lg", fullWidth: true, type: "button",
              className: "tk-camada", style: {marginInlineStart: `calc(${i} * var(--space-4))`}, "data-tk": n, "data-tk-tipo": tipo(n)},
              h("code", null, `--${n}`), h("span", {"data-tk-valor": n}))))),
          h(A.Card, {className: "tk-painel"}, h("h3", null, "Weights"),
            h("div", {className: "tk-pesos"}, ...PESOS.map(([n, v]) => h(A.Card, {key: n, variant: "interactive", lift: true, className: "tk tk-peso",
              render: h("button", {type: "button"}), "data-tk": `weight-${n}`, "data-tk-tipo": tipo(`weight-${n}`), "aria-label": `Copy var(--weight-${n})`},
              h("span", {style: {fontWeight: `var(--weight-${n})`}}, "Aa"), h("span", null, v)))),
            h("h3", null, "Line height and opacity"),
            h("div", {className: "tk-camadas"}, ...LINHAS.map(n => h(A.Button, {key: n, variant: "tertiary", size: "lg", fullWidth: true, type: "button",
              className: "tk-camada", "data-tk": n, "data-tk-tipo": tipo(n)}, h("code", null, `--${n}`), h("span", {"data-tk-valor": n})))))))),
      secao("all-tokens", "11", "All tokens", `${tudo.length} names`, h(Fragment, null, "Every CSS variable the tokens package declares, as written. ",
        "Dark and Light show the default brand, Gold; a brand changes the primary color and the roles built on it."),
        h("div", {className: "tk-todos"}, h(A.Table, {dividers: true},
          h("thead", null, h("tr", null, ...["Token", "Dark", "Light", "Only in"].map(c => h("th", {key: c, scope: "col"}, c)))),
          h("tbody", null, ...tudo.map(x => h("tr", {key: x.n},
            h("td", null, h(A.Button, {variant: "ghost", size: "sm", type: "button", "data-tk": x.n, "data-tk-tipo": tipo(x.n),
              "aria-label": `Copy var(--${x.n})`}, h("code", null, `--${x.n}`))),
            h("td", null, h("code", null, x.escuro)), h("td", null, h("code", null, x.claro)), h("td", null, x.so))))))),
    h(A.Card, {className: "tk-vazio", "data-tk-vazio": "", hidden: true},
      h(A.EmptyState, {framed: true, icon: "magnifying-glass", titleAs: "h3", title: h("span", {"data-tk-vazio-titulo": ""}, "No token found"),
        description: "Try a shorter word: “space”, “text” or “radius”.",
        action: h(A.Button, {variant: "primary", type: "button", "data-tk-limpar": ""}, "Clear the search")})),
    textoParaCopiar(["# Tokens", "", `${total} tokens in DTCG format ($value / $type). The CSS is one output of this file, not the origin.`, "",
      "Color roles: " + COR.map(n => `\`--${n}\``).join(", "), "", "Radius: " + RAIOS.map(r => `\`--radius-${r}\``).join(", "), "",
      "Space: " + ESPACO.map(s => `\`--space-${s}\``).join(", "), "", "Type: " + LETRAS.map(t => `\`--text-${t}\``).join(", "), "",
      `All ${tudo.length} names: ` + tudo.map(x => `\`--${x.n}\``).join(", ")].join("\n")));
  return {node, toc: []};
}
