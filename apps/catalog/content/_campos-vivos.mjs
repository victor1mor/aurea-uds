// OS CAMPOS QUE FUNCIONAM (auditoria Codex, lote C, grupo W3 — 11/12/2026).
//
// A regra do Victor de 09/12/2026: o exemplo do site funciona como num app. Aqui moram as peças vivas dos exemplos novos dos
// campos: o obrigatório que não deixa enviar, o desativado e o só leitura que uma chave liga, o erro que aparece quando o
// envio acha o campo vazio, o código escondido, a senha que começa à vista, a coluna do rótulo do tamanho dele, a miniatura
// e a impressão digital do arquivo, e o rádio sem rótulo à vista. O código de cada exemplo mora na página dele.
// O `DatePicker` e o `CodeEditor` ficam nas páginas deles: moram em pacotes à parte, e importá-los aqui os levaria para
// todas as páginas.
import {createElement as h, useState} from "react";
import {Button, Card, Cluster, ColorPicker, Combobox, Field, FileInput, Input, MultiCombobox, NumberField, OTPField,
  PasswordField, Radio, RadioGroup, Select, Stack, Switch, Table, Text, TimeField, Toggle, ToggleGroup} from "../../../packages/react/dist/index.js";

const cartao = (largura, ...filhos) => h(Card, {style: {width: "100%", maxWidth: largura}}, h(Stack, {gap: "normal"}, ...filhos));
const enviar = (aoEnviar) => (e) => { e.preventDefault(); aoEnviar(); };

// ── Combobox: o país, que o envio exige ─────────────────────────────────────────────────────────────────────────────────
const PAISES = [{value: "br", label: "Brazil"}, {value: "pt", label: "Portugal"}, {value: "ar", label: "Argentina"},
  {value: "cl", label: "Chile"}, {value: "mx", label: "Mexico"}];
export function PaisObrigatorio() {
  const [country, setCountry] = useState(null);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const missing = tried && !country;
  return cartao("24rem", h("form", {onSubmit: enviar(() => { setTried(true); setSent(!!country); })},
    h(Stack, {gap: "normal"},
      h(Combobox, {label: "Ship to", placeholder: "Search a country…", items: PAISES, value: country,
        onValueChange: (v) => { setCountry(v); setSent(false); }, "aria-invalid": missing, "aria-describedby": missing ? "ship-error" : undefined}),
      missing ? h(Text, {id: "ship-error", tone: "danger"}, "Pick a country to ship to.") : null,
      h(Button, {type: "submit", variant: "primary"}, "Continue"),
      sent ? h(Text, {"aria-live": "polite"}, `Shipping to ${country.label}.`) : null)));
}

// ── MultiCombobox: pelo menos um assunto ────────────────────────────────────────────────────────────────────────────────
const ASSUNTOS = [{value: "a11y", label: "Accessibility"}, {value: "perf", label: "Performance"},
  {value: "sec", label: "Security"}, {value: "docs", label: "Documentation"}];
export function AssuntosObrigatorios() {
  const [topics, setTopics] = useState([]);
  const [tried, setTried] = useState(false);
  const missing = tried && topics.length === 0;
  return cartao("26rem", h("form", {onSubmit: enviar(() => setTried(true))},
    h(Stack, {gap: "normal"},
      h(MultiCombobox, {label: "Topics you follow", placeholder: "Add a topic…", items: ASSUNTOS, value: topics,
        onValueChange: setTopics, "aria-invalid": missing, "aria-describedby": missing ? "topics-error" : undefined}),
      missing ? h(Text, {id: "topics-error", tone: "danger"}, "Pick at least one topic.") : null,
      h(Button, {type: "submit", variant: "primary"}, "Save"),
      tried && !missing ? h(Text, {"aria-live": "polite"}, `Following ${topics.length} topic${topics.length > 1 ? "s" : ""}.`) : null)));
}

// ── Field: a coluna do rótulo do tamanho do rótulo ─────────────────────────────────────────────────────────────────────
// O `auto` mede o rótulo de CADA campo: num campo sozinho, a coluna fica do tamanho dele; em vários campos, um embaixo do
// outro, as caixas só começam na mesma linha com uma largura dividida (o Victor, 11/12/2026, na bancada: "as caixas do name e
// city quero que comecem na mesma posição alinhados").
export function RotulosAoLado() {
  const [joined, setJoined] = useState(false);
  const [saved, setSaved] = useState(false);
  return h(Stack, {gap: "normal", style: {width: "100%", maxWidth: "26rem"}},
    cartao("26rem", h("form", {onSubmit: enviar(() => setJoined(true))},
      h(Stack, {gap: "normal"},
        h(Field, {label: "Email", orientation: "horizontal", labelWidth: "auto"}, h(Input, {type: "email", defaultValue: "kate@example.com"})),
        h(Button, {type: "submit", variant: "primary"}, joined ? "Subscribed" : "Subscribe")))),
    cartao("26rem", h("form", {onSubmit: enviar(() => setSaved(true))},
      h(Stack, {gap: "normal"},
        h(Field, {label: "Name", orientation: "horizontal", labelWidth: "var(--space-16)"}, h(Input, {defaultValue: "Kate Moore", onChange: () => setSaved(false)})),
        h(Field, {label: "City", orientation: "horizontal", labelWidth: "var(--space-16)"}, h(Input, {defaultValue: "Lisbon", onChange: () => setSaved(false)})),
        h(Button, {type: "submit", variant: "primary"}, saved ? "Saved" : "Save")))));
}

// ── FileInput: a miniatura e a impressão digital ───────────────────────────────────────────────────────────────────────
export function FotosComConferencia() {
  const [files, setFiles] = useState([]);
  return cartao("28rem",
    h(FileInput, {label: "Photos", hint: "Images, up to 5 MB each", accept: "image/*", multiple: true,
      maxSize: 5 * 1024 * 1024, preview: true, checksum: true, onValueChange: setFiles}),
    h(Text, {color: "muted", "aria-live": "polite"}, files.length ? `${files.length} ready to send.` : "Nothing chosen yet."));
}

// ── NumberField: o obrigatório, o só leitura e o desativado num pedido ─────────────────────────────────────────────────
export function Pedido() {
  const [qty, setQty] = useState(null);
  const [coupon, setCoupon] = useState(false);
  const [sent, setSent] = useState(false);
  return cartao("24rem", h("form", {onSubmit: enviar(() => setSent(true))},
    h(Stack, {gap: "normal"},
      h(Field, {label: "Quantity", required: true}, h(NumberField, {name: "qty", required: true, min: 1, max: 20, value: qty,
        onValueChange: (v) => { setQty(v); setSent(false); }})),
      h(Field, {label: "Total", hint: "$12 each. It follows the quantity."},
        h(NumberField, {readOnly: true, value: (qty ?? 0) * 12, format: {style: "currency", currency: "USD"}, locale: "en-US"})),
      h(Switch, {label: "I have a coupon", checked: coupon, onCheckedChange: setCoupon}),
      h(Field, {label: "Discount (%)"}, h(NumberField, {disabled: !coupon, defaultValue: 10, min: 0, max: 50})),
      h(Button, {type: "submit", variant: "primary"}, "Place the order"),
      sent ? h(Text, {"aria-live": "polite"}, `Order placed: ${qty} × $12.`) : null)));
}

// ── OTPField: o código obrigatório, escondido por chave, desativado enquanto confere ───────────────────────────────────
export function CodigoDeVerificacao() {
  const [code, setCode] = useState("");
  const [hidden, setHidden] = useState(true);
  const [checking, setChecking] = useState(false);
  const [ok, setOk] = useState(false);
  const conferir = () => { setChecking(true); setTimeout(() => { setChecking(false); setOk(true); }, 1500); };
  return cartao("24rem", h("form", {onSubmit: enviar(conferir)},
    h(Stack, {gap: "normal"},
      h(OTPField, {length: 6, label: "Verification code", required: true, mask: hidden, disabled: checking,
        value: code, onValueChange: (v) => { setCode(v); setOk(false); }}),
      h(Switch, {label: "Hide the code", checked: hidden, onCheckedChange: setHidden}),
      h(Button, {type: "submit", variant: "primary", loading: checking}, "Verify"),
      ok ? h(Text, {"aria-live": "polite"}, "Verified.") : null)));
}

// ── PasswordField: a senha nova começa à vista ─────────────────────────────────────────────────────────────────────────
export function SenhaNova() {
  const [saved, setSaved] = useState(false);
  return cartao("22rem", h("form", {onSubmit: enviar(() => setSaved(true))},
    h(Stack, {gap: "normal"},
      h(Field, {label: "New password", hint: "Shown while you type it; the eye hides it."},
        h(PasswordField, {defaultVisible: true, autoComplete: "new-password", defaultValue: "maple-river-42", onChange: () => setSaved(false)})),
      h(Button, {type: "submit", variant: "primary"}, saved ? "Password saved" : "Save the password"))));
}

// ── Radio: a coluna de escolha de uma tabela, com o rótulo só para o leitor de tela ────────────────────────────────────
const FRETES = [{id: "std", nome: "Standard", prazo: "5–7 days", preco: 0}, {id: "exp", nome: "Express", prazo: "2 days", preco: 9},
  {id: "same", nome: "Same day", prazo: "Today", preco: 19}];
export function TabelaDeFrete() {
  const [ship, setShip] = useState("std");
  const escolhido = FRETES.find((f) => f.id === ship);
  return cartao("28rem",
    h(Table, {fit: true, caption: "Shipping options"},
      h("thead", null, h("tr", null, h("th", null, h("span", {className: "sr-only"}, "Choose")), h("th", null, "Shipping"),
        h("th", null, "Arrives"), h("th", null, "Price"))),
      h("tbody", null, ...FRETES.map((f) => h("tr", {key: f.id},
        h("td", null, h(Radio, {name: "shipping", value: f.id, label: f.nome, labelHidden: true, checked: ship === f.id,
          onChange: () => setShip(f.id)})),
        h("td", null, f.nome), h("td", null, f.prazo), h("td", null, f.preco ? `$${f.preco}` : "Free"))))),
    h(Text, {"aria-live": "polite"}, `Total: $${30 + escolhido.preco} (${escolhido.nome}).`));
}

// ── RadioGroup.Item: uma escala de 1 a 5, com as pontas escritas e os números só para o leitor de tela ────────────────
export function EscalaDeNota() {
  const [score, setScore] = useState("");
  return cartao("26rem",
    h(Text, {weight: "semibold"}, "How easy was the setup?"),
    // A legenda na largura das bolinhas: numa fileira do cartão inteiro, "Very easy" ficava longe da última.
    h("div", {style: {display: "grid", gap: "var(--space-2)", width: "fit-content"}},
      h(RadioGroup, {label: "How easy was the setup?", labelHidden: true, orientation: "horizontal", value: score, onValueChange: setScore},
        ...["1", "2", "3", "4", "5"].map((n) => h(RadioGroup.Item, {key: n, value: n, label: n, labelHidden: true}))),
      h(Cluster, {style: {justifyContent: "space-between"}},
        h(Text, {color: "muted"}, "Very hard"), h(Text, {color: "muted"}, "Very easy"))),
    h(Text, {"aria-live": "polite"}, score ? `You chose ${score} of 5.` : "Nothing chosen yet."));
}

// ── Select: o plano, que o envio exige ─────────────────────────────────────────────────────────────────────────────────
export function PlanoObrigatorio() {
  const [plan, setPlan] = useState("");
  const [sent, setSent] = useState(false);
  return cartao("22rem", h("form", {onSubmit: enviar(() => setSent(true))},
    h(Stack, {gap: "normal"},
      h(Field, {label: "Plan", required: true},
        h(Select, {name: "plan", required: true, placeholder: "Choose a plan", value: plan, onValueChange: (v) => { setPlan(v); setSent(false); },
          items: [{value: "free", label: "Free"}, {value: "pro", label: "Pro"}, {value: "scale", label: "Scale"}]})),
      h(Button, {type: "submit", variant: "primary"}, "Subscribe"),
      sent ? h(Text, {"aria-live": "polite"}, `Subscribed to ${plan}.`) : null)));
}

// ── TimeField: o dia inteiro desliga a hora ────────────────────────────────────────────────────────────────────────────
export function EventoDoDiaInteiro() {
  const [allDay, setAllDay] = useState(false);
  return cartao("22rem",
    h(Switch, {label: "All day", checked: allDay, onCheckedChange: setAllDay}),
    h(Field, {label: "Starts at"}, h(TimeField, {defaultValue: "09:30", disabled: allDay, name: "starts"})),
    h(Text, {color: "muted", "aria-live": "polite"}, allDay ? "The event takes the whole day." : "Pick the start time."));
}

// ── Toggle: o documento travado desliga a formatação ───────────────────────────────────────────────────────────────────
export function FormatacaoTravada() {
  const [locked, setLocked] = useState(false);
  const [style, setStyle] = useState([]);
  return cartao("24rem",
    h(ToggleGroup, {label: "Text style", multiple: true, value: style, onValueChange: setStyle},
      h(Toggle, {value: "bold", disabled: locked}, "Bold"),
      h(Toggle, {value: "italic", disabled: locked}, "Italic")),
    h(Text, {style: {fontWeight: style.includes("bold") ? 700 : 400, fontStyle: style.includes("italic") ? "italic" : "normal"}},
      "Minutes of the Monday meeting."),
    h(Switch, {label: "Lock the document", checked: locked, onCheckedChange: setLocked}));
}

// ── ColorPicker: a cor da marca travada ────────────────────────────────────────────────────────────────────────────────
export function CorTravada() {
  const [color, setColor] = useState("#0485f7");
  const [locked, setLocked] = useState(true);
  return cartao("24rem",
    h(ColorPicker, {label: "Brand color", value: color, onValueChange: setColor, disabled: locked}),
    h(Switch, {label: "Lock the brand color", checked: locked, onCheckedChange: setLocked}),
    h(Text, {color: "muted"}, `The buttons use ${color}.`));
}
