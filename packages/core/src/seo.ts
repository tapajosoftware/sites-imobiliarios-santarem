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
