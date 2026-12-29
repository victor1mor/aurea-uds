"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
import { peleDoEixo } from "./pure.js";
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React from "react";
import { avisarSeJaQuebrou, cx } from "./internal.js";
import { podeAnimar, tempoDaFolha } from "./vida-client.js";
export function Avatar({ src, alt = "", fallback, size, tone, emphasis, className }) {
    const [falhou, setFalhou] = React.useState(false);
    React.useEffect(() => { setFalhou(false); }, [src]);
    // A FOTO QUE CHEGA SURGE DO BORRÃO (o lote 138a, o 1.0-G; ADR-0096, o desfoque curto da entrada): só a que ainda estava
    // carregando quando o retrato montou — a que já veio do cache aparece como sempre. No tempo e na curva de quem abre.
    const foto = React.useRef(null);
    const carregando = React.useRef(false);
    React.useLayoutEffect(() => { carregando.current = !!foto.current && !foto.current.complete; }, [src, falhou]);
    // a foto que falhou antes de a página pronta do servidor acender: as iniciais vêm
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
