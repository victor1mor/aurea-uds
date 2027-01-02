// O ConfirmDialog do nativo no site (bloco 1, o grupo 1 — 23/10/2026). Fechado no começo: a página mostra o botão que o
// abre, e o toque abre a caixa de verdade. Tocar fora não fecha — é a diferença dele para o Dialog.
import {createElement as h, useState} from "react";
import {Button, ConfirmDialog, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const coluna = {display: "grid", gap: "var(--space-3)", justifyItems: "start"};

// O botão, a caixa e o que aconteceu: `props` são as da caixa, `rotulo` o do botão que a abre.
function ComPergunta({rotulo, tom, props, feito}) {
  const [aberta, setAberta] = useState(false);
  const [resposta, setResposta] = useState(null);
  return h("div", {style: coluna},
    h(Button, {appearance: "outline", tone: tom, onPress: () => { setResposta(null); setAberta(true); }}, rotulo),
    resposta && h(Text, {tone: "muted"}, resposta),
    h(ConfirmDialog, {...props, open: aberta,
      onConfirm: () => { setAberta(false); setResposta(feito); },
      onCancel: () => { setAberta(false); setResposta("Cancelled."); }}));
}

export default {
  install: 'import {ConfirmDialog} from "@aurea-uds/native";',
  api: {
    cancelLabel: "The way out, before the confirm button in reading order. Without it, the strings phrase (\"Cancel\"). On a touch screen the focus is not moved to it: the screen reader reads the description first.",
    confirmLabel: "Name the action, not the agreement: \"Delete\" tells what the button does. Without it, the strings phrase (\"Continue\").",
    onCancel: "Required. Fires on the cancel button and on Android's Back button. A tap outside does NOT close this dialog.",
    icon: "An icon in a circle above the title: the registry name or your own icon. Decorative — the title says what it is.",
    iconTone: "The color of the icon's circle: neutral, brand, info, success, warning or danger. Without it, danger when destructive and neutral otherwise.",
    placement: "Where it opens: center (default), top, bottom, or auto — at the bottom on a narrow screen.",
    testID: "The id for tests; the two buttons get the same id with -cancelar and -confirmar.",
  },
  examples: [
    {
      title: "Usage",
      code: `const [open, setOpen] = useState(false);
<Button appearance="outline" tone="danger" onPress={() => setOpen(true)}>Delete report</Button>
<ConfirmDialog
  open={open}
  title="Delete this report?"
  description="It leaves every dashboard, and it cannot be brought back."
  confirmLabel="Delete"
  destructive
  onConfirm={() => { setOpen(false); remove(); }}
  onCancel={() => setOpen(false)}
/>`,
      render: () => h(ComPergunta, {rotulo: "Delete report", tom: "danger", feito: "Deleted.",
        props: {title: "Delete this report?", description: "It leaves every dashboard, and it cannot be brought back.",
          confirmLabel: "Delete", destructive: true}}),
    },
    {
      title: "Not destructive",
      description: "Without destructive the confirm button is the brand one: for a decision that matters but destroys nothing.",
      code: `<ConfirmDialog
  open={open}
  title="Publish the report?"
  description="Everyone in the workspace will see it."
  confirmLabel="Publish"
  cancelLabel="Not yet"
  onConfirm={publish}
  onCancel={close}
/>`,
      render: () => h(ComPergunta, {rotulo: "Publish report", feito: "Published.",
        props: {title: "Publish the report?", description: "Everyone in the workspace will see it.",
          confirmLabel: "Publish", cancelLabel: "Not yet"}}),
    },
    {
      title: "Icon",
      description: "icon draws it above the title. destructive makes it red; iconTone chooses another color.",
      code: `<ConfirmDialog open={open} icon="trash" destructive title="Delete this report?"
  description="It cannot be brought back." confirmLabel="Delete" onConfirm={remove} onCancel={close} />
<ConfirmDialog open={open} icon="check-circle" iconTone="success" title="Publish the report?"
  description="Everyone in the workspace will see it." confirmLabel="Publish" onConfirm={publish} onCancel={close} />`,
      render: () => h("div", {style: {display: "flex", flexWrap: "wrap", gap: "var(--space-3)"}},
        h(ComPergunta, {rotulo: "Delete", tom: "danger", feito: "Deleted.",
          props: {icon: "trash", destructive: true, title: "Delete this report?", description: "It cannot be brought back.",
            confirmLabel: "Delete"}}),
        h(ComPergunta, {rotulo: "Publish", feito: "Published.",
          props: {icon: "check-circle", iconTone: "success", title: "Publish the report?",
            description: "Everyone in the workspace will see it.", confirmLabel: "Publish"}})),
    },
    cada({titulo: "Icon tones", descricao: "The color of the circle behind the icon.",
      valores: ["neutral", "brand", "info", "success", "warning", "danger"],
      codigo: v => `<ConfirmDialog open={open} icon="info" iconTone="${v}" title="Send the report?"
  description="It goes to the whole team." onConfirm={send} onCancel={close} />`,
      peca: v => h(ComPergunta, {rotulo: v, feito: "Sent.",
        props: {icon: "info", iconTone: v, title: "Send the report?", description: "It goes to the whole team."}})}),
    cada({titulo: "Placement", descricao: "bottom opens it near the thumb, top under the status bar. auto is the bottom on a phone and the center from 640 up. Without placement, the center.",
      valores: ["center", "bottom", "top", "auto"],
      codigo: v => `<ConfirmDialog open={open} placement="${v}" title="Leave the form?"
  description="What you typed is not saved." onConfirm={leave} onCancel={close} />`,
      peca: v => h(ComPergunta, {rotulo: v, feito: "Left the form.",
        props: {placement: v, title: "Leave the form?", description: "What you typed is not saved."}})}),
    {
      title: "Default labels",
      description: "Without labels the buttons say the strings phrases, \"Cancel\" and \"Continue\" — in Portuguese with ptBR.",
      code: `<ConfirmDialog open={open} title="Leave the form?" description="What you typed is not saved."
  onConfirm={leave} onCancel={close} />`,
      render: () => h(ComPergunta, {rotulo: "Leave the form", feito: "Left the form.",
        props: {title: "Leave the form?", description: "What you typed is not saved."}}),
    },
  ],
};
