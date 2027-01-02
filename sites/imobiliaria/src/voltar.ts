/**
 * Destino do "Voltar para a lista": a listagem de onde o visitante veio, com o filtro, se a
 * página anterior for a listagem deste site; senão, a listagem sem filtro (spec 0004).
 */
export function destinoDoVoltar(referrer: string, origem: string): string {
  // Sem página anterior, ou um referrer que não é URL, só perde o filtro.
  if (!URL.canParse(referrer)) return "/";
  const anterior = new URL(referrer);
  if (anterior.origin !== origem || anterior.pathname !== "/") return "/";
  return `/${anterior.search}`;
}
