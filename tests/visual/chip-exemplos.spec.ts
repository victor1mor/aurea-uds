import {test, expect} from "@playwright/test";

// OS EXEMPLOS PRÓPRIOS DO CHIP (a revalidação da Codex da 0.115.0, 12/12/2026): a contagem no canto funciona na página do
// Chip como num app — chega um pedido (o número sobe), tudo sai (o número some no zero), "Show zero" mostra o 0 e "Hide the
// count" esconde o número sem tirar o botão do lugar. E os 18 tons aparecem, cada um num Chip.
// Provado contra o defeito: na página da 0.115.0 o Chip não tem esses exemplos, e o teste não acha o "Orders".

// O site medido; `AUREA_CATALOGO` aponta outro (a cópia do site de antes, para provar que a prova reprova o defeito).
const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

test("o Chip: os 18 tons e a contagem que some, mostra o zero e se esconde", async ({page: p}) => {
  // A sanfona do exemplo anda ao abrir; com "menos movimento" ela abre na hora.
  await p.emulateMedia({reducedMotion: "reduce"});
  await p.setViewportSize({width: 1280, height: 900});
  await p.goto(`${CATALOGO}/chip.html`, {waitUntil: "networkidle"});
  const tons = p.locator(".comp-exemplo").filter({has: p.locator("summary", {hasText: "Every tone, in three groups"})});
  await expect(tons.locator(".badge")).toHaveCount(18);
  await p.locator("summary", {hasText: "A count on the corner"}).click();
  const ex = p.locator(".comp-exemplo").filter({has: p.locator("summary", {hasText: "A count on the corner"})});
  // Rola até a CAIXA do exemplo, que fica; o que está dentro dela é trocado quando a parte viva acende (o botão achado
  // antes sai da página no meio da rolagem — a CI do pedido #209 reprovou assim). Só depois de acesa se acha o botão.
  const vivo = ex.locator("[data-vivo]").first();
  await vivo.scrollIntoViewIfNeeded();
  await expect(vivo).toHaveAttribute("data-ligada", "sim");
  const botao = ex.getByRole("button", {name: /^Orders, \d+ to ship$/});
  const numero = ex.locator(".badge-overlay");
  await expect(numero).toHaveText("2");
  await ex.getByRole("button", {name: "An order arrives"}).click();
  await expect(numero).toHaveText("3");
  await expect(botao).toHaveAccessibleName("Orders, 3 to ship");
  await ex.getByRole("button", {name: "Ship them all"}).click();
  await expect(numero).toHaveCount(0);
  await ex.getByRole("switch", {name: "Show zero"}).click();
  await expect(numero).toHaveText("0");
  const antes = await botao.boundingBox();
  await ex.getByRole("switch", {name: "Hide the count"}).click();
  await expect(numero).toHaveCount(0);
  expect(await botao.boundingBox(), "o botão não sai do lugar").toEqual(antes);
});
