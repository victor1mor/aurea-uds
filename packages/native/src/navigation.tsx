// Aurea nativo — a categoria **Navigation**: `BottomNav`, `Header` (o antigo `Topbar`), `NavList` e `Stepper`.
//
// Lote 3 do `NATIVE.md` §5.5 — a moldura. O consumidor medido (§5.1) especifica ela **literal**:
// *navegação inferior fixa com quatro abas e contador de não lidos*, *o botão central abrindo uma
// folha*, *pull-to-refresh na lista e no painel*, e um *onboarding de 3 passos*.
//
// ⚠ **E a primeira coisa a dizer é o que este módulo NÃO faz: roteamento.** Isso está escrito no
// `NATIVE.md` §5.5 desde 31/08/2026 e não é lacuna — `expo-router`/`react-navigation` é escolha do
// app. O que a Aurea entrega é a **pele** que se pluga nele: um `BottomNav` recebe `items` e
// `current` e avisa por `onPress`. Quem troca de tela é o app.
//
// Medido antes de escrito, com a linha:
//
//   .topbar             aurea.css:81    linha, space-between, gap space-4, minH topbar-height
//   .topbar-floating    :82             raio de CARTÃO, borda, margem space-4
//   .topbar-pill        :87             largura de conteúdo, centrado, raio de controle
//   .bottom-nav         :270            linha, gap space-1, margem space-4, raio de controle, sombra
//   .bottom-nav-item    :273            coluna centrada, minH control-h-lg, textXs, mutedForeground
//   .bottom-nav-mark    :306            a caixa de 2rem que ANCORA o contador
//   .bottom-nav-badge   :310            canto do ícone, deslocado por -space-05
//   [aria-current]      :331            foreground + peso médio, e o ícone perde a transparência
//   os sete indicadores :360-397        de `none` a `circle-bold`
//   .nav-list           :405            coluna com gap space-05
//   .nav-list-row       :416            linha, gap space-3, ~~minH control-h-lg~~, raio card − space-1
//                                       (0.32.0: recheio e letra da linha nativa da referência)
//   .stepper            :1141           colunas iguais
//   .step-dot           :1145           32 redondo, borda border-strong, fundo surface-1
//
// A semântica veio do FONTE (`navigation-client.tsx`), e é dela que sai a decisão mais importante
// deste módulo — a de acessibilidade, logo abaixo.
import * as React from "react";
import {
  Animated, Easing, Linking, Modal, Pressable, ScrollView, View, useWindowDimensions, type ImageSourcePropType, type StyleProp,
  type ViewProps, type ViewStyle, type LayoutChangeEvent,
} from "react-native";
import {SafeAreaInsetsContext, initialWindowMetrics} from "react-native-safe-area-context";

import {useAnotarBottomNav} from "./barranav.js";
import {Avatar, Badge, coresDaCategoria, type AureaBadgeCategory} from "./display.js";
import {juntarAvisos, canto, comOpacidade, criarFolha, estadoAcessivel, fioDoEscolhido, misturaOpaca, aroDoEstilo, fundoDaPele, marcaDoEstilo, peleDoAtual, preenchimento, dentroDaBorda, type PeleDoAtual} from "./estilos.js";
import {marcaHC, useRegraDoAltoContraste} from "./altocontraste.js";
import {NaSuperficie} from "./superficie.js";
import {Icon, type AureaIcon} from "./icon.js";
import {Card} from "./layout.js";
import {FilaRolante, type AureaFilaJustify} from "./rolagem.js";
import {IndicadorQueDesliza, useFilaQueDesliza} from "./deslize.js";
import {driverNativo, useReduceMotion, textoDeNo, useAnuncioNoIPhone} from "./movimento.js";
import {useAlturaQueSegue, useEntradaDeLado, useSobeQuandoMuda} from "./vida.js";
import {Text} from "./text.js";
import {ForaDaMarca, useAureaStrings, useAureaTokens, useDirecaoRtl, useTokensDoApp} from "./theme.js";
import {IconButton} from "./actions.js";
import type {AureaTokens} from "./tokens.js";
import {breakpoints} from "@aurea-uds/tokens/native";

// Sem `SafeAreaProvider` nem medida da abertura: nenhum recuo.
const SEM_RECUO = {top: 0, right: 0, bottom: 0, left: 0} as const;

// A bolinha do `Stepper`: 32, a mesma do `.step-dot` da web. A linha em pé se mede por ela.
const BOLINHA = 32;

const folha = criarFolha((t: AureaTokens) => ({
  // ── Topbar ─────────────────────────────────────────────────────────────────────────────────
  // ⚠ Sem `position: sticky` — ele não existe no React Native. Na web o `.topbar` gruda no topo
  // da rolagem; aqui uma barra que fica parada é uma barra FORA do `ScrollView`, e quem monta
  // isso é a tela. Não é omissão: é a composição correta na plataforma.
  topo: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    gap: t.size.space4, minHeight: t.size.topbarHeight,
  },
  // E17 (29/10/2026): o `brand` encolhe e as ações não — como na fila de texto + ação da referência, onde o texto encolhe
  // e o fim fica do tamanho dele. Sem isto, um título comprido empurrava a ação da direita para fora da tela. Não cresce:
  // com espaço sobrando, a barra fica como sempre (o `space-between`). O `minWidth: 0` é para o navegador, onde o mínimo
  // de um item flexível é o conteúdo; no Yoga ele já é zero.
  marcaDoTopo: {flexShrink: 1, minWidth: 0},
  topo_floating: {
    marginHorizontal: t.size.space4, marginTop: t.size.space4,
    paddingVertical: dentroDaBorda(t, t.size.space2), paddingHorizontal: dentroDaBorda(t, t.size.space4),
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusCard), backgroundColor: t.color.card,
  },
  topo_flush: {paddingVertical: t.size.space2, paddingHorizontal: t.size.space5,
               backgroundColor: t.color.background},
  // `inset` (R-02, 24/09/2026): o recuo dos lados da `flush`. `page` é o mesmo `space4` do
  // `respiro` da `Screen` (`screen.tsx`), para o título alinhar com o conteúdo embaixo; `none` é
  // para a barra que já vai dentro de um conteúdo com recuo próprio.
  topo_recuo_page: {paddingHorizontal: t.size.space4},
  topo_recuo_none: {paddingHorizontal: 0},
  topo_pill: {
    alignSelf: "center", marginTop: t.size.space4, justifyContent: "flex-start",
    gap: t.size.space2, padding: dentroDaBorda(t, t.size.space2),
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    ...canto(t.size.radiusControl), backgroundColor: t.color.card,
  },
  // O CABEÇALHO DE SITE (a 1.0: `items`, `actions`, `tabs`, `maxWidth` — o desenho da web no telefone).
  // Com a segunda linha ou com `maxWidth`, a barra vira coluna: a linha de sempre vai dentro.
  topoEmColuna: {flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", gap: t.size.space1},
  linhaDoTopo: {flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: t.size.space4},
  paraOFim: {marginStart: "auto"},
  linksDoTopo: {flexDirection: "row", alignItems: "center", gap: t.size.space4},
  linkDoTopo: {minHeight: t.size.targetMin, justifyContent: "center"},
  linkDoMenu: {alignSelf: "stretch", alignItems: "flex-start"},
  acoesDoTopo: {flexDirection: "row", alignItems: "center", gap: t.size.space2},
  acoesDoTopoSm: {gap: t.size.space1 + t.size.space05},
  // A pílula larga (`pill` com `maxWidth`): a faixa transparente, e a cápsula é o miolo, como na web.
  pilulaLarga: {
    alignSelf: "stretch", marginTop: 0, backgroundColor: "transparent", borderWidth: 0,
    paddingTop: t.size.space3 + t.size.space05, paddingHorizontal: t.size.space4, paddingBottom: 0,
  },
  capsulaLarga: {
    minHeight: t.size.topbarHeight, gap: t.size.space3, paddingLeft: t.size.space5, paddingRight: t.size.space2,
    ...canto(t.size.radiusControl), backgroundColor: t.color.card,
    ...(t.shadowLayers.shadowMd ? {boxShadow: [...t.shadowLayers.shadowMd]} : null),
  },
  divisoriaDoTopo: {position: "absolute", left: 0, right: 0, bottom: 0, height: t.size.borderWidth, backgroundColor: t.color.border},
  // A segunda linha: as áreas rolam, a ponta não encolhe. A área atual tem o traço de 2 (o `focus-width`) embaixo.
  faixaDasAreas: {flexDirection: "row", alignItems: "center", gap: t.size.space4},
  areasRolam: {flexGrow: 1, flexShrink: 1, minWidth: 0},
  areas: {flexDirection: "row", alignItems: "flex-end", gap: t.size.space1},
  area: {
    minHeight: t.size.targetMin, flexDirection: "row", alignItems: "flex-end", gap: t.size.space2,
    paddingHorizontal: t.size.space1, paddingBottom: t.size.space2 + t.size.focusWidth,
  },
  fioDaArea: {position: "absolute", left: 0, right: 0, bottom: 0, height: t.size.focusWidth, backgroundColor: t.color.primary},
  // O menu do telefone: a cor da página, 16 de recheio, os links a 8.
  foraDoMenu: {position: "absolute", top: 0, right: 0, bottom: 0, left: 0},
  menuDoTopo: {position: "absolute", backgroundColor: t.color.background},
  mioloDoMenu: {padding: t.size.space4, gap: t.size.space2},
  divisaoDoMenu: {marginTop: t.size.space2, height: t.size.borderWidth, backgroundColor: preenchimento(t, 2)},
  acoesDoMenu: {flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: t.size.space2, paddingTop: t.size.space2},

  // ── BottomNav ──────────────────────────────────────────────────────────────────────────────
  // 🔴 `floating` FLUTUA POR CIMA DA TELA, e isto é conserto de 19/09/2026 — a variante prometia
  // isso no nome e não fazia. `position: absolute` a tira do fluxo: a tela passa a ocupar a altura
  // inteira e rola POR BAIXO da pílula. É o mesmo que a web faz desde sempre com
  // `position: sticky; bottom: 0` (`aurea.css:270`) — a divergência era só deste lado.
  //
  // ⚠ **As margens são o que deixa o toque passar.** Com `left/right/bottom: 0` e `margin`, a
  // caixa deste `View` É a pílula: o que sobra em volta não pertence a ela, e o dedo encontra a
  // tela de baixo. Se a barra fosse uma faixa de largura cheia com a pílula centralizada dentro,
  // a faixa comeria o toque em silêncio.
  //
  // `zSticky` é token (20), o mesmo `--z-sticky` que a web usa na mesma peça.
  //
  // 🔴 O QUE É SÓ DA `floating` MORA FORA DA `barra` (bloco 1, 24/10/2026). O `edge` desfazia a flutuação escrevendo
  // `undefined` por cima (`zIndex`, `boxShadow`, `bottom`), e `undefined` não apaga: o `react-native-web` pula a chave e
  // fica a de baixo — no navegador a barra encostada saía com a sombra e o `zIndex` da flutuante —, e no aparelho apaga
  // só na montagem (ver `barra_content`, abaixo). Agora cada variação recebe só o que é dela.
  barra: {
    flexDirection: "row", gap: t.size.space1, padding: t.size.space1,
    borderWidth: t.size.borderWidth, borderColor: "transparent",
  },
  barra_flutuante: {
    position: "absolute", bottom: 0, zIndex: t.size.zSticky, margin: t.size.space4,
    ...canto(t.size.radiusControl), backgroundColor: t.color.card,
    boxShadow: [...t.shadowLayers.shadowMd],
  },
  // `edge` encosta na borda: sem margem, sem raio, só a linha de cima — e continua NO FLUXO,
  // porque uma barra encostada que flutuasse esconderia o fim da tela sem nada reservar.
  // A posição, a margem e o canto vão escritos mesmo sendo o padrão: trocar `variant` com a tela aberta passa a escrever o
  // valor da `edge` por cima do da `floating`, em vez de depender da chave que sumiu.
  barra_edge: {
    position: "relative", margin: 0, paddingHorizontal: 0, ...canto(0), backgroundColor: t.color.background,
    borderWidth: 0, borderTopWidth: t.size.borderWidth,
  },
  // A pílula CHEIA, de uma borda à outra menos a margem — o de sempre. Mora fora da `barra` para
  // o `content` nunca precisar DESFAZER estes dois (ver abaixo).
  barra_cheia: {left: 0, right: 0},
  // 🔴 `width="content"` — R-08, 24/09/2026: *"ficou super largo"*. A pílula deixa de ir de uma
  // borda à outra e fica do tamanho das abas, no centro. Nenhuma conta nossa: medido no Yoga do
  // `react-native@0.87.1`, uma peça `absolute` SEM `left`/`right` se mede pelo conteúdo, limitada
  // à largura do pai (`AbsoluteLayout.cpp`, o ramo `FitContent` de `layoutAbsoluteChild`), e é
  // posicionada pelo `alignSelf` (`alignAbsoluteChild`, o caso `Align::Center`).
  // ⚠ **Por isso `left/right` NÃO podem existir aqui**, e a forma importa: escrever
  // `left: undefined` por cima de um `left: 0` apaga na montagem, mas NÃO numa atualização — o
  // `restoreDeletedValuesInNestedArray` do `ReactNativeAttributePayload.js` pula `undefined` e
  // devolve o valor do item anterior. Trocar `width` com a tela aberta deixaria a pílula cheia.
  barra_content: {alignSelf: "center"},
  aba: {
    flex: 1, minWidth: 0, alignItems: "center", justifyContent: "center",
    // `space05` e não `space1` — a barra mais baixa (30/09/2026, pedido do Victor, aprovado pela
    // imagem). Com a moldura de 32 e o vão de 4 eram 9 entre o ícone e o rótulo; ver `marca`.
    // O NOME COLADO NO ÍCONE — 03/10/2026, pedido do Victor (*"o texto pode ficar mais próximo do
    // ícone"*): vão ZERO, como no app de referência, em que o nome começa onde a caixa do ícone acaba. O
    // `space05` daqui (30/09/2026) somava 2 aos 2 de folga da própria linha do nome; medido na
    // bancada, eram 9 de tinta a tinta no `pill` e 13 no `circle-bold`.
    gap: 0, minHeight: t.size.controlHLg,
    // 🔴 A ALTURA DE REFERÊNCIA — 03/10/2026, pedido do Victor: *"ainda acho ele muito largo
    // comparado a bottomnav como [a do app de referência]"*, e "largo" é a grossura. Medido no
    // fonte do app de referência para Android: a
    // pílula tem 56; o botão, 48; o ícone, 24; o nome, 12. A nossa media 73 no `circle-bold`. O
    // recheio de cima e de baixo cai de `space1` para `space05`, e o nome sai em 12 com a
    // entrelinha justa (ver o `Text` do rótulo). Igual na web (`aurea.css`).
    paddingHorizontal: t.size.space1, paddingVertical: t.size.space05,
    ...canto(t.size.radiusControl),
  },
  // Com a pílula do tamanho do conteúdo, `flex: 1` MATA as abas: no RN ele é base ZERO, e a soma
  // de zeros é uma pílula de largura zero. Aqui cada aba mede o próprio conteúdo (base `auto`) e
  // só encolhe se não couber. O mínimo é o alvo de toque da própria aba, `controlHLg`, para uma
  // aba de rótulo curto não virar um alvo mais estreito que alto; e o respiro dos lados é o
  // `space3` que o `.bottom-nav-content` da web usa na mesma peça.
  aba_content: {
    flexGrow: 0, flexShrink: 1, flexBasis: "auto",
    minWidth: t.size.controlHLg, paddingHorizontal: t.size.space3,
  },
  // A CAIXA QUE ANCORA O CONTADOR, e ela existe por um defeito visto em tela: pendurado no ITEM,
  // o número cai no meio do RÓTULO. O `navigation-client.tsx:336` conta a história inteira — o
  // Victor viu o contador cobrir o nome em 17/08/2026, e a pesquisa (uma referência de mercado e os
  // guias de barra de abas do iOS) diz o mesmo: canto superior do ÍCONE, nunca sobre o texto.
  marca: {position: "relative", alignItems: "center", justifyContent: "center",
          width: t.size.space8, height: t.size.space8, ...canto(t.size.radiusControl)},
  // A BARRA NA MESMA ALTURA EM TODOS OS FORMATOS (27/10/2026, o Victor: *"B: o círculo e a cápsula com 28, e todas as
  // barras na altura de 54"* — ADR-0084): o círculo tinha 32 em volta do ícone de 24, e a barra ficava mais alta. Agora tem
  // 28 (`iconLg` + `space1`) e passa 2 por fora da caixa em cima e embaixo (a margem negativa), como na web.
  marcaRedonda: {width: t.size.iconLg + t.size.space1, height: t.size.iconLg + t.size.space1,
                 marginVertical: -t.size.space05, ...canto(t.size.radiusFull)},
  contador: {position: "absolute", top: -t.size.space05, right: -t.size.space05},

  // ── A BARRA FICA PARADA QUANDO SE TROCA DE ABA — pedido do Victor, 03/10/2026 ──────────────
  // *"me incomoda o bottom nav todo se mexer [...] quero ele estático, apenas os botões
  // dinâmicos"*. Medido na bancada com o `react-native-web`: no `circle-bold` com
  // `width="content"` a barra ia de 249 a 257 de largura conforme a aba escolhida, e por estar no
  // centro, andava inteira. A regra daqui para baixo: NENHUMA medida depende de o item estar
  // escolhido. Só a pintura muda. Quem cobra: `tests/unit/native-bottomnav-parada.test.tsx`.
  //
  // `circle-bold`: o disco amarelo é uma caixa DENTRO do item, de 56 (o `--bottomnav-bold` do
  // `aurea.css`), em TODOS os itens. Antes o disco ERA o item escolhido: ele media 56 e os outros
  // mediam o conteúdo, então a soma mudava com a escolha. O recheio passa do item para o disco,
  // e a altura da barra não muda.
  aba_disco: {paddingHorizontal: 0, paddingVertical: 0},
  // Sem a moldura de 32 (é o disco que desenha a forma, e não ela) e sem vão, o nome fica colado
  // no ícone; o recheio de cima e de baixo volta a `space1` para o disco continuar quase redondo
  // (56 × 48).
  disco: {
    alignItems: "center", justifyContent: "center", gap: 0,
    // Sem a altura mínima, e com `space05` em cima e embaixo (27/10/2026, a barra na mesma altura — `marcaRedonda`): 56 × 44.
    // O DISCO ALARGA COM O NOME (E15, o lote 117, 27/11/2026 — o Victor: "O disco alarga"): com 56 fixos, o nome cabia em 48
    // e "Relatórios" saía "Relat…". Agora o disco tem no mínimo os 56 e cresce até o nome caber, com `space2` de cada lado, sem
    // passar da aba. A barra continua parada: o disco existe em todas as abas, e a largura não depende da escolha.
    minWidth: 56, maxWidth: "100%", ...canto(t.size.radiusFull),
    paddingHorizontal: t.size.space2, paddingVertical: t.size.space05,
  },
  // `capsule` (a "A" da bancada, de uma referência de mercado): a moldura do ícone vira a cápsula
  // de 56 × 32 do indicador ativo dela — os mesmos `--bottomnav-bold` e `--bottomnav-ring` do
  // `aurea.css`, em todos os itens. O rótulo fica embaixo, fora dela.
  // 56 × 28 desde 27/10/2026 (a barra na mesma altura — `marcaRedonda`), passando 2 por fora da caixa.
  marcaCapsula: {width: 56, height: t.size.iconLg + t.size.space1, marginVertical: -t.size.space05, ...canto(t.size.radiusFull)},
  // O contador fica no canto do ÍCONE, e não da cápsula: sem a cápsula pintada (item não
  // escolhido) ele ficaria solto, longe do sino. São os (56 − 32) / 2 a mais para dentro.
  contadorCapsula: {right: (56 - (t.size.iconLg + t.size.space1)) / 2 - t.size.space05},
  // No `content` o item tem a largura da cápsula mais o recheio de sempre (`space1`), e não o
  // `space3` do `aba_content`: com ele cada item teria 80 e a barra, 340.
  aba_capsula_content: {paddingHorizontal: t.size.space1},
  // `expand` (a "C" da bancada): os outros itens mostram só o ícone; o escolhido vira cápsula
  // amarela com o nome ao lado. É o ÚNICO em que o botão escolhido cresce — os botões andam, e a
  // BARRA não: a vaga do escolhido é FIXA, e não do tamanho do nome. Ícone (24) + vão (`space2`)
  // + lugar do nome (`space20`, 80) + recheio (`space3` dos dois lados) = 136. Nome maior que 80
  // termina em "…". Medir o nome de cada aba daria uma barra que muda com a lista; esta não muda.
  aba_expande: {
    flexDirection: "row", gap: t.size.space2, paddingVertical: 0, paddingHorizontal: 0,
    minHeight: t.size.targetMin, minWidth: t.size.targetMin,
  },
  aba_expande_outro_content: {flexGrow: 0, flexShrink: 0, flexBasis: "auto", width: t.size.targetMin},
  aba_expande_escolhido: {
    flexGrow: 0, flexShrink: 0, flexBasis: "auto",
    width: t.size.iconLg + t.size.space2 + t.size.space20 + t.size.space3 * 2,
    paddingHorizontal: t.size.space3, backgroundColor: t.color.primary,
  },
  // A moldura do ícone no `expand` tem a largura do ícone: o contador pendura nele e o nome vem
  // logo ao lado — com 32 de moldura sobrava folga dos dois lados do ícone dentro da cápsula.
  marcaExpande: {width: t.size.iconLg},
  // O nome do item que NÃO é texto, nos não escolhidos do `expand`: fora da tela e sem ocupar
  // lugar, mas na árvore — o texto simples vira `accessibilityLabel` do item.
  rotuloEscondido: {position: "absolute", opacity: 0},

  // ── NavList ────────────────────────────────────────────────────────────────────────────────
  lista: {gap: t.size.space05},
  // 0.32.0 (ADR-0066): a linha da lista do pacote NATIVO da referência — recheio de 16 em volta e vão
  // de 12; título 16 em peso médio e descrição 14 (no componente). Até a 0.31.0 era a linha da web:
  // altura mínima de controle (`controlHLg`), 8 em cima e embaixo, 12 dos lados. A altura mínima saiu:
  // a altura vem do recheio e da linha do texto, como lá.
  linha: {
    flexDirection: "row", alignItems: "center", gap: t.size.space3, width: "100%",
    paddingHorizontal: t.size.space4,
    ...canto(t.size.radiusCard - t.size.space1),
  },
  // O MIOLO da linha: ícone + texto (+ valor em texto) + seta. Ele é quem toca; o que vem
  // depois dele, na moldura, é IRMÃO — ver o comentário no componente.
  // ⚠ O recheio de CIMA E DE BAIXO mora aqui, e não na moldura: é o miolo que toca, e na referência
  // a linha inteira é o alvo. Na moldura ele ficaria fora do toque, e o miolo de uma linha só
  // mediria a linha do título (24), abaixo dos 44 do alvo mínimo; aqui ele mede 16 + 24 + 16 = 56.
  // O valor que é componente (irmão) fica no meio da altura, como antes.
  linhaMiolo: {
    flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: t.size.space3,
    paddingVertical: t.size.space4,
  },
  linhaTexto: {flex: 1, minWidth: 0},
  // AN-04: os sinais, com o vão de dentro do texto (`space1`), como o `.nav-list-indicators` da web.
  sinais: {flexDirection: "row", alignItems: "center", gap: t.size.space1},
  // A LISTA GRANDE (`size="lg"`, o lote 136 — o `.nav-list-lg` da web): `space1` entre as linhas; a linha em cápsula com
  // `space2` de recheio e `space4` entre o círculo e o nome, e no mínimo 56 (o círculo de `space10` + `space2` em cima e
  // embaixo); o círculo de `space10` no `--fill-2` (ou no fundo da categoria do `tone`).
  listaGrande: {gap: t.size.space1},
  linhaGrande: {paddingHorizontal: t.size.space2, gap: t.size.space4, ...canto(t.size.radiusControl)},
  linhaMioloGrande: {paddingVertical: t.size.space2, gap: t.size.space4, minHeight: t.size.space10 + 2 * t.size.space2},
  circuloDaLinha: {
    width: t.size.space10, height: t.size.space10, alignItems: "center", justifyContent: "center",
    ...canto(t.size.radiusFull), backgroundColor: preenchimento(t, 2),
  },

  // ── Tabs ───────────────────────────────────────────────────────────────────────────────────
  // ~~A cápsula é a MESMA do `SegmentedControl` [...] `gap:3px; padding:3px`~~ — 0.32.0 (ADR-0066):
  // a lista com cápsula do pacote NATIVO da referência. O trilho tem 3 de recheio lá; aqui é o
  // `space1` (4), o token mais perto — a escala não tem 3, e escala nova não nasce no meio de um
  // componente. É o mesmo 4 do `.tabs` da web desta versão. O vão entre as abas é 4, o dela.
  // A altura sai da aba (6 + a linha de 24 + 6 = 36) mais o trilho: 44. A altura mínima de controle
  // (`controlHMd`) saiu, como na referência.
  // O LOTE 121 (o toque de 44): o recheio de cima e de baixo do trilho (`space1`) passou para DENTRO da aba que se toca
  // (`toqueDaAba`, abaixo). O desenho não muda — a fila continua com 4 + 36 + 4 = 44 —, e o dedo e o leitor de tela
  // passam a ter os 44 inteiros, em vez dos 36 da cápsula. Não é `hitSlop`: o TalkBack não o enxerga (`actions.tsx`).
  abas: {
    flexDirection: "row", gap: t.size.space1, paddingHorizontal: t.size.space1,
    ...canto(t.size.radiusControl),
    backgroundColor: t.color.muted,
  },
  // A aba da referência nativa: 12 dos lados, 6 em cima e embaixo, 6 de vão entre o que vai dentro
  // (o rótulo e um ícone, quando o app passa os dois), e o rótulo 16 em peso médio (no componente).
  // Era o `padding:0 14px` do `.tab` da web antiga. A aba NÃO estica (nada de `flex`): é isso que
  // deixa a lista rolar quando não cabe, em vez de espremer todas.
  // ⚠ O nome é `abaDeTab` porque `aba` JÁ EXISTE neste arquivo — é o item do `BottomNav`
  // (linha 78), que tem `flex: 1` e cresce. Reusar o nome teria sobrescrito um dos dois em
  // silêncio, e o `tsc` só pegou porque são chaves do mesmo objeto.
  // O que se toca: a cápsula com o recheio do trilho em cima e embaixo, transparente (o lote 121).
  toqueDaAba: {paddingVertical: t.size.space1, justifyContent: "center"},
  abaDeTab: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: t.size.space1 + t.size.space05,
    paddingHorizontal: t.size.space3, paddingVertical: t.size.space1 + t.size.space05,
    ...canto(t.size.radiusControl),
  },
  // A aba escolhida: a mesma cápsula do `segmentoAtivo` (`inputs.tsx`) — desde 24/10/2026, o AMARELO do botão primário,
  // sem sombra, com o nome na tinta do botão (decisão do Victor: *"as abas do Tabs deixe como a aba escolhida amarelo
  // tudo"*). ~~Era o `segment` com a sombra pequena (ADR-0059).~~
  abaDeTabAtiva: {backgroundColor: t.color.primary},
  // `variant="secondary"` (R-12, 01/10/2026): a variante secundária da referência,
  // com o fio da casa no lugar do indicador azul dela.
  //   fila (secundária)               padding 0 · border-bottom 1px, cor da borda
  //   fila                            gap de 1 unidade → space1
  //   aba                             padding-inline de 3 unidades → space3 · padding-block de 1,5
  //                                   → space1 + space05. Rótulo `text-base` + entrelinha 1.5 dá
  //                                   36, que é o `controlHMd`. ~~a altura da fila da cápsula, então
  //                                   trocar de variante não muda a altura da fila~~ — 0.32.0: a
  //                                   aba da cápsula também tem 36, mas a fila dela soma o trilho
  //                                   de 4 de cada lado (44).
  //   indicador (secundária)          border-bottom 2px na cor de destaque → `fioDoEscolhido`
  abasSecundarias: {
    flexDirection: "row", gap: t.size.space1,
    borderBottomWidth: t.size.borderWidth, borderColor: "transparent",
  },
  // A LINHA DE PONTA A PONTA embaixo da fila secundária (o Victor, 14/11/2026, *"B, ponta a ponta"*; o "sem linha" não é
  // 100% — as divisões de dentro ficam): a linha clara (o texto a 10%, a mesma da tabela com `dividers`) vai na fileira
  // que rola, que tem a largura toda; a borda transparente de dentro sai, para a altura não mudar. Também na Ember (14/11/2026); era
  // linha da tabela. (14/11/2026: vale também para a Ember.)
  filaSecundariaComFio: {borderBottomWidth: t.size.borderWidth, borderColor: preenchimento(t, 2)},
  abasSecundariasSemBorda: {borderBottomWidth: 0},
  // AS ABAS ENCHEM A FILA (2-C b, a 0.71.0, como a web): cada aba cresce e a fila ocupa a linha (`fill` na `FilaRolante`).
  // A sobra se reparte por igual a partir do rótulo — no Yoga não existe o "mínimo do conteúdo" da web, e a base 0
  // espremeria o rótulo quando não cabe; com a base do rótulo, quando não cabe, a fila rola, como antes.
  // O TOQUE DE 44 (o lote 145, 04/12/2026 — o Victor, na bancada: "Bancada Aprovada"): a aba secundária tinha 36 de altura
  // (6 + a linha de 24 + 6), abaixo do toque de 44 da Aurea. Agora 44, com 4 a mais em cima e embaixo; o fio do escolhido
  // desce junto (ele é a borda de baixo da aba). Era `minHeight: controlHMd` e `paddingVertical: space1 + space05`.
  abaSecundaria: {
    flexGrow: 1,
    alignItems: "center", justifyContent: "center", minHeight: t.size.targetMin ?? 44,
    paddingHorizontal: t.size.space3, paddingVertical: t.size.space2 + t.size.space05,
  },
  fioDaAba: fioDoEscolhido(t),
  // O vão entre a fila e o painel é o da referência, 8 (o lote 109, aprovado pelo Victor em 26/11/2026), igual à web.
  painel: {marginTop: t.size.space2},
  // EM PÉ (`orientation="vertical"`, o par de `.tabs-root[data-orientation="vertical"]`): a fila e o painel lado a lado, a
  // `space2`; a fila é do tamanho do maior nome e o painel fica com o resto. Na cápsula, o trilho é um painel (canto 16) e
  // o recheio de cima e de baixo é o do `toqueDaAba`, como deitada; na secundária, o fio do escolhido fica sob o nome.
  raizEmPe: {flexDirection: "row", alignItems: "flex-start", gap: t.size.space2},
  // Sem vão próprio: o recheio do toque (4 em cima e 4 embaixo) já separa as cápsulas em 8, com o toque de 44.
  abasEmPe: {flexDirection: "column", alignItems: "stretch", gap: 0, ...canto(t.size.radiusLg)},
  abasEmPeSecundarias: {flexDirection: "column", alignItems: "stretch", borderBottomWidth: 0},
  abaEmPe: {alignItems: "flex-start"},
  fioDaAbaEmPe: {left: t.size.space3, right: t.size.space3},
  ladoDoPainel: {flex: 1, minWidth: 0},
  painelEmPe: {marginTop: 0},

  // ── Stepper ────────────────────────────────────────────────────────────────────────────────
  trilha: {flexDirection: "row"},
  // Item 64: a régua dos nomes mede a largura natural de cada um, fora do fluxo e sem ser vista; a linha de baixo mostra o
  // nome da etapa atual quando os nomes não cabem.
  trilhaComNomeEmbaixo: {flexWrap: "wrap"},
  // Sem altura e cortada: solta, a pilha de nomes passava da trilha, e no navegador a caixa de quem a usa ganhava rolagem.
  reguaDosNomes: {position: "absolute", top: 0, start: 0, end: 0, height: 0, overflow: "hidden", opacity: 0, alignItems: "flex-start"},
  linhaDoNomeAtual: {width: "100%", alignItems: "flex-start"},
  nomeAtual: {alignItems: "center"},
  passo: {flex: 1, alignItems: "center"},
  // O passo tocável: o item da lista leva o `flex: 1`, e o botão dentro dele, a largura toda — o alvo do toque não muda.
  passoItem: {flex: 1},
  passoDentro: {alignItems: "center"},
  bolinha: {
    width: BOLINHA, height: BOLINHA, marginBottom: t.size.space2,
    alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull),
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    backgroundColor: misturaOpaca(t.color.foreground, t.color.background, 0.2),
  },
  // EM PÉ (`orientation="vertical"`, PV-08, 14/11/2026 — a mesma da web): a bolinha à esquerda, o nome ao lado a `space3`
  // e centrado nela, o "Opcional" embaixo, `space6` de um passo ao outro, e a linha descendo entre as bolinhas. A linha
  // tem a espessura e o lugar da linha deitada da web (2 = duas bordas; no meio da bolinha).
  trilhaEmPe: {flexDirection: "column"},
  passoEmPe: {flexDirection: "row", alignItems: "flex-start", gap: t.size.space3, paddingBottom: t.size.space6},
  passoEmPeUltimo: {paddingBottom: 0},
  bolinhaEmPe: {marginBottom: 0},
  textoEmPe: {flex: 1, minWidth: 0},
  nomeEmPe: {minHeight: BOLINHA, justifyContent: "center"},
  linhaEmPe: {
    position: "absolute", top: BOLINHA, bottom: 0, start: BOLINHA / 2 - t.size.borderWidth, width: t.size.borderWidth * 2,
  },
  // DEITADA (PROPOSTA do lote 119 — o Victor, 28/11/2026, na bancada: *"sem as linhas"*): a linha da web (`.step:before`) —
  // 2 de espessura (duas bordas), no meio da bolinha (32 / 2 − uma borda = 15). Na web ela entra em cada passo vindo do
  // anterior e a bolinha sobe por cima (`z-index`); no aparelho a ordem de pintura só vale entre irmãos, e a bolinha de outro
  // passo não cobriria a linha. Então ela SAI de cada passo para o próximo (do meio desta bolinha ao meio da seguinte): a
  // própria bolinha vem depois dela no mesmo passo, e a seguinte vem depois no passo seguinte — as duas a cobrem. O
  // desenho é o mesmo da web. Até o penúltimo passo.
  linhaDeitada: {
    position: "absolute", top: BOLINHA / 2 - t.size.borderWidth, start: "50%", width: "100%", height: t.size.borderWidth * 2,
  },
  // O CAMINHO QUE ESCOLHE (`variant="path"`, o lote 136 — a paridade com a web, o `.stepper-path`): colunas iguais, a bolinha
  // de `controlHXl` no cartão com a sombra pequena, a escolhida invertida e maior (`controlHXl` + `space1` + `space05`, a
  // altura de cada linha), 8 (`space2`) entre as linhas e 4 (`space1`) entre as colunas; UM trilho de `space2` no `--fill-2`,
  // do meio da primeira coluna ao meio da última; as pontas são cápsulas de código que não se tocam.
  caminho: {flexDirection: "row", flexWrap: "wrap", rowGap: t.size.space2},
  trilhoDoCaminho: {
    position: "absolute", top: (t.size.controlHXl + t.size.space1 + t.size.space05 - t.size.space2) / 2,
    height: t.size.space2, ...canto(t.size.radiusFull), backgroundColor: preenchimento(t, 2),
  },
  celulaDoCaminho: {
    height: t.size.controlHXl + t.size.space1 + t.size.space05, paddingHorizontal: t.size.space05,
    alignItems: "center", justifyContent: "center",
  },
  toqueDoCaminho: {...canto(t.size.radiusFull)},
  bolinhaDoCaminho: {
    width: t.size.controlHXl, height: t.size.controlHXl, alignItems: "center", justifyContent: "center",
    ...canto(t.size.radiusFull), backgroundColor: t.color.card, boxShadow: [...t.shadowLayers.shadowSm],
  },
  bolinhaDoCaminhoAtual: {
    width: t.size.controlHXl + t.size.space1 + t.size.space05, height: t.size.controlHXl + t.size.space1 + t.size.space05,
    backgroundColor: t.color.foreground,
  },
  pontaDoCaminho: {
    height: t.size.controlHXl, minWidth: t.size.controlHXl, paddingHorizontal: t.size.space3,
    alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull),
  },
  // A BARRA EM PARTES (`variant="bar"`, o `.stepper-bar` da web): o nome, a barra e a contagem a `space4`; as partes de
  // `space3` no `--fill-2`, 6 (`space1` + `space05`) entre elas, a feita no `success400`.
  barraDeEtapas: {flexDirection: "row", alignItems: "center", gap: t.size.space4},
  partesDaBarra: {flex: 1, flexDirection: "row", gap: t.size.space1 + t.size.space05},
  // No celular, a barra numa linha só dela: o nome e a conta em cima, a 12 (`space3`) da barra (a web: `row-gap`).
  barraEmPilha: {gap: t.size.space3},
  topoDaBarra: {flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: t.size.space4},
  partesEmLinha: {flexDirection: "row", gap: t.size.space1 + t.size.space05},
  itemDaBarra: {flex: 1},
  toqueDaBarra: {minHeight: t.size.targetMin, justifyContent: "center"},
  parteDaBarra: {height: t.size.space3, ...canto(t.size.radiusFull), backgroundColor: preenchimento(t, 2)},
}));

// ─────────────────────────────────────────────────────────────────────────────────────────────
// A DECISÃO DE ACESSIBILIDADE QUE ATRAVESSA O MÓDULO INTEIRO
//
// A ficha do `BottomNav` na web escreve, em voz alta, o que ela NÃO adota — e a razão atravessa
// para cá sem uma vírgula de diferença:
//
//   "What is deliberately NOT adopted is the Tabs pattern: a tab swaps a panel inside the page,
//    a bottom bar changes page. Giving role=tablist to a menu makes the screen reader promise
//    arrow keys that lead nowhere."
//
// No React Native existem `accessibilityRole="tab"` e `"tablist"`, e usá-los aqui seria fácil e
// errado pelo mesmo motivo. **Não são usados.**
//
// O que a web usa no lugar é `<nav>` + `<a>` + `aria-current="page"`. Disso, o que existe no RN:
//
//   `<nav>`  → NÃO existe. Não há landmarks no Android/iOS como no HTML. A barra recebe
//              `accessibilityLabel` (o `label`, ou a frase do provider) e nada mais. Inventar
//              `toolbar` porque sobrou seria dizer uma coisa que não é.
//   `<a>`    → `accessibilityRole="link"`, que é o mais próximo honesto de "isto leva a outro
//              lugar" — e é o que separa a aba de um `button`, que promete ação nesta tela.
//   current  → `accessibilityState={{selected: true}}`. É o par do `aria-current` no RN.
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface AureaNavItem {
  id: string;
  label: React.ReactNode;
  icon?: AureaIcon;
  /** O contador de não lidos. Número vira selo; `true` vira ponto. */
  badge?: number | boolean;
  onPress?: () => void;
  disabled?: boolean;
}

export type AureaBottomNavVariant = "floating" | "edge";
/** Quanto a pílula ocupa: a tela menos a margem (`full`, o de sempre) ou só as abas (`content`). */
export type AureaBottomNavWidth = "full" | "content";
export type AureaBottomNavIndicator =
  | "none" | "subtle" | "pill" | "circle" | "circle-raised" | "circle-outline" | "circle-bold"
  // 03/10/2026, da bancada do Victor: `capsule` (cápsula amarela só atrás do ícone, de uma
  // referência de mercado) e `expand` (só ícone nos outros, o escolhido vira cápsula com o nome ao lado).
  | "capsule" | "expand";
/**
 * A cor do item atual (ADR-0084, 27/10/2026) — o `indicator` escolhe a forma, o `currentStyle` a cor. Os treze estilos da
 * web, aprovados pelo Victor em 26/10/2026, na barra flutuante e na fixa.
 */
export type AureaBottomNavCurrentStyle =
  | "current" | "neutral" | "contrast" | "brand" | "ring" | "plain"
  | "brand-white" | "white-ring" | "brand-gradient"
  | "bar-ink" | "bar-ring" | "bar-plain" | "bar-light";

export interface BottomNavProps extends ViewProps {
  items: AureaNavItem[];
  /** O `id` do item corrente. */
  current?: string;
  variant?: AureaBottomNavVariant;
  /**
   * Como a aba escolhida se marca. Padrão: `capsule` — o amarelo da marca POR TRÁS do ícone, como o botão primário
   * (decisão do Victor, 24/10/2026: *"O amarelo por trás, como o botão, na barra de baixo e na aba escolhida."*). ~~Era
   * `none`: só a cor no ícone e no nome — no tema claro, o azul da letra de destaque.~~
   */
  indicator?: AureaBottomNavIndicator;
  /**
   * `content` põe a pílula do tamanho das abas, no centro, em vez de ir de uma borda à outra.
   * Vale só no `floating`: a `edge` encosta na borda e continua da largura da tela.
   */
  width?: AureaBottomNavWidth;
  /** Nome da barra para o leitor de tela. Sem ele, a frase do provider. */
  label?: string;
  /**
   * A COR do item atual (ADR-0084), a mesma da web: `current` (o de sempre — o padrão), `neutral` (o cinza), `contrast`
   * (o grafite), `brand` (o amarelo cheio), `ring` (o aro amarelo), `plain` (só o ícone cheio e o nome em semibold);
   * `brand-white` (o amarelo com o branco — ⚠ REPROVA a WCAG: 1,91:1), `white-ring` (o branco com o aro amarelo) e
   * `brand-gradient` (o degradê; no React Native sem degradê, o amarelo cheio); e a barra inteira amarela: `bar-ink`,
   * `bar-ring`, `bar-plain` e `bar-light`. A cor vai onde o formato pinta: o item no `pill`, no `subtle` e no `expand`; a
   * moldura do ícone no `circle`, no `circle-outline`, no `circle-raised` e no `capsule`; o disco no `circle-bold`. O
   * `none` não tem fundo, e não muda.
   */
  currentStyle?: AureaBottomNavCurrentStyle;
}

/**
 * A barra inferior — a pele da navegação, **não a navegação**.
 *
 * ```tsx
 * <BottomNav
 *   current={aba}
 *   items={[
 *     {id: "painel", label: "Painel", icon: "squares-four", onPress: () => ir("painel")},
 *     {id: "avisos", label: "Avisos", icon: "bell", badge: 8, onPress: () => ir("avisos")},
 *   ]} />
 * ```
 *
 * ⚠ **Ela respeita a área do sistema sozinha, e desde 19/09/2026 POR FORA da pílula.** No
 * `floating` a folga vira `marginBottom`: a borda de baixo fica exatamente `space4` acima do topo
 * da área do sistema, seja ela a faixa dos três botões do Android (≈48), a linha de gesto (≈16)
 * ou o indicador do iPhone. No `edge`, que encosta na borda, ela continua sendo recheio por
 * dentro — igual à web, onde `.bottom-nav-edge` faz exatamente isso.
 *
 * ⚠ **Não é `Tabs`, e isso é decisão registrada**, não esquecimento — ver o bloco acima.
 *
 * ── COMO MONTAR AS ABAS, com `expo-router` ou `react-navigation` ─────────────────────────────
 *
 * ```tsx
 * import {Tabs} from "expo-router";
 * import {BottomNav, BottomNavProvider} from "@aurea-uds/native";
 *
 * const ROTAS = [
 *   {name: "index",  titulo: "Início", icone: "home"},
 *   {name: "perfil", titulo: "Perfil", icone: "user"},
 * ];
 *
 * <BottomNavProvider>
 *   <Tabs
 *     screenOptions={{headerShown: false}}
 *     tabBar={({state, navigation}) => (
 *       <BottomNav
 *         label="Menu principal"
 *         current={state.routes[state.index].name}
 *         items={ROTAS.map((r) => ({
 *           id: r.name, label: r.titulo, icon: r.icone,
 *           onPress: () => navigation.navigate(r.name),
 *         }))} />
 *     )} />
 * </BottomNavProvider>
 * ```
 *
 * E as telas, sem conta nenhuma de respiro: `<Screen scroll edges={["top"]}>`.
 *
 * 🔴 **O `BottomNav` VAI SOLTO NO `tabBar`, SEM `View` EM VOLTA — e esta linha já mandou o
 * contrário.** Até a `0.8.7` a documentação aqui mandava embrulhar a barra num `View` pintado com
 * o fundo do tema, porque a barra ficava no FLUXO e o que aparecia atrás dela era a raiz do app,
 * que no Android é branca. O consumidor seguiu, e o resultado em aparelho foi uma **caixa cinza
 * em volta da pílula**: ela não flutuava, e a tela terminava acima dela.
 *
 * ✅ **Hoje o `floating` é `position: absolute`** — ele sai do fluxo e passa por cima da tela,
 * que volta a ocupar a altura inteira. Não há nada atrás da pílula para pintar, então **o
 * embrulho não é mais necessário e atrapalha**: ele é quem desenha a faixa.
 *
 * ⚠ **O `edge` continua no fluxo**, e para ELE o conselho antigo continua valendo: embrulhe os
 * dois num `View` com `flex: 1` e `backgroundColor: t.color.background`, senão sobra a faixa
 * branca do Android no pé da tela.
 *
 * ⚠ **E o sintoma engana.** Visto em foto no aparelho em 10/09/2026: com a faixa branca a barra
 * *parece* flutuando longe do pé, que é exatamente o sinal de que o respiro virou SOMA em vez de
 * `Math.max`. A conta estava certa; o branco é que empurrava a leitura. **Antes de acusar a
 * aritmética, pinte o fundo.**
 *
 * 🔴 **FLUTUAR TEM UM PREÇO, E A BIBLIOTECA É QUEM PAGA:** o fim da rolagem fica atrás da pílula.
 * É para isso que o `BottomNavProvider` existe — a barra mede a própria altura e conta para ele,
 * e o `Screen scroll` reserva o espaço sozinho. **O app não calcula nada.** Para uma tela que não
 * usa `Screen` (uma fileira de botões presa no pé, por exemplo), o número está em
 * `useBottomNavSpace()`. Fora de um provedor os dois valem zero, e nada muda.
 */
export function BottomNav({
  items, current, variant = "floating", indicator = "capsule", width = "full", label, currentStyle, style, ...rest
}: BottomNavProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  // O recuo pelo CONTEXTO, com a medida da abertura e o zero como reserva (o jeito do `menu.tsx`): o gancho
  // `useSafeAreaInsets()` LEVANTA ERRO sem `SafeAreaProvider` em cima (auditoria externa, 05/11/2026).
  const inset = React.useContext(SafeAreaInsetsContext) ?? initialWindowMetrics?.insets ?? SEM_RECUO;
  const redondo = indicator.startsWith("circle");
  const disco = indicator === "circle-bold";
  const capsula = indicator === "capsule";
  const expande = indicator === "expand";
  const anotar = useAnotarBottomNav();
  const flutua = variant !== "edge";
  const justa = flutua && width === "content";
  // O passo B (ADR-0084): a pele do item atual, ou `null` no padrão. `naBarra`: a barra inteira amarela, com todos os
  // ícones e nomes na tinta — sem transparência, que sobre o amarelo vira marrom.
  const pele = peleDoAtual(t, currentStyle);
  const naBarra = !!pele?.barra;
  const pinta = (p: PeleDoAtual) => [fundoDaPele(p), p.aro ? {boxShadow: [aroDoEstilo(t, p.aro)]} : null];

  return (
    <View
      accessibilityLabel={label ?? strings.bottomNavLabel}
      // 🔴 A BARRA CONTA A PRÓPRIA ALTURA — é o que permite o `Screen` reservar o fim da rolagem
      // sem o app calcular nada. A conta é a pílula (o que o layout mede) mais as DUAS margens
      // mais a folga do sistema; `edge` conta zero, porque ela fica no fluxo e já encurta a tela.
      onLayout={anotar == null ? undefined : (e) => anotar(
        flutua ? e.nativeEvent.layout.height + t.size.space4 * 2 + inset.bottom : 0)}
      style={[
        s.barra, flutua ? [s.barra_flutuante, justa ? s.barra_content : s.barra_cheia] : s.barra_edge,
        naBarra && {backgroundColor: t.color.primary},
        // 🔴 NO `floating` A FOLGA DO SISTEMA VAI POR FORA — conserto de 19/09/2026, visto em
        // aparelho Samsung com os três botões (|||, ○, <).
        //
        // Antes, os ≈48 pontos da faixa do sistema entravam como RECHEIO dentro da pílula: ela
        // crescia para baixo e a barriga dela ficava atrás dos botões. A `margin: space4` não
        // compensava, porque o que cresceu foi o miolo.
        //
        // Agora: recheio de baixo igual aos outros lados, e a folga empurra a pílula para cima.
        // A borda de baixo fica exatamente `space4` acima do topo da área do sistema, em aparelho
        // de botões, de gesto ou com o indicador do iPhone — os três caem na mesma conta.
        flutua
          ? {paddingBottom: t.size.space1, marginBottom: t.size.space4 + inset.bottom}
          // `edge` NÃO MUDA: encostada na borda, a folga é recheio mesmo, senão sobraria uma
          // faixa de fundo entre a barra e o pé da tela. `max` e não soma, como sempre foi.
          : {paddingBottom: Math.max(t.size.space1, inset.bottom)},
        style,
      ]}
      {...marcaDoEstilo("currentStyle", currentStyle)}
      {...rest}>
      {items.map((it) => {
        const ativo = it.id === current;
        // Com um estilo do passo B (fora do `none`), a forma escolhida recebe a pele; o nome que fica FORA dela (embaixo
        // da moldura, nos redondos e no `capsule`) vai na cor do texto — ou na tinta, na barra amarela.
        const pintaPele = ativo && pele != null && indicator !== "none";
        const nomeForaDaForma = (redondo && !disco) || capsula;
        const corDoTexto = !ativo ? (naBarra ? t.color.primaryForeground : t.color.mutedForeground)
          : pintaPele ? (nomeForaDaForma ? (naBarra ? t.color.primaryForeground : t.color.foreground) : pele!.letra)
          : naBarra ? t.color.primaryForeground
          : indicator === "none" ? t.color.primaryEmphasis
          : indicator === "circle-bold" || indicator === "expand" ? t.color.primaryMark
          : indicator === "subtle" || indicator === "pill" ? t.color.primaryEmphasis
          : redondo ? t.color.primaryEmphasis
          : t.color.foreground;
        // Na `capsule` o ícone está SOBRE o amarelo e o rótulo não: cada um tem a sua cor. Sobre o
        // amarelo, a marca (`primaryMark`): a tinta escura desde a ADR-0083 (26/10/2026); era o marrom (17/10/2026).
        const corDoIcone = pintaPele ? pele!.letra : ativo && capsula ? t.color.primaryMark : corDoTexto;
        // No `expand` o nome só aparece no escolhido; nos outros ele vira o nome do item para o
        // leitor de tela (o texto simples) ou fica na árvore sem ocupar lugar (o que não é texto).
        const nomeVisivel = !expande || ativo;

        // 🔴 `collapsable={false}` NAS DUAS CAIXAS QUE RECEBEM A PINTURA (a moldura do ícone e o disco
        // do `circle-bold`) — defeito visto pelo Victor no Android em 04/10/2026, no app e no
        // `apps/native-smoke` (bloco 0.17): o `circle-bold` e o `capsule` saíam QUADRADOS; o `pill`
        // e o `expand`, redondos. A causa, lida no fonte do `react-native@0.86.3`:
        //   1. caixa que só tem `borderRadius`, sem cor nem borda, NÃO vira caixa nativa: o Fabric a
        //      achata no pai (`ViewShadowNode.cpp:70-74` — o raio não está na lista do `formsView`);
        //   2. ela nasce no Android quando ganha a cor, ao ser escolhida — e nessa hora o raio não
        //      chega: é o defeito aberto react-native#52415 ("border radius is not set for views that
        //      initially has a transparent background color and transitions to an opaque color");
        //   3. o `pill` e o `expand` pintam o `Pressable`, que existe sempre (tem toque): o raio
        //      entra na criação e a cor herda dele depois (`BackgroundStyleApplicator.kt:656-670`).
        // Com `collapsable={false}` a caixa existe desde a montagem, como o `Pressable`. Vale para os
        // cinco indicadores que pintam esta moldura ou o disco (`circle`, `circle-raised`,
        // `circle-outline`, `circle-bold`, `capsule`). O `react-native-web` ignora a prop (ela não
        // está na lista de props que o `View` dele repassa ao DOM). Quem cobra:
        // `tests/unit/native-capsula-android.test.tsx`.
        const marca = (
          <View collapsable={false} style={[
            // A moldura de 32 só serve aos indicadores redondos, em que ela VIRA o círculo. Nos
            // outros ela era folga vazia em volta do ícone de 24: fica da altura dele. A largura
            // continua 32, que é o canto do contador. Igual na web (`aurea.css`).
            // No `circle-bold` a moldura NÃO é o círculo (é o disco, em volta do ícone E do nome):
            // ela fica da altura do ícone, e o nome encosta nele.
            s.marca, redondo && !disco ? s.marcaRedonda : {height: t.size.iconLg},
            capsula && s.marcaCapsula, expande && s.marcaExpande,
            ativo && !pintaPele && indicator === "circle" && {backgroundColor: comOpacidade(t.color.primary, 0.14)},
            ativo && !pintaPele && indicator === "circle-raised" && {
              backgroundColor: t.color.popover, boxShadow: [...t.shadowLayers.shadowMd],
            },
            ativo && !pintaPele && indicator === "circle-outline" && {
              borderWidth: t.size.borderWidth, borderColor: "transparent",
              // O fundo sai do AMARELO (ADR-0083): do destaque, no claro, sairia cinza — o destaque é o grafite.
              backgroundColor: comOpacidade(t.color.primary, 0.10),
            },
            ativo && !pintaPele && capsula && {backgroundColor: t.color.primary},
            pintaPele && nomeForaDaForma && pinta(pele!),
          ]}>
            {/* O item escolhido desenha o ícone CHEIO (ADR-0053). */}
            {it.icon && <Icon name={it.icon} size="lg" color={corDoIcone} weight={ativo ? "fill" : undefined} />}
            {it.badge != null && it.badge !== false && (
              <View style={[s.contador, capsula && s.contadorCapsula]}>
                {/* O contador é DECORATIVO: quem carrega a informação é o rótulo da aba. */}
                {typeof it.badge === "number"
                  ? <Badge tone="danger" emphasis="solid" size="xs" count={it.badge} />
                  : <Badge tone="danger" emphasis="solid" size="xs" dot />}
              </View>
            )}
          </View>
        );
        // 🔴 O PESO DO RÓTULO NÃO MUDA COM A ESCOLHA (03/10/2026). Era 500 no escolhido e 400 nos
        // outros, e texto mais grosso é texto mais LARGO: no `content` a barra mudava de largura a
        // cada toque, em todos os indicadores. Agora é 500 em todos — o rótulo médio de uma
        // referência de mercado, que também deixou de engrossar o escolhido numa revisão posterior
        // pela mesma razão. O que marca
        // a escolha é a cor, o ícone cheio e a forma. No `expand` o nome é `sm`: ao lado do ícone,
        // e não embaixo dele.
        const rotulo = typeof it.label === "string"
          ? (nomeVisivel
            // 12 numa linha de 16, o do app de referência — e o `text-xs` da web. Antes era o `xs` do `Text`
            // nativo, que sobe para 14 (ADR-0050) com linha de 21: era o que mais engrossava a
            // barra. A linha é o tamanho mais `space1`, como na web: com a entrelinha justa (14,4)
            // a perna do "j" passava da caixa. No `expand` o nome vai ao lado do ícone, em 14.
            ? <Text type={expande ? "body-sm" : "body-xs"} weight={ativo && pele?.negrito ? 600 : 500} numberOfLines={1}
                    style={[{color: corDoTexto, lineHeight: (expande ? t.size.textSm : t.size.textXs) + t.size.space1},
                      expande && {flexShrink: 1}]}>{it.label}</Text>
            : null)
          : (nomeVisivel ? it.label : <View style={s.rotuloEscondido}>{it.label}</View>);

        return (
          <Pressable
            key={it.id}
            onPress={it.onPress}
            disabled={it.disabled}
            // `link` e não `tab`: uma aba troca um painel DESTA tela; isto troca de tela.
            accessibilityRole="link"
            accessibilityLabel={!nomeVisivel && typeof it.label === "string" ? it.label : undefined}
            {...estadoAcessivel({selected: ativo, disabled: !!it.disabled}, "link")}
            style={[
              s.aba, justa && s.aba_content,
              indicator === "subtle" && {...canto(t.size.radiusCard - t.size.space1)},
              ativo && !pintaPele && (indicator === "subtle" || indicator === "pill")
                && {backgroundColor: comOpacidade(t.color.primary, 0.12)},
              disco && s.aba_disco,
              capsula && justa && s.aba_capsula_content,
              // O item indisponível (o AUD-1, grupo 2 — 27/11/2026): o `disabled` já tirava o toque, e a aparência era a de
              // todos. Agora apagado, como a linha da `NavList` e a aba (`opacityDisabled`); é a `.bottom-nav-item[aria-disabled]`.
              it.disabled && {opacity: t.size.opacityDisabled},
              // 🔴 Larguras por EXTENSO, e não `flex: 0` — defeito visto pelo Victor no app rodando
              // no navegador (02/10/2026): o `react-native-web` 0.21.3 passa `flex: 0` cru para o
              // CSS, onde ele vale `0 1 0%`, e a peça encolhia até o recheio. No Yoga `flex: 0` é
              // "inflexível"; as três por extenso valem o mesmo nos dois.
              // Quem cobra: `tests/unit/native-flex-navegador.test.tsx`.
              expande && s.aba_expande,
              expande && !ativo && justa && s.aba_expande_outro_content,
              expande && ativo && s.aba_expande_escolhido,
              pintaPele && (indicator === "subtle" || indicator === "pill" || expande) && pinta(pele!),
            ]}>
            {disco
              // O disco do `circle-bold`: 56 ou mais (do tamanho do nome) em todos os itens, amarelo só no escolhido.
              // É o `.bottom-nav-disc` da web.
              ? <View collapsable={false} style={[s.disco, ativo && !pintaPele && {backgroundColor: t.color.primary},
                  pintaPele && pinta(pele!)]}>{marca}{rotulo}</View>
              : <>{marca}{rotulo}</>}
          </Pressable>
        );
      })}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Header — o nome era `Topbar` até 07/10/2026
// ─────────────────────────────────────────────────────────────────────────────────────────────
// O Victor mandou trocar pelo nome de mercado ("Header" é o de 16 dos 38 design systems do
// catálogo que os reúne; "Topbar", de 2), com o MESMO nome nos dois alvos. O nome antigo não sai
// (regra dele: componente não se exclui): `Topbar` e os tipos `AureaTopbar*` continuam, abaixo.

export type AureaHeaderVariant = "floating" | "flush" | "pill";
/** O recuo dos lados da `flush`: `bar` (20, o de sempre), `page` (16, o da `Screen`) ou `none`. */
export type AureaHeaderInset = "bar" | "page" | "none";
/** @deprecated Nome antigo do `AureaHeaderVariant` (07/10/2026). Continua valendo. */
export type AureaTopbarVariant = AureaHeaderVariant;
/** @deprecated Nome antigo do `AureaHeaderInset` (07/10/2026). Continua valendo. */
export type AureaTopbarInset = AureaHeaderInset;

/** Um link do cabeçalho de site (`items`), o mesmo nome da web. Com `href`, abre o endereço; `onPress` troca a tela. */
export interface AureaHeaderItem {
  id: string;
  label: React.ReactNode;
  href?: string;
  onPress?: () => void;
  /** O nome antigo, que continua valendo; com os dois, rodam os dois. */
  onClick?: () => void;
}
/** Uma área da segunda linha (`tabs`), como na web. O toque é `onPress` (ou o `href`). */
export interface AureaHeaderTab {
  id: string;
  label: React.ReactNode;
  href?: string;
  icon?: React.ReactNode;
  onPress?: () => void;
}
/** A altura do cabeçalho: `md` (64) ou `sm` (56), como na web. */
export type AureaHeaderSize = "md" | "sm";
/** Até onde o conteúdo do cabeçalho cresce, numa tela larga: os nomes do `Container` da web. */
export type AureaHeaderMaxWidth = "sm" | "md" | "lg" | "xl" | "2xl" | "full";

export interface HeaderProps extends ViewProps {
  variant?: AureaHeaderVariant;
  /**
   * Só na `flush` — R-02, 24/09/2026. Por padrão a barra recua 20 dos lados e a `Screen` recua 16,
   * então o título fica 4 para dentro do conteúdo. `page` alinha os dois; `none` serve para a
   * barra que já vai dentro de um conteúdo com recuo. As outras duas variantes são caixas com
   * margem própria e ignoram esta prop.
   */
  inset?: AureaHeaderInset;
  brand?: React.ReactNode;
  children?: React.ReactNode;
  /**
   * Os links do site, os da web: a partir de 768 de largura ficam na barra; abaixo disso, no menu que desce — o botão pede
   * os ícones `list` e `x` no registro.
   */
  items?: AureaHeaderItem[];
  /** O `id` do item da tela atual. */
  current?: string;
  /** O que fica do lado direito: busca, botão de ação, conta. Fica na barra também no telefone. */
  actions?: React.ReactNode;
  /** Numa tela larga, o conteúdo para nesta largura, no meio, como na web. */
  maxWidth?: AureaHeaderMaxWidth;
  /** Onde os links ficam na tela larga: ao fim (padrão) ou logo depois da marca. */
  itemsJustify?: "start" | "end";
  size?: AureaHeaderSize;
  /** Só na `flush`: a linha que separa a barra do conteúdo que passa por baixo. */
  divider?: boolean;
  /** O que só o menu do telefone leva, embaixo dos links. */
  menuActions?: React.ReactNode;
  /** O nome do menu e dos links para o leitor de tela. */
  navLabel?: string;
  /** O nome do botão do menu. */
  menuLabel?: string;
  /** A segunda linha: as áreas do site. Rola de lado quando não cabe. */
  tabs?: AureaHeaderTab[];
  /** O `id` da área atual. */
  currentTab?: string;
  tabsLabel?: string;
  /** A ponta da linha das áreas, do outro lado. Como na web, só a partir de 768 de largura. */
  tabsEnd?: React.ReactNode;
}
/** @deprecated Nome antigo do `HeaderProps` (07/10/2026). Continua valendo. */
export type TopbarProps = HeaderProps;

/**
 * A barra de cima.
 *
 * ⚠ **Ela NÃO gruda sozinha.** Na web o `.topbar` é `position: sticky`, que não existe no React
 * Native. Aqui a barra fica parada porque a TELA a põe fora do `ScrollView`:
 *
 * ```tsx
 * <Screen padded={false}>
 *   <Header brand={<Text weight={700}>Aurea</Text>} />
 *   <ScrollView>…</ScrollView>
 * </Screen>
 * ```
 *
 * ⚠ **E não é `banner`.** A ficha da web declara `role="banner"`, que é um *landmark* do HTML —
 * e **não há landmarks no RN**. Um papel inventado diria uma coisa errada; a barra fica sem papel,
 * e quem nomeia a tela é o conteúdo dela.
 */
export function Header({
  variant = "floating", inset = "bar", brand, children, style, items, current, actions, maxWidth, itemsJustify = "end",
  size = "md", divider, menuActions, navLabel, menuLabel, tabs, currentTab, tabsLabel, tabsEnd, ...rest
}: HeaderProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  const {width: W} = useWindowDimensions();
  // A mesma quebra da web (48em): abaixo dela os links descem num painel.
  const estreito = W < breakpoints.breakpointMd;
  const site = !!items && items.length > 0;
  const comAbas = !!tabs && tabs.length > 0;
  const [menu, setMenu] = React.useState<CaixaDaBarra | null>(null);
  const barra = React.useRef<React.ComponentRef<typeof View>>(null);
  React.useEffect(() => { if (!estreito) setMenu(null); }, [estreito]);
  const alternarMenu = () => {
    if (menu) { setMenu(null); return; }
    const no = barra.current as unknown as {measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void} | null;
    if (no?.measureInWindow) no.measureInWindow((x, y, width, height) => setMenu({x, y, width, height}));
    else setMenu({x: 0, y: 0, width: W, height: t.size.topbarHeight});
  };

  const altura = size === "sm" ? t.size.space12 + t.size.space2 : t.size.topbarHeight;
  // `maxWidth`: o contêiner da web — o teto no meio, e o respiro dos lados que cresce na tela larga.
  const contida = maxWidth != null;
  const contido = contida ? {
    width: "100%" as const, alignSelf: "center" as const, paddingHorizontal: estreito ? t.size.space4 : t.size.space8,
    maxWidth: maxWidth === "full" ? undefined : LARGURAS_DA_BARRA[maxWidth],
  } : null;
  const pilulaLarga = contida && variant === "pill";

  // ADR-0078 (0.40.1): a barra flutuante e a de pílula pintam a cor do cartão — o campo de dentro fica cinza.
  const naSuperficie = (no: React.ReactNode) =>
    variant === "flush" ? no : <NaSuperficie.Provider value>{no}</NaSuperficie.Provider>;
  const miolo = (
    <>
      {brand != null && <View style={[s.marcaDoTopo, comAbas && {justifyContent: "center" as const, minHeight: altura}]}>{brand}</View>}
      {site && !estreito
        ? <View accessibilityLabel={navLabel ?? strings.headerNavLabel}
            style={[s.linksDoTopo, itemsJustify === "end" ? s.paraOFim : {marginStart: t.size.space4}]}>
            {items!.map((it) => <LinkDoTopo key={it.id} item={it} atual={it.id === current} />)}
          </View>
        : null}
      {naSuperficie(children)}
      {actions != null
        ? <View style={[s.acoesDoTopo, size === "sm" && s.acoesDoTopoSm, (!site || estreito || itemsJustify === "start") && s.paraOFim]}>
            {naSuperficie(actions)}
          </View>
        : null}
      {site && estreito
        ? <View style={actions == null ? s.paraOFim : null}>
            <IconButton name={menu ? "x" : "list"} label={menuLabel ?? strings.headerMenuLabel} onPress={alternarMenu}
              {...estadoAcessivel({expanded: !!menu})} />
          </View>
        : null}
    </>
  );

  return (
    <View
      ref={barra}
      collapsable={false}
      style={[
        s.topo, s[`topo_${variant}`],
        variant === "flush" && inset !== "bar" && s[`topo_recuo_${inset}`],
        size === "sm" && {minHeight: altura},
        (comAbas || contida) && s.topoEmColuna,
        comAbas && {paddingTop: 0, paddingBottom: 0, borderBottomWidth: 0},
        contida && {paddingHorizontal: 0},
        pilulaLarga && s.pilulaLarga,
        style,
      ]}
      {...rest}>
      {comAbas || contida ? (
        <>
          <View style={[s.linhaDoTopo, {minHeight: comAbas ? altura : undefined}, contido,
            pilulaLarga && s.capsulaLarga]}>
            {miolo}
          </View>
          {comAbas ? (
            <View style={[s.faixaDasAreas, contido]}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.areasRolam}
                accessibilityLabel={tabsLabel ?? strings.headerTabsLabel}
                contentContainerStyle={[s.areas, !estreito && {gap: t.size.space3}]}>
                {tabs!.map((aba) => <AreaDoTopo key={aba.id} aba={aba} atual={aba.id === currentTab} />)}
              </ScrollView>
              {tabsEnd != null && !estreito ? <View>{tabsEnd}</View> : null}
            </View>
          ) : null}
        </>
      ) : miolo}
      {/* B-07: a linha do `divider`, só na `flush`, como na web. É um fundo de 1, e não uma borda. */}
      {divider && variant === "flush" ? <View pointerEvents="none" style={s.divisoriaDoTopo} /> : null}
      {menu && site ? (
        <MenuDoTopo caixa={menu} fechar={() => setMenu(null)} nome={navLabel ?? strings.headerNavLabel}
          menuActions={menuActions}>
          {items!.map((it) => <LinkDoTopo key={it.id} item={it} atual={it.id === current} noMenu fechar={() => setMenu(null)} />)}
        </MenuDoTopo>
      ) : null}
    </View>
  );
}

type CaixaDaBarra = {x: number; y: number; width: number; height: number};
// Os tetos do `Container` da web (`.container-*`): os pontos de quebra.
const LARGURAS_DA_BARRA = {
  sm: breakpoints.breakpointSm, md: breakpoints.breakpointMd, lg: breakpoints.breakpointLg, xl: breakpoints.breakpointXl,
  "2xl": breakpoints.breakpoint2xl,
} as const;

/** O endereço que o app abre: só `https:`, `mailto:` e `tel:`, como no menu (a D5 da auditoria externa). */
function abrirEndereco(href: string | undefined) {
  if (href && /^(https|mailto|tel):/i.test(href.trim())) void Linking.openURL(href).catch(() => {});
}

function LinkDoTopo({item, atual, noMenu = false, fechar}: {item: AureaHeaderItem; atual: boolean; noMenu?: boolean; fechar?: () => void}) {
  const t = useAureaTokens();
  const s = folha(t);
  return (
    <Pressable
      onPress={() => { juntarAvisos(item.onPress, item.onClick)?.(); abrirEndereco(item.href); fechar?.(); }}
      accessibilityRole={item.href ? "link" : "button"}
      {...estadoAcessivel({selected: atual}, item.href ? "link" : undefined)}
      style={[s.linkDoTopo, noMenu && s.linkDoMenu]}>
      {typeof item.label === "string"
        ? <Text size="sm" weight={atual ? 500 : 400} style={{color: atual ? t.color.primaryEmphasis : t.color.mutedForeground}}>
            {item.label}
          </Text>
        : item.label}
    </Pressable>
  );
}

function AreaDoTopo({aba, atual}: {aba: AureaHeaderTab; atual: boolean}) {
  const t = useAureaTokens();
  const s = folha(t);
  return (
    <Pressable
      onPress={() => { aba.onPress?.(); abrirEndereco(aba.href); }}
      accessibilityRole={aba.href ? "link" : "button"}
      {...estadoAcessivel({selected: atual}, aba.href ? "link" : undefined)}
      style={s.area}>
      {aba.icon != null ? <View accessible={false} importantForAccessibility="no-hide-descendants">{aba.icon}</View> : null}
      {typeof aba.label === "string"
        ? <Text size="sm" weight={500} style={{color: atual ? t.color.foreground : t.color.mutedForeground}}>{aba.label}</Text>
        : aba.label}
      {atual ? <View style={s.fioDaArea} /> : null}
    </Pressable>
  );
}

/**
 * O menu que desce (o popover da web): a largura da barra, logo abaixo dela, sobre o que estiver lá. Toque fora, o VOLTAR
 * do Android, o gesto do VoiceOver e o toque num link fecham. É uma janela do sistema, como o `DropdownMenu`.
 */
function MenuDoTopo({caixa, fechar, nome, menuActions, children}: {
  caixa: CaixaDaBarra; fechar: () => void; nome: string; menuActions?: React.ReactNode; children: React.ReactNode;
}) {
  const t = useTokensDoApp();
  const s = folha(t);
  const {height: H} = useWindowDimensions();
  const topo = caixa.y + caixa.height;
  return (
    <ForaDaMarca>
      <Modal visible transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={fechar}>
        <Pressable style={s.foraDoMenu} onPress={fechar} accessible={false} />
        <View accessibilityLabel={nome} onAccessibilityEscape={fechar}
          style={[s.menuDoTopo, {top: topo, left: caixa.x, width: caixa.width, maxHeight: H - topo - t.size.space8}]}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.mioloDoMenu}>
            {children}
            {menuActions != null ? (
              <>
                <View style={s.divisaoDoMenu} />
                <View style={s.acoesDoMenu}>{menuActions}</View>
              </>
            ) : null}
          </ScrollView>
        </View>
      </Modal>
    </ForaDaMarca>
  );
}
/** @deprecated `Topbar` é o nome antigo do `Header` (07/10/2026). Continua funcionando, igual; use `Header`. */
export function Topbar(props: HeaderProps) {
  return <Header {...props} />;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// NavList
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** Um sinal da linha (AN-04): fixada, silenciada. O `label` não aparece; é o que o leitor de tela lê. */
export interface AureaNavListIndicator {
  icon: AureaIcon;
  label: string;
}

export interface AureaNavListItem {
  id: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  /** O valor à direita — um número, um estado, uma data. */
  value?: React.ReactNode;
  icon?: AureaIcon;
  onPress?: () => void;
  disabled?: boolean;
  /**
   * A foto da linha (AN-04, 03/10/2026) — o formato do `Avatar` daqui (`source`, `fallback`), no
   * tamanho padrão dele (`md`, 48 desde a 0.32.0). Toma o lugar do `icon`.
   */
  avatar?: {source?: ImageSourcePropType | string; fallback?: React.ReactNode};
  /** Os sinais ao lado do `value` (AN-04): pequenos e apagados, cada um com nome. */
  indicators?: AureaNavListIndicator[];
  /** A cor de categoria do círculo do ícone, no `size="lg"` (as cores do `Badge`). O mesmo nome da web. */
  tone?: AureaBadgeCategory;
  /**
   * A linha da tela em que se está (o lote 136, a paridade com a web): o fundo `--fill-2`, o estado escolhido para o leitor de
   * tela, e o selo `currentLabel` no lugar da seta.
   */
  current?: boolean;
}

export interface NavListProps extends ViewProps {
  items: AureaNavListItem[];
  /** O glifo de "isto abre", à direita. Registre-o, ou passe `false`. */
  chevron?: AureaIcon | false;
  /**
   * `lg` (o lote 136, a paridade com a web — o menu do celular do site B): a linha em cápsula de 56 (o círculo de 40 + 8 em
   * cima e embaixo), 16 entre o círculo e o nome, a letra 18 seminegrito; o ícone num círculo de 40 tingido pelo `tone`.
   */
  size?: "md" | "lg";
  /** O texto do selo da linha atual (só aparece com `current` num item). */
  currentLabel?: React.ReactNode;
}

/**
 * A lista de destinos DENTRO da página — a tela de ajustes, não a moldura do app.
 *
 * ~~⚠ **A distinção com o `BottomNav` decidiu o desenho, e a ficha da web a escreve:** aquele é
 * *chrome de aplicativo* e marca a seção corrente; este é *conteúdo*, e **não tem item corrente**
 * — não há o que estar "atual" numa lista em que se entra e da qual se volta. Por isso aqui não
 * existe `current`, e não é lacuna.~~ → a web ganhou `current` e `currentLabel` no site B (01/11/2026, o menu do celular, onde
 * a lista É a navegação), e o nativo os recebe com o mesmo nome (o lote 136, a regra da paridade de 24/11/2026).
 *
 * ⚠ **Linha indisponível continua ALCANÇÁVEL pelo leitor de tela** (`accessibilityState.disabled`,
 * não sumir da árvore): quem usa leitor precisa descobrir que ela existe.
 */
export function NavList({items, chevron = "caret-right", size = "md", currentLabel, style, ...rest}: NavListProps) {
  const t = useAureaTokens();
  const grande = size === "lg";
  // Na escrita da direita para a esquerda a seta PADRÃO se espelha e aponta para onde se lê, como na referência do
  // celular (que também só espelha a dela: o desenho que o app passa em `chevron` fica como veio) — 13/11/2026.
  const espelhar = useDirecaoRtl() && chevron === "caret-right";
  const s = folha(t);
  return (
    // `list` existe no `accessibilityRole` do RN e é o mesmo papel da web. Aqui ele atravessa
    // inteiro, ao contrário de `navigation` e `banner`.
    <View accessibilityRole="list" style={[s.lista, grande && s.listaGrande, style]} {...rest}>
      {items.map((it) => {
        // 🔴 DUAS COISAS QUE O CONSUMIDOR MEDIU EM 17/09/2026, e as duas moram nesta linha.
        //
        // 1 · **O `value` ficava DENTRO do `Pressable`.** Como ele aceita qualquer conteúdo, um
        //     `Switch` ali virava botão dentro de botão — e **no iOS o `Switch` desaparecia**
        //     para o VoiceOver (a mesma armadilha do `Combobox`, do `Alert` e do `Chart`; o
        //     `check 43` é quem guarda a família).
        //     ⚠ **O `check 43` NÃO pega este caso, e é honesto dizer:** ele lê o NOSSO código, e
        //     aqui o que é tocável chega de fora. **Slot que recebe conteúdo do consumidor é
        //     ponto cego de qualquer gate estático** — por isso o conserto é de DESENHO.
        //
        // 2 · **Toda linha declarava `accessibilityRole="link"`, mesmo sem `onPress`.** Uma lista
        //     só de leitura anunciava cada linha como link que não vai a lugar nenhum.
        //
        // O que ficou, e por que o `value` se divide por TIPO em vez de sair sempre:
        //   • valor em TEXTO fica no miolo, porque é parte da frase da linha — pô-lo fora criaria
        //     uma segunda parada dizendo só "42 km", solta;
        //   • valor em COMPONENTE fica FORA, irmão do miolo, porque pode ser tocável.
        const temAcao = typeof it.onPress === "function";
        const valorEhTexto = typeof it.value === "string" || typeof it.value === "number";
        const miolo = (
          <>
            {it.avatar
              ? <Avatar source={it.avatar.source} fallback={it.avatar.fallback} />
              : it.icon && (grande ? (
                <View style={[s.circuloDaLinha, it.tone && {backgroundColor: coresDaCategoria(t)[it.tone][1]}]}>
                  <Icon name={it.icon} size="md" color={it.tone ? coresDaCategoria(t)[it.tone][0] : t.color.foreground} />
                </View>
              ) : <Icon name={it.icon} size="md" color={t.color.foreground} />)}
            <View style={s.linhaTexto}>
              {/* 16 em peso médio, o título da linha da referência (era 400). A descrição continua
                  14 (o `xs` do telefone, ADR-0050). */}
              {typeof it.label === "string"
                ? <Text size={grande ? "lg" : "sm"} weight={grande ? 600 : 500} numberOfLines={1}>{it.label}</Text> : it.label}
              {it.description != null && (typeof it.description === "string"
                ? <Text size="xs" tone="muted" numberOfLines={1}>{it.description}</Text>
                : it.description)}
            </View>
            {/* AN-04: o nome de cada sinal vai no próprio sinal. A linha é UMA leitura (ou um
                `Pressable`), e o leitor de tela junta os nomes de dentro — "Ana, Fixada, 3". */}
            {it.indicators && it.indicators.length > 0 && (
              <View style={s.sinais}>
                {it.indicators.map((x) => (
                  <View key={x.label} accessibilityLabel={x.label}>
                    <Icon name={x.icon} size="sm" color={t.color.mutedForeground} />
                  </View>
                ))}
              </View>
            )}
            {valorEhTexto && <Text size="sm" tone="muted">{it.value}</Text>}
            {/* ⚠ A seta só aparece com ação. Seta em linha que não abre nada é promessa falsa. */}
            {it.current && currentLabel != null
              ? <Badge tone="primary" emphasis="solid">{currentLabel}</Badge>
              : temAcao && chevron && (espelhar
              ? <View style={{transform: [{scaleX: -1}]}}><Icon name={chevron} size="sm" color={t.color.mutedForeground} /></View>
              : <Icon name={chevron} size="sm" color={t.color.mutedForeground} />)}
          </>
        );
        return (
          <View key={it.id} role="listitem" style={[s.linha, grande && s.linhaGrande, it.current && {backgroundColor: preenchimento(t, 2)},
            it.disabled && {opacity: t.size.opacityDisabled}]}>
            {temAcao ? (
              <Pressable
                onPress={it.onPress}
                disabled={it.disabled}
                accessibilityRole="link"
                {...estadoAcessivel({disabled: !!it.disabled, selected: it.current || undefined}, "link")}
                style={[s.linhaMiolo, grande && s.linhaMioloGrande]}>
                {miolo}
              </Pressable>
            ) : (
              // SEM ação: nada de `link`, e nada de `Pressable`. O `accessible` mantém a linha
              // como UMA leitura — sem ele, ícone, rótulo e descrição virariam três paradas.
              <View
                accessible
                {...estadoAcessivel({disabled: !!it.disabled, selected: it.current || undefined}, "link")}
                style={[s.linhaMiolo, grande && s.linhaMioloGrande]}>
                {miolo}
              </View>
            )}
            {!valorEhTexto && it.value != null ? it.value : null}
          </View>
        );
      })}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Stepper
// ─────────────────────────────────────────────────────────────────────────────────────────────

export type AureaStepState = "default" | "active" | "done" | "error";

export interface AureaStepItem {
  label: React.ReactNode;
  state?: AureaStepState;
  optional?: React.ReactNode;
  onPress?: () => void;
  /**
   * A etapa que ainda não se pode abrir (o AUD-1, grupos 7 e 8 — 27/11/2026): apagada (`opacityDisabled`) e o toque não
   * age; o leitor de tela a ouve como indisponível e continua chegando nela, como a linha da `NavList`. O mesmo nome da web.
   */
  disabled?: boolean;
}

/** Os jeitos do `Stepper`, com os nomes da web: o de sempre, o caminho que escolhe (`path`) e a barra em partes (`bar`). */
export type AureaStepperVariant = "default" | "path" | "bar";

export interface StepperProps extends ViewProps {
  items: AureaStepItem[];
  label?: string;
  /**
   * O jeito (o lote 136 — a paridade com a web, o site B): `default`, o de sempre; `path`, o caminho que escolhe (a bolinha
   * de `controlHXl` no cartão, com a sombra pequena e o número na fonte de código; a escolhida invertida e maior; um trilho de
   * `space2` de ponta a ponta; estreito — até o `breakpointXs` —, 4 por linha e sem trilho); `bar`, a barra em partes (cada
   * etapa uma parte de `space3`, a feita no verde). Nos dois, o nome da etapa fica para o leitor de tela.
   */
  variant?: AureaStepperVariant;
  /** `"vertical"`: um passo embaixo do outro, para a coluna estreita (PV-08). O padrão, `"horizontal"`, não muda. Só no `default`. */
  orientation?: "horizontal" | "vertical";
  /** No `path`, a ponta do começo, que não se toca (no amarelo); no `bar`, o nome antes da barra. O mesmo nome do
   *  `Button` e do `Badge`. */
  leading?: React.ReactNode;
  /** No `path`, a ponta do fim, que não se toca; no `bar`, a contagem depois da barra (anunciada quando muda). */
  trailing?: React.ReactNode;
  /** @deprecated Use `leading`. Continua valendo; com os dois, vale o `leading`. */
  startContent?: React.ReactNode;
  /** @deprecated Use `trailing`. Continua valendo; com os dois, vale o `trailing`. */
  endContent?: React.ReactNode;
  /** Glifos de `done` e `error`. Registre-os, ou o passo mostra o número. */
  doneIcon?: AureaIcon | false;
  errorIcon?: AureaIcon | false;
  /**
   * O CONTEÚDO DA ETAPA ATUAL (o lote 149 — o formulário de várias etapas), o mesmo da web: vai embaixo dos passos, num quadro
   * que, quando a etapa atual muda, recebe o conteúdo novo entrando `space2` do lado para onde se anda (adiante, do fim da
   * linha; voltando, do começo) e vai da altura de antes à nova com a mola suave. Só no `default`.
   */
  children?: React.ReactNode;
}

/** A nota da etapa (`optional`) que muda SOBE (o lote 149): o texto novo assenta de `space2` abaixo, com a mola suave. */
function NotaQueSobe({texto, children}: {texto: unknown; children: React.ReactNode}) {
  const estilo = useSobeQuandoMuda(texto);
  return <Animated.View style={estilo}>{children}</Animated.View>;
}

/** O QUADRO DA ETAPA (o lote 149): o conteúdo novo entra de lado e a altura segue, com a mola suave — o painel das `Tabs`. */
function QuadroDaEtapa({atual, rtl, children}: {atual: number; rtl: boolean; children: React.ReactNode}) {
  const t = useAureaTokens();
  const antes = React.useRef(atual);
  const lado = React.useRef(0);
  if (antes.current !== atual) {
    lado.current = antes.current < 0 || atual < 0 ? 0 : (atual > antes.current ? 1 : -1) * (rtl ? -1 : 1);
    antes.current = atual;
  }
  const entrada = useEntradaDeLado(atual, lado.current);
  const altura = useAlturaQueSegue(atual);
  return (
    <View style={[{marginTop: t.size.space4}, altura.estilo]}>
      <Animated.View key={atual} onLayout={altura.aoMedir} style={entrada}>{children}</Animated.View>
    </View>
  );
}

// AS ETAPAS COM VIDA (o lote 136, o 1.0-G — o par da web): quando uma etapa acende (vira a atual ou a feita), a linha que chega a
// ela ENCHE no sentido da leitura (de cima para baixo, em pé), com a mola suave; se várias acendem de uma vez, uma depois da
// outra (`durationFast` entre elas); a bolinha da etapa atual cresce de 0,8 com a mola firme; e o visto da etapa feita se
// DESENHA (a janela que abre, no tempo de quem abre, como o do botão). Na primeira vez, nada se move; com menos movimento,
// nada se move. A linha, a bolinha e a janela do visto andam pelo motor do aparelho (`transform`).
type VidaDaEtapa = {linha: Animated.Value; bolinha: Animated.Value; visto: Animated.Value};
const acesa = (st: AureaStepState | undefined) => st === "done" || st === "active";
function useEtapasVivas(estados: AureaStepState[]): VidaDaEtapa[] {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const vidas = React.useRef<VidaDaEtapa[]>([]);
  while (vidas.current.length < estados.length) {
    vidas.current.push({linha: new Animated.Value(1), bolinha: new Animated.Value(1), visto: new Animated.Value(1)});
  }
  const antes = React.useRef<AureaStepState[] | null>(null);
  const chave = estados.join(",");
  React.useLayoutEffect(() => {
    const velhos = antes.current; antes.current = estados;
    if (!velhos || reduzir !== false) return;
    const anims: Animated.CompositeAnimation[] = [];
    let k = 0;
    estados.forEach((st, n) => {
      const era = velhos[n];
      if (era === st) return;
      const acendeu = acesa(st) && !acesa(era);
      const espera = Animated.delay(acendeu ? (k++) * t.size.durationFast : 0);
      const v = vidas.current[n];
      if (acendeu && n > 0) {
        const linha = vidas.current[n - 1].linha;
        linha.setValue(0);
        anims.push(Animated.sequence([espera, Animated.spring(linha, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()})]));
      }
      if (st === "active") {
        v.bolinha.setValue(0.8);
        anims.push(Animated.sequence([espera, Animated.spring(v.bolinha, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo()})]));
      }
      if (st === "done") {
        v.visto.setValue(0);
        anims.push(Animated.sequence([espera, Animated.timing(v.visto, {toValue: 1, duration: t.size.durationSlow * 1.4,
          easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo()})]));
      }
    });
    if (!anims.length) return;
    const a = Animated.parallel(anims);
    a.start();
    return () => {
      a.stop();
      for (const v of vidas.current) { v.linha.setValue(1); v.bolinha.setValue(1); v.visto.setValue(1); }
    };
  }, [chave]);
  return vidas.current;
}

/**
 * A trilha de passos — o onboarding de 3 passos que o consumidor já tem.
 *
 * ⚠ **`aria-current="step"` não tem par no RN.** A web marca o passo ativo com ele; aqui o mais
 * próximo é `accessibilityState={{selected}}`, que é o que os leitores anunciam. Não é o mesmo
 * vocabulário — é o vocabulário que existe, e dizer isso é melhor que fingir paridade.
 *
 * ⚠ **Sem `href` nas etapas, como o `LinkButton`:** não há navegação por documento no aparelho; quem leva a outro lugar é o
 * `onPress`, do app.
 */
export function Stepper({
  items, label, variant = "default", orientation = "horizontal", leading, trailing, startContent: inicioAntigo, endContent: fimAntigo,
  doneIcon = "check", errorIcon = "x-circle", style, children, ...rest
}: StepperProps) {
  const startContent = leading ?? inicioAntigo, endContent = trailing ?? fimAntigo;
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  const rtl = useDirecaoRtl();
  const vidas = useEtapasVivas(items.map((it) => it.state ?? "default"));
  const [largura, setLargura] = React.useState(0);
  // Item 64: a largura natural de cada nome (e da palavra mais comprida dele), medida por uma cópia escondida.
  const [medidas, setMedidas] = React.useState<Record<string, number>>({});
  const janela = useWindowDimensions().width;
  // No iPhone a região viva da conta (`bar`) não fala (item 65): o número que muda é dito ao VoiceOver.
  useAnuncioNoIPhone(variant === "bar" ? textoDeNo(endContent) : "");
  if (variant === "path") {
    const comPontas = (startContent != null ? 1 : 0) + (endContent != null ? 1 : 0);
    const colunas = items.length + comPontas;
    // O `@container (width <= 30rem)` da web: 30rem = 480 = o `breakpointXs` (os pontos de quebra moram fora do `t.size`).
    const estreito = largura > 0 && largura <= breakpoints.breakpointXs;
    const celula: ViewStyle = {width: `${100 / (estreito ? Math.min(4, colunas) : colunas)}%`};
    const ponta = (conteudo: React.ReactNode, comeco: boolean) => (
      <View role="listitem" style={[s.celulaDoCaminho, celula]}>
        <View style={[s.pontaDoCaminho, {backgroundColor: comeco ? t.color.primary : misturaOpaca(t.color.foreground, t.color.background, 0.2)}]}>
          {typeof conteudo === "string" || typeof conteudo === "number"
            ? <Text size="xs" font="code" style={{color: comeco ? t.color.primaryForeground : t.color.foreground}}>{conteudo}</Text>
            : conteudo}
        </View>
      </View>
    );
    return (
      <View accessibilityRole="list" accessibilityLabel={label ?? strings.stepperLabel}
            onLayout={(e) => setLargura(e.nativeEvent.layout.width)} style={[s.caminho, style]} {...rest}>
        {!estreito && colunas > 1 && (
          <View pointerEvents="none" style={[s.trilhoDoCaminho, {start: `${50 / colunas}%`, end: `${50 / colunas}%`}]} />
        )}
        {startContent != null && ponta(startContent, true)}
        {items.map((it, n) => {
          const st = it.state ?? "default";
          const atual = st === "active";
          const marca = st === "error" && errorIcon
            ? <Icon name={errorIcon} size="sm" color={t.color.danger400 ?? t.color.destructive} />
            : <Text size="sm" font="code" weight={600} style={{color: atual ? t.color.background : t.color.foreground}}>{n + 1}</Text>;
          const bolinha = (
            <Animated.View style={[s.bolinhaDoCaminho, atual && s.bolinhaDoCaminhoAtual, {transform: [{scale: vidas[n].bolinha}]}]}>
              {marca}
            </Animated.View>
          );
          const nome = typeof it.label === "string" ? it.label : undefined;
          const apagada = it.disabled ? {opacity: t.size.opacityDisabled} : null;
          return it.onPress ? (
            <View key={n} role="listitem" style={[s.celulaDoCaminho, celula, apagada]}>
              <Pressable onPress={it.disabled ? undefined : it.onPress} disabled={it.disabled} accessibilityRole="button"
                accessibilityLabel={nome} {...estadoAcessivel({selected: atual, disabled: it.disabled || undefined}, "step")}
                style={s.toqueDoCaminho}>
                {bolinha}
              </Pressable>
            </View>
          ) : (
            <View key={n} role="listitem" accessible accessibilityLabel={nome} {...estadoAcessivel({selected: atual}, "step")}
                  style={[s.celulaDoCaminho, celula, apagada]}>
              {bolinha}
            </View>
          );
        })}
        {endContent != null && ponta(endContent, false)}
      </View>
    );
  }
  if (variant === "bar") {
    // No celular (abaixo do `breakpointMd`, os 48em da web), a barra desce para uma linha só dela, com o nome e a conta em
    // cima (AUR-003; o Victor, 10/12/2026: "Na peça, para todos"). Ao lado do nome e da conta, cada parte ficava estreita
    // demais para o dedo.
    const emPilha = janela < breakpoints.breakpointMd;
    const nome = startContent != null && (typeof startContent === "string"
      ? <Text size="sm" weight={600} numberOfLines={1}>{startContent}</Text> : startContent);
    const conta = endContent != null && (
      <View accessibilityLiveRegion="polite">
        {typeof endContent === "string" || typeof endContent === "number"
          ? <Text size="xs" font="code" weight={600} numberOfLines={1}>{endContent}</Text> : endContent}
      </View>
    );
    const lista = (
        <View accessibilityRole="list" accessibilityLabel={label ?? strings.stepperLabel} style={emPilha ? s.partesEmLinha : s.partesDaBarra}>
          {items.map((it, n) => {
            const st = it.state ?? "default";
            const parte = <View style={[s.parteDaBarra, st === "done" && {backgroundColor: t.color.success400}]} />;
            const nome = typeof it.label === "string" ? it.label : undefined;
            // O alvo do toque tem 44 de altura (`targetMin`), com a parte de `space3` no meio — o recheio fica DENTRO do que se
            // toca, sem `hitSlop` (que o leitor de tela do Android não enxerga), como as abas do lote 121.
            const estiloDoItem = [s.itemDaBarra, it.disabled && {opacity: t.size.opacityDisabled}];
            // Sem toque, o nome e o estado ficam no ITEM da lista (que tem papel): um `div` sem papel não pode ter nome (o axe,
            // `aria-prohibited-attr`, achou na CI do pedido #195). Os dois caminhos são dois `View` separados: o item marcado
            // como elemento de acessibilidade nunca tem o `Pressable` dentro (no iPhone ele sumiria — o check 43).
            if (!it.onPress) return (
              <View key={n} role="listitem" style={estiloDoItem} accessible accessibilityLabel={nome}
                    {...estadoAcessivel({selected: st === "active"}, "step")}>
                <View style={s.toqueDaBarra}>{parte}</View>
              </View>
            );
            return (
              <View key={n} role="listitem" style={estiloDoItem}>
                <Pressable onPress={it.disabled ? undefined : it.onPress} disabled={it.disabled} accessibilityRole="button"
                  accessibilityLabel={nome} {...estadoAcessivel({selected: st === "active", disabled: it.disabled || undefined}, "step")}
                  style={s.toqueDaBarra}>
                  {parte}
                </Pressable>
              </View>
            );
          })}
        </View>
    );
    if (emPilha) return (
      <View style={[s.barraEmPilha, style]} {...rest}>
        {(nome || conta) && <View style={s.topoDaBarra}>{nome}{conta}</View>}
        {lista}
      </View>
    );
    return (
      <View style={[s.barraDeEtapas, style]} {...rest}>
        {nome}
        {lista}
        {conta}
      </View>
    );
  }
  const emPe = orientation === "vertical";
  const comQuadro = children != null;
  // OS NOMES QUE NÃO CABEM (item 64, 30/12/2026): deitada, num telefone, um nome mais largo que a coluna passava por cima do
  // vizinho (e no aparelho quebrava no meio da palavra). Aí só o da etapa com erro (e a frase dela) ou o da atual aparece, numa linha própria embaixo, preso
  // dentro da peça; os outros ficam no nome do passo, para o leitor de tela. Palavra que quebra num espaço continua valendo.
  const colunaLargura = items.length ? largura / items.length : 0;
  const rotulos = emPe ? [] : items.flatMap((it, n) => [
    typeof it.label === "string" ? {chave: `n${n}`, texto: it.label, nota: false} : null,
    typeof it.optional === "string" ? {chave: `o${n}`, texto: it.optional, nota: true} : null,
  ].filter((r) => r != null));
  const palavra = (texto: string) => texto.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), "");
  // E entre um nome e o do lado sobra pelo menos `space2`: cabendo cada um na sua coluna, dois compridos vizinhos ainda se
  // encostavam ("PaymentShipping"). O nome ocupa a largura dele, até a da coluna (o que quebra em duas linhas).
  const ocupa = (n: number) => Math.min(colunaLargura, Math.max(medidas[`in${n}`] ?? 0, medidas[`io${n}`] ?? 0));
  const nomesNaoCabem = !emPe && colunaLargura > 0
    && (rotulos.some((r) => (medidas[`p${r.chave}`] ?? 0) > colunaLargura + 0.5)
      || items.some((_, n) => n + 1 < items.length && ocupa(n) && ocupa(n + 1)
        && colunaLargura - (ocupa(n) + ocupa(n + 1)) / 2 < t.size.space2));
  const atualDaLinha = [
    items.findIndex((it) => it.state === "error"), items.findIndex((it) => it.state === "active"),
    items.findIndex((it) => (it.state ?? "default") !== "done"), items.length - 1,
  ].find((n) => n >= 0) ?? 0;
  // Com o nome na linha de baixo, a fila quebra: cada passo leva a sua parte certa da largura (com base 0, a linha de
  // 100% cabia junto na primeira fila e os passos ficavam com largura 0).
  const parteDoPasso: ViewStyle | null = nomesNaoCabem
    ? {flexGrow: 0, flexShrink: 0, flexBasis: `${Math.floor(1000000 / items.length) / 10000}%`} : null;
  const medir = (chave: string) => (e: LayoutChangeEvent) => {
    const w = Math.ceil(e.nativeEvent.layout.width);
    setMedidas((m) => (m[chave] === w ? m : {...m, [chave]: w}));
  };
  const escondidoDeTodos = {pointerEvents: "none" as const, "aria-hidden": true,
    accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" as const};
  const trilha = (
    <View accessibilityRole="list" accessibilityLabel={label ?? strings.stepperLabel}
          onLayout={emPe ? undefined : (e) => setLargura(e.nativeEvent.layout.width)}
          style={[emPe ? s.trilhaEmPe : s.trilha, nomesNaoCabem && s.trilhaComNomeEmbaixo, comQuadro ? null : style]}
          {...(comQuadro ? null : rest)}>
      {!emPe && rotulos.length > 0 && (
        <View {...escondidoDeTodos} style={s.reguaDosNomes}>
          {rotulos.map((r) => (
            <React.Fragment key={r.chave}>
              <Text size={r.nota ? "xs" : "sm"} weight={r.nota ? undefined : 600} onLayout={medir(`p${r.chave}`)}>{palavra(r.texto)}</Text>
              <Text size={r.nota ? "xs" : "sm"} weight={r.nota ? undefined : 600} onLayout={medir(`i${r.chave}`)}>{r.texto}</Text>
            </React.Fragment>
          ))}
        </View>
      )}
      {items.map((it, n) => {
        const st = it.state ?? "default";
        // Item 63: as cores da web (`.step`): a feita na marca, a atual na cor do cartão com o halo, o resto apagado.
        const perigo = t.color.danger400 ?? t.color.destructive;
        const acesa = st === "done" || st === "active";
        const cor = st === "error" ? perigo : st === "done" ? t.color.primaryForeground
          : t.color.foreground;  // o número que falta vai na cor do texto, como na web: apagado ele media 3,8:1
        const corDoNome = st === "error" ? perigo : acesa ? t.color.foreground : t.color.subtleForeground;
        // Desativada: a bolinha continua OPACA (a mistura com a página), senão a linha da etapa anterior aparece por baixo;
        // quem se apaga é o que está dentro dela e o nome.
        const apagada = it.disabled ? {opacity: t.size.opacityDisabled} : null;
        const peso = it.disabled ? t.size.opacityDisabled : 1;
        const ultimo = n === items.length - 1;
        // a linha que desce até o próximo: amarela quando o próximo já foi feito ou é o atual, como a deitada da web
        const proximo = items[n + 1]?.state;
        // O lote 136: a linha que sai deste passo é a que CHEGA ao próximo — ela enche quando o próximo acende.
        const encher = (eixo: "x" | "y"): ViewStyle => ({
          transformOrigin: eixo === "y" ? "top" : rtl ? "right" : "left",
          transform: [eixo === "y" ? {scaleY: vidas[n].linha} : {scaleX: vidas[n].linha}],
        } as unknown as ViewStyle);
        const linha = emPe && !ultimo ? (
          <Animated.View pointerEvents="none" style={[s.linhaEmPe, {
            backgroundColor: proximo === "done" || proximo === "active" ? t.color.primary : t.color.border,
          }, encher("y")]}/>
        ) : null;
        const alinhar = emPe ? "auto" : "center";  // em pé, o nome segue a direção da escrita
        // A janela que abre, por `transform` (a largura não anda no motor do aparelho — o E13): a janela desliza para fora do
        // lugar e o visto, dentro dela, desliza o mesmo tanto ao contrário; ele fica parado e aparece no sentido da leitura.
        const falta = (sinal: number) => vidas[n].visto.interpolate({inputRange: [0, 1], outputRange: [sinal * t.size.iconSm, 0]});
        const sentido = rtl ? 1 : -1;
        const visto = (glifo: AureaIcon) => (
          <View style={{width: t.size.iconSm, overflow: "hidden"}}>
            <Animated.View style={{overflow: "hidden", transform: [{translateX: falta(sentido)}]}}>
              <Animated.View style={{transform: [{translateX: falta(-sentido)}]}}>
                <Icon name={glifo} size="sm" color={cor} />
              </Animated.View>
            </Animated.View>
          </View>
        );
        const dentroDaBolinha = st === "done" && doneIcon
          ? visto(doneIcon)
          : st === "error" && errorIcon
            ? <Icon name={errorIcon} size="sm" color={cor} />
            : <Text size="sm" weight={600} style={{color: cor}}>{n + 1}</Text>;
        const bolinha = (
            <Animated.View style={[
              s.bolinha, emPe && s.bolinhaEmPe,
              it.disabled && {backgroundColor: misturaOpaca(t.color.foreground, t.color.background, 0.2 * peso)},
              st === "error" && {borderColor: "transparent", backgroundColor: t.color.dangerBg},
              st === "done" && {backgroundColor: misturaOpaca(t.color.primary, t.color.background, peso)},
              // A atual: a cor do cartão (opaca, a linha não passa por dentro) e o halo de 4 da marca a 14%, como a web.
              st === "active" && {borderColor: "transparent", backgroundColor: t.color.surface1,
                boxShadow: [{offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: t.size.space1,
                  color: comOpacidade(t.color.primary, 0.14 * peso)}]},
              {transform: [{scale: vidas[n].bolinha}]},
            ]}>
              {apagada ? <View style={apagada}>{dentroDaBolinha}</View> : dentroDaBolinha}
            </Animated.View>
        );
        const nome = typeof it.label === "string"
          ? <Text size="sm" weight={600} align={alinhar} style={[{color: corDoNome}, apagada]}>{it.label}</Text>
          : apagada ? <View style={apagada}>{it.label}</View> : it.label;
        const notaCrua = it.optional != null && (typeof it.optional === "string"
          ? <NotaQueSobe texto={it.optional}><Text size="xs" tone="muted" align={alinhar}>{it.optional}</Text></NotaQueSobe>
          : it.optional);
        const nota = apagada && notaCrua ? <View style={apagada}>{notaCrua}</View> : notaCrua;
        const miolo = emPe ? (
          <>
            {linha}
            {bolinha}
            <View style={s.textoEmPe}>
              <View style={s.nomeEmPe}>{nome}</View>
              {nota}
            </View>
          </>
        ) : nomesNaoCabem ? (
          // Item 64: o nome sai daqui (o da etapa atual vai para a linha de baixo) e fica no nome do passo para quem ouve.
          <>
            {bolinha}
            {typeof it.label === "string" ? null : <View style={s.rotuloEscondido}>{it.label}</View>}
          </>
        ) : (
          <>
            {bolinha}
            {nome}
            {nota}
          </>
        );
        const nomeFalado = nomesNaoCabem && typeof it.label === "string"
          ? [st === "done" ? it.label : `${n + 1} ${it.label}`, typeof it.optional === "string" ? it.optional : null]
              .filter(Boolean).join(", ")
          : undefined;
        const passoEmPe = emPe ? [s.passoEmPe, ultimo && s.passoEmPeUltimo] : null;
        // A linha deitada sai deste passo para o próximo: amarela quando o próximo já foi feito ou é o atual, como a da web; e
        // apagada quando o próximo está desativado (na web ela é do passo desativado e se apaga com ele).
        const linhaDeitada = !emPe && !ultimo ? (
          <Animated.View pointerEvents="none" style={[s.linhaDeitada, {
            backgroundColor: proximo === "done" || proximo === "active" ? t.color.primary : t.color.border,
          }, items[n + 1]?.disabled ? {opacity: t.size.opacityDisabled} : null, encher("x")]}/>
        ) : null;
        // O item da lista é o passo; o tocável fica DENTRO dele (o papel de item não pode ir no botão). Na web, o passo
        // atual é `aria-current="step"` (bloco 1, 24/10/2026).
        return it.onPress ? (
          <View key={n} role="listitem" style={[emPe ? null : s.passoItem, parteDoPasso]}>
            {linhaDeitada}
            <Pressable
              onPress={it.disabled ? undefined : it.onPress}
              disabled={it.disabled}
              accessibilityRole="button"
              accessibilityLabel={nomeFalado}
              {...estadoAcessivel({selected: st === "active", disabled: it.disabled || undefined}, "step")}
              style={emPe ? passoEmPe : s.passoDentro}>
              {miolo}
            </Pressable>
          </View>
        ) : (
          // Sem toque, nada a desativar: só apagada, como na web (o `aria-disabled` num item de lista o axe recusa).
          <View key={n} role="listitem" accessible accessibilityLabel={nomeFalado}
                {...estadoAcessivel({selected: st === "active"}, "step")} style={[emPe ? passoEmPe : s.passo, parteDoPasso]}>
            {linhaDeitada}
            {miolo}
          </View>
        );
      })}
      {nomesNaoCabem && (() => {
        const it = items[atualDaLinha];
        // Desenhado uma vez só para quem vê (quem ouve já o tem no passo): embaixo da bolinha, sem sair da peça.
        const larguraDoNome = Math.min(largura, Math.max(medidas[`in${atualDaLinha}`] ?? 0, medidas[`io${atualDaLinha}`] ?? 0) + 1);
        const comeco = Math.max(0, Math.min(largura - larguraDoNome, colunaLargura * (atualDaLinha + 0.5) - larguraDoNome / 2));
        const cor = it.state === "error" ? (t.color.danger400 ?? t.color.destructive)
          : it.state === "done" || it.state === "active" ? t.color.foreground : t.color.subtleForeground;
        return (
          <View {...escondidoDeTodos} style={s.linhaDoNomeAtual}>
            <View style={[s.nomeAtual, {width: larguraDoNome, marginStart: comeco}, it.disabled ? {opacity: t.size.opacityDisabled} : null]}>
              {typeof it.label === "string" ? <Text size="sm" weight={600} align="center" style={{color: cor}}>{it.label}</Text> : it.label}
              {it.optional != null && (typeof it.optional === "string"
                ? <Text size="xs" tone="muted" align="center">{it.optional}</Text> : it.optional)}
            </View>
          </View>
        );
      })()}
    </View>
  );
  if (!comQuadro) return trilha;
  return (
    <View style={style} {...rest}>
      {trilha}
      <QuadroDaEtapa atual={items.findIndex((it) => it.state === "active")} rtl={rtl}>{children}</QuadroDaEtapa>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Tabs
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface AureaTabItem {
  id: string;
  label: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps extends ViewProps {
  tabs: AureaTabItem[];
  /** O `id` da aba aberta. Controlado — quem guarda o estado é o consumidor, como na web. */
  value: string;
  /** Chamado com a aba escolhida. O mesmo nome das outras escolhas, e o da web. */
  onValueChange?: (id: string) => void;
  /** @deprecated Use `onValueChange`. Continua valendo; com os dois, rodam os dois. */
  onChange?: (id: string) => void;
  /** Nome da fila de abas para o leitor de tela. */
  label?: string;
  /** Onde a fila de abas fica quando cabe: `start` (padrão), `center` ou `end` (E3). */
  justify?: AureaFilaJustify;
  /**
   * O jeito da fila, com os nomes da referência (R-12, 01/10/2026):
   * - `primary` (padrão): a cápsula, com a aba aberta num fundo `secondary`.
   * - `secondary`: sem cápsula — um fio fino embaixo da fila inteira e o **fio amarelo** da casa
   *   embaixo da aba aberta, o mesmo do `SegmentedControl`.
   */
  variant?: AureaTabsVariant;
  /**
   * O painel (C9 e MNT-05, 06/10/2026):
   * - `card` (padrão): um cartão `inset`, como sempre — o conteúdo entra o recheio do cartão.
   * - `plain`: sem caixa. O conteúdo começa na mesma linha do que está fora do `Tabs`, como o
   *   painel da referência. É o caso de um conteúdo que já é cartão, tabela ou lista: dentro de um
   *   painel-cartão, vira caixa dentro de caixa.
   */
  panel?: AureaTabsPanel;
  /**
   * A fila em pé, o mesmo nome e os mesmos valores da web (`horizontal` é o padrão): as abas numa coluna à esquerda, o
   * painel ao lado. Num telefone estreito, deixe deitada — a coluna de abas come a largura do painel; para o tablet,
   * escolha com o `useWindowDimensions`.
   */
  orientation?: "horizontal" | "vertical";
}

/** Os dois jeitos da fila de abas, com os nomes do `Tabs` da referência. */
export type AureaTabsVariant = "primary" | "secondary";
/** O painel do `Tabs`: cartão (padrão) ou sem caixa. O mesmo nome na web. */
export type AureaTabsPanel = "card" | "plain";

/**
 * As abas DENTRO da tela — trocar o painel, não trocar de página.
 *
 * ⚠ **E essa frase é a fronteira com o `BottomNav`, que o Lote 3 quase errou ao contrário.** Lá
 * a ficha da web proíbe `tab` com a razão pronta — *"a tab swaps a panel inside the page, a
 * bottom bar changes page"* —, e há um teste cujo único trabalho é reprovar essa palavra na barra
 * de baixo. **Aqui é o caso certo**, então `tablist`/`tab` são os papéis honestos.
 * Medido antes de escrever: os dois estão no tipo do RN **e** no enum Kotlin
 * (`ReactAccessibilityDelegate.kt:368,370`), que é a interseção que o `check 41` cobra.
 *
 * ⚠ **A fila ROLA na horizontal, e a web não rola — divergência deliberada, com fonte.** A
 * referência máxima de desenho deste projeto tem estados de rolagem na lista de abas
 * (rolagem à esquerda, à direita e dos dois lados, no inventário), e num telefone de 360dp
 * quatro rótulos já não cabem. Espremer todas seria a outra saída, e ela apaga o rótulo — que é
 * o defeito que o app mediu no `SegmentedControl`. **A cápsula, o respiro e o raio continuam
 * sendo os do CSS**; o que muda é o transbordo.
 *
 * ⚠ **O painel inativo NÃO fica montado.** Na web o motor mantém os painéis no DOM e esconde;
 * aqui montar todos custaria memória e um painel com lista longa pagaria por telas que ninguém
 * está vendo. **A consequência está declarada e não é neutra:** o estado interno de um painel
 * (rolagem, texto digitado) **se perde** ao trocar de aba. Quem precisar do contrário guarda o
 * estado fora, como já faz com `value`.
 *
 * ⚠ **A aba escolhida NÃO usa a cor da marca, e isso é de propósito.** O `.tab.active` da web é
 * `--foreground` sobre `--secondary`, e ele **desliga o fio amarelo**
 * (`aurea.css:1128`, `:after { display:none }`) que o `.segmented` recebe. São dois sinais
 * diferentes para duas coisas diferentes: escolher um valor é uma coisa, trocar de painel é
 * outra. **Não "harmonize" isto com o `SegmentedControl`** — a diferença foi escrita à mão lá.
 *
 * **`orientation="vertical"`** (01/01/2027, o Victor: *"Tudo antes da 1.0"*): o arranjo da web em pé — a fila é uma coluna
 * (na cápsula, o trilho com o canto de 16), o painel fica ao lado a `space2`, e o painel novo entra de baixo ou de cima.
 * ~~Sem orientação vertical: não havia tablet medido.~~
 */
export function Tabs({
  tabs, value, onValueChange, onChange: onChangeAntigo, label, justify, variant = "primary", panel = "card",
  orientation = "horizontal", style, ...rest
}: TabsProps) {
  const onChange = juntarAvisos(onValueChange, onChangeAntigo);
  const t = useAureaTokens();
  useRegraDoAltoContraste();
  const s = folha(t);
  const strings = useAureaStrings();
  const aberta = tabs.find((it) => it.id === value);
  // O PAINEL COM VIDA (o lote 136, o 1.0-G): o painel novo entra `space2` do lado da aba escolhida (a da direita vem da
  // direita; na escrita da direita para a esquerda, ao contrário) e a altura anda da do painel de antes à do novo, com a mola
  // suave — como na web. Em repouso, a caixa é a do conteúdo; com menos movimento, a troca é de uma vez.
  const rtl = useDirecaoRtl();
  const indice = tabs.findIndex((it) => it.id === value);
  const indiceAntes = React.useRef(indice);
  const lado = React.useRef(0);
  const emPe = orientation === "vertical";
  if (indiceAntes.current !== indice) {
    // Em pé o painel entra de baixo (a aba de baixo) ou de cima; a escrita não vira o eixo de cima para baixo.
    lado.current = indiceAntes.current < 0 || indice < 0 ? 0 : (indice > indiceAntes.current ? 1 : -1) * (rtl && !emPe ? -1 : 1);
    indiceAntes.current = indice;
  }
  const entradaDeLado = useEntradaDeLado(value, lado.current);
  const entrada = emPe
    ? {opacity: entradaDeLado.opacity, transform: [{translateY: entradaDeLado.transform[0]!.translateX}]}
    : entradaDeLado;
  const altura = useAlturaQueSegue(value);
  const secundaria = variant === "secondary";
  // A linha de ponta a ponta é só da secundária DEITADA, como na web (a em pé não tem linha).
  const comFio = secundaria && !emPe;
  // S-04 (05/11/2026): a aba escolhida DESLIZA (`deslize.tsx`) — a cápsula amarela, e na secundária o fio de baixo.
  // Na cápsula, o item que se toca tem o recheio do trilho em cima e embaixo; o indicador o desconta (o lote 121).
  const fila = useFilaQueDesliza(value, secundaria ? 0 : t.size.space1);
  // Na cápsula, o que se pinta é um `View` dentro do que se toca (o lote 121), e o destaque do alto contraste vai nele; na
  // secundária, o próprio item, como antes.
  const embrulharNaCapsula = (conteudo: React.ReactElement<{children?: React.ReactNode}>, ativa: boolean) =>
    secundaria ? conteudo.props.children : (
    <View {...marcaHC(ativa ? "escolhida" : "desligada")} style={[s.abaDeTab, emPe && {justifyContent: "flex-start"}, ativa && !fila.pronto && s.abaDeTabAtiva]}>
      {conteudo}
    </View>
  );

  // A fila em si, a mesma deitada e em pé; deitada ela rola (`FilaRolante`), em pé é uma coluna.
  const lista = (
        <View accessibilityRole="tablist" accessibilityLabel={label ?? strings.tabsLabel}
              style={secundaria
                ? [s.abasSecundarias, emPe ? s.abasEmPeSecundarias : {flexGrow: 1}, comFio && s.abasSecundariasSemBorda]
                : [s.abas, emPe && s.abasEmPe]}>
          <IndicadorQueDesliza alvo={fila.alvo} aoFicarPronto={fila.aoFicarPronto}
            style={secundaria ? undefined : [canto(t.size.radiusControl), s.abaDeTabAtiva]}>
            {secundaria ? <View style={[s.fioDaAba, emPe && s.fioDaAbaEmPe]} /> : null}
          </IndicadorQueDesliza>
          {tabs.map((it) => {
            const ativa = it.id === value;
            return (
              <Pressable
                key={it.id}
                // No alto contraste do Windows, o destaque vai em quem se PINTA: na cápsula, o `View` de dentro (o lote 121).
                {...(secundaria ? marcaHC(ativa ? "escolhida" : "desligada") : null)}
                onLayout={fila.medir(it.id)}
                onPress={it.disabled ? undefined : () => onChange?.(it.id)}
                disabled={it.disabled}
                accessibilityRole="tab"
                {...estadoAcessivel({selected: ativa, disabled: !!it.disabled})}
                accessibilityLabel={typeof it.label === "string" ? it.label : undefined}
                style={[
                  secundaria ? s.abaSecundaria : s.toqueDaAba,
                  secundaria && emPe && s.abaEmPe,
                  it.disabled && {opacity: t.size.opacityDisabled},
                ]}>
                {embrulharNaCapsula(<>
                {/* Na cápsula, o rótulo é 16 em peso médio, escolhido ou não — o da referência, e o
                    peso do `.tab` da web (era 600 no escolhido e 400 nos outros). A escolha fica na
                    cor e na cápsula. A secundária fica como estava. */}
                {typeof it.label === "string"
                  ? <Text size="sm" weight={secundaria ? (ativa ? 600 : 400) : 500}
                          // Na cápsula escolhida (amarela, 24/10/2026), o nome vai na tinta do botão; na secundária, a
                          // cor do texto de sempre, sobre o fio amarelo.
                          style={{color: !ativa ? t.color.mutedForeground
                            : secundaria ? t.color.foreground : t.color.primaryForeground}}>
                      {it.label}
                    </Text>
                  : it.label}
                </>, ativa)}
                {ativa && secundaria && !fila.pronto && <View style={[s.fioDaAba, emPe && s.fioDaAbaEmPe]} />}
              </Pressable>
            );
          })}
        </View>
  );

  return (
    <View style={emPe ? [s.raizEmPe, style] : style} {...rest}>
      {/* O rolador é IRMÃO do painel, e a fila inteira é o `tablist`. Ele não recebe papel:
          quem tem de ser a fila para o leitor de tela é o `View` de dentro, que contém as abas.
          🔴 **AQUI MORAVA UM DEFEITO QUE EU PUBLIQUEI NA `0.8.5`.** Este rolador era um
          `ScrollView` escrito à mão com `showsHorizontalScrollIndicator={false}` — ou seja, ele
          rolava e **não dava sinal nenhum de que havia mais abas**. Quem não soubesse arrastar
          não achava a terceira. **Quem nomeou foi o consumidor, pedindo outra coisa** (a fila de
          opções do `SegmentedControl`), e a regra *"quem mais tem esse problema?"* trouxe até
          aqui. A `FilaRolante` é a mesma peça nos dois. */}
      {emPe ? lista : (
      <FilaRolante justify={justify} fill={secundaria || undefined} style={comFio ? s.filaSecundariaComFio : undefined}
        marca={comFio ? {dataSet: {aureaLine: "tabs"}} : undefined}>
        {lista}
      </FilaRolante>
      )}

      {/* O painel é um cartão `inset`, como na web (`card card-inset`). **Ele NÃO recebe papel.**
          🔴 **E esta linha custou DOIS erros meus em dez minutos, em direções opostas — fica
          escrita porque o mecanismo vai pegar a próxima pessoa igual.**
          Escrevi que `tabpanel` não servia. Depois "corrigi" para dizer que servia, com um
          `grep` no arquivo inteiro que achou `TABPANEL` na linha 371. **O `check 41` reprovou**,
          e a medição certa é esta:

          o `ReactAccessibilityDelegate.kt` tem **DOIS** enums, e eles NÃO são o mesmo conjunto:
            • `Role` (linha ~340) — é o da prop `role`, no estilo ARIA. **Tem `TABPANEL`.**
            • `AccessibilityRole` (linha 413) — é o da prop `accessibilityRole`, e é o que o
              `fromValue()` da linha 501 percorre para **LANÇAR** `Invalid accessibility role
              value`. **NÃO tem `TABPANEL`.**

          Um `grep TABPANEL` no arquivo acha o primeiro e responde "existe" — e a tela cai mesmo
          assim. **Grep que não distingue os dois enums dá a resposta errada com confiança.**
          Por isso o painel fica sem papel: papel que a plataforma rejeita derruba a tela, e
          inventar um "parecido" diria uma coisa errada — a mesma decisão do `Topbar`, da
          `Table` e do `Alert`. O `accessibilityLabel` fica: ele nomeia sem prometer semântica. */}
      {/* C9 (06/10/2026): o app mediu o conteúdo 21 pontos para dentro (o recheio de 20 do
          cartão + a borda de 1), e o `variant="secondary"` não mudava isso — o painel era cartão
          nas DUAS variantes. Com `panel="plain"` ele é só o espaço de cima, sem caixa. */}
      {/* O lote 136: a caixa de fora segura a altura durante a troca; a de dentro nasce de novo com a aba (`key`), entra de
          lado e diz a altura nova. Nenhuma das duas tem papel nem nome: o leitor de tela passa por elas. */}
      {aberta ? (
        <View style={[altura.estilo, emPe && s.ladoDoPainel]}>
          <Animated.View key={aberta.id} onLayout={altura.aoMedir} style={entrada}>
            {panel === "plain" ? (
              <View accessibilityLabel={typeof aberta.label === "string" ? aberta.label : undefined}
                style={[s.painel, emPe && s.painelEmPe]}>
                {aberta.content}
              </View>
            ) : (
              <Card variant="inset" accessibilityLabel={typeof aberta.label === "string" ? aberta.label : undefined}
                style={[s.painel, emPe && s.painelEmPe]}>
                {aberta.content}
              </Card>
            )}
          </Animated.View>
        </View>
      ) : null}
    </View>
  );
}
