import { highlightCode as colorirArvore, tagHighlighter, tags as t } from "@lezer/highlight";
import { parser as js } from "@lezer/javascript";
import { proprio } from "./pure.js";
import { parser as css } from "@lezer/css";
import { parser as html } from "@lezer/html";
import { parser as json } from "@lezer/json";
import { StreamLanguage } from "@codemirror/language";
import { shell } from "@codemirror/legacy-modes/mode/shell";
const destaque = tagHighlighter([
    { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], class: "tok-comment" },
    { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword, t.definitionKeyword, t.modifier, t.self, t.atom, t.bool, t.null, t.typeName, t.className, t.namespace, t.tagName], class: "tok-keyword" },
    { tag: [t.string, t.character, t.docString, t.regexp, t.escape, t.special(t.string)], class: "tok-string" },
    { tag: [t.number, t.integer, t.float, t.unit], class: "tok-number" },
    { tag: [t.propertyName, t.attributeName, t.labelName], class: "tok-property" },
    { tag: t.function(t.variableName), class: "tok-function" },
    { tag: t.invalid, class: "tok-invalid" },
]);
const ANALISADORES = {
    js, javascript: js,
    jsx: js.configure({ dialect: "jsx" }),
    ts: js.configure({ dialect: "ts" }), typescript: js.configure({ dialect: "ts" }),
    tsx: js.configure({ dialect: "jsx ts" }),
    css, html, json,
};
let bash;
function analisador(lingua) {
    const l = lingua.toLowerCase();
    if (l === "bash" || l === "sh" || l === "shell")
        return bash ??= StreamLanguage.define(shell).parser;
    return proprio(ANALISADORES, l);
}
export const highlightLanguages = ["bash", "css", "html", "javascript", "js", "json", "jsx", "sh", "shell", "ts", "tsx", "typescript"];
export function highlightCode(code, language) {
    const p = analisador(language);
    if (!p)
        return null;
    let texto = code, arvore = p.parse(code), de = 0;
    if (JSX.has(language.toLowerCase())) {
        const direto = erros(arvore);
        if (direto > 0) {
            const embrulhado = `<>${code}</>`, outra = p.parse(embrulhado);
            if (erros(outra) < direto) {
                texto = embrulhado;
                arvore = outra;
                de = 2;
            }
        }
    }
    const linhas = [[]];
    colorirArvore(texto, arvore, destaque, (pedaco, classes) => { linhas[linhas.length - 1].push(classes ? { text: pedaco, className: classes } : { text: pedaco }); }, () => { linhas.push([]); }, de, de + code.length);
    return BASH.has(language.toLowerCase()) ? comandosDoBash(linhas) : linhas;
}
const JSX = new Set(["jsx", "tsx"]);
const BASH = new Set(["bash", "sh", "shell"]);
const SEPARA = new RegExp("[|&;(\\x60]");
const PALAVRA = new RegExp("^([\\s|&;(\\x60]*)([^\\s|&;()\\x60<>]*)");
function comandosDoBash(linhas) {
    let continua = false;
    return linhas.map((linha) => {
        let espera = !continua, valor = false;
        const nova = [];
        for (const p of linha) {
            if (p.className) {
                nova.push(p);
                if (valor)
                    valor = false;
                else if (p.className !== "tok-keyword" && p.className !== "tok-comment")
                    espera = false;
                continue;
            }
            valor = false;
            let resto = p.text;
            while (resto) {
                if (!espera) {
                    const i = resto.search(SEPARA);
                    if (i < 0) {
                        nova.push({ text: resto });
                        resto = "";
                        break;
                    }
                    nova.push({ text: resto.slice(0, i + 1) });
                    resto = resto.slice(i + 1);
                    espera = true;
                    continue;
                }
                const m = PALAVRA.exec(resto);
                if (m[1])
                    nova.push({ text: m[1] });
                const palavra = m[2];
                resto = resto.slice(m[0].length);
                if (!palavra) {
                    if (resto) {
                        nova.push({ text: resto[0] });
                        resto = resto.slice(1);
                        espera = false;
                    }
                    continue;
                }
                if (palavra === "$" || /^[A-Za-z_]\w*=/.test(palavra)) {
                    nova.push({ text: palavra });
                    valor = !resto && palavra.endsWith("=");
                    continue;
                }
                nova.push({ text: palavra, className: "tok-function" });
                espera = false;
            }
        }
        const fim = nova.length ? nova[nova.length - 1] : undefined;
        continua = !!fim && !fim.className && /\\\s*$/.test(fim.text);
        return nova;
    });
}
function erros(arvore) {
    let n = 0;
    arvore.iterate({ enter: (no) => { if (no.type.isError)
            n++; } });
    return n;
}
