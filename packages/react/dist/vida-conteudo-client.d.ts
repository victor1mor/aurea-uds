import React from "react";
export declare function SeloQueTroca({ children, rola }: {
    children: string;
    rola?: boolean;
}): React.JSX.Element;
export declare function AncoraDoSelo({ children, selo }: {
    children: React.ReactNode;
    selo: React.ReactElement | null;
}): React.JSX.Element;
export declare function PilhaDeRetratos({ children, className, label }: {
    children: React.ReactNode;
    className?: string;
    label?: string;
}): React.JSX.Element;
