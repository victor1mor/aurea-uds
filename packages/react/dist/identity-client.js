"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { peleDoEixo } from "./pure.js";
import React from "react";
import { avisarSeJaQuebrou, cx } from "./internal.js";
import { podeAnimar, tempoDaFolha } from "./vida-client.js";
export function Avatar({ src: endereco, source, alt = "", fallback, size, tone, emphasis, className }) {
    const src = source ?? endereco;
    const [falhou, setFalhou] = React.useState(false);
    React.useEffect(() => { setFalhou(false); }, [src]);
    const foto = React.useRef(null);
    const carregando = React.useRef(false);
    React.useLayoutEffect(() => { carregando.current = !!foto.current && !foto.current.complete; }, [src, falhou]);
    React.useEffect(() => { avisarSeJaQuebrou(foto.current); }, []);
    const chegou = () => {
        const img = foto.current;
        if (!carregando.current || !podeAnimar(img))
            return;
        carregando.current = false;
        const t = tempoDaFolha(img, "slow", "emphasized");
        if (t)
            img.animate([{ opacity: 0, filter: "blur(5px)", scale: "1.04" }, { opacity: 1, filter: "blur(0)", scale: "1" }], t);
    };
    return _jsx("span", { className: cx("avatar", peleDoEixo("avatar", size), tone && tone !== "neutral" && `avatar-tone-${tone}`, emphasis === "soft" && "avatar-soft", className), children: src && !falhou ? _jsx("img", { ref: foto, src: src, alt: alt, onLoad: chegou, onError: () => setFalhou(true) }) : fallback });
}
