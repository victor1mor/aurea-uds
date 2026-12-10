// Registra o desvio do `scripts/aurea-instalada.mjs` no Node: `node --import ./scripts/aurea-instalada-registro.mjs …`.
// Sem `AUREA_SITE_PACOTES`, o gancho deixa tudo passar como sempre.
import {registerHooks} from "node:module";
import {ganchoDoNode} from "./aurea-instalada.mjs";

registerHooks(ganchoDoNode());
