// AUR-038 (auditoria da Codex): no `Combobox` e no `MultiCombobox`, ligar o carregamento não mostrava a lista, e o exemplo
// remoto do `MultiCombobox` nunca carregava. Agora os dois exemplos remotos buscam de verdade e têm uma chave que segura a
// espera: com ela ligada, a lista aberta mostra "Loading…"; desligada, mostra os resultados, e o foco fica no campo.
// No código de antes reprova: não há a chave.
import {expect, test, type Page} from "@playwright/test";

const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

async function remoto(p: Page, pagina: string) {
  await p.emulateMedia({reducedMotion: "reduce"});
  await p.goto(`${CATALOGO}/${pagina}.html`, {waitUntil: "networkidle"});
  const det = p.locator("details").filter({has: p.locator("summary b", {hasText: "Remote search"})}).first();
  await det.evaluate((d) => { (d as HTMLDetailsElement).open = true; });
  const vivo = det.locator("[data-vivo]").first();
  await vivo.scrollIntoViewIfNeeded();
  await expect(vivo).toHaveAttribute("data-ligada", "sim");
  return vivo;
}

for (const [pagina, nome, opcao] of [["combobox", "Fruit (remote)", "Banana"], ["multicombobox", "People", "Analyst"]]) {
  test(`${pagina}: a espera aparece na lista aberta, e os resultados voltam`, async ({page: p}) => {
    const vivo = await remoto(p, pagina);
    const chave = vivo.getByRole("switch", {name: "Keep loading"});
    const campo = vivo.getByRole("combobox", {name: nome});
    await chave.click();
    await campo.click();
    await expect(p.getByText("Loading…", {exact: true}).first()).toBeVisible();
    await campo.press("Escape");
    await chave.click();
    await campo.click();
    await campo.pressSequentially(opcao.slice(0, 3), {delay: 20});
    await expect(p.getByRole("option", {name: opcao})).toBeVisible();
    await expect(p.getByRole("option")).toHaveCount(1);
    await expect(p.getByText("Loading…", {exact: true})).toHaveCount(0);
    await expect(campo).toBeFocused();
  });
}
