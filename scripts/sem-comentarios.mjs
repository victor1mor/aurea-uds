// TIRA OS COMENTÁRIOS do JavaScript e das declarações que vão ao npm (item 77, 30/12/2026). Os comentários do código-fonte
// ficam no repositório; quem instala recebe o código e o texto em inglês, que o `texto-do-editor.mjs` põe nos `.d.ts`.
//
// Ficam os que fazem alguma coisa: as marcas de descarte (`@__PURE__`), as dos empacotadores (`@vite-ignore`,
// `webpackIgnore`), o aviso de licença (`/*!`) e o `/// <reference …>`. O `tsc --removeComments` apagava as marcas de
// descarte junto (medido), e por isso o limpador é nosso: lê o texto, cadeias e expressões regulares inclusive.

const FICA = /^\/\*\s*[#@]__(?:PURE|NO_SIDE_EFFECTS)__|^\/\*!|@vite-ignore|webpack[A-Z]\w+:|^\/\/\/\s*<reference/;

// Depois destes, uma `/` abre uma expressão regular; depois de nome, número, `)` ou `]`, é divisão.
const ANTES_DE_REGEX = /(?:^|[(,=:[!&|?{};+\-*%<>~^]|\b(?:return|typeof|instanceof|in|of|new|delete|void|throw|case|yield|await|do|else))$/;

/** Os comentários do texto, como pares [começo, fim]. */
export function comentarios(codigo) {
  const achados = [];
  const n = codigo.length;
  let i = 0;
  const cadeia = (aspa) => {
    for (i++; i < n && codigo[i] !== aspa && codigo[i] !== "\n"; i++) if (codigo[i] === "\\") i++;
    i++;
  };
  const molde = () => {
    for (i++; i < n && codigo[i] !== "`"; i++) {
      if (codigo[i] === "\\") i++;
      else if (codigo[i] === "$" && codigo[i + 1] === "{") { i += 2; trecho(true); i--; }
    }
    i++;
  };
  const regex = () => {
    let classe = false;
    for (i++; i < n && codigo[i] !== "\n"; i++) {
      if (codigo[i] === "\\") i++;
      else if (codigo[i] === "[") classe = true;
      else if (codigo[i] === "]") classe = false;
      else if (codigo[i] === "/" && !classe) break;
    }
    i++;
  };
  // `antes` é o fim do último pedaço de código visto, para saber se uma `/` é divisão
  let antes = "";
  function trecho(ateAChave) {
    let fundo = 0;
    while (i < n) {
      const c = codigo[i], d = codigo[i + 1];
      if (c === "/" && (d === "/" || d === "*")) {
        const fim = d === "/" ? codigo.indexOf("\n", i) : codigo.indexOf("*/", i + 2) + 2;
        const ate = fim < i + 2 ? n : fim;
        achados.push([i, ate]);
        i = ate;
        continue;
      }
      if (c === "\"" || c === "'") { cadeia(c); antes = "x"; continue; }
      if (c === "`") { molde(); antes = "x"; continue; }
      if (c === "/" && ANTES_DE_REGEX.test(antes)) { regex(); antes = "x"; continue; }
      if (ateAChave) {
        if (c === "{") fundo++;
        else if (c === "}") { if (fundo === 0) { i++; return; } fundo--; }
      }
      if (/[\w$]/.test(c)) {
        const palavra = /[\w$]+/y;
        palavra.lastIndex = i;
        antes = palavra.exec(codigo)[0];
        i = palavra.lastIndex;
        continue;
      }
      if (!/\s/.test(c)) antes = c;
      i++;
    }
  }
  trecho(false);
  return achados;
}

export function semComentarios(codigo) {
  let saida = "", de = 0;
  for (const [a, b] of comentarios(codigo)) {
    if (FICA.test(codigo.slice(a, b))) continue;
    let ini = a, fim = b;
    while (ini > de && (codigo[ini - 1] === " " || codigo[ini - 1] === "\t")) ini--;
    const sozinhoAntes = ini === 0 || codigo[ini - 1] === "\n";
    let resto = fim;
    while (codigo[resto] === " " || codigo[resto] === "\t" || codigo[resto] === "\r") resto++;
    const sozinhoDepois = resto >= codigo.length || codigo[resto] === "\n";
    if (sozinhoAntes && sozinhoDepois) fim = resto + 1; // a linha inteira sai
    else if (sozinhoAntes) ini = a; // o recuo da linha fica
    saida += codigo.slice(de, ini);
    // no meio de uma linha, um espaço no lugar, para duas palavras não grudarem
    if (!sozinhoAntes && !sozinhoDepois && /[\w$]/.test(saida.slice(-1)) && /[\w$]/.test(codigo.charAt(fim))) saida += " ";
    de = fim;
  }
  return saida + codigo.slice(de);
}
