// A LISTA, OS GRUPOS DE OPÇÃO E A BUSCA (29/12/2026, o item 15a da prontidão da 1.0). Quatro defeitos, provados no
// navegador, no banco `apps/keyboard-probe/opcoes.html`:
//   · a `ListBox` deixava de receber o Tab quando o item em foco saía dela (excluído ou filtrado);
//   · o `RadioGroup` e o `CheckboxGroup` paravam com qualquer caixa em volta das opções (`Fragment`, `Stack`, um
//     componente do app): nada marcado, o app sem aviso, dois rádios marcados;
//   · o `SearchField` numa janela: um Esc limpava o texto E fechava a janela;
//   · a `ListBox` montava o `id` do HTML com o `id` do app: com espaço, a opção perdia a explicação.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/opcoes.html";
const erros: string[] = [];
async function abrir(page: Page, q: string) {
  erros.length = 0;
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  await page.goto(`${BANCO}?${q}`, {waitUntil: "networkidle"});
}
test.afterEach(() => { expect(erros).toEqual([]); });

// Pelo rótulo inteiro: o campo invisível da caixa cobre o nome, e é nele que a pessoa toca.
const tocar = (page: Page, nome: string) => page.locator("label", {hasText: new RegExp(`^${nome}$`)}).click();
const avisos = (page: Page) => page.evaluate(() => window.avisos);
const limpar = (page: Page) => page.evaluate(() => { window.avisos.length = 0; });
/** Os valores marcados dentro do primeiro grupo, na ordem da tela. */
const marcados = (page: Page, raiz = "[data-teste=form]") => page.locator(raiz).evaluate((f) =>
  [...f.querySelectorAll<HTMLInputElement>("input:checked")].map((i) => i.value));

// ─── 1. A lista: o item em foco que sai ───────────────────────────────────────────────────────────────────────────────────
const paradas = (page: Page) => page.getByRole("listbox", {name: "Names"}).getByRole("option")
  .evaluateAll((os) => os.filter((o) => (o as HTMLElement).tabIndex === 0).map((o) => o.textContent));
const comFoco = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement).textContent);
const tabDaBusca = async (page: Page) => {
  await page.getByRole("searchbox").focus();
  await page.keyboard.press("Tab");
  return comFoco(page);
};

test.describe("ListBox: o item em foco que sai da lista", () => {
  test("o clique que tira o item: a lista continua com uma parada de Tab, e o Tab a partir da busca entra nela", async ({page}) => {
    await abrir(page, "caso=lista");
    await page.getByRole("option", {name: "Beta"}).click();
    await expect(page.getByRole("option")).toHaveCount(3);
    expect(await paradas(page)).toEqual(["Alfa"]);
    expect(await tabDaBusca(page)).toBe("Alfa");
  });

  test("pelo teclado: o Enter que tira o item deixa o foco DENTRO da lista, e o Tab seguinte sai dela", async ({page}) => {
    await abrir(page, "caso=lista");
    await page.getByRole("searchbox").focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter"); // tira Beta
    await expect(page.getByRole("option")).toHaveCount(3);
    await expect.poll(() => comFoco(page)).toBe("Alfa");
    await page.keyboard.press("ArrowDown");
    expect(await comFoco(page)).toBe("Gama");
    await page.keyboard.press("Tab");
    expect(await comFoco(page)).toBe("After the list");
  });

  test("o foco volta sem rolar a página", async ({page}) => {
    await page.setViewportSize({width: 600, height: 200});
    await abrir(page, "caso=lista");
    await page.evaluate(() => { document.body.style.paddingBottom = "900px"; });
    await page.getByRole("option", {name: "Delta"}).focus();
    // A página rola suave até o item focado: sem a rolagem suave, os 500 ficam nos 500, e o que se mede é só o Enter.
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 500); });
    await expect.poll(() => page.evaluate(() => new Promise((r) => { const y = window.scrollY; setTimeout(() => r(window.scrollY - y), 150); }))).toBe(0);
    const antes = await page.evaluate(() => window.scrollY);
    expect(antes, "Delta está fora da tela").toBeGreaterThan(400);
    await page.keyboard.press("Enter"); // tira Delta, que está fora da tela
    await expect(page.getByRole("option")).toHaveCount(3);
    await page.waitForTimeout(50);
    expect(await page.evaluate(() => window.scrollY)).toBe(antes);
  });

  test("só com o teclado: seta até um item, volta à busca, filtra, e o Tab entra na lista", async ({page}) => {
    await abrir(page, "caso=lista&modo=nada");
    await page.getByRole("searchbox").focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowDown"); // Beta
    await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("searchbox")).toBeFocused();
    await page.keyboard.type("gam");
    await expect(page.getByRole("option")).toHaveCount(1);
    expect(await paradas(page)).toEqual(["Gama"]);
    await page.keyboard.press("Tab"); // o "x" é fora do Tab: cai na lista
    expect(await comFoco(page)).toBe("Gama");
    // o foco não saiu de onde a pessoa está: filtrar com o foco na busca não o rouba
    await page.keyboard.press("Shift+Tab");
    await page.getByRole("searchbox").press("Escape");
    await expect(page.getByRole("searchbox")).toBeFocused();
    await expect(page.getByRole("option")).toHaveCount(4);
    expect(await paradas(page)).toHaveLength(1);
  });

  test("o escolhido vem antes do primeiro; o desligado em foco também passa a parada adiante", async ({page}) => {
    await abrir(page, "caso=lista&escolhido=Gama");
    await page.getByRole("option", {name: "Alfa"}).click(); // tira Alfa; a escolha do componente passa a Alfa
    await expect(page.getByRole("option")).toHaveCount(3);
    expect(await paradas(page)).toEqual(["Beta"]);
    await abrir(page, "caso=lista&modo=desligar");
    await page.getByRole("option", {name: "Beta"}).click();
    await expect(page.getByRole("option", {name: "Beta"})).toHaveAttribute("aria-disabled", "true");
    expect(await paradas(page)).toEqual(["Beta"].length ? ["Alfa"] : []);
    expect(await tabDaBusca(page)).toBe("Alfa");
  });

  test("duas listas com os mesmos ids com espaço: nenhum id do HTML com espaço, nenhum repetido, e cada opção com a sua explicação", async ({page}) => {
    await abrir(page, "caso=duas");
    const ids = await page.locator("[id]").evaluateAll((es) => es.map((e) => e.id).filter(Boolean));
    expect(ids.filter((i) => /\s/.test(i))).toEqual([]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const lista of ["First", "Second"]) {
      const l = page.getByRole("listbox", {name: lista});
      await expect(l.getByRole("option", {name: /^Anual/})).toHaveAccessibleDescription("Com fidelidade");
      await expect(l.getByRole("option", {name: /^Mensal/})).toHaveAccessibleDescription("Sem fidelidade");
      await expect(l.getByRole("option", {name: /^Semanal/})).toHaveAccessibleDescription("Sete dias");
    }
  });
});

// ─── 2. Os grupos: qualquer caixa em volta das opções ─────────────────────────────────────────────────────────────────────
const CAIXAS = ["direto", "fragment", "stack", "div", "card"] as const;
for (const grupo of ["radio", "checkbox"] as const) {
  for (const caixa of CAIXAS) for (const quem of ["simples", "componente"] as const) {
    test(`${grupo} em ${caixa}, ${quem}: valor inicial, clique, teclado, aviso, name e formulário`, async ({page}) => {
      await abrir(page, `grupo=${grupo}&caso=grupo&caixa=${caixa}&quem=${quem}`);
      expect(await marcados(page)).toEqual(["b"]);
      const nomes = await page.locator("[data-teste=form] input").evaluateAll((is) => is.map((i) => (i as HTMLInputElement).name));
      expect(nomes).toEqual(["plan", "plan", "plan"]);
      await tocar(page, "Alpha");
      const esperado = grupo === "radio" ? ["a"] : ["a", "b"];
      await expect.poll(() => marcados(page)).toEqual(esperado);
      // o onChange da própria opção antes do aviso do grupo, e um aviso só
      expect(await avisos(page)).toEqual([["proprio", "a"], ["valor", grupo === "radio" ? "a" : ["b", "a"]]]);
      await limpar(page);
      // a opção que o app não nomeou por valor (o componente sem `value`) também escolhe e avisa
      await tocar(page, quem === "componente" ? "Fixed" : "Gamma");
      await expect.poll(() => marcados(page)).toEqual(grupo === "radio" ? ["c"] : ["a", "b", "c"]);
      expect(await avisos(page)).toEqual([["valor", grupo === "radio" ? "c" : ["b", "a", "c"]]]);
      // teclado
      await limpar(page);
      if (grupo === "radio") {
        await page.locator("input:checked").focus();
        await page.keyboard.press("ArrowUp");
        await expect.poll(() => marcados(page)).toEqual(["b"]);
        expect(await avisos(page)).toContainEqual(["valor", "b"]);
      } else {
        await page.locator("input[value=c]").focus();
        await page.keyboard.press("Space");
        await expect.poll(() => marcados(page)).toEqual(["a", "b"]);
        expect(await avisos(page)).toEqual([["valor", ["b", "a"]]]);
      }
      // o envio de verdade leva o que está marcado
      await limpar(page);
      await page.getByRole("button", {name: "Send"}).click();
      expect(await avisos(page)).toEqual([["form", (grupo === "radio" ? ["b"] : ["a", "b"]).map((v) => ["plan", v])]]);
      // redesenhar não desfaz (o React escreve por cima do que ele mesmo pôs)
      await page.locator("[data-teste=redesenhar]").click();
      expect(await marcados(page)).toEqual(grupo === "radio" ? ["b"] : ["a", "b"]);
      expect((await page.locator("[data-teste=form] input").evaluateAll((is) => is.map((i) => (i as HTMLInputElement).name))))
        .toEqual(["plan", "plan", "plan"]);
    });
  }

  for (const jeito of ["controlado", "recusa", "tarde", "transicao", "sem"] as const) {
    test(`${grupo} em stack, app ${jeito}: o marcado acompanha o app`, async ({page}) => {
      await abrir(page, `grupo=${grupo}&caso=grupo&caixa=stack&valor=${jeito}&quem=componente`);
      expect(await marcados(page)).toEqual(jeito === "sem" ? [] : ["b"]);
      await tocar(page, "Alpha");
      await page.waitForTimeout(250); // o app "tarde" responde em 120 ms
      const queria = jeito === "recusa" ? ["b"] : grupo === "radio" ? ["a"] : jeito === "sem" ? ["a"] : ["a", "b"];
      expect(await marcados(page)).toEqual(queria);
    });
  }

  test(`${grupo}: a escolha recusada em opção direta e embrulhada misturadas volta`, async ({page}) => {
    await abrir(page, `grupo=${grupo}&caso=grupo&caixa=direto&valor=recusa`);
    await tocar(page, "Gamma");
    await expect.poll(() => marcados(page)).toEqual(["b"]);
  });

  test(`${grupo}: erro, desligado e exigido chegam às opções embrulhadas`, async ({page}) => {
    await abrir(page, `grupo=${grupo}&caso=grupo&caixa=stack&quem=componente&erro=1&desligado=1&exigido=1`);
    const inputs = await page.locator("[data-teste=form] input").evaluateAll((is) => (is as HTMLInputElement[])
      .map((i) => ({d: i.disabled, inv: i.getAttribute("aria-invalid"), r: i.required})));
    expect(inputs).toHaveLength(3);
    for (const i of inputs) expect(i).toEqual({d: true, inv: "true", r: grupo === "radio"});
  });

  test(`${grupo}: a opção que aparece depois, sem o grupo se redesenhar, e o desligar do grupo`, async ({page}) => {
    await abrir(page, `grupo=${grupo}&caso=tarde`);
    await page.locator("[data-teste=mais]").click();
    const nova = page.getByRole(grupo === "radio" ? "radio" : "checkbox", {name: grupo === "radio" ? "Gamma" : "Gamma box"});
    await expect(nova).toBeChecked();
    await expect(nova).toHaveAttribute("name", "plan");
    await page.locator("[data-teste=renomear]").click();
    if (grupo === "radio") await expect(page.getByRole("radio", {name: "Gamma again"})).toBeChecked();
    // a trava da própria opção, ligada e desligada com o grupo desligado e ligado
    const alfa = page.getByRole("radio", {name: "Alpha"});
    const c = page.locator(`input[type=${grupo}][value=c]`);
    if (grupo === "radio") {
      await page.locator("[data-teste=travar]").click();
      await expect(c).toBeDisabled();
      await page.locator("[data-teste=grupo-travar]").click();
      await expect(alfa).toBeDisabled();
      await page.locator("[data-teste=travar]").click();
      await expect(c).toBeDisabled(); // o grupo manda
      await page.locator("[data-teste=grupo-travar]").click();
      await expect(c).toBeEnabled();
      await expect(alfa).toBeEnabled();
    } else {
      await page.locator("[data-teste=grupo-travar]").click();
      await expect(c).toBeDisabled();
      await page.locator("[data-teste=grupo-travar]").click();
      await expect(c).toBeEnabled();
    }
  });

  test(`${grupo}: o reset do formulário faz o mesmo que numa opção direta`, async ({page}) => {
    const depois = async (caixa: string) => {
      await abrir(page, `grupo=${grupo}&caso=grupo&caixa=${caixa}&quem=componente`);
      await tocar(page, "Alpha");
      await page.locator("[data-teste=zerar]").click();
      return marcados(page);
    };
    const direto = await depois("direto");
    expect(await depois("stack")).toEqual(direto);
  });
}

test("grupo dentro de grupo: cada um fica com as suas; o desligado do grupo poupa o disabled={false} direto; o ícone enche", async ({page}) => {
  await abrir(page, "caso=aninhado");
  const nomes = (v: string) => page.getByRole("radio", {name: v}).getAttribute("name");
  expect(await nomes("Outer A")).toBe("outer");
  expect(await nomes("Inner X")).toBe("inner");
  await expect(page.getByRole("radio", {name: "Outer A"})).toBeChecked();
  await expect(page.getByRole("radio", {name: "Inner Y"})).toBeChecked();
  await expect(page.getByRole("checkbox", {name: "Extra K"})).toBeChecked();
  await tocar(page, "Inner X");
  await expect(page.getByRole("radio", {name: "Inner X"})).toBeChecked();
  await expect(page.getByRole("radio", {name: "Outer A"})).toBeChecked();
  expect(await avisos(page)).toEqual([["dentro", "x"]]);
  await limpar(page);
  await tocar(page, "Extra K");
  await expect(page.getByRole("checkbox", {name: "Extra K"})).not.toBeChecked();
  expect(await avisos(page)).toEqual([["caixas", []]]);
  await expect(page.getByRole("radio", {name: "Own on"})).toBeEnabled();
  await expect(page.getByRole("radio", {name: "Own off"})).toBeDisabled();
  await expect(page.getByRole("radio", {name: "Group off"})).toBeDisabled();
  const ref = (nome: string) => page.getByRole("radio", {name: nome}).locator("xpath=..").locator("use").first().getAttribute("href");
  expect(await ref("Home")).toContain("house-fill");
  expect(await ref("Bell")).not.toContain("-fill");
  await tocar(page, "Bell");
  expect(await ref("Bell")).toContain("bell-fill");
  expect(await ref("Home")).not.toContain("-fill");
});

test("dentro de Field e Form: o envio leva o marcado e o app sabe o que mudou", async ({page}) => {
  await abrir(page, "caso=form");
  await tocar(page, "Beta");
  await tocar(page, "Why");
  await page.getByRole("button", {name: "Send"}).click();
  expect(await avisos(page)).toEqual([["form", {plan: "b", extras: ["x", "y"]}]]);
});

test("a página pronta do servidor: o clique dado antes de o React ligar não some, e depois o grupo segue", async ({page}) => {
  await abrir(page, "caso=grupo&grupo=radio&caixa=stack&quem=componente&ssr=1");
  await tocar(page, "Alpha");
  await page.getByRole("button", {name: "Light up"}).click();
  await expect.poll(() => page.locator("input[value=a]").getAttribute("name")).toBe("plan");
  await tocar(page, "Fixed");
  await expect.poll(() => marcados(page)).toEqual(["c"]);
});

// ─── 3. A busca: o Esc dentro de uma janela ───────────────────────────────────────────────────────────────────────────────
const busca = (page: Page) => page.getByRole("searchbox", {name: "Find"});
const janela = (page: Page) => page.getByRole("dialog");
// Pelo `onClose` do app, e não pela janela na tela: ela continua visível durante a saída.
const fechou = async (page: Page) => (await avisos(page)).some((a) => Array.isArray(a) && a[0] === "fechou");
const ficou = async (page: Page) => { await page.waitForTimeout(60); expect(await fechou(page)).toBe(false); await expect(janela(page)).toBeVisible(); };
const saiu = async (page: Page) => { await expect.poll(() => fechou(page)).toBe(true); await expect(janela(page)).toHaveCount(0); };
const prontaABusca = async (page: Page, q: string) => {
  await abrir(page, `caso=busca&${q}`);
  if (q.includes("em=popover")) await page.getByRole("button", {name: "Open"}).click();
  await busca(page).focus();
};

for (const em of ["dialog", "drawer", "popover"] as const) {
  test(`${em}: o primeiro Esc limpa e a janela fica; o segundo fecha`, async ({page}) => {
    await prontaABusca(page, `em=${em}`);
    await page.keyboard.press("Escape");
    await expect(busca(page)).toHaveValue("");
    await expect(busca(page)).toBeFocused();
    if (em === "popover") { await page.waitForTimeout(200); await expect(janela(page)).toBeVisible(); } else await ficou(page);
    await page.keyboard.press("Escape");
    if (em === "popover") await expect(janela(page)).toHaveCount(0); else await saiu(page);
  });
}

test("a tecla segurada limpa e não fecha; o aperto seguinte fecha", async ({page}) => {
  await prontaABusca(page, "em=dialog");
  await page.keyboard.down("Escape");
  await page.keyboard.down("Escape");
  await page.keyboard.down("Escape");
  await ficou(page);
  await page.keyboard.up("Escape");
  await page.keyboard.press("Escape");
  await saiu(page);
});

for (const jeito of ["controlado", "recusa", "tarde", "acerta"] as const) {
  test(`app ${jeito}: o Esc seguinte chega à janela, sem prender a pessoa`, async ({page}) => {
    await prontaABusca(page, `em=dialog&jeito=${jeito}`);
    await page.keyboard.press("Escape");
    await ficou(page);
    await page.keyboard.press("Escape");
    if (jeito === "acerta") { await ficou(page); await page.keyboard.press("Escape"); }
    await saiu(page);
  });
}

test("digitar de novo, ou o app pôr texto de novo, volta a fazer o Esc limpar", async ({page}) => {
  await prontaABusca(page, "em=dialog&jeito=controlado");
  await page.keyboard.press("Escape");
  await page.keyboard.type("ana");
  await page.keyboard.press("Escape");
  await ficou(page);
  await expect(busca(page)).toHaveValue("");
  await page.locator("[data-teste=valor-do-app]").click();
  await busca(page).focus();
  await page.keyboard.press("Escape");
  await ficou(page);
  await expect(busca(page)).toHaveValue("");
});

test("campo vazio: um Esc fecha, como antes; só leitura: o Esc não apaga e fecha", async ({page}) => {
  await prontaABusca(page, "em=dialog&jeito=controlado");
  await busca(page).fill("");
  await page.keyboard.press("Escape");
  await saiu(page);
  await prontaABusca(page, "em=dialog&jeito=leitura");
  await page.keyboard.press("Escape");
  await saiu(page);
  expect((await avisos(page)).filter((v) => Array.isArray(v) && v[0] === "muda")).toEqual([]);
});

test("fora de janela, como antes: o Esc limpa, e o segundo não muda nada", async ({page}) => {
  await prontaABusca(page, "em=fora");
  await page.keyboard.press("Escape");
  await expect(busca(page)).toHaveValue("");
  await expect(busca(page)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(busca(page)).toHaveValue("");
});
