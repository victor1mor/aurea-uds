import {render, screen} from "@testing-library/react";
import {useDirection} from "@base-ui/react/direction-provider";
import {describe, expect, it} from "vitest";
import {AureaProvider, CloseButton, Icon, ptBR, usePortalContainer} from "../../packages/react/src/index";

// UM PROVEDOR DENTRO DE OUTRO guarda o que não diz (31/12/2026, o par do item 72 do celular): com `<AureaProvider
// density="compact">` em volta de um pedaço, as frases voltavam ao inglês, a direção a `ltr`, os ícones ao endereço padrão e
// as janelas ao fim do documento.
const icones = (c: HTMLElement) => [...c.querySelectorAll("use")].map((u) => u.getAttribute("href"));
const caixa = document.createElement("div");
function Olha() {
  return <p data-testid="olha" data-dir={useDirection()} data-portal={String(usePortalContainer() === caixa)}/>;
}
const Fora = ({children}: {children: React.ReactNode}) =>
  <AureaProvider strings={ptBR} direction="rtl" spriteUrl="/s.svg" portalContainer={caixa}>{children}</AureaProvider>;

describe("o provedor de dentro guarda o que não diz (web)", () => {
  it("as frases, a direção, os ícones e o lugar das janelas são os de fora", () => {
    const {container} = render(<Fora><AureaProvider><CloseButton/><Icon name="plus"/><Olha/></AureaProvider></Fora>);
    expect(screen.getByRole("button", {name: "Fechar"})).toBeInTheDocument();
    expect(screen.getByTestId("olha").dataset).toMatchObject({dir: "rtl", portal: "true"});
    expect(icones(container)).toContainEqual(expect.stringMatching(/^\/s\.svg#/));
  });
  it("uma frase trocada no de dentro deixa as outras como as de fora", () => {
    render(<Fora><AureaProvider strings={{next: "Adiante"}}><CloseButton/></AureaProvider></Fora>);
    expect(screen.getByRole("button", {name: "Fechar"})).toBeInTheDocument();
  });
  it("o que o de dentro diz vence", () => {
    render(<Fora><AureaProvider direction="ltr" strings={{close: "Sair"}}><CloseButton/><Olha/></AureaProvider></Fora>);
    expect(screen.getByRole("button", {name: "Sair"})).toBeInTheDocument();
    expect(screen.getByTestId("olha").dataset.dir).toBe("ltr");
  });
  it("sozinho, os padrões de sempre", () => {
    const {container} = render(<AureaProvider><CloseButton/><Icon name="plus"/><Olha/></AureaProvider>);
    expect(screen.getByRole("button", {name: "Close"})).toBeInTheDocument();
    expect(screen.getByTestId("olha").dataset).toMatchObject({dir: "ltr", portal: "false"});
    expect(icones(container)).toContainEqual(expect.stringMatching(/^\/aurea-icons\.svg#/));
  });
});
