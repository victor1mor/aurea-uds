// O ThemeToggle do nativo no site (bloco 1, o grupo 1 — 23/10/2026). Todo valor das props do tipo em exemplo.
// Ele troca o tema do `AureaProvider` acima dele. O provedor do site segue o tema da PÁGINA (controlado, sem quem ouça a
// troca), então cada exemplo tem o próprio provedor, como num app: o toque troca o tema da caixa, e só dela.
import {createElement as h, useState} from "react";
import {AureaProvider, Card, Cluster, Stack, Text, ThemeToggle, useAureaTheme} from "../../../../packages/native/dist/index.js";
import {FONTES_NO_NAVEGADOR} from "../../nativo/moldura.mjs";

const largura = {width: "min(28rem, 100%)"};

// A caixa com tema próprio: começa no tema da página e, depois do primeiro toque, guarda o seu. Sem `icons`, o provedor
// de dentro deixa valer o registro de ícones do site.
function ComTema({children}) {
  const daPagina = useAureaTheme().theme;
  const [tema, setTema] = useState(null);
  const efetivo = tema ?? daPagina;
  return h("div", {style: largura}, h(AureaProvider, {theme: efetivo, onThemeChange: setTema, fontFamilies: FONTES_NO_NAVEGADOR},
    h(Card, null, h(Cluster, null, children), h(Text, {tone: "muted"}, `This box is ${efetivo}.`))));
}

// O tema escuro anunciado como ligado (`pressed`, a reauditoria da Codex da 0.115.1): `true` na caixa escura, `false` na
// clara. Lê o tema do provedor da caixa, onde ela está.
function Anunciado() {
  const escuro = useAureaTheme().theme === "dark";
  return h(ThemeToggle, {pressed: escuro});
}

// A chave de três posições num provedor que guarda a ESCOLHA ("system" incluído), e não só o tema da tela.
function ComPreferencia({children}) {
  const daPagina = useAureaTheme().theme;
  const [escolha, setEscolha] = useState(null);
  return h("div", {style: largura}, h(AureaProvider, {theme: escolha ?? daPagina, onThemePreferenceChange: setEscolha, fontFamilies: FONTES_NO_NAVEGADOR},
    h(Card, null, h(Stack, null, children, h(Escolhida)))));
}
function Escolhida() {
  const {theme, preference} = useAureaTheme();
  return h(Text, {tone: "muted"}, `Chosen: ${preference}. On screen: ${theme}.`);
}

export default {
  install: 'import {ThemeToggle} from "@aurea-uds/native";',
  api: {
    mode: "light-dark is the button that flips the theme. light-dark-system is the three-way switch — light, dark and system (follow the device, and change with it): a radio group of three icon options, the chosen one filled. It has one size, and also needs the monitor glyph.",
    size: "The IconButton size, on the touch scale. The button is round, like every icon-only button.",
    pressed: "Inherited from IconButton: announces a toggle state to the screen reader. The toggle's state is the provider's theme, not this prop.",
    icons: "A local icon registry, for when there is none in context. The glyphs are moon and sun, in the filled form (moon-fill, sun-fill).",
  },
  examples: [
    {
      title: "Usage",
      code: `const [theme, setTheme] = useState<AureaThemeName>("light");
<AureaProvider theme={theme} onThemeChange={setTheme}>
  <ThemeToggle mode="light-dark" />
</AureaProvider>`,
      render: () => h(ComTema, null, h(ThemeToggle, {mode: "light-dark"})),
    },
    {
      title: "Light, dark or system",
      description: "The three-way switch. With system, the app follows the device and changes with it. Keep the choice with onThemePreferenceChange, not the theme on screen.",
      code: `const [theme, setTheme] = useState<AureaThemePreference>("system");
<AureaProvider theme={theme} onThemePreferenceChange={setTheme}>
  <ThemeToggle mode="light-dark-system" />
</AureaProvider>`,
      render: () => h(ComPreferencia, null, h(ThemeToggle, {mode: "light-dark-system"})),
    },
    {
      title: "Announced as on or off",
      description: "pressed adds the toggle state for the screen reader: here it is true while the box is dark and false while it is light. A tap flips the box, and the state with it.",
      code: `function DarkToggle() {
  const {theme} = useAureaTheme();
  return <ThemeToggle pressed={theme === "dark"} />;
}`,
      render: () => h(ComTema, null, h(Anunciado)),
    },
    {
      title: "Sizes",
      description: "The five IconButton sizes. Here they share one box, so any of them flips it.",
      code: ["xs", "sm", "md", "lg", "xl"].map((v) => `<ThemeToggle size="${v}" />`).join("\n"),
      render: () => h(ComTema, null, ...["xs", "sm", "md", "lg", "xl"].map((v) => h(ThemeToggle, {key: v, size: v}))),
    },
  ],
};
