// Aurea nativo — AS PEÇAS COM VIDA (o lote 124, o 1.0-G, a onda 2), o par do `vida-client.tsx` da web.
//
// A base que as peças usam: o motor de mola, o texto que troca, os números que rolam e a largura que acompanha. As molas
// são as dos tokens (`t.spring`, gerado do DTCG — os mesmos números da web).
//
// ⚠ O QUE O APARELHO NÃO TEM, E POR ISSO MUDA AQUI:
//   • DESFOQUE: o `filter: blur()` do React Native só existe no Android (0.76+); no iPhone não há. As letras que trocam
//     SOBEM e APARECEM, sem o borrão — o mesmo nos dois aparelhos, em vez de um com e outro sem;
//   • a LARGURA não anda pelo motor do aparelho (ele só move `transform` e `opacity`): a largura que acompanha anda pelo
//     relógio da tela (`requestAnimationFrame`), como o indicador que desliza (`deslize.tsx`).
//
// Quem pediu menos movimento vê a troca de uma vez (`useReduceMotion`), e, enquanto o sistema não respondeu, também.
import * as React from "react";
import {Animated, Easing, Platform, Vibration, View, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewStyle} from "react-native";
import {estadoAcessivel} from "./estilos.js";
import {driverNativo, jaNaTela, useReduceMotion} from "./movimento.js";
import {useAureaTokens} from "./theme.js";

type Fisica = {readonly stiffness: number; readonly damping: number; readonly mass: number};

/** Move um número de `de` até `para` com a mola, quadro a quadro. Devolve a função que para. */
export function animarMola(de: number, para: number, mola: Fisica, aoMudar: (x: number, v: number) => void,
  {v = 0, eps = 0.01, aoFim}: {v?: number; eps?: number; aoFim?: () => void} = {}): () => void {
  let x = de, vel = v, ult: number | null = null, id = 0, vivo = true;
  const passo = (t: number) => {
    if (!vivo) return;
    if (ult === null) ult = t;
    // O tempo de verdade, em passos pequenos: com poucos quadros, a mola termina na hora certa. O teto de 1 s é a aba que
    // dormiu. A 60 quadros são os 6 passos de sempre.
    const dt = Math.min(1, (t - ult) / 1000) || 1 / 60; ult = t;
    const passos = Math.max(6, Math.ceil(dt / (0.032 / 6)));
    for (let i = 0, h = dt / passos; i < passos; i++) { const a = (-mola.stiffness * (x - para) - mola.damping * vel) / mola.mass; vel += a * h; x += vel * h; }
    if (Math.abs(vel) < eps * 8 && Math.abs(x - para) < eps) { aoMudar(para, 0); aoFim?.(); return; }
    aoMudar(x, vel);
    id = requestAnimationFrame(passo);
  };
  id = requestAnimationFrame(passo);
  return () => { vivo = false; cancelAnimationFrame(id); };
}

/**
 * SÓ AS LETRAS QUE MUDAM SOBEM. Em repouso, `render(texto)` desenha o texto inteiro, como sempre. Na troca, cada letra
 * vira um pedaço por um instante; as que mudaram (na mesma posição) sobem 0,4 da letra e aparecem, uma depois da outra,
 * no tempo e na curva de quem abre (`durationSlow`, `easeEmphasized`). No fim, o texto volta a ser um só.
 */
export function TextoQueTroca({children, render, sentido = 1}: {children: string; render: (texto: React.ReactNode, letra?: boolean) => React.ReactElement;
  /** O lote 148: de onde as letras novas chegam — `1` (o padrão) de baixo, `-1` de cima (a data que ficou ANTES). */
  sentido?: 1 | -1}) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const anterior = React.useRef(children);
  const [troca, setTroca] = React.useState<{de: string; para: string; n: number} | null>(null);
  React.useLayoutEffect(() => {
    const de = anterior.current; anterior.current = children;
    if (de === children || reduzir !== false) return;
    setTroca((x) => ({de, para: children, n: (x?.n ?? 0) + 1}));
  }, [children, reduzir]);
  const valores = React.useMemo(() => troca ? [...troca.para].map(() => new Animated.Value(0)) : [], [troca]);
  React.useEffect(() => {
    if (!troca) return;
    const velho = [...troca.de];
    let primeira = -1;
    const anims = [...troca.para].flatMap((ch, i) => {
      if (velho[i] === ch) { valores[i].setValue(1); return []; }
      if (primeira < 0) primeira = i;
      return [Animated.timing(valores[i], {toValue: 1, duration: t.size.durationSlow, delay: (i - primeira) * 18,
        easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo()})];
    });
    const a = Animated.parallel(anims);
    a.start(({finished}) => { if (finished) setTroca(null); });
    return () => a.stop();
  }, [troca, valores, t.size.durationSlow, t.easing.easeEmphasized]);
  if (!troca) return render(children);
  // NO NAVEGADOR, O TEXTO É LIDO INTEIRO (o AUR-026, a reauditoria da Codex de 21/12/2026): na troca, cada letra é um
  // pedaço, e o nome do botão saía soletrado ("D e l e t e d"). As letras ficam escondidas da árvore de acessibilidade e o
  // texto inteiro fica nela uma vez, recortado num ponto (fora do desenho). No aparelho nada muda.
  const letras = [...troca.para].map((ch, i) => (
    <Animated.View key={i} style={{opacity: valores[i], transform: [{translateY: valores[i].interpolate({inputRange: [0, 1], outputRange: [6 * sentido, 0]})}]}}>
      {render(ch, true)}
    </Animated.View>
  ));
  if (Platform.OS !== "web") return <View style={{flexDirection: "row"}}>{letras}</View>;
  return (
    <View style={{flexDirection: "row"}}>
      <View style={{flexDirection: "row"}} aria-hidden>{letras}</View>
      <View style={TEXTO_SO_PARA_LEITURA}>{render(troca.para)}</View>
    </View>
  );
}
// O texto que só a árvore de acessibilidade lê: um ponto recortado, fora do fluxo (o `sr-only` do navegador).
const TEXTO_SO_PARA_LEITURA = {position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0} as const;

/**
 * A LARGURA ACOMPANHA, COM MOLA. Quando `chave` muda, a caixa guarda a largura de antes, mede a nova numa cópia invisível
 * do conteúdo e vai de uma à outra com a mola suave; no fim, volta a ser a do conteúdo. Devolve o estilo da caixa, o que
 * a caixa mede (`onLayout`) e a cópia invisível (só existe durante a troca).
 */
export function useLarguraQueAcompanha(chave: string, ativo: boolean, conteudo: React.ReactNode): {
  estilo: ViewStyle | null; aoMedir: (e: LayoutChangeEvent) => void; copia: React.ReactNode; aoMedirCopia: (e: LayoutChangeEvent) => void} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const natural = React.useRef<number | null>(null);
  const atual = React.useRef<number | null>(null);
  const [fixa, setFixa] = React.useState<number | null>(null);
  const [medindo, setMedindo] = React.useState(false);
  const parar = React.useRef<(() => void) | null>(null);
  const primeira = React.useRef(true);
  React.useEffect(() => () => parar.current?.(), []);
  React.useLayoutEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (!ativo || reduzir !== false || natural.current == null) return;
    parar.current?.(); parar.current = null;
    const de = atual.current ?? natural.current;
    atual.current = de; setFixa(de); setMedindo(true);
  }, [chave]);
  const aoMedirCopia = (e: LayoutChangeEvent) => {
    const para = e.nativeEvent.layout.width;
    setMedindo(false);
    const de = atual.current;
    if (de == null || Math.abs(para - de) < 0.5) { atual.current = null; setFixa(null); return; }
    parar.current = animarMola(de, para, t.spring.springSmooth, (x) => { atual.current = x; setFixa(x); },
      {eps: 0.2, aoFim: () => { atual.current = null; parar.current = null; setFixa(null); }});
  };
  const estilo: ViewStyle | null = fixa != null ? {width: fixa, overflow: "hidden"} : null;
  const aoMedir = (e: LayoutChangeEvent) => { if (fixa == null) natural.current = e.nativeEvent.layout.width; };
  const copia = medindo ? conteudo : null;
  return {estilo, aoMedir, copia, aoMedirCopia};
}

// ── A ALTURA QUE ABRE E FECHA (o lote 132, o 1.0-G, a onda 3) ─────────────────────────────────────────
// O par do `abrirAltura`/`fecharAltura` da web. A altura não anda pelo motor do aparelho (ele só move `transform` e
// `opacity`): anda pelo relógio da tela, como a largura que acompanha. Abre com a mola suave, fecha com a firme (sai mais
// rápido do que entra); trocar no meio parte de onde está. Sem desfoque (o aparelho não tem): o conteúdo desce 6 e aparece.

/**
 * O CONTEÚDO QUE ABRE (o `Accordion`). `aberto` manda. Devolve se o conteúdo fica montado (fica, durante o fechar), o estilo
 * da caixa de fora (só durante a troca; em repouso, `null`), o estilo do conteúdo (a descida e a transparência) e o
 * `aoMedir`, que vai no conteúdo de DENTRO (ele mede a altura natural, que a caixa de fora não limita).
 */
export function useAlturaQueAbre(aberto: boolean): {montado: boolean; caixa: ViewStyle | null; conteudo: ViewStyle | null; aoMedir: (e: LayoutChangeEvent) => void} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const [p, setP] = React.useState<number | null>(null);
  const [montado, setMontado] = React.useState(aberto);
  const altura = React.useRef<number | null>(null);
  const atual = React.useRef(aberto ? 1 : 0);
  const parar = React.useRef<(() => void) | null>(null);
  const esperando = React.useRef(false);
  const primeira = React.useRef(true);
  React.useEffect(() => () => parar.current?.(), []);
  const andar = React.useCallback((para: number) => {
    parar.current?.();
    const mola = para === 1 ? t.spring.springSmooth : t.spring.springFirm;
    parar.current = animarMola(atual.current, para, mola, (x) => { atual.current = x; setP(x); }, {eps: 0.002, aoFim: () => {
      atual.current = para; parar.current = null; setP(null);
      if (para === 0) setMontado(false);
    }});
  }, [t.spring.springSmooth, t.spring.springFirm]);
  React.useLayoutEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (reduzir !== false) { parar.current?.(); atual.current = aberto ? 1 : 0; setP(null); setMontado(aberto); return; }
    if (aberto) {
      setMontado(true);
      // A altura do conteúdo só existe depois de ele montar: a primeira medida dá a partida.
      if (altura.current == null || !montado) { atual.current = Math.min(atual.current, 1); setP(atual.current); esperando.current = true; return; }
      andar(1);
    } else andar(0);
  }, [aberto]);
  // A medida só vale parada (ou a primeira, que dá a partida): no meio da mola, o conteúdo pode vir apertado pela caixa.
  const aoMedir = (e: LayoutChangeEvent) => {
    if (p != null && !esperando.current) return;
    altura.current = e.nativeEvent.layout.height;
    if (esperando.current) { esperando.current = false; andar(1); }
  };
  const f = p == null ? null : Math.max(0, p);
  return {
    montado,
    caixa: f == null || altura.current == null ? (f == null ? null : {height: 0, overflow: "hidden"}) : {height: altura.current * f, overflow: "hidden"},
    conteudo: f == null ? null : {flexShrink: 0, opacity: Math.min(1, f), transform: [{translateY: -(t.size.space1 + t.size.space05) * (1 - Math.min(1, f))}]},
    aoMedir,
  };
}

/**
 * A CAIXA QUE FECHA (o `Alert` dispensado). `aoMedir` vai na própria caixa; `fechar(aoFim)` fecha a altura e a
 * transparência com a mola firme e só então chama `aoFim` (o app tira a caixa). Se o app não tirar, dois quadros depois
 * ela volta a ser como era. Com menos movimento, `aoFim` na hora.
 */
export function useCaixaQueFecha(): {estilo: ViewStyle | null; fracao: number | null; aoMedir: (e: LayoutChangeEvent) => void; fechar: (aoFim: () => void) => void} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const [p, setP] = React.useState<number | null>(null);
  const altura = React.useRef<number | null>(null);
  const vivo = React.useRef(true);
  const parar = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => { vivo.current = false; parar.current?.(); }, []);
  const aoMedir = (e: LayoutChangeEvent) => { if (p == null) altura.current = e.nativeEvent.layout.height; };
  const fechar = (aoFim: () => void) => {
    if (reduzir !== false || altura.current == null) { aoFim(); return; }
    if (parar.current) return;
    parar.current = animarMola(1, 0, t.spring.springFirm, (x) => setP(Math.max(0, x)), {eps: 0.002, aoFim: () => {
      aoFim();
      requestAnimationFrame(() => requestAnimationFrame(() => { parar.current = null; if (vivo.current) setP(null); }));
    }});
  };
  const estilo: ViewStyle | null = p == null || altura.current == null ? null
    : {height: altura.current * p, opacity: Math.min(1, p), overflow: "hidden"};
  // `fracao` (0 a 1, ou `null` em repouso): quem tem recheio o encolhe junto — a altura do aparelho inclui o recheio, e
  // sem isso a caixa pararia na altura dele.
  return {estilo, fracao: p, aoMedir, fechar};
}

// ── OS NÚMEROS QUE ROLAM ─────────────────────────────────────────────────────────────────────────
const VOLTAS = 5, MEIO = 20;
const ehAlgarismo = (c: string) => c >= "0" && c <= "9";
const valorDoTexto = (t: string) => { const n = Number((/-/.test(t) ? "-" : "") + t.replace(/\D/g, "")); return Number.isFinite(n) ? n : 0; };

/**
 * OS NÚMEROS QUE ROLAM. `children` é o texto JÁ formatado. Em repouso, `render(texto)` desenha o texto inteiro. Na troca,
 * cada algarismo que mudou gira, com a mola de rolo, para o lado em que o número andou; os da esquerda param primeiro.
 * `linha` é a altura da linha do texto, em dp: a janela de cada rolo. O leitor de tela ouve o texto (quem o diz é a peça
 * de fora: os rolos ficam escondidos dele).
 */
export function NumeroQueRola({children, linha, render, aoTerminar}: {children: string; linha: number; render: (texto: string) => React.ReactElement;
  /** O lote 135: chamado quando o número para (no fim do rolo, ou logo, quando a troca não rola). */
  aoTerminar?: () => void}) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const anterior = React.useRef(children);
  const terminar = React.useRef(aoTerminar); terminar.current = aoTerminar;
  const [rolo, setRolo] = React.useState<{de: string; para: string; dir: 1 | -1} | null>(null);
  React.useLayoutEffect(() => {
    const de = anterior.current; anterior.current = children;
    if (de === children) return;
    if (reduzir !== false) { terminar.current?.(); return; }
    setRolo({de, para: children, dir: valorDoTexto(children) >= valorDoTexto(de) ? 1 : -1});
  }, [children, reduzir]);
  const colunas = React.useMemo(() => {
    if (!rolo) return [];
    const de = [...rolo.de].reverse(), para = [...rolo.para].reverse();
    return para.map((ch, i) => {
      const velho = de[i];
      const daCasa = velho !== undefined && ehAlgarismo(velho) ? velho : ch;
      const inicio = MEIO + Number(ehAlgarismo(daCasa) ? daCasa : 0);
      return {ch, chave: i, muda: ehAlgarismo(ch) && daCasa !== ch, inicio, pos: new Animated.Value(inicio)};
    }).reverse();
  }, [rolo]);
  React.useEffect(() => {
    if (!rolo) return;
    const mudam = colunas.filter((c) => c.muda);
    if (!mudam.length) { setRolo(null); terminar.current?.(); return; }
    const anims = mudam.map((c, ordem) => {
      const d = Number(c.ch);
      let alvo = MEIO + d;
      if (rolo.dir > 0) { while (alvo <= c.inicio) alvo += 10; alvo += 10; } else { while (alvo >= c.inicio) alvo -= 10; alvo -= 10; }
      return Animated.sequence([Animated.delay(ordem * 55),
        Animated.spring(c.pos, {toValue: alvo, ...t.spring.springRoll, restDisplacementThreshold: 0.002, restSpeedThreshold: 0.02, useNativeDriver: driverNativo()})]);
    });
    const a = Animated.parallel(anims);
    a.start(({finished}) => { if (finished) { setRolo(null); terminar.current?.(); } });
    return () => a.stop();
  }, [rolo, colunas, t.spring.springRoll]);
  if (!rolo) return render(children);
  return (
    <View style={{flexDirection: "row", alignItems: "flex-start"}} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {colunas.map((c) => ehAlgarismo(c.ch)
        ? <View key={c.chave} style={{height: linha, overflow: "hidden"}}>
            <Animated.View style={{transform: [{translateY: Animated.multiply(c.pos, -linha)}]}}>
              {Array.from({length: VOLTAS * 10}, (_, i) => <View key={i} style={{height: linha, alignItems: "center"}}>{render(String(i % 10))}</View>)}
            </Animated.View>
          </View>
        : <View key={c.chave}>{render(c.ch)}</View>)}
    </View>
  );
}

/**
 * SEGURAR PARA CONFIRMAR, no nativo. O cheio (`progresso`, de 0 a 1) anda no ritmo do tempo enquanto o dedo segura;
 * soltou antes, volta com a mola firme e o botão balança (`balanco`, em dp); no fim, `aoConfirmar()`, uma vibração curta
 * e o cheio fica até `confirmado` voltar a `false`. Quanto já encheu se conta pelo RELÓGIO (o começo e o tempo), e não
 * lendo o valor animado: com o motor do aparelho, o valor não volta para o JavaScript a cada quadro. Tudo anda por
 * `transform` (quem desenha o cheio é uma janela que corre — ver o `Button`).
 */
export function useSegurar({ativo, duracao, aoConfirmar, confirmado}: {ativo: boolean; duracao: number; aoConfirmar?: () => void; confirmado?: boolean}):
  {progresso: Animated.Value; balanco: Animated.Value; onPressIn: () => void; onPressOut: () => void} | null {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const progresso = React.useRef(new Animated.Value(0)).current;
  const balanco = React.useRef(new Animated.Value(0)).current;
  const estado = React.useRef({p: 0, t0: 0, segurando: false, feito: false});
  const corrida = React.useRef<Animated.CompositeAnimation | null>(null);
  const aoConfirmarRef = React.useRef(aoConfirmar); aoConfirmarRef.current = aoConfirmar;
  React.useEffect(() => {
    const e = estado.current;
    if (confirmado === false && e.feito) {
      e.feito = false; e.p = 0; corrida.current?.stop();
      corrida.current = Animated.spring(progresso, {toValue: 0, ...t.spring.springSmooth, useNativeDriver: driverNativo()});
      corrida.current.start();
    }
    if (confirmado === true && !e.feito) { e.feito = true; e.p = 1; progresso.setValue(1); }
  }, [confirmado, progresso, t.spring.springSmooth]);
  if (!ativo) return null;
  const comecar = () => {
    const e = estado.current;
    if (e.feito || e.segurando) return;
    e.segurando = true; e.t0 = Date.now();
    corrida.current?.stop();
    corrida.current = Animated.timing(progresso, {toValue: 1, duration: (1 - e.p) * duracao, easing: Easing.linear, useNativeDriver: driverNativo()});
    corrida.current.start(({finished}) => {
      if (!finished || !e.segurando) return;
      e.segurando = false; e.feito = true; e.p = 1;
      try { Vibration.vibrate(30); } catch { /* sem permissão de vibrar: sem vibração */ }
      aoConfirmarRef.current?.();
    });
  };
  const soltar = () => {
    const e = estado.current;
    if (!e.segurando) return;
    e.segurando = false;
    if (e.feito) return;
    corrida.current?.stop();
    const quanto = Math.min(1, e.p + (Date.now() - e.t0) / duracao);
    e.p = 0;
    if (reduzir !== false) { progresso.setValue(0); return; }
    corrida.current = Animated.spring(progresso, {toValue: 0, ...t.spring.springFirm, useNativeDriver: driverNativo()});
    corrida.current.start();
    if (quanto > 0.03) Animated.sequence([-5, 5, -3, 2, 0].map((x) => Animated.timing(balanco, {toValue: x, duration: t.size.durationSlow * 1.2 / 5, useNativeDriver: driverNativo()}))).start();
  };
  return {progresso, balanco, onPressIn: comecar, onPressOut: soltar};
}


// ── A NAVEGAÇÃO (o lote 136, o 1.0-G, a onda 3) ─────────────────────────────────────────────────
//
// O par do que a web faz nas `Tabs`: o painel novo entra 8 (`space2`) do lado da aba escolhida, aparecendo, e a altura vai
// da do painel de antes à do novo — as duas com a mola suave. Em repouso, a caixa é a do conteúdo. Com menos movimento (ou
// enquanto o sistema não respondeu), a troca é de uma vez.

/**
 * A ALTURA QUE SEGUE, COM MOLA. Quando `chave` muda, a caixa de fora fica na altura de antes e a de dentro (que tem de
 * nascer de novo com a chave: `key`) diz a nova pelo `aoMedir`; a de fora vai de uma à outra com a mola suave e, no fim,
 * volta a ser a do conteúdo. Durante a troca a caixa recorta o que passa dela — com uma folga de `space4` dos lados, para
 * o painel que entra de lado não ser cortado.
 */
export function useAlturaQueSegue(chave: unknown): {estilo: ViewStyle | null; aoMedir: (e: LayoutChangeEvent) => void} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const natural = React.useRef<number | null>(null);
  const atual = React.useRef<number | null>(null);
  const esperando = React.useRef(false);
  const [fixa, setFixa] = React.useState<number | null>(null);
  const parar = React.useRef<(() => void) | null>(null);
  const primeira = React.useRef(true);
  React.useEffect(() => () => parar.current?.(), []);
  React.useLayoutEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (reduzir !== false || natural.current == null) return;
    parar.current?.(); parar.current = null;
    const de = atual.current ?? natural.current;
    atual.current = de; esperando.current = true; setFixa(de);
  }, [chave]);
  const aoMedir = (e: LayoutChangeEvent) => {
    const para = e.nativeEvent.layout.height;
    if (!esperando.current) { if (fixa == null) natural.current = para; return; }
    esperando.current = false; natural.current = para;
    const de = atual.current;
    if (de == null || Math.abs(para - de) < 0.5) { atual.current = null; setFixa(null); return; }
    parar.current = animarMola(de, para, t.spring.springSmooth, (x) => { atual.current = x; setFixa(x); },
      {eps: 0.2, aoFim: () => { atual.current = null; parar.current = null; setFixa(null); }});
  };
  const estilo: ViewStyle | null = fixa != null
    ? {height: fixa, overflow: "hidden", marginHorizontal: -t.size.space4, paddingHorizontal: t.size.space4} : null;
  return {estilo, aoMedir};
}

/**
 * ENTRA DE LADO, APARECENDO. Quando `chave` muda, o conteúdo começa `space2` deslocado para o `lado` (1: vem da direita;
 * -1: da esquerda; 0: não se move) e transparente, e chega ao lugar com a mola suave. Pelo motor do aparelho (`transform`
 * e `opacity`). Na primeira vez, nada se move.
 */
export function useEntradaDeLado(chave: unknown, lado: number) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(1)).current;
  const [sinal, setSinal] = React.useState(0);
  const primeira = React.useRef(true);
  React.useLayoutEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (reduzir !== false || !lado) return;
    setSinal(lado); v.setValue(0);
    const a = Animated.spring(v, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()});
    a.start();
    return () => { a.stop(); v.setValue(1); };
  }, [chave]);
  return React.useMemo(() => ({
    opacity: v,
    transform: [{translateX: v.interpolate({inputRange: [0, 1], outputRange: [sinal * t.size.space2, 0]})}],
  }), [v, sinal, t.size.space2]);
}

// ═══ O QUE ABRE POR CIMA, COM VIDA (o lote 137, o 1.0-G, a onda 3) ═══════════════════════════════════════════════════

/**
 * A JANELA QUE ASSENTA. Quando `aberto` passa a verdadeiro, o valor vai de 0 a 1 com a mola (a suave, se nada for dito); a
 * peça lê dele a opacidade, o quanto sobe e o quanto cresce (`estiloQueAssenta`). Pelo motor do aparelho. Com menos
 * movimento — ou enquanto o sistema não respondeu — o valor fica em 1, e nada se move.
 */
export function useEntradaQueAssenta(aberto: boolean, mola?: Fisica): Animated.Value {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(1)).current;
  const fisica = mola ?? t.spring.springSmooth;
  React.useLayoutEffect(() => {
    if (!aberto || reduzir !== false) { v.setValue(1); return; }
    v.setValue(0);
    const a = Animated.spring(v, {toValue: 1, ...fisica, useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [aberto, reduzir]);
  return v;
}

/**
 * A JANELA QUE NASCE DE UM ELEMENTO (o lote 153 — o par do `origin` da `Dialog` da web, a "olhada rápida"; o Victor,
 * 09/12/2026, *"b sim"*). Ao abrir, a janela sai da caixa do elemento (um cartão) e cresce até o lugar dela com a mola
 * suave; o conteúdo aparece depois do primeiro terço. Ao fechar, ela volta para dentro do elemento com a mola firme (sai
 * mais rápido do que entra), e só então o `Modal` some — `visivel` segura a janela na tela durante a volta.
 *
 * O aparelho não tem a passagem de um elemento para outro pronta: aqui ela é feita à mão, medindo as duas caixas
 * (`measureInWindow`) e levando a janela do centro de uma ao centro da outra (`translate` e `scale`, pelo motor do
 * aparelho). Até medir, a janela fica invisível — sem o quadro em que ela aparece no lugar final antes de pular para o cartão.
 *
 * Sem `origem`, com menos movimento, ou enquanto o sistema não respondeu: `ativa` é falso e a janela abre como sempre.
 */
type CaixaDoNativo = React.ComponentRef<typeof View>;
type EstiloVivo = Animated.WithAnimatedValue<ViewStyle> | null;
/** O que a `useJanelaQueNasce` devolve à janela. */
export interface JanelaQueNasce {
  ativa: boolean; visivel: boolean; saindo: boolean; superficie: React.RefObject<CaixaDoNativo | null>; aoMedir: () => void;
  estiloDaJanela: EstiloVivo; estiloDoConteudo: EstiloVivo; estiloDoVeu: EstiloVivo;
}
export function useJanelaQueNasce(origem: React.RefObject<CaixaDoNativo | null> | undefined, aberto: boolean): JanelaQueNasce {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const pode = !!origem && reduzir === false;
  const p = React.useRef(new Animated.Value(1)).current;
  const superficie = React.useRef<CaixaDoNativo | null>(null);
  const [saindo, setSaindo] = React.useState(false);
  const [pronta, setPronta] = React.useState(true);
  const [delta, setDelta] = React.useState({x: 0, y: 0, sx: 1, sy: 1});
  const esperandoMedida = React.useRef(false);
  // Nasce só a janela que ABRIU com tudo pronto (a origem e a resposta do sistema). A que já estava aberta quando o sistema
  // respondeu fica a de sempre até fechar — sem trocar de jeito no meio.
  const [nascendo, setNascendo] = React.useState(false);
  React.useLayoutEffect(() => {
    if (aberto) {
      setNascendo(pode);
      if (pode) { esperandoMedida.current = true; setPronta(false); setSaindo(false); p.stopAnimation(); p.setValue(1); }
      return;
    }
    esperandoMedida.current = false;
    if (!nascendo) return;
    setNascendo(false);
    setSaindo(true);
    Animated.spring(p, {toValue: 0, ...t.spring.springFirm, useNativeDriver: driverNativo()}).start(() => setSaindo(false));
  }, [aberto]);
  const aoMedir = React.useCallback(() => {
    if (!esperandoMedida.current) return;
    esperandoMedida.current = false;
    const o = origem?.current, j = superficie.current;
    if (typeof o?.measureInWindow !== "function" || typeof j?.measureInWindow !== "function") { setPronta(true); return; }
    o.measureInWindow((ox, oy, ow, oh) => j.measureInWindow((jx, jy, jw, jh) => {
      if (!ow || !oh || !jw || !jh) { setPronta(true); return; }
      setDelta({x: ox + ow / 2 - (jx + jw / 2), y: oy + oh / 2 - (jy + jh / 2), sx: ow / jw, sy: oh / jh});
      p.setValue(0);
      setPronta(true);
      Animated.spring(p, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()}).start();
    }));
  }, [origem, p, t.spring.springSmooth]);
  const ativa = (nascendo && aberto) || saindo;
  const de = (v: number, ate: number) => p.interpolate({inputRange: [0, 1], outputRange: [v, ate]});
  return {
    ativa,
    visivel: aberto || saindo,
    saindo,
    superficie,
    aoMedir,
    estiloDaJanela: ativa ? {opacity: pronta ? 1 : 0, transform: [{translateX: de(delta.x, 0)}, {translateY: de(delta.y, 0)},
      {scaleX: de(delta.sx, 1)}, {scaleY: de(delta.sy, 1)}]} : null,
    estiloDoConteudo: ativa ? {opacity: p.interpolate({inputRange: [0, 0.4, 1], outputRange: [0, 0, 1], extrapolate: "clamp"})} : null,
    estiloDoVeu: ativa ? {opacity: p.interpolate({inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp"})} : null,
  };
}

/** O estilo de quem assenta: aparece no primeiro terço, sobe `sobe` e cresce de `escala` até 1. */
export function estiloQueAssenta(v: Animated.Value, {sobe = 0, lado = 0, escala = 1}: {sobe?: number; lado?: number; escala?: number}) {
  const transform: ({translateY: Animated.AnimatedInterpolation<number>} | {translateX: Animated.AnimatedInterpolation<number>}
    | {scale: Animated.AnimatedInterpolation<number>})[] = [];
  if (sobe) transform.push({translateY: v.interpolate({inputRange: [0, 1], outputRange: [sobe, 0]})});
  if (lado) transform.push({translateX: v.interpolate({inputRange: [0, 1], outputRange: [lado, 0]})});
  if (escala !== 1) transform.push({scale: v.interpolate({inputRange: [0, 1], outputRange: [escala, 1]})});
  return {opacity: v.interpolate({inputRange: [0, 0.35], outputRange: [0, 1], extrapolate: "clamp"}), transform};
}

/**
 * A CASCATA CURTA dos itens de um menu: o item `i` começa um pouco depois do anterior (no máximo seis passos, o mesmo
 * teto da web) e sobe `sobe` aparecendo, todos pelo mesmo valor da entrada do menu — uma mola só, sem relógio por item.
 */
export function estiloDaCascata(v: Animated.Value, i: number, sobe: number) {
  const d = Math.min(i, 6) * 0.05;
  const r = {inputRange: [d, d + 0.5], extrapolate: "clamp" as const};
  return {
    opacity: v.interpolate({...r, outputRange: [0, 1]}),
    transform: [{translateY: v.interpolate({...r, outputRange: [-sobe, 0]})}],
  };
}

/**
 * O ARRASTO QUE ESTICA: para o lado em que a folha não vai, ela cede cada vez menos (a resistência de uma borracha). `d`
 * é quanto o dedo andou; `limite`, o máximo que ela chega a ceder.
 */
export function comResistencia(d: number, limite: number): number {
  if (d <= 0 || limite <= 0) return 0;
  return limite * (1 - 1 / (d * 0.55 / limite + 1));
}

/**
 * SOBE QUANDO MUDA. Quando `chave` muda (o título, o texto), o conteúdo começa `space2` abaixo e transparente e assenta
 * com a mola suave. Na primeira vez, e com menos movimento, nada se move. Sem o borrão da web (o aparelho não tem).
 */
export function useSobeQuandoMuda(chave: unknown) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(1)).current;
  const primeira = React.useRef(true);
  React.useLayoutEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (reduzir !== false) return;
    v.setValue(0);
    const a = Animated.spring(v, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()});
    a.start();
    return () => { a.stop(); v.setValue(1); };
  }, [chave]);
  return React.useMemo(() => estiloQueAssenta(v, {sobe: t.size.space2}), [v, t.size.space2]);
}

export type {StyleProp, TextStyle};

/**
 * O BRILHO DE "TRABALHANDO", no nativo. O React Native não recorta cor pelo desenho da letra (o `background-clip: text` da
 * web), então o efeito é feito com o MESMO texto duas vezes: embaixo, no texto de apoio (`render("base")` — o lote 142: era
 * o texto a 42%, abaixo de 4,5:1); em cima, cheio, visto só por três janelas que passam juntas da esquerda para a direita
 * (a do meio mais estreita e mais forte — é o que deixa a borda da faixa suave). Tudo anda por `transform`, no motor do
 * aparelho. É um laço: o tempo é dele (2,2 s, como a web — a exceção dos laços, CLAUDE.md §7). Com menos movimento, o
 * texto inteiro, parado. As cópias ficam escondidas do leitor de tela; quem ele lê é o texto de baixo, marcado como ocupado.
 */
export function TextoBrilhando({render}: {render: (camada: "base" | "faixa" | "parado") => React.ReactElement}) {
  const reduzir = useReduceMotion();
  const [w, setW] = React.useState(0);
  const pos = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (reduzir !== false || !w) return;
    pos.setValue(0);
    const laco = Animated.loop(Animated.sequence([
      Animated.timing(pos, {toValue: 1, duration: 1650, easing: Easing.linear, useNativeDriver: driverNativo()}),
      Animated.delay(550)]));
    laco.start();
    return () => laco.stop();
  }, [reduzir, w, pos]);
  if (reduzir !== false) return render("parado");
  const banda = Math.max(40, w * 0.35);
  const x = pos.interpolate({inputRange: [0, 1], outputRange: [-banda, w]});
  const janela = (largura: number, opacidade: number) => {
    const onde = Animated.add(x, (banda - largura) / 2);
    return (
      <Animated.View key={largura} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={{position: "absolute", top: 0, bottom: 0, left: 0, width: largura, overflow: "hidden", opacity: opacidade, transform: [{translateX: onde}]}}>
        <Animated.View style={{width: w, transform: [{translateX: Animated.multiply(onde, -1)}]}}>{render("faixa")}</Animated.View>
      </Animated.View>
    );
  };
  return (
    <View {...estadoAcessivel({busy: true})}>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>{render("base")}</View>
      {w ? [janela(banda, 0.5), janela(banda * 0.6, 0.7), janela(banda * 0.3, 1)] : null}
    </View>
  );
}

// ── O LOTE 139 (os campos de escolha) ─────────────────────────────────────────────────────────────────────────────────
/**
 * A MARCA QUE ENTRA (a caixa, o rádio, a etiqueta, a miniatura): quando `ligado` passa a verdadeiro, o valor vai de 0 a 1
 * com a mola firme; quando passa a falso, ou na primeira vez, ele fica em 1 (a marca some de uma vez — sai mais rápido do
 * que entra). `nativo: false` quando o valor move o que o motor do aparelho não move (a largura do recorte do visto).
 * Com menos movimento, e enquanto o sistema não respondeu, nada se move.
 */
export function useMarcaQueEntra(ligado: boolean, {nativo = true}: {nativo?: boolean} = {}): Animated.Value {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(1)).current;
  const antes = React.useRef(ligado);
  React.useLayoutEffect(() => {
    const era = antes.current; antes.current = ligado;
    if (!ligado || era || reduzir !== false) return;
    v.setValue(0);
    const a = Animated.spring(v, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo(nativo)});
    a.start();
    return () => { a.stop(); v.setValue(1); };
  }, [ligado]);
  return v;
}

/**
 * A peça que CHEGA depois da primeira montagem (a etiqueta nova, a miniatura nova — o lote 139): entra de 0 a 1 com a mola
 * firme. A resposta do "menos movimento" chega um instante DEPOIS de a peça nascer (`useReduceMotion` começa em `null`):
 * por isso a peça nova nasce em 0 e espera a resposta — com "sim", aparece inteira na hora; com "não", cresce. Sem `nova`
 * (o que já estava na tela ao abrir), fica em 1 e nada anima.
 */
export function useEntradaNova(nova: boolean): Animated.Value {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(nova ? 0 : 1)).current;
  const feito = React.useRef(!nova);
  React.useLayoutEffect(() => {
    if (feito.current || reduzir === null) return;
    feito.current = true;
    if (reduzir) { v.setValue(1); return; }
    const a = Animated.spring(v, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo()});
    a.start();
    return () => { a.stop(); v.setValue(1); };
  }, [reduzir]);
  return v;
}

// ═══ AS LISTAS (o lote 140, o 1.0-G, a onda 3) ═══════════════════════════════════════════════════════════════════════

/**
 * O NOME QUE CHEGA (o gatilho do `Select`): quando `valor` muda, o nome novo chega `space2` de BAIXO (a opção vem depois
 * da de antes em `ordem`) ou de CIMA (vem antes), aparecendo, com a mola suave. Sem o borrão da web (o aparelho não
 * tem). Na primeira vez, e com menos movimento, nada se move.
 */
export function useValorQueChega(valor: string | null | undefined, ordem: readonly string[]) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(1)).current;
  const antes = React.useRef(valor);
  const [sentido, setSentido] = React.useState(1);
  React.useLayoutEffect(() => {
    const de = antes.current; antes.current = valor;
    if (de === valor || valor == null || reduzir !== false) return;
    const i0 = de == null ? -1 : ordem.indexOf(de), i1 = ordem.indexOf(valor);
    setSentido(i1 >= i0 ? 1 : -1);
    v.setValue(0);
    const a = Animated.spring(v, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()});
    a.start();
    return () => { a.stop(); v.setValue(1); };
  }, [valor]);
  return React.useMemo(() => ({
    opacity: v.interpolate({inputRange: [0, 0.35], outputRange: [0, 1], extrapolate: "clamp"}),
    transform: [{translateY: v.interpolate({inputRange: [0, 1], outputRange: [sentido * t.size.space2, 0]})}],
  }), [v, sentido, t.size.space2]);
}

// ═══ OS BOTÕES E A NAVEGAÇÃO (o lote 149, o 1.0-G) ═══════════════════════════════════════════════════════════════════

/** A caixa de um encaixe, relativa à caixa do botão (o `onLayout` do encaixe). */
type CaixaDoEncaixe = {x: number; y: number; width: number; height: number};

/**
 * O ÍCONE QUE TROCA NO BOTÃO (o par do `useIconesQueTrocam` da web — a ADR-0096 já prometia): quando o ícone de um encaixe
 * (o da frente ou o de trás) muda, o que SAI fica um instante no lugar onde estava e some no tempo rápido — a seta sai PARA
 * A FRENTE (anda `space3 + space05` e apaga), o resto encolhe a 0,4 e apaga —, e o que ENTRA cresce de 0,5 e aparece, no
 * tempo de quem abre. O visto (`check`) não cresce: ele SE DESENHA da esquerda para a direita (o recorte que abre), depois
 * que o velho saiu. Na primeira vez, e com menos movimento, nada se move.
 *
 * Devolve: `aoMedir` (vai no encaixe), o estilo de quem entra, a largura do recorte do visto (ou `null`) e o fantasma de
 * quem sai, que o botão desenha por cima, na posição medida.
 */
export function useIconeQueTroca(nome: unknown) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const caixa = React.useRef<CaixaDoEncaixe | null>(null);
  const antes = React.useRef(nome);
  const entra = React.useRef(new Animated.Value(1)).current;
  const sai = React.useRef(new Animated.Value(1)).current;
  const [fantasma, setFantasma] = React.useState<{nome: unknown; caixa: CaixaDoEncaixe; seta: boolean; n: number} | null>(null);
  const [desenha, setDesenha] = React.useState(false);
  const ehSeta = (n: unknown) => typeof n === "string" && /^(arrow|caret)-right\b/.test(n);
  const ehVisto = (n: unknown) => typeof n === "string" && /^check\b/.test(n);
  React.useLayoutEffect(() => {
    const de = antes.current; antes.current = nome;
    if (de === nome || reduzir !== false) return;
    const anims: Animated.CompositeAnimation[] = [];
    if (de != null && caixa.current) {
      setFantasma((f) => ({nome: de, caixa: caixa.current!, seta: ehSeta(de), n: (f?.n ?? 0) + 1}));
      sai.setValue(1);
      anims.push(Animated.timing(sai, {toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard),
        useNativeDriver: driverNativo()}));
    }
    const visto = nome != null && ehVisto(nome);
    setDesenha(visto);
    if (nome != null) {
      entra.setValue(0);
      anims.push(visto
        // o recorte anda pela LARGURA, que o motor do aparelho não move: vai pelo JS
        // espera o tempo de quem sai (como a web), mesmo quando quem sai está no outro encaixe (a seta de trás)
        ? Animated.timing(entra, {toValue: 1, duration: t.size.durationSlow * 1.4, delay: t.size.durationFast,
            easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo(false)})
        : Animated.timing(entra, {toValue: 1, duration: t.size.durationBase, easing: Easing.bezier(...t.easing.easeEmphasized),
            useNativeDriver: driverNativo()}));
    }
    if (!anims.length) return;
    const a = Animated.parallel(anims);
    a.start(() => { setFantasma(null); setDesenha(false); });
    return () => { a.stop(); entra.setValue(1); sai.setValue(0); };
  }, [nome]);
  const aoMedir = (e: LayoutChangeEvent) => { caixa.current = e.nativeEvent.layout; };
  const passo = t.size.space3 + t.size.space05;
  const estiloDeQuemEntra = desenha ? null : {
    opacity: entra, transform: [{scale: entra.interpolate({inputRange: [0, 1], outputRange: [0.5, 1]})}]};
  const estiloDoFantasma = fantasma ? {
    position: "absolute" as const, left: fantasma.caixa.x, top: fantasma.caixa.y, width: fantasma.caixa.width, height: fantasma.caixa.height,
    opacity: sai,
    transform: fantasma.seta
      ? [{translateX: sai.interpolate({inputRange: [0, 1], outputRange: [passo, 0]})}]
      : [{scale: sai.interpolate({inputRange: [0, 1], outputRange: [0.4, 1]})}],
  } : null;
  return {aoMedir, estiloDeQuemEntra, recorte: desenha ? entra : null, fantasma, estiloDoFantasma};
}

/** Uma cor dos tokens (`#rrggbb`, `#rrggbbaa` ou `transparent`) em [r, g, b, a]; o resto, `null`. */
function canais(c: string): [number, number, number, number] | null {
  if (c === "transparent") return [0, 0, 0, 0];
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c);
  if (!m) return null;
  const n = (k: number) => parseInt(m[1].slice(k, k + 2), 16);
  return [n(0), n(2), n(4), m[2] ? parseInt(m[2], 16) / 255 : 1];
}

/**
 * A COR QUE MUDA COM A MOLA (o lote 149: o tom do botão muda na mesma mola que a largura). Quando `cor` muda, devolve, a cada
 * quadro, a mistura da de antes com a nova, levada pela mola suave (pelo relógio da tela, como a largura: o motor do aparelho
 * não move cor de fundo); em repouso, a própria cor — a caixa continua a mesma, sem peça animada. Na primeira vez, com menos
 * movimento e com uma cor que não seja dos tokens, a troca é de uma vez.
 */
export function useCorQueMuda(cor: string): string {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const antes = React.useRef(cor);
  const [agora, setAgora] = React.useState<string | null>(null);
  React.useLayoutEffect(() => {
    const de = antes.current; antes.current = cor;
    const a = canais(de), b = canais(cor);
    if (de === cor || reduzir !== false || !a || !b) { setAgora(null); return; }
    const mistura = (x: number) => {
      const k = Math.max(0, Math.min(1, x)), c = a.map((v, i) => v + (b[i] - v) * k);
      return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${Math.round(c[3] * 1000) / 1000})`;
    };
    setAgora(mistura(0));
    return animarMola(0, 1, t.spring.springSmooth, (x) => setAgora(mistura(x)), {eps: 0.002, aoFim: () => setAgora(null)});
  }, [cor]);
  return agora ?? cor;
}
// ═══ OS AVISOS E AS JANELAS, COM VIDA (o lote 150, o 1.0-G, a onda 3) ════════════════════════════════════════════════

/**
 * A CAIXA QUE ABRE (o `Alert` que chega): o aviso que nasce DEPOIS da primeira tela (`jaNaTela`) abre a altura com a mola
 * suave, aparecendo — o par do `abrirAltura` da web. Para medir a altura que ele vai ter sem empurrar a tela, o primeiro
 * desenho é invisível e fora do fluxo; depois a caixa entra no fluxo com altura 0 e cresce. O que já estava na primeira
 * tela fica parado. Com menos movimento, ele aparece inteiro; enquanto o sistema não respondeu, espera invisível.
 * `fracao` (0 a 1, ou `null` em repouso): quem tem recheio o encolhe junto, como no `useCaixaQueFecha`.
 */
export function useCaixaQueAbre(): {estilo: ViewStyle | null; fracao: number | null; aoMedir: (e: LayoutChangeEvent) => void} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const nasce = React.useRef<boolean | null>(null);
  if (nasce.current === null) nasce.current = jaNaTela();
  const [fase, setFase] = React.useState<"medindo" | "abrindo" | null>(nasce.current ? "medindo" : null);
  const [p, setP] = React.useState(0);
  const altura = React.useRef<number | null>(null);
  const parar = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => parar.current?.(), []);
  // O estado de AGORA: a medida pode chegar por um `onLayout` guardado antes de o sistema responder (o navegador mede e avisa
  // depois). Lendo o do desenho antigo, a medida esperava a resposta, a resposta esperava a medida, e o aviso não aparecia.
  const agora = React.useRef({fase, reduzir}); agora.current = {fase, reduzir};
  const comecar = () => {
    const {fase, reduzir} = agora.current;
    if (fase !== "medindo" || reduzir === null || altura.current == null || parar.current) return;
    if (reduzir) { setFase(null); return; }
    setFase("abrindo"); setP(0);
    parar.current = animarMola(0, 1, t.spring.springSmooth, (x) => setP(Math.max(0, x)), {eps: 0.002, aoFim: () => {
      parar.current = null; setFase(null);
    }});
  };
  React.useEffect(comecar, [reduzir]);
  const aoMedir = (e: LayoutChangeEvent) => {
    if (agora.current.fase !== "medindo") return;
    altura.current = e.nativeEvent.layout.height;
    comecar();
  };
  const estilo: ViewStyle | null = fase === "medindo"
    ? {position: "absolute", left: 0, right: 0, opacity: 0, pointerEvents: "none"}
    : fase === "abrindo" && altura.current != null
      ? {height: altura.current * p, opacity: Math.min(1, p), overflow: "hidden"}
      : null;
  return {estilo, fracao: fase === "abrindo" ? p : null, aoMedir};
}

/**
 * A ALTURA EM QUE A FOLHA PARA (o `BottomSheet` com `snapPoints`). `posicao` é o deslocamento da folha para baixo agora;
 * `velocidade`, a do dedo ao soltar (pontos por milissegundo); `paradas`, os deslocamentos de cada altura; `fechada`, o
 * deslocamento em que ela sai da tela. A mão PROJETA a folha (a velocidade vezes `projecao`, em ms) e ela vai à parada mais
 * perto desse ponto — ou fecha, se o mais perto for o de fora. Devolve o deslocamento escolhido.
 */
export function escolherParada(posicao: number, velocidade: number, paradas: readonly number[], fechada: number, projecao: number): number {
  const alvo = posicao + velocidade * projecao;
  let melhor = fechada, dist = Math.abs(alvo - fechada);
  for (const p of paradas) { const d = Math.abs(alvo - p); if (d < dist) { dist = d; melhor = p; } }
  return melhor;
}

/** Uma altura de parada em pontos: até 1 é a fração da tela; acima de 1, pontos. */
export const alturaDaParada = (v: number, tela: number) => (v <= 1 ? Math.max(0, v) * tela : v);

// ═══ O LOTE 148 (os campos de escolha, a leva 147 a 152 — o resto dos efeitos do kit) ═══════════════════════════════════

/**
 * A MARCA QUE SAI (o ponto do rádio que deixou de ser o escolhido): quando `ligado` passa a falso, `saindo` fica verdadeiro e
 * o valor vai de 1 a 0 no tempo curto (sai mais rápido do que entra); no fim, `saindo` volta a falso. Pelo motor do
 * aparelho. Com menos movimento, e enquanto o sistema não respondeu, nada sai: some de uma vez.
 */
export function useMarcaQueSai(ligado: boolean): {saindo: boolean; v: Animated.Value} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(0)).current;
  const antes = React.useRef(ligado);
  const [saindo, setSaindo] = React.useState(false);
  React.useLayoutEffect(() => {
    const era = antes.current; antes.current = ligado;
    if (ligado) { setSaindo(false); return; }
    if (!era || reduzir !== false) return;
    setSaindo(true); v.setValue(1);
    const a = Animated.timing(v, {toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo()});
    a.start(({finished}) => { if (finished) setSaindo(false); });
    return () => a.stop();
  }, [ligado]);
  return {saindo, v};
}

/**
 * O QUE MUDA DE LUGAR, DESLIZA (as etiquetas do `TagGroup`, quando uma entra ou sai): o `onLayout` diz o lugar novo; se ele
 * mudou, a peça começa no lugar de antes (um deslocamento) e vai ao novo com a mola firme, pelo motor do aparelho. A primeira
 * medida não anda. Devolve o deslocamento (para o `transform`) e o `aoMedir`, que chama `depois` com a caixa nova.
 */
// `mover(caixa)` faz o mesmo que o `onLayout`, com uma caixa medida por quem chama: no navegador (o `react-native-web`) o
// `onLayout` só avisa quando o TAMANHO muda, e a peça que só mudou de lugar precisa ser medida de novo (`measureLayout`).
export function useLugarQueDesliza(depois?: (caixa: {x: number; y: number; width: number; height: number}) => void) {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const desloc = React.useRef(new Animated.ValueXY({x: 0, y: 0})).current;
  const ultima = React.useRef<{x: number; y: number} | null>(null);
  const aoMedir = (e: LayoutChangeEvent) => mover(e.nativeEvent.layout);
  const mover = ({x, y, width, height}: {x: number; y: number; width: number; height: number}) => {
    depois?.({x, y, width, height});
    const u = ultima.current; ultima.current = {x, y};
    if (!u || reduzir !== false || (Math.abs(u.x - x) < 0.5 && Math.abs(u.y - y) < 0.5)) return;
    desloc.stopAnimation();
    desloc.setValue({x: u.x - x, y: u.y - y});
    Animated.spring(desloc, {toValue: {x: 0, y: 0}, ...t.spring.springFirm, useNativeDriver: driverNativo()}).start();
  };
  return {transform: [{translateX: desloc.x}, {translateY: desloc.y}], aoMedir, mover};
}

/**
 * O QUE SOBE QUANDO ESCOLHIDO (o cartão de escolha, como o da web): escolhido, o valor vai a 1 com a mola firme; deixou de
 * ser, volta a 0 no tempo curto. Começa no estado de agora, sem andar. Com menos movimento, salta.
 */
export function useSobeQuandoEscolhido(escolhido: boolean): Animated.Value {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(escolhido ? 1 : 0)).current;
  const primeira = React.useRef(true);
  React.useLayoutEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (reduzir !== false) { v.setValue(escolhido ? 1 : 0); return; }
    const a = escolhido
      ? Animated.spring(v, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo()})
      : Animated.timing(v, {toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [escolhido]);
  return v;
}

/**
 * O QUE FORÇA E VOLTA (a alça do `Slider` na ponta): cada vez que `vez` muda, o valor sai de 0 para o `lado` com
 * velocidade e volta com a mola elástica — um empurrão que não sai do lugar. Pelo motor do aparelho.
 */
export function useForcaQueVolta(vez: number, lado: number): Animated.Value {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(0)).current;
  const primeira = React.useRef(true);
  React.useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (reduzir !== false || !lado) return;
    v.setValue(0);
    const a = Animated.spring(v, {toValue: 0, velocity: lado * 240, ...t.spring.springElastic, useNativeDriver: driverNativo()});
    a.start();
    return () => a.stop();
  }, [vez]);
  return v;
}
