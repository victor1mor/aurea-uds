// O DatePicker do nativo no site (bloco 1, o grupo 1 — 23/10/2026). Todo valor das props do tipo em exemplo.
// No aparelho o toque abre o diálogo do sistema; no navegador (`react-native-web`), a data abre o calendário da Aurea (o
// AUR-017, 14/12/2026 — era o do próprio navegador, por um campo invisível por cima do gatilho, o E16) e a hora o seletor
// de hora da Aurea. Cada exemplo guarda a própria data.
import {createElement as h, useState} from "react";
import {Field} from "../../../../packages/native/dist/index.js";
import {DatePicker} from "../../../../packages/native/dist/sistema.js";
import {cada} from "../_eixos.mjs";

const largura = {display: "grid", gap: "var(--space-4)", width: "min(24rem, 100%)"};
const curta = (d) => d.toLocaleDateString("en-GB", {day: "numeric", month: "short", year: "numeric"});

// O campo com a data guardada aqui: `props` vão para o DatePicker, `rotulo` para o Field.
function Campo({rotulo, inicio, props}) {
  const [data, setData] = useState(inicio);
  return h(Field, {label: rotulo}, h(DatePicker, {value: data, onValueChange: setData, ...props}));
}

// O seletor de hora do navegador (AUR-032): o valor e quantas vezes o `onValueChange` rodou, à vista.
const hora = (d) => d.toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit"});
function HoraDaReuniao() {
  const [inicio, setInicio] = useState(new Date(2026, 9, 23, 9, 31));
  const [chamadas, setChamadas] = useState(0);
  return h(Field, {label: "Meeting time", hint: `onValueChange calls: ${chamadas}. Value: ${hora(inicio)}.`},
    h(DatePicker, {mode: "time", value: inicio, onValueChange: (d) => { setInicio(d); setChamadas((n) => n + 1); }}));
}

// Leva 9: o intervalo guarda as duas pontas aqui, e a frase embaixo diz o que a tela recebeu.
function Estadia({props = {}, rotulo = "Stay"}) {
  const [periodo, setPeriodo] = useState({from: new Date(2026, 9, 23), to: new Date(2026, 9, 27)});
  const noites = periodo?.from && periodo.to ? Math.round((periodo.to - periodo.from) / 86400000) : 0;
  return h(Field, {label: rotulo, hint: periodo?.to ? `${noites} ${noites === 1 ? "night" : "nights"}.` : "Pick the other day."},
    h(DatePicker, {range: true, value: periodo, onValueChange: setPeriodo, format: curta, ...props}));
}

// Leva 9: a peça guarda a escolha sozinha (defaultValue), e a língua muda o gatilho e o calendário.
const solto = (rotulo, props) => h(Field, {label: rotulo}, h(DatePicker, props));

// Sem o ícone (lote C3, 11/12/2026): o gatilho continua abrindo o calendário; a frase embaixo acompanha a data.
function Lembrete() {
  const [data, setData] = useState(new Date(2026, 9, 23));
  return h(Field, {label: "Remind me on", hint: `Reminder set for ${curta(data)}.`},
    h(DatePicker, {value: data, onValueChange: setData, icon: false, format: curta}));
}

export default {
  install: 'import {DatePicker} from "@aurea-uds/native/system";',
  description: "A field that opens the platform's own date or time picker: Aurea draws the trigger, the calendar is the system's — and in the browser, Aurea's own calendar or time picker. With range, two taps pick a range on Aurea's calendar, on a phone too, because the system's dialog picks one day. It lives in @aurea-uds/native/system, with @react-native-community/datetimepicker as an optional peer.",
  api: {
    value: "The chosen date (controlled): a Date, or {from, to} with range. null is empty; undefined clears too, once your app has sent a value.",
    defaultValue: "The starting date when you do not control it: the component keeps what is picked.",
    range: "Pick a range instead of one date. Every time the calendar opens, the first tap is one end and the second the other, in any order, and the second closes it. With a value your app controls, keep every change, including the one with only the start.",
    locale: "The language of the trigger and of Aurea's calendar: a code (\"pt-BR\") or the web's object from react-day-picker/locale, which also sets the first day of the week. Without it, the device's language. The Android single-day dialog follows the device.",
    onValueChange: "Called with the picked Date (with range, {from, to}: once at the first tap, with only from, and again at the second). On a phone the system dialog closes on its own, and cancelling it calls nothing. In the browser's time picker, the hour (and AM or PM) also calls it, before you choose the minute.",
    mode: "date (the default) or time: which picker opens (in the browser, see The time picker in the browser). In time mode the trigger writes the hour and minutes, and the empty one asks for a time.",
    minimumDate: "The system dialog does not offer days before it (in the browser, Aurea's calendar disables them).",
    maximumDate: "The system dialog does not offer days after it (in the browser, Aurea's calendar disables them).",
    format: "How a Date is written on the trigger. Without it, the device's format: the date, or the hour and minutes in time mode; with locale, the day, short month and year in that language. With range, each end is written this way.",
    placeholder: "The text of the empty trigger. Without it, the strings phrase: \"Pick a date\", \"Pick a time\" in time mode, or \"Pick a date range\" with range.",
    icon: "The icon at the end of the trigger: calendar for a date and none for a time by default; false removes it. It has to be in the app's icon registry.",
    label: "The name for the screen reader when the field has no visible label, as in NumberField. It is not drawn; without it, the label of the Field around.",
    size: "The field height, the same steps as Select and Input: 40, 48 and 56.",
    disabled: "The trigger does not open.",
    style: "Added to the trigger, after the Aurea skin.",
    testID: "The id for tests. In the browser, the window that opens gets the same id with -calendario (a date) or -relogio (a time).",
  },
  examples: [
    {
      title: "Usage",
      code: `const [due, setDue] = useState(new Date(2026, 9, 23));
<Field label="Due date">
  <DatePicker value={due} onValueChange={setDue} />
</Field>`,
      render: () => h("div", {style: largura}, h(Campo, {rotulo: "Due date", inicio: new Date(2026, 9, 23)})),
    },
    cada({titulo: "Modes", descricao: "Which picker opens: the system's on a phone, Aurea's in the browser. In time mode the trigger writes the time in the device's format.",
      valores: ["date", "time"], estilo: largura,
      codigo: v => `<Field label="Start ${v}">\n  <DatePicker mode="${v}" value={start} onValueChange={setStart} />\n</Field>`,
      peca: v => h(Campo, {rotulo: v === "time" ? "Start time" : "Start date", inicio: new Date(2026, 9, 23, 9, 30),
        props: {mode: v}})}),
    {
      title: "The time picker in the browser",
      description: "In the browser, mode=\"time\" opens Aurea's picker: an hour column, a minute column, and AM/PM when the language uses a 12-hour clock. "
        + "Minutes go in steps of 5, plus the minute of the value: this one starts at 9:31, so 31 is in the list. "
        + "Arrows only move the focus; Enter or Space chooses. Choosing the hour calls onValueChange at once and keeps the picker open; choosing the minute calls it and closes. "
        + "Escape or a click outside closes it and keeps what you already chose: there is no cancel. With no value, it opens at the current time and calls nothing until you choose.",
      code: `const [start, setStart] = useState(new Date(2026, 9, 23, 9, 31));
const [calls, setCalls] = useState(0);
const time = (d: Date) => d.toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit"});
<Field label="Meeting time" hint={\`onValueChange calls: \${calls}. Value: \${time(start)}.\`}>
  <DatePicker mode="time" value={start} onValueChange={(d) => { setStart(d); setCalls((n) => n + 1); }} />
</Field>`,
      render: () => h("div", {style: largura}, h(HoraDaReuniao)),
    },
    cada({titulo: "Sizes", descricao: "The touch scale: 40, 48 and 56, the same as the other fields.",
      valores: ["sm", "md", "lg"], estilo: largura,
      codigo: v => `<Field label="Date (${v})">\n  <DatePicker size="${v}" value={date} onValueChange={setDate} />\n</Field>`,
      peca: v => h(Campo, {rotulo: `Date (${v})`, inicio: new Date(2026, 9, 23), props: {size: v}})}),
    {
      title: "Limits and format",
      description: "minimumDate and maximumDate bound the dialog; format writes the trigger. Without a value, the placeholder shows.",
      code: `<Field label="Delivery">
  <DatePicker
    value={delivery} onValueChange={setDelivery}
    minimumDate={new Date(2026, 9, 24)} maximumDate={new Date(2026, 10, 30)}
    format={(d) => d.toLocaleDateString("en-GB", {day: "numeric", month: "short", year: "numeric"})}
    placeholder="Choose a delivery day"
  />
</Field>`,
      render: () => h("div", {style: largura}, h(Campo, {rotulo: "Delivery", inicio: undefined,
        props: {minimumDate: new Date(2026, 9, 24), maximumDate: new Date(2026, 10, 30), format: curta, placeholder: "Choose a delivery day"}})),
    },
    {
      title: "Without the icon",
      description: "icon={false} removes the calendar at the end; the whole trigger still opens the picker.",
      code: `const [day, setDay] = useState(new Date(2026, 9, 23));
const short = (d: Date) => d.toLocaleDateString("en-GB", {day: "numeric", month: "short", year: "numeric"});
<Field label="Remind me on" hint={\`Reminder set for \${short(day)}.\`}>
  <DatePicker value={day} onValueChange={setDay} icon={false} format={short} />
</Field>`,
      render: () => h("div", {style: largura}, h(Lembrete)),
    },
    {
      title: "Disabled",
      description: "The trigger does not open, and the screen reader hears it as disabled.",
      code: `<Field label="Date (disabled)">
  <DatePicker value={date} disabled />
</Field>`,
      render: () => h("div", {style: largura}, h(Campo, {rotulo: "Date (disabled)", inicio: new Date(2026, 9, 23), props: {disabled: true}})),
    },
    {
      title: "Range",
      description: "range picks two days on Aurea's calendar — in the browser and on a phone. Open it and tap two days, in any order; the band joins them, and the second tap closes it.",
      code: `const [stay, setStay] = useState<DateRange>({from: new Date(2026, 9, 23), to: new Date(2026, 9, 27)});
<Field label="Stay">
  <DatePicker range value={stay} onValueChange={setStay} />
</Field>`,
      render: () => h("div", {style: largura}, h(Estadia)),
    },
    {
      title: "Default value",
      description: "Without value, defaultValue is the starting date and the component keeps what you pick.",
      code: `<Field label="First day">
  <DatePicker defaultValue={new Date(2026, 9, 23)} />
</Field>`,
      render: () => h("div", {style: largura}, solto("First day", {defaultValue: new Date(2026, 9, 23), format: curta})),
    },
    {
      title: "Language",
      description: "locale writes the trigger and the calendar in that language; the web's locale object also sets the first day of the week.",
      code: `<Field label="Fecha">
  <DatePicker range locale="es-ES" defaultValue={{from: new Date(2026, 9, 5), to: new Date(2026, 9, 9)}} />
</Field>`,
      render: () => h("div", {style: largura}, solto("Fecha", {range: true, locale: "es-ES",
        defaultValue: {from: new Date(2026, 9, 5), to: new Date(2026, 9, 9)}})),
    },
  ],
};
