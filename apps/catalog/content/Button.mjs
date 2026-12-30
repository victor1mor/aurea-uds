// PADRÃO do arquivo de conteúdo do catálogo (molde de referência — 24/07/2026).
//
// Um arquivo por componente, em apps/catalog/content/<Name>.mjs. O registry dá os DADOS
// curtos (categoria, tokens, a11y, plataformas, props); ESTE arquivo dá o conteúdo RICO que
// o modelo de referência pede: descrição longa, instalação, features e vários exemplos.
//
// Cada exemplo traz `code` (o que o consumidor escreveria — vai no painel Code) e `render`
// (o elemento de verdade — vai no painel Preview). Os dois andam juntos: o Preview é
// dogfooded (componente Aurea real), o Code é o texto que o gera. Mantê-los em sincronia
// é do autor (padrão das referências). Componente interativo: `render` pode ser null (só Code).
//
// Button é o EXEMPLAR (AUREA.md, regra do exemplar): o rigor daqui é o piso dos outros —
// API na ficha, um exemplo por recurso, nada prometido na Features que não tenha exemplo.
import {createElement as h, useState} from "react";
import {Button, IconButton} from "../../../packages/react/dist/index.js";
// Auditoria Codex, lote C, grupo W2 (11/12/2026): o link que abre onde diz e o botão que cresce, funcionando.
import {LeitorDeBotoes, DescartarRascunho, DESCRICAO_DO_LEITOR} from "./_botoes-vivos.mjs";

const row = {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-2)"};

// O botão que se transforma (o lote 124): Publish → Publishing → Published, com a seta, a rodinha e o visto.
function Publicar() {
  const [e, setE] = useState("idle");
  const clicar = () => {
    if (e !== "idle") return;
    setE("busy"); setTimeout(() => { setE("done"); setTimeout(() => setE("idle"), 2400); }, 1700);
  };
  return h(Button, {loading: e === "busy", leadingIcon: e === "done" ? "check" : undefined,
    trailingIcon: e === "idle" ? "arrow-right" : undefined, onPress: clicar},
    e === "idle" ? "Publish" : e === "busy" ? "Publishing" : "Published");
}
// O botão que guarda a largura (o lote 152): Subscribe → Done, e a largura fica; volta sozinho para o exemplo.
function Assinar() {
  const [feito, setFeito] = useState(false);
  return h("div", {style: {display: "flex", gap: "var(--space-2)", alignItems: "center", width: "min(24rem, 100%)"}},
    h("input", {className: "input", "aria-label": "Email", defaultValue: "me@example.com", style: {flex: 1, minWidth: 0}}),
    h(Button, {variant: "primary", keepWidth: true, onPress: () => { setFeito(true); setTimeout(() => setFeito(false), 2400); }}, feito ? "Done" : "Subscribe"));
}
// Segurar para confirmar (o lote 124): o vermelho enche; no fim, "Deleted", e volta sozinho para o exemplo.
function Segurar() {
  const [feito, setFeito] = useState(false);
  return h(Button, {variant: "danger-soft", leadingIcon: feito ? "check" : "trash", holdConfirmed: feito,
    onHoldConfirm: () => { setFeito(true); setTimeout(() => setFeito(false), 2600); }}, feito ? "Deleted" : "Hold to delete");
}
// O texto do ocupado (o lote 149): "Saving…" no lugar do texto, ou o círculo só com a rodinha.
function Ocupado({texto, children, ...resto}) {
  const [busy, setBusy] = useState(false);
  return h(Button, {...resto, loading: busy, loadingText: texto,
    onPress: () => { if (busy) return; setBusy(true); setTimeout(() => setBusy(false), 1800); }}, children);
}
const loose = {...row, gap: "var(--space-5)"};

export default {
  description:
    "Buttons trigger an action or navigate. Keep one primary button per view so the main " +
    "action is unmistakable; everything else recedes to secondary, outline, ghost or link.",

  install: 'import {Button} from "@aurea-uds/react";',

  features: [
    "Variants over two axes — appearance (solid, outline, ghost, link) and tone (neutral, brand, destructive) — plus secondary, the neutral fill with the emphasis label (the brand color in the dark theme, the text color in the light one).",
    "Five sizes (xs / sm / md / lg / xl) from density tokens; the pill shape is invariant.",
    "type=\"button\" by default: a Cancel button inside a <form> never fires submit by accident.",
    "Loading shows a spinner and sets aria-busy; the label stays for context.",
    "With href it renders an anchor — same skin, link semantics. Disabled becomes aria-disabled.",
    "share opens the device's share sheet when the browser has one; otherwise it copies the link and says \"Link copied\" under the button, at the button's own size, and to the screen reader.",
    "Stretch with fullWidth, announce a shortcut with kbd. For a button that stays on, use Toggle.",
    "A label that changes morphs: only the changed letters rise in, and the width follows on a spring. onHoldConfirm turns it into hold to confirm.",
  ],

  examples: [
    {
      title: "Variants",
      description: "One primary action; the rest step back so hierarchy reads at a glance. Save is primary, edit is secondary, cancel is tertiary — the tertiary is also what a Button with no variant draws.",
      code: [
        '<Button variant="primary">Publish</Button>',
        '<Button variant="secondary">Edit</Button>',
        '<Button variant="tertiary">Cancel</Button>',
        '<Button variant="outline">Preview</Button>',
        '<Button variant="ghost">Skip</Button>',
        '<Button variant="danger">Delete</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {variant: "primary"}, "Publish"),
        h(Button, {variant: "secondary"}, "Edit"),
        h(Button, {variant: "tertiary"}, "Cancel"),
        h(Button, {variant: "outline"}, "Preview"),
        h(Button, {variant: "ghost"}, "Skip"),
        h(Button, {variant: "danger"}, "Delete")),
    },
    {
      title: "Sizes",
      description: "Five heights from density tokens. On a coarse pointer every size floors at 44px, so xs never becomes an impossible target.",
      code: [
        '<Button size="xs">Extra small</Button>',
        '<Button size="sm">Small</Button>',
        '<Button>Medium</Button>',
        '<Button size="lg">Large</Button>',
        '<Button size="xl">Extra large</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {size: "xs"}, "Extra small"),
        h(Button, {size: "sm"}, "Small"),
        h(Button, null, "Medium"),
        h(Button, {size: "lg"}, "Large"),
        h(Button, {size: "xl"}, "Extra large")),
    },
    {
      title: "Destructive hierarchy",
      description: "Deleting is not always the loudest action on the screen. Same tone, three weights.",
      code: [
        '<Button variant="danger">Delete</Button>',
        '<Button variant="danger-outline">Delete</Button>',
        '<Button variant="danger-ghost">Delete</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {variant: "danger"}, "Delete"),
        h(Button, {variant: "danger-outline"}, "Delete"),
        h(Button, {variant: "danger-ghost"}, "Delete")),
    },
    {
      title: "Soft",
      description: "The pale fill of the tone with the tone's letter. danger-soft is the "
        + "shortcut for the destructive one that should not shout.",
      code: [
        '<Button appearance="soft" tone="brand">Upgrade</Button>',
        '<Button appearance="soft" tone="success">Approve</Button>',
        '<Button variant="danger-soft">Remove</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {appearance: "soft", tone: "brand"}, "Upgrade"),
        h(Button, {appearance: "soft", tone: "success"}, "Approve"),
        h(Button, {variant: "danger-soft"}, "Remove")),
    },
    {
      title: "Quiet",
      description: "The muted letter, one step smaller: a secondary control that sits beside the main ones without "
        + "competing, like the Theme button at the top of this site.",
      code: '<Button size="sm" variant="ghost" quiet leadingIcon="paint-bucket">Theme</Button>',
      render: () => h("div", {style: row}, h(Button, {size: "sm", variant: "ghost", quiet: true, leadingIcon: "paint-bucket"}, "Theme")),
    },
    {
      title: "Finishes",
      description: "Two finishes the app chooses — nothing changes unless asked. glow puts a soft glow in the button's own "
        + "color under the primary button; ring draws the tone at 30% around a soft-filled button (soft and outline). "
        + "Focus is still the ring of every button.",
      code: [
        '<Button variant="primary" glow>Get started</Button>',
        '<Button appearance="soft" tone="brand" ring>Upgrade</Button>',
        '<Button appearance="soft" tone="success" ring>Approve</Button>',
        '<Button variant="danger-outline" ring>Remove</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {variant: "primary", glow: true}, "Get started"),
        h(Button, {appearance: "soft", tone: "brand", ring: true}, "Upgrade"),
        h(Button, {appearance: "soft", tone: "success", ring: true}, "Approve"),
        h(Button, {variant: "danger-outline", ring: true}, "Remove")),
    },
    {
      title: "Finishes for a whole area",
      description: "The same attributes on a container — or on <html> — turn a finish on for every button inside; "
        + "the button with its own prop wins, so glow={false} or ring={false} takes one out.",
      code: [
        '<div data-glow="true" data-ring="true">',
        '  <Button variant="primary">Save</Button>',
        '  <Button appearance="soft" tone="brand">With ring</Button>',
        '  <Button appearance="soft" tone="brand" ring={false}>Without ring</Button>',
        '  <Button variant="primary" glow={false}>Without glow</Button>',
        '</div>',
      ].join("\n"),
      render: () => h("div", {style: row, "data-glow": "true", "data-ring": "true"},
        h(Button, {variant: "primary"}, "Save"),
        h(Button, {appearance: "soft", tone: "brand"}, "With ring"),
        h(Button, {appearance: "soft", tone: "brand", ring: false}, "Without ring"),
        h(Button, {variant: "primary", glow: false}, "Without glow")),
    },
    {
      title: "Link appearance",
      description: "Text with no capsule, for inline actions. The underline is there at rest — revealing it on hover would hide the affordance.",
      code: [
        '<Button variant="link">Learn more</Button>',
        '<Button variant="link-primary">Upgrade plan</Button>',
        '<Button variant="link-danger">Delete account</Button>',
      ].join("\n"),
      render: () => h("div", {style: loose},
        h(Button, {variant: "link"}, "Learn more"),
        h(Button, {variant: "link-primary"}, "Upgrade plan"),
        h(Button, {variant: "link-danger"}, "Delete account")),
    },
    {
      title: "Loading",
      description: "Busy and blocked, with the label kept: aria-busy is set and the spinner replaces nothing.",
      code: '<Button variant="primary" loading>Publishing…</Button>',
      render: () => h(Button, {variant: "primary", loading: true}, "Publishing…"),
    },
    {
      title: "Loading text, or a circle",
      description: "loadingText is the label while busy: a string takes the place of the children (only the letters that "
        + "change rise in, and the width follows on a spring); false folds the button into a circle with only the spinner, "
        + "and the screen reader still hears its name. Press them.",
      code: [
        '<Button loading={saving} loadingText="Saving…">Save</Button>',
        '<Button variant="tertiary" loading={sending} loadingText={false} trailingIcon="arrow-right">Send the order</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Ocupado, {texto: "Saving…"}, "Save"),
        h(Ocupado, {texto: false, variant: "tertiary", trailingIcon: "arrow-right"}, "Send the order")),
    },
    {
      title: "Disabled",
      description: "Unavailable, not hidden — the reason has to be reachable somewhere on the screen.",
      code: [
        '<Button variant="primary" disabled>Publish</Button>',
        '<Button variant="tertiary" disabled>Save draft</Button>',
        '<Button variant="outline" disabled>Preview</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {variant: "primary", disabled: true}, "Publish"),
        h(Button, {variant: "tertiary", disabled: true}, "Save draft"),
        h(Button, {variant: "outline", disabled: true}, "Preview")),
    },
    {
      title: "With icons",
      description: "Glyphs on either side. The icon never replaces the label — it repeats it.",
      code: [
        '<Button leadingIcon="plus">New item</Button>',
        '<Button variant="outline" trailingIcon="caret-down">Sort by</Button>',
        '<Button variant="danger" leadingIcon="trash">Delete</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {leadingIcon: "plus"}, "New item"),
        h(Button, {variant: "outline", trailingIcon: "caret-down"}, "Sort by"),
        h(Button, {variant: "danger", leadingIcon: "trash"}, "Delete")),
    },
    {
      title: "With shortcut",
      description: "The key that fires it, shown and announced: kbd renders a Kbd inside the button and sets "
        + "aria-keyshortcuts. Pass a list for a combination: one cap per key, and the reader hears Control+K.",
      code: [
        '<Button variant="primary" kbd="⌘K">Command</Button>',
        '<Button variant="outline" kbd="/">Search</Button>',
        '<Button variant="tertiary" leadingIcon="magnifying-glass" kbd={["Ctrl", "K"]}>Search</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {variant: "primary", kbd: "⌘K"}, "Command"),
        h(Button, {variant: "outline", kbd: "/"}, "Search"),
        h(Button, {variant: "tertiary", leadingIcon: "magnifying-glass", kbd: ["Ctrl", "K"]}, "Search")),
    },
    {
      title: "As a link",
      description: "With href it renders an anchor wearing the same skin: a button that navigates is a link, and the reader announces it as one.",
      code: '<Button variant="outline" href="/docs" trailingIcon="arrow-right">Read the docs</Button>',
      render: () => h(Button, {variant: "outline", href: "./index.html", trailingIcon: "caret-down"}, "Read the docs"),
    },
    {
      title: "Share",
      description: "share asks the browser whether it can share this link — feature detection, not device guessing. "
        + "On a phone (and in Chrome, Edge or Safari on a computer) the device's share sheet opens, and closing it is not an error. "
        + "Where the browser cannot share, the link is copied and \"Link copied\" appears under the button, at the button's own size. "
        + "If copying fails, the link is shown selected for Ctrl+C.",
      code: [
        '<Button share={{url: "https://example.com/report", title: "Weekly report"}} leadingIcon="share-network">Share</Button>',
        '<IconButton icon="share-network" label="Share link" variant="secondary" share={{url: "https://example.com/report"}} />',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {share: {url: "https://example.com/report", title: "Weekly report"}, leadingIcon: "share-network"}, "Share"),
        h(IconButton, {icon: "share-network", label: "Share link", variant: "secondary", share: {url: "https://example.com/report"}})),
    },
    {
      title: "Full width",
      description: "Stretched to the container for a form footer or a narrow screen — only the width changes.",
      code: '<Button variant="primary" fullWidth>Continue</Button>',
      render: () => h("div", {style: {width: "min(320px,100%)"}},
        h(Button, {variant: "primary", fullWidth: true}, "Continue")),
    },
    {
      title: "Brand hierarchy",
      description: "The brand tone in three weights, like the destructive one: the fill for the main action, the "
        + "outline and the ghost for brand actions that should not compete with it.",
      code: [
        '<Button variant="primary">Upgrade</Button>',
        '<Button variant="primary-outline">Compare plans</Button>',
        '<Button variant="primary-ghost">See pricing</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {variant: "primary"}, "Upgrade"),
        h(Button, {variant: "primary-outline"}, "Compare plans"),
        h(Button, {variant: "primary-ghost"}, "See pricing")),
    },
    {
      title: "Navigation item",
      description: "nav is an appearance of its own, not a tone: a navigation item, muted at rest. variant=\"nav\" "
        + "is the shortcut for appearance=\"nav\" with the neutral tone, so the two below draw the same.",
      code: [
        '<Button variant="nav">Overview</Button>',
        '<Button appearance="nav">Reports</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Button, {variant: "nav"}, "Overview"),
        h(Button, {appearance: "nav"}, "Reports")),
    },
    {
      title: "A label that changes",
      description: "When the label changes, only the letters that change rise in from a blur, the width follows on a spring, the arrow leaves forward, the spinner grows in and the check draws itself. Nothing to switch on: change the children and the icons. With reduced motion, it all changes at once.",
      code: `const [state, setState] = useState("idle");
const publish = () => { setState("busy"); setTimeout(() => setState("done"), 1700); };   // your own request

<Button
  loading={state === "busy"}
  leadingIcon={state === "done" ? "check" : undefined}
  trailingIcon={state === "idle" ? "arrow-right" : undefined}
  onPress={publish}
>
  {state === "idle" ? "Publish" : state === "busy" ? "Publishing" : "Published"}
</Button>`,
      render: () => h(Publicar),
    },
    {
      title: "Hold to confirm",
      description: "With onHoldConfirm the button acts only after it is held for holdDuration (1200 ms by default) — mouse, finger, Space or Enter. It fills while held; let go early and it springs back with a shake. A plain click does nothing, and the screen reader hears how to use it.",
      code: `const [deleted, setDeleted] = useState(false);

<Button
  variant="danger-soft"
  leadingIcon={deleted ? "check" : "trash"}
  holdConfirmed={deleted}
  onHoldConfirm={() => setDeleted(true)}
>
  {deleted ? "Deleted" : "Hold to delete"}
</Button>`,
      render: () => h(Segurar),
    },
    {
      title: "Keep the width",
      description: "With keepWidth the button never gets narrower than it has been: the label changes and the width stays, so the form around it does not move. A wider label grows on the spring.",
      code: `const [done, setDone] = useState(false);

<Button variant="primary" keepWidth onPress={() => setDone(true)}>
  {done ? "Done" : "Subscribe"}
</Button>`,
      render: () => h(Assinar),
    },
    {
      title: "Where a link opens",
      description: DESCRICAO_DO_LEITOR,
      code: `const [save, setSave] = useState(true);
const next = "?page=2";

<Cluster>
  <Button href={next} target="_self" trailingIcon="caret-right">Next page</Button>
  <Button variant="tertiary" href={next} target="_blank" trailingIcon="arrow-square-out">In a new tab</Button>
  <Button variant="tertiary" href={next} target="_parent">On the page around</Button>
  <Button variant="tertiary" href={next} target="_top">In the whole window</Button>
  <Button variant="tertiary" href="../llms.txt" target="_blank" download={save} leadingIcon="download-simple">The docs as text</Button>
</Cluster>
<Switch label="Save the file instead of opening it" checked={save} onCheckedChange={setSave} />`,
      embed: true,
      render: () => h(LeitorDeBotoes),
    },
    {
      title: "Two answers that share the row",
      description: "grow gives each button an equal share of the row, whatever the length of its label: the two answers "
        + "to one question weigh the same. Press one.",
      code: `const [answer, setAnswer] = useState("");

<Card>
  <Stack gap="normal">
    <Text type="h6">Discard the draft?</Text>
    <Text color="muted">{answer || "The changes since 10:40 will be lost."}</Text>
    <Cluster>
      <Button grow onPress={() => setAnswer("Kept. Keep writing.")}>Keep editing</Button>
      <Button grow variant="danger" onPress={() => setAnswer("Discarded.")}>Discard</Button>
    </Cluster>
  </Stack>
</Card>`,
      render: () => h(DescartarRascunho),
    },
  ],
};
