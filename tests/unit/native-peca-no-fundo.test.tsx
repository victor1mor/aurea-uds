// A AUDITORIA DA LEVA 7 (30/12/2026), o par do item 28 da web: a peça da mesma cor do fundo sumia. No cartão `inset`
// (trilhos, etiqueta, selo, código, controle segmentado), no cartão e na janela (o aviso) e no cartão de erro (o selo de
// erro) ela ganha o texto a 10% (ADR-0072); o controle e o aviso, que têm letra em cima, 6%. Gold e Ember, claro e escuro. Fora dali nada muda.
import {render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {
  Alert, AureaProvider, Badge, Card, Code, Dialog, Progress, SegmentedControl, Slider, TagGroup,
  resolverTokens, type AureaBrand,
} from "../../packages/native/src/index.js";
import {misturaOpaca, preenchimento} from "../../packages/native/src/estilos.js";

beforeEach(() => __limpar());

const luz = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((soma, c, i) => soma + c * [0.2126, 0.7152, 0.0722][i]!, 0);
const contraste = (a: string, b: string) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};

const plano = (estilo: unknown) => (StyleSheet.flatten(estilo as never) ?? {}) as Record<string, string>;
const NOMES = ["View", "Animated.View", "Text", "Animated.Text", "Pressable"];
/** Todo fundo pintado na tela. */
const fundos = () => NOMES.flatMap((n) => __instancias(n))
  .map((p) => plano(typeof p.style === "function" ? (p.style as (e: object) => unknown)({pressed: false}) : p.style).backgroundColor)
  .filter(Boolean);

describe.each([["Gold", undefined], ["Ember", "ember"]] as const)("%s", (_nome, marca) => {
  describe.each(["light", "dark"] as const)("tema %s", (tema) => {
    const t = resolverTokens(tema, "comfortable", undefined, marca as AureaBrand | undefined);
    const dez = preenchimento(t, 2);
    const desenhar = (peca: React.ReactElement) =>
      render(<AureaProvider theme={tema} brand={marca as AureaBrand | undefined}>{peca}</AureaProvider>);

    it.each([
      ["o trilho do `Progress`", <Progress value={40} label="Envio" />],
      ["o trilho do `Slider`", <Slider label="Volume" defaultValue={40} />],
      ["a etiqueta", <TagGroup label="Áreas" items={[{id: "a", label: "Design"}]} />],
      ["o selo neutro", <Badge>Novo</Badge>],
      ["o código", <Code>npm i</Code>],
    ])("no cartão `inset`, %s ganha o texto a 10%%", (_peca, peca) => {
      desenhar(peca);
      expect(fundos()).not.toContain(dez);
      __limpar();
      desenhar(<Card variant="inset">{peca}</Card>);
      expect(fundos()).toContain(dez);
    });

    it("o controle segmentado no `inset` leva 6%, e o selo neutro dele 10% em qualquer lugar", () => {
      const itens = [{value: "a", label: "Mensal"}, {value: "b", label: "Anual", badge: "-20%"}];
      desenhar(<SegmentedControl label="Plano" items={itens} value="a" onChange={() => {}} />);
      expect(fundos()).toContain(dez);
      expect(fundos()).not.toContain(preenchimento(t, 1));
      __limpar();
      desenhar(<Card variant="inset"><SegmentedControl label="Plano" items={itens} value="a" onChange={() => {}} /></Card>);
      expect(fundos()).toContain(preenchimento(t, 1));
    });

    it.each([
      ["no cartão", (a: React.ReactElement) => <Card>{a}</Card>],
      ["na janela", (a: React.ReactElement) => <Dialog open title="Envio" onClose={() => {}}>{a}</Dialog>],
    ])("o aviso %s deixa de ser da cor do fundo", (_onde, envolver) => {
      desenhar(<Alert title="Salvo">Tudo certo.</Alert>);
      expect(fundos()).toContain(t.color.card);
      expect(fundos()).not.toContain(dez);
      __limpar();
      desenhar(envolver(<Alert title="Salvo">Tudo certo.</Alert>));
      expect(fundos()).toContain(preenchimento(t, 1));
    });

    it("o título e o texto do aviso se leem no fundo novo, nos quatro estados", () => {
      const c = t.color;
      const fundo = misturaOpaca(c.foreground, c.card, 0.06);
      for (const letra of [c.info400 ?? c.info, c.success400 ?? c.success, c.warning400 ?? c.warning, c.danger400 ?? c.destructive, c.mutedForeground]) {
        expect(contraste(letra, fundo)).toBeGreaterThanOrEqual(4.5);
      }
    });

    it("no cartão de erro, o selo de erro se separa do fundo e a letra vai para a do texto", () => {
      desenhar(<Card variant="danger"><Badge tone="danger">Falhou</Badge></Card>);
      expect(fundos()).toContain(dez);
      const letra = plano(__instancias("Text").filter((p) => String(p.children) === "Falhou").at(-1)!.style).color;
      expect(letra).not.toBe(t.color.danger400 ?? t.color.destructive);
    });

    it("no cartão de contorno e no amarelo, o aviso fica como era", () => {
      desenhar(<><Card variant="outline"><Alert title="Salvo">Ok.</Alert></Card>
        <Card variant="danger"><Alert title="Salvo">Ok.</Alert></Card></>);
      expect(fundos()).not.toContain(dez);
    });
  });
});
