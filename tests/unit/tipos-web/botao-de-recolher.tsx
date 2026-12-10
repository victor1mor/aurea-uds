// A SONDA DE TIPO do botão de recolher — a auditoria da Codex, 10/12/2026 (o Victor: "Tirar do tipo nos dois"). O
// `Sidebar.Toggle` e o `AppShell.SidebarToggle` herdavam tudo do `IconButton`, até o que não serve a um botão que recolhe a
// lateral: as props de link, de largura e de espera. Compilada pelo `tsc` de verdade (o `icone-nome.test.tsx` compila esta
// pasta inteira); cada `@ts-expect-error` reprova se a linha de baixo voltar a compilar.
// Provado contra o defeito: com os tipos de antes, as dezesseis diretivas sobram ("Unused '@ts-expect-error'").
import {AppShell, Sidebar} from "../../../packages/react/src/index.js";

export const bons = (
  <>
    <Sidebar.Toggle />
    <Sidebar.Toggle variant="item" />
    <Sidebar.Toggle appearance="soft" tone="brand" size="lg" glow ring quiet />
    <AppShell.SidebarToggle size="sm" appearance="ghost" tone="neutral" />
  </>
);

export const ruins = (
  <>
    {/* @ts-expect-error — não é link */}
    <Sidebar.Toggle href="/x" />
    {/* @ts-expect-error — não abre outra aba */}
    <Sidebar.Toggle target="_blank" />
    {/* @ts-expect-error — não tem rel */}
    <Sidebar.Toggle rel="noopener" />
    {/* @ts-expect-error — não baixa arquivo */}
    <Sidebar.Toggle download />
    {/* @ts-expect-error — não ocupa a largura */}
    <Sidebar.Toggle fullWidth />
    {/* @ts-expect-error — não cresce na fileira */}
    <Sidebar.Toggle grow />
    {/* @ts-expect-error — não segura a largura */}
    <Sidebar.Toggle keepWidth />
    {/* @ts-expect-error — não fica ocupado */}
    <Sidebar.Toggle loading />
    {/* @ts-expect-error — não é link */}
    <AppShell.SidebarToggle href="/x" />
    {/* @ts-expect-error — não abre outra aba */}
    <AppShell.SidebarToggle target="_blank" />
    {/* @ts-expect-error — não tem rel */}
    <AppShell.SidebarToggle rel="noopener" />
    {/* @ts-expect-error — não baixa arquivo */}
    <AppShell.SidebarToggle download />
    {/* @ts-expect-error — não ocupa a largura */}
    <AppShell.SidebarToggle fullWidth />
    {/* @ts-expect-error — não cresce na fileira */}
    <AppShell.SidebarToggle grow />
    {/* @ts-expect-error — não segura a largura */}
    <AppShell.SidebarToggle keepWidth />
    {/* @ts-expect-error — não fica ocupado */}
    <AppShell.SidebarToggle loading />
  </>
);
