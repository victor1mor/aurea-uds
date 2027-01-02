// O InputGroupAddon do nativo no site (bloco 1, o 5-A — 23/10/2026): o encaixe dentro do `InputGroup`. O tipo não tem lista
// fechada de valores; os exemplos mostram o lado, que é a ordem do JSX.
import {createElement as h, useState} from "react";
import {Field, Icon, IconButton, Input, InputGroup, InputGroupAddon, Text} from "../../../../packages/native/dist/index.js";

const largo = {width: "min(24rem, 100%)"};

function ComLimpar() {
  const [texto, setTexto] = useState("Weekly report");
  return h(Field, {label: "Report name"}, h(InputGroup, null,
    h(Input, {value: texto, onChangeText: setTexto}),
    h(InputGroupAddon, null, h(IconButton, {name: "x", label: "Clear the name", size: "sm", onPress: () => setTexto("")}))));
}

// A nota com o contador numa linha própria, embaixo.
function Nota() {
  const [nota, setNota] = useState("Ring the side door.");
  return h(Field, {label: "Note for the driver"}, h(InputGroup, null,
    h(InputGroupAddon, {side: "end", layout: "block"}, h(Text, {size: "xs", tone: "muted"}, `${nota.length} of 140`)),
    h(Input, {value: nota, onChangeText: setNota, maxLength: 140})));
}

export default {
  install: 'import {InputGroup, InputGroupAddon} from "@aurea-uds/native";',
  api: {
    side: "start or end: the end of the box it sits at, wherever it is written. Without it, the JSX order.",
    layout: "inline (the default) sits beside the field; block takes a line of its own, above the field (start) or under it (end).",
    testID: "Test id of the slot.",
  },
  examples: [
    {
      title: "Usage",
      description: "The group draws the box — fill, height, focus — and the field inside stops drawing its own. The addon holds what sits glued to it.",
      code: `<Field label="Email">
  <InputGroup>
    <InputGroupAddon><Icon name="envelope-simple" size="sm" /></InputGroupAddon>
    <Input keyboardType="email-address" placeholder="name@company.com" />
  </InputGroup>
</Field>`,
      render: () => h("div", {style: largo}, h(Field, {label: "Email"}, h(InputGroup, null,
        h(InputGroupAddon, null, h(Icon, {name: "envelope-simple", size: "sm"})),
        h(Input, {keyboardType: "email-address", placeholder: "name@company.com"})))),
    },
    {
      title: "Before and after",
      description: "A text prefix in front and a unit behind: the side is where the addon is written.",
      code: `<Field label="Website">
  <InputGroup>
    <InputGroupAddon><Text tone="muted">https://</Text></InputGroupAddon>
    <Input placeholder="your-site" autoCapitalize="none" />
    <InputGroupAddon><Text tone="muted">.com</Text></InputGroupAddon>
  </InputGroup>
</Field>`,
      render: () => h("div", {style: largo}, h(Field, {label: "Website"}, h(InputGroup, null,
        h(InputGroupAddon, null, h(Text, {tone: "muted"}, "https://")),
        h(Input, {placeholder: "your-site", autoCapitalize: "none"}),
        h(InputGroupAddon, null, h(Text, {tone: "muted"}, ".com"))))),
    },
    {
      title: "A button behind",
      description: "An addon can hold a button; it keeps its own name for the screen reader.",
      code: `const [name, setName] = useState("Weekly report");

<Field label="Report name">
  <InputGroup>
    <Input value={name} onChangeText={setName} />
    <InputGroupAddon>
      <IconButton name="x" label="Clear the name" size="sm" onPress={() => setName("")} />
    </InputGroupAddon>
  </InputGroup>
</Field>`,
      render: () => h("div", {style: largo}, h(ComLimpar)),
    },
    {
      title: "Which end",
      description: "side puts the addon at that end, wherever it is written. Without side, the order of the JSX decides.",
      code: `<Field label="Price">
  <InputGroup>
    <Input defaultValue="120" keyboardType="numeric" />
    <InputGroupAddon side="start" layout="inline"><Text tone="muted">$</Text></InputGroupAddon>
    <InputGroupAddon side="end"><Text tone="muted">a month</Text></InputGroupAddon>
  </InputGroup>
</Field>`,
      render: () => h("div", {style: largo}, h(Field, {label: "Price"}, h(InputGroup, null,
        h(Input, {defaultValue: "120", keyboardType: "numeric"}),
        h(InputGroupAddon, {side: "start", layout: "inline"}, h(Text, {tone: "muted"}, "$")),
        h(InputGroupAddon, {side: "end"}, h(Text, {tone: "muted"}, "a month"))))),
    },
    {
      title: "A line of its own",
      description: "layout=\"block\" with side: the count sits under the field, inside the same box.",
      code: `<Field label="Note for the driver">
  <InputGroup>
    <InputGroupAddon side="end" layout="block">
      <Text size="xs" tone="muted">{note.length} of 140</Text>
    </InputGroupAddon>
    <Input value={note} onChangeText={setNote} maxLength={140} />
  </InputGroup>
</Field>`,
      render: () => h("div", {style: largo}, h(Nota)),
    },
  ],
};
