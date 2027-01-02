// O AureaProvider do nativo no site (bloco 1, o 5-A — 23/10/2026). O site já põe um provedor em volta de todo exemplo
// (`nativo/moldura.mjs`); aqui um SEGUNDO, numa caixa, mostra o que cada prop faz. Todo valor das props do tipo em exemplo.
import {createElement as h, useState} from "react";
import {View} from "react-native";
import {
  AureaProvider, Button, Card, DataState, NavList, SegmentedControl, Stack, Text, ThemeToggle, ToastHost, ptBR, useAureaTheme, useToast,
} from "../../../../packages/native/dist/index.js";
import {FONTES_NO_NAVEGADOR} from "../../nativo/moldura.mjs";
import {cada} from "../_eixos.mjs";

const grade = {display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(13rem, 1fr))", gap: "var(--space-3)", width: "100%"};
const PROXIMA = {compact: "comfortable", comfortable: "spacious", spacious: "compact"};

// O que está dentro de cada caixa: o tema e a densidade que o provedor de perto entrega.
function Amostra({trocar}) {
  const {theme, density, toggleTheme, setDensity} = useAureaTheme();
  // A pilha dá o vão (item 68 da prontidão): sem ela, sobrava só a folga do toque, e no espaçoso os botões grudavam.
  return h(Card, null, h(Stack, null,
    h(View, null, h(Text, {weight: 600}, `theme ${theme}`), h(Text, {tone: "muted"}, `density ${density}`)),
    ...(trocar
      ? [h(Button, {key: "t", size: "sm", onPress: toggleTheme}, "Switch theme"),
         h(Button, {key: "d", size: "sm", appearance: "outline", onPress: () => setDensity(PROXIMA[density])}, "Next density")]
      : [h(Button, {key: "a", size: "sm", leadingIcon: "plus"}, "Add")])));
}

// No navegador, as fontes do app são as faces do site — o `FONT_FAMILIES` do código, aqui.
const Caixa = ({trocar, fora, ...props}) => h(AureaProvider, {fontFamilies: FONTES_NO_NAVEGADOR, ...props}, fora ?? h(Amostra, {trocar}));
// O provedor de dentro que não repete nada: as fontes, a marca e o resto são os do provedor do site, que já o envolve.
const Interno = (props) => h(AureaProvider, props, h(Amostra));
// O `theme={theme}` do código: o tema do app (aqui, o do site). O de dentro já o herda; o exemplo o passa por clareza.
function ComOTemaDoApp({filho, ...props}) {
  const {theme} = useAureaTheme();
  return filho ? h(AureaProvider, {theme, fontFamilies: FONTES_NO_NAVEGADOR, ...props}, filho) : h(Caixa, {theme, ...props});
}

// Controlado: o app guarda o tema e a densidade, e o provedor só pede a troca.
function Controlado() {
  const [theme, setTheme] = useState("light");
  const [density, setDensity] = useState("comfortable");
  return h("div", {style: {display: "grid", gap: "var(--space-2)", width: "min(22rem, 100%)"}},
    h(Caixa, {theme, density, onThemeChange: setTheme, onDensityChange: setDensity, trocar: true}),
    h(Text, {tone: "muted", size: "xs"}, `The app holds: ${theme}, ${density}`));
}

// A preferência de tema: "system" segue o aparelho, e o app guarda o que foi escolhido, não o que está na tela.
function EscolhaDeTema() {
  const [escolha, setEscolha] = useState("system");
  return h("div", {style: {width: "min(22rem, 100%)"}},
    h(Caixa, {theme: escolha, onThemePreferenceChange: setEscolha, fora: h(Preferencia)}));
}
function Preferencia() {
  const {theme, preference, setTheme} = useAureaTheme();
  return h(Card, null, h(Stack, null,
    h(Text, null, `preference ${preference}, theme ${theme}`),
    h(SegmentedControl, {label: "Theme", value: preference, onValueChange: setTheme,
      items: [{value: "light", label: "Light"}, {value: "dark", label: "Dark"}, {value: "system", label: "System"}]})));
}

// Os avisos: cada `ToastHost` empilha onde o provedor dele manda. A caixa com altura é a "tela" do exemplo.
function BotaoDeAviso() {
  const {add} = useToast();
  return h(Button, {size: "sm", onPress: () => add({type: "success", title: "Saved"})}, "Save");
}
function Avisos({lugar}) {
  return h("div", {style: {display: "flex", flexDirection: "column", height: "14rem", width: "min(22rem, 100%)"}},
    h(ComOTemaDoApp, {toastPlacement: lugar, filho: h(ToastHost, null,
      h(View, {style: {flex: 1, alignItems: "center", justifyContent: "center"}}, h(BotaoDeAviso)))}));
}

export default {
  install: 'import {AureaProvider} from "@aurea-uds/native";',
  description: "The root of every screen: the theme, the density, the fonts, the icon registry and the sentences "
    + "the pieces say on their own. React Native has no style cascade, so a piece outside the provider has no color "
    + "to read — and it throws instead of guessing.",
  api: {
    children: "Your app. Put the provider once, at the root; a second one inside scopes the theme or the density to a part of the screen, and keeps everything it does not say.",
    theme: "Controlled theme: dark, light or system (follow the device, and change with it). When present it rules, and setTheme only asks, through onThemeChange and onThemePreferenceChange.",
    density: "Controlled density: compact, comfortable or spacious. Same convention as theme.",
    brand: "The brand: ember or one of the eleven of the 1.0 palette (sun, honey, orange, magenta, violet, indigo, cobalt, cyan, turquoise, emerald, lime) — the same names as data-brand on the web. Without it, Aurea Gold. A brand changes color only.",
    onThemePreferenceChange: "Called with the choice as it was made, system included; onThemeChange gets the resolved theme. useAureaTheme() returns both: preference and theme.",
    toastPlacement: "Where the ToastHost under this provider stacks its toasts: top, top-start, top-end, bottom, bottom-start or bottom-end — the web's values. Without it, at the bottom, as always.",
    defaultTheme: "The starting theme, uncontrolled. Without it (and without theme), the provider follows the device until someone calls setTheme.",
    defaultDensity: "The starting density, uncontrolled. comfortable by default.",
    fontFamilies: "The role → weight → family map that puts the text in Inter, the headings in Sora and the code in IBM Plex Mono: FONT_FAMILIES from @aurea-uds/fonts/native. Without it, every weight but Regular and Bold falls to the system font on the device.",
    icons: "The icon registry that Icon and every piece with a glyph read — built with createIconRegistry from the icons the app uses, never all of them. A provider without icons keeps the one above.",
    direction: "Which way the text reads: ltr or rtl, the same prop as the web. Without it, the device setting (I18nManager.isRTL). The system already mirrors the layout; the provider mirrors the arrows that point one way — the NavList chevron and the submenu arrow — so they point the way the text reads. A provider inside another without direction keeps the outer one.",
    highContrast: "The high-contrast reading mode for the whole app, the web AppShell's highContrast: everything the system's increase-contrast setting does, plus darker supporting text, an outline on cards and buttons, and links always underlined. A provider inside another without it keeps the outer one.",
    textSize: "md (the default) or lg. lg is the large-text reading mode, the web AppShell's textSize: every type step from xs to 2xl goes up 2. Control heights stay: on native the medium control already has the touch target. A provider inside another without it keeps the outer one.",
    strings: "The sentences the pieces say on their own (a state's alert, the empty face, the spinner's name). English by default; ptBR ships ready. Pass only the sentences you change: the rest come from the defaults.",
    onThemeChange: "Called when a controlled provider is asked to change theme — the app decides.",
    onDensityChange: "Called when a controlled provider is asked to change density.",
  },
  examples: [
    {
      title: "Usage",
      description: "Once, at the root. Below it, useAureaTheme() reads and changes the theme, and useAureaTokens() reads the resolved tokens.",
      code: `import {AureaProvider, createIconRegistry} from "@aurea-uds/native";
import {FONT_FAMILIES} from "@aurea-uds/fonts/native";
import Plus from "@aurea-uds/native/icons/plus";

const ICONS = createIconRegistry({plus: Plus});

export default function App() {
  return (
    <AureaProvider fontFamilies={FONT_FAMILIES} icons={ICONS}>
      <Home />
    </AureaProvider>
  );
}`,
      // O provedor do código é o do site, que já envolve o exemplo: aqui sai o que está dentro dele.
      render: () => h("div", {style: {width: "min(22rem, 100%)"}}, h(Amostra)),
    },
    cada({titulo: "Theme", descricao: "A provider inside another paints its part of the screen in its own theme. Everything it does not say — the brand, the fonts, the sentences, the density, the icons — comes from the one above.",
      valores: ["dark", "light", "system"], estilo: grade,
      codigo: v => `<AureaProvider theme="${v}">\n  <Card>…</Card>\n</AureaProvider>`,
      peca: v => h(Interno, {theme: v})}),
    cada({titulo: "Density", descricao: "compact tightens the card's padding and the control heights (a md button is 44 high), comfortable is the default (48), spacious opens them (52).",
      valores: ["compact", "comfortable", "spacious"], estilo: grade,
      codigo: v => `<AureaProvider density="${v}">\n  <Card>…</Card>\n</AureaProvider>`,
      peca: v => h(ComOTemaDoApp, {density: v})}),
    cada({titulo: "Brand", descricao: "The same twelve brands as data-brand on the web. The brand changes the primary color and the roles built on it; type, radius, density and icons stay Aurea's. Without brand, Aurea Gold.",
      valores: ["ember", "sun", "honey", "orange", "magenta", "violet", "indigo", "cobalt", "cyan", "turquoise", "emerald", "lime"], estilo: grade,
      codigo: v => `<AureaProvider theme={theme} brand="${v}" fontFamilies={FONT_FAMILIES}>
  <Card>…</Card>
</AureaProvider>`,
      peca: v => h(ComOTemaDoApp, {brand: v})}),
    // A direção (0.69.0): o sistema do aparelho vira a linha; aqui o `dir` da caixa faz esse papel no navegador.
    cada({titulo: "Direction", descricao: "rtl mirrors the arrows that point one way, so they point the way the text reads — here the NavList chevron. The layout itself is mirrored by the system. Without direction, the device setting.",
      valores: ["ltr", "rtl"], estilo: grade,
      codigo: v => `<AureaProvider theme={theme} direction="${v}" fontFamilies={FONT_FAMILIES}>
  <NavList items={[
    {id: "account", label: "Account", icon: "user", onPress: () => {}},
    {id: "team", label: "Team", icon: "users", onPress: () => {}},
  ]} />
</AureaProvider>`,
      peca: v => h("div", {dir: v}, h(ComOTemaDoApp, {direction: v, filho: h(NavList, {items: [
        {id: "account", label: "Account", icon: "user", onPress: () => {}},
        {id: "team", label: "Team", icon: "users", onPress: () => {}}]})}))}),
    // Os modos de leitura (0-D e 0-E, a 0.70.0): as formas aprovadas na web (ADR-0090).
    cada({titulo: "Text size", descricao: "lg is the large-text mode: every type step from xs to 2xl goes up 2, for the whole app.",
      valores: ["md", "lg"], estilo: grade,
      codigo: v => `<AureaProvider theme={theme} textSize="${v}" fontFamilies={FONT_FAMILIES}>
  <Card>…</Card>
</AureaProvider>`,
      peca: v => h(ComOTemaDoApp, {textSize: v})}),
    {
      title: "High contrast",
      description: "highContrast is the high-contrast mode for the whole app: darker supporting text, an outline on cards, fields and buttons, and links always underlined.",
      code: `<AureaProvider theme={theme} highContrast fontFamilies={FONT_FAMILIES}>
  <Card>…</Card>
</AureaProvider>`,
      render: () => h("div", {style: grade}, h(ComOTemaDoApp, {highContrast: false}), h(ComOTemaDoApp, {highContrast: true})),
    },
    {
      title: "Starting theme",
      description: "defaultTheme is where the app starts when the provider keeps the choice. system follows the device until someone chooses.",
      code: `<AureaProvider defaultTheme="system" fontFamilies={FONT_FAMILIES}>
  <ThemeToggle mode="light-dark-system" />
</AureaProvider>`,
      render: () => h("div", {style: {width: "min(22rem, 100%)"}}, h(Caixa, {defaultTheme: "system", fora: h(Card, null, h(ThemeToggle, {mode: "light-dark-system"}))})),
    },
    {
      title: "Theme following the device",
      description: "theme=\"system\" follows the device's light or dark. Keep the preference, not the theme: onThemePreferenceChange gives it.",
      code: `const [choice, setChoice] = useState<AureaThemePreference>("system");

<AureaProvider theme={choice} onThemePreferenceChange={setChoice} fontFamilies={FONT_FAMILIES}>
  <ThemeChoice />
</AureaProvider>

function ThemeChoice() {
  const {theme, preference, setTheme} = useAureaTheme();
  return (
    <Card>
      <Text>preference {preference}, theme {theme}</Text>
      <SegmentedControl label="Theme" value={preference}
        onValueChange={value => setTheme(value as AureaThemePreference)} items={[
        {value: "light", label: "Light"}, {value: "dark", label: "Dark"}, {value: "system", label: "System"},
      ]} />
    </Card>
  );
}`,
      render: () => h(EscolhaDeTema),
    },
    cada({titulo: "Toast placement", descricao: "Where the toasts of the ToastHost below this provider appear. At the top they clear the status bar.",
      valores: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end"], estilo: grade,
      codigo: v => `<AureaProvider toastPlacement="${v}" fontFamilies={FONT_FAMILIES}>
  <ToastHost>
    <Home />
  </ToastHost>
</AureaProvider>`,
      peca: v => h(Avisos, {lugar: v})}),
    {
      title: "Starting values",
      description: "Uncontrolled: defaultTheme and defaultDensity only seed the provider, and the buttons inside change it through useAureaTheme().",
      code: `<AureaProvider defaultTheme="dark" defaultDensity="compact" fontFamilies={FONT_FAMILIES}>
  <Controls />
</AureaProvider>
<AureaProvider defaultTheme="light" defaultDensity="comfortable" fontFamilies={FONT_FAMILIES}>
  <Controls />
</AureaProvider>
<AureaProvider defaultTheme="dark" defaultDensity="spacious" fontFamilies={FONT_FAMILIES}>
  <Controls />
</AureaProvider>

function Controls() {
  const {theme, density, toggleTheme, setDensity} = useAureaTheme();
  return (
    <Card>
      <Stack>
        <View>
          <Text weight={600}>theme {theme}</Text>
          <Text tone="muted">density {density}</Text>
        </View>
        <Button size="sm" onPress={toggleTheme}>Switch theme</Button>
        <Button size="sm" appearance="outline" onPress={() => setDensity(NEXT[density])}>Next density</Button>
      </Stack>
    </Card>
  );
}`,
      render: () => h("div", {style: grade},
        h(Caixa, {defaultTheme: "dark", defaultDensity: "compact", trocar: true}),
        h(Caixa, {defaultTheme: "light", defaultDensity: "comfortable", trocar: true}),
        h(Caixa, {defaultTheme: "dark", defaultDensity: "spacious", trocar: true})),
    },
    {
      title: "The app decides",
      description: "Controlled: the provider asks through onThemeChange and onDensityChange, and nothing changes until the app stores the new value.",
      code: `const [theme, setTheme] = useState<AureaThemeName>("light");
const [density, setDensity] = useState<AureaDensity>("comfortable");

<AureaProvider theme={theme} density={density}
  onThemeChange={setTheme} onDensityChange={setDensity}
  fontFamilies={FONT_FAMILIES}>
  <Controls />
</AureaProvider>`,
      render: () => h(Controlado),
    },
    {
      title: "Sentences",
      description: "strings replaces what the pieces say on their own — here the empty face of DataState, in Portuguese.",
      code: `import {ptBR} from "@aurea-uds/native";

<AureaProvider theme={theme} strings={ptBR} fontFamilies={FONT_FAMILIES}>
  <DataState state="empty">{content}</DataState>
</AureaProvider>`,
      render: () => h("div", {style: {width: "min(22rem, 100%)"}},
        h(ComOTemaDoApp, {strings: ptBR, filho: h(DataState, {state: "empty"}, null)})),
    },
  ],
};
