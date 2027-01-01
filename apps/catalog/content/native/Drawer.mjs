// O Drawer do nativo no site (bloco 1, o 5-A — 23/10/2026): o painel que entra pela borda, fechado até o toque no botão —
// a página parada mostra o gatilho. Todo valor das props do tipo em exemplo (`api-surface-native.json`).
import {createElement as h, Fragment, useState} from "react";
import {Button, Drawer, Stack, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

// As alturas de parada: 35% da tela, depois 70%. Arrastar o pegador passa de uma à outra.
const PARADAS = [0.35, 0.7];

// O gatilho e a gaveta, com o `open` guardado aqui, como a tela do app guardaria.
function Gaveta({rotulo = "Open filters", titulo = "Filters", rodape, ...props}) {
  const [aberta, setAberta] = useState(false);
  const fechar = () => setAberta(false);
  return h("div", null,
    h(Button, {appearance: "outline", onPress: () => setAberta(true)}, rotulo),
    h(Drawer, {open: aberta, onClose: fechar, title: titulo, ...props, footer: rodape ? rodape(fechar) : undefined},
      h(Stack, {align: "start"},
        h(Text, {tone: "muted"}, "Only the reports that match stay on the list."),
        h(Button, {tone: "brand", onPress: fechar}, "Apply"))));
}

export default {
  install: 'import {Drawer} from "@aurea-uds/native";',
  api: {
    open: "Controlled: the screen keeps it, and onClose asks to close.",
    title: "The title at the top, announced as a header; it names the panel.",
    onClose: "The backdrop, the close button and the system back button all route here.",
    side: "The edge it slides from: right (default), left, top or bottom. left and right are physical sides that do not swap with the language. top and bottom have a grabber: drag toward the edge to close.",
    footer: "A row fixed at the end of the panel, outside the scrolling body.",
    snapPoints: "Only top and bottom: the heights the panel stops at, as fractions of the screen (0.35, 0.7) or points. Drag the grabber to move between them.",
    defaultSnapPoint: "The height it opens at. Without it, the first of snapPoints.",
    scroll: "The body scrolls (a ScrollView). On by default; turn it off when the content scrolls by itself.",
    style: "Style for the panel.",
    testID: "Test id of the window; the backdrop gets `<testID>-fundo`.",
  },
  examples: [
    {
      title: "Usage",
      description: "Closed until the button opens it. It slides in from the right, over a backdrop that closes it.",
      code: `const [open, setOpen] = useState(false);

<Button appearance="outline" onPress={() => setOpen(true)}>Open filters</Button>
<Drawer open={open} onClose={() => setOpen(false)} title="Filters">
  <Stack align="start">
    <Text tone="muted">Only the reports that match stay on the list.</Text>
    <Button tone="brand" onPress={() => setOpen(false)}>Apply</Button>
  </Stack>
</Drawer>`,
      render: () => h(Gaveta),
    },
    cada({titulo: "Sides", descricao: "The edge it slides from. On top and bottom, drag the grabber toward the edge to close.",
      valores: ["left", "right", "top", "bottom"],
      codigo: v => `<Drawer side="${v}" open={open} onClose={close} title="Filters">…</Drawer>`,
      peca: v => h(Gaveta, {side: v, rotulo: `Open from the ${v}`})}),
    {
      title: "Footer",
      description: "footer stays at the end of the panel while the body scrolls.",
      code: `<Drawer side="bottom" open={open} onClose={close} title="Filters"
  footer={<><Button appearance="ghost" onPress={close}>Clear</Button>
    <Button tone="brand" onPress={close}>Apply</Button></>}>
  <Text>Only the reports that match stay on the list.</Text>
</Drawer>`,
      render: () => h(Gaveta, {side: "bottom", rotulo: "Open with a footer",
        rodape: (fechar) => h(Fragment, null,
          h(Button, {appearance: "ghost", onPress: fechar}, "Clear"),
          h(Button, {tone: "brand", onPress: fechar}, "Apply"))}),
    },
    {
      title: "Snap points",
      description: "Opens at 35% of the screen; drag the grabber up for 70%.",
      code: `<Drawer side="bottom" snapPoints={[0.35, 0.7]} open={open} onClose={close} title="Filters">…</Drawer>`,
      render: () => h(Gaveta, {side: "bottom", snapPoints: PARADAS, rotulo: "Open with snap points"}),
    },
    {
      title: "A body that does not scroll",
      description: "scroll={false} leaves the body as a plain View, for content that scrolls by itself.",
      code: `<Drawer scroll={false} open={open} onClose={close} title="Filters">…</Drawer>`,
      render: () => h(Gaveta, {scroll: false, rotulo: "Open without scroll"}),
    },
  ],
};
