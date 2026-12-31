// AUR-034 (auditoria da Codex): o `animation={false}` do `PressableFeedback.Highlight` só aparecia desligado pelo pai
// (`"disable-all"`). Agora há uma chave só dele, com a onda do mesmo cartão ligada. No código de antes reprova: não existe
// a chave "Highlight".
import {expect, test, type Locator} from "@playwright/test";

const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

test("só o realce desliga pelo filho; a onda fica e o toque continua contando", async ({page: p}) => {
  await p.emulateMedia({reducedMotion: "reduce"});
  await p.goto(`${CATALOGO}/native-pressablefeedback.html`, {waitUntil: "networkidle"});
  const secao = p.locator("#one-part-at-a-time");
  await secao.scrollIntoViewIfNeeded();
  await expect(secao).toContainText("<PressableFeedback.Highlight animation={highlight} />");
  const ex = secao.locator(".nativo-previa");
  // As camadas soltas por cima do conteúdo (posição absoluta, filhas do botão): o realce e a onda.
  const camadas = (b: Locator) => b.evaluate((el) => [...el.children].filter((c) => getComputedStyle(c).position === "absolute").length);
  const ligado = ex.getByRole("button", {name: "Highlight on"});
  await expect(ligado).toBeVisible();
  expect(await camadas(ligado), "realce e onda").toBe(2);
  await ex.getByRole("switch", {name: "Highlight"}).click();
  const desligado = ex.getByRole("button", {name: "Highlight off"});
  await expect(desligado).toBeVisible();
  expect(await camadas(desligado), "só a onda").toBe(1);
  expect(await camadas(ex.getByRole("button", {name: "Ripple on"})), "a onda do outro cartão não muda").toBeGreaterThan(0);
  await desligado.click();
  await expect(desligado).toContainText("Pressed 1 times");
});
