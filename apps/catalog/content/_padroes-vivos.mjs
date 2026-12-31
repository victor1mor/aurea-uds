// OS PADRÕES QUE FUNCIONAM (item 56 da prontidão da 1.0, 30/12/2026 — a regra do Victor de 09/12/2026: exemplo do site funciona
// como num app). Cada um guarda o estado como o código mostrado ao lado escreve. No HTML pronto nada muda: o primeiro desenho é o
// valor do exemplo. `_` no começo: não é conteúdo de componente, e o gerador não faz página dele.
import {createElement as h, Fragment, useState} from "react";
import {Banner, Card, Grid, SegmentedControl, Table, Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator} from "../../../packages/react/dist/index.js";

export function BarraDeFormato() {
  const [bold, setBold] = useState(true), [italic, setItalic] = useState(false), [align, setAlign] = useState("left");
  return h(Toolbar, {label: "Formatting"},
    h(ToolbarGroup, {label: "Style"},
      h(ToolbarButton, {pressed: bold, onPress: () => setBold(!bold)}, "Bold"),
      h(ToolbarButton, {pressed: italic, onPress: () => setItalic(!italic)}, "Italic")),
    h(ToolbarSeparator),
    h(ToolbarGroup, {label: "Align"},
      h(ToolbarButton, {pressed: align === "left", onPress: () => setAlign("left")}, "Left"),
      h(ToolbarButton, {pressed: align === "center", onPress: () => setAlign("center")}, "Center")));
}

export function NegritoQueLiga() {
  const [bold, setBold] = useState(true), [italic, setItalic] = useState(false);
  return h(Toolbar, {label: "Formatting"},
    h(ToolbarButton, {pressed: bold, onPress: () => setBold(!bold), leadingIcon: "text-b"}, "Bold"),
    h(ToolbarButton, {pressed: italic, onPress: () => setItalic(!italic), leadingIcon: "text-italic"}, "Italic"));
}

// Três passos à frente: o Undo começa indisponível, no lugar dele, e o Redo para no último.
export function HistoricoVivo() {
  const [step, setStep] = useState(0);
  const last = 3;
  return h(Toolbar, {label: "History"},
    h(ToolbarButton, {leadingIcon: "arrow-counter-clockwise", disabled: step === 0, onPress: () => setStep(step - 1)}, "Undo"),
    h(ToolbarButton, {leadingIcon: "arrow-clockwise", disabled: step === last, onPress: () => setStep(step + 1)}, "Redo"));
}

// O aviso de largura inteira, com o botão que o dispensa.
export function AvisoQueSai(props) {
  const [shown, setShown] = useState(true);
  return shown ? h(Banner, {...props, onDismiss: () => setShown(false)}) : null;
}

export function TabelaOuCartoes({pessoas}) {
  const [view, setView] = useState("table");
  return h(Fragment, null,
    h(SegmentedControl, {label: "View", value: view, onValueChange: setView, items: [{value: "table", label: "Table"}, {value: "cards", label: "Cards"}]}),
    view === "table" ? h(Table, {fit: true, caption: "Members"},
      h("thead", null, h("tr", null, h("th", null, "Name"), h("th", null, "Plan"))),
      h("tbody", null, ...pessoas.map((r) => h("tr", {key: r.name}, h("td", null, r.name), h("td", null, r.plan)))))
      : h(Grid, {columns: 2}, ...pessoas.map((r) => h(Card, {key: r.name}, h("strong", null, r.name), h("p", {className: "muted", style: {margin: 0}}, r.plan)))));
}
