"""A cobertura das fichas, contada POR ESPÉCIE — o AUR-005 da auditoria da Codex (10/12/2026).

O defeito: o `STATE.md` publicava "152 de 140" fichas com `props` e "160 de 140" com `a11y.apg`. O numerador somava três
espécies — os 140 componentes da web, as 12 peças que só existem no nativo e os 12 hooks — e o denominador contava só a
primeira. Nenhum número estava errado sozinho; a fração é que misturava populações, e passava de 100%.

Agora cada espécie tem a sua população, e todo numerador se conta DENTRO dela:

- ``web``: a ficha de componente do pacote da web (o que o check 11 cobra contra os exports do `@aurea-uds/react`);
- ``so_nativo``: a ficha da peça que só o `@aurea-uds/native` tem (`platforms.web == "n-a"`);
- ``hook``: a ficha de hook (`kind == "hook"`);
- ``membro``: o membro composto (`Card.Header`, `Sidebar.Brand`, `RadioGroup.Item` do nativo). Não tem ficha própria: a
  documentação dele é a do componente de que faz parte. Conta-se a população, medida no fonte, e nada mais.

O módulo é usado pelo `validate.py` (o `STATE.md`, o bloco do README e o `manifest.json` saem destes números) e pelo
teste `tests/unit/estado-por-especie.test.tsx`, pela linha de comando:

    python scripts/cobertura_por_especie.py --cobertura <fixture.json>   # a contagem de um conjunto, em JSON
    python scripts/cobertura_por_especie.py --acima <arquivo.md>         # as frações "N de M" com N > M (sai 1 se houver)
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ESPECIES = ("web", "so_nativo", "hook")
CAMPOS = ("props", "variants", "sizes", "states", "tokens", "apg")


def especie(ficha: dict) -> str:
    if ficha.get("kind") == "hook":
        return "hook"
    if (ficha.get("platforms") or {}).get("web") == "n-a":
        return "so_nativo"
    return "web"


def _declara(ficha: dict, campo: str) -> bool:
    if campo == "apg":
        return bool((ficha.get("a11y") or {}).get("apg"))
    return bool(ficha.get(campo))


def cobertura(fichas: list[dict], *, citados: set[str] = frozenset(), conteudo_proprio: set[str] = frozenset(),
              starters: set[str] = frozenset(), membros: dict[str, list[str]] | None = None) -> dict:
    """A contagem de um conjunto de fichas, cada numerador dentro da população da sua espécie."""
    por = {e: [f for f in fichas if especie(f) == e] for e in ESPECIES}

    def conta(pred):
        return {e: sum(1 for f in por[e] if pred(f)) for e in ESPECIES}

    membros = membros or {}
    return {
        "populacao": {e: len(por[e]) for e in ESPECIES},
        "campos": {c: conta(lambda f, c=c: _declara(f, c)) for c in CAMPOS},
        "citados": conta(lambda f: f["name"] in citados),
        "conteudo_proprio": conta(lambda f: f["name"] in conteudo_proprio),
        "starters": conta(lambda f: f["name"] in starters),
        "membros": {alvo: len(nomes) for alvo, nomes in sorted(membros.items())},
    }


# ── os membros compostos, medidos no fonte ──────────────────────────────────────────────────────────────────────────
# Web: a parte se pendura no componente depois da função (`Sidebar.Brand=SidebarBrand;`, `Card.Header=CardHeader;`).
# Nativo: `export const X = Object.assign(Raiz, {Item: …, Scale: …})`.
_MEMBRO_WEB = re.compile(r"(?:^|;)\s*([A-Z][A-Za-z0-9]*)\.([A-Z][A-Za-z0-9]*)\s*=\s*[A-Z]", re.M)
_ASSIGN_NATIVO = re.compile(r"export const ([A-Z][A-Za-z0-9]*) = Object\.assign\([A-Za-z0-9_]+, \{([^}]*)\}\)", re.S)


def membros_compostos(raiz: Path) -> dict[str, list[str]]:
    web, nativo = set(), set()
    for fp in sorted((raiz / "packages/react/src").glob("*.tsx")):
        for pai, membro in _MEMBRO_WEB.findall(fp.read_text(encoding="utf-8")):
            web.add(f"{pai}.{membro}")
    for fp in sorted((raiz / "packages/native/src").glob("*.tsx")):
        for pai, corpo in _ASSIGN_NATIVO.findall(fp.read_text(encoding="utf-8")):
            for membro in re.findall(r"([A-Z][A-Za-z0-9]*)\s*:", corpo):
                nativo.add(f"{pai}.{membro}")
    return {"web": sorted(web), "native": sorted(nativo)}


# ── a trava: nenhuma fração publicada com o numerador acima da população ────────────────────────────────────────────
_FRACAO = re.compile(r"(\d+) de (\d+)")


def numeradores_acima(texto: str) -> list[str]:
    """Cada linha de tabela com uma fração "N de M" em que N > M — o defeito do "152 de 140"."""
    achados = []
    for linha in texto.splitlines():
        if not linha.lstrip().startswith("|"):
            continue
        for n, m in _FRACAO.findall(linha):
            if int(n) > int(m):
                achados.append(f"{n} de {m}: {linha.strip()}")
    return achados


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--cobertura":
        dados = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
        print(json.dumps(cobertura(dados["fichas"], citados=set(dados.get("citados", [])),
                                   conteudo_proprio=set(dados.get("conteudo_proprio", [])),
                                   starters=set(dados.get("starters", [])), membros=dados.get("membros")),
                         ensure_ascii=False))
    elif len(sys.argv) == 3 and sys.argv[1] == "--acima":
        achados = numeradores_acima(Path(sys.argv[2]).read_text(encoding="utf-8"))
        print(json.dumps(achados, ensure_ascii=False))
        sys.exit(1 if achados else 0)
    else:
        print(__doc__)
        sys.exit(2)
