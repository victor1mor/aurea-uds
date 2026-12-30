// PADRÃO do arquivo de PATTERN — ver o cabeçalho de `Button.mjs`.
//
// Parte da cobertura do `G-COMP-01`: 77 dos 90 componentes tinham ZERO composição resolvida,
// contra cobertura total em duas das referências. O alvo é nenhum componente em zero.
//
// A casca é uma JANELA (a do motor, desde 15/10/2026): `open` e `query` são do consumidor, e o `onClose` é quem fecha.
// Os três exemplos abrem por um botão. Aqui já se desenhou a paleta com `open` fixo, dentro de uma moldura com
// `transform` que a segurava; quando ela virou janela solta da página, a moldura deixou de segurar e a caixa do exemplo
// ficou vazia. Na 0.43.0 (25/10/2026) as caixas dos padrões começaram a acender, e as três páginas passaram a abrir
// cobertas, sem saída. Exemplo de janela nunca nasce aberto.
//
// `.menu`/`.menu-item` como filhos: a lista de resultados ainda não é componente da Aurea (é o
// mesmo achado A8 do link de navegação lateral). O código mostra o que o consumidor escreve hoje.
import {createElement as h, Fragment, useEffect, useState} from "react";
import * as A from "../../../../packages/react/dist/index.js";

// O que os três exemplos fazem, uma vez só. O código mostrado em cada um diz o mesmo, por extenso.
// `inicial` é o texto com que a paleta abre; `atalho` liga o Ctrl J (⌘J) — o Ctrl K já é a busca deste site.
function Paleta({rotulo, inicial = "", atalho = false}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(inicial);
  const [pagina, setPagina] = useState("Home");
  const [tema, setTema] = useState("light");
  // O que cada comando faz: muda o estado deste "app" de exemplo, nunca o tema nem o endereço do site.
  const comandos = [
    {label: "Go to Button", keys: "G B", run: () => setPagina("Button")},
    {label: "Toggle theme", keys: "T", run: () => setTema((t) => (t === "dark" ? "light" : "dark"))},
    {label: "Theme: system", run: () => setTema("system")},
    {label: "Open settings", keys: ",", run: () => setPagina("Settings")},
  ];
  const termo = query.trim().toLowerCase();
  const mostrados = comandos.filter((c) => c.label.toLowerCase().includes(termo));
  const abre = () => { setQuery(inicial); setOpen(true); };
  const fecha = () => setOpen(false);
  useEffect(() => {
    if (!atalho) return undefined;
    const tecla = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "j") return;
      e.preventDefault();
      if (e.repeat) return;
      if (open) fecha(); else abre();
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [atalho, open]);
  return h(Fragment, null,
    h(A.Stack, {align: "center"},
      h(A.Button, {kbd: atalho ? ["Ctrl", "J"] : undefined, onClick: abre}, rotulo),
      h("p", {role: "status"}, `Page: ${pagina}, theme: ${tema}`)),
    h(A.CommandPaletteShell, {open, query, onQueryChange: setQuery, onClose: fecha},
      mostrados.length
        ? h("div", {className: "menu"}, ...mostrados.map((c) =>
          h("button", {key: c.label, className: "menu-item", type: "button", onClick: () => { fecha(); c.run(); }},
            h("span", null, c.label), c.keys ? h("span", {className: "menu-item-trailing"}, h(A.Kbd, null, c.keys)) : null)))
        : h(A.EmptyState, {titleAs: "p", icon: "magnifying-glass", title: "No command matches",
          description: "Try a shorter word."})));
}

// O código de cada exemplo: o mesmo arquivo, trocando o texto de partida e o botão.
const codigo = ({inicial, botao, antes = ""}) => `const [open, setOpen] = useState(false);
const [query, setQuery] = useState("${inicial}");
const [page, setPage] = useState("Home");
const [theme, setTheme] = useState("light");
// What each command does. Swap these for your router, your theme and your settings screen.
const commands = [
  {label: "Go to Button", keys: "G B", run: () => setPage("Button")},
  {label: "Toggle theme", keys: "T", run: () => setTheme(t => t === "dark" ? "light" : "dark")},
  {label: "Theme: system", run: () => setTheme("system")},
  {label: "Open settings", keys: ",", run: () => setPage("Settings")},
];
const term = query.trim().toLowerCase();
const shown = commands.filter(c => c.label.toLowerCase().includes(term));
const openPalette = () => { setQuery("${inicial}"); setOpen(true); };
const close = () => setOpen(false);
${antes}
<Stack align="center">
  ${botao}
  <p role="status">Page: {page}, theme: {theme}</p>
</Stack>

<CommandPaletteShell open={open} query={query} onQueryChange={setQuery} onClose={close}>
  {shown.length
    ? <div className="menu">
        {shown.map(c => (
          <button key={c.label} className="menu-item" type="button" onClick={() => { close(); c.run(); }}>
            <span>{c.label}</span>{c.keys && <span className="menu-item-trailing"><Kbd>{c.keys}</Kbd></span>}
          </button>
        ))}
      </div>
    : <EmptyState titleAs="p" icon="magnifying-glass" title="No command matches" description="Try a shorter word." />}
</CommandPaletteShell>`;

const ATALHO = `
useEffect(() => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== "j") return;
    event.preventDefault();
    if (event.repeat) return;
    if (open) close();
    else openPalette();
  };
  document.addEventListener("keydown", onKeyDown);
  return () => document.removeEventListener("keydown", onKeyDown);
}, [open]);
`;

const usa = ["CommandPaletteShell", "Button", "Stack", "Kbd", "EmptyState"];

export default [
  {
    variant: "Open",
    name: "Every command on one keystroke",
    description: "The palette is the keyboard route to anything the application can do. A keyboard shortcut opens it, the field takes focus and the list narrows as you type, so the whole interaction is one gesture — never a menu you have to find first.",
    uses: usa,
    code: codigo({inicial: "", antes: ATALHO, botao: `<Button kbd={["Ctrl", "J"]} onClick={openPalette}>Open palette</Button>`}),
    render: () => h(Paleta, {rotulo: "Open palette", atalho: true}),
  },
  {
    variant: "Filtered",
    name: "Results narrowed by what was typed",
    description: "Filtering is the consumer's job, not the shell's: it holds `query` and decides what matches. Keeping it outside is what lets the same palette search components, files or an API — the shell never assumes the shape of what it is searching.",
    uses: usa,
    code: codigo({inicial: "theme", botao: `<Button onClick={openPalette}>Search for “theme”</Button>`}),
    render: () => h(Paleta, {rotulo: "Search for “theme”", inicial: "theme"}),
  },
  {
    variant: "Empty",
    name: "Nothing matched",
    description: "The one state a palette must not skip. A list that simply vanishes reads as a broken palette; EmptyState says the search ran and found nothing, which is a different fact and the one the reader needs.",
    uses: usa,
    code: codigo({inicial: "invoice", botao: `<Button onClick={openPalette}>Search for “invoice”</Button>`}),
    render: () => h(Paleta, {rotulo: "Search for “invoice”", inicial: "invoice"}),
  },
];
