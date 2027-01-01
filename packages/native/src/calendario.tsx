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
//   no intervalo (`range`, como o `.calendar` da web): as PONTAS cheias e o meio numa faixa suave (o amarelo a 18% sobre o
//   cinza), contínua de um dia ao outro e redonda onde a semana quebra; com só a primeira ponta, a faixa vai até o dia sob
//   o mouse ou com o foco (só no navegador: no dedo não há mouse)
//
// ── NO TELEFONE (leva 9, 01/01/2027) ──────────────────────────────────────────────────────────────────────────────────
// O diálogo de data do Android e do iPhone escolhe UM dia só. Por isso o `DatePicker range` abre ESTE calendário também no
// aparelho. Lá o dia e as setas têm o tamanho do toque (44, ou o que couber numa tela estreita).
// A grade é a do motor da web: a semana começa no domingo, seis semanas, os dias dos meses vizinhos à mostra.
//
// ── O TECLADO É O DO CALENDÁRIO DA WEB ──────────────────────────────────────────────────────────────────────────────
//   uma parada de Tab na grade (o dia escolhido, ou hoje): as setas andam um dia e uma semana (a da esquerda e a da direita
//   trocam na escrita da direita para a esquerda), Home e End vão ao começo e ao fim da semana, PageUp e PageDown um mês
//   (com Shift, um ano); Enter e Espaço escolhem. O dia que não se escolhe fica para trás: a seta pula para o seguinte.
//   O Esc fecha a janela, e o foco volta ao gatilho — quem faz é a janela do `react-native-web` (o `Modal`).
import * as React from "react";
import {Platform, Pressable, View, useWindowDimensions, type PressableStateCallbackType} from "react-native";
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
  // A faixa do intervalo, atrás do dia: a célula inteira (o meio) ou a metade de dentro (as pontas).
  faixa: {position: "absolute", top: 0, bottom: 0, start: 0, end: 0},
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

/** A língua do calendário: um código ("pt-BR") ou o objeto `DayPickerLocale` da web, com o `code` e o dia em que a semana começa. */
export type LinguaDoCalendario = string | {code?: string; options?: {weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6}};
export const codigoDaLingua = (l: LinguaDoCalendario | undefined) => (typeof l === "string" ? l : l?.code);

export interface CalendarioDoNavegadorProps {
  /** O dia escolhido. */
  valor?: Date;
  /** O intervalo escolhido (`range`): quando vem, o calendário desenha as pontas e a faixa. */
  intervalo?: {from: Date | undefined; to?: Date};
  eIntervalo?: boolean;
  lingua?: LinguaDoCalendario;
  minimo?: Date;
  maximo?: Date;
  /** O dia escolhido pelo toque, pelo clique ou pelo Enter (sem a hora: quem chama junta a hora que já tinha). */
  aoEscolher: (dia: Date) => void;
  testID?: string;
}

/**
 * O calendário da Aurea: no navegador, e no aparelho só no intervalo. Interno: quem o usa é o `DatePicker`
 * (`sistema.tsx`), dentro da janela presa ao gatilho (`menu.tsx`). Não sai pelo pacote.
 */
export function CalendarioDoNavegador({valor, intervalo, eIntervalo, lingua, minimo, maximo, aoEscolher, testID}: CalendarioDoNavegadorProps) {
  const t = useAureaTokens();
  const s = folha(t);
  const rtl = useDirecaoRtl();
  const noAparelho = Platform.OS !== "web";
  const codigo = codigoDaLingua(lingua);
  const primeiroDaSemana = (typeof lingua === "object" && lingua.options?.weekStartsOn) || 0;
  // No aparelho o dia tem o tamanho do toque (44); numa tela estreita, o que couber dentro da janela (as margens e o
  // recheio dela), nunca menos que o do navegador (36).
  const {width: largura} = useWindowDimensions();
  const lado = noAparelho
    ? Math.max(t.size.controlHMd, Math.min(t.size.targetMin, Math.floor((largura - 2 * t.size.space3 - 2 * t.size.space4) / 7)))
    : t.size.controlHMd;
  const quadrado = noAparelho ? {width: lado, height: lado} : null;
  const de = intervalo?.from && soDia(intervalo.from), ate = intervalo?.to && soDia(intervalo.to);
  // A FAIXA QUE ESTICA (o lote 148, como a web): com a primeira ponta e sem a segunda, até o dia sob o mouse ou o foco.
  const [sobre, setSobre] = React.useState<Date | undefined>(undefined);
  const saida = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => { if (saida.current) clearTimeout(saida.current); }, []);
  const passar = (d: Date) => { if (saida.current) { clearTimeout(saida.current); saida.current = null; } setSobre(d); };
  const sair = () => { saida.current = setTimeout(() => { saida.current = null; setSobre(undefined); }, 0); };
  const min = minimo && soDia(minimo), max = maximo && soDia(maximo);
  const fora = React.useCallback((d: Date) => (!!min && d < min) || (!!max && d > max), [min?.getTime(), max?.getTime()]);
  // O dia que recebe o foco ao abrir: o escolhido; sem ele, hoje; preso entre os limites.
  const inicial = React.useMemo(() => {
    let d = soDia(valor ?? intervalo?.from ?? new Date());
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
    if (noAparelho) return;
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
    Home: () => andar(-((foco.getDay() - primeiroDaSemana + 7) % 7)),
    End: () => andar(6 - ((foco.getDay() - primeiroDaSemana + 7) % 7)),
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

  // As seis semanas a partir do começo da semana de antes do dia 1 (o domingo, ou o dia da língua) — a grade do motor da
  // web, sempre do mesmo tamanho.
  const comeco = somarDias(mes, -((mes.getDay() - primeiroDaSemana + 7) % 7));
  const semanas = Array.from({length: 6}, (_, w) => Array.from({length: 7}, (_, i) => somarDias(comeco, w * 7 + i)));
  const nomeDoMes = maiusculaNoComeco(mes.toLocaleDateString(codigo, {month: "long", year: "numeric"}));
  const diasDaSemana = semanas[0].map((d) => ({
    curto: d.toLocaleDateString(codigo, {weekday: "short"}).replace(/\.$/, ""),
    longo: d.toLocaleDateString(codigo, {weekday: "long"}),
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
    [s.seta, quadrado, (hovered || pressed) && {backgroundColor: t.color.secondary}];
  // RTL: a seta de "antes" aponta para a direita, e a de "depois" para a esquerda (as setas da `Pagination` e do `Carousel`).
  const setaAntes = rtl ? "caret-right" : "caret-left", setaDepois = rtl ? "caret-left" : "caret-right";
  // Nem todo motor do aparelho tem o `Intl.RelativeTimeFormat`: sem ele, a seta se chama pelo mês para onde leva.
  const nomeDaSeta = (passo: -1 | 1, alvo: Date) => {
    try { return new Intl.RelativeTimeFormat(codigo, {numeric: "auto"}).format(passo, "month"); } catch {
      return alvo.toLocaleDateString(codigo, {month: "long", year: "numeric"});
    }
  };
  const nomeAntes = nomeDaSeta(-1, anterior);
  const nomeDepois = nomeDaSeta(1, seguinte);

  return (
    <View testID={testID}>
      <View style={[s.topo, noAparelho && {height: lado}]}>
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
            <View key={d.longo} role="columnheader" aria-label={d.longo} style={[s.diaDaSemana, noAparelho && {width: lado}]}>
              <Text size="xs" weight={500} tone="muted" aria-hidden>{d.curto}</Text>
            </View>
          ))}
        </View>
        {semanas.map((semana, w) => (
          <View key={w} role="row" style={s.linha}>
            {semana.map((d, i) => {
              const inicio = eIntervalo && mesmoDia(d, de), fim = eIntervalo && mesmoDia(d, ate);
              const meio = !!(eIntervalo && de && ate && d > de && d < ate);
              const escolhido = eIntervalo ? inicio || fim || meio : mesmoDia(d, valor);
              const deFora = d.getMonth() !== mes.getMonth();
              const deHoje = mesmoDia(d, hoje);
              const bloqueado = fora(d);
              const focavel = mesmoDia(d, foco);
              // O meio do intervalo não tem o círculo cheio: é a faixa atrás, com a letra do texto (o de fora do mês fica como
              // na web: o círculo cinza do escolhido de fora, sem faixa).
              const noMeio = meio && !deFora;
              const fundo = noMeio ? undefined : escolhido ? (deFora ? t.color.secondary : t.color.primary)
                : deHoje ? misturaOpaca(t.color.primary, t.color.secondary, 0.1) : undefined;
              const letra = noMeio ? t.color.foreground : escolhido ? (deFora ? t.color.mutedForeground : t.color.primaryForeground)
                : deHoje ? t.color.primaryEmphasis : deFora ? t.color.mutedForeground : t.color.foreground;
              // Que faixa esta célula tem: a inteira (o meio), a metade de dentro (a ponta) — a do intervalo escolhido ou a
              // prévia até o dia sob o mouse. Começo e fim no mesmo dia: sem faixa.
              let faixaDaqui: "inteira" | "depois" | "antes" | undefined;
              if (eIntervalo && !deFora && de) {
                let a: Date | undefined = de, b: Date | undefined = ate;
                if (!b && sobre && !mesmoDia(sobre, de)) [a, b] = sobre < de ? [sobre, de] : [de, sobre];
                if (a && b && !mesmoDia(a, b)) {
                  if (mesmoDia(d, a)) faixaDaqui = "depois";
                  else if (mesmoDia(d, b)) faixaDaqui = "antes";
                  else if (d > a && d < b) faixaDaqui = "inteira";
                }
              }
              const corDaFaixa = faixaDaqui && misturaOpaca(t.color.primary, t.color.secondary, 0.18);
              return (
                <View key={chave(d)} {...({role: "gridcell"} as object)} aria-selected={escolhido} style={[s.celula, quadrado]}>
                  {faixaDaqui === "inteira" && (i === 0 || i === 6) ? (
                    // Onde a semana quebra, a faixa arredonda: a cápsula da célula, e a metade de dentro reta por cima.
                    <>
                      <View aria-hidden style={[s.faixa, canto(t.size.radiusFull), {backgroundColor: corDaFaixa}]} />
                      <View aria-hidden style={[s.faixa, i === 0 ? {start: lado / 2} : {end: lado / 2}, {backgroundColor: corDaFaixa}]} />
                    </>
                  ) : faixaDaqui ? (
                    <View aria-hidden testID={testID ? `${testID}-faixa-${faixaDaqui}` : undefined}
                      style={[s.faixa, faixaDaqui === "depois" ? {start: lado / 2} : faixaDaqui === "antes" ? {end: lado / 2} : null,
                        {backgroundColor: corDaFaixa}]} />
                  ) : null}
                  <Pressable
                    ref={(n) => { if (n) dias.current.set(chave(d), n as unknown as {focus?: () => void}); else dias.current.delete(chave(d)); }}
                    role="button" focusable={focavel} tabIndex={focavel ? 0 : -1} disabled={bloqueado} aria-disabled={bloqueado}
                    accessibilityLabel={d.toLocaleDateString(codigo, {weekday: "long", year: "numeric", month: "long", day: "numeric"})}
                    {...(noAparelho ? {accessibilityState: {selected: escolhido, disabled: bloqueado}} : null)}
                    aria-current={deHoje ? "date" : undefined}
                    onPress={() => aoEscolher(d)}
                    onFocus={() => { if (!mesmoDia(d, foco)) setFoco(d); if (eIntervalo) passar(d); }}
                    {...(eIntervalo && !noAparelho ? {onHoverIn: () => passar(d), onHoverOut: sair} : null)}
                    testID={testID ? `${testID}-dia-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : undefined}
                    style={({hovered, pressed}: PressableStateCallbackType & {hovered?: boolean}) => [
                      s.dia, quadrado,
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
