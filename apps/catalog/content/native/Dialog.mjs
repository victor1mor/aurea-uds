// O Dialog do nativo no site (bloco 1, o 5-A — 23/10/2026). A caixa é controlada: cada exemplo tem o botão que a abre,
// e a página parada mostra só o botão — fechada, o `Modal` não desenha nada.
import {createElement as h, Fragment, useRef, useState} from "react";
import {FlatList, View} from "react-native";
import {Button, Card, Dialog, Field, Input, Stack, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

// Um exemplo = um botão que abre e a caixa com o corpo e o rodapé que o exemplo pede.
function ComBotao({rotulo, titulo, corpo, rodape, scroll, ...props}) {
  const [open, setOpen] = useState(false);
  const fechar = () => setOpen(false);
  return h(View, {style: {alignItems: "flex-start"}},
    h(Button, {onPress: () => setOpen(true)}, rotulo),
    h(Dialog, {open, title: titulo, onClose: fechar, scroll, ...props,
      footer: rodape ? rodape(fechar) : undefined}, corpo));
}

// A OLHADA RÁPIDA (o lote 153): a janela nasce do cartão e volta para ele. O `ref` vai numa `View` em volta do `Card`.
function OlhadaRapida() {
  const [open, setOpen] = useState(false);
  const cartao = useRef(null);
  const fechar = () => setOpen(false);
  return h(View, {style: {alignItems: "flex-start"}},
    h(View, {ref: cartao, style: {width: "100%", maxWidth: 300}},
      h(Card, {onPress: () => setOpen(true), accessibilityLabel: "Arc chair"},
        h(Text, {weight: 600}, "Arc chair"), h(Text, {tone: "muted"}, "Wood and fabric · $1,290"))),
    h(Dialog, {open, title: "Arc chair", onClose: fechar, origin: cartao,
      footer: h(Button, {tone: "brand", onPress: fechar}, "Add to cart")},
      h(Text, null, "Solid wood frame, washable fabric seat. Ships in 5 business days.")));
}

const termos = Array.from({length: 12}, (_, n) =>
  h(Text, {key: n}, `${n + 1}. The service is provided as is. You keep the rights to what you upload, and you can export it at any time.`));

export default {
  install: 'import {Dialog} from "@aurea-uds/native";',
  api: {
    title: "REQUIRED. The accessible name, drawn as the header: a dialog with no name announces only \"window\".",
    onClose: "Called by Android's back button, by a tap on the backdrop and by the close button — one exit for the three, so the dialog cannot be dismissable one way and not another.",
    size: "The width: xs 320, sm 384, md 448, lg 512, xl 1024, or full (the whole screen, inside the safe areas). On a narrow phone the dialog is as wide as the screen allows. Without it, up to 560.",
    dismissible: "false: a tap outside, Android's back button, the VoiceOver gesture and the close button (greyed out) stop closing it. Close it from a button of your own.",
    icon: "An icon in a circle above the title: the registry name or your own icon. Decorative — the title says what it is.",
    iconTone: "The color of the icon's circle: neutral (default), brand, info, success, warning or danger.",
    placement: "Where it opens: center (default), top, bottom, or auto — at the bottom on a narrow screen, in the middle on a wide one.",
    scroll: "The body scrolls (a ScrollView), and the title and footer stay put. Turn it off when the content already scrolls on its own — a FlatList, for one.",
    origin: "Where the dialog is born (a quick look): the ref of a View that wraps a Card. On open, the dialog leaves that box and grows to the middle; on close it goes back into it, faster. With reduced motion it opens as usual.",
    style: "Style of the dialog's surface.",
    testID: "Test id of the Modal; the backdrop gets -fundo.",
  },
  examples: [
    {
      title: "Usage",
      description: "Controlled, always: the dialog asks to close through onClose, and you decide. It opens in a window of its own, so the screen reader stays inside it.",
      code: `const [open, setOpen] = useState(false);

<Button onPress={() => setOpen(true)}>Rename</Button>
<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Rename the report"
  footer={<>
    <Button appearance="ghost" onPress={() => setOpen(false)}>Cancel</Button>
    <Button tone="brand" onPress={save}>Save</Button>
  </>}>
  <Field label="Name"><Input defaultValue="Weekly report" /></Field>
</Dialog>`,
      render: () => h(ComBotao, {rotulo: "Rename", titulo: "Rename the report",
        corpo: h(Field, {label: "Name"}, h(Input, {defaultValue: "Weekly report"})),
        // o rodapé já é uma fila, alinhada ao fim: os botões entram soltos, como no código
        rodape: (fechar) => h(Fragment, null,
          h(Button, {appearance: "ghost", onPress: fechar}, "Cancel"),
          h(Button, {tone: "brand", onPress: fechar}, "Save"))}),
    },
    {
      title: "Without a footer",
      description: "Leave footer out and the row is not drawn at all; the close button in the corner is the way out.",
      code: `<Dialog open={open} onClose={() => setOpen(false)} title="What changed">
  <Stack>
    <Text>The report now shows the last 90 days.</Text>
    <Text tone="muted">Older data moved to the archive.</Text>
  </Stack>
</Dialog>`,
      render: () => h(ComBotao, {rotulo: "What changed", titulo: "What changed",
        corpo: h(Stack, null, h(Text, null, "The report now shows the last 90 days."),
          h(Text, {tone: "muted"}, "Older data moved to the archive."))}),
    },
    {
      title: "Long content",
      description: "The body scrolls and the title and footer stay. With scroll={false} the body is a plain view — for content that scrolls itself.",
      code: `<Dialog open={open} onClose={() => setOpen(false)} title="Terms of service"
  footer={<Button tone="brand" onPress={accept}>Accept</Button>}>
  {terms}
</Dialog>

<Dialog open={open} onClose={() => setOpen(false)} title="Members" scroll={false}>
  <FlatList data={members} renderItem={renderMember} />
</Dialog>`,
      render: () => h("div", {style: {display: "flex", flexWrap: "wrap", gap: "var(--space-3)"}},
        h(ComBotao, {rotulo: "Terms of service", titulo: "Terms of service", corpo: h(Stack, null, ...termos),
          rodape: (fechar) => h(Button, {tone: "brand", onPress: fechar}, "Accept")}),
        h(ComBotao, {rotulo: "Members", titulo: "Members", scroll: false,
          corpo: h(FlatList, {data: ["Ana Lima", "Bruno Reis", "Carla Dias", "Davi Melo"], keyExtractor: (n) => n,
            renderItem: ({item}) => h(Text, null, item)})})),
    },
    cada({titulo: "Sizes", descricao: "The widest the dialog gets. On a phone the small ones already fill the screen; full takes all of it.",
      valores: ["xs", "sm", "md", "lg", "xl", "full"],
      codigo: v => `<Dialog size="${v}" open={open} onClose={close} title="Size ${v}">…</Dialog>`,
      peca: v => h(ComBotao, {size: v, rotulo: v, titulo: `Size ${v}`,
        corpo: h(Text, null, "The report now shows the last 90 days.")})}),
    cada({titulo: "Icon", descricao: "An icon above the title, in the tone of what the dialog says.",
      valores: ["neutral", "brand", "info", "success", "warning", "danger"],
      codigo: v => `<Dialog icon="info" iconTone="${v}" open={open} onClose={close} title="Heads up">…</Dialog>`,
      peca: v => h(ComBotao, {icon: "info", iconTone: v, rotulo: v, titulo: "Heads up",
        corpo: h(Text, null, "The report now shows the last 90 days.")})}),
    cada({titulo: "Placement", descricao: "auto puts it at the bottom on a phone, near the thumb, and in the middle on a wide screen.",
      valores: ["center", "top", "bottom", "auto"],
      codigo: v => `<Dialog placement="${v}" open={open} onClose={close} title="Where it opens">…</Dialog>`,
      peca: v => h(ComBotao, {placement: v, rotulo: v, titulo: "Where it opens",
        corpo: h(Text, null, `placement ${v}`)})}),
    {
      title: "Only a button closes it",
      description: "dismissible={false}: tapping outside, the back button and the close button do nothing. The footer button is the way out.",
      code: `<Dialog dismissible={false} open={open} onClose={close} title="Saving your changes"
  footer={<Button tone="brand" onPress={close}>Done</Button>}>
  <Text>Keep this open until the upload ends.</Text>
</Dialog>`,
      render: () => h(ComBotao, {dismissible: false, rotulo: "Save changes", titulo: "Saving your changes",
        corpo: h(Text, null, "Keep this open until the upload ends."),
        rodape: (fechar) => h(Button, {tone: "brand", onPress: fechar}, "Done")}),
    },
    {
      title: "A quick look from a card",
      description: "Pass origin the ref of a View around the card: the dialog grows out of it and goes back into it when it closes. With reduced motion, it opens as usual.",
      code: `const card = useRef(null);

<View ref={card}>
  <Card onPress={() => setOpen(true)} accessibilityLabel="Arc chair">
    <Text weight={600}>Arc chair</Text>
    <Text tone="muted">Wood and fabric · $1,290</Text>
  </Card>
</View>
<Dialog open={open} onClose={() => setOpen(false)} title="Arc chair" origin={card}
  footer={<Button tone="brand" onPress={addToCart}>Add to cart</Button>}>
  <Text>Solid wood frame, washable fabric seat. Ships in 5 business days.</Text>
</Dialog>`,
      render: () => h(OlhadaRapida),
    },
  ],
};
