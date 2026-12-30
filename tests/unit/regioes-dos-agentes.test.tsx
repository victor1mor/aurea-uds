import {render, screen} from "@testing-library/react";
import {describe, expect, test} from "vitest";
import {AureaProvider, CostMeter, EventStream, HumanApproval, ModelUsage, ToolPermission} from "../../packages/react/src/index";

// Leva 7, do item 05: peça de nome fixo que era REGIÃO — duas na mesma página viravam duas regiões com o mesmo nome na
// lista do leitor de tela (`landmark-unique` do axe).
const PECAS = [
  ["CostMeter", "Cost", <CostMeter spent={3} limit={10}/>],
  ["ModelUsage", "Model usage", <ModelUsage entries={[{id: "a", model: "a", tokens: 10}]}/>],
  ["ToolPermission", "Tool permissions", <ToolPermission tools={[{id: "a", name: "read", permission: "ask"}]}/>],
  ["EventStream", "Events", <EventStream events={[]}/>],
] as const;

describe("dois na mesma página não viram duas regiões com o mesmo nome", () => {
  for (const [peca, nome, no] of PECAS) {
    test(peca, () => {
      const {container} = render(<AureaProvider>{no}{no}</AureaProvider>);
      expect(screen.queryAllByRole("region", {name: nome})).toHaveLength(0);
      // o nome continua: são dois grupos com ele, e o elemento é o mesmo de antes
      const grupos = screen.getAllByRole("group", {name: nome});
      expect(grupos).toHaveLength(2);
      expect(grupos.every((g) => g.tagName === "SECTION" && container.contains(g))).toBe(true);
    });
  }

  test("o app pode pedir a região de volta", () => {
    render(<AureaProvider><CostMeter spent={3} role="region" label="Cost of this run"/></AureaProvider>);
    expect(screen.getByRole("region", {name: "Cost of this run"})).toBeInTheDocument();
  });

  test("o portão de aprovação continua região: o nome dele é o título que o app deu", () => {
    render(<AureaProvider><HumanApproval title="Write to the repository" onApprove={() => {}} onDeny={() => {}}/></AureaProvider>);
    expect(screen.getByRole("region", {name: "Write to the repository"})).toBeInTheDocument();
  });
});
