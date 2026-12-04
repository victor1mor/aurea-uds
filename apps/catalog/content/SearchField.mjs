import {createElement as h, useState} from "react";
import {SearchField, Field, Select, Button, Text} from "../../../packages/react/dist/index.js";

const row = {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-2)", width: "min(520px,100%)"};
const stack = {display: "grid", gap: "var(--space-4)", width: "min(460px, 100%)"};

// O lote 144 (03/12/2026): a busca que espera a pessoa parar de digitar e o Enter, com os nomes do nativo — o mesmo
// exemplo da página do nativo. O texto muda a cada tecla; a busca só depois da pausa.
function Waiting() {
  const [searched, setSearched] = useState("");
  return h("div", {style: stack},
    h(Field, {label: "Search orders"},
      h(SearchField, {onSearchChange: setSearched, searchDelay: 400, placeholder: "Order number"})),
    h(Text, {type: "body-sm", tone: "muted", role: "status"}, searched ? `Searched for: ${searched}` : "Nothing searched yet"));
}
function OnEnter() {
  const [sent, setSent] = useState("");
  return h("div", {style: stack},
    h(Field, {label: "Search the archive", hint: "Press Enter to search"},
      h(SearchField, {onSubmit: setSent, placeholder: "Contract name"})),
    h(Text, {type: "body-sm", tone: "muted", role: "status"}, sent ? `Submitted: ${sent}` : "Nothing submitted yet"));
}

export default {
  description:
    "SearchField is an Input that carries the search glyph inside the pill. The icon is decorative — " +
    "the accessible name still comes from the label, because a magnifier is not a word. Everything " +
    "else is the native input: type, value, events.",

  install: 'import {SearchField} from "@aurea-uds/react";',

  features: [
    "The glyph is inside the field and aria-hidden: decoration cannot be the accessible name.",
    "Native input underneath — value, onChange, onKeyDown and the rest behave as you expect.",
    "The icon is swappable (filter, catalog) for a field that filters rather than searches.",
    "For search that opens a list of results as you type, compose it with Combobox.",
    "The same props as the native SearchField: onSearchChange (after searchDelay, 250 ms by default), clearable and "
      + "onSubmit (Enter).",
    "Pair with a scope Select when the same query can run over different sets.",
  ],

  examples: [
    {
      title: "Sizes",
      description:
        "The glyph stays put and the text moves: at each step the value starts further from " +
        "the icon, so a small field never has its first letter under the magnifier.",
      code: [
        '<SearchField size="sm" />',
        '<SearchField />',
        '<SearchField size="lg" />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(SearchField, {size: "sm", "aria-label": "Small", placeholder: "Search"}),
        h(SearchField, {"aria-label": "Medium", placeholder: "Search"}),
        h(SearchField, {size: "lg", "aria-label": "Large", placeholder: "Search"})),
    },
    {
      title: "Plain search",
      description: "One field, one placeholder saying what is searchable.",
      code: '<Field label="Search"><SearchField placeholder="Search components…" /></Field>',
      render: () => h("div", {style: stack},
        h(Field, {label: "Search"}, h(SearchField, {placeholder: "Search components…"}))),
    },
    {
      title: "Filter row",
      description: "Search plus scope: the pair that heads most collections.",
      code: [
        '<SearchField placeholder="Filter rows…" />',
        '<Select aria-label="Category" defaultValue="all"><option value="all">All categories</option></Select>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h("div", {style: {flex: 1, minWidth: "200px"}},
          h(SearchField, {placeholder: "Filter rows…"})),
        h(Select, {defaultValue: "all", "aria-label": "Category"}, h("option", {value: "all"}, "All categories"),
          h("option", {value: "actions"}, "Actions"))),
    },
    {
      title: "Waiting for a pause",
      description: "onSearchChange runs once the typing stops for searchDelay ms, so a remote search is not fired on every "
        + "key. onChange still runs on every key; clearing with the X searches for \"\".",
      code: `<Field label="Search orders">
  <SearchField onSearchChange={runSearch} searchDelay={400} placeholder="Order number" />
</Field>`,
      render: () => h(Waiting),
    },
    {
      title: "Search on Enter",
      description: "onSubmit runs on Enter with the text. With it, Enter does not submit a form around the field: the app does.",
      code: `<Field label="Search the archive" hint="Press Enter to search">
  <SearchField onSubmit={runSearch} placeholder="Contract name" />
</Field>`,
      render: () => h(OnEnter),
    },
    {
      title: "Without the clear button",
      description: "clearable={false} removes the X; Escape still clears the field.",
      code: '<Field label="Tag"><SearchField icon="funnel" clearable={false} defaultValue="urgent" /></Field>',
      render: () => h("div", {style: stack},
        h(Field, {label: "Tag"}, h(SearchField, {icon: "funnel", clearable: false, defaultValue: "urgent"}))),
    },
    {
      title: "As a filter",
      description: "Same control, different glyph: what it does to the list is filter, not search.",
      code: '<SearchField icon="funnel" placeholder="Filter by name…" />',
      render: () => h("div", {style: stack},
        h(SearchField, {icon: "funnel", placeholder: "Filter by name…"})),
    },
    {
      title: "With an action",
      description: "When the query costs something to run, give it an explicit button as well as Enter.",
      code: [
        '<SearchField placeholder="Search the archive…" />',
        '<Button variant="primary">Search</Button>',
      ].join("\n"),
      render: () => h("div", {style: row},
        h("div", {style: {flex: 1, minWidth: "200px"}},
          h(SearchField, {placeholder: "Search the archive…"})),
        h(Button, {variant: "primary"}, "Search")),
    },
  ],
};
