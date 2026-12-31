import {defineConfig, type Plugin} from "vite";
import react from "@vitejs/plugin-react";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
// AUR-016: com `AUREA_SITE_PACOTES`, a Aurea vem do pacote instalado; sem ela, do checkout, como sempre.
import {aureaInstalada} from "../../scripts/aurea-instalada.mjs";
import {licencasDoSite} from "../../scripts/licencas-do-site.mjs";

// A PARTE VIVA COM OS MOTORES (21/10/2026) — `assets/live-motores.js`, carregado SÓ nas páginas cujo exemplo usa motor
// pesado (os gráficos, o editor, a grade, o mapa, o QR: `content/_starters-motores.mjs`). As mesmas regras do
// `vite.config.ts`: nome FIXO (o gerador escreve `<script src="./assets/live-motores.js">`), IIFE clássico (o site abre
// direto do disco, e `file://` bloqueia `type="module"`), e `emptyOutDir: false`.
// O ELK SÓ NA PÁGINA QUE ARRUMA UM MAPA (14/12/2026, a reauditoria, AUR-008): o `import()` do `elk.bundled.js` que o mapa
// faz cai em `live/elk-sob-demanda.ts`, que carrega o arquivo do `elkjs` por `<script>` na primeira vez que um mapa arruma
// — o porquê está lá. Este plugin põe o arquivo, sem mudança, em `assets/elk.bundled.js`: o do `elkjs` que o
// `@aurea-uds/react` usa (o mesmo que ia dentro deste pacote), lido do lugar de sempre das dependências de fora.
const ELK = createRequire(fileURLToPath(new URL("../../packages/react/package.json", import.meta.url))).resolve("elkjs/lib/elk.bundled.js");
const elkAoLado = (): Plugin => ({
  name: "aurea-elk-ao-lado",
  generateBundle() { this.emitFile({type: "asset", fileName: "elk.bundled.js", source: readFileSync(ELK)}); },
});

export default defineConfig({
  plugins: [aureaInstalada(), react(), elkAoLado(), licencasDoSite("live-motores", {extras: [ELK]})],
  resolve: {alias: [{find: /^elkjs\/lib\/elk\.bundled\.js$/, replacement: fileURLToPath(new URL("./live/elk-sob-demanda.ts", import.meta.url))}]},
  base: "./",
  build: {
    // Medido em 21/10/2026: 3,78 MB cru, 1,16 MB em gzip. É o preço dos cinco motores, e só nas páginas deles.
    chunkSizeWarningLimit: 3900,
    outDir: "assets",
    emptyOutDir: false,
    rollupOptions: {
      input: "live/motores.tsx",
      output: {
        format: "iife",
        name: "AureaCatalogLiveMotores",
        entryFileNames: "live-motores.js",
        assetFileNames: "live-motores-[name][extname]",
      },
    },
  },
});
