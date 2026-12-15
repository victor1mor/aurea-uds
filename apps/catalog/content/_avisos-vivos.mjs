// O CONTEÚDO, OS AVISOS E A NAVEGAÇÃO QUE FUNCIONAM (auditoria Codex, lote C2, grupo W8 — 11/12/2026).
//
// A regra do Victor de 09/12/2026: o exemplo do site funciona como num app. Aqui moram as peças vivas dos exemplos novos do
// grupo W8: o sino que esvazia, a faixa de anúncios sem os botões, o carrossel sem setas nem pontos, a busca rápida sem a
// linha das teclas, a janela que não fecha no meio de uma exportação, o vídeo que não começa sozinho, a barra de menus que
// deixa a página usável, o envio com a porcentagem, a busca com a rodinha decorativa e as abas que param nas pontas. O
// código de cada exemplo mora na página dele.
import {createElement as h, Fragment, useEffect, useRef, useState} from "react";
import {Badge, Banner, Button, Card, Carousel, Chip, Cluster, CommandPalette, Dialog, IconButton, Input, MediaEmbed, Menubar,
  Progress, Spinner, Stack, Switch, Tabs, Text, Textarea} from "../../../packages/react/dist/index.js";

const largo = {width: "min(var(--demo-limite, 30rem),100%)"};
const espera = (ms, fazer) => setTimeout(fazer, ms);

// ── Badge: o sino que esvazia, e o "não perturbe" que esconde o número sem tirar o sino do lugar ─────────────────────────
export function SinoDeAvisos() {
  const [unread, setUnread] = useState(3);
  const [zero, setZero] = useState(false);
  const [quiet, setQuiet] = useState(false);
  // Cada fila no meio da caixa, o sino sozinho na de cima (a bancada de 15/12/2026): na mesma fila do texto, centralizada,
  // o sino andaria quando o texto muda de tamanho; alinhada à esquerda, a peça ficava 12 fora do centro da caixa.
  return h(Stack, {gap: "normal", align: "center", style: largo},
    h(Badge, {anchor: "top-end", count: unread, max: 99, showZero: zero, invisible: quiet},
      h(IconButton, {icon: "bell", variant: "secondary", label: `Notifications, ${unread} unread`,
        onPress: () => setUnread(0)})),
    h(Text, {color: "muted", "aria-live": "polite", style: {textAlign: "center"}}, unread ? `${unread} unread. Press the bell to read them.` : "All read."),
    h(Cluster, {justify: "center"},
      h(Button, {variant: "secondary", size: "sm", onPress: () => setUnread((n) => n + 1)}, "A notification arrives"),
      h(Switch, {label: "Show zero", checked: zero, onCheckedChange: setZero}),
      h(Switch, {label: "Do not disturb", checked: quiet, onCheckedChange: setQuiet})));
}

// ── Chip: os pedidos que contam, mostram o zero e escondem o número (a revalidação da Codex da 0.115.0, 12/12/2026) ──────────
// O `showZero` e o `invisible` só valem para o chip PRESO (`anchor`): é o número no canto de outra coisa.
export function PedidosComChip() {
  const [itens, setItens] = useState(2);
  const [zero, setZero] = useState(false);
  const [escondido, setEscondido] = useState(false);
  // No centro da caixa (a prova `moldura-da-previa`): a peça e os controles na largura deles.
  return h(Stack, {gap: "normal", align: "center", style: largo},
    h(Cluster, {gap: "loose"},
      h(Chip, {anchor: "top-end", count: itens, showZero: zero, invisible: escondido, tone: "primary", emphasis: "solid"},
        h(IconButton, {icon: "package", variant: "secondary", label: `Orders, ${itens} to ship`})),
      h(Text, {color: "muted", "aria-live": "polite"}, itens ? `${itens} to ship.` : "Nothing to ship.")),
    h(Cluster, {justify: "center"},
      h(Button, {variant: "secondary", size: "sm", onPress: () => setItens((n) => n + 1)}, "An order arrives"),
      h(Button, {variant: "secondary", size: "sm", onPress: () => setItens(0)}, "Ship them all"),
      h(Switch, {label: "Show zero", checked: zero, onCheckedChange: setZero}),
      h(Switch, {label: "Hide the count", checked: escondido, onCheckedChange: setEscondido})));
}

// ── Banner: a faixa de anúncios sem os botões de anterior, pausa e próximo ───────────────────────────────────────────────
const ANUNCIOS = ["Free shipping on orders over $50.", "New: pay in three instalments.", "Support is open until 10 pm."];
export function FaixaSemControles() {
  const [withControls, setWithControls] = useState(false);
  return h(Stack, {gap: "normal", style: largo},
    h(Banner, {variant: "info", icon: "megaphone", messages: ANUNCIOS, interval: 4000, controls: withControls}),
    h(Switch, {label: "Previous, pause and next", checked: withControls, onCheckedChange: setWithControls}));
}

// ── Carousel: sem setas, sem pontos, e a rotação ──────────────────────────────────────────────────────────────────────────
const SLIDES = ["Front", "Back", "In use", "Packaging"];
export function CarrosselSozinho() {
  const [arrows, setArrows] = useState(false);
  const [dots, setDots] = useState(false);
  const [rotating, setRotating] = useState(false);
  return h(Stack, {gap: "normal", style: largo},
    h(Carousel, {label: "Product photos, swipe", controls: arrows, indicators: dots, autoplay: rotating},
      ...SLIDES.map((t, i) => h(Card, {key: t}, h(Stack, {gap: "tight"}, h("strong", null, t), h(Text, {color: "muted"}, `Photo ${i + 1}`))))),
    h(Cluster, null,
      h(Switch, {label: "Arrows", checked: arrows, onCheckedChange: setArrows}),
      h(Switch, {label: "Dots", checked: dots, onCheckedChange: setDots}),
      h(Switch, {label: "Rotate", checked: rotating, onCheckedChange: setRotating})));
}

// ── CommandPalette: sem a linha que ensina as teclas ─────────────────────────────────────────────────────────────────────
export function PaletaSemDica() {
  const [open, setOpen] = useState(false);
  const [hints, setHints] = useState(false);
  const [ran, setRan] = useState("");
  const rodar = (o) => () => { setOpen(false); setRan(`Ran: ${o}.`); };
  // No centro da caixa, como as outras paletas da página (a prova da peça no centro, 12/12/2026).
  return h(Stack, {gap: "normal", align: "center", style: largo},
    h(Cluster, null,
      h(Button, {leadingIcon: "magnifying-glass", onPress: () => setOpen(true)}, "Search"),
      h(Switch, {label: "Teach the keys", checked: hints, onCheckedChange: setHints})),
    h(Text, {color: "muted", "aria-live": "polite"}, ran || "Nothing run yet."),
    h(CommandPalette, {open, onClose: () => setOpen(false), shortcuts: hints, items: [
      {id: "new", label: "New document", icon: "file-text", run: rodar("New document")},
      {id: "share", label: "Share", icon: "share-network", run: rodar("Share")},
      {id: "theme", label: "Toggle theme", icon: "moon", run: rodar("Toggle theme")}]}));
}

// ── Dialog: não fecha no meio da exportação ───────────────────────────────────────────────────────────────────────────────
export function JanelaQueSegura() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(0);
  const [running, setRunning] = useState(false);
  const relogio = useRef(null);
  useEffect(() => () => clearInterval(relogio.current), []);
  const exportar = () => {
    setRunning(true); setDone(0);
    relogio.current = setInterval(() => setDone((d) => {
      if (d >= 100) { clearInterval(relogio.current); setRunning(false); return 100; }
      return d + 10;
    }), 300);
  };
  const fechar = () => { setOpen(false); setDone(0); };
  return h(Fragment, null,
    h(Button, {onPress: () => setOpen(true)}, "Export the report"),
    h(Dialog, {open, onClose: fechar, title: "Export the report", icon: "download-simple", dismissible: !running,
      footer: h(Fragment, null,
        h(Button, {variant: "tertiary", disabled: running, onPress: fechar}, done === 100 ? "Close" : "Cancel"),
        done === 100 ? null : h(Button, {variant: "primary", loading: running, onPress: exportar}, "Start the export"))},
      h(Stack, {gap: "normal"},
        h(Text, null, running ? "Exporting. The window stays open until it ends: Escape, a click outside and the X wait."
          : done === 100 ? "The report is ready." : "A PDF of the last 30 days."),
        h(Progress, {value: done, label: "Export", showValue: true}))));
}

// ── MediaEmbed: o vídeo que abre parado ───────────────────────────────────────────────────────────────────────────────────
const CAPA = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#27272a"/>'
  + '<path d="M0 180 L90 90 L150 140 L220 60 L320 160 L320 180 Z" fill="#52525b"/><circle cx="262" cy="42" r="16" fill="#a1a1aa"/></svg>');
export function VideoParado() {
  const [playAtOnce, setPlayAtOnce] = useState(false);
  const [address, setAddress] = useState("");
  const caixa = useRef(null);
  // Depois do clique na capa, lê o endereço que o player recebeu — é ali que o `autoplay` aparece.
  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof MutationObserver === "undefined") return;
    const ler = () => setAddress(el.querySelector("iframe")?.getAttribute("src") ?? "");
    const obs = new MutationObserver(ler);
    obs.observe(el, {subtree: true, childList: true, attributes: true, attributeFilter: ["src"]});
    return () => obs.disconnect();
  }, [playAtOnce]);
  return h(Stack, {gap: "normal", style: largo},
    h("div", {ref: caixa, key: String(playAtOnce)},
      h(MediaEmbed, {src: "https://www.youtube.com/embed/VIDEO_ID", title: "Product tour", poster: CAPA,
        href: "https://www.youtube.com/watch?v=VIDEO_ID", autoplay: playAtOnce})),
    h(Switch, {label: "Start playing after the click", checked: playAtOnce, onCheckedChange: (v) => { setPlayAtOnce(v); setAddress(""); }}),
    h(Text, {color: "muted", "aria-live": "polite"}, address ? `The player opened: ${address}` : "Press the cover to open the player."));
}

// ── Menubar: a barra que deixa a página usável e não dá a volta ───────────────────────────────────────────────────────────
export function BarraDeMenus() {
  const [text, setText] = useState("Meeting notes");
  const [last, setLast] = useState("Nothing chosen yet.");
  const acao = (nome, fazer) => ({label: nome, onPress: () => { fazer?.(); setLast(`${nome}.`); }});
  return h(Stack, {gap: "normal", style: largo},
    h(Menubar, {label: "Editor", modal: false, loopFocus: false, menus: [
      {label: "File", items: [acao("New", () => setText("")), acao("Duplicate", () => setText((t) => `${t}\n${t}`))]},
      {label: "Edit", items: [acao("Uppercase", () => setText((t) => t.toUpperCase())), acao("Lowercase", () => setText((t) => t.toLowerCase()))]},
      {label: "Insert", items: [acao("Date", () => setText((t) => `${t}\n11 Dec 2026`)), acao("Signature", () => setText((t) => `${t}\n— Kate`))]}]}),
    h(Textarea, {"aria-label": "Document", value: text, onChange: (e) => setText(e.target.value), rows: 4}),
    h(Text, {color: "muted", "aria-live": "polite"}, last));
}

// ── Progress: o envio com a porcentagem à vista ───────────────────────────────────────────────────────────────────────────
export function EnvioComPorcentagem() {
  const [value, setValue] = useState(0);
  const [running, setRunning] = useState(false);
  const relogio = useRef(null);
  useEffect(() => () => clearInterval(relogio.current), []);
  const enviar = () => {
    setRunning(true); setValue(0);
    relogio.current = setInterval(() => setValue((v) => {
      if (v >= 100) { clearInterval(relogio.current); setRunning(false); return 100; }
      return Math.min(100, v + 8);
    }), 250);
  };
  return h(Stack, {gap: "normal", style: largo},
    h(Progress, {value, label: "Uploading photos.zip", showValue: true}),
    h("div", null, h(Button, {variant: "primary", loading: running, onPress: enviar}, value === 100 ? "Upload again" : "Upload")));
}

// ── Spinner: a rodinha que só enfeita, porque o texto ao lado já diz a espera ─────────────────────────────────────────────
const CIDADES = ["Lisbon", "London", "Lima", "Lyon", "Porto", "Paris", "Prague", "Oslo", "Osaka"];
export function BuscaQueEspera() {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState(CIDADES);
  const relogio = useRef(null);
  const buscar = (q) => {
    setQuery(q); setBusy(true); clearTimeout(relogio.current);
    relogio.current = espera(600, () => { setFound(CIDADES.filter((c) => c.toLowerCase().includes(q.trim().toLowerCase()))); setBusy(false); });
  };
  useEffect(() => () => clearTimeout(relogio.current), []);
  return h(Stack, {gap: "normal", style: largo},
    h(Input, {"aria-label": "City", placeholder: "Search a city…", value: query, onChange: (e) => buscar(e.target.value)}),
    h(Cluster, {gap: "tight", "aria-live": "polite"},
      busy ? h(Spinner, {decorative: true, size: "sm"}) : null,
      h(Text, {color: "muted"}, busy ? "Searching…" : `${found.length} cities: ${found.join(", ") || "none"}.`)));
}

// ── Tabs: as setas param na primeira e na última ──────────────────────────────────────────────────────────────────────────
const PASSOS = [
  {id: "account", label: "Account", content: "Your name and email."},
  {id: "billing", label: "Billing", content: "The card and the address on the invoice."},
  {id: "review", label: "Review", content: "Everything above, to confirm."},
];
export function AbasSemVolta() {
  const [tab, setTab] = useState("account");
  const [wrap, setWrap] = useState(false);
  return h(Stack, {gap: "normal", style: largo},
    h(Tabs, {label: "Sign-up steps", value: tab, onChange: setTab, tabs: PASSOS, loopFocus: wrap}),
    h(Switch, {label: "Wrap around at the ends", checked: wrap, onCheckedChange: setWrap}));
}
