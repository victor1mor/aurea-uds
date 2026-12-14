// O verificador de props do app de teste do nativo (`apps/native-smoke/conferir-props.mjs`) cobre o `Input` (a
// reauditoria da Codex da 0.115.1, 14/12/2026: ele saía "sem gate"). Três causas, cada uma com a sua prova:
//   1. o comentário com `() => void` dentro do `Omit<TextInputProps, ...>` partia a herança e deixava o `Input` aberto;
//   2. o `Omit` não valia sobre a base do React Native — o `accessibilityLabel` tirado pela Aurea voltava pelo RN;
//   3. as props do campo de texto do RN (`maxLength`, `returnKeyType`...) não eram lidas.
// Provado contra o defeito: no `dcd79fe57`, o arquivo com `<Input accessibilityLabel>` e `<Input inventado>` sai OK,
// com "sem gate (1): Input".
import {spawnSync} from "node:child_process";
import {mkdtempSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {describe, expect, it} from "vitest";

const SCRIPT = join(__dirname, "..", "..", "apps", "native-smoke", "conferir-props.mjs");
function conferir(app?: string) {
  const env = {...process.env};
  if (app != null) {
    const pasta = mkdtempSync(join(tmpdir(), "conferir-props-"));
    env.AUREA_APP_JS = join(pasta, "App.js");
    writeFileSync(env.AUREA_APP_JS, app);
  } else delete env.AUREA_APP_JS;
  const r = spawnSync(process.execPath, [SCRIPT], {env, encoding: "utf-8"});
  return {status: r.status, saida: `${r.stdout}${r.stderr}`};
}

describe("conferir-props: o Input do nativo", () => {
  it("o App.js de verdade passa, e o Input não fica mais sem conferência", () => {
    const r = conferir();
    expect(r.status, r.saida).toBe(0);
    expect(r.saida).not.toMatch(/sem gate[^\n]*Input/);
  });

  it("reprova o nome que o Input não tem e o que a Aurea tira do TextInput", () => {
    const r = conferir('<Input inventado="x" />\n<Input accessibilityLabel="Nome" />\n<Input editable={false} />\n');
    expect(r.status).toBe(1);
    expect(r.saida).toContain('InputProps nao tem "inventado"');
    expect(r.saida).toContain('InputProps nao tem "accessibilityLabel"');
    expect(r.saida).toContain('InputProps nao tem "editable"');
  });

  it("aceita as props do campo de texto do React Native que o Input repassa", () => {
    const r = conferir('<Input maxLength={3} returnKeyType="next" autoFocus onSubmitEditing={f} textContentType="emailAddress" />\n');
    expect(r.status, r.saida).toBe(0);
  });
});
