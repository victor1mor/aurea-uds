// AS LISTAS QUE CARREGAM (auditoria Codex, lote C2, grupo W7 — 11/12/2026).
//
// A regra do Victor de 09/12/2026: o exemplo do site funciona como num app. Aqui moram as peças vivas dos exemplos novos das
// listas que carregam por partes: a conversa longa que traz as antigas em cima e as recentes embaixo, a galeria que carrega
// ao chegar no fim, a região que segura o próprio erro e o fluxo de eventos que acompanha o que chega. O "servidor" é de
// mentira (uma espera curta), e o resto é a peça de verdade. O código de cada exemplo mora na página dele (`_starters.mjs`).
import {Component, createElement as h, useState} from "react";
import {Button, Cluster, DataState, EventStream, Gallery, MessageList, Stack, Switch, Text} from "../../../packages/react/dist/index.js";

const largo = {width: "min(var(--demo-limite, 30rem),100%)"};
const caixa = (rotulo, altura, ...filhos) => h("div", {role: "region", "aria-label": rotulo, tabIndex: 0,
  style: {blockSize: altura, overflow: "auto"}}, ...filhos);
const espera = (ms, fazer) => setTimeout(fazer, ms);

// ── MessageList: a janela que desliza ───────────────────────────────────────────────────────────────────────────────────
// Uma conversa de 60 mensagens. O app guarda no máximo 30 na tela: abre nas 20 mais recentes; subindo, carrega as antigas
// de 10 em 10 e, passando de 30, solta as mais novas embaixo — que voltam quando se desce até o fim.
const TOTAL = 60, PASSO = 10, JANELA = 30;
const AUTORES = ["Analyst", "You"];
const mensagem = (n) => ({id: String(n), author: AUTORES[n % 2], direction: n % 2 ? "outgoing" : "incoming",
  avatar: n % 2 ? undefined : {fallback: "AN"}, time: `${String(8 + Math.floor(n / 12)).padStart(2, "0")}:${String((n * 5) % 60).padStart(2, "0")}`,
  body: `Message ${n} of ${TOTAL}.`});
const faixa = (de, ate) => Array.from({length: ate - de + 1}, (_, i) => mensagem(de + i));
export function ConversaLonga() {
  const [range, setRange] = useState([TOTAL - 19, TOTAL]);
  const [loadingBefore, setLoadingBefore] = useState(false);
  const [loadingAfter, setLoadingAfter] = useState(false);
  const [first, last] = range;
  const antigas = () => { setLoadingBefore(true); espera(700, () => {
    setRange(([de, ate]) => { const novo = Math.max(1, de - PASSO); return [novo, Math.min(ate, novo + JANELA - 1)]; });
    setLoadingBefore(false); }); };
  const recentes = () => { setLoadingAfter(true); espera(700, () => {
    setRange(([de, ate]) => { const novo = Math.min(TOTAL, ate + PASSO); return [Math.max(de, novo - JANELA + 1), novo]; });
    setLoadingAfter(false); }); };
  return h(Stack, {gap: "normal", style: largo},
    caixa("Long conversation", "20rem", h(MessageList, {label: "Long conversation", messages: faixa(first, last),
      hasMoreBefore: first > 1, loadingBefore, onReachStart: antigas,
      hasMoreAfter: last < TOTAL, loadingAfter, onReachEnd: recentes})),
    h(Text, {color: "muted", "aria-live": "polite"}, `On screen: messages ${first} to ${last} of ${TOTAL}.`));
}

// ── Gallery: a próxima leva ao chegar no fim ────────────────────────────────────────────────────────────────────────────
const TONS = ["#3f3f46", "#52525b", "#27272a", "#71717a"];
const foto = (n) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="${TONS[n % 4]}"/>`
  + `<text x="100" y="112" font-family="sans-serif" font-size="28" fill="#fafafa" text-anchor="middle">${n}</text></svg>`);
const FOTOS = Array.from({length: 24}, (_, i) => ({id: `p${i + 1}`, src: foto(i + 1), alt: `Photo ${i + 1}`}));
export function GaleriaQueCarrega() {
  const [shown, setShown] = useState(8);
  const [loading, setLoading] = useState(false);
  const mais = () => { setLoading(true); espera(700, () => { setShown((n) => Math.min(FOTOS.length, n + 8)); setLoading(false); }); };
  return h(Stack, {gap: "normal", style: {width: "min(100%, calc(var(--gallery-min, 8rem) * 4 + var(--space-3) * 3))"}},
    caixa("Album, scrolls inside", "18rem", h(Gallery, {label: "Album", items: FOTOS.slice(0, shown),
      hasMore: shown < FOTOS.length, loading, onReachEnd: mais})),
    h(Text, {color: "muted", "aria-live": "polite"}, `${shown} of ${FOTOS.length} photos loaded.`));
}

// ── DataState: a região que segura o próprio erro ───────────────────────────────────────────────────────────────────────
// O cartão da receita quebra quando o servidor manda um número que não é número. Com `catchErrors`, só a região vira a cara
// de erro, com "Try again"; sem ele, o erro sobe até a barreira do app — aqui, o painel inteiro some.
function Receita({data}) {
  return h(Text, {type: "h4"}, `Revenue: $${data.revenue.toFixed(2)}`);
}
class BarreiraDoApp extends Component {
  constructor(props) { super(props); this.state = {quebrou: false}; }
  static getDerivedStateFromError() { return {quebrou: true}; }
  componentDidCatch() {}
  render() {
    if (!this.state.quebrou) return this.props.children;
    return h(Stack, {gap: "tight", role: "alert"},
      h(Text, {tone: "danger"}, "The whole dashboard broke: the error went up to the app."),
      h("div", null, h(Button, {size: "sm", onPress: () => { this.props.onReset(); this.setState({quebrou: false}); }}, "Reload the dashboard")));
  }
}
export function PainelQueAguenta() {
  const [data, setData] = useState({revenue: 1280.5});
  const [protect, setProtect] = useState(true);
  const [geracao, setGeracao] = useState(0);
  const bom = () => setData({revenue: 1280.5 + Math.round(Math.random() * 500)});
  return h(Stack, {gap: "normal", style: largo},
    h(BarreiraDoApp, {key: `${geracao}-${protect}`, onReset: () => { bom(); setGeracao((g) => g + 1); }},
      h(Stack, {gap: "normal"},
        h(Text, {color: "muted"}, "Dashboard"),
        h(DataState, {catchErrors: protect}, h(Receita, {data})),
        h(Text, {color: "muted"}, "Orders today: 42"))),
    h(Cluster, null,
      h(Button, {variant: "secondary", onPress: () => setData({revenue: "n/a"})}, "Send broken data"),
      h(Button, {variant: "secondary", onPress: bom}, "Send good data")),
    h(Switch, {label: "Catch errors in the revenue card", checked: protect, onCheckedChange: setProtect}));
}

// ── EventStream: acompanhar o que chega ─────────────────────────────────────────────────────────────────────────────────
const EVENTOS = [["Deploy started", "info"], ["Tests passed", "success"], ["Cache warmed", "success"],
  ["Disk at 80%", "warning"], ["Health check failed", "danger"], ["Health check recovered", "success"]];
export function EventosAoVivo() {
  const [events, setEvents] = useState(() => Array.from({length: 6}, (_, i) =>
    ({id: String(i + 1), title: EVENTOS[i % 6][0], severity: EVENTOS[i % 6][1], time: `10:0${i}`})));
  // Começa desligado: ligado na abertura, a peça rolaria a página até o exemplo antes de a pessoa chegar nele.
  const [following, setFollowing] = useState(false);
  const chega = () => setEvents((atual) => {
    const n = atual.length;
    return [...atual, {id: String(n + 1), title: EVENTOS[n % 6][0], severity: EVENTOS[n % 6][1], time: `10:${String(n).padStart(2, "0")}`}];
  });
  return h(Stack, {gap: "normal", style: largo},
    caixa("Event history", "14rem", h(EventStream, {label: "Deploy events", events, follow: following})),
    h(Cluster, null,
      h(Button, {variant: "secondary", onPress: chega}, "An event arrives"),
      h(Switch, {label: "Follow new events", checked: following, onCheckedChange: setFollowing})));
}
