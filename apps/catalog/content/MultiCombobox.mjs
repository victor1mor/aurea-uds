import {createElement as h, useRef, useState} from "react";
import {MultiCombobox, Switch} from "../../../packages/react/dist/index.js";
// Auditoria Codex, lote C, grupo W3 (11/12/2026): o exemplo que funciona como num app.
import {AssuntosObrigatorios} from "./_campos-vivos.mjs";

const stack = {display: "grid", gap: "var(--space-4)", width: "min(460px, 100%)"};
const tags = [
  {value: "a11y", label: "Accessibility"},
  {value: "perf", label: "Performance"},
  {value: "i18n", label: "Internationalization"},
];
const people = [
  {value: "messenger", label: "Messenger"},
  {value: "analyst", label: "Analyst"},
  {value: "curator", label: "Curator"},
];
const grouped = [
  {label: "Actions", items: [{value: "button", label: "Button"}]},
  {label: "Inputs", items: [{value: "input", label: "Input"}]},
];

// AUR-038: a busca remota de mentira, que carrega de verdade. Os resultados saem enquanto a espera dura (no
// `MultiCombobox`, a palavra de espera fica no lugar da frase de vazio), e a chave segura a espera para dar para ver.
function PessoasRemotas() {
  const [picked, setPicked] = useState([]);
  const [results, setResults] = useState(people);
  const [searching, setSearching] = useState(false);
  const [keep, setKeep] = useState(false);
  const clock = useRef(null);
  const search = (text) => {
    setSearching(true);
    clearTimeout(clock.current);
    clock.current = setTimeout(() => {
      setResults(people.filter((p) => p.label.toLowerCase().includes(text.trim().toLowerCase())));
      setSearching(false);
    }, 400);
  };
  const loading = searching || keep;
  return h("div", {style: {display: "grid", gap: "var(--space-3)", justifyItems: "start", width: "min(460px, 100%)"}},
    h("div", {style: {width: "100%"}}, h(MultiCombobox, {label: "People", placeholder: "Search…", items: loading ? [] : results,
      loading, onInputChange: search, value: picked, onValueChange: setPicked})),
    h(Switch, {label: "Keep loading", checked: keep, onCheckedChange: setKeep}));
}

export default {
  description:
    "MultiCombobox is the many-of-many Combobox: the picked options stay as chips inside the field, " +
    "and typing filters what is left. It takes flat options or groups, and it accepts a remote search " +
    "— you filter on your side, the component only shows and announces the result.",

  install: 'import {MultiCombobox} from "@aurea-uds/react";',

  features: [
    "Selected options live as removable chips in the field, each with its own remove control.",
    "Flat items or grouped items ({label, items}) for a long, sectioned list.",
    "onInputChange plus loading: the search can be remote and the wait is announced, not silent.",
    "Base UI keyboard: arrows, Enter, Escape, and Backspace removing the last chip.",
    "disabled reaches the chips too: no removing what you cannot add.",
    "The list opens in a portal, above the page: type or press the arrow in the previews to open it.",
  ],

  examples: [
    {
      title: "Facets",
      description: "The filter row of a collection: several values, all visible at once.",
      code: [
        "const [tags, setTags] = useState<ComboboxOption[]>([]);",
        "",
        '<MultiCombobox label="Tags" placeholder="Add a tag…" value={tags}',
        "  onValueChange={setTags}",
        '  items={[{value: "a11y", label: "Accessibility"}, {value: "perf", label: "Performance"}]} />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(MultiCombobox, {label: "Tags", placeholder: "Add a tag…", items: tags,
          value: [tags[0]]})),
    },
    {
      title: "Remote search",
      description: "You own the query; the component shows the state of it. While loading, the list says so in place "
        + "of the empty message, so this example clears the old results. Turn Keep loading on and open the list to see the wait.",
      code: [
        `const people = [{value: "messenger", label: "Messenger"}, {value: "analyst", label: "Analyst"},
  {value: "curator", label: "Curator"}];`,
        "const [picked, setPicked] = useState<ComboboxOption[]>([]);",
        "const [results, setResults] = useState(people);",
        "const [searching, setSearching] = useState(false);",
        "const [keep, setKeep] = useState(false);  // holds the wait, to see it",
        "// Stands for your own request.",
        "const search = (text: string) => {",
        "  setSearching(true);",
        "  setTimeout(() => {",
        "    setResults(people.filter((p) => p.label.toLowerCase().includes(text.trim().toLowerCase())));",
        "    setSearching(false);",
        "  }, 400);",
        "};",
        "const loading = searching || keep;",
        "",
        '<MultiCombobox label="People" placeholder="Search…" items={loading ? [] : results}',
        "  loading={loading} onInputChange={search} value={picked} onValueChange={setPicked} />",
        '<Switch label="Keep loading" checked={keep} onCheckedChange={setKeep} />',
      ].join("\n"),
      render: () => h(PessoasRemotas),
    },
    {
      title: "Grouped options",
      description: "Sections with headings, for a list long enough to need them.",
      code: [
        "const items = [",
        '  {label: "Actions", items: [{value: "button", label: "Button"}]},',
        '  {label: "Inputs", items: [{value: "input", label: "Input"}]},',
        "];",
        "",
        '<MultiCombobox label="Components" items={items} value={picked} onValueChange={setPicked} />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(MultiCombobox, {label: "Components", placeholder: "Add a component…", items: grouped})),
    },
    {
      title: "In a form",
      description: "With a name, each chosen option goes out with the form as its own value; required stops a submit "
        + "with none; defaultValue starts with chips, with no state in the app.",
      code: [
        '<form action="/label">',
        '  <MultiCombobox label="Tags" name="tags" required items={tags} defaultValue={[tags[0]]} />',
        "</form>",
      ].join("\n"),
      render: () => h("form", {style: stack, action: "#", onSubmit: (e) => e.preventDefault()},
        h(MultiCombobox, {label: "Tags", name: "tags", required: true, items: tags, defaultValue: [tags[0]],
          placeholder: "Add a tag…"})),
    },
    {
      title: "Disabled",
      description: "The chips stay readable, and nothing can be added or removed.",
      code: '<MultiCombobox label="Tags" items={tags} value={picked} disabled />',
      render: () => h("div", {style: stack},
        h(MultiCombobox, {label: "Tags", items: tags, value: [tags[0], tags[1]], disabled: true})),
    },
    {
      title: "At least one, with the error outside a Field",
      description: "The same route as Combobox: aria-invalid and aria-describedby go to the input, where the reader announces them. Press Save with nothing chosen, then add a topic.",
      code: `const [topics, setTopics] = useState<ComboboxOption[]>([]);
const [tried, setTried] = useState(false);
const missing = tried && topics.length === 0;

<form onSubmit={(e) => { e.preventDefault(); setTried(true); }}>
  <MultiCombobox label="Topics you follow" placeholder="Add a topic…" items={allTopics} value={topics}
    onValueChange={setTopics} aria-invalid={missing} aria-describedby={missing ? "topics-error" : undefined} />
  {missing && <Text id="topics-error" tone="danger">Pick at least one topic.</Text>}
  <Button type="submit" variant="primary">Save</Button>
</form>`,
      render: () => h(AssuntosObrigatorios),
    },
  ],
};
