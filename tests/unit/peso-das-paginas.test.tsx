// O peso das páginas do site (V27-06, 01/01/2027): nenhuma passa de 10% acima da medida de partida.
import {afterAll, describe, expect, it} from "vitest";
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {randomBytes} from "node:crypto";
// @ts-expect-error — módulo .mjs sem tipos
import {pedidos, pesadas, pesar} from "../../scripts/peso-das-paginas.mjs";

const pasta = mkdtempSync(join(tmpdir(), "aurea-peso-"));
afterAll(() => rmSync(pasta, {recursive: true, force: true}));

describe("o que a página pede", () => {
  it("folhas e scripts, uma vez cada, sem ícone, endereço oficial nem o que é de fora", () => {
    expect(pedidos('<link rel="canonical" href="https://aureauds.dev/x"><link rel="icon" href="/favicon.ico">'
      + '<link rel="stylesheet" href="./assets/a.css"><link href="/assets/b.css?v=1" rel="stylesheet">'
      + '<script src="./assets/a.js" defer></script><script src="./assets/a.js"></script><script>1</script>'
      + '<script src="https://fora.invalid/c.js"></script>')).toEqual(["assets/a.js", "assets/a.css", "assets/b.css"]);
  });
  it("o peso soma o HTML e o que ela pede: script maior pesa em toda página que o usa", () => {
    mkdirSync(join(pasta, "assets"));
    writeFileSync(join(pasta, "a.html"), '<script src="./assets/x.js"></script>');
    writeFileSync(join(pasta, "b.html"), "<p>sem script</p>");
    writeFileSync(join(pasta, "assets/x.js"), randomBytes(1000));
    const antes = pesar(pasta);
    writeFileSync(join(pasta, "assets/x.js"), randomBytes(5000));
    const depois = pesar(pasta);
    expect(depois["a.html"] - antes["a.html"]).toBeGreaterThan(3900);
    expect(depois["b.html"]).toBe(antes["b.html"]);
  });
});

describe("o limite", () => {
  const partida = {"a.html": 1000, "b.html": 3000};
  it("até 10% a mais passa; acima, reprova e diz quanto era", () => {
    expect(pesadas({"a.html": 1100, "b.html": 2000}, partida)).toEqual([]);
    expect(pesadas({"a.html": 1101}, partida)).toEqual([{pagina: "a.html", peso: 1101, limite: 1100, antes: 1000, nova: false}]);
  });
  it("página nova: até o peso da mais pesada", () => {
    expect(pesadas({"nova.html": 3000}, partida)).toEqual([]);
    expect(pesadas({"nova.html": 3001}, partida)).toHaveLength(1);
  });
  it("a CI monta o site e confere, sem dispensa", () => {
    const yml = readFileSync(".github/workflows/ci.yml", "utf8").replace(/\r\n/g, "\n");
    const i = yml.indexOf("node scripts/peso-das-paginas.mjs");
    expect(i).toBeGreaterThan(yml.indexOf("run: pnpm build\n"));
    const bloco = yml.slice(yml.lastIndexOf("- name:", i), yml.indexOf("- name:", i));
    expect(bloco).toContain("montar-site.mjs");
    expect(bloco).not.toMatch(/--write|continue-on-error|^\s+if:/m);
  });
});
