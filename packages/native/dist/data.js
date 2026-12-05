import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Aurea nativo — a categoria **Data Display**: `Timeline`, `DataList` e `Table`.
//
// Lote 6 do `NATIVE.md` §5.6, *o resto do cockpit*. É o ÚLTIMO lote do plano nativo, e ele fecha
// o alvo. Nenhum dos três tem motor headless na web (`dependencies.engine: null` nas três fichas,
// medido) — o trabalho aqui é de SEMÂNTICA e de LISTA LONGA, não de máquina de estado.
//
// ── O ACHADO DO LOTE 5 COBRA O PREÇO AQUI, e era previsível ──────────────────────────────────
//
// O Lote 5 mediu que o RN **aceita** papéis ARIA que não mapeia em plataforma nenhuma. A `Table`
// é a próxima vítima da mesma armadilha, e desta vez ela decide o desenho inteiro:
//
//     accessibilityRole  ->  NÃO tem 'table'.        (ViewAccessibility.d.ts:188-228)
//     role               ->  TEM 'table'…            (:60-…)
//     Android            ->  …e cai em `else -> null` (ReactAccessibilityDelegate.kt:544)
//     iOS                ->  …e não há trait de tabela (accessibilityPropsConversions.h:24-104)
//
// **Ou seja: no aparelho, uma tabela NÃO se anuncia como tabela — faça-se ela como for.** A
// semântica de grade está perdida nas duas plataformas, e nenhuma escrita nossa a traz de volta.
//
// ── E É ISSO QUE TORNA "A TABELA VIRA LISTA" UMA DECISÃO, NÃO UM REMENDO ─────────────────────
//
// Medido no CSS: `.table` tem **`min-width: 720px`** (aurea.css:1183) dentro de uma região
// rolável. Num telefone de 360dp isso é rolagem horizontal de 2×, que é a pior leitura que
// existe — e a ficha do `Table` diz que a região é focável *"so a table wider than the screen can
// be scrolled with the keyboard, not only by dragging"*. **No toque não há teclado**: sobra só o
// arrastar, que era a metade que a web considerava insuficiente.
//
// Então as duas contas fecham no mesmo lugar:
//
//   manter a grade  ->  perde a leitura   E  não ganha a semântica (o papel não mapeia)
//   virar lista     ->  ganha a leitura   E  ganha `accessibilityRole="list"`, que MAPEIA
//
// Virar lista não troca uma coisa por outra. **Só a lista tem as duas.**
//
// ⚠ **E o modo GRADE não foi construído**, de propósito: ele só faria sentido em tablet, e não há
// tablet medido. O `NATIVE.md` §5.6 é explícito de que no nativo vale **demanda antes de
// cobertura** (o inverso da ADR-0015, que vale para a web). Meia-grade entregue seria pior que
// grade nenhuma. Ele volta quando existir uma tela de tablet medida — e aí é uma prop, não uma
// reescrita.
//
// ── O QUE FOI MEDIDO NA WEB, COM A LINHA ─────────────────────────────────────────────────────
//   .data-list        aurea.css:1221  grade de 2 colunas, gap space-2 × space-6
//   .data-list dt     :1222           `muted-foreground`
//   @media 640        :1231           **EMPILHA no estreito** — e o comentário :1224 diz por quê:
//                                     a 320px a coluna do valor resolvia em 0px e jogava o texto
//                                     para fora da PÁGINA
//   .timeline         :1237           coluna, gap space-5, sem marcador de lista
//   .timeline:before  :1238           o trilho, a MEIO DIÂMETRO do ponto — derivado, não copiado
//   .timeline > li    :1239           linha, topo, gap space-3
//   .timeline > li>div :1243          PILHA, e o comentário :1240 diz por quê: sem ela o título e
//                                     o horário colavam — "Shipped14:20"
//   .timeline-dot     :1245           space-3 quadrado, redondo, `primary`, halo de space-05
//   .table            :1183           min-width 720, colapso de borda
//   .table th/td      :1184           altura `row-h`, padding-inline 14, divisória embaixo
//   .table th         :1185           `subtle-foreground`, fundo `surface-2`, textXs, CAIXA ALTA
import * as React from "react";
import { Animated, FlatList, Pressable, View, useWindowDimensions, } from "react-native";
import { aroDoEstilo, canto, criarFolha, marcaDoEstilo, misturaOpaca, peleDoPonto, preenchimento, dentroDaBorda } from "./estilos.js";
import { IconeEmMoldura } from "./moldura.js";
import { Text } from "./text.js";
import { estiloQueAssenta } from "./vida.js";
import { useNovidadeQueEntra } from "./vida-dados.js";
import { useLinhasQueDeslizam, useTrilhaQueSeDesenha } from "./vida-graficos.js";
import { useAureaStrings, useAureaTokens } from "./theme.js";
const folha = criarFolha((t) => ({
    // ── Timeline ──
    trilha: { gap: t.size.space5 },
    itemDaTrilha: { gap: t.size.space5 },
    trilho: {
        position: "absolute", top: t.size.space2, bottom: t.size.space2,
        // A MEIO DIÂMETRO do ponto, derivado do mesmo token — igual ao CSS, que faz
        // `calc(var(--space-3) / 2)`. Número copiado desalinha no dia em que o token muda.
        left: t.size.space3 / 2,
        // O trilho no `input` (27/10/2026, o Victor: *"com a linha da linha do tempo do celular escurecida junto"*), como a
        // web desde a 0.45.0 (ADR-0083): o `border` (#E4E4E7) quase não aparecia no branco nem na página #F5F5F5.
        width: t.size.borderWidth, backgroundColor: t.color.input,
    },
    evento: { flexDirection: "row", alignItems: "flex-start", gap: t.size.space3 },
    ponto: {
        flexGrow: 0, flexShrink: 0,
        width: t.size.space3, height: t.size.space3, ...canto(t.size.radiusFull),
        marginTop: t.size.space1, backgroundColor: t.color.primary,
        // O halo do CSS é `box-shadow: 0 0 0 space-05 surface-1`. No RN sombra não faz anel —
        // uma BORDA da cor da superfície faz o mesmo buraco, e cresce o ponto pelo mesmo tanto.
        borderWidth: t.size.space05, borderColor: "transparent",
    },
    colunaDoEvento: { flex: 1, minWidth: 0, gap: t.size.space05 },
    // R-18: o ponto centrado na coluna da moldura, quando a lista tem molduras.
    colunaDoPonto: { width: t.size.space10, alignItems: "center", flexGrow: 0, flexShrink: 0 },
    linhaDoTitulo: {
        flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between",
        gap: t.size.space2,
    },
    tituloQueEncolhe: { flexShrink: 1 },
    entre: { flexDirection: "row", alignItems: "center" },
    // ── DataList ──
    pares: { gap: t.size.space2 },
    parEmpilhado: { gap: t.size.space05 },
    parLadoALado: { flexDirection: "row", gap: t.size.space6, alignItems: "flex-start" },
    termoLadoALado: { flexShrink: 0, maxWidth: "40%" },
    valor: { flex: 1, minWidth: 0 },
    // ── Table ──
    tabela: { gap: t.size.space2 },
    linha: {
        padding: dentroDaBorda(t, t.size.space3), gap: t.size.space2,
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusLg), backgroundColor: t.color.card,
    },
    linhaTocavel: { minHeight: t.size.targetMin ?? 44 },
    celula: { flexDirection: "row", gap: t.size.space3, alignItems: "flex-start" },
    nomeDaColuna: { flexShrink: 0, maxWidth: "45%" },
    // `dividers` (MNT-38, 05/11/2026, *"Pode, um cartão só"*): as fileiras juntas num cartão só, e entre elas a linha clara —
    // o texto a 10%, a mesma da web. Uma faixa de 1, e não borda: a borda colorida é o que a trava do sem linha recusa.
    grupo: { ...canto(t.size.radiusLg), backgroundColor: t.color.card, overflow: "hidden" },
    linhaNoGrupo: { ...canto(0), backgroundColor: "transparent" },
    divisoria: { height: t.size.borderWidth, backgroundColor: preenchimento(t, 2) },
    // `rows` e `striped` (o par da web, o lote 138b): a fileira sem o cartão, o vão de 4, e a listra a 6% com o canto de 16
    tabelaSolta: { gap: t.size.space1 },
    linhaSolta: { backgroundColor: "transparent" },
    listraSolta: { backgroundColor: preenchimento(t, 1), ...canto(t.size.radiusLg) },
    vazio: { paddingVertical: t.size.space6, alignItems: "center" },
}));
/**
 * A largura em que a web empilha o `.data-list` (aurea.css:1231). O mesmo número, e de propósito:
 * um telefone fica sempre abaixo, um tablet em paisagem fica acima, e a peça se comporta igual
 * nos dois alvos.
 */
const EMPILHA_ABAIXO_DE = 640;
/**
 * A sequência do que aconteceu.
 *
 * ⚠ **`accessibilityRole="list"` e nada mais.** Na web isto é um `<ol>`, e a ficha explica por
 * quê: *"a ordem É a informação, e um leitor de tela anuncia a contagem e a posição de graça"*.
 * **No RN esse "de graça" não existe** — não há `<ol>`, e `list` não distingue ordenada de não
 * ordenada. A contagem e a posição teriam de ser escritas item a item.
 *
 * E NÃO são, de propósito: pendurar "1 de 40" em cada evento de um histórico é ruído a cada
 * parada do leitor, e a ordem cronológica já está no `time` de cada um, que é a informação de
 * verdade. **Quem precisa de posição precisa é da data.** É a diferença entre traduzir a intenção
 * e traduzir a tag.
 *
 * ⚠ **A coluna de conteúdo é uma PILHA**, e isso é defeito visto: sem ela, o título e o horário
 * colavam na mesma linha — *"Shipped14:20"* (aurea.css:1240). Geometria de componente não muda
 * com o conteúdo.
 */
export function Timeline({ items, variant, virtualized = false, style, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    // A coluna do marcador tem a largura da moldura quando ALGUM item tem ícone: senão os títulos
    // ficariam em colunas diferentes conforme o item. O trilho vai ao centro dela.
    const comMoldura = items.some((i) => i.icon != null);
    const marcador = comMoldura ? t.size.space10 : t.size.space3;
    // os itens se comparam pelo título (a chave do item é a posição, e a de todos muda quando um chega no topo)
    const novidade = useNovidadeQueEntra(items.map((i, n) => typeof i.title === "string" ? i.title : `#${n}`));
    // A TRILHA SE DESENHA (o lote 151): ao nascer, o trilho cresce de cima para baixo e os pontos entram um depois do outro
    const desenho = useTrilhaQueSeDesenha(items.length);
    // O `time` (ADR-0084): a hora numa coluna de 52 (`space12` + `space1`, a mesma da web) à esquerda do ponto; o ponto, o
    // trilho e o texto "entre" andam junto com ela.
    const colunaDaHora = variant === "time" ? t.size.space12 + t.size.space1 : 0;
    const recuo = colunaDaHora ? colunaDaHora + t.size.space3 : 0;
    // A pele do ponto (ADR-0084): o `ring` vazado com o aro por dentro (sem a borda transparente do halo antigo, para o aro
    // ficar no tamanho do ponto, como na web), o halo de 4 do último no `latest`, e a cor do `contrast`.
    const peleDoPontoEm = (n) => {
        const pp = peleDoPonto(t, variant, n === items.length - 1);
        if (pp == null)
            return null;
        return [{ backgroundColor: pp.fundo },
            pp.aro ? { borderWidth: 0, boxShadow: [aroDoEstilo(t, pp.aro, 2)] } : null,
            pp.halo ? { boxShadow: [{ offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: t.size.space1, color: pp.halo }] } : null];
    };
    const desenhar = React.useCallback((item, n) => {
        const titulo = typeof item.title === "string"
            ? _jsx(Text, { size: "md", weight: 600, style: s.tituloQueEncolhe, children: item.title }) : item.title;
        const vp = desenho.ponto(n);
        const entra = { opacity: vp.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: "clamp" }),
            transform: [{ scale: vp.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] };
        const ponto = item.icon != null
            ? _jsx(Animated.View, { style: entra, children: _jsx(IconeEmMoldura, { icon: item.icon, tone: item.tone, moldura: t.size.space10, glifo: t.size.iconMd, sobre: t.color.surface1 }) })
            // o ponto é o de sempre; quem entra crescendo (o lote 151) é a camada em volta dele
            : comMoldura ? _jsx(View, { style: s.colunaDoPonto, children: _jsx(Animated.View, { style: entra, children: _jsx(View, { style: [s.ponto, peleDoPontoEm(n)] }) }) })
                : _jsx(Animated.View, { style: entra, children: _jsx(View, { style: [s.ponto, peleDoPontoEm(n)] }) });
        const entre = item.between != null && n < items.length - 1 ? (_jsx(View, { style: [s.entre, { paddingLeft: recuo + marcador + t.size.space3 }], children: typeof item.between === "string"
                ? _jsx(Text, { size: "xs", tone: "muted", children: item.between }) : item.between })) : null;
        // O evento e o texto "entre" ele e o próximo são UM item da lista; o vão entre os dois é o mesmo da trilha.
        return (_jsxs(View, { role: "listitem", style: s.itemDaTrilha, children: [_jsxs(View, { style: s.evento, children: [colunaDaHora ? (_jsx(View, { style: { width: colunaDaHora, flexGrow: 0, flexShrink: 0 }, children: item.time != null
                                ? (typeof item.time === "string"
                                    ? _jsx(Text, { size: "xs", tone: "muted", style: { textAlign: "right", fontVariant: ["tabular-nums"] }, children: item.time })
                                    : item.time)
                                : null })) : null, ponto, _jsxs(View, { style: s.colunaDoEvento, children: [item.trailing != null ? (_jsxs(View, { style: s.linhaDoTitulo, children: [titulo, typeof item.trailing === "string"
                                            ? _jsx(Text, { size: "md", weight: 600, children: item.trailing }) : item.trailing] })) : titulo, item.description != null
                                    ? (typeof item.description === "string"
                                        ? _jsx(Text, { size: "sm", tone: "muted", children: item.description }) : item.description)
                                    : null, item.time != null && !colunaDaHora
                                    ? (typeof item.time === "string"
                                        ? _jsx(Text, { size: "xs", tone: "muted", children: item.time }) : item.time)
                                    : null] })] }), entre] }));
    }, [s, t, comMoldura, marcador, items.length, colunaDaHora, recuo, variant, desenho]);
    if (virtualized) {
        return (_jsx(FlatList, { accessibilityRole: "list", data: items, keyExtractor: (_, n) => String(n), 
            // O `between` mora dentro da célula, então leva o mesmo vão que o separador dá entre elas.
            renderItem: ({ item, index }) => _jsx(View, { style: s.trilha, children: desenhar(item, index) }), ItemSeparatorComponent: () => _jsx(View, { style: { height: t.size.space5 } }), 
            // ⚠ O trilho NÃO entra no modo virtualizado, e isso é honesto em vez de quebrado: ele é
            // uma linha absoluta do topo ao pé da lista INTEIRA, e no `FlatList` a lista inteira não
            // existe — só a janela. Desenhá-lo daria um trilho que começa e termina no lugar errado
            // conforme se rola. Os pontos continuam, e são eles que marcam os eventos.
            style: style, testID: testID }));
    }
    return (_jsxs(View, { accessibilityRole: "list", style: [s.trilha, style], testID: testID, ...marcaDoEstilo("timelineStyle", variant), children: [items.length > 0 ? (_jsx(Animated.View, { pointerEvents: "none", style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0,
                    transformOrigin: "top", transform: [{ scaleY: desenho.trilho }] }, children: _jsx(View, { style: [s.trilho, { left: recuo + marcador / 2 }] }) })) : null, items.map((item, n) => {
                // A NOVIDADE ENTRA (o lote 138b): o item que acabou de chegar sobe `space2` aparecendo, com a mola suave
                const v = novidade(n);
                return v
                    ? _jsx(Animated.View, { style: estiloQueAssenta(v, { sobe: t.size.space2 }), children: desenhar(item, n) }, n)
                    : _jsx(React.Fragment, { children: desenhar(item, n) }, n);
            })] }));
}
/**
 * Os pares termo → valor.
 *
 * ⚠ **Na web isto é um `<dl>` de verdade, e a ficha diz que a razão é a ligação sobreviver "com a
 * folha de estilo desligada".** No RN não há `<dl>`, não há folha para desligar, e **não existe
 * papel de lista de definição.** A ligação, então, tem de ser dita: cada par é UM nó acessível
 * cujo nome é `"termo: valor"` — o leitor lê os dois juntos, que é o que o `<dl>` garante lá.
 *
 * Ler cada metade separada seria o defeito: quem varre com o dedo ouviria "Quilometragem", daria
 * um passo, ouviria "12,4" — e num formulário de oito pares perderia qual valor era de qual
 * termo.
 *
 * ⚠ **Ele empilha abaixo de 640dp, e o número é o mesmo da web.** O comentário do CSS
 * (aurea.css:1224) registra o defeito que a regra evita: a 320px a coluna do valor resolvia em
 * **0px** e jogava o texto para fora da página.
 */
export function DataList({ items, layout = "auto", style, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const { width } = useWindowDimensions();
    const ladoALado = layout === "inline" || (layout === "auto" && width >= EMPILHA_ABAIXO_DE);
    return (_jsx(View, { accessibilityRole: "list", style: [s.pares, style], testID: testID, children: items.map((item, n) => {
            const nome = typeof item.term === "string" && typeof item.value === "string"
                ? `${item.term}: ${item.value}`
                : undefined;
            return (_jsxs(View, { role: "listitem", accessible: true, accessibilityLabel: nome, style: ladoALado ? s.parLadoALado : s.parEmpilhado, children: [typeof item.term === "string"
                        ? _jsx(Text, { size: "sm", tone: "muted", style: ladoALado ? s.termoLadoALado : undefined, children: item.term })
                        : item.term, typeof item.value === "string"
                        ? _jsx(Text, { size: "sm", style: s.valor, children: item.value })
                        : _jsx(View, { style: s.valor, children: item.value })] }, n));
        }) }));
}
/**
 * As linhas e colunas — **e no aparelho ela NÃO é uma tabela.** Cada linha vira um cartão, e cada
 * célula leva o nome da sua coluna junto.
 *
 * ⚠ **Isto não é um recuo: é a única forma que tem as DUAS coisas.** Ver o cabeçalho deste
 * arquivo, onde a medição está inteira. Em resumo: o papel `table` **não mapeia em plataforma
 * nenhuma** (medido no fonte do RN), então uma grade de verdade não se anunciaria como tabela de
 * qualquer jeito; e o `min-width: 720px` do CSS num telefone de 360dp é rolagem horizontal de 2×,
 * que a própria ficha da web considera insuficiente sem teclado — e **no toque não há teclado**.
 * Manter a grade perderia a leitura sem ganhar a semântica.
 *
 * ⚠ **A API é OUTRA, e tinha de ser.** Na web você escreve `<thead>`/`<tbody>` como `children`.
 * No RN não existem elementos de tabela para escrever, então a peça recebe **dados** (`columns` +
 * `rows`) e monta. Não é a mesma prop com outro nome: é uma superfície diferente, e ela está dita
 * aqui em vez de descoberta na hora do erro de tipo.
 *
 * ⚠ **O cabeçalho não some — ele se muda.** Cada `header` passa a nomear a sua célula dentro do
 * cartão. É o que impede o defeito da tabela virada em lista: quatro números soltos, um embaixo
 * do outro, sem dizer o que cada um é.
 */
export function Table({ caption, columns, rows, keyExtractor, onRowPress, empty, dividers, variant = "default", striped, virtualized = false, style, testID, }) {
    const t = useAureaTokens();
    const s = folha(t);
    const soltas = variant === "rows";
    const agrupada = !!dividers && !soltas && t.brand !== "ember";
    // a pele de cada fileira pela posição: a listra (a 1ª, a 3ª…) e o `rows` sem cartão
    const peleDaFileira = (n) => [
        soltas && s.linhaSolta,
        striped && n % 2 === 0 && (soltas ? s.listraSolta : { backgroundColor: misturaOpaca(t.color.foreground, t.color.card, 0.06) }),
    ];
    const strings = useAureaStrings();
    const principal = columns.find((c) => c.primary);
    const secundarias = columns.filter((c) => c !== principal);
    const conteudo = React.useCallback((coluna, linha) => {
        if (coluna.cell)
            return coluna.cell(linha);
        const bruto = linha[coluna.key];
        return bruto == null ? "" : String(bruto);
    }, []);
    const desenharLinha = React.useCallback((linha, n) => {
        const corpo = (_jsxs(_Fragment, { children: [principal ? (_jsx(View, { accessible: true, children: (() => {
                        const v = conteudo(principal, linha);
                        // ADR-0077: o número da tabela fica na fonte do texto, com algarismos de mesma largura (como na web);
                        // o `numeric` sozinho seria a IBM Plex Mono, que é do app e do `KPI`.
                        return typeof v === "string" ? _jsx(Text, { size: "md", weight: 600, numeric: true, font: "ui", children: v }) : v;
                    })() })) : null, secundarias.map((coluna) => {
                    const v = conteudo(coluna, linha);
                    const nome = typeof coluna.header === "string" && typeof v === "string"
                        ? `${coluna.header}: ${v}` : undefined;
                    return (_jsxs(View, { accessible: true, accessibilityLabel: nome, style: s.celula, children: [typeof coluna.header === "string"
                                ? _jsx(Text, { size: "sm", tone: "muted", style: s.nomeDaColuna, children: coluna.header })
                                : coluna.header, typeof v === "string" ? _jsx(Text, { size: "sm", numeric: true, font: "ui", style: s.valor, children: v }) : v] }, coluna.key));
                })] }));
        // Só vira alvo se houver o que tocar. Uma linha `Pressable` sem ação é um botão que não faz
        // nada — e o leitor de tela a anunciaria como botão.
        // A linha é o item da lista; a tocável é um botão DENTRO dele (o papel de item não pode ir no botão).
        return onRowPress
            ? _jsx(View, { role: "listitem", children: _jsx(Pressable, { accessibilityRole: "button", onPress: () => onRowPress(linha), style: ({ pressed }) => [s.linha, s.linhaTocavel, agrupada && s.linhaNoGrupo, peleDaFileira(n),
                        soltas && pressed && s.listraSolta], children: corpo }) })
            : _jsx(View, { role: "listitem", style: [s.linha, agrupada && s.linhaNoGrupo, peleDaFileira(n)], children: corpo });
    }, [principal, secundarias, conteudo, onRowPress, s, agrupada, soltas, striped, t]);
    const chave = React.useCallback((linha, n) => keyExtractor ? keyExtractor(linha, n) : String(n), [keyExtractor]);
    const nomeDaLista = typeof caption === "string" ? caption : strings.tableLabel;
    // AS LINHAS DESLIZAM (o lote 151): quando o app reordena (com `keyExtractor`), cada linha parte de onde estava e assenta
    // no lugar novo com a mola firme. Sem `keyExtractor` a chave é a posição, e nada se move.
    const chaves = keyExtractor && !virtualized ? rows.map((linha, n) => keyExtractor(linha, n)) : [];
    const deslize = useLinhasQueDeslizam(chaves);
    if (rows.length === 0) {
        return (_jsx(View, { style: [s.vazio, style], testID: testID, children: empty != null
                ? (typeof empty === "string" ? _jsx(Text, { size: "sm", tone: "muted", children: empty }) : empty)
                : _jsx(Text, { size: "sm", tone: "muted", children: strings.dataEmpty }) }));
    }
    if (virtualized) {
        return (_jsx(FlatList, { accessibilityRole: "list", accessibilityLabel: nomeDaLista, data: rows, keyExtractor: chave, renderItem: ({ item, index }) => desenharLinha(item, index), ItemSeparatorComponent: () => _jsx(View, { "aria-hidden": true, style: agrupada ? s.divisoria : { height: soltas ? t.size.space1 : t.size.space2 } }), style: [agrupada && s.grupo, style], testID: testID }));
    }
    return (_jsx(View, { accessibilityRole: "list", accessibilityLabel: nomeDaLista, style: [agrupada ? s.grupo : s.tabela, soltas && s.tabelaSolta, style], testID: testID, children: rows.map((linha, n) => {
            const k = chave(linha, n);
            const d = keyExtractor ? deslize.deslocamento(k) : null;
            return (_jsxs(React.Fragment, { children: [agrupada && n > 0 ? _jsx(View, { "aria-hidden": true, style: s.divisoria }) : null, keyExtractor
                        ? _jsx(Animated.View, { onLayout: deslize.aoMedir(k), style: d ? { transform: [{ translateY: d }] } : undefined, children: desenharLinha(linha, n) })
                        : desenharLinha(linha, n)] }, k));
        }) }));
}
