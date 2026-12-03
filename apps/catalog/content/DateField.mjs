// O lote 139 (03/12/2026) — o `DateField`, a data digitada por partes. As prévias são VIVAS (`embed`): as setas mexem
// na parte de verdade, e o número rola.
import {createElement as h} from "react";
import {DateField, Field} from "../../../packages/react/dist/index.js";

const coluna = {display: "grid", gap: "var(--space-4)", width: "min(100%, 20rem)"};
const TAMANHOS = [["sm", "Small"], ["md", "Medium"], ["lg", "Large"]];

export default {
  description:
    "DateField is a date typed in parts — day, month and year, in the order of the language. Each part takes focus; the " +
    "arrows step it and the number rolls, and a full part moves on to the next. For a date picked on a calendar, DatePicker.",

  install: 'import {DateField} from "@aurea-uds/react";',

  features: [
    "Each part is a spinbutton: ArrowUp and ArrowDown step it and wrap, Home and End go to the ends, Backspace erases.",
    "Typing fills the part and moves on when it is full; ArrowLeft and ArrowRight move between the parts.",
    "The order, the separators and the part names come from locale. Without it, English.",
    "onChange gets the date once the three parts are filled, and null when one is erased. name sends yyyy-mm-dd.",
    "Inside a Field, the label names the group and the error turns it red, like every other field.",
  ],

  examples: [
    {
      title: "A date of birth",
      description: "Click a part and use the arrows, or type.",
      code: `<Field label="Date of birth">
  <DateField defaultValue={new Date(1990, 4, 21)} name="birth" />
</Field>`,
      embed: true,
      render: () => h("div", {style: coluna},
        h(Field, {label: "Date of birth"}, h(DateField, {defaultValue: new Date(1990, 4, 21), name: "birth"}))),
    },
    {
      title: "Another language",
      description: "The parts follow the order of the language: day, month and year in Brazilian Portuguese.",
      code: `<Field label="Vencimento">
  <DateField locale="pt-BR" defaultValue={new Date(2026, 11, 3)} />
</Field>`,
      embed: true,
      render: () => h("div", {style: coluna},
        h(Field, {label: "Vencimento"}, h(DateField, {locale: "pt-BR", defaultValue: new Date(2026, 11, 3)}))),
    },
    {
      title: "With an error",
      description: "Inside a Field with error, the field turns red and the error is read with it.",
      code: `<Field label="Expiry date" error="Enter the expiry date">
  <DateField />
</Field>`,
      embed: true,
      render: () => h("div", {style: coluna},
        h(Field, {label: "Expiry date", error: "Enter the expiry date"}, h(DateField))),
    },
    {
      title: "Sizes",
      description: "The field height, on the same scale as Input. md is the default.",
      code: TAMANHOS.map(([size, label]) => `<Field label="${label}">\n  <DateField`
        + `${size === "md" ? "" : ` size="${size}"`} defaultValue={new Date(2026, 7, 12)} />\n</Field>`).join("\n"),
      embed: true,
      render: () => h("div", {style: coluna}, ...TAMANHOS.map(([size, label]) =>
        h(Field, {key: size, label}, h(DateField, {...(size === "md" ? {} : {size}), defaultValue: new Date(2026, 7, 12)})))),
    },
    {
      title: "Disabled",
      description: "No part takes focus.",
      code: `<Field label="Start date">
  <DateField defaultValue={new Date(2026, 7, 12)} disabled />
</Field>`,
      embed: true,
      render: () => h("div", {style: coluna},
        h(Field, {label: "Start date"}, h(DateField, {defaultValue: new Date(2026, 7, 12), disabled: true}))),
    },
  ],
};
