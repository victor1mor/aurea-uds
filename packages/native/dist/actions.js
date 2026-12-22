import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Aurea nativo — `Button` e `IconButton`, sobre `Pressable`.
//
// ── A API: DOIS EIXOS, e o atalho da web NÃO atravessa ───────────────────────────────────────
// Medida a ficha da web antes de escrever (passo 1 do BUILDING.md). Lá existem TRÊS props que
// pintam a mesma coisa, e a própria ficha diz qual é qual: *"`variant` é atalho para o par
// (appearance, tone). Os treze nomes continuam valendo e pintam exatamente o mesmo; a API de dois
// eixos é appearance + tone"* — a ADR-0044.
//
// O `variant` existe lá porque a Aurea **está publicada** e aqueles treze nomes são contrato com
// quem instalou. **Aqui não há nada publicado**, e nascer com o atalho seria nascer com a dívida:
// dois caminhos para a mesma pintura, e a próxima sessão perguntando qual é o certo. Então o
// nativo tem `appearance` + `tone`, e só.
//
// ── O que ficou de fora, com o motivo (passo 5: escopo menor que a referência) ───────────────
//   `href`      — não há navegação por documento no RN; link é `Linking.openURL`, do app;
//   `type`      — `submit`/`reset` são de `<form>`, que não existe;
//   `kbd`       — atalho de teclado impresso no botão não faz sentido no toque;
//   ~~`loading`~~ — entrou na 0.80.0 (o Victor, 24/11/2026: *"Igual à web"*), com o anel do `Spinner` (`giro.tsx`);
//   `appearance:"nav"` — é a pele do item de navegação, e quem a consome é o `BottomNav`/`NavList`
//                 do Lote 3. Aparência sem consumidor é a ADR-0034 ("ter a variante não é usar").
import * as React from "react";
import { AccessibilityInfo, Animated, Platform, Pressable, Share, View } from "react-native";
import { aroDoEstilo, brilhoDoBotao, canto, comOpacidade, criarFolha, fioDoAcabamento, misturaOpaca, preenchimento, REACAO_AO_TOQUE, estadoAcessivel, dentroDaBorda } from "./estilos.js";
import { AnelQueGira } from "./giro.js";
import { driverNativo, useReduceMotion } from "./movimento.js";
import { TextoQueTroca, useCorQueMuda, useIconeQueTroca, useLarguraQueAcompanha, useSegurar } from "./vida.js";
import { GlifoParado, Icon } from "./icon.js";
import { Text } from "./text.js";
import { AvisosContext, useAltoContraste, useDirecaoRtl, useAureaStrings, useAureaTheme, useAureaTokens, useSobreAMarca } from "./theme.js";
const MEDIDA = {
    xs: (s) => ({ altura: s.controlHSm, recheio: s.space3, vao: s.space1 + s.space05 }),
    sm: (s) => ({ altura: s.touchControlHSm, recheio: s.space3 + s.space05, vao: s.space1 + s.space05 }),
    md: (s) => ({ altura: s.touchControlHMd, recheio: s.space4, vao: s.space2 }),
    lg: (s) => ({ altura: s.touchControlHLg, recheio: s.space5, vao: s.space2 + s.space05 }),
    xl: (s) => ({ altura: s.touchControlHLg + s.space2, recheio: s.space6, vao: s.space2 + s.space05 }),
};
// O degrau do `Text` do nativo, que sobe um em relação à web (ADR-0050): `xs` é 14, `base` é 16 e
// `lg` é 18.
const FONTE = {
    xs: "xs", sm: "xs", md: "base", lg: "lg", xl: "lg",
};
// O ícone acompanha a altura nova: 16 até o `sm` (40), 20 no `md` (48), 24 do `lg` (56) para cima.
// Era 16 até o `md` e 20 no `lg` e no `xl`, quando o `md` tinha 36.
const ICONE = {
    xs: "sm", sm: "sm", md: "md", lg: "lg", xl: "lg",
};
// O lado do ícone em cada degrau — o mesmo da escala do `Icon` —, para a rodinha do ocupado ter o tamanho do ícone.
const LADO_DO_ICONE = {
    sm: (t) => t.size.iconSm, md: (t) => t.size.iconMd, lg: (t) => t.size.iconLg,
};
/** Par (fundo, texto, borda) por tom, para cada aparência. Tudo de token, nada cru. */
function pintar(t, tone) {
    const m = {
        neutral: { solido: t.color.secondary, texto: t.color.secondaryForeground, sobre: t.color.foreground },
        // ⚠ O TOM DA MARCA TEM DUAS CORES, e confundi-las foi defeito publicado na `0.8.2`.
        //
        // `solido` é o amarelo da marca, que é FUNDO: o texto por cima é escuro e lê bem.
        // `sobre` é o mesmo amarelo virando TEXTO — e aí ele some. Medido sobre o fundo do tema
        // claro: **1,73:1**, contra os 4,5:1 que a WCAG exige para texto normal. No escuro dá 10,34.
        //
        // O token certo existe desde sempre e é o `link`: mesmo matiz (86.047), mais escuro,
        // **5,02:1** no claro — e no escuro ele É o amarelo da marca, então nada muda lá. A
        // identidade não foi tocada: o amarelo de preencher continua invariável, como manda o
        // `CLAUDE.md`. O que mudou é qual dos dois se usa para ESCREVER.
        //
        // ⚠ Achado pelo app na tela de entrar, não por teste nosso — os 1430 passavam por cima.
        brand: { solido: t.color.primary, texto: t.color.primaryForeground, sobre: t.color.link },
        // ⚠ MESMO DEFEITO DO TOM DA MARCA, achado por medir os outros tons em vez de parar no
        // primeiro: `destructive` escrito sobre o tema claro dá **4,30:1** — reprova por pouco, mas
        // reprova. O `danger400` passa nos DOIS temas (6,86 no claro, 7,47 no escuro), e não é
        // invenção: o `Input` já usa esse token para a borda de inválido.
        // O `solido` continua no `destructive`, porque ali ele é FUNDO e o texto por cima é claro.
        danger: { solido: t.color.destructive, texto: t.color.destructiveForeground, sobre: t.color.danger400 ?? t.color.destructive },
        // `sobre` é a LETRA do tom em cima da superfície (contorno, fantasma): o par `-400`. Desde a
        // 0.27.0 (ADR-0061) o `success`/`warning`/`info` é o fundo cheio, fundo demais para letra no escuro.
        success: { solido: t.color.success, texto: t.color.successForeground, sobre: t.color.success400 ?? t.color.success },
        warning: { solido: t.color.warning, texto: t.color.warningForeground, sobre: t.color.warning400 ?? t.color.warning },
        info: { solido: t.color.info, texto: t.color.infoForeground, sobre: t.color.info400 ?? t.color.info },
    };
    return m[tone];
}
/**
 * O mesmo par, corrigido quando a peça está DENTRO de um `Card variant="brand"`.
 *
 * 🔴 **Sem isto o botão não existe sobre o amarelo — medido nas quatro aparências, 17/09/2026:**
 * cheio neutro **1,61** no claro · cheio da marca **1,00** (amarelo no amarelo) · contornado
 * **1,38** no claro · só-texto **1,83** no escuro. O `Card variant="brand"` EXIGE `action` no
 * tipo, então o cartão obrigava a ter um botão e não dava a ele nenhuma forma de aparecer.
 *
 * A saída não é paleta nova: **uma única cor do sistema passa de 3:1 contra o amarelo nos dois
 * temas**, e é a tinta que o cartão já manda para dentro (4,54). Então aqui:
 *
 * - **cheio** — o fundo vira a TINTA e a letra vira o amarelo do cartão. O botão fica escuro
 *   sobre o amarelo, que é o único desenho que se enxerga nos dois temas;
 * - **contornado e sem fundo** — contorno e letra viram a tinta.
 *
 * ~~⚠ **O tom pedido é IGNORADO aqui**~~ — **E7, 25/09/2026: no botão CHEIO com tom, ele vale.**
 * O Victor quis as cores (confirmar em verde, "agora não" em vermelho). Medido antes, nos dois
 * temas: a letra sobre o próprio fundo do botão passa sempre (sucesso 6,3 e 9,39; perigo 4,57 e
 * 6,32), mas o FUNDO do botão contra o amarelo não se distingue (sucesso no escuro **1,00**,
 * perigo 1,51, aviso 1,36; no claro perigo 2,50) — o formato sumiria. Então o botão cheio com tom
 * mantém a cor dele e ganha **contorno na tinta do cartão** (4,54 contra o amarelo): a cor diz o
 * que ele faz, o contorno diz onde ele está.
 *
 * ⚠ **No contornado e no sem fundo o tom continua ignorado**: ali a letra colorida fica direto
 * sobre o amarelo, e nenhum tom passa de 4,5 — obedecer entregaria um botão ilegível. O neutro e
 * o da marca também seguem na tinta (neutro 1,61; marca é amarelo no amarelo, 1,00).
 */
const TONS_COM_COR = new Set(["success", "danger", "warning", "info"]);
/**
 * SEM LINHA (16/10/2026), a "C" da bancada, escolhida pelo Victor: no tema CLARO, a letra do botão de CONTORNO com tom de
 * estado vai 20% para a cor do texto. O fundo é o tom a 16%, e o azul do claro, que já fica perto do limite contra a
 * página branca, caía a 4,02:1 sobre ele (o mínimo é 4,5). Fora disso, a letra de sempre. O par da web está no fim do
 * `aurea.css` (`[data-theme="light"] .btn-outline.btn-tone-*`).
 */
function corDaLetra(t, tone, appearance, marca, sobre) {
    const deEstado = tone === "info" || tone === "success" || tone === "warning" || tone === "danger";
    return appearance === "outline" && !marca && deEstado && t.theme === "light" ? misturaOpaca(sobre, t.color.foreground, 0.8) : sobre;
}
function pintarSobreAMarca(base, marca, tone, appearance) {
    if (marca == null)
        return base;
    if (appearance === "solid" && TONS_COM_COR.has(tone))
        return { ...base, contorno: marca.tinta };
    return { solido: marca.tinta, texto: marca.fundo, sobre: marca.tinta };
}
const folha = criarFolha((t) => ({
    // ⚠ O ALVO DE TOQUE, e é a decisão mais importante deste arquivo.
    //
    // Medido em 03/09/2026: `targetMin` da Aurea é **44 dp**, e a escala de controle é
    // xs=26 · sm=30 · md=36 · lg=42 · xl=50. **Três das cinco alturas são menores que o alvo
    // mínimo** — e a altura vem de token de densidade, que é identidade e não se mexe.
    //
    // A saída óbvia seria `hitSlop`, e ela está ERRADA. Pesquisado em 03/09/2026: o `hitSlop`
    // expande a área do DEDO e **não é levado em conta pelo TalkBack** — o retângulo que o leitor
    // de tela explora continua o visual. Quem usa leitor ficaria com o alvo pequeno, que é
    // exatamente quem mais precisa do alvo grande. A recomendação corrente é `minHeight`/padding
    // explícito, e é o que está aqui.
    //
    // Como isto NÃO mexe no desenho: o `Pressable` tem `minHeight: targetMin` e centraliza; quem
    // pinta fundo, borda e raio é a `caixa` interna, com a altura do token. O botão continua com
    // 36 dp de desenho e passa a ter 44 de alvo — e o leitor de tela enxerga os 44, porque o
    // elemento acessível é o `Pressable`, não um retângulo invisível ao lado dele.
    // 0.32.0: com a escala de toque, o `md` (48) e o `lg` (56) já passam do alvo sozinhos; o `sm`
    // (40) e o `xs` (32) continuam ganhando os 44 por aqui.
    // E2 (25/09/2026): SEM `alignSelf`. O botão obedece o pai, como na referência (a folha do botão dela
    // não fixa alinhamento) e como o `.btn` da web num `.stack`. Era `alignSelf: "flex-start"`, e ele
    // vencia o `alignItems: "center"` do pai: o botão do `EmptyState` ficava à esquerda com o resto
    // no meio. ⚠ A consequência, decidida pelo Victor: numa coluna sem alinhamento o botão ESTICA,
    // como na web. "Do tamanho do texto" se diz no pai — `Stack align="start"`.
    alvo: { minHeight: t.size.targetMin, justifyContent: "center" },
    alvoLargura: { alignSelf: "stretch" },
    caixa: {
        flexDirection: "row", alignItems: "center", justifyContent: "center",
        ...canto(t.size.radiusControl), // 999 — pill, identidade INTOCÁVEL
        borderWidth: t.size.borderWidth,
    },
    // `.btn:active` e `.btn:disabled` do core — os números moram no `estilos.ts` desde que o
    // `Card` com `onPress` passou a reagir igual (R-04, 24/09/2026).
    ...REACAO_AO_TOQUE,
}));
// GAR-14 · o compartilhar do nativo. Ver a prop `share`.
async function compartilhar(dados, avisos, strings) {
    if (Platform.OS !== "web") {
        // O iOS manda o `url` como link de verdade e o `message` como texto; o Android só lê o `message`.
        const mensagem = [dados.text, dados.url].filter(Boolean).join(" ");
        try {
            await Share.share(Platform.OS === "ios" && dados.url
                ? { url: dados.url, message: dados.text, title: dados.title }
                : { message: mensagem, title: dados.title });
        }
        catch { /* a pessoa fechou, ou o sistema recusou: não há o que dizer */ }
        return;
    }
    // O alvo nativo não tem os tipos do navegador: só o pedaço que se usa aqui (como no E16).
    const g = globalThis;
    const nav = g.navigator;
    const url = dados.url ?? g.location?.href ?? "";
    const pacote = { url, ...(dados.title ? { title: dados.title } : null), ...(dados.text ? { text: dados.text } : null) };
    if (typeof nav?.share === "function" && (typeof nav.canShare !== "function" || nav.canShare(pacote))) {
        try {
            await nav.share(pacote);
            return;
        }
        catch (e) {
            if (e?.name === "AbortError")
                return;
        }
    }
    const avisar = (falhou) => {
        const texto = falhou ? strings.linkCopyFailed : strings.linkCopied;
        // O "Link copiado" fica 2 s (o lote 132; era 1,5), como na web e como o "copiado" do bloco de código.
        avisos?.add(falhou ? { title: texto, description: url, type: "danger", duration: 0 } : { title: texto, type: "success", duration: 2000 });
        AccessibilityInfo.announceForAccessibility(texto);
    };
    try {
        if (typeof nav?.clipboard?.writeText !== "function")
            throw new Error("sem área de transferência");
        await nav.clipboard.writeText(url);
        avisar(false);
    }
    catch {
        avisar(true);
    }
}
/** O toque do botão com o `share`: o `onPress` do app primeiro, depois o compartilhar. O `Button` e
 *  o `IconButton` usam o mesmo — com um só, os dois não divergem. */
function useToqueComShare(share, onPress) {
    const avisos = React.useContext(AvisosContext);
    const strings = useAureaStrings();
    if (!share)
        return onPress;
    return (e) => { onPress?.(e); void compartilhar(share, avisos, strings); };
}
/**
 * Botão. `Pressable` do RN, alvo ≥ `--target-min`, pele de token.
 *
 * ⚠ **`disabled` no RN não tira da ordem de foco como o `:disabled` do HTML** — ele bloqueia o
 * toque e marca `accessibilityState.disabled`, e o leitor de tela ainda alcança e anuncia
 * "desativado". Isso é MELHOR do que o `:disabled` da web para o caso que a ficha do `Button`
 * descreve: lá, um botão desabilitado some da ordem de foco e a explicação pendurada nele não é
 * lida por ninguém. Aqui não há o dilema, então não há o par `aria-disabled` — um só basta.
 */
export function Button(props) {
    return _jsx(CorpoDoBotao, { ...props });
}
/** Os acabamentos (ADR-0086) do `Button` e do `IconButton`: o brilho só no principal, o fio só no de fundo suave. A marca
 *  no navegador (`dataSet`) é a mesma da web (`data-glow`, `data-ring`), e a varredura do site reconhece o fio. */
function acabamentoDoBotao(t, glow, ring, appearance, tone, disabled, corDoTexto, alto = false) {
    const comBrilho = !!glow && appearance === "solid" && tone === "brand" && !disabled;
    const comFio = !!ring && appearance === "outline";
    // O ALTO CONTRASTE do app (0-D, ADR-0090, a forma "C"): o contorno do botão POR DENTRO (o aro, nunca borda) — o
    // `primaryForeground` no principal, o `inputStrong` nos outros, como a web (`[data-contrast="high"] .btn`).
    const anel = alto ? aroDoEstilo(t, appearance === "solid" && tone === "brand" ? t.color.primaryForeground : t.color.inputStrong, 1) : null;
    const acabamento = comBrilho || comFio || anel
        ? { boxShadow: [...(comBrilho ? [brilhoDoBotao(t)] : []), ...(comFio ? [fioDoAcabamento(t, tone, corDoTexto)] : []), ...(anel ? [anel] : [])] }
        : null;
    // `aureaContrast`: a marca do aro do alto contraste no navegador, que a varredura do site reconhece (0.70.0).
    const marcaDoAcabamento = glow !== undefined || ring !== undefined || anel
        ? { dataSet: { ...(glow !== undefined ? { glow: String(glow) } : null), ...(ring !== undefined ? { ring: String(ring) } : null),
                ...(anel ? { aureaContrast: "high" } : null) } }
        : {};
    return { acabamento, marcaDoAcabamento };
}
/** O corpo do `Button`. `semRecuo` é só do `LinkButton`: sem recuo, sem borda e sem altura. */
function CorpoDoBotao({ children, appearance: aparenciaPedida, tone: tomPedido, size = "md", leadingIcon, trailingIcon, leading, trailing, icons, fullWidth = false, pressed, disabled: desativadoPedido, loading = false, loadingText, accessibilityLabel, semRecuo = false, share, glow, ring, onPress, onHoldConfirm, holdDuration = 1200, holdConfirmed, ...rest }) {
    // Ocupado trava o toque como desativado, igual à web (`off = disabled || loading`), e o leitor ouve os dois.
    const disabled = !!desativadoPedido || loading;
    // 0.71.0 (o D3, como a web e a referência): sem `appearance` nem `tone`, o botão é o principal (cheio, na marca). Quem
    // pede um dos eixos continua com o outro no de antes (cheio, neutro) — `appearance="ghost"` sozinho não vira amarelo.
    const appearance = aparenciaPedida ?? "solid";
    // O botão de ligar (`pressed`) sem tom continua neutro, como na web: o estado não pinta o botão aqui, e o principal
    // ligado e desligado seriam iguais.
    const tone = tomPedido ?? (aparenciaPedida === undefined && pressed === undefined ? "brand" : "neutral");
    const t = useAureaTokens();
    const aoTocar = useToqueComShare(share, onPress);
    const s = folha(t);
    const marca = useSobreAMarca();
    const cor = pintarSobreAMarca(pintar(t, tone), marca, tone, appearance);
    const corDaBorda = marca?.tinta ?? t.color.border;
    const medida = MEDIDA[size](t.size);
    const caixa = React.useMemo(() => ({
        height: medida.altura,
        // Lote 145: o recheio desconta a borda transparente (a borda não empurra o texto, como o campo da 0.91.0).
        paddingHorizontal: dentroDaBorda(t, medida.recheio),
        gap: medida.vao,
        // Sem linha (16/10/2026): o de CONTORNO, sem a linha, ganha o fundo — o tom a 16%, o neutro a 10%. A letra do tom de
        // estado, no claro, vai 20% para a cor do texto (`corDaLetra`): a "C" da bancada.
        backgroundColor: appearance === "solid" ? cor.solido
            // Dentro do cartão da marca, a mesma tinta escura do campo (a 14%): o branco a 10% clareava o amarelo e sumia.
            : appearance === "outline" ? (marca ? comOpacidade(marca.tinta, 0.14)
                : tone && tone !== "neutral" ? comOpacidade(cor.solido, 0.16) : preenchimento(t, 2))
                : "transparent",
        borderColor: "transparent",
        // E18 (29/10/2026): o de largura inteira NÃO leva `flex: 1`. Dentro do alvo (uma coluna com o mínimo de 44), ele zerava
        // a base e a caixa ficava com a altura do alvo — 44 em todo tamanho. Como na referência, a altura é a do tamanho, e quem
        // estica de lado é o `alignSelf: "stretch"` do alvo (`alvoLargura`).
        // A regra do botão-link da referência: `height: auto; padding: 0`, e a do botão dela já
        // tem `border-width: 0`. A borda transparente de 1 empurraria o texto 1 para dentro.
        ...(semRecuo ? { height: undefined, paddingHorizontal: 0, borderWidth: 0 } : null),
    }), [medida.altura, medida.recheio, medida.vao, appearance, cor.solido, cor.contorno, corDaBorda, semRecuo, marca, tone, t]);
    const corDoTexto = appearance === "solid" ? cor.texto : corDaLetra(t, tone, appearance, marca, cor.sobre);
    // Ocupado com `loadingText`: o texto troca pelo dele; com `false`, sai, e o botão vira círculo (só sem largura inteira).
    const vaiTrocar = loading && loadingText !== undefined;
    const conteudo = vaiTrocar ? (loadingText === false ? null : loadingText) : children;
    const circulo = vaiTrocar && loadingText === false && !fullWidth && !semRecuo;
    const formaDoCirculo = circulo ? { width: medida.altura, paddingHorizontal: 0 } : null;
    const nomeDoCirculo = circulo && accessibilityLabel == null && typeof children === "string" ? children : accessibilityLabel;
    const alto = useAltoContraste();
    const { acabamento, marcaDoAcabamento } = acabamentoDoBotao(t, glow, ring, appearance, tone, disabled, corDoTexto, alto && !semRecuo);
    // O BOTÃO QUE SE TRANSFORMA (o lote 124, ADR-0096): o texto troca pelo `TextoQueTroca` (só as letras que mudam sobem)
    // e a largura acompanha com a mola suave (`useLarguraQueAcompanha`). O conteúdo é uma função da cor, porque o cheio do
    // "segurar" desenha o mesmo conteúdo em outra cor.
    // OS ÍCONES QUE TROCAM (o lote 149 — a ADR-0096 já dizia que o nativo tinha, e o código não tinha): o ícone de cada encaixe
    // que muda sai no lugar dele (a seta para a frente; o resto encolhendo) e o novo entra; o visto se desenha. O `Icon` de
    // dentro não faz a troca dele (`GlifoParado`), como na chave de tema: quem anima aqui é o botão. Ocupado, o ícone da frente
    // sai (a rodinha toma o lugar dele).
    const trocaDaFrente = useIconeQueTroca(loading ? undefined : leadingIcon);
    const trocaDeTras = useIconeQueTroca(circulo ? undefined : trailingIcon);
    const ladoDoIcone = LADO_DO_ICONE[ICONE[size]](t);
    const desenhoDoIcone = (nome, cor) => _jsx(GlifoParado.Provider, { value: true, children: _jsx(Icon, { name: nome, size: ICONE[size], color: cor, icons: icons }) });
    const encaixe = (troca, nome, cor) => !troca
        ? desenhoDoIcone(nome, cor)
        : _jsx(Animated.View, { onLayout: troca.aoMedir, style: troca.estiloDeQuemEntra, children: troca.recorte
                ? _jsx(View, { style: { width: ladoDoIcone, height: ladoDoIcone }, children: _jsx(Animated.View, { style: { position: "absolute", left: 0, top: 0, bottom: 0, overflow: "hidden",
                            width: troca.recorte.interpolate({ inputRange: [0, 1], outputRange: [0, ladoDoIcone] }) }, children: _jsx(View, { style: { width: ladoDoIcone }, children: desenhoDoIcone(nome, cor) }) }) })
                : desenhoDoIcone(nome, cor) });
    const fantasmas = [trocaDaFrente, trocaDeTras].map((troca, i) => troca.fantasma && troca.estiloDoFantasma
        ? _jsx(Animated.View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: troca.estiloDoFantasma, children: desenhoDoIcone(troca.fantasma.nome, corDoTexto) }, `f${i}-${troca.fantasma.n}`)
        : null);
    const textoDoBotao = (cor, letra) => _jsx(Text, { size: FONTE[size], weight: 500, leading: "normal", style: { color: cor }, children: letra });
    const linha = (cor, vivo) => _jsxs(_Fragment, { children: [loading
                ? _jsx(AnelQueGira, { lado: LADO_DO_ICONE[ICONE[size]](t), cor: cor, acessibilidade: { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" } })
                : _jsxs(_Fragment, { children: [leading ?? null, leadingIcon ? encaixe(vivo ? trocaDaFrente : null, leadingIcon, cor) : null] }), typeof conteudo === "string"
                // E1 (25/09/2026): entrelinha NORMAL (1,5), como o rótulo do botão da referência. A Inter pede 1,21, a Sora 1,26 e
                // a IBM Plex Mono 1,3 (medido na `hhea`, 22/10/2026) — todas cabem nesta linha; no Android o RN corta o que passa
                // da linha, e a perna do g, do p e do ç sumia.
                ? (vivo ? _jsx(TextoQueTroca, { render: (x) => textoDoBotao(cor, x), children: conteudo }) : textoDoBotao(cor, conteudo))
                : conteudo, trailingIcon && !circulo ? encaixe(vivo ? trocaDeTras : null, trailingIcon, cor) : null, circulo ? null : trailing ?? null] });
    const chaveDaForma = `${typeof conteudo === "string" ? conteudo : ""}|${loading ? 1 : 0}|${circulo ? 1 : 0}|${String(leadingIcon ?? "")}|${String(trailingIcon ?? "")}`;
    const largura = useLarguraQueAcompanha(chaveDaForma, !fullWidth && !semRecuo, linha(corDoTexto, false));
    const [larguraDaCaixa, setLarguraDaCaixa] = React.useState(0);
    // SEGURAR PARA CONFIRMAR: o cheio é uma cópia do conteúdo, na cor cheia do tom (o vermelho, no perigo; o principal,
    // fora dele), com a largura do tempo que passou.
    const segurar = useSegurar({ ativo: !!onHoldConfirm && !disabled, duracao: holdDuration, aoConfirmar: onHoldConfirm, confirmado: holdConfirmed });
    // A caixa é a `View` de sempre; só o botão de segurar, que balança, usa a caixa animada. O fundo muda de tom com a mola (o
    // lote 149) pela cor, quadro a quadro, sem trocar a caixa.
    const CaixaDoBotao = (segurar ? Animated.View : View);
    const fundoQueMuda = useCorQueMuda(String(caixa.backgroundColor));
    const corDoCheio = tone === "danger" ? { fundo: t.color.destructive, texto: t.color.destructiveForeground } : { fundo: t.color.primary, texto: t.color.primaryForeground };
    return (_jsx(Pressable, { disabled: disabled, onPress: segurar ? undefined : aoTocar, onPressIn: segurar?.onPressIn, onPressOut: segurar?.onPressOut, delayLongPress: segurar ? holdDuration * 4 : undefined, accessibilityRole: "button", accessibilityLabel: nomeDoCirculo, ...estadoAcessivel({ disabled: !!disabled, pressed, ...(loading ? { busy: true } : null) }), style: ({ pressed: tocando }) => [
            s.alvo, fullWidth && s.alvoLargura,
            tocando && s.pressionado, disabled && s.inerte,
        ], ...rest, children: _jsxs(CaixaDoBotao, { onLayout: (e) => { largura.aoMedir(e); setLarguraDaCaixa(e.nativeEvent.layout.width); }, style: [s.caixa, caixa, fundoQueMuda !== caixa.backgroundColor ? { backgroundColor: fundoQueMuda } : null, formaDoCirculo, acabamento, largura.estilo, segurar && { overflow: "hidden", transform: [{ translateX: segurar.balanco }] }], ...marcaDoAcabamento, children: [linha(corDoTexto, true), fantasmas, segurar
                    // A janela do cheio tem a largura do botão e CORRE da esquerda (−largura) até o lugar (0); o conteúdo dentro
                    // dela anda ao contrário, e por isso fica parado na tela. Só `transform`: anda no motor do aparelho.
                    // `aria-hidden` (o AUR-026): no navegador as duas props do aparelho não escondem, e o nome do botão saía em dobro
                    // ("Hold to delete Hold to delete") — a cópia do cheio entrava na conta. No aparelho, o mesmo que as duas.
                    ? _jsx(Animated.View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", "aria-hidden": true, style: { position: "absolute", left: 0, top: 0, bottom: 0, width: larguraDaCaixa, overflow: "hidden", backgroundColor: corDoCheio.fundo,
                            transform: [{ translateX: segurar.progresso.interpolate({ inputRange: [0, 1], outputRange: [-larguraDaCaixa, 0] }) }] }, children: _jsx(Animated.View, { style: [s.caixa, caixa, { width: larguraDaCaixa, backgroundColor: "transparent",
                                    transform: [{ translateX: segurar.progresso.interpolate({ inputRange: [0, 1], outputRange: [larguraDaCaixa, 0] }) }] }], children: linha(corDoCheio.texto, false) }) })
                    : null, largura.copia
                    ? _jsx(View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", "aria-hidden": true, style: { position: "absolute", left: 0, top: 0, width: 10000, opacity: 0, flexDirection: "row" }, children: _jsx(View, { onLayout: largura.aoMedirCopia, style: [s.caixa, caixa, formaDoCirculo, { alignSelf: "flex-start" }], children: largura.copia }) })
                    : null] }) }));
}
/** Botão-texto sem recuo nem caixa, alinhado com o texto em volta. O `LinkButton` da referência. */
export function LinkButton(props) {
    return _jsx(CorpoDoBotao, { ...props, appearance: "ghost", semRecuo: true });
}
/**
 * Botão REDONDO, só glifo.
 *
 * O raio é o da cápsula (`radiusControl`, 999) num quadrado, e um quadrado com raio 999 é um
 * círculo — o mesmo que o `.btn-icon` do core faz. Decisão do Victor, 25/09/2026 (ADR-0052): era
 * `--radius-md`/`--radius-sm`, e a referência faz o botão só de ícone redondo.
 *
 * ⚠ **`label` é obrigatório no tipo**, e é a única prop deste pacote que obriga texto. Um ícone
 * sozinho não diz nada a quem não o vê, e deixar isso opcional é o mesmo que deixá-lo vazio.
 */
export function IconButton({ icon, name, ...props }) {
    return _jsx(BotaoDeIcone, { ...props, name: (name ?? icon) });
}
/**
 * Quanto a ÁREA DE TOQUE do `IconButton` passa do círculo desenhado, de cada lado — R-24
 * (08/10/2026). O alvo é o maior entre o desenho e o `targetMin` (44), centrado; o círculo de
 * `md` tinha 36, e sobravam 4 de cada lado. O `Badge` preso usa isto para se prender ao CÍRCULO,
 * e não ao canto da área de toque — medido: preso à área de toque, o selo ficava 4 para fora.
 * 0.32.0: com a escala de toque o `md` tem 48 e a folga é 0; sobra no `sm` (40: 2) e no `xs`.
 */
export function folgaDoToque(t, size = "md") {
    const lado = MEDIDA[size](t.size).altura;
    return Math.max(0, (Math.max(lado, t.size.targetMin) - lado) / 2);
}
/** O corpo do `IconButton`. A cor própria do ícone (`corDoIcone`) é só do `ThemeToggle`: o
 *  `IconButton` público não tem cor solta, e dentro do cartão da marca ela não vale (a tinta vence). */
function BotaoDeIcone({ name, label, appearance = "ghost", tone = "neutral", size = "md", icons, pressed, disabled, corDoIcone, pesoDoIcone, giroDoIcone, empurraoDoIcone = 0, share, glow, ring, onPress, ...comSobras }) {
    // Quem chama de JavaScript, sem o tipo, ainda pode mandar `leading`/`trailing`: elas não descem ao `Pressable`.
    const { leading: _antes, trailing: _depois, ...rest } = comSobras;
    const t = useAureaTokens();
    const aoTocar = useToqueComShare(share, onPress);
    const s = folha(t);
    const marca = useSobreAMarca();
    const cor = pintarSobreAMarca(pintar(t, tone), marca, tone, appearance);
    const corDaBorda = marca?.tinta ?? t.color.border;
    // O círculo tem a altura do botão do mesmo tamanho (o só-ícone da referência: `aspect-ratio: 1`).
    const lado = MEDIDA[size](t.size).altura;
    const corDaLetraDoIcone = corDoIcone && !marca ? corDoIcone : appearance === "solid" ? cor.texto : corDaLetra(t, tone, appearance, marca, cor.sobre);
    const alto = useAltoContraste();
    const { acabamento, marcaDoAcabamento } = acabamentoDoBotao(t, glow, ring, appearance, tone, disabled, corDaLetraDoIcone, alto);
    // O SOL E A LUA TROCAM GIRANDO (o lote 124, só o `ThemeToggle`): o glifo novo entra de um quarto de volta, pequeno, com
    // a mola firme. O primeiro desenho não gira, e quem pediu menos movimento vê a troca de uma vez.
    const reduzir = useReduceMotion();
    const rtl = useDirecaoRtl();
    const giro = React.useRef(new Animated.Value(1)).current;
    const nomeDeAntes = React.useRef(name);
    React.useEffect(() => {
        const antes = nomeDeAntes.current;
        nomeDeAntes.current = name;
        if (!giroDoIcone || antes === name || reduzir !== false)
            return;
        giro.setValue(0);
        const a = Animated.spring(giro, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [name, giroDoIcone, reduzir, giro, t.spring.springFirm]);
    const caixa = React.useMemo(() => ({
        height: lado, width: lado, paddingHorizontal: 0,
        ...canto(t.size.radiusControl),
        // Sem linha (16/10/2026): o de contorno ganha o fundo, como o `Button` — a tinta do cartão da marca, o tom, ou o neutro.
        backgroundColor: appearance === "solid" ? cor.solido
            : appearance === "outline" ? (marca ? comOpacidade(marca.tinta, 0.14)
                : tone && tone !== "neutral" ? comOpacidade(cor.solido, 0.16) : preenchimento(t, 2))
                : "transparent",
        borderColor: "transparent",
    }), [t, lado, appearance, cor.solido, cor.contorno, corDaBorda, marca, tone]);
    return (_jsx(Pressable, { disabled: disabled, onPress: aoTocar, accessibilityRole: "button", accessibilityLabel: label, ...estadoAcessivel({ disabled: !!disabled, pressed }), style: ({ pressed: tocando }) => [
            // Largura FIXA, como o só-ícone da referência: ele nunca estica,
            // nem numa coluna sem alinhamento. O alvo é o maior entre o desenho e o `targetMin`.
            s.alvo, { width: Math.max(lado, t.size.targetMin), alignItems: "center" },
            tocando && s.pressionado, disabled && s.inerte,
        ], ...rest, children: _jsx(View, { style: [s.caixa, caixa, acabamento], ...marcaDoAcabamento, children: _jsx(Animated.View, { style: giroDoIcone ? { opacity: giro, transform: [
                        // o ícone EMPURRA PARA O LADO ESCOLHIDO (o lote 149): chega andando `space1` no sentido do tema escolhido
                        { translateX: giro.interpolate({ inputRange: [0, 1], outputRange: [-empurraoDoIcone * (rtl ? -1 : 1) * t.size.space1, 0] }) },
                        { rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ["-90deg", "0deg"] }) },
                        { scale: giro.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }
                    ] } : null, children: _jsx(GlifoParado.Provider, { value: !!giroDoIcone, children: _jsx(Icon, { name: name, size: ICONE[size], icons: icons, weight: pesoDoIcone, color: corDaLetraDoIcone }) }) }) }) }));
}
export function ThemeToggle(props) {
    const { theme, toggleTheme } = useAureaTheme();
    const t = useAureaTokens();
    const s = useAureaStrings();
    const escuro = theme === "dark";
    return (_jsx(BotaoDeIcone, { ...props, name: escuro ? "sun" : "moon", label: escuro ? s.themeToLight : s.themeToDark, corDoIcone: escuro ? t.color.primary : t.color.foreground, pesoDoIcone: "fill", giroDoIcone: true, empurraoDoIcone: escuro ? 1 : -1, onPress: toggleTheme }));
}
/** O botão de fechar: círculo neutro com o X, que já se chama "Close"/"Fechar". */
export function CloseButton({ label, onPress, disabled, icons, children, testID }) {
    const t = useAureaTokens();
    const s = useAureaStrings();
    const lado = t.size.touchControlHSm;
    return (_jsx(Pressable, { disabled: disabled, onPress: onPress, accessibilityRole: "button", accessibilityLabel: label ?? s.close, ...estadoAcessivel({ disabled: !!disabled }), hitSlop: t.size.space3, testID: testID, style: ({ pressed: tocando }) => [
            { width: lado, height: lado, alignItems: "center", justifyContent: "center",
                ...canto(t.size.radiusFull), backgroundColor: t.color.secondary },
            // Encolhe a 93%, como o da referência (o botão comum da Aurea vai a 97%).
            tocando && { opacity: REACAO_AO_TOQUE.pressionado.opacity, transform: [{ scale: 0.93 }] },
            disabled && REACAO_AO_TOQUE.inerte,
        ], children: children ?? _jsx(Icon, { name: "x", weight: "bold", size: "md", icons: icons, color: t.color.mutedForeground }) }));
}
