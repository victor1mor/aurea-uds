// O `Field` NUMA PÁGINA DE SERVIDOR (item 8b da verificação de 27/12/2026), num Next de verdade: `apps/proof-server`,
// exportado (`pnpm build:proof-server`). `/campo` é desenhada no SERVIDOR; `/campo-cliente` é a MESMA lista desenhada no
// cliente, e é a régua: o nó que recebe o foco tem de ter o mesmo nome, dica, erro, obrigatório e desligado nas duas.
// Com o pacote de antes, na de servidor o `Input`, o `Select`, o `Combobox`, a caixa, a chave e o resto saíam sem nome, sem
// dica e sem erro; o embrulho do app e o controle dentro de uma caixa, nas duas.
import {expect, test, type Page} from "@playwright/test";

const SERVIDOR = "/apps/proof-server/out/campo.html";
const CLIENTE = "/apps/proof-server/out/campo-cliente.html";

async function abrir(page: Page, url: string) {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  // o 404 do sprite de ícones: a prova não o publica
  page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && erros.push(m.text()));
  await page.goto(url, {waitUntil: "networkidle"});
  // hidratou: o embrulho do app só se liga depois do primeiro desenho no navegador
  await expect(page.locator('[data-campo="embrulhoInput"] label[for]')).toHaveCount(1);
  await expect(page.locator('[data-campo="suspenseLento"] label[for]')).toHaveCount(1); // e a peça que vem depois
  return erros;
}

/** Por campo: o que o leitor de tela recebe de cada nó que se opera (e do grupo, quando o `Field` é grupo). */
async function retrato(page: Page) {
  return page.locator("#lista [data-campo]").evaluateAll((campos) => campos.map((campo) => {
    const doc = campo.ownerDocument;
    const texto = (ids: string | null) => (ids ?? "").split(/\s+/).filter(Boolean)
      .map((id) => doc.getElementById(id)?.textContent?.replace("*", "").trim() ?? "(sem alvo)").join(" | ");
    const nome = (e: Element) => e.getAttribute("aria-labelledby") ? texto(e.getAttribute("aria-labelledby"))
      : [...((e as HTMLInputElement).labels ?? [])].map((l) => l.textContent?.replace("*", "").trim()).join(" | ")
        || e.getAttribute("aria-label") || "";
    const nos = [...campo.querySelectorAll('input:not([type="hidden"]):not([aria-hidden="true"]),select,textarea,'
      + 'button.select-trigger,button.color-picker-trigger,[role="spinbutton"],[role="radiogroup"]')];
    return {
      campo: (campo as HTMLElement).dataset.campo!,
      grupo: campo.getAttribute("role") === "group" ? [texto(campo.getAttribute("aria-labelledby")), texto(campo.getAttribute("aria-describedby"))] : null,
      nos: nos.map((e) => [e.tagName, nome(e), texto(e.getAttribute("aria-describedby")),
        (e as HTMLInputElement).required || e.getAttribute("aria-required") === "true",
        e.matches(":disabled") || e.getAttribute("aria-disabled") === "true",
        e.getAttribute("aria-invalid")]),
    };
  }));
}

test("na página de servidor, cada campo tem o que tem na página de cliente", async ({page}) => {
  const errosCliente = await abrir(page, CLIENTE);
  const cliente = await retrato(page);
  const errosServidor = await abrir(page, SERVIDOR);
  await expect.poll(() => retrato(page)).toEqual(cliente);
  expect([...errosCliente, ...errosServidor]).toEqual([]);
});

// Com o nome conferido pelo navegador (a árvore de acessibilidade do Chromium), e não só pelos atributos.
for (const [url, onde] of [[SERVIDOR, "servidor"], [CLIENTE, "cliente"]] as const) {
  test(`${onde}: nome, dica, erro, obrigatório e desligado chegam ao nó que recebe o foco`, async ({page}) => {
    await abrir(page, url);
    const no = (campo: string, seletor: string) => page.locator(`[data-campo="${campo}"] :is(${seletor})`).first();
    const casos: [string, string][] = [
      ["input", "input"], ["textarea", "textarea"], ["senha", "input"], ["busca", "input"], ["numero", "input.number-field-input"],
      ["faixa", "input"], ["cor", "input:not([type=hidden])"], ["combo", "input.input"], ["multi", "input.combobox-chip-input"],
      ["select", "button.select-trigger"], ["grupo", "input"], ["escolheData", "button.select-trigger, input:not([type=hidden])"],
      ["nativoInput", "input"], ["nativoSelect", "select"], ["nativoTexto", "textarea"],
      ["caixaDiv", "input"], ["caixaStack", "button.select-trigger"], ["caixaGrupo", "input"], ["embrulhoInput", "input"],
      ["embrulhoSelect", "button.select-trigger"], ["embrulhoNumero", "input.number-field-input"], ["embrulhoServidor", "button.select-trigger"],
      ["embrulhoNaCaixa", "button.select-trigger"], ["embrulhoCalendario", "button.select-trigger"], ["suspense", "input"], ["suspenseLento", "input"],
    ];
    // a data e a hora: o grupo das partes é quem leva o nome e a frase
    for (const campo of ["embrulhoData", "embrulhoHora"]) {
      const grupo = no(campo, '.date-field[role="group"]');
      await expect.soft(grupo, campo).toHaveAccessibleName(new RegExp(`^Rotulo ${campo}`));
      await expect.soft(grupo, campo).toHaveAccessibleDescription(`Dica ${campo} Erro ${campo}`);
      await expect.soft(no(`off-${campo}`, '.date-field[role="group"]'), `off-${campo}`).toHaveAttribute("aria-disabled", "true");
    }
    for (const [campo, seletor] of casos) {
      await expect.soft(no(campo, seletor), campo).toHaveAccessibleName(new RegExp(`^Rotulo ${campo}`));
      await expect.soft(no(campo, seletor), campo).toHaveAccessibleDescription(`Dica ${campo} Erro ${campo}`);
      await expect.soft(no(campo, seletor), campo).toHaveAttribute("aria-invalid", "true");
      await expect.soft(no(`off-${campo}`, seletor), `off-${campo}`).toBeDisabled();
    }
    // a caixa, o rádio e a chave se chamam pelo rótulo deles; a dica e o erro vão ao próprio campo
    for (const [campo, nome] of [["caixa", "Aceito"], ["chave", "Ligado"], ["radio", "Um"], ["caixaCard", "Aceito"],
      ["caixaDupla", "Ligado"], ["embrulhoCaixa", "Aceito"]] as const) {
      const c = no(campo, "input");
      await expect.soft(c, campo).toHaveAccessibleName(nome);
      await expect.soft(c, campo).toHaveAccessibleDescription(`Dica ${campo} Erro ${campo}`);
      await expect.soft(c, campo).toHaveAttribute("aria-invalid", "true");
      await expect.soft(c, campo).toHaveAttribute("required", "");
      await expect.soft(page.locator(`[data-campo="off-${campo}"] input`), `off-${campo}`).toBeDisabled();
    }
    // clicar no rótulo leva ao campo
    for (const [campo, seletor] of [["input", "input"], ["select", "button.select-trigger"], ["caixaDiv", "input"],
      ["embrulhoInput", "input"], ["embrulhoSelect", "button.select-trigger"]] as const) {
      await page.locator(`[data-campo="${campo}"] > .label > label`).click();
      // o `Select` abre (o foco vai para a lista dele); o campo de texto recebe o foco
      if (seletor === "input") await expect.soft(no(campo, seletor), `clique ${campo}`).toBeFocused();
      else await expect.soft(no(campo, seletor), `clique ${campo}`).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
    }
    // vários controles: grupo com nome, e nenhum `id` repetido na página inteira
    for (const [campo, nome] of [["dois", "Dois"], ["embrulhoPar", "Par"]] as const) {
      await expect.soft(page.locator(`[data-campo="${campo}"]`)).toHaveRole("group");
      await expect.soft(page.locator(`[data-campo="${campo}"]`)).toHaveAccessibleName(nome);
      await expect.soft(page.locator(`[data-campo="${campo}"]`)).toHaveAccessibleDescription(`Dica ${campo === "dois" ? "dois" : "par"}`);
    }
    const repetidos = await page.evaluate(() => {
      const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
      return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
    });
    expect(repetidos).toEqual([]);
  });
}

test("com name, no Form do app: o envio leva o valor certo, e o Select escolhe e fecha", async ({page}) => {
  const erros = await abrir(page, SERVIDOR);
  const escolher = async (rotulo: string) => {
    const gatilho = page.locator("#formulario").getByRole("combobox", {name: rotulo, exact: true});
    await gatilho.click();
    await expect(gatilho).toHaveAttribute("aria-expanded", "true");
    await page.locator(`[id="${await gatilho.getAttribute("aria-controls")}"]`).getByRole("option", {name: "Rio"}).click();
    await expect(gatilho).toHaveAttribute("aria-expanded", "false");
    await expect(gatilho).toContainText("Rio");
  };
  const enviar = async () => {
    const antes = await page.evaluate(() => (window as unknown as {__envios?: string[]}).__envios?.length ?? 0);
    await page.getByRole("button", {name: "Send"}).click();
    await page.waitForFunction((n) => ((window as unknown as {__envios?: string[]}).__envios?.length ?? 0) > n, antes);
    return JSON.parse(await page.evaluate(() => (window as unknown as {__envios: string[]}).__envios.at(-1)!));
  };
  expect(await enviar()).toEqual({cidade: "sp", outra: "sp", embrulhada: "sp", nome: "ana", texto: "oi", aceite: false,
    avisos: true, um: "um", preco: "10", dia: "2026-12-15", horario: "10:30"});
  await escolher("Outra cidade");
  await escolher("Embrulhada");
  await escolher("Cidade");
  await page.locator("#formulario [data-type=\"day\"]").focus();
  await page.keyboard.press("ArrowUp");
  await page.locator("#formulario").getByRole("textbox", {name: "Nome"}).fill("bia");
  await page.locator("#formulario").getByRole("checkbox", {name: "Aceito"}).check();
  await page.locator("#formulario").getByRole("textbox", {name: "Preco"}).fill("12");
  expect(await enviar()).toEqual({cidade: "rj", outra: "rj", embrulhada: "rj", nome: "bia", texto: "oi", aceite: true,
    avisos: true, um: "um", preco: "12", dia: "2026-12-16", horario: "10:30"});
  expect(erros).toEqual([]);
});

// O que o servidor manda, antes de o navegador ligar: a peça direta (e a de marcação pura) já sai ligada, igual à de cliente.
test("o HTML do servidor é o mesmo nas duas páginas, campo a campo", async ({page, request}) => {
  await page.goto("/apps/proof-server/out/index.html");
  const campos = async (url: string) => {
    const html = await (await request.get(url)).text();
    return page.evaluate((h) => Object.fromEntries([...new DOMParser().parseFromString(h, "text/html")
      .querySelectorAll<HTMLElement>("#lista [data-campo]")].map((c) => {
        // os `id` saem do lugar na árvore, que difere entre as duas páginas: valem a ordem e quem aponta para quem
        const vistos: string[] = [];
        return [c.dataset.campo!, c.outerHTML.replace(/(?:base-ui-)?_R_[0-9a-z]+_/g, (id) => {
          if (!vistos.includes(id)) vistos.push(id);
          return `#${vistos.indexOf(id)}`;
        })];
      })), html);
  };
  // duas diferenças esperadas: o embrulho SEM "use client" já chega desenhado (e ligado) no servidor, e o `name` que o
  // `RadioGroup` dá às opções prontas só entra no navegador (é o grupo, e não o `Field`).
  const semEsses = (m: Record<string, string>) => Object.fromEntries(Object.entries(m)
    .filter(([nome]) => !nome.endsWith("embrulhoServidor")).map(([nome, h]) => [nome, h.replace(/ name="#\d+"/g, "")]));
  const cliente = await campos(CLIENTE);
  const servidor = await campos(SERVIDOR);
  expect(Object.keys(servidor).length).toBeGreaterThan(70);
  expect(servidor.embrulhoServidor).toContain("<label for=");
  expect(semEsses(servidor)).toEqual(semEsses(cliente));
});

// A peça atrás de um `Suspense` que ainda não chegou ao navegador: só o lugar dela espera (ou, no servidor, fica o HTML que
// já veio), o resto da página está de pé, não há aviso de hidratação, e ao chegar o campo se liga.
for (const [url, onde] of [[SERVIDOR, "servidor"], [CLIENTE, "cliente"]] as const) {
  test(`${onde}: a peça que demora não derruba a página nem avisa`, async ({page}) => {
    let soltar!: () => void, atrasados = 0;
    const solta = new Promise<void>((ok) => { soltar = ok; });
    await page.route("**/_next/static/chunks/*.js", async (rota) => {
      const resposta = await rota.fetch();
      if ((await resposta.text()).includes("data-lenta")) { atrasados++; await solta; }
      await rota.fulfill({response: resposta});
    });
    const erros: string[] = [];
    page.on("pageerror", (e) => erros.push(e.message));
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && !m.text().includes("404") && erros.push(m.text()));
    await page.goto(url);
    // o resto hidratou e se ligou com o pedaço ainda na estrada
    await expect(page.locator('[data-campo="embrulhoInput"] label[for]')).toHaveCount(1);
    await expect.poll(() => atrasados).toBe(1);
    await page.waitForTimeout(300);
    await expect(page.locator('[data-campo="input"] input')).toBeVisible();
    // o HTML que veio do servidor fica na tela: o campo não vira "carregando" para depois voltar
    await expect(page.locator('[data-campo="suspenseLento"] input')).toBeVisible();
    await expect(page.locator('[data-campo="suspenseLento"]')).not.toContainText("so o campo");
    soltar();
    const campo = page.locator('[data-campo="suspenseLento"] input');
    await expect(campo).toHaveAccessibleName(/^Rotulo suspenseLento/);
    await expect(campo).toHaveAccessibleDescription("Dica suspenseLento Erro suspenseLento");
    expect(erros).toEqual([]);
  });
}
