import * as React from "react";
export const NaSuperficie = React.createContext(false);
export const useNaSuperficie = () => React.useContext(NaSuperficie);
export const FundoEmVolta = React.createContext("tela");
export const useFundoEmVolta = () => React.useContext(FundoEmVolta);
