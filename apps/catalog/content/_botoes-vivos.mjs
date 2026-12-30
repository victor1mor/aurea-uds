// OS BOTÕES QUE FUNCIONAM (auditoria Codex, lote C, grupo W2 — 11/12/2026).
//
// A regra do Victor de 09/12/2026: o exemplo do site funciona como num app — nada parado, nenhum botão solto. Aqui moram
// as peças vivas dos exemplos novos do `Button`, do `ButtonGroup`, do `IconButton` e do `ToolbarButton`: o link que abre
// onde diz (`target`), o que baixa (`download`), o que cresce na fileira (`grow`, `fullWidth`), o ocupado (`loading`,
// `loadingText`), a largura que fica (`keepWidth`), o ligado (`pressed`) e os acabamentos (`glow`, `ring`, `quiet`). O
// código de cada exemplo mora na página dele, ao lado da peça, e diz o mesmo que ela faz.
import {createElement as h, useEffect, useState} from "react";
import {Button, ButtonGroup, IconButton, Toolbar, ToolbarButton, ToolbarSeparator, Tooltip, Switch, Stack, Cluster,
  Text, Card} from "../../../packages/react/dist/index.js";

// ── O LEITOR: um relatório de três páginas dentro da moldura do exemplo ─────────────────────────────────────────────────
// A página sai do endereço da moldura (`?page=2`): o link `_self` troca a página AQUI dentro; `_blank` abre o leitor numa
// aba nova; `_parent` e `_top` o abrem no lugar da página de documentação (com uma moldura só, os dois dão no mesmo).
// O arquivo baixado é o `llms.txt` do site (a documentação em texto): com `download`, o navegador salva; sem, abre.
const PAGINAS = ["Sales grew 12% in the quarter.", "Three new stores opened in the south.", "Next quarter: the online shop."];
function usePagina() {
  const [pagina, setPagina] = useState(1);
  useEffect(() => {
    const n = Number(new URLSearchParams(location.search).get("page"));
    if (n >= 1 && n <= PAGINAS.length) setPagina(n);
  }, []);
  return pagina;
}
export const ARQUIVO = "../llms.txt";
export const DESCRICAO_DO_LEITOR = "A report in a frame of its own, like a widget inside a page. target says where the "
  + "link opens: _self here in the frame, _blank in a new tab, _parent and _top in place of this documentation page (with "
  + "one frame the two do the same; they differ only when frames are nested). download saves the file instead of opening "
  + "it: turn the switch off and the same link opens it in a new tab.";

function Leitor({links}) {
  const pagina = usePagina();
  const [save, setSave] = useState(true);
  const next = `?page=${(pagina % PAGINAS.length) + 1}`;
  return h(Stack, {gap: "normal", style: {padding: "var(--space-5)"}},
    h(Text, {type: "h5"}, `Quarterly report — page ${pagina} of ${PAGINAS.length}`),
    h(Text, null, PAGINAS[pagina - 1]),
    links({next, save}),
    h(Switch, {label: "Save the file instead of opening it", checked: save, onCheckedChange: setSave}));
}

export const LeitorDeBotoes = () => h(Leitor, {links: ({next, save}) => h(Cluster, null,
  h(Button, {href: next, target: "_self", trailingIcon: "caret-right"}, "Next page"),
  h(Button, {variant: "tertiary", href: next, target: "_blank", trailingIcon: "arrow-square-out"}, "In a new tab"),
  h(Button, {variant: "tertiary", href: next, target: "_parent"}, "On the page around"),
  h(Button, {variant: "tertiary", href: next, target: "_top"}, "In the whole window"),
  h(Button, {variant: "tertiary", href: ARQUIVO, target: "_blank", download: save, leadingIcon: "download-simple"}, "The docs as text"))});

const comDica = (texto, botao) => h(Tooltip, {key: texto, content: texto}, botao);
export const LeitorDeIcones = () => h(Leitor, {links: ({next, save}) => h(Cluster, null,
  comDica("Next page", h(IconButton, {href: next, target: "_self", icon: "caret-right", label: "Next page"})),
  comDica("In a new tab", h(IconButton, {href: next, target: "_blank", icon: "arrow-square-out", label: "In a new tab"})),
  comDica("On the page around", h(IconButton, {href: next, target: "_parent", icon: "arrow-up-left", label: "On the page around"})),
  comDica("In the whole window", h(IconButton, {href: next, target: "_top", icon: "arrows-out", label: "In the whole window"})),
  comDica("The docs as text", h(IconButton, {href: ARQUIVO, target: "_blank", download: save, icon: "download-simple",
    label: "The docs as text"})))});

export const LeitorDaBarra = () => h(Leitor, {links: ({next, save}) => h(Toolbar, {label: "Report"},
  h(ToolbarButton, {href: next, target: "_self"}, "Next page"),
  h(ToolbarButton, {href: next, target: "_blank"}, "New tab"),
  h(ToolbarButton, {href: next, target: "_parent"}, "Page around"),
  h(ToolbarButton, {href: next, target: "_top"}, "Whole window"),
  h(ToolbarSeparator),
  h(ToolbarButton, {href: ARQUIVO, target: "_blank", download: save, leadingIcon: "download-simple"}, "Docs as text"))});

// ── O Button que cresce: as duas respostas de uma pergunta dividem a fileira ────────────────────────────────────────────
export function DescartarRascunho() {
  const [answer, setAnswer] = useState("");
  return h(Card, {style: {width: "100%", maxWidth: "24rem"}},
    h(Stack, {gap: "normal"},
      h(Text, {type: "h6"}, "Discard the draft?"),
      h(Text, {color: "muted"}, answer || "The changes since 10:40 will be lost."),
      h(Cluster, null,
        h(Button, {grow: true, onPress: () => setAnswer("Kept. Keep writing.")}, "Keep editing"),
        h(Button, {grow: true, variant: "danger", onPress: () => setAnswer("Discarded.")}, "Discard"))));
}

// ── Os padrões de período: o escolhido é o principal, os outros ficam neutros (item 47) ─────────────────────────────────
export function PeriodoEscolhido() {
  const [range, setRange] = useState("Day");
  return h(ButtonGroup, {label: "Range", variant: "tertiary"}, ...["Day", "Week", "Month"].map((p) =>
    h(Button, {key: p, variant: range === p ? "primary" : "tertiary", "aria-pressed": range === p, onPress: () => setRange(p)}, p)));
}
export const CODIGO_DO_PERIODO = `const [range, setRange] = useState("Day");

<ButtonGroup label="Range" variant="tertiary">
  {["Day", "Week", "Month"].map((p) => (
    <Button key={p} variant={range === p ? "primary" : "tertiary"} aria-pressed={range === p} onPress={() => setRange(p)}>
      {p}
    </Button>
  ))}
</ButtonGroup>`;

// ── O ButtonGroup que enche o cartão: anterior, hoje, seguinte ─────────────────────────────────────────────────────────
const nomeDoDia = (d) => d === 0 ? "Today" : d > 0 ? `Today + ${d}` : `Today − ${-d}`;
export function PaginadorDeDias() {
  const [day, setDay] = useState(0);
  const [wide, setWide] = useState(true);
  return h(Card, {style: {width: "100%", maxWidth: "26rem"}},
    h(Stack, {gap: "normal"},
      h(Text, {type: "h6", "aria-live": "polite"}, nomeDoDia(day)),
      h(ButtonGroup, {label: "Day", variant: "tertiary", fullWidth: wide},
        h(Button, {leadingIcon: "caret-left", onPress: () => setDay(day - 1)}, "Previous"),
        h(Button, {onPress: () => setDay(0)}, "Today"),
        h(Button, {trailingIcon: "caret-right", onPress: () => setDay(day + 1)}, "Next")),
      h(Switch, {label: "Fill the width", checked: wide, onCheckedChange: setWide})));
}

// ── O IconButton largo: a fileira de anexos de uma conversa no celular, e o enviar de ponta a ponta ─────────────────────
export function BarraDeAnexos() {
  const [last, setLast] = useState("Nothing attached yet.");
  return h(Card, {style: {width: "100%", maxWidth: "22rem"}},
    h(Stack, {gap: "normal"},
      h(Text, {color: "muted", "aria-live": "polite"}, last),
      h(Cluster, null,
        h(IconButton, {grow: true, variant: "secondary", icon: "camera", label: "Take a photo", onPress: () => setLast("Camera opened.")}),
        h(IconButton, {grow: true, variant: "secondary", icon: "image", label: "Pick an image", onPress: () => setLast("Gallery opened.")}),
        h(IconButton, {grow: true, variant: "secondary", icon: "microphone", label: "Record audio", onPress: () => setLast("Recording…")})),
      h(IconButton, {fullWidth: true, variant: "primary", icon: "paper-plane-tilt", label: "Send", onPress: () => setLast("Sent.")})));
}

// ── Os acabamentos numa área inteira, com o botão que sai deles (o `glow={false}` e o `ring={false}`), e o quieto ───────
export function AcabamentosDosIcones() {
  const [glow, setGlow] = useState(true);
  const [ring, setRing] = useState(true);
  const [last, setLast] = useState("Nothing pressed yet.");
  const apertar = (nome) => () => setLast(`Pressed: ${nome}.`);
  return h(Stack, {gap: "normal", style: {alignItems: "center"}},
    h(Cluster, {"data-glow": String(glow), "data-ring": String(ring)},
      h(IconButton, {variant: "primary", icon: "plus", label: "Add", onPress: apertar("Add")}),
      h(IconButton, {appearance: "soft", tone: "brand", icon: "star", label: "Favorite", onPress: apertar("Favorite")}),
      h(IconButton, {appearance: "soft", tone: "brand", ring: false, icon: "bell", label: "Alerts", onPress: apertar("Alerts")}),
      h(IconButton, {variant: "primary", glow: false, icon: "check", label: "Done", onPress: apertar("Done")}),
      h(IconButton, {quiet: true, icon: "gear", label: "Settings", onPress: apertar("Settings")})),
    h(Text, {color: "muted", "aria-live": "polite"}, last),
    h(Cluster, null,
      h(Switch, {label: "Glow in the area", checked: glow, onCheckedChange: setGlow}),
      h(Switch, {label: "Ring in the area", checked: ring, onCheckedChange: setRing})));
}

// ── O ToolbarButton num editor: ligar e desligar, salvar ocupado, enviar com a largura que fica ─────────────────────────
export function BarraDoEditor() {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const save = () => { setSaving(true); setTimeout(() => setSaving(false), 1600); };
  const send = () => { setSent(true); setTimeout(() => setSent(false), 2400); };
  const copy = () => { setCopied(true); setTimeout(() => setCopied(false), 2400); };
  // Dois botões, um com `keepWidth` e outro sem, e não uma chave: desligar o `keepWidth` com o app rodando não solta a
  // largura que ele guardou (o achado do grupo W2, levado ao Victor). Lado a lado, cada um mostra o seu jeito.
  return h(Stack, {gap: "normal"},
    h(Toolbar, {label: "Editor"},
      h(ToolbarButton, {pressed: bold, onPress: () => setBold(!bold)}, "Bold"),
      h(ToolbarButton, {pressed: italic, onPress: () => setItalic(!italic)}, "Italic"),
      h(ToolbarSeparator),
      h(ToolbarButton, {loading: saving, loadingText: false, leadingIcon: "floppy-disk", onPress: save}, "Save"),
      h(ToolbarButton, {variant: "primary", keepWidth: true, onPress: send}, sent ? "Sent" : "Send to review"),
      h(ToolbarButton, {appearance: "soft", keepWidth: false, onPress: copy}, copied ? "Copied" : "Copy the link")),
    h(Text, {style: {fontWeight: bold ? 700 : 400, fontStyle: italic ? "italic" : "normal"}}, "The quarterly report is ready."));
}

// ── O ToolbarButton que cresce e o de ponta a ponta: a barra de uma lista num painel estreito ──────────────────────────
const FRUTAS = ["Apples", "Pears", "Plums", "Figs"];
export function BarraDaLista() {
  const [items, setItems] = useState(["Apples"]);
  const [saved, setSaved] = useState(false);
  const mudar = (lista) => { setItems(lista); setSaved(false); };
  return h(Card, {style: {width: "100%", maxWidth: "22rem"}},
    h(Stack, {gap: "normal"},
      h(Toolbar, {label: "List"},
        h(ToolbarButton, {grow: true, leadingIcon: "plus", onPress: () => mudar(FRUTAS.slice(0, items.length + 1))}, "Add"),
        h(ToolbarButton, {grow: true, leadingIcon: "trash", onPress: () => mudar(items.slice(0, -1))}, "Remove")),
      h(Text, {"aria-live": "polite"}, items.length ? items.join(", ") : "The list is empty."),
      h(Toolbar, {label: "Save"},
        h(ToolbarButton, {fullWidth: true, variant: "primary", onPress: () => setSaved(true)}, saved ? "Saved" : "Save the list"))));
}

// ── Os acabamentos e o quieto do ToolbarButton, por chave ───────────────────────────────────────────────────────────────
export function AcabamentosDaBarra() {
  const [glow, setGlow] = useState(true);
  const [ring, setRing] = useState(true);
  const [quiet, setQuiet] = useState(false);
  const [last, setLast] = useState("Nothing pressed yet.");
  return h(Stack, {gap: "normal", style: {alignItems: "center"}},
    h(Toolbar, {label: "Finishes"},
      h(ToolbarButton, {variant: "primary", glow, onPress: () => setLast("Published.")}, "Publish"),
      h(ToolbarButton, {appearance: "soft", tone: "brand", ring, onPress: () => setLast("Shared.")}, "Share"),
      h(ToolbarButton, {quiet, leadingIcon: "gear", onPress: () => setLast("Settings opened.")}, "Settings")),
    h(Text, {color: "muted", "aria-live": "polite"}, last),
    h(Cluster, null,
      h(Switch, {label: "glow", checked: glow, onCheckedChange: setGlow}),
      h(Switch, {label: "ring", checked: ring, onCheckedChange: setRing}),
      h(Switch, {label: "quiet", checked: quiet, onCheckedChange: setQuiet})));
}
