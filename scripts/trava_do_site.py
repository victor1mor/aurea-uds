"""A TRAVA DO SITE — rascunho de 16/10/2026 (o Victor: "B, pode, próximo lote"); ligada no lote 154 (09/12/2026).

O site (aureauds.dev) é feito SÓ com a Aurea. O check 45 do validador já barra importação e recurso de fora; esta trava
barra o que o site constrói por conta própria, no molde da trava do app consumidor:

  1. o CSS do site só estiliza as PRÓPRIAS classes — nada por dentro de uma peça da Aurea (o "sujeito" de cada seletor,
     a parte da direita, não pode ser classe do core);
  2. cor só por token (nada de #hex, rgb(), oklch(), color-mix() com cor escrita);
  3. medida só por token (nada de px, rem ou em escrito direto, fora da condição de um @media);
  4. controle feito à mão no código do site (button, input, select, textarea, details, dialog, form) só com motivo
     declarado — a marcação HTML que o core documenta e o aurea.js anima sem React;
  5. (só relatório, por enquanto) objeto de estilo com propriedade visual no código do site.

Roda sozinha (`python scripts/trava_do_site.py`, rápida) e é o check 52 do `validate.py` (e por ele, a CI).

A LISTA CONGELADA (`scripts/trava_do_site.congeladas.json`, decisão do Victor de 09/12/2026, na bancada do lote 154: o
desenho de hoje do site "é o correto visualmente" — "Lista congelada"): o que o site já escrevia por cima das peças em
09/12/2026, por grupo, com o motivo. A lista SÓ ENCOLHE:
  • regra nova (ou propriedade nova numa regra congelada) reprova — a chave é o seletor e os NOMES das propriedades;
  • linha da lista que não casa com mais nada reprova ("sobrou: tire da lista") — quando um grupo vira opção da peça na
    Aurea, ou o código morto sai, as linhas dele saem junto;
  • `tests/unit/trava-do-site.test.tsx` cobra o teto (o tamanho de 09/12/2026).
Afrouxar uma regra, ou pôr linha nova na lista, exige decisão do Victor registrada.
"""
import json
import re
import sys
from pathlib import Path


def usar_raiz(raiz):
    global RAIZ, GERADOR, CORE, VIVO, SITE_B, LISTA
    RAIZ = Path(raiz)
    GERADOR = RAIZ / "scripts/build-catalog.mjs"
    CORE = RAIZ / "packages/core/src/aurea.css"
    VIVO = RAIZ / "apps/catalog/live"
    # O site B (lote 154, 09/12/2026): as folhas `site-b/css/*.css` entram no `catalog.css`, e as páginas
    # `site-b/**/*.mjs|js` desenham marcação. Até aqui a trava não as lia — o ponto cego que o lote 154 achou
    # (o Victor: "Sim, vigiar tudo").
    SITE_B = RAIZ / "apps/catalog/site-b"
    LISTA = RAIZ / "scripts/trava_do_site.congeladas.json"


usar_raiz(Path(__file__).resolve().parents[1])


def congeladas():
    """{"regras"|"medidas"|"controles": {chave: grupo}, "motivos": {grupo: motivo}} — vazia sem o arquivo. Toda chave
    começa pelo arquivo (`apps/catalog/site-b/css/inicio.css · …`): o mesmo seletor em dois arquivos são dois ajustes."""
    vazia = {"regras": {}, "medidas": {}, "controles": {}, "motivos": {}}
    if not LISTA.is_file():
        return vazia
    dados = json.loads(LISTA.read_text(encoding="utf-8"))
    for nome, g in dados["grupos"].items():
        vazia["motivos"][nome] = g["motivo"]
        for tipo in ("regras", "medidas", "controles"):
            for chave in g.get(tipo, []):
                vazia[tipo][chave] = nome
    return vazia


def chave_congelada(arquivo, um, corpo):
    """O arquivo, o seletor (sem espaço sobrando) e os NOMES das propriedades: o valor pode mudar (as regras 2 e 3 cobram
    o token); propriedade nova é ajuste novo."""
    props = sorted({d.split(":", 1)[0].strip() for d in corpo.split(";") if ":" in d})
    seletor = re.sub(r"\s+", " ", um.strip())
    return f"{arquivo} · " + seletor + " {" + ", ".join(props) + "}"


def chave_da_medida(arquivo, sel, valor):
    """A medida escrita que ficou (sem token de mesmo valor): o arquivo, o seletor da regra e o número."""
    return f"{arquivo} · " + re.sub(r"\s+", " ", sel.strip()) + f" · {valor}"


def sem_comentario_css(t):
    # Troca o comentário por espaços e GUARDA as quebras de linha: o número da linha do achado tem de ser o do arquivo.
    return re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group(0)), t, flags=re.S)


def css_do_site():
    fonte = GERADOR.read_text(encoding="utf-8")
    i = fonte.index("const chrome = `") + len("const chrome = `")
    j = fonte.index("`;", i)
    inicio_linha = fonte[:i].count("\n") + 1
    return fonte[i:j], inicio_linha


def folhas_do_site():
    """(arquivo, css, primeira linha) de cada folha do site: o bloco `chrome` do gerador e as do site B."""
    css, base = css_do_site()
    folhas = [("scripts/build-catalog.mjs", css, base)]
    pasta = SITE_B / "css"
    if pasta.is_dir():
        for f in sorted(pasta.glob("*.css")):
            folhas.append((f.relative_to(RAIZ).as_posix(), f.read_text(encoding="utf-8"), 1))
    return folhas


def codigo_do_site():
    """Os arquivos de código que desenham o site: o gerador, a parte viva e as páginas do site B."""
    fontes = [GERADOR] + sorted(p for p in VIVO.glob("*") if p.suffix in {".tsx", ".mjs", ".ts"})
    if SITE_B.is_dir():
        fontes += sorted(p for p in SITE_B.rglob("*") if p.suffix in {".mjs", ".js", ".ts", ".tsx"})
    return fontes


def classes_do_core():
    css = sem_comentario_css(CORE.read_text(encoding="utf-8"))
    return set(re.findall(r"\.(-?[_a-zA-Z][\w-]*)", re.sub(r"\{[^{}]*\}", "{}", css)))


def regras(css):
    """(seletor, corpo, linha) de cada regra, entrando nos @media/@supports."""
    out = []
    pos = 0
    texto = sem_comentario_css(css)
    pilha = []
    seletor_ini = 0
    for k, ch in enumerate(texto):
        if ch == "{":
            cab = texto[seletor_ini:k].strip()
            pilha.append((cab, k))
            seletor_ini = k + 1
        elif ch == "}":
            if pilha:
                cab, abre = pilha.pop()
                corpo = texto[abre + 1:k]
                if not cab.startswith("@") and "{" not in corpo:
                    out.append((cab, corpo, texto[:abre].count("\n")))
            seletor_ini = k + 1
        elif ch == ";" and not pilha:
            seletor_ini = k + 1
    return out


def sem_parenteses(seletor):
    """Tira as pseudo-classes com parênteses (`:has(…)`, `:not(…)`, `:is(…)`) ANTES de partir o seletor: o `>` de dentro
    de um `:has(> .x)` partia o seletor no lugar errado, e a regra escapava (ampliação de 17/10/2026)."""
    anterior = None
    while anterior != seletor:
        anterior, seletor = seletor, re.sub(r":[a-z-]+\([^()]*\)", "", seletor)
    return seletor


def partir_no_topo(texto):
    """Parte na vírgula de FORA dos parênteses: a de dentro de um `:is(a, b)` não separa seletores (lote 154, 09/12/2026 —
    o `sel.split(",")` cortava `:is(.site-theme .btn, a[…])` no meio)."""
    partes, nivel, ini = [], 0, 0
    for k, ch in enumerate(texto):
        if ch in "([":
            nivel += 1
        elif ch in ")]":
            nivel -= 1
        elif ch == "," and nivel == 0:
            partes.append(texto[ini:k])
            ini = k + 1
    partes.append(texto[ini:])
    return [p for p in (x.strip() for x in partes) if p]


def abrir_is(seletor):
    """`:is(a, b)` e `:where(a, b)` viram um seletor por alternativa: o que está dentro deles É o elemento. Sem isto, o
    `sem_parenteses` apagava o `:is()` do fim e o sujeito virava o ancestral (`.x :is(.btn)` passaria como `.x`)."""
    m = re.search(r":(?:is|where)\(", seletor)
    if not m:
        return [seletor]
    nivel, k = 1, m.end()
    while k < len(seletor) and nivel:
        nivel += {"(": 1, ")": -1}.get(seletor[k], 0)
        k += 1
    dentro = seletor[m.end():k - 1]
    saida = []
    for alt in partir_no_topo(dentro):
        saida.extend(abrir_is(seletor[:m.start()] + alt + seletor[k:]))
    return saida


def seletores(sel):
    return [s for parte in partir_no_topo(sel) for s in abrir_is(parte)]


def sujeito(seletor):
    """A parte da direita de um seletor complexo, sem pseudo-classe nem pseudo-elemento."""
    partes = re.split(r"\s*[>+~]\s*|\s+", sem_parenteses(seletor).strip())
    s = partes[-1] if partes else ""
    return re.sub(r"::?[a-z-]+", "", s)


def classes_postas_nas_pecas(core):
    """As classes do SITE que aparecem no MESMO elemento de uma classe do core, nas páginas montadas: o site
    restilizando a peça pela classe dele (`.vit-cartao` num `.card`). {classe do site: classe do core}."""
    saida = {}
    for pagina in sorted((RAIZ / "apps/catalog").glob("*.html")):
        for lista in re.findall(r'class="([^"]*)"', pagina.read_text(encoding="utf-8")):
            nomes = lista.split()
            do_core = [c for c in nomes if c in core]
            if not do_core:
                continue
            for c in nomes:
                if c not in core:
                    saida.setdefault(c, do_core[0])
    return saida


COR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\(")
MEDIDA = re.compile(r"(?<![\w-])\d*\.?\d+(?:px|rem|em)\b")
CONTROLE = re.compile(r"""h\(\s*["'](button|input|select|textarea|details|summary|dialog|form)["']|<(button|input|select|textarea|details|dialog|form)\b""")
# O que é PÔR A PEÇA NO LUGAR, e não mudar a peça: a página pode, na classe dela, posta na peça (ampliação de 17/10/2026).
LUGAR = {"width", "min-width", "max-width", "inline-size", "min-inline-size", "max-inline-size", "height", "block-size",
         "margin", "margin-inline", "margin-block", "margin-inline-start", "margin-inline-end", "margin-block-start",
         "margin-block-end", "grid-row", "grid-column", "grid-area", "order", "justify-self", "align-self", "place-self",
         "flex", "flex-grow", "flex-shrink", "flex-basis", "position", "inset", "inset-inline-start", "inset-inline-end",
         "inset-block-start", "inset-block-end", "z-index", "display"}
ESTILO_VISUAL = re.compile(r"style:\s*\{[^}]*\b(color|background|fontSize|fontWeight|border|width|height|padding|margin|gap)\b")


def auditar(achados=None):
    """(erros, avisos, quantas congeladas casaram). `achados`, se dado, recebe (tipo, chave, mensagem) de cada reprovação
    das regras 1, 3 e 4 — é como a lista congelada foi escrita."""
    erros, avisos = [], []
    lista = congeladas()
    usadas = {"regras": set(), "medidas": set(), "controles": set()}
    n_congeladas = 0

    def julgar(tipo, chave, msg):
        nonlocal n_congeladas
        if achados is not None:
            achados.append((tipo, chave, msg))
        if chave in lista[tipo]:
            usadas[tipo].add(chave)
            n_congeladas += 1
        else:
            erros.append(msg)

    core = classes_do_core()
    na_peca = classes_postas_nas_pecas(core)
    for arquivo, css, base in folhas_do_site():
        nome = arquivo.rsplit("/", 1)[-1] if arquivo.startswith("scripts/") else arquivo.replace("apps/catalog/", "")
        for sel, corpo, linha in regras(css):
            onde = f"{nome}:{base + linha}"
            for um in seletores(sel):
                s = sujeito(um)
                msg = None
                do_core = [c for c in re.findall(r"\.([\w-]+)", s) if c in core]
                # Ampliação de 17/10/2026, os dois buracos que a classificação dos 45 achou:
                # (a) o seletor termina numa TAG dentro de uma peça (`.demo-tabs .segmented button`);
                classes_no_seletor = [c for c in re.findall(r"\.([\w-]+)", sem_parenteses(um)) if c in core]
                # (b) a classe do SITE está no próprio elemento da peça (`.vit-cartao` num `.card`) e muda a peça POR
                # DENTRO. Pôr a peça no lugar (largura, margem, coluna da grade, posição, mostrar ou esconder) é da página.
                postas = [c for c in re.findall(r"\.([\w-]+)", s) if c in na_peca]
                props = {d.split(":", 1)[0].strip() for d in corpo.split(";") if ":" in d}
                if do_core:
                    msg = (f"1 · {onde} — `{um.strip()}` estiliza por dentro da peça "
                           f"`.{do_core[0]}` da Aurea: a variação que falta se cria NA Aurea")
                elif not re.findall(r"\.([\w-]+)", s) and classes_no_seletor:
                    msg = (f"1 · {onde} — `{um.strip()}` estiliza, pela tag, por dentro da peça "
                           f"`.{classes_no_seletor[-1]}` da Aurea: a variação que falta se cria NA Aurea")
                elif postas and props - LUGAR:
                    msg = (f"1 · {onde} — `{um.strip()}`: a classe do site `.{postas[0]}` está no "
                           f"elemento da peça `.{na_peca[postas[0]]}` e a restiliza: a variação que falta se cria NA Aurea")
                if msg:
                    julgar("regras", chave_congelada(arquivo, um, corpo), msg)
            # A cor escrita NUNCA entra na lista congelada: não havia nenhuma em 09/12/2026.
            for m in COR.finditer(corpo):
                erros.append(f"2 · {onde} — cor escrita (`{m.group(0)}…`) em `{sel.strip()[:50]}`: use um token")
            for m in MEDIDA.finditer(corpo):
                julgar("medidas", chave_da_medida(arquivo, sel, m.group(0)),
                       f"3 · {onde} — medida escrita (`{m.group(0)}`) em `{sel.strip()[:50]}`: use um token")
    for f in codigo_do_site():
        arquivo = f.relative_to(RAIZ).as_posix()
        for n, l in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if l.lstrip().startswith("//"):
                continue
            m = CONTROLE.search(l)
            if m:
                msg = (f"4 · {arquivo}:{n} — controle feito à mão (`{(m.group(1) or m.group(2))}`): "
                       "use a peça da Aurea")
                # A chave do controle é o arquivo e um TRECHO da linha: casa se o trecho estiver na linha.
                casou = [c for c in lista["controles"] if c.startswith(f"{arquivo} · ") and c.split(" · ", 1)[1] in l]
                if achados is not None:
                    achados.append(("controles", f"{arquivo} · {l.strip()}", msg))
                if casou:
                    usadas["controles"].update(casou)
                    n_congeladas += 1
                else:
                    erros.append(msg)
            if f != GERADOR and ESTILO_VISUAL.search(l):
                avisos.append(f"5 · {arquivo}:{n} — estilo escrito no código")
    for tipo in ("regras", "medidas", "controles"):
        for chave in sorted(set(lista[tipo]) - usadas[tipo]):
            erros.append(f"lista · sobrou na lista congelada (grupo {lista[tipo][chave]}): `{chave}` não casa com nada — "
                         "tire a linha (a lista só encolhe)")
    return erros, avisos, n_congeladas


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) > 1:
        usar_raiz(sys.argv[1])
    erros, avisos, n_congeladas = auditar()
    for e in erros:
        print("✗", e)
    for a in avisos:
        print("·", a)
    print(f"\ntrava do site: {len(erros)} reprovação(ões), {len(avisos)} aviso(s), {n_congeladas} na lista congelada")
    sys.exit(1 if erros else 0)
