"use client";
// A MESMA lista desenhada no cliente: é a régua da página `/campo` (item 8b).
import {Campos} from "../campo/campos";

export default function Page() {
  return <main id="campo"><h1>Aurea — Field numa página de cliente</h1><section id="lista"><Campos/></section></main>;
}
