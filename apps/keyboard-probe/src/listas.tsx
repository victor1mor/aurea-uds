// O BANCO DAS LISTAS COM VIDA (o lote 140, o 1.0-G, a onda 3), com o pacote da Aurea desta branch, para a prova
// `tests/visual/lote140-listas.spec.ts` medir: o nome do Select que chega, a lista que usa a vida do menu (lote 137), a altura
// da lista que acompanha o filtro, o escolhido que sobe ao campo, o x que entra crescendo e o visto que se desenha.
// `?tema=dark&marca=ember` escolhem o tema e a marca.
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Combobox, ListBox, MultiCombobox, Select} from "@aurea-uds/react";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;

const FRUTAS = [
  {value: "apple", label: "Apple"}, {value: "banana", label: "Banana"}, {value: "cherry", label: "Cherry"},
  {value: "grape", label: "Grape"}, {value: "lemon", label: "Lemon"}, {value: "mango", label: "Mango"},
];

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AureaProvider spriteUrl={SPRITE} defaultTheme={q.get("tema") === "dark" ? "dark" : "light"}>
      <main style={{display: "grid", gap: 32, padding: 32, maxWidth: 420}}>
        <div data-teste="select"><Select aria-label="Fruit" items={FRUTAS} defaultValue="banana" /></div>
        <div data-teste="combobox"><Combobox label="Fruit to search" items={FRUTAS} placeholder="Pick a fruit" /></div>
        <div data-teste="multi"><MultiCombobox label="Fruits" items={FRUTAS} /></div>
        <div data-teste="listbox"><ListBox label="Basket" selectionMode="multiple"
          items={FRUTAS.slice(0, 4).map((f) => ({id: f.value, label: f.label}))} /></div>
      </main>
    </AureaProvider>
  </StrictMode>,
);
