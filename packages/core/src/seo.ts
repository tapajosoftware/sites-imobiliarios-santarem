/** Campos da marca que os dados estruturados usam. */
interface MarcaDoSeo {
  nome: string;
  coordenadas: { lat: number; lng: number };
  bairros: readonly string[];
  demonstracao: boolean;
  whatsapp?: string;
}

interface OpcoesDosDados {
  marca: MarcaDoSeo;
  url: string;
  imagem: string;
  /** Horário no formato do schema.org (`Mo-Sa 08:00-18:00`); sem ele, o campo fica de fora. */
  horario?: string;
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
    ...(horario ? { openingHours: horario } : {}),
    ...(!marca.demonstracao && marca.whatsapp ? { telephone: marca.whatsapp } : {}),
  };
}

/** JSON seguro dentro de `<script>`: escapa `<` para nenhum texto fechar a tag. */
export function jsonParaScript(dados: unknown): string {
  return JSON.stringify(dados).replace(/</g, "\\u003c");
}

interface OpcoesDoAnuncio {
  imovel: {
    titulo: string;
    finalidade: "venda" | "aluguel";
    preco: number;
    publicadoEm: Date;
  };
  url: string;
  imagem: string;
  descricao: string;
  /** Quem anuncia; vai sem telefone, que fica só no `RealEstateAgent` da página inicial. */
  anunciante: { nome: string; url: string };
}

// Tipo de negócio no vocabulário GoodRelations, que o schema.org usa em `businessFunction`.
const funcaoDoNegocio = {
  venda: "http://purl.org/goodrelations/v1#Sell",
  aluguel: "http://purl.org/goodrelations/v1#LeaseOut",
} as const;

/** Dados estruturados `RealEstateListing` (schema.org) da página de um imóvel (spec 0004). */
export function dadosDoAnuncio({ imovel, url, imagem, descricao, anunciante }: OpcoesDoAnuncio) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: imovel.titulo,
    description: descricao,
    url,
    image: imagem,
    datePosted: imovel.publicadoEm.toISOString().slice(0, 10),
    offers: {
      "@type": "Offer",
      price: imovel.preco / 100,
      priceCurrency: "BRL",
      businessFunction: funcaoDoNegocio[imovel.finalidade],
    },
    offeredBy: { "@type": "RealEstateAgent", name: anunciante.nome, url: anunciante.url },
  };
}
