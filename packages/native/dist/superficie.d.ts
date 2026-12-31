import * as React from "react";
export declare const NaSuperficie: React.Context<boolean>;
export declare const useNaSuperficie: () => boolean;
type Fundo = "tela" | "cartao" | "inset" | "erro" | "outro";
export declare const FundoEmVolta: React.Context<Fundo>;
export declare const useFundoEmVolta: () => Fundo;
export {};
