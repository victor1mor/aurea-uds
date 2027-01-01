// A leva 9 (01/01/2027), sessão L: `onCheckedChange` no `Checkbox` e no `Radio` da web, como no `Switch`. Provado contra o
// defeito: com o `markup.tsx` de antes, ele não roda (e o React reclama do atributo desconhecido).
import {fireEvent, render, screen} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {Checkbox, Radio, RadioGroup} from "../../packages/react/src/index.js";

describe("onCheckedChange na web", () => {
  it.each([["default", undefined], ["pill", "pill"]] as const)("Checkbox (%s): roda antes do onChange", (_, variant) => {
    const ordem: string[] = [];
    render(<Checkbox label="a" variant={variant} onCheckedChange={(v) => ordem.push(`c${v}`)}
      onChange={(e) => ordem.push(`o${e.currentTarget.checked}`)} />);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("checkbox"));
    expect(ordem).toEqual(["ctrue", "otrue", "cfalse", "ofalse"]);
  });
  it("Radio: avisa quando passa a ser o escolhido, também dentro do RadioGroup", () => {
    const ordem: string[] = [];
    let valor = "";
    render(<><RadioGroup label="g" name="g" onValueChange={(v: string) => { valor = v; }}>
      <Radio label="um" value="1" onCheckedChange={(v) => ordem.push(`um ${v}`)} />
      <Radio label="dois" value="2" onCheckedChange={(v) => ordem.push(`dois ${v}`)} />
    </RadioGroup></>);
    fireEvent.click(screen.getByRole("radio", {name: "dois"}));
    expect(ordem).toEqual(["dois true"]);
    expect(valor).toBe("2");
  });
});
