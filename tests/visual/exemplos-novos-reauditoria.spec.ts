import {test, expect, type Page, type Locator} from "@playwright/test";

// OS EXEMPLOS NOVOS DA REAUDITORIA DA CODEX DA 0.115.1 (14/12/2026), usados como num app, na Gold e na Ember, no claro e no
// escuro, sem erro na página:
//   - nativo: o botão de ligar (`pressed={true}` e `pressed={false}`) no `Button`, no `LinkButton` e no `ThemeToggle` — o
//     toque troca, e o leitor de tela ouve o estado (`aria-pressed`);
//   - web: o botão de recolher em todos os jeitos (`AppShell.SidebarToggle`) na página do próprio AppShell.
// Provado contra o defeito: no site do `dcd79fe57` nenhum desses exemplos existe, e cada teste reprova ao procurá-lo.

const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";
const COMBINACOES = [{marca: "", tema: "light"}, {marca: "", tema: "dark"}, {marca: "ember", tema: "light"}, {marca: "ember", tema: "dark"}] as const;

async function abrir(p: Page, pagina: string, marca: string, tema: string): Promise<string[]> {
  const erros: string[] = [];
  p.on("pageerror", (e) => erros.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  await p.addInitScript(([m, t]) => {
    try { localStorage.setItem("aurea-theme", t); if (m) localStorage.setItem("aurea-brand", m); else localStorage.removeItem("aurea-brand"); } catch {}
  }, [marca, tema]);
  await p.emulateMedia({reducedMotion: "reduce"});
  await p.setViewportSize({width: 1280, height: 900});
  await p.goto(`${CATALOGO}/${pagina}.html`, {waitUntil: "networkidle"});
  await expect(p.locator("html")).toHaveAttribute("data-theme", tema);
  return erros;
}
async function nativo(p: Page, id: string): Promise<Locator> {
  await p.locator(`#${id}`).scrollIntoViewIfNeeded();
  const ex = p.locator(`#${id} .nativo-previa`);
  await expect(ex).toBeVisible();
  return ex;
}

for (const {marca, tema} of COMBINACOES) {
  const nome = `${marca || "gold"} ${tema}`;
  test.describe(nome, () => {
    test(`Button do nativo: Bold começa pressed=true, Italic pressed=false, e o toque troca · ${nome}`, async ({page: p}) => {
      const erros = await abrir(p, "native-button", marca, tema);
      const ex = await nativo(p, "on-and-off");
      const bold = ex.getByRole("button", {name: "Bold"}), italic = ex.getByRole("button", {name: "Italic"});
      await expect(bold).toHaveAttribute("aria-pressed", "true");
      await expect(italic).toHaveAttribute("aria-pressed", "false");
      await expect(ex.getByText("Bold is on. Italic is off.")).toBeVisible();
      await italic.click();
      await bold.click();
      await expect(bold).toHaveAttribute("aria-pressed", "false");
      await expect(italic).toHaveAttribute("aria-pressed", "true");
      await expect(ex.getByText("Bold is off. Italic is on.")).toBeVisible();
      expect(erros).toEqual([]);
    });

    test(`LinkButton do nativo: Notify me começa pressed=false, Star pressed=true, e o toque troca · ${nome}`, async ({page: p}) => {
      const erros = await abrir(p, "native-linkbutton", marca, tema);
      const ex = await nativo(p, "on-and-off");
      const avisar = ex.getByRole("button", {name: "Notify me"}), estrela = ex.getByRole("button", {name: "Star"});
      await expect(avisar).toHaveAttribute("aria-pressed", "false");
      await expect(estrela).toHaveAttribute("aria-pressed", "true");
      await avisar.click();
      await estrela.click();
      await expect(avisar).toHaveAttribute("aria-pressed", "true");
      await expect(estrela).toHaveAttribute("aria-pressed", "false");
      await expect(ex.getByText("Notify me is on. Star is off.")).toBeVisible();
      expect(erros).toEqual([]);
    });

    test(`ThemeToggle do nativo: pressed acompanha a caixa — true no escuro, false no claro · ${nome}`, async ({page: p}) => {
      const erros = await abrir(p, "native-themetoggle", marca, tema);
      const ex = await nativo(p, "announced-as-on-or-off");
      const chave = ex.getByRole("button");
      await expect(ex.getByText(`This box is ${tema}.`)).toBeVisible();
      await expect(chave).toHaveAttribute("aria-pressed", tema === "dark" ? "true" : "false");
      await chave.click();
      const outro = tema === "dark" ? "light" : "dark";
      await expect(ex.getByText(`This box is ${outro}.`)).toBeVisible();
      await expect(chave).toHaveAttribute("aria-pressed", outro === "dark" ? "true" : "false");
      expect(erros).toEqual([]);
    });

    test(`AppShell: o botão de recolher em todos os jeitos está na página do próprio AppShell · ${nome}`, async ({page: p}) => {
      const erros = await abrir(p, "appshell", marca, tema);
      const moldura = p.locator('iframe[src*="appshell-the-collapse-button-in-every-look"]');
      await expect(moldura).toHaveCount(1);
      // A sanfona do exemplo, aberta pelo título, como a pessoa faz.
      const titulo = p.locator("summary", {hasText: "The collapse button in every look"});
      await expect(titulo).toContainText("AppShell.SidebarToggle takes the looks of IconButton");
      await titulo.click();
      await moldura.scrollIntoViewIfNeeded();
      const dentro = p.frameLocator('iframe[src*="appshell-the-collapse-button-in-every-look"]');
      // A moldura da página do AppShell tem menos de 1024: o botão de recolher não existe ali (ADR-0080), e o exemplo diz isso.
      await expect(dentro.getByText("The collapse button shows from 1024 px up. Below that, the menu button opens the sidebar as a drawer.")).toBeVisible();
      // O código mora no painel recolhido do exemplo: lido pelo texto, não pelo que está à vista.
      const codigo = (await p.locator("pre").evaluateAll((ps) => ps.map((x) => x.textContent))).join("\n");
      expect(codigo).toContain('<AppShell.SidebarToggle appearance="soft" tone="brand" glow={glow} ring={ring} quiet={quiet} />');
      expect(erros).toEqual([]);
    });
  });
}
