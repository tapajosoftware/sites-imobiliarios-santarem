import { definirMarca } from "@sites/core";

/** Marca fictícia de demonstração: nome, CRECI e contatos não são de uma corretora real. */
export const marca = definirMarca({
  // Sem número: o WhatsApp abre com a mensagem pronta e pede o contato (spec 0002).
  demonstracao: true,
  nome: "Maria Sousa",
  creci: "CRECI-PA 00000-F",
  instagram: "mariasousa.demo",
  endereco: "Centro, Santarém-PA",
  coordenadas: { lat: -2.443, lng: -54.7083 },
  bairros: ["Aldeia", "Aparecida", "Centro", "Jardim Santarém", "Maracanã", "Santa Clara"],
});
