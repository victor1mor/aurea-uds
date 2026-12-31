import {expect, test} from "@playwright/test";

// O BOTÃO OCUPADO DO CELULAR NO NAVEGADOR (leva 7, B, da lista de achados; a web resolveu no item 15b). O `loading` marcava
// o `<button>` como `disabled`, e o foco do teclado caía no corpo da página: quem apertava o Enter perdia o lugar.
test("o botão ocupado fica no foco, não age e volta a agir", async ({page}) => {
  await page.goto("/apps/catalog/native-badge.html");
  const caixa = page.locator('[data-vivo-nativo="Badge:8"]').locator("xpath=..");
  await caixa.evaluate((c) => { const d = c.closest("details"); if (d) d.open = true; });
  await caixa.scrollIntoViewIfNeeded();
  await page.waitForFunction((el) => !(el as HTMLElement).querySelector("[data-nativo-tema]"), await caixa.elementHandle());
  const botao = caixa.getByRole("button", {name: /^Refresh/});
  await botao.focus();
  await page.keyboard.press("Enter");
  await expect(botao).toHaveAttribute("aria-busy", "true");
  await expect(botao).toBeFocused();
  await expect(botao).toHaveAttribute("aria-disabled", "true");
  await expect(botao).not.toHaveAttribute("disabled", /.*/);
  // Outro Enter no meio não recomeça a contagem: ele termina 1,5 s depois do PRIMEIRO.
  await page.waitForTimeout(900);
  await page.keyboard.press("Enter");
  await expect(botao).not.toHaveAttribute("aria-busy", "true", {timeout: 1100});
  await expect(botao).toBeFocused();
  await expect(botao).not.toHaveAttribute("aria-disabled", /.*/);
  await page.keyboard.press("Enter");
  await expect(botao).toHaveAttribute("aria-busy", "true");
});
