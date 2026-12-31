interface MarcaDoSeo {
  nome: string;
  endereco: string;
  coordenadas: { lat: number; lng: number };
  bairros: readonly string[];
  demonstracao: boolean;
  whatsapp?: string;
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

interface OpcoesDosDados {
  marca: MarcaDoSeo;
  url: string;
  imagem: string;
  horario: string;
}

/**
 * Dados estruturados `RealEstateAgent` (schema.org). Em demonstração, sai sem telefone,
 * para não publicar um número que não é da marca (spec 0002).
 */
export function dadosEstruturados({ marca, url, imagem, horario }: OpcoesDosDados) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: marca.nome,
    url,
    image: imagem,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Santarém",
      addressRegion: "PA",
      addressCountry: "BR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: marca.coordenadas.lat,
      longitude: marca.coordenadas.lng,
    },
    areaServed: marca.bairros.map((bairro) => ({ "@type": "Place", name: `${bairro}, Santarém` })),
    openingHours: horario,
    ...(!marca.demonstracao && marca.whatsapp ? { telephone: marca.whatsapp } : {}),
  };
}

/** Link "Abrir no mapa" no OpenStreetMap, com o marcador no ponto. */
export function linkDoMapa({ lat, lng }: { lat: number; lng: number }): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
}

/** JSON seguro dentro de `<script>`: escapa `<` para nenhum texto fechar a tag. */
export function jsonParaScript(dados: unknown): string {
  return JSON.stringify(dados).replace(/</g, "\\u003c");
}
