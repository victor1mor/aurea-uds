import {test, expect, type Page, type Locator} from "@playwright/test";

// OS VALORES QUE A REAUDITORIA DA CODEX DA 0.115.1 (14/12/2026) ACHOU SEM PROVA EXATA, cada um no exemplo da página da própria
// peça, usado como num app: a ação que leva ao valor, o que a peça recebeu (o atributo que ele vira) e o efeito na tela.
//   Web: `MessageList.hasMoreBefore=false`, `OTPField.disabled=true`, `Badge.invisible=true`, `Grid.Item span`,
//        `RadioGroup.Item labelHidden`, e o botão de recolher em todos os jeitos (`Sidebar.Toggle`, `AppShell.SidebarToggle`).
//   Nativo: `Badge.invisible=true`, `Combobox` com `value.disabled=false`, `LinkButton.holdConfirmed=true`,
//        `PressableFeedback.Ripple` e `.Scale` com `animation=false`.
// (O `aria-invalid="true"` em texto do Combobox, do DatePicker e do MultiCombobox é da outra frente.)

const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

async function abrir(p: Page, pagina: string) {
  const erros: string[] = [];
  p.on("pageerror", (e) => erros.push(e.message));
  await p.emulateMedia({reducedMotion: "reduce"});
  await p.setViewportSize({width: 1280, height: 900});
  await p.goto(`${CATALOGO}/${pagina}.html`, {waitUntil: "networkidle"});
  return erros;
}
// O exemplo da web pelo título (a sanfona aberta, a parte viva acesa).
async function exemplo(p: Page, titulo: string): Promise<Locator> {
  const det = p.locator("details").filter({has: p.locator("summary b", {hasText: titulo})}).first();
  await det.evaluate((d) => { (d as HTMLDetailsElement).open = true; });
  const vivo = det.locator("[data-vivo]").first();
  await vivo.scrollIntoViewIfNeeded();
  await expect(vivo).toHaveAttribute("data-ligada", "sim");
  return vivo;
}
async function vivoPorId(p: Page, id: string): Promise<Locator> {
  const vivo = p.locator(`[data-vivo="${id}"]`).first();
  await vivo.evaluate((el) => { const d = el.closest("details"); if (d) (d as HTMLDetailsElement).open = true; });
  await vivo.scrollIntoViewIfNeeded();
  await expect(vivo).toHaveAttribute("data-ligada", "sim");
  return vivo;
}
// O exemplo do nativo pelo id da seção (o `react-native-web` montando o `@aurea-uds/native`).
async function nativo(p: Page, id: string): Promise<Locator> {
  await p.locator(`#${id}`).scrollIntoViewIfNeeded();
  const ex = p.locator(`#${id} .nativo-previa`);
  await expect(ex).toBeVisible();
  return ex;
}

test.describe("web", () => {
  test("MessageList: subindo até a primeira mensagem, hasMoreBefore fica false e o marcador de cima sai", async ({page: p}) => {
    const erros = await abrir(p, "messagelist");
    const vivo = await exemplo(p, "A long conversation, loaded in parts");
    const regiao = vivo.getByRole("region", {name: "Long conversation"});
    const lista = regiao.locator(".message-list, [role='log']").first();
    const estado = vivo.getByText(/^On screen: messages \d+ to \d+ of 60\.$/);
    await expect(estado).toHaveText("On screen: messages 41 to 60 of 60.");
    // Com mais acima (hasMoreBefore=true): o marcador `.message-more` existe no topo.
    await expect(regiao.locator(".message-more").first()).toBeAttached();
    // A rodinha do mouse sobe a conversa, como uma pessoa faria, até a primeira mensagem.
    const caixa = (await regiao.boundingBox())!;
    await p.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    // Um passo de rodinha por vez, como a mão: um puxão grande passa pelo topo enquanto a leva anterior ainda carrega.
    // 1,5 s entre os passos (17/12/2026): com 0,4 s, no WebKit 27.2, a lista chegava ao topo antes de a leva carregar, a
    // rodinha passava para a página, e o WebKit mandava os passos seguintes à página (medido na CI). Com 1,5 s, o WebKit e
    // o Chromium chegam à mensagem 1.
    test.setTimeout(60_000);
    await expect.poll(async () => { await p.mouse.wheel(0, -500); return estado.innerText(); }, {timeout: 45000, intervals: [1500]})
      .toMatch(/^On screen: messages 1 to \d+ of 60\.$/);
    // hasMoreBefore=false: nenhum marcador no topo (o de baixo continua, porque há mais embaixo).
    const marcadores = await regiao.locator(".message-more").evaluateAll((ms) => ms.map((m) => {
      const pai = m.parentElement!; return pai.firstElementChild === m ? "topo" : "fim";
    }));
    expect(marcadores).not.toContain("topo");
    expect(marcadores).toContain("fim");
    // E a mensagem 1 está lá.
    await expect(regiao.getByText("Message 1 of 60.")).toBeAttached();
    void lista;
    expect(erros).toEqual([]);
  });

  test("OTPField: enquanto confere, disabled=true desliga os seis campos; depois voltam", async ({page: p}) => {
    const erros = await abrir(p, "otpfield");
    const vivo = await exemplo(p, "Required, hidden and turned off while checking");
    const campos = vivo.locator("input.otp-slot");
    await expect(campos).toHaveCount(6);
    await campos.first().click();
    await p.keyboard.type("123456");
    await vivo.getByRole("button", {name: "Verify"}).click();
    // disabled=true chegou: cada campo desligado.
    expect(await campos.evaluateAll((cs) => cs.map((c) => (c as HTMLInputElement).disabled))).toEqual(Array(6).fill(true));
    await expect(vivo.getByText("Verified.")).toBeVisible({timeout: 5000});
    expect(await campos.evaluateAll((cs) => cs.map((c) => (c as HTMLInputElement).disabled))).toEqual(Array(6).fill(false));
    expect(erros).toEqual([]);
  });

  test("Badge: \"Do not disturb\" põe invisible=true — o número some e o sino não sai do lugar", async ({page: p}) => {
    const erros = await abrir(p, "badge");
    const vivo = await exemplo(p, "A count that empties");
    const sino = vivo.getByRole("button", {name: /^Notifications, \d+ unread$/});
    await expect(vivo.locator(".badge-overlay")).toHaveText("3");
    const antes = await sino.boundingBox();
    await vivo.getByRole("switch", {name: "Do not disturb"}).click();
    await expect(vivo.locator(".badge-overlay")).toHaveCount(0);
    expect(await sino.boundingBox()).toEqual(antes);
    // Chega um aviso com o número escondido: a contagem anda (o nome diz), o número continua fora.
    await vivo.getByRole("button", {name: "A notification arrives"}).click();
    await expect(sino).toHaveAccessibleName("Notifications, 4 unread");
    await expect(vivo.locator(".badge-overlay")).toHaveCount(0);
    await vivo.getByRole("switch", {name: "Do not disturb"}).click();
    await expect(vivo.locator(".badge-overlay")).toHaveText("4");
    expect(erros).toEqual([]);
  });

  test("Grid.Item: cada span de 1 a 11 ocupa as suas colunas das 12, e a escolha de cima troca a divisão", async ({page: p}) => {
    const erros = await abrir(p, "grid");
    const vivo = await vivoPorId(p, "Grid:5");
    const grades = vivo.locator(".grid");
    // A régua de baixo: cada célula tem a largura de `span` colunas (mais os vãos entre elas).
    const regua = grades.nth(1);
    const medidas = await regua.evaluate((g) => {
      const cs = getComputedStyle(g);
      const vao = parseFloat(cs.columnGap);
      const col = (g.clientWidth - 11 * vao) / 12;
      return [...g.children].map((c) => {
        const span = Number((c.textContent || "").trim());
        return {span, largura: c.getBoundingClientRect().width, esperado: span * col + (span - 1) * vao};
      });
    });
    const spans = new Set(medidas.map((m) => m.span));
    // Todos, e não uma amostra (AUR-030): o 5 e o 7 faltavam, e o texto promete todas as divisões.
    for (let s = 1; s <= 11; s++) expect(spans.has(s), `span ${s} na régua`).toBe(true);
    for (const m of medidas) expect(Math.abs(m.largura - m.esperado), `span ${m.span}`).toBeLessThan(1);
    // Cada divisão de duas colunas está na escolha de cima.
    for (const par of ["6 + 6", "7 + 5", "8 + 4", "9 + 3", "10 + 2", "11 + 1"]) await expect(vivo.getByRole("radio", {name: par, exact: true})).toBeVisible();
    await vivo.getByRole("radio", {name: "7 + 5", exact: true}).click();
    await expect(vivo.getByText("Main · 7")).toBeVisible();
    await expect(vivo.getByText("Side · 5")).toBeVisible();
    // A escolha de cima: "9 + 3".
    await vivo.getByRole("radio", {name: "9 + 3"}).click();
    await expect(vivo.getByText("Main · 9")).toBeVisible();
    const proporcao = await grades.nth(0).evaluate((g) => { const [a, b] = [...g.children].map((c) => c.getBoundingClientRect().width); return a / b; });
    expect(proporcao).toBeGreaterThan(2.9);
    expect(proporcao).toBeLessThan(3.3);
    expect(erros).toEqual([]);
  });

  test("RadioGroup.Item labelHidden: o número fica no nome, o rótulo não aparece, e a escolha funciona", async ({page: p}) => {
    const erros = await abrir(p, "radiogroup");
    const vivo = await vivoPorId(p, "RadioGroup:6");
    const grupo = vivo.getByRole("radiogroup", {name: "How easy was the setup?"});
    for (const n of ["1", "2", "3", "4", "5"]) {
      const r = grupo.getByRole("radio", {name: n, exact: true});
      await expect(r).toHaveCount(1);
    }
    // O texto do rótulo está escondido da tela (recortado, como o `.sr-only`): nenhum "3" visível ao lado da bolinha.
    const visivel = await grupo.evaluate((g) => [...g.querySelectorAll("*")].filter((e) => e.childElementCount === 0
      && (e.textContent || "").trim() === "3" && e.getBoundingClientRect().width > 2 && e.getBoundingClientRect().height > 2).length);
    expect(visivel).toBe(0);
    await grupo.getByRole("radio", {name: "4", exact: true}).click();
    await expect(grupo.getByRole("radio", {name: "4", exact: true})).toBeChecked();
    expect(erros).toEqual([]);
  });

  for (const [pagina, peca] of [["embeds/sidebar-the-collapse-button-in-every-look", "Sidebar.Toggle"],
    ["embeds/pattern-appshell-the-collapse-button-in-every-look", "AppShell.SidebarToggle"]] as const) {
    test(`${peca}: cada aparência, tom, tamanho e acabamento chega ao botão, e todos recolhem a lateral`, async ({page: p}) => {
      const erros = await abrir(p, pagina);
      // A moldura é a página inteira do exemplo: acesa quando as fileiras de botões aparecem.
      await expect(p.getByText("Appearance", {exact: true})).toBeVisible();
      // As fileiras: a classe de cada valor pedido (a pele que o valor vira).
      const classes = await p.evaluate(() => {
        const fileira = (rotulo: string) => {
          const t = [...document.querySelectorAll("main *")].find((e) => e.childElementCount === 0 && e.textContent === rotulo)!;
          const pilha = t.closest(".stack")!;
          return [...pilha.querySelectorAll("button")].map((b) => ({cls: b.className, glow: b.getAttribute("data-glow"), ring: b.getAttribute("data-ring"),
            quiet: b.classList.contains("btn-quiet")}));
        };
        return {ap: fileira("Appearance"), tom: fileira("Tone"), tam: fileira("Size"), fim: fileira("Finish")};
      });
      expect(classes.ap.map((b) => b.cls.split(" ").filter((c) => /^btn-(soft|tertiary|outline|link|nav|tone-neutral)$/.test(c)).join(" ")))
        .toEqual(["btn-soft btn-tone-neutral", "btn-tertiary", "btn-outline", "btn-link", "btn-nav"]);
      expect(classes.tom.map((b) => b.cls.match(/btn-tone-(\w+)/)![1])).toEqual(["brand", "info", "success", "warning", "danger"]);
      expect(classes.tam.map((b) => b.cls.match(/btn-(xs|sm|lg|xl)\b/)?.[1] ?? "md")).toEqual(["xs", "sm", "md", "lg", "xl"]);
      expect(classes.fim).toEqual([expect.objectContaining({glow: "true", ring: "false", quiet: false})]);
      // As chaves: ring=true, glow=false, quiet=true chegam ao mesmo botão.
      await p.getByRole("switch", {name: "ring"}).click();
      await p.getByRole("switch", {name: "glow"}).click();
      await p.getByRole("switch", {name: "quiet"}).click();
      const fim = await p.evaluate(() => {
        const t = [...document.querySelectorAll("main *")].find((e) => e.childElementCount === 0 && e.textContent === "Finish")!;
        const b = t.closest(".stack")!.querySelector("button")!;
        return {glow: b.getAttribute("data-glow"), ring: b.getAttribute("data-ring"), quiet: b.classList.contains("btn-quiet")};
      });
      expect(fim).toEqual({glow: "false", ring: "true", quiet: true});
      // Todo botão das fileiras recolhe e abre a lateral (o mesmo provedor).
      const lista = p.locator("main .stack button");
      const n = await lista.count();
      expect(n).toBe(16);
      for (let i = 0; i < n; i++) {
        const b = lista.nth(i);
        const antes = await b.getAttribute("aria-expanded");
        await b.click();
        await expect(b).toHaveAttribute("aria-expanded", antes === "true" ? "false" : "true");
        await b.click();
        await expect(b).toHaveAttribute("aria-expanded", antes!);
      }
      expect(erros).toEqual([]);
    });
  }
});

test.describe("nativo", () => {
  test("Badge: \"Refresh\" põe invisible=true enquanto carrega — o número some e o botão não sai do lugar", async ({page: p}) => {
    const erros = await abrir(p, "native-badge");
    const ex = await nativo(p, "hidden-while-it-loads");
    const correio = ex.getByRole("button", {name: /^Mail, /});
    await expect(correio).toHaveAccessibleName("Mail, 4 new");
    await expect(ex.getByText("4", {exact: true})).toBeVisible();
    // A posição do botão DENTRO da fileira (o exemplo fica no centro da moldura, e o "Refresh" que vira "Refreshing", mais
    // largo, recentraliza a fileira inteira — isso não é o selo).
    const lugar = () => correio.evaluate((b) => { const f = b.closest('div[style*="space-3"]')!.getBoundingClientRect(), r = b.getBoundingClientRect();
      return {x: r.x - f.x, y: r.y - f.y, w: r.width, h: r.height}; });
    const antes = await lugar();
    await ex.getByRole("button", {name: "Refresh"}).click();
    await expect(correio).toHaveAccessibleName("Mail, counting");
    await expect(ex.getByText("4", {exact: true})).toBeHidden();
    expect(await lugar()).toEqual(antes);
    await expect(correio).toHaveAccessibleName("Mail, 4 new", {timeout: 5000});
    await expect(ex.getByText("4", {exact: true})).toBeVisible();
    expect(erros).toEqual([]);
  });

  test("Combobox: escolher o plano com disabled=false grava o item inteiro e o campo diz para onde foi", async ({page: p}) => {
    const erros = await abrir(p, "native-combobox");
    const ex = await nativo(p, "an-option-that-is-no-longer-offered");
    await expect(ex.getByText("This plan is no longer offered.")).toBeVisible();
    await ex.getByRole("button").filter({hasText: "Legacy 2019"}).click();
    const basico = p.getByRole("menuitem", {name: /Basic/});
    await expect(basico).not.toHaveAttribute("aria-disabled", "true");
    await basico.click();
    await expect(ex.getByText("Moved to Basic.")).toBeVisible();
    await expect(ex.getByRole("button").filter({hasText: "Basic"})).toBeVisible();
    expect(erros).toEqual([]);
  });

  test("LinkButton: segurado até o fim, holdConfirmed=true — \"Signed out\"; depois volta", async ({page: p}) => {
    const erros = await abrir(p, "native-linkbutton");
    const ex = await nativo(p, "hold-to-confirm");
    const botao = ex.getByRole("button", {name: /Hold to sign out/});
    const caixa = (await botao.boundingBox())!;
    await p.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await p.mouse.down();
    await p.waitForTimeout(1500); // o holdDuration é 1200: o dedo fica além dele
    await p.mouse.up();
    await expect(ex.getByRole("button", {name: /Signed out/})).toBeVisible();
    await expect(ex.getByRole("button", {name: /Hold to sign out/})).toBeVisible({timeout: 5000});
    expect(erros).toEqual([]);
  });

  test("PressableFeedback: com animation=false a onda não monta e a escala não aperta; o toque continua contando", async ({page: p}) => {
    const erros = await abrir(p, "native-pressablefeedback");
    const ex = await nativo(p, "one-part-at-a-time");
    const onda = (nome: string) => ex.getByRole("button", {name: nome});
    // A onda ligada é uma camada solta por cima do conteúdo (posição absoluta, filha do botão); desligada, ela não existe.
    const camadas = (b: Locator) => b.evaluate((el) => [...el.children].filter((c) => getComputedStyle(c).position === "absolute").length);
    expect(await camadas(onda("Ripple on"))).toBeGreaterThan(0);
    await ex.getByRole("switch", {name: "Ripple"}).click();
    await expect(onda("Ripple off")).toBeVisible();
    expect(await camadas(onda("Ripple off"))).toBe(0);
    await onda("Ripple off").click();
    await expect(onda("Ripple off")).toContainText("Pressed 1 times");

    // A escala: com o dedo em cima, a parte de dentro encolhe só ligada.
    const apertado = async (nome: string) => {
      const b = onda(nome);
      // A troca de antes termina primeiro (decisão do Victor, 14/12/2026: "Pode esperar a transição"). Com "menos
      // movimento", o site dá 0,01 ms a toda transição; ao desligar a escala, a "escala 1" sai com essa transição, e a CI
      // do #210 apertou antes de o navegador desenhar o quadro seguinte — o retrato mostrou `CSSTransition:transform:running`
      // numa div sem estilo escrito. A exigência é a mesma: durante o toque, nenhuma transformação.
      await b.evaluate((el) => Promise.all([el, ...el.querySelectorAll("*")].flatMap((e) => e.getAnimations())
        .map((a) => a.finished.catch(() => undefined))));
      const c = (await b.boundingBox())!;
      await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await p.mouse.down();
      // Cada transformação vem com QUEM a tem (a marca, o estilo escrito na peça e quanto tempo depois do toque): a CI
      // do #210 acusou uma escala 1 que não se reproduz fora dela, e o retrato da falha precisa dizer de onde ela vem.
      const t = await b.evaluate((el) => [...el.querySelectorAll("*")].map((e) => {
        const x = getComputedStyle(e).transform;
        if (x === "none") return null;
        const anims = e.getAnimations().map((a) => `${a.constructor.name}:${(a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? ""}:${a.playState}`);
        const attrs = [...e.attributes].filter((a) => a.name !== "class" && a.name !== "style").map((a) => `${a.name}=${a.value.slice(0, 30)}`);
        return `${x} · ${e.tagName.toLowerCase()}.${[...e.classList].slice(0, 3).join(".")} · style="${(e as HTMLElement).style.cssText.slice(0, 120)}" · anims=[${anims}] · attrs=[${attrs}] · ${Math.round(performance.now())}ms`;
      }).filter((x) => x !== null));
      await p.mouse.up();
      return t;
    };
    expect((await apertado("Scale on")).length, "ligada, a escala aperta").toBeGreaterThan(0);
    await ex.getByRole("switch", {name: "Scale"}).click();
    await expect(onda("Scale off")).toBeVisible();
    expect(await apertado("Scale off"), "desligada, nada encolhe").toEqual([]);
    await expect(onda("Scale off")).toContainText("Pressed 2 times");
    expect(erros).toEqual([]);
  });
});
