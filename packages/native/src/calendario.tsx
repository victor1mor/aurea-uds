// Aurea nativo — o CALENDÁRIO DA AUREA que o `DatePicker` abre NO NAVEGADOR (o DP-CAL-NATIVO, o AUR-017; a ordem do Victor
// de 12/12/2026: *"DatePicker que você fez estava usando calendário do windows eu quero nosso próprio"*, e de 13/12/2026:
// *"Só no navegador"*). No celular continua o diálogo do Android e do iPhone (`sistema.tsx`).
//
// ── POR QUE MORA AQUI, E É FEITO SÓ COM O REACT NATIVE ─────────────────────────────────────────────────────────────────
// O pacote do celular não pode depender de página da web: este arquivo usa só `View`, `Pressable`, o `Text` e o `Icon` da
// Aurea — o `react-native-web` os desenha no navegador, e o Metro do aplicativo os aceita como qualquer outro. Nada de
// `document`, `window` nem `HTMLElement`. O que é só do navegador (a tecla e o foco) entra pelas props que o
// `react-native-web` lê (`onKeyDown`, o `focus()` da referência), e só é chamado quando a peça está no navegador.
//
// ── O DESENHO É O DO CALENDÁRIO DA WEB (`calendar.tsx` e a regra `.calendar` do `aurea.css`) ───────────────────────────
//   o mês em cima, à esquerda, 14 em peso médio; as setas à direita, 24 de lado, redondas, na cor de destaque
//   16 entre o mês e a grade; os dias da semana em 12, peso médio, na cor apagada, 8 acima dos dias
//   o dia: a altura de controle do meio (`controlHMd`), redondo, 14 em peso médio, algarismos da mesma largura
//   o escolhido no amarelo da marca, com a letra do botão principal; o de hoje no amarelo a 10% sobre o cinza;
//   o dia de fora do mês apagado a 50%; o que não se escolhe, desativado e riscado
// A grade é a do motor da web: a semana começa no domingo, seis semanas, os dias dos meses vizinhos à mostra.
//
// ── O TECLADO É O DO CALENDÁRIO DA WEB ──────────────────────────────────────────────────────────────────────────────
//   uma parada de Tab na grade (o dia escolhido, ou hoje): as setas andam um dia e uma semana (a da esquerda e a da direita
//   trocam na escrita da direita para a esquerda), Home e End vão ao começo e ao fim da semana, PageUp e PageDown um mês
//   (com Shift, um ano); Enter e Espaço escolhem. O dia que não se escolhe fica para trás: a seta pula para o seguinte.
//   O Esc fecha a janela, e o foco volta ao gatilho — quem faz é a janela do `react-native-web` (o `Modal`).
import * as React from "react";
import {Pressable, View, type PressableStateCallbackType} from "react-native";
import {criarFolha, canto, misturaOpaca} from "./estilos.js";
import {Icon} from "./icon.js";
import {Text} from "./text.js";
import {useAureaTokens, useDirecaoRtl} from "./theme.js";
import type {AureaTokens} from "./tokens.js";

const folha = criarFolha((t: AureaTokens) => ({
  topo: {flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: t.size.space6},
  mes: {paddingStart: t.size.space05},
  setas: {flexDirection: "row"},
  seta: {width: t.size.space6, height: t.size.space6, alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull)},
  grade: {marginTop: t.size.space4},
  linha: {flexDirection: "row"},
  diaDaSemana: {width: t.size.controlHMd, alignItems: "center", paddingBottom: t.size.space2},
  celula: {width: t.size.controlHMd, height: t.size.controlHMd},
  dia: {width: t.size.controlHMd, height: t.size.controlHMd, alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull)},
}));

/** O mesmo dia, sem a hora. */
const chave = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const mesmoDia = (a: Date | undefined, b: Date | undefined) => !!a && !!b && chave(a) === chave(b);
const soDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const somarDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Um mês para a frente (ou para trás), no MESMO dia — ou no último do mês, quando ele não tem esse dia (31 → 30). */
const somarMeses = (d: Date, n: number) => {
  const ultimo = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), ultimo));
};
const primeiroDoMes = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const maiusculaNoComeco = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

export interface CalendarioDoNavegadorProps {
  /** O dia escolhido. */
  valor?: Date;
  minimo?: Date;
  maximo?: Date;
  /** O dia escolhido pelo toque, pelo clique ou pelo Enter (sem a hora: quem chama junta a hora que já tinha). */
  aoEscolher: (dia: Date) => void;
  testID?: string;
}

/**
 * O calendário da Aurea, só no navegador. Interno: quem o usa é o `DatePicker` (`sistema.tsx`), dentro da janela presa
 * ao gatilho (`menu.tsx`). Não sai pelo pacote.
 */
export function CalendarioDoNavegador({valor, minimo, maximo, aoEscolher, testID}: CalendarioDoNavegadorProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const rtl = useDirecaoRtl();
  const min = minimo && soDia(minimo), max = maximo && soDia(maximo);
  const fora = React.useCallback((d: Date) => (!!min && d < min) || (!!max && d > max), [min?.getTime(), max?.getTime()]);
  // O dia que recebe o foco ao abrir: o escolhido; sem ele, hoje; preso entre os limites.
  const inicial = React.useMemo(() => {
    let d = soDia(valor ?? new Date());
    if (min && d < min) d = min;
    if (max && d > max) d = max;
    return d;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- só ao abrir
  const [foco, setFoco] = React.useState(inicial);
  const [mes, setMes] = React.useState(primeiroDoMes(inicial));
  const hoje = soDia(new Date());

  // O foco vai ao dia de verdade só quando a pessoa anda pelo teclado (ou ao abrir), e não a cada desenho.
  const dias = React.useRef(new Map<string, {focus?: () => void}>());
  // Ao abrir, depois que a janela se põe no lugar (ela nasce invisível e é medida antes de aparecer); ao andar pelo
  // teclado, NO MESMO desenho (o `useLayoutEffect`): a tecla seguinte, que pode chegar antes do próximo quadro, já cai no
  // dia novo — com o foco atrasado, o Enter logo depois de uma seta escolhia o dia de antes.
  const aberto = React.useRef(false);
  const levarFoco = React.useRef(false);
  React.useEffect(() => {
    const id = setTimeout(() => { aberto.current = true; dias.current.get(chave(foco))?.focus?.(); }, 0);
    return () => clearTimeout(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- só ao abrir
  React.useLayoutEffect(() => {
    if (!levarFoco.current || !aberto.current) return;
    levarFoco.current = false;
    dias.current.get(chave(foco))?.focus?.();
  }, [foco, mes]);

  const andarPara = (d: Date) => {
    if (min && d < min) d = min;
    if (max && d > max) d = max;
    levarFoco.current = true;
    setFoco(d);
    if (d.getMonth() !== mes.getMonth() || d.getFullYear() !== mes.getFullYear()) setMes(primeiroDoMes(d));
  };
  /** Anda dias para a frente ou para trás. O dia que não se escolhe é só o de fora dos limites: o passo para no limite. */
  const andar = (passo: number) => andarPara(somarDias(foco, passo));

  const teclas: Record<string, (shift: boolean) => void> = {
    ArrowLeft: () => andar(rtl ? 1 : -1),
    ArrowRight: () => andar(rtl ? -1 : 1),
    ArrowUp: () => andar(-7),
    ArrowDown: () => andar(7),
    Home: () => andar(-foco.getDay()),
    End: () => andar(6 - foco.getDay()),
    PageUp: (shift) => andarPara(somarMeses(foco, shift ? -12 : -1)),
    PageDown: (shift) => andarPara(somarMeses(foco, shift ? 12 : 1)),
  };
  // `onKeyDown` é do `react-native-web` (no aparelho a grade nem existe): o tipo do React Native não o conhece.
  const aoTeclar = {
    onKeyDown: (e: {key: string; shiftKey?: boolean; preventDefault: () => void; nativeEvent?: {key?: string; shiftKey?: boolean}}) => {
      const tecla = e.key ?? e.nativeEvent?.key;
      const agir = teclas[tecla];
      if (!agir) return;
      e.preventDefault();
      agir(!!(e.shiftKey ?? e.nativeEvent?.shiftKey));
    },
  } as object;

  // As seis semanas a partir do domingo de antes do dia 1 — a grade do motor da web, sempre do mesmo tamanho.
  const comeco = somarDias(mes, -mes.getDay());
  const semanas = Array.from({length: 6}, (_, w) => Array.from({length: 7}, (_, i) => somarDias(comeco, w * 7 + i)));
  const nomeDoMes = maiusculaNoComeco(mes.toLocaleDateString(undefined, {month: "long", year: "numeric"}));
  const diasDaSemana = semanas[0].map((d) => ({
    curto: d.toLocaleDateString(undefined, {weekday: "short"}).replace(/\.$/, ""),
    longo: d.toLocaleDateString(undefined, {weekday: "long"}),
  }));

  const anterior = somarMeses(mes, -1), seguinte = somarMeses(mes, 1);
  const semAnterior = !!min && new Date(mes.getFullYear(), mes.getMonth(), 0) < min;
  const semSeguinte = !!max && seguinte > max;
  const verMes = (alvo: Date) => {
    setMes(primeiroDoMes(alvo));
    // o foco do teclado acompanha o mês (o mesmo dia, ou o último do mês), sem sair da seta que foi apertada
    let d = somarMeses(foco, (alvo.getFullYear() - foco.getFullYear()) * 12 + alvo.getMonth() - foco.getMonth());
    if (min && d < min) d = min;
    if (max && d > max) d = max;
    setFoco(d);
  };

  const fundoDaSeta = ({hovered, pressed}: PressableStateCallbackType & {hovered?: boolean}) =>
    [s.seta, (hovered || pressed) && {backgroundColor: t.color.secondary}];
  // RTL: a seta de "antes" aponta para a direita, e a de "depois" para a esquerda (as setas da `Pagination` e do `Carousel`).
  const setaAntes = rtl ? "caret-right" : "caret-left", setaDepois = rtl ? "caret-left" : "caret-right";
  const nomeAntes = new Intl.RelativeTimeFormat(undefined, {numeric: "auto"}).format(-1, "month");
  const nomeDepois = new Intl.RelativeTimeFormat(undefined, {numeric: "auto"}).format(1, "month");

  return (
    <View testID={testID}>
      <View style={s.topo}>
        <Text size="sm" weight={500} style={s.mes} accessibilityLiveRegion="polite" role="status">{nomeDoMes}</Text>
        <View style={s.setas}>
          <Pressable role="button" accessibilityLabel={maiusculaNoComeco(nomeAntes)} disabled={semAnterior}
            aria-disabled={semAnterior} onPress={() => verMes(anterior)} style={fundoDaSeta}
            testID={testID ? `${testID}-anterior` : undefined}>
            <View style={semAnterior ? {opacity: t.size.opacityDisabled} : undefined}>
              <Icon name={setaAntes} size="sm" color={t.color.primaryEmphasis} />
            </View>
          </Pressable>
          <Pressable role="button" accessibilityLabel={maiusculaNoComeco(nomeDepois)} disabled={semSeguinte}
            aria-disabled={semSeguinte} onPress={() => verMes(seguinte)} style={fundoDaSeta}
            testID={testID ? `${testID}-seguinte` : undefined}>
            <View style={semSeguinte ? {opacity: t.size.opacityDisabled} : undefined}>
              <Icon name={setaDepois} size="sm" color={t.color.primaryEmphasis} />
            </View>
          </Pressable>
        </View>
      </View>
      <View role="grid" aria-label={nomeDoMes} style={s.grade} {...aoTeclar}>
        <View role="row" style={s.linha}>
          {diasDaSemana.map((d) => (
            <View key={d.longo} role="columnheader" aria-label={d.longo} style={s.diaDaSemana}>
              <Text size="xs" weight={500} tone="muted" aria-hidden>{d.curto}</Text>
            </View>
          ))}
        </View>
        {semanas.map((semana, w) => (
          <View key={w} role="row" style={s.linha}>
            {semana.map((d) => {
              const escolhido = mesmoDia(d, valor);
              const deFora = d.getMonth() !== mes.getMonth();
              const deHoje = mesmoDia(d, hoje);
              const bloqueado = fora(d);
              const focavel = mesmoDia(d, foco);
              const fundo = escolhido ? (deFora ? t.color.secondary : t.color.primary)
                : deHoje ? misturaOpaca(t.color.primary, t.color.secondary, 0.1) : undefined;
              const letra = escolhido ? (deFora ? t.color.mutedForeground : t.color.primaryForeground)
                : deHoje ? t.color.primaryEmphasis : deFora ? t.color.mutedForeground : t.color.foreground;
              return (
                <View key={chave(d)} {...({role: "gridcell"} as object)} aria-selected={escolhido} style={s.celula}>
                  <Pressable
                    ref={(n) => { if (n) dias.current.set(chave(d), n as unknown as {focus?: () => void}); else dias.current.delete(chave(d)); }}
                    role="button" focusable={focavel} tabIndex={focavel ? 0 : -1} disabled={bloqueado} aria-disabled={bloqueado}
                    accessibilityLabel={d.toLocaleDateString(undefined, {weekday: "long", year: "numeric", month: "long", day: "numeric"})}
                    aria-current={deHoje ? "date" : undefined}
                    onPress={() => aoEscolher(d)}
                    onFocus={() => { if (!mesmoDia(d, foco)) setFoco(d); }}
                    testID={testID ? `${testID}-dia-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : undefined}
                    style={({hovered, pressed}: PressableStateCallbackType & {hovered?: boolean}) => [
                      s.dia,
                      fundo ? {backgroundColor: fundo} : (hovered || pressed) && !bloqueado ? {backgroundColor: t.color.secondary} : null,
                      // Nas cores forçadas o fundo some: a borda transparente do escolhido vira a cor do texto do sistema, e
                      // o dia escolhido continua marcado (sem as cores forçadas, ela não se vê — o "sem linha", ADR-0072).
                      escolhido && {borderWidth: t.size.borderWidth, borderColor: "transparent"},
                      deFora && !escolhido && {opacity: 0.5},
                      bloqueado && {opacity: t.size.opacityDisabled},
                    ]}>
                    <Text size="sm" weight={500} numeric font="ui" style={[{color: letra}, bloqueado && {textDecorationLine: "line-through"}]}>
                      {d.getDate()}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
