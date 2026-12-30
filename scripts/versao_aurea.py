"""Como se lê uma versão da Aurea: `X.Y.Z`, ou a candidata `X.Y.Z-rc.N` (item 02 da prontidão da 1.0, 30/12/2026).

Mora aqui, e não dentro do `validate.py`, para a prova rodar sem rodar o validador inteiro. O `validate.py` usa estas
funções nos checks 31, 31b, 32 e 33; o mesmo formato é cobrado na publicação (`canalDoNpm`, em
`scripts/conferir-publicacao.mjs`).
"""
import re

VERSAO = r"[0-9]+\.[0-9]+\.[0-9]+(?:-rc\.[0-9]+)?"
_PARTES = re.compile(r"([0-9]+)\.([0-9]+)\.([0-9]+)(?:-rc\.([0-9]+))?")
_DATADAS = re.compile(rf"^## \[({VERSAO})\] — \d{{4}}-\d{{2}}-\d{{2}}", re.M)
_EM_CONSTRUCAO = re.compile(rf"^## \[({VERSAO})\] — em construção$", re.M)
# No texto corrido de um documento vivo. O "SC 1.4.3" da WCAG não é versão; `v1.0.0` (letra colada) também não casa,
# como antes.
_NO_TEXTO = re.compile(rf"(?<![\w.])(?<!SC ){VERSAO}(?!\w|\.[0-9])")


def chave(versao):
    """Para ordenar: a candidata vem ANTES da versão final (1.0.0-rc.1 < 1.0.0-rc.2 < 1.0.0)."""
    m = _PARTES.fullmatch(versao)
    if not m:
        raise ValueError(f"versão fora do formato X.Y.Z ou X.Y.Z-rc.N: {versao!r}")
    a, b, c, rc = m.groups()
    return (int(a), int(b), int(c), 1 if rc is None else 0, int(rc or 0))


def valida(versao):
    return _PARTES.fullmatch(versao) is not None


def datadas(changelog):
    """Os casamentos das seções `## [x] — AAAA-MM-DD`, na ordem do arquivo."""
    return list(_DATADAS.finditer(changelog))


def em_construcao(changelog):
    return _EM_CONSTRUCAO.search(changelog)


def escritas_a_mao(linha, do_changelog):
    """As versões da Aurea escritas numa linha: qualquer 0.x.y, ou uma que o CHANGELOG conhece."""
    return [v for v in _NO_TEXTO.findall(linha) if v.startswith("0.") or v in do_changelog]
