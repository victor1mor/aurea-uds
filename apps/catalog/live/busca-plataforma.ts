// A CHAVE "Components for" Web | Native DA BUSCA — a regra, separada da peça para o teste provar sem montar a busca.
//
// AUR-006 (auditoria da Codex, 10/12/2026): o índice saía só das fichas da WEB, e a página do nativo entrava como `native`
// de uma ficha da web. As 12 peças que só existem no nativo (`Screen`, `BottomSheet`, `PhotoInput`…) tinham página
// publicada e não tinham entrada: no Native, a busca não as achava. Agora o índice é a UNIÃO das duas listas, e a peça só
// do nativo leva `only: "native"`.

export type EntradaDaBusca = {label: string; href: string; group: string; description?: string; icon?: string;
  /** os apelidos da página: a busca os lê e não os mostra */
  keywords?: string[];
  /** a página do nativo da mesma peça, quando existe */
  native?: string;
  /** a peça existe só nesta plataforma (hoje, só o nativo) */
  only?: "native"};

/** Para onde a entrada leva com a chave nesta plataforma — ou `null`, quando ela não tem página nela e some da lista. */
export function destinoNaPlataforma(e: EntradaDaBusca, plataforma: string): string | null {
  if (e.only === "native") return plataforma === "native" ? (e.native ?? e.href) : null;
  return plataforma === "native" && e.native ? e.native : e.href;
}
