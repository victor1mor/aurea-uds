// TODO NOME PÚBLICO DO CELULAR APARECE NO APP DE PROVA (item 97, 30/12/2026). O `apps/native-smoke` ficou 5 semanas
// quebrado sem ninguém ver; a CI passou a montá-lo (job `celular` do `ci.yml`), e a montagem só confere o que o app usa.
// Esta trava conta o que ele NÃO usa. A lista só diminui: nome que passar a ser usado sai daqui, e nome público novo
// sem uso reprova.
import {readFileSync} from "node:fs";
import {describe, it, expect} from "vitest";

const SEM_USO_CONHECIDO = [
  "AUREA_UNIVERSAL_STATES", "Accordion", "BottomNavProvider", "ChartLegend", "Chip", "CloseButton", "Combobox",
  "Header", "ICONE_DA_VARIANTE", "IconRegistryProvider", "InputGroup", "InputGroupAddon", "Label", "PasswordField",
  "Textarea", "Toast",
];

const superficie = JSON.parse(readFileSync("packages/contracts/api-surface-native.json", "utf8")) as
  {entryPoints: Record<string, {components?: string[]}>};
const app = readFileSync("apps/native-smoke/App.js", "utf8");

describe("o app de prova do celular usa todo componente público", () => {
  it("o que fica de fora é só a lista conhecida", () => {
    const publicos = Object.entries(superficie.entryPoints)
      .filter(([k]) => !k.endsWith("/icons")).flatMap(([, v]) => v.components ?? []);
    const usados = new Set([...app.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']@aurea-uds\/native[^"']*["']/g)]
      .flatMap((m) => m[1].split(",").map((n) => n.trim().split(/\s+as\s+/)[0]).filter(Boolean)));
    expect(publicos.length, "a lista pública veio vazia").toBeGreaterThan(60);
    // `ALERT_ICONS` é o nome novo do `ICONE_DA_VARIANTE` (item 82), a mesma constante; só entra na conta quando a lista
    // de nomes públicos for regravada, na versão.
    const conhecidos = [...SEM_USO_CONHECIDO, ...(publicos.includes("ALERT_ICONS") ? ["ALERT_ICONS"] : [])];
    expect(publicos.filter((n) => !usados.has(n)).sort()).toEqual(conhecidos.sort());
  });
});
