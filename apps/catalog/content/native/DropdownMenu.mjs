// O DropdownMenu do nativo no site (bloco 1, o 5-A — 23/10/2026). Todo valor das props do tipo em exemplo. O menu guarda
// sozinho se está aberto: a página parada mostra o gatilho, e o toque abre.
import {createElement as h, useState} from "react";
import {Button, DropdownMenu, IconButton, Text} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const nada = () => {};
const ACOES = [
  {label: "Edit", leadingIcon: "pencil-simple", onClick: nada},
  {label: "Duplicate", leadingIcon: "copy", onClick: nada},
  "separator",
  {label: "Delete", leadingIcon: "trash", destructive: true, onClick: nada},
];

// O `onPress` do item: a frase de baixo diz o que foi escolhido.
function ComEscolha() {
  const [feito, setFeito] = useState("Nothing chosen yet");
  return h("div", {style: {display: "grid", gap: "var(--space-3)", justifyItems: "start"}},
    h(DropdownMenu, {label: "Report actions", trigger: h(Button, {appearance: "outline"}, "Actions"),
      items: [
        {label: "Edit", leadingIcon: "pencil-simple", onPress: () => setFeito("Edit")},
        {label: "Duplicate", leadingIcon: "copy", onPress: () => setFeito("Duplicate")},
      ]}),
    h(Text, {tone: "muted"}, feito));
}

const COM_DESCRICAO = [
  {label: "Profile", description: "Your name and photo", leadingIcon: "user", trailingIcon: "caret-right", onPress: nada},
  {label: "Team", description: "Who can see the reports", leadingIcon: "users", trailingIcon: "caret-right", onPress: nada},
];

export default {
  install: 'import {DropdownMenu} from "@aurea-uds/native";',
  api: {
    trigger: "The element that opens the menu — usually a Button or an IconButton. It is cloned with the tap that opens, the ref that measures it and the expanded state; its own onPress still runs.",
    items: "The menu, as data — the web's union: actions {label, onPress?, onClick?, description?, trailingIcon?, disabled?, leadingIcon?, destructive?}, {kind: \"checkbox\"}, {kind: \"radiogroup\"}, {kind: \"submenu\"}, {kind: \"group\"}, {kind: \"link\", href} and the string \"separator\". destructive: the item that destroys data, in the danger tone — the web has the same field.",
    align: "Where the menu lines up with its trigger: start, center (default) or end. Ignored by the bottom sheet.",
    testID: "Test id of the menu's panel.",
    mobileSheet: "On a phone, the bottom sheet (the same as the web): on a narrow screen (below the breakpointMd), the menu rises from the bottom edge like the BottomSheet, near the thumb; a downward drag closes it. On a tablet or a wide screen, the menu anchored to the trigger. The label becomes the sheet title.",
  },
  examples: [
    {
      title: "Usage",
      code: `<DropdownMenu
  label="Report actions"
  trigger={<IconButton name="dots-three" label="More actions" />}
  items={[
    {label: "Edit", leadingIcon: "pencil-simple", onClick: edit},
    {label: "Duplicate", leadingIcon: "copy", onClick: duplicate},
    "separator",
    {label: "Delete", leadingIcon: "trash", destructive: true, onClick: remove},
  ]}
/>`,
      render: () => h(DropdownMenu, {label: "Report actions", items: ACOES,
        trigger: h(IconButton, {name: "dots-three", label: "More actions"})}),
    },
    cada({titulo: "Sides", descricao: "The preferred side; it flips when there is no room on that one.",
      valores: ["top", "right", "bottom", "left"],
      codigo: v => `<DropdownMenu side="${v}" label="Actions, ${v}" items={items}\n  trigger={<Button appearance="outline">${v}</Button>} />`,
      peca: v => h(DropdownMenu, {side: v, label: `Actions, ${v}`, items: ACOES,
        trigger: h(Button, {appearance: "outline"}, v)})}),
    cada({titulo: "Align", descricao: "Which edge of the menu lines up with the trigger.",
      valores: ["start", "center", "end"],
      codigo: v => `<DropdownMenu align="${v}" label="Actions, ${v}" items={items}\n  trigger={<Button appearance="outline">${v}</Button>} />`,
      peca: v => h(DropdownMenu, {align: v, label: `Actions, ${v}`, items: ACOES,
        trigger: h(Button, {appearance: "outline"}, v)})}),
    {
      title: "onPress",
      description: "An item takes onPress, the name the whole library uses for a touch; onClick still works, and both run.",
      code: `<DropdownMenu label="Report actions" trigger={<Button appearance="outline">Actions</Button>}
  items={[
    {label: "Edit", leadingIcon: "pencil-simple", onPress: () => setDone("Edit")},
    {label: "Duplicate", leadingIcon: "copy", onPress: () => setDone("Duplicate")},
  ]}
/>
<Text tone="muted">{done}</Text>`,
      render: () => h(ComEscolha),
    },
    {
      title: "Description and trailing icon",
      description: "description adds a second line under the label; trailingIcon sits at the end of the row.",
      code: `<DropdownMenu label="Settings" trigger={<Button appearance="outline">Settings</Button>}
  items={[
    {label: "Profile", description: "Your name and photo", leadingIcon: "user", trailingIcon: "caret-right", onPress: openProfile},
    {label: "Team", description: "Who can see the reports", leadingIcon: "users", trailingIcon: "caret-right", onPress: openTeam},
  ]}
/>`,
      render: () => h("div", {style: {display: "flex"}}, h(DropdownMenu, {label: "Settings",
        trigger: h(Button, {appearance: "outline"}, "Settings"), items: COM_DESCRICAO})),
    },
    {
      title: "A bottom sheet on a phone",
      description: "mobileSheet: on a narrow screen the menu rises from the bottom edge; drag it down to close.",
      code: `<DropdownMenu label="Account" mobileSheet items={items}
  trigger={<Button appearance="outline" leadingIcon="user">My account</Button>} />`,
      render: () => h(DropdownMenu, {label: "Account", mobileSheet: true, items: ACOES,
        trigger: h(Button, {appearance: "outline", leadingIcon: "user"}, "My account")}),
    },
    {
      title: "Toggles and choices",
      description: "A checkbox item toggles and the menu stays open; choosing in a radio group closes it. Without checked or value, the menu keeps the state itself, between openings.",
      code: `<DropdownMenu
  label="View"
  trigger={<Button appearance="outline" trailingIcon="caret-down">View</Button>}
  items={[
    {kind: "checkbox", label: "Show archived", defaultChecked: false},
    {kind: "checkbox", label: "Compact rows", defaultChecked: true},
    "separator",
    {kind: "radiogroup", label: "Sort by", defaultValue: "date", items: [
      {value: "date", label: "Date"},
      {value: "name", label: "Name"},
      {value: "size", label: "Size"},
    ]},
  ]}
/>`,
      render: () => h("div", {style: {display: "flex"}}, h(DropdownMenu, {label: "View",
        trigger: h(Button, {appearance: "outline", trailingIcon: "caret-down"}, "View"),
        items: [
          {kind: "checkbox", label: "Show archived", defaultChecked: false},
          {kind: "checkbox", label: "Compact rows", defaultChecked: true},
          "separator",
          {kind: "radiogroup", label: "Sort by", defaultValue: "date", items: [
            {value: "date", label: "Date"}, {value: "name", label: "Name"}, {value: "size", label: "Size"}]},
        ]})),
    },
    {
      title: "Links",
      description: "A link item opens its address — on a phone through Linking; here, in a new tab. It closes the menu, like an action (closeOnClick: true is the default); closeOnClick: false keeps the menu open, to open the next link. Only https:, mailto: and tel: addresses open.",
      code: `<DropdownMenu
  label="Help"
  trigger={<Button appearance="outline" leadingIcon="info">Help</Button>}
  items={[
    {kind: "link", label: "Getting started", href: "https://aureauds.dev/getting-started", closeOnClick: true},
    {kind: "link", label: "Release notes", href: "https://aureauds.dev/releases", closeOnClick: false},
    {kind: "link", label: "This component", href: "https://aureauds.dev/native-dropdownmenu", closeOnClick: false},
  ]}
/>`,
      render: () => h("div", {style: {display: "flex"}}, h(DropdownMenu, {label: "Help",
        trigger: h(Button, {appearance: "outline", leadingIcon: "info"}, "Help"),
        items: [
          {kind: "link", label: "Getting started", href: "https://aureauds.dev/getting-started", closeOnClick: true},
          {kind: "link", label: "Release notes", href: "https://aureauds.dev/releases", closeOnClick: false},
          {kind: "link", label: "This component", href: "https://aureauds.dev/native-dropdownmenu", closeOnClick: false},
        ]})),
    },
    {
      title: "Groups and submenus",
      description: "A group is a labelled section, and its label is not an item. A submenu opens in place, inside the same panel; the rest of the menu dims while it is open.",
      code: `<DropdownMenu
  label="File"
  trigger={<Button appearance="outline">File</Button>}
  items={[
    {kind: "group", label: "Document", items: [
      {label: "Rename", onClick: rename},
      {label: "Move to folder", leadingIcon: "folder", onClick: move},
    ]},
    {kind: "submenu", label: "Export as", leadingIcon: "download-simple", items: [
      {label: "PDF", onClick: pdf},
      {label: "CSV", onClick: csv},
    ]},
    {label: "Print", disabled: true},
  ]}
/>`,
      render: () => h("div", {style: {display: "flex"}}, h(DropdownMenu, {label: "File",
        trigger: h(Button, {appearance: "outline"}, "File"),
        items: [
          {kind: "group", label: "Document", items: [
            {label: "Rename", onClick: nada}, {label: "Move to folder", leadingIcon: "folder", onClick: nada}]},
          {kind: "submenu", label: "Export as", leadingIcon: "download-simple", items: [
            {label: "PDF", onClick: nada}, {label: "CSV", onClick: nada}]},
          {label: "Print", disabled: true},
        ]})),
    },
  ],
};
