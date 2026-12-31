// AUR-035 (auditoria da Codex): dez valores das props do `Chip` só tinham exemplo na página do `Badge`. Aqui se cobra que
// cada um apareça num exemplo com o nome Chip, no código e na prévia (o que a prévia desenha). No código de antes reprova
// nos dez.
import {describe, expect, it} from "vitest";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
// @ts-expect-error — conteúdo do catálogo, em .mjs sem tipos
import STARTERS from "../../apps/catalog/content/_starters.mjs";

const exemplos = STARTERS.Chip.examples;
const codigo = exemplos.map((e: any) => e.code).join("\n");
const desenho = exemplos.map((e: any) => renderToStaticMarkup(createElement(e.render))).join("\n");

/** O trecho no código, e a marca que a peça põe no HTML. */
const DEZ: Array<[string, RegExp, RegExp]> = [
  ["emphasis flat", /<Chip [^>]*emphasis="flat"/, /badge-flat/],
  ["emphasis outline", /<Chip [^>]*emphasis="outline"/, /badge-outline/],
  ["dot", /<Chip [^>]*\bdot\b/, /badge-dot/],
  ["fit content", /<Chip [^>]*fit="content"/, /badge-fit/],
  ["anchor bottom-end", /<Chip [^>]*anchor="bottom-end"/, /badge-at-bottom-end/],
  ["anchor bottom-start", /<Chip [^>]*anchor="bottom-start"/, /badge-at-bottom-start/],
  ["anchor top-start", /<Chip [^>]*anchor="top-start"/, /badge-at-top-start/],
  ["anchorShape circle", /<Chip [^>]*anchorShape="circle"/, /badge-on-circle/],
  ["ring false", /<Chip [^>]*ring=\{false\}/, /data-ring="false"/],
  ["ring true", /<Chip [^>]*\bring>/, /<span class="badge [^"]*"[^>]*data-ring="true"/],
];

describe("os dez valores do Chip têm exemplo com o nome Chip", () => {
  it.each(DEZ)("%s: no código e na prévia", (_, noCodigo, naPrevia) => {
    expect(codigo).toMatch(noCodigo);
    expect(desenho).toMatch(naPrevia);
  });
});
