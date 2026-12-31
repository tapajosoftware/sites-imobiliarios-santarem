import { describe, expect, it } from "vitest";
import { definirMarca } from "./marca";

const marcaValida = {
  demonstracao: false,
  nome: "Muiraquitã Imóveis",
  creci: "CRECI-PA 00000-J",
  whatsapp: "+5593912345678",
  instagram: "muiraquita.demo",
  endereco: "Centro, Santarém-PA",
  coordenadas: { lat: -2.4431, lng: -54.7083 },
  bairros: ["Aldeia", "Centro"],
};

const semCampo = (campo: keyof typeof marcaValida) =>
  Object.fromEntries(Object.entries(marcaValida).filter(([chave]) => chave !== campo));

describe("definirMarca", () => {
  it("aceita uma marca válida", () => {
    expect(definirMarca(marcaValida)).toEqual(marcaValida);
  });

  it("aceita telefone fixo (10 dígitos) e celular (11 dígitos)", () => {
    expect(() => definirMarca({ ...marcaValida, whatsapp: "+559335231234" })).not.toThrow();
  });

  it("aceita uma marca de demonstração sem WhatsApp", () => {
    expect(definirMarca({ ...semCampo("whatsapp"), demonstracao: true }).whatsapp).toBeUndefined();
  });

  it("exige o WhatsApp quando o site não é de demonstração", () => {
    expect(() => definirMarca(semCampo("whatsapp"))).toThrow(
      "src/marca.ts → whatsapp: obrigatório quando o site não é de demonstração",
    );
  });

  it("exige dizer se o site é de demonstração", () => {
    expect(() => definirMarca(semCampo("demonstracao"))).toThrow("src/marca.ts → demonstracao:");
  });

  it.each([
    ["whatsapp", "(93) 91234-5678", "whatsapp: use o formato E.164"],
    ["whatsapp", "+1555123456", "whatsapp: use o formato E.164"],
    ["whatsapp", "+550012345678", "whatsapp: use o formato E.164"],
    ["creci", "00000-J", "creci: use o formato"],
    ["instagram", "https://instagram.com/demo", "instagram: use só o nome de usuário"],
    ["bairros", ["Aldeia", "Aldeia"], "bairros: há bairro repetido na lista"],
    ["bairros", [], "bairros:"],
    ["coordenadas", { lat: -91, lng: 0 }, "coordenadas.lat:"],
    ["coordenadas", { lat: 0, lng: 181 }, "coordenadas.lng:"],
  ])("recusa %s = %j com arquivo e campo na mensagem", (campo, valor, mensagem) => {
    expect(() => definirMarca({ ...marcaValida, [campo]: valor })).toThrow(
      `src/marca.ts → ${mensagem}`,
    );
  });
});
