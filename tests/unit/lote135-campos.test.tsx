// O LOTE 135 (02/12/2026) · os campos de TEXTO com vida (o 1.0-G, a onda 3, o grupo Campos) — a parte da web que se prova sem
// navegador. O movimento em si se mede na bancada e no navegador; aqui ficam:
//   1. o `Field` com `disabled` e `size` (os nomes do nativo), que chegam ao campo de dentro — o do campo vence;
//   2. o `InputGroup` com `disabled` e `size`: o campo do meio e os BOTÕES dos adornos; o texto e o ícone ficam;
//   3. o `NumberField` com `size` (a classe do degrau, como o `PasswordField`);
//   4. o `PasswordField` com `leading` e `formatOnBlur`, e o olho que é UM desenho (o risco por cima, pela folha);
//   5. a linha de ajuda e a de erro do `Field`: em repouso, o HTML de antes; a que some sai da página (sem movimento, na hora);
//   6. a folha: o número que rola esconde o texto do campo só durante o rolo, e o risco anda com a mola do token.
// Provado contra o defeito: com o código de antes (sem as props novas, o olho trocando de glifo, sem as regras do CSS), cada
// bloco reprova.
import {fireEvent, render, screen} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {
  Button, Field, Icon, Input, InputGroup, InputGroupAddon, NumberField, PasswordField, Range,
} from "../../packages/react/src/index";

const raiz = join(__dirname, "..", "..");
const core = readFileSync(join(raiz, "packages/core/src/aurea.css"), "utf8");
const regra = (seletor: string) => {
  const i = core.indexOf(seletor + " {");
  return i < 0 ? "" : core.slice(i, core.indexOf("}", i));
};

describe("1 · Field: disabled e size chegam ao campo de dentro", () => {
  it("o `disabled` do Field desliga o campo", () => {
    render(<Field label="Plano" disabled><Input defaultValue="Pro" /></Field>);
    expect((screen.getByLabelText("Plano") as HTMLInputElement).disabled).toBe(true);
  });
  it("o `size` do Field vira o degrau do campo; o do campo vence", () => {
    const {container} = render(<>
      <Field label="Cupom" size="sm"><Input /></Field>
      <Field label="Nome" size="sm"><Input size="lg" /></Field>
    </>);
    const [a, b] = container.querySelectorAll("input");
    expect(a.className).toContain("input-sm");
    expect(b.className).toContain("input-lg");
    expect(b.className).not.toContain("input-sm");
  });
  it("o campo que diz `disabled={false}` vence o Field", () => {
    render(<Field label="Nota" disabled><Input disabled={false} /></Field>);
    expect((screen.getByLabelText("Nota") as HTMLInputElement).disabled).toBe(false);
  });
  it("o `size` não vai ao `Range` (ele não tem degrau)", () => {
    const {container} = render(<Field label="Volume" size="lg"><Range defaultValue={50} /></Field>);
    expect(container.querySelector("input")!.getAttribute("size")).toBeNull();
  });
});

describe("2 · InputGroup: disabled e size", () => {
  it("o `disabled` desliga o campo do meio e o botão do adorno; o texto do adorno fica", () => {
    render(<InputGroup disabled>
      <InputGroupAddon>https://</InputGroupAddon>
      <Input aria-label="Domínio" />
      <InputGroupAddon side="end" layout="inline"><Button variant="ghost" onClick={() => {}}>Copiar</Button></InputGroupAddon>
    </InputGroup>);
    expect((screen.getByLabelText("Domínio") as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole("button", {name: "Copiar"}) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText("https://")).toBeTruthy();
  });
  it("o `size` vira o degrau do campo do meio; o do campo vence", () => {
    const {container} = render(<>
      <InputGroup size="lg"><Input aria-label="A" /></InputGroup>
      <InputGroup size="lg"><Input aria-label="B" size="sm" /></InputGroup>
    </>);
    const [a, b] = container.querySelectorAll("input");
    expect(a.className).toContain("input-lg");
    expect(b.className).toContain("input-sm");
  });
  it("sem as props, nada muda (o botão continua ligado)", () => {
    render(<InputGroup><Input aria-label="C" /><InputGroupAddon side="end" layout="inline"><Button onClick={() => {}}>Ir</Button></InputGroupAddon></InputGroup>);
    expect((screen.getByRole("button", {name: "Ir"}) as HTMLButtonElement).disabled).toBe(false);
  });
});

describe("3 · NumberField: size", () => {
  it("o degrau vira classe no grupo (as variáveis dele não passam de pai para filho); sem ele, nenhuma", () => {
    const {container} = render(<>
      <NumberField label="Pequeno" size="sm" defaultValue={1} />
      <NumberField label="Normal" defaultValue={1} />
    </>);
    const [a, b] = container.querySelectorAll(".number-field-group");
    expect(a.className).toContain("number-field-sm");
    expect(b.className).not.toMatch(/number-field-(sm|md|lg)/);
  });
  it("a folha dá a altura do degrau ao grupo", () => {
    expect(regra(".number-field-sm")).toContain("--step-h:var(--control-h-sm)");
    expect(regra(".number-field-lg")).toContain("--step-h:var(--control-h-lg)");
    expect(core).toMatch(/\.number-field-group:where\(\.number-field-sm,[^)]*\) \{ block-size:var\(--step-h\)/);
  });
});

describe("4 · PasswordField: leading, formatOnBlur e o olho", () => {
  it("o `leading` entra antes do campo, dentro da mesma caixa", () => {
    const {container} = render(<PasswordField aria-label="Senha" leading={<Icon name="lock" />} />);
    const grupo = container.querySelector(".input-group")!;
    const filhos = [...grupo.children];
    expect(filhos[0].className).toContain("input-group-addon");
    expect(filhos[1].tagName).toBe("INPUT");
  });
  it("o `formatOnBlur` reescreve o texto quando o foco sai", () => {
    render(<PasswordField aria-label="Senha" formatOnBlur={(t) => t.trim()} defaultValue="  abc  " />);
    const campo = screen.getByLabelText("Senha") as HTMLInputElement;
    fireEvent.blur(campo);
    expect(campo.value).toBe("abc");
  });
  it("o olho é UM desenho nos dois estados: o glifo `eye` e o risco por cima; o grupo marca a senha à vista", () => {
    const {container} = render(<PasswordField aria-label="Senha" />);
    const svg = () => container.querySelector(".input-group-addon svg")!;
    const antes = svg();
    expect(antes.querySelector("use")!.getAttribute("href")).toMatch(/#i-eye$/);
    expect(antes.querySelectorAll("line.password-eye-slash")).toHaveLength(2);
    const botao = screen.getByRole("button", {name: "Show password"});
    expect(container.querySelector("[data-password-visible]")).toBeNull();
    fireEvent.click(botao);
    expect(container.querySelector("[data-password-visible]")).not.toBeNull();
    // o MESMO nó: trocar de desenho remontaria o ícone, e o risco não teria de onde andar
    expect(svg()).toBe(antes);
  });
  it("o `disabled` desliga o olho junto (antes ele continuava apertável)", () => {
    render(<PasswordField aria-label="Senha" disabled />);
    expect((screen.getByRole("button", {name: "Show password"}) as HTMLButtonElement).disabled).toBe(true);
  });
  it("a folha: o risco anda com a mola suave ao aparecer e com o tempo rápido ao sair", () => {
    expect(regra("[data-password-visible] .password-eye-slash")).toContain("var(--spring-smooth)");
    expect(regra(".password-eye-slash")).toContain("var(--duration-fast)");
  });
});

describe("5 · Field: a linha de ajuda e a de erro", () => {
  it("em repouso, o HTML de antes: um `span` com a classe e o id, o texto inteiro", () => {
    const {container} = render(<Field label="E-mail" description="Usamos só para o recibo." error="Falta o @"><Input /></Field>);
    const desc = container.querySelector(".field-description")!, erro = container.querySelector(".field-error")!;
    expect(desc.tagName).toBe("SPAN");
    expect(desc.textContent).toBe("Usamos só para o recibo.");
    expect(desc.children).toHaveLength(0);
    expect(erro.textContent).toBe("Falta o @");
    expect(erro.children).toHaveLength(0);
    expect(screen.getByLabelText("E-mail").getAttribute("aria-describedby")).toContain(erro.id);
  });
  it("o erro que some sai da página (sem movimento, na hora), e o que volta volta inteiro", () => {
    const {container, rerender} = render(<Field label="E-mail" error="Falta o @"><Input /></Field>);
    rerender(<Field label="E-mail"><Input /></Field>);
    expect(container.querySelector(".field-error")).toBeNull();
    rerender(<Field label="E-mail" error="Domínio inválido"><Input /></Field>);
    expect(container.querySelector(".field-error")!.textContent).toBe("Domínio inválido");
  });
});

describe("6 · a folha do número que rola", () => {
  it("o texto do campo some SÓ durante o rolo, e a camada não pega o clique", () => {
    expect(regra(".number-field-group[data-rolling] > .number-field-input")).toContain("color:transparent");
    expect(regra(".number-field-roll")).toContain("pointer-events:none");
  });
  it("a camada do rolo e a do código se posicionam pela tela, e não por `offsetTop` (o número sumia durante o rolo)", () => {
    // na hora da medida o grupo ainda não é a referência da camada: o `offsetTop` vinha do pai de cima e a camada nascia
    // fora da vista, com o texto do campo transparente (achado do Victor na bancada, 02/12/2026)
    const fonte = readFileSync(join(raiz, "packages/react/src/inputs-client.tsx"), "utf8");
    const i = fonte.indexOf("function useNumeroQueRolaNoCampo"), f = fonte.indexOf("const OLHO");
    expect(i).toBeGreaterThan(0);
    const trecho = fonte.slice(i, f).replace(/\/\/.*$/gm, "");
    expect(trecho).not.toMatch(/offset(Left|Top)/);
    expect(trecho).toMatch(/getBoundingClientRect/);
  });
  it("nenhum tempo escrito à mão na seção nova", () => {
    const i = core.indexOf(".number-field-group[data-rolling]"), f = core.indexOf("[data-password-visible] .password-eye-slash");
    expect(i).toBeGreaterThan(0);
    expect(core.slice(i, core.indexOf("}", f))).not.toMatch(/\d+m?s\b/);
  });
});

// o `vi` fica importado para quem acrescentar um bloco com relógio
void vi;
