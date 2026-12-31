// Aurea — smoke test num aparelho de verdade. CINCO modos, e o app abre no mais novo.
//
// ⚠ **O cabeçalho dizia "num Android de verdade", e isso envelheceu no Lote 7.** As peças de
// busca, número e imagem foram escritas para os DOIS sistemas, e três das oito perguntas do
// modo `lote7` só existem porque o iOS se comporta diferente — o teclado que não encolhe a
// janela, o `decimal-pad` sem tecla de menos, e o VOLTAR que lá não existe. Rodar só no
// Android responde metade.
//
// Nasceu por ordem do Victor em 02/09/2026, para o LOTE 0: *"não autorizaria o Lote 1 ainda (…) É
// começar a construir 6 componentes sobre uma fundação nativa que passou em testes de código, mas
// ainda nunca renderizou em React Native de verdade."* As quatro perguntas dele passaram em
// 03/09, e o modo `lote0` deste app é o instrumento que as respondeu — ele fica intocado.
//
// ⚠ **A FRONTEIRA MUDOU, e por ordem dele.** O cabeçalho antigo dizia *"nenhum componente da
// Aurea entra aqui"*, e isso valeu enquanto não havia componente. Depois do Lote 1 o Victor pediu
// o oposto: *"faça somente o smoke test do `Screen`"*. Então o modo `screen` **importa o `Screen`
// de verdade** — é o único componente da Aurea neste arquivo, e é o que está em julgamento.
//
// O que NÃO mudou: nenhum outro componente entra, e o app continua descartável.
//
// O critério de aprovação está NA TELA, ao lado do que ele julga — para a resposta não depender
// de memória. As quatro perguntas do Lote 0 estão no NATIVE.md §7; as TRÊS do `Screen` estão no
// README daqui e repetidas em cada bloco abaixo.
import * as React from "react";
import {Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions} from "react-native";
import {StatusBar} from "expo-status-bar";
import {useFonts} from "expo-font";
// O `SafeAreaProvider` NÃO é exigido pelo `Screen` — o `SafeAreaView` dele é view nativa e lê o
// inset sozinha. Quem exige o provider é o INSTRUMENTO: `useSafeAreaInsets` é como este app põe o
// número do sistema na tela ao lado do número que ele mediu. Sem os dois, "parece certo" seria a
// única resposta possível, e é exatamente isso que este app existe para não aceitar.
import {SafeAreaProvider, useSafeAreaInsets} from "react-native-safe-area-context";

import {
  Alert, AureaProvider, Avatar, Badge, BottomNav, BottomSheet, Button, Card, Chart, Checkbox, Code,
  Heading, Paragraph, Cluster, Text as AText,
  ConfirmDialog, DataList, DataState, Dialog, Drawer, EmptyState, Field, Form, Grid, IconButton, Input,
  RadioGroup, Separator,
  KPI, KeyboardAvoiding, LinkButton, NavList, Progress, Radio, Screen, Select, SegmentedControl, Skeleton,
  Icon, Spinner, Stack, Status, Stepper, Switch, Table, Tabs, ThemeToggle, Timeline, ToastHost, Topbar, createGlyph, createIconRegistry,
  useAureaTheme, useAureaTokens, useReduceMotion, useToast, ptBR,
  // Os cinco do Lote 7, mais os dois auxiliares públicos do `NumberField`. Eles são públicos
  // porque o app tem o mesmo problema em toda tela de lançamento — e aqui servem de SONDA:
  // `localeSeparators` devolve o que o motor do APARELHO acha que é vírgula e milhar, que é
  // exatamente o que um teste rodando em Node não pode responder.
  Combobox, SearchField, NumberField, Image as AureaImage, Gallery,
  localeSeparators, formatNumber,
  // 0.32 (passo 9b): as nove peças que faltavam no nativo.
  Accordion, ScrollShadow, SkeletonGroup, PressableFeedback, Slider, OTPField, TagGroup, Popover, DropdownMenu,
} from "@aurea-uds/native";
import {AUREA_FONTS, FONT_FAMILIES} from "@aurea-uds/fonts/native";

// 🔴 O MARCADOR DE BUILD, e ele encerra a pergunta que custou QUATRO rodadas: "o telefone está
// rodando o meu código?". O `preparar.mjs` grava este arquivo com o commit da árvore que
// acabou de ser empacotada, e as quatro telas o mostram no cabeçalho.
// ⚠ Em 10/09/2026 o Victor consertou três coisas independentes, rodou e disse *"nada mudou"*.
// Três consertos errados ao mesmo tempo é improvável; código que não chega é a explicação
// simples — e nenhum gate existente pega isso, porque o passo 3 do `rodar.mjs` olha o DISCO e o
// telefone pode servir um bundle de cache. **A tela é o único lugar que não mente.**
// ⚠ Não está no git (é gerado). O app já não roda sem `preparar.mjs` — os tarballs do `vendor/`
// também são gerados —, então isto não acrescenta nenhuma condição nova.
import VERSAO from "./versao.json";
// R-21 (02/10/2026): o `FileInput` mora num caminho SÓ DELE, para quem usa o `DatePicker` não ter de
// instalar o `expo-document-picker`. O seletor de arquivos vem no Expo Go ("Included in Expo Go",
// na página da Expo).
import {FileInput} from "@aurea-uds/native/system/file";
// R-22 (02/10/2026): o `PhotoInput` vem do `/system`, que importa também o seletor de data. Os dois
// módulos vêm no Expo Go ("Included in Expo Go", nas páginas da Expo).
import {DatePicker, PhotoInput} from "@aurea-uds/native/system";

// O caminho PROFUNDO, que é a forma documentada pela ADR-0038. Importar do barril traria todos.
// Desde a ADR-0053 (01/10/2026) os glifos são do Phosphor, e cada um tem duas formas: a regular
// (`house`) e a cheia (`house-fill`), que é a do item ESCOLHIDO e a dos avisos.
import IconPlus from "@aurea-uds/native/icons/plus";
import IconCalendarPlus from "@aurea-uds/native/icons/calendar-plus";
// Os quatro glifos de variante do `Alert` e o vazio do `EmptyState` (Lote 2). O pacote NÃO os
// importa por você — seria trazer ícone ao grafo do bundler pelas costas do consumidor (ADR-0038,
// cláusula 4). O `Alert` pede a forma CHEIA; sem ela no registro, sai a regular.
import IconInfo from "@aurea-uds/native/icons/info";
import IconInfoFill from "@aurea-uds/native/icons/info-fill";
import IconCheckCircle from "@aurea-uds/native/icons/check-circle";
import IconCheckCircleFill from "@aurea-uds/native/icons/check-circle-fill";
import IconWarning from "@aurea-uds/native/icons/warning";
import IconWarningFill from "@aurea-uds/native/icons/warning-fill";
import IconXCircle from "@aurea-uds/native/icons/x-circle";
import IconXCircleFill from "@aurea-uds/native/icons/x-circle-fill";
import IconFile from "@aurea-uds/native/icons/file";
import IconFileText from "@aurea-uds/native/icons/file-text";
import IconPaperclip from "@aurea-uds/native/icons/paperclip";
// A barra inferior (o item escolhido desenha a forma cheia), a folha do `Select` e o X dos overlays.
import IconBell from "@aurea-uds/native/icons/bell";
import IconBellFill from "@aurea-uds/native/icons/bell-fill";
import IconBellSlash from "@aurea-uds/native/icons/bell-slash";
import IconPushPin from "@aurea-uds/native/icons/push-pin";
import IconSquaresFour from "@aurea-uds/native/icons/squares-four";
import IconSquaresFourFill from "@aurea-uds/native/icons/squares-four-fill";
import IconListBullets from "@aurea-uds/native/icons/list-bullets";
import IconListBulletsFill from "@aurea-uds/native/icons/list-bullets-fill";
import IconCaretDown from "@aurea-uds/native/icons/caret-down";
import IconX from "@aurea-uds/native/icons/x";
// 0.32: o X das janelas e dos avisos é o `CloseButton`, que pede o X em traço grosso, como o da web.
import IconXBold from "@aurea-uds/native/icons/x-bold";
// ⚠ Os PADRÕES de componentes do Lote 3, achados rodando no aparelho em 09/09/2026: o `NavList`
// cai em `caret-right`, e o `Stepper` em `check`/`x-circle`. Eles não aparecem em nenhuma prop
// escrita aqui — vêm do valor padrão lá dentro —, e é por isso que o aviso do `Icon` existe.
import IconCheck from "@aurea-uds/native/icons/check";
import IconCaretRight from "@aurea-uds/native/icons/caret-right";
// Do Lote 7: a lupa do `SearchField` e da folha do `Combobox`, o `−` do `NumberField` e o glifo
// do substituto da `Image` — que aparece SÓ quando a foto quebra, e por isso é o mais esquecido.
import IconMagnifyingGlass from "@aurea-uds/native/icons/magnifying-glass";
import IconMinus from "@aurea-uds/native/icons/minus";
import IconTrendUp from "@aurea-uds/native/icons/trend-up";
import IconTrendDown from "@aurea-uds/native/icons/trend-down";
import IconImage from "@aurea-uds/native/icons/image";
// O `ThemeToggle` desenha a lua e o sol CHEIOS (aprovados pela imagem em 25/09/2026).
import IconMoon from "@aurea-uds/native/icons/moon";
import IconMoonFill from "@aurea-uds/native/icons/moon-fill";
import IconSun from "@aurea-uds/native/icons/sun";
import IconSunFill from "@aurea-uds/native/icons/sun-fill";
import IconTruck from "@aurea-uds/native/icons/truck";
import IconTruckFill from "@aurea-uds/native/icons/truck-fill";
import IconStorefront from "@aurea-uds/native/icons/storefront";
import IconStorefrontFill from "@aurea-uds/native/icons/storefront-fill";

const ICONES = createIconRegistry({
  "plus": IconPlus, "calendar-plus": IconCalendarPlus,
  "info": IconInfo, "info-fill": IconInfoFill,
  "check-circle": IconCheckCircle, "check-circle-fill": IconCheckCircleFill,
  "warning": IconWarning, "warning-fill": IconWarningFill,
  "x-circle": IconXCircle, "x-circle-fill": IconXCircleFill,
  "file": IconFile, "file-text": IconFileText, "paperclip": IconPaperclip,
  "bell": IconBell, "bell-fill": IconBellFill, "bell-slash": IconBellSlash, "push-pin": IconPushPin,
  "squares-four": IconSquaresFour, "squares-four-fill": IconSquaresFourFill,
  "list-bullets": IconListBullets, "list-bullets-fill": IconListBulletsFill,
  "caret-down": IconCaretDown, "x": IconX, "x-bold": IconXBold,
  "check": IconCheck, "caret-right": IconCaretRight,
  "magnifying-glass": IconMagnifyingGlass, "minus": IconMinus, "image": IconImage,
  "moon": IconMoon, "moon-fill": IconMoonFill, "sun": IconSun, "sun-fill": IconSunFill,
  "truck": IconTruck, "truck-fill": IconTruckFill,
  "storefront": IconStorefront, "storefront-fill": IconStorefrontFill,
  "trend-up": IconTrendUp, "trend-down": IconTrendDown,
});

// R-05, a metade que faltava: um glifo PRÓPRIO desenhado só a TRAÇO, como o logotipo do app.
// Um círculo e um visto, sem preenchimento. Se o traço não chegar ao aparelho, a caixa fica VAZIA;
// se o `fill: "none"` não chegar, o círculo vira uma bola cheia e o visto some dentro dela.
const GLIFO_TRACO = createGlyph({
  viewBox: "0 0 32 32",
  fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round",
  circles: [{cx: 16, cy: 16, r: 12}],
  paths: ["M10.5 16.5l3.5 3.5 7.5-8"],
});

const AMARELO_ESPERADO = "#f0b100";

// 🔴 DUAS FOTOS DE VERDADE, EM `data:` — e o "de verdade" é o ponto. Uma `View` cinza provaria
// que a caixa tem o tamanho certo e NADA sobre o que este lote existe para fazer: decodificar
// bytes e desenhar. São PNG de 120×90 gerados aqui (≈700 caracteres cada), **sem rede**, porque
// depender de rede num smoke test é trocar a pergunta "a `Image` desenha?" por "o wi-fi está
// bom?".
// Formas chapadas: a foto de mentira só precisa ser reconhecível.
const FOTO_A = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAABaCAIAAAD8YgW4AAAB1klEQVR42u3b0W3DMAyEYe3Vt47QTbtZR6iBAkXQ1I5lixT/0wE3wPF7iiOyvb1/OAlpJjC0oR1DG9rQVjC0oR1DG9rQVjC0oR1DG9rQjqHn5+uzVYfeKu4FpDyqcEsmBnGPbdumECO460JfUC5rPbxnm65c0Dqip6FR0DeVS1kH9TR00u+lVkS5gnVoVUMburDyhbaGTvoCMLShyyt3dV4dOq320tCZzQ3NgYZ+GQ5UPtN/Uejhyi9HWPTfO0ODlY8HWe6FJVT5YJy13gwTlPeGWusVXA265l5HmvK/M66yqZSs/GxtaEPDlf9YkzbhcMqP1rCtQ5zyL6+hc6FVrYtAb0GuLeOh9azrQotZl4ZWsq4OLWMNgNawZkALWGOg6dYkaK51HeWz0ETrUsod0Czrasp90BTrgsrd0Li7YjA06KgYDw06KsZDg25d8dCgW1c8dAVrhPIAaNxxoKENLXq2hoSWWdkHQGda45QHQ+dYE5XHQ0dbQ5VDoOOsucpR0BHWaOVA6LHWdOVY6FHWAsrh0PetNZQzoO9YyygnQV+zVlLOg+61FlNOhT5vraecDX3GWlJ5AvSxtaryHOg9a2HladDP1trKM6EfreWVJ0P/WK+gvOUbn9HSZ8z/XMsAAAAASUVORK5CYII=";
const FOTO_B = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAABaCAIAAAD8YgW4AAAB2klEQVR42u3b0U3EQAyE4a2IJwqgQ+qhBLoiEhI6cSRkk7XX/+xIU8D4e7rc2u3l9c1JSDOBoQ3tGNrQhraCoQ3tGNrQhraCoQ3tGNrQhnYMPT/vH5/VobeKewEpjyrckolB3GPbtinECO660BeUy1oP79mmKxe0juhpaBT0TeVS1kE9DZ30e6kVUa5gHVrV0IYurHyhraGTvgAMbejyyl2dV4dOq700dGZzQ3OgoV+GA5XP9F8UerjyvyMs+u+docHKx4Ms98ISqnwwzlpvhgnKe0Ot9QquBl1zryNN+c8ZV9lUSlZ+tja0oeHKv6wbaBMOp/xo3VhbhzjlH15D50KrWheB3tKIa8t4aD3rutBi1qWhlayrQ8tYA6A1rBnQAtYYaLo1CZprXUf5LDTRupRyBzTLuppyHzTFuqByNzTurhgMDToqxkODjorx0KBbVzw06NYVD13BGqE8ABp3HGhoQ4uerSGhZVb2AdCZ1jjlwdA51kTl8dDR1lDlEOg4a65yFHSENVo5EHqsNV05FnqUtYByOPR9aw3lDOg71jLKSdDXrJWU86B7rcWUU6HPW+spZ0OfsZZUngB9bK2qPAd6z1pYeRr0s7W28kzoR2t55cnQ39YrKG/5AslNZVI0oFh1AAAAAElFTkSuQmCC";

export default function App() {
  const [fontesProntas, erroFonte] = useFonts(AUREA_FONTS);
  if (erroFonte) return <Falha titulo="As fontes não carregaram" detalhe={String(erroFonte)} />;
  if (!fontesProntas) return null;
  return (
    <SafeAreaProvider>
      {/* 🔴 O `strings={ptBR}` ENTROU EM 09/09/2026, e ele é um CONSERTO DO INSTRUMENTO.
          Sem ele o provider cai no `defaultStrings`, que é INGLÊS — o idioma base do produto — e a
          tela saía misturada: o texto do próprio app em português e o da biblioteca em inglês
          (*"Waiting for approval."*, *"This may be out of date."*), o que o Victor viu em foto.
          ⚠ **A biblioteca não estava errada**: sem `strings` o inglês é o comportamento correto.
          Errado era o app, que NUNCA exercitou a tabela de frases — a decisão número 1 do Lote 2
          — e por isso ela nunca tinha sido vista em vidro nenhuma vez.
          ✅ E com isto a tela vira GATE: chave que faltar no `ptBR` aparece em inglês na hora. */}
      <AureaProvider fontFamilies={FONT_FAMILIES} icons={ICONES} strings={ptBR}>
        <StatusBar style="auto" />
        {/* ⚠ O `ToastHost` é EXPLÍCITO por decisão da ADR do Lote 5 — não há portal no RN, e pôr
            a pilha dentro do `AureaProvider` mudaria o layout de todo app em silêncio. Ele estar
            AQUI, e não lá, é a decisão sendo usada como o consumidor vai usar. */}
        <ToastHost offset={72}>
          <Roteador />
        </ToastHost>
      </AureaProvider>
    </SafeAreaProvider>
  );
}

// O app abre no modo mais NOVO — que é sempre o que ainda não foi respondido. Os antigos ficam
// a um toque, porque cada um é o registro do que já foi provado; apagá-los perderia o
// instrumento. Hoje o mais novo é o `lote7`.
function Roteador() {
  const [modo, setModo] = React.useState("lote7");
  const ir = (m) => () => setModo(m);
  if (modo === "lote7") return <SmokeDoLote7 ir={ir} />;
  if (modo === "resto") return <SmokeDoResto ir={ir} />;
  if (modo === "lote2") return <SmokeDoLote2 ir={ir} />;
  if (modo === "screen") return <SmokeDoScreen irParaLote0={ir("lote0")} irParaLote2={ir("lote2")} />;
  return <Tela irParaScreen={ir("screen")} irParaLote2={ir("lote2")} />;
}

function Falha({titulo, detalhe}) {
  return (
    <View style={{flex: 1, padding: 24, justifyContent: "center", backgroundColor: "#300"}}>
      <Text style={{color: "#fff", fontSize: 20, marginBottom: 8}}>{titulo}</Text>
      <Text style={{color: "#fcc"}}>{detalhe}</Text>
    </View>
  );
}

function Tela({irParaScreen, irParaLote2}) {
  const {theme, density, toggleTheme, setDensity} = useAureaTheme();
  const t = useAureaTokens();
  const [ms, setMs] = React.useState(null);

  // PERGUNTA 3, e ela vira NÚMERO em vez de impressão. A ADR-0037 assumiu uma aposta —
  // *"se o contexto do React, sem as otimizações do Unistyles, re-renderiza a ponto de doer"* — e
  // "não doeu" é fraco demais para decidir. Marca-se o toque e mede-se até o efeito que roda
  // depois do commit do render seguinte. Não é o tempo de pintura do sistema; é o custo do
  // caminho que a ADR-0037 escolheu, que é o que está em julgamento.
  const t0 = React.useRef(null);
  React.useEffect(() => {
    if (t0.current !== null) {
      setMs(Date.now() - t0.current);
      t0.current = null;
    }
  }, [theme, density]);
  const cronometrar = (fn) => () => { t0.current = Date.now(); fn(); };

  const s = estilos(t);

  return (
    <ScrollView style={s.fundo} contentContainerStyle={s.conteudo}>
      <Text style={s.h1}>Aurea · smoke do Lote 0</Text>
      <Text style={s.legenda}>
        tema {theme} · densidade {density}
        {ms !== null ? ` · última troca: ${ms} ms` : ""}
        {"\n"}build {VERSAO.commit}{VERSAO.sujo ? " (arvore suja)" : ""}
      </Text>

      <View style={s.barra}>
        <Botao t={t} onPress={cronometrar(toggleTheme)} rotulo="trocar tema" />
        <Botao t={t} onPress={cronometrar(() => setDensity("compact"))} rotulo="compact" />
        <Botao t={t} onPress={cronometrar(() => setDensity("comfortable"))} rotulo="comfortable" />
        <Botao t={t} onPress={cronometrar(() => setDensity("spacious"))} rotulo="spacious" />
        <Botao t={t} onPress={irParaScreen} rotulo="→ Screen" />
        <Botao t={t} onPress={irParaLote2} rotulo="→ Lote 2" />
      </View>

      {/* ── 1 ─────────────────────────────────────────────────────────────── */}
      <Bloco0850 t={t} />
      <Bloco0430 t={t} />
      <Bloco0401 t={t} />
      <Bloco0320b t={t} />
      <Bloco0320 t={t} />
      <BlocoLoteN t={t} />
      <BlocoLoteL t={t} />
      <BlocoLoteJ t={t} />
      <BlocoLoteI t={t} />
      <BlocoCapsulaAndroid t={t} />

      <Bloco t={t} n="1" titulo="Os cinco pesos são distintos?"
        criterio={"Regular, Medium, SemiBold e Bold têm de parecer DIFERENTES entre si, e o itálico "
          + "inclinado. Se saírem todos iguais, o nome PostScript não resolveu e a ADR-0039 está "
          + "errada — é o achado mais caro que este app pode dar."}>
        {[["400", "Regular"], ["500", "Medium"], ["600", "SemiBold"], ["700", "Bold"]].map(([p, nome]) => (
          <Text key={p} style={{color: t.color.foreground, fontSize: t.size.textLg,
                                fontFamily: t.font.ui[p]}}>
            {p} {nome} — Aurea Universal Design System
          </Text>
        ))}
        <Text style={{color: t.color.mutedForeground, fontSize: t.size.textSm,
                      fontFamily: t.font.ui.italic}}>
          400 Italic — o único itálico do pacote
        </Text>
        <Text style={s.nota}>
          `code[700]` NÃO existe na IBM Plex Mono do pacote — o provider fecha a grade caindo
          para o peso mais próximo. Aqui isso dá {t.font.code[700]}; não pode sair vazio.
        </Text>
        <Text style={{color: t.color.foreground, fontSize: t.size.textSm,
                      fontFamily: t.font.code[400]}}>
          Mono 400 — const x = 42;
        </Text>
        <Text style={s.nota}>
          Controle: a linha abaixo NÃO passa por `fontFamily` e sai na fonte do sistema. Se ela
          parecer igual às de cima, nenhuma fonte carregou.
        </Text>
        <Text style={{color: t.color.mutedForeground, fontSize: t.size.textLg}}>
          Sem fontFamily — fonte do sistema
        </Text>
      </Bloco>

      {/* ── 1b ── B-02 ────────────────────────────────────────────────────── */}
      <Bloco t={t} n="1b" titulo="Os papéis de texto (B-02) crescem em degraus que se enxergam?"
        criterio={"Os seis títulos têm de DIMINUIR a cada linha, sem dois iguais, e em seminegrito. "
          + "Os três parágrafos são 16, 14 e 12 — o do meio NÃO pode ser do tamanho do primeiro "
          + "(seria o degrau a mais do `size`, que o papel não usa). O código tem fundo e fonte mono; "
          + "no leitor de tela, só os títulos são anunciados como título."}>
        {["h1", "h2", "h3", "h4", "h5", "h6"].map((h) => (
          <Heading key={h} type={h}>{h.toUpperCase()} · Relatórios</Heading>
        ))}
        <Paragraph>Texto corrido — o relatório da semana está pronto.</Paragraph>
        <Paragraph type="body-sm">Texto pequeno — gerado às 09:40.</Paragraph>
        <Paragraph type="body-xs" color="muted">Texto mínimo, apagado — valores arredondados.</Paragraph>
        <Paragraph>Rode <Code>pnpm build</Code> antes de publicar.</Paragraph>
      </Bloco>

      {/* ── E ── os achados do app de 25/09/2026 ─────────────────────────── */}
      <BlocosLoteE t={t} />
      <Blocos0121 t={t} />
      <BlocoRadioGroup t={t} />
      <BlocosLoteF t={t} />
      <BlocoR11R15 t={t} />
      <BlocoR21 t={t} />
      <BlocoR22 t={t} />
      <BlocoBarraParada t={t} />
      <BlocoProgresso t={t} />
      <BlocoGradePorNome t={t} />
      <BlocoConversas t={t} />

      {/* ── 2 ─────────────────────────────────────────────────────────────── */}
      <Bloco t={t} n="2" titulo="Os ícones desenham, e na cor pedida?"
        criterio={"Os quatro têm de aparecer NA COR DO TEXTO, não pretos e não vazios (ADR-0053: "
          + "Phosphor). O do meio é o que importa mais: `check-circle` (regular, um anel com o "
          + "visto) e `check-circle-fill` (cheio, o visto vazado) têm de sair DIFERENTES."}>
        <View style={s.icones}>
          <Glifo t={t} nome="plus" Comp={IconPlus} prova="um path simples" />
          <Glifo t={t} nome="check-circle" Comp={IconCheckCircle} prova="a forma regular" />
          <Glifo t={t} nome="check-circle-fill" Comp={IconCheckCircleFill} prova="a forma cheia" />
          <Glifo t={t} nome="createGlyph a traço" Comp={GLIFO_TRACO} prova="círculo VAZADO e visto de traço redondo" />
        </View>
        <View style={s.icones}>
          <IconPlus size={t.size.iconSm} color={t.color.primary} />
          <IconPlus size={t.size.iconMd} color={t.color.primary} />
          <IconPlus size={t.size.iconLg} color={t.color.primary} />
          <IconPlus size={t.size.iconXl} color={t.color.primary} />
        </View>
        <Text style={s.nota}>
          A escala acima é `iconSm/Md/Lg/Xl` do tema ({t.size.iconSm}/{t.size.iconMd}/
          {t.size.iconLg}/{t.size.iconXl} dp) — os quatro têm de crescer, e nenhum ficar borrado.
        </Text>
      </Bloco>

      {/* ── 4 ─────────────────────────────────────────────────────────────── */}
      <Bloco t={t} n="4" titulo="A sombra e o hex pintam certo?"
        criterio={"O cartão acima tem `boxShadow`, que a Etapa 2 mediu ser 1:1 com o CSS mas NUNCA "
          + "testou em aparelho. Tem de haver sombra visível — e no tema light ela é sutil. O "
          + "amarelo tem de ser exatamente " + AMARELO_ESPERADO + "."}>
        <View style={s.amostras}>
          <Amostra t={t} cor={t.color.primary} nome="primary" esperado={AMARELO_ESPERADO} />
          <Amostra t={t} cor={t.color.background} nome="background" />
          <Amostra t={t} cor={t.color.card} nome="card" />
          <Amostra t={t} cor={t.color.border} nome="border" />
        </View>
        <Text style={s.nota}>
          `primary` medido agora: {t.color.primary} · esperado: {AMARELO_ESPERADO}
          {t.color.primary?.toLowerCase() === AMARELO_ESPERADO ? "  ✓ bate" : "  ✗ NÃO BATE"}
        </Text>
        <Text style={s.nota}>
          Em tela de gamute largo este amarelo perde ΔEok 0,0225 contra o `oklch` da web. Não é
          defeito nosso: o interpretador de cor do RN recusa gamute largo (ADR-0027). Teto da
          plataforma, e está declarado.
        </Text>
      </Bloco>

      {/* ── 3 ─────────────────────────────────────────────────────────────── */}
      <Bloco t={t} n="3" titulo="A troca de tema re-renderiza sem doer?"
        criterio={"Trocar tema e densidade com a lista abaixo montada. O número em ms aparece no "
          + "topo. Se passar de ~200 ms ou piscar, a aposta da ADR-0037 (contexto nosso, sem as "
          + "otimizações do Unistyles) precisa de revisão — e aí é ADR nova, não conserto solto."}>
        <Text style={s.nota}>
          40 linhas, cada uma lendo cor, espaço e fonte do tema. É de propósito: uma tela com um
          card só não exercita re-render nenhum.
        </Text>
        {Array.from({length: 40}, (_, i) => (
          <View key={i} style={s.linha}>
            <IconCheckCircleFill size={t.size.iconSm} color={t.color.primary} />
            <Text style={{color: t.color.foreground, fontSize: t.size.textSm,
                          fontFamily: t.font.ui[400], flex: 1}}>
              linha {String(i + 1).padStart(2, "0")} — altura de controle {t.size.controlHMd} dp
            </Text>
            <Text style={{color: t.color.mutedForeground, fontSize: t.size.textSm,
                          fontFamily: t.font.code[400]}}>
              {t.size.rowH}
            </Text>
          </View>
        ))}
      </Bloco>

      <Text style={s.rodape}>
        Este app é descartável. Esta TELA continua sem nenhum componente da Aurea — é o que ela
        provou em 03/09/2026 e o que ela continua sendo. Quem usa componente é o outro modo.
      </Text>
    </ScrollView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// O SMOKE DO `Screen` — três perguntas, e as três com NÚMERO na tela.
//
// A ADR-0040 escolheu o `SafeAreaView` da biblioteca em vez do hook `useSafeAreaInsets` porque o
// modo `additive` SOMA o inset ao padding do tema dentro do cálculo do Yoga. Isso foi lido no
// fonte C++ e provado em teste unitário — mas o teste roda sobre um dublê que **não calcula inset
// nenhum**, porque quem calcula é código Kotlin/ObjC. É esta tela que fecha a lacuna.
//
// O INSTRUMENTO: uma faixa é o PRIMEIRO filho do `Screen`, e o `onLayout` dela devolve onde ela
// caiu dentro do pai. Em Yoga a posição do filho é medida a partir da borda do pai, então esse
// número É o padding que o pai aplicou. Ao lado dele fica o esperado, calculado do inset do
// sistema mais o token — nunca de constante escrita à mão.
// ─────────────────────────────────────────────────────────────────────────────

const BORDAS_QUATRO = ["top", "right", "bottom", "left"];
const BORDAS_SO_TOPO = ["top"];

// `onLayout` devolve float, e inset de sistema também. Comparar com `===` reprovaria por 0,0001.
const bate = (a, b) => Math.abs(a - b) < 0.5;

function SmokeDoScreen({irParaLote0, irParaLote2}) {
  const t = useAureaTokens();
  const {theme, density, toggleTheme} = useAureaTheme();
  const inset = useSafeAreaInsets();
  const {width, height} = useWindowDimensions();

  const [scroll, setScroll] = React.useState(false);
  const [quatroBordas, setQuatroBordas] = React.useState(true);
  const [medido, setMedido] = React.useState(null);

  const bordas = quatroBordas ? BORDAS_QUATRO : BORDAS_SO_TOPO;
  const respiro = t.size.space4;
  const paisagem = width > height;
  // Aparelho sem entalhe, ou Android que não desenha sob as barras, devolve 0 nos quatro lados.
  // Não é falha do `Screen` — é ausência de pergunta, e a tela tem de dizer isso em vez de deixar
  // um `✓ bate` verde sugerir que a soma foi provada.
  const semInset = inset.top === 0 && inset.right === 0 && inset.bottom === 0 && inset.left === 0;

  // O ESPERADO sai de conta, não de memória. E ele muda com o modo, o que é o contrato do
  // `Screen`: sem `scroll` o respiro é da raiz (e soma com o inset); com `scroll` ele vai para o
  // `contentContainerStyle`, e o inset fica no viewport — por isso o esperado cai para o token só.
  const esperadoY = scroll ? respiro : respiro + (bordas.includes("top") ? inset.top : 0);
  const esperadoX = scroll ? respiro : respiro + (bordas.includes("left") ? inset.left : 0);

  const aoMedir = React.useCallback((e) => {
    const {x, y} = e.nativeEvent.layout;
    setMedido((m) => (m && bate(m.x, x) && bate(m.y, y) ? m : {x, y}));
  }, []);

  const s = estilos(t);
  const okY = medido && bate(medido.y, esperadoY);
  const okX = medido && bate(medido.x, esperadoX);

  return (
    <Screen scroll={scroll} edges={bordas}>
      {/* A FAIXA. Primeiro filho de propósito: é ela que o `onLayout` mede, e é ela que some (ou
          não) sob a barra de status quando se rola. */}
      <View onLayout={aoMedir} style={s.faixa} />

      <View style={{gap: t.size.space3}}>
        <Text style={s.h1}>Aurea · smoke do Screen</Text>
        <Text style={s.legenda}>
          {scroll ? "com scroll" : "sem scroll"} · bordas {bordas.join("/")} ·{" "}
          {paisagem ? "PAISAGEM" : "retrato"} {Math.round(width)}×{Math.round(height)}
        {"\n"}build {VERSAO.commit}{VERSAO.sujo ? " (arvore suja)" : ""}
        </Text>

        <View style={s.barra}>
          <Botao t={t} onPress={() => setScroll((v) => !v)}
            rotulo={scroll ? "scroll: ligado" : "scroll: desligado"} />
          <Botao t={t} onPress={() => setQuatroBordas((v) => !v)}
            rotulo={quatroBordas ? "bordas: 4" : "bordas: só topo"} />
          <Botao t={t} onPress={toggleTheme} rotulo="trocar tema" />
          <Botao t={t} onPress={irParaLote0} rotulo="← Lote 0" />
          <Botao t={t} onPress={irParaLote2} rotulo="→ Lote 2" />
        </View>

        <View style={s.cartao}>
          <Text style={s.h2}>O que o sistema deu, e o que o Screen fez</Text>
          <Linha t={t} rotulo="inset do sistema"
            valor={`topo ${inset.top} · dir ${inset.right} · bai ${inset.bottom} · esq ${inset.left}`} />
          <Linha t={t} rotulo="--space-4 (token)" valor={String(respiro)} />
          <Linha t={t} rotulo="esperado y · x" valor={`${esperadoY} · ${esperadoX}`} />
          <Linha t={t} rotulo="medido y · x"
            valor={medido ? `${arred(medido.y)} · ${arred(medido.x)}` : "medindo…"}
            estado={medido ? (okY && okX ? "ok" : "falha") : null} />
          <Text style={s.nota}>
            O medido é o `onLayout` da faixa amarela — onde ela caiu DENTRO do pai, que em Yoga é o
            padding que o pai aplicou.
          </Text>
          {semInset && (
            <Text style={s.alerta}>
              ⚠ O inset é ZERO nos quatro lados. O `✓ bate` acima prova que o `Screen` aplicou o
              padding do tema e que a conta fecha — mas NÃO prova a soma com entalhe, porque não
              houve entalhe para somar. Neste aparelho as perguntas 5 e 6 ficam SEM RESPOSTA, não
              aprovadas. A 7 (scroll) continua respondível.
            </Text>
          )}
        </View>

        <Bloco t={t} n="5" titulo="Safe area + o padding da Aurea"
          criterio={"`medido` tem de bater com `esperado`. Se o topo sair " + inset.top
            + " (o inset sozinho) em vez de " + (inset.top + respiro)
            + ", o modo não é `additive` e sim `maximum` — e a ADR-0040 leu o fonte C++ errado. "
            + "Se sair " + respiro + ", o inset não chegou e o `SafeAreaView` não está fazendo "
            + "nada."}>
          <Text style={s.nota}>
            O fundo do tema pinta ATÉ debaixo da barra de status — é padding, não margem. Se
            aparecer uma tira de outra cor no topo, o `Screen` está deixando de preencher.
          </Text>
        </Bloco>

        <Bloco t={t} n="6" titulo="Gire o aparelho — as bordas laterais"
          criterio={"Em PAISAGEM, num aparelho com entalhe, `esq` ou `dir` tem de sair de 0 — e o "
            + "`medido x` acompanha. Depois toque em `bordas: só topo`: o x tem de CAIR para "
            + respiro + ", porque as outras três viram `off`. Se o x não mudar em nenhum dos dois "
            + "casos, a lista de bordas não está sendo respeitada."}>
          <Text style={s.nota}>
            {paisagem
              ? `Está em paisagem. Inset lateral agora: esq ${inset.left} · dir ${inset.right}.`
              : "Está em retrato. Gire o aparelho (o rotacionar automático do Android tem de estar ligado)."}
          </Text>
        </Bloco>

        <Bloco t={t} n="7" titulo="O scroll e a barra de status"
          criterio={"Ligue `scroll`, role para cima e olhe a faixa amarela. Ela tem de ser "
            + "RECORTADA na linha de baixo da barra de status — não passar por baixo dela. E a "
            + "faixa tem de ficar no MESMO lugar físico da tela com e sem scroll: o respiro muda "
            + "de lugar no código (raiz -> contentContainerStyle), mas o desenho não muda."}>
          <Text style={s.nota}>
            Com `scroll` ligado o esperado cai para {respiro}, e isso É o contrato: o inset saiu do
            conteúdo e foi para o viewport. As {scroll ? "40 linhas" : "linhas de enchimento"}{" "}
            abaixo existem só para haver o que rolar.
          </Text>
        </Bloco>

        {scroll && Array.from({length: 40}, (_, i) => (
          <View key={i} style={s.linha}>
            <Text style={{color: t.color.mutedForeground, fontSize: t.size.textSm,
                          fontFamily: t.font.code[400]}}>
              enchimento {String(i + 1).padStart(2, "0")}
            </Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const arred = (n) => Math.round(n * 10) / 10;

function Linha({t, rotulo, valor, estado}) {
  const cor = estado === "ok" ? t.color.success
    : estado === "falha" ? t.color.destructive
    : t.color.foreground;
  return (
    <View style={{flexDirection: "row", gap: t.size.space2, alignItems: "baseline"}}>
      <Text style={{color: t.color.mutedForeground, fontSize: t.size.textXs, width: 130}}>
        {rotulo}
      </Text>
      <Text style={{color: cor, fontSize: t.size.textSm, fontFamily: t.font.code[400], flex: 1}}>
        {valor}{estado === "ok" ? "  \u2713 bate" : estado === "falha" ? "  \u2717 NAO BATE" : ""}
      </Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// O SMOKE DO LOTE 2 — o painel de leitura, e as perguntas que só o vidro responde.
//
// Os dez componentes passaram em 29 testes unitários. O que aqueles testes NÃO fazem é desenhar:
// eles leem que altura, que cor e que papel de acessibilidade o componente pediu — e um anel que
// pede a rotação certa ainda pode engasgar, um pulso na medida certa ainda pode incomodar, e um
// selo com `top:-8` ainda pode cair no lugar errado sobre um ícone real.
//
// ⚠ **E há uma pergunta que NÃO É de vidro e é a mais importante daqui:** a preferência de
// "menos movimento" do sistema. Na web ela é atendida de graça pelo `aurea.css:2128`; no nativo
// quem pergunta é o componente. Um teste unitário prova que ele pergunta ao dublê — **só o
// aparelho prova que o dublê disse a verdade sobre o sistema real**.
// ─────────────────────────────────────────────────────────────────────────────

function SmokeDoLote2({ir}) {
  const t = useAureaTokens();
  const {theme, toggleTheme} = useAureaTheme();
  const reduzir = useReduceMotion();
  const [estado, setEstado] = React.useState(undefined);
  const s = estilos(t);

  // O ciclo do `DataState`, na ordem em que uma tela real os vive.
  const ESTADOS = [undefined, "loading", "error", "empty", "stale", "offline"];
  const proximo = () => setEstado(ESTADOS[(ESTADOS.indexOf(estado) + 1) % ESTADOS.length]);

  return (
    <Screen scroll>
      <Stack>
        <Text style={s.h1}>Aurea · smoke do Lote 2</Text>
        <Text style={s.legenda}>
          tema {theme} · menos movimento: {reduzir === null ? "perguntando…" : reduzir ? "SIM" : "não"}
        {"\n"}build {VERSAO.commit}{VERSAO.sujo ? " (arvore suja)" : ""}
        </Text>

        <View style={s.barra}>
          <Botao t={t} onPress={toggleTheme} rotulo="trocar tema" />
          <Botao t={t} onPress={proximo} rotulo={`estado: ${estado ?? "normal"}`} />
          <Botao t={t} onPress={ir("screen")} rotulo="← Screen" />
          <Botao t={t} onPress={ir("lote0")} rotulo="← Lote 0" />
        </View>

        {/* ── 8 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="8" titulo="O anel gira liso, e para quando você pede?"
          criterio={"Os três tamanhos têm de girar SEM engasgo — o laço é nativo (`useNativeDriver`), "
            + "então tremer aqui é achado. Depois ligue `Remover animações` nas configurações de "
            + "acessibilidade do Android: os três têm de PARAR, e a linha acima tem de virar `SIM`. "
            + "Se girarem com a preferência ligada, o nativo ficou menos acessível que a web na "
            + "mesma peça — e nenhum teste de código pega isso."}>
          <View style={s.icones}>
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
          </View>
        </Bloco>

        {/* ── 9 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="9" titulo="O pulso do esqueleto incomoda?"
          criterio={"1,35 s por ciclo, descendo até 55% de opacidade — os números do CSS, lidos "
            + "literalmente. Tem de parecer respiração, não pisca-pisca. Se irritar aqui, irrita "
            + "numa tela inteira de listas. E ele também tem de PARAR com `Remover animações`."}>
          <Skeleton height={t.size.space8} />
          <Skeleton width="70%" />
          <Skeleton width="40%" />
        </Bloco>

        {/* ── 10 ────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="10" titulo="O selo ancorado cai no canto certo?"
          criterio={"O `8` tem de ficar sobre o CANTO do sino, com o anel da cor do fundo "
            + "separando os dois — não colado no meio nem cortado para fora. O `120` vira `99+`. "
            + "O zero SOME (é o de baixo, que não deve aparecer)."}>
          <View style={s.icones}>
            <Badge count={8} anchor="top-end">
              <IconButton name="bell" label="Avisos, 8 não lidos" onPress={() => {}} />
            </Badge>
            <Badge count={120} anchor="top-end">
              <IconButton name="bell" label="Avisos, 120 não lidos" onPress={() => {}} />
            </Badge>
            <Badge count={0} anchor="top-end">
              <IconButton name="bell" label="Avisos, nenhum não lido" onPress={() => {}} />
            </Badge>
          </View>
          <View style={s.icones}>
            <Badge tone="success">ok</Badge>
            <Badge tone="warning" emphasis="outline">atenção</Badge>
            <Badge tone="danger" emphasis="solid">3</Badge>
            <Badge tone="brand" dot>com ponto</Badge>
          </View>
        </Bloco>

        {/* ── 11 ────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="11" titulo="O KPI é um cartão de verdade?"
          criterio={"Os dois têm de ter SUPERFÍCIE, borda e o raio de 22px — se saírem como texto "
            + "solto sobre o fundo, o `KPI` deixou de ser `Card` e a identidade foi embora. "
            + "Compare com o cartão que envolve este próprio bloco: o raio tem de ser o mesmo."}>
          <KPI label="Custo por km" value="R$ 1,20" trend="+3% no mês" />
          <KPI label="Saúde" value="82" trend="estável" />
          <Progress value={82} label="Saúde" />
          <Progress value={18} label="Combustível" />
          <Text style={s.nota}>
            As duas barras têm de preencher 82% e 18% do trilho. Uma barra cheia nas duas quer
            dizer que a porcentagem não chegou ao estilo.
          </Text>
        </Bloco>

        {/* ── 12 ────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="12" titulo="O ponto de `offline` é VAZADO?"
          criterio={"O último tem de ser um anel OCO, não um círculo cheio de outra cor. É o que "
            + "separa `está fora` de `está bem` para quem não distingue as duas cores — e é a "
            + "única linha do `.status` que não é só cor."}>
          <Status tone="online">Sincronizado</Status>
          <Status tone="away">Ocioso</Status>
          <Status tone="busy">Ocupado</Status>
          <Status tone="offline">Sem conexão</Status>
          <Status state="waiting_approval" />
        </Bloco>

        {/* ── 13 ────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="13" titulo="Os avisos desenham o ícone da variante?"
          criterio={"Os quatro têm de ter GLIFO à esquerda, cada um na cor da variante. Ícone "
            + "faltando aqui não é defeito do `Alert` — é o registro do app, e este app registra "
            + "os quatro de propósito, para provar que a cláusula 4 da ADR-0038 é usável."}>
          <Alert tone="info" title="Informação">Uma linha de contexto.</Alert>
          <Alert tone="success">Lançamento salvo.</Alert>
          <Alert tone="warning" state="stale" />
          <Alert tone="danger" onDismiss={() => {}}>Não foi possível sincronizar.</Alert>
        </Bloco>

        {/* ── 14 ────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="14" titulo="A região troca de cara — e o dado SOBREVIVE ao aviso?"
          criterio={"Toque em `estado:` até passar por todos. `loading` mostra esqueleto, `error` "
            + "mostra alerta vermelho, `empty` mostra o vazio. Mas em `stale` e `offline` o "
            + "NÚMERO TEM DE CONTINUAR NA TELA, com o aviso EM CIMA dele — se o número sumir, o "
            + "componente trocou informação parcial por informação nenhuma."}>
          <DataState state={estado} emptyIcon="file">
            {() => (
              <Card>
                <Text style={s.h2}>R$ 1,20 por km</Text>
                <Text style={s.nota}>Este número é o conteúdo. Ele tem de sobreviver a `stale`.</Text>
              </Card>
            )}
          </DataState>
        </Bloco>

        {/* ── 15 ────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="15" titulo="O retrato cai para as iniciais?"
          criterio={"O primeiro tem URL quebrada de propósito e TEM DE mostrar `VM` — não um "
            + "buraco cinza. Os três tamanhos vêm da altura de controle do tema, então têm de "
            + "crescer visivelmente."}>
          <View style={s.icones}>
            <Avatar source="https://exemplo.invalido/nao-existe.png" fallback="VM" />
            <Avatar fallback="A" size="sm" />
            <Avatar fallback="B" size="md" />
            <Avatar fallback="C" size="lg" />
          </View>
          <EmptyState
            title="Nada por aqui"
            description="O ícone acima é o `file`, e o texto está centrado." />
        </Bloco>

        <Text style={s.rodape}>
          Este modo usa NOVE componentes da Aurea. A fronteira do app deixou de ser "nenhum" no
          Lote 1 e continua sendo "só o que está em julgamento".
        </Text>
      </Stack>
    </Screen>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// MODO `lote7` — buscar, formatar número e mostrar foto
// ─────────────────────────────────────────────────────────────────────────────────────────────
//
// As cinco peças do Lote 7 saíram na `0.8.0` com **teste e nenhum vidro**, e o `NATIVE.md` §8.6
// declarou isso em vez de esconder. Este modo é o instrumento que falta.
//
// ⚠ **A regra de corte é a mesma dos outros modos: só entra o que um teste de código NÃO pode
// responder.** O filtro por acento, a espera de 250 ms, o `FlatList` em vez de `ScrollView`, a
// ida-e-volta do formato — tudo isso já está provado em 1409 testes. O que sobra é o que depende
// do SISTEMA: o teclado, o motor de JS do aparelho, o gesto e o que a tela realmente mostra.
//
// 🔴 **E TRÊS DAS OITO EXISTEM PORQUE O iOS É DIFERENTE**, não por simetria de documento:
//   • a janela do iOS **não encolhe** com o teclado (`inputs.tsx:732-733`) — a folha de 90% fica
//     inteira atrás dele se o `KeyboardAvoiding` não estiver lá;
//   • o `decimal-pad` do iOS **não tem tecla de menos** (`numero.tsx:255-259`);
//   • **não há botão VOLTAR no iOS** — a saída por gesto é o puxador, e só.
// Rodar isto só no Android responde metade das perguntas. Está dito para que ninguém escreva
// "passou" sobre a metade.
function SmokeDoLote7({ir}) {
  const t = useAureaTokens();
  const {theme, toggleTheme} = useAureaTheme();
  const s = estilos(t);

  const [item, setItem] = React.useState(null);
  const [consulta, setConsulta] = React.useState("");
  const [buscando, setBuscando] = React.useState(false);
  const [chamadas, setChamadas] = React.useState(0);
  const [pagina, setPagina] = React.useState(1);

  const [filtro, setFiltro] = React.useState("");
  // ⚠ `value` do `NumberField` é NÚMERO, não string — o campo devolve `null` quando o que foi
  //   digitado não vira número (`parseNumber`), e é por isso que o estado nasce em `null`.
  const [litros, setLitros] = React.useState(null);
  const [saldo, setSaldo] = React.useState(0);
  const [valor, setValor] = React.useState(null);
  const [foto, setFoto] = React.useState("a");

  // Um catálogo de DOIS MIL, que é a forma da demanda: o app não tem a lista na mão, ele pergunta.
  // Aqui o "servidor" é local e responde em 300 ms — o que se julga é a folha, não a rede.
  const CATALOGO = React.useMemo(
    () => Array.from({length: 2000}, (_, i) => ({
      value: String(i),
      label: `${["Açúcar refinado", "Açúcar cristal", "Café moído", "Farinha de trigo",
                 "Óleo de soja", "Arroz agulhinha", "Feijão carioca", "Leite integral"][i % 8]}`
        + ` ${String(i).padStart(4, "0")}`,
    })),
    [],
  );

  // A dobra de acento é a MESMA do `SearchField` (`busca.tsx:513-518`), escrita aqui de novo de
  // propósito: este app é o consumidor, e o consumidor não importa função interna da biblioteca.
  const dobrar = (v) => {
    try { return v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
    catch { return v.toLowerCase(); }
  };

  // O "servidor". `onSearchChange` já chega com a espera feita — o contador abaixo mostra quantas
  // vezes ele foi chamado, e é assim que a espera de 250 ms se vê em vidro.
  const buscar = React.useCallback((q) => {
    setChamadas((n) => n + 1);
    setBuscando(true);
    setPagina(1);
    const alvo = dobrar(q);
    setTimeout(() => { setConsulta(alvo); setBuscando(false); }, 300);
  }, []);

  const achados = React.useMemo(() => {
    const base = consulta === ""
      ? CATALOGO
      : CATALOGO.filter((i) => dobrar(i.label).includes(consulta));
    return base.slice(0, pagina * 40);
  }, [CATALOGO, consulta, pagina]);

  // ── AS SONDAS DO MOTOR, e elas rodam no APARELHO ───────────────────────────────────────────
  // ⚠ Isto é o que nenhum teste daqui pode responder: os 1409 testes rodam em Node, e o motor de
  // JS do telefone é outro. `Intl` ausente ou com outra tabela de locale derruba TODA moeda do
  // app — e derruba em silêncio, formatando errado em vez de lançar.
  const sonda = React.useMemo(() => {
    let sep = null, erroSep = null;
    try { sep = localeSeparators("pt-BR"); } catch (e) { erroSep = String(e); }
    let normal = false;
    try { normal = "é".normalize("NFD").length === 2; } catch { normal = false; }
    let moeda = null;
    try {
      moeda = formatNumber(1234.5, "pt-BR",
                             {minimumFractionDigits: 2, maximumFractionDigits: 2});
    } catch (e) { moeda = String(e); }
    return {
      sistema: Platform.OS,
      versao: String(Platform.Version),
      temIntl: typeof Intl !== "undefined" && typeof Intl.NumberFormat === "function",
      sep, erroSep, normal, moeda,
    };
  }, []);

  const OK = (v) => (v ? "✅" : "🔴");

  const FOTOS = React.useMemo(() => ([
    {id: "a", source: {uri: FOTO_A}, alt: "Bomba de combustível", caption: "boa — 120×90"},
    {id: "b", source: {uri: FOTO_B}, alt: "Painel do veículo", caption: "boa — outra cor"},
    {id: "c", source: {uri: "https://exemplo.invalido/nao-existe.png"}, alt: "Esta quebrou",
     caption: "QUEBRADA de propósito"},
  ]), []);

  return (
    <Screen scroll padded>
      <Stack>
        <Text style={s.h1}>Aurea · smoke do Lote 7</Text>
        <Text style={s.legenda}>
          tema {theme} · Combobox, SearchField, NumberField, Image, Gallery{"\n"}
          build {VERSAO.commit}{VERSAO.sujo ? " (arvore suja)" : ""}
        </Text>

        <View style={s.barra}>
          <Botao t={t} onPress={toggleTheme} rotulo="trocar tema" />
          <Botao t={t} onPress={ir("resto")} rotulo="← resto" />
          <Botao t={t} onPress={ir("lote2")} rotulo="← Lote 2" />
        </View>

        <Text style={s.alerta}>
          ⚠ TRÊS destas oito só se respondem no iOS: a 3 (o teclado não encolhe a janela lá), a 6
          (o `decimal-pad` do iOS não tem menos) e a 5 (não há VOLTAR). Rodar só no Android
          responde CINCO — e escrever "passou" sobre as oito seria o mesmo erro do "11/11" de
          09/09/2026.
        </Text>

        {/* ── A auditoria da Codex, o candidato da revalidação da 0.115.0 (12/12/2026) ── */}
        <BlocoAuditoria0115 t={t} />

        {/* ── 1 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="1" titulo="O motor do aparelho formata como o nosso?"
          criterio={"Esta pergunta NÃO tem toque — ela é leitura, e é a mais barata das oito.\n\n"
            + "Os 1409 testes rodam em Node. O motor de JS do telefone é OUTRO, e o `NumberField` "
            + "inteiro depende de duas coisas dele: `Intl.NumberFormat` e `String#normalize`. Se "
            + "o `Intl` vier sem a tabela de `pt-BR`, a moeda sai formatada ERRADA — e sai em "
            + "silêncio, sem lançar. Os separadores abaixo são medidos por SONDA (`numero.tsx`), "
            + "não presumidos.\n\nTem de ler: decimal `,` · milhar `.` · moeda `1.234,50`."}>
          <Text style={s.mono}>sistema     {sonda.sistema} {sonda.versao}</Text>
          <Text style={s.mono}>{OK(sonda.temIntl)} Intl.NumberFormat</Text>
          <Text style={s.mono}>{OK(sonda.sep && sonda.sep.decimal === ",")} decimal   {sonda.sep ? JSON.stringify(sonda.sep.decimal) : sonda.erroSep}</Text>
          <Text style={s.mono}>{OK(sonda.sep && sonda.sep.group === ".")} milhar    {sonda.sep ? JSON.stringify(sonda.sep.group) : ""}</Text>
          <Text style={s.mono}>{OK(sonda.normal)} normalize NFD (busca sem acento)</Text>
          <Text style={s.mono}>{OK(sonda.moeda === "1.234,50")} 1234.5 -&gt; {String(sonda.moeda)}</Text>
        </Bloco>

        {/* ── 2 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="2" titulo="A folha abre com o teclado JÁ em pé?"
          criterio={"Abra o campo abaixo. A folha sobe E o teclado sobe JUNTO, sem segundo toque "
            + "— é o `autoFocus` (`busca.tsx:426`), e é o que faz a folha valer a pena: um toque "
            + "a mais por cadastro, vezes o dia inteiro.\n\nE olhe a tecla de confirmar do "
            + "teclado: ela tem de ser uma LUPA (ou 'Buscar'), não 'enter'. É o "
            + "`returnKeyType=\"search\"` — pista de plataforma, não decoração.\n\n🔴 Se o "
            + "teclado NÃO subir junto, a pergunta 3 fica sem sentido e o `autoFocus` é dívida."}>
          <Field label="Item (catálogo de 2000, busca remota)">
            <Combobox
              testID="cb"
              items={achados}
              value={item}
              onValueChange={setItem}
              onSearchChange={buscar}
              loading={buscando}
              onEndReached={() => setPagina((p) => p + 1)}
              placeholder="toque para buscar"
              searchPlaceholder="Buscar item" />
          </Field>
          <Text style={s.mono}>chamadas ao servidor: {chamadas} · na tela: {achados.length}</Text>
          <Text style={s.nota}>
            O contador mede a ESPERA de 250 ms: digite "acucar" (seis letras) devagar e depois
            rápido. Rápido tem de somar MENOS chamadas que letras — se somar seis, a espera não
            está funcionando no aparelho.
          </Text>
        </Bloco>

        {/* ── 3 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="3" titulo="⚠ Com o teclado ABERTO, a lista continua visível? (só o iOS decide)"
          criterio={"Na MESMA folha da pergunta 2: com o teclado em pé, role a lista e escolha um "
            + "item SEM fechar o teclado.\n\n🔴 Esta é a pergunta que bloqueia o cadastro, e ela "
            + "é do iOS. O Android redimensiona a janela sozinho (`adjustResize`) e a folha se "
            + "ajeita de graça; **o iOS NÃO encolhe** — lá a folha de 90% fica inteira ATRÁS do "
            + "teclado, a pessoa digita e não vê resultado nenhum.\n\nO conserto de 12/09/2026 "
            + "foi envolver o `Modal` num `KeyboardAvoiding` (`busca.tsx:393`). Antes disso o "
            + "código dizia, por escrito, que não precisava — a análise tinha olhado o sistema "
            + "errado.\n\nTem de: ver pelo menos duas linhas da lista acima do teclado, e "
            + "conseguir rolar."}>
          <Text style={s.criterio}>Use a folha da pergunta 2. Não há nada a tocar aqui.</Text>
        </Bloco>

        {/* ── 4 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="4" titulo="Rolar a lista E arrastar o puxador — os DOIS?"
          criterio={"Ainda na folha da pergunta 2, com o teclado fechado:\n\n"
            + "a) role a lista rápido — 2000 itens têm de correr lisos (`FlatList`, não "
            + "`ScrollView`);\n"
            + "b) arraste o PUXADOR (a barrinha no topo) para baixo — tem de fechar.\n\n"
            + "🔴 Os dois juntos é que decidem. No `BottomSheet` do Lote 5 a folha INTEIRA "
            + "arrasta; aqui o gesto mora só no cabeçalho (`busca.tsx:406-414`), porque "
            + "reivindicá-lo sobre a lista roubaria a rolagem — que é a única coisa que este "
            + "componente existe para fazer. Se (a) falhar, o gesto está largo demais; se (b) "
            + "falhar, o iOS fica sem saída por gesto."}>
          <Text style={s.criterio}>Use a folha da pergunta 2. Não há nada a tocar aqui.</Text>
        </Bloco>

        {/* ── 5 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="5" titulo="As três saídas — e a que NÃO pode fechar"
          criterio={"Ainda na mesma folha:\n\n"
            + "• tocar no ESCURO acima dela → fecha;\n"
            + "• botão VOLTAR (Android) → fecha. **No iOS ele não existe** — lá a saída é o "
            + "arrasto da pergunta 4;\n"
            + "• tocar no CORPO da folha (na lista, no campo) → 🔴 **NÃO PODE FECHAR**.\n\n"
            + "A terceira é regressão medida: em 10/09/2026 o `Select` fechava quando se tocava "
            + "no corpo, porque um `View` sem manipulador não vira responder no RN e o toque "
            + "atravessava para o fundo. Aqui seria pior — tocar para pôr o cursor no campo de "
            + "busca fecharia a folha."}>
          <Text style={s.criterio}>Use a folha da pergunta 2. Não há nada a tocar aqui.</Text>
        </Bloco>

        {/* ── 6 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="6" titulo="⚠ O teclado do número, e a ida-e-volta do formato"
          criterio={"Três coisas, e a primeira é do iOS:\n\n"
            + "a) toque em **Litros** (mínimo 0): o teclado tem de ter VÍRGULA e **não precisa** "
            + "de menos — é `decimal-pad`;\n"
            + "b) toque em **Saldo** (mínimo −50): o teclado tem de ter o **sinal de menos**. No "
            + "iOS isso exige `numbers-and-punctuation`, porque o `decimal-pad` de lá não tem "
            + "tecla de menos (`numero.tsx:255-259`) — um campo que aceita negativo com um "
            + "teclado que não digita menos é um campo quebrado;\n"
            + "c) em **Valor**, digite `1234,5` e toque FORA: tem de virar `R$ 1.234,50`. Toque "
            + "de volta: tem de voltar ao cru para editar. É a ADR-0024 — formata no BLUR, nunca "
            + "enquanto se digita.\n\nE olhe a posição do número dentro da cápsula: ele tem de "
            + "estar no MEIO na vertical."}>
          <Field label="Litros (min 0)">
            <NumberField testID="nf-litros" value={litros} onValueChange={setLitros}
                         locale="pt-BR" format={{maximumFractionDigits: 1}}
                         min={0} step={0.5} placeholder="0,0" />
          </Field>
          <Field label="Saldo (min −50)">
            <NumberField testID="nf-saldo" value={saldo} onValueChange={setSaldo}
                         locale="pt-BR" min={-50} max={50} step={1} />
          </Field>
          <Field label="Valor (formata ao sair)">
            <NumberField testID="nf-valor" value={valor} onValueChange={setValor} fullWidth
                         locale="pt-BR" format={{style: "currency", currency: "BRL"}}
                         min={0} placeholder="R$ 0,00" />
          </Field>
        </Bloco>

        {/* ── 7 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="7" titulo="A busca acha sem acento, no motor do aparelho?"
          criterio={"Digite `acucar`, sem cedilha e sem acento. Tem de achar **Açúcar**.\n\n"
            + "A pergunta 1 já leu se o `normalize` existe; esta prova que ele é USADO no caminho "
            + "certo. Num catálogo em português, exigir o acento certo é exigir que a pessoa "
            + "saiba escrever o que está procurando.\n\nE olhe a lupa e o `×`: os dois dentro "
            + "de UMA cápsula, não em três caixas — é o `.input-group` da web."}>
          <SearchField testID="sf" value={filtro} onChangeText={setFiltro}
                       placeholder="Filtrar o que está na tela" />
          <View style={{gap: t.size.space1}}>
            {CATALOGO.slice(0, 8)
              .filter((i) => filtro === "" || dobrar(i.label).includes(dobrar(filtro)))
              .map((i) => <Text key={i.value} style={s.mono}>{i.label}</Text>)}
          </View>
        </Bloco>

        {/* ── 8 ─────────────────────────────────────────────────────────── */}
        <Bloco t={t} n="8" titulo="A foto aparece, a quebrada não some, e a grande cabe"
          criterio={"Três coisas:\n\n"
            + "a) as duas primeiras miniaturas DESENHAM (são bytes de verdade, em `data:`, sem "
            + "rede);\n"
            + "b) a terceira aponta para um endereço que não existe: ela tem de virar o "
            + "SUBSTITUTO — caixa do mesmo tamanho, mesmo raio, glifo `image` dentro. "
            + "**Não pode sumir nem encolher a grade**, porque a caixa é reservada pela proporção "
            + "antes de qualquer byte chegar;\n"
            + "c) toque numa boa: abre no `Dialog` com `contain`. 🔴 **Tem de caber na tela "
            + "inteira, sem corte e sem estourar a largura num telefone estreito** — `contain` e "
            + "não `cover`, porque cortar a imagem que a pessoa pediu para VER é o oposto do que "
            + "ela pediu. Aperte VOLTAR (Android) ou toque no escuro: fecha."}>
          <AureaImage source={{uri: FOTO_A}} alt="Foto principal do item" ratio={4 / 3} />
          <Gallery testID="gal" items={FOTOS} zoom selectedId={foto} onSelect={setFoto} />
        </Bloco>

        <Text style={s.rodape}>
          Este modo usa SETE componentes da Aurea — os cinco do Lote 7 mais `Field` e `Screen`.
          O que a aritmética já prova ficou de fora: o filtro, a espera, a paginação e a
          ida-e-volta do formato estão em 1409 testes. Aqui só o que o vidro decide.
        </Text>
      </Stack>
    </Screen>
  );
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// MODO `resto` — os LOTES 3, 4, 5, 6 e o CHART
// ─────────────────────────────────────────────────────────────────────────────────────────────
//
// 37 dos 46 componentes chegaram aqui sem nunca ter renderizado. Este modo é o instrumento que
// falta, e ele é DELIBERADAMENTE curto: só entram as perguntas que **um teste de código não pode
// responder**, porque o dublê não é o sistema.
//
// O que ficou de FORA, e é decisão e não esquecimento: tudo que a aritmética já prova (a escala do
// `Chart`, o caminho com buraco, a régua do eixo, a divisão da faixa das barras). Encher a tela de
// coisa já provada esconde as sete que importam.
//
// ⚠ **A pergunta 4 é a mais cara do lote inteiro** — o teclado numérico é a única linha do plano
// do consumidor que o Lote 4 existe para cumprir.
function SmokeDoResto({ir}) {
  const t = useAureaTokens();
  const {theme, toggleTheme} = useAureaTheme();
  const s = estilos(t);
  const toast = useToast();

  const [aba, setAba] = React.useState("painel");
  const [km, setKm] = React.useState("");
  const [comb, setComb] = React.useState("g");
  const [lembrar, setLembrar] = React.useState(false);
  const [aceito, setAceito] = React.useState(false);
  const [turno, setTurno] = React.useState("dia");
  const [dialogo, setDialogo] = React.useState(null);
  const [longa, setLonga] = React.useState(false);

  // Mil linhas. O número não é enfeite: a pendência que a ADR-0038 deixou aberta em 31/08/2026
  // era o desempenho em LISTA LONGA, e ela só fecha com uma lista longa de verdade.
  const MIL = React.useMemo(
    () => Array.from({length: 1000}, (_, i) => ({
      id: String(i),
      data: `${String((i % 28) + 1).padStart(2, "0")}/09`,
      km: String(9 + (i % 40) / 10),
      custo: `R$ ${180 + (i % 90)}`,
    })),
    [],
  );

  // Quarenta pontos, pelo mesmo motivo — e com um BURACO no meio, que é o caso que o traço tem
  // de pular em vez de fingir zero.
  const QUARENTA = React.useMemo(
    () => Array.from({length: 40}, (_, i) => (i === 17 ? null : 180 + Math.round(Math.sin(i / 3) * 60))),
    [],
  );

  // 🔴 O CONTÊINER ERA UM FRAGMENT `<>`, E ISSO DEIXAVA UMA FAIXA BRANCA NO TEMA ESCURO — visto
  // em foto no aparelho em 10/09/2026. O `Screen` pinta o fundo NA PRÓPRIA RAIZ; a `BottomNav` é
  // IRMÃ dele, então o que fica atrás dela é a raiz do app — e raiz sem cor, no Android, é BRANCA.
  // ⚠ E A LEITURA ERRADA QUE ISSO QUASE PRODUZIU: a barra parecia "flutuando longe do pé", que é
  // o sintoma que a própria pergunta 1 manda olhar para acusar SOMA no lugar de `Math.max`. A
  // conta estava certa (`navigation.tsx:208`); era o branco empurrando a leitura. **Quase acusei
  // o componente errado por causa do sintoma.**
  // ⚠ Quem põe a barra como irmã da tela fica DONO DO FUNDO atrás dela — está dito no JSDoc da
  // `BottomNav` agora, porque o consumidor cai nisto igual.
  return (
    <View style={{flex: 1, backgroundColor: t.color.background}}>
      <Screen scroll padded>
        <Stack>
          <Text style={s.h1}>Aurea · smoke do resto</Text>
          <Text style={s.legenda}>tema {theme} · Lotes 3, 4, 5, 6 e o Chart{"\n"}build {VERSAO.commit}{VERSAO.sujo ? " (arvore suja)" : ""}</Text>

          <View style={s.barra}>
            <Botao t={t} onPress={toggleTheme} rotulo="trocar tema" />
            <Botao t={t} onPress={ir("lote2")} rotulo="← Lote 2" />
            <Botao t={t} onPress={ir("screen")} rotulo="← Screen" />
          </View>

          {/* ── 1 ─────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="1" titulo="O contador cabe, ou cobre o nome?"
            criterio={"Este é DEFEITO VISTO EM TELA em 17/08/2026, na web: o número cobriu o nome "
              + "inteiro. A correção foi pendurar o contador no ÍCONE, não no item. Olhe a barra "
              + "no pé desta tela: o `128` tem de ficar sobre o sino e o texto `Avisos` tem de "
              + "continuar legível. E o respiro de baixo é `Math.max`, NÃO soma — se a barra "
              + "estiver flutuando longe do pé, a conta virou soma."}>
            <Text style={s.criterio}>A barra está fixa no pé da tela. Role até o fim.</Text>
          </Bloco>

          {/* ── 2 ─────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="2" titulo="A moldura desenha?"
            criterio={"`Topbar`, `NavList` e `Stepper` — os três não têm papel de acessibilidade, "
              + "de propósito (`banner` e `navigation` NÃO mapeiam no RN). O que se julga aqui é "
              + "só o desenho: a Topbar tem divisória embaixo, a NavList separa os itens, e o "
              + "Stepper mostra QUAL passo está ativo sem depender só de cor."}>
            <Topbar brand={<Text style={{color: t.color.foreground, fontFamily: t.font.ui[600]}}>Aurea</Text>} />
            {/* ⚠ O `Stepper` NÃO recebe `current`: o estado mora em CADA passo. É o contrato do
                componente, e escrevê-lo errado aqui daria uma trilha sem passo ativo — que é
                justamente o que a pergunta acima manda olhar. */}
            <Stepper
              items={[
                {label: "Dados", state: "done"},
                {label: "Foto", state: "active"},
                {label: "Revisar"},
              ]} />
            <NavList
              items={[
                {id: "1", label: "Lançamentos", icon: "list-bullets"},
                {id: "2", label: "Ajustes", icon: "squares-four"},
              ]} />
          </Bloco>

          {/* ── 3 ─────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="3" titulo="O `Switch` é NOSSO, ou é o do Android?"
            criterio={"O `Switch` do React Native traria o interruptor padrão do Android, que a "
              + "identidade proíbe. Este é desenhado com as medidas do CSS. Se ele parecer um "
              + "switch de Android, o componente errado entrou. O `Checkbox` e o `Radio` seguem "
              + "a mesma regra, e o `SegmentedControl` tem de estar em PILL (raio 999)."}>
            <Switch label="Lembrar deste veículo" checked={lembrar} onChange={setLembrar} />
            <Checkbox label="Aceito os termos" checked={aceito} onChange={setAceito} />
            <SegmentedControl
              value={turno}
              onValueChange={setTurno}
              items={[{value: "dia", label: "Dia"}, {value: "noite", label: "Noite"}]} />
          </Bloco>

          {/* ── 4 ─────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="4" titulo="⚠ O TECLADO NUMÉRICO SOBE? (a pergunta mais cara)"
            criterio={"Esta é a ÚNICA linha do plano do consumidor que o Lote 4 existe para "
              + "cumprir. Toque no campo de quilometragem: tem de subir o teclado NUMÉRICO, não o "
              + "alfabético. Digitar `12,4` tem de custar dois toques, não oito. Se subir o "
              + "alfabético, o lote inteiro não entrega o que foi construído para entregar.\n\n"
              + "⚠ E OLHE O NÚMERO: ele tem de ficar CENTRADO na pílula e inteiro. Em 09/09/2026 "
              + "ele saía alto e cortado — o padding do tema do Android entrava sozinho no Yoga "
              + "porque o `padding-block:0` da web não tinha atravessado. Esta é a prova do "
              + "conserto."}>
            <Form>
              <Field label="Quilometragem" hint="Só números">
                <Input keyboardType="numeric" value={km} onChangeText={setKm} placeholder="12,4" />
              </Field>
            </Form>
          </Bloco>

          {/* ── 5 ─────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="5" titulo="Tocar no CORPO da folha do `Select` fecha ela?"
            criterio={"DEFEITO CORRIGIDO EM 09/09/2026, e esta é a prova no vidro. Um `View` sem "
              + "manipulador não vira responder no RN, então o toque atravessava para o fundo e "
              + "FECHAVA a folha. Abra o seletor e toque no espaço VAZIO entre duas opções: ela "
              + "tem de continuar aberta. Tocar FORA dela, no escuro, tem de fechar."}>
            <Field label="Combustível">
              <Select
                value={comb}
                onValueChange={setComb}
                items={[
                  {value: "g", label: "Gasolina"},
                  {value: "e", label: "Etanol"},
                  {value: "d", label: "Diesel"},
                ]} />
            </Field>
          </Bloco>

          {/* ── 6 ─────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="6" titulo="⚠ O botão VOLTAR fecha as quatro superfícies?"
            criterio={"No RN o botão VOLTAR do Android é o `Escape` da web, e o próprio RN "
              + "documenta `onRequestClose` como OBRIGATÓRIO. Nenhum teste de código prova que o "
              + "Android o entrega. Abra cada uma e aperte VOLTAR: as quatro têm de fechar.\n\n"
              + "E no `ConfirmDialog` tem uma segunda pergunta: tocar FORA dele NÃO pode fechar. "
              + "É a diferença de comportamento que separa ele de um `Dialog` com dois botões."}>
            <View style={s.barra}>
              <Botao t={t} onPress={() => setDialogo("dialog")} rotulo="Dialog" />
              <Botao t={t} onPress={() => setDialogo("confirm")} rotulo="Confirm" />
              <Botao t={t} onPress={() => setDialogo("drawer")} rotulo="Drawer" />
              <Botao t={t} onPress={() => setDialogo("sheet")} rotulo="BottomSheet" />
            </View>
          </Bloco>

          {/* ── 7 ─────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="7" titulo="Arrastar a folha responde, ou engasga?"
            criterio={"A ADR do Lote 5 recusou `@gorhom/bottom-sheet` (duas peças novas) e usou o "
              + "`PanResponder`, que é do próprio RN. O CUSTO foi DECLARADO: o gesto roda na ponte "
              + "de JS, não na thread de UI. Abra o BottomSheet acima e arraste devagar: tem de "
              + "acompanhar o dedo. Soltar no MEIO tem de VOLTAR; arrastar mais de um terço, ou "
              + "dar um lance rápido, tem de fechar.\n\nSe engasgar, a troca é uma ADR nova — e "
              + "esta tela é a evidência que ela precisa."} />

          {/* ── 8 ─────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="8" titulo="O aviso nasce acima da barra de gestos?"
            criterio={"O `ToastHost` deste app tem `offset={72}` para limpar a barra inferior. O "
              + "aviso tem de aparecer ACIMA dela, inteiro, e o X tem de ser alcançável. Se ele "
              + "nascer embaixo ou cortado, a conta do respiro está errada.\n\nToque duas vezes: "
              + "o segundo entra e o teto é 3. O de `duration: 0` NÃO pode sumir sozinho."}>
            <View style={s.barra}>
              <Botao t={t} rotulo="aviso" onPress={() => toast.add({title: "Lançamento salvo", type: "success"})} />
              <Botao t={t} rotulo="aviso que fica" onPress={() => toast.add({
                title: "Falhou ao enviar", description: "Toque no X para dispensar.",
                type: "danger", duration: 0,
              })} />
            </View>
          </Bloco>

          {/* ── 9 ─────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="9" titulo="O cartão de linha cabe em 360dp?"
            criterio={"A `Table` do nativo NÃO é uma tabela: cada linha vira um cartão e cada "
              + "célula leva o nome da coluna junto. Com nome de coluna longo, o valor tem de "
              + "continuar do lado direito e NÃO pode ser empurrado para fora. E com o TalkBack "
              + "ligado, `Quilometragem: 12,4` tem de ser lido como UMA parada, não duas."}>
            <Table
              caption="Lançamentos"
              columns={[
                {key: "data", header: "Data", primary: true},
                {key: "km", header: "Quilometragem por litro", cell: (l) => l.km},
                {key: "custo", header: "Custo"},
              ]}
              rows={MIL.slice(0, 2)}
              keyExtractor={(l) => l.id} />
            <DataList items={[
              {term: "Quilometragem", value: "12,4 km/l"},
              {term: "Custo por km", value: "R$ 0,84"},
            ]} />
            <Timeline items={[
              {title: "Criado", description: "pelo app", time: "08/09 14:20"},
              {title: "Enviado", time: "08/09 15:02"},
            ]} />
          </Bloco>

          {/* ── 10 ────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="10" titulo="O Chart desenha, e o eixo sai na fonte da Aurea?"
            criterio={"O texto do eixo é `SvgText` com `fontFamily` — e no nativo cada PESO é uma "
              + "família (ADR-0039). Se os números do eixo saírem na fonte do sistema, o nome de "
              + "família não chegou.\n\nToque numa faixa do gráfico: o ponto tem de acender e os "
              + "valores em texto têm de aparecer embaixo. **O toque tem de acertar a faixa que "
              + "você mirou** — com 40 pontos cada faixa fica com ~7dp, e é aqui que se descobre "
              + "se isso é usável.\n\nE a barra tem de NASCER NO ZERO: se ela flutuar, a régua "
              + "está mentindo sobre a proporção."}>
            <Chart
              label="Custo por dia"
              labels={QUARENTA.map((_, i) => (i % 8 === 0 ? String(i) : ""))}
              series={[{name: "Custo", data: QUARENTA}]}
              mark="area"
              formatValue={(v) => `R$ ${Math.round(v)}`} />
            <Chart
              label="Duas séries"
              labels={["jan", "fev", "mar", "abr"]}
              series={[
                {name: "Custo", data: [210, 198, 240, 187]},
                {name: "Meta", data: [200, 200, 200, 200], mark: "line"},
              ]}
              mark="bar"
              height={160} />
          </Bloco>

          {/* ── 11 ────────────────────────────────────────────────────────── */}
          <Bloco t={t} n="11" titulo="⚠ Mil linhas abrem sem engasgo? (a pendência mais velha)"
            criterio={"Esta é a pergunta que a ADR-0038 deixou aberta em 31/08/2026 — *'volta a "
              + "importar quando existir tela de lista'*. **Esta é a tela.** Ligue abaixo e role "
              + "rápido: com `virtualized` só o que está na tela é montado.\n\n⚠ Note que a lista "
              + "vira o ROLADOR — por isso ela abre numa tela própria, sem `scroll` no `Screen`. "
              + "Dois roladores no mesmo eixo desligam a virtualização, e o RN avisa no console."}>
            <Botao t={t} onPress={() => setLonga(true)} rotulo="abrir as mil linhas" />
          </Bloco>

          <Text style={s.rodape}>
            Este modo usa 22 componentes da Aurea. As perguntas que a aritmética já responde
            ficaram de fora de propósito — o que está aqui é só o que o vidro decide.
          </Text>
        </Stack>
      </Screen>

      {/* A barra inferior fica FORA do `Screen`, que é como o consumidor a usa: ela é irmã da
          tela, não filha dela. */}
      <BottomNav
        current={aba}
        items={[
          {id: "painel", label: "Painel", icon: "squares-four", onPress: () => setAba("painel")},
          {id: "avisos", label: "Avisos", icon: "bell", badge: 128, onPress: () => setAba("avisos")},
        ]} />

      <Dialog open={dialogo === "dialog"} title="Editar lançamento"
              onClose={() => setDialogo(null)}
              footer={<>
                <Button appearance="outline" onPress={() => setDialogo(null)}>Cancelar</Button>
                <Button onPress={() => setDialogo(null)}>Salvar</Button>
              </>}>
        <Text style={s.criterio}>
          Aperte VOLTAR: tem de fechar. Toque no escuro: tem de fechar. Toque AQUI, no corpo:
          NÃO pode fechar.
        </Text>
      </Dialog>

      <ConfirmDialog
        open={dialogo === "confirm"}
        destructive
        title="Apagar este lançamento?"
        description="Ele sai do histórico e do custo por km. Isto não volta."
        confirmLabel="Apagar"
        onConfirm={() => setDialogo(null)}
        onCancel={() => setDialogo(null)} />

      <Drawer open={dialogo === "drawer"} title="Filtros" side="right"
              onClose={() => setDialogo(null)}>
        <Text style={s.criterio}>
          Ele tem de entrar pela DIREITA, deslizando. Se subir do chão, a animação do `Modal`
          ficou ligada por engano.
        </Text>
      </Drawer>

      <BottomSheet open={dialogo === "sheet"} title="Novo lançamento"
                   onClose={() => setDialogo(null)}>
        <Text style={s.criterio}>
          Arraste o puxador para baixo. Soltar no meio VOLTA; passar de um terço FECHA.
        </Text>
        <Button onPress={() => setDialogo(null)}>Fechar</Button>
      </BottomSheet>

      {/* ⚠ SEM `scroll` no `Screen`: a lista virtualizada É o rolador. Isto não é detalhe de
          demonstração — é a regra documentada, e pô-la dentro de um `ScrollView` desligaria a
          virtualização que esta tela existe para medir. */}
      {longa ? (
        <TelaDasMilLinhas t={t} onFechar={() => setLonga(false)} linhas={MIL} />
      ) : null}
    </View>
  );
}

// A tela das mil linhas, separada porque ela precisa de um `Screen` SEM `scroll`.
function TelaDasMilLinhas({t, onFechar, linhas}) {
  const s = estilos(t);
  return (
    <Dialog open title="Mil linhas, virtualizadas" onClose={onFechar} scroll={false}>
      <Text style={s.criterio}>
        Role rápido até o fim. Tem de correr liso: só o que está na tela é montado.
      </Text>
      <View style={{height: 380}}>
        <Table
          caption="Mil lançamentos"
          virtualized
          columns={[
            {key: "data", header: "Data", primary: true},
            {key: "km", header: "km/l"},
            {key: "custo", header: "Custo"},
          ]}
          rows={linhas}
          keyExtractor={(l) => l.id} />
      </View>
    </Dialog>
  );
}

// Lote E (25/09/2026). Cada bloco é o TESTE DE ACEITE de um achado do app, escrito na tela.
// O E4 é o único cuja causa NÃO está confirmada: é este bloco que confirma ou desmente.
const CINQUENTA = Array.from({length: 50}, (_, i) => ({value: String(2026 - i), label: String(2026 - i)}));
function BlocosLoteE({t}) {
  const [periodo, setPeriodo] = React.useState("m");
  const [ano, setAno] = React.useState(undefined);
  const [anoBusca, setAnoBusca] = React.useState(null);
  const [lembrar, setLembrar] = React.useState(true);
  return (
    <>
      <Bloco t={t} n="TT" titulo="O botão de tema tem cor no ícone?"
        criterio={"No tema claro: a LUA, escura. Toque: o app vai para o escuro e o botão vira o SOL, "
          + "amarelo. Toque de novo: volta. O botão é redondo."}>
        <ThemeToggle />
      </Bloco>
      <Bloco t={t} n="E2" titulo="O botão obedece quem está em volta?"
        criterio={"No estado vazio, o botão fica NO MEIO, junto do título e do texto. Nas três colunas: "
          + "sem align o botão ocupa a largura toda (como na web); com align=\"start\" fica do tamanho "
          + "do texto, à esquerda; com align=\"center\", do tamanho do texto, no meio. O botão "
          + "redondo nunca estica."}>
        <EmptyState title="Nenhum gasto ainda" description="Os lançamentos aparecem aqui."
          action={<Button tone="brand" appearance="solid">Lançar um gasto</Button>} />
        <Stack><Button>Sem align</Button><IconButton name="plus" label="Adicionar" /></Stack>
        <Stack align="start"><Button>align start</Button></Stack>
        <Stack align="center"><Button>align center</Button></Stack>
      </Bloco>
      <Bloco t={t} n="E1" titulo="A perna das letras aparece inteira no botão?"
        criterio={"No Android, o g de \"gasto\", o p de \"pago\" e o ç de \"Lançar\" têm de "
          + "aparecer INTEIROS, sem corte embaixo, nos cinco tamanhos."}>
        {["xs", "sm", "md", "lg", "xl"].map((size) => (
          <Button key={size} size={size} tone="brand" appearance="solid">Lançar um gasto pago</Button>
        ))}
      </Bloco>
      <Bloco t={t} n="E3" titulo="O controle fica no MEIO quando pedido?"
        criterio={"O de cima fica à esquerda (o padrão, como sempre). O de baixo tem justify=\"center\" "
          + "e tem de ficar CENTRALIZADO na largura."}>
        <SegmentedControl label="Período" value={periodo} onValueChange={setPeriodo}
          items={[{value: "s", label: "Semana"}, {value: "m", label: "Mês"}, {value: "a", label: "Ano"}, {value: "t", label: "Tudo"}]} />
        <SegmentedControl label="Período, no meio" value={periodo} onValueChange={setPeriodo} justify="center"
          items={[{value: "s", label: "Semana"}, {value: "m", label: "Mês"}, {value: "a", label: "Ano"}, {value: "t", label: "Tudo"}]} />
      </Bloco>
      <Bloco t={t} n="E4" titulo="A lista de 50 rola até o último, e fica acima dos botões do sistema?"
        criterio={"⚠ CAUSA NÃO CONFIRMADA — este é o teste que decide. No Android: abra cada lista, role "
          + "até o 1977 (o último) e escolha. A folha não pode ficar atrás dos botões do sistema."}>
        {/* O nome vem do `Field`: o `Select` não tem `label` (o `conferir-props.mjs` reprovava). */}
        <Field label="Ano (Select)">
          <Select placeholder="Escolha o ano" items={CINQUENTA} value={ano} onValueChange={setAno} />
        </Field>
        <Combobox placeholder="Ano (Combobox)" items={CINQUENTA} value={anoBusca} onValueChange={setAnoBusca}
          searchKeyboardType="number-pad" />
      </Bloco>
      <Bloco t={t} n="E5" titulo="A bolinha fica no meio do texto?"
        criterio={"O primeiro rádio e a caixa têm a marca no MEIO da altura do texto. O último tem "
          + "align=\"start\": a marca no meio da PRIMEIRA linha."}>
        <Radio label="Me lembre às 9h" checked={lembrar} onChange={() => setLembrar(true)} />
        <Checkbox label="Repetir toda semana" checked={lembrar} onChange={setLembrar} />
        <Radio align="start" label="Me lembre no dia do vencimento" checked={!lembrar}
          description="Um aviso por conta, às 9h, até ela ser marcada como paga."
          onChange={() => setLembrar(false)} />
      </Bloco>
      <Bloco t={t} n="E7" titulo="Dentro do cartão amarelo, o verde e o vermelho aparecem?"
        criterio={"\"Confirmar\" é VERDE com contorno escuro — o formato do botão tem de aparecer nos "
          + "dois temas. \"Agora não\" (sem fundo) continua na tinta escura: vermelho no amarelo não se lê."}>
        <Card variant="brand" action={<Button appearance="solid" tone="success">Confirmar</Button>}>
          <Text style={{color: t.color.primaryForeground, fontSize: t.size.textBase}}>Você rodou 1.240 km?</Text>
        </Card>
        <Card variant="brand" action={<Button appearance="ghost" tone="danger">Agora não</Button>}>
          <Text style={{color: t.color.primaryForeground, fontSize: t.size.textBase}}>Trocar o óleo?</Text>
        </Card>
      </Bloco>
      <Bloco t={t} n="E1b" titulo="O selo mostra a letra inteira, nas medidas da referência?"
        criterio={"O g e o p inteiros nos quatro tamanhos. sm, md e lg têm as medidas do Chip da referência "
          + "(20, 28 e 36 de altura, mais a borda); o xs é o contador sobre ícone, 16 de altura."}>
        <View style={{flexDirection: "row", gap: t.size.space2, alignItems: "center", flexWrap: "wrap"}}>
          <Badge size="xs" count={3} tone="danger" />
          <Badge size="sm">pago</Badge>
          <Badge size="md" tone="success">pago em agosto</Badge>
          <Badge size="lg" tone="warning">pagamento</Badge>
        </View>
      </Bloco>
      <Bloco t={t} n="E8" titulo="O X e a setinha ficam na mesma altura?"
        criterio={"Com o ano já escolhido: o centro do X e o da setinha na MESMA altura, e os dois no "
          + "centro da altura do campo. No Android a setinha ficava uns 5 pontos mais baixa."}>
        <Combobox placeholder="Ano" items={CINQUENTA} value={CINQUENTA[11]} onValueChange={() => {}} />
      </Bloco>
      <Bloco t={t} n="E6" titulo="A busca do ano abre o teclado de NÚMEROS?"
        criterio={"Abra o \"Ano (Combobox)\" do bloco E4: o teclado que sobe tem de ser o de números."}>
        <Text style={{color: t.color.mutedForeground}}>Ver o Combobox do bloco E4.</Text>
      </Bloco>
    </>
  );
}

// 0.12.1 (25/09/2026). Os aceites de aparelho dos consertos E9, E10 e E11. ~~O E4b era
// diagnóstico~~ — fechou em 30/09/2026 sem defeito (a lista testada no app era curta), e as seis
// cópias da folha do `Combobox` (R0 a R5) saíram daqui.
// RadioGroup (01/10/2026): o da referência, dentro de um cartão com separadores, como no
// exemplo dela. Aceite: tocar troca a escolha, e as medidas batem com a imagem da referência.
function BlocoRadioGroup({t}) {
  const [entrega, setEntrega] = React.useState("normal");
  return (
    <Bloco t={t} n="RG" titulo="O grupo de rádio escolhe um só, e cada linha inteira é tocável?"
      criterio={"Toque em qualquer ponto de uma linha (no texto também): a marca amarela passa para ela e "
        + "sai da anterior. No primeiro cartão a marca fica À DIREITA; no segundo, NO INÍCIO, com o texto "
        + "alinhado depois dela. A segunda linha está desligada."}>
      <Card>
        <RadioGroup label="Forma de entrega" value={entrega} onValueChange={setEntrega}>
          <RadioGroup.Item value="normal" label="Normal" description="Em 5 a 7 dias úteis" />
          <Separator />
          <RadioGroup.Item value="expressa" label="Expressa" description="Em 2 a 3 dias úteis" disabled />
          <Separator />
          <RadioGroup.Item value="amanha" label="Amanhã" description="No próximo dia útil" />
        </RadioGroup>
      </Card>
      <Card>
        <RadioGroup label="Forma de entrega, marca no início" value={entrega} onValueChange={setEntrega}
          indicatorPlacement="start">
          <RadioGroup.Item value="normal" label="Normal" description="Em 5 a 7 dias úteis" />
          <Separator />
          <RadioGroup.Item value="expressa" label="Expressa" description="Em 2 a 3 dias úteis" disabled />
          <Separator />
          <RadioGroup.Item value="amanha" label="Amanhã" description="No próximo dia útil" />
        </RadioGroup>
      </Card>
    </Bloco>
  );
}

// Lote F (01/10/2026): R-12, R-14, R-16 e R-19, aprovados pelas pranchas. O R-10 não tem bloco:
// ele não muda nada na tela (o `textMd` continua 14, agora como apelido do `textSm`).
// R-11, R-15 e R-18 (02/10/2026): o desenho do app entra direto, sem registro nem nome declarado,
// como na referência. O desenho é o GLIFO_TRACO, feito com `createGlyph` (o mesmo caminho do logotipo
// do app). A R-15 e a R-18 põem o glifo numa moldura redonda (a "C" da prancha).
function BlocoR11R15({t}) {
  const [aba, setAba] = React.useState("inicio");
  return (
    <>
      <Bloco t={t} n="R-11" titulo="O desenho do app aparece onde antes só entrava nome de ícone?"
        criterio={"Os três mostram o MESMO desenho (círculo vazado com um visto): sozinho, num botão "
          + "redondo, e na aba \"Início\" da barra de baixo. Se algum ficar VAZIO, o desenho não chegou."}>
        <View style={{flexDirection: "row", gap: 16, alignItems: "center"}}>
          <Icon name={GLIFO_TRACO} size="xl" />
          <IconButton name={GLIFO_TRACO} label="Logotipo" appearance="outline" />
        </View>
        <BottomNav current={aba} width="content" items={[
          {id: "inicio", label: "Início", icon: GLIFO_TRACO, onPress: () => setAba("inicio")},
          {id: "avisos", label: "Avisos", icon: "bell", onPress: () => setAba("avisos")},
        ]} />
      </Bloco>
      <Bloco t={t} n="R-15" titulo="O glifo do estado vazio está numa moldura redonda?"
        criterio={"Um círculo cinza de 64 com o glifo de 32 no meio, em cima do título — nos dois "
          + "estados vazios. O de cima usa o desenho do app; o de baixo, o glifo de sempre (arquivo)."}>
        <EmptyState title="Nenhum pedido" description="Os pedidos aparecem aqui." icon={GLIFO_TRACO} />
        <EmptyState title="Nada aqui" />
      </Bloco>
      <Bloco t={t} n="R-18" titulo="A linha do tempo diz o que houve entre dois registros?"
        criterio={"Molduras redondas de 40: a de cima VERDE, a do meio AMARELA, e o terceiro item com "
          + "o ponto amarelo no centro da mesma coluna. O valor à direita do título. Entre os itens, "
          + "ao lado da linha, \"6 dias depois\" e \"9 dias depois\"; depois do último, nada. "
          + "A linha passa por TRÁS das molduras, sem aparecer através delas."}>
        <Timeline items={[
          {title: "Entrega", description: "28/09", icon: "truck", tone: "success",
           trailing: "R$ 216,00", between: "6 dias depois"},
          {title: "Retirada na loja", description: "22/09", icon: "storefront",
           tone: "brand", trailing: "R$ 460,00", between: "9 dias depois"},
          {title: "Sem ícone", description: "13/09", trailing: "R$ 198,00",
           between: "não pode aparecer"},
        ]} />
      </Bloco>
    </>
  );
}

// R-21 (02/10/2026): escolher arquivo do aparelho. O limite de 1 MB é para dar para provar a recusa
// com qualquer PDF maior que isso que esteja no telefone.
function BlocoR21({t}) {
  const [arquivos, setArquivos] = React.useState([]);
  return (
    <Bloco t={t} n="R-21" titulo="Escolher arquivo abre o seletor do sistema e volta com o arquivo?"
      criterio={"1) Tocar em \"Escolher arquivo\": abre o seletor do sistema, só com PDF. "
        + "2) Cancelar: nada muda. 3) Um PDF pequeno: aparece a linha com nome, tamanho e um X; "
        + "nome comprido corta no MEIO e o \".pdf\" continua à vista; o botão de escolher some. "
        + "4) X: o arquivo sai e o botão volta. 5) Um PDF MAIOR que 1 MB: recusado, com \"Arquivo "
        + "maior que o limite\" em vermelho embaixo, e a borda do botão vermelha."}>
      <Field label="Documento">
        <FileInput value={arquivos} onValueChange={setArquivos} accept="application/pdf"
          maxSize={1024 * 1024} />
      </Field>
    </Bloco>
  );
}

// R-22 (02/10/2026), a "B" da prancha: tocar na foto abre a foto grande; miniatura quadrada de 64;
// o X com fundo, todo fora da foto. Começa com as duas fotos da vitrine, para não depender da galeria
// do telefone; o botão de pôr foto abre a galeria.
function BlocoR22({t}) {
  const [fotos, setFotos] = React.useState([
    {uri: FOTO_A, width: 120, height: 90}, {uri: FOTO_B, width: 120, height: 90},
  ]);
  return (
    <Bloco t={t} n="R-22" titulo="Tocar na foto abre a foto grande, e o X não cobre a foto?"
      criterio={"1) Duas miniaturas QUADRADAS, do tamanho do botão da câmera, com cantos arredondados. "
        + "2) O X de cada uma, num círculo com fundo, fica TODO fora da foto, no canto de cima à "
        + "direita. 3) Tocar numa foto abre a foto grande, inteira; voltar fecha. 4) O X tira a "
        + "foto. 5) Com o leitor de tela: \"Foto 1 de 2\", \"Abre a foto\"; o X, \"Remover foto 1\"."}>
      <Field label="Fotos">
        <PhotoInput value={fotos} onValueChange={setFotos} max={5} source="library" />
      </Field>
    </Bloco>
  );
}

// 0.17.0 (03/10/2026): a barra de baixo PARADA quando se troca de aba, na altura de referência, com o
// nome colado no ícone — e as duas formas novas, `capsule` e `expand`. Aprovado pela bancada
// (*"a palavra agora é PERFEITO! pode. aprovado"*); falta o aparelho. A barra flutua por cima da
// tela, então cada uma mora num palco com altura e `position: relative` — o palco faz o papel da
// tela. No aparelho ela sobe também a folga do sistema, como num app.
const ABAS_DA_BARRA = [
  {id: "painel", label: "Painel", icon: "squares-four"}, {id: "lista", label: "Lista", icon: "list-bullets"},
  {id: "avisos", label: "Avisos", icon: "bell", badge: 3}, {id: "loja", label: "Loja", icon: "storefront"},
];
function PalcoDaBarra({t, indicator}) {
  const [atual, setAtual] = React.useState("avisos");
  return (
    <View style={{height: t.size.space20 * 2, position: "relative", overflow: "hidden",
      borderRadius: t.size.radiusCard, backgroundColor: t.color.background}}>
      <Text style={{color: t.color.mutedForeground, padding: t.size.space3}}>{indicator}</Text>
      <BottomNav indicator={indicator} width="content" label={`Barra ${indicator}`} current={atual}
        items={ABAS_DA_BARRA.map((a) => ({...a, onPress: () => setAtual(a.id)}))} />
    </View>
  );
}
function BlocoBarraParada({t}) {
  return (
    <Bloco t={t} n="0.17" titulo="A barra de baixo fica PARADA quando você troca de aba?"
      criterio={"Em cada uma das quatro: 1) Toque nas abas, uma de cada vez. A barra NÃO muda de largura "
        + "nem anda de lado; só o escolhido muda de cor e de forma. No expand, os botões andam, a "
        + "barra não. 2) O nome fica colado embaixo do ícone. 3) A pill tem a altura da barra de "
        + "referência; o circle-bold, um pouco mais. 4) O contador 3 não encosta no nome."}>
      {["circle-bold", "capsule", "pill", "expand"].map((ind) => <PalcoDaBarra key={ind} t={t} indicator={ind} />)}
    </Bloco>
  );
}

// 0.21.0 (06/10/2026): o LOTE J — o cartão de escolha (CHK-01). O que só o aparelho responde: o
// leitor de tela do Android anuncia cada cartão como OPÇÃO (rádio), marcada ou não, e não como
// botão; e o cartão inteiro responde ao toque.
// 0.26.0 (09/10/2026): o LOTE L, ADR-0060. O que só o aparelho responde:
//   GAR-07 · as oito cores de categoria se distinguem, nos dois temas, nas três ênfases;
//   GAR-09 · a seta aparece (o glifo registrado acima), na cor do tom, na linha de cima da tendência;
//            e o TalkBack lê o KPI inteiro de uma vez, com a palavra da direção;
//   MNT-04 · `variant="plain"` dentro de um cartão: nenhuma caixa dentro da caixa.
// 0.29 (ADR-0063): o cartão `contrast` e o traço `accent` — a tela Início do app que pediu. O que
// só o aparelho responde: no Android, o traço é uma faixa numa camada que se recorta no canto do
// cartão (a borda mais grossa só em cima desenha errado lá, react-native#51926).
// 0.32 (passo 9a): a escala de 48 do nativo, as medidas do nativo da referência, para o dedo. O que só
// o aparelho responde: se o botão de 48 e o campo de 48 cabem na tela sem parecer grandes demais, se
// a bolinha em cápsula do interruptor desliza sem pular, e se a barra de baixo ficou IGUAL (ela não
// podia mudar; a bancada mediu igual no navegador, o aparelho confirma).
function Bloco0320({t}) {
  const [marca, setMarca] = React.useState(true);
  const [liga, setLiga] = React.useState(true);
  const [plano, setPlano] = React.useState("mensal");
  const [janela, setJanela] = React.useState(null);
  const fila = {flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center"};
  return (
    <Bloco t={t} n="0.32" titulo="A escala de 48 do nativo"
      criterio={"1) Os três botões têm 40, 48 e 56 de altura; o do meio é da mesma altura do campo. "
        + "2) A caixa de marcar e a bolinha da opção têm 24; o interruptor tem 48 × 24 e a bolinha dele "
        + "é uma cápsula que desliza sem pular. 3) Os avatares crescem 40, 48 e 64. 4) Diálogo, gaveta "
        + "e folha de baixo: título de 18, X redondo no canto, recheio de 20. 5) As barras de baixo dos "
        + "blocos 0.17 e 0.19.1 estão IGUAIS às de antes (altura, ícones, nomes)."}>
      <View style={fila}>
        <Button size="sm">Pequeno</Button>
        <Button tone="brand">Salvar</Button>
        <Button size="lg">Grande</Button>
      </View>
      {/* O nome do campo vem do `Field` (o `Input` não aceita `accessibilityLabel`: o que se passava aqui era descartado). */}
      <Field label="E-mail"><Input placeholder="E-mail" /></Field>
      <View style={fila}>
        <Checkbox label="Lembrar" checked={marca} onChange={setMarca} />
        <Switch label="Avisos" checked={liga} onChange={setLiga} />
      </View>
      <RadioGroup label="Plano" value={plano} onValueChange={setPlano}>
        <RadioGroup.Item value="mensal" label="Mensal" />
        <RadioGroup.Item value="anual" label="Anual" />
      </RadioGroup>
      <View style={fila}>
        <Avatar size="sm" fallback="AN" />
        <Avatar fallback="CU" />
        <Avatar size="lg" fallback="WR" />
        <Spinner />
      </View>
      <Alert tone="success" title="Relatório enviado">Os três destinatários já podem abrir.</Alert>
      <View style={fila}>
        <Button onPress={() => setJanela("dialog")}>Diálogo</Button>
        <Button onPress={() => setJanela("drawer")}>Gaveta</Button>
        <Button onPress={() => setJanela("sheet")}>Folha de baixo</Button>
      </View>
      <Dialog open={janela === "dialog"} title="Renomear o projeto" onClose={() => setJanela(null)}
        footer={<Button tone="brand" onPress={() => setJanela(null)}>Salvar</Button>}>
        <Field label="Nome"><Input placeholder="Relatórios" /></Field>
      </Dialog>
      <Drawer open={janela === "drawer"} title="Filtros" onClose={() => setJanela(null)}>
        <AText>O título de 18, peso médio, e o X no canto.</AText>
      </Drawer>
      <BottomSheet open={janela === "sheet"} title="Escolha o período" onClose={() => setJanela(null)}>
        <AText>A folha com recheio de 20 e o canto de 32.</AText>
      </BottomSheet>
    </Bloco>
  );
}

// 0.32 (passo 9b): as nove peças novas do nativo. O que só o aparelho responde: o painel do menu e do
// popover não fica embaixo da barra de status nem sai da tela; a onda do toque nasce no dedo e não
// pisca no primeiro toque; o fio do ScrollShadow só aparece na ponta onde há mais lista; o X da
// etiqueta e a etiqueta são DOIS alvos para o VoiceOver e o TalkBack; o código abre o teclado de números.
// 0.43.0 (o bloco 1, ADR-0081): o que mudou nas PEÇAS do nativo e só tinha sido visto no navegador (`react-native-web`).
// As decisões do Victor de 24/10/2026, uma a uma na bancada: a aba escolhida, o Tabs e a barra de baixo com o amarelo por
// trás; a cor do escolhido igual à da web; o toque a mais, invisível, da caixa e do rádio (6 em volta, como a referência);
// o `align` do interruptor; a busca sem `value`; o modo hora do seletor; a letra do amarelo no claro. A tela (`Screen`)
// mudou só no navegador — no aparelho, a folga tem de ser a de antes (o modo "→ Screen" mede).
// 0.85.0 (o lote 117, 27/11/2026): a folha de baixo sobe com o teclado e o disco do `circle-bold` alarga com o nome. A
// bancada mediu no navegador; o teclado de verdade e o nome que cabe só se medem no aparelho.
function Bloco0850({t}) {
  const [aberta, setAberta] = React.useState(false);
  const [barra, setBarra] = React.useState("relatorios");
  const [nome, setNome] = React.useState("");
  return (
    <Bloco t={t} n="0.85.0" titulo="A folha sobe com o teclado; o disco cabe o nome"
      criterio={"1) Toque em \"Abrir a folha\" e depois no campo dentro dela: o teclado sobe e a FOLHA SOBE JUNTO — o campo "
        + "fica à vista, acima do teclado, no iPhone e no Android. Feche o teclado: a folha volta para baixo. "
        + "2) Na barra de baixo (disco amarelo), \"Relatórios\" e \"Favoritos\" aparecem inteiros, sem \"…\". Troque de aba: a "
        + "barra não anda."}>
      <Button onPress={() => setAberta(true)}>Abrir a folha</Button>
      <BottomSheet open={aberta} title="Novo veículo" onClose={() => setAberta(false)}>
        <Field label="Placa"><Input value={nome} onChangeText={setNome} placeholder="ABC1D23" /></Field>
        <Button onPress={() => setAberta(false)}>Salvar</Button>
      </BottomSheet>
      <BottomNav indicator="circle-bold" label="Barra do bloco 0.85.0" current={barra} items={[
        {id: "inicio", label: "Início", icon: "squares-four", onPress: () => setBarra("inicio")},
        {id: "relatorios", label: "Relatórios", icon: "list-bullets", onPress: () => setBarra("relatorios")},
        {id: "favoritos", label: "Favoritos", icon: "bell", onPress: () => setBarra("favoritos")},
        {id: "perfil", label: "Perfil", icon: "file-text", onPress: () => setBarra("perfil")},
      ]} />
    </Bloco>
  );
}

function Bloco0430({t}) {
  const [periodo, setPeriodo] = React.useState("semana");
  const [aba, setAba] = React.useState("resumo");
  const [abaFio, setAbaFio] = React.useState("resumo");
  const [barra, setBarra] = React.useState("inicio");
  const [comb, setComb] = React.useState("e");
  const [ano, setAno] = React.useState("2026");
  const [ordem, setOrdem] = React.useState("data");
  const [marca, setMarca] = React.useState(false);
  const [plano, setPlano] = React.useState("mensal");
  const [liga, setLiga] = React.useState(true);
  const [hora, setHora] = React.useState(undefined);
  const fila = {flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center"};
  return (
    <Bloco t={t} n="0.43.0" titulo="O bloco 1: as peças do nativo que mudaram"
      criterio={"1) A aba escolhida do SegmentedControl e a do Tabs são AMARELAS, com o nome escuro e sem sombra. O Tabs "
        + "sublinhado tem só o traço amarelo embaixo e o nome na cor do texto. "
        + "2) A barra de baixo mostra o escolhido numa cápsula amarela, sem passar nada (é o padrão novo); troque de aba e "
        + "ela não anda. "
        + "3) O texto \"primary\": no CLARO, um amarelo escurecido que se lê bem no branco; no ESCURO, o amarelo da marca. "
        + "4) Abra o Select e o Combobox: o visto da opção escolhida é amarelo. Abra o menu: o ponto do \"Ordenar por\" está "
        + "na cor do texto. No Stepper, o passo atual na cor do texto. "
        + "5) Toque um pouco FORA da caixa e do rádio (logo ao lado do desenho): ainda marca. O desenho e o espaço entre as "
        + "linhas são os de antes. "
        + "6) O interruptor de rótulo longo: o trilho fica na PRIMEIRA linha do texto, não no meio. "
        + "7) Escreva na busca e toque no X: o texto apaga. "
        + "8) O seletor de hora vazio diz \"Escolher horário\"; escolha uma hora: aparece a hora e os minutos, não a data. "
        + "9) Toque em \"→ Screen\" (no alto): a folga do entalhe e da barra de baixo é a de antes."}>
      <SegmentedControl label="Período" value={periodo} onValueChange={setPeriodo}
        items={[{value: "dia", label: "Dia"}, {value: "semana", label: "Semana"}, {value: "mes", label: "Mês"}]} />
      <Tabs label="Abas" value={aba} onValueChange={setAba} panel="plain" tabs={[
        {id: "resumo", label: "Resumo", content: <AText tone="muted">Aba em cápsula (o padrão).</AText>},
        {id: "itens", label: "Itens", content: <AText tone="muted">Segunda aba.</AText>},
      ]} />
      <Tabs label="Abas sublinhadas" variant="secondary" value={abaFio} onValueChange={setAbaFio} panel="plain" tabs={[
        {id: "resumo", label: "Resumo", content: <AText tone="muted">Aba sublinhada: só o traço amarelo.</AText>},
        {id: "itens", label: "Itens", content: <AText tone="muted">Segunda aba.</AText>},
      ]} />
      <BottomNav width="content" label="Barra do bloco 0.43.0" current={barra} items={[
        {id: "inicio", label: "Painel", icon: "squares-four", onPress: () => setBarra("inicio")},
        {id: "busca", label: "Lista", icon: "list-bullets", onPress: () => setBarra("busca")},
        {id: "perfil", label: "Avisos", icon: "bell", onPress: () => setBarra("perfil")},
      ]} />
      <AText tone="primary">Texto primary — Relatórios do mês</AText>
      <Field label="Combustível">
        <Select value={comb} onValueChange={setComb} items={[
          {value: "g", label: "Gasolina"}, {value: "e", label: "Etanol"}, {value: "d", label: "Diesel"},
        ]} />
      </Field>
      <Combobox placeholder="Ano" items={CINQUENTA} value={CINQUENTA.find((x) => x.value === ano)}
        onValueChange={(x) => setAno(x?.value ?? "")} />
      <View style={fila}>
        <DropdownMenu trigger={<Button appearance="outline">Menu</Button>} items={[
          {kind: "radiogroup", label: "Ordenar por", value: ordem, onValueChange: setOrdem,
            items: [{value: "data", label: "Data"}, {value: "nome", label: "Nome"}]},
        ]} />
      </View>
      <Stepper items={[{label: "Dados", state: "done"}, {label: "Foto", state: "active"}, {label: "Revisar"}]} />
      <Checkbox label="Lembrar deste aparelho" checked={marca} onChange={setMarca} />
      <Radio label="Mensal" checked={plano === "mensal"} onChange={() => setPlano("mensal")} />
      <Radio label="Anual" checked={plano === "anual"} onChange={() => setPlano("anual")} />
      <Switch align="start" checked={liga} onChange={setLiga}
        label="Avisar quando um contrato estiver perto de vencer e quando um pagamento entrar na conta" />
      <SearchField placeholder="Buscar (sem value)" />
      <Field label="Horário">
        <DatePicker mode="time" value={hora} onValueChange={setHora} />
      </Field>
    </Bloco>
  );
}

// 0.40.1 (ADR-0077 e ADR-0078): a fonte nova no aparelho — Inter no texto, Sora nos títulos, IBM Plex Mono no código e
// nos valores — e o campo branco com sombra no CLARO (cinza dentro do cartão; no escuro, como antes).
function Bloco0401({t}) {
  const [texto, setTexto] = React.useState("");
  const fila = {flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center"};
  return (
    <Bloco t={t} n="0.40.1" titulo="A fonte nova e os campos brancos"
      criterio={"1) As linhas de texto saem na Inter, e o 500, o 600 e o 800 são desenhos diferentes do 400 (não o "
        + "Regular engrossado). 2) Os títulos (Heading) saem na Sora — mais largos e geométricos que o texto. "
        + "3) O código, o número com numeric e o número do KPI saem na IBM Plex Mono (todos os dígitos da mesma largura). "
        + "4) No tema CLARO: o campo solto é BRANCO com uma sombra leve; o campo dentro do cartão é CINZA, sem sombra. "
        + "5) Troque para o ESCURO (bloco 3): os dois campos ficam como antes (cinza, sem sombra). "
        + "6) A perna do g, do p e do ç aparece inteira em todo tamanho."}>
      {[["400", "Regular"], ["500", "Medium"], ["600", "SemiBold"], ["700", "Bold"], ["800", "ExtraBold"]].map(([p, nome]) => (
        <AText key={p} weight={Number(p)}>{`Inter ${p} ${nome} — paginação, jogo, açúcar`}</AText>
      ))}
      <AText italic>Inter 400 Italic — o único itálico do pacote</AText>
      <Heading type="h2">Sora no título — Relatórios</Heading>
      <Heading type="h4">Sora h4 — Contratos vigentes</Heading>
      <Code>const total = 41118.00;</Code>
      <View style={fila}>
        <AText>Texto: 1.111.111,11</AText>
        <AText numeric>Valor: 1.111.111,11</AText>
      </View>
      <KPI label="Valor sob gestão" value="R$ 704 mil" trend="+7%" direction="up" />
      <AText tone="muted">Campo solto (no claro: branco com sombra):</AText>
      <Field label="E-mail"><Input value={texto} onChangeText={setTexto} placeholder="john@email.com" /></Field>
      <Card>
        <AText tone="muted">Dentro do cartão (cinza, sem sombra):</AText>
        <Field label="E-mail"><Input placeholder="john@email.com" /></Field>
      </Card>
    </Bloco>
  );
}

function Bloco0320b({t}) {
  const [abertos, setAbertos] = React.useState(["a"]);
  const [faixa, setFaixa] = React.useState([20, 80]);
  const [codigo, setCodigo] = React.useState("");
  const [tags, setTags] = React.useState([{id: "news", label: "Notícias"}, {id: "travel", label: "Viagem"},
    {id: "games", label: "Jogos"}, {id: "shop", label: "Compras"}]);
  const [escolhidas, setEscolhidas] = React.useState(["travel"]);
  const [carregando, setCarregando] = React.useState(true);
  const [ordem, setOrdem] = React.useState("data");
  const [ultimo, setUltimo] = React.useState("—");
  const fila = {flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center"};
  const itensDoMenu = [
    {label: "Renomear", onClick: () => setUltimo("Renomear")},
    {label: "Compartilhar", onClick: () => setUltimo("Compartilhar")},
    "separator",
    {kind: "radiogroup", label: "Ordenar por", value: ordem, onValueChange: setOrdem,
      items: [{value: "data", label: "Data"}, {value: "nome", label: "Nome"}]},
    {kind: "submenu", label: "Mover para", items: [{label: "Arquivo", onClick: () => setUltimo("Arquivo")},
      {label: "Lixeira", onClick: () => setUltimo("Lixeira")}]},
    {label: "Excluir", destructive: true, onClick: () => setUltimo("Excluir")},
  ];
  return (
    <Bloco t={t} n="0.32b" titulo="As nove peças novas do nativo"
      criterio={"1) Accordion: um aberto de cada vez; a seta gira; o realce do dedo é em cápsula. "
        + "2) A lista dentro do ScrollShadow: no topo, só o fio de baixo; no meio, os dois; no fim, só o de cima. "
        + "3) SkeletonGroup: as três caixas pulsam JUNTAS; \"Carregou\" troca pelo texto. "
        + "4) A onda do toque nasce no dedo e não pisca no canto no primeiro toque. "
        + "5) O Slider arrasta as duas alças; o código abre o teclado de números. "
        + "6) Etiquetas: o X e a etiqueta são dois alvos para o leitor de tela. "
        + "7) O menu e o popover abrem perto do botão, fora da barra de status, e fecham ao tocar fora."}>
      <Accordion value={abertos} onValueChange={setAbertos} items={[
        {id: "a", title: "Como instalo?", content: "Instale os pacotes e ponha o AureaProvider na raiz do app."},
        {id: "b", title: "Funciona no tema escuro?", content: "Sim: as cores vêm do tema."},
        {id: "c", title: "Item desligado", content: "—", disabled: true},
      ]} />
      <ScrollShadow>
        <ScrollView style={{height: 120}} nestedScrollEnabled>
          {Array.from({length: 12}, (_, i) => <AText key={i}>{`Linha ${i + 1} da lista que rola`}</AText>)}
        </ScrollView>
      </ScrollShadow>
      <SkeletonGroup loading={carregando}>
        <View style={{gap: 8}}>
          <Skeleton height={16} width="70%"><AText>O título chegou.</AText></Skeleton>
          <Skeleton height={16}><AText>A primeira linha do texto.</AText></Skeleton>
          <Skeleton height={16} width="40%"><AText>Fim.</AText></Skeleton>
        </View>
      </SkeletonGroup>
      <Button size="sm" onPress={() => setCarregando((c) => !c)}>{carregando ? "Carregou" : "Carregar de novo"}</Button>
      <PressableFeedback onPress={() => setUltimo("Cartão")} accessibilityLabel="Cartão que responde ao toque"
        style={{borderRadius: 22, padding: 16, backgroundColor: t.color.card}}>
        <PressableFeedback.Highlight />
        <PressableFeedback.Ripple />
        <AText weight={600}>Toque aqui: encolhe um pouco, acende e faz a onda</AText>
      </PressableFeedback>
      <Slider label="Preço" value={faixa} onValueChange={setFaixa} min={0} max={100} step={5}
        thumbLabels={["Mínimo", "Máximo"]} />
      <OTPField label="Código" length={6} value={codigo} onValueChange={setCodigo} />
      <TagGroup label="Assuntos" selectionMode="multiple" items={tags} selectedKeys={escolhidas}
        onSelectionChange={setEscolhidas} onRemove={(ids) => setTags((xs) => xs.filter((x) => !ids.includes(x.id)))} />
      <View style={fila}>
        <DropdownMenu label="Ações do arquivo" trigger={<Button>Menu</Button>} items={itensDoMenu} />
        <Popover trigger={<Button>Popover</Button>} title="Por que 849?" arrow>
          <AText>Execuções nos últimos 30 dias, contando as que falharam.</AText>
        </Popover>
      </View>
      <AText size="sm" tone="muted">{`Último toque: ${ultimo} · ordem: ${ordem}`}</AText>
    </Bloco>
  );
}

function BlocoLoteN({t}) {
  const [toques, setToques] = React.useState(0);
  const [escolha, setEscolha] = React.useState("revisao");
  const caixas = [["Próxima revisão", "1.240 km", "brand"], ["Abastecimento", "há 3 dias", "success"],
    ["Km anotado", "hoje", "info"], ["Consumo", "27,8 km/L", "warning"]];
  return (
    <Bloco t={t} n="0.29" titulo="Lote N: o cartão contrast e o traço no topo"
      criterio={"1) No tema claro, o cartão da moto é escuro, sem linha em volta; no escuro (\"trocar "
        + "tema\"), tem o contorno amarelo fino. 2) Dentro dele, o texto é branco, o destaque é amarelo e "
        + "o selo verde se lê, nos dois temas. 3) Tocar no cartão da moto soma 1 no contador. 4) O traço "
        + "de cada caixa acompanha o canto redondo: não passa para fora do cartão, não deixa vão nos "
        + "cantos, e a borda cinza continua nos lados. 5) No tema claro, abrir o Select de dentro do "
        + "cartão escuro: a lista sobe CLARA, com a letra escura."}>
      <Card variant="contrast" onPress={() => setToques((n) => n + 1)} accessibilityLabel="Abrir o painel da CB 500X">
        <View style={{gap: 4}}>
          <Cluster justify="between">
            <AText size="xs" weight={700} tone="link">VEÍCULO PRINCIPAL</AText>
            <Badge size="xs" tone="success">TUDO EM DIA</Badge>
          </Cluster>
          <AText size="xl" weight={700}>CB 500X</AText>
          <AText size="xs" weight={600} tone="link">2023 · Honda</AText>
          <View style={{flexDirection: "row", alignItems: "baseline", gap: 4}}>
            <AText size="3xl" weight={700} tone="link">18.420</AText>
            <AText size="xs" tone="muted">km</AText>
          </View>
        </View>
      </Card>
      <AText size="sm" tone="muted">{`Toques no cartão da moto: ${toques}`}</AText>
      <Grid minColumnWidth={150}>
        {caixas.map(([nome, valor, tom]) => (
          <Card key={nome} accessible accent={tom}>
            <AText size="xs" tone="muted">{nome}</AText>
            <AText size="lg" weight={700}>{valor}</AText>
          </Card>
        ))}
      </Grid>
      <Card variant="contrast">
        <View style={{gap: 8}}>
          <AText tone="muted">Select dentro do cartão escuro</AText>
          <Select items={[{value: "revisao", label: "Revisão"}, {value: "abastecimento", label: "Abastecimento"}]}
            value={escolha} onValueChange={setEscolha} />
        </View>
      </Card>
    </Bloco>
  );
}

function BlocoLoteL({t}) {
  const cats = [["red", "Editorial"], ["orange", "Marketing"], ["green", "Finanças"], ["teal", "Pesquisa"],
    ["cyan", "Suporte"], ["blue", "Engenharia"], ["violet", "Design"], ["pink", "Pessoas"]];
  const fila = {flexDirection: "row", flexWrap: "wrap", gap: 8};
  return (
    <Bloco t={t} n="0.26" titulo="Lote L: as cores de categoria e o KPI com direção"
      criterio={"1) As oito cores de cada linha se distinguem umas das outras, nos dois temas (use "
        + "\"trocar tema\"). 2) Cada KPI tem a seta: para cima verde, para baixo vermelha, o traço "
        + "cinza; o \"Custo\" sobe em VERMELHO. 3) No \"Assinantes\", o texto quebra em duas linhas "
        + "e o traço fica na linha de cima. 4) Com o TalkBack, o \"Receita\" é lido de uma vez: "
        + "\"Receita, R$ 12.400, Alta, +8% no mês\". 5) No cartão de baixo, os dois números ficam "
        + "sem caixa própria."}>
      {["soft", "solid", "outline"].map((e) => (
        <View key={e} style={fila}>{cats.map(([c, n]) => <Badge key={c} tone={c} emphasis={e} fit="content">{n}</Badge>)}</View>
      ))}
      <View style={{flexDirection: "row", gap: 10}}>
        <View style={{flex: 1}}><KPI label="Receita" value="R$ 12.400" trend="+8% no mês" direction="up" directionLabel="Alta" /></View>
        <View style={{flex: 1}}><KPI label="Custo" value="R$ 3.200" trend="+12% no mês" direction="up" tone="danger" directionLabel="Alta" /></View>
      </View>
      <View style={{flexDirection: "row", gap: 10}}>
        <View style={{flex: 1}}><KPI label="Pedidos" value="1.284" trend="−3% no mês" direction="down" directionLabel="Baixa" /></View>
        <View style={{flex: 1}}><KPI label="Assinantes" value="148" trend="igual ao mês passado" direction="flat" directionLabel="Estável" /></View>
      </View>
      <Card>
        <View style={{flexDirection: "row", gap: 10}}>
          <View style={{flex: 1}}><KPI variant="plain" label="Execuções" value="1.284" trend="+12%" direction="up" directionLabel="Alta" /></View>
          <View style={{flex: 1}}><KPI variant="plain" label="Latência" value="1,8 s" trend="−4%" direction="down" tone="success" directionLabel="Baixa" /></View>
        </View>
      </Card>
    </Bloco>
  );
}

function BlocoLoteJ({t}) {
  const [plano, setPlano] = React.useState("pro");
  const planos = [
    {id: "gratis", nome: "Grátis", desc: "1 veículo", preco: "R$ 0"},
    {id: "pro", nome: "Pro", desc: "Até 5 veículos", preco: "R$ 9,90 por mês"},
    {id: "frota", nome: "Frota", desc: "Veículos sem limite", preco: "R$ 29,90 por mês"},
  ];
  return (
    <Bloco t={t} n="0.21" titulo="Lote J: o cartão de escolha (os Planos)"
      criterio={"1) Toque em qualquer ponto de um cartão (no preço, no canto): ele fica escolhido, "
        + "com a borda amarela. 2) A bolinha fica na linha do nome do plano, e não no meio do cartão. "
        + "3) Com o TalkBack ligado, cada cartão é lido como opção (\"botão de opção\"), com o nome, "
        + "o preço e se está marcado — nunca só \"botão\"."}>
      <RadioGroup label="Plano" variant="card" value={plano} onValueChange={setPlano}>
        {planos.map((p) => (
          <RadioGroup.Item key={p.id} value={p.id} label={p.nome} description={p.desc}
            accessibilityLabel={`${p.nome}, ${p.preco}`}>
            <Text style={{color: t.color.foreground, fontSize: t.size.textLg}}>{p.preco}</Text>
          </RadioGroup.Item>
        ))}
      </RadioGroup>
    </Bloco>
  );
}

// 0.20.0 (06/10/2026): o LOTE I, o grupo 1 da fila. Três perguntas que só o aparelho responde:
//   A5  · o segmentado não quebra o rótulo e, com `fullWidth`, ocupa a linha (o Yoga disse que sim);
//   C9  · com `panel="plain"`, o cartão de dentro do `Tabs` alinha com o de fora;
//   R-23 · a foto da galeria traz a data em que foi TIRADA (`exif`), e a galeria escolhe várias.
// O canto contínuo (HER-01) só o iPhone desenha: no Android, nada pode mudar.
function BlocoLoteI({t}) {
  const per = ["Semana", "Mês", "Ano", "Tudo"].map((l) => ({value: l, label: l}));
  const km = ["3.000 km", "6.000 km", "Outro"].map((l) => ({value: l, label: l}));
  const [p, setP] = React.useState("Mês");
  const [k, setK] = React.useState("3.000 km");
  const [aba, setAba] = React.useState("r");
  const [fotos, setFotos] = React.useState([]);
  const cartao = (titulo) => <Card><Text style={{color: t.color.foreground}}>{titulo}</Text></Card>;
  const conteudo = <Stack gap="sm">{cartao("Dentro do Tabs")}</Stack>;
  return (
    <Bloco t={t} n="0.20" titulo="Lote I: o segmentado, o painel do Tabs e a data da foto"
      criterio={"1) Os dois segmentados de cima: nenhum rótulo em duas linhas. 2) Os dois de baixo "
        + "(fullWidth) ocupam a linha inteira, sem quebrar. 3) O cartão \"Dentro do Tabs\" começa e "
        + "termina na mesma linha do cartão \"Fora do Tabs\". 4) Toque no + da foto, escolha DUAS "
        + "fotos de uma vez na galeria, uma tirada pelo celular e uma recebida por um aplicativo de mensagens: a do "
        + "celular mostra a data e a hora em que foi tirada; a do aplicativo, \"sem data\"."}>
      <SegmentedControl items={per} value={p} onValueChange={setP} label="Período" />
      <SegmentedControl items={km} value={k} onValueChange={setK} label="Troca a cada" />
      <SegmentedControl items={per} value={p} onValueChange={setP} label="Período" fullWidth />
      <SegmentedControl items={km} value={k} onValueChange={setK} label="Troca a cada" fullWidth />
      {cartao("Fora do Tabs")}
      <Tabs value={aba} onValueChange={setAba} variant="secondary" panel="plain" label="Painel"
        tabs={[{id: "r", label: "Resumo", content: conteudo}, {id: "h", label: "Histórico", content: conteudo}]} />
      <PhotoInput source="library" max={3} exif value={fotos} onValueChange={setFotos} />
      {fotos.map((f, n) => (
        <Text key={f.uri} style={{color: t.color.foreground}}>
          {`Foto ${n + 1}: ${f.takenAt ? f.takenAt.toLocaleString("pt-BR") : "sem data"}`}
        </Text>
      ))}
    </Bloco>
  );
}

// 0.19.1 (04/10/2026): a CÁPSULA QUE SAÍA QUADRADA NO ANDROID. O Victor viu, no app e no bloco 0.17
// daqui, o circle-bold e o capsule com o canto reto, e o pill e o expand redondos. A caixa amarela
// só virava caixa nativa ao ganhar a cor, e nessa hora o raio não chegava (react-native#52415). Os
// CINCO indicadores que pintam essa caixa estão aqui, e não só os dois que ele viu: circle,
// circle-raised e circle-outline têm o mesmo defeito, e nunca tinham passado pelo aparelho.
// Fica no TOPO da lista, para ser o primeiro a aparecer.
function BlocoCapsulaAndroid({t}) {
  return (
    <Bloco t={t} n="0.19.1" titulo="No Android, o escolhido é REDONDO em todas as cinco barras?"
      criterio={"Em cada uma das cinco: 1) Toque em cada aba, uma de cada vez. 2) O fundo do escolhido "
        + "(amarelo, apagado ou com sombra) e o contorno do circle-outline são REDONDOS: cápsula no "
        + "capsule, disco no circle-bold, círculo nos outros três — nunca um quadrado. 3) Volte à "
        + "primeira aba e confira de novo."}>
      {["capsule", "circle-bold", "circle", "circle-raised", "circle-outline"].map((ind) => <PalcoDaBarra key={ind} t={t} indicator={ind} />)}
    </Bloco>
  );
}

function BlocoGradePorNome({t}) {
  // AN-08 (03/10/2026): a largura mínima da coluna por nome, os mesmos quatro da web.
  return (
    <Bloco t={t} n="AN-08" titulo="A grade por nome: xs dá duas colunas no telefone em pé, lg dá uma?"
      criterio={"1) A de cima (xs, 128): DUAS colunas com o telefone em pé. 2) A de baixo (lg, 320): UMA "
        + "coluna em pé. 3) Deitado, as duas ganham colunas. As colunas de cada linha têm a mesma largura."}>
      {["xs", "lg"].map((nome) => (
        <Grid key={nome} minColumnWidth={nome}>
          {["Um", "Dois", "Três", "Quatro"].map((x) => <Card key={x}><Paragraph>{`${nome} · ${x}`}</Paragraph></Card>)}
        </Grid>
      ))}
    </Bloco>
  );
}

function BlocoConversas({t}) {
  // AN-04 (03/10/2026): a foto no começo da linha e os sinais antes do valor.
  return (
    <Bloco t={t} n="AN-04" titulo="A lista de conversas: foto no começo, alfinete e sino cortado antes do número?"
      criterio={"1) Cada linha começa por uma foto redonda (a primeira com imagem, a segunda com as letras "
        + "DT), no lugar do ícone. 2) Antes do 3, um alfinete pequeno e apagado; na segunda, um sino "
        + "cortado. 3) Com o leitor de tela, a primeira linha diz \"Ana, Até amanhã, Fixada, 3\"."}>
      <Card>
        <NavList items={[
          {id: "ana", label: "Ana", description: "Até amanhã", avatar: {source: FOTO_A, fallback: "AN"},
            indicators: [{icon: "push-pin", label: "Fixada"}], value: "3", onPress: () => {}},
          {id: "time", label: "Time de design", description: "Bia: o deck novo subiu", avatar: {fallback: "DT"},
            indicators: [{icon: "bell-slash", label: "Silenciada"}], onPress: () => {}},
        ]} />
      </Card>
    </Bloco>
  );
}

function BlocoProgresso({t}) {
  // AN-07 (03/10/2026): sem total, a barra CORRE; o apoio no alto à direita; a cor de pausado e de falha.
  const [total, setTotal] = React.useState(false);
  return (
    <Bloco t={t} n="AN-07" titulo="A barra sem total corre, de fora a fora?"
      criterio={"1) A primeira barra: um pedaço amarelo entra pela esquerda e sai pela direita, sem parar. "
        + "Com \"Reduzir movimento\" (iPhone) ou \"Remover animações\" (Android) ligado, ela fica cheia "
        + "e apagada, PARADA. 2) Toque em \"Chegou o total\": ela para de correr e mostra 30%. 3) O texto "
        + "de apoio fica em cima, à direita, menor e apagado. 4) As cores: cinza (pausado), verde, laranja "
        + "e vermelho (falhou)."}>
      <Progress value={total ? 30 : undefined} label="Contando arquivos" detail={total ? "30 de 100" : "1.204 arquivos"} />
      <Button size="sm" appearance="outline" onPress={() => setTotal((x) => !x)}>
        {total ? "Voltar a contar" : "Chegou o total"}
      </Button>
      <Progress value={40} label="Pausado" tone="neutral" detail="Pausado" />
      <Progress value={100} label="Pronto" tone="success" detail="Pronto" />
      <Progress value={72} label="Disco" tone="warning" detail="72% cheio" />
      <Progress value={58} label="Envio" tone="danger" detail="Falhou em 58%" />
    </Bloco>
  );
}

function BlocosLoteF({t}) {
  const [aba, setAba] = React.useState("geral");
  const [item, setItem] = React.useState(null);
  const [qtd, setQtd] = React.useState(42);
  const [entrega, setEntrega] = React.useState("normal");
  return (
    <>
      <Bloco t={t} n="LF-12" titulo="As abas sublinhadas: fio fino embaixo da fila, fio amarelo embaixo da aberta?"
        criterio={"Sem cápsula atrás das abas. Uma linha fina, cinza, embaixo da fila inteira. Embaixo da "
          + "aba aberta, o fio AMARELO curto, o mesmo do SegmentedControl. Toque em outra aba: o fio "
          + "vai junto. A altura da fila é a mesma da cápsula do bloco de cima."}>
        <Tabs variant="secondary" value={aba} onValueChange={setAba} tabs={[
          {id: "geral", label: "Geral", content: <Paragraph>Conteúdo da aba Geral.</Paragraph>},
          {id: "aparencia", label: "Aparência", content: <Paragraph>Conteúdo da aba Aparência.</Paragraph>},
          {id: "avisos", label: "Avisos", content: <Paragraph>Conteúdo da aba Avisos.</Paragraph>},
        ]} />
      </Bloco>
      <Bloco t={t} n="LF-14" titulo="O item do Combobox mostra a segunda linha, menor e apagada?"
        criterio={"Abra a lista. \"Açúcar cristal\" tem, embaixo, \"Pacote de 1 kg\" em letra MENOR "
          + "e cinza. \"Açúcar mascavo\" não tem segunda linha, e a linha dele é mais baixa."}>
        <Field label="Item">
          <Combobox value={item} onValueChange={setItem} placeholder="Buscar item" items={[
            {value: "1", label: "Açúcar cristal", description: "Pacote de 1 kg"},
            {value: "2", label: "Açúcar mascavo"},
            {value: "3", label: "Açúcar refinado", description: "Caixa com 12 pacotes"},
          ]} />
        </Field>
      </Bloco>
      <Bloco t={t} n="LF-16" titulo="O NumberField grande (display): número de título, botões grandes?"
        criterio={"O número tem letra de TÍTULO (30, seminegrito), maior que o do lg logo abaixo. Os "
          + "botões − e + são do tamanho do lg. Toque em + e −: o número muda e continua centrado."}>
        <NumberField size="display" value={qtd} onValueChange={setQtd} min={0} label="Quantidade" />
        <NumberField size="lg" value={qtd} onValueChange={setQtd} min={0} label="Quantidade, lg" />
      </Bloco>
      <Bloco t={t} n="LF-19" titulo="O ícone da opção: antes do texto, 24, cheio na escolhida?"
        criterio={"Cada opção tem o ícone À ESQUERDA do texto. Na escolhida o ícone é CHEIO; nas outras, "
          + "vazado. A descrição (\"Em 5 a 7 dias úteis\") é MENOR que o rótulo (\"Normal\") — antes "
          + "saíam do mesmo tamanho. Toque em outra linha: a marca e o ícone cheio mudam juntos."}>
        <Card>
          <RadioGroup label="Forma de entrega, com ícone" value={entrega} onValueChange={setEntrega}>
            <RadioGroup.Item value="normal" icon="truck" label="Normal" description="Em 5 a 7 dias úteis" />
            <Separator />
            <RadioGroup.Item value="retirar" icon="storefront" label="Retirar na loja" description="No mesmo dia" />
          </RadioGroup>
        </Card>
      </Bloco>
    </>
  );
}

function Blocos0121({t}) {
  const [ano, setAno] = React.useState(undefined);
  const [anoBusca, setAnoBusca] = React.useState(null);
  const [folha, setFolha] = React.useState(false);
  return (
    <>
      <Bloco t={t} n="E9" titulo="O botão-texto encosta na margem?"
        criterio={"A borda esquerda de \"Escolher pela marca\" e de \"Não encontrei\" fica na MESMA "
          + "linha da borda esquerda do rótulo \"Placa\". O toque continua fácil (44 de altura)."}>
        <Stack align="start">
          <Field label="Placa"><Input placeholder="ABC1D23" /></Field>
          <LinkButton tone="brand">Escolher pela marca</LinkButton>
          <LinkButton>Não encontrei. Cadastrar à mão</LinkButton>
        </Stack>
      </Bloco>
      <Bloco t={t} n="E10" titulo="O fim da lista fica ACIMA dos botões do sistema?"
        criterio={"Teste com a navegação de 3 botões E com a de gestos. Role cada lista até o 1977: ele "
          + "fica inteiro acima da barra do sistema e dá para tocar. O fundo da folha pode ir até a borda."}>
        {/* O nome vem do `Field`: o `Select` não tem `label` (o `conferir-props.mjs` reprovava). */}
        <Field label="Ano (Select)">
          <Select placeholder="Escolha o ano" items={CINQUENTA} value={ano} onValueChange={setAno} />
        </Field>
        <Combobox placeholder="Ano (Combobox)" items={CINQUENTA} value={anoBusca} onValueChange={setAnoBusca} />
        <Button onPress={() => setFolha(true)}>Abrir a folha de baixo (BottomSheet)</Button>
        <BottomSheet open={folha} onClose={() => setFolha(false)} title="Filtros">
          {CINQUENTA.slice(0, 12).map((it) => <Text key={it.value} style={{color: t.color.foreground}}>{it.label}</Text>)}
        </BottomSheet>
      </Bloco>
      <Bloco t={t} n="E11" titulo="As duas colunas ocupam a largura toda?"
        criterio={"Grade com mínimo de 150 e quatro cartões: duas colunas IGUAIS, e a da direita encosta "
          + "na borda direita do cartão deste bloco — sem faixa vazia. \"Abastecimento\" cabe inteiro, "
          + "sem quebrar no meio da palavra."}>
        <Grid minColumnWidth={150}>
          {["Abastecimento", "Manutenção", "Seguro", "Multas"].map((n) => (
            <Card key={n}><Text style={{color: t.color.foreground, fontSize: t.size.textSm}}>{n}</Text></Card>
          ))}
        </Grid>
      </Bloco>
    </>
  );
}

// A AUDITORIA DA CODEX (o candidato da revalidação da 0.115.0, 12/12/2026): as duas peças do nativo que mudaram desde
// a 0.113.0 e que só o aparelho mostra. A barra do `Stepper` (lote C, na 0.115.0) desce para uma linha só dela no
// celular; o foco novo do `DatePicker` é SÓ do navegador — no Android o toque abre o diálogo do sistema, como antes.
function BlocoAuditoria0115({t}) {
  const [data, setData] = React.useState(undefined);
  return (
    <>
      <Bloco t={t} n="A1" titulo="A barra de etapas fica numa linha só dela?"
        criterio={"Em cima, \"Cadastro\" à esquerda e \"2 de 3\" à direita; embaixo, a barra em TRÊS partes, "
          + "da largura toda, com a primeira verde. Nada cortado, nada saindo da tela."}>
        <Stepper variant="bar" label="Etapas do cadastro" leading="Cadastro" trailing="2 de 3"
          items={[{label: "Dados", state: "done"}, {label: "Foto", state: "active"}, {label: "Revisar"}]} />
      </Bloco>
      <Bloco t={t} n="A2" titulo="A data abre o calendário do Android?"
        criterio={"Toque no campo: abre o calendário do PRÓPRIO Android. Escolha um dia e confirme: o campo "
          + "mostra a data. Cancele uma vez: o campo NÃO muda. (A borda de foco nova é só do navegador.)"}>
        <Field label="Lembrar em">
          <DatePicker value={data} onValueChange={setData} icon={null} />
        </Field>
      </Bloco>
    </>
  );
}

function Bloco({t, n, titulo, criterio, children}) {
  const s = estilos(t);
  return (
    <View style={s.cartao}>
      <Text style={s.h2}>{n}. {titulo}</Text>
      <Text style={s.criterio}>{criterio}</Text>
      <View style={{gap: t.size.space2}}>{children}</View>
    </View>
  );
}

function Glifo({t, nome, Comp, prova}) {
  return (
    <View style={{alignItems: "center", gap: 4, flex: 1}}>
      <Comp size={t.size.iconXl} color={t.color.foreground} />
      <Text style={{color: t.color.mutedForeground, fontSize: t.size.textXs,
                    fontFamily: t.font.code[400], textAlign: "center"}}>{nome}</Text>
      <Text style={{color: t.color.subtleForeground, fontSize: t.size.textXs,
                    textAlign: "center"}}>{prova}</Text>
    </View>
  );
}

function Amostra({t, cor, nome, esperado}) {
  return (
    <View style={{alignItems: "center", gap: 4}}>
      <View style={{width: 56, height: 56, backgroundColor: cor,
                    borderRadius: t.size.radiusMd, borderWidth: 1, borderColor: t.color.border}} />
      <Text style={{color: t.color.mutedForeground, fontSize: t.size.textXs}}>{nome}</Text>
      <Text style={{color: t.color.subtleForeground, fontSize: t.size.textXs,
                    fontFamily: t.font.code[400]}}>{esperado ?? cor}</Text>
    </View>
  );
}

function Botao({t, onPress, rotulo}) {
  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => ({
        minHeight: 48,              // o alvo de toque que o plano do consumidor exige
        paddingHorizontal: t.size.space4,
        justifyContent: "center",
        borderRadius: t.size.radiusControl,
        backgroundColor: pressed ? t.color.primaryActive : t.color.primary,
      })}>
      <Text style={{color: t.color.primaryForeground, fontFamily: t.font.ui[600],
                    fontSize: t.size.textSm}}>
        {rotulo}
      </Text>
    </Pressable>
  );
}

// `StyleSheet.create` a cada render é de propósito: é EXATAMENTE o que a ADR-0037 escolheu como
// motor, e se isso custar caro é este app que tem de mostrar. Esconder o custo atrás de um cache
// seria medir outra coisa.
const estilos = (t) => StyleSheet.create({
  fundo: {flex: 1, backgroundColor: t.color.background},
  conteudo: {padding: t.size.space4, gap: t.size.space4, paddingBottom: t.size.space16},
  h1: {color: t.color.foreground, fontSize: t.size.text2xl, fontFamily: t.font.ui[700]},
  // A faixa que o `onLayout` mede no smoke do `Screen`. Amarelo da marca de propósito: ela tem de
  // ser inconfundível quando some (ou não) sob a barra de status.
  faixa: {height: 10, borderRadius: t.size.radiusControl, backgroundColor: t.color.primary},
  legenda: {color: t.color.mutedForeground, fontSize: t.size.textSm, fontFamily: t.font.code[400]},
  barra: {flexDirection: "row", flexWrap: "wrap", gap: t.size.space2},
  cartao: {
    backgroundColor: t.color.card,
    borderRadius: t.size.radiusCard,          // 22px, a identidade intocável
    padding: t.size.cardPad,                  // muda com a densidade
    gap: t.size.space3,
    borderWidth: t.size.borderWidth,
    borderColor: t.color.border,
    boxShadow: [t.shadow.shadowMd],           // RN 0.76+, 1:1 com o CSS (Etapa 2)
  },
  h2: {color: t.color.foreground, fontSize: t.size.textLg, fontFamily: t.font.ui[600]},
  criterio: {color: t.color.mutedForeground, fontSize: t.size.textSm,
             lineHeight: t.size.textSm * t.size.leadingNormal},
  nota: {color: t.color.subtleForeground, fontSize: t.size.textXs,
         lineHeight: t.size.textXs * t.size.leadingNormal},
  // `warningForeground` e `warningBg` existem nos dois temas — conferido no alvo de tokens.
  alerta: {color: t.color.warningForeground,
           backgroundColor: t.color.warningBg,
           borderRadius: t.size.radiusMd, padding: t.size.space2,
           fontSize: t.size.textXs, lineHeight: t.size.textXs * t.size.leadingNormal},
  icones: {flexDirection: "row", alignItems: "center", gap: t.size.space4},
  amostras: {flexDirection: "row", gap: t.size.space3, flexWrap: "wrap"},
  linha: {flexDirection: "row", alignItems: "center", gap: t.size.space2,
          minHeight: t.size.rowH, borderBottomWidth: t.size.borderWidth,
          borderBottomColor: t.color.border},
  // A leitura das SONDAS do modo `lote7`. Monoespaçada de propósito: são valores medidos, e
  // valor medido alinhado em coluna se confere de relance — que é o que se faz com oito linhas.
  mono: {color: t.color.foreground, fontSize: t.size.textSm, fontFamily: t.font.code[400]},
  rodape: {color: t.color.subtleForeground, fontSize: t.size.textXs, textAlign: "center"},
});
