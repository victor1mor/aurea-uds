export type Ponto = {
    x: number;
    y: number;
};
export type Caixa = {
    x: number;
    y: number;
    larg: number;
    alt: number;
};
export type Borda = "left" | "center" | "right" | "top" | "middle" | "bottom";
export declare function alinhar(caixas: ReadonlyMap<string, Caixa>, borda: Borda): Map<string, Ponto>;
export declare function distribuir(caixas: ReadonlyMap<string, Caixa>, eixo: "horizontal" | "vertical"): Map<string, Ponto>;
export declare function subarvores(ids: readonly string[], arestas: readonly {
    from: string;
    to: string;
}[], raiz?: string): Map<string, string[]>;
export declare function recolher(ids: readonly string[], pais: ReadonlyMap<string, string>, dominados: ReadonlyMap<string, readonly string[]>, recolhidos: ReadonlySet<string>, contemFilhos: ReadonlySet<string>): {
    rep: Map<string, string>;
    guardados: Map<string, number>;
};
export declare function remapear<T extends {
    from: string;
    to: string;
}>(arestas: readonly T[], rep: ReadonlyMap<string, string>): {
    item: T;
    de: string;
    para: string;
    n: number;
}[];
export declare const naGrade: (v: number, passo: number) => number;
export declare function rotaNaGrade(rota: readonly Ponto[], dDe: Ponto, dPara: Ponto): Ponto[];
export type Guia = {
    eixo: "x" | "y";
    em: number;
    de: number;
    ate: number;
};
export type PontaDoArraste = {
    meu: Ponto;
    outro: Ponto;
    eixo: "x" | "y";
};
export declare function guiasDoArraste(eu: Caixa, outros: readonly Caixa[], tolerancia: number, pontas?: readonly PontaDoArraste[]): {
    x: number;
    y: number;
    guias: Guia[];
};
export declare function simplificar(pontos: readonly Ponto[]): Ponto[];
export declare function meioDoTracado(pontos: readonly Ponto[]): Ponto;
export type Ponte = {
    de: number;
    ate: number;
};
export declare function pontes(linhas: readonly {
    id: string;
    pontos: readonly Ponto[];
}[], raio: number, canto: number): Map<string, Map<number, Ponte[]>>;
export declare function tracado(pontos: readonly Ponto[], canto: number, saltos?: ReadonlyMap<number, readonly Ponte[]>, raio?: number): string;
export declare function ladoDoTrecho(de: Ponto, para: Ponto, saindo: boolean): "top" | "right" | "bottom" | "left";
export declare function trechoCruza(a: Ponto, b: Ponto, c: Caixa): boolean;
export declare const rotaCruza: (pontos: readonly Ponto[], caixas: Iterable<Caixa>) => boolean;
export declare function bordaNaDirecao(c: Caixa, para: Ponto): Ponto;
export declare function rotulosQueSomem(rotulos: readonly {
    id: string;
    caixa: Caixa;
    prioridade: number;
}[], obstaculos: readonly Caixa[]): Set<string>;
export declare function contornoDeNuvem(larg: number, alt: number): string;
