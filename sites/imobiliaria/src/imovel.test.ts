import { describe, expect, it } from "vitest";
import { descricaoDoImovel, mensagemDeInteresse, textoSemMarcacao, tituloDaPrevia } from "./imovel";

const casa = {
  codigo: "mq-001",
  titulo: "Casa com piscina e área gourmet na Aldeia",
  tipo: "casa" as const,
  finalidade: "venda" as const,
  preco: 69000000,
  bairro: "Aldeia",
  quartos: 4,
  banheiros: 3,
  areaUtil: 180,
  status: "disponivel" as const,
};

describe("mensagemDeInteresse", () => {
  it("leva código e título para a imobiliária saber qual é o imóvel", () => {
    expect(mensagemDeInteresse(casa)).toBe(
      "Olá! Tenho interesse no imóvel mq-001 — Casa com piscina e área gourmet na Aldeia.",
    );
  });
});

describe("tituloDaPrevia", () => {
  it("junta título e preço, com /mês no aluguel", () => {
    expect(tituloDaPrevia(casa)).toBe("Casa com piscina e área gourmet na Aldeia · R$ 690.000");
    expect(tituloDaPrevia({ ...casa, finalidade: "aluguel", preco: 180000 })).toMatch(
      /R\$ 1\.800\/mês$/,
    );
  });
});

describe("descricaoDoImovel", () => {
  it("resume o anúncio com Santarém e segue com o texto do imóvel", () => {
    expect(descricaoDoImovel(casa, "Casa de quatro quartos.\n\nGaragem para três carros.")).toBe(
      "Venda · Casa · 4 quartos · 3 banheiros · 180 m² · Aldeia, Santarém-PA. Casa de quatro quartos. Garagem para três carros.",
    );
  });

  it("corta na palavra, com reticências, dentro do limite dos buscadores", () => {
    const descricao = descricaoDoImovel(casa, "palavra ".repeat(40));
    expect(descricao.length).toBeLessThanOrEqual(155);
    expect(descricao).toMatch(/ palavra…$/);
  });

  it("fica só com o resumo quando o imóvel não tem texto", () => {
    expect(descricaoDoImovel(casa, "  ")).toBe(
      "Venda · Casa · 4 quartos · 3 banheiros · 180 m² · Aldeia, Santarém-PA.",
    );
  });
});

describe("textoSemMarcacao", () => {
  it("tira ênfase, links, títulos e listas do Markdown", () => {
    expect(
      textoSemMarcacao(
        "## Destaques\n\n- Casa com **piscina** e _quintal_\n- Veja o [mapa](https://exemplo.test)\n\n> Perto da `orla`.",
      ),
    ).toBe("Destaques Casa com piscina e quintal Veja o mapa Perto da orla.");
  });

  it("não mexe em texto simples, nem em hífen no meio da frase", () => {
    expect(textoSemMarcacao("Casa térrea - rua calma, 2 quadras da orla.")).toBe(
      "Casa térrea - rua calma, 2 quadras da orla.",
    );
  });
});
