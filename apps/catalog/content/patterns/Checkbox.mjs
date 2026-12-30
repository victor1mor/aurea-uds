// PADRÃO do arquivo de PATTERN — ver o cabeçalho de `Button.mjs`.
//
// Parte da cobertura do `G-COMP-01`: 77 dos 90 componentes tinham ZERO composição resolvida,
// contra cobertura total em duas das referências. O alvo é nenhum componente em zero.
import {createElement as h, useState} from "react";
import * as A from "../../../../packages/react/dist/index.js";

// A caixa libera o botão: sem a ação ao lado, o exemplo não mostrava o que o título promete.
function CaixaQueLibera() {
  const [aceito, setAceito] = useState(false);
  return h("div", {style: {display: "grid", gap: "var(--space-4)", justifyItems: "start", width: "min(420px,100%)"}},
    h(A.Checkbox, {label: "I have read the terms of use", description: "You need to accept them to create the account.",
      checked: aceito, onChange: (e) => setAceito(e.target.checked)}),
    h(A.Button, {variant: "primary", disabled: !aceito}, "Create account"));
}
export default [
  {
    variant: "Consent",
    name: "One box that gates the action",
    description: "The label is the whole sentence and it is clickable — a checkbox whose label is not part of the target is a 16px hit area, which fails on touch. Never pre-checked when it grants permission.",
    uses: ["Checkbox", "Button"],
    code: `const [accepted, setAccepted] = useState(false);

<Checkbox
  label="I have read the terms of use"
  description="You need to accept them to create the account."
  checked={accepted}
  onChange={(e) => setAccepted(e.target.checked)}
/>
<Button variant="primary" disabled={!accepted}>Create account</Button>`,
    render: () => h(CaixaQueLibera),
  },
  {
    variant: "List",
    name: "A set where several answers are right",
    description: "Checkbox, not radio, is the difference between 'pick any' and 'pick one'. The rule is the answer, not the look: if zero selected is a legitimate state, it is a checkbox.",
    uses: ["Checkbox"],
    code: `<fieldset>
  <legend>Notify me about</legend>
  <Checkbox label="Failed runs" />
  <Checkbox label="New members" />
  <Checkbox label="Weekly summary" />
</fieldset>`,
    render: () => h("div", {style: {display: "flex", flexDirection: "column", gap: "var(--space-2)"}},
      h(A.Checkbox, {label: "Failed runs"}), h(A.Checkbox, {label: "New members"}),
      h(A.Checkbox, {label: "Weekly summary"})),
  },
];
