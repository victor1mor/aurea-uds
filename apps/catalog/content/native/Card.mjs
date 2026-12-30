// O Card do nativo no site (bloco 1, o 5-A — 23/10/2026). Todo valor das props do tipo em exemplo.
import {createElement as h, useState} from "react";
import {Button, Card, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const grade = {display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(12rem, 1fr))", gap: "var(--space-3)", width: "100%"};

// O cartão que ainda não abre (lote C3, 11/12/2026): `disabled` enquanto o relatório processa; o botão de fora termina,
// e o cartão passa a abrir (o contador de aberturas mostra o toque).
const vezes = (n) => `${n} ${n === 1 ? "time" : "times"}`;
function Relatorios() {
  const [processando, setProcessando] = useState(true);
  const [abertos, setAbertos] = useState({march: 0, april: 0});
  const abrir = (k) => setAbertos((a) => ({...a, [k]: a[k] + 1}));
  return h("div", {style: {display: "grid", gap: "var(--space-3)", width: "min(24rem, 100%)", justifyItems: "stretch"}},
    h(Card, {onPress: () => abrir("march"), accessibilityLabel: "Open the March report"},
      h(Text, {weight: 600}, "March report"), h(Text, {tone: "muted"}, `Ready · opened ${vezes(abertos.march)}`)),
    h(Card, {onPress: () => abrir("april"), disabled: processando, accessibilityLabel: "Open the April report"},
      h(Text, {weight: 600}, "April report"),
      h(Text, {tone: "muted"}, processando ? "Processing…" : `Ready · opened ${vezes(abertos.april)}`)),
    h("div", null, h(Button, {appearance: "outline", size: "sm", disabled: !processando, onPress: () => setProcessando(false)},
      processando ? "Finish processing" : "Processed")));
}

export default {
  install: 'import {Card} from "@aurea-uds/native";',
  examples: [
    {
      title: "Usage",
      code: `<Card>
  <Text weight={600}>Weekly report</Text>
  <Text tone="muted">Ready for review.</Text>
</Card>`,
      render: () => h("div", {style: {width: "min(24rem, 100%)"}}, h(Card, null,
        h(Text, {weight: 600}, "Weekly report"), h(Text, {tone: "muted"}, "Ready for review."))),
    },
    cada({titulo: "Variants", descricao: "base floats; raised lifts; inset sinks; outline is the one card with a line; selected and danger mark a state; contrast is the dark theme inside the card; interactive answers the touch.",
      valores: ["base", "raised", "inset", "outline", "selected", "danger", "contrast", "interactive"], estilo: grade,
      codigo: v => v === "interactive" ? `<Card variant="interactive" onPress={open}><Text>variant interactive</Text></Card>`
        : `<Card variant="${v}"><Text>variant ${v}</Text></Card>`,
      peca: v => h(Card, {variant: v, ...(v === "interactive" ? {onPress: () => {}, accessibilityLabel: "Open the report"} : {})},
        h(Text, null, `variant ${v}`))}),
    {
      title: "The brand card",
      description: "variant=\"brand\" is the yellow card, and it asks for an action: what the person does here.",
      code: `<Card variant="brand" action={<Button tone="neutral">Upgrade</Button>}>
  <Text weight={600}>Get more credits</Text>
</Card>`,
      render: () => h("div", {style: {width: "min(24rem, 100%)"}}, h(Card, {variant: "brand", action: h(Button, {tone: "neutral"}, "Upgrade")},
        h(Text, {weight: 600}, "Get more credits"))),
    },
    {
      // O lote 138a (a paridade): o `lift` da web chega ao nativo — ao tocar, em vez de passar o mouse.
      title: "The card that lifts",
      description: "With onPress, lift makes the card rise 4 with a firm spring and take the medium shadow while the finger is on it, instead of shrinking. With reduced motion, only the shadow.",
      code: `<Card lift onPress={open} accessibilityLabel="Open the report">
  <Text weight={600}>Weekly report</Text>
</Card>`,
      render: () => h("div", {style: {width: "fit-content", maxWidth: "min(24rem, 100%)"}}, h(Card, {lift: true, onPress: () => {}, accessibilityLabel: "Open the report"},
        h(Text, {weight: 600}, "Weekly report"), h(Text, {tone: "muted"}, "Press and hold to see it lift."))),
    },
    {
      title: "A card that cannot open yet",
      description: "disabled on a card with onPress: the touch does nothing, the card dims, and the screen reader hears it as unavailable. Finish processing, then open it.",
      code: `<Card onPress={() => open("march")} accessibilityLabel="Open the March report">
  <Text weight={600}>March report</Text>
  <Text tone="muted">Ready</Text>
</Card>
<Card onPress={() => open("april")} disabled={processing} accessibilityLabel="Open the April report">
  <Text weight={600}>April report</Text>
  <Text tone="muted">{processing ? "Processing…" : "Ready"}</Text>
</Card>
<Button appearance="outline" size="sm" disabled={!processing} onPress={() => setProcessing(false)}>
  {processing ? "Finish processing" : "Processed"}
</Button>`,
      render: () => h(Relatorios),
    },
    cada({titulo: "Accent", descricao: "A 4 stroke on top, in the full color of the tone.",
      valores: ["brand", "info", "success", "warning", "danger"], estilo: grade,
      codigo: v => `<Card accent="${v}"><Text>accent ${v}</Text></Card>`,
      peca: v => h(Card, {accent: v}, h(Text, null, `accent ${v}`))}),
  ],
};
