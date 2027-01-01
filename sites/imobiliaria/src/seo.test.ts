import { describe, expect, it } from "vitest";
import { marca } from "./marca";
import { descricaoDaVitrine } from "./seo";

describe("descricaoDaVitrine", () => {
  it("cita Santarém, comprar e alugar e bairros, dentro do limite dos buscadores", () => {
    const descricao = descricaoDaVitrine(marca.nome, ["Centro", "Aldeia"]);
    expect(descricao).toBe(
      "Muiraquitã Imóveis: casas, apartamentos e terrenos para comprar e alugar em Santarém-PA. Centro, Aldeia e mais.",
    );
    expect(descricao.length).toBeLessThanOrEqual(155);
  });

  it("corta os bairros que passariam do limite", () => {
    const descricao = descricaoDaVitrine(marca.nome, marca.bairros);
    expect(descricao.length).toBeLessThanOrEqual(155);
    expect(descricao).not.toContain(marca.bairros.at(-1));
  });

  it("fica sem bairros quando nenhum cabe", () => {
    expect(descricaoDaVitrine(marca.nome, ["x".repeat(200)])).toBe(
      "Muiraquitã Imóveis: casas, apartamentos e terrenos para comprar e alugar em Santarém-PA.",
    );
  });
});
