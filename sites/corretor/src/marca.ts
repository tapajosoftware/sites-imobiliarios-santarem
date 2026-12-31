import { definirMarca } from "@sites/core";

/** Marca fictícia de demonstração: nome, CRECI e contatos não são de uma corretora real. */
export const marca = definirMarca({
  nome: "Maria Sousa",
  creci: "CRECI-PA 00000-F",
  // Número de mentira, só para o protótipo: trocar antes de publicar ou apresentar (spec 0001).
  whatsapp: "+5593900000000",
  instagram: "mariasousa.demo",
  endereco: "Centro, Santarém-PA",
  coordenadas: { lat: -2.443, lng: -54.7083 },
  bairros: ["Aldeia", "Aparecida", "Centro", "Jardim Santarém", "Maracanã", "Santa Clara"],
});
