// Os nomes do nativo na web (item 74): a web aceita o nome do celular e o de sempre, e os dois desenham a mesma coisa.
// O tipo se prova em `tipos-web/nomes-do-celular.tsx` (compilado pelo `tsc` do `icone-nome.test`).
import {act, cleanup, render, screen} from "@testing-library/react";
import {useEffect, useRef} from "react";
import {afterEach, describe, expect, it} from "vitest";
import {AureaProvider, Avatar, Heading, Image, NavList, Paragraph, Text, useToast} from "../../packages/react/src/index";

afterEach(cleanup);
const html = (no: React.ReactElement) => { const r = render(no); const s = r.container.innerHTML; r.unmount(); return s; };

describe("os nomes do nativo na web", () => {
  it("o título: `type` desenha o mesmo que `level`, e vence", () => {
    expect(html(<Heading type="h3">A</Heading>)).toBe(html(<Heading level={3}>A</Heading>));
    expect(html(<Heading type="h3" level={5}>A</Heading>)).toBe(html(<Heading level={3}>A</Heading>));
  });

  it("o parágrafo: `type` desenha o mesmo que `size`", () => {
    for (const [type, size] of [["body", "base"], ["body-sm", "sm"], ["body-xs", "xs"]] as const) {
      expect(html(<Paragraph type={type}>A</Paragraph>)).toBe(html(<Paragraph size={size}>A</Paragraph>));
    }
  });

  it("o peso em número desenha o mesmo que em palavra", () => {
    for (const [numero, palavra] of [[400, "normal"], [500, "medium"], [600, "semibold"], [700, "bold"], [800, "extrabold"]] as const) {
      expect(html(<Text weight={numero}>A</Text>)).toBe(html(<Text weight={palavra}>A</Text>));
    }
  });

  it("a foto: `source` e `sourceDark` desenham o mesmo que `src` e `srcDark`", () => {
    expect(html(<Avatar source="/a.png" alt="Ana" />)).toBe(html(<Avatar src="/a.png" alt="Ana" />));
    const celular = html(<Image source="/a.png" sourceDark="/b.png" alt="Capa" />);
    expect(celular).toBe(html(<Image src="/a.png" srcDark="/b.png" alt="Capa" />));
    expect(celular).toContain('src="/a.png"');
    expect(celular).toContain('src="/b.png"');
    expect(html(<NavList items={[{id: "a", label: "Ana", avatar: {source: "/a.png"}}]} />)).toContain('src="/a.png"');
  });

  it("sem `source`, o `src` do elemento do `render` continua valendo", () => {
    expect(html(<Image alt="Capa" render={<img src="/do-render.png" alt="Capa" />} />)).toContain('src="/do-render.png"');
  });

  it("o aviso: `duration={0}` não fecha sozinho, e um tempo curto fecha", async () => {
    let avisar!: ReturnType<typeof useToast>;
    function Pega() { avisar = useToast(); return null; }
    render(<AureaProvider><Pega /></AureaProvider>);
    act(() => { avisar.add({title: "Fica", duration: 0}); avisar.add({title: "Some", duration: 30}); });
    await act(() => new Promise((r) => setTimeout(r, 300)));
    expect(avisar.toasts.filter((t) => t.transitionStatus !== "ending").map((t) => t.title)).toEqual(["Fica"]);
    expect(avisar.toasts.find((t) => t.title === "Fica")?.timeout).toBe(0);
    expect(screen.getByText("Fica")).toBeTruthy();
  });
});

describe("as funções do useToast não mudam a cada aviso", () => {
  it("`add`, `update`, `close` e `promise` são as mesmas depois de um aviso novo, e o efeito com `[add]` roda uma vez", () => {
    const vistos: ReturnType<typeof useToast>[] = [];
    let rodou = 0;
    function Pega() {
      const aviso = useToast(); vistos.push(aviso);
      const {add} = aviso;
      const vezes = useRef(0);
      // com `add` instável, cada aviso refaz o efeito e o app entra em laço: a trava em 5 é só para o teste terminar
      useEffect(() => { rodou++; if (vezes.current++ < 5) add({title: "Chegou"}); }, [add]);
      return null;
    }
    render(<AureaProvider><Pega /></AureaProvider>);
    const primeiro = vistos[0], ultimo = vistos[vistos.length - 1];
    expect(ultimo.toasts.map((t) => t.title)).toEqual(["Chegou"]);
    expect(rodou).toBe(1);
    for (const nome of ["add", "update", "close", "promise"] as const) expect(ultimo[nome], nome).toBe(primeiro[nome]);
  });

  it("`promise` aceita `duration` nas opções, como o `add`", async () => {
    let avisar!: ReturnType<typeof useToast>;
    function Pega() { avisar = useToast(); return null; }
    render(<AureaProvider><Pega /></AureaProvider>);
    await act(async () => {
      await avisar.promise(Promise.resolve(2), {loading: {title: "Indo", duration: 0}, success: (n) => ({title: `Foi ${n}`, duration: 0}), error: "Falhou"});
      await avisar.promise(Promise.reject(new Error("x")), {loading: "Indo", success: "Foi", error: {title: "Não foi", duration: 0}}).catch(() => {});
    });
    expect(avisar.toasts.filter((t) => t.title).map((t) => [t.title, t.timeout])).toEqual(
      expect.arrayContaining([["Foi 2", 0], ["Não foi", 0]]));
  });
});
