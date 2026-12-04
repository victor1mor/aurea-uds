// Aurea nativo — o **aviso passageiro**: `ToastHost`, `useToast` e o `Toast` que a pilha desenha.
//
// Lote 5 do `NATIVE.md` §5.5. Na web isto é `useToast`, e o motor é o gerente de avisos do Base
// UI (`@base-ui/react/toast`), montado pelo `AureaProvider` num portal. **Aqui não há nem um nem
// outro**, e as duas ausências decidem a API deste arquivo.
//
// ── AUSÊNCIA 1: NÃO HÁ PORTAL ────────────────────────────────────────────────────────────────
//
// Na web o `AureaProvider` pendura a pilha no fim do `<body>` com um portal, e por isso ela flutua
// sobre tudo sem o app saber. O React Native **não tem portal**: um componente só desenha onde
// está na árvore.
//
// ⚠ **A saída óbvia seria fazer o `AureaProvider` desenhar a pilha, e ela está ERRADA.** Medido
// no `theme.tsx:158-160`: hoje o provider devolve **só contextos** — nenhum `View`. Pôr um `View`
// lá dentro mudaria o layout de **todo app que já usa a Aurea**, sem que nada acusasse: um
// contêiner novo entre a raiz e o primeiro filho é exatamente a mudança que quebra um `flex: 1`
// e aparece como "por que minha tela encolheu?" três dias depois. É a terceira vez que um lote
// mexeria na superfície de outro (o `Screen` já ganhou props no Lote 3); desta vez a resposta é
// não.
//
// Então a pilha tem um hospedeiro PRÓPRIO e EXPLÍCITO, que o app põe onde quer:
//
//     <AureaProvider>
//       <ToastHost>          {/* este é o `View` novo, e ele está à vista */}
//         <MinhaApp/>
//       </ToastHost>
//     </AureaProvider>
//
// O nome diz o que ele faz — hospeda. Quem não chama `useToast` não põe o `ToastHost`, não paga
// o `View`, e nada muda.
//
// ⚠ **E `useToast()` sem hospedeiro LEVANTA**, com a frase que diz o que fazer. Devolver um
// `add()` que não faz nada seria o defeito mais caro possível: o aviso de "salvo" que nunca
// aparece não quebra nada, não aparece em teste, e some no meio de um fluxo que parecia certo.
//
// ── AUSÊNCIA 2: NÃO HÁ `prefers-reduced-motion` ──────────────────────────────────────────────
//
// Mesma regra do Lote 2, e mesma armadilha: a entrada só anima quando `useReduceMotion()` devolve
// `false` — `null` (ainda lendo) trata-se como "não anime".
//
// ⚠ **Mas o TEMPO não é movimento, e a distinção importa:** com "remover animações" ligado o
// aviso ainda some sozinho depois de `duration`. Quem pediu menos movimento não pediu que o aviso
// ficasse na tela para sempre.
//
// ── O QUE FOI MEDIDO NA WEB, COM A LINHA ─────────────────────────────────────────────────────
//   .toast-stack   aurea.css:1586  fixo no canto de baixo, 22 de margem, min(360, 100vw-44), gap 10
//   .toast         :1586           linha, gap 11, padding 14, raio LG (não o de card), fundo
//                                  `popover`, sombra MD, transição .28s
//   .toast-text    :1586           coluna, gap 2
//   .toast-info/success/warning/danger :1595-1598  borda tingida + fundo semântico
//
// E o comentário do CSS (aurea.css:1587-1594) diz de onde veio o tingimento: **reusado do
// `.alert`/`.banner`, não inventado**. Aqui ele é reusado de novo — os mesmos pares
// `<x>Bg`/`<x>` que o `Alert` do Lote 2 usa (`feedback.tsx:60-63`).
import * as React from "react";
import {Animated, Easing, View, type StyleProp, type ViewStyle} from "react-native";
import {SafeAreaInsetsContext, initialWindowMetrics} from "react-native-safe-area-context";

import {CloseButton} from "./actions.js";
import {canto, criarFolha, dentroDaBorda} from "./estilos.js";
import {Icon, type AureaIcon} from "./icon.js";
import {ICONE_DA_VARIANTE, type AureaAlertVariant} from "./feedback.js";
import {useReduceMotion, driverNativo} from "./movimento.js";
import {Text} from "./text.js";
import {AvisosContext, useAureaStrings, useAureaTokens} from "./theme.js";
import type {AureaTokens} from "./tokens.js";

// Sem `SafeAreaProvider` nem medida da abertura: nenhum recuo.
const SEM_RECUO = {top: 0, right: 0, bottom: 0, left: 0} as const;

/** As mesmas quatro faces do `AureaToastType` da web (`system.tsx:65`). */
// O `neutral` do `Alert` (0.71.0) não entra no aviso que some: o tipo do `Toast` continua os quatro de antes.
export type AureaToastType = Exclude<AureaAlertVariant, "neutral">;

const folha = criarFolha((t: AureaTokens) => ({
  hospedeiro: {flex: 1},
  pilha: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    paddingHorizontal: 22, gap: 10,
    zIndex: t.size.zToast,
  },
  aviso: {
    // 0.32.0: 16 de recheio, o do aviso do nativo da referência (era 14, o da web antiga).
    flexDirection: "row", alignItems: "center", gap: 11, padding: dentroDaBorda(t, t.size.space4),
    maxWidth: 360, width: "100%", alignSelf: "flex-end",
    borderWidth: t.size.borderWidth, borderColor: "transparent",
    // HER-02 (06/10/2026): era `radiusLg` (16). O aviso é superfície flutuante, e superfície
    // flutuante é 22 na identidade da Aurea (`CLAUDE.md` §5). A referência usa 24.
    ...canto(t.size.radiusCard),
    backgroundColor: t.color.popover,
    ...(t.shadowLayers.shadowMd ? {boxShadow: [...t.shadowLayers.shadowMd]} : null),
  },
  texto: {flex: 1, minWidth: 0, gap: 2},
  // O grupo LIDO (ícone + texto), irmão da ação e do X — a forma do `Alert` (auditoria externa de 05/11/2026). O vão é
  // o mesmo da moldura, então nada muda de lugar na tela.
  grupo: {flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 11},
  // 0.32.0: o tipo deixou de tingir o fundo e a borda (eram `aviso_info`…`aviso_danger`). Como o aviso
  // da web desta versão e o da referência: o fundo é o da janela, e a cor do tipo vai no ícone e no
  // TÍTULO.
}));

/** Quanto um aviso fica na tela sem `duration`. */
const DURACAO_PADRAO = 5000;

export interface AureaToastInput {
  title: React.ReactNode;
  description?: React.ReactNode;
  type?: AureaToastType;
  /**
   * Quanto tempo fica, em ms. **`0` nunca fecha sozinho**, e é o que um aviso com `action` tem de
   * usar: um botão que foge da mão em cinco segundos é um botão que não existe para quem lê
   * devagar, para quem usa leitor de tela, ou para quem só olhou para o lado.
   */
  duration?: number;
  /** Uma ação curta — "Desfazer". Ver o aviso sobre `duration` acima. */
  action?: React.ReactNode;
  /** Deixe de fora para não desenhar ícone nenhum; sem isto vem o do tipo. */
  icon?: AureaIcon | false;
}

export interface AureaToast extends AureaToastInput {
  id: string;
}

export interface AureaToastManager {
  /** Põe um aviso na pilha e devolve o `id`, que serve para fechá-lo antes da hora. */
  add: (aviso: AureaToastInput) => string;
  /** Tira um aviso pelo `id`. Chamar com um `id` que já saiu não faz nada. */
  close: (id: string) => void;
  /** A pilha, do mais antigo para o mais novo. */
  toasts: readonly AureaToast[];
}

// O contexto mora no `theme.tsx` desde a 0.28.0 (GAR-14): o `Button share` também o lê, e ele não
// pode importar este arquivo sem fechar um ciclo (este importa o `IconButton`).
const Ctx = AvisosContext;

/**
 * O gerente de avisos. **Precisa de um `ToastHost` acima na árvore.**
 *
 * ⚠ Sem hospedeiro ele LEVANTA em vez de devolver um gerente mudo — ver o cabeçalho deste
 * arquivo. O aviso que não aparece é o defeito que ninguém descobre.
 */
export function useToast(): AureaToastManager {
  const v = React.useContext(Ctx);
  if (!v) {
    throw new Error(
      "useToast() precisa de um <ToastHost> acima na árvore. " +
      "Ponha <ToastHost> dentro do <AureaProvider>, envolvendo o app.",
    );
  }
  return v;
}

export interface ToastHostProps {
  children?: React.ReactNode;
  /** Quantos avisos cabem ao mesmo tempo. Passando disso, o mais ANTIGO sai. */
  max?: number;
  /** O padrão de `duration` para quem não passa um. */
  duration?: number;
  /**
   * Quanto subir a pilha. Use quando houver `BottomNav`: sem isto o aviso nasce em cima da barra
   * e tapa justamente o que a pessoa ia tocar.
   */
  offset?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Hospeda a pilha de avisos e o estado dela.
 *
 * ⚠ **Ele desenha um `View` com `flex: 1` em volta dos filhos** — é o preço de não haver portal
 * no React Native, e ele está dito aqui em vez de escondido no `AureaProvider`. Ponha-o o mais
 * alto que puder, dentro do provider.
 *
 * ⚠ **O respiro de baixo é `Math.max`, não soma** — mesma conta do `BottomNav` (Lote 3): a barra
 * de gestos e o nosso espaçamento ocupam o MESMO espaço, e somar os dois empurra o aviso para o
 * meio da tela.
 */
export function ToastHost({
  children, max = 3, duration = DURACAO_PADRAO, offset = 0, style, testID,
}: ToastHostProps) {
  const t = useAureaTokens();
  const s = folha(t);
  // O recuo pelo CONTEXTO, com a medida da abertura e o zero como reserva (o jeito do `menu.tsx`): o gancho
  // `useSafeAreaInsets()` LEVANTA ERRO sem `SafeAreaProvider` em cima, e o exemplo de uso desta peça nunca pediu o
  // provedor — o app sem expo-router nem react-navigation quebrava ao montar (auditoria externa, 05/11/2026).
  const inset = React.useContext(SafeAreaInsetsContext) ?? initialWindowMetrics?.insets ?? SEM_RECUO;
  const [avisos, setAvisos] = React.useState<AureaToast[]>([]);
  const proximo = React.useRef(0);
  // Os relógios vivem numa `ref` porque fechar um aviso à mão tem de PARAR o dele — senão o
  // relógio dispara depois, sobre um `id` que já saiu, e no dia em que os `id` forem reusados ele
  // fecha o aviso errado.
  const relogios = React.useRef(new Map<string, ReturnType<typeof setTimeout>>()).current;

  const close = React.useCallback((id: string) => {
    const r = relogios.get(id);
    if (r) { clearTimeout(r); relogios.delete(id); }
    setAvisos((atual) => atual.filter((a) => a.id !== id));
  }, [relogios]);

  const add = React.useCallback((entrada: AureaToastInput) => {
    const id = `aurea-toast-${proximo.current++}`;
    const aviso: AureaToast = {...entrada, id};
    setAvisos((atual) => {
      const proxima = [...atual, aviso];
      // Corta pelo começo: o aviso mais NOVO é o que a pessoa está esperando ver.
      const excedentes = proxima.slice(0, Math.max(0, proxima.length - max));
      for (const e of excedentes) {
        const r = relogios.get(e.id);
        if (r) { clearTimeout(r); relogios.delete(e.id); }
      }
      return proxima.slice(-max);
    });
    const ms = entrada.duration ?? duration;
    if (ms > 0) relogios.set(id, setTimeout(() => close(id), ms));
    return id;
  }, [max, duration, close, relogios]);

  React.useEffect(() => () => {
    for (const r of relogios.values()) clearTimeout(r);
    relogios.clear();
  }, [relogios]);

  const gerente = React.useMemo<AureaToastManager>(
    () => ({add, close, toasts: avisos}), [add, close, avisos],
  );

  return (
    <Ctx.Provider value={gerente}>
      <View style={[s.hospedeiro, style]} testID={testID}>
        {children}
        {avisos.length > 0 ? (
          // `box-none` para o vão entre os avisos NÃO comer o toque: a pilha cobre a largura
          // toda, e sem isto ela viraria uma faixa morta no pé da tela.
          <View
            pointerEvents="box-none"
            style={[s.pilha, {paddingBottom: Math.max(22, inset.bottom) + offset}]}
            testID={testID ? `${testID}-pilha` : undefined}>
            {avisos.map((a) => <Toast key={a.id} toast={a} onClose={() => close(a.id)} />)}
          </View>
        ) : null}
      </View>
    </Ctx.Provider>
  );
}

/**
 * Um aviso da pilha. Exportado porque o hospedeiro o desenha e porque um teste precisa alcançá-lo
 * — não porque o app deva montá-lo à mão: quem cria aviso é o `useToast`.
 *
 * ⚠ **`danger` é `role="alert"`; o resto é `status`** — a mesma regra do `Alert` do Lote 2, e ela
 * vem do fonte da web, não do CSS. E no Android o papel sozinho não faz o leitor falar sem foco:
 * quem faz é a região viva.
 */
export function Toast({toast, onClose}: {toast: AureaToast; onClose: () => void}) {
  const t = useAureaTokens();
  const s = folha(t);
  const strings = useAureaStrings();
  const reduzir = useReduceMotion();
  const entrada = React.useRef(new Animated.Value(0)).current;
  const tipo = toast.type ?? "info";

  // O AVISO SOBE COM MOLA (o lote 132, o par do da web): de 0,96 e 12 abaixo, com a mola suave (era a curva de quem abre,
  // em 280 ms); e o visto do sucesso SE DESENHA, da esquerda para a direita (do lado em que se lê), depois de o aviso
  // começar a subir. Com menos movimento, o aviso e o visto aparecem inteiros.
  const visto = React.useRef(new Animated.Value(0)).current;
  const desenha = tipo === "success" && toast.icon == null;
  React.useEffect(() => {
    // ⚠ Enquanto o aparelho não respondeu (`null`), ESPERA — o aviso fica invisível por esse instante. Antes, o `null`
    // valia como "sem movimento": o aviso aparecia inteiro e, quando a resposta chegava, já não havia o que animar. A
    // entrada do aviso nunca tocou (achado na bancada do lote 132, medido no navegador).
    if (reduzir === null) return;
    if (reduzir) { entrada.setValue(1); visto.setValue(1); return; }
    const laco = Animated.parallel([
      Animated.spring(entrada, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()}),
      Animated.timing(visto, {toValue: 1, duration: t.size.durationSlow, delay: t.size.durationFast,
        easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo()}),
    ]);
    laco.start();
    return () => laco.stop();
  }, [reduzir, entrada, visto, t.spring.springSmooth, t.size.durationSlow, t.size.durationFast, t.easing.easeEmphasized]);

  const corDoIcone = tipo === "success" ? (t.color.success400 ?? t.color.success)
    : tipo === "warning" ? (t.color.warning400 ?? t.color.warning)
    : tipo === "danger" ? (t.color.danger400 ?? t.color.destructive)
    : (t.color.info400 ?? t.color.info);

  const glifo = toast.icon === false ? null : (toast.icon ?? ICONE_DA_VARIANTE[tipo]);

  return (
    // 🔴 A MOLDURA NÃO É `accessible` (auditoria externa de 05/11/2026): ela envolvia a ação e o X, e no iOS um
    // recipiente `accessible` apaga o que tem dentro — quem usa o VoiceOver não fechava o aviso nem tocava a ação. É o
    // MESMO defeito que o `Alert` teve em 17/09/2026 (o comentário longo em `feedback.tsx`), e a mesma forma de
    // consertar: a moldura é layout e região viva; o GRUPO de dentro é a unidade de leitura; a ação e o X são irmãos.
    <Animated.View
      accessibilityLiveRegion={tipo === "danger" ? "assertive" : "polite"}
      style={[
        s.aviso,
        // Os mesmos 12dp de baixo que o `.toast[data-starting-style]` da web usa.
        {opacity: entrada.interpolate({inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp"}), transform: [
          {translateY: entrada.interpolate({inputRange: [0, 1], outputRange: [t.size.space3, 0]})},
          {scale: entrada.interpolate({inputRange: [0, 1], outputRange: [0.96, 1]})},
        ]},
      ]}
      testID={`toast-${toast.id}`}>
      <View
        accessible
        // Mesma correção do `Alert` — ver o comentário longo em `feedback.tsx`. `status` NÃO é um
        // papel do RN, e usá-lo derruba o app com "Invalid accessibility role value".
        {...(tipo === "danger" ? {accessibilityRole: "alert"} : null)}
        style={s.grupo}>
        {glifo ? (desenha
          // O desenho se revela por uma CORTINA da cor do aviso que corre para o lado (anda só por posição, então roda no
          // motor do aparelho, como toda animação da Aurea — a largura não rodaria). A caixa guarda o lugar do ícone
          // inteiro: o texto não anda.
          ? <View style={{width: t.size.iconMd, height: t.size.iconMd, overflow: "hidden"}}>
              <Icon name={glifo} size="md" color={corDoIcone} weight="fill" />
              <Animated.View pointerEvents="none" style={{position: "absolute", top: 0, bottom: 0, left: 0, width: t.size.iconMd,
                backgroundColor: t.color.popover, transform: [{translateX: visto.interpolate({inputRange: [0, 1], outputRange: [0, t.size.iconMd]})}]}} />
            </View>
          : <Icon name={glifo} size="md" color={corDoIcone} weight={toast.icon ? undefined : "fill"} />) : null}
        <View style={s.texto}>
          {/* 0.32.0: o título é 16 em peso médio, como no nativo da referência (era seminegrito). */}
          <Text size="base" weight={500} style={{color: corDoIcone}}>{toast.title}</Text>
          {toast.description != null
            ? (typeof toast.description === "string"
                // A descrição é 14 (`xs`, que no telefone é o `textSm`), igual à web — a Rodada 1 das decisões em bloco,
                // 23/11/2026 (o Victor: "Igual à web (14)"; 2 de 3 referências do celular). Era 16.
                ? <Text size="xs" tone="muted">{toast.description}</Text>
                : toast.description)
            : null}
        </View>
      </View>
      {toast.action}
      {/* 0.32.0: o X é o `CloseButton` (HER-12), como no aviso da web. */}
      <CloseButton label={strings.dismissNotification} onPress={onClose} />
    </Animated.View>
  );
}
