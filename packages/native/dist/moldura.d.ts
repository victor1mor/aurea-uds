import * as React from "react";
import { type TomDeCor } from "./estilos.js";
import { type AureaIcon } from "./icon.js";
export interface IconeEmMolduraProps {
    icon: AureaIcon;
    moldura: number;
    glifo: number;
    tone?: TomDeCor;
    sobre?: string;
}
export declare function IconeEmMoldura({ icon, moldura, glifo, tone, sobre }: IconeEmMolduraProps): React.JSX.Element;
