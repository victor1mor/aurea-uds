// O lote 156 (09/12/2026) · A LATERAL DE DENTRO NÃO ENTRA NO ESTADO DO SHELL. Com o botão de recolher ligado (o padrão do
// `AppShell` desde o lote 156), o shell põe a lateral num `Sidebar.Provider`; e toda `Sidebar` lá dentro lia o estado dele:
// pegava o mesmo `id` (`aurea-shell-nav`, dois no documento) e recolhia junto. Duas `Sidebar` caem nisso: a que o app põe na
// `navigation` (o caminho antigo, o A-03) e a coluna da direita do shell (`aside`, o "On this page").
// Provado contra o defeito: com a `Sidebar` de antes, os dois casos dão dois `#aurea-shell-nav`, e a de dentro (ou a da
// direita) sai recolhida com o shell recolhido.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {AppShell, AureaProvider, Sidebar} from "../../packages/react/src/index";

const ITENS = [{id: "a", label: "Início", icon: "house", href: "#a"}, {id: "b", label: "Ajustes", icon: "gear", href: "#b"}] as never;

describe("lote 156 · a lateral de dentro e a da direita fora do estado do shell", () => {
  it("a `Sidebar` na `navigation`: um `#aurea-shell-nav` só, e ela não recolhe com o shell", () => {
    const {container} = render(<AureaProvider><AppShell layout="app" sidebarCollapsible defaultSidebarCollapsed brand="A"
      navigation={<Sidebar items={ITENS} />}>x</AppShell></AureaProvider>);
    expect(container.querySelectorAll("#aurea-shell-nav")).toHaveLength(1);
    expect(container.querySelector("#aurea-shell-nav")).toHaveClass("sidebar-collapsed");
    const dentro = container.querySelector("#aurea-shell-nav aside.sidebar")!;
    expect(dentro).not.toBeNull();
    expect(dentro).not.toHaveClass("sidebar-collapsed");
  });

  it("a coluna da direita (`aside`): um `#aurea-shell-nav` só, e ela não recolhe com a lateral", () => {
    const {container} = render(<AureaProvider><AppShell sidebarCollapsible defaultSidebarCollapsed brand="A" navItems={ITENS}
      aside={<p>On this page</p>}>x</AppShell></AureaProvider>);
    expect(container.querySelectorAll("#aurea-shell-nav")).toHaveLength(1);
    const direita = container.querySelector(".app-shell-aside")!;
    expect(direita).not.toBeNull();
    expect(direita).not.toHaveClass("sidebar-collapsed");
  });
});
