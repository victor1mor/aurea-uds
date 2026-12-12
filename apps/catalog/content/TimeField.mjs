// O lote 139 (03/12/2026) — o `TimeField`, a hora digitada por partes. As prévias são VIVAS (`embed`): as setas mexem
// na parte de verdade — a hora depois sobe de baixo, a de antes desce de cima.
import {createElement as h} from "react";
import {Field, TimeField} from "../../../packages/react/dist/index.js";
// Auditoria Codex, lote C, grupo W3 (11/12/2026): o exemplo que funciona como num app.
import {EventoDoDiaInteiro} from "./_campos-vivos.mjs";

const coluna = {display: "grid", gap: "var(--space-4)", width: "min(100%, 20rem)"};
const TAMANHOS = [["sm", "Small"], ["md", "Medium"], ["lg", "Large"]];

export default {
  description:
    "TimeField is a time typed in parts — hour and minute, and AM/PM when the language uses it. The arrows step a part and " +
    "the number rolls: a later time comes up from below, an earlier one down from above.",

  install: 'import {TimeField} from "@aurea-uds/react";',

  features: [
    "The value is hh:mm in 24 hours, the same as Input type=\"time\", whatever clock is shown.",
    "hourCycle forces the 12-hour or the 24-hour clock; without it, the one the language uses.",
    "Each part is a spinbutton: the arrows step and wrap, typing fills and moves on, Backspace erases.",
    "On the AM/PM part, typing A or P picks it.",
    "Inside a Field, the label names the group and the error turns it red.",
  ],

  examples: [
    {
      title: "A time",
      description: "In English the clock has 12 hours, with AM/PM.",
      code: `<Field label="Alarm">
  <TimeField defaultValue="07:30" name="alarm" />
</Field>`,
      embed: true,
      render: () => h("div", {style: coluna}, h(Field, {label: "Alarm"}, h(TimeField, {defaultValue: "07:30", name: "alarm"}))),
    },
    {
      title: "The 24-hour clock",
      description: "hourCycle={24} drops the AM/PM part.",
      code: `<Field label="Departure">
  <TimeField hourCycle={24} defaultValue="18:45" />
</Field>`,
      embed: true,
      render: () => h("div", {style: coluna}, h(Field, {label: "Departure"}, h(TimeField, {hourCycle: 24, defaultValue: "18:45"}))),
    },
    {
      title: "With an error",
      description: "Inside a Field with error, the field turns red and the error is read with it.",
      code: `<Field label="Pickup time" error="Choose a time">
  <TimeField />
</Field>`,
      embed: true,
      render: () => h("div", {style: coluna}, h(Field, {label: "Pickup time", error: "Choose a time"}, h(TimeField))),
    },
    {
      title: "Sizes",
      description: "The field height, on the same scale as Input. md is the default.",
      code: TAMANHOS.map(([size, label]) => `<Field label="${label}">\n  <TimeField`
        + `${size === "md" ? "" : ` size="${size}"`} defaultValue="09:00" />\n</Field>`).join("\n"),
      embed: true,
      render: () => h("div", {style: coluna}, ...TAMANHOS.map(([size, label]) =>
        h(Field, {key: size, label}, h(TimeField, {...(size === "md" ? {} : {size}), defaultValue: "09:00"})))),
    },
    {
      title: "Turned off by another choice",
      description: "disabled: no part of the field takes focus or changes. Here All day turns the time off; turn it on and off.",
      code: `const [allDay, setAllDay] = useState(false);

<Switch label="All day" checked={allDay} onCheckedChange={setAllDay} />
<Field label="Starts at">
  <TimeField defaultValue="09:30" disabled={allDay} name="starts" />
</Field>`,
      embed: true,
      render: () => h(EventoDoDiaInteiro),
    },
  ],
};
