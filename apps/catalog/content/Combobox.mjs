import {createElement as h, useRef, useState} from "react";
import {Combobox, Field, Switch} from "../../../packages/react/dist/index.js";
// Auditoria Codex, lote C, grupo W3 (11/12/2026): o exemplo que funciona como num app.
import {PaisObrigatorio} from "./_campos-vivos.mjs";

const stack = {display: "grid", gap: "var(--space-4)", width: "min(420px, 100%)"};
const components = [
  {value: "button", label: "Button"},
  {value: "badge", label: "Badge"},
  {value: "combobox", label: "Combobox"},
];
// O lote 115 (27/11/2026): a opção com explicação e a desativada, como no nativo.
const plans = [
  {value: "free", label: "Free", description: "One project, community support"},
  {value: "team", label: "Team", description: "Unlimited projects, shared billing"},
  {value: "enterprise", label: "Enterprise", description: "Talk to sales first", disabled: true},
];
const people = [
  {value: "messenger", label: "Messenger"},
  {value: "analyst", label: "Analyst"},
  {value: "curator", label: "Curator"},
];

// O lote 140 (03/12/2026): a busca remota de mentira, a mesma do nativo — a lista chega 400 ms depois, e `loading`
// mostra a espera. Com `onSearchChange`, a Aurea não filtra: desenha o que chega.
const fruits = [
  {value: "apple", label: "Apple"}, {value: "banana", label: "Banana"}, {value: "cherry", label: "Cherry"},
  {value: "grape", label: "Grape"}, {value: "lemon", label: "Lemon"}, {value: "mango", label: "Mango"},
];
function Remote() {
  const [items, setItems] = useState(fruits);
  const [searching, setSearching] = useState(false);
  const [keep, setKeep] = useState(false);
  const clock = useRef(null);
  const search = (text) => {
    setSearching(true);
    clearTimeout(clock.current);
    clock.current = setTimeout(() => {
      setItems(fruits.filter((f) => f.label.toLowerCase().includes(text.trim().toLowerCase())));
      setSearching(false);
    }, 400);
  };
  // AUR-038: 400 ms passam antes de dar para ver. A chave segura a espera para abrir a lista com ela na tela.
  return h("div", {style: {display: "grid", gap: "var(--space-3)", justifyItems: "start", width: "100%"}},
    h("div", {style: {width: "100%"}}, h(Combobox, {label: "Fruit (remote)", items, onSearchChange: search,
      loading: searching || keep, placeholder: "Pick a fruit", searchPlaceholder: "Search the catalogue"})),
    h(Switch, {label: "Keep loading", checked: keep, onCheckedChange: setKeep}));
}

export default {
  description:
    "Combobox is a Select you can type into: the list filters as you write, and the value is still " +
    "one option out of the set. It runs on Base UI, so the keyboard contract — arrows, Enter, Escape, " +
    "type-ahead — is the APG one and not our improvisation. If the user never needs to type, a Select " +
    "is lighter and works everywhere.",

  install: 'import {Combobox} from "@aurea-uds/react";',

  features: [
    "Base UI underneath: arrows move, Enter picks, Escape closes, and focus returns where it came from.",
    "Options are DATA ({value, label, description?, disabled?}) — no children to keep in sync with the filter.",
    "Typing filters the list; the value is still one option, never free text.",
    "An empty result says so in words, from the i18n dictionary.",
    "disabled goes on the whole control: field and both buttons, never one without the other.",
    "The list opens in a portal, above the page: type or press the arrow in the previews to open it.",
    "The same search props as the native Combobox: onSearchChange (after searchDelay, 250 ms by default), loading, "
      + "onEndReached, searchPlaceholder and clearable.",
  ],

  examples: [
    {
      title: "Sizes",
      description:
        "The two buttons on the right grow with the field — at lg they step up, and the room " +
        "reserved for them steps up with them. Otherwise they float in the middle of the height.",
      code: [
        "const items = [",
        '  {value: "button", label: "Button"},',
        '  {value: "badge", label: "Badge"},',
        '  {value: "combobox", label: "Combobox"},',
        "];",
        "",
        '<Combobox size="sm" aria-label="Small" placeholder="Small" items={items} />',
        '<Combobox aria-label="Medium" placeholder="Medium (default)" items={items} />',
        '<Combobox size="lg" aria-label="Large" placeholder="Large" items={items} />',
      ].join("\n"),
      // Era `render: null` — o primeiro exemplo da página, e a caixa do "Usage" saía com "Interactive — see the code."
      // (o Victor apontou, 21/10/2026). O campo FECHADO sai no HTML pronto; a lista abre com a parte viva.
      render: () => h("div", {style: stack},
        h(Combobox, {size: "sm", "aria-label": "Small", placeholder: "Small", items: components}),
        h(Combobox, {"aria-label": "Medium", placeholder: "Medium (default)", items: components}),
        h(Combobox, {size: "lg", "aria-label": "Large", placeholder: "Large", items: components})),
    },
    {
      title: "Single choice",
      description: "One option out of many, with the list filtering as you type.",
      code: [
        "const [value, setValue] = useState<ComboboxOption | null>(null);",
        "",
        '<Combobox label="Component" placeholder="Search…" value={value}',
        "  onValueChange={setValue}",
        '  items={[{value: "button", label: "Button"}, {value: "badge", label: "Badge"}]} />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Combobox, {label: "Component", placeholder: "Search…", items: components})),
    },
    {
      title: "Options with a description",
      description: "description puts a second, quieter line under the label, and the screen reader hears it as the option's "
        + "description; the filter still looks only at the label. disabled shows an option that cannot be picked.",
      code: [
        "const plans = [",
        '  {value: "free", label: "Free", description: "One project, community support"},',
        '  {value: "team", label: "Team", description: "Unlimited projects, shared billing"},',
        '  {value: "enterprise", label: "Enterprise", description: "Talk to sales first", disabled: true},',
        "];",
        "",
        '<Combobox label="Plan" placeholder="Search…" items={plans} />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Combobox, {label: "Plan", placeholder: "Search…", items: plans})),
    },
    {
      title: "Inside a Field",
      description: "The Field names the question; the Combobox holds the answer.",
      // O Combobox aqui NÃO leva `label`: quem nomeia é o Field, e o próprio Field desiste do
      // <label for> quando o filho já se nomeia (`nomeProprio`, inputs.tsx). Com os dois, o texto
      // saía duas vezes na tela — o snippet dizia isso e ninguém via, porque não havia preview.
      code: [
        '<Field label="Assignee" hint="Who picks this up">',
        "  <Combobox items={people} value={who} onValueChange={setWho} />",
        "</Field>",
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Field, {label: "Assignee", hint: "Who picks this up"},
          h(Combobox, {items: people, placeholder: "Search…"}))),
    },
    {
      title: "In a form",
      description: "With a name, the chosen option goes out with the form as its value; required stops an empty submit "
        + "and is announced; defaultValue starts it chosen, with no state in the app.",
      code: [
        '<form action="/assign">',
        '  <Field label="Assignee" required>',
        '    <Combobox name="assignee" items={people} defaultValue={people[1]} />',
        "  </Field>",
        "</form>",
      ].join("\n"),
      render: () => h("form", {style: stack, action: "#", onSubmit: (e) => e.preventDefault()},
        h(Field, {label: "Assignee", required: true},
          h(Combobox, {name: "assignee", items: people, defaultValue: people[1], placeholder: "Search…"}))),
    },
    {
      title: "Remote search",
      description: "With onSearchChange the app searches and Aurea draws what arrives, without filtering it again; it is "
        + "called after searchDelay (250 ms by default; 0 calls on every letter). loading shows the wait in place of the "
        + "empty message, searchPlaceholder is the hint while the list is open, and onEndReached says the end of the list "
        + "was reached — where a remote catalogue pages. Turn Keep loading on and open the list to see the wait.",
      code: [
        `const fruits = [
  {value: "apple", label: "Apple"}, {value: "banana", label: "Banana"}, {value: "cherry", label: "Cherry"},
  {value: "grape", label: "Grape"}, {value: "lemon", label: "Lemon"}, {value: "mango", label: "Mango"},
];`,
        "const [items, setItems] = useState(fruits);",
        "const [searching, setSearching] = useState(false);",
        "const [keep, setKeep] = useState(false);  // holds the wait, to see it",
        "// Stands for your own request.",
        "const search = (text: string) => {",
        "  setSearching(true);",
        "  setTimeout(() => {",
        "    setItems(fruits.filter((f) => f.label.toLowerCase().includes(text.trim().toLowerCase())));",
        "    setSearching(false);",
        "  }, 400);",
        "};",
        "",
        '<Combobox label="Fruit (remote)" items={items}',
        "  onSearchChange={search} loading={searching || keep}",
        '  placeholder="Pick a fruit" searchPlaceholder="Search the catalogue" />',
        '<Switch label="Keep loading" checked={keep} onCheckedChange={setKeep} />',
      ].join("\n"),
      render: () => h("div", {style: stack}, h(Remote)),
    },
    {
      title: "Without the clear button",
      description: "clearable={false} takes the x away, for a choice that must always have a value.",
      code: '<Combobox label="Plan" items={plans} defaultValue={plans[0]} clearable={false} />',
      render: () => h("div", {style: stack},
        h(Combobox, {label: "Plan", items: plans, defaultValue: plans[0], clearable: false})),
    },
    {
      title: "Disabled",
      description: "The field and both buttons go down together — a locked field that still opens is not locked.",
      code: '<Combobox label="Component" placeholder="Search…" items={items} disabled />',
      render: () => h("div", {style: stack},
        h(Combobox, {label: "Component", placeholder: "Search…", items: components, disabled: true})),
    },
    {
      title: "Required, with the error outside a Field",
      description: "The form will not continue without a country. Outside a Field the app passes aria-invalid and points aria-describedby at its own message, so the field turns red and the reader hears why. Press Continue with the field empty, then pick one.",
      code: `const [country, setCountry] = useState<ComboboxOption | null>(null);
const [tried, setTried] = useState(false);
const missing = tried && !country;

<form onSubmit={(e) => { e.preventDefault(); setTried(true); }}>
  <Combobox label="Ship to" placeholder="Search a country…" items={countries} value={country}
    onValueChange={setCountry} aria-invalid={missing} aria-describedby={missing ? "ship-error" : undefined} />
  {missing && <Text id="ship-error" tone="danger">Pick a country to ship to.</Text>}
  <Button type="submit" variant="primary">Continue</Button>
</form>`,
      render: () => h(PaisObrigatorio),
    },
  ],
};
