// AUR-032 (auditoria da Codex): o seletor de hora do navegador não dizia o passo, o minuto fora da conta, quando o
// `onChange` roda nem que fechar não desfaz. A página do nativo ganhou o exemplo controlado que diz isso, e aqui se prova,
// no site montado, que o que ele diz é o que acontece. No código de antes reprova: a seção não existe.
import {expect, test, type Page} from "@playwright/test";

const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

async function abrir(p: Page) {
  await p.emulateMedia({reducedMotion: "reduce"});
  await p.goto(`${CATALOGO}/native-datepicker.html`, {waitUntil: "networkidle"});
  const secao = p.locator("#the-time-picker-in-the-browser");
  await secao.scrollIntoViewIfNeeded();
  return secao;
}

for (const locale of ["en-US", "pt-BR"]) {
  test.describe(locale, () => {
    test.use({locale});

    test("o passo, o 31, o Enter, o Esc e o minuto que fecha são como o texto diz", async ({page: p}) => {
      const secao = await abrir(p);
      for (const frase of ["steps of 5", "Enter or Space chooses", "there is no cancel", "calls nothing until you choose"])
        await expect(secao).toContainText(frase);
      const ex = secao.locator(".nativo-previa");
      const gatilho = ex.getByRole("button", {name: /Meeting time/});
      await expect(ex).toContainText("onValueChange calls: 0. Value: 09:31.");

      await gatilho.click();
      const janela = p.getByRole("dialog");
      await expect(janela).toBeVisible();
      const colunas = janela.getByRole("listbox");
      const minutos = colunas.nth(1).getByRole("option");
      await expect(minutos).toHaveText(["00", "05", "10", "15", "20", "25", "30", "31", "35", "40", "45", "50", "55"]);

      // A seta só leva o foco; o Enter escolhe, o `onChange` roda e a janela fica.
      await expect(colunas.nth(0).locator("[tabindex='0']")).toBeFocused();
      await p.keyboard.press("ArrowDown");
      await expect(ex).toContainText("onValueChange calls: 0.");
      await p.keyboard.press("Enter");
      await expect(ex).toContainText("onValueChange calls: 1. Value: 10:31.");
      await expect(janela).toBeVisible();

      // O Esc fecha e guarda o que já foi escolhido.
      await p.keyboard.press("Escape");
      await expect(janela).toBeHidden();
      await expect(ex).toContainText("onValueChange calls: 1. Value: 10:31.");

      // O minuto muda o valor e fecha.
      await gatilho.click();
      await janela.getByRole("listbox").nth(1).getByRole("option", {name: "00", exact: true}).click();
      await expect(janela).toBeHidden();
      await expect(ex).toContainText("onValueChange calls: 2. Value: 10:00.");

      // Fechar sem escolher não chama nada: o toque fora.
      await gatilho.click();
      await expect(janela).toBeVisible();
      await p.mouse.click(5, 5);
      await expect(janela).toBeHidden();
      await expect(ex).toContainText("onValueChange calls: 2. Value: 10:00.");
    });
  });
}
