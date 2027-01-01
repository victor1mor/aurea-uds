// O Alert do nativo no site (bloco 1, o grupo 1 — 23/10/2026). Todo valor das props do tipo em exemplo.
import {createElement as h, useState} from "react";
import {Alert, Button} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const largura = {display: "grid", gap: "var(--space-3)", width: "min(32rem, 100%)"};
const ESTADOS = ["waiting_user", "waiting_approval", "waiting_dependency", "offline", "stale", "partial", "degraded"];

// O aviso que se fecha: o X chama `onDismiss`, e quem guarda se ele está na tela é a tela.
function Fechavel() {
  const [aberto, setAberto] = useState(true);
  return h("div", {style: largura}, aberto
    ? h(Alert, {tone: "info", title: "New version", onDismiss: () => setAberto(false)}, "Restart the app to update.")
    : h("div", null, h(Button, {appearance: "outline", onPress: () => setAberto(true)}, "Show the alert again")));
}

export default {
  install: 'import {Alert} from "@aurea-uds/native";',
  api: {
    tone: "Tone and, with it, how the screen reader hears it: danger is an alert that interrupts; the others are polite and wait their turn.",
    state: "One of the seven universal states. It picks the tone (waiting is info, the rest warning) and writes the sentence; children replace the sentence.",
    icon: "Overrides the glyph. By default it follows the tone, in the filled form; the glyph has to be in the app's icon registry.",
    onDismiss: "Shows the X (the CloseButton, named \"Close\") and is called when it is pressed. The Alert does not hide itself.",
    appearance: "card is the card surface, the default. soft fills the alert with the state color at 14%, with no shadow, the title in bold and the body at 16 in the text color. On the ember brand it stays a card, as on the web.",
    action: "The alert's button (\"Upgrade\", \"Undo\"): below the text, in its column. It stays outside the group the screen reader reads as one, so it keeps its own stop.",
  },
  examples: [
    {
      title: "Usage",
      code: `<Alert tone="success" title="Saved">Your changes are live.</Alert>`,
      render: () => h("div", {style: largura}, h(Alert, {tone: "success", title: "Saved"}, "Your changes are live.")),
    },
    cada({titulo: "Variants", descricao: "What the message means. neutral (the default) paints the icon and the title in the text color. danger interrupts the screen reader; the others wait their turn.",
      valores: ["neutral", "info", "success", "warning", "danger"], estilo: largura,
      codigo: v => `<Alert tone="${v}" title="tone ${v}">The message, in context.</Alert>`,
      peca: v => h(Alert, {tone: v, title: `tone ${v}`}, "The message, in context.")}),
    cada({titulo: "Appearance", descricao: "card is the card surface, the default. soft fills the alert with the state color at 14%, with no shadow and the body at 16 in the text color.",
      valores: ["card", "soft"], estilo: largura,
      codigo: v => `<Alert tone="info" appearance="${v}" title="appearance ${v}">The message, in context.</Alert>`,
      peca: v => h(Alert, {tone: "info", appearance: v, title: `appearance ${v}`}, "The message, in context.")}),
    {
      title: "With an action",
      description: "action puts the alert's button below the text, in the same column, before the X.",
      code: `<Alert title="You have 2 credits left" action={<Button appearance="outline" size="sm">Upgrade</Button>}>
  Get a paid plan for more credits
</Alert>`,
      render: () => h("div", {style: largura}, h(Alert, {title: "You have 2 credits left", action: h(Button, {appearance: "outline", size: "sm"}, "Upgrade")}, "Get a paid plan for more credits")),
    },
    cada({titulo: "Universal states", descricao: "A state picks the tone and writes the sentence: waiting is info, the rest is a warning.",
      valores: ESTADOS, estilo: largura,
      codigo: v => `<Alert state="${v}" />`,
      peca: v => h(Alert, {state: v})}),
    {
      title: "Dismissible",
      description: "onDismiss shows the X. The screen keeps the state: here the alert comes back with the button.",
      code: `const [open, setOpen] = useState(true);
{open && (
  <Alert tone="info" title="New version" onDismiss={() => setOpen(false)}>
    Restart the app to update.
  </Alert>
)}`,
      render: () => h(Fechavel),
    },
    {
      title: "Your own icon",
      description: "icon swaps the glyph of the tone for one from the app's registry.",
      code: `<Alert tone="info" icon="bell" title="Reminder">The report is due on Friday.</Alert>`,
      render: () => h("div", {style: largura}, h(Alert, {tone: "info", icon: "bell", title: "Reminder"}, "The report is due on Friday.")),
    },
    {
      title: "Brand",
      description: "The icon and the title in the link color, yellow in the dark theme.",
      code: `<Alert tone="brand" title="New in this version">Reports can now be scheduled.</Alert>
<Alert tone="brand" appearance="soft" title="New in this version">Reports can now be scheduled.</Alert>`,
      render: () => h("div", {style: largura},
        h(Alert, {tone: "brand", title: "New in this version"}, "Reports can now be scheduled."),
        h(Alert, {tone: "brand", appearance: "soft", title: "New in this version"}, "Reports can now be scheduled.")),
    },
  ],
};
