// Item 81 (30/12/2026): as portas do `react` e do `native` só tinham `import`, e quem testa com Jest (que resolve como
// `require`) recebia "Cannot find module '@aurea-uds/react'". Aqui cada porta se resolve desse jeito, de dentro do próprio
// pacote, como o Node faria num app.
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {join, resolve} from "node:path";
import {describe, expect, it} from "vitest";

for (const pacote of ["react", "native"]) {
  const manifesto = join(resolve("packages", pacote), "package.json");
  const {name, exports} = JSON.parse(readFileSync(manifesto, "utf8")) as {name: string; exports: Record<string, unknown>};
  const require_ = createRequire(manifesto);

  describe(`as portas de ${name} também se resolvem com require`, () => {
    // a porta dos ícones é um padrão (`./icons/*`): um nome de verdade a representa
    const portas = Object.keys(exports).filter((p) => !p.includes("*")).concat(pacote === "native" ? ["./icons/house"] : []);
    it.each(portas)("%s", (porta) => {
      expect(() => require_.resolve(name + porta.slice(1))).not.toThrow();
    });
  });
}
