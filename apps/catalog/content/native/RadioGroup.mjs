// O RadioGroup do nativo no site (bloco 1, o grupo 1 — 23/10/2026). Todo valor das props do tipo em exemplo.
// Cada exemplo guarda a própria escolha: tocar numa linha escolhe, como no telefone.
import {createElement as h, useState} from "react";
import {Button, RadioGroup, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const largura = {display: "grid", gap: "var(--space-6)", width: "min(28rem, 100%)"};

// O grupo com a escolha guardada aqui: `props` vão para o RadioGroup, `itens` são os filhos.
function Grupo({inicio = "standard", props, itens}) {
  const [valor, setValor] = useState(inicio);
  return h(RadioGroup, {label: "Delivery", value: valor, onValueChange: setValor, ...props}, ...(itens ?? ENTREGA()));
}
const ENTREGA = () => [
  h(RadioGroup.Item, {key: "s", value: "standard", label: "Standard", description: "5 to 7 working days"}),
  h(RadioGroup.Item, {key: "e", value: "express", label: "Express", description: "2 to 3 working days"}),
];
const ITENS_DO_CODIGO = `  <RadioGroup.Item value="standard" label="Standard" description="5 to 7 working days" />
  <RadioGroup.Item value="express" label="Express" description="2 to 3 working days" />`;

// A escolha que o botão cobra: o erro aparece até escolher.
function Envio() {
  const [valor, setValor] = useState(undefined);
  const [erro, setErro] = useState(undefined);
  return h("div", {style: largura},
    h(RadioGroup, {label: "How should we send it?", required: true, description: "You can change this until the parcel leaves.",
      error: erro, value: valor, onValueChange: (v) => { setValor(v); setErro(undefined); }}, ...ENTREGA()),
    h(Button, {onPress: () => setErro(valor ? undefined : "Pick one to continue.")}, "Continue"));
}

export default {
  install: 'import {RadioGroup} from "@aurea-uds/native";',
  description: "A group of options where one stays chosen, and each RadioGroup.Item is the whole tappable row. The group draws its name above the options, its description under the name and its error under the options, as on the web.",
  api: {
    label: "The group's name (\"Delivery\"): drawn above the options, as on the web, and said by the screen reader.",
    labelHidden: "Keeps the name off the screen; the screen reader still says it.",
    value: "The value of the chosen item. Controlled: the screen keeps it.",
    defaultValue: "The item chosen at the start, when the group keeps the choice itself.",
    onValueChange: "Called with the value of the item touched.",
    description: "A sentence under the group's name, above the options.",
    error: "A sentence under the options: the marks and the name turn danger, and the screen reader hears it on each option.",
    required: "The asterisk after the name, as on the web. The screen still checks the choice.",
    orientation: "vertical (the default) stacks the items; horizontal puts them in a row. 12 between items either way.",
    indicatorPlacement: "Which side of the row the mark sits on, for every item: end (the default) or start; none, only with variant=\"card\", removes it — the card itself shows the choice. An item's own indicatorPlacement wins.",
    variant: "list (the default) is the row; card makes each item a whole tappable card — the choice card, with the Card's skin, and the selected card on the chosen one.",
    children: "RadioGroup.Item elements (value, label, description, icon, disabled, invalid, indicatorPlacement). Between them a Separator fits; on a card, children of the item hold the price or the list of what it includes.",
  },
  examples: [
    {
      title: "Usage",
      code: `const [delivery, setDelivery] = useState("standard");
<RadioGroup label="Delivery" value={delivery} onValueChange={setDelivery}>
${ITENS_DO_CODIGO}
</RadioGroup>`,
      render: () => h("div", {style: largura}, h(Grupo)),
    },
    cada({titulo: "Orientation", descricao: "vertical stacks the items; horizontal puts them side by side.",
      valores: ["vertical", "horizontal"], estilo: largura,
      codigo: v => `<RadioGroup orientation="${v}" label="Delivery" value={delivery} onValueChange={setDelivery}>\n${ITENS_DO_CODIGO}\n</RadioGroup>`,
      peca: v => h(Grupo, {props: {orientation: v}})}),
    cada({titulo: "Indicator placement", descricao: "The mark at the end of the row (the default) or at the start.",
      valores: ["end", "start"], estilo: largura,
      codigo: v => `<RadioGroup indicatorPlacement="${v}" label="Delivery" value={delivery} onValueChange={setDelivery}>\n${ITENS_DO_CODIGO}\n</RadioGroup>`,
      peca: v => h(Grupo, {props: {indicatorPlacement: v}})}),
    {
      title: "Cards without the mark",
      description: "indicatorPlacement=\"none\" on cards: the selected card shows the choice, with no dot.",
      code: `<RadioGroup variant="card" indicatorPlacement="none" label="Plan" value={plan} onValueChange={setPlan}>
  <RadioGroup.Item value="basic" label="Basic" description="For one person" />
  <RadioGroup.Item value="team" label="Team" description="Up to 10 people" />
</RadioGroup>`,
      render: () => h("div", {style: largura}, h(Grupo, {inicio: "team", props: {variant: "card", indicatorPlacement: "none", label: "Plan"}, itens: [
        h(RadioGroup.Item, {key: "b", value: "basic", label: "Basic", description: "For one person"}),
        h(RadioGroup.Item, {key: "t", value: "team", label: "Team", description: "Up to 10 people"})]})),
    },
    cada({titulo: "Variants", descricao: "list is the row; card makes every item a card, and the chosen one the selected card. The card's children are text to read: the whole card is already the target.",
      valores: ["list", "card"], estilo: largura,
      codigo: v => `<RadioGroup variant="${v}" label="Plan" value={plan} onValueChange={setPlan}>
  <RadioGroup.Item value="basic" label="Basic" description="For one person">
    <Text weight={600}>Free</Text>
  </RadioGroup.Item>
  <RadioGroup.Item value="team" label="Team" description="Up to 10 people">
    <Text weight={600}>$12 a month</Text>
  </RadioGroup.Item>
</RadioGroup>`,
      peca: v => h(Grupo, {inicio: "team", props: {variant: v, label: "Plan"}, itens: [
        h(RadioGroup.Item, {key: "b", value: "basic", label: "Basic", description: "For one person"}, h(Text, {weight: 600}, "Free")),
        h(RadioGroup.Item, {key: "t", value: "team", label: "Team", description: "Up to 10 people"}, h(Text, {weight: 600}, "$12 a month")),
      ]})}),
    {
      title: "With icons",
      description: "An icon before the text; the chosen item draws its filled form.",
      code: `<RadioGroup label="Receive at" value={place} onValueChange={setPlace}>
  <RadioGroup.Item value="home" label="Home" description="Delivered to your door" icon="house" />
  <RadioGroup.Item value="pickup" label="Pick-up" description="Collect it at the counter" icon="user" />
</RadioGroup>`,
      render: () => h("div", {style: largura}, h(Grupo, {inicio: "home", props: {label: "Receive at"}, itens: [
        h(RadioGroup.Item, {key: "h", value: "home", label: "Home", description: "Delivered to your door", icon: "house"}),
        h(RadioGroup.Item, {key: "p", value: "pickup", label: "Pick-up", description: "Collect it at the counter", icon: "user"}),
      ]})),
    },
    {
      title: "States",
      description: "invalid paints the group in danger; disabled turns it off. Both also exist on a single item.",
      code: `<RadioGroup label="Delivery" value={delivery} onValueChange={setDelivery} invalid>
${ITENS_DO_CODIGO}
</RadioGroup>
<RadioGroup label="Delivery" value="standard" disabled>
${ITENS_DO_CODIGO}
</RadioGroup>`,
      render: () => h("div", {style: largura}, h(Grupo, {props: {invalid: true}}), h(Grupo, {props: {disabled: true}})),
    },
    {
      title: "Without the name on screen",
      description: "labelHidden: when the question is already written above the group.",
      code: `<RadioGroup label="Delivery" labelHidden value={delivery} onValueChange={setDelivery}>
${ITENS_DO_CODIGO}
</RadioGroup>`,
      render: () => h("div", {style: largura}, h(Grupo, {props: {labelHidden: true}})),
    },
    {
      title: "Description, error and required",
      description: "Touch Continue with nothing chosen: the error shows under the options and goes away with the choice.",
      code: `<RadioGroup label="How should we send it?" required
  description="You can change this until the parcel leaves."
  error={error} value={delivery} onValueChange={(v) => { setDelivery(v); setError(undefined); }}>
${ITENS_DO_CODIGO}
</RadioGroup>
<Button onPress={() => setError(delivery ? undefined : "Pick one to continue.")}>Continue</Button>`,
      render: () => h(Envio),
    },
    {
      title: "Starts chosen",
      description: "defaultValue: the group keeps the choice itself, with no state in the screen.",
      code: `<RadioGroup label="Delivery" defaultValue="express">
${ITENS_DO_CODIGO}
</RadioGroup>`,
      render: () => h("div", {style: largura}, h(RadioGroup, {label: "Delivery", defaultValue: "express"}, ...ENTREGA())),
    },
  ],
};
