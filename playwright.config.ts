import {defineConfig, devices} from "@playwright/test";
import {FORA_DA_CI} from "./tests/visual/fora-da-ci";

// Visual regression sobre o CATÁLOGO GERADO. Era sobre `apps/docs`, que saiu na Parte D
// do PLANO-1.0 (08/08/2026): 682 KB de HTML escrito à mão, e o catálogo prova o mesmo
// com 183 páginas geradas. O render é determinístico (sem Math.random/Date/timers —
// check 25), então o gate pode ser estrito (maxDiffPixels: 0). Porta 8123 — a 8090
// está ocupada nesta máquina.
// SESSÕES EM PARALELO (05/11/2026): com o `reuseExistingServer`, uma pasta que rodava os testes enquanto outra já servia a
// 8123 testava o site DA OUTRA sem saber (medido pela sessão do site). Cada cópia de trabalho escolhe a sua com
// `AUREA_PORTA`; sem ela, a 8123 de sempre (e a da CI).
const PORT = Number(process.env.AUREA_PORTA ?? 8123);
// Os dois specs de CAPTURA. Ficam só no Chromium — o porquê está ao lado de `projects`.
const PIXEL = ["**/catalog.spec.ts", "**/matrix.spec.ts"];
// O job `provas` da CI (lote 105, 25/11/2026 — decisão do Victor, *"Sim, no Chrome primeiro"*): com `AUREA_PROVAS=1`, o
// Chromium roda TODA prova de navegador MENOS as que outro job da CI já roda (a lista abaixo, igual à do `ci.yml`). Assim
// uma spec nova entra na CI sozinha, sem ninguém lembrar de acrescentá-la. Spec que sai daqui leva o motivo no
// `tests/visual/fora-da-ci.ts`.
const NOUTRO_JOB = [
  ...PIXEL,
  "**/catalog-sweep.spec.ts",
  "**/cores-forcadas-e-movimento.spec.ts",
  "**/geometry.spec.ts",
  "**/invalido-nativo.spec.ts",
  "**/proof-client.spec.ts",
  "**/rtl.spec.ts",
];
const PROVAS = !!process.env.AUREA_PROVAS;
// A rodada SEMANAL (`.github/workflows/semanal.yml`, lote 129, 01/12/2026 — o Victor: *"fazendo ela pelo menos uma vez na
// semana"*): com `AUREA_SEMANAL=1`, TUDO de `tests/visual/` nos três navegadores, menos as provas do `fora-da-ci.ts`.
const SEMANAL = !!process.env.AUREA_SEMANAL;
// E as que ficam fora com motivo (reprovam também na máquina do Victor e esperam decisão dele).
const FORA = FORA_DA_CI.map((f) => f.titulo);
const SEM_AS_DE_FORA = (PROVAS || SEMANAL) && FORA.length ? FORA : undefined;

export default defineConfig({
  testDir: "tests/visual",
  testMatch: "**/*.spec.@(ts|tsx)",
  fullyParallel: true,
  // O servidor é um python -m http.server: uma thread só. Com muitos workers as fontes
  // (300KB de woff2 por worker) chegam tarde, a seção reflui no meio da captura e o
  // Playwright falha com "two consecutive stable screenshots" — flake do SERVIDOR, não
  // regressão. Com 2 ainda flakou; 1 worker é o preço de um gate em que se pode confiar.
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? "github" : "list",
  // `threshold: 0.02` (decisão do Victor, 09/10/2026). Sem ele, o Playwright aceita até 0,2 de
  // diferença de cor POR PIXEL (espaço YIQ, o padrão do comparador), e o `maxDiffPixels: 0` só conta
  // os pixels acima disso: a troca de paleta da 0.27.0 passou em 14 das 22 fotos — até o fundo do
  // escuro, do quase preto ao #1f1f1f —, e a regeração não as regravava. Medido com o comparador do
  // próprio Playwright: com 0 a trava reprova por ruído (3 de 5 rodadas sem mudança nenhuma, 8 a 29
  // pixels de no máximo 2 tons de cinza, limiar equivalente 0,0076); com 0,02 o ruído passa e a troca
  // de paleta reprova em todas as 14 (a menor, 2.401 pixels). Subir o número volta a cegar a trava.
  expect: {toHaveScreenshot: {maxDiffPixels: 0, threshold: 0.02}},
  // Serve a raiz do repo (não só apps/catalog) para os testes alcançarem
  // packages/core/dist e packages/fonts/dist. O catálogo fica em /apps/catalog/.
  use: {baseURL: `http://127.0.0.1:${PORT}`},
  webServer: {
    command: `python -m http.server ${PORT}`,
    url: `http://127.0.0.1:${PORT}/apps/catalog/`,
    reuseExistingServer: !process.env.CI,
  },
  // ── K1 (PLANO-1.0 Parte K): Firefox e WebKit ────────────────────────────────
  // A pergunta que o item faz é "uma biblioteca publicada que nunca abriu no Safari não sabe
  // se funciona no Safari". A pergunta é sobre FUNCIONAR, não sobre rasterizar igual.
  //
  // Por isso os dois specs de PIXEL ficam só no Chromium, e isso é decisão medida, não
  // economia. Três razões, na ordem em que pesam:
  //
  // 1. `maxDiffPixels: 0` mais motor diferente é reprovação garantida em 100% das capturas.
  //    Rasterização, hinting de fonte e sub-pixel são de cada motor — a Parte D já mediu isso
  //    dentro de UM motor: a Debian pura reprovava 45 capturas que o contêiner passava.
  // 2. Baseline por motor multiplicaria as 44 por três, e por SO por seis. Cada mudança de UI
  //    passaria a exigir seis regravações, e as `-linux` já dependem de um contêiner noutra
  //    máquina. É custo recorrente para responder a uma pergunta que ninguém fez.
  // 3. Não acrescenta informação. Se o WebKit desenhar diferente E isso importar, quem pega é
  //    a medição — `geometry`, `skin` e `catalog-sweep` leem caixa, estilo computado e rolagem
  //    lateral, que é onde uma diferença de motor vira DEFEITO em vez de virar outro pixel.
  //
  // Então: os sete specs de medição rodam nos três motores; os dois de captura, num só.
  // Se um dia a Aurea quiser pixel por motor, isso é decisão nova e cara — não é este item.
  projects: [
    {name: "chromium", testIgnore: PROVAS ? NOUTRO_JOB : undefined, grepInvert: SEM_AS_DE_FORA, use: {...devices["Desktop Chrome"]}},
    {name: "firefox", testIgnore: PIXEL, grepInvert: SEM_AS_DE_FORA, use: {...devices["Desktop Firefox"]}},
    {name: "webkit", testIgnore: PIXEL, grepInvert: SEM_AS_DE_FORA, use: {...devices["Desktop Safari"], ...(process.env.AUREA_COM_TELA ? {headless: false} : {})}},
  ],
});
