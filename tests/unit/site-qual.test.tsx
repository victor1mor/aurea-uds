// AUR-016, a ordem nova do site (o Victor, 10/12/2026: "Pode, com um ajuste: mantenha o botão manual do site"): o
// `scripts/site-qual.mjs` escolhe a versão (sempre do npm) e o commit. Cada caso abaixo é uma regra dele.
import {describe, expect, it} from "vitest";
// @ts-expect-error — módulo .mjs sem tipos
import {decidir, commitDasAtestacoes, ultimoVerde, PACOTES} from "../../scripts/site-qual.mjs";

const A = "a".repeat(40), B = "b".repeat(40), C = "c".repeat(40);
const todas = Object.fromEntries((PACOTES as string[]).map((p) => [p, true]));

describe("à mão: o último verde do main, só se a versão dele está no npm", () => {
  it("versão publicada: monta o verde com ela", () => {
    expect(decidir({evento: "workflow_dispatch", ultimoVerde: A, versaoDoMain: "0.113.0", publicadas: todas}))
      .toMatchObject({sha: A, versao: "0.113.0", pular: false});
  });
  it("versão que ainda não está no npm: PARA e diz por quê, com os pacotes que faltam", () => {
    const d = decidir({evento: "workflow_dispatch", ultimoVerde: A, versaoDoMain: "0.114.0", publicadas: {...todas, react: false}});
    expect(d.sha).toBeUndefined();
    expect(d.erro).toMatch(/0\.114\.0.*ainda não está no npm.*@aurea-uds\/react.*Nada foi publicado/);
  });
  it("o último verde é a primeira rodada CONCLUÍDA com sucesso (sem o filtro da API, que pulava a da 0.113.0)", () => {
    expect(ultimoVerde([{status: "in_progress", conclusion: null, head_sha: C}, {status: "completed", conclusion: "failure", head_sha: B},
      {status: "completed", conclusion: "success", head_sha: A}])).toBe(A);
    expect(ultimoVerde([])).toBeUndefined();
  });
  it("sem verde no main: nada é publicado", () => {
    expect(decidir({evento: "workflow_dispatch", ultimoVerde: null}).erro).toMatch(/Nenhum commit verde/);
  });
});

describe("automático: a latest do npm, no commit da atestação — sem desfazer o conserto feito à mão", () => {
  it("versão nova no npm: o commit da atestação, e o relógio publica", () => {
    const noAr = {origem: "npm", versao: "0.113.0", commitDoSite: B};
    expect(decidir({evento: "schedule", latest: "0.114.0", commitDaAtestacao: A, noAr})).toMatchObject({sha: A, versao: "0.114.0", pular: false});
  });
  it("a mesma versão no ar, consertada à mão (outro commit): fica o commit do ar, e o relógio não publica", () => {
    const noAr = {origem: "npm", versao: "0.114.0", commitDoSite: C};
    expect(decidir({evento: "schedule", latest: "0.114.0", commitDaAtestacao: A, noAr})).toMatchObject({sha: C, pular: true});
    // depois de uma CI do main, monta o MESMO commit do ar (para a página de saúde), e não o da atestação
    expect(decidir({evento: "workflow_run", latest: "0.114.0", commitDaAtestacao: A, noAr})).toMatchObject({sha: C, pular: false});
  });
  it("a transição: o site no ar veio do checkout, na versão e no commit da atestação — o relógio não republica", () => {
    const noAr = {origem: "checkout", versao: "0.113.0", commitDoSite: A};
    expect(decidir({evento: "schedule", latest: "0.113.0", commitDaAtestacao: A, noAr})).toMatchObject({sha: A, pular: true});
  });
  it("o site no ar sem a prova (de antes desta mudança): publica a latest", () => {
    expect(decidir({evento: "schedule", latest: "0.113.0", commitDaAtestacao: A, noAr: null})).toMatchObject({sha: A, pular: false});
  });
  it("sem atestação de commit único: nada é publicado", () => {
    expect(decidir({evento: "schedule", latest: "0.113.0", commitDaAtestacao: null, noAr: null}).erro).toMatch(/atestação/);
  });
});

describe("o commit pela atestação do npm", () => {
  const lista = (sha: string, uri = "git+https://github.com/victor1mor/aurea-uds@refs/heads/main") => ({attestations: [
    {predicateType: "https://github.com/npm/attestation/tree/main/specs/publish/v0.1", bundle: {dsseEnvelope: {payload: Buffer.from("{}").toString("base64")}}},
    {predicateType: "https://slsa.dev/provenance/v1", bundle: {dsseEnvelope: {payload: Buffer.from(JSON.stringify(
      {predicate: {buildDefinition: {resolvedDependencies: [{uri, digest: {gitCommit: sha}}]}}})).toString("base64")}}},
  ]});
  it("o mesmo commit nos sete", () => {
    expect(commitDasAtestacoes([lista(A), lista(A)], "victor1mor/aurea-uds")).toBe(A);
  });
  it("commits diferentes, outro repositório ou outra branch: nenhum", () => {
    expect(commitDasAtestacoes([lista(A), lista(B)], "victor1mor/aurea-uds")).toBeNull();
    expect(commitDasAtestacoes([lista(A, "git+https://github.com/outro/aurea-uds@refs/heads/main")], "victor1mor/aurea-uds")).toBeNull();
    expect(commitDasAtestacoes([lista(A, "git+https://github.com/victor1mor/aurea-uds@refs/heads/x")], "victor1mor/aurea-uds")).toBeNull();
    expect(commitDasAtestacoes([null], "victor1mor/aurea-uds")).toBeNull();
  });
});
