// O IconButton do nativo no site (bloco 1, o 5-A — 23/10/2026). Todo valor das props do tipo em exemplo.
import {createElement as h, useState} from "react";
import {View} from "react-native";
import {IconButton, Switch, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const linha = {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-3)"};

// O `pressed` só ANUNCIA o estado; quem guarda e pinta é o app.
function Favorito() {
  const [on, setOn] = useState(false);
  return h(IconButton, {name: "star", label: "Favorite", pressed: on,
    appearance: on ? "solid" : "ghost", tone: on ? "brand" : "neutral", onPress: () => setOn(v => !v)});
}

// Os acabamentos (lote C3, 11/12/2026): o brilho no botão cheio da marca e o fio no de fundo suave, ligados e desligados
// pelas chaves; os dois botões agem.
function Acabamentos() {
  const [brilho, setBrilho] = useState(true);
  const [fio, setFio] = useState(true);
  const [enviados, setEnviados] = useState(0);
  const [fav, setFav] = useState(false);
  return h("div", {style: {display: "grid", gap: "var(--space-3)", justifyItems: "start"}},
    h("div", {style: linha},
      h(Switch, {label: "Glow", checked: brilho, onCheckedChange: setBrilho}),
      h(Switch, {label: "Ring", checked: fio, onCheckedChange: setFio})),
    h("div", {style: linha},
      h(IconButton, {name: "upload-simple", label: "Send", appearance: "solid", tone: "brand", glow: brilho,
        onPress: () => setEnviados((n) => n + 1)}),
      h(IconButton, {name: "star", label: "Favorite", appearance: "outline", tone: "brand", ring: fio,
        pressed: fav, onPress: () => setFav((v) => !v)})),
    h(Text, {size: "sm", tone: "muted"}, `Sent ${enviados} ${enviados === 1 ? "time" : "times"} · ${fav ? "In favorites" : "Not in favorites"}`));
}

// loading: o anel no lugar do glifo até o envio acabar.
function Enviar() {
  const [busy, setBusy] = useState(false);
  return h(IconButton, {icon: "share-network", label: "Send", appearance: "outline", loading: busy,
    onPress: () => { setBusy(true); setTimeout(() => setBusy(false), 1800); }});
}

export default {
  install: 'import {IconButton} from "@aurea-uds/native";',
  api: {
    variant: "The web shortcut for appearance and tone at once.",
    loading: "The spinner takes the place of the glyph; presses are locked and the screen reader says busy.",
    href: "Opens the address through React Native's Linking and is announced as a link.",
    fullWidth: "The circle stretches to the full width, as a capsule.",
    grow: "Splits a row evenly.",
    quiet: "A muted glyph.",
    name: "The glyph: a name from the icon registry, or the drawing itself (AureaIcon).",
    appearance: "How much weight the circle carries: solid, outline, or ghost (the default).",
    size: "The touch scale: the circle is as high as the Button of the same size, and the target is never under 44.",
    icons: "A local icon registry, when there is none in context — or to override the provider's.",
    pressed: "Toggle state, announced to the screen reader as checked. It paints nothing by itself: change the appearance or the tone with it.",
    share: "The button shares {url, title, text}. On a phone it opens the system share sheet; in the browser it follows the web rule — share where the browser can, otherwise copy the link and say \"Link copied\" through the ToastHost.",
    label: "REQUIRED. The name the screen reader announces: an icon alone says nothing to whoever does not see it.",
    glow: "A finish the app chooses: under the solid brand button, a soft glow in its own color at 40%. On any other, nothing.",
    ring: "A finish the app chooses: around the outline button (the tone at 16%), the tone at 30%, inside the edge — the size never changes. On any other, nothing.",
  },
  examples: [
    {
      title: "Usage",
      description: "A round button with a glyph and no text, so the label is required.",
      code: `<IconButton name="pencil-simple" label="Edit" onPress={edit} />
<IconButton name="share-network" label="Share" appearance="outline" onPress={share} />
<IconButton name="trash" label="Delete" tone="danger" onPress={remove} />`,
      render: () => h("div", {style: linha},
        h(IconButton, {name: "pencil-simple", label: "Edit"}),
        h(IconButton, {name: "share-network", label: "Share", appearance: "outline"}),
        h(IconButton, {name: "trash", label: "Delete", tone: "danger"})),
    },
    cada({titulo: "Appearances", descricao: "ghost is the default: the bare glyph. outline adds the soft fill, solid the full one.",
      valores: ["solid", "outline", "ghost"],
      codigo: v => `<IconButton appearance="${v}" name="star" label="Favorite (${v})" />`,
      peca: v => h(IconButton, {appearance: v, name: "star", label: `Favorite (${v})`})}),
    cada({titulo: "Tones", descricao: "What the color means; every tone works with every appearance.",
      valores: ["neutral", "brand", "info", "success", "warning", "danger"],
      codigo: v => `<IconButton tone="${v}" appearance="solid" name="bell" label="Alerts (${v})" />`,
      peca: v => h(IconButton, {tone: v, appearance: "solid", name: "bell", label: `Alerts (${v})`})}),
    cada({titulo: "Sizes", descricao: "The touch scale. The target is never under 44, even where the circle is smaller.",
      valores: ["xs", "sm", "md", "lg", "xl"],
      codigo: v => `<IconButton size="${v}" appearance="outline" name="plus" label="Add (${v})" />`,
      peca: v => h(IconButton, {size: v, appearance: "outline", name: "plus", label: `Add (${v})`})}),
    {
      title: "A toggle",
      description: "pressed announces the state; the app keeps it and changes the look with it.",
      code: `const [on, setOn] = useState(false);

<IconButton
  name="star"
  label="Favorite"
  pressed={on}
  appearance={on ? "solid" : "ghost"}
  tone={on ? "brand" : "neutral"}
  onPress={() => setOn(v => !v)}
/>`,
      render: () => h(Favorito),
    },
    {
      title: "Glow and ring",
      description: "Finishes the app chooses. glow lights the solid brand button from below; ring draws the tone at 30% around the outline one, inside the edge. On any other look they draw nothing.",
      code: `<Switch label="Glow" checked={glow} onCheckedChange={setGlow} />
<Switch label="Ring" checked={ring} onCheckedChange={setRing} />
<IconButton name="upload-simple" label="Send" appearance="solid" tone="brand" glow={glow} onPress={send} />
<IconButton name="star" label="Favorite" appearance="outline" tone="brand"
  ring={ring} pressed={fav} onPress={() => setFav((v) => !v)} />`,
      render: () => h(Acabamentos),
    },
    {
      title: "Sharing",
      description: "share turns the button into the share action. In this browser, a tap shares where the browser can, and copies the link where it cannot.",
      code: `<IconButton name="share-network" label="Share the report"
  share={{url: "https://example.com/report", title: "Weekly report"}} />`,
      render: () => h(IconButton, {name: "share-network", label: "Share the report",
        share: {url: "https://example.com/report", title: "Weekly report"}}),
    },
    cada({titulo: "Shortcuts", descricao: "variant picks appearance and tone at once, with the same names as the web.",
      valores: ["primary", "secondary", "tertiary", "outline", "ghost", "primary-outline", "primary-ghost", "danger", "danger-outline", "danger-ghost", "link", "link-primary", "link-danger", "nav", "danger-soft"],
      codigo: v => `<IconButton variant="${v}" icon="star" label="Favorite (${v})" />`,
      peca: v => h(IconButton, {variant: v, icon: "star", label: `Favorite (${v})`})}),
    cada({titulo: "Link, nav and soft", valores: ["link", "nav", "soft"],
      codigo: v => `<IconButton appearance="${v}" tone="brand" icon="star" label="${v}" />`,
      peca: v => h(IconButton, {appearance: v, tone: "brand", icon: "star", label: v})}),
    {
      title: "Loading, address and width",
      description: "loading puts the spinner in place of the glyph. href opens an address. fullWidth and grow stretch the circle into a capsule.",
      code: `<IconButton icon="share-network" label="Send" loading={sending} onPress={send} />
<IconButton icon="arrow-up-right" label="Documentation" href="https://aureauds.dev" appearance="outline" />
<IconButton icon="plus" label="Add" appearance="soft" fullWidth />
<IconButton icon="minus" label="Less" appearance="outline" grow />
<IconButton icon="plus" label="More" appearance="outline" grow quiet />`,
      render: () => h(View, {style: {gap: 12, width: 280, maxWidth: "100%"}},
        h(View, {style: {flexDirection: "row", gap: 12}}, h(Enviar),
          h(IconButton, {icon: "arrow-up-right", label: "Documentation", href: "https://aureauds.dev", appearance: "outline"})),
        h(IconButton, {icon: "plus", label: "Add", appearance: "soft", fullWidth: true}),
        h(View, {style: {flexDirection: "row", gap: 12}}, h(IconButton, {icon: "minus", label: "Less", appearance: "outline", grow: true}),
          h(IconButton, {icon: "plus", label: "More", appearance: "outline", grow: true, quiet: true}))),
    },
  ],
};
