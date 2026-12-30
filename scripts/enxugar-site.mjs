// Aurea — o site publicado sem o peso que não serve a quem visita (item 52 da prontidão da 1.0, 30/12/2026). Só em
// `site-dist/`: no repositório a folha e o script continuam comentados, que é onde se lê e se mede.
//   • as folhas saem sem comentário e sem espaço entre as partes (o mesmo `compactar()` da folha do pacote). Eram 412 KB de
//     anotação interna, baixados antes do primeiro desenho;
//   • o `catalog.js`, escrito à mão, sai sem comentário. Os outros já saem do empacotador; o que sobra neles é licença de terceiros;
//   • as fontes moram DENTRO da folha (`data:`): quando a folha chega, elas chegam. Com `swap`, o navegador ainda desenhava um
//     quadro com a fonte do sistema e o título do Início pulava (0,15 de salto). Com `block`, ele espera esse quadro.
import {readdirSync, readFileSync, writeFileSync} from "node:fs";
import {createRequire} from "node:module";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {compactar} from "./compactar-css.mjs";

export const folhaDoSite = (css) => compactar(css).replace(/font-display:\s*swap/g, "font-display:block");

export async function enxugar(destino) {
  // O `vite` é do catálogo (é ele que monta as caixas vivas).
  const doCatalogo = createRequire(new URL("../apps/catalog/package.json", import.meta.url));
  const {minifySync} = await import(pathToFileURL(doCatalogo.resolve("vite")).href);
  const pasta = join(destino, "assets");
  for (const nome of readdirSync(pasta)) {
    const caminho = join(pasta, nome);
    if (nome.endsWith(".css")) writeFileSync(caminho, folhaDoSite(readFileSync(caminho, "utf8")));
    else if (nome === "catalog.js") {
      const r = minifySync(nome, readFileSync(caminho, "utf8"), {compress: false, mangle: false});
      if (r.errors?.length) throw new Error(`enxugar-site: ${nome}: ${r.errors[0].message}`);
      writeFileSync(caminho, r.code);
    }
  }
}
