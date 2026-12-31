import { definirMarca } from "@sites/core";

/** Marca fictícia de demonstração: nome, CRECI e contatos não são de uma imobiliária real. */
export const marca = definirMarca({
  nome: "Muiraquitã Imóveis",
  creci: "CRECI-PA 00000-J",
  // Número de mentira, só para o protótipo: trocar antes de publicar ou apresentar (spec 0001).
  whatsapp: "+5593900000000",
  instagram: "muiraquita.demo",
  endereco: "Centro, Santarém-PA",
  coordenadas: { lat: -2.443, lng: -54.7083 },
  bairros: [
    "Aeroporto Velho",
    "Aldeia",
    "Aparecida",
    "Centro",
    "Diamantino",
    "Jardim Santarém",
    "Liberdade",
    "Maracanã",
    "Salé",
    "Santa Clara",
    "Santarenzinho",
  ],
});
