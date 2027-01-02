// O Field do nativo no site (bloco 1, o 5-A — 23/10/2026): rótulo, controle, dica e erro, rodando pelo
// `react-native-web`. Todo valor das props do tipo em exemplo (`api-surface-native.json`).
import {createElement as h} from "react";
import {Field, Input, OTPField} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const largura = {width: "min(24rem, 100%)"};
const coluna = {display: "grid", gap: "var(--space-4)", width: "min(24rem, 100%)"};

export default {
  install: 'import {Field} from "@aurea-uds/native";',
  api: {
    label: "The label above the control, and the control's name: React Native has no htmlFor, so the Field passes it to the control inside by context.",
    description: "A sentence of help under the control. The hint stays a short note; the screen reader reads the error, the hint, then the description.",
    orientation: "vertical (the default) puts the label above; horizontal puts the label and the hint in a column beside the control, with the description and the error under the control.",
    labelWidth: "The width of the label column when horizontal: points, a percentage string or auto. 192 without it, which leaves little room on a narrow phone.",
    name: "The key of this field in the Form's errors: its messages show here and turn the control invalid.",
    hint: "Help text under the control. As text it is the hint the screen reader reads, outside the name.",
    error: "Shown under the control when the value is rejected. Present means invalid: the control knows it by context, and the screen reader reads the error first, then the hint.",
    disabled: "Disables the control inside.",
    size: "The size step the control inside takes, when it does not set its own.",
    required: "The asterisk after the label, in the error color, as on the web. It is drawn only: React Native has no required state for the screen reader.",
    children: "The control. Input, Textarea, Select, OTPField, FileInput and the rest read the label, the hint, the error and the size from the Field.",
  },
  examples: [
    {
      title: "Usage",
      code: `<Field label="Email" hint="We use it to sign you in.">
  <Input placeholder="name@example.com" keyboardType="email-address" />
</Field>`,
      render: () => h("div", {style: largura}, h(Field, {label: "Email", hint: "We use it to sign you in."},
        h(Input, {placeholder: "name@example.com", keyboardType: "email-address"}))),
    },
    cada({titulo: "Sizes", descricao: "The size step goes down to the control inside.",
      valores: ["sm", "md", "lg"], estilo: coluna,
      codigo: v => `<Field size="${v}" label="Name, ${v}"><Input placeholder="Ada Lovelace" /></Field>`,
      peca: v => h(Field, {size: v, label: `Name, ${v}`}, h(Input, {placeholder: "Ada Lovelace"}))}),
    {
      title: "Error",
      description: "The error shows under the hint, marks the control as invalid and is read first by the screen reader.",
      code: `<Field label="Email" hint="We use it to sign you in." error="Enter an email like name@example.com.">
  <Input defaultValue="ada@" keyboardType="email-address" />
</Field>`,
      render: () => h("div", {style: largura}, h(Field, {label: "Email", hint: "We use it to sign you in.",
        error: "Enter an email like name@example.com."}, h(Input, {defaultValue: "ada@", keyboardType: "email-address"}))),
    },
    {
      title: "Disabled",
      code: `<Field label="Account number" disabled>
  <Input defaultValue="0042-7" />
</Field>`,
      render: () => h("div", {style: largura}, h(Field, {label: "Account number", disabled: true}, h(Input, {defaultValue: "0042-7"}))),
    },
    {
      title: "Other controls",
      description: "Any Aurea control inside reads the Field: here the code field takes its name from the label.",
      code: `<Field label="Code sent by SMS" hint="Six digits.">
  <OTPField length={6} />
</Field>`,
      render: () => h("div", {style: {width: "fit-content", maxWidth: "min(24rem, 100%)"}}, h(Field, {label: "Code sent by SMS", hint: "Six digits."}, h(OTPField, {length: 6}))),
    },
    {
      title: "Required",
      description: "required adds the asterisk after the label.",
      code: `<Field label="Email" required>
  <Input placeholder="ana@example.com" />
</Field>`,
      render: () => h("div", {style: largura}, h(Field, {label: "Email", required: true}, h(Input, {placeholder: "ana@example.com"}))),
    },
    {
      title: "Description",
      description: "A full sentence under the control, apart from the short hint.",
      code: `<Field label="Username" description="Lowercase letters and numbers. You can change it once a month.">
  <Input placeholder="ana.souza" autoCapitalize="none" />
</Field>`,
      render: () => h("div", {style: largura}, h(Field, {label: "Username",
        description: "Lowercase letters and numbers. You can change it once a month."},
        h(Input, {placeholder: "ana.souza", autoCapitalize: "none"}))),
    },
    {
      title: "Label beside the control",
      description: "orientation=\"horizontal\" with labelWidth: the settings row. The description stays under the control. vertical, the default, puts the label above.",
      code: `<Field label="Street" orientation="vertical">
  <Input defaultValue="Rua da Praia" />
</Field>
<Field label="City" orientation="horizontal" labelWidth={88}>
  <Input defaultValue="Porto Alegre" />
</Field>
<Field label="Radius" hint="km" orientation="horizontal" labelWidth={88}
  description="Deliveries are offered inside this distance.">
  <Input defaultValue="12" keyboardType="numeric" />
</Field>`,
      render: () => h("div", {style: coluna},
        h(Field, {label: "Street", orientation: "vertical"}, h(Input, {defaultValue: "Rua da Praia"})),
        h(Field, {label: "City", orientation: "horizontal", labelWidth: 88}, h(Input, {defaultValue: "Porto Alegre"})),
        h(Field, {label: "Radius", hint: "km", orientation: "horizontal", labelWidth: 88,
          description: "Deliveries are offered inside this distance."}, h(Input, {defaultValue: "12", keyboardType: "numeric"}))),
    },
  ],
};
