// A PORTA DE CADA NOME — de onde o exemplo importa cada peça (AUR-001, AUR-009 e AUR-010, a auditoria da Codex,
// 10/12/2026).
//
// O defeito: o gerador do site escrevia `import {…} from "@aurea-uds/react"` para TODA tag de um exemplo — o `Chart`, a
// `DataGrid` e o `QRCode` (que só saem pelas portas `/chart`, `/data-grid`, `/qrcode`), as peças do motor de gráfico (do
// `recharts`), o `View` do React Native e as peças do próprio app (`InvoiceTable`, `App`). A trava dos exemplos
// (`exemplos-compilam.mjs`) completava os imports sozinha a partir do mapa certo, e por isso o texto que o botão Copy
// entrega nunca foi compilado como está.
//
// Agora o mapa é UM só, este, e os dois lados o leem: o gerador (`build-catalog.mjs`) escreve o import pela porta que o
// pacote MONTADO exporta (o `exports` do `package.json` e o que cada porta exporta de verdade), e a trava do Copy
// (`copy-compila.mjs`) compila o texto exatamente como o site o entrega.
import {readFileSync, existsSync} from "node:fs";
import {join, dirname} from "node:path";
import {pathToFileURL} from "node:url";
import {doPacote} from "./aurea-instalada.mjs";

// As peças DO APP que um exemplo usa de propósito (o seu formulário, a sua tela, o seu roteador). No código que se copia
// elas saem num import à parte, de `./your-app`, com uma linha que diz que são do app — e não da Aurea. Peça em
// maiúscula FORA desta lista que nenhuma porta exporta é DEFEITO (o gerador para). Nome que nenhum trecho usa mais
// reprova na trava (a lista não envelhece calada).
export const PECAS_DO_APP = {
  App: "o app de quem usa", Home: "uma tela do app",
  Reports: "uma tela do app", Space: "o conteúdo do app", Balance: "um pedaço do app que pode quebrar",
  Profile: "o conteúdo de uma aba", Notifications: "o conteúdo de uma aba", Billing: "o conteúdo de uma aba",
  Summary: "o conteúdo de uma aba", Runs: "o conteúdo de uma aba", AuditLog: "o conteúdo de uma aba", Preview: "o conteúdo de uma aba",
  RetryForm: "o formulário do app, dentro do acordeão", NetworkForm: "o formulário do app, dentro do acordeão",
  RouterLink: "o link do roteador do app",
  Controls: "a peça que o exemplo de cima da página define (AureaProvider do nativo)",
};
// O caminho do import das peças do app no código copiado. Relativo de propósito: diz "um arquivo seu".
export const PORTA_DO_APP = "./your-app";
export const LINHA_DO_APP = "// Your app's own components (not part of Aurea): replace with yours.";

// Módulos DE FORA que um exemplo importa de propósito. Linha que nenhum trecho usa reprova.
export const MODULOS_DE_FORA = {
  "next-themes": "a biblioteca de tema do Next.js, na página Dark Mode",
  "expo-font": "o carregador de fontes do Expo, no Quick Start do nativo",
  "./router": "o roteador do app, na página Composition",
  "@codemirror/lang-javascript": "a língua do editor, que o app instala",
};

// As peças do React Native que o exemplo do nativo usa (`View`, `ScrollView`). A peça da Aurea com o mesmo nome
// (`Text`) ganha.
export const DO_REACT_NATIVE = ["View", "ScrollView", "FlatList", "SectionList", "Pressable", "TextInput", "StyleSheet",
  "Platform", "Dimensions", "KeyboardAvoidingView"];
export const DA_AREA_SEGURA = ["SafeAreaProvider", "SafeAreaView", "useSafeAreaInsets"];

// Os nomes de um `.d.ts`, valores e tipos, pelos três jeitos de exportar: `export interface X`, `export {X, type Y}` e
// `export * from "./z.js"` (seguido até o fim).
export function nomesDoDts(dts, vistos = new Set()) {
  if (vistos.has(dts) || !existsSync(dts)) return [];
  vistos.add(dts);
  const t = readFileSync(dts, "utf8"), out = [];
  // Só o `export` no começo da linha: o de dentro de um `namespace` (`Grid.Item`, `Sidebar.Brand`) é parte da peça.
  for (const m of t.matchAll(/^export (?:declare )?(?:const|function|class|type|interface|enum) (\w+)/gm)) out.push(m[1]);
  for (const m of t.matchAll(/^export (?:type )?\{([^}]*)\}/gm)) for (const p of m[1].split(",")) {
    const n = p.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop().trim();
    if (/^[A-Za-z_]\w*$/.test(n)) out.push(n);
  }
  for (const m of t.matchAll(/^export \* from ["'](\.[^"']+)["']/gm)) out.push(...nomesDoDts(join(dirname(dts), m[1].replace(/\.js$/, ".d.ts")), vistos));
  return out;
}

// O mapa nome → porta de um pacote, pelo `exports` dele. Os VALORES vêm do módulo montado (o que existe de verdade em
// tempo de execução); os TIPOS, do `.d.ts` da mesma porta. A porta raiz ganha quando o nome sai por mais de uma.
// Os nomes que o `.d.ts` exporta SÓ como tipo. O nativo não se importa no Node (o mapa dele sai do `.d.ts`), e por isso é o texto que diz.
function tiposDoDts(dts) {
  const t = existsSync(dts) ? readFileSync(dts, "utf8") : "";
  return [...t.matchAll(/^export (?:declare )?(?:type|interface) (\w+)/gm)].map((m) => m[1])
    .concat([...t.matchAll(/^export type \{([^}]*)\}/gm)].flatMap((m) => m[1].split(",").map((p) => p.trim().split(/\s+as\s+/).pop())))
    .concat([...t.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(",").map((p) => p.trim()).filter((p) => /^type\s/.test(p)).map((p) => p.replace(/^type\s+/, "").split(/\s+as\s+/).pop())))
    .concat([...t.matchAll(/^export \* from ["'](\.[^"']+)["']/gm)].flatMap((m) => tiposDoDts(join(dirname(dts), m[1].replace(/\.js$/, ".d.ts")))));
}
export async function portasDoPacote(raiz, pacote) {
  const pj = JSON.parse(readFileSync(doPacote(raiz, pacote, "package.json"), "utf8"));
  const out = new Map();
  out.tipos = new Set();
  for (const [sub, alvo] of Object.entries(pj.exports)) {
    const js = typeof alvo === "string" ? alvo : alvo.import;
    if (!js?.endsWith(".js") || sub.includes("*") || /worker/.test(sub)) continue;
    const espec = pj.name + sub.slice(1);
    let nomes = [];
    try { nomes = Object.keys(await import(pathToFileURL(doPacote(raiz, pacote, js)).href)); }
    catch { nomes = [...readFileSync(doPacote(raiz, pacote, js.replace(/\.js$/, ".d.ts")), "utf8").matchAll(/export (?:declare )?(?:const|function|class) (\w+)/g)].map((m) => m[1]); }
    for (const n of nomes) if (!out.has(n) || sub === ".") out.set(n, espec);
    // O que só o `.d.ts` tem é TIPO (item 36): no modelo do Vite, importá-lo sem `type` não compila.
    for (const n of nomesDoDts(doPacote(raiz, pacote, js.replace(/\.js$/, ".d.ts")))) if (!out.has(n)) { out.set(n, espec); out.tipos.add(n); }
  }
  return out;
}

// O mapa da WEB: as portas do `@aurea-uds/react` e, para o que nenhuma delas exporta, as peças do motor de gráfico (o
// `recharts`, que o app instala junto da porta `/chart`).
export async function portasDaWeb(raiz) {
  const mapa = await portasDoPacote(raiz, "react");
  const recharts = Object.keys(await import("recharts")).filter((n) => /^[A-Z]/.test(n));
  for (const n of recharts) if (!mapa.has(n)) mapa.set(n, "recharts");
  return mapa;
}

// O mapa do NATIVO: as três portas do pacote (o `/system` e o `/system/file` têm as peças com dependência própria),
// depois o React Native e a área segura.
export function portasDoNativo(raiz) {
  const mapa = new Map();
  mapa.tipos = new Set();
  const dist = doPacote(raiz, "native", "dist");
  for (const [porta, dts] of [["@aurea-uds/native", "index.d.ts"], ["@aurea-uds/native/system", "sistema.d.ts"], ["@aurea-uds/native/system/file", "arquivo.d.ts"]]) {
    for (const n of nomesDoDts(join(dist, dts))) if (!mapa.has(n)) mapa.set(n, porta);
    for (const n of tiposDoDts(join(dist, dts))) mapa.tipos.add(n);
  }
  for (const n of DO_REACT_NATIVE) if (!mapa.has(n)) mapa.set(n, "react-native");
  for (const n of DA_AREA_SEGURA) if (!mapa.has(n)) mapa.set(n, "react-native-safe-area-context");
  return mapa;
}

// As linhas de import de uma lista de nomes, agrupadas por porta, na ordem: a Aurea (a porta raiz primeiro), os de fora,
// e por último as peças do app, com a linha que diz de quem são. Nome que nenhuma porta exporta e que não é do app é
// devolvido em `faltam` — quem chama decide (o gerador para; a trava reprova).
export function linhasDeImport(nomes, mapa) {
  const porPorta = new Map(), doApp = [], faltam = [];
  for (const n of [...new Set(nomes)].sort()) {
    const p = mapa.get(n);
    if (p) (porPorta.get(p) || porPorta.set(p, []).get(p)).push(n);
    else if (n in PECAS_DO_APP) doApp.push(n);
    else faltam.push(n);
  }
  const ordem = (p) => (p.startsWith("@aurea-uds/") ? (p.split("/").length === 2 ? 0 : 1) : 2);
  const linhas = [...porPorta].sort(([a], [b]) => ordem(a) - ordem(b) || a.localeCompare(b))
    .map(([p, ns]) => `import {${ns.map((n) => (mapa.tipos?.has(n) ? `type ${n}` : n)).join(", ")}} from "${p}";`);
  if (doApp.length) linhas.push(LINHA_DO_APP, `import {${doApp.join(", ")}} from "${PORTA_DO_APP}";`);
  return {linhas, doApp, faltam};
}
