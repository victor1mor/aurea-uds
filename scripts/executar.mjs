// RODAR UM PROGRAMA COM CAMINHOS QUE TÊM ESPAÇO, NO WINDOWS TAMBÉM (a revalidação da Codex da 0.115.0, 12/12/2026).
//
// No Windows o `pnpm` e o `npm` são `.cmd`, e desde a correção do CVE-2024-27980 o Node recusa rodar `.cmd` sem shell
// (EINVAL). Com `shell: true`, o `execFileSync` JUNTA os argumentos com espaço, sem aspas: um caminho como
// `C:\Problemas aurea\...` chegava ao pnpm partido em dois, e ele tentava abrir `C:\Problemas` (o `site-do-pacote.mjs`
// parou assim na cópia de auditoria). Aqui, no Windows, cada argumento com espaço ou com um caractere especial do
// `cmd.exe` vai entre aspas, e a linha inteira vai ao `execSync` — o mesmo caminho do `check-pack.mjs` e do
// `publicar.mjs`. Fora do Windows, `execFileSync` sem shell: nenhum argumento passa por interpretação.
//
// O argumento que o `cmd.exe` interpretaria MESMO entre aspas (`"`, `%`, quebra de linha) é recusado: nenhum caminho
// da Aurea tem, e recusar é melhor que adivinhar o escape.
import {execFileSync, execSync} from "node:child_process";

const WIN = process.platform === "win32";

/** Um argumento pronto para a linha do `cmd.exe`: entre aspas quando precisa. */
export function argumentoDoCmd(a) {
  const s = String(a);
  if (/["%\r\n]/.test(s)) throw new Error(`argumento que o cmd.exe interpretaria: ${JSON.stringify(s)}`);
  return s === "" || /[\s&|<>^(),;=!]/.test(s) ? `"${s}"` : s;
}

/** A linha inteira, para o `cmd.exe`. */
export const linhaDoCmd = (cmd, args) => [cmd, ...args].map(argumentoDoCmd).join(" ");

/**
 * Roda `cmd` com `args` e devolve a saída (como o `execFileSync`). No Windows, um programa que não é `.exe` (o `pnpm`,
 * o `npm`) passa pelo `cmd.exe` com os argumentos entre aspas; o próprio Node (`process.execPath`) e o `git` rodam
 * direto.
 */
export function executar(cmd, args = [], opcoes = {}) {
  const {shell: _ignorado, ...resto} = opcoes;
  if (!WIN || cmd === process.execPath || cmd === "git") return execFileSync(cmd, args, resto);
  return execSync(linhaDoCmd(cmd, args), resto);
}
