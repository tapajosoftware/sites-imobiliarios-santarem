import { definirMarca } from "@sites/core";

/** Marca fictícia de demonstração: nome, CRECI e contatos não são de uma imobiliária real. */
export const marca = definirMarca({
  // Sem número: o WhatsApp abre com a mensagem pronta e pede o contato (spec 0002).
  demonstracao: true,
  nome: "Muiraquitã Imóveis",
  creci: "CRECI-PA 00000-J",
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
