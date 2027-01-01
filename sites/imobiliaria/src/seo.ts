const LIMITE_DA_DESCRICAO = 155;

/** Descrição para buscadores: cidade, comprar e alugar e os bairros que couberem (SEO local). */
export function descricaoDaVitrine(nome: string, bairros: readonly string[]): string {
  const inicio = `${nome}: casas, apartamentos e terrenos para comprar e alugar em Santarém-PA. `;
  const escolhidos: string[] = [];
  for (const bairro of bairros) {
    const proximo = `${inicio}${[...escolhidos, bairro].join(", ")} e mais.`;
    if (proximo.length > LIMITE_DA_DESCRICAO) break;
    escolhidos.push(bairro);
  }
  if (escolhidos.length === 0) return inicio.trim();
  return `${inicio}${escolhidos.join(", ")} e mais.`;
}
