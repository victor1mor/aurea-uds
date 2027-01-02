// O Switch do nativo no site (bloco 1, o 5-A — 23/10/2026): o interruptor da Aurea (não o do sistema), controlado —
// cada exemplo guarda o próprio estado e responde ao toque. Todo valor das props do tipo em exemplo.
import {createElement as h, useState} from "react";
import {Card, Stack, Switch, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const coluna = {display: "grid", gap: "var(--space-3)", width: "fit-content", maxWidth: "min(26rem, 100%)"};

function Interruptor({inicial = false, ...props}) {
  const [ligado, setLigado] = useState(inicial);
  return h(Switch, {checked: ligado, onChange: setLigado, ...props});
}

// A lista de ajustes, com a chave no fim de cada linha.
const linhaInteira = {display: "grid", gap: "var(--space-4)", width: "min(22rem, 100%)"};

const LONGO = "Unlock with fingerprint on this phone, and ask again after five minutes away";

export default {
  install: 'import {Switch} from "@aurea-uds/native";',
  api: {
    label: "The text beside the track, and the name the screen reader hears. Inside a Field without a label, the Field's label names it.",
    description: "A muted line under the label. As text it is also the hint the screen reader reads.",
    checked: "Whether it is on. Controlled: the screen keeps the state.",
    onChange: "Called with the new value on every touch.",
    onCheckedChange: "The same as onChange, with the name the web Switch also has: called with the new value, true or false.",
    indicatorPlacement: "start (the default) draws the track before the text; end puts the text first and the track at the end of the row.",
    labelHidden: "Keeps the text off the screen; the screen reader still says the label and reads the description as the hint.",
    disabled: "Dims the row; the touch does nothing and it is announced as disabled.",
    size: "The size step: the track is the control height wide and half of it tall.",
    align: "Where the track sits against the text: center (the default) on the middle of the block; start on the middle of the first line, for a long label.",
    accessibilityLabel: "The name for the screen reader when it should not be written beside the track — a list row that already shows it. It wins over label.",
    style: "Style for the row.",
    testID: "Test id of the row.",
  },
  examples: [
    {
      title: "Usage",
      description: "Aurea's own track and thumb, not the system's switch; with reduced motion the thumb jumps instead of sliding.",
      code: `const [alerts, setAlerts] = useState(true);

<Switch label="Price alerts" checked={alerts} onChange={setAlerts} />`,
      render: () => h(Interruptor, {inicial: true, label: "Price alerts"}),
    },
    {
      // O mesmo caso da página da web ("On a surface", lote 114 — 27/11/2026): os exemplos dos dois alvos mostram os
      // mesmos casos.
      title: "On a surface",
      description: "Inside a Card, with the section title above: the setting reads as part of that area.",
      code: `<Card>
  <Stack>
    <Text weight={600}>Notifications</Text>
    <Switch label="Email" checked={email} onChange={setEmail} />
    <Switch label="Push" checked={push} onChange={setPush} />
  </Stack>
</Card>`,
      render: () => h("div", {style: {width: "min(26rem, 100%)"}},
        h(Card, null, h(Stack, null,
          h(Text, {weight: 600}, "Notifications"),
          h(Interruptor, {inicial: true, label: "Email"}),
          h(Interruptor, {label: "Push"})))),
    },
    cada({titulo: "Sizes", descricao: "The touch scale: the track is as wide as the control is tall.",
      valores: ["sm", "md", "lg"], coluna: true,
      codigo: v => `<Switch size="${v}" label="Size ${v}" checked={on} onChange={setOn} />`,
      peca: v => h(Interruptor, {size: v, label: `Size ${v}`, inicial: true})}),
    {
      title: "Description",
      code: `<Switch label="Unlock with fingerprint"
  description="Asks again after five minutes away."
  checked={unlock} onChange={setUnlock} />`,
      render: () => h(Interruptor, {label: "Unlock with fingerprint", description: "Asks again after five minutes away."}),
    },
    cada({titulo: "Alignment", descricao: "center puts the track on the middle of the text; start puts it on the middle of the first line, for a label that wraps.",
      valores: ["center", "start"], estilo: coluna,
      codigo: v => `<Switch align="${v}" label="${LONGO}" checked={unlock} onChange={setUnlock} />`,
      peca: v => h(Interruptor, {align: v, label: LONGO})}),
    {
      title: "Disabled",
      code: `<Switch label="Managed by your company" checked disabled />
<Switch label="Not available on this device" disabled />`,
      render: () => h("div", {style: coluna},
        h(Switch, {label: "Managed by your company", checked: true, disabled: true}),
        h(Switch, {label: "Not available on this device", disabled: true})),
    },
    {
      title: "Named, not written",
      description: "With accessibilityLabel and no label, the track stands alone and still has a name.",
      code: `<Switch accessibilityLabel="Notifications for this report" checked={on} onChange={setOn} />`,
      render: () => h(Interruptor, {accessibilityLabel: "Notifications for this report"}),
    },
    {
      title: "Track at the end",
      description: "indicatorPlacement=\"end\": the text on the left, the track at the end of the row, as in a settings list. start, the default, puts the track first.",
      code: `<Switch label="Weekly summary" indicatorPlacement="start" checked={weekly} onChange={setWeekly} />
<Switch label="Download on Wi-Fi only" indicatorPlacement="end" checked={wifiOnly} onChange={setWifiOnly} />
<Switch label="Keep the screen on" description="While a recipe is open." indicatorPlacement="end"
  checked={awake} onChange={setAwake} />`,
      render: () => h("div", {style: linhaInteira},
        h(Interruptor, {label: "Weekly summary", indicatorPlacement: "start"}),
        h(Interruptor, {label: "Download on Wi-Fi only", indicatorPlacement: "end", inicial: true}),
        h(Interruptor, {label: "Keep the screen on", description: "While a recipe is open.", indicatorPlacement: "end"})),
    },
    {
      title: "Text off screen",
      description: "labelHidden when the row already writes the name: the track stands alone and still has a name.",
      code: `<View style={{flexDirection: "row", justifyContent: "space-between", alignItems: "center"}}>
  <Text>Kitchen lights</Text>
  <Switch label="Kitchen lights" labelHidden checked={kitchen} onChange={setKitchen} />
</View>`,
      render: () => h("div", {style: {display: "flex", justifyContent: "space-between", alignItems: "center", width: "min(22rem, 100%)"}},
        h(Text, null, "Kitchen lights"), h(Interruptor, {label: "Kitchen lights", labelHidden: true, inicial: true})),
    },
  ],
};
