import {test, expect} from "@playwright/test";

// Lote 145 · A ÂNCORA DA `MessageList` CONTA DA CAIXA, NÃO DA TELA (o Victor, na bancada: "Bancada Aprovada", 04/12/2026;
// o achado é do lote 141). A lista guarda onde estava a mensagem do alto para devolvê-la ao mesmo lugar quando entram
// mensagens. Ela guardava a posição na TELA: se a caixa que rola andasse na tela entre a medida e a correção (no banco
// estreito, a rodinha que entra fora da caixa a empurra 48), a conversa saía do lugar DENTRO da caixa, pelo tanto que a
// caixa andou. Agora a posição se mede a partir do topo da caixa.
//
// A prova: no mesmo aviso de rolagem em que a lista mede, um espaço de 48 entra ACIMA da caixa e a empurra para baixo;
// depois de chegarem as antigas, a mensagem do alto tem de estar no mesmo lugar dentro da caixa.
// Provado contra o defeito: com a `MessageList` da 0.108.0, a mensagem sai 48 do lugar.
const APP = process.env.AUREA_LOTE_H ?? "/apps/keyboard-probe/out/lote-h.html";

test("a mensagem do alto fica no lugar dentro da caixa, mesmo se a caixa anda na tela", async ({page: p}) => {
  await p.setViewportSize({width: 900, height: 900});
  await p.goto(`${APP}?rapido`, {waitUntil: "networkidle"});
  await p.evaluate(() => document.fonts.ready);
  const antes = await p.evaluate(() => JSON.parse(document.getElementById("janela")!.textContent!).primeira as number);

  // O ouvinte de rolagem entra DEPOIS do da lista: quando ele roda, a lista já mediu a âncora.
  const alvo = await p.evaluate(() => new Promise<{id: string; dentro: number}>((pronto) => {
    const sc = document.getElementById("rolador")!;
    sc.addEventListener("scroll", () => {
      const topo = sc.getBoundingClientRect().top;
      const m = Array.from(sc.querySelectorAll<HTMLElement>("[data-message-id]")).find((x) => x.getBoundingClientRect().top >= topo)!;
      const res = {id: m.dataset.messageId!, dentro: m.getBoundingClientRect().top - topo};
      const espaco = document.createElement("div");
      espaco.style.cssText = "height:48px;flex:none";
      sc.parentElement!.insertBefore(espaco, sc);
      pronto(res);
    }, {once: true});
    sc.scrollTop = 0;
  }));
  // A caixa andou na tela (o espaço entrou acima dela) e as antigas chegaram em cima.
  await expect.poll(async () => p.evaluate(() => JSON.parse(document.getElementById("janela")!.textContent!).primeira as number))
    .toBeLessThan(antes);
  // O mesmo critério das provas AN-02 (`lote-h.spec.ts`): no máximo 1 — as mensagens têm altura fracionada (…,906) e o
  // WebKit só rola em números inteiros (medido: +0,91 no WebKit, −0,09 no Chromium). O defeito era 48 ou mais.
  await expect.poll(async () => p.evaluate(({i, d}) => {
    const sc = document.getElementById("rolador")!;
    return Math.abs(document.querySelector(`[data-message-id="${i}"]`)!.getBoundingClientRect().top - sc.getBoundingClientRect().top - d);
  }, {i: alvo.id, d: alvo.dentro}), {message: `a ${alvo.id} tem de ficar a ${alvo.dentro} do topo da caixa`}).toBeLessThanOrEqual(1);
});
