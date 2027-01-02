import { describe, expect, it } from "vitest";
import { dadosDoAnuncio, dadosEstruturados, jsonParaScript } from "./seo";

const marca = {
  nome: "Corretora Exemplo",
  coordenadas: { lat: -2.443, lng: -54.7083 },
  bairros: ["Centro", "Aldeia"],
  demonstracao: true,
};

const opcoes = {
  marca,
  url: "https://exemplo.test/",
  imagem: "https://exemplo.test/foto.jpg",
  horario: "Mo-Sa 08:00-18:00",
};

describe("dadosEstruturados", () => {
  it("descreve a marca como RealEstateAgent em Santarém", () => {
    const dados = dadosEstruturados(opcoes);
    expect(dados["@type"]).toBe("RealEstateAgent");
    expect(dados.address.addressLocality).toBe("Santarém");
    expect(dados.areaServed).toContainEqual({ "@type": "Place", name: "Centro, Santarém" });
    expect(dados.openingHours).toBe("Mo-Sa 08:00-18:00");
  });

  it("não publica telefone em demonstração", () => {
    expect(dadosEstruturados(opcoes)).not.toHaveProperty("telephone");
  });

  it("deixa o horário de fora quando a marca não informa", () => {
    expect(dadosEstruturados({ ...opcoes, horario: undefined })).not.toHaveProperty("openingHours");
  });

  it("publica o telefone quando o site é de um cliente", () => {
    const cliente = { ...marca, demonstracao: false, whatsapp: "+5593912345678" };
    expect(dadosEstruturados({ ...opcoes, marca: cliente })).toHaveProperty(
      "telephone",
      "+5593912345678",
    );
  });
});

describe("jsonParaScript", () => {
  it("escapa < para o JSON não fechar a tag script", () => {
    expect(jsonParaScript({ nome: "</script><b>" })).not.toContain("</script>");
    expect(JSON.parse(jsonParaScript({ nome: "</script>" }))).toEqual({ nome: "</script>" });
  });
});

describe("dadosDoAnuncio", () => {
  const anuncio = {
    imovel: {
      titulo: "Casa com quintal na Aldeia",
      finalidade: "venda" as const,
      preco: 38500000,
      publicadoEm: new Date("2026-09-03"),
    },
    url: "https://exemplo.test/imoveis/mq-001/",
    imagem: "https://exemplo.test/foto.jpg",
    descricao: "Venda · Casa · Aldeia, Santarém-PA.",
    anunciante: { nome: "Imobiliária Exemplo", url: "https://exemplo.test/" },
  };

  it("descreve o imóvel como RealEstateListing com a oferta em reais", () => {
    const dados = dadosDoAnuncio(anuncio);
    expect(dados["@type"]).toBe("RealEstateListing");
    expect(dados.name).toBe("Casa com quintal na Aldeia");
    expect(dados.datePosted).toBe("2026-09-03");
    expect(dados.offers).toEqual({
      "@type": "Offer",
      price: 385000,
      priceCurrency: "BRL",
      businessFunction: "http://purl.org/goodrelations/v1#Sell",
    });
    expect(dados.offeredBy).toEqual({
      "@type": "RealEstateAgent",
      name: "Imobiliária Exemplo",
      url: "https://exemplo.test/",
    });
  });

  it("marca o aluguel como locação e não publica telefone", () => {
    const aluguel = { ...anuncio, imovel: { ...anuncio.imovel, finalidade: "aluguel" as const } };
    const dados = dadosDoAnuncio(aluguel);
    expect(dados.offers.businessFunction).toBe("http://purl.org/goodrelations/v1#LeaseOut");
    expect(JSON.stringify(dados)).not.toContain("telephone");
  });
});
