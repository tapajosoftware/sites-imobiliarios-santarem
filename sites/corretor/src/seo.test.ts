import { describe, expect, it } from "vitest";
import { conteudo } from "./conteudo";
import { marca } from "./marca";
import { dadosEstruturados, descricaoDaPagina, jsonParaScript, linkDoMapa } from "./seo";

const opcoes = {
  marca,
  url: "https://exemplo.test/",
  imagem: "https://exemplo.test/foto.jpg",
  horario: conteudo.horario.schema,
};

describe("descricaoDaPagina", () => {
  it("cita Santarém e cabe no limite dos buscadores", () => {
    const descricao = descricaoDaPagina(marca);
    expect(descricao).toContain("Santarém");
    expect(descricao).toContain("Aldeia");
    expect(descricao.length).toBeLessThanOrEqual(155);
  });

  it("corta os bairros que passariam do limite", () => {
    const bairros = Array.from({ length: 30 }, (_, n) => `Bairro ${n}`);
    const descricao = descricaoDaPagina({ nome: "Ana", bairros });
    expect(descricao.length).toBeLessThanOrEqual(155);
    expect(descricao).not.toContain("Bairro 29");
  });

  it("fica sem bairros quando nem o primeiro cabe", () => {
    expect(descricaoDaPagina({ nome: "Ana", bairros: ["x".repeat(200)] })).toBe(
      "Ana, corretora de imóveis em Santarém-PA.",
    );
  });
});

describe("dadosEstruturados", () => {
  it("descreve a corretora como RealEstateAgent em Santarém", () => {
    const dados = dadosEstruturados(opcoes);
    expect(dados["@type"]).toBe("RealEstateAgent");
    expect(dados.address.addressLocality).toBe("Santarém");
    expect(dados.areaServed).toContainEqual({ "@type": "Place", name: "Centro, Santarém" });
    expect(dados.openingHours).toBe("Mo-Sa 08:00-18:00");
  });

  it("não publica telefone em demonstração", () => {
    expect(dadosEstruturados(opcoes)).not.toHaveProperty("telephone");
  });

  it("publica o telefone quando o site é de um cliente", () => {
    const cliente = { ...marca, demonstracao: false, whatsapp: "+5593912345678" };
    expect(dadosEstruturados({ ...opcoes, marca: cliente })).toHaveProperty(
      "telephone",
      "+5593912345678",
    );
  });
});

describe("linkDoMapa e jsonParaScript", () => {
  it("abre o OpenStreetMap com o marcador", () => {
    expect(linkDoMapa({ lat: -2.443, lng: -54.7083 })).toBe(
      "https://www.openstreetmap.org/?mlat=-2.443&mlon=-54.7083#map=17/-2.443/-54.7083",
    );
  });

  it("escapa < para o JSON não fechar a tag script", () => {
    expect(jsonParaScript({ nome: "</script><b>" })).not.toContain("</script>");
    expect(JSON.parse(jsonParaScript({ nome: "</script>" }))).toEqual({ nome: "</script>" });
  });
});
