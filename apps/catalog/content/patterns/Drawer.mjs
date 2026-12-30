// PADRÃO do arquivo de PATTERN — ver o cabeçalho de `Button.mjs`.
//
// Fechando o `G-AXIS-01`, a medição do `G-COMP-01` ganhou forma: a média de 0,86 composição por
// componente escondia a distribuição real — **77 dos 90 componentes tinham ZERO**, e um punhado
// carregava tudo. As referências não têm essa forma: duas delas estão em cobertura total, e uma
// terceira só deixa infra de fora. O alvo, portanto, não é "subir a média": é **nenhum componente
// em zero**. Este arquivo é parte dessa cobertura.
import {createElement as h} from "react";
import {Drawer, Button, Field, Input, Select} from "../../../../packages/react/dist/index.js";
import {ComJanela} from "../_estado.mjs";

export default [
  // O lote 150 (04/12/2026): as alturas de parada da folha de baixo.
  {
    variant: "Bottom, with heights",
    name: "A sheet that stops at two heights",
    description: "snapPoints makes the bottom drawer rest at a peek and at a taller height: drag the handle and release — it picks the height by distance and by the speed of the hand, and below the smallest it closes. Past the tallest it resists.",
    uses: ["Drawer", "Button"],
    code: `<Button variant="outline" onPress={() => setOpen(true)}>Open sheet</Button>

<Drawer open={open} onClose={() => setOpen(false)} title="Filters" snapPoints={[0.4, 0.85]}>
  <Field label="Status"><Input readOnly value="Open" /></Field>
  <Field label="Owner"><Input readOnly value="Anyone" /></Field>
</Drawer>`,
    render: () => h(ComJanela, {
      gatilho: (abrir) => h(Button, {variant: "outline", onPress: abrir}, "Open sheet"),
      janela: (open, fechar) => h(Drawer, {open, onClose: fechar, title: "Filters", snapPoints: [0.4, 0.85]},
        h(Field, {label: "Status"}, h(Input, {readOnly: true, value: "Open"})),
        h(Field, {label: "Owner"}, h(Input, {readOnly: true, value: "Anyone"})))}),
  },
  {
    variant: "Right",
    name: "Detail panel beside the list",
    description: "The row stays on screen and the detail slides in beside it — the reason to pick a drawer over a dialog is exactly this: the context does not disappear.",
    uses: ["Drawer", "Button", "Field"],
    code: `<Button variant="outline" onPress={() => setOpen(true)}>Open run</Button>

<Drawer open={open} onClose={() => setOpen(false)} side="right" title="Run #4821">
  <Field label="Status"><Input readOnly value="waiting_approval" /></Field>
  <Field label="Started"><Input readOnly value="14:31" /></Field>
</Drawer>`,
    render: () => h(ComJanela, {
      gatilho: (abrir) => h(Button, {variant: "outline", onPress: abrir}, "Open run"),
      janela: (open, fechar) => h(Drawer, {open, onClose: fechar, side: "right", title: "Run #4821"},
        h(Field, {label: "Status"}, h(Input, {readOnly: true, value: "waiting_approval"})),
        h(Field, {label: "Started"}, h(Input, {readOnly: true, value: "14:31"})))}),
  },
  {
    variant: "Left",
    name: "Filters that stay open while you read",
    description: "Filters on the left, results on the right. A dialog would cover the results the filters are changing, which is the one thing a filter panel must not do.",
    uses: ["Drawer", "Select", "Button"],
    code: `<Button variant="outline" leadingIcon="funnel" onPress={() => setOpen(true)}>Filters</Button>

<Drawer open={open} onClose={() => setOpen(false)} side="left" title="Filters">
  <Field label="Status">
    <Select defaultValue="any" items={[{value: "any", label: "Any status"},
      {value: "running", label: "Running"}, {value: "failed", label: "Failed"}]} />
  </Field>
  <Field label="Owner">
    <Select defaultValue="anyone" items={[{value: "anyone", label: "Anyone"}, {value: "me", label: "Me"}]} />
  </Field>
  <Button variant="primary" fullWidth onPress={() => setOpen(false)}>Apply</Button>
</Drawer>`,
    render: () => h(ComJanela, {
      gatilho: (abrir) => h(Button, {variant: "outline", leadingIcon: "funnel", onPress: abrir}, "Filters"),
      janela: (open, fechar) => h(Drawer, {open, onClose: fechar, side: "left", title: "Filters"},
        h(Field, {label: "Status"}, h(Select, {defaultValue: "any", items: [{value: "any", label: "Any status"},
          {value: "running", label: "Running"}, {value: "failed", label: "Failed"}]})),
        h(Field, {label: "Owner"}, h(Select, {defaultValue: "anyone", items: [{value: "anyone", label: "Anyone"},
          {value: "me", label: "Me"}]})),
        h(Button, {variant: "primary", fullWidth: true, onPress: fechar}, "Apply"))}),
  },
];
