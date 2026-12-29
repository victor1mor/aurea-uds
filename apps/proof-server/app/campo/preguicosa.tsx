"use client";
import {lazy} from "react";

const Lenta = lazy(() => import("./lenta"));
/** Componente do app que carrega a peça depois: o `Field` entrega as props a ele, e ele as repassa. */
export const Preguicosa = (p: React.ComponentProps<typeof Lenta>) => <Lenta {...p}/>;
