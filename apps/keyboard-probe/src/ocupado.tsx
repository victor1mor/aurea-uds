// O BANCO DO BOTÃO OCUPADO (o item 15b, 28/12/2026), com o pacote da Aurea desta branch, para
// `tests/visual/botao-ocupado.spec.ts`. O `window.ocupar(true|false)` liga e desliga o `loading` de todos de uma vez, e
// `window.diario` guarda tudo o que o botão (ou a peça em volta) fez. `?fotos` desenha só a grade das peles, para comparar a
// aparência; `?tema=dark&marca=ember` escolhem o tema e a marca; `?servidor` desenha a página como o servidor a entrega e só
// liga o React com `window.ligar()`.
import {StrictMode, useEffect, useState} from "react";
import {createRoot, hydrateRoot} from "react-dom/client";
import {renderToString} from "react-dom/server.browser";
import {AureaProvider, Button, ButtonGroup, ContextMenu, DropdownMenu, HoverCard, IconButton, Popover, Toolbar, ToolbarButton, Tooltip} from "@aurea-uds/react";
import "@aurea-uds/core/css";

declare global { interface Window { diario: string[]; ocupar: (v: boolean) => void; ligar: () => void } }

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
document.documentElement.dataset.theme = q.get("tema") ?? "light";
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;
window.diario = [];
const anotar = (o: string) => window.diario.push(o);

// Tudo o que uma peça de fora pode pôr num botão: cada aviso deixa o nome no diário.
const AVISOS = ["onPointerDown", "onPointerUp", "onMouseDown", "onMouseUp", "onKeyDown", "onKeyUp", "onDoubleClick"] as const;
const escutas = (nome: string) => Object.fromEntries(AVISOS.map((a) => [a, () => anotar(`${nome}:${a}`)]));

function Cena() {
  const [ocupado, setOcupado] = useState(q.has("ocupado"));
  useEffect(() => { window.ocupar = setOcupado; }, []);
  const [envios, setEnvios] = useState(0);
  const [salvando, setSalvando] = useState(false);
  return <main style={{display: "grid", gap: 24, padding: 24, justifyItems: "start"}}>
    <button data-t="antes">before</button>
    <Button data-t="solo" loading={ocupado} onPress={() => anotar("solo:press")} onClick={() => anotar("solo:click")}
      onClickCapture={() => anotar("solo:clickCapture")} {...escutas("solo")}>Save</Button>
    <IconButton data-t="icone" icon="check" label="Confirm" loading={ocupado} onPress={() => anotar("icone:press")} />

    <form data-t="form" onSubmit={(e) => { e.preventDefault(); anotar("form:submit"); }}
      style={{display: "flex", gap: 8}}>
      <input data-t="campo" aria-label="Name" />
      <Button data-t="enviar" type="submit" loading={ocupado} onPress={() => anotar("enviar:press")}>Send</Button>
    </form>

    {/* O app de sempre: o envio deixa ocupado, e a resposta chega depois (`window.ocupar(false)` não serve: aqui é dele). */}
    <form onSubmit={(e) => { e.preventDefault(); setEnvios((n) => n + 1); setSalvando(true); }} style={{display: "flex", gap: 8}}>
      <input data-t="campo2" aria-label="Title" />
      <Button data-t="gravar" type="submit" loading={salvando}>Publish</Button>
      <output data-t="envios">{envios}</output>
      <button type="button" data-t="responder" onClick={() => setSalvando(false)}>answer</button>
    </form>

    <div style={{display: "flex", flexWrap: "wrap", gap: 8}}>
      <DropdownMenu trigger={<Button data-t="menu" loading={ocupado}>Menu</Button>} items={[{label: "Rename"}, {label: "Delete"}]} />
      <Popover trigger={<Button data-t="janelinha" loading={ocupado}>Popover</Button>} title="Popover">Body</Popover>
      <Tooltip content="Tip text" delay={0}><Button data-t="dica" loading={ocupado}>Tooltip</Button></Tooltip>
      <HoverCard trigger={<Button data-t="previa" loading={ocupado}>Hover card</Button>}>Card body</HoverCard>
      <ContextMenu items={[{label: "Copy"}]}><Button data-t="contexto" loading={ocupado}>Context</Button></ContextMenu>
      <DropdownMenu trigger={<Button data-t="menu-inerte" aria-disabled="true">Inert menu</Button>} items={[{label: "Rename"}]} />
      <DropdownMenu trigger={<Button data-t="menu-desenho" loading={ocupado} render={<button type="button" />}>Render menu</Button>} items={[{label: "Rename"}]} />
    </div>

    <Toolbar label="Format">
      <ToolbarButton data-t="barra1">Bold</ToolbarButton>
      <ToolbarButton data-t="barra2" loading={ocupado} onPress={() => anotar("barra2:press")}>Italic</ToolbarButton>
      <ToolbarButton data-t="barra3">Link</ToolbarButton>
    </Toolbar>

    <div data-t="linha" role="group" tabIndex={-1} onClick={() => anotar("linha:click")}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") anotar("linha:tecla"); }} style={{padding: 16}}>
      <Button data-t="na-linha" loading={ocupado} onPress={() => anotar("na-linha:press")}>In a row</Button>
    </div>

    <Button data-t="desenho" loading={ocupado} render={<button type="button" onClick={() => anotar("desenho:clickDele")}
      onMouseDown={() => anotar("desenho:mouseDownDele")} />} onPress={() => anotar("desenho:press")}>Render</Button>
    <Button data-t="ligacao" loading={ocupado} href="#go" {...(escutas("ligacao") as object)}>Link</Button>
    <Button data-t="compartilhar" loading={ocupado} share={{url: "https://example.com"}}>Share</Button>
    <Button data-t="segurar" variant="danger-soft" loading={ocupado} holdDuration={150}
      onHoldConfirm={() => anotar("segurar:confirmou")}>Hold to delete</Button>
    <Button data-t="os-dois" loading={ocupado} disabled>Both</Button>
    <ButtonGroup disabled><Button data-t="grupo" loading={ocupado}>Grouped</Button></ButtonGroup>
    <button data-t="depois">after</button>
  </main>;
}

// A GRADE DAS PELES: cada aparência × tom, ocupado (e, na mesma grade, desligado e solto, que não podem mudar).
const APARENCIAS = ["solid", "outline", "ghost", "link", "nav", "soft"] as const;
const TONS = ["neutral", "brand", "danger", "success", "warning", "info"] as const;
function Fotos() {
  const estado = q.get("estado") ?? "ocupado";
  const e = estado === "ocupado" ? {loading: true} : estado === "desligado" ? {disabled: true} : estado === "os-dois" ? {loading: true, disabled: true} : {};
  return <main style={{display: "grid", gridTemplateColumns: "repeat(6, max-content)", gap: 16, padding: 16, justifyItems: "start"}}>
    {APARENCIAS.flatMap((a) => TONS.map((t) =>
      <Button key={a + t} data-f={`${a}-${t}`} appearance={a} tone={t} {...e}>Action</Button>))}
    <Button data-f="primary" {...e}>Action</Button>
    <Button data-f="secondary" variant="secondary" {...e}>Action</Button>
    <Button data-f="tertiary" variant="tertiary" {...e}>Action</Button>
    <Button data-f="glow" glow {...e}>Action</Button>
    <Button data-f="ring" variant="danger-soft" ring {...e}>Action</Button>
    <IconButton data-f="icone" icon="check" label="Confirm" {...e} />
    <IconButton data-f="icone-primary" variant="primary" icon="check" label="Confirm" {...e} />
    <Button data-f="hold" variant="danger-soft" onHoldConfirm={() => {}} {...e}>Action</Button>
    <ButtonGroup><Button data-f="grupo-1" variant="secondary" {...e}>One</Button><Button data-f="grupo-2" variant="secondary" {...e}>Two</Button></ButtonGroup>
    <Toolbar label="Format"><ToolbarButton data-f="barra" {...e}>Bold</ToolbarButton></Toolbar>
    <Toolbar label="Selection" tone="brand"><ToolbarButton data-f="barra-marca" {...e}>Remove</ToolbarButton></Toolbar>
    <Toolbar label="Pressed"><ToolbarButton data-f="ligado" pressed {...e}>On</ToolbarButton></Toolbar>
  </main>;
}

const arvore = <StrictMode><AureaProvider spriteUrl={SPRITE}>{q.has("fotos") ? <Fotos /> : <Cena />}</AureaProvider></StrictMode>;
const raiz = document.getElementById("root")!;
if (q.has("servidor")) {
  raiz.innerHTML = renderToString(arvore);
  window.ligar = () => { hydrateRoot(raiz, arvore); };
} else createRoot(raiz).render(arvore);
