import {test, expect} from "@playwright/test";
import {readdirSync} from "node:fs";
import {join} from "node:path";

// UM BOTÃO PRINCIPAL POR EXEMPLO (a verificação da 1.0, item 47). Desde a 0.71.0 o `Button` sem variação é o principal, e
// vários exemplos ficaram com dois ou mais amarelos lado a lado — o contrário do que o próprio site manda. Em cada página de
// peça, de padrão e de guia: no máximo um `.btn-primary` ligado por caixa de exemplo; fora das caixas (os desenhos dos
// guias e do índice), no máximo um por grupo de irmãos. Desativado não conta. As telas inteiras (blocos e receitas) ficam
// fora: têm várias áreas, cada uma com a sua ação.
// Provado contra o defeito: com o site da 0.118.0 reprova o cartão, o ContainerScope, o ButtonGroup, os dois guias e mais.

// O site medido; `AUREA_CATALOGO` aponta outro (a cópia do site de antes, para provar que a prova reprova o defeito).
const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

// As exceções, cada uma com o motivo: o MESMO botão repetido para mostrar uma propriedade, ou peças que são um controle só.
const EXCECOES: Record<string, string> = {
  "Button|Sizes": "o mesmo botão nos cinco tamanhos",
  "Button|Finishes for a whole area": "com e sem o brilho, lado a lado",
  "IconButton|Finishes for a whole area": "com e sem o brilho, lado a lado",
  "ButtonGroup|Every variant": "um grupo por variante; o principal é uma delas",
  "Cluster|Align": "a mesma fileira, uma por valor do eixo",
  "ContainerScope|": "a mesma barra em duas larguras, que é o que o exemplo compara",
  "Field|Labels beside the field": "dois formulários, cada um com o seu botão de enviar",
  "Stack|Align": "a mesma coluna, uma por valor do eixo",
  "Stack|Justify": "a mesma coluna, uma por valor do eixo",
  "CodeBlock|Example box": "duas caixas de exemplo, cada uma com o seu botão",
  "HumanApproval|Risk": "o botão Approve é da própria peça, um por nível de risco",
  "pattern-dropdownmenu-a-primary-action-with-variants-behind-it|": "o botão dividido é um controle só",
};

test("cada exemplo tem no máximo um botão principal", async ({page: p}) => {
  test.setTimeout(180_000);
  const paginas = readdirSync(join(process.cwd(), "apps/catalog"))
    .filter((f) => f.endsWith(".html") && !/^(block-|recipe-|showcase|index\.)/.test(f));
  expect(paginas.length).toBeGreaterThan(200);
  await p.goto(`${CATALOGO}/card.html`);
  const achados: string[] = await p.evaluate(async ({base, paginas}) => {
    const ligado = (b: Element) => !b.matches("[disabled],[aria-disabled='true'],[data-disabled]");
    const saida: string[] = [];
    for (let i = 0; i < paginas.length; i += 24) {
      await Promise.all(paginas.slice(i, i + 24).map(async (nome) => {
        const doc = new DOMParser().parseFromString(await (await fetch(`${base}/${nome}`)).text(), "text/html");
        const pagina = nome.replace(/\.html$/, "");
        const grupos = new Map<Element, Element[]>();
        for (const botao of doc.querySelectorAll(".btn-primary")) {
          if (!ligado(botao) || botao.closest("pre,[data-panel='code']")) continue;
          const dono = botao.closest("[data-panel='preview']") ?? botao.parentElement!;
          grupos.set(dono, [...(grupos.get(dono) ?? []), botao]);
        }
        for (const [dono, botoes] of grupos) {
          if (botoes.length < 2) continue;
          const nomeDoExemplo = dono.closest("details")?.querySelector(".comp-ex-texto b")?.textContent?.trim() ?? "";
          const vivo = dono.getAttribute("data-vivo");
          const peca = vivo && !vivo.startsWith("padrao/") ? vivo.split(":")[0]! : pagina;
          saida.push(`${nome} · ${peca}|${nomeDoExemplo} · ${botoes.map((b) => (b.textContent ?? "").trim().slice(0, 20) || b.getAttribute("aria-label")).join(" / ")}`);
        }
      }));
    }
    return saida.sort();
  }, {base: CATALOGO, paginas});

  const fora = achados.filter((linha) => !(linha.split(" · ")[1]! in EXCECOES));
  expect(fora).toEqual([]);
});
