import {createElement as h} from "react";
import {Field, Input, Select, Textarea, Switch, Range} from "../../../packages/react/dist/index.js";
// Auditoria Codex, lote C, grupo W3 (11/12/2026): o exemplo que funciona como num app.
import {RotulosAoLado} from "./_campos-vivos.mjs";

const stack = {display: "grid", gap: "var(--space-4)", width: "min(420px, 100%)"};

export default {
  description:
    "Field is the label, the help text and the error of a control, bound together. It gives one " +
    "unnamed control a real <label for> and a matching id, so clicking the label focuses it and " +
    "the screen reader gets a precise name. Field organises; Input " +
    "is the control. That distinction is why they are two components.",

  install: 'import {Field, Input} from "@aurea-uds/react";',

  features: [
    "One unnamed native control or documented Aurea control gets a real <label for> and a matching id; arbitrary wrappers become groups.",
    "hint and error are descriptions via aria-describedby; they never become the accessible name.",
    "error also marks the focal control invalid — a red field alone tells a colour-blind user nothing.",
    "A child with its own accessible name (label or ARIA), or several children, makes Field a named group instead of adding a second label.",
    "The label is required by the type. A field with no label is not a field, it is a box.",
  ],

  examples: [
    {
      title: "Required",
      description: "required puts the red asterisk after the label and required on the control — the control is what tells the screen reader. The asterisk is hidden from it.",
      code: '<Field label="E-mail" required><Input type="email" /></Field>',
      render: () => h("div", {style: {width: "100%", maxWidth: "22rem"}}, h(Field, {label: "E-mail", required: true}, h(Input, {type: "email"}))),
    },
    {
      title: "With hint",
      description: "Label, control and help in one block. The hint explains, it does not repeat the label.",
      code: [
        '<Field label="Email" hint="We never share it.">',
        '  <Input type="email" placeholder="you@example.com" />',
        '</Field>',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Field, {label: "Email", hint: "We never share it."},
          h(Input, {type: "email", placeholder: "you@example.com"}))),
    },
    {
      title: "With error",
      description: "The error joins the hint in the accessible description and marks the control invalid. Never colour alone.",
      code: [
        '<Field label="Workspace slug" error="Already taken.">',
        '  <Input defaultValue="aurea" />',
        '</Field>',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Field, {label: "Workspace slug", error: "Already taken."}, h(Input, {defaultValue: "aurea"}))),
    },
    {
      title: "Any control",
      description: "A single unnamed control gets a real label; a control with its own accessible name stays named by itself inside the Field group.",
      code: [
        '<Field label="Region"><Select>…</Select></Field>',
        '<Field label="Notes"><Textarea rows={3} /></Field>',
        '<Field label="Volume"><Range defaultValue={60} /></Field>',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Field, {label: "Region"}, h(Select, {defaultValue: "eu"},
          h("option", {value: "eu"}, "Europe"), h("option", {value: "us"}, "United States"))),
        h(Field, {label: "Notes"}, h(Textarea, {rows: 3, defaultValue: "Internal tooling."})),
        h(Field, {label: "Volume"}, h(Range, {defaultValue: 60}))),
    },
    {
      title: "Required and disabled",
      description: "State belongs to the control, not to the wrapper: Field only shows what the control already is.",
      code: [
        '<Field label="Name" hint="Required"><Input required /></Field>',
        '<Field label="Plan"><Input defaultValue="Pro" disabled /></Field>',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Field, {label: "Name", hint: "Required"}, h(Input, {required: true, placeholder: "Your name"})),
        h(Field, {label: "Plan"}, h(Input, {defaultValue: "Pro", disabled: true}))),
    },
    {
      title: "Size and disabled from the Field",
      description: "size and disabled on the Field reach the control inside, as on native — the control's own value wins. "
        + "When the error appears or goes away, its line opens and closes with a spring; when the message changes, only the "
        + "new words rise in. With reduced motion, nothing moves.",
      code: [
        '<Field label="Coupon" size="sm"><Input defaultValue="SPRING" /></Field>',
        '<Field label="Name" size="md"><Input defaultValue="Ana Prado" /></Field>',
        '<Field label="Notes" size="lg"><Input defaultValue="Leave at the door" /></Field>',
        '<Field label="Plan" disabled><Input defaultValue="Pro" /></Field>',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Field, {label: "Coupon", size: "sm"}, h(Input, {defaultValue: "SPRING"})),
        h(Field, {label: "Name", size: "md"}, h(Input, {defaultValue: "Ana Prado"})),
        h(Field, {label: "Notes", size: "lg"}, h(Input, {defaultValue: "Leave at the door"})),
        h(Field, {label: "Plan", disabled: true}, h(Input, {defaultValue: "Pro"}))),
    },
    {
      title: "Label beside the control",
      description: "orientation=\"horizontal\" puts the label to the left of the control — the settings-form row. "
        + "The error still falls under the control, because it talks about the value.",
      code: [
        '<Field label="Display name" orientation="horizontal"><Input defaultValue="Ana Prado" /></Field>',
        '<Field label="Handle" orientation="horizontal" error="Already taken."><Input defaultValue="ana" /></Field>',
      ].join("\n"),
      render: () => h("div", {style: {...stack, width: "min(520px, 100%)"}},
        h(Field, {label: "Display name", orientation: "horizontal"}, h(Input, {defaultValue: "Ana Prado"})),
        h(Field, {label: "Handle", orientation: "horizontal", error: "Already taken."}, h(Input, {defaultValue: "ana"}))),
    },
    {
      title: "Labels beside the field",
      description: "With orientation=\"horizontal\", labelWidth=\"auto\" sizes the label column to that field's own label — right for a field on its own. Fields stacked in a form line up only with a width they share, here var(--space-16), instead of the 12rem token. Edit and send either form.",
      code: `const [joined, setJoined] = useState(false);

<form onSubmit={(e) => { e.preventDefault(); setJoined(true); }}>
  <Field label="Email" orientation="horizontal" labelWidth="auto">
    <Input type="email" defaultValue="kate@example.com" />
  </Field>
  <Button type="submit" variant="primary">{joined ? "Subscribed" : "Subscribe"}</Button>
</form>

<form onSubmit={save}>
  <Field label="Name" orientation="horizontal" labelWidth="var(--space-16)">
    <Input defaultValue="Kate Moore" />
  </Field>
  <Field label="City" orientation="horizontal" labelWidth="var(--space-16)">
    <Input defaultValue="Lisbon" />
  </Field>
  <Button type="submit" variant="primary">Save</Button>
</form>`,
      render: () => h(RotulosAoLado),
    },
  ],
};
