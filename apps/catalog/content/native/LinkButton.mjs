// O LinkButton do nativo no site (bloco 1, o 5-A — 23/10/2026): o botão-texto que encosta na margem, rodando pelo
// `react-native-web`. Todo valor das props do tipo em exemplo (`api-surface-native.json`).
import {createElement as h, useRef, useState} from "react";
import {LinkButton, Stack, Text} from "../../../../packages/native/dist/index.js";
import Bell from "../../../../packages/native/icons/bell.js";
import BellFill from "../../../../packages/native/icons/bell-fill.js";
import Star from "../../../../packages/native/icons/star.js";
import StarFill from "../../../../packages/native/icons/star-fill.js";
import {cada} from "../_eixos.mjs";

const TONS = ["neutral", "brand", "info", "success", "warning", "danger"];
const TAMANHOS = ["xs", "sm", "md", "lg", "xl"];

// Segurar para confirmar (lote C3, 11/12/2026), o mesmo do Button: o toque sozinho não faz nada; segurado até o fim, age,
// e o `holdConfirmed` controlado esvazia o botão de novo depois de um tempo.
function Sair() {
  const [saiu, setSaiu] = useState(false);
  const relogio = useRef(null);
  return h(Stack, {align: "start"},
    h(LinkButton, {tone: "danger", leadingIcon: saiu ? "check" : "sign-out", holdConfirmed: saiu,
      onHoldConfirm: () => { setSaiu(true); clearTimeout(relogio.current); relogio.current = setTimeout(() => setSaiu(false), 2600); }},
      saiu ? "Signed out" : "Hold to sign out"));
}

// O botão-texto de ligar (`pressed`, a reauditoria da Codex da 0.115.1): "Notify me" começa desligado (`false`), "Star" ligado
// (`true`); o toque troca, e o leitor de tela ouve "pressed" ou "not pressed".
function Ligar() {
  const [notify, setNotify] = useState(false);
  const [starred, setStarred] = useState(true);
  return h(Stack, {align: "start"},
    h(LinkButton, {pressed: notify, leadingIcon: notify ? BellFill : Bell, onPress: () => setNotify(!notify)}, "Notify me"),
    h(LinkButton, {pressed: starred, leadingIcon: starred ? StarFill : Star, onPress: () => setStarred(!starred)}, "Star"),
    h(Text, {tone: "muted"}, `Notify me is ${notify ? "on" : "off"}. Star is ${starred ? "on" : "off"}.`));
}

export default {
  install: 'import {LinkButton} from "@aurea-uds/native";',
  description: "A text button with no box and no inset, lined up with the text around it. The drawing loses the padding; the touch target keeps its 44 height.",
  api: {
    children: "The label.",
    tone: "What the color means, as on the Button. There is no appearance: it is always the bare label — for a box, use the Button.",
    size: "The touch scale, as on the Button; the target stays at least 44 tall.",
    leadingIcon: "A glyph before the label, by name or as your own drawing.",
    trailingIcon: "A glyph after the label.",
    leading: "Your own node before the label — a logo, which it does not tint.",
    trailing: "Your own node after the label.",
    icons: "A local icon registry, for when the provider's lacks a glyph.",
    pressed: "The state of a toggle, announced to the screen reader. It paints nothing by itself: change the glyph or the tone with it.",
    share: "What to share on the touch: {url?, title?, text?}. On a phone it opens the system share sheet.",
    onHoldConfirm: "Hold to confirm, as on the Button: the touch alone does nothing; held for holdDuration, it runs and the phone vibrates.",
    holdConfirmed: "The confirmed state, controlled: false empties the button again. Without it, the button confirms once.",
  },
  examples: [
    {
      title: "Usage",
      description: "Like every Button it follows its parent: in a column that stretches it goes to the middle, so against the margin it sits in a Stack with align=\"start\".",
      code: `<Stack align="start">
  <Text tone="muted">Did not find your car?</Text>
  <LinkButton tone="brand" onPress={addByHand}>Add it by hand</LinkButton>
</Stack>`,
      render: () => h(Stack, {align: "start"},
        h(Text, {tone: "muted"}, "Did not find your car?"),
        h(LinkButton, {tone: "brand", onPress: () => {}}, "Add it by hand")),
    },
    cada({titulo: "Tones", descricao: "What the color means.",
      valores: TONS, codigo: v => `<LinkButton tone="${v}">${v}</LinkButton>`, peca: v => h(LinkButton, {tone: v}, v)}),
    cada({titulo: "Sizes", descricao: "The letter follows the step; the touch target stays at least 44 tall.",
      valores: TAMANHOS, codigo: v => `<LinkButton size="${v}">${v}</LinkButton>`, peca: v => h(LinkButton, {size: v}, v)}),
    {
      title: "With a glyph",
      code: `<LinkButton leadingIcon="arrow-left" onPress={back}>Back to the list</LinkButton>
<LinkButton tone="brand" trailingIcon="arrow-right" onPress={next}>See every plan</LinkButton>`,
      render: () => h("div", {style: {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-4)"}},
        h(LinkButton, {leadingIcon: "arrow-left", onPress: () => {}}, "Back to the list"),
        h(LinkButton, {tone: "brand", trailingIcon: "arrow-right", onPress: () => {}}, "See every plan")),
    },
    {
      title: "On and off",
      description: "pressed makes the text button a toggle: true is on, false is off, and the screen reader says which. pressed paints nothing by itself, so the app fills the glyph when it is on. Notify me starts off, Star on; a tap flips each one.",
      code: `import Bell from "@aurea-uds/native/icons/bell";
import BellFill from "@aurea-uds/native/icons/bell-fill";
import Star from "@aurea-uds/native/icons/star";
import StarFill from "@aurea-uds/native/icons/star-fill";

const [notify, setNotify] = useState(false);
const [starred, setStarred] = useState(true);

<Stack align="start">
  <LinkButton pressed={notify} leadingIcon={notify ? BellFill : Bell} onPress={() => setNotify(!notify)}>Notify me</LinkButton>
  <LinkButton pressed={starred} leadingIcon={starred ? StarFill : Star} onPress={() => setStarred(!starred)}>Star</LinkButton>
</Stack>`,
      render: () => h(Ligar),
    },
    {
      title: "Hold to confirm",
      description: "onHoldConfirm: the fill grows while the finger holds; let go early and it springs back. holdConfirmed, controlled, empties it again.",
      code: `<LinkButton tone="danger" leadingIcon={out ? "check" : "sign-out"}
  holdConfirmed={out} onHoldConfirm={() => setOut(true)}>
  {out ? "Signed out" : "Hold to sign out"}
</LinkButton>`,
      render: () => h(Sair),
    },
  ],
};
