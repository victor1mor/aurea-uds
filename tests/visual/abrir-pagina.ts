import type {Page} from "@playwright/test";

// ABRIR UMA PÁGINA DA VARREDURA, e tentar de novo UMA vez só quando o WebKit quebra por dentro.
//
// Medido na CI em 02 e 03/10/2026: em 3 de 4 rodadas, a varredura do WebKit morreu com
// `page.goto: WebKit encountered an internal error` (#67 em `pattern-aspectratio-…`, #69 em
// `breadcrumb.html`, #70 em `skeleton.html`), cada vez numa página diferente, que tinha aberto
// normalmente dezenas de vezes na mesma rodada. É defeito do WebKit que vem com o Playwright no
// Linux: a parte de rede dele cai no meio da navegação (microsoft/playwright#42803 e #34450).
// Nas três, a queda veio logo depois de uma página com exemplo vivo numa moldura (`live.js`).
//
// O que isto NÃO faz: esconder página com defeito. Só essa mensagem exata é repetida, só uma vez,
// e se a segunda tentativa cair também o teste reprova com o erro dela. Qualquer outro erro
// sobe na hora. Repetir o teste inteiro (`retries` na configuração) custaria 15 minutos por queda;
// aqui custa uma página.
export const QUEDA_DO_WEBKIT = /WebKit encountered an internal error/;

type Navegavel = Pick<Page, "goto"> & Partial<Pick<Page, "route" | "unroute">>;

// A PÁGINA 404 COMO O SITE A SERVE (AUR-016, decisão do Victor de 14/12/2026: "Testar como no site"). A `404.html` leva
// `<base href="/">`, porque a Cloudflare a serve em QUALQUER endereço (/a/b/c) e os caminhos dela têm de sair da raiz do
// site. No servidor dos testes o site mora em `/apps/catalog/`, e sem isto a página abria sem a folha. Enquanto a 404 está
// aberta, e só os pedidos que saem DELA, a raiz vira `/apps/catalog/` — como na Cloudflare, onde a raiz é o site. A página
// continua passando por TODAS as cobranças da varredura; nenhuma outra página tem o caminho trocado (um caminho errado
// noutra página continua dando 404 e reprovando).
const RAIZ_DO_SITE = "/apps/catalog/";
const PAGINA_404 = /\/404\.html$/;
const naRaizDoSite = new WeakSet<object>();
const comoNoSite = (rota: Parameters<Parameters<Page["route"]>[1]>[0]) => {
  const pedido = rota.request(), de = pedido.frame()?.url() ?? "";
  const alvo = new URL(pedido.url());
  if (!PAGINA_404.test(new URL(de || pedido.url()).pathname) || alvo.pathname.startsWith(RAIZ_DO_SITE)
    || alvo.origin !== new URL(de || pedido.url()).origin) return rota.fallback();
  alvo.pathname = RAIZ_DO_SITE + alvo.pathname.replace(/^\//, "");
  return rota.continue({url: alvo.toString()});
};

export async function abrir(page: Navegavel, url: string, aviso?: (texto: string) => void): Promise<void> {
  if (page.route && page.unroute) {
    const e404 = PAGINA_404.test(url);
    if (e404 && !naRaizDoSite.has(page)) { await page.route("**/*", comoNoSite); naRaizDoSite.add(page); }
    if (!e404 && naRaizDoSite.has(page)) { await page.unroute("**/*", comoNoSite); naRaizDoSite.delete(page); }
  }
  try {
    await page.goto(url);
  } catch (e) {
    if (!QUEDA_DO_WEBKIT.test(String((e as Error)?.message ?? e))) throw e;
    // Fica escrito no relatório e no log da CI: é assim que se mede quantas vezes isso acontece.
    aviso?.(`o WebKit quebrou ao abrir ${url}; segunda tentativa`);
    await page.goto(url);
  }
}
