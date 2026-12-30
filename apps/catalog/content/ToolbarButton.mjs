import {createElement as h} from "react";
import {Stack, Toolbar, ToolbarButton, ToolbarSeparator} from "../../../packages/react/dist/index.js";
import {cada} from "./_eixos.mjs";

// Os atalhos de variante do "Every shortcut", em famílias que cabem numa barra.
const FAMILIAS = [
  ["Neutral", ["primary", "secondary", "tertiary", "outline"]],
  ["Neutral, quiet", ["ghost", "link", "nav"]],
  ["Brand", ["primary-outline", "primary-ghost", "link-primary"]],
  ["Danger", ["danger", "danger-soft", "danger-outline"]],
  ["Danger, quiet", ["danger-ghost", "link-danger"]],
];
// Auditoria Codex, lote C, grupo W2 (11/12/2026): o editor, a barra do painel estreito, os acabamentos e o link, funcionando.
import {BarraDoEditor, BarraDaLista, AcabamentosDaBarra, LeitorDaBarra, DESCRICAO_DO_LEITOR} from "./_botoes-vivos.mjs";

export default {
  description:
    "ToolbarButton is the Button that belongs to a Toolbar. Same API, same skin — what changes is " +
    "that it joins the roving tabindex of the bar instead of owning a tab stop of its own. Outside " +
    "a Toolbar it has nothing to roam, so use Button there.",

  install: 'import {Toolbar, ToolbarButton} from "@aurea-uds/react";',

  features: [
    "Accepts every Button prop: variant, size, icons, loading, pressed, disabled.",
    "Ghost by default — inside a toolbar the surface already frames the action.",
    "Reachable by arrow keys, not by Tab: the bar owns the single tab stop.",
    "pressed makes it a toggle (bold, italic) with aria-pressed, the same state as Button.",
    "Disabled buttons stay in the arrow order so the row does not renumber under the user.",
  ],

  examples: [
    {
      title: "Toggles",
      description: "The formatting trio: state lives in aria-pressed, and the selected look is the same one used everywhere.",
      code: [
        '<Toolbar label="Style">',
        '  <ToolbarButton pressed>Bold</ToolbarButton>',
        '  <ToolbarButton>Italic</ToolbarButton>',
        '  <ToolbarButton>Underline</ToolbarButton>',
        '</Toolbar>',
      ].join("\n"),
      render: () => h(Toolbar, {label: "Style"},
        h(ToolbarButton, {pressed: true}, "Bold"),
        h(ToolbarButton, null, "Italic"),
        h(ToolbarButton, null, "Underline")),
    },
    {
      title: "With icons",
      description: "Glyph plus word: in a dense bar the icon speeds the scan and the label keeps the meaning.",
      code: [
        '<ToolbarButton leadingIcon="arrow-counter-clockwise">Undo</ToolbarButton>',
        '<ToolbarButton leadingIcon="arrow-clockwise">Redo</ToolbarButton>',
      ].join("\n"),
      render: () => h(Toolbar, {label: "History"},
        h(ToolbarButton, {leadingIcon: "arrow-counter-clockwise"}, "Undo"),
        h(ToolbarButton, {leadingIcon: "arrow-clockwise"}, "Redo")),
    },
    {
      title: "A destructive action in the bar",
      description: "Even here the tone carries weight: ghost destructive reads as available, not as the main move.",
      code: [
        '<ToolbarButton>Duplicate</ToolbarButton>',
        '<ToolbarSeparator />',
        '<ToolbarButton variant="danger-ghost" leadingIcon="trash">Delete</ToolbarButton>',
      ].join("\n"),
      render: () => h(Toolbar, {label: "Row"},
        h(ToolbarButton, null, "Duplicate"),
        h(ToolbarSeparator),
        h(ToolbarButton, {variant: "danger-ghost", leadingIcon: "trash"}, "Delete")),
    },
      {
        title: "Appearances",
        description: "ghost is the default inside a toolbar, where the bar already frames the action.",
        code: [
          '<Toolbar label="Appearances">',
          ...["solid", "soft", "outline", "ghost", "link", "nav"].map(v => `  <ToolbarButton appearance="${v}">${v}</ToolbarButton>`),
          '</Toolbar>',
        ].join("\n"),
        render: () => h(Toolbar, {label: "Appearances"},
          ...["solid", "soft", "outline", "ghost", "link", "nav"].map(v => h(ToolbarButton, {key: v, appearance: v}, v))),
      },
      {
        title: "Tones",
        description: "What the color means, with the solid appearance.",
        code: [
          '<Toolbar label="Tones">',
          ...["neutral", "brand", "info", "success", "warning", "danger"].map(v => `  <ToolbarButton tone="${v}" appearance="solid">${v}</ToolbarButton>`),
          '</Toolbar>',
        ].join("\n"),
        render: () => h(Toolbar, {label: "Tones"},
          ...["neutral", "brand", "info", "success", "warning", "danger"].map(v => h(ToolbarButton, {key: v, tone: v, appearance: "solid"}, v))),
      },
      {
        title: "Every shortcut",
        // Uma barra por família (o lote C da auditoria, 11/12/2026): desde o menu "More", uma barra deitada fica numa linha
        // só e manda ao menu o que não cabe — os 15 numa barra só sumiam no menu, e a vitrine deixava de mostrar as cores.
        description: "The same variant shortcuts as Button, one toolbar per family.",
        code: [
          '<Stack gap="normal">',
          ...FAMILIAS.flatMap(([nome, vs]) => [
            `  <Toolbar label="${nome}">`,
            ...vs.map(v => `    <ToolbarButton variant="${v}">${v}</ToolbarButton>`),
            '  </Toolbar>',
          ]),
          '</Stack>',
        ].join("\n"),
        render: () => h(Stack, {gap: "normal"},
          ...FAMILIAS.map(([nome, vs]) => h(Toolbar, {key: nome, label: nome},
            ...vs.map(v => h(ToolbarButton, {key: v, variant: v}, v))))),
      },
      {
        title: "Every size",
        description: "The size step shared with Button.",
        code: [
          '<Toolbar label="Every size">',
          ...["xs", "sm", "md", "lg", "xl"].map(v => `  <ToolbarButton size="${v}">${v}</ToolbarButton>`),
          '</Toolbar>',
        ].join("\n"),
        render: () => h(Toolbar, {label: "Every size"},
          ...["xs", "sm", "md", "lg", "xl"].map(v => h(ToolbarButton, {key: v, size: v}, v))),
      },
    cada({titulo: "The color of the on state", descricao: "pressedStyle, when the button is pressed: brand — the "
      + "default — neutral or contrast.",
      valores: ["brand", "neutral", "contrast"],
      codigo: v => `<ToolbarButton pressed pressedStyle="${v}">Bold</ToolbarButton>`,
      peca: v => h(Toolbar, {label: `Format, ${v}`}, h(ToolbarButton, {pressed: true, pressedStyle: v}, "Bold"))}),
    {
      title: "An editor bar",
      description: "pressed={bold} is the on state, and it starts off; Save goes busy with loadingText={false} and folds "
        + "into a circle with only the spinner; Send keeps its width when the label gets shorter (keepWidth), and Copy, "
        + "with keepWidth={false}, follows its label. Press them.",
      code: `const [bold, setBold] = useState(false);
const [italic, setItalic] = useState(false);

<Toolbar label="Editor">
  <ToolbarButton pressed={bold} onPress={() => setBold(!bold)}>Bold</ToolbarButton>
  <ToolbarButton pressed={italic} onPress={() => setItalic(!italic)}>Italic</ToolbarButton>
  <ToolbarSeparator />
  <ToolbarButton loading={saving} loadingText={false} leadingIcon="floppy-disk" onPress={save}>Save</ToolbarButton>
  <ToolbarButton variant="primary" keepWidth onPress={send}>{sent ? "Sent" : "Send to review"}</ToolbarButton>
  <ToolbarButton appearance="soft" keepWidth={false} onPress={copy}>{copied ? "Copied" : "Copy the link"}</ToolbarButton>
</Toolbar>
<Text style={{fontWeight: bold ? 700 : 400, fontStyle: italic ? "italic" : "normal"}}>The quarterly report is ready.</Text>`,
      render: () => h(BarraDoEditor),
    },
    {
      title: "A bar in a narrow panel",
      description: "grow shares the bar equally between the buttons that grow, and fullWidth takes the whole line. "
        + "Add and remove fruit, then save.",
      code: `const fruit = ["Apples", "Pears", "Plums", "Figs"];
const [items, setItems] = useState(["Apples"]);
const [saved, setSaved] = useState(false);
const add = () => { setItems(fruit.slice(0, items.length + 1)); setSaved(false); };
const removeLast = () => { setItems(items.slice(0, -1)); setSaved(false); };

<Card>
  <Stack gap="normal">
    <Toolbar label="List">
      <ToolbarButton grow leadingIcon="plus" onPress={add}>Add</ToolbarButton>
      <ToolbarButton grow leadingIcon="trash" onPress={removeLast}>Remove</ToolbarButton>
    </Toolbar>
    <Text>{items.length ? items.join(", ") : "The list is empty."}</Text>
    <Toolbar label="Save">
      <ToolbarButton fullWidth variant="primary" onPress={() => setSaved(true)}>{saved ? "Saved" : "Save the list"}</ToolbarButton>
    </Toolbar>
  </Stack>
</Card>`,
      render: () => h(BarraDaLista),
    },
    {
      title: "Finishes and quiet",
      description: "The Button's finishes, chosen by the app: glow under the primary button, ring around a soft-filled "
        + "one; quiet mutes the label one step smaller. Flip the switches; glow={false} and ring={false} take them off.",
      code: `const [glow, setGlow] = useState(true);
const [ring, setRing] = useState(true);
const [quiet, setQuiet] = useState(false);

<Toolbar label="Finishes">
  <ToolbarButton variant="primary" glow={glow} onPress={publish}>Publish</ToolbarButton>
  <ToolbarButton appearance="soft" tone="brand" ring={ring} onPress={share}>Share</ToolbarButton>
  <ToolbarButton quiet={quiet} leadingIcon="gear" onPress={openSettings}>Settings</ToolbarButton>
</Toolbar>
<Switch label="glow" checked={glow} onCheckedChange={setGlow} />
<Switch label="ring" checked={ring} onCheckedChange={setRing} />
<Switch label="quiet" checked={quiet} onCheckedChange={setQuiet} />`,
      render: () => h(AcabamentosDaBarra),
    },
    {
      title: "Where a link opens",
      description: DESCRICAO_DO_LEITOR,
      code: `const [save, setSave] = useState(true);
const next = "?page=2";

<Toolbar label="Report">
  <ToolbarButton href={next} target="_self">Next page</ToolbarButton>
  <ToolbarButton href={next} target="_blank">New tab</ToolbarButton>
  <ToolbarButton href={next} target="_parent">Page around</ToolbarButton>
  <ToolbarButton href={next} target="_top">Whole window</ToolbarButton>
  <ToolbarSeparator />
  <ToolbarButton href="../llms.txt" target="_blank" download={save} leadingIcon="download-simple">Docs as text</ToolbarButton>
</Toolbar>
<Switch label="Save the file instead of opening it" checked={save} onCheckedChange={setSave} />`,
      embed: true,
      render: () => h(LeitorDaBarra),
    },
  ],
};
