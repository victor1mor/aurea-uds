// O Stack do nativo no site (bloco 1, o 5-A — 23/10/2026). Todo valor das props do tipo em exemplo. Cada pilha vai num
// cartão fundo, para a largura da coluna se ver.
import {createElement as h} from "react";
import {Badge, Button, Card, Stack, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const grade = {display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(13rem, 1fr))", gap: "var(--space-3)", width: "100%"};

export default {
  install: 'import {Stack} from "@aurea-uds/native";',
  api: {
    children: "The items, in a column with 16 between them; gap changes the space.",
    gap: "The space between the items, with the same names as the web: tight (8), normal (the default), loose (24), or a step of the spacing scale from 05 (2) to 24 (96): \"4\" is --space-4.",
    align: "The cross axis. stretch (the default) gives every child the column's width; start, center and end keep each child at its own width — a button as wide as its text.",
    justify: "The main axis: where the column puts the height left over — start (the default), center, end, or between the items. It only shows when the column is taller than its content. The same names as on Cluster and on the web.",
  },
  examples: [
    {
      title: "Usage",
      code: `<Stack>
  <Text weight={600}>Invite people</Text>
  <Text tone="muted">They get an email with a link.</Text>
  <Button tone="brand">Send invites</Button>
</Stack>`,
      render: () => h("div", {style: {width: "min(22rem, 100%)"}}, h(Stack, null,
        h(Text, {weight: 600}, "Invite people"), h(Text, {tone: "muted"}, "They get an email with a link."),
        h(Button, {tone: "brand"}, "Send invites"))),
    },
    cada({titulo: "Gap", descricao: "The names are the web's: tight (8), normal (16, the default), loose (24), or a step of the spacing scale.",
      valores: ["tight", "normal", "loose", "05", "1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "16", "20", "24"], estilo: grade,
      codigo: v => `<Stack gap="${v}">…</Stack>`,
      peca: v => h(Card, {variant: "inset"}, h(Stack, {gap: v, align: "start"},
        h(Text, {weight: 600}, `gap ${v}`), h(Badge, null, "Draft"), h(Badge, null, "Sent")))}),
    cada({titulo: "Align", descricao: "The Button follows its parent: here is where a column says \"as wide as the text\" (start) or \"in the middle\" (center).",
      valores: ["start", "center", "end", "stretch"], estilo: grade,
      codigo: v => `<Stack align="${v}">\n  <Button>Save</Button>\n  <Button appearance="outline">Cancel</Button>\n</Stack>`,
      peca: v => h(Card, {variant: "inset"}, h(Stack, {align: v},
        h(Button, null, "Save"), h(Button, {appearance: "outline"}, "Cancel")))}),
    cada({titulo: "Justify", descricao: "In a column taller than its content: start keeps the items at the top (the default), center and end move them, between spreads them — the title at the top, the button at the bottom.",
      valores: ["start", "center", "end", "between"], estilo: grade,
      codigo: v => `<Stack justify="${v}" style={{height: 200}}>
  <Text weight={600}>Invite people</Text>
  <Button>Send</Button>
</Stack>`,
      peca: v => h(Card, {variant: "inset"}, h(Stack, {justify: v, style: {height: 200}},
        h(Text, {weight: 600}, "Invite people"), h(Button, null, "Send")))}),
  ],
};
