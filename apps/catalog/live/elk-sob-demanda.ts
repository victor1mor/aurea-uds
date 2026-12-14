// O ELK SÓ NA PÁGINA QUE ARRUMA UM MAPA (14/12/2026, a reauditoria, AUR-008).
//
// O `DependencyGraph` carrega o `elkjs` por `import()`, para quem não arruma mapa não baixar o motor. No site, a parte
// viva com motores (`assets/live-motores.js`) é um IIFE — o formato que abre direto do disco —, e no IIFE não há pedaço
// separado: o `import()` virava código do mesmo arquivo, e o `elk.bundled.js` (1,6 MB; 441 KB em brotli) ia para TODA
// página com motor: a grade, os gráficos, o editor e o QR, que nunca arrumam mapa. Medido em 14/12/2026: 31% do
// `live-motores.js` comprimido.
//
// Aqui o `import("elkjs/lib/elk.bundled.js")` do mapa cai neste módulo (o `alias` do `vite.motores.config.ts`), que
// devolve um ELK com o mesmo `layout`: na primeira vez que um mapa arruma, ele põe o `assets/elk.bundled.js` — o mesmo
// arquivo do pacote `elkjs`, copiado sem mudança na montagem — numa etiqueta `<script>` e espera ela carregar. O arquivo
// do `elkjs` é UMD: sem `module` nem `define` na página, ele deixa o construtor em `window.ELK`.
//
// O endereço sai do próprio `live-motores.js` (a etiqueta que o carregou), e não da página: as molduras de exemplo
// (`embeds/`) moram uma pasta abaixo.
type Grafo = Record<string, unknown>;
type MotorDoElk = {layout: (grafo: Grafo, opcoes?: unknown) => Promise<Grafo>; terminateWorker?: () => void};
type ConstrutorDoElk = new () => MotorDoElk;

let carregando: Promise<ConstrutorDoElk> | null = null;

function enderecoDoElk(): string {
  const parte = document.querySelector<HTMLScriptElement>('script[src*="live-motores.js"]');
  return new URL("elk.bundled.js", parte?.src ?? new URL("./assets/", location.href).href).href;
}

function carregarOElk(): Promise<ConstrutorDoElk> {
  const pronto = (window as unknown as {ELK?: ConstrutorDoElk}).ELK;
  if (pronto) return Promise.resolve(pronto);
  carregando ??= new Promise<ConstrutorDoElk>((ok, falha) => {
    const s = document.createElement("script");
    s.src = enderecoDoElk();
    s.async = true;
    s.dataset.aureaElk = "";
    s.onload = () => {
      const ELK = (window as unknown as {ELK?: ConstrutorDoElk}).ELK;
      if (ELK) ok(ELK); else falha(new Error("o elk.bundled.js carregou e não deixou window.ELK"));
    };
    // Falhou: a próxima tentativa carrega de novo (e o mapa mostra o erro dele, como sem o motor).
    s.onerror = () => { carregando = null; s.remove(); falha(new Error(`não carregou ${s.src}`)); };
    document.head.append(s);
  });
  return carregando;
}

export default class ElkSobDemanda implements MotorDoElk {
  private motor: Promise<MotorDoElk> | null = null;
  layout(grafo: Grafo, opcoes?: unknown): Promise<Grafo> {
    this.motor ??= carregarOElk().then((ELK) => new ELK());
    return this.motor.then((m) => m.layout(grafo, opcoes));
  }
  terminateWorker(): void {
    void this.motor?.then((m) => m.terminateWorker?.());
  }
}
