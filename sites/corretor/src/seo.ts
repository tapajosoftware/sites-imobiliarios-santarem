interface MarcaDoSeo {
  nome: string;
  bairros: readonly string[];
}

const LIMITE_DA_DESCRICAO = 155;

/** Descrição da página para buscadores, com a cidade e os bairros (SEO local). */
export function descricaoDaPagina(marca: Pick<MarcaDoSeo, "nome" | "bairros">): string {
  const inicio = `${marca.nome}, corretora de imóveis em Santarém-PA. Compra e aluguel em `;
  const bairros: string[] = [];
  for (const bairro of marca.bairros) {
    const proximo = `${inicio}${[...bairros, bairro].join(", ")}.`;
    if (proximo.length > LIMITE_DA_DESCRICAO) break;
    bairros.push(bairro);
  }
  if (bairros.length === 0) return `${marca.nome}, corretora de imóveis em Santarém-PA.`;
  return `${inicio}${bairros.join(", ")}.`;
}

/** Link "Abrir no mapa" no OpenStreetMap, com o marcador no ponto. */
export function linkDoMapa({ lat, lng }: { lat: number; lng: number }): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
}
