interface FotoComCredito {
  credito: string;
  licenca: string;
  fonte: string;
}

export interface Credito {
  autor: string;
  licenca: string;
  fonte: string;
}

/**
 * Lista os créditos das fotos exibidas, sem repetir a mesma foto (o banco reaproveita
 * fotos entre imóveis) e em ordem alfabética do autor, para o rodapé.
 */
export function creditosDasFotos(fotos: readonly FotoComCredito[]): Credito[] {
  const porFonte = new Map<string, Credito>();
  for (const foto of fotos) {
    if (!porFonte.has(foto.fonte)) {
      porFonte.set(foto.fonte, { autor: foto.credito, licenca: foto.licenca, fonte: foto.fonte });
    }
  }
  return [...porFonte.values()].toSorted((a, b) => a.autor.localeCompare(b.autor, "pt-BR"));
}
