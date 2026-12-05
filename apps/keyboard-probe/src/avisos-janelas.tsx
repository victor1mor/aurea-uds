// O BANCO DOS AVISOS E DAS JANELAS, COM VIDA (o lote 150, o 1.0-G, a onda 3), com o pacote da Aurea desta branch, para a
// prova `tests/visual/lote150-avisos-janelas.spec.ts`. As peças moram em `avisos-janelas-pecas.tsx` (a bancada do lote usa
// as mesmas). `?tema=dark&marca=ember` escolhem o tema e a marca.
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider} from "@aurea-uds/react";
import "@aurea-uds/core/css";
import {TodasAsPecas} from "./avisos-janelas-pecas";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AureaProvider spriteUrl={SPRITE} defaultTheme={q.get("tema") === "dark" ? "dark" : "light"}>
      <main style={{padding: 16}}><TodasAsPecas /></main>
    </AureaProvider>
  </StrictMode>,
);
