// AUR-037 (auditoria da Codex): no Playground do `AccessGate`, esconder e desabilitar davam o MESMO botão, porque o
// exemplo tinha o acesso permitido. Agora os dois modos partem do acesso negado: esconder mostra onde o botão sumiu, e
// desabilitar deixa o botão apagado com o motivo; o exemplo de Usage tem, ao lado, o acesso permitido. No código de antes
// reprova: as duas escolhas desenham o mesmo botão ligado.
import {expect, test} from "@playwright/test";

const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

test("o Playground mostra a diferença entre esconder e desabilitar", async ({page: p}) => {
  await p.emulateMedia({reducedMotion: "reduce"});
  await p.goto(`${CATALOGO}/accessgate.html`, {waitUntil: "networkidle"});
  const palco = p.getByRole("region", {name: "Playground"});
  const peca = palco.locator("[data-comp-peca]");
  const escolher = (v: string) => palco.locator('[data-comp-escolha="variant"]').getByRole("radio", {name: v}).click();
  const codigo = palco.locator(".comp-teste-codigo");

  await escolher("disable");
  await expect(peca.locator("button")).toHaveAttribute("aria-disabled", "true");
  await expect(codigo).toContainText('mode="disable"');
  await expect(codigo).toContainText("allowed={false}");
  await expect(codigo).toContainText('reason="Only editors can publish."');

  await escolher("hide");
  await expect(peca.locator("button")).toHaveCount(0);
  await expect(peca).toContainText("Publish is hidden");
  await expect(codigo).toContainText('mode="hide"');
  await expect(codigo).toContainText("allowed={false}");
});

test("no Usage, o acesso permitido fica ao lado dos dois negados, e o motivo aparece no desabilitado", async ({page: p}) => {
  await p.goto(`${CATALOGO}/accessgate.html`, {waitUntil: "networkidle"});
  const vivo = p.locator('[data-vivo="AccessGate:0"]').first();
  await vivo.scrollIntoViewIfNeeded();
  await expect(vivo).toHaveAttribute("data-ligada", "sim");
  const botoes = vivo.getByRole("button", {name: "Publish"});
  await expect(botoes).toHaveCount(2);
  await expect(vivo).toContainText("Publish is hidden");
  await expect(botoes.nth(0)).toHaveAttribute("aria-disabled", "true");
  await expect(botoes.nth(1)).not.toHaveAttribute("aria-disabled", "true");
  await botoes.nth(0).focus();
  await expect(p.getByText("Only editors can publish.").last()).toBeVisible();
});
