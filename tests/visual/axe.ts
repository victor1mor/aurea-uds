import {createRequire} from "node:module";

// O ARQUIVO DO AXE QUE AS PROVAS INJETAM NA PÁGINA (17/12/2026). Era um caminho escrito à mão, com a versão dentro
// (`node_modules/.pnpm/axe-core@4.10.2/...`), em três provas — e o jest-axe 11 trouxe o axe-core 4.12.1: a pasta
// mudou de nome e as varreduras reprovaram com ENOENT na CI. Agora o caminho sai do Node, pelo mesmo axe-core que o
// jest-axe instala: as provas de navegador e as de unidade usam sempre a mesma versão das regras.
const doJestAxe = createRequire(createRequire(import.meta.url).resolve("jest-axe"));
export const caminhoDoAxe = doJestAxe.resolve("axe-core/axe.min.js");
