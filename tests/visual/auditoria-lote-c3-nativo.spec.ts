import {test, expect, type Page, type Locator} from "@playwright/test";

// O LOTE C3 DA AUDITORIA DA CODEX (11/12/2026): os exemplos novos das páginas do nativo (os grupos N1 a N4 das lacunas
// do catálogo), RODANDO — o `@aurea-uds/native` montado, pelo `react-native-web`. Cada exemplo é usado como num app: o
// teste toca, escolhe, segura, e confere que a tela respondeu. Na Gold e na Ember, no claro e no escuro, e sem nenhum erro
// na página.

const COMBINACOES = [
  {marca: "", tema: "light"}, {marca: "", tema: "dark"},
  {marca: "ember", tema: "light"}, {marca: "ember", tema: "dark"},
] as const;

async function abrir(p: Page, pagina: string, id: string, marca: string, tema: string): Promise<{ex: Locator; erros: string[]}> {
  const erros: string[] = [];
  p.on("pageerror", (e) => erros.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  await p.addInitScript(([m, t]) => {
    try { localStorage.setItem("aurea-theme", t); if (m) localStorage.setItem("aurea-brand", m); else localStorage.removeItem("aurea-brand"); } catch {}
  }, [marca, tema]);
  await p.goto(`/apps/catalog/${pagina}.html`, {waitUntil: "networkidle"});
  await expect(p.locator("html")).toHaveAttribute("data-theme", tema);
  if (marca) await expect(p.locator("html")).toHaveAttribute("data-brand", marca);
  await p.locator(`#${id}`).scrollIntoViewIfNeeded();
  // Só a parte viva: o código embaixo repete os textos.
  const ex = p.locator(`#${id} .nativo-previa`);
  await expect(ex).toBeVisible();
  return {ex, erros};
}

// O texto aparece. A peça guarda cópias invisíveis do texto para medir a largura nova (o selo, o botão com mola): a
// primeira basta.
const ve = (ex: Locator, texto: string | RegExp) => expect(
  (typeof texto === "string" ? ex.getByText(texto, {exact: true}) : ex.getByText(texto)).first()).toBeVisible();

// O selo preso a um botão mora ao lado dele, na mesma caixa: 2 filhos com o selo, 1 sem.
const filhosDaAncora = (botao: Locator) => botao.locator("xpath=..").locator("xpath=./*").count();

for (const {marca, tema} of COMBINACOES) {
  const nome = `${marca || "gold"} ${tema}`;
  test.describe(nome, () => {
    test(`N1 · Combobox: o plano que saiu de linha fica no gatilho e não se escolhe de novo · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-combobox", "an-option-that-is-no-longer-offered", marca, tema);
      await ve(ex, "This plan is no longer offered.");
      const gatilho = ex.getByRole("button").filter({hasText: "Legacy 2019"});
      await expect(gatilho).toBeVisible();
      // clearable={false}: sem o botão de limpar no gatilho.
      await expect(ex.getByRole("button", {name: /clear/i})).toHaveCount(0);
      await gatilho.click();
      const velho = p.getByRole("menuitem", {name: /Legacy 2019/});
      await expect(velho).toHaveAttribute("aria-disabled", "true");
      await p.getByRole("menuitem", {name: /^Team/}).click();
      await ve(ex, "Moved to Team.");
      expect(erros).toEqual([]);
    });

    test(`N1 · Combobox: sem seta, sem lupa, a folha não arrasta e escolher funciona · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-combobox", "a-plain-trigger-a-still-sheet", marca, tema);
      await expect(ex.locator("svg")).toHaveCount(0);
      await ex.getByRole("button").filter({hasText: "City"}).click();
      await expect(p.getByRole("searchbox")).toBeVisible();
      await p.getByRole("menuitem", {name: "Rome"}).click();
      await ve(ex, "Flights to Rome.");
      expect(erros).toEqual([]);
    });

    test(`N1 · Select sem seta: escolhe a moeda · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-select", "without-the-arrow", marca, tema);
      await expect(ex.locator("svg")).toHaveCount(0);
      await ex.getByRole("button").filter({hasText: "Euro (EUR)"}).click();
      await p.getByRole("menuitem", {name: "US dollar (USD)"}).click();
      await ve(ex, "Prices show in USD.");
      expect(erros).toEqual([]);
    });

    test(`N1 · DatePicker sem ícone: a data nova chega à frase · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-datepicker", "without-the-icon", marca, tema);
      await ve(ex, "Reminder set for 23 Oct 2026.");
      await expect(ex.locator("svg")).toHaveCount(0);
      // O AUR-017 (14/12/2026): no navegador a data abre o calendário da Aurea (era o campo de data do navegador, por cima
      // do gatilho). A data nova se escolhe nele, pelo teclado (sem depender da língua do navegador): o clique abre com o
      // foco no 23 de outubro; PageDown leva ao 23 de novembro; duas semanas e quatro dias para trás, o dia 5; Enter escolhe.
      await ex.getByRole("button", {name: /^Remind me on, /}).click();
      // o foco chega ao dia escolhido quando a janela se põe no lugar
      await expect.poll(() => p.evaluate(() => !!document.activeElement?.closest('[role="grid"]'))).toBe(true);
      for (const tecla of ["PageDown", "ArrowUp", "ArrowUp", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "Enter"]) await p.keyboard.press(tecla);
      await ve(ex, "Reminder set for 5 Nov 2026.");
      expect(erros).toEqual([]);
    });

    test(`N2 · Badge: o ponto acompanha a presença · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-badge", "a-dot", marca, tema);
      await expect(ex.getByRole("img", {name: "Ana Lima, online"})).toBeVisible();
      await ex.getByRole("switch", {name: "Online"}).click();
      await ve(ex, "Away");
      await expect(ex.getByRole("img", {name: "Ana Lima, away"})).toBeVisible();
      expect(erros).toEqual([]);
    });

    test(`N2 · Badge: no zero, o showZero={false} some e o showZero diz 0 · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-badge", "counting-down-to-zero", marca, tema);
      const sino = () => ex.getByRole("button", {name: /^Notifications/});
      const caixa = () => ex.getByRole("button", {name: /^Inbox/});
      expect(await filhosDaAncora(sino())).toBe(2);
      await ex.getByRole("button", {name: "Read all"}).click();
      await expect(ex.getByRole("button", {name: "Notifications, 0 new"})).toBeVisible();
      await expect.poll(() => filhosDaAncora(sino())).toBe(1);
      expect(await filhosDaAncora(caixa())).toBe(2);
      await ex.getByRole("button", {name: "New message"}).click();
      await expect(ex.getByRole("button", {name: "Notifications, 1 new"})).toBeVisible();
      await expect.poll(() => filhosDaAncora(sino())).toBe(2);
      expect(erros).toEqual([]);
    });

    test(`N2 · Badge: invisible enquanto atualiza, e volta · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-badge", "hidden-while-it-loads", marca, tema);
      const correio = () => ex.getByRole("button", {name: /^Mail/});
      expect(await filhosDaAncora(correio())).toBe(2);
      await ex.getByRole("button", {name: "Refresh"}).click();
      await expect(ex.getByRole("button", {name: "Mail, counting"})).toBeVisible();
      await expect.poll(() => filhosDaAncora(correio())).toBe(1);
      await expect(ex.getByRole("button", {name: "Mail, 4 new"})).toBeVisible({timeout: 4000});
      await expect.poll(() => filhosDaAncora(correio())).toBe(2);
      expect(erros).toEqual([]);
    });

    test(`N2 · Chip: o zero e o fio · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-chip", "counting-down-to-zero", marca, tema);
      const salvos = () => ex.getByRole("button", {name: /^Saved/});
      const pasta = () => ex.getByRole("button", {name: /^Folder/});
      await ex.getByRole("button", {name: "Remove"}).click();
      await expect(ex.getByRole("button", {name: "Saved, 0 items"})).toBeVisible();
      await expect.poll(() => filhosDaAncora(salvos())).toBe(1);
      expect(await filhosDaAncora(pasta())).toBe(2);
      await expect(ex.getByRole("button", {name: "Remove"})).toHaveAttribute("aria-disabled", "true");
      await ex.getByRole("button", {name: "Add"}).click();
      await expect.poll(() => filhosDaAncora(salvos())).toBe(2);
      await p.locator("#ring-a-finish").scrollIntoViewIfNeeded();
      const fio = p.locator("#ring-a-finish .nativo-previa");
      await expect(fio.locator('[data-ring="true"]')).toHaveCount(3);
      await fio.getByRole("switch", {name: "Ring"}).click();
      await expect(fio.locator('[data-ring="false"]')).toHaveCount(3);
      expect(erros).toEqual([]);
    });

    test(`N2 · IconButton: o brilho e o fio ligam e desligam, e os botões agem · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-iconbutton", "glow-and-ring", marca, tema);
      await expect(ex.locator('[data-glow="true"]')).toHaveCount(1);
      await expect(ex.locator('[data-ring="true"]')).toHaveCount(1);
      await ex.getByRole("button", {name: "Send"}).click();
      await ex.getByRole("button", {name: "Favourite"}).click();
      await ve(ex, "Sent 1 time · In favourites");
      await ex.getByRole("switch", {name: "Glow"}).click();
      await ex.getByRole("switch", {name: "Ring"}).click();
      await expect(ex.locator('[data-glow="false"]')).toHaveCount(1);
      await expect(ex.locator('[data-ring="false"]')).toHaveCount(1);
      expect(erros).toEqual([]);
    });

    test(`N2 · LinkButton: o toque sozinho não sai; segurado, sai · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-linkbutton", "hold-to-confirm", marca, tema);
      const botao = ex.getByRole("button").filter({hasText: /sign out|Signed out/});
      await botao.click();
      await ve(ex, "Hold to sign out");
      const r = (await botao.boundingBox())!;
      await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
      await p.mouse.down();
      await p.waitForTimeout(1600);
      await p.mouse.up();
      await ve(ex, "Signed out");
      await expect(ex.getByText("Hold to sign out", {exact: true}).first()).toBeVisible({timeout: 5000});
      expect(erros).toEqual([]);
    });

    test(`N2 · PressableFeedback: a onda e a escala por chave, e o toque conta · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-pressablefeedback", "one-part-at-a-time", marca, tema);
      await ex.getByRole("switch", {name: "Ripple"}).click();
      await ex.getByRole("switch", {name: "Scale"}).click();
      await ex.getByRole("button", {name: "Ripple off"}).click();
      await ex.getByRole("button", {name: "Scale off"}).click();
      await expect(ex.getByText("Pressed 1 times", {exact: true})).toHaveCount(2);
      expect(erros).toEqual([]);
    });

    test(`N3 · NavList: as cinco cores, e o toque muda a linha atual · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-navlist", "every-category-colour", marca, tema);
      for (const n of ["Messages", "Photos", "Calendar", "Contacts", "Security"]) await ve(ex, n);
      await ex.getByText("Photos", {exact: true}).click();
      await ve(ex, "Open");
      await expect(ex.getByRole("link", {name: "Photos Open"})).toBeVisible();
      await expect(ex.getByRole("link", {name: "Messages", exact: true})).toBeVisible();
      expect(erros).toEqual([]);
    });

    test(`N3 · BottomNav: o ponto some ao abrir a aba e volta com algo novo · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-bottomnav", "a-dot-for-something-new", marca, tema);
      const novo = ex.getByRole("button", {name: "Save something new"});
      await expect(novo).toHaveAttribute("aria-disabled", "true");
      // O ponto é uma caixa a mais dentro da aba: conta-se as caixas da aba.
      const aba = ex.getByRole("link", {name: "Saved", exact: true});
      const caixas = () => aba.locator("div").count();
      const comPonto = await caixas();
      await aba.click();
      await expect(novo).not.toHaveAttribute("aria-disabled", "true");
      await expect.poll(caixas).toBe(comPonto - 2);
      await novo.click();
      await expect.poll(caixas).toBe(comPonto);
      expect(erros).toEqual([]);
    });

    test(`N3 · DropdownMenu: o link abre o endereço; com closeOnClick false o menu fica · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-dropdownmenu", "links", marca, tema);
      const abertas: string[] = [];
      await p.exposeFunction("__abriu", (u: string) => abertas.push(u));
      await p.evaluate(() => { window.open = ((u: string) => { (window as unknown as {__abriu: (u: string) => void}).__abriu(String(u)); return null; }) as typeof window.open; });
      await ex.getByRole("button", {name: "Help"}).click();
      await p.getByRole("link", {name: "Release notes", exact: true}).click();
      await expect(p.getByRole("link", {name: "Getting started", exact: true})).toBeVisible();
      await p.getByRole("link", {name: "Getting started", exact: true}).click();
      await expect(p.getByRole("link", {name: "Release notes", exact: true})).toHaveCount(0);
      expect(abertas).toEqual(["https://aureauds.dev/releases", "https://aureauds.dev/getting-started"]);
      expect(erros).toEqual([]);
    });

    test(`N4 · Card: o cartão desativado não abre até terminar de processar · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-card", "a-card-that-cannot-open-yet", marca, tema);
      const abril = ex.getByRole("button", {name: "Open the April report"});
      await expect(abril).toHaveAttribute("aria-disabled", "true");
      await abril.click({force: true});
      await ve(ex, "Processing…");
      await ex.getByRole("button", {name: "Finish processing"}).click();
      await abril.click();
      await ve(ex, "Ready · opened 1 time");
      await ex.getByRole("button", {name: "Open the March report"}).click();
      await expect(ex.getByText("Ready · opened 1 time", {exact: true})).toHaveCount(2);
      expect(erros).toEqual([]);
    });

    test(`N4 · EmptyState sem moldura: acrescenta e conclui a tarefa · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-emptystate", "without-the-frame", marca, tema);
      await ve(ex, "All done");
      await ex.getByRole("button", {name: "Add a task"}).click();
      await ve(ex, "Task 1");
      await ex.getByRole("button", {name: "Done"}).click();
      await ve(ex, "All done");
      expect(erros).toEqual([]);
    });

    test(`N4 · Image: a foto que não chega, com e sem o glifo, e a nova tentativa · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-image", "when-the-picture-does-not-arrive", marca, tema);
      await ve(ex, /The photo did not arrive \(1 failed\)/);
      // O substituto com o glifo desenha um ícone; o de `fallbackIcon={false}`, nenhum.
      await expect(ex.getByRole("img", {name: "The product, from the front"}).locator("svg")).toHaveCount(1);
      await expect(ex.getByRole("img", {name: "The product, from the side"}).locator("svg")).toHaveCount(0);
      await ex.getByRole("button", {name: "Try again"}).click();
      await ve(ex, "Both photos arrived.");
      expect(erros).toEqual([]);
    });

    test(`N4 · PhotoInput: a recusa de vez sem o botão das configurações, e o ladrilho sem glifo abre a escolha · ${nome}`, async ({page: p}) => {
      const {ex, erros} = await abrir(p, "native-photoinput", "refused-for-good-in-your-own-words", marca, tema);
      await ex.getByRole("button", {name: "Simulate: the camera was refused for good"}).click();
      await ex.getByRole("button", {name: "Receipt"}).click();
      await ve(ex, "To attach a photo, turn the camera on in Settings → Privacy → Camera.");
      await expect(ex.getByRole("button", {name: /settings/i})).toHaveCount(0);
      await p.locator("#without-the-glyph").scrollIntoViewIfNeeded();
      const semGlifo = p.locator("#without-the-glyph .nativo-previa");
      const tile = semGlifo.getByRole("button", {name: "Cover photo"});
      await expect(tile.locator("svg")).toHaveCount(0);
      const [escolha] = await Promise.all([p.waitForEvent("filechooser"), tile.click()]);
      await escolha.setFiles({name: "cover.png", mimeType: "image/png", buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64")});
      await expect(semGlifo.getByRole("button", {name: "Photo", exact: true})).toBeVisible();
      expect(erros).toEqual([]);
    });
  });
}
