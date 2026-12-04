import { jsx as _jsx } from "react/jsx-runtime";
// Aurea nativo — `Text`, a primitiva que a web nunca precisou ter.
//
// É o **bloqueio 3** da §5.2 do NATIVE.md, e a razão dele é estrutural, não de escopo:
//
//   web:    body { font-family:var(--font-ui); font-size:var(--text-sm);
//                  line-height:var(--leading-normal) }        ← e TODO <p>/<span>/<h1> herda
//   nativo: não há cascata de estilo de texto através de `View`, e não há `<p>`.
//
// **Toda string precisa de um `<Text>` com estilo explícito.** Sem esta primitiva, cada
// componente do pacote reimplementaria a escala — e a primeira divergência entre duas
// reimplementações seria invisível até alguém comparar duas telas.
//
// O `Prose` da web NÃO é o par disto: a ficha dele diz "não é o parser", ele é a pele do texto
// longo. Aqui a primitiva vem antes de qualquer pele.
//
// ── O que ele NÃO tem, e por quê (passo 5 do BUILDING.md: escopo menor) ──────────────────────
// • `numberOfLines`, `selectable`, `onPress` e o resto da API de `Text` do RN passam por `...rest`
//   — não são reimplementados nem restringidos;
// • não há `variant="h1"`. Título é `size` + `weight`, e inventar uma escala semântica paralela à
//   que os tokens já publicam seria uma segunda verdade sobre tipografia.
import * as React from "react";
import { Text as TextRN } from "react-native";
import { canto, criarFolha, letraDoAmarelo, letraDoToken } from "./estilos.js";
import { useAltoContraste, useAureaTokens, useSobreAMarca } from "./theme.js";
import { TextoBrilhando } from "./vida.js";
// 🔴 A ESCALA TEM CINCO DEGRAUS QUE SE ENXERGAM, E DEZ NOMES — ordem do Victor, 19/09/2026,
// olhando o app no aparelho: *"o tamanho das fontes: existem variações demais, fica muito
// estranho"*.
//
// Medido no token antes de mexer: **12 · 13 · 14 · 16** eram quatro degraus em quatro pontos.
// Lado a lado, isso não lê como hierarquia — lê como erro. Uma tela só (a de Início) mostrava de
// 12 a 36 em SETE tamanhos.
//
// A escala nova sobe 25% por degrau, que é o mínimo para dois vizinhos serem distinguíveis a olho
// nu, e **nada encolhe** — o que importa, porque o Victor tem baixa visão:
//
//     legenda, apoio .............. 13   (era 12)
//     texto corrido, controle ..... 16   (era 13 e 14)
//     nome de cartão .............. 20   (era 16 e 18)
//     título de tela .............. 25   (era 20 e 24)
//     número em destaque .......... 31   (era 30)
//
// ⚠ **Os DEZ nomes continuam existindo, e alguns apontam para o mesmo número** — `sm`, `md` e
// `base` são 16; `lg` e `xl` são 20. Isso é de propósito: `size` é API pública dos dois alvos, e
// apagar nome quebraria consumidor sem ganhar nada. O que encolheu foi a lista de VALORES, que é
// o que a pessoa vê. Por isso nenhum componente do pacote precisou trocar de degrau: os degraus é
// que se juntaram.
//
// ⚠ **O topo (36 e 48) não foi tocado.** A queixa é do pé da escala, e ali as razões já eram boas
// (1,2 e 1,33). Mexer sem queixa é inventar trabalho.
//
// ⚠ **O limite, medido e declarado:** com a letra do sistema em 1,3× o corpo de 16 vira ~21 e a
// linha ~29. Isso cabe em toda cápsula, MENOS o controle `sm` na densidade compacta (28 de
// altura), que estoura por 1 ponto. Em 1,5× vários estouram — e isso já era verdade na escala
// antiga.
// ⚠ **ESCALA DA REFERÊNCIA, 24/09/2026 (ADR-0050, que substitui a 0049).** Os NÚMEROS são os da
// web — 12 · 14 · 16 · 18 · 20 · 24 · 30 · 36 · 48, a escala que a referência usa. O que muda no
// telefone é o DEGRAU que cada papel pega, e isso também é da referência, lido no pacote dela: na
// web a peça é `text-sm` (14) e o apoio `text-xs` (12); no nativo dela a peça é `text-base` (16) e o
// apoio `text-sm` (14). Por isso aqui os nomes pequenos sobem UM degrau: o mesmo `size="sm"` que é
// 14 na web é 16 no telefone. Os componentes não trocam de nome; o mapa é que traduz o papel.
const TAMANHO = {
    xs: "textSm", sm: "textBase", md: "textBase", base: "textBase", lg: "textLg",
    xl: "textXl", "2xl": "text2xl", "3xl": "text3xl", "4xl": "text4xl", "5xl": "text5xl",
};
const ENTRELINHA = {
    none: "leadingNone", tight: "leadingTight", normal: "leadingNormal", relaxed: "leadingRelaxed",
};
// O título usa o papel `heading` (GAR-16, 0.28.0) — hoje a mesma fonte do texto, no mesmo peso 600.
// 0.32.0: a entrelinha é a de CADA tamanho (40 · 36 · 32 · 28 · 28 · 24), como na escala publicada
// da referência e na web; até aqui era `leadingTight` (1,2) em todos.
const ENTRELINHA_DO_TITULO = {
    text4xl: "text4xlLeading", text3xl: "text3xlLeading", text2xl: "text2xlLeading",
    textXl: "textXlLeading", textLg: "textLgLeading", textBase: "leadingNormal",
};
const titulo = (tamanho) => ({ tamanho, peso: 600, entrelinha: ENTRELINHA_DO_TITULO[tamanho] ?? "leadingTight", fonte: "heading", junto: true });
const PAPEL = {
    h1: titulo("text4xl"), h2: titulo("text3xl"), h3: titulo("text2xl"),
    h4: titulo("textXl"), h5: titulo("textLg"), h6: titulo("textBase"),
    // O lote 146 (a medida 43 de 24/11/2026): o texto corrido em 1,5, como a web e 7 de 9 referências (era 1,7).
    body: { tamanho: "textBase", peso: 400, entrelinha: "leadingNormal", fonte: "ui" },
    "body-sm": { tamanho: "textSm", peso: 400, entrelinha: "leadingNormal", fonte: "ui" },
    "body-xs": { tamanho: "textXs", peso: 400, entrelinha: "leadingNormal", fonte: "ui" },
    code: { tamanho: "textSm", peso: 400, entrelinha: "leadingNormal", fonte: "code" },
};
const COR = {
    default: "foreground", muted: "mutedForeground", subtle: "subtleForeground",
    // `primary` escreve com a LETRA do amarelo (`letraDoAmarelo`, logo abaixo, na folha): no claro, o destaque grafite
    // (ADR-0083, 26/10/2026 — o amarelo não vira letra no claro); no escuro, o amarelo. (~~o amarelo misturado com a cor
    // do texto, decisão de 24/10/2026~~; ~~o amarelo de PREENCHER puro, 1,73:1 no claro~~; ~~o azul no claro~~.)
    primary: "primary", link: "link", danger: "destructive", success: "success",
    warning: "warning", info: "info",
};
// A folha cobre só o que NÃO depende das props — a cor por tom. O resto (tamanho, peso, família)
// é derivado por instância, porque são 10 × 4 × 3 combinações e uma folha com 120 entradas seria
// mais cara de criar do que os objetos que ela pouparia.
const folha = criarFolha((t) => {
    const tons = {};
    for (const [tom, token] of Object.entries(COR)) {
        // ADR-0061: `success`, `info`, `warning` e `destructive` são a cor de FUNDO cheio; a LETRA é o
        // par `-400` de cada tema. Na 0.27.0 este mapa ficou de fora e o texto de tom saía com a cor de
        // fundo — no escuro, ~2,5:1. Achado na 0.28.0; `paleta-adr0061.test.tsx` cobra.
        tons[tom] = { color: letraDoToken(t, token) ?? t.color.foreground };
    }
    // O `primary` escreve com a LETRA do amarelo: no claro, o destaque grafite (ADR-0083); no escuro, o amarelo.
    tons.primary = { color: letraDoAmarelo(t) };
    return tons;
});
/**
 * Texto da Aurea. Sem provider acima, `useAureaTokens` levanta — de propósito: um padrão
 * silencioso aqui desenharia o app inteiro no tema errado sem nada acusar.
 *
 * ⚠ **`fontWeight` não aparece em lugar nenhum deste arquivo, e isso é a ADR-0039.** Na Inter, na Sora
 * e na IBM Plex Mono (ADR-0077; era assim também na Atkinson e na IBM Plex) só Regular, Italic e Bold
 * moram na família principal; Medium e SemiBold são famílias
 * próprias. Pedir peso 600 por `fontWeight` devolveria o Regular sintetizado — **em silêncio**.
 * Quem escolhe a fonte aqui é o `fontFamily`, com o nome PostScript que o provider já resolveu.
 */
export function Text({ type, size, weight: pesoPedido, font: fontePedida, tone = "default", leading, italic = false, align, tracking: trackingPedido, numeric = false, shimmer = false, style, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const sobreAMarca = useSobreAMarca();
    // O alto contraste do app (0-D): o link sublinhado na cor da letra (abaixo).
    const alto = useAltoContraste();
    const sublinhadoDoAlto = alto ? { textDecorationLine: "underline" } : null;
    // Sem `type`, os padrões de sempre (`md`, 400, `ui`, `normal`) — nada muda para quem já usa.
    const papel = type ? PAPEL[type] : undefined;
    const weight = pesoPedido ?? papel?.peso ?? 400;
    // ADR-0077 (0.40.1): o `numeric` vai na fonte de CÓDIGO, a IBM Plex Mono — os valores e os números de identificação,
    // como a `.typography-numeric` da web. A fonte pedida explicitamente (`font`) continua ganhando.
    const font = fontePedida ?? (numeric ? "code" : papel?.fonte ?? "ui");
    const tracking = trackingPedido ?? (papel?.junto ? "tight" : undefined);
    const proprio = React.useMemo(() => {
        const fontSize = size
            ? t.size[TAMANHO[size]] ?? t.size.textBase
            : papel ? t.size[papel.tamanho] ?? t.size.textBase : t.size[TAMANHO.md];
        const razao = leading
            ? t.size[ENTRELINHA[leading]] ?? t.size.leadingNormal
            : papel ? t.size[papel.entrelinha] ?? t.size.leadingNormal : t.size.leadingNormal;
        const escala = t.font[font];
        // O itálico é UMA fonte, não um estilo sintético: `fontStyle:"italic"` faria o sistema
        // inclinar o desenho reto, e a Inter tem itálico desenhado. Só o `ui` o tem — nos outros
        // papéis o pedido cai no peso pedido, que é o comportamento honesto.
        const familia = italic && escala.italic ? escala.italic : escala[weight];
        return {
            fontFamily: familia,
            fontSize,
            // `lineHeight` no RN é ABSOLUTO (dp), não múltiplo — os tokens de entrelinha são razão.
            lineHeight: fontSize * razao,
            // `letterSpacing` também é absoluto: o token é razão de `em` e multiplica o tamanho.
            // É a impedância que a Etapa 2 mediu e resolveu emitindo razão em vez de dp.
            ...(tracking ? { letterSpacing: fontSize * t.tracking[`tracking${tracking[0].toUpperCase()}${tracking.slice(1)}`] } : null),
            ...(align ? { textAlign: align } : null),
            ...(numeric ? { fontVariant: ["tabular-nums"] } : null),
            // O código leva a pele do `code` da web: fundo, canto e um recheio pequeno (a referência).
            ...(type === "code" ? {
                alignSelf: "flex-start", backgroundColor: t.color.surface2, ...canto(t.size.radiusXs),
                // o recheio de lado é 6 (o lote 138c, a medida da referência: era 4), a soma dos dois passos, como na web
                paddingHorizontal: t.size.space1 + t.size.space05, paddingVertical: t.size.space05,
            } : null),
        };
    }, [t, type, papel, size, weight, font, leading, italic, align, tracking, numeric]);
    // 🔴 SOBRE UMA SUPERFÍCIE DA MARCA A COR É FORÇADA, e ela vence até o tom explícito.
    // Medido contra o `primary` nos dois temas: texto comum dá **1,83 no escuro**, esmaecido
    // **1,35**, e `danger` menos ainda. **Nenhum tom alcança os 4,5 da norma sobre o amarelo** —
    // só o `primary-foreground`, com 4,54. Respeitar um `tone` ali dentro seria obedecer a prop e
    // entregar texto que não se lê.
    // ⚠ **A consequência está declarada e não é neutra:** dentro de um cartão da marca não existe
    // texto esmaecido. A hierarquia sai de PESO e TAMANHO.
    // ⚠ E `style` continua por último de propósito: quem passa cor à mão assume a conta.
    if (tone === "link" && !sobreAMarca) {
        // O LINK separa-se do texto por mais que a cor (ADR-0083, 26/10/2026; WCAG 1.4.1). No CLARO, o marca-texto: a letra é
        // o grafite e a faixa amarela a 45% vai num `Text` de DENTRO — fundo num trecho de texto acompanha só as letras, e
        // não a largura da caixa (no React Native a faixa cobre a altura da linha inteira, e não só a metade de baixo como na
        // web; o contraste é o mesmo, 14,79:1). No ESCURO, o amarelo sublinhado — a cor do sublinhado só vale no iOS; no
        // Android ele sai na cor da letra, que já é o amarelo.
        const { children, ...resto } = rest;
        if (t.theme === "light") {
            return (_jsx(TextRN, { style: [s[tone], proprio, sublinhadoDoAlto, style], ...resto, children: _jsx(TextRN, { style: { backgroundColor: t.color.linkMark }, children: children }) }));
        }
        return (_jsx(TextRN, { style: [s[tone], proprio, { textDecorationLine: "underline", textDecorationColor: t.color.linkUnderline }, style], ...resto, children: children }));
    }
    // O brilho (o lote 124, de volta no 142): o mesmo texto, duas vezes — embaixo no TEXTO DE APOIO (o `muted`, inteiro: era o
    // texto a 42%, abaixo de 4,5:1) e cheio na faixa que passa (`TextoBrilhando`). Dentro da marca não há texto de apoio (a
    // regra acima): embaixo vai a tinta dela, e o texto fica parado e legível.
    if (shimmer) {
        const { children, ...resto } = rest;
        const apagado = { color: sobreAMarca ? sobreAMarca.tinta : t.color.mutedForeground };
        return _jsx(TextoBrilhando, { render: (camada) => _jsx(TextRN, { style: [s[tone], sobreAMarca && { color: sobreAMarca.tinta }, proprio, style,
                    camada === "base" && apagado], ...resto, children: children }) });
    }
    return _jsx(TextRN, { style: [s[tone], sobreAMarca && { color: sobreAMarca.tinta }, proprio, style], ...rest });
}
const PESO = { normal: 400, medium: 500, semibold: 600, bold: 700 };
const ALINHA = { start: "left", center: "center", end: "right", justify: "justify" };
function papelDe(type, { color, weight, align, truncate, style, ...rest }) {
    return (_jsx(Text, { ...rest, type: type, tone: color === "muted" ? "muted" : "default", weight: weight ? PESO[weight] : undefined, numberOfLines: truncate ? 1 : rest.numberOfLines, style: [align ? { textAlign: ALINHA[align] } : null, style] }));
}
/** Título. Marca `accessibilityRole="header"` sozinho, como a referência. */
export function Heading({ type = "h1", accessibilityRole = "header", ...rest }) {
    // O nível vai junto: no aparelho o leitor de tela não usa nível, e a prop é ignorada; no navegador (`react-native-web`)
    // o título sem `aria-level` vira sempre `<h1>` — medido no site: 28 `h1` na página do Heading (bloco 1, 23/10/2026).
    const nivel = { "aria-level": Number(type.slice(1)) };
    return papelDe(type, { accessibilityRole, ...nivel, ...rest });
}
/** Parágrafo de texto corrido, em três tamanhos: 16, 14 e 12. */
export function Paragraph({ type = "body", ...rest }) {
    return papelDe(type, rest);
}
/** Um trecho curto de código no meio da frase, com a fonte mono e o fundo do `code` da web. */
export function Code(props) {
    return papelDe("code", props);
}
