import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
// AUR-016: com `AUREA_SITE_PACOTES`, a Aurea vem do pacote instalado; sem ela, do checkout, como sempre.
import {aureaInstalada} from "../../scripts/aurea-instalada.mjs";
import {fileURLToPath} from "node:url";

// O NATIVO NO SITE (bloco 1, o 5-A — 23/10/2026; o Victor, 14:56: "Pode: o site usa o react-native-web, o
// react-native-svg e o react-native-safe-area-context para mostrar o nativo"). Duas montagens usam esta troca: a do
// desenho na montagem do site (`--ssr`, abaixo: `.nativo/ssr.mjs`, que o `build-catalog.mjs` importa) e a parte viva das
// páginas do nativo (`vite.nativo.config.ts`). A troca é a das bancadas do nativo: `react-native` vira `react-native-web`,
// e as extensões `.web.*` vêm primeiro, que é como o `react-native-svg` escolhe a versão do navegador.
const aqui = fileURLToPath(new URL(".", import.meta.url));
export const resolveDoNativo = {
  alias: [
    {find: /^react-native$/, replacement: "react-native-web"},
    {find: /^@react-native\/assets-registry\/registry$/, replacement: `${aqui}nativo/registro-de-assets.js`},
    // As três bibliotecas de aparelho do `@aurea-uds/native/system` e do `/system/file`, no navegador (ver os três arquivos).
    {find: /^@react-native-community\/datetimepicker$/, replacement: `${aqui}nativo/datetimepicker-no-navegador.mjs`},
    {find: /^expo-image-picker$/, replacement: `${aqui}nativo/expo-image-picker-no-navegador.mjs`},
    {find: /^expo-document-picker$/, replacement: `${aqui}nativo/expo-document-picker-no-navegador.mjs`},
  ],
  dedupe: ["react", "react-dom", "react-native-web", "react-native-svg", "react-native-safe-area-context"],
  extensions: [".web.mjs", ".web.js", ".web.ts", ".web.tsx", ".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json"],
};
export const defineDoNativo = {__DEV__: "false", "process.env.NODE_ENV": JSON.stringify("production"), global: "globalThis"};

export default defineConfig({
  plugins: [aureaInstalada(), react()],
  define: defineDoNativo,
  resolve: resolveDoNativo,
  // tudo dentro do arquivo: o Node não teria a troca do `react-native` para o que ficasse de fora
  ssr: {noExternal: true, target: "node"},
  build: {
    ssr: "nativo/ssr.mjs",
    outDir: ".nativo",
    emptyOutDir: true,
    rollupOptions: {output: {format: "es", entryFileNames: "ssr.mjs"}},
  },
});
