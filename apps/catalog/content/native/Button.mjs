// O Button do nativo no site (bloco 1, o 5-A — 23/10/2026): a mesma página da web, com a peça do `@aurea-uds/native`
// rodando pelo `react-native-web`. Os exemplos mostram todo valor das props do tipo (`api-surface-native.json`).
import {createElement as h, useState} from "react";
import {View} from "react-native";
import {Button, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const linha = {flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12, maxWidth: "100%"};
const emLinha = (filhos) => h(View, {style: linha}, ...filhos);

// O lote 124: o botão que se transforma e o segurar para confirmar, iguais aos da web.
function Publicar() {
  const [e, setE] = useState("idle");
  const tocar = () => { if (e !== "idle") return; setE("busy"); setTimeout(() => { setE("done"); setTimeout(() => setE("idle"), 2400); }, 1700); };
  return h(Button, {loading: e === "busy", leadingIcon: e === "done" ? "check" : undefined, trailingIcon: e === "idle" ? "arrow-right" : undefined, onPress: tocar},
    e === "idle" ? "Publish" : e === "busy" ? "Publishing" : "Published");
}
function Segurar() {
  const [feito, setFeito] = useState(false);
  return h(Button, {appearance: "outline", tone: "danger", leadingIcon: feito ? "check" : "trash", holdConfirmed: feito,
    onHoldConfirm: () => { setFeito(true); setTimeout(() => setFeito(false), 2600); }}, feito ? "Deleted" : "Hold to delete");
}

// O botão de ligar (`pressed`, a reauditoria da Codex da 0.115.1): um começa ligado (`true`), o outro desligado (`false`);
// o toque troca, e o leitor de tela ouve "pressed" ou "not pressed".
function Ligar() {
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  return h(View, {style: {gap: 12}},
    emLinha([
      h(Button, {key: "b", pressed: bold, leadingIcon: bold ? "check" : undefined, onPress: () => setBold(!bold)}, "Bold"),
      h(Button, {key: "i", pressed: italic, leadingIcon: italic ? "check" : undefined, onPress: () => setItalic(!italic)}, "Italic")]),
    h(Text, {tone: "muted"}, `Bold is ${bold ? "on" : "off"}. Italic is ${italic ? "on" : "off"}.`));
}

// O texto do ocupado (o lote 149), igual ao da web.
function Ocupado({texto, children, ...resto}) {
  const [busy, setBusy] = useState(false);
  return h(Button, {...resto, loading: busy, loadingText: texto,
    onPress: () => { if (busy) return; setBusy(true); setTimeout(() => setBusy(false), 1800); }}, children);
}

// keepWidth: o texto encurta e a largura fica.
function Seguir() {
  const [segue, setSegue] = useState(false);
  return h(Button, {keepWidth: true, appearance: "outline", onPress: () => setSegue(!segue)}, segue ? "Following" : "Follow this project");
}

export default {
  install: 'import {Button} from "@aurea-uds/native";',
  api: {
    variant: "The web shortcut for appearance and tone at once. appearance and tone, when given, win.",
    href: "The button opens this address through React Native's Linking, after onPress, and is announced as a link.",
    quiet: "A muted label, one step smaller.",
    grow: "Splits a row evenly with the other buttons that grow.",
    keepWidth: "Never narrower than it has been, so the form around does not shift when the label changes.",
    onHoldConfirm: "Hold to confirm: the button acts only after it is held for holdDuration. It fills while held; let go early and it springs back with a shake. When the hold completes, this runs and the phone vibrates. A plain press does nothing.",
    holdDuration: "How long to hold, in milliseconds. 1200 by default.",
    holdConfirmed: "The confirmed state, controlled: false empties the button again. Without it, the button confirms once.",
    loadingText: "The label while busy, the same as the web. A string takes the place of the children while loading; false folds the button into a circle with only the spinner (the width springs to the height), and the screen reader still hears its name. Without it, the label stays.",
  },
  examples: [
    {
      title: "Usage",
      code: `<Button tone="brand" onPress={save}>Save</Button>
<Button appearance="outline" onPress={edit}>Edit</Button>
<Button appearance="ghost" onPress={cancel}>Cancel</Button>`,
      render: () => emLinha([
        h(Button, {key: 1, tone: "brand"}, "Save"),
        h(Button, {key: 2, appearance: "outline"}, "Edit"),
        h(Button, {key: 3, appearance: "ghost"}, "Cancel")]),
    },
    {
      title: "Appearances",
      description: "How much weight the capsule carries: the fill, the contour, or the bare label.",
      code: ["solid", "outline", "ghost"].map(v => `<Button appearance="${v}">${v}</Button>`).join("\n"),
      render: () => emLinha(["solid", "outline", "ghost"].map(v => h(Button, {key: v, appearance: v}, v))),
    },
    {
      title: "Tones",
      description: "What the color means; every tone works with every appearance.",
      code: ["neutral", "brand", "info", "success", "warning", "danger"].map(v => `<Button tone="${v}">${v}</Button>`).join("\n"),
      render: () => emLinha(["neutral", "brand", "info", "success", "warning", "danger"].map(v => h(Button, {key: v, tone: v}, v))),
    },
    {
      title: "Sizes",
      description: "The touch scale: every size keeps a 44 target.",
      code: ["xs", "sm", "md", "lg", "xl"].map(v => `<Button size="${v}">${v}</Button>`).join("\n"),
      render: () => emLinha(["xs", "sm", "md", "lg", "xl"].map(v => h(Button, {key: v, size: v}, v))),
    },
    {
      title: "Finishes",
      description: "Two finishes the app chooses, the same as the web: glow under the brand button, and ring — the tone at 30%, "
        + "inside the edge — around the outline one (the tone at 16%). Neither changes the button's size.",
      code: `<Button tone="brand" glow onPress={start}>Get started</Button>
<Button appearance="outline" tone="brand" ring onPress={upgrade}>Upgrade</Button>
<Button appearance="outline" tone="success" ring onPress={approve}>Approve</Button>`,
      render: () => emLinha([
        h(Button, {key: 1, tone: "brand", glow: true}, "Get started"),
        h(Button, {key: 2, appearance: "outline", tone: "brand", ring: true}, "Upgrade"),
        h(Button, {key: 3, appearance: "outline", tone: "success", ring: true}, "Approve")]),
    },
    {
      title: "Loading",
      description: "Busy, the same as the web: the spinner takes the place of the leading icon, in the button's color and the "
        + "icon's size; the label stays, the press is blocked and the screen reader hears busy.",
      code: `<Button tone="brand" leadingIcon="floppy-disk" loading onPress={save}>Saving</Button>
<Button appearance="outline" loading onPress={sync}>Syncing</Button>`,
      render: () => emLinha([
        h(Button, {key: 1, tone: "brand", leadingIcon: "floppy-disk", loading: true}, "Saving"),
        h(Button, {key: 2, appearance: "outline", loading: true}, "Syncing")]),
    },
    {
      title: "Loading text, or a circle",
      description: "loadingText: a string takes the place of the label while busy; false folds the button into a circle with only the spinner. Tap them.",
      code: `<Button loading={saving} loadingText="Saving…">Save</Button>
<Button loading={sending} loadingText={false} trailingIcon="arrow-right">Send the order</Button>`,
      render: () => emLinha([h(Ocupado, {key: "a", texto: "Saving…"}, "Save"),
        h(Ocupado, {key: "b", texto: false, trailingIcon: "arrow-right"}, "Send the order")]),
    },
    {
      title: "Full width",
      description: "Stretched to the container for a form footer or a sign-in screen — only the width changes: each size keeps "
        + "its height.",
      code: ["sm", "md", "lg"].map(v => `<Button size="${v}" tone="brand" fullWidth onPress={signIn}>Sign in</Button>`).join("\n"),
      render: () => h(View, {style: {width: "100%", maxWidth: 320, gap: 12}},
        ...["sm", "md", "lg"].map(v => h(Button, {key: v, size: v, tone: "brand", fullWidth: true}, "Sign in"))),
    },
    {
      title: "A label that changes",
      description: "Only the letters that change rise in, and the width follows on a spring. The phone has no text blur, so the letters rise without it.",
      code: `<Button loading={busy} leadingIcon={done ? "check" : undefined}
  trailingIcon={idle ? "arrow-right" : undefined} onPress={publish}>
  {idle ? "Publish" : busy ? "Publishing" : "Published"}
</Button>`,
      render: () => h(Publicar),
    },
    {
      title: "On and off",
      description: "pressed makes it a toggle: true is on, false is off, and the screen reader says which. Bold starts on, Italic off; a tap flips each one. Without a tone, a toggle stays neutral.",
      code: `const [bold, setBold] = useState(true);
const [italic, setItalic] = useState(false);

<Button pressed={bold} leadingIcon={bold ? "check" : undefined} onPress={() => setBold(!bold)}>Bold</Button>
<Button pressed={italic} leadingIcon={italic ? "check" : undefined} onPress={() => setItalic(!italic)}>Italic</Button>`,
      render: () => h(Ligar),
    },
    {
      title: "Hold to confirm",
      description: "onHoldConfirm: the red fills while the finger holds; at the end it runs and vibrates.",
      code: `<Button appearance="outline" tone="danger" leadingIcon={deleted ? "check" : "trash"}
  holdConfirmed={deleted} onHoldConfirm={() => setDeleted(true)}>
  {deleted ? "Deleted" : "Hold to delete"}
</Button>`,
      render: () => h(Segurar),
    },
    cada({titulo: "Shortcuts", descricao: "variant picks appearance and tone at once, with the same names as the web.",
      valores: ["primary", "secondary", "tertiary", "outline", "ghost", "primary-outline", "primary-ghost", "danger", "danger-outline", "danger-ghost", "link", "link-primary", "link-danger", "nav", "danger-soft"],
      codigo: v => `<Button variant="${v}">${v}</Button>`, peca: v => h(Button, {variant: v}, v)}),
    cada({titulo: "Link, nav and soft", descricao: "link reads as a link, nav is the muted navigation item and soft is a light fill of the tone.",
      valores: ["link", "nav", "soft"],
      codigo: v => `<Button appearance="${v}" tone="brand">${v}</Button>`, peca: v => h(Button, {appearance: v, tone: "brand"}, v)}),
    {
      title: "Open an address",
      description: "With href, a press opens the address through React Native's Linking, after onPress, and the screen reader says link.",
      code: `<Button href="https://aureauds.dev" appearance="outline">Open aureauds.dev</Button>`,
      render: () => h(Button, {href: "https://aureauds.dev", appearance: "outline"}, "Open aureauds.dev"),
    },
    {
      title: "Quiet, grow and keep width",
      description: "quiet mutes the label one step down. grow splits a row evenly. keepWidth never lets the button get narrower than it has been.",
      code: `<Button variant="ghost" quiet>Theme</Button>
<Button grow>Back</Button>
<Button grow>Continue</Button>
<Button keepWidth onPress={toggle}>{following ? "Following" : "Follow this project"}</Button>`,
      render: () => h(View, {style: {gap: 12, width: 320, maxWidth: "100%"}},
        h(View, {style: {flexDirection: "row"}}, h(Button, {variant: "ghost", quiet: true}, "Theme")),
        h(View, {style: {flexDirection: "row", gap: 12}}, h(Button, {grow: true, appearance: "outline"}, "Back"), h(Button, {grow: true}, "Continue")),
        h(View, {style: {flexDirection: "row"}}, h(Seguir))),
    },
  ],
};
// `cada` fica para os exemplos que mudam mais de uma prop por valor.
void cada;
